# Drik Ganita calculation contract

Status: design contract only. No production ephemeris engine is selected or integrated by this document.

## 1. Scope and separation

Drik Ganita is a named calculation standard in the application. Traditional Vakya Panchangam remains a separate standard with its own source rules, calculation implementation, fixtures, and displayed label. Never combine values from the two standards in one result.

This contract covers astronomical inputs and derived Panchangam boundaries. It does not define festival observance rules, local temple customs, or astrology interpretations.

## 2. Calendar interval and time model

- Supported calendar dates: 1940-01-01 through 2100-12-31, subject to the selected ephemeris data coverage and tested accuracy.
- Store instants as UTC or an explicit-offset ISO-8601 timestamp. Never interpret an offset-free timestamp as UTC implicitly.
- Convert instants to the selected location's IANA timezone only for local civil-date display and local-day grouping.
- Preserve the exact UTC instant for every tithi, nakshatra, yoga, and karana transition.
- Use the engine's documented TT/TDB conversion and Delta-T model. Record the model/version in every generated reference result.

## 3. Required calculation conventions

These are required explicit settings, not hidden defaults:

- Observer centre: geocentric for Sun/Moon longitudes used by tithi, nakshatra, yoga, and karana.
- Longitude type: explicitly identify apparent or mean, and the ecliptic/equinox reference epoch.
- Zodiac: sidereal for traditional Panchangam divisions.
- Ayanamsa: explicitly named and versioned. Lahiri/Chitrapaksha may be evaluated as the initial candidate, but must be confirmed against the chosen Drik reference almanac before release.
- Precession, nutation, aberration, light-time, and refraction: document the exact flags used for each output. Do not compare outputs with mismatched flags.
- Sunrise/sunset: topocentric observer location, latitude, longitude, elevation, timezone, solar limb convention, atmospheric refraction convention, and polar/exception handling must be recorded separately from geocentric Panchangam longitudes.

## 4. Derived Panchangam definitions

Let S be the selected sidereal solar longitude and M the selected sidereal lunar longitude, normalized to [0, 360).

- Tithi index: floor(normalize(M - S) / 12 degrees), with a documented mapping from index to the chosen tradition's name and numbering.
- Nakshatra index: floor(M / (13 degrees 20 minutes)), with a documented mapping and any tradition-specific boundary convention.
- Yoga index: floor(normalize(M + S) / (13 degrees 20 minutes)), with a documented mapping.
- Karana: each half-tithi interval, derived from the Sun-Moon elongation boundary at 6-degree increments, using a documented naming sequence and fixed-karana rules.

The engine must solve transition instants, not merely sample at midnight or at a fixed time step. Root-finding tolerance and convergence criteria must be recorded. Boundary instants belong to one interval only; adjacent intervals must meet without overlap or gap within the declared numerical tolerance.

## 5. Location contract

- Use the selected location's validated latitude, longitude, elevation (when available), and IANA timezone.
- State-level representative coordinates are provisional and must not be presented as precise for every town in a state.
- For user-selected city or GPS coordinates, retain the exact coordinate provenance and precision.
- Panchangam geocentric longitudes should not change merely because the user changes town within the same timezone; local sunrise/sunset and local date grouping can change.

## 6. Reference comparison policy

For the requested coverage 1940-2100, JPL DE440 is the preferred first comparison target for dates within its stated coverage because JPL documents it as more accurate than DE441 for the current era. DE441 is a valuable extended-range reference, but it is not automatically the most accurate choice for dates in the current century.

Swiss Ephemeris and JPL must be compared using matched:
- UTC instant and time-scale conversion;
- target body and centre (geocentric versus topocentric);
- coordinate frame and ecliptic/equinox;
- apparent/mean convention and correction flags;
- units and longitude normalization.

A mismatch in settings is a failed comparison setup, not evidence that one engine is inaccurate. Horizons is a reference-query service, not an offline runtime dependency. Production calculation must work offline after installation.

Swiss Ephemeris data and software must not be assumed to be DE441. The selected Swiss Ephemeris version, data files, and underlying ephemeris source must be recorded from its official documentation and distribution.

## 7. Fixture provenance

Every accepted reference fixture must include:
- fixture ID and local date/time;
- exact UTC instant;
- location and coordinates where relevant;
- target body and observer centre;
- reference provider, ephemeris ID/version, retrieval date, and complete query settings;
- coordinate frame, ecliptic/equinox, time scale, correction flags, and units;
- expected longitude or transition instant;
- permitted tolerance and the reason for that tolerance;
- source URL and licence/redistribution status.

Do not create expected values by copying the application output. Do not fabricate fixtures or mark a test passed without independently retrieved reference values and reproducible settings.

## 8. Acceptance gates

1. Ayanamsa and Drik reference convention are agreed and documented.
2. Swiss Ephemeris distribution version and data files are pinned.
3. Software/data licensing decision is recorded before bundling or distribution.
4. Independent reference fixtures cover ordinary dates, month/year boundaries, leap years, and selected dates across 1940-2100.
5. Sun and Moon longitudes pass the agreed angular tolerance.
6. Tithi, nakshatra, yoga, and karana transition instants pass the agreed time tolerance.
7. Sunrise/sunset pass separate location-based tests.
8. Offline calculations succeed with no runtime dependency on Horizons or other web services.

## 9. Current blockers

- The repository currently has no root LICENSE file visible in the repository listing. The app's intended project licence/distribution terms need to be decided.
- Swiss Ephemeris requires a choice between AGPL compliance and its professional licence before distribution of software containing it.
- The exact Drik almanac convention and ayanamsa still need confirmation.
- Numerical reference fixtures have not yet been acquired; no astronomical accuracy claim is made at this stage.
