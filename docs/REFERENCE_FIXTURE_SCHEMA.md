# Independent Panchangam Reference Fixture Schema

**Project:** MY & SG CALENDAR  
**Status:** Specification only — no publisher values or reference data are included.  
**Purpose:** Define a traceable, reproducible format for independent validation of Drik Ganita and Traditional Vakya calculations.

## 1. Non-negotiable validation rules

1. Keep Drik Ganita and Traditional Vakya fixtures in separate records and separate test suites.
2. Never fill a missing Vakya value with a Drik result, or vice versa.
3. A fixture is not authoritative merely because it came from an app, website, or another implementation. Record the exact source and edition.
4. Preserve the source's displayed precision and time convention. Do not silently round or convert a value and then compare it as if it were exact.
5. Record the city, coordinates, IANA time zone, local date, and the convention used to assign the Tamil calendar day.
6. Capture both the source's displayed value and the normalized value used by automated tests.
7. Mark permission separately for private test use and public redistribution. Permission to inspect a publication does not imply permission to copy its data.
8. No fixture set may be labelled production-approved until its provenance, calculation settings, independent review, and acceptance criteria are documented.

## 2. Suggested repository layout

```text
tests/
  fixtures/
    README.md
    schema/
      panchangam-reference-fixture.schema.json
    drik/
      README.md
      <source-id>/
        manifest.json
        fixtures.json
    vakya/
      README.md
      <source-id>/
        manifest.json
        fixtures.json
```

Keep licensed or confidential source material out of the public repository unless the rights holder has explicitly permitted that use. For restricted material, store only permitted metadata or keep the fixture set in an access-controlled location.

## 3. Required fixture metadata

Each fixture should include:

| Field | Meaning |
|---|---|
| fixture_id | Stable unique identifier |
| calculation_standard | Exactly `drik` or `vakya` |
| source_id | Identifier linking to the source manifest |
| source_title | Publication, edition, or reference product title |
| source_edition | Edition/year/revision, where available |
| source_page_or_url | Page number or stable URL; record access date for web sources |
| source_published_at | Publication date, if known |
| captured_at | Date the reference was transcribed |
| captured_by | Reviewer or team identifier |
| city_name | City named by the source |
| latitude / longitude | Coordinates used by the source, if explicitly known |
| timezone | IANA timezone, e.g. `Asia/Kuala_Lumpur` |
| local_date | Gregorian date represented |
| day_assignment | Source's day-boundary rule, not an assumed default |
| sunrise_convention | Limb, refraction and other known assumptions |
| time_basis | Local civil time, UTC, or source-specific convention |
| permission_status | Private test, public display, redistribution, or unknown — each tracked separately |
| review_status | Draft, transcribed, independently checked, accepted, rejected |

Unknown values must be `null` with an explanatory note. Do not infer missing coordinates or conventions from the city name.

## 4. Panchangam values and boundary representation

For each element (tithi, nakshatra, yoga, karana), preserve:

- Source-displayed name, including language/script where possible.
- Normalized name and stable index, if the source supplies enough information to map it.
- Start and end timestamps, with timezone and precision.
- Whether the source reports the interval as a local clock time, elapsed time after sunrise, or another basis.
- Which sunrise-day/date the source assigns the element to.
- Whether the interval continues from the previous day or into the next day.
- Any source footnote or special-case note.

Do not assume that a printed end time such as 24:xx is a next-day timestamp unless the publication's convention confirms that interpretation. Preserve the original string alongside any normalized ISO timestamp.

## 5. Additional fields for comparison

Capture these only when present in the reference source and permitted for the intended use:

- Sunrise, sunset, moonrise, moonset.
- Paksha.
- Amanta and Purnimanta month.
- Tamil solar month and Tamil year.
- Samvatsara, Shaka/Samvat year, ayana and ritu.
- Rahu Kalam, Yamagandam, Gulikai, Abhijit, Brahma Muhurta and Durmuhurta.
- Hora and Choghadiya segments.
- Observance/festival name, observance date, rule identifier and source explanation.
- Muhurtham and Karinaal values with their stated rule and location basis.

A blank field means “not supplied by this source”; it must not be interpreted as zero, false, or a calculated value.

## 6. JSON record shape

The following is a structural example only. It deliberately contains no calendar values.

```json
{
  "fixture_id": "SOURCEID-CITY-YYYYMMDD-001",
  "calculation_standard": "drik",
  "source": {
    "source_id": "SOURCEID",
    "title": null,
    "edition": null,
    "page_or_url": null,
    "published_at": null,
    "accessed_at": null,
    "permission": {
      "private_test_use": "unknown",
      "public_display": "unknown",
      "redistribution": "unknown",
      "evidence_reference": null
    }
  },
  "capture": {
    "captured_at": null,
    "captured_by": null,
    "review_status": "draft",
    "reviewer": null,
    "notes": null
  },
  "place_and_day": {
    "city_name": null,
    "country": null,
    "latitude": null,
    "longitude": null,
    "timezone": null,
    "local_date": null,
    "day_assignment_rule": null,
    "sunrise_convention": null,
    "time_basis": null
  },
  "elements": {
    "tithi": [],
    "nakshatra": [],
    "yoga": [],
    "karana": []
  },
  "daily_values": {
    "sunrise": null,
    "sunset": null,
    "moonrise": null,
    "moonset": null,
    "paksha": null,
    "amanta_month": null,
    "purnimanta_month": null,
    "tamil_solar_month": null,
    "tamil_year": null,
    "samvatsara": null,
    "shaka_year": null,
    "samvat_year": null,
    "ayana": null,
    "ritu": null
  },
  "time_periods": {
    "rahu_kalam": null,
    "yamagandam": null,
    "gulikai": null,
    "abhijit": null,
    "brahma_muhurta": null,
    "durmuhurta": [],
    "hora": [],
    "choghadiya": []
  },
  "observances": [],
  "source_notes": []
}
```

Each interval object should retain both the original source string and a normalized timestamp where normalization is justified:

```json
{
  "source_name": null,
  "normalized_name": null,
  "index": null,
  "start": {
    "source_text": null,
    "normalized_iso": null,
    "precision": null
  },
  "end": {
    "source_text": null,
    "normalized_iso": null,
    "precision": null
  },
  "assigned_local_date": null,
  "continues_from_previous_day": null,
  "continues_into_next_day": null,
  "notes": null
}
```

## 7. Required test coverage before acceptance

Build a balanced fixture set, not just a handful of ordinary days:

- Ordinary days with no boundary close to sunrise.
- Tithi, nakshatra, yoga and karana changes near sunrise.
- Elements spanning two sunrise days.
- Month ingress near the source's day-assignment boundary.
- Amanta/Purnimanta month transitions, including special months where the source documents them.
- Festival selection cases where two adjacent days are plausible.
- Dates around daylight-saving transitions for any source city that observes them; Malaysia and Singapore do not currently observe DST, but the engine should not hard-code that globally.
- Representative Peninsular Malaysia, East Malaysia and Singapore locations where independent references exist.

The minimum number of fixtures should be set after a source and coverage matrix is available. Do not claim broad accuracy from a single city or a single date.

## 8. Comparison policy

- Compare normalized instants only when both the source and implementation use compatible time bases and precision.
- Compare displayed names and observance dates exactly after an explicitly documented alias/normalization map.
- Define tolerances before running tests; do not widen tolerances merely to make a failing implementation pass.
- Report mismatches by field, city, date, standard, and source.
- A missing source value is “not comparable”, not a pass.
- Keep algorithm unit tests, independent reference comparisons, and production regression tests as separate test groups.

## 9. Acceptance gates

A fixture may move from draft to accepted only when:

1. Its source and edition are identifiable.
2. Transcription has been independently checked against the cited page or source.
3. City/timezone/day-boundary assumptions are documented.
4. Rights status permits the intended test use.
5. The fixture is assigned to exactly one calculation standard.
6. A reviewer has recorded the comparison tolerances and acceptance decision.

Even an accepted fixture set does not by itself prove full calendar accuracy. Production approval also requires coverage of all required fields, locations, years, observances, and regression behavior.

## 10. Current project status

This document defines a capture and validation contract only. It does not add reference values, change the experimental Drik implementation, implement Vakya calculations, generate production JSON, or authorize publication of third-party almanac data.
