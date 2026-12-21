// Experimental Drik daily snapshot builder.
// This produces auditable angular intervals, not a complete daily
// Panchangam record and not a production data-file generator.
import { calculateDrikPanchangamBoundaries } from "./drik-panchangam.js";
import { calculateDrikAngularIntervals } from "./drik-intervals.js";
import { getDrikElementNameEn, getDrikElementNameTa } from "./drik-names.js";
import { calculateSolarEvents } from "./sunrise.js";
import { calculateMoonEvents } from "./moon-events.js";
import { calculateDrikLunarMonth } from "./drik-lunar-month.js";
import { calculateDrikLunisolarYear } from "./drik-lunisolar-year.js";
import { calculateDrikTamilSolarMonth } from "./drik-solar-month.js";

function formatLocalDateTimeFromJdUt1(swe, jdUt1, timeZone) {
  const utc = swe.jdut1_to_utc(jdUt1, swe.SE_GREG_CAL);
  const utcMs = Date.UTC(
    utc.iyear, utc.imonth - 1, utc.iday, utc.ihour, utc.imin,
    Math.floor(utc.dsec), Math.round((utc.dsec - Math.floor(utc.dsec)) * 1000)
  );
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  });
  const parts = Object.fromEntries(formatter.formatToParts(new Date(utcMs))
    .filter(part => part.type !== "literal")
    .map(part => [part.type, part.value]));
  const localWallAsUtc = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour), Number(parts.minute), Number(parts.second)
  );
  const offsetMinutes = Math.round((localWallAsUtc - Math.floor(utcMs / 1000) * 1000) / 60000);
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absoluteOffset = Math.abs(offsetMinutes);
  const offset = sign + String(Math.floor(absoluteOffset / 60)).padStart(2, "0") +
    ":" + String(absoluteOffset % 60).padStart(2, "0");
  const pad = value => String(value).padStart(2, "0");
  const localDateTime = `${parts.year}-${parts.month}-${parts.day}T${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}${offset}`;
  return {
    utc: new Date(utcMs).toISOString(),
    localDate: `${parts.year}-${parts.month}-${parts.day}`,
    localDateTime,
    offset
  };
}

function summarizeBoundary(swe, key, boundary, timeZone) {
  const local = formatLocalDateTimeFromJdUt1(swe, boundary.boundaryJdUt1, timeZone);
  return {
    currentIndexZeroBased: boundary.currentIndex,
    currentSegmentNumber: boundary.currentIndex + 1,
    nameEn: getDrikElementNameEn(key, boundary.currentIndex),
    nameTa: getDrikElementNameTa(key, boundary.currentIndex),
    nextIndexZeroBased: boundary.nextIndex,
    nextSegmentNumber: boundary.nextIndex + 1,
    angleAtSnapshotDegrees: boundary.startAngle,
    targetBoundaryDegrees: boundary.targetAngle,
    nextBoundaryJdUt1: boundary.boundaryJdUt1,
    secondsUntilNextBoundary: boundary.secondsUntilBoundary,
    nextBoundaryUtc: local.utc,
    nextBoundaryLocal: local.localDateTime,
    nextBoundaryLocalDate: local.localDate
  };
}

function nextGregorianDate(date) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new RangeError("date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`;
}

function withLocalTimes(swe, intervals, timeZone) {
  return intervals.map(item => {
    const start = formatLocalDateTimeFromJdUt1(swe, item.startJdUt1, timeZone);
    const end = formatLocalDateTimeFromJdUt1(swe, item.endJdUt1, timeZone);
    return {
      ...item,
      startUtc: start.utc,
      endUtc: end.utc,
      startLocal: start.localDateTime,
      endLocal: end.localDateTime
    };
  });
}

/**
 * Calculate the Drik angular segments at local sunrise and expand their
 * transitions through the next local sunrise. Indices are zero-based;
 * display names remain deliberately separate pending terminology review.
 */
export function calculateDrikDailySnapshot(swe, date, location, options = {}) {
  if (!location || typeof location !== "object") throw new TypeError("location is required");
  for (const key of ["latitude", "longitude", "timeZone"]) {
    if (location[key] === undefined || location[key] === null) {
      throw new TypeError(`location.${key} is required`);
    }
  }

  const solarOptions = options.sunriseOptions ?? {};
  const solarLocation = {
    latitude: location.latitude,
    longitude: location.longitude,
    elevationMeters: location.elevationMeters ?? 0,
    timeZone: location.timeZone
  };
  const solar = calculateSolarEvents(swe, date, solarLocation, solarOptions);
  const nextDate = nextGregorianDate(date);
  const nextSolar = calculateSolarEvents(swe, nextDate, solarLocation, solarOptions);
  const moon = calculateMoonEvents(swe, date, solarLocation, options.moonOptions ?? solarOptions);
  const sunrise = solar.astronomicalUpperLimb.sunrise;
  const sunset = solar.astronomicalUpperLimb.sunset;
  const nextSunrise = nextSolar.astronomicalUpperLimb.sunrise;
  if (!sunrise || !sunset || !nextSunrise) {
    throw new Error(`Solar rise/set unavailable for ${date} at ${location.timeZone}`);
  }
  if (sunrise.localDate !== date || nextSunrise.localDate !== nextDate) {
    throw new Error("Calculated sunrise local date does not match the requested local civil date");
  }
  if (nextSunrise.jdUt1 <= sunrise.jdUt1) throw new Error("Next sunrise must follow the selected sunrise");

  const calculationOptions = {
    toleranceSeconds: options.toleranceSeconds ?? 0.5,
    maxSearchDays: options.maxSearchDays ?? 3,
    ayanamsa: options.ayanamsa
  };
  const drik = calculateDrikPanchangamBoundaries(swe, sunrise.jdUt1, calculationOptions);
  const lunarMonth = calculateDrikLunarMonth(swe, sunrise.jdUt1, calculationOptions);
  const lunisolarYear = calculateDrikLunisolarYear(date, lunarMonth.amanta.monthIndexZeroBased);
  const tamilSolarMonth = calculateDrikTamilSolarMonth(swe, sunrise.jdUt1, calculationOptions);
  const intervalResult = calculateDrikAngularIntervals(
    swe, sunrise.jdUt1, nextSunrise.jdUt1, calculationOptions
  );
  const sunriseLocal = formatLocalDateTimeFromJdUt1(swe, sunrise.jdUt1, location.timeZone);
  const sunsetLocal = formatLocalDateTimeFromJdUt1(swe, sunset.jdUt1, location.timeZone);
  const nextSunriseLocal = formatLocalDateTimeFromJdUt1(swe, nextSunrise.jdUt1, location.timeZone);

  return {
    schemaVersion: 2,
    status: "experimental-sunrise-to-sunrise-intervals",
    standard: drik.standard,
    ephemeris: drik.ephemeris,
    ayanamsa: drik.ayanamsa,
    date,
    nextLocalDate: nextDate,
    dateAssignment: "local civil date; angular intervals span apparent upper-limb astronomical sunrise to the next local apparent upper-limb sunrise",
    location: {
      id: location.id ?? null,
      name: location.nameEn ?? location.name ?? null,
      latitude: location.latitude,
      longitude: location.longitude,
      elevationMeters: location.elevationMeters ?? 0,
      timeZone: location.timeZone
    },
    sunrise: { jdUt1: sunrise.jdUt1, utc: sunriseLocal.utc, local: sunriseLocal.localDateTime },
    sunset: { jdUt1: sunset.jdUt1, utc: sunsetLocal.utc, local: sunsetLocal.localDateTime },
    moonrise: moon.moonrise,
    moonset: moon.moonset,
    nextSunrise: { jdUt1: nextSunrise.jdUt1, utc: nextSunriseLocal.utc, local: nextSunriseLocal.localDateTime },
    lunarMonth,
    lunisolarYear,
    tamilSolarMonth,
    angularSegmentsAtSunrise: {
      tithi: summarizeBoundary(swe, "tithi", drik.boundaries.tithi, location.timeZone),
      nakshatra: summarizeBoundary(swe, "nakshatra", drik.boundaries.nakshatra, location.timeZone),
      yoga: summarizeBoundary(swe, "yoga", drik.boundaries.yoga, location.timeZone),
      karana: summarizeBoundary(swe, "karana", drik.boundaries.karana, location.timeZone)
    },
    angularIntervals: Object.fromEntries(
      Object.entries(intervalResult.intervals)
        .map(([key, intervals]) => [key, withLocalTimes(swe, intervals, location.timeZone)])
    ),
    longitudes: drik.longitudes,
    warnings: [
      "Experimental diagnostic only; not a complete Panchangam record.",
      "Segment indices are zero-based and no display names are assigned.",
      "No festival, vratham, Muhurtham or observance date is inferred.",
      "This snapshot uses apparent upper-limb astronomical sunrise; Hindu-calendar sunrise may instead use geocentric disc centre without refraction. Select the production convention only after edition-specific validation.",
      "Location coordinates and elevation remain subject to release review.",
      "Moonrise and moonset use apparent upper-limb/refraction settings and require independent validation.",
      ...lunarMonth.warnings,
      ...lunisolarYear.warnings,
      ...tamilSolarMonth.warnings
    ]
  };
}
