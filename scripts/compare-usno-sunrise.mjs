import fs from "node:fs/promises";
import initSwe3 from "swe3wasm";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

const locations = [
  { id: "penang", name: "Penang", latitude: 5.4164, longitude: 100.3327 },
  { id: "kuala-lumpur", name: "Kuala Lumpur", latitude: 3.1390, longitude: 101.6869 },
  { id: "kota-kinabalu", name: "Kota Kinabalu", latitude: 5.9804, longitude: 116.0735 },
  { id: "kuching", name: "Kuching", latitude: 1.5533, longitude: 110.3592 },
  { id: "singapore", name: "Singapore", latitude: 1.3521, longitude: 103.8198 }
];
const dates = [
  "2026-01-15", "2026-02-15", "2026-03-20", "2026-04-15",
  "2026-05-15", "2026-06-21", "2026-07-15", "2026-08-15",
  "2026-09-15", "2026-10-15", "2026-11-15", "2026-12-20",
  "2024-02-29"
];
const TIME_ZONE = "Asia/Kuala_Lumpur";
const TZ_HOURS = 8;

function findPhenomenon(sundata, pattern) {
  const match = sundata.find((item) => pattern.test(String(item.phen || "")));
  if (!match || !match.time || String(match.time).toLowerCase() === "null") return null;
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(match.time).trim());
  if (!m) throw new Error(`Unrecognized USNO time format: ${match.time}`);
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3] || 0);
}

function secondsOfLocalTime(value) {
  const [h, m, s] = value.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

function signedDifferenceSeconds(candidate, reference) {
  let diff = candidate - reference;
  if (diff > 43200) diff -= 86400;
  if (diff < -43200) diff += 86400;
  return diff;
}

const swe = await initSwe3();
const report = {
  generatedAt: new Date().toISOString(),
  reference: "US Naval Observatory Astronomical Applications API v4.0.1",
  apiBase: "https://aa.usno.navy.mil/api/rstt/oneday",
  convention: "USNO conventional astronomical sunrise/sunset; Swiss Ephemeris apparent upper limb with refraction",
  timezone: TIME_ZONE,
  timezoneOffsetHours: TZ_HOURS,
  swissEphemerisVersion: swe.version(),
  note: "USNO times are reported to minute precision. Height is left at the API default (sea-level reference); Swiss observer elevation is zero. Monthly 2026 sampling plus a 2024 leap-day case. This is a model comparison, not a comparison with observed weather-dependent horizon events.",
  samples: []
};

for (const location of locations) {
  for (const date of dates) {
    const url = new URL("https://aa.usno.navy.mil/api/rstt/oneday");
    url.searchParams.set("date", date);
    url.searchParams.set("coords", `${location.latitude}, ${location.longitude}`);
    url.searchParams.set("tz", String(TZ_HOURS));
    const response = await fetch(url, { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error(`USNO HTTP ${response.status} for ${location.name} ${date}`);
    const reference = await response.json();
    if (reference.error) throw new Error(`USNO error for ${location.name} ${date}: ${JSON.stringify(reference.error)}`);
    const sun = reference.properties?.data;
    if (!sun || !Array.isArray(sun.sundata)) {
      throw new Error(`Unexpected USNO response shape for ${location.name} ${date}: ${JSON.stringify(reference).slice(0, 1200)}`);
    }

    const candidate = calculateSolarEvents(swe, date, {
      latitude: location.latitude,
      longitude: location.longitude,
      elevationMeters: 0,
      timeZone: TIME_ZONE
    });
    const usnoSunrise = findPhenomenon(sun.sundata, /rise/i);
    const usnoSunset = findPhenomenon(sun.sundata, /set/i);
    const swissSunrise = secondsOfLocalTime(candidate.astronomical.sunrise.localTime);
    const swissSunset = secondsOfLocalTime(candidate.astronomical.sunset.localTime);

    report.samples.push({
      location,
      date,
      usnoApiVersion: reference.apiversion,
      usnoSunrise: usnoSunrise === null ? null : sun.sundata.find((x) => /rise/i.test(String(x.phen))).time,
      swissSunrise: candidate.astronomical.sunrise.localTime,
      sunriseDifferenceSeconds: usnoSunrise === null ? null : signedDifferenceSeconds(swissSunrise, usnoSunrise),
      usnoSunset: usnoSunset === null ? null : sun.sundata.find((x) => /set/i.test(String(x.phen))).time,
      swissSunset: candidate.astronomical.sunset.localTime,
      sunsetDifferenceSeconds: usnoSunset === null ? null : signedDifferenceSeconds(swissSunset, usnoSunset),
      usnoRawSunData: sun.sundata
    });
  }
}

const valid = report.samples.every((sample) =>
  sample.usnoSunrise !== null &&
  sample.usnoSunset !== null &&
  Number.isFinite(sample.sunriseDifferenceSeconds) &&
  Number.isFinite(sample.sunsetDifferenceSeconds)
);
const maximumAbsoluteSunriseDifferenceSeconds = Math.max(...report.samples.map((x) => Math.abs(x.sunriseDifferenceSeconds ?? Infinity)));
const maximumAbsoluteSunsetDifferenceSeconds = Math.max(...report.samples.map((x) => Math.abs(x.sunsetDifferenceSeconds ?? Infinity)));
const withinProposedTarget = valid &&
  maximumAbsoluteSunriseDifferenceSeconds <= 60 &&
  maximumAbsoluteSunsetDifferenceSeconds <= 60;
report.acceptance = {
  proposedMaximumDifferenceSeconds: 60,
  maximumAbsoluteSunriseDifferenceSeconds,
  maximumAbsoluteSunsetDifferenceSeconds,
  withinProposedTarget,
  interpretation: "Sampled model-to-model comparison only; USNO output is rounded to the nearest minute and does not certify observed atmospheric sunrise or Panchangam Hindu rising."
};
report.status = !valid
  ? "incomplete-reference-data"
  : withinProposedTarget
    ? "sampled-comparison-within-proposed-60-second-target-review-required"
    : "sampled-comparison-exceeds-proposed-60-second-target-review-required";
await fs.mkdir("artifacts/usno-sunrise", { recursive: true });
await fs.writeFile("artifacts/usno-sunrise/comparison.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({
  status: report.status,
  sampleCount: report.samples.length,
  maximumAbsoluteSunriseDifferenceSeconds,
  maximumAbsoluteSunsetDifferenceSeconds,
  proposedThresholdSeconds: 60,
  withinProposedTarget,
  output: "artifacts/usno-sunrise/comparison.json",
  samples: report.samples.map(({ location, date, usnoSunrise, swissSunrise, sunriseDifferenceSeconds, usnoSunset, swissSunset, sunsetDifferenceSeconds }) => ({
    location: location.name, date, usnoSunrise, swissSunrise, sunriseDifferenceSeconds,
    usnoSunset, swissSunset, sunsetDifferenceSeconds
  }))
}, null, 2));
if (!valid) process.exitCode = 1;
