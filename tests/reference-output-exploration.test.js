import test from "node:test";
import initSwe3 from "swe3wasm";
import { calculateDrikDailyDiagnostic } from "../src/astro/drik-daily-diagnostic.js";

test("temporary KL Parabhava reference comparison output", async () => {
  const swe = await initSwe3();
  const location = {
    latitude: 3.139,
    longitude: 101.6869,
    elevationMeters: 0,
    timeZone: "Asia/Kuala_Lumpur"
  };
  for (const sunriseConvention of ["astronomicalUpperLimb", "hinduMiddleLimb"]) {
    const result = calculateDrikDailyDiagnostic(swe, "2026-12-20", location, { sunriseConvention });
    console.log("KL_PARABHAVA_REFERENCE_COMPARISON", JSON.stringify({
      sunriseConvention,
      sunrise: result.dayStart,
      nextSunrise: result.nextDayStart,
      tithi: result.segments.tithi.map(({ index, start, end }) => ({ index, start, end })),
      nakshatra: result.segments.nakshatra.map(({ index, start, end }) => ({ index, start, end })),
      yoga: result.segments.yoga.map(({ index, start, end }) => ({ index, start, end })),
      karana: result.segments.karana.map(({ index, start, end }) => ({ index, start, end }))
    }));
  }
});
