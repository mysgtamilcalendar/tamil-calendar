// Experimental Tamil solar-month and Sankranti boundary calculation.
// Uses sidereal solar longitude at the selected local sunrise.
// This is independent Drik astronomy, not Vakya and not production-approved.
import { normalizeDegrees } from "./drik-panchangam.js";

export const TAMIL_SOLAR_MONTHS = Object.freeze([
  "Chithirai", "Vaikasi", "Aani", "Aadi", "Avani", "Purattasi",
  "Aippasi", "Karthigai", "Margazhi", "Thai", "Maasi", "Panguni"
]);

const SOLAR_RATE_DEG_PER_DAY = 0.98564736;
const ROOT_TOLERANCE_DAYS = 0.05 / 86400;

function solarLongitude(swe, jdUt1, ayanamsa) {
  swe.set_sid_mode(ayanamsa);
  const result = swe.calc_ut(jdUt1, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
  if (result.retflag === swe.ERR) throw new Error(`Solar longitude failed: ${result.serr}`);
  return normalizeDegrees(result.xx[0]);
}

function signedAngle(degrees) {
  return normalizeDegrees(degrees + 180) - 180;
}

function findIngress(swe, estimateJd, targetLongitude, ayanamsa) {
  const value = jd => signedAngle(solarLongitude(swe, jd, ayanamsa) - targetLongitude);
  let lo = estimateJd - 2;
  let hi = estimateJd + 2;
  let flo = value(lo);
  let fhi = value(hi);
  if (!(flo <= 0 && fhi >= 0)) {
    throw new Error("Could not bracket solar ingress around estimated time");
  }
  for (let i = 0; i < 64 && hi - lo > ROOT_TOLERANCE_DAYS; i++) {
    const mid = (lo + hi) / 2;
    if (value(mid) >= 0) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

/**
 * jdUt1 is the selected local sunrise expressed as UT1 Julian day.
 * The returned month is the sidereal solar sign occupied at that sunrise.
 */
export function calculateDrikTamilSolarMonth(swe, jdUt1, options = {}) {
  if (!Number.isFinite(jdUt1)) throw new TypeError("jdUt1 must be finite");
  const ayanamsa = options.ayanamsa ?? swe.SE_SIDM_LAHIRI;
  const longitude = solarLongitude(swe, jdUt1, ayanamsa);
  const signIndex = Math.floor(longitude / 30);
  const withinSign = longitude - signIndex * 30;
  const previousEstimate = jdUt1 - withinSign / SOLAR_RATE_DEG_PER_DAY;
  const nextEstimate = jdUt1 + (30 - withinSign) / SOLAR_RATE_DEG_PER_DAY;
  const previousIngress = findIngress(swe, previousEstimate, signIndex * 30, ayanamsa);
  const nextIngress = findIngress(swe, nextEstimate, ((signIndex + 1) % 12) * 30, ayanamsa);

  if (!(previousIngress < jdUt1 && nextIngress > jdUt1)) {
    throw new Error("Solar ingress boundaries do not enclose the requested sunrise");
  }

  return {
    standard: "Drik Ganita",
    ayanamsa: swe.get_ayanamsa_name(ayanamsa),
    sunriseJdUt1: jdUt1,
    solarLongitudeDegrees: longitude,
    solarSignIndexZeroBased: signIndex,
    tamilMonthIndexZeroBased: signIndex,
    tamilMonth: TAMIL_SOLAR_MONTHS[signIndex],
    previousSankrantiJdUt1: previousIngress,
    nextSankrantiJdUt1: nextIngress,
    daysSincePreviousSankranti: jdUt1 - previousIngress,
    daysUntilNextSankranti: nextIngress - jdUt1,
    warnings: [
      "Month assignment is based on sidereal solar sign at local sunrise.",
      "The local civil date of Sankranti and any traditional special-day adjustment must be checked against regional almanac rules.",
      "Experimental Drik calculation; not a Vakya result."
    ]
  };
}
