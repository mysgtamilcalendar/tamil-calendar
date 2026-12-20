# USNO astronomical sunrise/sunset comparison results

Date of acquisition: 20 December 2026  
USNO API: Astronomical Applications API v4.0.1, Complete Sun and Moon Data for One Day  
Swiss library: Swiss Ephemeris 3.02.00 via `swe3wasm@3.2.0`  
Workflow: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50573482978  
Artifact: `usno-swiss-sunrise-comparison` (artifact ID 17344168855; 30-day retention)

## Method

Compared the Swiss Ephemeris **astronomical** rise/set convention with USNO conventional sunrise/sunset. Both use apparent upper-limb sunrise with average atmospheric refraction. The sample used zero observer elevation for Swiss Ephemeris, matching the USNO one-day API's default sea-level reference, and UTC+8 local time for all five locations.

Locations:
- Penang: 5.4164 N, 100.3327 E
- Kuala Lumpur: 3.1390 N, 101.6869 E
- Kota Kinabalu: 5.9804 N, 116.0735 E
- Kuching: 1.5533 N, 110.3592 E
- Singapore: 1.3521 N, 103.8198 E

Dates: 20 March, 21 June and 20 December 2026.

The difference is Swiss time minus USNO time. USNO publishes event times to the nearest minute; differences therefore include USNO rounding. Negative means Swiss Ephemeris is earlier.

## Results

| Location | Date | Sunrise difference | Sunset difference |
|---|---|---:|---:|
| Penang | 20 Mar 2026 | -2 s | +28 s |
| Penang | 21 Jun 2026 | +16 s | -26 s |
| Penang | 20 Dec 2026 | -19 s | +30 s |
| Kuala Lumpur | 20 Mar 2026 | -29 s | +3 s |
| Kuala Lumpur | 21 Jun 2026 | -9 s | +10 s |
| Kuala Lumpur | 20 Dec 2026 | +19 s | +2 s |
| Kota Kinabalu | 20 Mar 2026 | +2 s | +30 s |
| Kota Kinabalu | 21 Jun 2026 | +18 s | -25 s |
| Kota Kinabalu | 20 Dec 2026 | -19 s | +32 s |
| Kuching | 20 Mar 2026 | -11 s | +22 s |
| Kuching | 21 Jun 2026 | -6 s | -18 s |
| Kuching | 20 Dec 2026 | -8 s | +5 s |
| Singapore | 20 Mar 2026 | -2 s | +31 s |
| Singapore | 21 Jun 2026 | +25 s | +31 s |
| Singapore | 20 Dec 2026 | -19 s | -24 s |

## Outcome

- 15 location/date samples completed.
- 30 event comparisons completed (15 sunrise and 15 sunset).
- Maximum absolute sunrise difference: **29 seconds**.
- Maximum absolute sunset difference: **32 seconds**.
- All sampled differences are within the proposed 60-second engineering target.

This is a successful **sampled model-to-model comparison**, not a blanket accuracy certification. USNO output is minute-rounded and USNO cautions that actual observed sunrise/set may differ by a minute or more due to atmospheric conditions and local topography. It does not validate the Hindu Panchangam centre-of-disc/no-refraction sunrise convention.

## Remaining gates

1. Expand the astronomical comparison across more dates, including month boundaries and a denser seasonal sample.
2. Confirm the final elevation and atmospheric settings expected for calendar display.
3. Obtain an edition-matched Drik reference for Hindu Panchangam sunrise and compare transition-day assignment.
4. Validate all supported location coordinates and timezone identifiers.
5. Keep the isolated engine out of the production calendar until the reference and boundary gates are complete.

## References

- USNO API documentation: https://aa.usno.navy.mil/data/api.html
- USNO one-day Sun and Moon data service: https://aa.usno.navy.mil/data/RS_OneDay
- USNO rise/set definitions and accuracy limitations: https://aa.usno.navy.mil/faq/RST_defs
- Drik sunrise protocol: `docs/DRIK_SUNRISE_PROTOCOL.md`
