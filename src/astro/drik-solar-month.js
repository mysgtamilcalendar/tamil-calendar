// Experimental Drik Souramana/Tamil solar-month boundaries.
// The month changes on the first local sunrise after the Sun's sidereal ingress.
// Not connected to the production calendar UI.

import { normalizeDegrees } from "./drik-panchangam.js";
import { calculateSolarEvents } from "./sunrise.js";

const TAMIL_MONTHS = [
  "Chithirai", "Vaikasi", "Aani", "Aadi", "Avani", "Purattasi",
  "Aippasi", "Karthigai", "Margazhi", "Thai", "Maasi", "Panguni"
];
const SIDEREAL_SIGNS = [
  "Mesha", "Rishabha", "Mithuna", "Karka", "Simha", "Kanya",
  "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"
];

function readSiderealSunLongitude(swe, jdUt1, ayanamsa) {
  swe.set_sid_mode(ayanamsa);
  const result = swe.calc_ut(jdUt1, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
  if (result.retflag === swe.ERR) throw new Error(result.serr || "Sidereal Sun calculation failed");
  return normalizeDegrees(result.xx[0]);
}

function signIndexAt(swe, jdUt1, ayanamsa) {
  return Math.floor(readSiderealSunLongitude(swe, jdUt1, ayanamsa) / 30);
}

function findPreviousIngress(swe, sunriseJdUt1, signIndex, ayanamsa, options) {
  const maxSearchDays = options.maxSearchDays ?? 35;
  const toleranceDays = (options.toleranceSeconds ?? 0.5) / 86400;
  let hi = sunriseJdUt1;
  let lo = hi - 1;
  let foundPreviousSign = signIndexAt(swe, lo, ayanamsa) !== signIndex;

  for (let day = 1; !foundPreviousSign && day < maxSearchDays; day++) {
    hi = lo;
    lo = sunriseJdUt1 - (day + 1);
    foundPreviousSign = signIndexAt(swe, lo, ayanamsa) !== signIndex;
  }
  if (!foundPreviousSign) {
    throw new Error(`Could not find previous solar ingress within ${maxSearchDays} days`);
  }

  for (let iteration = 0; iteration < 64 && hi - lo > toleranceDays; iteration++) {
    const mid = (lo + hi) / 2;
    if (signIndexAt(swe, mid, ayanamsa) === signIndex) hi = mid;
    else lo = mid;
  }
  return hi;
}

function localDateTimeForJd(swe, jdUt1, timeZone) {
  const utc = swe.jdut1_to_utc(jdUt1, swe.SE_GREG_CAL);
  const date = new Date(Date.UTC(
    utc.iyear, utc.imonth - 1, utc.iday, utc.ihour, utc.imin,
    Math.floor(utc.dsec),
    Math.round((utc.dsec - Math.floor(utc.dsec)) * 1000)
  ));
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(date).filter(p => p.type !== "literal").map(p => [p.type, p.value]));
  const pad = value => String(value).padStart(2, "0");
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}:${parts.second}`
  };
}

function addLocalDays(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return [
    String(next.getUTCFullYear()).padStart(4, "0"),
    String(next.getUTCMonth() + 1).padStart(2, "0"),
    String(next.getUTCDate()).padStart(2, "0")
  ].join("-");
}

export function calculateDrikSolarMonth(swe, date, inputLocation, options = {}) {
  if (!swe || typeof swe.calc_ut !== "function" || typeof swe.set_sid_mode !== "function") {
    throw new TypeError("an initialized Swiss Ephemeris instance is required");
  }
  const sunriseConvention = options.sunriseConvention;
  if (!["astronomicalUpperLimb", "hinduMiddleLimb"].includes(sunriseConvention)) {
    throw new RangeError("sunriseConvention must explicitly select a supported convention");
  }
  const ayanamsa = options.ayanamsa ?? swe.SE_SIDM_LAHIRI;
  const solarEvents = calculateSolarEvents(swe, date, inputLocation, options);
  const sunrise = solarEvents[sunriseConvention].sunrise;
  if (!sunrise) throw new Error("Sunrise is unavailable for the selected local date and location");

  const signIndex = signIndexAt(swe, sunrise.jdUt1, ayanamsa);
  const ingressJdUt1 = findPreviousIngress(swe, sunrise.jdUt1, signIndex, ayanamsa, options);
  const ingressLocal = localDateTimeForJd(swe, ingressJdUt1, solarEvents.location.timeZone);
  const ingressDateEvents = calculateSolarEvents(swe, ingressLocal.date, inputLocation, options);
  const ingressDateSunrise = ingressDateEvents[sunriseConvention].sunrise;
  if (!ingressDateSunrise) throw new Error("Could not determine sunrise on the solar-ingress local date");

  const monthStartDate = ingressJdUt1 <= ingressDateSunrise.jdUt1
    ? ingressLocal.date
    : addLocalDays(ingressLocal.date, 1);
  const monthStartEvents = calculateSolarEvents(swe, monthStartDate, inputLocation, options);
  const monthStartSunrise = monthStartEvents[sunriseConvention].sunrise;
  if (!monthStartSunrise) throw new Error("Could not determine sunrise on the Tamil month start date");

  return {
    status: "experimental-drik-solar-month-not-production-data",
    standard: "Drik Ganita Souramana",
    date,
    location: solarEvents.location,
    sunriseConvention,
    ayanamsa: swe.get_ayanamsa_name(ayanamsa),
    signIndex,
    signName: SIDEREAL_SIGNS[signIndex],
    tamilMonth: TAMIL_MONTHS[signIndex],
    sunSiderealLongitude: readSiderealSunLongitude(swe, sunrise.jdUt1, ayanamsa),
    ingressJdUt1,
    ingressLocal,
    monthStartDate,
    monthStartSunrise
  };
}
