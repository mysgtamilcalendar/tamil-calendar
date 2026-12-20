import test from "node:test";
import assert from "node:assert/strict";
import { extractSolarEvents, localTimeToUt1 } from "../scripts/usno-time-normalization.mjs";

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
