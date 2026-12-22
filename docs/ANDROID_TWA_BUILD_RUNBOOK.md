# UTHIRA Tamil Calendar MY SG — Android TWA build runbook

**Status:** Preparation guide only. No Android package or signing key has been created.
**CI verification:** Commit `ceb2076bf41393a24a4c5546e92022950afc12da` passed core workflow run [50979831969](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50979831969) and GitHub Pages deployment run [50979829015](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50979829015) on 22 December 2026. These validate repository tests and website deployment, not store readiness.
**Website:** https://mysgtamilcalendar.github.io/tamil-calendar/
**Manifest:** https://mysgtamilcalendar.github.io/tamil-calendar/app.webmanifest
**Display name:** Provisional. The publisher will supply the final calendar name.
**Application ID:** Provisional suggestion only: `com.mysgcalendar.app`. Verify availability and confirm ownership before creating a release.

## 1. Preconditions

Do not create a production signing key or submit a package until all of these are true:

- [ ] Publisher confirms the final display name and application ID.
- [ ] Publisher controls the Google Play Console account and recovery methods.
- [ ] The release candidate passes the full release gates in `docs/STORE_RELEASE_GATES.md`.
- [ ] Final privacy policy, data safety answers, age/content rating and third-party rights are complete.
- [ ] The site has been tested on real Android devices, including standalone display and offline behaviour.
- [ ] A stable origin is available for Digital Asset Links at `https://<origin>/.well-known/assetlinks.json`.

## 2. TWA route

The current project is a static PWA on a GitHub Pages project-site path. A Trusted Web Activity (TWA) is a possible Android packaging route, subject to a real-device test and Google Play review. It is not a native rewrite and does not solve calendar correctness or offline-data gaps.

Recommended preparation environment:
- Current supported Node.js LTS.
- Android Studio and Android SDK command-line/build tools.
- Bubblewrap CLI (install/use the current version from its official documentation).
- A clean working directory outside the website source tree for generated Android project files and secrets.

Initialize Bubblewrap against the hosted manifest only after the final application ID and display name are confirmed:

```bash
npx @bubblewrap/cli init --manifest https://mysgtamilcalendar.github.io/tamil-calendar/app.webmanifest
```

Review every generated setting. Do not accept a generated package ID or app name without checking it against the publisher's confirmed choices. Then build a test package using the current Bubblewrap CLI workflow:

```bash
npx @bubblewrap/cli build
```

Check the current CLI help/documentation for available build options; do not assume output filenames or signing behaviour across CLI versions.

## 3. Signing and Play App Signing

- The publisher should create and control the upload key and secure backup.
- Never commit keystores, passwords, signing properties or private keys to GitHub.
- Enable Play App Signing in Play Console and record the SHA-256 fingerprint of the **App signing key certificate** shown by Play Console for Digital Asset Links.
- Keep the upload-key certificate and Play app-signing certificate clearly distinguished.
- If the publisher cannot securely manage the key, stop and agree on a secure ownership/recovery arrangement before building.

## 4. Digital Asset Links (DAL)

A TWA requires a valid association file at the origin root:

`https://<website-origin>/.well-known/assetlinks.json`

The JSON must use:
- relation: `delegate_permission/common.handle_all_urls`
- target namespace: `android_app`
- package_name: the final confirmed Android application ID
- sha256_cert_fingerprints: the exact SHA-256 fingerprint of the Play App Signing certificate (and any additional certificate fingerprints required for the distribution setup)

**Hosting blocker:** the current site is hosted at `https://mysgtamilcalendar.github.io/tamil-calendar/`. The required DAL path is at the host root, not under `/tamil-calendar/`. Do not place a file at `/tamil-calendar/.well-known/assetlinks.json` and assume it satisfies the requirement. Before TWA production, arrange a custom domain/root-hosted endpoint or another reliable root-origin hosting solution and verify the public URL returns the exact JSON with HTTP 200 and JSON content type.

Do not create a placeholder DAL file: it cannot be valid until the package ID and certificate fingerprint are known.

## 5. Required Android assets

- Play Store listing icon: 512 × 512 PNG, opaque, compliant with current Play asset rules.
- Adaptive launcher icon foreground/background resources for Android.
- Phone screenshots from the actual release candidate; tablet screenshots if tablet support is claimed.
- Feature graphic and any additional listing assets required by the current Play Console.
- Keep the existing `icon.svg` as the editable source, but do not treat it as a substitute for required PNG and Android launcher resources.

Create raster assets from the approved final artwork and inspect them at actual display sizes. Do not use screenshots of the SVG as final proof of launcher legibility.

## 6. Verification before Play upload

- Install the generated package on multiple Android devices and supported OS versions.
- Verify no browser address bar appears in the intended TWA experience after DAL verification.
- Verify deep links, back navigation, external links, downloads, permissions and error/offline states.
- Test clean install, update, uninstall/reinstall and offline launch.
- Test the calendar's real feature flows and datasets, not only the app shell.
- Verify DAL using the public endpoint and the final certificate fingerprint.
- Generate and inspect the signed AAB; archive its exact source commit and build instructions.
- Upload to an internal testing track first. Do not submit production until all release gates pass.

## 7. Current blockers

1. Final display name is pending from the publisher.
2. Application ID is not confirmed.
3. Current GitHub Pages project-site origin does not provide the required root-level DAL file through the project path; a root-hosted endpoint/custom domain is needed.
4. No Android project, AAB, signing key, Play App Signing certificate or DAL association exists yet.
5. The existing icon source is SVG; final raster store/launcher assets are not yet present.
6. Store release gates remain open, especially validated Panchangam calculations, full data coverage, almanac/content permissions, final privacy disclosures and real-device testing.

## 8. Official references

- Bubblewrap: https://github.com/GoogleChromeLabs/bubblewrap
- Trusted Web Activity overview: https://developer.chrome.com/docs/android/trusted-web-activity/
- Digital Asset Links: https://developers.google.com/digital-asset-links/v1/getting-started
- Google Play App Signing: https://support.google.com/googleplay/android-developer/answer/9842756

This runbook is operational guidance, not evidence that a TWA has been built, signed, verified or accepted by Google Play.
