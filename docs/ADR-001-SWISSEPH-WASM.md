# Architecture decision: official Swiss Ephemeris 3 WebAssembly

Status: **Accepted for validation and proof-of-concept integration. Production calendar use remains blocked on independent accuracy tests.**

Date: 2026-12-20

## Context

MY & SG CALENDAR is a static browser application hosted on GitHub Pages and intended to work as an installable/offline PWA. The requested supported calendar range is 1940-2100.

The project selected the Swiss Ephemeris AGPL route. Swiss Ephemeris 3.02.00 is based on JPL DE441 and includes built-in planetary ephemeris data for 1200-2400 CE. This fully covers the requested 1940-2100 range without downloading additional planetary data at runtime.

## Decision

Use **`swe3wasm@3.2.0`**, the official WebAssembly package maintained by Astrodienst, containing Swiss Ephemeris 3.02.00.

- Upstream: https://github.com/aloistr/swe3wasm
- Release: https://github.com/aloistr/swe3wasm/releases/tag/v3.2.0
- Package provides all 107 Swiss Ephemeris 3 API functions, browser/Web Worker/Node.js support, TypeScript declarations and built-in DE441 data for 1200-2400.
- The upstream project reports tests against the native C library and browser tests. Its own WebAssembly test report documents some small WASM-specific numerical differences and test cases not run because the WASM build has no threads. These must be considered when setting our own tolerances.
- The WASM binary is approximately 5.4 MB. We must verify first-load behavior, service-worker caching, and offline relaunch on real mobile devices.
- Do not load ephemeris data from a CDN. The built-in data is sufficient for 1940-2100.
- Pin the package version exactly; do not use a floating version range.

A custom C-to-WASM bridge and Emscripten workflow were briefly created as an exploratory route, successfully built once, and then removed as superseded by the official maintained package.

## Time and coordinate conventions

- Use `utc_to_jd()` for converting UTC civil instants into the UT1 and TT Julian days required by Swiss Ephemeris.
- Functions ending in `_ut` expect UT1; functions without `_ut` generally expect TT.
- Do not pass local clock times directly as UTC. Convert the selected Malaysia/Singapore IANA timezone to an explicit UTC instant first.
- Use geocentric positions for Sun/Moon longitudes used by Tithi, Nakshatra, Yoga and Karana unless the agreed Drik reference explicitly specifies otherwise.
- Use sidereal positions for traditional Panchangam divisions with a named and versioned ayanamsa. Lahiri is an initial candidate, not a final convention until checked against the chosen Drik almanac.
- Use topocentric observer coordinates for sunrise/sunset and local rise/set events, with elevation and refraction conventions explicitly documented.
- Preserve transition instants as UTC; format and group them in the selected location's local timezone.

## Browser/PWA integration requirements

The existing app is primarily a standalone `index.html` PWA. A separate Vite proof of concept now verifies that the pinned package can be bundled for browsers; it remains isolated from the live app.

Browser proof of concept (implemented, isolated; Chromium runtime test passed):
- `experiments/swe3wasm-browser/` imports the pinned package through Vite and calculates a neutral test-date Sun/Moon result.
- `npm run build:wasm-poc` builds to `dist/swe3wasm-browser/`.
- `.github/workflows/test-swe3wasm-browser.yml` builds the browser bundle and verifies that the generated HTML, JavaScript and `.wasm` assets exist.
- Successful runtime workflow: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575622054. The earlier build-only artifact is retained separately; the runtime workflow also uploads a fresh `swe3wasm-browser-poc` artifact.

Before production integration:
1. Confirm the deployed WASM URL and MIME type work on GitHub Pages.
2. Update the service worker to precache the versioned WASM and JS assets, and verify cache updates across app upgrades.
3. Test first launch online, then airplane-mode relaunch and calculation after the initial install/cache.
4. Test supported Android browsers and the eventual iOS delivery approach.
5. Keep the current production calendar UI and calculation path unchanged until independent reference fixtures pass.

## Reference and accuracy strategy

Swiss Ephemeris 3.02.00 is based on DE441. Compare its results with JPL Horizons or another independently generated JPL reference using exactly matched:
- UTC instant and UT1/TT conversion;
- body and observer centre;
- coordinate frame, ecliptic/equinox and apparent/mean convention;
- correction flags and units.

Use DE440 comparisons as a separate cross-check if useful; a DE440-vs-DE441 difference is not automatically a coding error. Horizons is for offline fixture generation, not a runtime dependency.

Every accepted fixture must include exact input instant, source, retrieval date, target body, centre, frame, time scale, flags, expected value, tolerance, and licence/redistribution status. Do not use output from the app or the same WASM library as the independent expected value.

## Test scope

The current repository smoke tests verify:
- the WASM package initializes and reports Swiss Ephemeris 3.02.00;
- Sun and Moon calculations return finite normalized longitudes and speeds at sample dates distributed across 1940-2100;
- the isolated Vite browser bundle builds successfully and contains the expected JavaScript and WebAssembly assets;
- headless Chromium and WebKit load the built page, instantiate the WASM module, calculate Lahiri sidereal Sun and Moon longitudes, check the reported Swiss Ephemeris version, and fail on page errors.

These are package-integration and date-range smoke tests only. They do not establish arcsecond accuracy, Drik convention correctness, Panchangam transition accuracy, sunrise accuracy, or astrology chart accuracy.

Next tests must cover:
- matched independent Sun/Moon longitude fixtures;
- Lahiri ayanamsa and exact sidereal flags;
- tithi, nakshatra, yoga and karana boundary solving;
- sunrise/sunset with validated coordinates, elevation and atmospheric conventions;
- boundary dates, local midnight, month/year transitions and timezone conversion;
- offline first-install and subsequent relaunch.

## Licensing and provenance gates

- Project source is being prepared under AGPL-3.0-only. Confirm all project copyright holders have authority to license existing source and contributions under these terms.
- Preserve the upstream Swiss Ephemeris copyright and dual-licence notice supplied with `swe3wasm`; include the package's licence text in distributed source and release materials.
- Review third-party data, fonts, images, icons, translations and calendar content separately.
- Provide the corresponding source, build instructions and required notices for distributed builds, and meet AGPL network-use obligations if a modified covered version is operated as a public service.
- Complete an open-source licensing review before store publication if any ownership, compatibility or asset-rights question remains unresolved.

## Release gate

Do not replace the existing calendar calculations or publish claims of Drik accuracy until the browser integration is reproducible, independent reference fixtures pass, and the app passes mobile/offline testing.


### Browser runtime result — 20 December 2026

The isolated browser smoke test passed in both headless Chromium and WebKit (workflow run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575730663). Each engine loaded the Vite-served bundle, initialized Swiss Ephemeris 3.02.00, produced finite Lahiri sidereal Sun and Moon longitudes, and reported no page errors. This is a cross-engine runtime proof for the isolated test page only; it is not yet a GitHub Pages deployment, mobile-device, offline-first-launch, accuracy-fixture, or live-calendar integration test.
