# Malaysia and Singapore Location Registry Audit

**Review date:** 22 December 2026  
**Scope:** Location identifiers, representative coordinates, IANA time zones, and consistency with the existing regional Panchangam JSON files.

## Findings

- The application currently defines 17 selectable regional entries: 16 Malaysian states/federal territories and Singapore.
- Each entry has latitude, longitude, an IANA time-zone identifier, Tamil and English labels, and a `coordinateStatus` of `provisional`.
- The current registry uses `Asia/Kuala_Lumpur` for Peninsular Malaysia, `Asia/Kuching` for Labuan/Sabah/Sarawak, and `Asia/Singapore` for Singapore.
- The existing 17 regional Panchangam JSON files use the same coordinates and time-zone identifiers as the registry for their included dates.
- The currently checked regional files cover only 1–31 December 2026. This is not evidence of complete annual or historical coverage.
- The coordinates are representative regional/city points, not precise coordinates for every town or for an individual user's location.
- The coordinate registry itself states that these values are provisional. This audit checks internal consistency and valid coordinate/time-zone formats; it does not certify geographic accuracy against authoritative geospatial sources.

## Automated regression coverage

`tests/location-registry.test.js` checks:

1. Exactly the expected 17 location identifiers are present, without duplicates.
2. Every entry has valid numeric latitude/longitude ranges.
3. Each entry uses the expected IANA time zone and is accepted by the runtime time-zone database.
4. Every existing date in each regional JSON file uses the same reference coordinates and time zone as the registry.
5. Unknown location identifiers return `null` rather than silently resolving to an invented location.

## Remaining work before location-based production calculations

- Independently verify each representative coordinate against an authoritative geospatial source and document its source.
- Decide whether the product should use one representative point per region, a selectable city list, or device/user-selected coordinates.
- Ensure the chosen coordinates flow consistently into sunrise, sunset, Lagna, and all location-dependent Panchangam calculations.
- Validate local-day assignment and time-zone behaviour at boundaries, including historical dates and regional edge cases.
- Do not label representative regional values as precise personal-location calculations.

## Release-gate impact

This audit and its tests improve internal data consistency only. Gate 1 (calendar correctness), Gate 2 (regional behaviour), and Gate 3 (offline coverage) remain open. Production Panchangam accuracy and store submission are not approved by this audit.

## Follow-up correction — sunrise location matrix

The sunrise matrix originally maintained a second hard-coded copy of regional coordinates and passed `Asia/Kuala_Lumpur` for every location, including Singapore and East Malaysia. This could allow the test to drift from the location registry and would not exercise the registered regional IANA time zones.

The matrix now imports `LOCATIONS` and uses each entry's latitude, longitude and `timeZone`. It still checks three seasonal dates and both explicit sunrise conventions for all 17 entries. This is a test-coverage correction; it does not connect the experimental sunrise module to the production UI or certify the coordinates.
