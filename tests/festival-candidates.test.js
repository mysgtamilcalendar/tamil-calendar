import test from "node:test";
import assert from "node:assert/strict";
import { calculateFestivalCandidates } from "../src/festivals/festival-candidates.js";

function context(month, tithi, nakshatra, amantaMonth = null) {
  return {
    date: "2026-01-01",
    solarMonth: { tamilMonth: month },
    lunarMonths: { amanta: { name: amantaMonth }, purnimanta: { name: amantaMonth } },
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


test("finds Vinayagar Chaturthi candidate at Madhyahna", () => {
  const result = calculateFestivalCandidates(context("Thai",
    [{ index: 3, startJdUt1: 10.45, endJdUt1: 10.55 }],
    [{ index: 4, startJdUt1: 10, endJdUt1: 12 }],
    "Bhadrapada"
  ));
  assert.ok(result.candidates.some(item => item.id === "vinayagar-chaturthi"));
});

test("finds Janmashtami candidate when Ashtami and Rohini overlap at Nishita", () => {
  const result = calculateFestivalCandidates(context("Thai",
    [{ index: 22, startJdUt1: 11.5, endJdUt1: 11.65 }],
    [{ index: 3, startJdUt1: 11.55, endJdUt1: 11.7 }],
    "Bhadrapada"
  ));
  assert.ok(result.candidates.some(item => item.id === "janmashtami-nishita"));
  assert.ok(result.candidates.some(item => item.id === "janmashtami-rohini"));
});

test("finds Maha Shivaratri candidate at Nishita", () => {
  const result = calculateFestivalCandidates(context("Thai",
    [{ index: 28, startJdUt1: 11.5, endJdUt1: 11.65 }],
    [{ index: 5, startJdUt1: 11, endJdUt1: 12 }],
    "Magha"
  ));
  assert.ok(result.candidates.some(item => item.id === "maha-shivaratri"));
});

test("finds Skanda Sashti candidate when Panchami transitions to Sashti during daylight", () => {
  const result = calculateFestivalCandidates(context("Aippasi",
    [{ index: 4, startJdUt1: 10, endJdUt1: 10.3 }, { index: 5, startJdUt1: 10.3, endJdUt1: 10.8 }, { index: 6, startJdUt1: 10.8, endJdUt1: 12 }],
    [{ index: 0, startJdUt1: 10, endJdUt1: 12 }]
  ));
  assert.ok(result.candidates.some(item => item.id === "skanda-sashti"));
});

test("finds Navaratri and Vijayadashami candidates in Ashvina", () => {
  const start = calculateFestivalCandidates(context("Thai",
    [{ index: 0, startJdUt1: 10, endJdUt1: 10.2 }, { index: 1, startJdUt1: 10.2, endJdUt1: 12 }],
    [{ index: 0, startJdUt1: 10, endJdUt1: 12 }],
    "Ashvina"
  ));
  assert.ok(start.candidates.some(item => item.id === "navaratri-start"));

  const vijaya = calculateFestivalCandidates(context("Thai",
    [{ index: 9, startJdUt1: 10.6, endJdUt1: 10.8 }, { index: 10, startJdUt1: 10.8, endJdUt1: 12 }],
    [{ index: 0, startJdUt1: 10, endJdUt1: 12 }],
    "Ashvina"
  ));
  assert.ok(vijaya.candidates.some(item => item.id === "vijayadashami"));
});


test("does not mark Skanda Sashti when only Sashti overlaps daylight", () => {
  const result = calculateFestivalCandidates(context("Aippasi",
    [{ index: 5, startJdUt1: 10, endJdUt1: 10.8 }, { index: 6, startJdUt1: 10.8, endJdUt1: 12 }],
    [{ index: 0, startJdUt1: 10, endJdUt1: 12 }]
  ));
  assert.equal(result.candidates.some(item => item.id === "skanda-sashti"), false);
});


test("keeps the Nishita Ashtami Janmashtami candidate when Rohini is absent", () => {
  const result = calculateFestivalCandidates(context("Thai",
    [{ index: 22, startJdUt1: 11.5, endJdUt1: 11.65 }],
    [{ index: 4, startJdUt1: 11, endJdUt1: 12 }],
    "Bhadrapada"
  ));
  assert.ok(result.candidates.some(item => item.id === "janmashtami-nishita"));
  assert.equal(result.candidates.some(item => item.id === "janmashtami-rohini"), false);
});


test("finds Chaitra Navaratri and Rama Navami candidates", () => {
  const navaratri = calculateFestivalCandidates(context("Thai",
    [{ index: 0, startJdUt1: 10, endJdUt1: 10.2 }, { index: 1, startJdUt1: 10.2, endJdUt1: 12 }],
    [{ index: 0, startJdUt1: 10, endJdUt1: 12 }],
    "Chaitra"
  ));
  assert.ok(navaratri.candidates.some(item => item.id === "chaitra-navaratri-start"));

  const rama = calculateFestivalCandidates(context("Thai",
    [{ index: 8, startJdUt1: 10.45, endJdUt1: 10.55 }],
    [{ index: 0, startJdUt1: 10, endJdUt1: 12 }],
    "Chaitra"
  ));
  assert.ok(rama.candidates.some(item => item.id === "rama-navami"));
});

test("finds Aadi Amavasai and Aadi Pooram candidates", () => {
  const amavasai = calculateFestivalCandidates(context("Aadi",
    [{ index: 29, startJdUt1: 10, endJdUt1: 10.2 }, { index: 0, startJdUt1: 10.2, endJdUt1: 12 }],
    [{ index: 0, startJdUt1: 10, endJdUt1: 12 }]
  ));
  assert.ok(amavasai.candidates.some(item => item.id === "aadi-amavasai"));

  const pooram = calculateFestivalCandidates(context("Aadi",
    [{ index: 14, startJdUt1: 10, endJdUt1: 12 }],
    [{ index: 10, startJdUt1: 10.3, endJdUt1: 10.7 }, { index: 11, startJdUt1: 10.7, endJdUt1: 12 }]
  ));
  assert.ok(pooram.candidates.some(item => item.id === "aadi-pooram"));
});
