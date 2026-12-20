import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const match = html.match(/function birthPlaceState\(placeKey\)\{[\s\S]*?\n\}/);
assert.ok(match, "birthPlaceState() must exist");

const STN = {
  penang: ["Penang", "பெனாங்கு"],
  kedah: ["Kedah", "கெடா"],
  johor: ["Johor", "ஜோகோர்"],
  singapore: ["Singapore", "சிங்கப்பூர்"]
};
const BIRTH_PLACES = {
  george_town: ["George Town, Penang", ""],
  bukit_mertajam: ["Bukit Mertajam, Penang", ""],
  alor_setar: ["Alor Setar, Kedah", ""],
  johor_bahru: ["Johor Bahru, Johor", ""],
  singapore: ["Singapore", ""]
};

function resolve(placeKey, selected = "penang") {
  return vm.runInNewContext(match[0] + "; birthPlaceState(" + JSON.stringify(placeKey) + ");", {
    STN, BIRTH_PLACES,
    $: () => ({ value: selected })
  });
}

test("birth place resolves to its own region, not the calendar location", () => {
  assert.equal(resolve("alor_setar", "penang"), "kedah");
  assert.equal(resolve("johor_bahru", "penang"), "johor");
  assert.equal(resolve("george_town", "singapore"), "penang");
});

test("Singapore birth place resolves independently", () => {
  assert.equal(resolve("singapore", "penang"), "singapore");
});

test("unknown birth place falls back to selected calendar location", () => {
  assert.equal(resolve("unknown", "kedah"), "kedah");
});
