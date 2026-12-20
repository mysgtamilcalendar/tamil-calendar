import test from "node:test";
import assert from "node:assert/strict";
import { divideDaylightIntoEight } from "../src/astro/daylight.js";

test("divides daylight into eight contiguous equal parts", () => {
  const sunrise = Date.UTC(2026, 5, 1, 6, 0, 0);
  const sunset = Date.UTC(2026, 5, 1, 18, 0, 0);
  const result = divideDaylightIntoEight(sunrise, sunset);

  assert.equal(result.daylightDurationMs, 12 * 60 * 60 * 1000);
  assert.equal(result.partDurationMs, 90 * 60 * 1000);
  assert.equal(result.parts.length, 8);
  assert.equal(result.parts[0].startEpochMs, sunrise);
  assert.equal(result.parts[7].endEpochMs, sunset);

  for (let i = 0; i < 8; i++) {
    assert.equal(result.parts[i].part, i + 1);
    assert.equal(result.parts[i].endEpochMs - result.parts[i].startEpochMs, result.partDurationMs);
    if (i > 0) assert.equal(result.parts[i - 1].endEpochMs, result.parts[i].startEpochMs);
  }
});

test("supports non-12-hour daylight without assuming fixed clock times", () => {
  const sunrise = Date.UTC(2026, 11, 1, 7, 12, 0);
  const sunset = Date.UTC(2026, 11, 1, 18, 48, 0);
  const result = divideDaylightIntoEight(sunrise, sunset);

  assert.equal(result.daylightDurationMs, 11 * 60 * 60 * 1000 + 36 * 60 * 1000);
  assert.equal(result.partDurationMs, result.daylightDurationMs / 8);
  assert.equal(result.parts[0].startEpochMs, sunrise);
  assert.equal(result.parts[7].endEpochMs, sunset);
});

test("rejects invalid and reversed daylight intervals", () => {
  assert.throws(() => divideDaylightIntoEight(NaN, 100), TypeError);
  assert.throws(() => divideDaylightIntoEight(100, Infinity), TypeError);
  assert.throws(() => divideDaylightIntoEight(100, 100), RangeError);
  assert.throws(() => divideDaylightIntoEight(101, 100), RangeError);
});
