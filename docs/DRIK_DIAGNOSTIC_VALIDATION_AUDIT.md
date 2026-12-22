# Drik diagnostic validation audit

**Reviewed:** 22 December 2026  
**Scope:** Experimental Drik calculation modules on `main`  
**Decision:** Keep isolated; not approved for production JSON or live UI.

## 1. Verified engineering coverage

The repository contains automated tests for:

- Swiss Ephemeris WASM initialization and Sun/Moon position calculations;
- tithi, nakshatra, yoga and karana angular boundaries;
- sunrise and sunset under two explicitly named conventions;
- lunar rise/set event calculations;
- sunrise-to-next-sunrise diagnostic intervals;
- diagnostic runs across the 17 configured calendar locations and selected dates in the 1940–2100 range;
- weekday mapping and the internal segmentation of Rahu Kalam, Yamaganda and Gulika;
- 12 daytime and 12 nighttime hora intervals;
- provisional solar-month names and month-day numbering;
- candidate festival window overlap logic.

These tests establish software behaviour and internal consistency. They do not by themselves establish that the results match a recognized Malaysian or Singaporean almanac.

## 2. Important distinction: test pass versus calendar validation

Several tests use deliberately constructed intervals or assert that one internal calculation agrees with another internal calculation. Those are useful regression tests, but they are not independent astronomical or traditional reference fixtures.

Before production approval, each major output needs a separately sourced expected value with:
- almanac title, publisher, edition and page or table reference;
- calculation standard (Drik or Vakya);
- location name, coordinates and IANA timezone;
- local-day and sunrise convention;
- date and time precision;
- permission/licence status for storing and redistributing the reference.

Do not describe the full 1940–2100 calendar as independently validated merely because the code executes for dates in that range.

## 3. Specific review findings

### A. Tamil solar-month assignment

`src/astro/drik-solar-month.js` currently implements a provisional sunset rule:
- if sidereal solar ingress is before local sunset, assign the month to that civil date;
- if ingress is at or after local sunset, assign it to the following civil date.

The source comments have been clarified to identify this as provisional, not publisher-validated. Existing tests verify this implementation's internal branch behaviour and selected month names. They do not establish that this is the correct rule for every intended Malaysian/Singaporean calendar tradition or for both Drik and Vakya.

**Required:** obtain the exact publisher rule and independently sourced boundary fixtures before changing the rule or promoting its output.

### B. Day periods and hora

`src/astro/day-periods.js` derives daylight/night intervals from local sunrise, sunset and the next sunrise. Its tests verify weekday segment indexes, interval continuity, and the chosen muhurta/hora arithmetic.

The source itself says publisher-specific Rahu/Yamaganda/Gulika/Hora rules remain unconfirmed. The implementation must remain experimental until the selected publisher's conventions and any city-specific adjustments are confirmed.

### C. Festival dates

`src/festivals/festival-candidates.js` performs tithi/nakshatra overlap checks in named windows. It deliberately returns candidate records and marks them as requiring publisher-rule validation and adjacent-day comparison.

It does not implement the complete decision process for festivals that can shift between adjacent dates, nor does it cover a complete Malaysian/Singaporean festival calendar. Candidate tests prove overlap detection only; they are not a festival-date validation set.

### D. Tithi observances

`src/astro/tithi-observances.js` reports generic sunrise markers and a Pradosha-window overlap. It is not a complete Ekadashi, Pradosham, Amavasai, Pournami or Sashti observance selector. Adjacent-day selection and tradition-specific rules are still required.

### E. Historical/future time handling

The diagnostic code uses Swiss Ephemeris Julian UT values and converts them to local timestamps using IANA time zones. Tests cover representative historical and future dates. Additional independent checks are still needed for Delta-T assumptions, historical civil-time changes, exact boundary rounding, leap-year transitions and every supported location.

## 4. Swiss Ephemeris release/licensing note

Astrodienst's current Swiss Ephemeris 3 page states that the release is based on JPL DE441 and that developers must choose either AGPL or the Swiss Ephemeris Professional License before distributing software containing Swiss Ephemeris or activating a public service. The page says the AGPL route requires the whole software project to be AGPL or compatible.

Official source: https://www.astro.com/swisseph/

This is a project risk register, not a legal opinion. The exact `swe3wasm` wrapper, bundled engine/version, notices, source availability, project-wide licence compatibility and build/distribution obligations still require a full audit.

## 5. Release decision

**Do not connect these modules to the live calendar or generate replacement production datasets yet.**

Blocking evidence:
1. independently sourced Drik fixtures for all core Panchangam values;
2. written publisher clarification of local-day, solar-month and city-handling rules;
3. independently validated festival and observance selection rules;
4. separate authoritative Vakya specification and test fixtures;
5. full licence/dependency and third-party-content review;
6. final regression testing against the exact release build.

The live app and existing production JSON datasets remain unchanged by this audit.
