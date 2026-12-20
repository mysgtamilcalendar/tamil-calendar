import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

// Coordinates are copied from the app's current STATE_COORDS table.
// This verifies calculation behavior at configured points, not coordinate accuracy.
const locations = [
  ["Perlis", 6.44, 100.20],
  ["Kedah", 5.99, 100.47],
  ["Penang", 5.3655, 100.4602],
  ["Perak", 4.60, 101.09],
  ["Selangor", 3.0738, 101.5183],
  ["Kuala Lumpur", 3.1390, 101.6869],
  ["Putrajaya", 2.9264, 101.6964],
  ["Negeri Sembilan", 2.7258, 101.9424],
  ["Melaka", 2.1896, 102.2501],
  ["Johor", 1.4927, 103.7414],
  ["Pahang", 3.8126, 103.3256],
  ["Terengganu", 5.3117, 103.1324],
  ["Kelantan", 6.1254, 102.2381],
  ["Labuan", 5.2831, 115.2308],
  ["Sabah", 5.9804, 116.0735],
  ["Sarawak", 1.5533, 110.3592],
  ["Singapore", 1.3521, 103.8198]
];
const dates = ["2026-03-20", "2026-06-21", "2026-12-20"];

test("all 17 configured calendar locations return ordered solar events in both conventions", async () => {
  const swe = await initSwe3();
  const failures = [];

  for (const [name, latitude, longitude] of locations) {
    for (const date of dates) {
      const result = calculateSolarEvents(swe, date, {
        latitude,
        longitude,
        elevationMeters: 0,
        timeZone: "Asia/Kuala_Lumpur"
      });

      for (const convention of ["astronomicalUpperLimb", "hinduMiddleLimb"]) {
        const events = result[convention];
        if (!events.sunrise || !events.sunset) {
          failures.push(`${name} ${date} ${convention}: missing sunrise or sunset`);
          continue;
        }
        assert.equal(events.sunrise.localDate, date, `${name} ${date} ${convention} sunrise local date`);
        assert.equal(events.sunset.localDate, date, `${name} ${date} ${convention} sunset local date`);
        assert.ok(events.sunrise.jdUt1 < events.sunset.jdUt1, `${name} ${date} ${convention} event order`);
      }

      assert.ok(
        result.astronomicalUpperLimb.sunrise.jdUt1 < result.hinduMiddleLimb.sunrise.jdUt1,
        `${name} ${date}: apparent upper-limb sunrise should precede Hindu centre crossing`
      );
      assert.ok(
        result.panchangam.sunset.jdUt1 < result.astronomical.sunset.jdUt1,
        `${name} ${date}: Hindu centre crossing should precede apparent upper-limb sunset`
      );
    }
  }

  assert.deepEqual(failures, []);
});
