// Experimental Drik Ganita Panchangam boundary calculations.
// Not connected to the production calendar UI.
// All inputs/outputs are Julian days in UT1.

const TAU_DEG = 360;
const TITHI_STEP = 12;
const KARANA_STEP = 6;
const NAKSHATRA_STEP = 360 / 27;
const YOGA_STEP = 360 / 27;

export const MOVABLE_KARANAS = [
  "Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"
];

export function normalizeDegrees(value) {
  if (!Number.isFinite(value)) throw new TypeError("Angle must be finite");
  return ((value % TAU_DEG) + TAU_DEG) % TAU_DEG;
}

export function karanaName(halfTithiIndex) {
  if (!Number.isInteger(halfTithiIndex) || halfTithiIndex < 0 || halfTithiIndex > 59) {
    throw new RangeError("Karana index must be an integer from 0 to 59");
  }
  if (halfTithiIndex === 0) return "Kimstughna";
  if (halfTithiIndex === 57) return "Shakuni";
  if (halfTithiIndex === 58) return "Chatushpada";
  if (halfTithiIndex === 59) return "Naga";
  return MOVABLE_KARANAS[(halfTithiIndex - 1) % 7];
}

function readSiderealLongitudes(swe, jdUt1, ayanamsa) {
  swe.set_sid_mode(ayanamsa);
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
  const sun = swe.calc_ut(jdUt1, swe.SE_SUN, flags);
  const moon = swe.calc_ut(jdUt1, swe.SE_MOON, flags);
  if (sun.retflag === swe.ERR) throw new Error(`Sun calculation failed: ${sun.serr}`);
  if (moon.retflag === swe.ERR) throw new Error(`Moon calculation failed: ${moon.serr}`);
  const sunLongitude = normalizeDegrees(sun.xx[0]);
  const moonLongitude = normalizeDegrees(moon.xx[0]);
  return { sunLongitude, moonLongitude };
}

function metricDefinitions(swe, ayanamsa) {
  return [
    {
      key: "tithi",
      step: TITHI_STEP,
      count: 30,
      read: (jd) => {
        const p = readSiderealLongitudes(swe, jd, ayanamsa);
        return normalizeDegrees(p.moonLongitude - p.sunLongitude);
      }
    },
    {
      key: "nakshatra",
      step: NAKSHATRA_STEP,
      count: 27,
      read: (jd) => readSiderealLongitudes(swe, jd, ayanamsa).moonLongitude
    },
    {
      key: "yoga",
      step: YOGA_STEP,
      count: 27,
      read: (jd) => {
        const p = readSiderealLongitudes(swe, jd, ayanamsa);
        return normalizeDegrees(p.sunLongitude + p.moonLongitude);
      }
    },
    {
      key: "karana",
      step: KARANA_STEP,
      count: 60,
      read: (jd) => {
        const p = readSiderealLongitudes(swe, jd, ayanamsa);
        return normalizeDegrees(p.moonLongitude - p.sunLongitude);
      }
    }
  ];
}

export function findNextAngularBoundary(swe, jdUt1, definition, options = {}) {
  if (!Number.isFinite(jdUt1)) throw new TypeError("jdUt1 must be finite");
  const toleranceSeconds = options.toleranceSeconds ?? 0.5;
  const maxSearchDays = options.maxSearchDays ?? 3;
  if (!(toleranceSeconds > 0) || !(maxSearchDays > 0)) throw new RangeError("Search tolerances must be positive");

  const startAngle = normalizeDegrees(definition.read(jdUt1));
  const withinSegment = startAngle % definition.step;
  const distanceToBoundary = definition.step - withinSegment;
  const currentIndex = Math.floor(startAngle / definition.step);
  const advanceAt = (jd) => normalizeDegrees(definition.read(jd) - startAngle);

  let lo = jdUt1;
  let hi = jdUt1 + 0.125;
  while (advanceAt(hi) < distanceToBoundary && hi - jdUt1 < maxSearchDays) {
    hi = jdUt1 + Math.min(maxSearchDays, (hi - jdUt1) * 2);
  }
  if (advanceAt(hi) < distanceToBoundary) {
    throw new Error(`Could not bracket next ${definition.key} boundary within ${maxSearchDays} days`);
  }

  const toleranceDays = toleranceSeconds / 86400;
  for (let iteration = 0; iteration < 64 && hi - lo > toleranceDays; iteration++) {
    const mid = (lo + hi) / 2;
    if (advanceAt(mid) >= distanceToBoundary) hi = mid;
    else lo = mid;
  }

  return {
    key: definition.key,
    currentIndex,
    nextIndex: (currentIndex + 1) % definition.count,
    startAngle,
    targetAngle: normalizeDegrees(startAngle + distanceToBoundary),
    boundaryJdUt1: hi,
    secondsUntilBoundary: (hi - jdUt1) * 86400,
    toleranceSeconds
  };
}

export function calculateDrikPanchangamBoundaries(swe, jdUt1, options = {}) {
  if (!Number.isFinite(jdUt1)) throw new TypeError("jdUt1 must be finite");
  const toleranceSeconds = options.toleranceSeconds ?? 0.5;
  const maxSearchDays = options.maxSearchDays ?? 3;
  if (!(toleranceSeconds > 0) || !(maxSearchDays > 0)) {
    throw new RangeError("Search tolerances must be positive");
  }
  const ayanamsa = options.ayanamsa ?? swe.SE_SIDM_LAHIRI;
  const positions = readSiderealLongitudes(swe, jdUt1, ayanamsa);
  const tithiAngle = normalizeDegrees(positions.moonLongitude - positions.sunLongitude);
  const yogaAngle = normalizeDegrees(positions.moonLongitude + positions.sunLongitude);
  const indices = {
    tithi: Math.floor(tithiAngle / TITHI_STEP),
    nakshatra: Math.floor(positions.moonLongitude / NAKSHATRA_STEP),
    yoga: Math.floor(yogaAngle / YOGA_STEP),
    karana: Math.floor(tithiAngle / KARANA_STEP)
  };
  const boundaries = {};
  for (const definition of metricDefinitions(swe, ayanamsa)) {
    boundaries[definition.key] = findNextAngularBoundary(swe, jdUt1, definition, options);
  }
  return {
    standard: "Drik Ganita",
    ephemeris: swe.version(),
    ayanamsa: swe.get_ayanamsa_name(ayanamsa),
    jdUt1,
    longitudes: positions,
    indices,
    karanaName: karanaName(indices.karana),
    boundaries
  };
}
