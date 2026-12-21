import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import initSwe3 from "swe3wasm";
import { calculateDrikPanchangamBoundaries, normalizeDegrees } from "../src/astro/drik-panchangam.js";
import { makeQuery, parseHorizonsObserverResponse } from "./acquire-jpl-horizons-reference.mjs";

export const BOUNDARY_SAMPLE_DATES = [
  "1940-01-01", "1955-06-15", "1970-12-31", "1984-10-31",
  "2000-01-01", "2010-06-30", "2026-12-20", "2040-02-29",
  "2050-06-15", "2075-09-01", "2100-12-31"
];

export function sortBoundarySamples(samples) {
  return [...samples].sort((a, b) => a.boundaryJdTT - b.boundaryJdTT);
}

export function signedAngularDifference(a, b) {
  return ((a - b + 540) % 360) - 180;
}

export function buildBoundarySamples(swe, dates = BOUNDARY_SAMPLE_DATES) {
  if (typeof swe.deltat !== "function") throw new TypeError("Swiss Ephemeris deltat() is required to convert UT1 boundary times to TT");
  const samples = [];
  for (const date of dates) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!match) throw new RangeError("Invalid sample date " + date);
    const [year, month, day] = match.slice(1).map(Number);
    const jdStartUt1 = swe.julday(year, month, day, 12, swe.SE_GREG_CAL);
    const result = calculateDrikPanchangamBoundaries(swe, jdStartUt1);
    for (const key of ["tithi", "karana"]) {
      const boundary = result.boundaries[key];
      const deltaTDays = swe.deltat(boundary.boundaryJdUt1);
      const jdTT = boundary.boundaryJdUt1 + deltaTDays;
      if (!Number.isFinite(jdTT)) throw new Error("Invalid TT conversion for " + date + " " + key);
      samples.push({
        id: date + "-" + key,
        date,
        kind: key,
        boundaryJdUt1: boundary.boundaryJdUt1,
        boundaryJdTT: jdTT,
        targetAngleDeg: boundary.targetAngle,
        currentIndex: boundary.currentIndex,
        nextIndex: boundary.nextIndex
      });
    }
  }
  return samples;
}

export async function compareBoundaryPositions(samples, sunRows, moonRows, swe) {
  const moonByTime = new Map(moonRows.map(row => [row.inputJulianDayTT, row]));
  const sunByTime = new Map(sunRows.map(row => [row.inputJulianDayTT, row]));
  const comparisons = [];
  for (const sample of samples) {
    const sun = sunByTime.get(sample.boundaryJdTT);
    const moon = moonByTime.get(sample.boundaryJdTT);
    if (!sun || !moon) throw new Error("Missing Horizons Sun/Moon position for " + sample.id);
    const horizonsElongation = normalizeDegrees(moon.longitudeDeg - sun.longitudeDeg);
    const residualDeg = signedAngularDifference(horizonsElongation, sample.targetAngleDeg);
    const halfWindowDays = 30 / 86400;
    const elongationAt = jdTT => {
      const sunCalc = swe.calc(jdTT, swe.SE_SUN, swe.SEFLG_SWIEPH);
      const moonCalc = swe.calc(jdTT, swe.SE_MOON, swe.SEFLG_SWIEPH);
      if (sunCalc.retflag === swe.ERR || moonCalc.retflag === swe.ERR) {
        throw new Error("Swiss Ephemeris calculation failed near " + sample.id);
      }
      return normalizeDegrees(moonCalc.xx[0] - sunCalc.xx[0]);
    };
    const before = elongationAt(sample.boundaryJdTT - halfWindowDays);
    const after = elongationAt(sample.boundaryJdTT + halfWindowDays);
    const relativeSpeedDegPerDay = signedAngularDifference(after, before) / (2 * halfWindowDays);
    const estimatedOffsetSeconds = -residualDeg / relativeSpeedDegPerDay * 86400;
    comparisons.push({
      ...sample,
      horizonsElongationDeg: horizonsElongation,
      signedResidualArcsec: residualDeg * 3600,
      estimatedBoundaryOffsetSeconds: estimatedOffsetSeconds
    });
  }
  return comparisons;
}

async function main() {
  const swe = await initSwe3();
  const samples = sortBoundarySamples(buildBoundarySamples(swe));
  const ttTimes = samples.map(sample => sample.boundaryJdTT);
  const captures = {};
  for (const target of [{ id: "10", name: "Sun" }, { id: "301", name: "Moon" }]) {
    const url = makeQuery(target.id, ttTimes);
    const response = await fetch(url, { headers: { "User-Agent": "MY-SG-CALENDAR-reference-validation/1.0" } });
    if (!response.ok) throw new Error("Horizons HTTP " + response.status + " for boundary " + target.name);
    const raw = await response.text();
    const rows = parseHorizonsObserverResponse(raw, target.id, samples.length);
    captures[target.id] = rows.map((row, index) => ({
      inputJulianDayTT: ttTimes[index],
      ...row
    }));
  }
  const comparisons = await compareBoundaryPositions(samples, captures["10"], captures["301"], swe);
  const abs = comparisons.map(row => Math.abs(row.estimatedBoundaryOffsetSeconds));
  const result = {
    schemaVersion: 1,
    reference: "NASA/JPL Horizons quantity 31 at exact Swiss-solver tithi/karana boundary TT epochs",
    swissEphemeris: swe.version(),
    sampleCount: comparisons.length,
    maxAbsoluteEstimatedOffsetSeconds: Math.max(...abs),
    rmsEstimatedOffsetSeconds: Math.sqrt(abs.reduce((sum, value) => sum + value * value, 0) / abs.length),
    comparisons,
    interpretation: "Diagnostic only. Offset is estimated from the JPL elongation residual and local Swiss relative angular speed. No acceptance tolerance is assigned; this does not validate nakshatra/yoga or independent Vakya rules."
  };
  const output = resolve(process.argv[2] || "artifacts/jpl-tithi-karana-boundary-comparison.json");
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify(result, null, 2) + "\n", "utf8");
  console.log("Compared " + result.sampleCount + " tithi/karana boundaries.");
  console.log("Maximum absolute estimated boundary offset: " + result.maxAbsoluteEstimatedOffsetSeconds.toFixed(4) + " seconds");
  console.log("RMS estimated boundary offset: " + result.rmsEstimatedOffsetSeconds.toFixed(4) + " seconds");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
