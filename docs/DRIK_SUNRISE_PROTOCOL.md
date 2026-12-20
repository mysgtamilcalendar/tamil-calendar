# Drik sunrise and sunset validation protocol

Status: **isolated implementation and tests pass; astronomical upper-limb events passed 111 USNO comparisons across all 17 app locations; the exact sunrise convention for the selected Drik Ganita reference is not yet confirmed.**

## Keep the two definitions explicit

Swiss Ephemeris supports two different solar rise/set conventions:

1. **Astronomical upper limb** — the apparent upper edge of the solar disc reaches the horizon. This includes the solar semidiameter and atmospheric refraction and uses the observer's local/topocentric horizon.
2. **Hindu middle limb** — the centre of the solar disc reaches the horizon, without atmospheric refraction. Swiss Ephemeris uses the geocentric Sun and ignores its small ecliptic latitude.

The second convention is not a universal definition for every Panchangam. It must not be labelled simply as “the Panchangam sunrise” without naming the source and rule set.

## Public Drik Panchang methodology lead

Drik Panchang's published sunrise utility displays both **Edge** and **Middle Limb** values. Its current settings page identifies **Edges** as the default and says it uses the Sun's upper edge with refraction; it also says elevation is disabled by default. The same utility explains that Panchang makers do not all use the same sunrise definition.

This is a useful public benchmark lead, not proof that every Drik Ganita almanac follows the same setting. The app must identify the exact reference almanac/edition and its configuration before selecting a production day-assignment convention. Do not copy its code or redistribute its displayed data without permission.

References:
- Drik Panchang sunrise definitions and current settings: https://www.drikpanchang.com/panchang/sunrise/panchang-sunrise.html
- Drik Panchang settings: https://www.drikpanchang.com/settings/drikpanchang-settings.html
- Drik Panchang FAQ on Hindu sunrise: https://www.drikpanchang.com/faq/faq-ans2.html

## Calculation outputs

The isolated module in `src/astro/sunrise.js` returns separate fields. Its automated core tests cover Penang, Singapore, a historical date and three seasonal dates across all 17 configured app locations; the latest successful all-location test run is https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50574162563. These tests validate calculations at the configured coordinates, not the accuracy of those coordinates.

- `astronomicalUpperLimb.sunrise` / `astronomicalUpperLimb.sunset`
- `hinduMiddleLimb.sunrise` / `hinduMiddleLimb.sunset`

Each event includes its UT1 Julian day and local date/time. The `conventions` object describes each method. The module is not connected to the live calendar UI.

## Swiss Ephemeris implementation contract

Use the pinned `swe3wasm@3.2.0` package (Swiss Ephemeris 3.02.00). Its JavaScript API exposes the C function as `rise_trans()`, with output fields `retflag`, `tret` and `serr`.

- Body: `SE_SUN`.
- Event: `SE_CALC_RISE` or `SE_CALC_SET`.
- Ephemeris: `SEFLG_SWIEPH`.
- Astronomical upper limb: default rise/set event flags; pressure and temperature are explicit inputs. If pressure is zero, Swiss Ephemeris estimates it from observer elevation and temperature.
- Hindu middle limb: OR the event with `SE_BIT_HINDU_RISING`. Swiss Ephemeris documents this flag as combining no refraction, disc centre and geocentric Sun without ecliptic latitude. Pressure, temperature and observer elevation do not affect this convention.
- Observer coordinates: east-positive longitude, north-positive latitude, elevation in metres above sea level.
- Start the search at the selected local civil date's midnight converted to UT1; convert returned UT1 event instants to local civil time only for presentation. Do not add a fixed UTC offset to a Julian day by hand.
- Treat `retflag = -2` as no rise/set event, and `retflag = ERR` as a calculation error. Never substitute a guessed time.

The `swe3wasm` maintainer's `examples/rise_set.mjs` demonstrates the package call shape and local-time conversion. The Swiss Ephemeris manual, section 8.12.1, defines the distinction between astronomical and Hindu rising.

## Astronomical upper-limb comparison with USNO

The USNO Complete Sun and Moon Data API provides an independent cross-check for conventional astronomical sunrise and sunset. Its one-day endpoint uses the apparent upper limb with average atmospheric refraction and returns local-time phenomena. The comparison used zero observer elevation for Swiss Ephemeris, matching the USNO endpoint's default sea-level reference, and UTC+8.

The automated comparison completed successfully across all 17 app locations. It collected 111 location/date samples and 222 event comparisons. Six representative locations received monthly 2026 sampling plus a 2024 leap-day case; the other 11 locations received three seasonal samples each. All comparisons were within the proposed 60-second target. Maximum absolute differences were 33 seconds for sunrise and 32 seconds for sunset.

Coordinates were copied from the app's existing `STATE_COORDS` table and are not independently surveyed. USNO output is rounded to the nearest minute; this is a sample-level model comparison, not a guarantee of actual observed sunrise.

See `docs/USNO_SUNRISE_RESULTS.md` and workflow run:
https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50574046344

## Remaining validation work

- Confirm the exact Drik Ganita reference almanac/edition and whether it uses upper-edge or middle-limb sunrise for daily assignment.
- Compare the selected convention against licensed, edition-matched reference values. USNO cannot validate the Hindu middle-limb convention.
- Independently verify the 17 app coordinates and determine whether location elevation should be zero or city-specific.
- Add dense samples around sunrise, date rollover and Tithi/Nakshatra transition boundaries.
- Keep the two outputs separately labelled in the UI; never silently substitute one for the other.

## Acceptance and release gates

- No fixed clock-time or longitude-offset approximation.
- Each event is returned as a UT1 instant and converted to the selected location's local date/time.
- Sunrise and sunset must be ordered and belong to the intended local civil date.
- No missing or duplicated events; explicit handling for no-event/error returns.
- Both event conventions must be independently tested.
- The proposed 60-second target applies only to matched astronomical upper-limb model/reference settings and rounded reference data; it does not apply to Hindu middle-limb results.
- Do not use either event in production day assignment until the chosen Drik reference convention and transition-date comparisons are documented.

## References

- Swiss Ephemeris 3.02.00 programming manual, sections 8.12-8.12.1: https://www.astro.com/swisseph/swephprg3.htm
- swe3wasm 3.2.0 README and rise/set example: https://github.com/aloistr/swe3wasm
- U.S. Naval Observatory, Complete Sun and Moon Data API: https://aa.usno.navy.mil/data/api.html
- U.S. Naval Observatory, Rise, Set, and Twilight Definitions: https://aa.usno.navy.mil/faq/RST_defs
