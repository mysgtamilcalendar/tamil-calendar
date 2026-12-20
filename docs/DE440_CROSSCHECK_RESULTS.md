# DE440 versus Swiss DE441 comparison results

Prepared: 2026-12-20

Status: **successful diagnostic cross-ephemeris comparison with IAU 2000 frame-bias alignment applied.**

## Run provenance

- GitHub Actions run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50570496898
- Artifact: `jpl-de440-de441-reference-comparisons` (30-day retention)
- Independent reference kernel: official JPL NAIF `de440s.bsp`
- Kernel SHA-256: `c1c7feeab882263fc493a9d5a5b2ddd71b54826cdf65d8d17a76126b260a49f2`
- Kernel range: 1849-12-26 through 2150-01-22
- Reference library: Skyfield 1.55 (pinned in `requirements-reference.txt`)
- Candidate: `swe3wasm@3.2.0`, Swiss Ephemeris 3.02.00, using its built-in DE441 data
- Reference and candidate vectors: geometric, geocentric, ICRF versus J2000 equatorial, AU
- Time: explicit TDB dates; corresponding TT Julian day passed to Swiss `calc()`

## Frame alignment

The Swiss J2000 vectors are transformed into ICRF using the IAU 2000 frame-bias matrix. The constants and rotation sequence follow the ERFA/SOFA `bi00` and `bp00` definitions:
- https://github.com/liberfa/erfa/blob/master/src/bi00.c
- https://github.com/liberfa/erfa/blob/master/src/bp00.c

The transform and its orientation/magnitude-preservation checks are implemented in `scripts/frame-bias-iau2000.mjs` and `tests/frame-bias.test.js`.

## Results

The table shows angular difference **after** the IAU 2000 frame-bias transformation.

| Date (TDB) | Sun difference | Moon difference |
|---|---:|---:|
| 1940-06-15 | 0.000148 arcsec | 0.000402 arcsec |
| 1984-07-15 | 0.000020 arcsec | 0.001003 arcsec |
| 2000-01-01 | 0.000041 arcsec | 0.000598 arcsec |
| 2026-12-20 | 0.000016 arcsec | 0.001537 arcsec |
| 2050-06-15 | 0.000227 arcsec | 0.002424 arcsec |
| 2100-06-15 | 0.000041 arcsec | 0.005676 arcsec |

All 12 comparisons completed without calculation errors. The largest sampled frame-aligned angular difference is approximately **0.0057 arcsecond**, well below the proposed 1-arcsecond target.

Frame-aligned vector residual magnitudes:
- Sun: approximately 2.25e-10 to 1.24e-9 AU.
- Moon: approximately 6.34e-12 to 6.85e-11 AU.

## Interpretation

This is strong sampled evidence that the DE441-based Swiss implementation and direct DE440s kernel output are numerically consistent after frame alignment. The difference is small even at the 2050 and 2100 sample dates.

DE440 and DE441 are different dynamical solutions, but were fitted to the same observation data. They are not wholly independent observational datasets. This test does not establish an absolute truth or prove every date and calculation mode.

## Decision

- The DE440 reference acquisition and comparison workflow passes.
- The proposed 1-arcsecond angular target is passed at these six sampled TDB epochs after frame alignment.
- This is not a blanket certification of all dates, all bodies, topocentric calculations, sunrise/sunset, or Panchangam transition boundaries.
- Continue with denser sampling, transition solvers, local sunrise/sunset validation, and browser/offline integration before production use.
