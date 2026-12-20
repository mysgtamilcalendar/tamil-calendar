# JPL Horizons reference protocol

Status: **protocol approved for fixture generation; no numerical reference fixtures have been accepted yet.**

Prepared: 2026-12-20

## Purpose

Create independently retrieved reference records to validate the Swiss Ephemeris 3 WebAssembly wrapper, date/time conversion, geocentric Sun/Moon positions and coordinate transformations.

Important limitation: Swiss Ephemeris 3.02.00 is based on JPL DE441, and JPL Horizons currently uses DE441 for the Sun, Moon, Earth and planetary barycenters. Therefore a Horizons comparison is an independent service/output-path check, but **not an independent ephemeris solution**. It can detect wrapper, flags, time-scale, frame and coordinate mistakes; it cannot independently establish that DE441's physical solution is correct. JPL documents its current DE441 use and ICRF frame here:
- https://ssd.jpl.nasa.gov/horizons/manual.html
- https://ssd.jpl.nasa.gov/horizons/news.html

For additional cross-checking, obtain DE440 comparisons for dates within its coverage (1550-2650). DE440 and DE441 use the same observational data but different lunar core/mantle damping assumptions. The Moon may show small model differences, especially farther from the present. Do not label DE440 as a wholly independent observational solution.

## JPL Horizons API request

API documentation: https://ssd-api.jpl.nasa.gov/doc/horizons.html

Use vector output rather than apparent observer-table coordinates so the comparison is geometric and explicit.

For each requested instant, query Sun and Moon separately:

| Parameter | Value | Reason |
|---|---|---|
| `format` | `json` | Machine-readable result |
| `COMMAND` | `'10'` Sun; `'301'` Moon | JPL major-body IDs |
| `OBJ_DATA` | `'NO'` | Omit descriptive metadata |
| `MAKE_EPHEM` | `'YES'` | Generate ephemeris |
| `EPHEM_TYPE` | `'VECTORS'` | Geometric state vectors |
| `CENTER` | `'500@399'` | Earth geocenter |
| `REF_PLANE` | `'FRAME'` | ICRF frame, not ecliptic coordinates |
| `REF_SYSTEM` | `'ICRF'` | Explicit reference system |
| `TIME_TYPE` | `'UT'` | Match Swiss `calc_ut` input scale (UT1) |
| `VEC_TABLE` | `'1'` | Position vector only |
| `VEC_CORR` | `'NONE'` | Geometric state; no light-time or stellar-aberration correction |
| `OUT_UNITS` | `'AU-D'` | Position in AU |
| `VEC_LABELS` | `'YES'` | Preserve output labels |
| `TLIST_TYPE` | `'CAL'` | Explicit calendar-time interpretation |
| `TLIST` | exact fixture instants | Avoid rounded time grids |

The API accepts a list of discrete instants via `TLIST`; encode quote marks and spaces as specified by the API documentation. Save the complete request parameters and raw response with each fixture set.

## Matching Swiss Ephemeris calculation

For each same UT1 instant, call `calc_ut()` for the Sun or Moon using:
- `SEFLG_SWIEPH`
- `SEFLG_TRUEPOS`
- `SEFLG_NOABERR`
- `SEFLG_NOGDEFL`
- `SEFLG_NONUT`
- `SEFLG_J2000`
- `SEFLG_EQUATORIAL`
- `SEFLG_XYZ`

Check the exact semantics of the selected Swiss flags against the pinned 3.02.00 programmer's manual before treating a comparison as accepted. Record the returned flags and any warnings. Do not silently drop flags if Swiss Ephemeris returns a different set.

Compare the three geocentric Cartesian components after converting both results to the same units (AU). Also calculate angular separation of the direction vectors and a relative position-vector error. Do not compare a JPL apparent observer longitude against a Swiss geometric vector.

The JPL ICRF and FK5/J2000 axes are closely aligned but not mathematically identical. JPL documents a maximum difference of approximately 0.02 arcseconds between ICRF and the older FK5/J2000 dynamical frame. Record this frame distinction in the fixture metadata and include it in the error budget.

## Fixture dates

Initial dates should cover:
- 1940-06-15 12:00 UT
- 1984-07-15 04:43 UT (historical test date; only if exact civil-time provenance is independently confirmed)
- 2000-01-01 12:00 UT
- 2026-12-20 12:00 UT
- 2050-06-15 12:00 UT
- 2100-06-15 12:00 UT

Add targeted dates around lunar phases and solar/lunar events after the baseline comparisons are verified. Add dense time samples near tithi and nakshatra boundaries in a separate transition test set.

The 1984 time must not be treated as an exact UTC/UT1 birth instant without a documented time-zone and historical civil-time conversion. It is included only as a candidate test date.

## Fixture schema

Each accepted fixture must store:
- fixture ID, body, civil date/time and time scale;
- JPL Horizons API version and retrieval timestamp;
- full request parameters and raw response provenance;
- JPL target ID and centre ID;
- frame, correction mode, units and returned vector;
- Swiss Ephemeris package/version, flags, returned vector and warnings;
- coordinate-frame conversion details and computed errors;
- tolerance and pass/fail result;
- source/redistribution rights notes.

Never populate expected values from the app itself or from the same Swiss Ephemeris WebAssembly module being tested. Preserve raw JPL response data so a later parser change can be audited.

## Acceptance

The existing proposed 1 arcsecond Sun/Moon target is an angular-direction comparison target only, after frame alignment. Also report vector-distance error; an angular match alone is not enough to detect range or scale mistakes.

A fixture cannot pass if its time scale, frame, observer centre, correction mode, units or raw source provenance are missing. A Horizons/DE441 pass is a cross-implementation consistency check, not proof of independent physical accuracy.
