# Experimental Drik Panchangam boundary engine

Status: **isolated calculation module; not connected to the production calendar UI.**

Implementation: `src/astro/drik-panchangam.js`

## Implemented angular divisions

Using geocentric Swiss Ephemeris 3.02.00 positions and the configured Lahiri sidereal mode:

- Tithi: normalized Moon minus Sun longitude, divided into 30 segments of 12 degrees.
- Nakshatra: sidereal Moon longitude, divided into 27 segments of 13 degrees 20 minutes.
- Yoga: normalized sum of sidereal Sun and Moon longitudes, divided into 27 segments of 13 degrees 20 minutes.
- Karana: normalized Moon minus Sun longitude, divided into 60 half-tithi segments of 6 degrees.

The module solves the next transition by bracketing and bisection, with a default 0.5-second time tolerance. Inputs and outputs are UT1 Julian days. It also maps the 60 half-tithi positions to the traditional movable and fixed Karana names.

## What this module does not yet do

- It does not implement sunrise/sunset, local sunrise-based day assignment, or local-day carryover rules.
- It does not calculate Rahu Kalam, Yamagandam, Kuligai or Nalla Neram.
- It does not implement Traditional Vakya calculations.
- It does not define regional almanac conventions, tithi naming, paksha/month rules, or boundary display policy.
- It is not wired into the existing calendar interface and must not replace the current calculations yet.
- The 0.5-second bisection tolerance is solver precision, not a claim of 0.5-second real-world accuracy.

## Validation

The automated tests verify:
- index ranges and the fixed/movable Karana sequence;
- a future boundary is found for all four angular divisions;
- invalid date and tolerance inputs are rejected;
- the solver uses the pinned Swiss Ephemeris package.

Next validation must compare transition instants against documented reference almanacs and independently derived values across many dates, especially transitions close to local sunrise and midnight.
