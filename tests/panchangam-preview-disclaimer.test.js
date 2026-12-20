import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("calendar summary identifies Panchangam values as approximate", () => {
  assert.match(html, /Approximate preview only: these Panchangam values use simplified calculations/);
  assert.match(html, /not verified Drik Ganita or Traditional Vakya results/);
});

test("dedicated Panchang tab identifies unverified calculations", () => {
  const marker = "try{var p3=getPanch(sel)";
  const start = html.indexOf(marker);
  assert.notEqual(start, -1, "Panchang tab renderer must exist");
  const section = html.slice(start, start + 1800);
  assert.match(section, /Approximate preview only/);
  assert.match(section, /not verified Drik Ganita or Traditional Vakya calculations/);
  assert.match(section, /selected location coordinates/);
});

test("production Panchangam is not falsely described as Swiss Ephemeris output", () => {
  const marker = "function getPanch(d,placeKey,birthTime)";
  const start = html.indexOf(marker);
  assert.notEqual(start, -1, "current Panchangam calculation must exist");
  const functionBody = html.slice(start, html.indexOf("\nfunction ", start + marker.length));
  assert.match(functionBody, /var L0=/, "current live implementation remains the simplified solar/lunar calculation");
  assert.doesNotMatch(functionBody, /swe3wasm|Swiss Ephemeris/);
});
