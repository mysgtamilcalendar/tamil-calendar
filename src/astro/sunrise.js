// Experimental location-specific solar rise/set calculations.
// Not connected to the production calendar UI.
// Panchangam sunrise and astronomical sunrise are deliberately separate.

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseLocalDate(date) {
  if (typeof date !== "string") throw new TypeError("date must be YYYY-MM-DD");
  const match = DATE_RE.exec(date);
  if (!match) throw new RangeError("date must use YYYY-MM-DD");
  const parts = match.slice(1).map(Number);
  const [year, month, day] = parts;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError("date is not a valid Gregorian calendar date");
  }
  return { year, month, day };
}

function zonedParts(epochMs, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });
  const values = Object.fromEntries(formatter.formatToParts(new Date(epochMs))
    .filter((part) => part.type !== "literal")
    .map((part) => [part.type, Number(part.value)]));
  return {
    year: values.year,
    month: values.month,
    day: values.day,
    hour: values.hour,
    minute: values.minute,
    second: values.second
  };
}

function offsetMillisecondsAt(epochMs, timeZone) {
  const wholeSecond = Math.floor(epochMs / 1000) * 1000;
  const p = zonedParts(wholeSecond, timeZone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - wholeSecond;
}

function localMidnightToUtcEpoch({ year, month, day }, timeZone) {
  // Iteratively solve UTC = local wall time - IANA-zone offset.
  // Offset is measured in milliseconds so historical second-level offsets
  // in the IANA database are not rounded away.
  const localEpoch = Date.UTC(year, month - 1, day, 0, 0, 0);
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
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    seconds,
    swe.SE_GREG_CAL
  );
  if (result.retflag === swe.ERR) throw new Error(result.serr || "UTC to Julian day conversion failed");
  return result.dret[1];
}

function julianUtToLocal(swe, jdUt1, timeZone) {
  const utc = swe.jdut1_to_utc(jdUt1, swe.SE_GREG_CAL);
  const utcDate = new Date(Date.UTC(
    utc.iyear,
    utc.imonth - 1,
    utc.iday,
    utc.ihour,
    utc.imin,
    Math.floor(utc.dsec),
    Math.round((utc.dsec - Math.floor(utc.dsec)) * 1000)
  ));
  const p = zonedParts(utcDate.getTime(), timeZone);
  const pad = (n, width = 2) => String(n).padStart(width, "0");
  return {
    utc: utcDate.toISOString(),
    localDate: `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)}`,
    localTime: `${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`,
    localDateTime: `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`
  };
}

function validateLocation(location) {
  if (!location || typeof location !== "object") throw new TypeError("location is required");
  const { latitude, longitude, elevationMeters = 0, timeZone } = location;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) throw new RangeError("latitude must be between -90 and 90");
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new RangeError("longitude must be between -180 and 180");
  if (!Number.isFinite(elevationMeters) || elevationMeters < -500 || elevationMeters > 11000) throw new RangeError("elevationMeters is outside the supported range");
  if (typeof timeZone !== "string" || !timeZone) throw new TypeError("timeZone must be an IANA time-zone name");
  // Validate the IANA identifier before doing any calculations.
  new Intl.DateTimeFormat("en", { timeZone }).format(new Date(0));
  return { latitude, longitude, elevationMeters, timeZone };
}

function findRiseSetEvent(swe, jdStartUt1, location, eventFlag, convention, atmosphere, body = swe.SE_SUN) {
  const hinduMiddleLimb = convention === "hinduMiddleLimb";
  const flags = eventFlag | (hinduMiddleLimb ? swe.SE_BIT_HINDU_RISING : 0);
  const result = swe.rise_trans(
    jdStartUt1,
    body,
    "",
    swe.SEFLG_SWIEPH,
    flags,
    [location.longitude, location.latitude, location.elevationMeters],
    hinduMiddleLimb ? 0 : atmosphere.pressureHpa,
    hinduMiddleLimb ? 0 : atmosphere.temperatureC
  );
  if (result.retflag === -2) return null;
  if (result.retflag === swe.ERR) {
    throw new Error(result.serr || `Swiss Ephemeris ${convention} rise/set event failed`);
  }
  if (!Number.isFinite(result.tret)) throw new Error("Swiss Ephemeris returned an invalid event time");
  return {
    jdUt1: result.tret,
    ...julianUtToLocal(swe, result.tret, location.timeZone)
  };
}

export function calculateSolarEvents(swe, date, inputLocation, options = {}) {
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
  const calculateConvention = (convention) => ({
    sunrise: findRiseSetEvent(swe, jdStartUt1, location, swe.SE_CALC_RISE, convention, atmosphere),
    sunset: findRiseSetEvent(swe, jdStartUt1, location, swe.SE_CALC_SET, convention, atmosphere)
  });

  return {
    date,
    location: { ...location },
    timeScale: "UT1",
    ephemeris: swe.version(),
    astronomicalUpperLimb: calculateConvention("astronomicalUpperLimb"),
    hinduMiddleLimb: calculateConvention("hinduMiddleLimb"),
    conventions: {
      astronomicalUpperLimb: "apparent upper limb with atmospheric refraction",
      hinduMiddleLimb: "geocentric centre-of-disc rising/setting without atmospheric refraction or solar ecliptic latitude"
    },
    atmosphere
  };
}


// Experimental lunar rise/set calculation. This reports apparent upper-limb
// events only; it does not apply the Hindu solar middle-limb convention.
export function calculateLunarEvents(swe, date, inputLocation, options = {}) {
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
  const moonrise = findRiseSetEvent(
    swe, jdStartUt1, location, swe.SE_CALC_RISE, "astronomicalUpperLimb", atmosphere, swe.SE_MOON
  );
  const moonset = findRiseSetEvent(
    swe, jdStartUt1, location, swe.SE_CALC_SET, "astronomicalUpperLimb", atmosphere, swe.SE_MOON
  );
  return {
    date,
    location: { ...location },
    timeScale: "UT1",
    ephemeris: swe.version(),
    convention: "apparent upper limb with atmospheric refraction",
    moonrise,
    moonset,
    atmosphere
  };
}


// Calculate lunar rise/set events strictly inside a supplied sunrise-day interval.
export function calculateLunarEventsBetween(swe, startJdUt1, endJdUt1, inputLocation, options = {}) {
  if (!swe || typeof swe.rise_trans !== "function") {
    throw new TypeError("an initialized Swiss Ephemeris instance is required");
  }
  if (!Number.isFinite(startJdUt1) || !Number.isFinite(endJdUt1) || endJdUt1 <= startJdUt1) {
    throw new RangeError("a valid increasing UT1 interval is required");
  }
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

  const withinInterval = (event) => event && event.jdUt1 < endJdUt1 ? event : null;
  return {
    startJdUt1,
    endJdUt1,
    location,
    timeScale: "UT1",
    ephemeris: swe.version(),
    convention: "apparent upper limb with atmospheric refraction",
    moonrise: withinInterval(findRiseSetEvent(
      swe, startJdUt1, location, swe.SE_CALC_RISE, "astronomicalUpperLimb", atmosphere, swe.SE_MOON
    )),
    moonset: withinInterval(findRiseSetEvent(
      swe, startJdUt1, location, swe.SE_CALC_SET, "astronomicalUpperLimb", atmosphere, swe.SE_MOON
    )),
    atmosphere
  };
}
