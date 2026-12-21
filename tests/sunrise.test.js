import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateLunarEvents, calculateSolarEvents } from "../src/astro/sunrise.js";

test("calculates distinct upper-limb and Hindu middle-limb solar events for Penang", async () => {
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

  // Apparent upper-limb sunrise is earlier; apparent upper-limb sunset is later.
  assert.ok(result.astronomicalUpperLimb.sunrise.jdUt1 < result.hinduMiddleLimb.sunrise.jdUt1);
  assert.ok(result.hinduMiddleLimb.sunset.jdUt1 < result.astronomicalUpperLimb.sunset.jdUt1);
  assert.ok(result.hinduMiddleLimb.sunrise.jdUt1 - result.astronomicalUpperLimb.sunrise.jdUt1 > 30 / 86400);
  assert.ok(result.astronomicalUpperLimb.sunset.jdUt1 - result.hinduMiddleLimb.sunset.jdUt1 > 30 / 86400);
});

test("handles historical dates and Singapore IANA local-time conversion", async () => {
  const swe = await initSwe3();
  const historical = calculateSolarEvents(swe, "1940-06-15", {
    latitude: 5.4164,
    longitude: 100.3327,
    elevationMeters: 10,
    timeZone: "Asia/Kuala_Lumpur"
  });
  assert.equal(historical.astronomicalUpperLimb.sunrise.localDate, "1940-06-15");
  assert.equal(historical.hinduMiddleLimb.sunset.localDate, "1940-06-15");

  const singapore = calculateSolarEvents(swe, "2026-12-20", {
    latitude: 1.3521,
    longitude: 103.8198,
    elevationMeters: 15,
    timeZone: "Asia/Singapore"
  });
  assert.equal(singapore.astronomicalUpperLimb.sunrise.localDate, "2026-12-20");
  assert.equal(singapore.hinduMiddleLimb.sunset.localDate, "2026-12-20");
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


test("calculates local Moon rise and set events independently of solar events", async () => {
  const swe = await initSwe3();
  const location = {
    latitude: 5.4164,
    longitude: 100.3327,
    elevationMeters: 10,
    timeZone: "Asia/Kuala_Lumpur"
  };
  const result = calculateLunarEvents(swe, "2026-12-20", location);

  assert.equal(result.ephemeris, "3.02.00");
  assert.equal(result.convention, "apparent upper limb with atmospheric refraction");
  assert.equal(result.date, "2026-12-20");
  assert.equal(result.timeScale, "UT1");
  for (const event of [result.moonrise, result.moonset]) {
    if (event !== null) {
      assert.ok(Number.isFinite(event.jdUt1));
      assert.match(event.localDate, /^2026-12-2[01]$/);
      assert.match(event.localTime, /^\\d{2}:\\d{2}:\\d{2}$/);
    }
  }
  assert.ok(result.moonrise !== undefined);
  assert.ok(result.moonset !== undefined);
});

test("rejects invalid lunar event dates and atmospheric inputs", async () => {
  const swe = await initSwe3();
  const location = {
    latitude: 5.4164,
    longitude: 100.3327,
    elevationMeters: 10,
    timeZone: "Asia/Kuala_Lumpur"
  };
  assert.throws(() => calculateLunarEvents(swe, "2026-02-30", location), RangeError);
  assert.throws(() => calculateLunarEvents(swe, "2026-12-20", location, { pressureHpa: -1 }), RangeError);
});
