// Unit conversions for the independent Vakya engine.
// One nāḍikā/ghaṭikā = 24 minutes; one vināḍikā = 24 seconds.
// These helpers contain no ephemeris, Drik, or publisher-specific rules.

export const SECONDS_PER_GHATI = 24 * 60;
export const SECONDS_PER_VINADI = 24;
export const DEGREES_PER_RASI = 30;
export const RASI_COUNT = 12;

function requireIntegerRange(value, min, max, name) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(name + " must be an integer between " + min + " and " + max);
  }
}

export function ghatiToSeconds(ghati, vinadi = 0) {
  if (!Number.isInteger(ghati) || ghati < 0) {
    throw new RangeError("ghati must be a non-negative integer");
  }
  requireIntegerRange(vinadi, 0, 59, "vinadi");
  return ghati * SECONDS_PER_GHATI + vinadi * SECONDS_PER_VINADI;
}

export function secondsToGhati(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    throw new RangeError("totalSeconds must be a non-negative finite number");
  }
  const wholeSeconds = Math.round(totalSeconds);
  const ghati = Math.floor(wholeSeconds / SECONDS_PER_GHATI);
  const afterGhati = wholeSeconds - ghati * SECONDS_PER_GHATI;
  const vinadi = Math.floor(afterGhati / SECONDS_PER_VINADI);
  const seconds = afterGhati - vinadi * SECONDS_PER_VINADI;
  return { ghati, vinadi, seconds };
}

export function rasiSexagesimalToDegrees({ rasi, degrees, minutes = 0, seconds = 0 }) {
  requireIntegerRange(rasi, 0, 11, "rasi");
  requireIntegerRange(degrees, 0, 29, "degrees");
  requireIntegerRange(minutes, 0, 59, "minutes");
  requireIntegerRange(seconds, 0, 59, "seconds");
  return rasi * DEGREES_PER_RASI + degrees + minutes / 60 + seconds / 3600;
}

export function degreesToRasiSexagesimal(longitudeDegrees) {
  if (!Number.isFinite(longitudeDegrees)) {
    throw new TypeError("longitudeDegrees must be finite");
  }
  const normalized = ((longitudeDegrees % 360) + 360) % 360;
  let totalArcseconds = Math.round(normalized * 3600);
  if (totalArcseconds >= 360 * 3600) totalArcseconds = 0;
  const totalArcsecondsPerRasi = 30 * 3600;
  const rasi = Math.floor(totalArcseconds / totalArcsecondsPerRasi);
  const withinRasi = totalArcseconds - rasi * totalArcsecondsPerRasi;
  const degrees = Math.floor(withinRasi / 3600);
  const minutes = Math.floor((withinRasi - degrees * 3600) / 60);
  const seconds = withinRasi - degrees * 3600 - minutes * 60;
  return { rasi, degrees, minutes, seconds };
}
