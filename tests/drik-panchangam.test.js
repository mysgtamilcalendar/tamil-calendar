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

test("next-boundary solver handles the 360-to-0 degree wrap", async () => {
  const { findNextAngularBoundary } = await import("../src/astro/drik-panchangam.js");
  const start = 2460000;
  const definition = {
    key: "synthetic",
    step: 12,
    count: 30,
    read: (jd) => (350 + (jd - start) * 15) % 360
  };
  const boundary = findNextAngularBoundary({}, start, definition, { toleranceSeconds: 0.1 });
  const expectedSeconds = (10 / 15) * 86400;
  assert.equal(boundary.currentIndex, 29);
  assert.equal(boundary.nextIndex, 0);
  assert.ok(Math.abs(boundary.secondsUntilBoundary - expectedSeconds) <= 0.2);
  assert.ok(boundary.targetAngle < 1e-9 || boundary.targetAngle > 360 - 1e-9);
});


test("Drik boundary solver remains finite across the supported 1940-2100 date span", async () => {
  const swe = await initSwe3();
  const samples = [
    [1940, 1, 1], [1955, 6, 15], [1970, 12, 31], [1984, 7, 15],
    [2000, 1, 1], [2010, 6, 30], [2026, 12, 20], [2040, 2, 29],
    [2050, 6, 15], [2075, 9, 1], [2100, 12, 31]
  ];

  for (const [year, month, day] of samples) {
    const jdUt1 = swe.julday(year, month, day, 12, swe.SE_GREG_CAL);
    const result = calculateDrikPanchangamBoundaries(swe, jdUt1, { toleranceSeconds: 0.5 });

    for (const key of ["tithi", "nakshatra", "yoga", "karana"]) {
      const boundary = result.boundaries[key];
      assert.ok(Number.isFinite(boundary.boundaryJdUt1), `${key} boundary must be finite for ${year}-${month}-${day}`);
      assert.ok(boundary.boundaryJdUt1 > jdUt1, `${key} boundary must be in the future for ${year}-${month}-${day}`);
      assert.ok(boundary.secondsUntilBoundary > 0 && boundary.secondsUntilBoundary <= 3 * 86400);
      assert.equal(boundary.currentIndex, result.indices[key]);
      assert.equal(boundary.nextIndex, (result.indices[key] + 1) % ({ tithi: 30, nakshatra: 27, yoga: 27, karana: 60 })[key]);
    }
  }
});


test("Drik boundaries cross the expected angular segment in the Swiss Ephemeris self-check", async () => {
  const swe = await initSwe3();
  const step = { tithi: 12, nakshatra: 360 / 27, yoga: 360 / 27, karana: 6 };
  const count = { tithi: 30, nakshatra: 27, yoga: 27, karana: 60 };
  const angleAt = (jd, key) => {
    swe.set_sid_mode(swe.SE_SIDM_LAHIRI);
    const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
    const sun = swe.calc_ut(jd, swe.SE_SUN, flags);
    const moon = swe.calc_ut(jd, swe.SE_MOON, flags);
    assert.notEqual(sun.retflag, swe.ERR);
    assert.notEqual(moon.retflag, swe.ERR);
    const norm = value => ((value % 360) + 360) % 360;
    if (key === "nakshatra") return norm(moon.xx[0]);
    if (key === "yoga") return norm(sun.xx[0] + moon.xx[0]);
    return norm(moon.xx[0] - sun.xx[0]);
  };
  const dates = [[1940, 1, 1], [1984, 10, 31], [2026, 12, 20], [2100, 12, 31]];

  for (const [year, month, day] of dates) {
    const jd = swe.julday(year, month, day, 12, swe.SE_GREG_CAL);
    const result = calculateDrikPanchangamBoundaries(swe, jd);
    for (const key of Object.keys(step)) {
      const boundary = result.boundaries[key];
      const before = angleAt(boundary.boundaryJdUt1 - 10 / 86400, key);
      const after = angleAt(boundary.boundaryJdUt1 + 10 / 86400, key);
      const beforeIndex = Math.floor(before / step[key]);
      const afterIndex = Math.floor(after / step[key]);
      assert.equal(beforeIndex, boundary.currentIndex, `${key} before-boundary index at ${year}-${month}-${day}`);
      assert.equal(afterIndex, boundary.nextIndex, `${key} after-boundary index at ${year}-${month}-${day}`);
      assert.equal(afterIndex, (beforeIndex + 1) % count[key]);
    }
  }
});


test("Drik nakshatra and yoga transitions remain correctly indexed across 1940-2100 samples", async () => {
  const swe = await initSwe3();
  const samples = [
    [1940, 1, 1], [1955, 6, 15], [1970, 12, 31], [1984, 10, 31],
    [2000, 1, 1], [2010, 6, 30], [2026, 12, 20], [2040, 2, 29],
    [2050, 6, 15], [2075, 9, 1], [2100, 12, 31]
  ];
  const step = 360 / 27;
  const norm = value => ((value % 360) + 360) % 360;
  const angleAt = (jd, key) => {
    swe.set_sid_mode(swe.SE_SIDM_LAHIRI);
    const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
    const sun = swe.calc_ut(jd, swe.SE_SUN, flags);
    const moon = swe.calc_ut(jd, swe.SE_MOON, flags);
    assert.notEqual(sun.retflag, swe.ERR);
    assert.notEqual(moon.retflag, swe.ERR);
    return key === "nakshatra" ? norm(moon.xx[0]) : norm(sun.xx[0] + moon.xx[0]);
  };

  for (const [year, month, day] of samples) {
    const jd = swe.julday(year, month, day, 12, swe.SE_GREG_CAL);
    const result = calculateDrikPanchangamBoundaries(swe, jd);
    for (const key of ["nakshatra", "yoga"]) {
      const boundary = result.boundaries[key];
      const before = angleAt(boundary.boundaryJdUt1 - 2 / 86400, key);
      const after = angleAt(boundary.boundaryJdUt1 + 2 / 86400, key);
      const beforeIndex = Math.floor(before / step);
      const afterIndex = Math.floor(after / step);
      assert.equal(beforeIndex, boundary.currentIndex, key + " pre-transition index at " + year + "-" + month + "-" + day);
      assert.equal(afterIndex, boundary.nextIndex, key + " post-transition index at " + year + "-" + month + "-" + day);
      assert.equal(afterIndex, (beforeIndex + 1) % 27);
      assert.ok(boundary.secondsUntilBoundary > 0 && boundary.secondsUntilBoundary <= 3 * 86400);
    }
  }
});
