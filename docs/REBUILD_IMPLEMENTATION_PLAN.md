# MY & SG CALENDAR — Rebuild Implementation Plan

## Scope and release principles

This document defines the rebuild sequence for the existing MY & SG CALENDAR project. The current production experience must remain recoverable through Git history. Changes are being made directly on the default `main` branch as requested; each implementation increment must be small, documented, and independently reviewable.

The app must expose two distinct calculation standards:
- **Drik Ganita Panchangam**
- **Traditional Vakya Panchangam**

Never blend the standards, silently substitute one for the other, or label unverified output as authoritative. The selected standard must be visible on Panchangam results and included in exported or shared data.

## Baseline findings to address

The existing single-page implementation contains simplified solar/lunar calculations, approximate sunrise and sunset values, fixed planetary mean speeds, and hard-coded calendar/festival data. The main Panchangam calculation does not currently use the requested place coordinates consistently. The service worker caches the app shell and resources after use; it does not guarantee that all calendar data is available after a clean offline install.

No native Android or iOS project/build configuration was identified in the initial repository review. A web manifest alone does not produce Play Store or App Store packages.

## Target architecture

1. **Presentation layer** — existing calendar UI, Tamil/English localization, date navigation, region selector and explicit calculation-standard selector.
2. **Location/time layer** — validated latitude, longitude, IANA timezone and local civil-time conversion for each supported Malaysian location and Singapore.
3. **Drik engine** — Swiss Ephemeris candidate implementation; validate against JPL DE441/Horizons reference positions using identical epoch, frame, observer, coordinate and ayanamsa settings. Resolve Swiss Ephemeris licensing before distributing a bundled implementation.
4. **Traditional Vakya engine** — independently implemented only after a specific, documented traditional source, edition, rules, reference location and usage permissions are established. Keep source metadata with test fixtures.
5. **Panchangam layer** — derive Tithi, Nakshatra, Yoga, Karana and their transition instants from the selected engine's own outputs.
6. **Daily timing layer** — calculate local sunrise/sunset and derive Rahu Kalam, Yamagandam, Kuligai and Nalla Neram from documented rules; do not use fixed clock-time approximations.
7. **Astrology layer** — derive Rasi, Lagna, D1 and D9 from validated planetary positions and the entered birth coordinates/time. Keep horoscope interpretation rules separately testable.
8. **Data/offline layer** — version calculation data and cache required assets/data explicitly. Clearly distinguish precomputed reference data from live calculation.
9. **Mobile delivery layer** — evaluate a maintainable Android/iOS wrapper or native implementation after web correctness is established; test actual signed builds on devices.

## Latest safety improvement (2026-12-20)

- The live calendar summary now displays a bilingual warning that current Panchangam values are approximate, use simplified calculations, and are not verified Drik Ganita or Traditional Vakya results.
- The warning also states that sunrise and daily timings are not yet calculated from the selected location coordinates and advises users to verify important dates/timings with a trusted local Panchangam.
- This is a disclosure improvement only; it does not correct the underlying calculations or make the app ready for publication.

## Implementation sequence

### Stage 0 — Repository baseline and safeguards
- Record current default branch, key source file blob hashes and current release behavior.
- Keep all changes on `main`, in small commits.
- Do not remove existing UI features during engine replacement without an explicit feature migration.
- Do not publish an unverified engine or alter the live calculation standard by default.

### Stage 1 — Calculation contracts and test harness
- Define typed input/output contracts for location, local date, instant, calculation standard and source/version metadata.
- Add deterministic unit tests for angle normalization, sign boundaries, time conversion, sunrise-based day boundaries and transition search.
- Add reference fixture format with provenance and licensing fields.
- Establish reproducible comparison reports.

### Stage 2 — Drik validation and integration
- Compare Swiss Ephemeris outputs with JPL reference data over a representative date/location matrix.
- Record ephemeris version, DE file, ayanamsa, topocentric/geocentric mode, coordinate frame, time scale and observer coordinates.
- Select production implementation only after numerical comparison, offline feasibility, mobile compatibility and licensing review.
- Integrate the Drik engine behind an explicit standard selector.

### Stage 3 — Traditional Vakya source validation
- Identify the exact traditional source/edition and its calculation conventions.
- Obtain sufficient reference examples covering Tithi, Nakshatra, Yoga, Karana, Tamil month/year and daily timings.
- Record permission/rights before storing or redistributing source-derived data.
- Implement independently; do not derive Vakya by applying offsets to Drik results.
- If evidence is insufficient, label the feature as under validation and do not claim exact reproduction.

### Stage 4 — Regional calendar and daily timings
- Validate coordinates and timezone for every supported location.
- Test local sunrise/sunset, date rollover and Panchangam transitions around midnight.
- Derive weekday timing periods from documented sunrise-based rules.

### Stage 5 — Astrology and traditional matching
- Replace fixed planetary-speed approximations with validated ephemeris positions.
- Validate Lagna, Rasi, D1, D9, houses, retrograde status and Rahu/Ketu handling.
- Verify birth-chart calculations use the birth location entered by the user.
- Validate each marriage-compatibility rule against an agreed documented tradition.

### Stage 6 — Calendar coverage and content
- Validate 1940–2100 date coverage, Tamil month boundaries and year transitions.
- Replace single-year festival and Muhurtham hard-coding with source-backed, versioned data.
- Preserve the display rule: current year is available throughout the year; next year appears from November only. All 12 months of the current year remain accessible.

### Stage 7 — Offline, accessibility and mobile readiness
- Test first-install offline behavior, not only repeat visits after resources have been cached.
- Audit keyboard navigation, screen-reader labels, contrast, Tamil font rendering and small-screen layouts.
- Build and test Android and iOS packages separately.
- Complete privacy disclosures, store assets and platform declarations before submission.

## Proposed numerical acceptance targets

These are engineering targets for matched reference settings, not guarantees that different almanac traditions will agree:
- Drik Sun/Moon longitude comparison: target <= 1 arcsecond against the selected matching ephemeris/reference configuration.
- Panchangam transition instants: target <= 60 seconds against the agreed reference for the same standard and settings.
- Sunrise/sunset: target <= 60 seconds against the agreed location/date reference.
- No missing, duplicated, negative-duration or internally inconsistent Panchangam intervals.
- All comparisons must report the reference source, configuration and uncertainty; do not silently pass a test with missing reference data.

## Release gates

A calculation standard is production-ready only when:
1. Its source and calculation settings are documented.
2. Its reference fixtures have provenance and usage permission.
3. The relevant automated tests pass.
4. Regional and boundary-date tests pass.
5. Offline behavior is demonstrated on a clean install.
6. UI labels clearly identify the standard and calculation version.

A store release is not approved solely because the website loads or the PWA manifest is valid.


## Progress update — 20 December 2026

### Completed
- Official Astrodienst `swe3wasm@3.2.0` / Swiss Ephemeris 3.02.00 pinned for the isolated validation environment.
- Sun/Moon sample calculations tested across 1940-2100; Lahiri sidereal smoke test passes.
- JPL Horizons geometric vector acquisition and diagnostic comparison automated.
- Direct official JPL DE440s kernel comparison automated using pinned Skyfield 1.55.
- IAU 2000 J2000-to-ICRS frame-bias transformation added and unit-tested.
- Sampled DE440-versus-DE441 Sun/Moon vectors are below 0.006 arcsecond after frame alignment at six TDB epochs spanning 1940-2100. This is sample-level numerical consistency, not a blanket accuracy certification.
- Experimental Drik Tithi, Nakshatra, Yoga and Karana next-boundary solver added in `src/astro/drik-panchangam.js`. Its 0.5-second setting is solver precision, not a guarantee of reference accuracy.
- Expanded Drik boundary smoke/self-consistency coverage to 11 dates across 1940-2100, including leap-day and century-edge samples; the full core test workflow passed. This does not replace licensed almanac transition comparisons.
- Documented separate astronomical upper-limb and Hindu middle-limb sunrise/sunset conventions, Swiss Ephemeris event flags, UT1/local-time handling and USNO cross-check limitations in `docs/DRIK_SUNRISE_PROTOCOL.md`.
- Added an isolated solar event module in `src/astro/sunrise.js`; it calculates separate astronomical upper-limb and Hindu middle-limb events using Swiss Ephemeris and IANA time-zone conversion. Penang, Singapore, historical-date and three-season tests across all 17 configured locations pass in GitHub Actions. It is not connected to the live calendar. Latest successful all-location test: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50574162563.
- Compared astronomical sunrise/sunset with USNO for 111 location/date samples across all 17 app locations. Six locations received monthly 2026 samples plus a leap-day case; the other 11 received seasonal samples. All 222 event differences were within 60 seconds (maximum 33 seconds for sunrise and 32 seconds for sunset). Results: `docs/USNO_SUNRISE_RESULTS.md`. Coordinates were taken from the existing app and still need independent verification. This is sample-level upper-limb model comparison only; minute rounding and actual atmospheric conditions remain limitations. Drik Panchang's published utility uses upper-edge sunrise by default and offers middle limb as an alternative, but the exact source setting for the app's Drik Ganita standard still needs confirmation.
- Clarified the isolated engine's output names as `astronomicalUpperLimb` and `hinduMiddleLimb`. Drik Panchang's public settings page identifies upper-edge sunrise as its default and middle-limb as an alternative; this is a benchmark lead, not confirmation of the app's selected Drik Ganita reference convention.
- Identified the specific Kannan Panchangam 2026-2027 Parabhava edition as a strong Malaysia/Singapore paired reference: Vakya pages 18-41 and Drik pages 74-97, with KL sunrise and city-coordinate tables. Exact sunrise convention, detailed rules and reuse permissions still need confirmation. See `docs/DRIK_REFERENCE_ASSESSMENT.md` and `docs/VAKYA_SOURCE_ASSESSMENT.md`.
- Historical Vākyakaraṇa critical edition identified as a primary research source; see `docs/VAKYA_SOURCE_ASSESSMENT.md`.

### Still blocked / not production-ready
- Drik engine is not bundled into the browser app and is not connected to the production UI.
- Frame-aligned reference comparisons cover sample epochs only; dense sampling and more bodies/locations are still required.
- Panchangam transitions have not yet been validated against a licensed, edition-matched printed reference.
- Sunrise/sunset, local sunrise-day assignment, Rahu Kalam, Yamagandam, Kuligai and Nalla Neram are not implemented in the new engine.
- The exact contemporary Vakya almanac edition, its adaptations and reuse permissions remain unconfirmed. No Vakya code has been written.
- No live calendar calculations have been replaced.

Latest successful core test run at the time of this update:
https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50574046305


### Progress update — 20 December 2026 (reference archive expansion)

- Expanded the Vakya and Drik source assessments to record three publisher-hosted Kannan Panchangam English editions: 2020-2021 Sarvari, 2024-2025 Kurothi and 2026-2027 Parabhava. Each is identified as a paired Vakya/Drik reference candidate; the 2020-2021 cover indicates Malaysia Time, the 2024-2025 cover indicates Malaysia and Singapore Time, and the 2026-2027 introduction describes Malaysian Standard Time and a Kuala Lumpur baseline.
- Added direct publisher-hosted PDF links and a Singapore 2024 accurate-time table as a regional cross-check lead. These are source-discovery records only; no numerical table content has been copied into the app or tests.
- Explicitly kept all three editions as candidates, not approved authorities. Their edition-specific calculation settings, any changes between years, and written rights for test-fixture storage and app redistribution remain to be confirmed with the publisher.
- Updated source assessments:
  - `docs/VAKYA_SOURCE_ASSESSMENT.md`
  - `docs/DRIK_REFERENCE_ASSESSMENT.md`
- The documentation-only commit `3a36e154c66fb2c6132fae5ad4de04d5a8480aed` passed the Calendar core tests successfully: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50574666898
- Repository tree review confirms that the current branch does not contain the previously described standalone official Swiss Ephemeris C-source WebAssembly build workflow or bridge files. The pinned `swe3wasm` package is currently used by Node-based validation tests only. Browser/PWA integration must not be claimed complete; a reproducible browser build path still needs to be designed and verified.

### Next implementation gates

1. Contact the publisher for written permission and per-edition calculation settings; do not infer permission from public PDF availability.
2. Verify the 2020-2021, 2024-2025 and 2026-2027 books page-by-page for section structure, city coverage, sunrise conventions and overlap-year consistency.
3. Obtain a 2025-2026 edition if available and confirm its title/year directly with the publisher.
4. Build and test a reproducible browser-compatible Swiss Ephemeris module in a separate branch or isolated workflow before considering integration.
5. Continue dense Drik boundary tests and local sunrise-day assignment only after the reference conventions are confirmed.


### Progress update — 20 December 2026 (full-year reference archive)

- The publisher's archive page was checked directly. It lists English editions for 2021-2022 Pilava, 2022-2023 Subakiruthu, 2023-2024 Sobakiruthu, 2024-2025 Kurothi, 2025-2026 Vishvavasu and 2026-2027 Parabhava. Direct links and inspection status are recorded in both reference assessments.
- A complete 160-page 2025-2026 Vishvavasu PDF was opened and its index/intro inspected. It identifies Vakya material on pages 12-35, Drikkanitha material on pages 48-71, Malaysia city coordinates on pages 145-146 and sunrise/sunset tables on pages 148-149. Its introduction describes Malaysian Standard Time and a Kuala Lumpur baseline, and defines the Tamil date sunrise-to-next-sunrise.
- The 2024-2025 Kurothi cover confirms Vakkiyam + Dhirukkanitham and Malaysia/Singapore time. Its internal page ranges have not been verified; do not apply the 2025-2026 pagination to it.
- The publisher archive also lists older English years, but the 2021-2022 through 2023-2024 PDF contents have not yet been inspected. They remain leads, not validated benchmark sources.
- The 2025-2026 edition is now the best fully inspected paired full-year candidate for a Malaysia-focused validation matrix, while 2026-2027 remains a second paired candidate. Neither is an approved production authority; written permission and detailed computational settings are still required.
- Documentation commits:
  - Vakya assessment: `30347d8cfe9710387cb60df5c5c3d94432a8c042`
  - Drik assessment: `86cb551b188c6d25a379f9ad712956de5318bd47`
- Latest test verification remains the successful core run for the prior documentation commit: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50574666898. A fresh test run should be checked after this plan update.


### Progress update — 20 December 2026 (daylight utility and browser WASM build)

- Added `src/astro/daylight.js`, an isolated utility that divides a supplied sunrise-to-sunset interval into eight equal parts. It intentionally does not label any part as Rahu Kalam, Yamagandam, Kuligai or Nalla Neram; those labels remain blocked on the selected tradition's documented rules.
- Added `tests/daylight.test.js` for contiguous equal intervals, variable day length and invalid inputs. Core test workflow passed: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575081132.
- Confirmed from the official `aloistr/swe3wasm` README that version 3.2.0 is intended for browsers, workers and Node.js, includes built-in ephemeris data for 1200-2400, and supports Vite without extra configuration. This corrects the earlier assumption that the package was only suitable for Node-based validation.
- Added a Vite browser proof of concept under `experiments/swe3wasm-browser/`, pinned Vite 8.4.4, and added `.github/workflows/test-swe3wasm-browser.yml`.
- Browser bundle workflow passed: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575081205. It verified generated HTML, JavaScript and WASM assets and uploaded artifact `swe3wasm-browser-poc` (artifact ID 17345565288; 14-day retention). This verifies bundling, not yet execution in a real/headless browser.
- Updated `docs/ADR-001-SWISSEPH-WASM.md` with the proof-of-concept result and remaining production gates.
- The proof of concept is not connected to the live calendar. Do not change the production calculation path until runtime browser tests, offline caching, reference fixtures and licence review are complete.


### Progress update — 20 December 2026 (headless browser runtime verification)

- Added pinned Playwright 1.66.1 and a browser smoke test at `experiments/swe3wasm-browser/browser-smoke.mjs`.
- The browser workflow now installs Chromium, builds the isolated Vite bundle, serves it locally, opens it in headless Chromium, waits for the WASM status, verifies Swiss Ephemeris 3.02.00 and finite Lahiri sidereal Sun/Moon outputs, and fails on browser page errors.
- Runtime browser workflow passed: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575622054.
- Core Node test workflow passed on the same commit: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575622079.
- This confirms the pinned WASM module can execute in Chromium when served by Vite. It does not yet prove GitHub Pages deployment MIME behavior, mobile Safari/Android compatibility, service-worker precaching, clean-install offline operation, or production integration.


### Progress update — 20 December 2026 (Chromium and WebKit runtime verification)

- Extended the isolated Playwright smoke test to run the same Swiss Ephemeris WASM checks in both headless Chromium and WebKit.
- Both browser engines passed: the Vite-served page initialized Swiss Ephemeris 3.02.00, returned finite Lahiri sidereal Sun and Moon longitudes, and produced no page errors. Workflow: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575730663.
- Updated the workflow step labels and ADR to accurately describe the two-engine test.
- Calendar core tests passed on the latest documentation/licence commit: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575814261. GitHub Pages build and deployment also passed: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50575813536.
- These results validate the isolated browser proof of concept only. GitHub Pages WASM MIME behaviour, mobile Safari/Android devices, offline first launch, independent Panchangam reference fixtures and live calendar integration remain separate gates.

### Progress update — 20 December 2026 (calendar year rule, PWA cache safety and store gates)

- Updated the live calendar's maximum selectable year: January–October exposes the current year only; November–December exposes the current year and the following year. Historical years remain available from 1940. This preserves the full 12-month selector.
- Added automated regression tests covering January–October, November–December and the rollover into the next year. Core tests passed after these tests were added: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50576268556.
- Scoped service-worker cache cleanup to the my-sg-calendar- cache prefix and versioned the shell cache. This prevents activation from deleting unrelated caches belonging to other applications on the same origin. Added unit tests for shell precaching and scoped cache deletion; the core test workflow passed.
- Strengthened the isolated browser WASM smoke test to verify HTTP 200 and application/wasm response metadata for the WASM resource. The Chromium + WebKit workflow passed with these checks: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50576039605.
- Added docs/PRIVACY_POLICY_DRAFT.md, based on the current code's local preference storage, browser-side calculator inputs and service-worker cache. It remains a draft because the publisher identity and monitored privacy contact must be supplied and the final packaged build must be audited.
- Added docs/STORE_RELEASE_GATES.md covering calculation correctness, regional UX, offline reliability, privacy/legal review, Android publication, Apple publication and release operations. Updated PLAY_STORE_SETUP.md to link these gates and clarify that Android and iOS packages are not yet present.
- Latest successful baseline Pages deployment and core test on the then-current application commit: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50576038583 and https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50576039564. Later documentation-only commits have fresh checks queued; confirm those before treating the repository head as fully green.
- Remaining blockers are unchanged: the production Panchangam and astrology engines are not yet validated; Vakya reference permissions/settings are unresolved; complete offline-first behaviour and real-device testing remain unverified; no signed Android AAB or iOS project exists.
### Progress update — 20 December 2026 (full app browser smoke coverage)

- Expanded the Chromium app smoke test to check the current live year-selector limit and all 12 calendar months, all 12 Rasi choices, and bilingual content for all six horoscope categories. The test fails if any category is missing or any sign repeats the same text in either language.
- Added a regression check that the Festival tab displays the selected unsupported year in its data-availability notice rather than showing a malformed year placeholder.
- Added tab-navigation checks for Calendar, Lagna, Horoscope, Panchang, Festival, Baby Names, Marriage and Settings, both after initial load and after an offline reload.
- Added responsive viewport checks at 390px, 768px and 1280px. These checks passed without page-level horizontal overflow.
- First-install, service-worker control, offline reload, all-tab offline navigation, responsive viewport, bilingual horoscope coverage and the Chromium/WebKit WASM tests all passed in workflow run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50576906879.
- Core tests passed on the same repository head: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50576939980.
- The latest GitHub Pages deployment for this exact head is still queued at the time of this update: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50576938917. Confirm its final result before calling the current head deployed.
- Horoscope content audit confirms the current daily Rasi feature is deterministic bilingual template-based content, not live AI. A secure server-side AI endpoint remains a separate future integration requiring a publisher-approved provider/account and secret management.

### Progress update — 21 December 2026 (lunar events and Drik sunrise-day diagnostic)

- Added an isolated Moonrise/Moonset calculator to `src/astro/sunrise.js`. It calls Swiss Ephemeris rise/set with the Moon body and reports apparent upper-limb events with atmospheric refraction. A missing event is represented as null; solar events are never substituted.
- Added validation tests for local lunar event output and invalid date/atmospheric inputs.
- Added `src/astro/drik-daily-diagnostic.js`, which segments a local sunrise-to-next-sunrise day into Tithi, Nakshatra, Yoga and Karana intervals. It requires an explicit sunrise convention and records local ISO timestamps with offsets.
- The diagnostic uses a 30-minute scan to detect index changes and bisects each detected transition to the configured tolerance. It is explicitly labelled experimental and is not connected to production UI or JSON data.
- Added Penang daily diagnostic tests for complete contiguous intervals, valid indices, explicit sunrise convention and invalid input handling.
- GitHub Actions Calendar core tests passed on commit `f94a0970ea608c59992eedba759b482ec980e60f`: 52 tests passed, 0 failed. Run: https://github.com/mysgcalendar/tamil-calendar/actions/runs/50808001588
- Draft PR #4 was closed as superseded because these changes were ported directly to `main`, consistent with the requested workflow.
- These tests establish internal execution and interval consistency only. They do not validate the chosen sunrise convention against the publisher's edition, certify Panchangam accuracy against licensed almanac tables, or authorize production integration.

### Remaining next steps after this increment

1. Extend the daily diagnostic to include lunar rise/set events and validate sunrise-day assignment at dates where moonrise or moonset crosses local midnight.
2. Add multi-location and multi-season Drik daily diagnostic tests for all 17 configured locations.
3. Obtain publisher-confirmed calculation conventions and written reference-use permissions; continue to keep Traditional Vakya separate and unimplemented until its rules are verified.
4. Continue dense JPL/reference comparisons and Swiss Ephemeris licence review before any production engine switch.


### Progress update — 21 December 2026 (sunrise-day lunar assignment and regional matrix)

- Added `calculateLunarEventsBetween` to `src/astro/sunrise.js`. Unlike the local-civil-date lunar helper, this version accepts explicit UT1 start/end boundaries and returns only Moonrise/Moonset events that fall strictly inside the selected sunrise-to-next-sunrise interval.
- Integrated the interval-bounded lunar events into the experimental Drik daily diagnostic. The diagnostic now returns its sunrise-day Moonrise/Moonset values alongside Tithi, Nakshatra, Yoga and Karana segments.
- Expanded the diagnostic regression matrix to Penang and Singapore, including a historical 1940 date, a 2026 date and a 2100 date. Tests verify interval continuity, ordered boundaries, and that any returned lunar event is inside the same sunrise-day interval.
- GitHub Actions Calendar core tests passed on commit `d200a7e2f3d5076ff9305cb4739213430f681a30`: 53 tests passed, 0 failed. Run: https://github.com/mysgcalendar/tamil-calendar/actions/runs/50808274231
- All new lunar and Drik daily diagnostic modules remain isolated and explicitly experimental; production UI, production Panchangam data and Traditional Vakya calculations have not been changed.

### Updated remaining work

1. Expand the daily diagnostic test matrix from Penang/Singapore to all 17 configured locations and more seasonal dates.
2. Validate the selected Drik sunrise convention and transition times against the publisher's edition-matched printed tables; do not infer the convention from a generic online calculator.
3. Obtain written permission and exact calculation settings for the paired Vakya/Drik reference editions. Traditional Vakya remains separate and has not been implemented.
4. Continue dense JPL/reference comparisons and complete the Swiss Ephemeris AGPL and dependency licence review before production integration.


### Progress update — 21 December 2026 (all configured locations)

- Added a regression test that reads the actual configured location coordinates/time zones from all 17 existing Panchangam JSON files and runs the experimental Drik sunrise-day diagnostic for each location.
- The test verifies sunrise ordering, complete Tithi/Nakshatra/Yoga/Karana coverage, contiguous non-overlapping intervals, and Moonrise/Moonset containment within the sunrise-day window.
- GitHub Actions Calendar core tests passed on commit `a3e5221f8f87c960068ef9dcff94932ac62c376f`: 54 tests passed, 0 failed. Run: https://github.com/mysgcalendar/tamil-calendar/actions/runs/50808578268
- The configured 17-location matrix now executes successfully as an internal regression test. This does not independently certify that the underlying coordinates are correct or that the output matches an authoritative printed Panchangam.

### Next implementation increment

- Add an explicit Hindu middle-limb daily diagnostic test, alongside the existing astronomical upper-limb coverage.
- Add transition-level reference comparisons once the publisher confirms the applicable edition, calculation settings and written test-data permissions.
- Continue to hold production integration and store-release approval until all calculation, licensing, privacy, offline and device gates are closed.


### Progress update — 21 December 2026 (both sunrise conventions)

- Added a dedicated daily-diagnostic test for the Hindu middle-limb convention, in addition to astronomical upper-limb coverage. The test confirms the expected ordering of the two sunrise definitions and complete sunrise-day segmentation under the middle-limb option.
- GitHub Actions Calendar core tests passed on commit `3c8567b35f83e8475897d5a78efdbf85691e1883`: 55 tests passed, 0 failed. Run: https://github.com/mysgcalendar/tamil-calendar/actions/runs/50808707598
- The diagnostic now has passing regression coverage for both explicit sunrise conventions, Penang and Singapore, historical and future dates, and all 17 configured locations.
- This is calculation-engine self-consistency and execution coverage, not a match-to-almanac certification. The app must continue to show its existing approximate-data warning until edition-matched reference validation is complete.


### Progress update — 21 December 2026 (four-season regional diagnostic matrix)

- Expanded the all-location diagnostic regression from one date to four seasonal dates in 2026: March, June, September and December.
- All 17 configured Malaysia/Singapore locations are now tested across all four seasonal dates (68 location/date combinations) for sunrise ordering, Tithi/Nakshatra/Yoga/Karana interval continuity, and lunar-event containment.
- GitHub Actions Calendar core tests passed on commit `9169333af56843a46c67807ca222de7cdcf1c506`: 55 tests passed, 0 failed. Run: https://github.com/mysgcalendar/tamil-calendar/actions/runs/50808882485
- This is broad internal regression coverage, but it still uses the repository's existing coordinates and is not a substitute for checking those coordinates against authoritative location records or comparing transitions against a licensed almanac edition.


### Progress update — 21 December 2026 (first Parabhava Drik cross-check)

- Inspected the publisher-hosted 2026-2027 Parabhava PDF directly. Its index separates Vakya and Drik sections and its instructions specify the KL-baseline sunrise-day convention and city adjustment rules.
- Ran a temporary, non-persistent Kuala Lumpur comparison against one date in the printed Drik section. Experimental Swiss Ephemeris 3.02.00/Lahiri Tithi and Nakshatra ending times agreed with the printed times to the nearest minute. The printed sunrise table was closer to the experimental Hindu middle-limb result than the astronomical upper-limb result.
- Removed the temporary output test after reading its CI logs. No numerical almanac values were stored in the repository.
- This is preliminary single-sample evidence only. Do not declare the Drik engine validated or change production settings until multiple dates are checked and the publisher confirms sunrise definition, ayanamsa and data-use permission.


### Progress update — 21 December 2026 (five-date KL Drik cross-check)

- Expanded the temporary manual comparison to five Parabhava Drik dates across December 2026 and January 2027 at Kuala Lumpur.
- On all five sampled dates, experimental Hindu middle-limb Drik Tithi and Nakshatra ending times matched the printed section to the minute, including events occurring after midnight. The printed Kuala Lumpur sunrise table was within approximately one minute of the experimental middle-limb results.
- Removed the temporary output test. No numeric publisher values were retained as repository fixtures.
- This materially strengthens the middle-limb/Lahiri Drik candidate, but remains a limited manual sample, not publisher approval or full-year certification. Vakya and festival rules remain unvalidated.


### Progress update — 21 December 2026 (solar-day periods)

- Added `src/astro/day-periods.js` and integrated its output into the experimental Drik daily diagnostic.
- Implemented weekday-based Rahu Kalam, Yamaganda and Gulika segments; 8th daytime Abhijit and 14th nighttime Brahma Muhurta; and 12 daytime plus 12 nighttime planetary Horas.
- The diagnostic now includes the selected convention's sunrise, sunset and next sunrise, and validates day/night periods against those boundaries.
- Added seven-weekday unit tests and integrated all-17-location/four-season checks.
- GitHub Actions passed on commit `96311a18f9e7da9ba78fd4b8bafa132ed707ed39`: 59 tests passed, 0 failed. Run: https://github.com/mysgcalendar/tamil-calendar/actions/runs/50810486375
- Publisher-specific Rahu/Yamaganda/Gulika weekday sequences and Hora order remain unconfirmed. Durmuhurta and Choghadiya are intentionally not generated yet. See `docs/DAY_PERIODS_RULES.md`.


### Source discovery — Gowri Panchangam and remaining daily periods

- The Parabhava PDF includes a separate Gowri Panchangam table on printed page 152, with eight daytime and eight nighttime slots and weekday-specific sequences.
- Gowri Panchangam is not Choghadiya. The project will not mislabel Gowri values as Choghadiya. The table has not been transcribed into code pending publisher permission.
- The publisher's Good Horai Time Chart on printed page 149 is not enough by itself to confirm the exact planetary Hora calculation sequence.
- Durmuhurta rules were not found in the inspected Parabhava instructions/index. Durmuhurta and Choghadiya therefore remain unimplemented until an authoritative rule set is approved.
- A publisher confirmation email draft is now in `docs/PUBLISHER_CONFIRMATION_REQUEST.md`; no message has been sent.


### Progress update — 21 December 2026 (Drik Tamil solar month and year metadata)

- Added `src/astro/drik-solar-month.js` to calculate the current sidereal solar sign and Tamil Souramana month, using the first selected local sunrise after the Sun's ingress.
- Added experimental Samvatsara (60-year cycle), Ritu and Ayana metadata. Shaka and Vikrama Samvat remain out of scope until their distinct year-boundary rules are confirmed.
- Integrated solar month metadata into the daily Drik diagnostic.
- Regression coverage includes representative Tamil months, the 1987 Prabhava cycle anchor and its 60-year repeat, historical/future dates, and all 17 configured locations across four seasonal dates.
- GitHub Actions passed on commit `75586cb2ed407f3c1f647358e726e3476ae1a1cf`: 63 tests passed, 0 failed. See `docs/DRIK_SOLAR_MONTHS.md`.
- This remains experimental and uses local-city sunrise. It is not yet the Parabhava KL-baseline city-adjustment model, and no production data has been changed.


### Correction — Tamil solar month civil-date rule

The solar-month implementation was corrected after inspecting Article 28 of Sewell and Dikshit's *The Indian Calendar* (1896), held in the Government of India's Archaeological Survey of India library. It documents the Tamil rule: if Sankranti occurs after sunrise but before sunset, the month is assigned to that same civil date; if it occurs after sunset, the month begins the following date. This differs from the earlier experimental "first sunrise after ingress" assumption.

The implementation now determines the sign at the selected local sunset and applies this Tamil sunset cutoff. The publisher must still confirm that this historical Tamil rule is the exact rule used in the current Malaysian/Singapore Kannan edition. Source: https://ignca.gov.in/Asi_data/34958.pdf (Article 28, printed pages 12-13).


### Progress update — 21 December 2026 (Tamil sunset rule and lunar months)

- Corrected the experimental solar-month boundary to the documented Tamil sunset rule from *The Indian Calendar* (1896): same civil date if Sankranti is before sunset; following civil date if after sunset.
- Added tests for both branches. The after-sunset case is covered by a 2026 Libra ingress that occurs after local sunset; the month starts on the next civil date.
- Added `src/astro/drik-lunar-months.js` for experimental Amanta/Purnimanta names using Sankranti within new-moon-to-new-moon lunations.
- Added Adhika detection when no Sankranti occurs in a lunation; Kshaya cases are flagged with no guessed month name.
- Compared selected December 2026 Kuala Lumpur month labels with the current app dataset and added an Adhika Shravana 2023 test.
- GitHub Actions passed on commit `51e4d92fe2880f9967c607ee74296b172c746d25`: 70 tests passed, 0 failed. Temporary ingress-scan test was removed.
- Both month engines remain experimental. Current Kannan publisher rules and data-use permission still require written confirmation; no production JSON was modified.


### Progress update — 21 December 2026 (tithi observance markers)

- Added `src/astro/tithi-observances.js` and integrated generic Pournami, Amavasai, Sashti, Ekadashi, Chaturthi, Ashtami, Chaturdashi and Pradosham markers into the experimental daily diagnostic.
- Pournami/Amavasai/Sashti/Ekadashi and the other listed tithi markers use the tithi at local sunrise; Pradosham uses Trayodashi active at local sunset.
- Added tests for half-open tithi boundaries and sunset Pradosham. GitHub Actions passed on commit `6a62a34795c0d848fe53a498f3c93ee0c9a24e47`: 75 tests passed, 0 failed.
- These are generic tithi markers only, not complete festival rules. Festival dates requiring Aparahna, Nishita, moonrise, specific nakshatra or other special criteria remain to be implemented from authoritative rules. See `docs/TITHI_OBSERVANCES.md`.


### Progress update — 21 December 2026 (Tamil solar observances)

- Added month-day numbering to the Drik Tamil solar-month diagnostic.
- Added three experimental solar observances: Tamil New Year (Chithirai 1), Thai Pongal (Thai 1), and Aadi Perukku (Aadi 18).
- These use the local Tamil sunset-rule month start and do not yet cover tithi/nakshatra-based festivals.
- GitHub Actions passed on commit `f615a75c66e185769fcc8cc29b29892740515a5d`: 79 tests passed, 0 failed.
- Full festival logic for Thaipusam, Visakam, Uthiram, Deepavali, Vinayagar Chaturthi, Skanda Sashti, Navaratri, Janmashtami, Maha Shivaratri and other observances remains pending authoritative rules. See `docs/SOLAR_OBSERVANCES.md`.


### Progress update — 21 December 2026 (festival time windows)

- Added Madhyahna (third fifth of daylight), Aparahna (fourth fifth), Nishita (8th night muhurta) and Pradosha Kala (first three night muhurtas) to the experimental day-period output.
- Pradosham is now a **candidate** when Trayodashi overlaps any part of the Pradosha window. The code explicitly flags that adjacent-day comparison is required if both evenings qualify; it does not falsely finalize the date.
- GitHub Actions passed on commit `78998c730adbcfe4aed0b6d5bd51a6501cab6622`: 81 tests passed, 0 failed.


### Progress update — 21 December 2026 (festival candidate engine)

- Added a reusable tithi/nakshatra overlap evaluator in `src/festivals/festival-candidates.js`.
- Added provisional candidates for Thaipusam, Vaikasi Visakam, Panguni Uthiram and Karthigai Deepam using solar-month and local time-window conditions.
- Candidate output is explicitly not a final festival date; it flags the need for publisher validation and adjacent-day selection.
- GitHub Actions passed on commit `9a73d3752dd182d942810ebb851ab893c64c6a4b`: 86 tests passed, 0 failed.
- Deepavali, Vinayagar Chaturthi, Skanda Sashti, Navaratri, Janmashtami and Maha Shivaratri remain pending verified time-window rules. See `docs/FESTIVAL_CANDIDATES.md`.


### Progress update — 21 December 2026 (festival candidates expanded)

- Expanded the candidate evaluator to cover Thaipusam, Vaikasi Visakam, Panguni Uthiram, Karthigai Deepam, Vinayagar Chaturthi, Janmashtami (Nishita and Rohini-overlap variants), Maha Shivaratri, Skanda Sashti, Sharad/Chaitra Navaratri, Rama Navami, Aadi Amavasai, Aadi Pooram and Vijayadashami.
- Skanda Sashti now requires both Panchami and Sashti to occur during daylight, rather than assuming Sashti at sunrise.
- Janmashtami has separate Nishita-Ashtami and Ashtami-plus-Rohini candidates to avoid collapsing Smarta/Vaishnava approaches into one rule.
- Added Malaysia date-level checks: 2027 Thaipusam (Penang, 22 Jan), Panguni Uthiram (Butterworth, 22 Mar), Vaikasi Visakam (Ipoh, 20 May), and 2026 Karthigai Deepam (Penang, 24 Nov).
- GitHub Actions passed on commit `bacf6c80eecae118d0ea98a19378d4cc080dce3b`: 99 tests passed, 0 failed.
- All festival results remain provisional candidates, not final published dates. Deepavali still requires Arunodaya handling; publisher confirmation is required for all Malaysia/Singapore selection rules.
