# MY & SG CALENDAR

A bilingual Malaysia and Singapore Tamil calendar web app. The current application is hosted on GitHub Pages:

https://mysgtamilcalendar.github.io/tamil-calendar/

## Current features

- English and Tamil interface.
- Malaysia and Singapore location selection.
- Calendar month navigation and date details.
- Historical calendar selection from 1940, with the following year revealed only from November.
- Panchangam, Lagna, horoscope, festival, baby-name and marriage-related sections.
- Local preference saving and service-worker app-shell caching.

Some calendar, festival and astrology content is still approximate, incomplete or awaiting reference validation. Do not treat every calculation as an authoritative Panchangam or verified birth chart.

## Calculation standards and accuracy

The project is preparing separate Drik Ganita and Traditional Vakya calculation paths. They must remain distinct and must not silently substitute for each other.

Swiss Ephemeris WASM currently runs in an isolated browser proof of concept. The experimental Drik boundary and solar-event modules are not connected to the live calendar. The live Panchangam and planetary-position implementations still require independent reference validation before publication claims are made.

## Development and tests

Requirements: Node.js 22 recommended.

Install dependencies:

    npm install

Run the core test suite:

    npm test

Build the isolated Swiss Ephemeris browser proof of concept:

    npm run build:wasm-poc

Run the Chromium and WebKit WASM smoke tests:

    npm run test:wasm-browser

Run the app install/offline/mobile and bilingual horoscope browser checks:

    npm run test:pwa-offline

## Project documentation

- docs/REBUILD_IMPLEMENTATION_PLAN.md — implementation progress and next steps.
- docs/STORE_RELEASE_GATES.md — complete Android/iOS release checklist.
- docs/PANCHANGAM_PUBLISHER_PERMISSION_REQUEST.md — draft technical clarification and permission request; not sent.
- docs/STORE_LISTING_DRAFT.md — cautious Google Play and Apple App Store listing copy; not approved for submission.
- docs/PRIVACY_POLICY_DRAFT.md — draft privacy policy; publisher details still required.
- docs/HOROSCOPE_CONTENT_AUDIT.md — current bilingual Rasi content and secure live-AI requirements.
- docs/ADR-001-SWISSEPH-WASM.md — Swiss Ephemeris browser architecture decision.
- PLAY_STORE_SETUP.md — Android packaging preparation.
- THIRD_PARTY_NOTICES.md — dependency and licence notices.

## Store publication status

**Not ready for Google Play or Apple App Store submission.** There is no signed Android App Bundle, native iOS project, final privacy policy, completed Data safety/App Privacy declaration or completed calculation-accuracy sign-off. See docs/STORE_RELEASE_GATES.md.

## Licensing

The project is being prepared under AGPL-3.0-only. Review LICENSE and THIRD_PARTY_NOTICES.md. Third-party code, almanac data, artwork, fonts and translations retain their own licence conditions; public availability does not grant reproduction rights.
