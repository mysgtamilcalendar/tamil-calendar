import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

test("calculates separate astronomical and Panchangam solar events for Penang", async () => {
  const swe = await initSwe3();
  const result = calculateSolarEvents(swe, "2026-12-20", {
    latitude: 5.4164,
    longitude: 100.3327,
    elevationMeters: 10,
    timeZone: "Asia/Kuala_Lumpur"
  });

  assert.equal(result.ephemeris, "3.02.00");
  for (const convention of ["astronomicalUpperLimb", "hinduMiddleLimb"]) {
    assert.ok(result[convention].sunrise);
    assert.ok(result[convention].sunset);
    assert.equal(result[convention].sunrise.localDate, "2026-12-20");
    assert.equal(result[convention].sunset.localDate, "2026-12-20");
    assert.ok(result[convention].sunrise.jdUt1 < result[convention].sunset.jdUt1);
  }

  // Astronomical upper-limb sunrise occurs before the Hindu centre crossing;
  // astronomical upper-limb sunset occurs after the Hindu centre crossing.
  assert.ok(result.astronomicalUpperLimb.sunrise.jdUt1 < result.hinduMiddleLimb.sunrise.jdUt1);
  assert.ok(result.hinduMiddleLimb.sunset.jdUt1 < result.astronomical.sunset.jdUt1);
  assert.ok(result.hinduMiddleLimb.sunrise.jdUt1 - result.astronomical.sunrise.jdUt1 > 30 / 86400);
  assert.ok(result.astronomical.sunset.jdUt1 - result.Hindu middle-limb.sunset.jdUt1 > 30 / 86400);
});

test("handles historical dates and Singapore IANA local-time conversion", async () => {
  const swe = await initSwe3();
  const historical = calculateSolarEvents(swe, "1940-06-15", {
    latitude: 5.4164,
    longitude: 100.3327,
    elevationMeters: 10,
    timeZone: "Asia/Kuala_Lumpur"
  });
  assert.equal(historical.astronomical.sunrise.localDate, "1940-06-15");
  assert.equal(historical.panchangam.sunset.localDate, "1940-06-15");

  const singapore = calculateSolarEvents(swe, "2026-12-20", {
    latitude: 1.3521,
    longitude: 103.8198,
    elevationMeters: 15,
    timeZone: "Asia/Singapore"
  });
  assert.equal(singapore.astronomical.sunrise.localDate, "2026-12-20");
  assert.equal(singapore.panchangam.sunset.localDate, "2026-12-20");
});

test("rejects invalid dates, coordinates and time zones", async () => {
  const swe = await initSwe3();
  const valid = {
    latitude: 5.4164,
    longitude: 100.3327,
    elevationMeters: 10,
    timeZone: "Asia/Kuala_Lumpur"
  };
  assert.throws(() => calculateSolarEvents(swe, "2026-02-30", valid), RangeError);
  assert.throws(() => calculateSolarEvents(swe, "2026-12-20", { ...valid, latitude: 91 }), RangeError);
  assert.throws(() => calculateSolarEvents(swe, "2026-12-20", { ...valid, timeZone: "Not/A_Zone" }), RangeError);
});
