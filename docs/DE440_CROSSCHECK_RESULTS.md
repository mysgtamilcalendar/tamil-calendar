# DE440 versus Swiss DE441 comparison results

Prepared: 2026-12-20

Status: **successful diagnostic cross-ephemeris comparison; formal frame-bias alignment still required.**

## Run provenance

- GitHub Actions run: https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50570325608
- Artifact: `jpl-de440-de441-reference-comparisons` (30-day retention)
- Independent reference kernel: official JPL NAIF `de440s.bsp`
- Kernel SHA-256: `c1c7feeab882263fc493a9d5a5b2ddd71b54826cdf65d8d17a76126b260a49f2`
- Kernel range: 1849-12-26 through 2150-01-22
- Reference library: Skyfield 1.55 (pinned in `requirements-reference.txt`)
- Candidate: `swe3wasm@3.2.0`, Swiss Ephemeris 3.02.00, using its built-in DE441 data
- Reference and candidate vectors: geometric, geocentric, ICRF versus J2000 equatorial, AU
- Time: explicit TDB dates; corresponding TT Julian day passed to Swiss `calc()`

## Results

The table shows the raw angular difference before formal frame-bias rotation.

| Date (TDB) | Sun difference | Moon difference |
|---|---:|---:|
| 1940-06-15 | 0.010883 arcsec | 0.023264 arcsec |
| 1984-10-31 | 0.021788 arcsec | 0.009803 arcsec |
| 2000-01-01 | 0.007345 arcsec | 0.021809 arcsec |
| 2026-12-20 | 0.010099 arcsec | 0.022200 arcsec |
| 2050-06-15 | 0.011162 arcsec | 0.023038 arcsec |
| 2100-06-15 | 0.011485 arcsec | 0.023400 arcsec |

Vector residual magnitudes:
- Sun: approximately 3.5e-8 to 1.05e-7 AU.
- Moon: approximately 1.25e-10 to 2.85e-10 AU.

All 12 comparisons completed without calculation errors.

## Interpretation

The residuals remain at the few-hundredths-of-an-arcsecond level across all six sample epochs, including the 2050 and 2100 TDB tests. This is encouraging evidence that the Swiss DE441-based implementation and direct DE440s kernel output are numerically consistent at these sample points.

Do not interpret the raw angular residuals as the actual DE440-versus-DE441 solution difference: they also include the J2000/FK5-to-ICRF frame alignment. A formal frame-bias transformation is required before isolating the ephemeris model difference.

DE440 and DE441 were fitted to the same observation data but use different lunar core/mantle damping assumptions. They are distinct solutions, but not wholly independent observational datasets.

## Decision

- The DE440 reference acquisition and comparison workflow passes.
- The DE441 candidate agrees closely with DE440 at the sampled epochs.
- The proposed 1-arcsecond angular target is not yet formally certified because frame alignment and a full tolerance budget have not been applied.
- These six points do not validate all dates, all bodies, topocentric calculations, sunrise/sunset, or Panchangam transition boundaries.
- Keep production calendar calculations unchanged until formal frame alignment, boundary tests, and browser/offline integration pass.
