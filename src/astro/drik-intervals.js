// Experimental interval expansion for Drik angular Panchangam elements.
// The result is a sequence of angular segments between two supplied instants.
// English labels follow the project's current transliteration table; Tamil
// labels and observance-date rules remain separate review tasks.
import { calculateDrikPanchangamBoundaries } from "./drik-panchangam.js";
import { getDrikElementNameEn, getDrikElementNameTa } from "./drik-names.js";

const SEGMENT_COUNTS = Object.freeze({ tithi: 30, nakshatra: 27, yoga: 27, karana: 60 });
const SAMPLE_EPSILON_DAYS = 0.05 / 86400;

function toUtcIso(swe, jdUt1) {
  const utc = swe.jdut1_to_utc(jdUt1, swe.SE_GREG_CAL);
  const milliseconds = Math.round((utc.dsec - Math.floor(utc.dsec)) * 1000);
  return new Date(Date.UTC(
    utc.iyear, utc.imonth - 1, utc.iday, utc.ihour, utc.imin,
    Math.floor(utc.dsec), milliseconds
  )).toISOString();
}

function buildElementIntervals(swe, startJdUt1, endJdUt1, key, options) {
  const intervals = [];
  let intervalStart = startJdUt1;
  let probe = startJdUt1;
  let iterations = 0;

  while (intervalStart < endJdUt1 - 1e-10) {
    if (++iterations > 20) {
      throw new Error(`Exceeded expected ${key} transitions in the requested interval`);
    }
    const snapshot = calculateDrikPanchangamBoundaries(swe, probe, options);
    const currentIndex = snapshot.indices[key];
    const boundary = snapshot.boundaries[key].boundaryJdUt1;
    if (!Number.isFinite(boundary) || boundary <= probe) {
      throw new Error(`Invalid next ${key} boundary at Julian day ${probe}`);
    }

    const intervalEnd = Math.min(boundary, endJdUt1);
    intervals.push({
      indexZeroBased: currentIndex,
      segmentNumber: currentIndex + 1,
      nameEn: getDrikElementNameEn(key, currentIndex),
      nameTa: getDrikElementNameTa(key, currentIndex),
      startJdUt1: intervalStart,
      endJdUt1: intervalEnd,
      startUtc: toUtcIso(swe, intervalStart),
      endUtc: toUtcIso(swe, intervalEnd),
      endsAtAstronomicalBoundary: boundary <= endJdUt1
    });

    if (boundary >= endJdUt1) break;
    intervalStart = boundary;
    probe = boundary + SAMPLE_EPSILON_DAYS;
  }

  return intervals;
}

/**
 * Expand Tithi, Nakshatra, Yoga and Karana into complete, contiguous
 * intervals over [startJdUt1, endJdUt1]. Inputs are UT1 Julian days.
 */
export function calculateDrikAngularIntervals(swe, startJdUt1, endJdUt1, options = {}) {
  if (!Number.isFinite(startJdUt1) || !Number.isFinite(endJdUt1)) {
    throw new TypeError("startJdUt1 and endJdUt1 must be finite Julian days");
  }
  if (endJdUt1 <= startJdUt1) throw new RangeError("endJdUt1 must be later than startJdUt1");
  const durationDays = endJdUt1 - startJdUt1;
  if (durationDays > 2) throw new RangeError("Drik interval expansion is limited to two days per call");

  const result = {};
  for (const key of Object.keys(SEGMENT_COUNTS)) {
    result[key] = buildElementIntervals(swe, startJdUt1, endJdUt1, key, options);
    if (!result[key].length) throw new Error(`No ${key} interval was generated`);
    if (Math.abs(result[key][0].startJdUt1 - startJdUt1) > 1e-9) {
      throw new Error(`${key} intervals do not start at the requested instant`);
    }
    if (Math.abs(result[key].at(-1).endJdUt1 - endJdUt1) > 1e-9) {
      throw new Error(`${key} intervals do not end at the requested instant`);
    }
    for (let index = 0; index < result[key].length; index++) {
      const item = result[key][index];
      if (item.endJdUt1 <= item.startJdUt1) throw new Error(`Non-positive ${key} interval`);
      if (index && Math.abs(item.startJdUt1 - result[key][index - 1].endJdUt1) > 1e-9) {
        throw new Error(`Gap or overlap in ${key} intervals`);
      }
      if (item.indexZeroBased < 0 || item.indexZeroBased >= SEGMENT_COUNTS[key]) {
        throw new Error(`Out-of-range ${key} index`);
      }
    }
  }
  return {
    standard: "Drik Ganita",
    ephemeris: swe.version(),
    startJdUt1,
    endJdUt1,
    durationSeconds: durationDays * 86400,
    intervals: result
  };
}
