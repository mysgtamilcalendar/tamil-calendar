import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function evaluateDeclaration(pattern, label) {
  const match = html.match(pattern);
  assert.ok(match, label + " must exist in the live app");
  return vm.runInNewContext("(" + match[1] + ")");
}

const festivalData = evaluateDeclaration(
  /var CALENDAR_FESTIVALS_2026=(\{[\s\S]*?\n\})\s*;/,
  "2026 festival data"
);
const karinalData = evaluateDeclaration(
  /var KARINAL_DATES=(\{[\s\S]*?\n\})\s*;/,
  "Karinaal year data"
);
const eventFunction = html.match(/function calendarFestivalEvents\(d\)\{[^}]+\}/);
assert.ok(eventFunction, "calendarFestivalEvents() must exist in the live app");

const calendarFestivalEvents = vm.runInNewContext(
  eventFunction[0] + "; calendarFestivalEvents;",
  {
    CALENDAR_FESTIVALS_2026: festivalData,
    dateKey: (date) => [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-")
  }
);

test("2026 festival events are available on their recorded dates", () => {
  const events = calendarFestivalEvents(new Date(2026, 0, 14));
  assert.ok(events.some((event) => event[0] === "Pongal / Thai Pongal"));
});

test("unsupported years do not inherit 2026 festival dates", () => {
  assert.equal(calendarFestivalEvents(new Date(2025, 0, 14)).length, 0);
  assert.equal(calendarFestivalEvents(new Date(2027, 0, 14)).length, 0);
});

test("Christmas is added independently for years outside the 2026 dataset", () => {
  const events = calendarFestivalEvents(new Date(2027, 11, 25));
  assert.equal(events.length, 1);
  assert.equal(events[0][0], "Christmas Day");
});

test("Karinaal data is limited to the explicitly embedded years", () => {
  assert.deepEqual(Object.keys(karinalData).sort(), ["2025", "2026"]);
  for (const [year, dates] of Object.entries(karinalData)) {
    assert.ok(dates.length > 0, year + " must contain dates");
    assert.equal(new Set(dates).size, dates.length, year + " must not contain duplicates");
    for (const date of dates) {
      assert.match(date, new RegExp("^" + year + "-\\d{2}-\\d{2}$"));
      assert.ok(Number.isFinite(Date.parse(date + "T00:00:00Z")), date + " must be a valid date");
    }
  }
});
