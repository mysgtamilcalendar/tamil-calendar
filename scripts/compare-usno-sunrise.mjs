import fs from "node:fs/promises";
import initSwe3 from "swe3wasm";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

const locations = [
  // Representative locations receive monthly samples.
  { id: "perlis", name: "Perlis", latitude: 6.44, longitude: 100.20, monthly: true },
  { id: "kedah", name: "Kedah", latitude: 5.99, longitude: 100.47, monthly: false },
  { id: "penang", name: "Penang", latitude: 5.3655, longitude: 100.4602, monthly: true },
  { id: "perak", name: "Perak", latitude: 4.60, longitude: 101.09, monthly: false },
  { id: "selangor", name: "Selangor", latitude: 3.0738, longitude: 101.5183, monthly: false },
  { id: "kuala-lumpur", name: "Kuala Lumpur", latitude: 3.1390, longitude: 101.6869, monthly: true },
  { id: "putrajaya", name: "Putrajaya", latitude: 2.9264, longitude: 101.6964, monthly: false },
  { id: "negeri-sembilan", name: "Negeri Sembilan", latitude: 2.7258, longitude: 101.9424, monthly: false },
  { id: "melaka", name: "Melaka", latitude: 2.1896, longitude: 102.2501, monthly: false },
  { id: "johor", name: "Johor", latitude: 1.4927, longitude: 103.7414, monthly: false },
  { id: "pahang", name: "Pahang", latitude: 3.8126, longitude: 103.3256, monthly: false },
  { id: "terengganu", name: "Terengganu", latitude: 5.3117, longitude: 103.1324, monthly: false },
  { id: "kelantan", name: "Kelantan", latitude: 6.1254, longitude: 102.2381, monthly: false },
  { id: "labuan", name: "Labuan", latitude: 5.2831, longitude: 115.2308, monthly: false },
  { id: "sabah", name: "Sabah", latitude: 5.9804, longitude: 116.0735, monthly: true },
  { id: "sarawak", name: "Sarawak", latitude: 1.5533, longitude: 110.3592, monthly: true },
  { id: "singapore", name: "Singapore", latitude: 1.3521, longitude: 103.8198, monthly: true }
];
const monthlyDates = [
  "2026-01-15", "2026-02-15", "2026-03-20", "2026-04-15",
  "2026-05-15", "2026-06-21", "2026-07-15", "2026-08-15",
  "2026-09-15", "2026-10-15", "2026-11-15", "2026-12-20",
  "2024-02-29"
];
const seasonalDates = ["2026-03-20", "2026-06-21", "2026-12-20"];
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
  note: "USNO times are reported to minute precision. Height is left at the API default (sea-level reference); Swiss observer elevation is zero. Five representative locations receive monthly 2026 sampling plus a 2024 leap-day case; the other 12 app locations receive equinox/solstice seasonal samples. Coordinates match the current app STATE_COORDS and are not independently surveyed. This is a model comparison, not observed weather-dependent horizon events.",
  samples: []
};

for (const location of locations) {
  for (const date of (location.monthly ? monthlyDates : seasonalDates)) {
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
    const swissSunrise = secondsOfLocalTime(candidate.astronomicalUpperLimb.sunrise.localTime);
    const swissSunset = secondsOfLocalTime(candidate.astronomicalUpperLimb.sunset.localTime);

    report.samples.push({
      location,
      date,
      usnoApiVersion: reference.apiversion,
      usnoSunrise: usnoSunrise === null ? null : sun.sundata.find((x) => /rise/i.test(String(x.phen))).time,
      swissSunrise: candidate.astronomicalUpperLimb.sunrise.localTime,
      sunriseDifferenceSeconds: usnoSunrise === null ? null : signedDifferenceSeconds(swissSunrise, usnoSunrise),
      usnoSunset: usnoSunset === null ? null : sun.sundata.find((x) => /set/i.test(String(x.phen))).time,
      swissSunset: candidate.astronomicalUpperLimb.sunset.localTime,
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
