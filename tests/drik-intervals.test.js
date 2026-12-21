import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateDrikAngularIntervals } from "../src/astro/drik-intervals.js";

test("Drik interval expansion returns contiguous sunrise-to-sunrise elements with English names", async () => {
  const swe = await initSwe3();
  const start = swe.julday(2026, 12, 20, 23.0, swe.SE_GREG_CAL);
  const end = swe.julday(2026, 12, 21, 23.0, swe.SE_GREG_CAL);
  const result = calculateDrikAngularIntervals(swe, start, end);

  assert.equal(result.standard, "Drik Ganita");
  assert.equal(result.ephemeris, "3.02.00");
  assert.ok(Math.abs(result.durationSeconds - 86400) < 0.01);

  const counts = { tithi: 30, nakshatra: 27, yoga: 27, karana: 60 };
  for (const [key, maxIndex] of Object.entries(counts)) {
    const intervals = result.intervals[key];
    assert.ok(intervals.length >= 1 && intervals.length <= 5, key + " expected reasonable transition count");
    assert.equal(intervals[0].startJdUt1, start);
    assert.equal(intervals.at(-1).endJdUt1, end);
    for (let i = 0; i < intervals.length; i++) {
      const item = intervals[i];
      assert.ok(item.indexZeroBased >= 0 && item.indexZeroBased < maxIndex);
      assert.equal(item.segmentNumber, item.indexZeroBased + 1);
      assert.ok(typeof item.nameEn === "string" && item.nameEn.length > 0);
      assert.ok(item.endJdUt1 > item.startJdUt1);
      assert.ok(Number.isFinite(Date.parse(item.startUtc)));
      assert.ok(Number.isFinite(Date.parse(item.endUtc)));
      if (i) {
        assert.ok(Math.abs(item.startJdUt1 - intervals[i - 1].endJdUt1) < 1e-9);
        assert.equal(item.indexZeroBased, (intervals[i - 1].indexZeroBased + 1) % maxIndex);
      }
    }
  }
});

test("Drik interval expansion rejects invalid or excessively long ranges", async () => {
  const swe = await initSwe3();
  const start = swe.julday(2026, 12, 20, 0, swe.SE_GREG_CAL);
  assert.throws(() => calculateDrikAngularIntervals(swe, start, start), RangeError);
  assert.throws(() => calculateDrikAngularIntervals(swe, start, start + 3), /limited to two days/);
  assert.throws(() => calculateDrikAngularIntervals(swe, Number.NaN, start + 1), TypeError);
});
