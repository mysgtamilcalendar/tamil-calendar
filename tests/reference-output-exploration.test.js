import test from "node:test";
import initSwe3 from "swe3wasm";
import { calculateDrikDailyDiagnostic } from "../src/astro/drik-daily-diagnostic.js";

test("temporary multi-date KL Parabhava comparison output", async () => {
  const swe = await initSwe3();
  const location = {
    latitude: 3.139,
    longitude: 101.6869,
    elevationMeters: 0,
    timeZone: "Asia/Kuala_Lumpur"
  };
  for (const date of ["2026-12-01", "2026-12-20", "2026-12-31", "2027-01-15", "2027-01-20"]) {
    const result = calculateDrikDailyDiagnostic(swe, date, location, {
      sunriseConvention: "hinduMiddleLimb"
    });
    console.log("KL_PARABHAVA_MULTI_DATE", JSON.stringify({
      date,
      sunrise: result.dayStart.localDateTime,
      nextSunrise: result.nextDayStart.localDateTime,
      tithi: result.segments.tithi.map(({ index, start, end }) => ({ index, start, end })),
      nakshatra: result.segments.nakshatra.map(({ index, start, end }) => ({ index, start, end }))
    }));
  }
});
