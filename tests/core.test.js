import test from "node:test";
import assert from "node:assert/strict";
import { LOCATIONS, getLocation } from "../src/data/locations.js";
import {
  normalizeDegrees,
  validateCoordinates,
  validateTimeZone,
  parseOffsetDateTime,
  toJulianDay,
  getLocalDateParts,
  secondsBetween
} from "../src/core/astro-time.js";

test("normalizes angles into [0, 360)", () => {
  assert.equal(normalizeDegrees(360), 0);
  assert.equal(normalizeDegrees(-10), 350);
  assert.equal(normalizeDegrees(725), 5);
  assert.throws(() => normalizeDegrees(Number.NaN), TypeError);
});

test("validates geographic coordinate ranges", () => {
  assert.deepEqual(validateCoordinates(5.4141, 100.3288), { latitude: 5.4141, longitude: 100.3288 });
  assert.throws(() => validateCoordinates(91, 0), RangeError);
  assert.throws(() => validateCoordinates(0, 181), RangeError);
});

test("accepts the configured IANA time zones", () => {
  for (const zone of ["Asia/Kuala_Lumpur", "Asia/Kuching", "Asia/Singapore"]) {
    assert.equal(validateTimeZone(zone), zone);
  }
  assert.throws(() => validateTimeZone("Not/A_Timezone"), RangeError);
});

test("requires an explicit offset for date-time instants", () => {
  assert.equal(parseOffsetDateTime("2026-12-01T00:00:00+08:00"), Date.parse("2026-11-30T16:00:00Z"));
  assert.throws(() => parseOffsetDateTime("2026-12-01T00:00:00"), TypeError);
});

test("converts Unix epoch to Julian Day", () => {
  assert.equal(toJulianDay(0), 2440587.5);
});

test("converts an instant to the correct local civil date", () => {
  assert.deepEqual(
    getLocalDateParts("2026-11-30T16:30:00Z", "Asia/Kuala_Lumpur"),
    { year: 2026, month: 12, day: 1 }
  );
  assert.deepEqual(
    getLocalDateParts("2026-11-30T16:30:00Z", "Asia/Singapore"),
    { year: 2026, month: 12, day: 1 }
  );
});

test("calculates elapsed seconds between offset-aware instants", () => {
  assert.equal(secondsBetween("2026-12-01T07:00:00+08:00", "2026-12-01T07:01:00+08:00"), 60);
});

test("contains all 17 supported regional selections with valid coordinates and time zones", () => {
  assert.equal(LOCATIONS.length, 17);
  for (const location of LOCATIONS) {
    assert.ok(getLocation(location.id));
    validateCoordinates(location.latitude, location.longitude);
    validateTimeZone(location.timeZone);
    assert.equal(location.coordinateStatus, "provisional");
  }
});

test("Penang and Singapore have distinct coordinates and valid local zones", () => {
  const penang = getLocation("penang");
  const singapore = getLocation("singapore");
  assert.notDeepEqual(
    [penang.latitude, penang.longitude],
    [singapore.latitude, singapore.longitude]
  );
  assert.equal(penang.timeZone, "Asia/Kuala_Lumpur");
  assert.equal(singapore.timeZone, "Asia/Singapore");
});
