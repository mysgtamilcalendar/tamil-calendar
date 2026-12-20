/**
 * Small, dependency-free primitives for the astronomical calculation layer.
 * These functions do not calculate Panchangam or planetary positions.
 */

export function normalizeDegrees(degrees) {
  if (!Number.isFinite(degrees)) {
    throw new TypeError("degrees must be a finite number");
  }
  return ((degrees % 360) + 360) % 360;
}

export function validateCoordinates(latitude, longitude) {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new RangeError("latitude must be between -90 and 90 degrees");
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new RangeError("longitude must be between -180 and 180 degrees");
  }
  return { latitude, longitude };
}

export function validateTimeZone(timeZone) {
  if (typeof timeZone !== "string" || timeZone.trim() === "") {
    throw new TypeError("timeZone must be a non-empty IANA timezone identifier");
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone }).format(0);
  } catch {
    throw new RangeError(`Unknown or unsupported time zone: ${timeZone}`);
  }
  return timeZone;
}

export function parseOffsetDateTime(value) {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    throw new TypeError("datetime must be ISO 8601 and include Z or an explicit UTC offset");
  }
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) {
    throw new RangeError("datetime is not a valid instant");
  }
  return milliseconds;
}

export function toJulianDay(instant) {
  const milliseconds = typeof instant === "string"
    ? parseOffsetDateTime(instant)
    : instant instanceof Date
      ? instant.getTime()
      : instant;
  if (!Number.isFinite(milliseconds)) {
    throw new TypeError("instant must be a valid Date, offset datetime string, or epoch milliseconds");
  }
  return milliseconds / 86400000 + 2440587.5;
}

export function getLocalDateParts(instant, timeZone) {
  validateTimeZone(timeZone);
  const milliseconds = typeof instant === "string" ? parseOffsetDateTime(instant) :
    instant instanceof Date ? instant.getTime() : instant;
  if (!Number.isFinite(milliseconds)) {
    throw new TypeError("instant must be a valid Date, offset datetime string, or epoch milliseconds");
  }
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date(milliseconds));
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day) };
}

export function secondsBetween(start, end) {
  const startMs = typeof start === "string" ? parseOffsetDateTime(start) :
    start instanceof Date ? start.getTime() : start;
  const endMs = typeof end === "string" ? parseOffsetDateTime(end) :
    end instanceof Date ? end.getTime() : end;
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    throw new TypeError("start and end must be valid instants");
  }
  return (endMs - startMs) / 1000;
}
