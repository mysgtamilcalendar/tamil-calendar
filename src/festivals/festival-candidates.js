// Provisional festival candidate rules.
// These do not finalize observance dates; publisher-specific selection rules are pending.

export const FESTIVAL_CANDIDATE_RULES = [
  {
    id: "thaipusam",
    name: "Thaipusam",
    solarMonth: "Thai",
    tithiIndices: [14],
    nakshatraIndices: [7],
    window: "daylight",
    basis: "Pournami and Pushya overlap during daylight"
  },
  {
    id: "vaikasi-visakam",
    name: "Vaikasi Visakam",
    solarMonth: "Vaikasi",
    tithiIndices: [14],
    nakshatraIndices: [15],
    window: "daylight",
    basis: "Pournami and Vishakha overlap during daylight"
  },
  {
    id: "panguni-uthiram",
    name: "Panguni Uthiram",
    solarMonth: "Panguni",
    tithiIndices: [14],
    nakshatraIndices: [11],
    window: "daylight",
    basis: "Pournami and Uttara Phalguni overlap during daylight"
  },
  {
    id: "deepavali",
    name: "Tamil Deepavali (Naraka Chaturdashi)",
    solarMonth: "Aippasi",
    amantaMonth: "Ashvina",
    tithiIndices: [28],
    window: "arunodaya",
    basis: "Krishna Chaturdashi active during Arunodaya"
  },
  {
    id: "vinayagar-chaturthi",
    name: "Vinayagar Chaturthi",
    amantaMonth: "Bhadrapada",
    tithiIndices: [3],
    window: "madhyahna",
    basis: "Shukla Chaturthi active during Madhyahna"
  },
  {
    id: "janmashtami-nishita",
    name: "Janmashtami (Nishita Ashtami)",
    amantaMonth: "Bhadrapada",
    tithiIndices: [22],
    window: "nishita",
    tradition: "Smarta/Nishita candidate",
    basis: "Krishna Ashtami active during Nishita"
  },
  {
    id: "janmashtami-rohini",
    name: "Janmashtami (Ashtami and Rohini)",
    amantaMonth: "Bhadrapada",
    tithiIndices: [22],
    nakshatraIndices: [3],
    window: "nishita",
    tradition: "Rohini-overlap candidate",
    basis: "Krishna Ashtami and Rohini overlap during Nishita"
  },
  {
    id: "maha-shivaratri",
    name: "Maha Shivaratri",
    amantaMonth: "Magha",
    tithiIndices: [28],
    window: "nishita",
    basis: "Krishna Chaturdashi active during Nishita"
  },
  {
    id: "skanda-sashti",
    name: "Skanda Sashti",
    solarMonth: "Aippasi",
    tithiIndices: [4, 5],
    requireAllTithis: true,
    window: "daylight",
    basis: "Panchami and Shukla Sashti both occur during daylight; adjacent-day selection is still required"
  },
  {
    id: "navaratri-start",
    name: "Sharad Navaratri Begins",
    amantaMonth: "Ashvina",
    tithiIndices: [0],
    window: "sunrise",
    basis: "Shukla Pratipada active at sunrise"
  },
  {
    id: "chaitra-navaratri-start",
    name: "Chaitra Navaratri Begins",
    amantaMonth: "Chaitra",
    tithiIndices: [0],
    window: "sunrise",
    basis: "Shukla Pratipada active at sunrise"
  },
  {
    id: "rama-navami",
    name: "Rama Navami",
    amantaMonth: "Chaitra",
    tithiIndices: [8],
    window: "madhyahna",
    basis: "Shukla Navami active during Madhyahna"
  },
  {
    id: "aadi-amavasai",
    name: "Aadi Amavasai",
    solarMonth: "Aadi",
    tithiIndices: [29],
    window: "sunrise",
    basis: "Amavasya active at sunrise in Aadi"
  },
  {
    id: "aadi-pooram",
    name: "Aadi Pooram",
    solarMonth: "Aadi",
    nakshatraIndices: [10],
    window: "daylight",
    basis: "Pooram (Purva Phalguni) overlaps daylight in Aadi"
  },
  {
    id: "vijayadashami",
    name: "Vijayadashami",
    amantaMonth: "Ashvina",
    tithiIndices: [9],
    window: "aparahna",
    basis: "Shukla Dashami active during Aparahna"
  },
  {
    id: "karthigai-deepam",
    name: "Karthigai Deepam",
    solarMonth: "Karthigai",
    tithiIndices: [14],
    nakshatraIndices: [2],
    window: "sunset",
    basis: "Pournami and Krittika active at sunset in Karthigai"
  }
];

function indexAt(segments, jdUt1) {
  const segment = segments.find(item => item.startJdUt1 <= jdUt1 && jdUt1 < item.endJdUt1);
  return segment?.index ?? null;
}

function overlapsWindow(tithiSegments, nakshatraSegments, window, rule) {
  if (window.pointJdUt1 !== undefined) {
    const tithiIndex = indexAt(tithiSegments, window.pointJdUt1);
    const nakshatraIndex = indexAt(nakshatraSegments, window.pointJdUt1);
    return (rule.tithiIndices === undefined || rule.tithiIndices.includes(tithiIndex)) &&
      (rule.nakshatraIndices === undefined || rule.nakshatraIndices.includes(nakshatraIndex));
  }

  if (rule.requireAllTithis) {
    const matched = new Set(tithiSegments
      .filter(item => rule.tithiIndices.includes(item.index) &&
        item.startJdUt1 < window.endJdUt1 && item.endJdUt1 > window.startJdUt1)
      .map(item => item.index));
    if (!rule.tithiIndices.every(index => matched.has(index))) return false;
  }

  return tithiSegments.some(tithi =>
    (rule.tithiIndices === undefined || rule.tithiIndices.includes(tithi.index)) &&
    nakshatraSegments.some(nakshatra =>
      (rule.nakshatraIndices === undefined || rule.nakshatraIndices.includes(nakshatra.index)) &&
      Math.max(tithi.startJdUt1, nakshatra.startJdUt1, window.startJdUt1) <
        Math.min(tithi.endJdUt1, nakshatra.endJdUt1, window.endJdUt1)
    )
  );
}

export function calculateFestivalCandidates(context, rules = FESTIVAL_CANDIDATE_RULES) {
  if (!context?.solarMonth || !Array.isArray(context.segments?.tithi) ||
      !Array.isArray(context.segments?.nakshatra) || !context.dayPeriods ||
      !Number.isFinite(context.sunrise?.jdUt1) || !Number.isFinite(context.sunset?.jdUt1)) {
    throw new TypeError("complete daily diagnostic context is required");
  }
  const windows = {
    daylight: { startJdUt1: context.sunrise.jdUt1, endJdUt1: context.sunset.jdUt1 },
    sunrise: { pointJdUt1: context.sunrise.jdUt1 },
    sunset: { pointJdUt1: context.sunset.jdUt1 },
    madhyahna: context.dayPeriods.madhyahna,
    aparahna: context.dayPeriods.aparahna,
    nishita: context.dayPeriods.nishita,
    pradosha: context.dayPeriods.pradosha,
    arunodaya: context.dayPeriods.arunodaya
  };

  const candidates = rules
    .filter(rule => !rule.solarMonth || rule.solarMonth === context.solarMonth.tamilMonth)
    .filter(rule => !rule.amantaMonth || rule.amantaMonth === context.lunarMonths?.amanta?.name)
    .filter(rule => !rule.purnimantaMonth || rule.purnimantaMonth === context.lunarMonths?.purnimanta?.name)
    .filter(rule => windows[rule.window])
    .filter(rule => rule.window !== "arunodaya" || context.preSunriseSegments)
    .filter(rule => {
      const metricSegments = rule.window === "arunodaya" ? context.preSunriseSegments : context.segments;
      return overlapsWindow(
        metricSegments.tithi, metricSegments.nakshatra, windows[rule.window], rule
      );
    })
    .map(rule => ({
      id: rule.id,
      name: rule.name,
      tradition: rule.tradition ?? null,
      basis: rule.basis,
      window: rule.window,
      status: "candidate-needs-publisher-rule-validation",
      requiresAdjacentDayComparison: true
    }));

  return {
    status: "experimental-festival-candidates-not-final-observance-dates",
    date: context.date,
    candidates
  };
}
