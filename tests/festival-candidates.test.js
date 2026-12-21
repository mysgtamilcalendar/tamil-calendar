import test from "node:test";
import assert from "node:assert/strict";
import { calculateFestivalCandidates } from "../src/festivals/festival-candidates.js";

function context(month, tithi, nakshatra) {
  return {
    date: "2026-01-01",
    solarMonth: { tamilMonth: month },
    sunrise: { jdUt1: 10 },
    sunset: { jdUt1: 11 },
    segments: { tithi, nakshatra },
    dayPeriods: {
      madhyahna: { startJdUt1: 10.4, endJdUt1: 10.6 },
      aparahna: { startJdUt1: 10.6, endJdUt1: 10.8 },
      pradosha: { startJdUt1: 11, endJdUt1: 11.2 },
      nishita: { startJdUt1: 11.5, endJdUt1: 11.6 }
    }
  };
}

test("finds Thaipusam candidate when Pournami and Pushya overlap in Thai month", () => {
  const result = calculateFestivalCandidates(context("Thai",
    [{ index: 14, startJdUt1: 10, endJdUt1: 10.5 }, { index: 15, startJdUt1: 10.5, endJdUt1: 12 }],
    [{ index: 7, startJdUt1: 10.25, endJdUt1: 10.75 }, { index: 8, startJdUt1: 10.75, endJdUt1: 12 }]
  ));
  assert.equal(result.candidates.length, 1);
  assert.equal(result.candidates[0].id, "thaipusam");
  assert.equal(result.candidates[0].status, "candidate-needs-publisher-rule-validation");
});

test("requires simultaneous tithi and nakshatra overlap", () => {
  const result = calculateFestivalCandidates(context("Thai",
    [{ index: 14, startJdUt1: 10, endJdUt1: 10.2 }, { index: 15, startJdUt1: 10.2, endJdUt1: 12 }],
    [{ index: 7, startJdUt1: 10.3, endJdUt1: 10.6 }, { index: 8, startJdUt1: 10.6, endJdUt1: 12 }]
  ));
  assert.deepEqual(result.candidates, []);
});

test("finds Karthigai Deepam candidate when Krittika is active at sunset", () => {
  const result = calculateFestivalCandidates(context("Karthigai",
    [{ index: 14, startJdUt1: 10, endJdUt1: 12 }],
    [{ index: 2, startJdUt1: 10.4, endJdUt1: 11.2 }, { index: 3, startJdUt1: 11.2, endJdUt1: 12 }]
  ));
  assert.equal(result.candidates[0].id, "karthigai-deepam");
  assert.equal(result.candidates[0].window, "sunset");
});

test("does not return candidates outside the specified solar month", () => {
  const result = calculateFestivalCandidates(context("Aippasi",
    [{ index: 14, startJdUt1: 10, endJdUt1: 12 }],
    [{ index: 7, startJdUt1: 10, endJdUt1: 12 }]
  ));
  assert.deepEqual(result.candidates, []);
});

test("rejects incomplete diagnostic context", () => {
  assert.throws(() => calculateFestivalCandidates(null), TypeError);
});
