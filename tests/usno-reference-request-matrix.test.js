import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { LOCATIONS } from "../src/data/locations.js";

const matrixUrl = new URL("./fixtures/usno-sunrise-reference-request-matrix.json", import.meta.url);
const matrix = JSON.parse(await readFile(matrixUrl, "utf8"));

test("USNO reference request matrix covers all application locations", () => {
  assert.equal(matrix.endpoint, "https://aa.usno.navy.mil/api/rstt/oneday");
  assert.equal(matrix.timeZoneHours, 8);
  assert.equal(matrix.locations.length, LOCATIONS.length);
  assert.equal(matrix.locations.length, 17);
  assert.equal(matrix.dates.length, 4);

  const matrixIds = new Set(matrix.locations.map(({ id }) => id));
  assert.equal(matrixIds.size, LOCATIONS.length, "duplicate location IDs in matrix");

  for (const entry of matrix.locations) {
    const configured = LOCATIONS.find(({ id }) => id === entry.id);
    assert.ok(configured, `unknown location id: ${entry.id}`);
    assert.equal(entry.latitude, configured.latitude, `${entry.id} latitude`);
    assert.equal(entry.longitude, configured.longitude, `${entry.id} longitude`);
    assert.equal(entry.timeZone, configured.timeZone, `${entry.id} IANA timezone`);
    assert.equal(entry.coordinateStatus, "provisional");
  }

  for (const configured of LOCATIONS) {
    assert.ok(matrixIds.has(configured.id), `missing location from matrix: ${configured.id}`);
  }
  assert.ok(matrix.dates.includes("2024-02-29"), "leap-day sample is required");
});
