// Experimental Moon rise/set calculations using Swiss Ephemeris.
// Results are local-date events with apparent upper-limb/refraction settings.
// This module is diagnostic only and is not connected to production data.
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseLocalDate(date) {
  if (typeof date !== "string") throw new TypeError("date must be YYYY-MM-DD");
  const match = DATE_RE.exec(date);
  if (!match) throw new RangeError("date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError("date is not a valid Gregorian calendar date");
  }
  return { year, month, day };
}

function zonedParts(epochMs, timeZone) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date(epochMs));
  return Object.fromEntries(parts.filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
}

function offsetMillisecondsAt(epochMs, timeZone) {
  const wholeSecond = Math.floor(epochMs / 1000) * 1000;
  const p = zonedParts(wholeSecond, timeZone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - wholeSecond;
}

function localMidnightToUtcEpoch({ year, month, day }, timeZone) {
  const localEpoch = Date.UTC(year, month - 1, day);
  let candidate = localEpoch;
  for (let i = 0; i < 6; i++) {
    const next = localEpoch - offsetMillisecondsAt(candidate, timeZone);
    if (next === candidate) return candidate;
    candidate = next;
  }
  throw new RangeError("Could not resolve local midnight in the selected time zone");
}

function utcEpochToJulianUt(swe, epochMs) {
  const date = new Date(epochMs);
  const seconds = date.getUTCSeconds() + date.getUTCMilliseconds() / 1000;
  const result = swe.utc_to_jd(
    date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(),
    date.getUTCHours(), date.getUTCMinutes(), seconds, swe.SE_GREG_CAL
  );
  if (result.retflag === swe.ERR) throw new Error(result.serr || "UTC to Julian day conversion failed");
  return result.dret[1];
}

function julianUtToLocal(swe, jdUt1, timeZone) {
  const utc = swe.jdut1_to_utc(jdUt1, swe.SE_GREG_CAL);
  const epochMs = Date.UTC(
    utc.iyear, utc.imonth - 1, utc.iday, utc.ihour, utc.imin,
    Math.floor(utc.dsec), Math.round((utc.dsec - Math.floor(utc.dsec)) * 1000)
  );
  const p = zonedParts(epochMs, timeZone);
  const pad = (n, width = 2) => String(n).padStart(width, "0");
  const localWallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const offsetMinutes = Math.round((localWallAsUtc - Math.floor(epochMs / 1000) * 1000) / 60000);
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absoluteOffset = Math.abs(offsetMinutes);
  const offset = sign + pad(Math.floor(absoluteOffset / 60)) + ":" + pad(absoluteOffset % 60);
  return {
    jdUt1,
    utc: new Date(epochMs).toISOString(),
    localDate: `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)}`,
    localTime: `${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`,
    localDateTime: `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}${offset}`
  };
}

function validateLocation(location) {
  if (!location || typeof location !== "object") throw new TypeError("location is required");
  const { latitude, longitude, elevationMeters = 0, timeZone } = location;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) throw new RangeError("latitude must be between -90 and 90");
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new RangeError("longitude must be between -180 and 180");
  if (!Number.isFinite(elevationMeters) || elevationMeters < -500 || elevationMeters > 11000) throw new RangeError("elevationMeters is outside the supported range");
  if (typeof timeZone !== "string" || !timeZone) throw new TypeError("timeZone must be an IANA time-zone name");
  new Intl.DateTimeFormat("en", { timeZone }).format(new Date(0));
  return { latitude, longitude, elevationMeters, timeZone };
}

function findMoonEvent(swe, jdStartUt1, location, eventFlag, atmosphere) {
  const result = swe.rise_trans(
    jdStartUt1,
    swe.SE_MOON,
    "",
    swe.SEFLG_SWIEPH,
    eventFlag,
    [location.longitude, location.latitude, location.elevationMeters],
    atmosphere.pressureHpa,
    atmosphere.temperatureC
  );
  if (result.retflag === -2) return null;
  if (result.retflag === swe.ERR) throw new Error(result.serr || "Swiss Ephemeris Moon rise/set calculation failed");
  if (!Number.isFinite(result.tret)) throw new Error("Swiss Ephemeris returned an invalid Moon event time");
  return julianUtToLocal(swe, result.tret, location.timeZone);
}

export function calculateMoonEvents(swe, date, inputLocation, options = {}) {
  if (!swe || typeof swe.rise_trans !== "function" || typeof swe.utc_to_jd !== "function") {
    throw new TypeError("an initialized Swiss Ephemeris instance is required");
  }
  const localDate = parseLocalDate(date);
  const location = validateLocation(inputLocation);
  const atmosphere = {
    pressureHpa: options.pressureHpa ?? 0,
    temperatureC: options.temperatureC ?? 10
  };
  if (!Number.isFinite(atmosphere.pressureHpa) || atmosphere.pressureHpa < 0 || atmosphere.pressureHpa > 2000) {
    throw new RangeError("pressureHpa must be between 0 and 2000");
  }
  if (!Number.isFinite(atmosphere.temperatureC) || atmosphere.temperatureC < -100 || atmosphere.temperatureC > 100) {
    throw new RangeError("temperatureC must be between -100 and 100");
  }

  const utcMidnight = localMidnightToUtcEpoch(localDate, location.timeZone);
  const jdStartUt1 = utcEpochToJulianUt(swe, utcMidnight);
  const rise = findMoonEvent(swe, jdStartUt1, location, swe.SE_CALC_RISE, atmosphere);
  const set = findMoonEvent(swe, jdStartUt1, location, swe.SE_CALC_SET, atmosphere);
  return {
    date,
    location: { ...location },
    timeScale: "UT1",
    ephemeris: swe.version(),
    convention: "apparent upper limb with atmospheric refraction",
    atmosphere,
    moonrise: rise?.localDate === date ? rise : null,
    moonset: set?.localDate === date ? set : null
  };
}
