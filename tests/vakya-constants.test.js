import test from "node:test";
import assert from "node:assert/strict";
import {
  VAKYA_MAHAYUGA_DAYS,
  VAKYA_SUN_REVOLUTIONS,
  VAKYA_MOON_REVOLUTIONS,
  VAKYA_MOON_APOGEE_REVOLUTIONS,
  VAKYA_MOON_NODE_REVOLUTIONS,
  VAKYA_SUN_APOGEE_LONGITUDE_DEGREES,
  VAKYA_SUN_MANDA_PARIDHI_DEGREES,
  VAKYA_MOON_MANDA_PARIDHI_DEGREES,
  VAKYA_SUN_MAX_EQUATION_ARCMINUTES,
  VAKYA_MOON_MAX_EQUATION_ARCMINUTES,
  VAKYA_SIDEREAL_SOLAR_YEAR_DAYS,
  VAKYA_SIDEREAL_LUNAR_MONTH_DAYS,
  VAKYA_SIDEREAL_LUNAR_APOGEE_PERIOD_DAYS,
  VAKYA_SIDEREAL_LUNAR_NODE_PERIOD_DAYS,
  VAKYA_CONSTANTS_SOURCE
} from "../src/astro/vakya/constants.js";

test("classical Vakya Yuga constants match the critical edition tables", () => {
  assert.equal(VAKYA_MAHAYUGA_DAYS, 1577917500);
  assert.equal(VAKYA_SUN_REVOLUTIONS, 4320000);
  assert.equal(VAKYA_MOON_REVOLUTIONS, 57753315);
  assert.equal(VAKYA_MOON_APOGEE_REVOLUTIONS, 488122.6);
  assert.equal(VAKYA_MOON_NODE_REVOLUTIONS, 232307.7);
});

test("derived Vakya sidereal periods match the edition's comparison table", () => {
  assert.ok(Math.abs(VAKYA_SIDEREAL_SOLAR_YEAR_DAYS - 365.258681) < 0.000001);
  assert.ok(Math.abs(VAKYA_SIDEREAL_LUNAR_MONTH_DAYS - 27.321679) < 0.000001);
  assert.ok(Math.abs(VAKYA_SIDEREAL_LUNAR_APOGEE_PERIOD_DAYS - 3232.62522) < 0.001);
  assert.ok(Math.abs(VAKYA_SIDEREAL_LUNAR_NODE_PERIOD_DAYS - 6792.36) < 0.001);
});

test("Vakya correction constants and source metadata are explicit", () => {
  assert.equal(VAKYA_SUN_APOGEE_LONGITUDE_DEGREES, 78);
  assert.equal(VAKYA_SUN_MANDA_PARIDHI_DEGREES, 13.5);
  assert.equal(VAKYA_MOON_MANDA_PARIDHI_DEGREES, 31.5);
  assert.equal(VAKYA_SUN_MAX_EQUATION_ARCMINUTES, 129);
  assert.equal(VAKYA_MOON_MAX_EQUATION_ARCMINUTES, 301);
  assert.equal(VAKYA_CONSTANTS_SOURCE.year, 1962);
  assert.ok(VAKYA_CONSTANTS_SOURCE.sourceUrl.includes("VakyaKarana"));
});
