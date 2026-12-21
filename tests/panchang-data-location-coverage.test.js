import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { LOCATIONS } from "../src/data/locations.js";

const fileByLocation = {
  johor: "johor", kedah: "kedah", kelantan: "kelantan", kl: "kl",
  labuan: "labuan", melaka: "melaka", negeri: "negeri", pahang: "pahang",
  penang: "penang", perak: "perak", perlis: "perlis", putrajaya: "putrajaya",
  sabah: "sabah", sarawak: "sarawak", selangor: "selangor",
  singapore: "singapore", terengganu: "terengganu"
};
const expectedDates = Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`);

test("all 17 location Panchangam files cover every day of December 2026 and match the location registry", async () => {
  assert.equal(Object.keys(fileByLocation).length, 17);
  assert.equal(LOCATIONS.length, 17);

  for (const location of LOCATIONS) {
    const slug = fileByLocation[location.id];
    assert.ok(slug, `missing Panchangam file mapping for ${location.id}`);
    const url = new URL(`../data/panchang_${slug}.json`, import.meta.url);
    const data = JSON.parse(await readFile(url, "utf8"));
    assert.deepEqual(Object.keys(data).sort(), expectedDates, `${location.id} date coverage`);

    for (const date of expectedDates) {
      const record = data[date];
      assert.equal(record.date, date, `${location.id} record date ${date}`);
      assert.equal(record.location.name, location.nameEn, `${location.id} location name`);
      assert.equal(record.location.lat, location.latitude, `${location.id} latitude`);
      assert.equal(record.location.lon, location.longitude, `${location.id} longitude`);
      assert.equal(record.location.tz, location.timeZone, `${location.id} timezone`);
      assert.ok(record.sunrise && record.sunset, `${location.id} sunrise/sunset on ${date}`);
    }
  }
});
