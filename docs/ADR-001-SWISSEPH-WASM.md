# Architecture decision: Swiss Ephemeris 3 for the browser app

Status: **Accepted for a proof-of-concept; production integration is not yet approved.**

Date: 2026-12-20

## Context

MY & SG CALENDAR is currently a static browser application hosted on GitHub Pages and intended to work as an installable/offline PWA. The requested supported calendar range is 1940-2100.

The project selected the Swiss Ephemeris AGPL route. The official Swiss Ephemeris 3 source repository states that its built-in planetary ephemeris covers 1200 CE through 2400 CE, based on JPL DE441. Therefore the requested 1940-2100 range falls within the built-in ephemeris range and does not require downloading the 51 extended-range files.

## Binding evaluation

### Official Node.js binding: `swisseph3`

Repository: https://github.com/aloistr/nse3

- Official Node.js binding for Swiss Ephemeris 3.
- Native Node N-API addon, with native build/prebuild requirements.
- Includes built-in DE441 ephemeris for 1200-2400 CE.
- Appropriate for Node-based fixture generation, reference calculations and server-side tooling.
- Not suitable as a direct dependency in the existing browser-only GitHub Pages app.

### Third-party browser binding: `@swisseph/browser`

Repository: https://github.com/swisseph-js/swisseph

- Provides a browser WebAssembly API and an AGPL licence declaration.
- Its documentation describes an optional ephemeris-file download from a CDN and a built-in Moshier fallback.
- The reviewed package metadata does not establish that its WASM binary is built from the official Swiss Ephemeris 3 source or that it embeds the official SE3 built-in DE441 data.
- Do not integrate it until source provenance, upstream version, build reproducibility, data origin, AGPL notices and numerical outputs have been independently verified.

### Recommended browser integration

Use **`swe3wasm` 3.2.0**, the official WebAssembly package maintained by Astrodienst, rather than maintaining a custom C-to-WASM bridge.

- Pinned package: `swe3wasm@3.2.0`, containing Swiss Ephemeris 3.02.00.
- Upstream repository: https://github.com/aloistr/swe3wasm
- The package provides all 107 Swiss Ephemeris 3 API functions, browser/Web Worker/Node.js support, and the built-in planetary ephemeris for 1200-2400.
- Its maintainers report tests against the native C library, including browser tests and the Swiss Ephemeris test suite compiled to WebAssembly. Review its documented WASM-only test differences; do not interpret the package's test suite as proof of Panchangam convention accuracy.
- The package's WASM binary is approximately 5.4 MB. Confirm download/caching behavior and first-run offline installation in the actual PWA.
- No runtime ephemeris download is required for 1940-2100. Do not load data from a CDN.
- Keep all calculation settings explicit: time scale, flags, geocentric/topocentric centre, zodiac, ayanamsa and observer coordinates.
- Keep the existing production calendar UI and calculation path untouched until the engine passes independent reference fixtures.

The custom bridge and Emscripten workflow previously added as an exploratory route are superseded by this maintained official package. They must not be treated as the production integration.

## Important calculation and accuracy note

Swiss Ephemeris 3 is based on JPL DE441. The reference suite should compare against JPL Horizons using explicitly matched time scales, coordinate frames, observer centre, correction flags and units. A second comparison against DE440 can help quantify differences for the 1940-2100 interval, but a DE440-vs-DE441 difference must not be misreported as a coding error.

The ephemeris engine alone does not define the Drik Panchangam convention. Ayanamsa, apparent/mean longitude convention, sunrise boundary, and local-day rules must still be agreed and documented.

## Licensing and provenance gates

Before bundling or publishing the WASM module:

1. Pin an exact official Swiss Ephemeris 3 source commit/release and verify its upstream licence notice.
2. Pin Emscripten version and exact build flags; preserve build scripts.
3. Verify the output contains the official built-in ephemeris for the requested date range.
4. Include upstream copyright/licence notices and source attribution as required.
5. Confirm the whole covered application source and distribution satisfy AGPL-3.0 obligations, including network-use requirements where applicable.
6. Review all non-Swiss datasets and assets separately.
7. Produce reproducible numerical tests before connecting the engine to the live app.

## Decision

Proceed with a proof-of-concept based on **official Swiss Ephemeris 3 C source compiled to browser WebAssembly**. Do not install the third-party browser package or Node binding into the live app at this stage. Do not modify the existing calendar calculations until the WASM proof-of-concept and independent tests pass.

## Proof-of-concept build pin

The first experimental build uses the official upstream Swiss Ephemeris 3 repository commit `893f42e8a127a5cb112dfc0e1de2d944f5afd42e` (version 3.02.00 at that commit) and Emscripten 4.0.10. The GitHub Actions workflow checks out this exact source commit and uploads a build artifact. This pin is for reproducibility, not a claim that the source commit is signed or independently audited; the GitHub commit metadata reports the commit as unsigned.

The bridge currently exposes only initialization, Julian Day conversion, sidereal mode, ayanamsa, geocentric calculation, error retrieval and shutdown. It does not yet expose sunrise/sunset or Panchangam boundary solvers, and it is not called by the live application.

## Current implementation update

The repository now pins `swe3wasm@3.2.0` as a dependency and includes a smoke test covering Sun and Moon calculations at sample years from 1940 through 2100. These are range/initialization tests only, not independent accuracy tests. The test workflow installs dependencies before running the suite.

The app remains a static HTML/PWA with no production import of the WASM package yet. A browser bundling or asset-copy strategy is still required before the live app can use it. Keep the current calendar calculations unchanged until that integration is built and independently validated.
