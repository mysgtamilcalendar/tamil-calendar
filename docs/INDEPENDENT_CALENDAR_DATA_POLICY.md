# MY & SG CALENDAR — independent calculation and data policy

Prepared: 2026-12-21

Status: **Approved project direction; implementation and validation remain in progress.**

## Decision

The project will not depend on permission to reproduce Kannan Panchangam or another publisher's tables. It will build its own calculations from independently implemented, documented mathematical rules and appropriately licensed astronomical data/software.

Kannan Panchangam and other published almanacs may be used as optional comparison leads only where access and applicable terms permit. Their tables, wording, page layouts, or datasets must not be copied into the repository or redistributed unless a suitable licence or written permission explicitly allows it.

This decision does not remove the need to comply with the Swiss Ephemeris AGPL licence, JPL/USNO terms, or any third-party source conditions.

## Independent standards

### Drik Ganita

- Use the Swiss Ephemeris WASM integration as the current experimental computational base.
- Keep the engine isolated from production until independent accuracy gates pass.
- Record ephemeris version, data files, flags, coordinate frame, time scale, ayanamsa, sunrise convention, coordinates, elevation and timezone for every generated dataset.
- Define Tithi from geocentric Moon-Sun elongation, Nakshatra from sidereal Moon longitude, Yoga from the sum of sidereal Sun and Moon longitudes, and Karana from half-Tithi segments.
- Treat the exact ayanamsa and apparent/true position conventions as explicit product decisions, not hidden defaults.
- Independently validate absolute Sun and Moon longitudes, ayanamsa, segment indices and boundary instants. A small elongation residual alone is not sufficient to validate absolute sidereal positions.

### Traditional Vakya

- Implement a separate calculation module with its own documented constants, epoch, mean-motion rules, corrections and day-assignment convention.
- Do not call the Drik engine or transform Drik output into purported Vakya results.
- Do not claim a Vakya implementation is authentic until its equations and constants have been checked against multiple independent scholarly or openly licensed references and reviewed by a qualified practitioner.
- Preserve the ability to compare Vakya and Drik results side by side without silently reconciling differences.

## Independent validation sources

Potential validation inputs include:

- NASA/JPL Horizons for documented astronomical positions and reference-frame comparisons.
- USNO data and documentation for solar rise/set definitions and time conventions.
- Publicly documented astronomical algorithms and peer-reviewed literature for independent derivations.
- Open datasets only where their licence explicitly permits the intended use.

For each source, retain provenance: publisher, URL, retrieval date, version, parameters, time scale, coordinate frame, licence and permitted use. Public accessibility is not treated as permission to redistribute.

## Calendar-day and location policy

- Keep astronomical instants in a consistent time scale internally; convert to local civil time only at the presentation boundary.
- Use IANA time-zone identifiers, not hard-coded UTC offsets.
- Maintain separately verified coordinates and elevation provenance for each supported location.
- Document whether a calendar day is civil midnight-to-midnight or sunrise-to-next-sunrise. Do not mix these conventions.
- Specify the solar limb/refraction convention for sunrise and validate it separately from lunar/solar longitude calculations.
- Do not infer a city's festival date merely by shifting a neighbouring city's sunrise unless the adopted tradition explicitly requires that rule.

## Dataset generation and release

- Generate Drik and Vakya datasets independently, with reproducible scripts and versioned calculation metadata.
- Include complete dates for each supported location and year; reject partial or missing data at release time.
- Keep calculation results, source-derived observations, manually curated festival labels and translations in separate data layers.
- Store source and calculation provenance with each dataset release.
- Do not fabricate festival, vratham, Muhurtham or Karinaal dates to fill gaps.
- Include a visible calculation-standard label and data version in the app.
- Do not switch the live UI to the experimental engine until all acceptance tests pass.

## Required validation gates

1. Absolute geocentric Sun and Moon longitude comparisons in matched frames and time scales.
2. Independent Lahiri/selected ayanamsa comparison.
3. Tithi, Nakshatra, Yoga and Karana indexing at segment interiors, exact boundaries and 360-degree wrap.
4. Independently solved transition times, including cases near local sunrise and midnight.
5. Sunrise/sunset validation for every supported location with verified coordinates and an explicitly chosen limb convention.
6. Full-year coverage and leap-year checks for 1940–2100 where the app promises historical/future coverage.
7. Separate validation of Drik and Vakya observance-date assignment.
8. Festival and observance coverage with documented source provenance and redistribution rights.
9. Reproducible offline data loading and mobile regression tests.

## Publication and licensing

- Review Swiss Ephemeris AGPL-3.0 obligations and preserve all required notices and corresponding source/build materials.
- Review every dependency, dataset, image, font, translation and festival description for the intended distribution.
- Use JPL/USNO material only within the applicable terms and cite/attribute as required.
- Do not use third-party almanac tables as embedded app data without explicit permission or a licence that permits redistribution.
- This independent route is not legal advice and does not establish that every proposed reference source is freely redistributable.

## Current implementation status

- Experimental Drik engine exists and remains disconnected from production.
- JPL Sun-Moon elongation diagnostics and USNO sunrise/sunset reference acquisition exist.
- Independent absolute sidereal longitude and transition validation are not complete.
- Traditional Vakya engine is not yet implemented and validated.
- Current location data remains provisional.
- Existing location files cover December 2026 only; full-year 2026 and 2027 data are still required.
- Festival data remains incomplete.
- Android/iOS store packages have not been built.

**Release rule:** the independent route is the approved architecture direction, not a declaration that the calendar is already accurate or publication-ready.
