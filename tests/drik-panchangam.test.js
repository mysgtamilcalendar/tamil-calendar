import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikPanchangamBoundaries, karanaName, normalizeDegrees } from "../src/astro/drik-panchangam.js";

test("angle normalization and traditional karana sequence are bounded", () => {
  assert.equal(normalizeDegrees(-1), 359);
  assert.equal(normalizeDegrees(720), 0);
  assert.equal(karanaName(0), "Kimstughna");
  assert.equal(karanaName(1), "Bava");
  assert.equal(karanaName(7), "Vishti");
  assert.equal(karanaName(57), "Shakuni");
  assert.equal(karanaName(58), "Chatushpada");
  assert.equal(karanaName(59), "Naga");
  assert.throws(() => karanaName(60), RangeError);
});

test("Drik tithi, nakshatra, yoga and karana next boundaries are bracketed", async () => {
  const swe = await initSwe3();
  const jdUt1 = swe.julday(2026, 12, 20, 12, swe.SE_GREG_CAL);
  const result = calculateDrikPanchangamBoundaries(swe, jdUt1, { toleranceSeconds: 0.5 });

  assert.equal(result.standard, "Drik Ganita");
  assert.equal(result.ephemeris, "3.02.00");
  assert.equal(result.ayanamsa, "Lahiri");
  assert.ok(result.indices.tithi >= 0 && result.indices.tithi < 30);
  assert.ok(result.indices.nakshatra >= 0 && result.indices.nakshatra < 27);
  assert.ok(result.indices.yoga >= 0 && result.indices.yoga < 27);
  assert.ok(result.indices.karana >= 0 && result.indices.karana < 60);

  for (const key of ["tithi", "nakshatra", "yoga", "karana"]) {
    const boundary = result.boundaries[key];
    assert.ok(boundary.boundaryJdUt1 > jdUt1, `${key} boundary must be in the future`);
    assert.ok(boundary.secondsUntilBoundary > 0);
    assert.ok(boundary.secondsUntilBoundary < 3 * 86400);
    assert.ok(boundary.nextIndex >= 0);
  }
});

test("boundary search rejects invalid dates and invalid tolerances", async () => {
  const swe = await initSwe3();
  assert.throws(() => calculateDrikPanchangamBoundaries(swe, Number.NaN), TypeError);
  assert.throws(() => calculateDrikPanchangamBoundaries(swe, 2460000, { toleranceSeconds: 0 }), RangeError);
});
