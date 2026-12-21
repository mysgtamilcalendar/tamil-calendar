import test from "node:test";
import assert from "node:assert/strict";
import { signedAngularDifference, sortBoundarySamples, compareBoundaryPositions } from "../scripts/compare-jpl-tithi-karana-boundaries.mjs";

test("signed angular difference wraps correctly across 360 degrees", () => {
  assert.ok(Math.abs(signedAngularDifference(0.01, 359.99) - 0.02) < 1e-9);
});

test("JPL boundary comparison estimates zero offset when the reference matches the target angle", async () => {
  const sample = {
    id: "2000-01-01-tithi", date: "2000-01-01", kind: "tithi",
    boundaryJdUt1: 2451545, boundaryJdTT: 2451545.0007,
    targetAngleDeg: 120, currentIndex: 9, nextIndex: 10
  };
  const swe = {
    SE_SUN: 0, SE_MOON: 1, SEFLG_SWIEPH: 2, ERR: -1,
    calc: (jd, body) => ({ retflag: 2, xx: [body === 0 ? 100 : 220 + (jd - sample.boundaryJdTT) * 10] })
  };
  const rows = [{ inputJulianDayTT: sample.boundaryJdTT, longitudeDeg: 100 }];
  const moonRows = [{ inputJulianDayTT: sample.boundaryJdTT, longitudeDeg: 220 }];
  const result = await compareBoundaryPositions([sample], rows, moonRows, swe);
  assert.equal(result.length, 1);
  assert.ok(Math.abs(result[0].signedResidualArcsec) < 1e-9);
  assert.ok(Math.abs(result[0].estimatedBoundaryOffsetSeconds) < 1e-9);
});


test("boundary sample ordering matches Horizons chronological output", () => {
  const input = [
    { id: "late", boundaryJdTT: 20 },
    { id: "early", boundaryJdTT: 10 },
    { id: "middle", boundaryJdTT: 15 }
  ];
  assert.deepEqual(sortBoundarySamples(input).map(item => item.id), ["early", "middle", "late"]);
});
