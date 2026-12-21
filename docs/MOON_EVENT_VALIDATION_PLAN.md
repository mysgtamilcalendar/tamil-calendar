# Moonrise and moonset independent validation plan

Status: USNO reference acquisition and comparison added to the experimental CI workflow. Results are pending; Moonrise/Moonset are not yet validated.

## Reference convention

The U.S. Naval Observatory defines Moonrise/Moonset using the apparent upper limb tangent to a level, unobstructed horizon under average atmospheric conditions. Its computational definition accounts for lunar semidiameter, horizontal parallax and 34 arcminutes of horizontal refraction. The USNO says these events may not occur on a given local date.

Official sources:
- API documentation: https://aa.usno.navy.mil/data/api.html
- Rise/Set definitions: https://aa.usno.navy.mil/faq/RST_defs
- Astronomical glossary: https://aa.usno.navy.mil/faq/asa_glossary

## Automated workflow

The existing 17-location x 4-date USNO request matrix is reused. Each one-day response includes both sundata and moondata. The acquisition script now stores normalized Moonrise/Moonset alongside Sunrise/Sunset in a temporary CI artifact. The comparison script checks event presence and compares non-null local clock times against Swiss Ephemeris.

- Solar tolerance remains 2 minutes, matching the existing rounded-minute benchmark.
- Lunar tolerance is initially 5 minutes as a diagnostic threshold, not a claim of certified accuracy.
- A missing event on one side and a present event on the other is a validation failure.
- Raw provider JSON is retained only as a short-lived CI artifact; it is not committed as a public fixture.

## Interpretation cautions

- USNO returns times to the nearest minute and notes that actual rise/set events can vary with atmospheric conditions and local topography.
- App coordinates are representative city points and elevation is currently a 0 m baseline, not a surveyed observation site.
- The comparison checks the documented apparent-upper-limb convention; it does not validate a Hindu middle-limb convention.
- If a 5-minute difference occurs, inspect event definitions, topocentric parallax, lunar semidiameter, atmospheric assumptions, elevation and local-date assignment before changing tolerances.

## First automated comparison result (2026-12-21)

The USNO acquisition and comparison workflow completed successfully for the current 17-location x 4-date matrix:

- 68 raw one-day USNO responses acquired in CI.
- 136 sunrise/sunset events compared; maximum rounded-minute difference: 1 minute.
- 136 Moonrise/Moonset presence cases checked; 133 non-null lunar events compared.
- Maximum rounded-minute Moonrise/Moonset difference: 1 minute.
- No event-presence mismatches were reported.

This is a preliminary benchmark only. The coordinates remain provisional, elevation is a 0 m baseline, and the reference times are rounded to the nearest minute. The raw USNO responses were retained only in the temporary CI artifact and were not committed.

## Release gate

Do not display Moonrise/Moonset as verified in the live app until the CI comparison has completed successfully and the coordinate/elevation provenance has been reviewed for the intended release locations.
