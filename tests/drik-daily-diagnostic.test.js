import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import initSwe3 from "swe3wasm";
import { calculateDrikDailyDiagnostic } from "../src/astro/drik-daily-diagnostic.js";

function addOneDay(date) {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(next.getUTCDate()).padStart(2, "0")}`;
}

const penang = {
  latitude: 5.4141,
  longitude: 100.3288,
  elevationMeters: 10,
  timeZone: "Asia/Kuala_Lumpur"
};

test("creates a clearly marked Drik sunrise-to-next-sunrise diagnostic for Penang", async () => {
  const swe = await initSwe3();
  const result = calculateDrikDailyDiagnostic(swe, "2026-12-20", penang, {
    sunriseConvention: "astronomicalUpperLimb"
  });

  assert.equal(result.standard, "Drik Ganita");
  assert.equal(result.status, "experimental-diagnostic-not-production-calendar-data");
  assert.equal(result.ephemeris, "3.02.00");
  assert.equal(result.date, "2026-12-20");
  assert.equal(result.solarMonth.tamilMonth, "Margazhi");
  assert.equal(result.solarMonth.monthStartRule, "tamil-sunset-rule");
  assert.equal(result.lunarMonths.amanta.name, "Margashirsha");
  assert.equal(result.lunarMonths.purnimanta.name, "Margashirsha");
  assert.equal(result.tithiObservances.status, "experimental-tithi-observance-markers-not-festival-rules");
  assert.equal(result.solarObservances.status, "experimental-solar-observances-not-full-festival-calendar");
  assert.deepEqual(result.solarObservances.events, []);
  assert.equal(result.festivalCandidates.status, "experimental-festival-candidates-not-final-observance-dates");
  assert.deepEqual(result.festivalCandidates.candidates, []);
  assert.ok(Number.isInteger(result.tithiObservances.sunriseTithiIndex));
  assert.ok(Number.isInteger(result.tithiObservances.sunsetTithiIndex));
  assert.ok(Number.isInteger(result.tithiObservances.pradoshaTithiIndex));
  assert.ok(result.dayPeriods.madhyahna.endJdUt1 > result.dayPeriods.madhyahna.startJdUt1);
  assert.ok(result.dayPeriods.aparahna.endJdUt1 > result.dayPeriods.aparahna.startJdUt1);
  assert.ok(result.dayPeriods.pradosha.endJdUt1 > result.dayPeriods.pradosha.startJdUt1);
  assert.ok(result.dayPeriods.nishita.endJdUt1 > result.dayPeriods.nishita.startJdUt1);
  assert.ok(result.solarMonth.monthStartDate <= result.date);
  assert.ok(result.dayStart.jdUt1 < result.sunset.jdUt1);
  assert.ok(result.sunset.jdUt1 < result.nextDayStart.jdUt1);

  assert.equal(result.lunarEvents.startJdUt1, result.dayStart.jdUt1);
  assert.equal(result.lunarEvents.endJdUt1, result.nextDayStart.jdUt1);
  assert.equal(result.dayPeriods.status, "experimental-standard-periods-not-publisher-validated");
  assert.equal(result.dayPeriods.hora.day.length, 12);
  assert.equal(result.dayPeriods.hora.night.length, 12);
  for (const period of [
    result.dayPeriods.rahuKalam,
    result.dayPeriods.yamaganda,
    result.dayPeriods.gulikaKalam,
    result.dayPeriods.abhijitMuhurta
  ]) {
    assert.ok(period.startJdUt1 >= result.dayStart.jdUt1);
    assert.ok(period.endJdUt1 <= result.sunset.jdUt1);
  }
  assert.ok(result.dayPeriods.brahmaMuhurta.startJdUt1 >= result.sunset.jdUt1);
  assert.ok(result.dayPeriods.brahmaMuhurta.endJdUt1 < result.nextDayStart.jdUt1);

  for (const event of [result.lunarEvents.moonrise, result.lunarEvents.moonset]) {
    if (event !== null) {
      assert.ok(event.jdUt1 >= result.dayStart.jdUt1);
      assert.ok(event.jdUt1 < result.nextDayStart.jdUt1);
      assert.match(event.localTime, /^\d{2}:\d{2}:\d{2}$/);
    }
  }

  for (const metric of ["tithi", "nakshatra", "yoga", "karana"]) {
    const items = result.segments[metric];
    assert.ok(items.length >= 1);
    assert.equal(items[0].startJdUt1, result.dayStart.jdUt1);
    assert.equal(items.at(-1).endJdUt1, result.nextDayStart.jdUt1);
    for (const item of items) {
      assert.ok(item.endJdUt1 > item.startJdUt1);
      assert.match(item.start, /^2026-12-2[01]T/);
      assert.match(item.end, /^2026-12-2[01]T/);
      assert.ok(Number.isInteger(item.index));
    }
  }
});

test("requires an explicit sunrise convention and valid location", async () => {
  const swe = await initSwe3();
  assert.throws(
    () => calculateDrikDailyDiagnostic(swe, "2026-12-20", penang),
    /sunriseConvention must explicitly/
  );
  assert.throws(
    () => calculateDrikDailyDiagnostic(swe, "2026-12-20", { ...penang, latitude: 91 }, {
      sunriseConvention: "astronomicalUpperLimb"
    }),
    RangeError
  );
  assert.throws(
    () => calculateDrikDailyDiagnostic(swe, "2026-02-30", penang, {
      sunriseConvention: "astronomicalUpperLimb"
    }),
    RangeError
  );
});


test("keeps sunrise-day Panchangam intervals valid across Malaysia, Singapore and historical/future dates", async () => {
  const swe = await initSwe3();
  const cases = [
    { date: "1940-06-15", location: penang },
    { date: "2026-12-20", location: penang },
    { date: "2100-12-31", location: penang },
    {
      date: "2026-06-15",
      location: {
        latitude: 1.3521,
        longitude: 103.8198,
        elevationMeters: 15,
        timeZone: "Asia/Singapore"
      }
    }
  ];

  for (const item of cases) {
    const result = calculateDrikDailyDiagnostic(swe, item.date, item.location, {
      sunriseConvention: "astronomicalUpperLimb"
    });
    assert.ok(result.dayStart.jdUt1 < result.sunset.jdUt1);
    assert.ok(result.sunset.jdUt1 < result.nextDayStart.jdUt1);
    assert.equal(result.dayPeriods.hora.day.length, 12);
    assert.equal(result.dayPeriods.hora.night.length, 12);
    assert.ok(result.dayPeriods.rahuKalam.startJdUt1 >= result.dayStart.jdUt1);
    assert.ok(result.dayPeriods.rahuKalam.endJdUt1 <= result.sunset.jdUt1);
    assert.ok(result.dayPeriods.brahmaMuhurta.endJdUt1 < result.nextDayStart.jdUt1);
    for (const metric of ["tithi", "nakshatra", "yoga", "karana"]) {
      const intervals = result.segments[metric];
      assert.ok(intervals.length >= 1 && intervals.length <= 5);
      assert.equal(intervals[0].startJdUt1, result.dayStart.jdUt1);
      assert.equal(intervals.at(-1).endJdUt1, result.nextDayStart.jdUt1);
      for (let i = 0; i < intervals.length; i++) {
        assert.ok(intervals[i].endJdUt1 > intervals[i].startJdUt1);
        if (i > 0) assert.equal(intervals[i - 1].endJdUt1, intervals[i].startJdUt1);
      }
    }
  }
});


test("runs the Drik sunrise-day diagnostic for all 17 configured calendar locations", async () => {
  const swe = await initSwe3();
  const states = [
    "johor", "kedah", "kelantan", "kl", "labuan", "melaka",
    "negeri", "pahang", "penang", "perak", "perlis",
    "putrajaya", "sabah", "sarawak", "selangor", "singapore", "terengganu"
  ];

  const seasonalDates = ["2026-03-20", "2026-06-21", "2026-09-22", "2026-12-20"];
  const expectedSolarMetadata = {
    "2026-03-20": { month: "Panguni", samvatsara: "Vishvavasu", ritu: "Shishira", ayana: "Uttarayana" },
    "2026-06-21": { month: "Aani", samvatsara: "Parabhava", ritu: "Grishma", ayana: "Uttarayana" },
    "2026-09-22": { month: "Purattasi", samvatsara: "Parabhava", ritu: "Varsha", ayana: "Dakshinayana" },
    "2026-12-20": { month: "Margazhi", samvatsara: "Parabhava", ritu: "Hemanta", ayana: "Dakshinayana" }
  };
  for (const state of states) {
    const fileUrl = new URL(`../data/panchang_${state}.json`, import.meta.url);
    const data = JSON.parse(readFileSync(fileUrl, "utf8"));
    const referenceLocation = Object.values(data)[0]?.location;
    assert.ok(referenceLocation, `location data missing for ${state}`);
    const location = {
      latitude: referenceLocation.lat,
      longitude: referenceLocation.lon,
      elevationMeters: 0,
      timeZone: referenceLocation.tz
    };

    for (const date of seasonalDates) {
      const result = calculateDrikDailyDiagnostic(swe, date, location, {
        sunriseConvention: "astronomicalUpperLimb"
      });
      const context = `${state} ${date}`;
      assert.equal(result.solarMonth.tamilMonth, expectedSolarMetadata[date].month, context);
      assert.equal(result.solarMonth.samvatsara, expectedSolarMetadata[date].samvatsara, context);
      assert.equal(result.solarMonth.ritu, expectedSolarMetadata[date].ritu, context);
      assert.equal(result.solarMonth.ayana, expectedSolarMetadata[date].ayana, context);
      assert.ok(result.lunarMonths.amanta.name.length > 0, context);
      assert.ok(result.lunarMonths.purnimanta.name.length > 0, context);
      assert.equal(result.tithiObservances.status, "experimental-tithi-observance-markers-not-festival-rules", context);
      assert.equal(result.solarObservances.status, "experimental-solar-observances-not-full-festival-calendar", context);
      assert.equal(result.festivalCandidates.status, "experimental-festival-candidates-not-final-observance-dates", context);
      assert.ok(result.solarMonth.monthStartDate <= date, context);
      assert.equal(result.solarMonth.monthStartRule, "tamil-sunset-rule", context);
      assert.equal(result.solarMonth.monthStartSunrise.localDate, result.solarMonth.monthStartDate, context);
      assert.equal(
        result.solarMonth.monthStartDate,
        result.solarMonth.ingressJdUt1 < result.solarMonth.ingressDateSunset.jdUt1
          ? result.solarMonth.ingressLocal.date
          : addOneDay(result.solarMonth.ingressLocal.date),
        context
      );
      assert.ok(result.dayStart.jdUt1 < result.sunset.jdUt1, context);
      assert.ok(result.sunset.jdUt1 < result.nextDayStart.jdUt1, context);
      assert.equal(result.dayPeriods.hora.day.length, 12, context);
      assert.equal(result.dayPeriods.hora.night.length, 12, context);
      assert.ok(result.dayPeriods.rahuKalam.startJdUt1 >= result.dayStart.jdUt1, context);
      assert.ok(result.dayPeriods.rahuKalam.endJdUt1 <= result.sunset.jdUt1, context);
      assert.ok(result.dayPeriods.brahmaMuhurta.endJdUt1 < result.nextDayStart.jdUt1, context);
      for (const metric of ["tithi", "nakshatra", "yoga", "karana"]) {
        const intervals = result.segments[metric];
        assert.ok(intervals.length >= 1 && intervals.length <= 5, `${context}: ${metric}`);
        assert.equal(intervals[0].startJdUt1, result.dayStart.jdUt1);
        assert.equal(intervals.at(-1).endJdUt1, result.nextDayStart.jdUt1);
        for (let i = 0; i < intervals.length; i++) {
          assert.ok(intervals[i].endJdUt1 > intervals[i].startJdUt1);
          if (i > 0) assert.equal(intervals[i - 1].endJdUt1, intervals[i].startJdUt1);
        }
      }
      for (const event of [result.lunarEvents.moonrise, result.lunarEvents.moonset]) {
        if (event !== null) {
          assert.ok(event.jdUt1 >= result.dayStart.jdUt1, `${context}: lunar event before day start`);
          assert.ok(event.jdUt1 < result.nextDayStart.jdUt1, `${context}: lunar event after day end`);
        }
      }
    }
  }
});


test("supports the explicitly selected Hindu middle-limb sunrise convention", async () => {
  const swe = await initSwe3();
  const upper = calculateDrikDailyDiagnostic(swe, "2026-12-20", penang, {
    sunriseConvention: "astronomicalUpperLimb"
  });
  const middle = calculateDrikDailyDiagnostic(swe, "2026-12-20", penang, {
    sunriseConvention: "hinduMiddleLimb"
  });

  assert.equal(middle.sunriseConvention, "hinduMiddleLimb");
  assert.equal(middle.solarMonth.tamilMonth, "Margazhi");
  assert.ok(upper.dayStart.jdUt1 < middle.dayStart.jdUt1);
  assert.ok(middle.dayStart.jdUt1 < middle.sunset.jdUt1);
  assert.ok(middle.sunset.jdUt1 < middle.nextDayStart.jdUt1);
  for (const metric of ["tithi", "nakshatra", "yoga", "karana"]) {
    assert.equal(middle.segments[metric][0].startJdUt1, middle.dayStart.jdUt1);
    assert.equal(middle.segments[metric].at(-1).endJdUt1, middle.nextDayStart.jdUt1);
  }
});
