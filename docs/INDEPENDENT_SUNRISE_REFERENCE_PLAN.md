# Independent sunrise reference acquisition plan

Status: initial provisional comparison completed; reference observations remain unreviewed and are not release fixtures.

## Purpose

Acquire independent sunrise/sunset reference observations for all 17 registered MY & SG CALENDAR locations, covering 13 Peninsular Malaysia locations, Labuan, Sabah, Sarawak and Singapore.

The first comparison is an astronomical upper-limb comparison. It is not a validation of the Hindu middle-limb sunrise convention, nor of Drik Panchangam day assignment.

## Candidate reference provider

The U.S. Naval Observatory (USNO) Astronomical Applications Department publishes a worldwide one-day rise/set service and a JSON API. Its one-day API supports dates from 1700 through 2100 and accepts coordinates; the API documentation describes the `/api/rstt/oneday` endpoint.

References:
- https://aa.usno.navy.mil/data/api.html
- https://aa.usno.navy.mil/data/RS_OneDay
- https://aa.usno.navy.mil/faq/RST_defs

USNO's documented sunrise/sunset convention is the upper edge of the solar disk at the horizon, with average atmospheric refraction and a level, unobstructed horizon. In its computational definition, the Sun's centre is 90.8333 degrees from the zenith (50 arcminutes below the horizontal plane). The service notes that real observed times can differ due to atmospheric conditions, local topography and observer height.

USNO's site privacy/security notice states that site information is public and may be distributed or copied unless otherwise specified, and requests appropriate byline/photo/image credits. This is useful permission guidance for the calculated service output, but it is not a substitute for retaining attribution or checking any restrictions attached to specific almanac material or third-party contributions. The acquisition script therefore records attribution and redistribution status for each response, and does not treat the output as automatically cleared for bundling without review.

Source: https://aa.usno.navy.mil/about/PrivacyNotice

This makes USNO suitable as an independent comparison for a matching astronomical upper-limb convention, subject to matching the input coordinates and documenting its assumptions. It is not a direct reference for the app's Hindu middle-limb method.

## Reproducible acquisition

The checked-in request matrix is `tests/fixtures/usno-sunrise-reference-request-matrix.json`. The acquisition helper reads that matrix and verifies its coordinates/timezones against the app registry before making requests:

```sh
node scripts/acquire-usno-sunrise-references.mjs
```

It writes 68 raw responses to `artifacts/usno-sunrise-reference-responses.json` by default (17 locations × four dates). An alternate output path can be supplied as the first argument. The script does not alter application data or commit the downloaded responses. It records retrieval timestamps, API version, request URLs and an explicit unreviewed/redistribution-not-cleared status. A test checks that the request matrix stays aligned with the application registry.

The GitHub Actions workflow runs the acquisition automatically when the relevant files change in a pull request targeting `main`, and it also supports manual dispatch once the workflow file is present on the repository's default branch. GitHub requires that default-branch presence for `workflow_dispatch`. Each run uploads the raw JSON as a seven-day artifact for review; it does not commit the raw responses or change the production app.

## Acquisition procedure

For each selected location and date:

1. Obtain and approve a stable, authoritative coordinate for the named observation point. The current application coordinates are provisional representative city points and must not be described as precise user-location coordinates.
2. Record the coordinate source, latitude, longitude, elevation (if known), IANA timezone, and coordinate precision.
3. Query USNO for the same civil date and coordinates. For Malaysia and Singapore, record the applicable local offset as UTC+08:00; do not apply a daylight-saving flag.
4. Preserve the complete raw response, exact request URL, API version, retrieval timestamp (UTC), and the provider's returned location metadata.
5. Record the provider's sunrise/sunset definition and the app engine's matching convention, time scale, observer centre, refraction and solar-radius assumptions.
6. Convert both results to the same time scale and local-date interpretation before computing differences. Do not compare formatted clock strings alone.
7. Store values only after a second reviewer verifies the source response and all metadata. Preserve USNO attribution. Before committing provider output to the public repository, confirm that the specific response contains no excluded third-party material and record the review decision.

## Initial sampling matrix

Use a minimum of three seasonal dates for each of the four locations:

- 20 March 2026
- 21 June 2026
- 20 December 2026

Add 29 February 2024 (or another leap-day sample within the supported range) as a separate calendar/time conversion check. These samples are a smoke-test matrix, not sufficient evidence for full 1940–2100 accuracy.

The 17-location request matrix has been acquired and compared in GitHub Actions run [50583846892](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50583846892). The automated comparison checked 136 sunrise/sunset events across 68 location/date records. The maximum rounded-minute difference was 1 minute; all comparisons were within the provisional two-minute tolerance. This is a successful calculation-plumbing and convention-alignment check for the provisional city coordinates and 0 m baseline, not a certification of town-level sunrise accuracy or formal acceptance of the raw reference data. The wider 1940–2100 sampled-year matrix remains a separate validation stage.

## Initial comparison result (20 December 2026)

An initial provisional sample set has been checked in at `tests/fixtures/usno-sunrise-reference-samples.json`: 16 observations covering sunrise and sunset for four locations across four dates. The expanded 17-location run acquired 68 raw location/date responses and compared 136 sunrise/sunset events. The values were acquired from the USNO one-day API. The fixture explicitly retains `provisional-unreviewed` and `redistribution-not-cleared` status; its coordinates are the application's provisional representative city coordinates and the comparison uses the documented 0 m test baseline.

The expanded comparison script calculates the application's astronomical upper-limb events and checks local clock times against all 68 USNO records (136 events) with a provisional two-minute tolerance. GitHub Actions run [50583846892](https://github.com/mysgtamilcalendar/tamil-calendar/actions/runs/50583846892) completed successfully on 20 December 2026. All 136 comparisons were within tolerance, with a maximum rounded-minute difference of 1 minute. This is evidence that the current implementation agrees with this limited seasonal/leap-day sample set within the configured tolerance. It is not independent reviewer sign-off, not a cleared redistribution decision, and not proof of full-range or town-level sunrise accuracy.

Before treating these values as formal reference fixtures, reviewers must verify the raw USNO responses, confirm coordinate/elevation assumptions, record attribution/reuse clearance, and sign off the accepted tolerance. Add additional dates across 1940–2100 after those provenance and convention checks are addressed.

## Fixture acceptance requirements

A committed fixture must include:

- exact local date and UTC event instants;
- approved coordinates, coordinate source and coordinate precision;
- IANA timezone and elevation provenance (or an explicit unknown/zero-height provider setting);
- reference provider, exact request URL, retrieval timestamp, API version and raw-response archive location;
- reference sunrise/sunset convention and atmospheric assumptions;
- app engine version, ephemeris/data files, time scale, observer centre, coordinate frame, longitude convention and correction flags;
- an explicit redistribution/reuse status;
- agreed tolerances and reviewer sign-off.

Do not fill expected values with values generated by the application under test. Do not label a comparison as independent if it reuses the same calculation engine or source ephemeris.

## Important limitation

USNO's standard rise/set output is based on its documented upper-limb convention and an idealized level horizon. The current application location registry contains provisional representative coordinates, and the sunrise matrix currently uses a zero-metre test baseline. Until approved coordinates and elevation policy are available, comparisons can test calculation plumbing and convention alignment only; they cannot certify the sunrise time for every town or the user's actual position.

## Release gate

- Independent reference fixtures exist and are provenance-complete.
- Reference data reuse/redistribution is cleared.
- Upper-limb comparisons pass the agreed tolerance.
- Hindu middle-limb comparisons have their own independently justified convention and fixtures.
- Drik Panchangam transition/day-boundary validation is completed separately.
- No accuracy claim or production engine switch is made solely because this acquisition plan exists.
