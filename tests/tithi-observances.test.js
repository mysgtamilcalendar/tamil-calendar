import test from "node:test";
import assert from "node:assert/strict";
import { calculateTithiObservances } from "../src/astro/tithi-observances.js";

test("marks Pournami, Amavasai, Sashti and Ekadashi from sunrise tithi", () => {
  const segments = [
    { index: 14, startJdUt1: 10, endJdUt1: 10.2 },
    { index: 15, startJdUt1: 10.2, endJdUt1: 10.5 },
    { index: 16, startJdUt1: 10.5, endJdUt1: 11 }
  ];
  const result = calculateTithiObservances(segments, 10, 10.5, { startJdUt1: 10.5, endJdUt1: 10.7 });
  assert.equal(result.markers.pournami.observed, true);
  assert.equal(result.markers.amavasai.observed, false);
  assert.equal(result.markers.sashti.observed, false);
  assert.equal(result.markers.ekadashi.observed, false);
});

test("marks Pradosham from Trayodashi active at local sunset", () => {
  const segments = [
    { index: 11, startJdUt1: 10, endJdUt1: 10.3 },
    { index: 12, startJdUt1: 10.3, endJdUt1: 10.7 },
    { index: 13, startJdUt1: 10.7, endJdUt1: 11 }
  ];
  const result = calculateTithiObservances(segments, 10, 10.5, { startJdUt1: 10.5, endJdUt1: 10.7 });
  assert.equal(result.sunsetTithiIndex, 12);
  assert.equal(result.markers.pradosham.candidate, true);
  assert.equal(result.markers.pradosham.basis, "pradosha-window-overlap");
});

test("uses half-open tithi intervals when a tithi begins exactly at sunset", () => {
  const segments = [
    { index: 11, startJdUt1: 10, endJdUt1: 10.5 },
    { index: 12, startJdUt1: 10.5, endJdUt1: 11 }
  ];
  const result = calculateTithiObservances(segments, 10, 10.5, { startJdUt1: 10.5, endJdUt1: 10.7 });
  assert.equal(result.sunsetTithiIndex, 12);
  assert.equal(result.markers.pradosham.candidate, true);
});

test("marks Amavasai and Sashti from their sunrise tithi indices", () => {
  const amavasai = calculateTithiObservances([
    { index: 29, startJdUt1: 10, endJdUt1: 11 }
  ], 10, 10.5, { startJdUt1: 10.5, endJdUt1: 10.7 });
  assert.equal(amavasai.markers.amavasai.observed, true);

  const sashti = calculateTithiObservances([
    { index: 20, startJdUt1: 10, endJdUt1: 11 }
  ], 10, 10.5, { startJdUt1: 10.5, endJdUt1: 10.7 });
  assert.equal(sashti.markers.sashti.observed, true);
});

test("rejects invalid tithi coverage and solar boundaries", () => {
  assert.throws(() => calculateTithiObservances([], 10, 10.5), TypeError);
  assert.throws(() => calculateTithiObservances([{ index: 14, startJdUt1: 10.1, endJdUt1: 11 }], 10, 10.5), RangeError);
  assert.throws(() => calculateTithiObservances([{ index: 14, startJdUt1: 10, endJdUt1: 11 }], 10.5, 10), RangeError);
});


test("does not mark a Pradosham candidate when Trayodashi ends before the window starts", () => {
  const segments = [
    { index: 12, startJdUt1: 10, endJdUt1: 10.49 },
    { index: 13, startJdUt1: 10.49, endJdUt1: 11 }
  ];
  const result = calculateTithiObservances(segments, 10, 10.5, {
    startJdUt1: 10.5, endJdUt1: 10.7
  });
  assert.equal(result.markers.pradosham.candidate, false);
});


test("marks a Pradosham candidate when Trayodashi overlaps only part of the window", () => {
  const segments = [
    { index: 11, startJdUt1: 10, endJdUt1: 10.5 },
    { index: 12, startJdUt1: 10.5, endJdUt1: 10.55 },
    { index: 13, startJdUt1: 10.55, endJdUt1: 11 }
  ];
  const result = calculateTithiObservances(segments, 10, 10.5, {
    startJdUt1: 10.5, endJdUt1: 10.7
  });
  assert.equal(result.pradoshaTithiIndex, 13);
  assert.equal(result.markers.pradosham.candidate, true);
  assert.equal(result.markers.pradosham.requiresAdjacentDayComparison, true);
});
