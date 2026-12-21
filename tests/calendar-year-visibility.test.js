import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const match = html.match(/function calendarMaxYear\(\)\s*\{[^}]+\}/);
assert.ok(match, "calendarMaxYear() must exist in the live calendar");

function maxYearAt(isoDate) {
  const fixed = new Date(isoDate + "T12:00:00");
  class FixedDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [fixed.getTime()]));
    }
  }
  return vm.runInNewContext(match[0] + "; calendarMaxYear();", { Date: FixedDate });
}

test("calendar shows only the current year from January through October", () => {
  for (const month of ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]) {
    assert.equal(maxYearAt(`2026-${month}-15`), 2026, `month ${month}`);
  }
});

test("calendar reveals the following year from November through December", () => {
  assert.equal(maxYearAt("2026-11-01"), 2027);
  assert.equal(maxYearAt("2026-12-31"), 2027);
});

test("calendar year visibility rolls forward correctly in the next year", () => {
  assert.equal(maxYearAt("2027-01-01"), 2027);
  assert.equal(maxYearAt("2027-10-31"), 2027);
  assert.equal(maxYearAt("2027-11-01"), 2028);
});


test("calendar never exposes years beyond the supported 2100 limit", () => {
  assert.equal(maxYearAt("2100-10-31"), 2100);
  assert.equal(maxYearAt("2100-11-01"), 2100);
  assert.equal(maxYearAt("2101-01-01"), 2100);
  assert.equal(maxYearAt("2101-11-01"), 2100);
});
