# UTHIRA Tamil Calendar MY SG — Store Release Gates

**Status:** Not ready for public store submission.  
**Last reviewed:** 22 December 2026 (latest main-branch verification)  
**Working display name:** UTHIRA Tamil Calendar MY SG (provisional; publisher will provide the replacement name before store metadata is finalized)

This document is the release checklist for the existing web app and future Android/iOS packages. A passing website build is not evidence that the product is store-ready.

## Gate 1 — Calendar correctness (blocking)

- [ ] Replace the current approximate live Panchangam calculations with validated production calculations.
- [ ] Keep Drik Ganita and Traditional Vakya as separate, explicitly selectable standards.
- [ ] Confirm the chosen almanac edition, ayanamsa, sunrise limb convention, time-scale handling, local sunrise rules and city adjustments.
- [ ] Obtain written permission or a clear licence for any almanac-derived reference values, data tables or reproduced content.
- [ ] Build independent reference fixtures for tithi, nakshatra, yoga, karana, sunrise, local-day assignment and traditional time periods.
- [ ] Validate all 17 supported locations, leap years, month/year transitions, boundary times, 1940–2100 coverage and time-zone edge cases.
- [ ] Fix the approximate Lagna and planetary-position calculations before presenting D1/D9 charts as accurate.
- [ ] Expand festival, observance, Karinaal and Muhurtham data only from documented, permission-cleared sources.
- [ ] Add visible calculation-standard and source/version labels to results.

**Current state:** Swiss Ephemeris WASM is an isolated proof of concept, not the live calendar engine. Browser execution passed Chromium and WebKit in a Vite test page. Independent accuracy fixtures and tradition settings remain incomplete.

## Gate 2 — User experience and regional behaviour

- [ ] Verify the calendar's 1940–2100 historical range and the rule that the next year appears only from November.
- [ ] Confirm all 12 months are available for each selectable year.
- [ ] Verify Tamil and English content, typography, accessibility labels, keyboard use and screen-reader behaviour.
- [ ] Test every tab and calculator on small Android phones, large Android phones, tablets, iPhone and iPad.
- [ ] Check date pickers, charts, tables, long Tamil text, landscape mode and text scaling.
- [ ] Confirm Malaysia/Singapore location labels and coordinates are correct and that the selected location is consistently used by each calculation.

## Gate 3 — Offline and reliability

- [ ] Test first install while online, then airplane-mode relaunch, navigation and refresh.
- [ ] Confirm the complete required calendar dataset is available offline, not just the HTML shell.
- [ ] Verify service-worker upgrades, stale-cache recovery, storage quota handling and failed cache installation.
- [ ] Verify WASM MIME type and asset paths on the actual production host if/when WASM is integrated.
- [ ] Run browser tests in Chromium and WebKit; test real Android Chrome and iOS Safari separately.
- [ ] Test a clean install, upgrade from a previous version, and uninstall/reinstall.

## Gate 4 — Privacy, security and legal

- [ ] Complete and publish a final privacy policy with publisher identity and monitored contact details.
- [ ] Audit the exact release build and every SDK for collection, transmission, sharing, retention and deletion.
- [ ] Complete Google Play Data safety and Apple App Privacy disclosures from observed app behaviour.
- [ ] Decide the target age group and complete age/content-rating and child-safety declarations.
- [ ] Review AGPL-3.0 obligations and confirm rights to license all existing project code.
- [ ] Review Swiss Ephemeris, almanac data, fonts, icons, artwork, translations, festival descriptions and other content rights.
- [ ] Publish required third-party notices, corresponding source and build instructions.
- [ ] Review security headers, dependency vulnerabilities, signing-key handling and release access controls.

**Current state:** A privacy policy draft exists in docs/PRIVACY_POLICY_DRAFT.md; it is not final and contains required publisher-contact placeholders.

## Gate 5 — Android publication

- [ ] Decide final Android application ID and verify it is available.
- [ ] Choose and implement the packaging route (TWA/PWA wrapper or a native Android application).
- [ ] Generate production-quality launcher icons and Play Store graphics in required raster sizes.
- [ ] Create and securely back up the signing key; configure Play App Signing.
- [ ] Configure and verify Digital Asset Links for a TWA.
- [ ] Generate a signed Android App Bundle (AAB).
- [ ] Test on supported Android devices and Android versions, including offline behaviour.
- [ ] Complete Play Console app content, Data safety, target API, testing-track and listing requirements.
- [ ] Upload to internal testing, resolve review issues, then submit for production only after all gates pass.

**Current state:** No AAB, signing key, Digital Asset Links association or Play Console submission is present in this repository.

## Gate 6 — Apple publication

- [ ] Choose an iOS implementation that meets App Store minimum-functionality requirements; do not assume a thin website wrapper will be accepted.
- [ ] Create and test the iOS project, bundle identifier, signing and provisioning configuration.
- [ ] Verify iPhone/iPad layouts, offline behaviour, privacy declarations and platform-specific capabilities.
- [ ] Prepare App Store screenshots, icons, metadata, age rating and review notes.
- [ ] Test with TestFlight and resolve review issues before App Store submission.

**Current state:** No native iOS project, signed archive or App Store submission is present in this repository.

## Gate 7 — Release operations

- [ ] Define versioning, release notes, support process, crash/issue response and rollback plan.
- [ ] Keep reproducible builds and archived source corresponding to every released binary.
- [ ] Maintain a tested backup and recovery process for signing keys and store access.
- [ ] Run final regression tests against the exact release commit and signed package.

## External dependency — publisher clarification and permission

- Prepared `docs/PANCHANGAM_PUBLISHER_PERMISSION_REQUEST.md` with edition-specific technical questions and a written permission request for private validation fixtures and any future public redistribution.
- This is a draft only. It has not been sent. Publisher confirmation, explicit rights, and the developer's verified reply-to identity remain external dependencies.
- Do not copy almanac numeric values into repository fixtures or redistribute them in the app until the permitted scope is confirmed in writing.

## Current verified items

- Latest Android runbook commit `ceb2076bf41393a24a4c5546e92022950afc12da` passed core workflow run [50979831969](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50979831969) and Pages deployment run [50979829015](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50979829015). Both workflow runs completed successfully on 22 December 2026. This confirms CI and Pages deployment only.

- Latest verified main-branch commit: `85b1f7b0c6ff7c56d623b6b959e2d267797f692d` (22 December 2026).
- Calendar core tests run [50977809735](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50977809735) completed successfully for that exact commit.
- GitHub Pages deployment run [50977808878](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50977808878) completed successfully for that exact commit.
- The test fixes included sharing the birth-place state resolver with the timezone test VM context and explicitly mapping the Negeri Sembilan registry ID (`negeri`) to the live coordinate key (`ns`) in the location consistency test.
- These checks confirm repository CI and Pages deployment only; they do not certify astronomical/Panchangam accuracy, full-year data coverage, licensing, or mobile packages.

- Reviewed commit `b6843af23a1c4bf7084a30ef1019bec5812459a3`: GitHub Actions run [50966656050](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50966656050) completed successfully. Both `node-tests` and `browser-smoke` jobs passed.
- The `browser-smoke` job built the isolated Swiss Ephemeris WASM proof of concept and passed its Chromium and WebKit runtime checks.
- The same browser job passed the PWA installation/offline-reopening test, including offline retrieval and JSON parsing of all 17 currently configured regional data files.
- GitHub Pages deployment run [50966654717](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50966654717) completed successfully for the same commit.
- Added `tests/web-app-manifest.test.js` to check app identity, scope, icon resources, HTML manifest/service-worker references and service-worker precache entries.
- The regional data integrity test passes, including timezone-qualified event timestamp checks and allowance for legitimately absent (`null`) moonrise/moonset events.
- The November-only next-year visibility rule has automated regression tests; service-worker cache cleanup is scoped to this app's cache-name prefix.
- A detailed code/platform audit is recorded in `docs/RELEASE_READINESS_AUDIT_2026-12-22.md`. It identifies the missing raster store-icon assets, incomplete store projects, selected inline-app feature quality issues and remaining calculation/data blockers.
- Baby Names are in containment mode: synthetic combinations and placeholders have been removed. A provenance-first record schema and acceptance policy are in `schemas/baby-name-record.schema.json` and `docs/BABY_NAME_CATALOGUE_POLICY.md`; the current Tamil candidates are not yet a verified name directory.
- A feature-level logic audit is recorded in `docs/FEATURE_LOGIC_AUDIT_2026-12-22.md`. The baby-name generator has since been changed to stop synthetic name generation and clearly disclose unavailable language records; its remaining Tamil candidates still need curation and meaning/source verification. Approximate live birth-chart astronomy and simplified marriage matching remain blockers. The marriage compatibility form now rejects unsupported birth places rather than silently substituting George Town, and requires a birth time for automatic Nakshathiram selection (or a manually selected known star).

**Important limit on the offline result:** all 17 cached regional files currently contain only 1–31 December 2026. The offline test proves availability of those existing files; it does not prove full-year 2026, 1940–2100, or complete festival/Muhurtham coverage. See `docs/CURRENT_DATA_COVERAGE_AUDIT.md`.

## Publication decision

**Do not submit to Google Play or the Apple App Store yet.** The current work improves test coverage and release preparation, but calculation accuracy, source permissions, full offline verification, final privacy disclosures and platform packages remain release blockers.