import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dataDir = new URL("../data/", import.meta.url);
const regions = [
  ["johor", "Asia/Kuala_Lumpur"],
  ["kedah", "Asia/Kuala_Lumpur"],
  ["kelantan", "Asia/Kuala_Lumpur"],
  ["kl", "Asia/Kuala_Lumpur"],
  ["labuan", "Asia/Kuching"],
  ["melaka", "Asia/Kuala_Lumpur"],
  ["negeri", "Asia/Kuala_Lumpur"],
  ["pahang", "Asia/Kuala_Lumpur"],
  ["penang", "Asia/Kuala_Lumpur"],
  ["perak", "Asia/Kuala_Lumpur"],
  ["perlis", "Asia/Kuala_Lumpur"],
  ["putrajaya", "Asia/Kuala_Lumpur"],
  ["sabah", "Asia/Kuching"],
  ["sarawak", "Asia/Kuching"],
  ["selangor", "Asia/Kuala_Lumpur"],
  ["singapore", "Asia/Singapore"],
  ["terengganu", "Asia/Kuala_Lumpur"]
];

const requiredFields = [
  "date", "location", "sunrise", "sunset", "moonrise", "moonset",
  "vara", "paksha", "tithi", "nakshatra", "yoga", "karana"
];
const intervalFields = ["tithi", "nakshatra", "yoga", "karana"];
const requiredEventFields = ["sunrise", "sunset"];
const optionalEventFields = ["moonrise", "moonset"];

for (const [region, expectedTimezone] of regions) {
  test(`regional dataset ${region} has consistent dates, location and Panchangam structure`, () => {
    const path = fileURLToPath(new URL(`panchang_${region}.json`, dataDir));
    const dataset = JSON.parse(readFileSync(path, "utf8"));
    const dates = Object.keys(dataset).sort();

    assert.ok(dates.length > 0, "dataset must not be empty");
    for (const date of dates) {
      const day = dataset[date];
      assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(day.date, date, "date key and record date must match");
      assert.ok(day.location && Number.isFinite(day.location.lat) && Number.isFinite(day.location.lon));
      assert.ok(day.location.lat >= -90 && day.location.lat <= 90);
      assert.ok(day.location.lon >= -180 && day.location.lon <= 180);
      assert.equal(day.location.tz, expectedTimezone);

      for (const field of requiredFields) {
        assert.ok(Object.hasOwn(day, field), `missing ${field} on ${date}`);
      }
      for (const field of requiredEventFields) {
        assert.ok(Number.isFinite(Date.parse(day[field])), `invalid ${field} timestamp on ${date}`);
        assert.match(day[field], /(?:Z|[+-]\\d{2}:\\d{2})$/, `${field} must include a timezone offset`);
      }
      for (const field of optionalEventFields) {
        if (day[field] === null) continue;
        assert.ok(Number.isFinite(Date.parse(day[field])), `invalid ${field} timestamp on ${date}`);
        assert.match(day[field], /(?:Z|[+-]\\d{2}:\\d{2})$/, `${field} must include a timezone offset`);
      }
      for (const field of intervalFields) {
        assert.ok(Array.isArray(day[field]) && day[field].length > 0, `${field} must contain intervals on ${date}`);
        for (const interval of day[field]) {
          assert.ok(Number.isInteger(interval.number), `${field} interval must have an integer index`);
          assert.ok(Number.isFinite(Date.parse(interval.start)), `invalid ${field} start`);
          assert.ok(Number.isFinite(Date.parse(interval.end)), `invalid ${field} end`);
        }
      }
    }
  });
}
