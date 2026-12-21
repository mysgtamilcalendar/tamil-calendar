import test from "node:test";
import assert from "node:assert/strict";
import { calculateDayPeriods } from "../src/astro/day-periods.js";

const rahu = [8, 2, 7, 5, 6, 4, 3];
const yamaganda = [5, 4, 3, 2, 1, 7, 6];
const gulika = [7, 6, 5, 4, 3, 2, 1];
const weekdays = [
  "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23",
  "2026-12-24", "2026-12-25", "2026-12-26"
];

test("calculates Rahu Kalam, Yamaganda and Gulika segments for all weekdays", () => {
  for (let weekday = 0; weekday < 7; weekday++) {
    const periods = calculateDayPeriods(weekdays[weekday], 2450000, 2450000.5, 2450001);
    assert.equal(periods.weekday, weekday);
    assert.equal(periods.rahuKalam.segmentNumber, rahu[weekday]);
    assert.equal(periods.yamaganda.segmentNumber, yamaganda[weekday]);
    assert.equal(periods.gulikaKalam.segmentNumber, gulika[weekday]);
    for (const period of [periods.rahuKalam, periods.yamaganda, periods.gulikaKalam]) {
      assert.ok(period.startJdUt1 >= 2450000);
      assert.ok(period.endJdUt1 <= 2450000.5);
      assert.ok(period.endJdUt1 > period.startJdUt1);
    }
  }
});

test("calculates the 8th daytime and 14th nighttime muhurta windows", () => {
  const sunrise = 2450000;
  const sunset = 2450000.5;
  const nextSunrise = 2450001;
  const periods = calculateDayPeriods("2026-12-20", sunrise, sunset, nextSunrise);

  assert.equal(periods.madhyahna.partNumber, 3);
  assert.equal(periods.aparahna.partNumber, 4);
  assert.equal(periods.pradosha.muhurtas, 3);
  assert.equal(periods.nishita.muhurtaNumber, 8);
  assert.equal(periods.abhijitMuhurta.muhurtaNumber, 8);
  assert.equal(periods.abhijitMuhurta.startJdUt1, sunrise + 0.5 * 7 / 15);
  assert.equal(periods.abhijitMuhurta.endJdUt1, sunrise + 0.5 * 8 / 15);
  assert.equal(periods.brahmaMuhurta.muhurtaNumber, 14);
  assert.equal(periods.brahmaMuhurta.startJdUt1, sunset + 0.5 * 13 / 15);
  assert.equal(periods.brahmaMuhurta.endJdUt1, sunset + 0.5 * 14 / 15);
});

test("generates continuous day and night planetary horas", () => {
  const periods = calculateDayPeriods("2026-12-20", 2450000, 2450000.5, 2450001);
  assert.equal(periods.hora.day.length, 12);
  assert.equal(periods.hora.night.length, 12);
  assert.equal(periods.hora.day[0].planet, "Sun");
  assert.equal(periods.hora.day[1].planet, "Venus");
  assert.equal(periods.hora.night[0].planet, "Jupiter");
  assert.equal(periods.hora.night.at(-1).endJdUt1, 2450001);
  for (let i = 1; i < 12; i++) {
    assert.equal(periods.hora.day[i - 1].endJdUt1, periods.hora.day[i].startJdUt1);
    assert.equal(periods.hora.night[i - 1].endJdUt1, periods.hora.night[i].startJdUt1);
  }
});

test("rejects invalid dates and reversed solar-day boundaries", () => {
  assert.throws(() => calculateDayPeriods("2026-02-30", 2450000, 2450000.5, 2450001), RangeError);
  assert.throws(() => calculateDayPeriods("2026-12-20", 2450000.5, 2450000, 2450001), RangeError);
  assert.throws(() => calculateDayPeriods("2026-12-20", 2450000, 2450000.5, NaN), TypeError);
});
