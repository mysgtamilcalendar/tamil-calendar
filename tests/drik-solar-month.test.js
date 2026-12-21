import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikSolarMonth } from "../src/astro/drik-solar-month.js";

function addOneDay(date) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`;
}

const kualaLumpur = {
  latitude: 3.139,
  longitude: 101.6869,
  elevationMeters: 0,
  timeZone: "Asia/Kuala_Lumpur"
};

test("calculates Drik Souramana month names for reference dates", async () => {
  const swe = await initSwe3();
  const cases = [
    { date: "2026-03-20", month: "Panguni", sign: "Meena", index: 11, year: "Vishvavasu", ritu: "Shishira", ayana: "Uttarayana" },
    { date: "2027-04-10", month: "Panguni", sign: "Meena", index: 11, year: "Parabhava", ritu: "Shishira", ayana: "Uttarayana" },
    { date: "2026-04-20", month: "Chithirai", sign: "Mesha", index: 0, year: "Parabhava", ritu: "Vasantha", ayana: "Uttarayana" },
    { date: "2027-04-20", month: "Chithirai", sign: "Mesha", index: 0, year: "Plavanga", ritu: "Vasantha", ayana: "Uttarayana" },
    { date: "2026-06-21", month: "Aani", sign: "Mithuna", index: 2, year: "Parabhava", ritu: "Grishma", ayana: "Uttarayana" },
    { date: "2026-09-22", month: "Purattasi", sign: "Kanya", index: 5, year: "Parabhava", ritu: "Varsha", ayana: "Dakshinayana" },
    { date: "2026-12-20", month: "Margazhi", sign: "Dhanus", index: 8, year: "Parabhava", ritu: "Hemanta", ayana: "Dakshinayana" },
    { date: "2027-01-15", month: "Thai", sign: "Makara", index: 9, year: "Parabhava", ritu: "Hemanta", ayana: "Uttarayana" }
  ];

  for (const item of cases) {
    const result = calculateDrikSolarMonth(swe, item.date, kualaLumpur, {
      sunriseConvention: "hinduMiddleLimb"
    });
    assert.equal(result.status, "experimental-drik-solar-month-not-production-data");
    assert.equal(result.monthStartRule, "tamil-sunset-rule");
    assert.equal(result.tamilMonth, item.month);
    assert.equal(result.signName, item.sign);
    assert.equal(result.signIndex, item.index);
    assert.equal(result.samvatsara, item.year);
    assert.equal(result.ritu, item.ritu);
    assert.equal(result.ayana, item.ayana);
    assert.ok(result.monthStartDate <= item.date);
    assert.equal(result.monthStartSunrise.localDate, result.monthStartDate);
    assert.equal(
      result.monthStartDate,
      result.ingressJdUt1 < result.ingressDateSunset.jdUt1
        ? result.ingressLocal.date
        : addOneDay(result.ingressLocal.date)
    );
    assert.equal(result.monthStartSunrise.localDate, result.monthStartDate);
  }
});

test("supports the full historical and future year range", async () => {
  const swe = await initSwe3();
  const expectedYears = { "1940-06-15": "Vikrama", "2100-12-31": "Raudri" };
  for (const date of ["1940-06-15", "2100-12-31"]) {
    const result = calculateDrikSolarMonth(swe, date, kualaLumpur, {
      sunriseConvention: "astronomicalUpperLimb"
    });
    assert.ok(result.signIndex >= 0 && result.signIndex < 12);
    assert.equal(result.samvatsara, expectedYears[date]);
    assert.ok(result.monthStartDate <= date);
    assert.equal(result.monthStartSunrise.localDate, result.monthStartDate);
  }
});

test("requires an explicit sunrise convention", async () => {
  const swe = await initSwe3();
  assert.throws(
    () => calculateDrikSolarMonth(swe, "2026-12-20", kualaLumpur),
    /sunriseConvention must explicitly/
  );
});


test("repeats the 60-year Samvatsara cycle at its 1987 Prabhava anchor", async () => {
  const swe = await initSwe3();
  for (const date of ["1987-04-20", "2047-04-20"]) {
    const result = calculateDrikSolarMonth(swe, date, kualaLumpur, {
      sunriseConvention: "hinduMiddleLimb"
    });
    assert.equal(result.samvatsara, "Prabhava");
    assert.equal(result.samvatsaraIndex, 0);
  }
});


test("uses the Tamil same-day rule when Mesha Sankranti occurs before sunset", async () => {
  const swe = await initSwe3();
  const result = calculateDrikSolarMonth(swe, "2026-04-20", kualaLumpur, {
    sunriseConvention: "hinduMiddleLimb"
  });
  assert.ok(result.ingressJdUt1 < result.ingressDateSunset.jdUt1);
  assert.equal(result.monthStartDate, result.ingressLocal.date);
});


test("starts the Tamil solar month on the next date when Sankranti is after sunset", async () => {
  const swe = await initSwe3();
  const result = calculateDrikSolarMonth(swe, "2026-10-20", kualaLumpur, {
    sunriseConvention: "hinduMiddleLimb"
  });
  assert.ok(result.ingressJdUt1 > result.ingressDateSunset.jdUt1);
  assert.equal(result.monthStartDate, addOneDay(result.ingressLocal.date));
  assert.equal(result.monthStartSunrise.localDate, result.monthStartDate);
});


test("calculates Tamil solar month day numbers for Pongal, Puthandu and Aadi 18", async () => {
  const swe = await initSwe3();
  const cases = [
    { date: "2026-01-14", month: "Thai", day: 1 },
    { date: "2026-04-14", month: "Chithirai", day: 1 },
    { date: "2026-08-03", month: "Aadi", day: 18 }
  ];
  for (const item of cases) {
    const result = calculateDrikSolarMonth(swe, item.date, kualaLumpur, {
      sunriseConvention: "hinduMiddleLimb"
    });
    assert.equal(result.tamilMonth, item.month, item.date);
    assert.equal(result.tamilMonthDay, item.day, item.date);
  }
});
