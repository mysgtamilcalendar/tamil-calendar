import test from "node:test";
import assert from "node:assert/strict";
import { compareHorizonsElongations } from "../scripts/compare-jpl-horizons-elongation.mjs";

test("JPL and Swiss geocentric elongation comparison reports finite angular differences", async () => {
  const capture = {
    provider: "NASA/JPL Horizons",
    queryConvention: { timeScale: "TT" },
    captures: [
      { target: { id: "10", name: "Sun" }, rows: [
        { date: "2000-01-01", inputJulianDayTT: 2451545, longitudeDeg: 280 }
      ] },
      { target: { id: "301", name: "Moon" }, rows: [
        { date: "2000-01-01", inputJulianDayTT: 2451545, longitudeDeg: 223 }
      ] }
    ]
  };
  const swe = {
    SE_SUN: 0, SE_MOON: 1, SEFLG_SWIEPH: 2, ERR: -1, version: () => "test",
    calc: (jd, body) => ({ retflag: 2, xx: [body === 0 ? 280.25 : 223.25] })
  };
  const result = await compareHorizonsElongations(capture, swe);
  assert.equal(result.result.sampleCount, 1);
  assert.equal(result.result.maxAbsoluteDifferenceArcsec, 0);
  assert.equal(result.result.rmsDifferenceArcsec, 0);
});

test("JPL and Swiss elongation comparison rejects incomplete reference captures", async () => {
  await assert.rejects(
    compareHorizonsElongations({ provider: "NASA/JPL Horizons", captures: [] }, {}),
    /must include Sun/
  );
});
