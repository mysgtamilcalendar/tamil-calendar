# Regional Panchangam dataset coverage audit

**Audit scope:** the 17 JSON files currently loaded by `app.js` using `data/panchang_${state}.json`.

## Observed coverage

All 17 files currently contain exactly 31 daily records, from **1 December 2026 through 31 December 2026**. They are not complete annual calendars and do not provide the requested 1940–2100 coverage.

The files contain daily sunrise/sunset/moonrise/moonset timestamps, vara, paksha, and tithi/nakshatra/yoga/karana intervals. This audit checks structural consistency only. It does not validate astronomical correctness, festival dates, muhurtham rules, or source permissions.

## Regional timezone metadata

- Most Malaysian regions: `Asia/Kuala_Lumpur`
- Labuan, Sabah and Sarawak: `Asia/Kuching`
- Singapore: `Asia/Singapore`

## Automated safeguards

`tests/regional-dataset-integrity.test.js` checks each dataset for:
- matching date keys and record dates;
- valid location coordinates and expected timezone;
- required daily Panchangam fields;
- offset-qualified solar/lunar event timestamps;
- non-empty tithi, nakshatra, yoga and karana intervals.

The test deliberately does **not** treat a structurally valid record as a verified Panchangam calculation. It does not extend the data range or change production records.

## Release implication

Do not describe the current datasets as complete for 1940–2100 or as a full 2026 calendar. Before public release, generate and independently validate the missing dates using the selected Drik and Traditional Vakya standards, with documented source and licensing permissions. Keep both calculation standards separate.
