# UTHIRA Tamil Calendar MY SG — Google Play preparation

## Current web app
- Public URL: https://mysgtamilcalendar.github.io/tamil-calendar/
- Proposed Android app name: UTHIRA Tamil Calendar MY SG
- Suggested Android application ID: `com.mysgcalendar.app` (confirm availability before publishing)
- Hosting: GitHub Pages
- Web app manifest: `app.webmanifest`
- Service worker: `sw.js`
- App icon source: `icon.svg`

## What this repository change prepares
The website now has installable-web-app metadata and a service worker that caches the application shell for offline reopening. This is a PWA preparation step; it is not yet an Android App Bundle and does not itself publish the app to Google Play.

## Naming status
- `UTHIRA Tamil Calendar MY SG` is a temporary working display name only. The publisher will provide a replacement calendar name before store metadata and branding are finalized.
- Keep the Android application ID independent from the display name. The suggested `com.mysgcalendar.app` is provisional and must be checked and confirmed before creating a signed release.

## Android packaging route
Use a Trusted Web Activity (TWA) with Bubblewrap to package the HTTPS website as an Android App Bundle (AAB). Before building:
1. Confirm the final Android application ID.
2. Create 512x512 PNG Play Store icon and phone/tablet screenshots.
3. Generate the Android signing key and record its SHA-256 certificate fingerprint securely.
4. Build and test the signed TWA/AAB.
5. Publish the Digital Asset Links file at:
   `https://mysgtamilcalendar.github.io/.well-known/assetlinks.json`
   The file must contain the exact package name and SHA-256 fingerprint for the certificate used by the Play Store (normally the Play App Signing certificate for production).
6. Verify the association and test the app on Android before uploading to Play Console.

## Important GitHub Pages path detail
The app is hosted under `/tamil-calendar/`, while Digital Asset Links must be served from the site's origin root under `/.well-known/assetlinks.json`. GitHub Pages project sites do not always make root-level well-known paths convenient. If verification cannot be served reliably from the current GitHub Pages origin, use a custom domain or a small root-hosted verification endpoint.

## Release checks still required
- Verify PWA manifest and service-worker installation on real Android devices.
- Confirm every major calendar feature works inside standalone/TWA mode.
- Verify offline behaviour for actual calendar datasets and images; shell caching alone does not guarantee every feature/data file is offline-ready.
- Review privacy disclosures, data safety answers, content rating, target API requirements, app access instructions and Play Console testing requirements.
- Ensure third-party data, fonts, images and astrology content licences permit app distribution.

## Status
Preparation files are added. No Android AAB has been generated, no signing certificate exists yet, Digital Asset Links is not configured, and no Play Store submission has been made.

## iOS is a separate release
The web manifest and service worker do not create an iOS app. No native iOS project, signed archive or TestFlight build is present. An iOS implementation and App Store review must be planned and tested separately; a thin website wrapper may not meet Apple's minimum-functionality expectations.

## Privacy and release gates
A working draft is maintained at `docs/PRIVACY_POLICY_DRAFT.md`. It is not a final public policy: publisher identity and a monitored privacy contact must be supplied, and the final release build must be audited before Google Play Data safety or Apple App Privacy declarations are completed.

See `docs/STORE_RELEASE_GATES.md` for the full Android/iOS publication checklist and blocking items. Do not submit either store build until those gates are closed.
