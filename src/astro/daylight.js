// Experimental daylight segmentation utility.
// This module only divides a supplied sunrise-to-sunset interval into eight
// equal parts. It does not assign Rahu Kalam, Yamagandam, Kuligai or Nalla
// Neram labels; those traditions and their source-specific rules are separate.

export function divideDaylightIntoEight(sunriseEpochMs, sunsetEpochMs) {
  if (!Number.isFinite(sunriseEpochMs) || !Number.isFinite(sunsetEpochMs)) {
    throw new TypeError("sunriseEpochMs and sunsetEpochMs must be finite epoch milliseconds");
  }
  if (sunsetEpochMs <= sunriseEpochMs) {
    throw new RangeError("sunsetEpochMs must be later than sunriseEpochMs");
  }

  const daylightDurationMs = sunsetEpochMs - sunriseEpochMs;
  const partDurationMs = daylightDurationMs / 8;

  return {
    sunriseEpochMs,
    sunsetEpochMs,
    daylightDurationMs,
    partDurationMs,
    parts: Array.from({ length: 8 }, (_, index) => ({
      part: index + 1,
      startEpochMs: sunriseEpochMs + partDurationMs * index,
      endEpochMs: sunriseEpochMs + partDurationMs * (index + 1)
    }))
  };
}
