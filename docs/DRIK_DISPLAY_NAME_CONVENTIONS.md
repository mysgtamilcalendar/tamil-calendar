# Drik Panchangam display-name conventions

Status: experimental terminology table; not a production or observance standard.

## Calculation indexes and labels

The Drik engine returns zero-based angular segment indexes:
- Tithi: 30 positions, ordered Shukla Pratipada through Purnima, then Krishna Pratipada through Amavasya.
- Nakshatra: 27 positions in the standard Ashwini-to-Revati order.
- Yoga: 27 positions in the standard Vishkambha-to-Vaidhriti order.
- Karana: 60 half-tithi positions; the seven movable names repeat and the four fixed names occupy the final positions.

The name tables in `src/astro/drik-names.js` are presentation labels only. They do not affect astronomical calculations.

## Tamil terminology

Tamil Tithi and Nakshatra labels have been added. The selected Tamil spellings follow the Tamil-language rendering and terminology examples on Drik Panchang's Tamil Panchangam pages, cross-checked against general Tamil star-name lists:
- https://www.drikpanchang.com/tamil/tamil-month-panchangam.html?lang=ta
- https://www.tamizhdb.com/star-names-in-tamil-and-english/
- https://www.mypanchang.com/nakshatras.html

There are regional and editorial spelling variants. Examples include அசுவினி / அச்சுவினி, மிருகசீரிடம் / மிருகசிரீஷம், and அத்தம் / ஹஸ்தம். The table uses the forms documented in the source comparison and common Tamil-calendar usage. These are display choices, not claims that every Tamil tradition uses one exclusive spelling.

## Intentionally not yet localized

- Yoga: no Tamil label array is published by this experimental module yet. The 27 Sanskrit yoga names must be distinguished from separate Tamil Yoga/Anandadi Yoga classifications shown in some calendars.
- Karana: no Tamil label array is published yet. Several labels have multiple Tamil transliterations and the Vishti/ Bhadra naming equivalence needs an explicit product decision.
- Paksha, month, samvatsara, ritu, ayana, weekday and festival names are outside this mapping module.

Do not fill missing Tamil labels by copying from a publisher's tables or by transliterating automatically without review.

## Product use restrictions

These mappings may be displayed alongside independently calculated Drik intervals after review. They do not certify the selected ayanamsa, sunrise convention, day assignment, local festival observance rules, or the independent Vakya calculation. Do not use these labels as evidence that any daily Panchangam record is accurate.
