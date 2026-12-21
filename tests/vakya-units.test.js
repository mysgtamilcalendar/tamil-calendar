import test from "node:test";
import assert from "node:assert/strict";
import {
  ghatiToSeconds,
  secondsToGhati,
  rasiSexagesimalToDegrees,
  degreesToRasiSexagesimal
} from "../src/astro/vakya/units.js";

test("one ghati is 24 minutes and one vinadi is 24 seconds", () => {
  assert.equal(ghatiToSeconds(1), 1440);
  assert.equal(ghatiToSeconds(0, 1), 24);
  assert.equal(ghatiToSeconds(2, 30), 3600);
});

test("converts elapsed seconds to ghati, vinadi and residual seconds", () => {
  assert.deepEqual(secondsToGhati(4320), { ghati: 3, vinadi: 0, seconds: 0 });
  assert.deepEqual(secondsToGhati(1464), { ghati: 1, vinadi: 1, seconds: 0 });
  assert.deepEqual(secondsToGhati(1489), { ghati: 1, vinadi: 2, seconds: 1 });
});

test("converts rasi-based sexagesimal longitude to decimal degrees", () => {
  assert.equal(rasiSexagesimalToDegrees({
    rasi: 1, degrees: 2, minutes: 30, seconds: 0
  }), 32.5);
});

test("converts decimal longitude to rasi degrees minutes seconds", () => {
  assert.deepEqual(degreesToRasiSexagesimal(32.5), {
    rasi: 1, degrees: 2, minutes: 30, seconds: 0
  });
  assert.deepEqual(degreesToRasiSexagesimal(360), {
    rasi: 0, degrees: 0, minutes: 0, seconds: 0
  });
});

test("sexagesimal helpers reject invalid units and values", () => {
  assert.throws(() => ghatiToSeconds(-1), RangeError);
  assert.throws(() => ghatiToSeconds(1, 60), RangeError);
  assert.throws(() => secondsToGhati(-1), RangeError);
  assert.throws(() => rasiSexagesimalToDegrees({ rasi: 12, degrees: 0 }), RangeError);
  assert.throws(() => rasiSexagesimalToDegrees({ rasi: 0, degrees: 30 }), RangeError);
  assert.throws(() => degreesToRasiSexagesimal(Number.NaN), TypeError);
});
