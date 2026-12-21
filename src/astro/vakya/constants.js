// Numerical constants transcribed from the critical 1962 Vākyakaraṇa edition,
// Introduction, Tables I-III. They are not modern astronomical constants.
export const VAKYA_MAHAYUGA_DAYS = 1_577_917_500;
export const VAKYA_SUN_REVOLUTIONS = 4_320_000;
export const VAKYA_MOON_REVOLUTIONS = 57_753_315;
export const VAKYA_MOON_APOGEE_REVOLUTIONS = 488_122.6;
export const VAKYA_MOON_NODE_REVOLUTIONS = 232_307.7;

export const VAKYA_SUN_APOGEE_LONGITUDE_DEGREES = 78;
export const VAKYA_SUN_MANDA_PARIDHI_DEGREES = 13.5;
export const VAKYA_MOON_MANDA_PARIDHI_DEGREES = 31.5;
export const VAKYA_SUN_MAX_EQUATION_ARCMINUTES = 129;
export const VAKYA_MOON_MAX_EQUATION_ARCMINUTES = 301;

export const VAKYA_SIDEREAL_SOLAR_YEAR_DAYS =
  VAKYA_MAHAYUGA_DAYS / VAKYA_SUN_REVOLUTIONS;

export const VAKYA_SIDEREAL_LUNAR_MONTH_DAYS =
  VAKYA_MAHAYUGA_DAYS / VAKYA_MOON_REVOLUTIONS;

export const VAKYA_SIDEREAL_LUNAR_APOGEE_PERIOD_DAYS =
  VAKYA_MAHAYUGA_DAYS / VAKYA_MOON_APOGEE_REVOLUTIONS;

export const VAKYA_SIDEREAL_LUNAR_NODE_PERIOD_DAYS =
  VAKYA_MAHAYUGA_DAYS / VAKYA_MOON_NODE_REVOLUTIONS;

export const VAKYA_CONSTANTS_SOURCE = Object.freeze({
  title: "Vākyakaraṇa with Laghupra kāśikā by Sundararāja",
  editors: "T. S. Kuppanna Sastri and K. V. Sarma",
  year: 1962,
  publisher: "Kuppuswami Sastri Research Institute",
  sourceUrl: "https://www.ebharatisampat.in/pdfs/ebharati-pdf-1644580379VakyaKarana-LaghuParkasikaVyakhya-Ed-KuppannaSastri-SarmaKV-1962.pdf",
  location: "Introduction, Tables I-III"
});
