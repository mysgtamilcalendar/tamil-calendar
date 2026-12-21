import test from "node:test";
import assert from "node:assert/strict";
import { calculateDrikLunisolarYear } from "../src/astro/drik-lunisolar-year.js";

test("Drik lunisolar year labels match the documented 60-year cycle anchors", () => {
  const parabhava = calculateDrikLunisolarYear("2026-12-20", 7);
  assert.equal(parabhava.samvatsara, "Parabhava");
  assert.equal(parabhava.vikramSamvat, 2083);
  assert.equal(parabhava.shakaSamvat, 1948);

  const priorYear = calculateDrikLunisolarYear("2027-02-10", 10);
  assert.equal(priorYear.samvatsara, "Parabhava");
  assert.equal(priorYear.vikramSamvat, 2083);
  assert.equal(priorYear.shakaSamvat, 1948);

  const newYear = calculateDrikLunisolarYear("2027-04-10", 0);
  assert.equal(newYear.samvatsara, "Plavanga");
  assert.equal(newYear.vikramSamvat, 2084);
  assert.equal(newYear.shakaSamvat, 1949);
});

test("Drik lunisolar year validates date and month inputs", () => {
  assert.throws(() => calculateDrikLunisolarYear("2026-02-30", 0), /valid Gregorian/);
  assert.throws(() => calculateDrikLunisolarYear("2026-12-20", 12), RangeError);
  assert.throws(() => calculateDrikLunisolarYear("bad", 0), RangeError);
});
