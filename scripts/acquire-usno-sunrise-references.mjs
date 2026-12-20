#!/usr/bin/env node
/**
 * Fetch independent USNO one-day rise/set responses for the initial MY & SG
 * CALENDAR reference matrix. Raw responses are written locally only; review
 * source terms before committing or redistributing provider data.
 *
 * Usage:
 *   node scripts/acquire-usno-sunrise-references.mjs [output-file]
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { LOCATIONS } from "../src/data/locations.js";

const MATRIX_PATH = new URL("../tests/fixtures/usno-sunrise-reference-request-matrix.json", import.meta.url);
const MATRIX = JSON.parse(await readFile(MATRIX_PATH, "utf8"));
const DATES = MATRIX.dates;
const TIME_ZONE_HOURS = MATRIX.timeZoneHours;
const OUTPUT = resolve(process.argv[2] ?? "artifacts/usno-sunrise-reference-responses.json");
const API = MATRIX.endpoint;

const locations = MATRIX.locations.map((entry) => {
  const location = LOCATIONS.find((item) => item.id === entry.id);
  if (!location) throw new Error(`Missing configured location: ${entry.id}`);
  for (const key of ["latitude", "longitude", "timeZone"]) {
    if (location[key] !== entry[key]) {
      throw new Error(`Reference matrix ${entry.id} ${key} differs from app registry; reconcile before acquisition.`);
    }
  }
  return location;
});

function localTimeToUt1(localDate, localTime, offsetHours) {
  if (typeof localTime !== "string" || !/^\\d{2}:\\d{2}$/.test(localTime)) {
    throw new Error(`Unexpected USNO time value: ${localTime}`);
  }
  const [year, month, day] = localDate.split("-").map(Number);
  const [hour, minute] = localTime.split(":").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day, hour, minute) - offsetHours * 3600000);
  return {
    date: shifted.toISOString().slice(0, 10),
    time: shifted.toISOString().slice(11, 16),
    timeScale: "UT1"
  };
}

function extractSolarEvents(body, localDate, offsetHours) {
  const data = body?.properties?.data;
  const sundata = data?.sundata;
  if (!Array.isArray(sundata)) {
    throw new Error("USNO response is missing properties.data.sundata");
  }
  const rise = sundata.find(({ phen }) => ["Rise", "R"].includes(phen));
  const set = sundata.find(({ phen }) => ["Set", "S"].includes(phen));
  if (!rise?.time || !set?.time || rise.time === "null" || set.time === "null") {
    throw new Error(`USNO response has no ordinary sunrise/sunset for ${localDate}: ${JSON.stringify(sundata)}`);
  }
  return {
    sunrise: {
      localDate,
      localTime: rise.time,
      ut1: localTimeToUt1(localDate, rise.time, offsetHours)
    },
    sunset: {
      localDate,
      localTime: set.time,
      ut1: localTimeToUt1(localDate, set.time, offsetHours)
    }
  };
}

const records = [];
for (const location of locations) {
  for (const date of DATES) {
    const url = new URL(API);
    url.searchParams.set("date", date);
    url.searchParams.set("coords", `${location.latitude},${location.longitude}`);
    url.searchParams.set("tz", String(TIME_ZONE_HOURS));

    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(30000)
    });
    const bodyText = await response.text();
    let body;
    try {
      body = JSON.parse(bodyText);
    } catch {
      throw new Error(`USNO returned non-JSON for ${location.id} ${date}: HTTP ${response.status}`);
    }
    if (!response.ok || body.error) {
      throw new Error(`USNO request failed for ${location.id} ${date}: HTTP ${response.status}; ${JSON.stringify(body.error ?? body)}`);
    }

    const solarEvents = extractSolarEvents(body, date, TIME_ZONE_HOURS);

    records.push({
      location: {
        id: location.id,
        name: location.nameEn,
        latitude: location.latitude,
        longitude: location.longitude,
        coordinateStatus: location.coordinateStatus,
        timeZone: location.timeZone,
        elevationMeters: 0,
        elevationStatus: "test-baseline-only; not a measured site elevation"
      },
      localDate: date,
      request: { url: url.toString(), timeZoneHours: TIME_ZONE_HOURS },
      solarEvents,
      response: {
        httpStatus: response.status,
        retrievedAt: new Date().toISOString(),
        apiVersion: body.apiversion ?? null,
        raw: body
      },
      validationStatus: "unreviewed",
      redistributionStatus: "not-cleared"
    });

    // Be polite to the public service and avoid a burst of requests.
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 350));
  }
}

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, JSON.stringify({
  title: "USNO one-day sunrise/sunset raw reference responses",
  generatedAt: new Date().toISOString(),
  provider: "U.S. Naval Observatory Astronomical Applications Department",
  providerDocumentation: "https://aa.usno.navy.mil/data/api.html",
  convention: "USNO documented upper-limb sunrise/sunset; not Hindu middle-limb",
  timeScaleNote: "API output clock times use the requested local offset from UT1. Normalized UT1 date/time values are stored separately; they are not labelled UTC.",
  note: "Coordinates are provisional app reference points; elevation 0 m is only a test baseline. Raw provider output is not approved for redistribution.",
  records
}, null, 2) + "\n", "utf8");

process.stdout.write(`Saved ${records.length} raw USNO responses to ${OUTPUT}\n`);
