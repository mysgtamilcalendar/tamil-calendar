# Android-only publication track

**Scope decision:** Proceed with Android first. iPhone/iPad preparation is deferred until the Android release is complete. The website remains the shared product source.

## Verified baseline (22 December 2026)

- Core Node test job passed for commit `7ad72220e2b34aad33bcfb9518fddb1ed918c18b` in workflow run [50980472274](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50980472274).
- Browser smoke job also passed in the same run: isolated Swiss Ephemeris browser proof in Chromium and WebKit, plus PWA install/offline reopening.
- These checks are not a signed Android build or Play approval.

## Android packaging decision

Use a Trusted Web Activity (TWA) as the first candidate because the current product is a hosted PWA. Confirm this by testing the generated package on real Android devices. If the TWA cannot provide reliable navigation, offline use, or required functionality, reassess a native wrapper before store submission.

## Work that can proceed without final branding

- Publisher confirmed the display name as UTHIRA Tamil Calendar MY SG on 22 December 2026; update Android branding assets and metadata to match.
- Keep `com.mysgcalendar.app` provisional; do not generate the production package or signing key until the publisher confirms the application ID.
- Maintain the TWA build runbook and record the exact CI results.
- Prepare a root-origin Digital Asset Links hosting solution. Current GitHub Pages project URL is under `/tamil-calendar/`; DAL must be served from the origin root. A custom domain or separate root-hosted endpoint is required.
- Prepare final raster assets from the existing SVG source after the visual identity and name are approved.
- Complete calendar correctness, data coverage, privacy/legal and content-rights release gates before any production submission.

## Required publisher-owned actions before a signed release

1. Confirm final Android app display name and unique application ID.
2. Google Play Console developer account: publisher confirmed an account exists. Still verify that it is the intended publishing account, active, and has the required owner/admin access; do not record credentials in the repository.
3. Decide who controls the upload key and secure backup; never share the private key or passwords in chat or commit them to Git.
4. After the first Play App Signing setup, provide the public SHA-256 App Signing certificate fingerprint for Digital Asset Links. This is a public certificate fingerprint, not a secret.
5. Approve the final store listing, privacy policy, target audience and Data safety declarations.
6. Install and test the signed internal-test build on real Android devices.

## Current Android gate table

| Gate | Status |
|---|---|
| Web app CI and PWA browser smoke | Passed |
| TWA build instructions | Prepared |
| Final display name | Awaiting publisher |
| Android application ID | Provisional; not confirmed |
| Android project and signed AAB | Not created |
| Play App Signing | Not configured |
| Root Digital Asset Links endpoint | Not available |
| 512 × 512 Play icon and adaptive launcher assets | Not prepared |
| Full Panchangam accuracy and source permission | Blocking |
| Complete offline calendar data | Blocking |
| Final privacy policy and Play declarations | Blocking |
| Play Console internal test | Not started |
| Production submission | Blocked |

## Release rule

Do not submit the app to Google Play until the blocking product, legal, packaging and real-device test gates are complete. Do not treat a successful GitHub Pages deployment as evidence of Android release readiness.


## AI horoscope deployment status (22 December 2026)

- AI Worker source and configuration added under `workers/horoscope/`.
- Browser AI request action added with offline fallback.
- Worker request validation tests added.
- Gemini API secret, Worker deployment, optional KV binding and public `/api/horoscope` route are still pending publisher Cloudflare setup.
- AI horoscope must not be described as live until deployment and end-to-end verification pass.
