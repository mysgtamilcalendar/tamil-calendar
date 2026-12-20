# JPL Horizons comparison results

Prepared: 2026-12-20

Status: **successful diagnostic cross-implementation check; not independent physical ephemeris validation.**

## Run provenance

- GitHub Actions run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50570146169
- Raw and comparison artifact: `jpl-horizons-reference-and-comparison` (30-day retention)
- Swiss package: `swe3wasm@3.2.0`, Swiss Ephemeris 3.02.00
- JPL service: NASA/JPL Horizons API
- Targets: Sun (10) and Moon (301)
- Centre: Earth geocentre (500@399)
- JPL output: geometric Cartesian vectors, ICRF, AU, no light-time/aberration corrections
- Swiss output: geocentric Cartesian vectors, J2000 equatorial, AU; flags recorded in generated report
- Epoch alignment: UT1 rows use the printed JDUT; UTC rows are converted to UT1 with Swiss `utc_to_jd`; future UT~ rows are explicitly approximate.

## Results

Angular separation below is the raw J2000/FK5-vs-ICRF vector direction difference, before applying a formal frame-bias rotation.

| Body | Epoch label | Date | Angular difference |
|---|---|---:|---:|
| Sun | UT1 | 1940-06-15 | 0.010896 arcsec |
| Sun | UTC | 1984-10-31 | 0.021788 arcsec |
| Sun | UTC | 2000-01-01 | 0.007345 arcsec |
| Sun | UTC | 2026-12-20 | 0.010099 arcsec |
| Moon | UT1 | 1940-06-15 | 0.023212 arcsec |
| Moon | UTC | 1984-10-31 | 0.009745 arcsec |
| Moon | UTC | 2000-01-01 | 0.021689 arcsec |
| Moon | UTC | 2026-12-20 | 0.021795 arcsec |

For the four epochs with explicit UT1/UTC labels, the vector residual magnitudes were approximately:
- Sun: 3.5e-8 to 1.05e-7 AU.
- Moon: 1.25e-10 to 2.83e-10 AU.

These small differences are consistent with the expected distinction between ICRF and the J2000/FK5 frame and with remaining numerical/convention differences. A formal frame rotation and a documented tolerance budget are still required before marking these as accepted reference fixtures.

## Future epochs excluded from strict acceptance

Horizons labelled the 2050 and 2100 outputs `UT~`, meaning its future UTC/UT conversion uses the last known leap second and is approximate. The raw comparison showed larger angular differences:

| Body | 2050-06-15 | 2100-06-15 |
|---|---:|---:|
| Sun | 0.249518 arcsec | 0.978540 arcsec |
| Moon | 3.478380 arcsec | 14.231589 arcsec |

Do not interpret these values as a Swiss Ephemeris accuracy failure. The epoch/time-scale mapping is not sufficiently controlled for a strict comparison. A follow-up should request continuous TDB epochs from Horizons and match them to the Swiss TT/TDB input convention, or explicitly model the future time-scale assumptions.

## Critical limitation

Swiss Ephemeris 3.02.00 and Horizons both identify DE441 as the source for the Sun and Moon. This comparison validates our wrapper, vector parsing, flags, and time conversion path against an independently operated service. It does **not** independently validate the DE441 physical ephemeris solution.

For a stronger independent cross-check:
1. Compare with DE440 for dates in its coverage, documenting its relationship to DE441.
2. Use a second ephemeris solution only if it has genuinely independent provenance and compatible frame/time conventions.
3. Keep JPL/Horizons comparisons separate from Panchangam convention validation.

## Decision

- The package smoke tests and the JPL vector comparison workflow pass.
- The present-era Sun/Moon vector path is promising and is within a few hundredths of an arcsecond before formal frame alignment.
- Future UT~ cases remain diagnostic only.
- Do not yet claim the proposed 1-arcsecond acceptance target is formally passed.
- Do not connect this engine to production calendar calculations until frame transformations, reference fixtures, boundary solvers, sunrise/sunset conventions, and mobile/offline browser integration are independently tested.
