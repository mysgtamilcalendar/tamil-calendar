# Drik sunrise and sunset validation protocol

Status: **isolated implementation and tests pass; 15 astronomical location/date comparisons against USNO are within the proposed 60-second target; edition-matched Drik Hindu-rising validation remains pending.**

## Why two event definitions must be kept separate

Swiss Ephemeris documents two distinct definitions:

1. **Astronomical sunrise/sunset**: the apparent upper limb of the solar disk meets the horizon. This includes solar semidiameter and atmospheric refraction and uses the observer's local/topocentric horizon.
2. **Hindu Panchangam sunrise/sunset**: the solar disk centre meets the horizon, with no atmospheric refraction; the calculation uses the geocentric Sun and ignores its small ecliptic latitude.

Swiss Ephemeris exposes the second convention with `SE_BIT_HINDU_RISING`. It is not a cosmetic display option: the two event times differ, and Panchangam day assignment can change near a Tithi or Nakshatra boundary. The application must never silently use one convention for the other.

## Proposed calculation outputs

Keep separate fields in the calculation layer:

- `astronomicalSunriseUt1` / `astronomicalSunsetUt1`
- `panchangamSunriseUt1` / `panchangamSunsetUt1`

The selected Drik reference almanac must determine which event definition controls the traditional day assignment. Until that reference convention is confirmed, do not connect either value to the production calendar.

## Current isolated implementation

Implemented in `src/astro/sunrise.js` as `calculateSolarEvents()`. It returns separate astronomical and Panchangam sunrise/sunset values, keeps event instants in UT1, converts local midnight using IANA time-zone rules, and formats results in the selected local zone. Automated tests cover Penang and Singapore, a historical date, date boundaries, convention ordering and invalid inputs. Latest successful core test run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50572604804. This module is not connected to the production calendar UI.

## Swiss Ephemeris implementation contract

Use the pinned `swe3wasm@3.2.0` package (Swiss Ephemeris 3.02.00). Its JavaScript API exposes the C function as `rise_trans()`, with the C arguments in the same order and output fields `retflag`, `tret` and `serr`.

- Body: `SE_SUN`.
- Event: `SE_CALC_RISE` or `SE_CALC_SET`.
- Ephemeris: `SEFLG_SWIEPH`.
- Panchangam convention: OR the event with `SE_BIT_HINDU_RISING`.
- Astronomical convention: use the default event flags (apparent upper limb with refraction).
- Observer coordinates: east-positive longitude, north-positive latitude, elevation in metres above sea level.
- For astronomical events, pressure and temperature are explicit inputs. If pressure is zero, Swiss Ephemeris estimates it from observer elevation and temperature. Record the actual inputs in every result.
- For Hindu events, pressure, temperature and observer elevation do not affect the convention described by Swiss Ephemeris.
- Start the search at the selected local civil date's midnight converted to UT1; convert returned UT1 event instants to local civil time only for presentation. Do not add a fixed UTC offset to a Julian day by hand.
- Treat `retflag = -2` as no rise/set event, and `retflag = ERR` as a calculation error. Never substitute a guessed time.

The `swe3wasm` maintainer's `examples/rise_set.mjs` demonstrates the package call shape, local-time conversion and result handling. The Swiss Ephemeris 3.02.00 manual, section 8.12 and 8.12.1, defines the event flags and the distinction between astronomical and Hindu rising.

## Independent reference strategy

Use the U.S. Naval Observatory (USNO) Complete Sun and Moon Data API as an independent cross-check for **astronomical** sunrise and sunset. It accepts a date, latitude/longitude and optional time-zone offset, and covers 1700-2100. The documented one-day endpoint uses sea-level height by default; this comparison therefore sets the Swiss observer elevation to zero. The API reports local-time phenomena and null when an event does not occur.

The USNO computational definition is the Sun's centre at a geometric zenith distance of 90.8333 degrees (50 arcminutes below the horizontal plane), representing the upper limb with average refraction. It notes that actual observed times can differ by a minute or more due to atmospheric conditions and local topography. Therefore:
- compare like-for-like astronomical events only;
- record coordinates, elevation, time zone, date, USNO API version and retrieval date;
- account for USNO's published output precision and do not claim observational precision beyond the reference;
- do not use USNO astronomical sunrise as a reference for the Hindu Panchangam sunrise convention;
- obtain a licensed, edition-matched Drik almanac or independently documented Hindu-rising reference before accepting Panchangam sunrise results.

Initial regional reference locations should include Penang, Kuala Lumpur, Kota Kinabalu, Kuching and Singapore. Expand to every supported location after the representative comparison pipeline is stable.

## Astronomical reference comparison outcome

The automated USNO comparison completed successfully across all 17 app locations. It collected 111 location/date samples and 222 event comparisons. Six representative locations received monthly 2026 sampling plus a 2024 leap-day case; the other 11 locations received three seasonal samples each. All comparisons were within the proposed 60-second target. Maximum absolute differences were 33 seconds for sunrise and 32 seconds for sunset. The coordinates were copied from the app's existing `STATE_COORDS` table and are not independently surveyed. See `docs/USNO_SUNRISE_RESULTS.md` and workflow run https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50573830405.

This is sample-level model comparison only. USNO output is minute-rounded and actual atmospheric/local-horizon observations can differ. It does not validate Hindu Panchangam sunrise.

## Remaining validation work

- Acquire and archive USNO astronomical sunrise/sunset fixtures for representative Malaysia and Singapore locations and dates. The initial automated comparison covers five locations (Penang, Kuala Lumpur, Kota Kinabalu, Kuching and Singapore) on three 2026 seasonal dates (March, June and December).
- Compare astronomical event instants with the USNO API using matched coordinates, height, time zone and atmospheric convention; account for its rounding and atmospheric uncertainty.
- Validate Hindu Panchangam sunrise against a licensed, edition-matched Drik almanac or another independently documented Hindu-rising reference.
- Expand tests to every supported location, local date rollover, and dates near Panchangam boundaries.

## Acceptance and release gates

- No fixed clock-time or longitude-offset approximation.
- Each event is returned as a UT1 instant and converted to the selected location's local date/time.
- Sunrise and sunset must be ordered and belong to the intended local civil date.
- No missing or duplicated events; explicit handling for no-event/error returns.
- Astronomical and Panchangam modes must be independently tested.
- The proposed 60-second target applies only to matched model/reference conventions and rounded reference data; it is not a guarantee of actual observed sunrise.
- Do not use either event in production Panchangam day assignment until the chosen Drik reference convention and transition-date comparisons are documented.

## References

- Swiss Ephemeris 3.02.00 programming manual, sections 8.12-8.12.1: https://www.astro.com/swisseph/swephprg3.htm
- swe3wasm 3.2.0 README and rise/set example: https://github.com/aloistr/swe3wasm
- U.S. Naval Observatory, Complete Sun and Moon Data API: https://aa.usno.navy.mil/data/api.html
- U.S. Naval Observatory, Rise, Set, and Twilight Definitions: https://aa.usno.navy.mil/faq/RST_defs
