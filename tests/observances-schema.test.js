import test from "node:test";
import assert from "node:assert/strict";
import dataset from "../data/observances.json" with { type: "json" };
import { validateObservanceDataset } from "../src/data/observances.js";

test("empty staging observance dataset is valid and contains no invented dates", () => {
  assert.deepEqual(validateObservanceDataset(dataset), { valid: true, errors: [] });
  assert.equal(dataset.events.length, 0);
});

test("accepts a sourced Malaysia public holiday with explicit jurisdiction", () => {
  const result = validateObservanceDataset({
    schemaVersion: 1,
    status: "review",
    events: [{
      id: "my-penang-example",
      nameEn: "Example State Holiday",
      nameTa: "உதாரண மாநில விடுமுறை",
      eventType: "public_holiday",
      country: "MY",
      jurisdictions: ["Penang"],
      localDate: "2027-01-01",
      dateRule: "Official state gazette date",
      validationStatus: "provisional",
      source: {
        title: "Official state holiday schedule",
        publisher: "State Government",
        url: "https://example.gov.my/holidays",
        retrievedAt: "2026-12-21",
        reuseStatus: "not-cleared"
      }
    }]
  });
  assert.equal(result.valid, true, result.errors.join("; "));
});

test("religious observances require an explicit trigger and day assignment", () => {
  const result = validateObservanceDataset({
    schemaVersion: 1,
    status: "review",
    events: [{
      id: "sg-example-vratham",
      nameEn: "Example Vratham",
      nameTa: "உதாரண விரதம்",
      eventType: "vratham",
      country: "SG",
      jurisdictions: ["Singapore"],
      localDate: "2027-02-10",
      dateRule: "Sunrise tithi rule",
      trigger: { kind: "Tithi", dayAssignment: "Tithi present at local sunrise" },
      validationStatus: "pending",
      source: {
        title: "Reference almanac",
        publisher: "Independent source",
        url: "https://example.org/almanac",
        retrievedAt: "2026-12-21",
        reuseStatus: "not-cleared"
      }
    }]
  });
  assert.equal(result.valid, true, result.errors.join("; "));
});

test("rejects duplicate IDs, invalid jurisdictions and unverified publication reuse", () => {
  const base = {
    nameEn: "Example",
    nameTa: "உதாரணம்",
    eventType: "public_holiday",
    country: "MY",
    jurisdictions: ["Singapore"],
    localDate: "2027-02-30",
    dateRule: "Official notice",
    validationStatus: "verified",
    source: {
      title: "Source",
      publisher: "Authority",
      url: "https://example.gov.my",
      retrievedAt: "2026-12-21",
      reuseStatus: "not-cleared"
    }
  };
  const result = validateObservanceDataset({
    schemaVersion: 1,
    status: "review",
    events: [{ ...base, id: "same" }, { ...base, id: "same" }]
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes("id must be unique")));
  assert.ok(result.errors.some(error => error.includes("unknown Malaysian jurisdiction")));
  assert.ok(result.errors.some(error => error.includes("valid YYYY-MM-DD")));
  assert.ok(result.errors.some(error => error.includes("reuse is not cleared")));
});
