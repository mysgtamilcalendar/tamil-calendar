import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("live Panchangam clearly identifies the current calculations as approximate in English and Tamil", () => {
  assert.match(html, /Approximate preview only/i);
  assert.match(html, /not verified Drik Ganita or Traditional Vakya results/i);
  assert.match(html, /தோராயமான முன்னோட்டம் மட்டுமே/);
  assert.match(html, /சரிபார்க்கப்பட்ட திருக் கணிதம் அல்லது பாரம்பரிய வாக்கிய முடிவுகள் அல்ல/);
});

test("live Panchangam warns that sunrise and daily timings are not yet location-derived", () => {
  assert.match(html, /Sunrise and daily timings are not yet calculated from the selected location coordinates/i);
  assert.match(html, /தேர்ந்தெடுத்த இடத்தின் அட்சரேகை\/தீர்க்கரேகையை வைத்து இன்னும் கணக்கிடப்படவில்லை/);
});

test("Muhurtham date listings are not presented as exact ceremony times", () => {
  assert.match(html, /This is a date listing, not an exact ceremony time/i);
  assert.match(html, /சரியான திருமண நேரம் அல்ல/);
});

test("Muhurtham guidance uses Malaysia and Singapore without naming an individual state", () => {
  assert.match(html, /Verify the time for Malaysia or Singapore with the local Panchangam or temple before confirming the wedding\./);
  assert.doesNotMatch(html, /Verify the time for Penang\/Malaysia or Singapore/);
});

test("unpublished annual Muhurtham schedules are not guessed from another year", () => {
  assert.match(html, /The calendar will not guess or repeat dates from another year/i);
  assert.match(html, /வேறு ஆண்டின் தேதிகளை ஊகித்து மீண்டும் பயன்படுத்தமாட்டோம்/);
});
