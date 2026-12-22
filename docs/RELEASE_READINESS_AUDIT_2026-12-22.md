# MY & SG CALENDAR — Release Readiness Audit

**Review date:** 22 December 2026  
**Reviewed commit:** `b6843af23a1c4bf7084a30ef1019bec5812459a3`  
**Scope:** Repository state, PWA manifest, existing regional datasets, release gates, and selected inline-app feature logic.  
**Decision:** Continue preparation; do not submit to either app store yet.

## 1. Verified build and deployment

The exact reviewed commit completed GitHub Actions run [50966656050](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50966656050) successfully:

- `node-tests`: success.
- `browser-smoke`: success, including the isolated Swiss Ephemeris browser proof in Chromium and WebKit and the PWA offline reopening test.

GitHub Pages deployment [50966654717](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50966654717) also completed successfully for the same commit.

These results verify the tested commit and workflows only. They do not certify Panchangam accuracy, all-year data completeness, real-device behaviour, or store acceptance.

## 2. PWA and app-icon gap

The current `app.webmanifest` identifies the app as **MY & SG CALENDAR**, uses standalone display and the `/tamil-calendar/` scope, and points to `icon.svg` for both `any` and `maskable` purposes. The manifest and service-worker paths are covered by `tests/web-app-manifest.test.js`.

The repository currently has no raster store-icon asset set and no native Android/iOS project. The SVG is useful for the web app, but it is not the Google Play listing icon asset. Google Play currently requires a 512×512, 32-bit PNG with alpha and a maximum size of 1 MB for the store listing icon. Apple's current iOS/iPadOS app-icon guidance specifies a 1024×1024 square app icon; Xcode uses the AppIcon asset catalog for App Store distribution.

Official requirements:
- Google Play listing graphics: https://support.google.com/googleplay/android-developer/answer/9866151
- Apple app icon guidance: https://developer.apple.com/design/human-interface-guidelines/app-icons/
- Apple Xcode AppIcon asset catalog: https://developer.apple.com/documentation/Xcode/configuring-your-app-icon

**Action:** create and validate platform-specific raster assets as part of Android/iOS packaging. Do not claim the existing SVG alone completes store icon requirements.

## 3. Calendar data coverage remains a release blocker

The 17 configured regional JSON files currently contain records only for **1–31 December 2026**. The offline smoke test verifies that these existing files can be cached, fetched while offline, and parsed. It does not establish complete 2026 coverage, future-year coverage, or the intended 1940–2100 range.

No bulk data generation should be connected to production until the Drik and Traditional Vakya standards are independently specified and validated.

## 4. Calculation-engine separation and validation

The Swiss Ephemeris WASM proof and the `src/astro/*` Drik modules remain experimental diagnostics. They are not the production calendar engine. The reference comparator deliberately rejects fixtures without explicit private-test permission and independent acceptance; no approved reference fixture set is present.

Traditional Vakya remains a separate, unimplemented standard pending an edition-specific specification. Drik results must not be substituted for Vakya.

The current release blockers include:
- edition and settings confirmation;
- sunrise and local-day conventions;
- permission-cleared independent reference fixtures;
- dense boundary and adjacent-day comparisons;
- festival-specific selection rules;
- all-location and multi-year coverage;
- a full Lagna/planetary-position validation before chart outputs are presented as accurate.

## 5. Existing inline-app feature quality checks

The main app is substantially implemented in a large inline `index.html`. Selected logic inspected during this review shows additional release-quality work is needed:

- The baby-name feature constructs some outputs by combining stem and suffix lists; where a letter has no base list, its fallback produces generic entries such as “Name 1”. This should not be presented as a verified name catalogue. Replace placeholder generation with a curated, reviewed dataset or clearly mark unsupported combinations.
- The marriage-compatibility feature explicitly describes its eight Porutham calculations as a simplified rule set and lists further chart factors as requiring verification. It should remain clearly labelled preliminary until its star mappings, exceptions, full birth-chart calculations and tradition-specific rules are independently checked.
- The existing UI's date-derived Panchangam helper is not evidence of a validated full horoscope or compatibility engine.

These are audit findings, not changes to production behaviour. No live calculation or UI output was modified in this audit.

## 6. Platform and compliance readiness

Still absent or incomplete in the repository:
- Android application project, final application ID, signed AAB, signing-key process and Digital Asset Links (if TWA is selected);
- iOS project, bundle identifier, signing/provisioning, archive and TestFlight evidence;
- final publisher-identifying privacy policy and measured privacy disclosures;
- device testing on actual Android and iOS hardware;
- final third-party notices and documented AGPL/dependency/almanac-content review;
- complete store listing text, screenshots and review materials.

## 7. Next safe work sequence

1. Continue static and automated audits of the inline app and all current datasets.
2. Resolve and document the Drik reference standard; obtain permission-cleared fixtures before claiming accuracy.
3. Obtain the distinct Vakya edition/settings and build it independently.
4. Complete festival and Muhurtham rules with adjacent-day tests.
5. Expand regional/year data only after the calculation gates pass.
6. Complete mobile UX, accessibility, privacy/security, raster icon and store asset work.
7. Build signed Android and iOS packages and test the exact release candidates.
8. Submit only after every blocking gate is closed and the publisher explicitly approves submission.

**No external email was sent, no licence was purchased, no signing key was created, and no store submission was made during this audit.**
