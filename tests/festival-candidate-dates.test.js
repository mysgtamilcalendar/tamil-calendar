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

const ipoh = {
  latitude: 4.5975,
  longitude: 101.0901,
  elevationMeters: 0,
  timeZone: "Asia/Kuala_Lumpur"
};

async function candidatesOn(date, location = penang) {
  const swe = await initSwe3();
  const result = calculateDrikDailyDiagnostic(swe, date, location, {
    sunriseConvention: "hinduMiddleLimb"
  });
  return result.festivalCandidates.candidates;
}

test("finds the Malaysia 2027 Thaipusam candidate", async () => {
  const candidates = await candidatesOn("2027-01-22");
  assert.ok(candidates.some(item => item.id === "thaipusam"));
});

test("finds the Butterworth 2027 Panguni Uthiram candidate", async () => {
  const candidates = await candidatesOn("2027-03-22");
  assert.ok(candidates.some(item => item.id === "panguni-uthiram"));
});

test("finds the 2026 Karthigai Deepam candidate", async () => {
  const candidates = await candidatesOn("2026-11-24");
  assert.ok(candidates.some(item => item.id === "karthigai-deepam"));
});


test("finds the 2027 Ipoh Vaikasi Visakam candidate", async () => {
  const candidates = await candidatesOn("2027-05-20", ipoh);
  assert.ok(candidates.some(item => item.id === "vaikasi-visakam"));
});
