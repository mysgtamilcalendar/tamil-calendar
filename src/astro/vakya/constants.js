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

// Table I reports these sidereal periods directly. Table II gives cycle
// counts over a Mahayuga; the ratios are kept separate because the printed
// tables are not perfectly self-consistent at the displayed precision.
export const VAKYA_TABLE_I_SIDEREAL_SOLAR_YEAR_DAYS = 365.258681;
export const VAKYA_TABLE_I_SIDEREAL_LUNAR_MONTH_DAYS = 27.321679;
export const VAKYA_TABLE_I_LUNAR_APOGEE_PERIOD_DAYS = 3232.62522;
export const VAKYA_TABLE_I_LUNAR_NODE_PERIOD_DAYS = 6792.3600;

export const VAKYA_SOLAR_YEAR_DAYS_FROM_MAHAYUGA_CYCLES =
  VAKYA_MAHAYUGA_DAYS / VAKYA_SUN_REVOLUTIONS;
export const VAKYA_LUNAR_MONTH_DAYS_FROM_MAHAYUGA_CYCLES =
  VAKYA_MAHAYUGA_DAYS / VAKYA_MOON_REVOLUTIONS;
export const VAKYA_LUNAR_APOGEE_PERIOD_DAYS_FROM_MAHAYUGA_CYCLES =
  VAKYA_MAHAYUGA_DAYS / VAKYA_MOON_APOGEE_REVOLUTIONS;
export const VAKYA_LUNAR_NODE_PERIOD_DAYS_FROM_MAHAYUGA_CYCLES =
  VAKYA_MAHAYUGA_DAYS / VAKYA_MOON_NODE_REVOLUTIONS;

export const VAKYA_CONSTANTS_SOURCE = Object.freeze({
  title: "Vākyakaraṇa with Laghupra kāśikā by Sundararāja",
  editors: "T. S. Kuppanna Sastri and K. V. Sarma",
  year: 1962,
  publisher: "Kuppuswami Sastri Research Institute",
  sourceUrl: "https://www.ebharatisampat.in/pdfs/ebharati-pdf-1644580379VakyaKarana-LaghuParkasikaVyakhya-Ed-KuppannaSastri-SarmaKV-1962.pdf",
  location: "Introduction, Tables I-III"
});
