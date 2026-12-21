// Experimental Drik Amanta and Purnimanta lunar-month calculation.
// Month names are determined from the sidereal solar sign at the relevant full moon.
// Not connected to production calendar data.

import { normalizeDegrees } from "./drik-panchangam.js";

const LUNAR_MONTH_NAMES = [
  "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha",
  "Shravana", "Bhadrapada", "Ashvina", "Kartika",
  "Margashirsha", "Pausha", "Magha", "Phalguna"
];

function phaseAngle(swe, jdUt1, ayanamsa) {
  swe.set_sid_mode(ayanamsa);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sun = swe.calc_ut(jdUt1, swe.SE_SUN, flags);
  const moon = swe.calc_ut(jdUt1, swe.SE_MOON, flags);
  if (sun.retflag === swe.ERR) throw new Error(sun.serr || "Sun calculation failed");
  if (moon.retflag === swe.ERR) throw new Error(moon.serr || "Moon calculation failed");
  return normalizeDegrees(moon.xx[0] - sun.xx[0]);
}

function solarSignAt(swe, jdUt1, ayanamsa) {
  return Math.floor(normalizeDegrees((() => {
    swe.set_sid_mode(ayanamsa);
    const result = swe.calc_ut(jdUt1, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
    if (result.retflag === swe.ERR) throw new Error(result.serr || "Sidereal Sun calculation failed");
    return result.xx[0];
  })()) / 30);
}

function bisectNewMoon(swe, lo, hi, ayanamsa, toleranceDays) {
  for (let i = 0; i < 64 && hi - lo > toleranceDays; i++) {
    const mid = (lo + hi) / 2;
    if (phaseAngle(swe, mid, ayanamsa) > 180) lo = mid;
    else hi = mid;
  }
  return hi;
}

function bisectFullMoon(swe, lo, hi, ayanamsa, toleranceDays) {
  for (let i = 0; i < 64 && hi - lo > toleranceDays; i++) {
    const mid = (lo + hi) / 2;
    if (phaseAngle(swe, mid, ayanamsa) < 180) lo = mid;
    else hi = mid;
  }
  return hi;
}

function findPhaseBoundary(swe, startJdUt1, kind, direction, options) {
  const ayanamsa = options.ayanamsa;
  const toleranceDays = options.toleranceSeconds / 86400;
  const maxSearchDays = options.maxSearchDays ?? 35;
  const stepDays = 0.5;
  const probe = 1 / 86400;

  if (direction === "previous" && kind !== "newMoon") {
    throw new RangeError("only previous new-moon search is currently supported");
  }

  if (direction === "previous") {
    let later = startJdUt1 + probe;
    let laterAngle = phaseAngle(swe, later, ayanamsa);
    for (let elapsed = stepDays; elapsed <= maxSearchDays; elapsed += stepDays) {
      const earlier = startJdUt1 - elapsed;
      const earlierAngle = phaseAngle(swe, earlier, ayanamsa);
      if (earlierAngle > 180 && laterAngle <= 180) {
        return bisectNewMoon(swe, earlier, later, ayanamsa, toleranceDays);
      }
      later = earlier;
      laterAngle = earlierAngle;
    }
    throw new Error("Could not find previous new moon within search window");
  }

  let earlier = startJdUt1 + probe;
  let earlierAngle = phaseAngle(swe, earlier, ayanamsa);
  for (let elapsed = stepDays; elapsed <= maxSearchDays; elapsed += stepDays) {
    const later = startJdUt1 + elapsed;
    const laterAngle = phaseAngle(swe, later, ayanamsa);
    if (kind === "newMoon" && earlierAngle > 180 && laterAngle <= 180) {
      return bisectNewMoon(swe, earlier, later, ayanamsa, toleranceDays);
    }
    if (kind === "fullMoon" && earlierAngle < 180 && laterAngle >= 180) {
      return bisectFullMoon(swe, earlier, later, ayanamsa, toleranceDays);
    }
    earlier = later;
    earlierAngle = laterAngle;
  }
  throw new Error(`Could not find next ${kind} within search window`);
}

function describeFullMoon(swe, fullMoonJdUt1, options) {
  const ayanamsa = options.ayanamsa;
  const previousNewMoonJdUt1 = findPhaseBoundary(
    swe, fullMoonJdUt1, "newMoon", "previous", options
  );
  const nextNewMoonJdUt1 = findPhaseBoundary(
    swe, fullMoonJdUt1 + 1 / 86400, "newMoon", "next", options
  );
  const startSign = solarSignAt(swe, previousNewMoonJdUt1 + 1 / 86400, ayanamsa);
  const endSign = solarSignAt(swe, nextNewMoonJdUt1 - 1 / 86400, ayanamsa);
  const fullMoonSign = solarSignAt(swe, fullMoonJdUt1, ayanamsa);
  const signAdvance = (endSign - startSign + 12) % 12;
  const adhika = signAdvance === 0;
  const kshaya = signAdvance > 1;
  const monthSign = adhika ? (startSign + 1) % 12 : endSign;
  const baseName = kshaya ? null : LUNAR_MONTH_NAMES[monthSign];
  return {
    name: kshaya ? null : (adhika ? `Adhika ${baseName}` : baseName),
    baseName,
    monthType: adhika ? "adhika" : (kshaya ? "kshaya-needs-review" : "regular"),
    adhika,
    kshaya,
    solarSignAtNewMoonStart: startSign,
    solarSignBeforeNextNewMoon: endSign,
    solarSignAtFullMoon: fullMoonSign,
    previousNewMoonJdUt1,
    nextNewMoonJdUt1,
    fullMoonJdUt1
  };
}

export function calculateDrikLunarMonths(swe, sunriseJdUt1, options = {}) {
  if (!swe || typeof swe.calc_ut !== "function" || typeof swe.set_sid_mode !== "function") {
    throw new TypeError("an initialized Swiss Ephemeris instance is required");
  }
  if (!Number.isFinite(sunriseJdUt1)) throw new TypeError("sunriseJdUt1 must be finite");
  const ayanamsa = options.ayanamsa ?? swe.SE_SIDM_LAHIRI;
  const searchOptions = {
    ...options,
    ayanamsa,
    toleranceSeconds: options.toleranceSeconds ?? 0.5,
    maxSearchDays: options.maxSearchDays ?? 35
  };

  const previousNewMoonJdUt1 = findPhaseBoundary(
    swe, sunriseJdUt1, "newMoon", "previous", searchOptions
  );
  const nextNewMoonJdUt1 = findPhaseBoundary(
    swe, sunriseJdUt1, "newMoon", "next", searchOptions
  );
  const amantaFullMoonJdUt1 = findPhaseBoundary(
    swe, previousNewMoonJdUt1 + 1 / 86400, "fullMoon", "next", searchOptions
  );
  const purnimantaFullMoonJdUt1 = findPhaseBoundary(
    swe, sunriseJdUt1, "fullMoon", "next", searchOptions
  );

  return {
    status: "experimental-drik-lunar-months-not-production-data",
    standard: "Drik Ganita",
    sunriseJdUt1,
    ayanamsa: swe.get_ayanamsa_name(ayanamsa),
    amanta: describeFullMoon(swe, amantaFullMoonJdUt1, searchOptions),
    purnimanta: describeFullMoon(swe, purnimantaFullMoonJdUt1, searchOptions)
  };
}
