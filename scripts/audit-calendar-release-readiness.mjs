#!/usr/bin/env node
/**
 * Read-only release readiness audit for the calendar datasets.
 * It intentionally reports gaps; it never generates or fills calendar values.
 */
import { readFile } from "node:fs/promises";
import { LOCATIONS } from "../src/data/locations.js";

const fileByLocation = {
  johor: "johor", kedah: "kedah", kelantan: "kelantan", kl: "kl",
  labuan: "labuan", melaka: "melaka", negeri: "negeri", pahang: "pahang",
  penang: "penang", perak: "perak", perlis: "perlis", putrajaya: "putrajaya",
  sabah: "sabah", sarawak: "sarawak", selangor: "selangor",
  singapore: "singapore", terengganu: "terengganu"
};

const years = [2026,  2027];
const issues = [];
let checkedDays = 0;
let missingDays = 0;

function expectedDateKeys(year) {
  const result = [];
  for (let month = 0; month < 12; month++) {
    const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    for (let day = 1; day <= days; day++) {
      result.push(`${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
    }
  }
  return result;
}

function isValidIsoDateTime(value) {
  return typeof value === "string" && value.length > 0 && Number.isFinite(Date.parse(value));
}

function validateTransitionList(value, locationName, date, field) {
  if (!Array.isArray(value) || value.length === 0) {
    issues.push(`${locationName}: ${field} must be a non-empty array on ${date}`);
    return;
  }
  for (const [index, item] of value.entries()) {
    if (!item || typeof item !== "object" || typeof item.name !== "string" || !item.name.trim()) {
      issues.push(`${locationName}: ${field}[${index}] has no display name on ${date}`);
      continue;
    }
    if (!isValidIsoDateTime(item.start) || !isValidIsoDateTime(item.end)) {
      issues.push(`${locationName}: ${field}[${index}] has invalid start/end timestamps on ${date}`);
    } else if (Date.parse(item.end) <= Date.parse(item.start)) {
      issues.push(`${locationName}: ${field}[${index}] ends before or at its start on ${date}`);
    }
  }
}

for (const location of LOCATIONS) {
  const slug = fileByLocation[location.id];
  if (!slug) {
    issues.push(`No Panchangam filename mapping for ${location.id}`);
    continue;
  }

  let data;
  try {
    data = JSON.parse(await readFile(new URL(`../data/panchang_${slug}.json`, import.meta.url), "utf8"));
  } catch (error) {
    issues.push(`${location.nameEn}: cannot read/parse dataset (${error.message})`);
    continue;
  }

  for (const year of years) {
    for (const date of expectedDateKeys(year)) {
      const record = data[date];
      if (!record) {
        missingDays++;
        issues.push(`${location.nameEn}: missing ${date}`);
        continue;
      }
      checkedDays++;
      if (record.date !== date) issues.push(`${location.nameEn}: record date mismatch for ${date}`);
      if (record.location?.name !== location.nameEn) issues.push(`${location.nameEn}: location name mismatch on ${date}`);
      if (record.location?.tz !== location.timeZone) issues.push(`${location.nameEn}: timezone mismatch on ${date}`);
      if (!Number.isFinite(record.location?.lat) || Math.abs(record.location.lat - location.latitude) > 0.0001) {
        issues.push(`${location.nameEn}: latitude mismatch on ${date}`);
      }
      if (!Number.isFinite(record.location?.lon) || Math.abs(record.location.lon - location.longitude) > 0.0001) {
        issues.push(`${location.nameEn}: longitude mismatch on ${date}`);
      }
      for (const field of ["sunrise", "sunset"]) {
        if (!isValidIsoDateTime(record[field])) issues.push(`${location.nameEn}: invalid ${field} timestamp on ${date}`);
      }
      for (const field of ["tithi", "nakshatra", "yoga", "karana"]) {
        validateTransitionList(record[field], location.nameEn, date, field);
      }
    }
  }
}

let festivalStatus = "unknown";
try {
  const festivals = JSON.parse(await readFile(new URL("../data/festivals.json", import.meta.url), "utf8"));
  festivalStatus = Array.isArray(festivals) ? `${festivals.length} entries` : `${Object.keys(festivals).length} top-level keys`;
  if ((Array.isArray(festivals) && festivals.length === 0) ||
      (!Array.isArray(festivals) && Object.keys(festivals).length === 0)) {
    issues.push("data/festivals.json is empty; normalized festival/observance data is not ready");
  }
} catch (error) {
  issues.push(`Cannot read data/festivals.json (${error.message})`);
}

console.log("MY & SG CALENDAR — release data audit");
console.log(`Locations: ${LOCATIONS.length}`);
console.log(`Years checked: ${years.join(", ")}`);
console.log(`Expected location-days: ${LOCATIONS.length * years.reduce((sum, year) => sum + expectedDateKeys(year).length, 0)}`);
console.log(`Present location-days checked: ${checkedDays}`);
console.log(`Missing location-days: ${missingDays}`);
console.log(`Festival file: ${festivalStatus}`);
console.log(`Issues: ${issues.length}`);
for (const issue of issues) console.log(`- ${issue}`);

if (issues.length) process.exitCode = 1;
else console.log("Dataset coverage gate: PASS");
