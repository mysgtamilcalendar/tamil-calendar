# Independent Vakya calculation specification

Status: source review and implementation specification; no Vakya values are generated yet.

## Product requirement

MY & SG CALENDAR will provide two independently calculated standards:

- Drik Ganita: modern astronomical positions, using the selected and documented ephemeris/ayanamsa/sunrise conventions.
- Vakya: a separately implemented traditional Tamil astronomical method. It must not import Drik longitude values, boundary times, ayanamsa, ephemeris data, or generated daily results.

The initial implementation target is a source-faithful Vākyakaraṇa core, not a reproduction of any publisher's printed calendar. A modern Vakya almanac may apply additional local corrections and edition-specific rules; those must be represented as separate profiles, not silently mixed into the classical base.

## Primary historical source

T. S. Kuppanna Sastri and K. V. Sarma (eds.), *Vākyakaraṇa with the commentary Laghupra kāśikā by Sundararāja*, critically edited with introduction, appendices and English translation, Kuppuswami Sastri Research Institute, Madras, 1962.

Digitized edition:
https://www.ebharatisampat.in/pdfs/ebharati-pdf-1644580379VakyaKarana-LaghuParkasikaVyakhya-Ed-KuppannaSastri-SarmaKV-1962.pdf

The editors identify the work as a source-book of Vākya-pañcāṅga. The edition is based on multiple manuscripts and includes:
- Five-chapter Vākyakaraṇa text.
- Appendix II: Candra-vākyas.
- Appendix III: Kujādi-pañcagraha-vākyas / Samudra-vākyas.
- English translation and worked notes.

The introduction identifies earlier adaptations used by almanac-makers, including *Jyothiṣa Gaṇita Śāstram* and *Parahita Gaṇitam*. These are not assumed to be identical to the base text.

## Source map

| Source section | Subject | Implementation use |
|---|---|---|
| Chapter I, verses 2–3 | Kali-day count, epoch, solar year and true solar-year start | Calendar epoch and solar mean motion |
| Chapter I, verses 3–8 | Solar ingress, true Sun and daily motion | Solar longitude and Sankranti |
| Chapter I, verses 9–14 | Mean/true Moon, anomaly and correction | Lunar longitude |
| Chapter I, verses 14–17 | Local sunrise corrections | Convert epoch/mean-Ujjain sunrise values to local sunrise |
| Chapter I, verses 17–19 | Lunar node | Optional eclipse/node module; not required for basic Panchangam |
| Chapter III, verse 1 | Ayanamsa/precession model | Traditional sidereal reference; must be implemented separately from Lahiri |
| Appendix II | Candra-vākyas | Traditional lunar table interpolation |
| Appendix III | Five-planet Samudra-vākyas | Planetary positions if required later |

## Numerical details recorded by the critical edition

The introduction's comparison tables report the Vākyakaraṇa values:
- Sidereal year: 365.258681 days.
- Sidereal month: 27.321679 days.
- Sun cycles in a Mahāyuga: 4,320,000.
- Moon cycles: 57,753,315.
- Lunar apogee cycles: 488,122.6.
- Lunar node cycles: 232,307.7.

The same edition records the solar and lunar epicycle parameters and describes the mean-to-true correction approach. Table I's sidereal periods and Table II's Mahāyuga cycle ratios are preserved as separate source values in code because their displayed rounded values are not perfectly self-consistent. For example, the Table I lunar sidereal month is 27.321679 days, while dividing the Table II Mahāyuga days by its 57,753,315 lunar revolutions yields about 27.321756 days. The implementation must not silently reconcile or overwrite this difference; the selected source rule must be established from the verses and worked examples. These values are research notes only: the implementation must transcribe the actual verses, units, epochs, signs and interpolation rules rather than relying on this summary table alone.

## Important source cautions

1. The editors explicitly state that the practical Vākyakaraṇa tables are rounded to the nearest minute and that interpolation between vākyas can produce differences of several minutes.
2. The editors distinguish the text's formal local-sunrise corrections from the practice of some Vākya almanac makers, who may omit certain corrections and apply a Moon-specific Mānyādi correction instead.
3. The edition describes a traditional oscillatory ayanamsa model; it is not Lahiri ayanamsa and must never be replaced with the Drik setting.
4. The editors identify variants among manuscripts and discuss textual differences. The selected reading for each numerical table must be documented.
5. The source text is not automatically equivalent to a current regional publisher's Vakya edition.

## Implementation architecture

Create a fully separate module tree. The first neutral traditional-unit module is implemented at `src/astro/vakya/units.js`; it converts ghati/vinadi and rasi-based sexagesimal values. The source-derived Yuga and period constants are recorded in `src/astro/vakya/constants.js`. Both modules have dedicated unit tests.

- `src/astro/vakya/epoch.js`: Kali-day count, Saka-year conversion, and epoch arithmetic.
- `src/astro/vakya/sun.js`: mean Sun, solar equation and true solar longitude.
- `src/astro/vakya/moon.js`: mean Moon, anomalistic cycle, Candra-vākya interpolation and true lunar longitude.
- `src/astro/vakya/ayanamsa.js`: source-specific traditional precession/ayanamsa model.
- `src/astro/vakya/local-sunrise.js`: local sunrise correction, independently calculated from the Vakya solar model.
- `src/astro/vakya/panchangam.js`: Tithi, Nakshatra, Yoga, Karana and transition times from Vakya longitudes.
- `src/astro/vakya/solar-month.js`: Vakya Sankranti and Tamil solar-month boundaries.
- `src/astro/vakya/index.js`: explicit public API, never importing Drik modules.

A shared, neutral date/time utility may be reused only if it contains no ephemeris or calendar-standard assumptions. The Vakya engine must not import `drik-panchangam.js`, `drik-intervals.js`, `drik-lunar-month.js`, `drik-solar-month.js`, or `swe3wasm`.

## Required development sequence

1. Transcribe the exact source epoch and Kali-day count equations, including the civil-day boundary and historical calendar conversion.
2. Transcribe the Sun's mean motion, apogee, solar equation and Bhūpādi-vākya interpolation.
3. Transcribe the Moon's mean motion, Śodhya, Maṇḍala/Dhruva, anomalistic cycle and Candra-vākya interpolation.
4. Reproduce the source's local sunrise correction terms and separately document any omitted term.
5. Implement the source's ayanamsa/precession model as its own function.
6. Derive the five Panchangam elements from Vakya longitudes and solve transition times using only the Vakya model.
7. Add source-derived hand calculations as unit fixtures, then compare against independently licensed reference outputs.
8. Add Malaysia/Singapore local-time handling without altering the source's astronomical constants.
9. Add optional named modern-almanac profiles only when their exact variant rules are independently specified and legally usable.

## Test and validation gates

- Unit tests for every source constant, unit conversion, modular arithmetic and table interpolation.
- Tests at the epoch, at the source's Śodhya and Maṇḍala boundaries, and at dates around local sunrise.
- Independent test vectors for Sun and Moon longitude; do not compare Vakya against Drik and treat disagreement as an automatic failure.
- Boundary-time tests for Tithi, Nakshatra, Yoga and Karana.
- Explicit tests proving the Vakya dependency graph does not import Drik or Swiss Ephemeris modules.
- Separate expected outputs for classical source-faithful Vakya and any later regional profile.
- All output records carry `standard: "Vakya"`, a source/profile identifier, source edition, and warnings where the source's rounded tables limit precision.
- `tests/vakya-isolation.test.js` enforces that modules under `src/astro/vakya/` do not import Drik calculation modules or Swiss Ephemeris.

## Release policy

Until the equations, table readings, corrections and independent test vectors are complete, Vakya output remains unavailable rather than being approximated with Drik results. No Vakya values are written into the live production JSON datasets by this specification.
