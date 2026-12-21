# Drik Ganita independent validation plan

Prepared: 2026-12-20

Status: **experimental solver and expanded self-consistency tests pass CI; independent ephemeris comparison fixtures are still pending. The Drik engine is not approved for production use.**

## Current implementation

`src/astro/drik-panchangam.js` calculates sidereal Sun/Moon longitudes using Swiss Ephemeris 3 with Lahiri ayanamsa, then finds the next angular boundaries for:

- Tithi: elongation of Moon minus Sun, 12° segments;
- Nakshatra: sidereal Moon longitude, 27 equal segments;
- Yoga: sum of sidereal Sun and Moon longitudes, 27 equal segments;
- Karana: 6° half-tithi segments, with the traditional seven movable and four fixed names.

The solver brackets the next boundary and bisects to a configurable time tolerance. The current tests establish basic bounds, wrapping, supported date-span finiteness and internal boundary crossing, including checks at 1940, 1984, 2026 and 2100. GitHub Actions run [50615220353](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50615220353) passed the expanded self-consistency suite. These are software/self-consistency tests, not independent accuracy evidence. The module is explicitly experimental and disconnected from the production calendar UI.

## Independent ephemeris candidate: NASA/JPL Horizons

JPL Horizons provides an independent numerical ephemeris service and an API. Its observer-table quantity 31 is documented as apparent observer ecliptic longitude and latitude, including light-time, gravitational deflection and stellar aberration. For a geocentric comparison, use the Earth geocentre as the observing centre and query the Sun and Moon separately.

References:
- API specification: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- Swiss Ephemeris 3 manual, appendix comparing Horizons frames: https://www.astro.com/swisseph/swisseph3.pdf

## Comparison protocol

1. Request apparent geocentric ecliptic longitude/latitude for the Sun (Horizons target 10) and Moon (target 301), centre `500@399`, with explicit TT timestamps.
2. Preserve the full request parameters, API response, API version, retrieval time, target IDs, centre, coordinate quantity, timescale and frame metadata.
3. Match the Horizons ecliptic frame and apparent-position corrections before comparing with Swiss Ephemeris. Horizons quantity 31 uses IAU 1976/1980 ecliptic-of-date conventions; Swiss Ephemeris documents dedicated JPL-Horizons compatibility flags/options. Do not compare values in mismatched frames or with different light-time/aberration settings.
4. Convert each timestamp consistently between TT and UT1 using a documented Delta-T source. Do not label TT as UTC or UT1.
5. Convert the matched tropical ecliptic longitudes to Lahiri sidereal longitudes using a separately checked ayanamsa convention.
6. Compare Sun and Moon longitudes first. Only after the individual positions pass, compare derived tithi elongation and yoga sum, then independently recompute tithi/nakshatra/yoga/karana boundary instants.
7. Use multiple dates across 1940–2100, with denser samples around sign changes, tithi/nakshatra transitions and leap days. Include both ordinary and retrograde/fast-changing lunar conditions.
8. Keep reference fixtures provisional until a reviewer checks raw responses, query metadata, coordinate frames, time scales and reuse/attribution conditions.

## Required tests

- Sun and Moon apparent longitude/latitude match independent Horizons samples within a pre-agreed angular tolerance.
- Lahiri ayanamsa values match an independently documented reference at the same TT/UT1 instants.
- Derived tithi and yoga angular values agree after frame and time-scale normalization.
- Boundary times bracket the correct before/after segment, and independent boundary times agree within a separately approved tolerance.
- Nakshatra and karana indexing, including all segment boundaries and the 360° wrap, are checked against a documented convention.
- The same tests cover 1940–2100 and all relevant calendar-day boundaries.
- Malaysia and Singapore local-date assignment is tested separately from geocentric astronomical instants.

## Known implementation decisions to confirm

- Whether all Panchangam positions should use apparent geocentric ecliptic-of-date or another explicitly selected convention.
- Whether Lahiri/Chitrapaksha is the intended ayanamsa for both Drik display and transition times.
- Whether the app's calendar day is sunrise-to-next-sunrise and which sunrise limb convention controls day assignment.
- Exact names, numbering and display rules for the 27 nakshatras, 27 yogas and 60 karanas.
- Whether tithi/nakshatra/yoga/karana display includes transition time beyond local midnight or only the current sunrise day.

## Release gate

No production switch or accuracy claim until the independent longitude and transition fixtures pass, reference provenance and reuse are reviewed, and the user-facing conventions are documented. The existing production Panchangam data must remain separate from this experimental engine until then.


## Automated reference acquisition harness (21 December 2026)

A reproducible acquisition script now exists at `scripts/acquire-jpl-horizons-reference.mjs`, with parser/date-conversion tests at `tests/jpl-horizons-reference.test.js` and a dedicated workflow at `.github/workflows/jpl-horizons-reference.yml`.

The workflow requests 11 noon-TT samples spanning 1940–2100 for the Sun (Horizons target 10) and Moon (target 301), from the Earth geocentre (500@399), using observer-table quantity 31. It retains the complete raw responses and request URLs in a 14-day CI artifact, not as committed public fixture data.

JPL documentation identifies quantity 31 as apparent observer-centred IAU 1976/1980 ecliptic-of-date longitude/latitude, including light-time, gravitational deflection and stellar aberration. It also documents TT as an available observer-table timescale and TLIST as a list of discrete Julian dates:
- API parameter specification: https://ssd-api.jpl.nasa.gov/doc/horizons.html
- Quantity 31 convention and manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- Swiss Ephemeris compatibility discussion: https://www.astro.com/swisseph/swisseph3.pdf

**Important:** the acquisition artifact is an independent reference capture, not a pass/fail accuracy result. Before numerical comparison, the implementation must match the Horizons apparent-position corrections and IAU 1976/1980 ecliptic-of-date frame, then convert the matched tropical positions to the chosen Lahiri sidereal convention and reconcile TT versus UT1. Do not compare raw Horizons quantity 31 directly with the current Swiss sidereal output.


## Critical frame/data-source constraint discovered (21 December 2026)

The Swiss Ephemeris 3 manual's Horizons comparison section states that Horizons apparent positions of date (quantity 31) use IAU 1976/1980 precession/nutation, and Swiss's `-jplhora` compatibility mode reproduces that frame. The manual also states that `-jplhora` / `-jplhor` require the raw JPL DE441 ephemeris file; with compressed Swiss `.se3` files the Horizons mode is ignored with a warning. It documents a frame-related difference of roughly 46–49 milliarcseconds in ecliptic longitude for an example date in the modern period, with larger differences farther from that period.

This means a direct absolute-longitude comparison between the current `swe3wasm` built-in compressed data and Horizons quantity 31 would conflate ephemeris differences with reference-frame differences. The new diagnostic comparison therefore compares the geocentric apparent Sun–Moon longitude difference (elongation) at matching TT epochs, where a common frame rotation largely cancels. It deliberately does not assign an acceptance tolerance and does not validate absolute sidereal longitude, nakshatra, yoga, or transition instants.

For a future full absolute-position comparison, either:
- provide and load a compatible raw JPL DE441 data file and enable the documented Horizons compatibility mode, after confirming the WASM wrapper exposes the required flags and data-file path; or
- obtain/derive a rigorously transformed reference in the same modern frame as the selected Swiss Ephemeris calculation, with the transformation independently tested.

Reference:
- Swiss Ephemeris 3 manual, §8.3.5 and §8.3.2: https://www.astro.com/swisseph/swisseph3.pdf
- JPL Horizons API: https://ssd-api.jpl.nasa.gov/doc/horizons.html


### First numerical diagnostic result (21 December 2026)

The expanded automated JPL capture and diagnostic comparison completed successfully in GitHub Actions run https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50723068184.

- 203 matching TT epochs (one per year from 1940–2100, every leap day, and two additional dates) were compared; 406 independent Sun/Moon position rows were acquired.
- Compared quantity: geocentric apparent Sun–Moon ecliptic longitude difference (elongation).
- Maximum absolute difference: **0.0045 arcseconds** (approximately 4.5 milliarcseconds).
- RMS difference: **0.0019 arcseconds** (approximately 1.9 milliarcseconds).

This is a promising numerical cross-check for the sampled Sun–Moon elongation values across the full requested year range. It is not a formal acceptance result because no tolerance has been approved, the samples are sparse, and it does not validate absolute sidereal longitudes, Lahiri ayanamsa, nakshatra/yoga indexing, karana naming, or any transition instant. Continue to keep the Drik engine experimental and disconnected from production.


### Tithi and Karana boundary diagnostic (21 December 2026)

GitHub Actions run https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50723531443 acquired JPL Sun/Moon positions at 22 Swiss-solver boundary epochs (tithi and karana boundaries for 11 dates spanning 1940–2100). The script converts the solver's UT1 boundary instants to TT using Swiss Ephemeris `deltat()`, requests Horizons quantity 31 at those exact TT epochs, measures the Sun–Moon elongation residual from the intended 6°/12° boundary, and converts that residual to an estimated time offset using local Swiss relative angular speed.

- Maximum absolute estimated boundary offset: **0.3248 seconds**.
- RMS estimated boundary offset: **0.1993 seconds**.

This is an encouraging boundary-level diagnostic, but it is not an independently root-solved JPL event time. It depends on the local relative-speed estimate, and the sparse 11-date sample does not certify every transition or the full 1940–2100 interval. No formal acceptance tolerance has been approved. Continue with denser transition sampling, independent frame/time-scale review and separate nakshatra/yoga validation before promoting the engine.


### Nakshatra and Yoga internal transition coverage (21 December 2026)

The Drik self-consistency suite now checks Nakshatra and Yoga transition indexing at 11 dates spanning 1940–2100. For each sampled date it evaluates the Swiss Ephemeris sidereal angle immediately before and after the calculated boundary, and verifies that the segment index advances exactly once, including modulo-27 wraparound. This broadens software-level transition coverage beyond the earlier four-date check.

**Scope limitation:** both the boundary solver and this before/after assertion use the same Swiss Ephemeris implementation and Lahiri mode. This is an internal consistency regression test, not an independent astronomical validation of absolute sidereal longitude, ayanamsa, Nakshatra/Yoga event times, or naming conventions. Those independent reference and convention checks remain release blockers.


### Lahiri convention clarification and reference baseline (21 December 2026)

The name “Lahiri” is not a sufficient precision-level specification by itself. The Swiss Ephemeris documentation distinguishes at least these relevant conventions:

- **Swiss SE_SIDM_LAHIRI / IAE 1985 standard:** 23°15′00.658″ at 21 March 1956, 00:00 TDT, as described in §2.8.5.
- **ICRC / pre-1985 IAE and IENA:** 23°15′00.000″ at the same epoch; Swiss lists this separately as SE_SIDM_LAHIRI_ICRC (mode 46).
- Other historical Lahiri definitions also exist, including the 1940 Panchanga Darpan definition and Lahiri's 1972/1980 zero-ayanamsha epoch.

The current experimental engine selects swe.SE_SIDM_LAHIRI (mode 1), not the ICRC mode. For validation, the provisional convention is therefore the **IAE 1985 standard Lahiri mode as implemented by Swiss Ephemeris 3.02.00**. This is a documented implementation choice, not yet a user-approved calendar convention. Do not silently substitute the older 23°15′00″ ICRC mode.

The Swiss Ephemeris manual also explains that reproducing IAE values requires matching the historical precession/nutation convention. Its Appendix E gives sample comparisons and notes that IAE tables and explanations have inconsistencies. In particular, the manual describes a special IAU 1976/Wahr 1980 test mode for reproducing the 2019 true-ayanamsha table; that is a reference-reproduction mode and must not be confused with the engine's ordinary modern Swiss Lahiri mode.

**Validation action:** create a versioned fixture set from independently published IAE/Rashtriya Panchang reference values, preserving each source's stated epoch, TT/UT convention, true-versus-mean status, precession model, nutation model, rounding precision and publication year. Compare like with like. Where the source's conventions are unclear or internally inconsistent, mark the fixture disputed and exclude it from pass/fail scoring rather than tuning the engine to it.

Reference documentation:
- Swiss Ephemeris §2.8.5, “The Spica/Citra tradition and the Lahiri ayanamsha”: https://www.astro.com/swisseph/swisseph.htm
- Swiss Ephemeris Appendix E, “How to compare the Swiss Ephemeris Lahiri Ayanamsha with Indian Astronomical Ephemeris (IAE)”: https://www.astro.com/swisseph/swisseph.htm

No independent absolute sidereal-longitude acceptance test has been added by this note. Nakshatra and Yoga remain unvalidated against an independent reference, and the Drik engine remains experimental.


**Important correction to the initial epoch-anchor test (21 December 2026):** a direct call to the ordinary Swiss Ephemeris 3.02.00 `SE_SIDM_LAHIRI` mode at 1956-03-21 00:00 TT returned 23°15′00.7963″, not 23°15′00.658″. The 0.1383″ difference is not evidence of a broken calculation: Appendix E explains that reproducing the historical IAE true-ayanamsha tables uses the test-only `SE_SIDBIT` option with value `8192` to select the original IAU 1976 precession model. The manual explicitly warns not to use that test flag in application software and not to force exact agreement with historical IAE tables, which rely on outdated precession/nutation models and contain inconsistencies. Accordingly, the initially added 0.02″ assertion against the historical epoch anchor was invalid for the ordinary modern mode and has been removed; it must not be “fixed” by loosening tolerance or enabling the historical test flag in production. Keep mode 1 as the experimental default pending explicit calendar-standard approval, and validate modern absolute sidereal positions against independent references with fully matched conventions.
