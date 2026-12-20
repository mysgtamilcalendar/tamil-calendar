import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { LOCATIONS } from "../src/data/locations.js";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

// Use the same registry as the application so test coordinates and timezones
// cannot silently drift from the location selector.
// Elevation is held at 0 m as a test baseline until sourced per-site elevations
// are available; this is not a claim about actual city elevation.
const dates = ["2026-03-20", "2026-06-21", "2026-12-20"];

test("all configured calendar locations return ordered solar events using application coordinates and IANA timezones", async () => {
  const swe = await initSwe3();
  const failures = [];

  assert.equal(LOCATIONS.length, 17);
  assert.ok(LOCATIONS.every(({ latitude, longitude, timeZone }) =>
    Number.isFinite(latitude) && Number.isFinite(longitude) && typeof timeZone === "string" && timeZone.length > 0
  ));
  assert.equal(LOCATIONS.find(({ id }) => id === "singapore")?.timeZone, "Asia/Singapore");
  for (const id of ["labuan", "sabah", "sarawak"]) {
    assert.equal(LOCATIONS.find((location) => location.id === id)?.timeZone, "Asia/Kuching");
  }

  for (const { nameEn, latitude, longitude, timeZone } of LOCATIONS) {
    for (const date of dates) {
      const result = calculateSolarEvents(swe, date, {
        latitude,
        longitude,
        elevationMeters: 0,
        timeZone
      });

      const upper = result.astronomicalUpperLimb;
      const middle = result.hinduMiddleLimb;
      if (!upper.sunrise || !upper.sunset || !middle.sunrise || !middle.sunset) {
        failures.push(`${nameEn} ${date}: missing event`);
        continue;
      }

      for (const [convention, events] of [
        ["astronomicalUpperLimb", upper],
        ["hinduMiddleLimb", middle]
      ]) {
        assert.equal(events.sunrise.localDate, date, `${nameEn} ${date} ${convention} sunrise local date (${timeZone})`);
        assert.equal(events.sunset.localDate, date, `${nameEn} ${date} ${convention} sunset local date (${timeZone})`);
        assert.ok(events.sunrise.jdUt1 < events.sunset.jdUt1, `${nameEn} ${date} ${convention} event order`);
      }

      assert.ok(upper.sunrise.jdUt1 < middle.sunrise.jdUt1);
      assert.ok(middle.sunset.jdUt1 < upper.sunset.jdUt1);
    }
  }

  assert.deepEqual(failures, []);
});
