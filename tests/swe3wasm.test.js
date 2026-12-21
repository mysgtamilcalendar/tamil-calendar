import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";

let swe;
test("initializes official Swiss Ephemeris 3 WebAssembly module", async () => {
  swe = await initSwe3();
  assert.equal(swe.version(), "3.02.00");
});

test("calculates finite geocentric Sun and Moon positions throughout 1940-2100", async () => {
  if (!swe) swe = await initSwe3();
  for (const year of [1940, 1984, 2000, 2026, 2050, 2100]) {
    const jd = swe.julday(year, 6, 15, 12, swe.SE_GREG_CAL);
    for (const body of [swe.SE_SUN, swe.SE_MOON]) {
      const result = swe.calc_ut(jd, body, swe.SEFLG_SWIEPH | swe.SEFLG_SPEED);
      assert.notEqual(result.retflag, swe.ERR, result.serr || `calculation failed for ${year}`);
      assert.ok(Number.isFinite(result.xx[0]), `longitude must be finite for ${year}`);
      assert.ok(result.xx[0] >= 0 && result.xx[0] < 360, `longitude must be normalized for ${year}`);
      assert.ok(Number.isFinite(result.xx[3]), `longitude speed must be finite for ${year}`);
    }
  }
});

test("calculates Lahiri sidereal Moon longitude and ayanamsa", async () => {
  if (!swe) swe = await initSwe3();
  const jd = swe.julday(2026, 12, 11, 12, swe.SE_GREG_CAL);
  swe.set_sid_mode(swe.SE_SIDM_LAHIRI);
  const ayanamsa = swe.get_ayanamsa_ex_ut(jd, swe.SEFLG_SWIEPH);
  const result = swe.calc_ut(jd, swe.SE_MOON, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
  assert.notEqual(result.retflag, swe.ERR, result.serr || "sidereal Moon calculation failed");
  assert.ok(Number.isFinite(ayanamsa.daya));
  assert.ok(ayanamsa.daya > 0 && ayanamsa.daya < 40);
  assert.ok(Number.isFinite(result.xx[0]));
  assert.ok(result.xx[0] >= 0 && result.xx[0] < 360);
});

