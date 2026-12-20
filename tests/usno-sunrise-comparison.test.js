import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import initSwe3 from "swe3wasm";
import { LOCATIONS } from "../src/data/locations.js";
import { calculateSolarEvents } from "../src/astro/sunrise.js";

const fixture = JSON.parse(await readFile(new URL("./fixtures/usno-sunrise-reference-samples.json", import.meta.url), "utf8"));

function minuteOfDay(value) {
  const match = /^(\\d{2}):(\\d{2})(?::\\d{2})?$/.exec(value);
  assert.ok(match, `unexpected clock value: ${value}`);
  return Number(match[1]) * 60 + Number(match[2]);
}

function circularMinuteDifference(a, b) {
  const delta = Math.abs(a - b);
  return Math.min(delta, 1440 - delta);
}

test("Swiss Ephemeris upper-limb events are compared with provisional USNO samples", async () => {
  assert.equal(fixture.records.length, 16);
  assert.equal(fixture.status, "provisional-unreviewed; not release fixtures");
  const swe = await initSwe3();
  const failures = [];

  for (const sample of fixture.records) {
    const location = LOCATIONS.find((item) => item.id === sample.locationId);
    assert.ok(location, `missing app location ${sample.locationId}`);
    assert.equal(location.latitude, sample.latitude);
    assert.equal(location.longitude, sample.longitude);
    assert.equal(location.timeZone, sample.timeZone);

    const result = calculateSolarEvents(swe, sample.date, {
      latitude: sample.latitude,
      longitude: sample.longitude,
      elevationMeters: fixture.elevationMeters,
      timeZone: sample.timeZone
    });
    const actual = result.astronomicalUpperLimb;
    for (const event of ["sunrise", "sunset"]) {
      const expectedTime = sample[event];
      const actualTime = actual[event]?.localTime;
      const actualDate = actual[event]?.localDate;
      assert.ok(actualTime, `${sample.locationId} ${sample.date} missing app ${event}`);
      assert.equal(actualDate, sample.date, `${sample.locationId} ${sample.date} ${event} local date`);
      const difference = circularMinuteDifference(minuteOfDay(actualTime), minuteOfDay(expectedTime));
      if (difference > fixture.toleranceMinutes) {
        failures.push(`${sample.locationId} ${sample.date} ${event}: app ${actualTime}, USNO ${expectedTime}, difference ${difference} min`);
      }
    }
  }

  assert.deepEqual(failures, [], failures.join("\\n"));
});
