# Sunrise and Sunset — Production Integration Audit

**Review date:** 22 December 2026  
**Product:** MY & SG CALENDAR  
**Decision:** Do not connect the experimental solar-event module to the production calendar until its reference validation and time-zone/location requirements are complete.

## Executive findings

The repository contains an experimental Swiss Ephemeris module at `src/astro/sunrise.js`. It calculates two deliberately separate solar-event conventions:

- Apparent astronomical upper-limb sunrise/sunset with atmospheric inputs.
- Hindu middle-limb sunrise/sunset using the Swiss Ephemeris Hindu rising flag.

The module is currently not imported by the production `index.html` application. The live `getPanch()` path continues to use simplified solar/lunar formulas and does not derive sunrise and daily periods from the selected location's coordinates. The UI correctly discloses that the Panchangam preview is approximate and that sunrise/daily timings are not yet location-derived.

## Integration and correctness issues identified

1. **No production integration:** The experimental module is not wired into the live calendar. This is safer than silently promoting an unvalidated calculation.
2. **Separate location implementations:** The live application contains its own `STATE_COORDS` and timezone selection logic, separate from `src/data/locations.js`. This creates drift risk. The new location-registry tests do not yet prove that the live UI consumes the registry.
3. **Birth-place timezone logic:** `birthPlaceTimeZone()` currently selects Singapore's zone for Singapore and Kuala Lumpur's zone for other birth places. This does not explicitly distinguish Sabah/Sarawak/Labuan using `Asia/Kuching`. Modern civil time is UTC+08:00 across Malaysia, but historical time-zone conversion must use the correct IANA zone and be validated before birth-chart results are treated as accurate.
4. **Fallback coordinates:** The audit found that `lagnaLongitude()` fell back to Penang when an unknown location key was supplied. This was corrected: unknown keys now return no Lagna result, and a regression test protects this behaviour. The rest of the production app still needs to consume the shared location registry.
5. **Time-scale wording:** The experimental module labels its returned Julian day as UT1, but its conversion path begins with UTC and Swiss Ephemeris UTC conversion. The exact time-scale treatment and delta-T handling must be reviewed against the chosen ephemeris API and documented precisely before production use.
6. **Convention decision:** The correct sunrise convention for the selected Drik or Traditional Vakya edition must be confirmed with the publisher. Astronomical upper-limb and Hindu middle-limb values are not interchangeable.
7. **Elevation and atmosphere:** Registry entries do not yet provide verified elevation. Pressure/temperature defaults are model assumptions and must not be confused with local observed conditions.
8. **Validation limits:** Existing sunrise matrix tests cover 17 registered points on three seasonal dates. They check event existence, local date, ordering and convention ordering. They do not certify coordinates, all dates, historical local-day assignment, publisher agreement or minute-level accuracy.

## Safe next implementation sequence

1. Make the production app resolve selected location from the shared location registry, with no silent fallback for unknown keys.
2. Make birth-place time-zone resolution use the same registry and IANA time-zone identifiers.
3. Add unit tests for every location and historical timezone edge cases.
4. Agree and document Drik and Vakya sunrise conventions with a permission-cleared reference source.
5. Expand independent sunrise/sunset reference comparisons across locations and dates.
6. Only then integrate the selected validated engine behind an explicit calculation-standard setting, preserving the current approximate warning until acceptance criteria pass.
7. Validate downstream Rahu Kalam, Yamagandam, Gulika, Hora and other daily periods against the selected tradition's rules.

## Release decision

**Blocking.** The live app remains an approximate preview for Panchangam and daily timings. The experimental solar-event engine is not production-ready. This audit does not certify sunrise accuracy and does not approve store publication.
