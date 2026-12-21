# MY & SG CALENDAR — Store Release Gates

**Status:** Not ready for public store submission.  
**Last reviewed:** 21 December 2026  
**Product name:** MY & SG CALENDAR

This document is the release checklist for the existing web app and future Android/iOS packages. A passing website build is not evidence that the product is store-ready.

## Gate 1 — Calendar correctness (blocking)

- [ ] Replace the current approximate live Panchangam calculations with validated production calculations.
- [ ] Keep Drik Ganita and Traditional Vakya as separate, explicitly selectable standards.
- [ ] Confirm the chosen ayanamsa, sunrise limb convention, time-scale handling, local sunrise rules and city adjustments.
- [ ] Generate calculations independently; use only reference fixtures whose terms permit the intended storage, testing and redistribution.
- [ ] Build independent reference fixtures for tithi, nakshatra, yoga, karana, sunrise, local-day assignment and traditional time periods.
- [ ] Validate all 17 supported locations, leap years, month/year transitions, boundary times, 1940–2100 coverage and time-zone edge cases.
- [ ] Fix the approximate Lagna and planetary-position calculations before presenting D1/D9 charts as accurate.
- [ ] Expand festival, observance, Karinaal and Muhurtham data only from documented sources with rights suitable for app distribution.
- [ ] Add visible calculation-standard and source/version labels to results.

**Independent calculation policy:** The project no longer depends on permission to reproduce Kannan Panchangam tables. It will build independent Drik and Vakya calculation paths. Published almanacs may be optional comparison leads, but their tables or text must not be copied or redistributed without appropriate rights. See `docs/INDEPENDENT_CALENDAR_DATA_POLICY.md`.

**Current state:** Swiss Ephemeris WASM remains an isolated proof of concept, not the live calendar engine. The provisional USNO upper-limb comparison checked 136 events across all 17 registered locations and four dates; the maximum rounded-minute difference was 1 minute. Coordinate/elevation provenance, Hindu middle-limb validation and independent Drik/Vakya accuracy fixtures remain incomplete. Browser execution passed Chromium and WebKit in a Vite test page.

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
- [ ] Review Swiss Ephemeris, astronomical reference data, fonts, icons, artwork, translations, festival descriptions and other content rights.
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

## Current verified items

- Calendar core Node tests pass on the latest completed test run recorded in GitHub Actions.
- The isolated Swiss Ephemeris WASM proof of concept passed headless Chromium and WebKit runtime tests.
- GitHub Pages deployment passed on a tested commit.
- The calendar's November-only next-year visibility rule now has automated regression tests.
- Service-worker cache cleanup is scoped to this app's cache-name prefix, with unit tests added.

## Publication decision

**Do not submit to Google Play or the Apple App Store yet.** The current work improves test coverage and release preparation, but calculation accuracy, full-year data, full offline verification, final privacy disclosures and platform packages remain release blockers.
