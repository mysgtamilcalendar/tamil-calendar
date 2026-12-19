# Tamil Calendar automation

The GitHub Actions workflow generates next-year Panchangam JSON data monthly for all 17 configured Malaysia/Singapore locations. It can also be run manually from Actions with a year input.

The generator uses pyswisseph (Swiss Ephemeris) with the Lahiri ayanamsa and Moshier ephemeris. It calculates sidereal Sun/Moon positions, tithi, nakshatra, yoga, karana, sunrise/sunset, moonrise/moonset, Rahu Kalam, Yamagandam, Gulika Kalam, and Brahma Muhurta.

## Accuracy status

Generated records are marked `computed_unreviewed`. This means they are computed astronomical results, not yet independently validated against a trusted Tamil Panchangam or regional observance convention. Do not present them as authoritative until representative dates and transition times have been reviewed.

This first version intentionally does not invent Tamil month names, Samvatsara, Muhurtham recommendations, public holidays, or festival dates. Those require separate reviewed datasets from trusted/official sources.

## Licensing

pyswisseph / Swiss Ephemeris is distributed under AGPL-3.0 unless separately licensed commercially. Review licensing before using the generator as part of a proprietary hosted service.
