import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikDailyDiagnostic } from "../src/astro/drik-daily-diagnostic.js";

const penang = {
  latitude: 5.4141,
  longitude: 100.3288,
  elevationMeters: 10,
  timeZone: "Asia/Kuala_Lumpur"
};

test("creates a clearly marked Drik sunrise-to-next-sunrise diagnostic for Penang", async () => {
  const swe = await initSwe3();
  const result = calculateDrikDailyDiagnostic(swe, "2026-12-20", penang, {
    sunriseConvention: "astronomicalUpperLimb"
  });

  assert.equal(result.standard, "Drik Ganita");
  assert.equal(result.status, "experimental-diagnostic-not-production-calendar-data");
  assert.equal(result.ephemeris, "3.02.00");
  assert.equal(result.date, "2026-12-20");
  assert.ok(result.dayStart.jdUt1 < result.nextDayStart.jdUt1);

  for (const metric of ["tithi", "nakshatra", "yoga", "karana"]) {
    const items = result.segments[metric];
    assert.ok(items.length >= 1);
    assert.equal(items[0].startJdUt1, result.dayStart.jdUt1);
    assert.equal(items.at(-1).endJdUt1, result.nextDayStart.jdUt1);
    for (const item of items) {
      assert.ok(item.endJdUt1 > item.startJdUt1);
      assert.match(item.start, /^2026-12-2[01]T/);
      assert.match(item.end, /^2026-12-2[01]T/);
      assert.ok(Number.isInteger(item.index));
    }
  }
});

test("requires an explicit sunrise convention and valid location", async () => {
  const swe = await initSwe3();
  assert.throws(
    () => calculateDrikDailyDiagnostic(swe, "2026-12-20", penang),
    /sunriseConvention must explicitly/
  );
  assert.throws(
    () => calculateDrikDailyDiagnostic(swe, "2026-12-20", { ...penang, latitude: 91 }, {
      sunriseConvention: "astronomicalUpperLimb"
    }),
    RangeError
  );
  assert.throws(
    () => calculateDrikDailyDiagnostic(swe, "2026-02-30", penang, {
      sunriseConvention: "astronomicalUpperLimb"
    }),
    RangeError
  );
});
