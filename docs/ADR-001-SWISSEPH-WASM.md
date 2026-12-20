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

The existing app is primarily a standalone `index.html` PWA and does not yet bundle npm dependencies for browser execution.

Before production integration:
1. Add a reproducible browser bundling step (for example Vite) that imports `swe3wasm` and emits the JS/WASM assets into the deployed app.
2. Confirm the deployed WASM URL and MIME type work on GitHub Pages.
3. Update the service worker to precache the versioned WASM and JS assets, and verify cache updates across app upgrades.
4. Test first launch online, then airplane-mode relaunch and calculation after the initial install/cache.
5. Test supported Android browsers and the eventual iOS delivery approach.
6. Keep the current production calendar UI and calculation path unchanged until independent reference fixtures pass.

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
- Sun and Moon calculations return finite normalized longitudes and speeds at sample dates distributed across 1940-2100.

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
