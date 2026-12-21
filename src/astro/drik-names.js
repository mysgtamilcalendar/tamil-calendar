// English transliteration labels for Drik angular segment indexes.
// Names are display labels only; this file does not define calculation rules.
// Tamil spellings are intentionally not included until the app's Tamil
// terminology is reviewed and approved consistently across the UI.
import { karanaName } from "./drik-panchangam.js";

export const DRIK_TITHI_NAMES_EN = Object.freeze([
  "Shukla Pratipada", "Shukla Dwitiya", "Shukla Tritiya", "Shukla Chaturthi",
  "Shukla Panchami", "Shukla Shashthi", "Shukla Saptami", "Shukla Ashtami",
  "Shukla Navami", "Shukla Dashami", "Shukla Ekadashi", "Shukla Dwadashi",
  "Shukla Trayodashi", "Shukla Chaturdashi", "Purnima",
  "Krishna Pratipada", "Krishna Dwitiya", "Krishna Tritiya", "Krishna Chaturthi",
  "Krishna Panchami", "Krishna Shashthi", "Krishna Saptami", "Krishna Ashtami",
  "Krishna Navami", "Krishna Dashami", "Krishna Ekadashi", "Krishna Dwadashi",
  "Krishna Trayodashi", "Krishna Chaturdashi", "Amavasya"
]);

export const DRIK_NAKSHATRA_NAMES_EN = Object.freeze([
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
  "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha",
  "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
  "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
]);

export const DRIK_YOGA_NAMES_EN = Object.freeze([
  "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda",
  "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata",
  "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha",
  "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"
]);

const NAME_TABLES = Object.freeze({
  tithi: DRIK_TITHI_NAMES_EN,
  nakshatra: DRIK_NAKSHATRA_NAMES_EN,
  yoga: DRIK_YOGA_NAMES_EN
});

export function getDrikElementNameEn(key, indexZeroBased) {
  if (!Number.isInteger(indexZeroBased)) throw new TypeError("segment index must be an integer");
  if (key === "karana") return karanaName(indexZeroBased);
  const names = NAME_TABLES[key];
  if (!names) throw new RangeError(`Unknown Drik element: ${key}`);
  if (indexZeroBased < 0 || indexZeroBased >= names.length) {
    throw new RangeError(`${key} index is out of range`);
  }
  return names[indexZeroBased];
}
