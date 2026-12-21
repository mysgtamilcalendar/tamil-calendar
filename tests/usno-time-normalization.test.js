import test from "node:test";
import assert from "node:assert/strict";
import { extractLunarEvents, extractSolarEvents, localTimeToUt1 } from "../scripts/usno-time-normalization.mjs";

test("USNO local time converts to UT1 across the previous-day boundary", () => {
  assert.deepEqual(localTimeToUt1("2026-03-20", "06:10", 8), {
    date: "2026-03-19", time: "22:10", timeScale: "UT1"
  });
});

test("USNO local time converts to UT1 without changing date when offset permits", () => {
  assert.deepEqual(localTimeToUt1("2026-03-20", "23:30", 8), {
    date: "2026-03-20", time: "15:30", timeScale: "UT1"
  });
});

test("extracts sunrise and sunset from the documented GeoJSON response structure", () => {
  const body = { properties: { data: { sundata: [
    { phen: "Begin Civil Twilight", time: "06:00" },
    { phen: "Rise", time: "07:00" },
    { phen: "Upper Transit", time: "13:00" },
    { phen: "Set", time: "19:00" },
    { phen: "End Civil Twilight", time: "20:00" }
  ] } } };
  assert.deepEqual(extractSolarEvents(body, "2026-03-20", 8), {
    sunrise: {
      localDate: "2026-03-20", localTime: "07:00",
      ut1: { date: "2026-03-19", time: "23:00", timeScale: "UT1" }
    },
    sunset: {
      localDate: "2026-03-20", localTime: "19:00",
      ut1: { date: "2026-03-20", time: "11:00", timeScale: "UT1" }
    }
  });
});

test("rejects a response without ordinary rise/set values", () => {
  assert.throws(() => extractSolarEvents({ properties: { data: { sundata: [] } } }, "2026-03-20", 8), /no ordinary sunrise\/sunset/);
});

test("rejects malformed dates, impossible clock times, and invalid offsets", () => {
  assert.throws(() => localTimeToUt1("2026-02-30", "06:10", 8), /Invalid USNO local date/);
  assert.throws(() => localTimeToUt1("2026-03-20", "24:10", 8), /Unexpected USNO time value/);
  assert.throws(() => localTimeToUt1("2026-03-20", "06:10", 15), /Unexpected USNO time-zone offset/);
});

test("ignores null entries while finding rise and set events", () => {
  const body = { properties: { data: { sundata: [
    null, { phen: "Rise", time: "06:05" }, null, { phen: "Set", time: "18:20" }
  ] } } };
  const events = extractSolarEvents(body, "2026-03-20", 8);
  assert.equal(events.sunrise.localTime, "06:05");
  assert.equal(events.sunset.localTime, "18:20");
});


test("extracts Moon rise and set from the documented GeoJSON response structure", () => {
  const body = { properties: { data: { moondata: [
    { phen: "Rise", time: "08:15" },
    { phen: "Upper Transit", time: "14:10" },
    { phen: "Set", time: "20:05" }
  ] } } };
  assert.deepEqual(extractLunarEvents(body, "2026-03-20", 8), {
    moonrise: {
      localDate: "2026-03-20", localTime: "08:15",
      ut1: { date: "2026-03-20", time: "00:15", timeScale: "UT1" }
    },
    moonset: {
      localDate: "2026-03-20", localTime: "20:05",
      ut1: { date: "2026-03-20", time: "12:05", timeScale: "UT1" }
    }
  });
});

test("preserves absent Moon events as null", () => {
  assert.deepEqual(
    extractLunarEvents({ properties: { data: { moondata: [
      { phen: "Rise", time: "null" }, { phen: "Set", time: "null" }
    ] } } }, "2026-03-20", 8),
    { moonrise: null, moonset: null }
  );
});

test("rejects missing Moon event collection", () => {
  assert.throws(() => extractLunarEvents({ properties: { data: {} } }, "2026-03-20", 8), /moondata/);
});
