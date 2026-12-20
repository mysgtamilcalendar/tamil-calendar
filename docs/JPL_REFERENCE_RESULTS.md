# JPL Horizons comparison results

Prepared: 2026-12-20

Status: **successful DE441 cross-implementation consistency check; not independent physical ephemeris validation.**

## Run provenance

- GitHub Actions run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50570912392
- Raw and comparison artifact: `jpl-de440-de441-reference-comparisons` (30-day retention)
- Swiss package: `swe3wasm@3.2.0`, Swiss Ephemeris 3.02.00
- JPL service: NASA/JPL Horizons API
- Targets: Sun (10) and Moon (301)
- Centre: Earth geocentre (500@399)
- JPL output: geometric Cartesian vectors, ICRF, AU, no light-time/aberration corrections
- Swiss output: geocentric Cartesian vectors, J2000 equatorial, AU
- Epoch alignment: UT1 rows use the printed JDUT; UTC rows are converted to UT1 with Swiss `utc_to_jd`; future UT~ rows remain approximate.

## Frame alignment and results

The Swiss J2000 vectors are transformed into ICRF using the IAU 2000 frame-bias matrix. The constants and rotation sequence follow ERFA/SOFA `bi00` and `bp00`:
- https://github.com/liberfa/erfa/blob/master/src/bi00.c
- https://github.com/liberfa/erfa/blob/master/src/bp00.c

The table shows angular differences after frame-bias alignment for epochs with explicit UT1 or UTC labels.

| Body | Epoch | Body | Epoch | Date | Aligned angular difference |
|---|---|---:|---:|---:|
| Sun | UT1 | 1940-06-15 | 0.000127 arcsec |
| Sun | UTC | 1984-07-15 | 0.000058 arcsec |
| Sun | UTC | 2000-01-01 | 0.000040 arcsec |
| Sun | UTC | 2026-12-20 | 0.000016 arcsec |
| Moon | UT1 | 1940-06-15 | 0.000317 arcsec |
| Moon | UTC | 1984-07-15 | 0.000247 arcsec |
| Moon | UTC | 2000-01-01 | 0.000318 arcsec |
| Moon | UTC | 2026-12-20 | 0.000250 arcsec |

The four present/historical sample epochs are below the proposed 1-arcsecond target after frame alignment.

## Future epochs excluded from strict acceptance

Horizons labelled the 2050 and 2100 outputs `UT~`, meaning future UTC/UT conversion uses the last known leap second and is approximate. These rows must not be used as strict timing acceptance fixtures. The direct DE440 comparison uses TDB and provides the stronger future-epoch cross-check.

## Critical limitation

Swiss Ephemeris 3.02.00 and Horizons both identify DE441 as the source for the Sun and Moon. This comparison validates our wrapper, vector parsing, flags, time conversion and frame transformation against an independently operated service. It does **not** independently validate the DE441 physical ephemeris solution.

The direct DE440 comparison is documented separately in `docs/DE440_CROSSCHECK_RESULTS.md`. DE440 and DE441 are distinct solutions fitted to the same observations, so this is a cross-ephemeris model comparison, not an independent observational dataset.

## Decision

- The present-era Sun/Moon vector path passes the sampled 1-arcsecond target after frame alignment.
- The DE440 comparison provides a separate cross-ephemeris check across the full 1940-2100 sample dates.
- These checks do not validate all dates, all bodies, topocentric calculations, sunrise/sunset, or Panchangam transition boundaries.
- Do not connect this engine to production calendar calculations until denser reference sampling, boundary solvers, sunrise/sunset conventions, and browser/offline integration pass.
