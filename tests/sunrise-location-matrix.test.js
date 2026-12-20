import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

// Coordinates are copied from the app's current STATE_COORDS table.
// This verifies calculation behavior at configured points, not coordinate accuracy.
// Elevation is deliberately held at 0 m as a documented baseline until independently
// sourced site elevations are added; it must not be interpreted as real city elevation.
const locations = [
  { name: "Perlis", latitude: 6.44, longitude: 100.20, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Kedah", latitude: 5.99, longitude: 100.47, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Penang", latitude: 5.3655, longitude: 100.4602, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Perak", latitude: 4.60, longitude: 101.09, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Selangor", latitude: 3.0738, longitude: 101.5183, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Kuala Lumpur", latitude: 3.1390, longitude: 101.6869, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Putrajaya", latitude: 2.9264, longitude: 101.6964, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Negeri Sembilan", latitude: 2.7258, longitude: 101.9424, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Melaka", latitude: 2.1896, longitude: 102.2501, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Johor", latitude: 1.4927, longitude: 103.7414, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Pahang", latitude: 3.8126, longitude: 103.3256, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Terengganu", latitude: 5.3117, longitude: 103.1324, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Kelantan", latitude: 6.1254, longitude: 102.2381, timeZone: "Asia/Kuala_Lumpur" },
  { name: "Labuan", latitude: 5.2831, longitude: 115.2308, timeZone: "Asia/Kuching" },
  { name: "Sabah", latitude: 5.9804, longitude: 116.0735, timeZone: "Asia/Kuching" },
  { name: "Sarawak", latitude: 1.5533, longitude: 110.3592, timeZone: "Asia/Kuching" },
  { name: "Singapore", latitude: 1.3521, longitude: 103.8198, timeZone: "Asia/Singapore" }
];
const dates = ["2026-03-20", "2026-06-21", "2026-12-20"];

test("all 17 configured calendar locations return ordered solar events using their configured IANA timezones", async () => {
  const swe = await initSwe3();
  const failures = [];

  assert.equal(locations.length, 17);
  assert.ok(locations.some(({ name, timeZone }) => name === "Singapore" && timeZone === "Asia/Singapore"));
  assert.ok(locations.some(({ name, timeZone }) => name === "Sabah" && timeZone === "Asia/Kuching"));
  assert.ok(locations.some(({ name, timeZone }) => name === "Sarawak" && timeZone === "Asia/Kuching"));

  for (const { name, latitude, longitude, timeZone } of locations) {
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
        failures.push(`${name} ${date}: missing event`);
        continue;
      }

      for (const [convention, events] of [
        ["astronomicalUpperLimb", upper],
        ["hinduMiddleLimb", middle]
      ]) {
        assert.equal(events.sunrise.localDate, date, `${name} ${date} ${convention} sunrise local date (${timeZone})`);
        assert.equal(events.sunset.localDate, date, `${name} ${date} ${convention} sunset local date (${timeZone})`);
        assert.ok(events.sunrise.jdUt1 < events.sunset.jdUt1, `${name} ${date} ${convention} event order`);
      }

      assert.ok(upper.sunrise.jdUt1 < middle.sunrise.jdUt1);
      assert.ok(middle.sunset.jdUt1 < upper.sunset.jdUt1);
    }
  }

  assert.deepEqual(failures, []);
});
