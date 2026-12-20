# MY & SG CALENDAR — Privacy Policy Draft

**Status:** Draft for publisher review; not yet approved for app-store publication.  
**Last reviewed:** 20 December 2026  
**Website:** https://mysgtamilcalendar.github.io/tamil-calendar/

## 1. Scope

This draft describes the current browser-based website implementation in this repository. It must be reviewed and updated before release as an Android or iOS app, especially if analytics, advertising, crash reporting, cloud sync, accounts, notifications, location services or other third-party SDKs are added.

## 2. Information processed by the app

The current website code does not provide user accounts, sign-in, cloud synchronisation, or an app-operated server API.

- **Calendar preferences:** The app saves selected calendar location, language, clock format, chart style, selected Rasi and Tamil-date display preference in the browser's local storage on the device.
- **Birth/chart inputs:** Information entered into the birth-chart and related calculators is used by the browser code to produce the requested on-screen calculation. The current website code does not write those form values to the app's local-storage settings record.
- **Technical requests:** The website is hosted by GitHub Pages. The hosting provider may process standard connection and security information under its own policies.
- **Offline files:** The service worker stores the app shell and successfully requested same-origin resources in browser cache storage so the website can reopen offline.

The current app source contains no analytics SDK, advertising SDK, remote account service, or app-initiated external API request. Re-check this statement whenever dependencies or application code change.

## 3. Where information is stored

Calendar preferences are stored locally in the browser. Cached website files are stored by the browser's service-worker cache. The app does not currently send these saved preferences or entered birth-chart values to an app-operated backend.

Other browser, operating-system, hosting-provider or packaged-store services may process technical information according to their own privacy terms.

## 4. Retention and deletion

Local preferences and cached resources remain on the device until changed, cleared through browser/site settings, or removed by the browser. Uninstalling a future packaged app may not always clear all browser-managed website data; users can also clear site data through their browser or device settings.

## 5. Permissions

The current website does not request device location, contacts, camera, microphone or photo-library access. If a future release adds a permission or device capability, this policy and the store disclosures must be updated before release.

## 6. Children

The current website does not require an account and does not intentionally collect children's personal information through an app-operated server. The publisher must decide the intended age group and complete the relevant Google Play Families / Apple age-rating and child-privacy requirements before publication.

## 7. Security

The website is served over HTTPS. Local browser storage and cache are managed by the user's browser and device. Users should protect access to their device and keep their browser and operating system updated.

## 8. Changes to this policy

This policy must be updated whenever data collection, storage, sharing, permissions, third-party services or app packaging changes. The effective version should be published at a stable public URL before store submission.

## 9. Publisher contact — required before publication

**Publisher/legal entity:** [Add the legal publisher name]  
**Privacy contact email:** [Add a monitored privacy contact email]  
**Postal address (if required by applicable law/store rules):** [Add the publisher's contact address]

Do not publish this draft as the final privacy policy until the publisher identity and contact details are completed and the final app build has been audited against it.
