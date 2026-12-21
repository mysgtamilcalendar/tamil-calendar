// Experimental Indian lunisolar era and 60-year Samvatsara derivation.
// Uses Chaitra lunisolar-year boundary and the standard Prabhava-start cycle.
// Tamil transliterations and Vakya-era variants are deliberately separate.
const SAMVATSARA_NAMES = Object.freeze([
  "Prabhava", "Vibhava", "Shukla", "Pramodoota", "Prajothpatti",
  "Angirasa", "Srimukha", "Bhava", "Yuva", "Dhata",
  "Ishvara", "Bahudhanya", "Pramathi", "Vikrama", "Vrisha",
  "Chitrabhanu", "Svabhanu", "Tarana", "Parthiva", "Vyaya",
  "Sarvajit", "Sarvadhari", "Virodhi", "Vikriti", "Khara",
  "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
  "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava",
  "Shubhakrit", "Shobhakrith", "Krodhi", "Vishvavasu", "Parabhava",
  "Plavanga", "Keelaka", "Saumya", "Sadharana", "Virodhikrith",
  "Paridhavi", "Pramadi", "Ananda", "Rakshasa", "Nala",
  "Pingala", "Kalayukti", "Siddharthi", "Raudri", "Durmathi",
  "Dundubhi", "Rudhirodgari", "Raktakshi", "Krodhana", "Akshaya"
]);

/**
 * Derive year labels from the Gregorian date and Amanta month index.
 * The Chaitra lunisolar new year is the year boundary; dates in Pausha,
 * Magha and Phalguna during Jan-Mar belong to the previous lunisolar year.
 */
export function calculateDrikLunisolarYear(date, amantaMonthIndex) {
  if (!Number.isInteger(amantaMonthIndex) || amantaMonthIndex < 0 || amantaMonthIndex > 11) {
    throw new RangeError("amantaMonthIndex must be between 0 and 11");
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? "");
  if (!match) throw new RangeError("date must use YYYY-MM-DD");
  const [year, month, day] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError("date is not a valid Gregorian date");
  }
  const beforeChaitraYearBoundary = month <= 3 && amantaMonthIndex >= 9;
  const lunisolarGregorianYear = year - (beforeChaitraYearBoundary ? 1 : 0);
  const cycleIndex = ((lunisolarGregorianYear - 1987) % 60 + 60) % 60;
  return {
    lunisolarGregorianYear,
    samvatsaraIndexZeroBased: cycleIndex,
    samvatsara: SAMVATSARA_NAMES[cycleIndex],
    vikramSamvat: lunisolarGregorianYear + 57,
    shakaSamvat: lunisolarGregorianYear - 78,
    yearBoundary: "Chaitra lunisolar new year",
    warnings: [
      "Experimental year assignment based on Amanta month; verify leap-month and regional new-year conventions.",
      "This is not a Vakya year calculation or a claim to reproduce a particular printed almanac."
    ]
  };
}
