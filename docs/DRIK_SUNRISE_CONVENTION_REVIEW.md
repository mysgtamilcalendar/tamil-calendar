# Drik sunrise convention decision gate

Status: unresolved production decision; the experimental snapshot currently uses apparent upper-limb astronomical sunrise.

## Two distinct conventions

Swiss Ephemeris documents two different definitions:

1. **Astronomical sunrise**: apparent upper limb of the solar disk appears at the horizon, using atmospheric refraction. This is the default behavior of swe_rise_trans().
2. **Hindu-calendar sunrise**: geocentric solar-disc centre at the horizon, without atmospheric refraction and ignoring the small solar ecliptic latitude. Swiss Ephemeris provides SE_BIT_HINDU_RISING for this convention.

These can differ by several minutes. They are not interchangeable when assigning the Tithi/Nakshatra active at sunrise or defining the sunrise-to-next-sunrise Panchangam day.

Official Swiss Ephemeris 3.02.00 programming documentation:
https://www.astro.com/swisseph/swephprg3.htm
See sections 8.12 and 8.12.1.

## Current implementation

- src/astro/sunrise.js calculates and returns both conventions.
- src/astro/drik-daily-snapshot.js currently uses astronomicalUpperLimb to build the experimental sunrise-day intervals.
- The snapshot labels this convention explicitly and warns that production selection is unresolved.
- USNO comparison fixtures validate the astronomical upper-limb convention, not the Hindu-calendar centre-of-disc convention.

## Required decision before production

For each selected Malaysia/Singapore reference edition, establish:
- whether the printed sunrise is upper limb or centre of disc;
- whether refraction is included;
- whether the Sun is treated topocentrically or geocentrically;
- elevation and coordinate inputs;
- how a Tithi or Nakshatra boundary close to sunrise is assigned;
- whether the day is sunrise-to-next-sunrise or civil midnight-to-midnight.

Do not change the production calculation or silently replace the experimental convention until the selected standard is documented and benchmarked. Keep both outputs available for comparison.

## Legal release note

The official Swiss Ephemeris documentation describes its dual AGPL/professional licensing. Under the AGPL route, the developer must comply with the AGPL conditions, including placing the whole software project under AGPL or a compatible licence. The project has selected the AGPL route provisionally; a complete dependency, data, notice and distribution review remains a release gate.
