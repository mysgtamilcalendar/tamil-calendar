import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const helperStart = html.indexOf("function birthWallTimeToUtc(");
const helperEnd = html.indexOf("\\nfunction getPanch(", helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, "birthWallTimeToUtc() must exist");
const helper = html.slice(helperStart, helperEnd);

function convert(date, time, zone) {
  return vm.runInNewContext("(" + helper + "); birthWallTimeToUtc(date,time,timeZone);", {
    date, time, timeZone: zone, Date, Intl, Number, RangeError
  });
}

test("interprets a Malaysia birth time using historical IANA time-zone rules", () => {
  const date = new Date(1980, 0, 1);
  const utc = convert(date, "12:00", "Asia/Kuala_Lumpur");
  assert.equal(new Date(utc).toISOString(), "1980-01-01T04:30:00.000Z");
});

test("interprets a modern Singapore birth time as UTC+08:00", () => {
  const date = new Date(2026, 11, 20);
  const utc = convert(date, "12:00", "Asia/Singapore");
  assert.equal(new Date(utc).toISOString(), "2026-12-20T04:00:00.000Z");
});

test("rejects invalid birth-time input", () => {
  const date = new Date(2026, 11, 20);
  assert.throws(() => convert(date, "25:70", "Asia/Kuala_Lumpur"), RangeError);
});
