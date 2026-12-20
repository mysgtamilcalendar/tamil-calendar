/**
 * MY & SG CALENDAR location registry.
 *
 * Coordinates are carried forward from the repository's existing December 2026
 * regional data. They are representative city/state reference points, not
 * precision coordinates for every town in each state. Review before treating
 * local sunrise/sunset as location-specific to an individual user.
 *
 * Malaysia uses UTC+08:00. Asia/Kuala_Lumpur and Asia/Kuching are valid IANA
 * identifiers for the respective regions; Singapore uses Asia/Singapore.
 */
export const LOCATIONS = Object.freeze([
  { id: "perlis", nameEn: "Perlis", nameTa: "பெர்லிஸ்", latitude: 6.4414, longitude: 100.1986, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "kedah", nameEn: "Kedah", nameTa: "கெடா", latitude: 6.1188, longitude: 100.3685, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "penang", nameEn: "Penang", nameTa: "பினாங்கு", latitude: 5.4141, longitude: 100.3288, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "perak", nameEn: "Perak", nameTa: "பேராக்", latitude: 4.5975, longitude: 101.0901, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "selangor", nameEn: "Selangor", nameTa: "சிலாங்கூர்", latitude: 3.0738, longitude: 101.5183, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "kl", nameEn: "Kuala Lumpur", nameTa: "கோலாலம்பூர்", latitude: 3.1390, longitude: 101.6869, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "putrajaya", nameEn: "Putrajaya", nameTa: "புத்ராஜெயா", latitude: 2.9264, longitude: 101.6964, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "negeri", nameEn: "Negeri Sembilan", nameTa: "நெகிரி செம்பிலான்", latitude: 2.7297, longitude: 101.9381, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "melaka", nameEn: "Melaka", nameTa: "மலாக்கா", latitude: 2.1896, longitude: 102.2501, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "johor", nameEn: "Johor", nameTa: "ஜோகூர்", latitude: 1.4927, longitude: 103.7414, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "pahang", nameEn: "Pahang", nameTa: "பகாங்", latitude: 3.8077, longitude: 103.3260, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "terengganu", nameEn: "Terengganu", nameTa: "தெரengகானு", latitude: 5.3290, longitude: 103.1375, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "kelantan", nameEn: "Kelantan", nameTa: "கிளாந்தான்", latitude: 6.1254, longitude: 102.2386, timeZone: "Asia/Kuala_Lumpur", coordinateStatus: "provisional" },
  { id: "labuan", nameEn: "Labuan", nameTa: "லாபுவான்", latitude: 5.2831, longitude: 115.2308, timeZone: "Asia/Kuching", coordinateStatus: "provisional" },
  { id: "sabah", nameEn: "Sabah", nameTa: "சபா", latitude: 5.9804, longitude: 116.0735, timeZone: "Asia/Kuching", coordinateStatus: "provisional" },
  { id: "sarawak", nameEn: "Sarawak", nameTa: "சரவாக்", latitude: 1.5533, longitude: 110.3590, timeZone: "Asia/Kuching", coordinateStatus: "provisional" },
  { id: "singapore", nameEn: "Singapore", nameTa: "சிங்கப்பூர்", latitude: 1.3521, longitude: 103.8198, timeZone: "Asia/Singapore", coordinateStatus: "provisional" }
]);

export function getLocation(id) {
  return LOCATIONS.find(location => location.id === id) ?? null;
}
