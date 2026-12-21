import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikDailySnapshot } from "../src/astro/drik-daily-snapshot.js";
import { buildDrikDailyRecord } from "../src/astro/drik-daily-record.js";
import { LOCATIONS } from "../src/data/locations.js";

test("partial Drik daily record maps sunrise-day intervals and local weekday", async () => {
  const swe = await initSwe3();
  const kl = LOCATIONS.find(location => location.id === "kl");
  const snapshot = calculateDrikDailySnapshot(swe, "2026-12-20", kl);
  const record = buildDrikDailyRecord(snapshot);

  assert.equal(record.status, "experimental-partial-drik-record");
  assert.equal(record.date, "2026-12-20");
  assert.equal(record.varaEn, "Sunday");
  assert.equal(record.vara, "Ravivara");
  assert.equal(record.pakshaAtSunrise, record.tithi[0].number <= 15 ? "Shukla" : "Krishna");
  assert.ok(record.tithi.length >= 1);
  assert.ok(record.nakshatra.length >= 1);
  assert.ok(record.yoga.length >= 1);
  assert.ok(record.karana.length >= 1);
  assert.match(record.tithi[0].start, /^2026-12-20T\d{2}:\d{2}:\d{2}\+08:00$/);
  assert.match(record.tithi.at(-1).end, /^2026-12-21T\d{2}:\d{2}:\d{2}\+08:00$/);
  assert.ok(record.tithi.every(item => item.nameEn && item.number >= 1 && item.number <= 30));
  assert.ok(record.nakshatra.every(item => item.nameTa));
  assert.ok(record.yoga.every(item => item.nameTa === null));
  assert.ok(record.omittedFields.includes("festivals"));
  assert.ok(record.masaAmanta);
  assert.ok(record.masaPurnimanta);
  assert.ok(record.ritu);
  assert.ok(record.ayana);
  assert.ok(record.samvatsara);
  assert.ok(record.samvat);
  assert.ok(record.shaka);
  assert.ok(record.tamilSolarMonth);
  assert.ok(record.previousSankrantiJdUt1 < record.nextSankrantiJdUt1);
  assert.ok(!record.omittedFields.includes("samvatsara"));
});

test("partial Drik daily record refuses missing or invalid snapshot data", () => {
  assert.throws(() => buildDrikDailyRecord(null), TypeError);
  assert.throws(() => buildDrikDailyRecord({ status: "wrong" }), TypeError);
  assert.throws(() => buildDrikDailyRecord({
    status: "experimental-sunrise-to-sunrise-intervals",
    date: "2026-02-30",
    location: {},
    angularIntervals: {}
  }), /valid Gregorian/);
});
