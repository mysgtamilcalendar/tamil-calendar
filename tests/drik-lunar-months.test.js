import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import initSwe3 from "swe3wasm";
import { calculateSolarEvents } from "../src/astro/sunrise.js";
import { calculateDrikLunarMonths } from "../src/astro/drik-lunar-months.js";

const kualaLumpur = {
  latitude: 3.139,
  longitude: 101.6869,
  elevationMeters: 0,
  timeZone: "Asia/Kuala_Lumpur"
};

async function monthsAt(swe, date) {
  const solar = calculateSolarEvents(swe, date, kualaLumpur);
  return calculateDrikLunarMonths(swe, solar.hinduMiddleLimb.sunrise.jdUt1);
}

test("calculates Amanta and Purnimanta month names for December 2026", async () => {
  const swe = await initSwe3();
  const cases = [
    { date: "2026-12-01", amanta: "Kartika", purnimanta: "Margashirsha" },
    { date: "2026-12-10", amanta: "Margashirsha", purnimanta: "Margashirsha" },
    { date: "2026-12-20", amanta: "Margashirsha", purnimanta: "Margashirsha" },
    { date: "2026-12-31", amanta: "Margashirsha", purnimanta: "Pausha" }
  ];

  for (const item of cases) {
    const result = await monthsAt(swe, item.date);
    assert.equal(result.status, "experimental-drik-lunar-months-not-production-data");
    assert.equal(result.amanta.name, item.amanta, item.date);
    assert.equal(result.purnimanta.name, item.purnimanta, item.date);
    assert.ok(result.amanta.fullMoonJdUt1 > result.amanta.previousNewMoonJdUt1);
    assert.ok(result.amanta.fullMoonJdUt1 < result.amanta.nextNewMoonJdUt1);
    assert.ok(result.purnimanta.fullMoonJdUt1 > 2450000);
  }
});

test("returns lunar month names for historical and future dates", async () => {
  const swe = await initSwe3();
  for (const date of ["1940-06-15", "2100-12-31"]) {
    const result = await monthsAt(swe, date);
    assert.ok(result.amanta.baseName.length > 0);
    assert.ok(result.purnimanta.baseName.length > 0);
    assert.ok(Number.isInteger(result.amanta.solarSignAtFullMoon));
    assert.ok(Number.isInteger(result.purnimanta.solarSignAtFullMoon));
  }
});

test("rejects invalid lunar month inputs", async () => {
  const swe = await initSwe3();
  assert.throws(() => calculateDrikLunarMonths(swe, NaN), TypeError);
});


test("matches the existing Kuala Lumpur dataset's lunar-month labels on selected dates", async () => {
  const swe = await initSwe3();
  const dataset = JSON.parse(readFileSync(new URL("../data/panchang_kl.json", import.meta.url), "utf8"));
  for (const date of ["2026-12-01", "2026-12-10", "2026-12-20", "2026-12-31"]) {
    const result = await monthsAt(swe, date);
    assert.equal(result.amanta.name, dataset[date].masa_amanta, date);
    assert.equal(result.purnimanta.name, dataset[date].masa_purnimanta, date);
  }
});


test("detects an Adhika month when no Sankranti occurs between new moons", async () => {
  const swe = await initSwe3();
  const adhika = await monthsAt(swe, "2023-08-01");
  assert.equal(adhika.amanta.name, "Adhika Shravana");
  assert.equal(adhika.purnimanta.name, "Adhika Shravana");
  assert.equal(adhika.amanta.monthType, "adhika");
  assert.equal(adhika.purnimanta.monthType, "adhika");

  const regular = await monthsAt(swe, "2023-08-20");
  assert.equal(regular.amanta.name, "Shravana");
  assert.equal(regular.purnimanta.name, "Shravana");
  assert.equal(regular.amanta.monthType, "regular");
});
