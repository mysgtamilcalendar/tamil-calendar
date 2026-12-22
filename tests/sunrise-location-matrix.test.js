import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateSolarEvents } from "../src/astro/sunrise.js";
import { LOCATIONS } from "../src/data/locations.js";

// Use the single audited registry so test coordinates and IANA time zones
// cannot drift from the application's configured regional reference points.
// This verifies calculation behaviour, not independent geographic accuracy.
const dates = ["2026-03-20", "2026-06-21", "2026-12-20"];

test("all 17 configured calendar locations return ordered solar events using their registered time zones", async () => {
  const swe = await initSwe3();
  const failures = [];

  assert.equal(LOCATIONS.length, 17);

  for (const location of LOCATIONS) {
    for (const date of dates) {
      const result = calculateSolarEvents(swe, date, {
        latitude: location.latitude,
        longitude: location.longitude,
        elevationMeters: 0,
        timeZone: location.timeZone
      });

      assert.equal(result.location.timeZone, location.timeZone);
      const upper = result.astronomicalUpperLimb;
      const middle = result.hinduMiddleLimb;
      if (!upper.sunrise || !upper.sunset || !middle.sunrise || !middle.sunset) {
        failures.push(`${location.id} ${date}: missing event`);
        continue;
      }

      for (const [convention, events] of [
        ["astronomicalUpperLimb", upper],
        ["hinduMiddleLimb", middle]
      ]) {
        assert.equal(events.sunrise.localDate, date, `${location.id} ${date} ${convention} sunrise local date`);
        assert.equal(events.sunset.localDate, date, `${location.id} ${date} ${convention} sunset local date`);
        assert.ok(events.sunrise.jdUt1 < events.sunset.jdUt1, `${location.id} ${date} ${convention} event order`);
      }

      assert.ok(upper.sunrise.jdUt1 < middle.sunrise.jdUt1);
      assert.ok(middle.sunset.jdUt1 < upper.sunset.jdUt1);
    }
  }

  assert.deepEqual(failures, []);
});
