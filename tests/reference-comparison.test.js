import test from "node:test";
import assert from "node:assert/strict";
import { compareDrikReferenceFixture } from "../src/astro/reference-comparison.js";

const instant = "2026-12-20T00:00:00Z";
const later = "2026-12-20T01:00:00Z";

function interval(index, start = instant, end = later) {
  return {
    index,
    start: { normalized_iso: start },
    end: { normalized_iso: end }
  };
}

function fixture() {
  return {
    fixture_id: "synthetic-test-only",
    calculation_standard: "drik",
    source: { permission: { private_test_use: "permitted" } },
    capture: { review_status: "accepted" },
    place_and_day: {
      local_date: "2026-12-20",
      timezone: "Asia/Kuala_Lumpur",
      sunrise_convention: "hinduMiddleLimb"
    },
    elements: {
      tithi: [interval(14)],
      nakshatra: [interval(7)],
      yoga: [interval(10)],
      karana: [interval(28)]
    },
    daily_values: {
      sunrise: { normalized_iso: instant },
      sunset: { normalized_iso: later },
      moonrise: { normalized_iso: instant },
      moonset: { normalized_iso: later }
    }
  };
}

function diagnostic() {
  const segment = (index) => ({
    index,
    start: instant,
    end: later
  });
  return {
    standard: "Drik Ganita",
    status: "experimental-diagnostic-not-production-calendar-data",
    date: "2026-12-20",
    location: { timeZone: "Asia/Kuala_Lumpur" },
    sunriseConvention: "hinduMiddleLimb",
    dayStart: { utc: instant },
    sunset: { utc: later },
    lunarEvents: {
      moonrise: { utc: instant },
      moonset: { utc: later }
    },
    segments: {
      tithi: [segment(14)],
      nakshatra: [segment(7)],
      yoga: [segment(10)],
      karana: [segment(28)]
    }
  };
}

test("compares only permission-cleared, accepted Drik fixtures", () => {
  const result = compareDrikReferenceFixture(fixture(), diagnostic());
  assert.equal(result.status, "experimental-reference-comparison-not-production-approval");
  assert.equal(result.summary.failed, 0);
  assert.equal(result.summary.notComparable, 0);
  assert.equal(result.summary.passed, 16);
});

test("reports a metric index mismatch as a failure", () => {
  const computed = diagnostic();
  computed.segments.tithi[0].index = 13;
  const result = compareDrikReferenceFixture(fixture(), computed);
  assert.equal(result.results.find(item => item.field === "elements.tithi[0].index").status, "fail");
  assert.equal(result.summary.failed, 1);
});

test("reports missing reference fields as not comparable, not as passes", () => {
  const reference = fixture();
  reference.daily_values.moonrise = null;
  const result = compareDrikReferenceFixture(reference, diagnostic());
  assert.equal(result.results.find(item => item.field === "daily_values.moonrise").status, "not-comparable");
  assert.equal(result.summary.notComparable, 1);
});

test("blocks fixtures without explicit private-test permission", () => {
  const reference = fixture();
  reference.source.permission.private_test_use = "unknown";
  assert.throws(() => compareDrikReferenceFixture(reference, diagnostic()), /permission is not explicitly permitted/);
});

test("blocks fixtures not independently accepted", () => {
  const reference = fixture();
  reference.capture.review_status = "transcribed";
  assert.throws(() => compareDrikReferenceFixture(reference, diagnostic()), /not been accepted/);
});

test("rejects cross-standard comparisons and mismatched city-day conventions", () => {
  const reference = fixture();
  reference.calculation_standard = "vakya";
  assert.throws(() => compareDrikReferenceFixture(reference, diagnostic()), /only Drik/);

  const drikFixture = fixture();
  drikFixture.place_and_day.timezone = "Asia/Singapore";
  assert.throws(() => compareDrikReferenceFixture(drikFixture, diagnostic()), /time zones do not match/);
});

test("requires offset-qualified timestamps and a valid tolerance", () => {
  const reference = fixture();
  reference.elements.tithi[0].start.normalized_iso = "2026-12-20T08:00:00";
  assert.throws(() => compareDrikReferenceFixture(reference, diagnostic()), /explicit UTC offset/);
  assert.throws(() => compareDrikReferenceFixture(fixture(), diagnostic(), { toleranceMs: -1 }), /non-negative/);
});


test("honors the timestamp tolerance and reports differences outside it", () => {
  const reference = fixture();
  reference.daily_values.sunrise.normalized_iso = "2026-12-20T00:00:00Z";
  const computed = diagnostic();
  computed.dayStart.utc = "2026-12-20T00:00:00.500Z";
  const within = compareDrikReferenceFixture(reference, computed, { toleranceMs: 500 });
  assert.equal(within.results.find(item => item.field === "daily_values.sunrise").status, "pass");

  computed.dayStart.utc = "2026-12-20T00:00:00.501Z";
  const outside = compareDrikReferenceFixture(reference, computed, { toleranceMs: 500 });
  assert.equal(outside.results.find(item => item.field === "daily_values.sunrise").status, "fail");
});

test("does not silently pass interval-count mismatches", () => {
  const computed = diagnostic();
  computed.segments.tithi.push({ index: 15, start: later, end: "2026-12-20T02:00:00Z" });
  const result = compareDrikReferenceFixture(fixture(), computed);
  assert.equal(result.results.find(item => item.field === "elements.tithi.count").status, "fail");
  assert.equal(result.summary.failed, 1);
});

test("reports absent computed events and empty element intervals as not comparable", () => {
  const computed = diagnostic();
  computed.lunarEvents.moonset = null;
  computed.segments.yoga = [];
  const result = compareDrikReferenceFixture(fixture(), computed);
  assert.equal(result.results.find(item => item.field === "daily_values.moonset").status, "not-comparable");
  assert.equal(result.results.find(item => item.field === "elements.yoga").status, "not-comparable");
  assert.equal(result.summary.notComparable, 2);
});

test("rejects date and sunrise-convention mismatches", () => {
  const wrongDate = fixture();
  wrongDate.place_and_day.local_date = "2026-12-21";
  assert.throws(() => compareDrikReferenceFixture(wrongDate, diagnostic()), /local dates do not match/);

  const wrongConvention = fixture();
  wrongConvention.place_and_day.sunrise_convention = "apparentUpperLimb";
  assert.throws(() => compareDrikReferenceFixture(wrongConvention, diagnostic()), /sunrise conventions do not match/);
});

test("marks missing element indices as not comparable", () => {
  const reference = fixture();
  reference.elements.karana[0].index = null;
  const result = compareDrikReferenceFixture(reference, diagnostic());
  assert.equal(result.results.find(item => item.field === "elements.karana[0].index").status, "not-comparable");
  assert.equal(result.summary.notComparable, 1);
});
