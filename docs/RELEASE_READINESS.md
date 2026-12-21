# MY & SG CALENDAR release readiness

Prepared: 2026-12-20

This tracker covers the eight major release stages. A stage is complete only when its acceptance criteria are evidenced; passing CI alone does not constitute publication approval.

| Stage | Workstream | Status | Exit criteria |
|---|---|---|---|
| 1 | Sunrise validation | **136-event comparison passed; provenance review open** | 17 locations × 4 dates; 136 events compared; max rounded-minute difference 1 minute; coordinate/elevation, reference reuse and Hindu middle-limb validation still open |
| 2 | Drik Panchangam validation | **In progress** | Independent Sun/Moon longitude and tithi/nakshatra/yoga/karana transition fixtures; Lahiri and time-scale conventions verified |
| 3 | Traditional Vakya validation | **Blocked on source specification and written rights** | Exact edition/lineage, computational constants, sunrise/day rules and written reuse permission; independent engine and fixtures |
| 4 | Calendar content verification | **Audit started; major data coverage gap found** | Tamil month/date, festival/vrat, muhurtham, Rashi/Lagna, Malaysia/Singapore differences and year-visibility rules verified |
| 5 | Mobile and offline testing | **Pending** | Android/iOS device matrix, offline first launch and repeat launch, cache/update and accessibility checks |
| 6 | Legal and technical release checks | **Pending** | Swiss Ephemeris AGPL obligations, third-party data rights, notices, privacy, security and production build reviewed |
| 7 | Store submission preparation | **Pending** | Android/iOS bundles, signing, icons, screenshots, descriptions, privacy declarations and store metadata |
| 8 | Final publication | **Final gate** | Google Play and Apple App Store approval, public listing and production smoke tests |

## Stage 1 evidence

GitHub Actions USNO acquisition/comparison run:
https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50583846892

- 68 location/date responses acquired successfully (17 locations × 4 dates).
- 136 sunrise/sunset events compared against Swiss Ephemeris.
- Maximum rounded-minute difference: 1 minute.
- All events passed the provisional 2-minute tolerance.
- Reference coordinates are provisional city/state points; elevation 0 m is only a test baseline.
- Raw USNO data remains in a short-retention CI artifact and is not committed as a public fixture.
- This is not yet a certified town-level result and does not validate Hindu middle-limb sunrise.

## Stage 2 current evidence

- Experimental Drik module exists at `src/astro/drik-panchangam.js`.
- Current automated tests cover basic angular indexing, boundary bracketing, wraparound, supported-range finiteness and before/after boundary segment crossing at four representative dates.
- An automated NASA/JPL Horizons capture harness requests 203 Sun/Moon reference epochs across 1940–2100 (annual dates, every leap day, plus two extra dates; 406 positions total). A diagnostic comparison of geocentric apparent Sun–Moon elongation completed in run [50723068184](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50723068184): maximum absolute difference 0.0045 arcseconds; RMS 0.0019 arcseconds. This is a promising sparse-sample angular cross-check, not a formal acceptance result or validation of absolute sidereal positions and transition times. Raw responses and comparison are retained in a 14-day CI artifact. A second diagnostic in run [50723531443](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50723531443) checked 22 tithi/karana boundary epochs across 11 dates: maximum estimated offset 0.3248 seconds; RMS 0.1993 seconds. This is a residual-to-time estimate, not an independently root-solved JPL event time.
- GitHub Actions run [50615220353](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50615220353) passed the expanded self-consistency tests.
- Additional self-consistency tests are being added for before/after boundary segment crossing.
- Independent ephemeris comparison plan is `docs/DRIK_INDEPENDENT_VALIDATION_PLAN.md`.
- JPL Horizons is a candidate independent source; exact apparent-position frame and time-scale matching must be implemented before numeric comparisons can be trusted.

## Stage 3 current evidence

`docs/VAKYA_SOURCE_ASSESSMENT.md` identifies the 1962 critical edition of Vākyakaraṇa and contemporary Kannan Panchangam editions for Malaysia/Singapore. It records that the exact contemporary computational rules and written reuse permission remain unconfirmed. Vakya implementation must remain blocked until these gates are satisfied; Drik output must never be substituted for Vakya.


## Stage 4 current evidence and gap

- The November-only next-year visibility rule has automated regression coverage, and the upper year limit is now capped at 2100 (including November/December 2100 and dates after 2100). The full 12-month year navigation still needs end-to-end UI verification.
- All 17 location Panchangam JSON files currently contain only 1–31 December 2026. A new automated test checks that month and verifies each file's coordinates and timezone against the location registry. GitHub Actions run [50615320412](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50615320412) passed.
- The embedded 2026 festival dataset has a limited coverage test; it is not a permission-cleared, comprehensive 1940–2100 festival/observance dataset. The standalone `data/festivals.json` file is empty.
- This means Stage 4 is not complete. Do not present the current one-month data bundle as full-year or multi-year Panchangam coverage.


## Stage 5 current evidence

- A new GitHub Actions workflow, `.github/workflows/browser-offline-tests.yml`, now runs the actual app's Playwright navigation/responsive/offline smoke test and the isolated Swiss Ephemeris WASM Chromium/WebKit proof-of-concept test.
- First workflow run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50615395392 (pending at the time of this update).
- This hosted-browser test is not a substitute for physical Android/iOS devices, real airplane-mode first install, accessibility testing or production-host cache/update testing.

## Production protection

- Keep PR #3 as a draft until validation and review gates pass.
- Do not merge or deploy experimental calculations to the live site.
- Keep the production Panchangam data and experimental Drik engine clearly separated.
- Do not add Pambu/snake calendar content.
- Do not claim the calendar is store-ready while any mandatory stage remains open.
