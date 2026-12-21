import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikDailySnapshot } from "../src/astro/drik-daily-snapshot.js";
import { calculateDrikTamilSolarMonth, TAMIL_SOLAR_MONTHS } from "../src/astro/drik-solar-month.js";
import { LOCATIONS } from "../src/data/locations.js";

test("Drik Tamil solar month boundaries enclose Kuala Lumpur sunrise", async () => {
  const swe = await initSwe3();
  const kl = LOCATIONS.find(location => location.id === "kl");
  const snapshot = calculateDrikDailySnapshot(swe, "2026-12-20", kl);
  const result = calculateDrikTamilSolarMonth(swe, snapshot.sunrise.jdUt1);

  assert.equal(result.standard, "Drik Ganita");
  assert.equal(result.ayanamsa, "Lahiri");
  assert.ok(Number.isFinite(result.solarLongitudeDegrees));
  assert.ok(result.solarLongitudeDegrees >= 0 && result.solarLongitudeDegrees < 360);
  assert.equal(result.tamilMonth, TAMIL_SOLAR_MONTHS[result.tamilMonthIndexZeroBased]);
  assert.ok(result.previousSankrantiJdUt1 < snapshot.sunrise.jdUt1);
  assert.ok(result.nextSankrantiJdUt1 > snapshot.sunrise.jdUt1);
  assert.ok(result.daysSincePreviousSankranti > 0);
  assert.ok(result.daysUntilNextSankranti > 0);
  assert.ok(result.warnings.length > 0);
});

test("Tamil solar month names follow Aries-to-Pisces order", () => {
  assert.deepEqual(TAMIL_SOLAR_MONTHS, [
    "Chithirai", "Vaikasi", "Aani", "Aadi", "Avani", "Purattasi",
    "Aippasi", "Karthigai", "Margazhi", "Thai", "Maasi", "Panguni"
  ]);
});

test("Drik Tamil solar month rejects invalid Julian dates", async () => {
  const swe = await initSwe3();
  assert.throws(() => calculateDrikTamilSolarMonth(swe, Number.NaN), TypeError);
});
