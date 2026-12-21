#!/usr/bin/env node
/**
 * Print one experimental normalized Drik daily record.
 * Does not modify production calendar datasets.
 *
 * Usage: node scripts/inspect-drik-daily-record.mjs YYYY-MM-DD location-id
 */
import initSwe3 from "swe3wasm";
import { LOCATIONS } from "../src/data/locations.js";
import { calculateDrikDailySnapshot } from "../src/astro/drik-daily-snapshot.js";
import { buildDrikDailyRecord } from "../src/astro/drik-daily-record.js";

const [date, locationId] = process.argv.slice(2);
if (!date || !locationId) {
  console.error("Usage: node scripts/inspect-drik-daily-record.mjs YYYY-MM-DD location-id");
  process.exitCode = 2;
} else {
  const location = LOCATIONS.find(item => item.id === locationId);
  if (!location) {
    console.error(`Unknown location id: ${locationId}`);
    console.error(`Available locations: ${LOCATIONS.map(item => item.id).join(", ")}`);
    process.exitCode = 2;
  } else {
    const swe = await initSwe3();
    const snapshot = calculateDrikDailySnapshot(swe, date, location);
    const record = buildDrikDailyRecord(snapshot);
    console.log(JSON.stringify(record, null, 2));
  }
}
