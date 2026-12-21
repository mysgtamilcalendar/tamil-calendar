# USNO astronomical sunrise/sunset comparison results

Date of acquisition: 20 December 2026  
USNO API: Astronomical Applications API v4.0.1, Complete Sun and Moon Data for One Day  
Swiss library: Swiss Ephemeris 3.02.00 via `swe3wasm@3.2.0`  
Workflow: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50574046344  
Artifact: `usno-swiss-sunrise-comparison` (artifact ID 17344412078; 30-day retention)

## Method

Compared the Swiss Ephemeris **astronomical** rise/set convention with USNO conventional sunrise/sunset. Both use apparent upper-limb sunrise with average atmospheric refraction. The sample used zero observer elevation for Swiss Ephemeris, matching the USNO one-day API's default sea-level reference, and UTC+8 local time. Coordinates were copied from the current app's `STATE_COORDS` table; they are not independently surveyed or verified.

All 17 locations currently listed by the app were included:
- Perlis
- Kedah
- Penang
- Perak
- Selangor
- Kuala Lumpur
- Putrajaya
- Negeri Sembilan
- Melaka
- Johor
- Pahang
- Terengganu
- Kelantan
- Labuan
- Sabah
- Sarawak
- Singapore

Six representative locations (Perlis, Penang, Kuala Lumpur, Sabah, Sarawak and Singapore) received monthly 2026 samples plus the 29 February 2024 leap-day sample (13 dates each). The other 11 locations received seasonal samples on 20 March, 21 June and 20 December 2026 (3 dates each).

The difference is Swiss time minus USNO time. USNO publishes event times to the nearest minute; differences therefore include USNO rounding. Negative means Swiss Ephemeris is earlier.

## Results

Maximum absolute difference by location (Swiss time minus USNO time):

| Location | Samples | Maximum sunrise difference | Maximum sunset difference |
|---|---:|---:|---:|
| Perlis | 13 | 31 s | 32 s |
| Kedah | 3 | 25 s | 5 s |
| Penang | 13 | 33 s | 29 s |
| Perak | 3 | 19 s | 26 s |
| Selangor | 3 | 22 s | 17 s |
| Kuala Lumpur | 13 | 29 s | 29 s |
| Putrajaya | 3 | 31 s | 22 s |
| Negeri Sembilan | 3 | 30 s | 25 s |
| Melaka | 3 | 25 s | 26 s |
| Johor | 3 | 31 s | 20 s |
| Pahang | 3 | 7 s | 30 s |
| Terengganu | 3 | 18 s | 29 s |
| Kelantan | 3 | 24 s | 22 s |
| Labuan | 3 | 23 s | 16 s |
| Sabah | 13 | 28 s | 32 s |
| Sarawak | 13 | 33 s | 31 s |
| Singapore | 13 | 32 s | 31 s |

## Outcome

- 111 location/date samples completed across all 17 app locations.
- 222 event comparisons completed (111 sunrise and 111 sunset).
- Maximum absolute sunrise difference: **33 seconds** (Kuching).
- Maximum absolute sunset difference: **32 seconds**.
- All sampled differences are within the proposed 60-second engineering target.

This is a successful **sampled model-to-model comparison**, not a blanket accuracy certification. USNO output is minute-rounded and USNO cautions that actual observed sunrise/set may differ by a minute or more due to atmospheric conditions and local topography. It does not validate the separate Hindu middle-limb (centre-of-disc/no-refraction) convention. Drik Panchang's published utility displays both Edge and Middle Limb and identifies Edge as its current default; this is a benchmark lead only, not confirmation that the selected Drik Ganita reference for this app uses the same setting.

## Remaining gates

1. Add dense samples around sunrise, date-rollover and Panchangam transition boundaries; current coordinate values still need independent verification.
2. Confirm the final elevation and atmospheric settings expected for calendar display.
3. Confirm the exact Drik Ganita reference sunrise convention (upper edge or middle limb), then obtain edition-matched values and compare transition-day assignment.
4. Validate all supported location coordinates and timezone identifiers.
5. Keep the isolated engine out of the production calendar until the reference and boundary gates are complete.

## References

- USNO API documentation: https://aa.usno.navy.mil/data/api.html
- USNO one-day Sun and Moon data service: https://aa.usno.navy.mil/data/RS_OneDay
- USNO rise/set definitions and accuracy limitations: https://aa.usno.navy.mil/faq/RST_defs
- Drik sunrise protocol: `docs/DRIK_SUNRISE_PROTOCOL.md`


## Expanded USNO Sun/Moon benchmark (21 December 2026)

The separate repeatable CI acquisition now covers 17 locations on four dates (20 March 2026, 21 June 2026, 20 December 2026 and 29 February 2024), for 68 location/date responses.

- 136 sunrise/sunset events compared; maximum rounded-minute difference: 1 minute.
- 136 Moonrise/Moonset presence cases checked; 133 non-null lunar events compared.
- Maximum rounded-minute Moonrise/Moonset difference: 1 minute.
- No lunar event-presence mismatches.
- Raw responses are retained only in the temporary CI artifact, not committed.

The lunar reference uses the USNO's documented apparent upper-limb convention, including lunar semidiameter, horizontal parallax and adopted horizontal refraction. This validates the experimental Swiss apparent upper-limb implementation against USNO at the current representative coordinates. It does not validate the Hindu middle-limb sunrise convention or certify the final production Panchangam sunrise choice.

Workflow: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50783184323
