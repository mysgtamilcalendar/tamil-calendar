import test from "node:test";
import assert from "node:assert/strict";
import {
  DRIK_TITHI_NAMES_EN,
  DRIK_NAKSHATRA_NAMES_EN,
  DRIK_YOGA_NAMES_EN,
  DRIK_TITHI_NAMES_TA,
  DRIK_NAKSHATRA_NAMES_TA,
  getDrikElementNameTa,
  getDrikElementNameEn
} from "../src/astro/drik-names.js";

test("English Drik display tables contain complete segment sequences", () => {
  assert.equal(DRIK_TITHI_NAMES_EN.length, 30);
  assert.equal(DRIK_NAKSHATRA_NAMES_EN.length, 27);
  assert.equal(DRIK_YOGA_NAMES_EN.length, 27);
  assert.equal(new Set(DRIK_TITHI_NAMES_EN).size, 30);
  assert.equal(new Set(DRIK_NAKSHATRA_NAMES_EN).size, 27);
  assert.equal(new Set(DRIK_YOGA_NAMES_EN).size, 27);
  assert.equal(getDrikElementNameEn("tithi", 0), "Shukla Pratipada");
  assert.equal(getDrikElementNameEn("tithi", 14), "Purnima");
  assert.equal(getDrikElementNameEn("tithi", 29), "Amavasya");
  assert.equal(getDrikElementNameEn("nakshatra", 26), "Revati");
  assert.equal(getDrikElementNameEn("yoga", 26), "Vaidhriti");
});

test("English Karana labels follow the traditional 60-half-tithi sequence", () => {
  const expected = [
    "Kimstughna", "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
    "Shakuni", "Chatushpada", "Naga"
  ];
  assert.equal(expected.length, 60);
  expected.forEach((name, index) => assert.equal(getDrikElementNameEn("karana", index), name));
});

test("Drik English name lookup rejects invalid indexes and unknown elements", () => {
  assert.throws(() => getDrikElementNameEn("tithi", -1), RangeError);
  assert.throws(() => getDrikElementNameEn("nakshatra", 27), RangeError);
  assert.throws(() => getDrikElementNameEn("yoga", 1.5), TypeError);
  assert.throws(() => getDrikElementNameEn("weekday", 0), RangeError);
});

test("Tamil Tithi and Nakshatra display tables are complete", () => {
  assert.equal(DRIK_TITHI_NAMES_TA.length, 30);
  assert.equal(DRIK_NAKSHATRA_NAMES_TA.length, 27);
  assert.equal(getDrikElementNameTa("tithi", 0), "பிரதமை");
  assert.equal(getDrikElementNameTa("tithi", 14), "பௌர்ணமி");
  assert.equal(getDrikElementNameTa("tithi", 29), "அமாவாசை");
  assert.equal(getDrikElementNameTa("nakshatra", 2), "கார்த்திகை");
  assert.equal(getDrikElementNameTa("nakshatra", 26), "ரேவதி");
  assert.equal(getDrikElementNameTa("yoga", 0), null);
  assert.equal(getDrikElementNameTa("karana", 0), null);
});
