import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const HORIZONS_API = "https://ssd.jpl.nasa.gov/api/horizons.api";
const isLeapYear = year => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
export const SAMPLE_DATES = [
  ...Array.from({ length: 161 }, (_, index) => String(1940 + index).padStart(4, "0") + "-01-01"),
  ...Array.from({ length: 161 }, (_, index) => 1940 + index)
    .filter(isLeapYear)
    .map(year => String(year).padStart(4, "0") + "-02-29"),
  "2026-12-20", "2100-12-31"
].sort();

export function gregorianDateToJulianDay(date, hour = 12) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new RangeError("Date must be YYYY-MM-DD");
  let [year, month, day] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError("Invalid Gregorian date");
  }
  if (!Number.isFinite(hour) || hour < 0 || hour >= 24) throw new RangeError("Hour must be in [0, 24)");
  if (month <= 2) { year -= 1; month += 12; }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) + day + b - 1524.5 + hour / 24;
}

export function parseCsvLine(line) {
  const values = [];
  let value = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') { value += '"'; i++; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) {
      values.push(value.trim());
      value = "";
    } else value += char;
  }
  values.push(value.trim());
  if (quoted) throw new Error("Malformed CSV row: unclosed quote");
  return values;
}

export function parseHorizonsObserverResponse(rawText, target, expectedCount) {
  const start = rawText.indexOf("$$SOE");
  const end = rawText.indexOf("$$EOE", start + 5);
  if (start < 0 || end < 0) {
    const errorLine = rawText.split("\n").find(line => /\b(error|failed|no ephemeris)\b/i.test(line));
    throw new Error(errorLine || "Horizons response is missing $$SOE/$$EOE data markers");
  }
  const rows = rawText.slice(start + 5, end).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (rows.length !== expectedCount) {
    throw new Error(`Horizons returned ${rows.length} rows for target ${target}; expected ${expectedCount}`);
  }
  return rows.map((line, index) => {
    const columns = parseCsvLine(line);
    while (columns.length && columns.at(-1) === "") columns.pop();
    if (columns.length < 3) throw new Error(`Horizons row ${index + 1} for target ${target} has too few columns`);
    const longitude = Number(columns.at(-2));
    const latitude = Number(columns.at(-1));
    if (!Number.isFinite(longitude) || longitude < 0 || longitude >= 360 ||
        !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      throw new Error(`Horizons row ${index + 1} for target ${target} contains invalid ecliptic coordinates; parsed columns=${JSON.stringify(columns)}; longitude=${longitude}; latitude=${latitude}`);
    }
    return { outputTime: columns[0], longitudeDeg: longitude, latitudeDeg: latitude, rawCsv: line };
  });
}

export function makeQuery(target, julianDates) {
  const params = new URLSearchParams({
    format: "text",
    COMMAND: `'${target}'`,
    OBJ_DATA: "NO",
    MAKE_EPHEM: "YES",
    EPHEM_TYPE: "OBSERVER",
    CENTER: "'500@399'",
    TIME_TYPE: "TT",
    TLIST_TYPE: "JD",
    TLIST: julianDates.map(jd => `'${jd.toFixed(9)}'`).join(" "),
    QUANTITIES: "'31'",
    ANG_FORMAT: "DEG",
    CSV_FORMAT: "YES",
    EXTRA_PREC: "YES"
  });
  return `${HORIZONS_API}?${params.toString()}`;
}

export async function acquireHorizonsReferences(options = {}) {
  const dates = options.dates ?? SAMPLE_DATES;
  const fetchImpl = options.fetchImpl ?? fetch;
  const targets = options.targets ?? [{ id: "10", name: "Sun" }, { id: "301", name: "Moon" }];
  const captures = [];
  const chunkSize = options.chunkSize ?? 40;
  const batches = [];
  for (let index = 0; index < dates.length; index += chunkSize) {
    batches.push(dates.slice(index, index + chunkSize));
  }

  for (const target of targets) {
    const requestUrls = [];
    const rawResponses = [];
    const rows = [];
    for (const batchDates of batches) {
      const julianDates = batchDates.map(date => gregorianDateToJulianDay(date, 12));
      const url = makeQuery(target.id, julianDates);
      requestUrls.push(url);
      let response;
      let lastError;
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          response = await fetchImpl(url, { headers: { "User-Agent": "MY-SG-CALENDAR-reference-validation/1.0" } });
          if (response.ok) break;
          lastError = new Error("Horizons HTTP " + response.status + " for " + target.name);
          if (![429, 500, 502, 503, 504].includes(response.status)) throw lastError;
        } catch (error) {
          lastError = error;
          if (attempt === 3) throw lastError;
        }
        if (attempt < 3) await new Promise(resolveDelay => setTimeout(resolveDelay, 1000 * (attempt + 1)));
      }
      if (!response || !response.ok) throw lastError || new Error("Horizons request failed for " + target.name);
      const rawText = await response.text();
      const batchRows = parseHorizonsObserverResponse(rawText, target.id, batchDates.length);
      rows.push(...batchRows.map((row, index) => ({
        date: batchDates[index],
        inputTimeTT: "12:00:00",
        inputJulianDayTT: julianDates[index],
        ...row
      })));
      rawResponses.push(rawText);
      await new Promise(resolveDelay => setTimeout(resolveDelay, options.requestDelayMs ?? 250));
    }
    captures.push({ target, requestUrls, rows, rawResponses });
  }

  return {
    schemaVersion: 1,
    provider: "NASA/JPL Horizons",
    api: HORIZONS_API,
    retrievedAt: new Date().toISOString(),
    queryConvention: {
      ephemerisType: "OBSERVER",
      centre: "500@399 (Earth geocentre)",
      quantity: "31 (apparent observer ecliptic longitude and latitude)",
      frame: "IAU 1976/1980 ecliptic of date",
      timeScale: "TT",
      inputTimes: "12:00:00 TT on each Gregorian date",
      targets: targets.map(target => target.id),
      note: "Raw reference capture only. Do not compare with Swiss Ephemeris until frame, apparent-position corrections, ayanamsa and time-scale conventions are matched."
    },
    captures
  };
}

async function main() {
  const outputPath = resolve(process.argv[2] || "artifacts/jpl-horizons-reference-capture.json");
  const result = await acquireHorizonsReferences();
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(result, null, 2) + "\n", "utf8");
  const eventCount = result.captures.reduce((sum, capture) => sum + capture.rows.length, 0);
  console.log(`Captured ${eventCount} independent Sun/Moon position rows across ${SAMPLE_DATES.length} dates.`);
  console.log(`Raw responses written to ${outputPath}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
