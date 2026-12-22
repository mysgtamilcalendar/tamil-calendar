# MY & SG CALENDAR — Feature Logic Audit: Names, Birth Charts and Compatibility

**Review date:** 22 December 2026  
**Initial audit commit:** `7b47748edb345eac7702f14377096e2ce46f7689`  
**Follow-up implementation:** `0cc0e6423bf7cf0529c2acf76365429d080c1b27`, `ed02adcd3f5d0793e94296052b14e03987662524`, `ab263ed3e2c19ebf5b9a442e0d85eb497d93f030` and `f800b6c4aff239e5cdd2d24360f4a65408ad62c7`  
**Scope:** Static inspection of the main inline application in `index.html`.  
**Production changes:** None. This document records findings; it does not change user-facing behaviour.

## 1. Baby-name generator — do not treat the current list as a curated catalogue

The original implementation expanded letter-specific arrays with generic suffixes, fabricated placeholder names for unsupported letters, and generated non-Tamil strings by appending language suffixes to Romanized names. This inflated counts and could display combinations that were not verified names.

**Follow-up correction committed:** the Baby Names UI now deduplicates the exact stored candidates, does not generate suffix combinations or numbered placeholders, and displays a clear message when a language/letter has no records. Non-Tamil catalogues are currently reported as unavailable instead of being synthetically generated. Existing Tamil entries are labelled as candidate names; meanings, pronunciation and regional usage remain unverified. This is a containment fix, not completion of the multilingual name directory.

Additional data-quality concerns visible in the current arrays:
- Some arrays contain repeated names.
- Some entries are shared across genders.
- The list size is algorithmically inflated, not the number of independently reviewed names.
- No source, transliteration standard, pronunciation, meaning, regional usage or reviewer metadata is attached to each name.

**Required remediation before claiming a reliable name directory:**
1. Replace generated combinations with curated, deduplicated records.
2. Store each record with its canonical script, Roman transliteration, language, gender usage, pronunciation, meaning, source and review status.
3. Do not show unsupported letter/language/gender combinations as 100 names.
4. Add automated tests for duplicate records, empty categories, script validity, missing meanings/sources and language-category mismatches.
5. Obtain permission for any copied name dictionary or meaning source.

## 2. Birth-chart calculation — approximate astronomy remains in the live page

The inspected `getPanch()` function uses compact analytical approximations for solar and lunar longitude, then derives Tithi, Nakshatra, Yoga, Karana and Rasi indices from those approximate longitudes. Its fallback when no birth time is supplied chooses an estimated local morning time rather than an observed sunrise. Its sunrise/sunset and Rahu/Yamaganda/Gulika values are fixed clock-time tables adjusted by a small state offset, not calculated from the selected day's actual sunrise and sunset.

The inspected `planets()` function assigns each planet a fixed starting longitude and a constant average daily motion. It does not calculate actual orbital positions, perturbations, retrograde motion or a date-specific ephemeris. The resulting planetary positions must not be presented as accurate chart placements.

The inspected `lagnaLongitude()` function uses a sidereal-time formula and a linearly approximated ayanamsa. It needs independent validation against the selected Drik/Vakya convention, time scales, location coordinates and reference charts. A formula being astronomically motivated is not evidence of edition-matched accuracy.

**Required remediation:**
- Keep the current approximation clearly separated from validated production results.
- Integrate a licensed/permission-cleared ephemeris only after licence obligations and settings are approved.
- Use explicit birth time, coordinates and IANA time zone; reject or visibly qualify missing/ambiguous inputs.
- Validate Lagna and all planetary longitudes, including retrograde and boundary cases, against independent references.
- Keep Drik Ganita and Traditional Vakya as independent selectable calculation engines.

## 3. Marriage compatibility — eight-factor score is simplified

The current `calcM()` obtains date-derived Nakshatra and Rasi values through `getPanch()`, then evaluates hard-coded arrays and simple star-count rules for Dinam, Ganam, Yoni, Rasi, Rajju, Vedhai, Mahendra and Sthri Deergam.

The interface itself describes the rules as simplified. The calculation is not a complete, edition-specific marriage-matching engine. It does not yet calculate and verify full D1/D9 charts, all tradition-specific exceptions, or the additional factors listed in the UI.

The birth-place resolver originally silently fell back to George Town for an unrecognized place string; a follow-up fix now rejects unsupported nonblank places rather than substituting a different location. A further safeguard now requires birth time whenever either person's Nakshathiram remains on Auto; users without a birth time must select the known star manually. This prevents the compatibility result from silently relying on the approximate morning fallback in `getPanch()`.

**Required remediation:**
1. Make location resolution explicit: accept a known city/coordinate/time-zone record or ask the user to select a supported place; never silently substitute George Town.
2. Require birth time for time-dependent chart factors, or clearly mark the affected outputs as unavailable/approximate.
3. Validate the Nakshatra-to-Gana/Yoni/Rajju/Vedhai mappings against a selected authoritative tradition.
4. Add a documented rule source, exception handling and reviewed reference cases for all eight factors.
5. Keep additional full-chart factors as “not calculated” until their actual algorithms and validations are complete.
6. Never turn the score into a prediction of relationship success or a marriage recommendation.

## 4. Recommended implementation order

1. Add unit-level data validation for the baby-name records and replace synthetic combinations with curated records.
2. Refactor the current approximate astronomical routines into an explicitly labelled legacy/preview path without changing production output until a validated replacement is ready.
3. Add explicit unsupported-location handling and input-quality flags to compatibility calculations.
4. Implement and validate the selected Drik engine, then build Traditional Vakya separately after its edition rules are confirmed.
5. Only then connect validated calculation results to Panchangam, horoscope, Lagna, D1/D9 and marriage compatibility screens.

## 5. Release decision

These findings reinforce the existing store-release block. The current name generator, approximate live birth-chart calculations and simplified compatibility score should not be marketed as authoritative or complete. No production UI, calculation output or regional dataset was modified during this audit.
