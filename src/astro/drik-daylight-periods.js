// Experimental Drik-style daylight inauspicious-period calculations.
// Divides local sunrise-to-sunset into eight equal daylight segments.
// Weekday segment tables must be checked against the chosen regional almanac.
import { parseOffsetDateTime } from "../core/astro-time.js";

const RAHU_PART_BY_WEEKDAY = Object.freeze([8, 2, 7, 5, 6, 4, 3]);
const YAMA_PART_BY_WEEKDAY = Object.freeze([5, 4, 3, 2, 1, 7, 6]);
const GULIKA_PART_BY_WEEKDAY = Object.freeze([7, 6, 5, 4, 3, 2, 1]);

function parseInstant(value, label) {
  if (typeof value !== "string") throw new TypeError(`${label} must be an ISO 8601 datetime with UTC offset`);
  return parseOffsetDateTime(value);
}

function localDateParts(date) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? "");
  if (!match) throw new RangeError("date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError("date is not a valid Gregorian date");
  }
  return check.getUTCDay();
}

function formatLocal(epochMs, timeZone) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date(epochMs));
  const values = Object.fromEntries(parts.filter(part => part.type !== "literal").map(part => [part.type, part.value]));
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}:${values.second}`
  };
}

function periodForPart(parts, partNumber, date, timeZone) {
  const part = parts[partNumber - 1];
  const start = formatLocal(part.startEpochMs, timeZone);
  const end = formatLocal(part.endEpochMs, timeZone);
  return {
    partNumber,
    startEpochMs: part.startEpochMs,
    endEpochMs: part.endEpochMs,
    startUtc: new Date(part.startEpochMs).toISOString(),
    endUtc: new Date(part.endEpochMs).toISOString(),
    startLocalDate: start.date,
    startLocalTime: start.time,
    endLocalDate: end.date,
    endLocalTime: end.time,
    date
  };
}

export function calculateDrikDaylightPeriods(date, sunriseLocal, sunsetLocal, timeZone) {
  if (typeof timeZone !== "string" || !timeZone) throw new TypeError("timeZone is required");
  new Intl.DateTimeFormat("en", { timeZone }).format(new Date(0));
  const weekday = localDateParts(date);
  const sunrise = parseInstant(sunriseLocal, "sunriseLocal");
  const sunset = parseInstant(sunsetLocal, "sunsetLocal");
  if (sunset <= sunrise) throw new RangeError("sunset must follow sunrise");
  const daylight = sunset - sunrise;
  const partDuration = daylight / 8;
  const parts = Array.from({ length: 8 }, (_, index) => ({
    partNumber: index + 1,
    startEpochMs: sunrise + partDuration * index,
    endEpochMs: sunrise + partDuration * (index + 1)
  }));
  return {
    date,
    weekdayIndexZeroBased: weekday,
    daylightDurationMs: daylight,
    partDurationMs: partDuration,
    rahuKalam: periodForPart(parts, RAHU_PART_BY_WEEKDAY[weekday], date, timeZone),
    yamagandam: periodForPart(parts, YAMA_PART_BY_WEEKDAY[weekday], date, timeZone),
    kuligai: periodForPart(parts, GULIKA_PART_BY_WEEKDAY[weekday], date, timeZone),
    warnings: [
      "Experimental equal-daylight-part convention; no nighttime segments are calculated.",
      "Verify weekday segment tables and local observance rules against a selected Malaysia/Singapore almanac edition."
    ]
  };
}
