// Independent reference comparison for experimental Drik diagnostics.
// This module compares only fields with compatible, explicitly normalized
// timestamps. It never treats missing values as passes or finalizes festivals.

const METRICS = ["tithi", "nakshatra", "yoga", "karana"];
const DAY_FIELDS = ["sunrise", "sunset", "moonrise", "moonset"];

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseInstant(value, label) {
  if (typeof value !== "string" || !/(Z|[+-]\d{2}:\d{2})$/.test(value)) {
    throw new TypeError(`${label} must be an ISO timestamp with an explicit UTC offset`);
  }
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) throw new TypeError(`${label} is not a valid timestamp`);
  return ms;
}

function compareInstant(reference, actual, toleranceMs, label) {
  if (!reference || !actual) {
    return { field: label, status: "not-comparable", reason: "reference or computed timestamp is missing" };
  }
  const referenceMs = parseInstant(reference, `${label} reference`);
  const actualMs = parseInstant(actual, `${label} computed`);
  const differenceMs = actualMs - referenceMs;
  return {
    field: label,
    status: Math.abs(differenceMs) <= toleranceMs ? "pass" : "fail",
    differenceMs,
    toleranceMs
  };
}

function compareElementMetric(metric, referenceItems, actualItems, toleranceMs) {
  if (!Array.isArray(referenceItems) || referenceItems.length === 0 ||
      !Array.isArray(actualItems) || actualItems.length === 0) {
    return [{
      field: `elements.${metric}`,
      status: "not-comparable",
      reason: "reference or computed intervals are missing"
    }];
  }

  const results = [];
  if (referenceItems.length !== actualItems.length) {
    results.push({
      field: `elements.${metric}.count`,
      status: "fail",
      expected: referenceItems.length,
      actual: actualItems.length
    });
  }

  const count = Math.min(referenceItems.length, actualItems.length);
  for (let index = 0; index < count; index++) {
    const reference = referenceItems[index];
    const actual = actualItems[index];
    const prefix = `elements.${metric}[${index}]`;
    if (reference.index === null || reference.index === undefined || actual.index === null || actual.index === undefined) {
      results.push({ field: `${prefix}.index`, status: "not-comparable", reason: "element index is missing" });
    } else {
      results.push({
        field: `${prefix}.index`,
        status: reference.index === actual.index ? "pass" : "fail",
        expected: reference.index,
        actual: actual.index
      });
    }
    results.push(compareInstant(reference.start?.normalized_iso, actual.start, toleranceMs, `${prefix}.start`));
    results.push(compareInstant(reference.end?.normalized_iso, actual.end, toleranceMs, `${prefix}.end`));
  }
  return results;
}

function computedSolarInstant(diagnostic, field) {
  if (field === "sunrise") return diagnostic.dayStart?.localTime ?? null;
  if (field === "sunset") return diagnostic.sunset?.localTime ?? null;
  if (field === "moonrise") return diagnostic.lunarEvents?.moonrise?.localTime ?? null;
  if (field === "moonset") return diagnostic.lunarEvents?.moonset?.localTime ?? null;
  return null;
}

export function compareDrikReferenceFixture(fixture, diagnostic, options = {}) {
  if (!isRecord(fixture) || !isRecord(diagnostic)) throw new TypeError("fixture and diagnostic objects are required");
  if (fixture.calculation_standard !== "drik" || diagnostic.standard !== "Drik Ganita") {
    throw new RangeError("only Drik reference fixtures may be compared with Drik diagnostics");
  }
  if (fixture.source?.permission?.private_test_use !== "permitted") {
    throw new Error("fixture is blocked: private reference-test permission is not explicitly permitted");
  }
  if (fixture.capture?.review_status !== "accepted") {
    throw new Error("fixture is blocked: reference fixture has not been accepted by an independent reviewer");
  }
  if (diagnostic.status !== "experimental-diagnostic-not-production-calendar-data") {
    throw new Error("computed input is not the expected experimental Drik diagnostic");
  }
  if (fixture.place_and_day?.local_date !== diagnostic.date) {
    throw new RangeError("fixture and diagnostic local dates do not match");
  }
  if (fixture.place_and_day?.timezone !== diagnostic.location?.timeZone) {
    throw new RangeError("fixture and diagnostic time zones do not match");
  }
  if (fixture.place_and_day?.sunrise_convention !== diagnostic.sunriseConvention) {
    throw new RangeError("fixture and diagnostic sunrise conventions do not match");
  }

  const toleranceMs = options.toleranceMs ?? 1000;
  if (!Number.isFinite(toleranceMs) || toleranceMs < 0) {
    throw new RangeError("toleranceMs must be a non-negative finite number");
  }

  const results = [];
  for (const metric of METRICS) {
    results.push(...compareElementMetric(
      metric,
      fixture.elements?.[metric],
      diagnostic.segments?.[metric],
      toleranceMs
    ));
  }

  for (const field of DAY_FIELDS) {
    const reference = fixture.daily_values?.[field]?.normalized_iso ?? null;
    const actual = computedSolarInstant(diagnostic, field);
    results.push(compareInstant(reference, actual, toleranceMs, `daily_values.${field}`));
  }

  const counts = results.reduce((total, item) => {
    total[item.status] = (total[item.status] ?? 0) + 1;
    return total;
  }, {});
  return {
    status: "experimental-reference-comparison-not-production-approval",
    fixtureId: fixture.fixture_id,
    calculationStandard: "drik",
    toleranceMs,
    summary: {
      passed: counts.pass ?? 0,
      failed: counts.fail ?? 0,
      notComparable: counts["not-comparable"] ?? 0,
      total: results.length
    },
    results
  };
}
