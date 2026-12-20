# USNO astronomical sunrise/sunset comparison results

Date of acquisition: 20 December 2026  
USNO API: Astronomical Applications API v4.0.1, Complete Sun and Moon Data for One Day  
Swiss library: Swiss Ephemeris 3.02.00 via `swe3wasm@3.2.0`  
Workflow: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50573685294  
Artifact: `usno-swiss-sunrise-comparison` (artifact ID 17344666497; 30-day retention)

## Method

Compared the Swiss Ephemeris **astronomical** rise/set convention with USNO conventional sunrise/sunset. Both use apparent upper-limb sunrise with average atmospheric refraction. The sample used zero observer elevation for Swiss Ephemeris, matching the USNO one-day API's default sea-level reference, and UTC+8 local time for all five locations.

Locations:
- Penang: 5.4164 N, 100.3327 E
- Kuala Lumpur: 3.1390 N, 101.6869 E
- Kota Kinabalu: 5.9804 N, 116.0735 E
- Kuching: 1.5533 N, 110.3592 E
- Singapore: 1.3521 N, 103.8198 E

Dates: one date in each month of 2026, plus 29 February 2024 (13 dates per location).

The difference is Swiss time minus USNO time. USNO publishes event times to the nearest minute; differences therefore include USNO rounding. Negative means Swiss Ephemeris is earlier.

## Results

The table gives the maximum absolute difference across each location's 13 date samples.

| Location | Samples | Maximum sunrise difference | Maximum sunset difference |
|---|---:|---:|---:|
| Penang | 13 | 29 s | 32 s |
| Kuala Lumpur | 13 | 29 s | 29 s |
| Kota Kinabalu | 13 | 28 s | 32 s |
| Kuching | 13 | 33 s | 31 s |
| Singapore | 13 | 32 s | 31 s |

Dates: 15 January, 15 February, 20 March, 15 April, 15 May, 21 June, 15 July, 15 August, 15 September, 15 October, 15 November and 20 December 2026; plus 29 February 2024.

## Outcome

- 65 location/date samples completed (13 dates at each of five locations).
- 130 event comparisons completed (65 sunrise and 65 sunset).
- Maximum absolute sunrise difference: **33 seconds** (Kuching).
- Maximum absolute sunset difference: **32 seconds**.
- All sampled differences are within the proposed 60-second engineering target.

This is a successful **sampled model-to-model comparison**, not a blanket accuracy certification. USNO output is minute-rounded and USNO cautions that actual observed sunrise/set may differ by a minute or more due to atmospheric conditions and local topography. It does not validate the Hindu Panchangam centre-of-disc/no-refraction sunrise convention.

## Remaining gates

1. Add dense samples around sunrise, date-rollover and Panchangam transition boundaries; monthly sampling is now complete for the five representative locations.
2. Confirm the final elevation and atmospheric settings expected for calendar display.
3. Obtain an edition-matched Drik reference for Hindu Panchangam sunrise and compare transition-day assignment.
4. Validate all supported location coordinates and timezone identifiers.
5. Keep the isolated engine out of the production calendar until the reference and boundary gates are complete.

## References

- USNO API documentation: https://aa.usno.navy.mil/data/api.html
- USNO one-day Sun and Moon data service: https://aa.usno.navy.mil/data/RS_OneDay
- USNO rise/set definitions and accuracy limitations: https://aa.usno.navy.mil/faq/RST_defs
- Drik sunrise protocol: `docs/DRIK_SUNRISE_PROTOCOL.md`
