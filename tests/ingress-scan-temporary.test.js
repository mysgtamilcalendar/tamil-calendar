import test from "node:test";
import initSwe3 from "swe3wasm";
import { calculateDrikSolarMonth } from "../src/astro/drik-solar-month.js";

test("temporary 2026 Tamil solar ingress timing scan", async () => {
  const swe = await initSwe3();
  const location = {
    latitude: 3.139,
    longitude: 101.6869,
    elevationMeters: 0,
    timeZone: "Asia/Kuala_Lumpur"
  };
  const dates = [
    "2026-01-20", "2026-02-20", "2026-03-20", "2026-04-20",
    "2026-05-20", "2026-06-20", "2026-07-20", "2026-08-20",
    "2026-09-20", "2026-10-20", "2026-11-20", "2026-12-20"
  ];
  for (const date of dates) {
    const result = calculateDrikSolarMonth(swe, date, location, {
      sunriseConvention: "hinduMiddleLimb"
    });
    console.log("TAMIL_INGRESS_SCAN", JSON.stringify({
      date,
      ingressDate: result.ingressLocal.date,
      ingressTime: result.ingressLocal.time,
      sunsetTime: result.ingressDateSunset.localTime,
      afterSunset: result.ingressJdUt1 >= result.ingressDateSunset.jdUt1,
      monthStartDate: result.monthStartDate
    }));
  }
});
