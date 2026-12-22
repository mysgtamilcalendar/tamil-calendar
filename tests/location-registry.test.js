import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LOCATIONS, getLocation } from "../src/data/locations.js";

const dataDir = new URL("../data/", import.meta.url);
const expectedTimeZones = {
  perlis: "Asia/Kuala_Lumpur",
  kedah: "Asia/Kuala_Lumpur",
  penang: "Asia/Kuala_Lumpur",
  perak: "Asia/Kuala_Lumpur",
  selangor: "Asia/Kuala_Lumpur",
  kl: "Asia/Kuala_Lumpur",
  putrajaya: "Asia/Kuala_Lumpur",
  negeri: "Asia/Kuala_Lumpur",
  melaka: "Asia/Kuala_Lumpur",
  johor: "Asia/Kuala_Lumpur",
  pahang: "Asia/Kuala_Lumpur",
  terengganu: "Asia/Kuala_Lumpur",
  kelantan: "Asia/Kuala_Lumpur",
  labuan: "Asia/Kuching",
  sabah: "Asia/Kuching",
  sarawak: "Asia/Kuching",
  singapore: "Asia/Singapore"
};

test("location registry covers every supported Malaysia and Singapore region exactly once", () => {
  assert.deepEqual([...LOCATIONS].map(item => item.id).sort(), Object.keys(expectedTimeZones).sort());
  assert.equal(new Set(LOCATIONS.map(item => item.id)).size, LOCATIONS.length);
});

for (const [id, timeZone] of Object.entries(expectedTimeZones)) {
  test(`location ${id} has valid coordinates and the expected IANA time zone`, () => {
    const location = getLocation(id);
    assert.ok(location, `missing location ${id}`);
    assert.ok(Number.isFinite(location.latitude) && location.latitude >= -90 && location.latitude <= 90);
    assert.ok(Number.isFinite(location.longitude) && location.longitude >= -180 && location.longitude <= 180);
    assert.equal(location.timeZone, timeZone);
    assert.equal(location.coordinateStatus, "provisional");
    assert.doesNotThrow(() => new Intl.DateTimeFormat("en", { timeZone: location.timeZone }));
  });
}

test("each regional dataset uses the same reference coordinates and time zone as its registry entry", () => {
  for (const location of LOCATIONS) {
    const dataset = JSON.parse(readFileSync(new URL(`panchang_${location.id}.json`, dataDir), "utf8"));
    const records = Object.values(dataset);
    assert.ok(records.length > 0, `empty dataset for ${location.id}`);
    for (const day of records) {
      assert.equal(day.location.lat, location.latitude, `latitude mismatch for ${location.id} on ${day.date}`);
      assert.equal(day.location.lon, location.longitude, `longitude mismatch for ${location.id} on ${day.date}`);
      assert.equal(day.location.tz, location.timeZone, `timezone mismatch for ${location.id} on ${day.date}`);
    }
  }
});

test("unknown location identifiers return null rather than a guessed region", () => {
  assert.equal(getLocation("not-a-real-region"), null);
});

test("live birth-chart coordinates match the shared location registry", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const match = html.match(/var STATE_COORDS=(\{[^;]+\});/);
  assert.ok(match, "live STATE_COORDS must be present");
  const liveCoordinates = JSON.parse(match[1].replace(/([a-zA-Z_][a-zA-Z0-9_]*):/g, '"$1":'));
  const liveIdByRegistryId = { negeri: "ns" };
  for (const location of LOCATIONS) {
    const liveId = liveIdByRegistryId[location.id] || location.id;
    assert.ok(liveCoordinates[liveId], "missing live coordinates for " + location.id + " (live key: " + liveId + ")");
    assert.equal(liveCoordinates[liveId][0], location.latitude, "latitude mismatch for " + location.id);
    assert.equal(liveCoordinates[liveId][1], location.longitude, "longitude mismatch for " + location.id);
  }
});
