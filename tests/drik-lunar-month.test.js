import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikDailySnapshot } from "../src/astro/drik-daily-snapshot.js";
import { calculateDrikLunarMonth } from "../src/astro/drik-lunar-month.js";
import { LOCATIONS } from "../src/data/locations.js";

test("Drik lunar month, Paksha, Ritu and Ayana are derived from sunrise astronomy", async () => {
  const swe = await initSwe3();
  const kl = LOCATIONS.find(location => location.id === "kl");
  const snapshot = calculateDrikDailySnapshot(swe, "2026-12-20", kl);
  const result = calculateDrikLunarMonth(swe, snapshot.sunrise.jdUt1);

  assert.equal(result.standard, "Drik Ganita");
  assert.equal(result.ayanamsa, "Lahiri");
  assert.ok(["Shukla", "Krishna"].includes(result.pakshaAtSunrise));
  assert.equal(result.amanta.baseName, "Margashirsha");
  assert.equal(result.amanta.name, "Margashirsha");
  assert.equal(result.purnimanta.baseName, "Margashirsha");
  assert.ok(result.purnimanta.name);
  assert.ok(result.amanta.openingNewMoonJdUt1 < snapshot.sunrise.jdUt1);
  assert.ok(result.amanta.closingNewMoonJdUt1 > snapshot.sunrise.jdUt1);
  assert.ok(result.solarSignAtSunriseIndexZeroBased >= 0 && result.solarSignAtSunriseIndexZeroBased < 12);
  assert.ok(["Vasanta", "Grishma", "Varsha", "Sharad", "Hemanta", "Shishira"].includes(result.ritu));
  assert.ok(["Uttarayana", "Dakshinayana"].includes(result.ayana));
  assert.ok(result.solarIngressCountInLunation >= 0 && result.solarIngressCountInLunation <= 2);
  assert.ok(result.warnings.length > 0);
});

test("Drik lunar month rejects invalid Julian dates", async () => {
  const swe = await initSwe3();
  assert.throws(() => calculateDrikLunarMonth(swe, Number.NaN), TypeError);
});
