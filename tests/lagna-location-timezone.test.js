import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
function extractFunction(name, nextName) {
  const start = html.indexOf("function " + name + "(");
  const end = html.indexOf("\nfunction " + nextName + "(", start);
  assert.ok(start >= 0 && end > start, name + "() must exist");
  return html.slice(start, end);
}
const lagnaSource = extractFunction("lagnaLongitude", "lagnaFrom");
const timeSource = extractFunction("birthWallTimeToUtc", "getPanch");
const coords = {
  penang: [5.3655, 100.4602],
  singapore: [1.3521, 103.8198],
  sabah: [5.2831, 116.0],
  sarawak: [1.5533, 110.3592]
};
function calculate(date, time, location) {
  const context = {
    STATE_COORDS: coords,
    birthWallTimeToUtc: vm.runInNewContext("(" + timeSource + ")"),
    $: () => ({ value: location || "penang" })
  };
  return vm.runInNewContext("(" + lagnaSource + ")(date,time,location)", {
    ...context, date, time, location
  });
}

test("Lagna uses the selected calendar location coordinates", () => {
  const date = new Date(2026, 11, 20);
  const penang = calculate(date, "12:00", "penang");
  const singapore = calculate(date, "12:00", "singapore");
  assert.notEqual(penang, singapore);
});

test("Lagna uses historical Malaysia time-zone rules", () => {
  const date = new Date(1980, 0, 1);
  const malaysia = calculate(date, "12:00", "penang");
  const singapore = calculate(date, "12:00", "singapore");
  assert.notEqual(malaysia, singapore);
});

test("Lagna defaults to the selected location and rejects invalid local times", () => {
  const date = new Date(2026, 11, 20);
  const selected = calculate(date, "12:00", "penang");
  const defaulted = calculate(date, "12:00", "");
  assert.equal(selected, defaulted);
  assert.equal(calculate(date, "25:70", "penang"), null);
});

test("Lagna rejects an unknown location instead of silently using Penang coordinates", () => {
  const date = new Date(2026, 11, 20);
  assert.equal(calculate(date, "12:00", "unknown-location"), null);
});

const birthZoneSource = extractFunction("birthPlaceTimeZone", "birthWallTimeToUtc");
function birthZone(location) {
  return vm.runInNewContext("(" + birthZoneSource + ")(\"place\")", {
    BIRTH_PLACES: { place: ["Example", "உதாரணம்"] },
    birthPlaceState: () => location,
    $: () => ({ value: location })
  });
}

test("Birth-place timezone uses Asia/Kuching for Labuan, Sabah and Sarawak", () => {
  for (const location of ["labuan", "sabah", "sarawak"]) {
    assert.equal(birthZone(location), "Asia/Kuching");
  }
});

test("Birth-place timezone keeps Peninsular Malaysia and Singapore zones distinct", () => {
  assert.equal(birthZone("penang"), "Asia/Kuala_Lumpur");
  assert.equal(birthZone("singapore"), "Asia/Singapore");
});

test("Every configured birth place resolves to a supported region and IANA timezone", () => {
  const stnStart = html.indexOf("var STN=");
  const placesStart = html.indexOf("var BIRTH_PLACES=");
  const placesEnd = html.indexOf("\n\nvar RAS=", placesStart);
  assert.ok(stnStart >= 0 && placesStart > stnStart && placesEnd > placesStart);
  const declarations = html.slice(stnStart, placesEnd);
  const context = {};
  vm.runInNewContext(declarations, context);
  const stateFn = vm.runInNewContext("(" + extractFunction("birthPlaceState", "birthPlaceTimeZone") + ")", context);
  context.birthPlaceState = stateFn;
  const zoneFn = vm.runInNewContext("(" + extractFunction("birthPlaceTimeZone", "birthWallTimeToUtc") + ")", context);
  const expectedZones = {
    perlis: "Asia/Kuala_Lumpur", kedah: "Asia/Kuala_Lumpur",
    penang: "Asia/Kuala_Lumpur", perak: "Asia/Kuala_Lumpur",
    selangor: "Asia/Kuala_Lumpur", kl: "Asia/Kuala_Lumpur",
    putrajaya: "Asia/Kuala_Lumpur", ns: "Asia/Kuala_Lumpur",
    melaka: "Asia/Kuala_Lumpur", johor: "Asia/Kuala_Lumpur",
    pahang: "Asia/Kuala_Lumpur", terengganu: "Asia/Kuala_Lumpur",
    kelantan: "Asia/Kuala_Lumpur", labuan: "Asia/Kuching",
    sabah: "Asia/Kuching", sarawak: "Asia/Kuching",
    singapore: "Asia/Singapore"
  };
  for (const placeKey of Object.keys(context.BIRTH_PLACES)) {
    const state = stateFn(placeKey);
    assert.ok(expectedZones[state], placeKey + " must resolve to a supported state");
    assert.equal(zoneFn(placeKey), expectedZones[state], placeKey + " must use its region's IANA timezone");
  }
});
