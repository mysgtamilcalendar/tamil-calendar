// Experimental Drik Souramana/Tamil solar-month boundaries.
// Provisional assignment: ingress before local sunset uses that civil date;
// ingress at/after sunset uses the following civil date. The publisher-specific
// convention still needs independent confirmation. Not production calendar data.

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
const SAMVATSARA_NAMES = [
  "Prabhava", "Vibhava", "Shukla", "Pramodoota", "Prajothpatti",
  "Aangirasa", "Srimukha", "Bhava", "Yuva", "Dhata",
  "Eshwara", "Bahudhanya", "Pramathi", "Vikrama", "Vrisha",
  "Chitrabhanu", "Svabhanu", "Tarana", "Parthiva", "Vyaya",
  "Sarvajit", "Sarvadhari", "Virodhi", "Vikriti", "Khara",
  "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
  "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava",
  "Shubhakrit", "Shobhakrit", "Krodhi", "Vishvavasu", "Parabhava",
  "Plavanga", "Kilaka", "Saumya", "Sadharana", "Virodhikrit",
  "Paridhavi", "Pramadi", "Ananda", "Rakshasa", "Anala",
  "Pingala", "Kalayukti", "Siddharthi", "Raudri", "Durmati",
  "Dundubhi", "Rudhirodgari", "Raktakshi", "Krodhana", "Akshaya"
];
const RITU_BY_SIGN = [
  "Vasantha", "Vasantha",
  "Grishma", "Grishma",
  "Varsha", "Varsha",
  "Sharad", "Sharad",
  "Hemanta", "Hemanta",
  "Shishira", "Shishira"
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
  const sunset = solarEvents[sunriseConvention].sunset;
  if (!sunset) throw new Error("Sunset is unavailable for the selected local date and location");

  // This module's provisional sunset-based assignment rule: use the ingress
  // civil date when it occurs before local sunset; otherwise use the next date.
  // Do not treat this as a publisher-validated rule.
  const referenceJdUt1 = sunset.jdUt1 - 1 / 86400;
  const signIndex = signIndexAt(swe, referenceJdUt1, ayanamsa);
  const ingressJdUt1 = findPreviousIngress(swe, referenceJdUt1, signIndex, ayanamsa, options);
  const ingressLocal = localDateTimeForJd(swe, ingressJdUt1, solarEvents.location.timeZone);
  const ingressDateEvents = calculateSolarEvents(swe, ingressLocal.date, inputLocation, options);
  const ingressDateSunset = ingressDateEvents[sunriseConvention].sunset;
  if (!ingressDateSunset) throw new Error("Could not determine sunset on the solar-ingress local date");

  const monthStartDate = ingressJdUt1 < ingressDateSunset.jdUt1
    ? ingressLocal.date
    : addLocalDays(ingressLocal.date, 1);
  const monthStartEvents = calculateSolarEvents(swe, monthStartDate, inputLocation, options);
  const monthStartSunrise = monthStartEvents[sunriseConvention].sunrise;
  if (!monthStartSunrise) throw new Error("Could not determine sunrise on the Tamil month start date");

  const [gregorianYear, gregorianMonth] = date.split("-").slice(0, 2).map(Number);
  const tamilYearStartGregorianYear = gregorianYear - (
    gregorianMonth < 4 || (gregorianMonth === 4 && signIndex === 11) ? 1 : 0
  );
  const samvatsaraIndex = ((tamilYearStartGregorianYear - 1987) % 60 + 60) % 60;
  const [startYear, startMonth, startDay] = monthStartDate.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = date.split("-").map(Number);
  const tamilMonthDay = Math.round((Date.UTC(currentYear, currentMonth - 1, currentDay) - Date.UTC(startYear, startMonth - 1, startDay)) / 86400000) + 1;
  const ayana = [9, 10, 11, 0, 1, 2].includes(signIndex) ? "Uttarayana" : "Dakshinayana";

  return {
    status: "experimental-drik-solar-month-not-production-data",
    standard: "Drik Ganita Souramana",
    monthStartRule: "tamil-sunset-rule",
    date,
    location: solarEvents.location,
    sunriseConvention,
    ayanamsa: swe.get_ayanamsa_name(ayanamsa),
    signIndex,
    signName: SIDEREAL_SIGNS[signIndex],
    tamilMonth: TAMIL_MONTHS[signIndex],
    samvatsara: SAMVATSARA_NAMES[samvatsaraIndex],
    samvatsaraIndex,
    tamilYearStartGregorianYear,
    ritu: RITU_BY_SIGN[signIndex],
    ayana,
    sunSiderealLongitude: readSiderealSunLongitude(swe, referenceJdUt1, ayanamsa),
    ingressJdUt1,
    ingressLocal,
    ingressDateSunset,
    monthStartDate,
    tamilMonthDay,
    monthStartSunrise
  };
}
