import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikDailySnapshot } from "../src/astro/drik-daily-snapshot.js";
import { LOCATIONS } from "../src/data/locations.js";

test("Drik daily snapshot samples all four angular segments at local sunrise and spans to next sunrise", async () => {
  const swe = await initSwe3();
  const kl = LOCATIONS.find(location => location.id === "kl");
  const result = calculateDrikDailySnapshot(swe, "2026-12-20", kl);

  assert.equal(result.status, "experimental-sunrise-to-sunrise-intervals");
  assert.equal(result.standard, "Drik Ganita");
  assert.equal(result.date, "2026-12-20");
  assert.equal(result.nextLocalDate, "2026-12-21");
  assert.match(result.sunrise.local, /^2026-12-20T\d{2}:\d{2}:\d{2}\+08:00$/);
  assert.match(result.sunset.local, /^2026-12-20T\d{2}:\d{2}:\d{2}\+08:00$/);
  assert.match(result.nextSunrise.local, /^2026-12-21T\d{2}:\d{2}:\d{2}\+08:00$/);
  for (const event of [result.moonrise, result.moonset]) {
    if (event) {
      assert.equal(event.localDate, "2026-12-20");
      assert.match(event.localDateTime, /^2026-12-20T\\d{2}:\\d{2}:\\d{2}\\+08:00$/);
    }
  }

  for (const [key, count] of [["tithi", 30], ["nakshatra", 27], ["yoga", 27], ["karana", 60]]) {
    const segment = result.angularSegmentsAtSunrise[key];
    assert.ok(segment.currentIndexZeroBased >= 0 && segment.currentIndexZeroBased < count);
    assert.equal(segment.currentSegmentNumber, segment.currentIndexZeroBased + 1);
    assert.ok(segment.nameEn);
    if (key === "tithi" || key === "nakshatra") assert.ok(segment.nameTa);
    assert.equal(segment.nextIndexZeroBased, (segment.currentIndexZeroBased + 1) % count);
    assert.ok(segment.secondsUntilNextBoundary > 0);
    assert.ok(segment.secondsUntilNextBoundary < 3 * 86400);
    assert.match(segment.nextBoundaryLocal, /^2026-12-20T|^2026-12-21T/);
    assert.ok(Number.isFinite(Date.parse(segment.nextBoundaryUtc)));

    const intervals = result.angularIntervals[key];
    assert.ok(intervals.length >= 1 && intervals.length <= 5);
    assert.match(intervals[0].startLocal, /^2026-12-20T/);
    assert.match(intervals.at(-1).endLocal, /^2026-12-21T/);
    for (let index = 0; index < intervals.length; index++) {
      assert.ok(intervals[index].endJdUt1 > intervals[index].startJdUt1);
      if (index) {
        assert.ok(Math.abs(intervals[index].startJdUt1 - intervals[index - 1].endJdUt1) < 1e-9);
      }
    }
  }

  assert.ok(result.lunarMonth.amanta.name);
  assert.ok(result.lunarMonth.purnimanta.name);
  assert.ok(result.lunarMonth.ritu);
  assert.ok(result.lunarMonth.ayana);
  assert.ok(result.lunisolarYear.samvatsara);
  assert.ok(result.lunisolarYear.shakaSamvat);
  assert.ok(result.tamilSolarMonth.tamilMonth);
  assert.ok(result.tamilSolarMonth.previousSankrantiJdUt1 < result.sunrise.jdUt1);
  assert.ok(result.tamilSolarMonth.nextSankrantiJdUt1 > result.sunrise.jdUt1);
  assert.ok(result.warnings.some(warning => warning.includes("not a complete Panchangam")));
});

test("Drik daily snapshots use each location's local timezone", async () => {
  const swe = await initSwe3();
  const kl = LOCATIONS.find(location => location.id === "kl");
  const singapore = LOCATIONS.find(location => location.id === "singapore");
  const klResult = calculateDrikDailySnapshot(swe, "2026-12-20", kl);
  const sgResult = calculateDrikDailySnapshot(swe, "2026-12-20", singapore);

  assert.equal(klResult.sunrise.local.slice(-6), "+08:00");
  assert.equal(sgResult.sunrise.local.slice(-6), "+08:00");
  assert.equal(klResult.sunrise.local.slice(0, 10), "2026-12-20");
  assert.equal(sgResult.sunrise.local.slice(0, 10), "2026-12-20");
  assert.equal(klResult.location.timeZone, "Asia/Kuala_Lumpur");
  assert.equal(sgResult.location.timeZone, "Asia/Singapore");
});

test("Drik daily snapshot rejects missing or invalid location input", async () => {
  const swe = await initSwe3();
  assert.throws(() => calculateDrikDailySnapshot(swe, "2026-12-20", null), TypeError);
  assert.throws(() => calculateDrikDailySnapshot(swe, "2026-12-20", { latitude: 3, longitude: 101 }), /timeZone/);
  assert.throws(() => calculateDrikDailySnapshot(swe, "2026-02-30", {
    latitude: 3.139, longitude: 101.6869, timeZone: "Asia/Kuala_Lumpur"
  }), /valid Gregorian/);
});
