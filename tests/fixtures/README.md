# Independent Panchangam reference fixtures

This directory is reserved for independently sourced, permission-cleared reference fixtures.

## Before adding any fixture

1. Confirm the exact source, edition, page, and calculation standard.
2. Confirm private test permission in writing. Public display and redistribution are separate permissions.
3. Transcribe the source values without changing the original displayed strings.
4. Add normalized timestamps only when the source's time basis and day convention are clear.
5. Have a second reviewer verify the transcription against the source.
6. Mark the fixture `accepted` only after provenance, location, timezone, sunrise convention, and permissions are checked.

See [the fixture schema](./schema/panchangam-reference-fixture.schema.json) and [the schema and capture specification](../../../docs/REFERENCE_FIXTURE_SCHEMA.md).

## Comparison harness

The experimental Drik comparison helper is `src/astro/reference-comparison.js`.

It deliberately blocks comparison unless:
- the fixture is explicitly Drik;
- private reference-test permission is explicitly marked permitted;
- the fixture review status is accepted;
- local date, timezone, and sunrise convention match the diagnostic.

Missing fields are reported as **not comparable**, never as passing. Festival observance dates are not compared because the current festival engine only produces unvalidated candidates.

The synthetic tests in `tests/reference-comparison.test.js` contain no real Panchangam reference values and do not demonstrate calendar accuracy.

## Do not

- Add guessed or AI-generated values as reference data.
- Copy third-party tables into this public repository without explicit redistribution rights.
- Mix Drik and Vakya fixtures.
- Treat a passing unit test or a small fixture set as production approval.
- Connect experimental diagnostics to the live calendar or overwrite production JSON on the basis of these fixtures.
