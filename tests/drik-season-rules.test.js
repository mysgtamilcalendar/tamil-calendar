import test from "node:test";
import assert from "node:assert/strict";
import { rituForSolarSign, ayanaForSolarSign } from "../src/astro/drik-lunar-month.js";

test("Ritu mapping follows the six traditional two-solar-sign pairs", () => {
  assert.deepEqual(
    Array.from({ length: 12 }, (_, sign) => rituForSolarSign(sign)),
    [
      "Vasanta", "Grishma", "Grishma", "Varsha", "Varsha", "Sharad",
      "Sharad", "Hemanta", "Hemanta", "Shishira", "Shishira", "Vasanta"
    ]
  );
});

test("Ayana spans Makara through Mithuna and Karka through Dhanu", () => {
  assert.deepEqual(
    Array.from({ length: 12 }, (_, sign) => ayanaForSolarSign(sign)),
    [
      "Uttarayana", "Uttarayana", "Uttarayana", "Dakshinayana",
      "Dakshinayana", "Dakshinayana", "Dakshinayana", "Dakshinayana",
      "Dakshinayana", "Uttarayana", "Uttarayana", "Uttarayana"
    ]
  );
});

test("solar sign helpers reject invalid indices", () => {
  assert.throws(() => rituForSolarSign(-1), RangeError);
  assert.throws(() => ayanaForSolarSign(12), RangeError);
});
