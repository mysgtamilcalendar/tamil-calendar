import test from "node:test";
import assert from "node:assert/strict";
import initSwe3 from "swe3wasm";
import { calculateMoonEvents } from "../src/astro/moon-events.js";
import { LOCATIONS } from "../src/data/locations.js";

test("Moon rise/set calculations return correctly zoned events for Kuala Lumpur and Singapore", async () => {
  const swe = await initSwe3();
  const locations = ["kl", "singapore"].map(id => LOCATIONS.find(item => item.id === id));
  for (const location of locations) {
    const result = calculateMoonEvents(swe, "2026-12-20", location);
    assert.equal(result.date, "2026-12-20");
    assert.equal(result.timeScale, "UT1");
    assert.equal(result.convention, "apparent upper limb with atmospheric refraction");
    for (const key of ["moonrise", "moonset"]) {
      const event = result[key];
      if (event) {
        assert.equal(event.localDate, "2026-12-20");
        assert.match(event.localDateTime, /^2026-12-20T\\d{2}:\\d{2}:\\d{2}\\+08:00$/);
        assert.match(event.utc, /^2026-12-\d{2}T/);
        assert.ok(Number.isFinite(event.jdUt1));
      }
    }
    assert.ok(result.moonrise || result.moonset, "at least one lunar event should be available");
  }
});

test("Moon rise/set calculation rejects invalid inputs", async () => {
  const swe = await initSwe3();
  const kl = LOCATIONS.find(item => item.id === "kl");
  assert.throws(() => calculateMoonEvents(swe, "2026-02-30", kl), /valid Gregorian/);
  assert.throws(() => calculateMoonEvents(swe, "2026-12-20", { ...kl, latitude: 91 }), /latitude/);
  assert.throws(() => calculateMoonEvents(swe, "2026-12-20", { ...kl, timeZone: "Not/AZone" }));
  assert.throws(() => calculateMoonEvents(swe, "2026-12-20", kl, { pressureHpa: -1 }), /pressureHpa/);
});
