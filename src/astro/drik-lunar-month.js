// Experimental Drik lunar month, ritu and ayana derivation.
// Uses Swiss Ephemeris sidereal solar longitude and geocentric Sun-Moon phase.
// Does not implement Vakya, Samvat/Shaka year rules, festival rules or solar Tamil month.
import { normalizeDegrees } from "./drik-panchangam.js";

const SYNODIC_RATE_DEG_PER_DAY = 12.19075;
const MONTHS = Object.freeze([
  "Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada",
  "Ashwin", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"
]);
// Solar-month pairs: Meena/Mesha, Vrishabha/Mithuna, ...
export const RITUS_BY_SOLAR_SIGN = Object.freeze([
  "Vasanta", "Grishma", "Grishma", "Varsha", "Varsha", "Sharad",
  "Sharad", "Hemanta", "Hemanta", "Shishira", "Shishira", "Vasanta"
]);

export function rituForSolarSign(signIndex) {
  if (!Number.isInteger(signIndex) || signIndex < 0 || signIndex > 11) {
    throw new RangeError("solar sign index must be between 0 and 11");
  }
  return RITUS_BY_SOLAR_SIGN[signIndex];
}

export function ayanaForSolarSign(signIndex) {
  if (!Number.isInteger(signIndex) || signIndex < 0 || signIndex > 11) {
    throw new RangeError("solar sign index must be between 0 and 11");
  }
  return signIndex >= 9 || signIndex <= 2 ? "Uttarayana" : "Dakshinayana";
}

function siderealPositions(swe, jdUt1, ayanamsa) {
  swe.set_sid_mode(ayanamsa);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sun = swe.calc_ut(jdUt1, swe.SE_SUN, flags);
  const moon = swe.calc_ut(jdUt1, swe.SE_MOON, flags);
  if (sun.retflag === swe.ERR) throw new Error(`Sun longitude failed: ${sun.serr}`);
  if (moon.retflag === swe.ERR) throw new Error(`Moon longitude failed: ${moon.serr}`);
  return {
    sun: normalizeDegrees(sun.xx[0]),
    moon: normalizeDegrees(moon.xx[0])
  };
}

function signedAngle(value) {
  return normalizeDegrees(value + 180) - 180;
}

function newMoonNear(swe, estimateJd, ayanamsa) {
  const phase = jd => {
    const p = siderealPositions(swe, jd, ayanamsa);
    return normalizeDegrees(p.moon - p.sun);
  };
  let lo = estimateJd - 1.25;
  let hi = estimateJd + 1.25;
  let flo = signedAngle(phase(lo));
  let fhi = signedAngle(phase(hi));
  if (!(flo <= 0 && fhi >= 0)) {
    throw new Error("Could not bracket new Moon near estimated lunation");
  }
  for (let i = 0; i < 64 && hi - lo > 0.05 / 86400; i++) {
    const mid = (lo + hi) / 2;
    if (signedAngle(phase(mid)) >= 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

function solarIngresses(swe, startJd, endJd, ayanamsa) {
  const longitude = jd => siderealPositions(swe, jd, ayanamsa).sun;
  const events = [];
  let left = startJd;
  let leftLon = longitude(left);
  const step = 0.5;
  for (let right = left + step; right <= endJd + step / 2; right += step) {
    const boundedRight = Math.min(right, endJd);
    const rightLon = longitude(boundedRight);
    const advance = normalizeDegrees(rightLon - leftLon);
    const signChangeCount = Math.floor((leftLon + advance) / 30) - Math.floor(leftLon / 30);
    if (signChangeCount > 0) {
      for (let signStep = 1; signStep <= signChangeCount; signStep++) {
        const target = normalizeDegrees((Math.floor(leftLon / 30) + signStep) * 30);
        let lo = left;
        let hi = boundedRight;
        for (let i = 0; i < 56 && hi - lo > 0.05 / 86400; i++) {
          const mid = (lo + hi) / 2;
          const progress = normalizeDegrees(longitude(mid) - leftLon);
          if (progress >= normalizeDegrees(target - leftLon)) hi = mid;
          else lo = mid;
        }
        events.push({ jdUt1: (lo + hi) / 2, signIndex: Math.floor(target / 30) });
      }
    }
    if (boundedRight >= endJd) break;
    left = boundedRight;
    leftLon = rightLon;
  }
  return events;
}

/**
 * Derive Amanta and Purnimanta month names at a given local-sunrise instant.
 * Input jdUt1 is the selected local sunrise expressed as UT1 Julian day.
 */
export function calculateDrikLunarMonth(swe, jdUt1, options = {}) {
  if (!Number.isFinite(jdUt1)) throw new TypeError("jdUt1 must be finite");
  const ayanamsa = options.ayanamsa ?? swe.SE_SIDM_LAHIRI;
  const current = siderealPositions(swe, jdUt1, ayanamsa);
  const phase = normalizeDegrees(current.moon - current.sun);
  const previousEstimate = jdUt1 - phase / SYNODIC_RATE_DEG_PER_DAY;
  const nextEstimate = jdUt1 + (360 - phase) / SYNODIC_RATE_DEG_PER_DAY;
  const previousNewMoon = newMoonNear(swe, previousEstimate, ayanamsa);
  const nextNewMoon = newMoonNear(swe, nextEstimate, ayanamsa);
  if (!(previousNewMoon < jdUt1 && nextNewMoon > jdUt1)) {
    throw new Error("New Moon boundaries do not enclose the requested sunrise");
  }

  const openingSolarSign = Math.floor(siderealPositions(swe, previousNewMoon + 1 / 86400, ayanamsa).sun / 30);
  const ingresses = solarIngresses(swe, previousNewMoon, nextNewMoon, ayanamsa);
  const adhika = ingresses.length === 0;
  const kshaya = ingresses.length > 1;
  // The month is named for the solar sign at the opening New Moon.
  // The next Sankranti during the lunation does not rename that month.
  const monthSign = openingSolarSign;
  const amantaIndex = (monthSign + 1) % 12; // Mesha solar month names Vaishakha.
  const tithiIndex = Math.floor(phase / 12);
  const paksha = tithiIndex < 15 ? "Shukla" : "Krishna";
  const purnimantaIndex = paksha === "Krishna" ? (amantaIndex + 1) % 12 : amantaIndex;
  const solarSignAtSunrise = Math.floor(current.sun / 30);
  const ritu = rituForSolarSign(solarSignAtSunrise);
  const ayana = ayanaForSolarSign(solarSignAtSunrise);

  return {
    standard: "Drik Ganita",
    ayanamsa: swe.get_ayanamsa_name(ayanamsa),
    sunriseJdUt1: jdUt1,
    pakshaAtSunrise: paksha,
    tithiIndexZeroBased: tithiIndex,
    amanta: {
      name: kshaya ? null : (adhika ? `Adhika ${MONTHS[amantaIndex]}` : MONTHS[amantaIndex]),
      baseName: kshaya ? null : MONTHS[amantaIndex],
      monthIndexZeroBased: amantaIndex,
      openingNewMoonJdUt1: previousNewMoon,
      closingNewMoonJdUt1: nextNewMoon
    },
    purnimanta: {
      name: kshaya ? null : MONTHS[purnimantaIndex],
      baseName: kshaya ? null : MONTHS[purnimantaIndex],
      monthIndexZeroBased: purnimantaIndex
    },
    solarSignAtSunriseIndexZeroBased: solarSignAtSunrise,
    ritu,
    ayana,
    solarIngressCountInLunation: ingresses.length,
    adhikaMasa: adhika,
    kshayaMasa: kshaya,
    ingressEvents: ingresses,
    warnings: [
      "Experimental lunar-month classification; not yet validated against an approved Malaysia/Singapore almanac edition.",
      "Adhika and Kshaya month handling requires independent benchmark review.",
      "Samvat/Shaka year and Tamil solar-month assignment are not included."
    ]
  };
}
