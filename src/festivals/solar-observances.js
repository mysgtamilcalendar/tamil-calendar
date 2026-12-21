// Experimental solar-month observances only.
// This is not a complete Hindu/Tamil festival calendar.

const RULES = [
  { id: "tamil-new-year", name: "Tamil New Year (Puthandu)", month: "Chithirai", day: 1 },
  { id: "thai-pongal", name: "Thai Pongal", month: "Thai", day: 1 },
  { id: "aadi-perukku", name: "Aadi Perukku", month: "Aadi", day: 18 }
];

export function calculateSolarObservances(solarMonth) {
  if (!solarMonth || typeof solarMonth.tamilMonth !== "string" ||
      !Number.isInteger(solarMonth.tamilMonthDay) || solarMonth.tamilMonthDay < 1) {
    throw new TypeError("valid Drik solar-month metadata is required");
  }

  const events = RULES
    .filter(rule => rule.month === solarMonth.tamilMonth && rule.day === solarMonth.tamilMonthDay)
    .map(({ id, name }) => ({ id, name, date: solarMonth.date }));

  return {
    status: "experimental-solar-observances-not-full-festival-calendar",
    date: solarMonth.date,
    tamilMonth: solarMonth.tamilMonth,
    tamilMonthDay: solarMonth.tamilMonthDay,
    events
  };
}
