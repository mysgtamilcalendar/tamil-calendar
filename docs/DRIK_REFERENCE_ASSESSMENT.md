# Drik Ganita reference-source assessment

Status: **multiple Malaysia/Singapore paired Vakya + Drik almanacs have been identified; no production authority or reuse permission is approved yet.**

## 1. Kannan Panchangam — strongest regional reference lead

The publisher's website states that Kannan Panchangam has been published for Malaysia and Singapore since 2011-12, originally calculated using Kuala Lumpur sunrise, and that Vakya and Thiru Ganita (Drik) are both included, with fasts, special observances and other details provided separately for each method.

The same site now describes a 2027 world-city calendar with location-specific sunrise, sunset and local time-zone calculations. This may represent a newer edition or expanded product, so the exact 2026/2027 edition and its location rules need to be confirmed rather than assuming the older Kuala Lumpur-sunrise method still applies.

Publisher: https://kannanpanchangam.com/

## 2. Identified paired editions

Publisher-hosted English editions with both calculation methods on their covers:

| Edition | Verified details | Source |
|---|---|---|
| 2020-2021 Sarvari | Vakkiyam + Dhirukkanitham; cast for Malaysia Time | https://kannanpanchangam.com/wp-content/uploads/2023/12/KP20-21-Sarvari.pdf |
| 2024-2025 Kurothi | Vakkiyam + Dhirukkanitham; cast for Malaysia and Singapore Time | https://kannanpanchangam.com/wp-content/uploads/2024/05/%E0%AE%95%E0%AF%81%E0%AE%B0%E0%AF%8B%E0%AE%A4%E0%AE%BF-%E0%AE%B5%E0%AE%B0%E0%AF%81%E0%AE%9F-%E0%AE%95%E0%AE%A3%E0%AF%8D%E0%AE%A3%E0%AE%A9%E0%AF%8D-%E0%AE%AA%E0%AE%9E%E0%AF%8D%E0%AE%9A%E0%AE%BE%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%AE%E0%AF%8D-%E0%AE%86%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%BF%E0%AE%B2%E0%AE%AE%E0%AF%8D.pdf |
| 2026-2027 Parabhava | Separate Vakya and Drik sections; Malaysian Standard Time; Kuala Lumpur baseline described in introduction | https://kannanpanchangam.com/download/2382/ |

The 2026-2027 edition's contents identify:
- Vakya Panchangam: pages 18-41.
- Drikkanita Panchangam: pages 74-97.
- Kuala Lumpur sunrise-difference table: page 169.
- Malaysian city coordinates: pages 170-171.
- Kuala Lumpur sunrise/sunset tables: pages 174-175.

The introduction says the almanac is calculated in Malaysian Standard Time using Kuala Lumpur's latitude, longitude and sunrise. It defines the Tamil date as sunrise-to-next-sunrise and explains that Tithi and Nakshatra ending times are printed as clock times. It also states that Drik and Vakya are presented separately.

The 2020-2021 and 2024-2025 editions are useful additional historical comparison candidates. Differences across editions must be investigated rather than assumed to be calculation errors: the publisher may have revised constants, conventions, corrections or presentation.

## 3. Drik Panchang — useful digital Thiru Ganita benchmark

The Kuala Lumpur Tamil Panchang page is explicitly labelled as based on Thiru Ganita and publishes local sunrise/sunset, Tithi, Nakshatra, Yoga, Karana and daily timing values. Its settings page provides both Thiru Ganita and Vakyam options for Tamil Panchangam.

Its sunrise utility documents two modes:
- **Edge**: upper edge of the Sun with refraction; current default.
- **Middle Limb**: centre of the solar disc; selectable alternative.

It says there is no universal agreement among Panchang makers on which sunrise definition to use. The settings page also says elevation is disabled by default.

Use this as a public digital comparison lead only. Before creating accepted fixtures, record exact date, city coordinates, time zone, sunrise setting and elevation setting. Do not copy code or redistribute its content without permission.

References:
- Kuala Lumpur Thiru Ganita Tamil Panchangam: https://www.drikpanchang.com/tamil/tamil-month-panchangam.html?geoname-id=1735161
- Sunrise definition and settings: https://www.drikpanchang.com/panchang/sunrise/panchang-sunrise.html
- Panchang settings: https://www.drikpanchang.com/settings/drikpanchang-settings.html

## 4. Drikganita.com — secondary software comparison

Its Kuala Lumpur page describes Swiss Ephemeris with Lahiri ayanamsa and city-specific coordinates. It may help detect gross differences in calculated values, but it is not an edition-matched printed almanac and should not be treated as the final authority for the app's Drik Ganita tradition.

Reference: https://drikganita.com/cities/kuala-lumpur/tamil-panchangam

## 5. Reference acceptance procedure

Before accepting a Drik reference fixture:

1. Identify the publisher, exact title, edition/year, language and city.
2. Record whether the arithmetic is Thiru Ganita/Drik and the selected ayanamsa.
3. Record sunrise definition (Edge or Middle Limb), elevation policy, coordinates, timezone and day-assignment rule.
4. Obtain examples covering Sun/Moon longitude, Tithi, Nakshatra, Yoga, Karana, sunrise/sunset, and transitions close to sunrise.
5. Obtain written permission specifying whether benchmark values may be stored in this repository, used in automated tests and redistributed in the app. Public visibility alone is not treated as a licence.
6. Keep Vakya fixtures and calculations separate from Drik fixtures and calculations.

## Current decision

No candidate is yet approved as the production authority. Kannan Panchangam 2020-2021, 2024-2025 and 2026-2027 are useful paired Malaysia/Singapore reference candidates. Drik Panchang is an additional public digital Thiru Ganita benchmark. Exact calculation conventions and reuse rights remain unconfirmed. The live app remains unchanged until an edition and its calculation conventions are confirmed.

## Additional verified archive coverage (20 December 2026)

The publisher's archive page https://kannanpanchangam.com/panchangam/ lists the English editions:
- 2021-2022 Pilava: https://kannanpanchangam.com/download/1590/
- 2022-2023 Subakiruthu: https://kannanpanchangam.com/download/1596/
- 2023-2024 Sobakiruthu: https://kannanpanchangam.com/download/1605/
- 2024-2025 Kurothi: https://kannanpanchangam.com/wp-content/uploads/2024/05/%E0%AE%95%E0%AF%81%E0%AE%B0%E0%AF%8B%E0%AE%A4%E0%AE%BF-%E0%AE%B5%E0%AE%B0%E0%AF%81%E0%AE%9F-%E0%AE%95%E0%AE%A3%E0%AF%8D%E0%AE%A9%E0%AE%A9%E0%AF%8D-%E0%AE%AA%E0%AE%9E%E0%AF%8D%E0%AE%9A%E0%AE%BE%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%AE%E0%AF%8D-%E0%AE%86%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%BF%E0%AE%B2%E0%AE%AE%E0%AF%8D.pdf
- 2025-2026 Vishvavasu: https://kannanpanchangam.com/download/1617/
- 2026-2027 Parabhava: https://kannanpanchangam.com/download/2382/

The 2025-2026 Vishvavasu PDF is 160 pages. Its index lists Vakya matters on pages 12-35 and Drikkanitha matters on pages 48-71, plus Malaysian city coordinates on pages 145-146 and sunrise/sunset tables on pages 148-149. Its introduction identifies Malaysian Standard Time and a Kuala Lumpur location/sunrise baseline, with Tamil date sunrise-to-next-sunrise. This is a particularly useful full-year paired candidate for a Malaysia-focused validation set.

The 2024-2025 cover confirms Vakkiyam + Dhirukkanitham and Malaysia/Singapore time, but its internal section pagination has not been independently verified here. Do not reuse the 2025-2026 page numbers for it.

Older archive links are publisher-listed, but the linked PDF content for the 2021-2022 through 2023-2024 English editions was not fully inspected in this pass. Treat their exact content/settings as unverified until opened and checked.


### Additional calculation-rule observations from the 2025-2026 Vishvavasu edition

The 2025-2026 edition's English instructions state that:
- the base almanac is calculated in Malaysian Standard Time using Kuala Lumpur latitude, longitude and sunrise;
- its Tamil date runs from one sunrise to the next;
- Tithi and Nakshatra endings are expressed as clock times, with the next segment beginning after the listed end time;
- it presents separate Vakya and Drik sections;
- local timing adjustments are described through a monthly sunrise-difference table, and it says Tithi/Nakshatra ending times and planetary positions do not change between Malaysian/Singapore cities under its stated method, while Udhayathi time should use the relevant city's sunrise.

The same instructions describe local Rahu Kalam and other timing adjustments by adding/subtracting city sunrise differences. This is a specific published convention to document if the aim is to reproduce this edition; it must not automatically be assumed to be the correct rule for every other almanac or the app's preferred future location engine.

The PDF text search did not identify an explicit ayanamsa name or a precise upper-limb/middle-limb sunrise definition. These remain unresolved. Its statements about the method are the publisher's own description, not an independent proof of astronomical accuracy.

Source: https://kannanpanchangam.com/download/1617/ (English instructions, printed pages 3-5; index identifies Vakya pages 12-35 and Drik pages 48-71).


### Confirmed edition-specific base and regional adjustment rules — 2026-2027 Parabhava

The full publisher-hosted Parabhava PDF was opened and its index, English instructions and method descriptions were inspected:
https://kannanpanchangam.com/download/2382/

Its index confirms:
- Panchangam matters — Vakkiyam: printed pages 18-41.
- Panchangam matters — Drik: printed pages 74-97.
- Sunrise difference table: page 169.
- Sunrise/sunset tables: pages 174-175.
- City longitude/latitude table: pages 145-146.

The English instructions (printed pages 3-5) state that this Kannan Almanac is calculated in Malaysian Standard Time using Kuala Lumpur latitude, longitude and sunrise. Its Tamil date runs from sunrise on that date to sunrise on the next date. Tithi and Nakshatra end times are printed as clock times with a second traditional time notation.

The same instructions distinguish the Kuala Lumpur base almanac from regional timing:
- For other Malaysian cities, the book describes city sunrise-difference adjustments for Lagna and local timing. It says Tithi, Nakshatra and planetary positions in the horoscope do not change city-to-city under the stated method.
- Rahu Kalam, other good/bad times and Horai are not fixed clock times. They are to be calculated using each city's daily sunrise and sunset, with the book's Kuala Lumpur values and city sunrise-difference table as the reference. It directs users to the author for accurate times for major cities.
- For other countries, the instructions describe time-zone differences for Tithi, Nakshatra, Yoga, Karana and planetary positions, while local Lagna and daily timing periods depend on the destination city's sunrise and sunset. It warns against applying a simple sunrise offset in places where day length changes substantially.

This is an edition-specific convention, not a universal rule for all Tamil Panchangams. Do not silently replace it with a fully independent per-city calculation, or vice versa. The project must decide which product it is reproducing: the KL-baseline Kannan Almanac with its stated city adjustments, or the publisher's separate world-city calendars.

The publisher's homepage makes the distinction visible: it describes the Malaysia/Singapore Kannan Panchangam as KL-sunrise based, while separately describing its 2027 world-city calendars as customized to each city's sunrise, sunset and local time zone:
https://kannanpanchangam.com/

Still unresolved for both Vakya and Drik sections:
- exact sunrise limb definition (upper edge or middle limb);
- exact ayanamsa and planetary calculation configuration;
- the detailed numeric rules and any corrections used in the Vakya tables;
- written permission to store, test against and redistribute reference values.

The edition is therefore a strong, directly inspected reference candidate, but not yet an approved production specification or a licence to reproduce its contents.


## Preliminary direct Parabhava sample comparison

One temporary Kuala Lumpur sample comparison for the 2026-2027 Parabhava year found that the experimental Swiss Ephemeris 3.02.00/Lahiri Tithi and Nakshatra end times agreed with the printed Drik section to the nearest minute. The printed sunrise table was closer to the experimental Hindu middle-limb result than to the upper-limb result. The temporary output test was removed; no source numeric values were retained as fixtures.

This is encouraging but insufficient for acceptance: only one date/location was checked, the book's sunrise definition and ayanamsa are not explicit in the instructions, and no written permission to store or redistribute numeric reference values has been obtained. Keep both sunrise conventions available until the publisher confirms the intended rule.


## Expanded preliminary sample review

A temporary comparison across five dates in December 2026 and January 2027 at Kuala Lumpur found minute-level agreement between the experimental Hindu middle-limb Drik output and the printed Parabhava Drik Tithi/Nakshatra ending times, including events occurring after midnight. The printed Kuala Lumpur sunrise table was within approximately one minute of the experimental middle-limb sunrise results for those samples.

No printed numeric values were retained in the repository, and the temporary output test was removed. This strengthens the candidate convention but is not sufficient to certify the engine. Expand comparisons across the full 2026-2027 edition and obtain the publisher's written confirmation before selecting the production sunrise convention or adding numerical fixtures.
