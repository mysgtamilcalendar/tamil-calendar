# Kannan Panchangam 2026-2027 Parabhava — reference protocol

**Status:** inspected public reference candidate; not approved as a production specification or redistribution licence.

## Primary source

Publisher-hosted English PDF:
https://kannanpanchangam.com/download/2382/

The 176-page PDF index identifies:
- Panchangam instructions: printed pages 3-5.
- Vakkiyam Panchangam: printed pages 18-41.
- Drik Panchangam: printed pages 74-97.
- Planetary positions: Vakya pages 42-49; Drik pages 106-122.
- Sunrise-difference table: printed page 169.
- City coordinates and sunrise/sunset tables: printed pages 145-146 and 174-175.

The PDF cover identifies the 2026-2027 Parabhava year and presents separate Vakkiyam and Drikkanitham material.

## Published KL-baseline rules

The English instructions on printed page 3 state that the Kannan Almanac is calculated in Malaysian Standard Time using Kuala Lumpur latitude, longitude and sunrise. The Tamil date is the interval from sunrise on that date to sunrise on the next date. Tithi and Nakshatra ending times are presented as clock times and traditional Nazhikai/Vinadi values.

The instructions on printed pages 4-5 state:
- Tithi, Nakshatra and planetary position times are not changed between Malaysian cities under the stated base-almanac method.
- City Lagna and local daily periods use the relevant city's sunrise difference.
- Rahu Kalam, good/bad periods and Horai depend on each city's daily sunrise and sunset. The book gives Kuala Lumpur values and monthly city sunrise differences.
- The sunrise-difference table on printed page 169 gives monthly offsets for named Malaysian cities, including Singapore and Penang.
- For countries outside Malaysia, the instructions describe clock-time-zone adjustments for Tithi, Nakshatra, Yoga and Karana, but local Lagna and daily periods still depend on local sunrise/sunset.

These rules are specific to this edition and product. Do not treat them as universal rules for every Tamil Panchangam.

## Distinguish the publisher's two products

The publisher's homepage says the Malaysia/Singapore Kannan Panchangam is based on Kuala Lumpur sunrise:
https://kannanpanchangam.com/

The separate 2026 World Tamil Panchanga calendar page says its city calendars are cast using each city's local sunrise, sunset and time zone:
https://kannanpanchangam.com/calendar-2026/

Therefore, there are two different reference models:
1. **Kannan Almanac / Parabhava book:** Kuala Lumpur baseline plus the printed regional adjustment rules.
2. **Kannan World Calendar:** city-specific local celestial timings.

The MY & SG CALENDAR project must decide which model it intends to reproduce for each view. It must not mix KL-baseline Tithi/Nakshatra data with independently calculated city sunrise-day assignment without explicitly implementing the publisher's documented conversion rules.

## Validation plan

1. Use the Parabhava Drik section (printed pages 74-97) as a KL-baseline comparison candidate for Drik calculations.
2. Compare Tithi, Nakshatra, Yoga and Karana boundary times at Kuala Lumpur using the exact date/time basis stated in the book.
3. Compare the printed sunrise/sunset and the daily sunrise-day boundaries separately.
4. Validate city offsets against the monthly sunrise-difference table (printed page 169), including Penang and Singapore.
5. Validate local Rahu Kalam, Horai and other daily intervals using local sunrise and sunset rules, not a fixed clock offset.
6. Treat the Vakya section (printed pages 18-41) as a separate method. Do not derive Vakya values from the Drik engine.
7. Compare with the separate 2026 World Calendar only when using its city-specific local model.

## Unresolved questions for the publisher

- Does the 2026-2027 Parabhava book use the Sun's upper edge or middle limb for sunrise?
- What ayanamsa and exact astronomical settings are used in the Drik section?
- What is the exact Vakya lineage, epoch, constants, corrections and table-reading procedure?
- Which method should the app use for a city-specific daily Panchangam: the KL-baseline book with the printed city adjustments, or the separate World Calendar's city-specific computation?
- May selected numerical reference values be stored in automated tests and redistributed in an open-source app? If yes, under what attribution and licence conditions?
- Can the publisher provide a small approved reference set covering a few dates, including Tithi/Nakshatra/Yoga/Karana endings, sunrise/sunset and city-specific adjustments?

## Publisher contact

https://kannanpanchangam.com/contact/

The public contact page lists:
- WhatsApp: +60 16 757 9395
- Email: jothidarvivek@gmail.com

Publicly downloadable PDFs are not, by themselves, permission to transcribe or redistribute their tables or numeric data.

## Current implementation boundary

The experimental Drik diagnostic currently calculates sunrise-to-next-sunrise intervals independently for each configured location. It is useful for internal algorithm and interval tests, but it is **not yet an implementation of the Parabhava KL-baseline city-adjustment method** and is not certified against the printed Drik section. Production UI and production JSON remain unchanged.


## Preliminary KL Drik comparison (single sample; not an accepted fixture)

A temporary, non-persistent comparison run used the experimental Swiss Ephemeris 3.02.00/Lahiri diagnostic at the Kuala Lumpur coordinates for one date in the Parabhava year. The calculated Tithi and Nakshatra ending times agreed with the printed Drik section to the nearest minute. The printed sunrise table was closer to the experimental Hindu middle-limb result than to the astronomical upper-limb result.

The temporary output test was removed after inspection. No printed numeric values were copied into the repository. This is only one date and one location; it does not prove the publisher's ayanamsa, sunrise convention, elevation policy or all-year agreement. Do not change the production engine or mark the source approved on this basis.

Next comparison set: several dates across the Parabhava year, including Tithi/Nakshatra transitions near sunrise, month changes, and cases where a transition falls near local midnight. Obtain publisher confirmation before accepting numerical fixtures.


## Expanded preliminary Drik comparison (five dates; KL only)

A second temporary CI comparison checked five dates across December 2026 and January 2027 at Kuala Lumpur using the experimental Hindu middle-limb sunrise convention. The calculated Tithi and Nakshatra end times matched the printed Drik section to the minute on all five sampled dates, including transitions displayed after midnight. The printed Kuala Lumpur sunrise table was also within approximately one minute of the experimental middle-limb results for the sampled dates.

The temporary test was removed after inspection. No numeric source values were retained as repository fixtures. This remains a limited manual comparison, not formal publisher approval: it covers only five dates, one city and the Drik section. It does not validate every Yoga/Karana rule, festival determination, Vakya calculation, or the full 1940-2100 range.
