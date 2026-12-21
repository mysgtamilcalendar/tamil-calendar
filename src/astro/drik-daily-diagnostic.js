// Experimental Drik daily diagnostic generator.
// Produces experimental sunrise-to-next-sunrise Panchangam segments and
// provisional festival candidates. It does not emit production JSON or a
// validated full festival calendar.

import { normalizeDegrees } from "./drik-panchangam.js";
import { calculateDayPeriods } from "./day-periods.js";
import { calculateDrikSolarMonth } from "./drik-solar-month.js";
import { calculateDrikLunarMonths } from "./drik-lunar-months.js";
import { calculateTithiObservances } from "./tithi-observances.js";
import { calculateSolarObservances } from "../festivals/solar-observances.js";
import { calculateFestivalCandidates } from "../festivals/festival-candidates.js";
import { calculateLunarEventsBetween, calculateSolarEvents } from "./sunrise.js";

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
function previousLocalDate(date) {
  const match = DATE_RE.exec(date);
  if (!match) throw new TypeError("date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) {
    throw new RangeError("date is not a valid Gregorian calendar date");
  }
  d.setUTCDate(d.getUTCDate() - 1);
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

function readMetricIndices(swe, jdUt1, ayanamsa) {
  swe.set_sid_mode(ayanamsa);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sun = swe.calc_ut(jdUt1, swe.SE_SUN, flags);
  const moon = swe.calc_ut(jdUt1, swe.SE_MOON, flags);
  if (sun.retflag === swe.ERR) throw new Error(`Sun calculation failed: ${sun.serr}`);
  if (moon.retflag === swe.ERR) throw new Error(`Moon calculation failed: ${moon.serr}`);
  const sunLongitude = normalizeDegrees(sun.xx[0]);
  const moonLongitude = normalizeDegrees(moon.xx[0]);
  const tithiAngle = normalizeDegrees(moonLongitude - sunLongitude);
  const yogaAngle = normalizeDegrees(moonLongitude + sunLongitude);
  return {
    tithi: Math.floor(tithiAngle / 12),
    nakshatra: Math.floor(moonLongitude / (360 / 27)),
    yoga: Math.floor(yogaAngle / (360 / 27)),
    karana: Math.floor(tithiAngle / 6)
  };
}

function buildMetricSegments(swe, metric, startJd, endJd, options) {
  const segments = [];
  const toleranceDays = options.toleranceSeconds / 86400;
  const probeDays = 1 / 86400;
  const scanStepDays = 30 / 1440;
  let cursor = startJd;
  let currentIndex = readMetricIndices(swe, cursor + probeDays, options.ayanamsa)[metric];
  let guard = 0;

  while (cursor < endJd && guard++ < 10) {
    let previousSample = cursor + probeDays;
    let foundTransition = false;

    for (let sample = Math.min(cursor + scanStepDays, endJd);
      sample <= endJd;
      sample = Math.min(sample + scanStepDays, endJd)) {
      const sampleIndex = readMetricIndices(swe, sample, options.ayanamsa)[metric];
      if (sampleIndex !== currentIndex) {
        let lo = previousSample;
        let hi = sample;
        while (hi - lo > toleranceDays) {
          const mid = (lo + hi) / 2;
          const midIndex = readMetricIndices(swe, mid, options.ayanamsa)[metric];
          if (midIndex === currentIndex) lo = mid;
          else hi = mid;
        }

        const boundary = hi;
        if (!(boundary > cursor)) {
          throw new Error(`Non-increasing ${metric} transition boundary`);
        }
        segments.push({
          index: currentIndex,
          startJdUt1: cursor,
          endJdUt1: boundary,
          start: jdUtToLocalIso(swe, cursor, options.timeZone),
          end: jdUtToLocalIso(swe, boundary, options.timeZone)
        });
        cursor = boundary;
        currentIndex = readMetricIndices(swe, cursor + probeDays, options.ayanamsa)[metric];
        foundTransition = true;
        break;
      }
      if (sample === endJd) break;
      previousSample = sample;
    }

    if (!foundTransition) {
      segments.push({
        index: currentIndex,
        startJdUt1: cursor,
        endJdUt1: endJd,
        start: jdUtToLocalIso(swe, cursor, options.timeZone),
        end: jdUtToLocalIso(swe, endJd, options.timeZone)
      });
      cursor = endJd;
    }
  }

  if (cursor < endJd) throw new Error(`Too many ${metric} transitions in one Panchangam day`);
  return segments;
}

function localizePeriod(swe, period, timeZone) {
  return {
    ...period,
    start: jdUtToLocalIso(swe, period.startJdUt1, timeZone),
    end: jdUtToLocalIso(swe, period.endJdUt1, timeZone)
  };
}

function localizeDayPeriods(swe, periods, timeZone) {
  return {
    ...periods,
    rahuKalam: localizePeriod(swe, periods.rahuKalam, timeZone),
    yamaganda: localizePeriod(swe, periods.yamaganda, timeZone),
    gulikaKalam: localizePeriod(swe, periods.gulikaKalam, timeZone),
    arunodaya: localizePeriod(swe, periods.arunodaya, timeZone),
    madhyahna: localizePeriod(swe, periods.madhyahna, timeZone),
    aparahna: localizePeriod(swe, periods.aparahna, timeZone),
    abhijitMuhurta: localizePeriod(swe, periods.abhijitMuhurta, timeZone),
    pradosha: localizePeriod(swe, periods.pradosha, timeZone),
    nishita: localizePeriod(swe, periods.nishita, timeZone),
    brahmaMuhurta: localizePeriod(swe, periods.brahmaMuhurta, timeZone),
    hora: {
      day: periods.hora.day.map(period => localizePeriod(swe, period, timeZone)),
      night: periods.hora.night.map(period => localizePeriod(swe, period, timeZone))
    }
  };
}

function localizeLunarMonth(swe, month, timeZone) {
  return {
    ...month,
    previousNewMoon: jdUtToLocalIso(swe, month.previousNewMoonJdUt1, timeZone),
    fullMoon: jdUtToLocalIso(swe, month.fullMoonJdUt1, timeZone),
    nextNewMoon: jdUtToLocalIso(swe, month.nextNewMoonJdUt1, timeZone)
  };
}

function localizeLunarMonths(swe, lunarMonths, timeZone) {
  return {
    ...lunarMonths,
    amanta: localizeLunarMonth(swe, lunarMonths.amanta, timeZone),
    purnimanta: localizeLunarMonth(swe, lunarMonths.purnimanta, timeZone)
  };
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
  const sunset = todaySolar[sunriseConvention].sunset;
  if (!sunrise || !sunset || !nextSunrise) throw new Error("Solar event unavailable; refusing to synthesize a Panchangam day");
  if (!(nextSunrise.jdUt1 > sunrise.jdUt1)) throw new Error("Next sunrise must follow today's sunrise");

  const calculationOptions = {
    ayanamsa: options.ayanamsa ?? swe.SE_SIDM_LAHIRI,
    toleranceSeconds: options.toleranceSeconds ?? 0.5,
    maxSearchDays: options.maxSearchDays ?? 3,
    timeZone: location.timeZone
  };
  const solarMonth = calculateDrikSolarMonth(swe, date, location, {
    ...solarOptions,
    sunriseConvention,
    ayanamsa: calculationOptions.ayanamsa,
    toleranceSeconds: calculationOptions.toleranceSeconds
  });
  const segments = Object.fromEntries(METRICS.map(metric => [
    metric,
    buildMetricSegments(swe, metric, sunrise.jdUt1, nextSunrise.jdUt1, calculationOptions)
  ]));
  let preSunriseSegments = null;
  if (solarMonth.tamilMonth === "Aippasi") {
    const previousSolar = calculateSolarEvents(swe, previousLocalDate(date), location, solarOptions);
    const previousSunrise = previousSolar[sunriseConvention].sunrise;
    if (!previousSunrise) throw new Error("Previous sunrise unavailable for Arunodaya calculation");
    preSunriseSegments = Object.fromEntries(["tithi", "nakshatra"].map(metric => [
      metric,
      buildMetricSegments(swe, metric, previousSunrise.jdUt1, sunrise.jdUt1, calculationOptions)
    ]));
  }
  const lunarEvents = calculateLunarEventsBetween(
    swe, sunrise.jdUt1, nextSunrise.jdUt1, location, solarOptions
  );
  const dayPeriods = localizeDayPeriods(swe, calculateDayPeriods(
    date, sunrise.jdUt1, sunset.jdUt1, nextSunrise.jdUt1
  ), location.timeZone);
  const tithiObservances = calculateTithiObservances(segments.tithi, sunrise.jdUt1, sunset.jdUt1, dayPeriods.pradosha);
  const solarObservances = calculateSolarObservances(solarMonth);
  const lunarMonths = localizeLunarMonths(swe, calculateDrikLunarMonths(
    swe, sunrise.jdUt1, {
      ayanamsa: calculationOptions.ayanamsa,
      toleranceSeconds: calculationOptions.toleranceSeconds
    }
  ), location.timeZone);
  const festivalCandidates = calculateFestivalCandidates({
    date, solarMonth, lunarMonths, segments, preSunriseSegments, sunrise, sunset, dayPeriods
  });

  return {
    standard: "Drik Ganita",
    status: "experimental-diagnostic-not-production-calendar-data",
    ephemeris: swe.version(),
    ayanamsa: swe.get_ayanamsa_name(calculationOptions.ayanamsa),
    date,
    location: { ...location },
    sunriseConvention,
    dayStart: sunrise,
    sunset,
    nextDayStart: nextSunrise,
    lunarEvents,
    tithiObservances,
    dayPeriods,
    solarMonth,
    solarObservances,
    festivalCandidates,
    lunarMonths,
    preSunriseSegments,
    segments
  };
}
