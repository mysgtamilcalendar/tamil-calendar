import test from "node:test";
import assert from "node:assert/strict";
import {
  gregorianDateToJulianDay,
  parseCsvLine,
  parseHorizonsObserverResponse,
  SAMPLE_DATES,
  acquireHorizonsReferences
} from "../scripts/acquire-jpl-horizons-reference.mjs";

test("Gregorian calendar dates convert to known Julian Day numbers", () => {
  assert.equal(gregorianDateToJulianDay("2000-01-01", 12), 2451545);
  assert.equal(gregorianDateToJulianDay("1940-01-01", 12), 2429630);
  assert.throws(() => gregorianDateToJulianDay("2026-02-29"), RangeError);
});

test("CSV parser preserves quoted commas and escaped quotes", () => {
  assert.deepEqual(parseCsvLine('2026-Jan-01, "object, label", 12.5, -0.2'), [
    "2026-Jan-01", "object, label", "12.5", "-0.2"
  ]);
  assert.deepEqual(parseCsvLine('"a ""quoted"" value",1,2'), ['a "quoted" value', "1", "2"]);
});

test("Horizons response parser validates Sun/Moon longitude and latitude rows", () => {
  const raw = [
    "Horizons header",
    "$$SOE",
    'A.D. 2000-Jan-01 12:00:00.0000, 280.123456789, -0.001234',
    'A.D. 2001-Jan-01 12:00:00.0000, 281.123456789, 0.002345',
    "$$EOE",
    "footer"
  ].join("\n");
  const rows = parseHorizonsObserverResponse(raw, "10", 2);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].longitudeDeg, 280.123456789);
  assert.equal(rows[1].latitudeDeg, 0.002345);
  assert.throws(() => parseHorizonsObserverResponse(raw, "10", 1), /expected 1/);
  assert.throws(() => parseHorizonsObserverResponse("error: no ephemeris", "10", 1), /no ephemeris/i);
});


test("Horizons parser ignores trailing empty CSV columns from the live observer table format", () => {
  const raw = [
    "Horizons header",
    "$$SOE",
    'A.D. 1940-Jan-01 12:00:00.0000, , , 279.9281476, -0.0000359,',
    "$$EOE"
  ].join("\n");
  const rows = parseHorizonsObserverResponse(raw, "10", 1);
  assert.equal(rows[0].longitudeDeg, 279.9281476);
  assert.equal(rows[0].latitudeDeg, -0.0000359);
});


test("JPL reference matrix covers every year from 1940 to 2100 and leap days", () => {
  assert.equal(SAMPLE_DATES.length, 203);
  for (let year = 1940; year <= 2100; year++) {
    assert.ok(SAMPLE_DATES.includes(String(year) + "-01-01"), "missing annual sample for " + year);
  }
  assert.ok(SAMPLE_DATES.includes("2000-02-29"));
  assert.ok(SAMPLE_DATES.includes("2040-02-29"));
  assert.ok(!SAMPLE_DATES.includes("2100-02-29"));
  assert.equal(new Set(SAMPLE_DATES).size, SAMPLE_DATES.length);
});


test("JPL acquisition batches discrete dates and preserves all rows", async () => {
  const calls = [];
  const result = await acquireHorizonsReferences({
    dates: ["2000-01-01", "2001-01-01", "2002-01-01"],
    targets: [{ id: "10", name: "Sun" }],
    chunkSize: 2,
    requestDelayMs: 0,
    fetchImpl: async url => {
      calls.push(url);
      const params = new URL(url).searchParams;
      const requested = [...params.get("TLIST").matchAll(/'([^']+)'/g)].map(match => Number(match[1]));
      const lines = requested.map((jd, index) =>
        jd.toFixed(9) + ", , , " + (280 + index) + ", 0.0001,"
      );
      return { ok: true, text: async () => ["header", "$$SOE", ...lines, "$$EOE"].join("\n") };
    }
  });
  assert.equal(calls.length, 2);
  assert.equal(result.captures[0].rows.length, 3);
  assert.deepEqual(result.captures[0].rows.map(row => row.date), [
    "2000-01-01", "2001-01-01", "2002-01-01"
  ]);
});
