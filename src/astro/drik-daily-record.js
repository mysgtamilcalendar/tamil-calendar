// Build a normalized experimental daily record from a Drik sunrise-day snapshot.
// Includes experimental astronomical labels, but excludes festival, Vratham,
// muhurta and hora fields until their independent rules and sources are validated.
import { calculateDrikDaylightPeriods } from "./drik-daylight-periods.js";

const WEEKDAYS = Object.freeze([
  { en: "Sunday", sa: "Ravivara" },
  { en: "Monday", sa: "Somavara" },
  { en: "Tuesday", sa: "Mangalavara" },
  { en: "Wednesday", sa: "Budhavara" },
  { en: "Thursday", sa: "Guruvara" },
  { en: "Friday", sa: "Shukravara" },
  { en: "Saturday", sa: "Shanivara" }
]);

function requireSnapshot(snapshot) {
  if (!snapshot || snapshot.status !== "experimental-sunrise-to-sunrise-intervals") {
    throw new TypeError("a valid experimental Drik sunrise-day snapshot is required");
  }
  if (!snapshot.location || !snapshot.angularIntervals) {
    throw new TypeError("snapshot is missing location or angular interval data");
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(snapshot.date ?? "");
  if (!match) throw new RangeError("snapshot date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new RangeError("snapshot date is not a valid Gregorian date");
  }
  return { year, month, day, weekday: WEEKDAYS[date.getUTCDay()] };
}

function mapIntervals(intervals) {
  if (!Array.isArray(intervals) || intervals.length === 0) {
    throw new TypeError("each Panchangam element must contain at least one interval");
  }
  return intervals.map(item => {
    if (!item.nameEn || !item.startLocal || !item.endLocal || !Number.isInteger(item.segmentNumber)) {
      throw new TypeError("an angular interval is missing its label, number or local boundary");
    }
    return {
      number: item.segmentNumber,
      nameEn: item.nameEn,
      nameTa: item.nameTa ?? null,
      start: item.startLocal,
      end: item.endLocal
    };
  });
}

export function buildDrikDailyRecord(snapshot) {
  const { weekday } = requireSnapshot(snapshot);
  const intervals = snapshot.angularIntervals;
  const tithi = mapIntervals(intervals.tithi);
  const nakshatra = mapIntervals(intervals.nakshatra);
  const yoga = mapIntervals(intervals.yoga);
  const karana = mapIntervals(intervals.karana);
  const sunriseTithiIndex = intervals.tithi[0]?.indexZeroBased;
  const daylightPeriods = calculateDrikDaylightPeriods(
    snapshot.date, snapshot.sunrise.local, snapshot.sunset.local, snapshot.location.timeZone
  );
  if (!Number.isInteger(sunriseTithiIndex) || sunriseTithiIndex < 0 || sunriseTithiIndex > 29) {
    throw new RangeError("sunrise Tithi index must be between 0 and 29");
  }

  return {
    schemaVersion: 1,
    status: "experimental-partial-drik-record",
    standard: snapshot.standard,
    ephemeris: snapshot.ephemeris,
    ayanamsa: snapshot.ayanamsa,
    date: snapshot.date,
    nextLocalDate: snapshot.nextLocalDate,
    location: snapshot.location,
    sunrise: snapshot.sunrise,
    sunset: snapshot.sunset,
    nextSunrise: snapshot.nextSunrise,
    moonrise: snapshot.moonrise ?? null,
    moonset: snapshot.moonset ?? null,
    vara: weekday.sa,
    varaEn: weekday.en,
    pakshaAtSunrise: sunriseTithiIndex < 15 ? "Shukla" : "Krishna",
    masaAmanta: snapshot.lunarMonth?.amanta?.name ?? null,
    masaPurnimanta: snapshot.lunarMonth?.purnimanta?.name ?? null,
    ritu: snapshot.lunarMonth?.ritu ?? null,
    ayana: snapshot.lunarMonth?.ayana ?? null,
    samvatsara: snapshot.lunisolarYear?.samvatsara ?? null,
    samvat: snapshot.lunisolarYear?.vikramSamvat ?? null,
    shaka: snapshot.lunisolarYear?.shakaSamvat ?? null,
    tamilSolarMonth: snapshot.tamilSolarMonth?.tamilMonth ?? null,
    previousSankrantiJdUt1: snapshot.tamilSolarMonth?.previousSankrantiJdUt1 ?? null,
    nextSankrantiJdUt1: snapshot.tamilSolarMonth?.nextSankrantiJdUt1 ?? null,
    rahuKalam: daylightPeriods.rahuKalam,
    yamagandam: daylightPeriods.yamagandam,
    kuligai: daylightPeriods.kuligai,
    tithi,
    nakshatra,
    yoga,
    karana,
    omittedFields: [
      "festivals", "vratham", "muhurta", "choghadiya", "hora"
    ],
    warnings: [
      "Experimental partial record; not a production Panchangam record.",
      "Paksha is assigned from the Tithi active at local sunrise.",
      "Lunar month, Ritu and Ayana are experimental and require independent validation.",
      "Lunisolar year and Tamil solar month are experimental and require independent validation; observances and auspicious-time calculations are not included.",
      "Tamil Yoga and Karana labels are pending terminology review.",
      ...daylightPeriods.warnings
    ]
  };
}
