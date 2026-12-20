#!/usr/bin/env node
/**
 * Compare freshly acquired USNO upper-limb events with Swiss Ephemeris.
 * Reads the raw acquisition artifact locally in CI; provider responses are
 * not committed to the public repository.
 */
import { readFile } from "node:fs/promises";
import initSwe3 from "swe3wasm";
import { LOCATIONS } from "../src/data/locations.js";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

const input = process.argv[2] ?? "artifacts/usno-sunrise-reference-responses.json";
const payload = JSON.parse(await readFile(input, "utf8"));
const records = payload.records ?? [];
if (records.length !== 68) {
  throw new Error(`Expected 68 USNO location/date records; received ${records.length}`);
}

function minuteOfDay(value) {
  const match = /^(\\d{2}):(\\d{2})(?::\\d{2})?$/.exec(value ?? "");
  if (!match) throw new Error(`Unexpected clock value: ${value}`);
  return Number(match[1]) * 60 + Number(match[2]);
}
function circularMinuteDifference(a, b) {
  const delta = Math.abs(a - b);
  return Math.min(delta, 1440 - delta);
}

const swe = await initSwe3();
const failures = [];
let compared = 0;
let maximumDifference = 0;
const perLocation = new Map();

for (const record of records) {
  const { location, localDate, solarEvents } = record;
  const configured = LOCATIONS.find(({ id }) => id === location.id);
  if (!configured) throw new Error(`Unknown app location: ${location.id}`);
  for (const key of ["latitude", "longitude", "timeZone"]) {
    if (configured[key] !== location[key]) {
      throw new Error(`Registry mismatch for ${location.id} ${key}`);
    }
  }
  const result = calculateSolarEvents(swe, localDate, {
    latitude: location.latitude,
    longitude: location.longitude,
    elevationMeters: location.elevationMeters,
    timeZone: location.timeZone
  });
  for (const event of ["sunrise", "sunset"]) {
    const expected = solarEvents?.[event]?.localTime;
    const actual = result.astronomicalUpperLimb?.[event]?.localTime;
    const actualDate = result.astronomicalUpperLimb?.[event]?.localDate;
    if (!actual || actualDate !== localDate || !expected) {
      failures.push(`${location.id} ${localDate} ${event}: missing/mismatched local event date or time`);
      continue;
    }
    const difference = circularMinuteDifference(minuteOfDay(actual), minuteOfDay(expected));
    compared += 1;
    maximumDifference = Math.max(maximumDifference, difference);
    perLocation.set(location.id, Math.max(perLocation.get(location.id) ?? 0, difference));
    if (difference > 2) {
      failures.push(`${location.id} ${localDate} ${event}: Swiss ${actual}, USNO ${expected}, difference ${difference} min`);
    }
  }
}

console.log(`Compared ${compared} events across ${records.length} location/date records.`);
console.log(`Maximum rounded-minute difference: ${maximumDifference} min.`);
for (const [id, max] of [...perLocation.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`${id}: max ${max} min`);
}
if (compared !== 136) failures.push(`Expected 136 sunrise/sunset comparisons; completed ${compared}`);
if (failures.length) {
  console.error(failures.join("\\n"));
  process.exitCode = 1;
} else {
  console.log("All provisional upper-limb comparisons are within the 2-minute tolerance.");
}
