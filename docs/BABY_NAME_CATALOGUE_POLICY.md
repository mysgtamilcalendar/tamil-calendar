# Baby-name catalogue: data and review policy

## Current status

The live Baby Names feature is in containment mode. It displays only the exact stored Tamil candidate strings, removes duplicates, and does not generate names by concatenating suffixes. It does not provide verified meanings, pronunciation, language provenance, or regional usage. Non-Tamil language catalogues are not yet available and are not synthetically populated.

**Do not describe the current list as a complete, verified or multilingual name directory.**

## Record schema

New records must follow [`schemas/baby-name-record.schema.json`](../schemas/baby-name-record.schema.json). Each record must carry:

- the canonical-script form and Roman transliteration;
- language and documented gender usage;
- a meaning and the language in which that meaning is stated;
- applicable region(s);
- a traceable source, author/publisher and permission status;
- review status and reviewer/date when accepted.

The schema is a structural contract. It does not prove that the name, pronunciation, meaning, gender usage or translation is correct. Human review against the cited source remains necessary.

## Acceptance workflow

1. Identify a reputable source for the exact name and meaning.
2. Record the exact source locator and whether the source may be used in this project. Publicly viewable does not mean redistributable.
3. Preserve canonical script; do not transliterate or translate by suffix concatenation.
4. Have a reviewer fluent in the relevant language verify spelling, pronunciation, meaning and cultural usage.
5. Require a second review before marking a record accepted.
6. Keep disputed, ambiguous or source-poor entries out of the published catalogue.
7. Do not infer gender from a single source or treat regional usage as universal.

## Prohibited shortcuts

- No generated stems/suffixes, numbered placeholders or AI-invented meanings.
- No copying proprietary name lists or dictionary definitions without permission.
- No automatic language conversion presented as an authentic name.
- No claim of 100 entries when fewer unique reviewed records exist.

## Tests

- `tests/baby-name-catalogue.test.js` protects the current no-synthetic-generation behaviour.
- `tests/baby-name-schema.test.js` checks the schema's required provenance and review gates.

These tests validate software safeguards and schema structure, not the factual accuracy of any name.
