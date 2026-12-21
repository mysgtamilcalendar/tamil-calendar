import test from "node:test";
import assert from "node:assert/strict";
import { calculateSolarObservances } from "../src/festivals/solar-observances.js";

test("identifies the three implemented Tamil solar-month observances", () => {
  const cases = [
    { tamilMonth: "Chithirai", tamilMonthDay: 1, id: "tamil-new-year" },
    { tamilMonth: "Thai", tamilMonthDay: 1, id: "thai-pongal" },
    { tamilMonth: "Aadi", tamilMonthDay: 18, id: "aadi-perukku" }
  ];
  for (const item of cases) {
    const result = calculateSolarObservances({ date: "2026-01-01", ...item });
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0].id, item.id);
  }
});

test("does not invent events for unimplemented festival rules", () => {
  const result = calculateSolarObservances({
    date: "2026-12-20",
    tamilMonth: "Margazhi",
    tamilMonthDay: 5
  });
  assert.deepEqual(result.events, []);
});

test("rejects missing solar-month metadata", () => {
  assert.throws(() => calculateSolarObservances(null), TypeError);
  assert.throws(() => calculateSolarObservances({ tamilMonth: "Thai", tamilMonthDay: 0 }), TypeError);
});
