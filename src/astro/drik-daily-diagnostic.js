// Experimental Drik daily diagnostic generator.
// Produces sunrise-to-next-sunrise segments for the four angular Panchangam
// elements. It deliberately does not emit production JSON, Tamil month/year,
// moonrise/moonset, muhurta, hora, choghadiya or festival fields.

import { calculateDrikPanchangamBoundaries } from "./drik-panchangam.js";
import { calculateSolarEvents } from "./sunrise.js";

const METRICS = ["tithi", "nakshatra", "yoga", "karana"];
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function nextLocalDate(date) {
  const match = DATE_RE.exec(date);
  if (!match) throw new TypeError("date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) {
    throw new RangeError("date is not a valid Gregorian calendar date");
  }
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function jdUtToLocalIso(swe, jdUt1, timeZone) {
  const utc = swe.jdut1_to_utc(jdUt1, swe.SE_GREG_CAL);
  const millis = Math.round((utc.dsec - Math.floor(utc.dsec)) * 1000);
  const instant = new Date(Date.UTC(
    utc.iyear, utc.imonth - 1, utc.iday, utc.ihour, utc.imin,
    Math.floor(utc.dsec), millis
  ));
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(instant);
  const values = Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, p.value]));
  const offset = timeZoneOffset(instant, timeZone);
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}:${values.second}${offset}`;
}

function timeZoneOffset(instant, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(instant);
  const v = Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
  const localAsUtc = Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute, v.second);
  const offsetMinutes = Math.round((localAsUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000);
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absolute = Math.abs(offsetMinutes);
  return `${sign}${String(Math.floor(absolute / 60)).padStart(2, "0")}:${String(absolute % 60).padStart(2, "0")}`;
}

function validateLocation(location) {
  if (!location || typeof location !== "object") throw new TypeError("location is required");
  if (!Number.isFinite(location.latitude) || location.latitude < -90 || location.latitude > 90) {
    throw new RangeError("latitude must be between -90 and 90");
  }
  if (!Number.isFinite(location.longitude) || location.longitude < -180 || location.longitude > 180) {
    throw new RangeError("longitude must be between -180 and 180");
  }
  if (typeof location.timeZone !== "string" || !location.timeZone) throw new TypeError("timeZone is required");
  new Intl.DateTimeFormat("en", { timeZone: location.timeZone }).format(new Date(0));
}

function buildMetricSegments(swe, metric, startJd, endJd, options) {
  const segments = [];
  let cursor = startJd;
  const epsilonDays = 60 / 86400;
  let guard = 0;
  while (cursor < endJd && guard++ < 10) {
    const probe = Math.min(cursor + epsilonDays, endJd - 0.1 / 86400);
    const snapshot = calculateDrikPanchangamBoundaries(swe, probe, options);
    const boundary = snapshot.boundaries[metric].boundaryJdUt1;
    const segmentEnd = Math.min(boundary, endJd);
    if ((segmentEnd - cursor) * 86400 < 30) {
      throw new Error(`Unstable ${metric} boundary progression: less than 30 seconds between transitions`);
    }
    segments.push({
      index: snapshot.indices[metric],
      startJdUt1: cursor,
      endJdUt1: segmentEnd,
      start: jdUtToLocalIso(swe, cursor, options.timeZone),
      end: jdUtToLocalIso(swe, segmentEnd, options.timeZone)
    });
    if (segmentEnd >= endJd) break;
    cursor = boundary;
  }
  if (cursor < endJd) throw new Error(`Too many ${metric} transitions in one Panchangam day`);
  return segments;
}

export function calculateDrikDailyDiagnostic(swe, date, location, options = {}) {
  if (!swe || typeof swe.rise_trans !== "function") throw new TypeError("initialized Swiss Ephemeris is required");
  validateLocation(location);
  const nextDate = nextLocalDate(date);
  const sunriseConvention = options.sunriseConvention;
  if (!["astronomicalUpperLimb", "hinduMiddleLimb"].includes(sunriseConvention)) {
    throw new TypeError("sunriseConvention must explicitly be astronomicalUpperLimb or hinduMiddleLimb");
  }
  const solarOptions = { pressureHpa: options.pressureHpa ?? 0, temperatureC: options.temperatureC ?? 10 };
  const todaySolar = calculateSolarEvents(swe, date, location, solarOptions);
  const nextSolar = calculateSolarEvents(swe, nextDate, location, solarOptions);
  const sunrise = todaySolar[sunriseConvention].sunrise;
  const nextSunrise = nextSolar[sunriseConvention].sunrise;
  if (!sunrise || !nextSunrise) throw new Error("Sunrise unavailable; refusing to synthesize a Panchangam day");
  if (!(nextSunrise.jdUt1 > sunrise.jdUt1)) throw new Error("Next sunrise must follow today's sunrise");

  const calculationOptions = {
    ayanamsa: options.ayanamsa ?? swe.SE_SIDM_LAHIRI,
    toleranceSeconds: options.toleranceSeconds ?? 0.5,
    maxSearchDays: options.maxSearchDays ?? 3,
    timeZone: location.timeZone
  };
  const segments = Object.fromEntries(METRICS.map(metric => [
    metric,
    buildMetricSegments(swe, metric, sunrise.jdUt1, nextSunrise.jdUt1, calculationOptions)
  ]));

  return {
    standard: "Drik Ganita",
    status: "experimental-diagnostic-not-production-calendar-data",
    ephemeris: swe.version(),
    ayanamsa: swe.get_ayanamsa_name(calculationOptions.ayanamsa),
    date,
    location: { ...location },
    sunriseConvention,
    dayStart: sunrise,
    nextDayStart: nextSunrise,
    segments
  };
}
