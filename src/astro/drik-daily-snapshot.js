// Experimental Drik daily snapshot builder.
// This produces an auditable sunrise-time snapshot, not a complete daily
// Panchangam record and not a production data-file generator.
import { calculateDrikPanchangamBoundaries } from "./drik-panchangam.js";
import { calculateSolarEvents } from "./sunrise.js";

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

function summarizeBoundary(swe, boundary, timeZone) {
  const local = formatLocalDateTimeFromJdUt1(swe, boundary.boundaryJdUt1, timeZone);
  return {
    currentIndexZeroBased: boundary.currentIndex,
    currentSegmentNumber: boundary.currentIndex + 1,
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

/**
 * Calculate the active Drik angular segments at the selected location's
 * astronomical upper-limb sunrise. Indices are zero-based; names are
 * deliberately omitted until the product's transliteration/naming convention
 * has been reviewed and fixed.
 */
export function calculateDrikDailySnapshot(swe, date, location, options = {}) {
  if (!location || typeof location !== "object") throw new TypeError("location is required");
  for (const key of ["latitude", "longitude", "timeZone"]) {
    if (location[key] === undefined || location[key] === null) {
      throw new TypeError(`location.${key} is required`);
    }
  }

  const solar = calculateSolarEvents(swe, date, {
    latitude: location.latitude,
    longitude: location.longitude,
    elevationMeters: location.elevationMeters ?? 0,
    timeZone: location.timeZone
  }, options.sunriseOptions ?? {});

  const sunrise = solar.astronomicalUpperLimb.sunrise;
  const sunset = solar.astronomicalUpperLimb.sunset;
  if (!sunrise || !sunset) {
    throw new Error(`Solar rise/set unavailable for ${date} at ${location.timeZone}`);
  }
  if (sunrise.localDate !== date) {
    throw new Error(`Calculated sunrise local date ${sunrise.localDate} does not match requested date ${date}`);
  }

  const drik = calculateDrikPanchangamBoundaries(swe, sunrise.jdUt1, {
    toleranceSeconds: options.toleranceSeconds ?? 0.5,
    maxSearchDays: options.maxSearchDays ?? 3,
    ayanamsa: options.ayanamsa
  });
  const sunriseLocal = formatLocalDateTimeFromJdUt1(swe, sunrise.jdUt1, location.timeZone);
  const sunsetLocal = formatLocalDateTimeFromJdUt1(swe, sunset.jdUt1, location.timeZone);

  return {
    schemaVersion: 1,
    status: "experimental-sunrise-snapshot",
    standard: drik.standard,
    ephemeris: drik.ephemeris,
    ayanamsa: drik.ayanamsa,
    date,
    dateAssignment: "local civil date; angular segments sampled at local astronomical upper-limb sunrise",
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
    angularSegmentsAtSunrise: {
      tithi: summarizeBoundary(swe, drik.boundaries.tithi, location.timeZone),
      nakshatra: summarizeBoundary(swe, drik.boundaries.nakshatra, location.timeZone),
      yoga: summarizeBoundary(swe, drik.boundaries.yoga, location.timeZone),
      karana: summarizeBoundary(swe, drik.boundaries.karana, location.timeZone)
    },
    longitudes: drik.longitudes,
    warnings: [
      "Experimental diagnostic only; not a complete Panchangam record.",
      "Segment indices are zero-based and no display names are assigned.",
      "No festival, vratham, Muhurtham or observance date is inferred.",
      "Sunrise convention and location coordinates remain subject to release review."
    ]
  };
}
