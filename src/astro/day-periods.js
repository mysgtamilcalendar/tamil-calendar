// Experimental traditional day-period calculations.
// These formulas use the selected location's sunrise and sunset.
// Publisher-specific Rahu/Yamaganda/Gulika/Hora rules remain to be confirmed.

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3];
const YAMAGANDA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SEGMENT = [7, 6, 5, 4, 3, 2, 1];
const WEEKDAY_LORD = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const CHALDEAN_ORDER = ["Saturn", "Jupiter", "Mars", "Sun", "Venus", "Mercury", "Moon"];

function weekdayForDate(date) {
  if (typeof date !== "string") throw new TypeError("date must be YYYY-MM-DD");
  const match = DATE_RE.exec(date);
  if (!match) throw new RangeError("date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    throw new RangeError("date is not a valid Gregorian calendar date");
  }
  return parsed.getUTCDay();
}

function makeInterval(startJdUt1, endJdUt1, extra = {}) {
  return { ...extra, startJdUt1, endJdUt1 };
}

function daylightSegment(sunriseJdUt1, daylightLength, segmentNumber, label) {
  return makeInterval(
    sunriseJdUt1 + daylightLength * (segmentNumber - 1) / 8,
    sunriseJdUt1 + daylightLength * segmentNumber / 8,
    { segmentNumber, label }
  );
}

function makeHoras(startJdUt1, endJdUt1, startPlanet) {
  const length = (endJdUt1 - startJdUt1) / 12;
  const firstPlanetIndex = CHALDEAN_ORDER.indexOf(startPlanet);
  return Array.from({ length: 12 }, (_, index) => makeInterval(
    startJdUt1 + length * index,
    startJdUt1 + length * (index + 1),
    {
      horaNumber: index + 1,
      planet: CHALDEAN_ORDER[(firstPlanetIndex + index) % CHALDEAN_ORDER.length]
    }
  ));
}

export function calculateDayPeriods(date, sunriseJdUt1, sunsetJdUt1, nextSunriseJdUt1) {
  const weekday = weekdayForDate(date);
  if (![sunriseJdUt1, sunsetJdUt1, nextSunriseJdUt1].every(Number.isFinite)) {
    throw new TypeError("sunrise, sunset and next sunrise must be finite Julian UT1 values");
  }
  if (!(sunriseJdUt1 < sunsetJdUt1 && sunsetJdUt1 < nextSunriseJdUt1)) {
    throw new RangeError("expected sunrise < sunset < next sunrise");
  }

  const daylightLength = sunsetJdUt1 - sunriseJdUt1;
  const nightLength = nextSunriseJdUt1 - sunsetJdUt1;
  const dayLord = WEEKDAY_LORD[weekday];
  const dayLordIndex = CHALDEAN_ORDER.indexOf(dayLord);
  const nextHoraLord = CHALDEAN_ORDER[(dayLordIndex + 12) % CHALDEAN_ORDER.length];

  return {
    status: "experimental-standard-periods-not-publisher-validated",
    date,
    weekday,
    weekdayName: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][weekday],
    sunriseJdUt1,
    sunsetJdUt1,
    nextSunriseJdUt1,
    daylightSeconds: daylightLength * 86400,
    nightSeconds: nightLength * 86400,
    rahuKalam: daylightSegment(sunriseJdUt1, daylightLength, RAHU_SEGMENT[weekday], "Rahu Kalam"),
    yamaganda: daylightSegment(sunriseJdUt1, daylightLength, YAMAGANDA_SEGMENT[weekday], "Yamaganda"),
    gulikaKalam: daylightSegment(sunriseJdUt1, daylightLength, GULIKA_SEGMENT[weekday], "Gulika Kalam"),
    arunodaya: makeInterval(
      sunriseJdUt1 - 96 / 1440,
      sunriseJdUt1,
      { muhurtas: 2, name: "Arunodaya" }
    ),
    madhyahna: makeInterval(
      sunriseJdUt1 + daylightLength * 2 / 5,
      sunriseJdUt1 + daylightLength * 3 / 5,
      { partNumber: 3, name: "Madhyahna" }
    ),
    aparahna: makeInterval(
      sunriseJdUt1 + daylightLength * 3 / 5,
      sunriseJdUt1 + daylightLength * 4 / 5,
      { partNumber: 4, name: "Aparahna" }
    ),
    abhijitMuhurta: makeInterval(
      sunriseJdUt1 + daylightLength * 7 / 15,
      sunriseJdUt1 + daylightLength * 8 / 15,
      { muhurtaNumber: 8, name: "Abhijit" }
    ),
    pradosha: makeInterval(
      sunsetJdUt1,
      sunsetJdUt1 + nightLength * 3 / 15,
      { muhurtas: 3, name: "Pradosha Kala" }
    ),
    nishita: makeInterval(
      sunsetJdUt1 + nightLength * 7 / 15,
      sunsetJdUt1 + nightLength * 8 / 15,
      { muhurtaNumber: 8, name: "Nishita Kala" }
    ),
    brahmaMuhurta: makeInterval(
      sunsetJdUt1 + nightLength * 13 / 15,
      sunsetJdUt1 + nightLength * 14 / 15,
      { muhurtaNumber: 14, name: "Brahma Muhurta" }
    ),
    hora: {
      day: makeHoras(sunriseJdUt1, sunsetJdUt1, dayLord),
      night: makeHoras(sunsetJdUt1, nextSunriseJdUt1, nextHoraLord)
    }
  };
}
