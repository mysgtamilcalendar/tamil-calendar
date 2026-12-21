import test from "node:test";
import assert from "node:assert/strict";
import { calculateDrikDaylightPeriods } from "../src/astro/drik-daylight-periods.js";

test("Rahu Kalam, Yamagandam and Kuligai use weekday-specific daylight segments", () => {
  const sunday = calculateDrikDaylightPeriods(
    "2026-12-20",
    "2026-12-20T07:00:00+08:00",
    "2026-12-20T19:00:00+08:00",
    "Asia/Kuala_Lumpur"
  );
  assert.equal(sunday.weekdayIndexZeroBased, 0);
  assert.equal(sunday.rahuKalam.partNumber, 8);
  assert.equal(sunday.rahuKalam.startLocalTime, "17:30:00");
  assert.equal(sunday.rahuKalam.endLocalTime, "19:00:00");
  assert.equal(sunday.yamagandam.partNumber, 5);
  assert.equal(sunday.yamagandam.startLocalTime, "13:00:00");
  assert.equal(sunday.kuligai.partNumber, 7);
  assert.equal(sunday.kuligai.startLocalTime, "16:00:00");
});

test("all weekday segment assignments match the documented conventional tables", () => {
  const rahu = [8, 2, 7, 5, 6, 4, 3];
  const yama = [5, 4, 3, 2, 1, 7, 6];
  const kuligai = [7, 6, 5, 4, 3, 2, 1];
  for (let day = 0; day < 7; day++) {
    const date = new Date(Date.UTC(2026, 11, 20 + day));
    const key = date.toISOString().slice(0, 10);
    const result = calculateDrikDaylightPeriods(
      key,
      key + "T06:00:00+08:00",
      key + "T18:00:00+08:00",
      "Asia/Kuala_Lumpur"
    );
    assert.equal(result.weekdayIndexZeroBased, day);
    assert.equal(result.rahuKalam.partNumber, rahu[day]);
    assert.equal(result.yamagandam.partNumber, yama[day]);
    assert.equal(result.kuligai.partNumber, kuligai[day]);
  }
});

test("daylight periods reject invalid dates, offsets and event order", () => {
  assert.throws(() => calculateDrikDaylightPeriods("2026-02-30", "2026-02-30T06:00:00Z", "2026-02-30T18:00:00Z", "Asia/Kuala_Lumpur"), /valid Gregorian/);
  assert.throws(() => calculateDrikDaylightPeriods("2026-12-20", "2026-12-20T06:00:00", "2026-12-20T18:00:00Z", "Asia/Kuala_Lumpur"), /UTC offset/);
  assert.throws(() => calculateDrikDaylightPeriods("2026-12-20", "2026-12-20T18:00:00Z", "2026-12-20T06:00:00Z", "Asia/Kuala_Lumpur"), /sunset must follow sunrise/);
});
