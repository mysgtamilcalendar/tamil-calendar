# Experimental solar-day periods

**Status:** experimental; not connected to production UI or production JSON.

## Inputs and time basis

The module `src/astro/day-periods.js` accepts the selected location's:
- sunrise UT1;
- sunset UT1;
- following sunrise UT1;
- local Gregorian date (for weekday rules).

The daily diagnostic chooses the explicit sunrise convention and passes the matching sunrise/sunset pair. All returned boundaries remain Julian UT1 values; the diagnostic adds local timestamps with the location's IANA time zone.

The Parabhava 2026-2027 instructions state that Rahu Kalam, Horai and other daily good/bad periods must be calculated using each city's daily sunrise and sunset and day length. The publisher also gives an explicit description of Abhijit and Brahma Muhurta: 15 muhurtas in the day and 15 at night, Abhijit as the 8th daytime muhurta and Brahma as the 14th nighttime muhurta (printed page 172).

## Implemented experimental periods

- Rahu Kalam: standard weekday-specific segment of the daytime divided into eight equal segments.
- Yamaganda: standard weekday-specific segment of the daytime divided into eight equal segments.
- Gulika Kalam: standard weekday-specific segment of the daytime divided into eight equal segments.
- Abhijit Muhurta: 8th of 15 equal daytime muhurtas.
- Brahma Muhurta: 14th of 15 equal nighttime muhurtas.
- Hora: 12 equal daytime and 12 equal nighttime planetary hours, using the standard Chaldean planetary order and weekday lord.

The weekday segment tables and Hora planetary order are standard assumptions pending confirmation that they match the publisher's implementation. Abhijit/Brahma positions follow the publisher's written page-172 description; exact rounding and edge conventions still require confirmation.

## Not yet implemented

- Durmuhurta: requires a verified weekday/seasonal rule table and reference comparison.
- Choghadiya: not part of the verified Parabhava source rules reviewed so far; do not generate it by guessing.
- Festival-specific, tithi-specific or nakshatra-specific muhurta overrides.
- Publisher-specific local-city corrections beyond the selected location's solar events.

## Tests

- Weekday segment indices are tested for all seven weekdays.
- Day and night Hora arrays are checked for continuity and planetary sequence.
- Abhijit/Brahma are checked against their 8th-day/14th-night fractional positions.
- The daily diagnostic checks period containment for all 17 configured locations across four seasonal dates.
- GitHub Actions passed on commit `96311a18f9e7da9ba78fd4b8bafa132ed707ed39`: 59 tests passed, 0 failed.

Passing tests show internal arithmetic and interval consistency only. They do not certify the weekday sequence, Hora conventions, or publisher-specific output. Do not copy these results into production calendar data until the source rules are confirmed and cross-checked.


## Gowri Panchangam and Choghadiya distinction

The Parabhava PDF index identifies a separate Gowri Panchangam table on printed page 152. It contains eight daytime and eight nighttime slots, with named categories and a weekday-specific sequence. The same page classifies several categories as favorable and others as unfavorable.

This is **Gowri Panchangam**, not Choghadiya. Do not relabel the publisher's Gowri slots as Choghadiya or fill the existing Choghadiya field with Gowri values. The sequence table has not been copied into source code because written permission to reproduce publisher table data has not been obtained. The project should either obtain permission and implement Gowri as its own feature, or use a separately verified Choghadiya standard.

The PDF's Good Horai Time Chart (printed page 149) is a list of favorable Hora windows, not sufficient by itself to confirm the exact planetary-Hora calculation sequence. The experimental planetary Hora sequence therefore remains an assumption pending confirmation.


## Additional festival time windows

- Madhyahna: third of five equal daytime parts (2/5 to 3/5 of daylight).
- Aparahna: fourth of five equal daytime parts (3/5 to 4/5 of daylight).
- Pradosha Kala: first three of the 15 equal nighttime muhurtas after sunset (3/15 of night).
- Nishita Kala: 8th of 15 equal nighttime muhurtas (7/15 to 8/15 of night).

These are experimental windows for later festival-specific rules; the current Kannan Malaysia/Singapore conventions still need confirmation. The Pradosha window is used to produce a Trayodashi candidate when any part of the window overlaps; a separate adjacent-day resolver is still required when two evenings qualify.


## Validation

GitHub Actions passed on commit `78998c730adbcfe4aed0b6d5bd51a6501cab6622`: 81 tests passed, 0 failed.
