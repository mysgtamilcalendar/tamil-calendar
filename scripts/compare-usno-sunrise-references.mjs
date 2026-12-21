#!/usr/bin/env node
/**
 * Compare acquired USNO Sun/Moon rise/set events with Swiss Ephemeris.
 * Raw provider responses remain a temporary CI artifact, not public fixtures.
 */
import { readFile } from "node:fs/promises";
import initSwe3 from "swe3wasm";
import { LOCATIONS } from "../src/data/locations.js";
import { calculateSolarEvents } from "../src/astro/sunrise.js";
import { calculateMoonEvents } from "../src/astro/moon-events.js";

const input = process.argv[2] ?? "artifacts/usno-sunrise-reference-responses.json";
const payload = JSON.parse(await readFile(input, "utf8"));
const records = payload.records ?? [];
if (records.length !== 68) {
  throw new Error("Expected 68 USNO location/date records; received " + records.length);
}

function minuteOfDay(value) {
  const match = /^([0-9]{2}):([0-9]{2})(?::[0-9]{2})?$/.exec(value ?? "");
  if (!match) throw new Error("Unexpected clock value: " + value);
  return Number(match[1]) * 60 + Number(match[2]);
}
function circularMinuteDifference(a, b) {
  const delta = Math.abs(a - b);
  return Math.min(delta, 1440 - delta);
}

const swe = await initSwe3();
const failures = [];
let solarCompared = 0;
let lunarCompared = 0;
let lunarPresenceChecked = 0;
let maximumSolarDifference = 0;
let maximumLunarDifference = 0;

for (const record of records) {
  const { location, localDate, solarEvents, lunarEvents } = record;
  const configured = LOCATIONS.find(({ id }) => id === location.id);
  if (!configured) throw new Error("Unknown app location: " + location.id);
  for (const key of ["latitude", "longitude", "timeZone"]) {
    if (configured[key] !== location[key]) {
      throw new Error("Registry mismatch for " + location.id + " " + key);
    }
  }
  const calculationLocation = {
    latitude: location.latitude,
    longitude: location.longitude,
    elevationMeters: location.elevationMeters,
    timeZone: location.timeZone
  };
  const solar = calculateSolarEvents(swe, localDate, calculationLocation);
  const lunar = calculateMoonEvents(swe, localDate, calculationLocation);

  for (const event of ["sunrise", "sunset"]) {
    const expected = solarEvents?.[event]?.localTime;
    const actual = solar.astronomicalUpperLimb?.[event]?.localTime;
    const actualDate = solar.astronomicalUpperLimb?.[event]?.localDate;
    if (!actual || actualDate !== localDate || !expected) {
      failures.push(location.id + " " + localDate + " " + event + ": missing/mismatched local event date or time");
      continue;
    }
    const difference = circularMinuteDifference(minuteOfDay(actual), minuteOfDay(expected));
    solarCompared += 1;
    maximumSolarDifference = Math.max(maximumSolarDifference, difference);
    if (difference > 2) {
      failures.push(location.id + " " + localDate + " " + event + ": Swiss " + actual + ", USNO " + expected + ", difference " + difference + " min (limit 2)");
    }
  }

  for (const event of ["moonrise", "moonset"]) {
    const expected = lunarEvents?.[event]?.localTime ?? null;
    const actual = lunar[event]?.localDate === localDate ? lunar[event]?.localTime ?? null : null;
    lunarPresenceChecked += 1;
    if (expected === null || actual === null) {
      if (expected !== actual) {
        failures.push(location.id + " " + localDate + " " + event + ": event-presence mismatch; Swiss " + actual + ", USNO " + expected);
      }
      continue;
    }
    const difference = circularMinuteDifference(minuteOfDay(actual), minuteOfDay(expected));
    lunarCompared += 1;
    maximumLunarDifference = Math.max(maximumLunarDifference, difference);
    if (difference > 5) {
      failures.push(location.id + " " + localDate + " " + event + ": Swiss " + actual + ", USNO " + expected + ", difference " + difference + " min (provisional limit 5)");
    }
  }
}

console.log("Compared " + solarCompared + " solar events across " + records.length + " location/date records.");
console.log("Maximum rounded-minute solar difference: " + maximumSolarDifference + " min.");
console.log("Checked " + lunarPresenceChecked + " lunar event-presence cases; compared " + lunarCompared + " non-null events.");
console.log("Maximum rounded-minute lunar difference: " + maximumLunarDifference + " min.");
if (solarCompared !== 136) failures.push("Expected 136 sunrise/sunset comparisons; completed " + solarCompared);
if (lunarPresenceChecked !== 136) failures.push("Expected 136 lunar event-presence checks; completed " + lunarPresenceChecked);
if (failures.length) {
  console.error(failures.join(String.fromCharCode(10)));
  process.exitCode = 1;
} else {
  console.log("All provisional Sun/Moon event comparisons are within the configured tolerances.");
}
