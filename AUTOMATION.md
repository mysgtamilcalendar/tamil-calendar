# Tamil Calendar automation

The GitHub Actions workflow generates future-year Panchangam JSON data monthly for all 17 configured Malaysia/Singapore locations. It can also be run manually from Actions with a year input.

## Rolling historical archive

The active data files remain in `data/`. When a new year Y is generated, the generator archives year Y-87 (if records for that year exist) into `archive/Y-87/panchang_<location>.json`, then removes those records from the active file. Examples: generating 2027 archives 1940; generating 2028 archives 1941; generating 2029 archives 1942. Archived records are preserved, not deleted.

The website first checks the active location file and then checks the matching yearly archive file for historical dates. This keeps older dates accessible while gradually moving the oldest year out of the active data files.

The archive operation is idempotent: existing archived records are merged, and a year with no source records is skipped without creating empty archive files.

## Panchangam calculation and accuracy

The generator uses pyswisseph (Swiss Ephemeris) with the Lahiri ayanamsa and Moshier ephemeris. It calculates sidereal Sun/Moon positions, tithi, nakshatra, yoga, karana, sunrise/sunset, moonrise/moonset, Rahu Kalam, Yamagandam, Gulika Kalam, and Brahma Muhurta.

Generated records are marked `computed_unreviewed`. They are computed astronomical results, not yet independently validated against a trusted Tamil Panchangam or regional observance convention. Do not present them as authoritative until representative dates and transition times have been reviewed.

This generator does not invent Tamil month names, Samvatsara, Muhurtham recommendations, public holidays, or festival dates. Those require separate reviewed datasets from trusted/official sources.

## Licensing

pyswisseph / Swiss Ephemeris is distributed under AGPL-3.0 unless separately licensed commercially. Review licensing before using the generator as part of a proprietary hosted service.
