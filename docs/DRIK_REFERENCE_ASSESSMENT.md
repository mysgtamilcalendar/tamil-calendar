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


## Preliminary December 2026 Kuala Lumpur timing comparison (21 December 2026)

A public, publisher-hosted Kannan Calendar 2026 PDF search/index result exposes its Kuala Lumpur table for 1 December 2026: sunrise 07:03, sunset 19:00, Rahu Kalam 16:00–17:30 (minute precision). The experimental app's `data/panchang_kl.json` for the same date records sunrise 07:03:29.6, sunset 19:00:48.8 and Rahu Kalam 16:01:29–17:31:08.9. Rounded to the nearest minute, sunrise and sunset match the published table; Rahu Kalam is one minute later at both ends. This is a useful spot-check only, not independent proof of the underlying calculation: the publisher's table is rounded to whole minutes, the exact calculation method and source provenance of the app record have not been independently established, and the 2026 edition is not automatically interchangeable with the 2026–2027 Parabhava edition.

The publisher's 2026 calendar description states that its world-city calendars use each city's local sunrise, sunset and time zone. The separate 2025–2026 and 2026–2027 paired almanac instructions also describe a Kuala Lumpur baseline with local sunrise-difference adjustments. These are edition-specific workflows and should not be conflated. For the app, retain the actual location-specific calculation path unless the product convention is explicitly changed after review; compare each location against the matching Kannan edition and city table where available.

Sources:
- Kannan Calendar 2026, Kuala Lumpur December table (PDF, indexed page 19): https://kannanpanchangam.com/download/2048/#page=19
- Kannan Calendar 2026 city-specific methodology: https://kannanpanchangam.com/calendar-2026/
- Kannan Panchangam 2026–2027 edition archive: https://kannanpanchangam.com/panchangam/

No Panchangam Tithi/Nakshatra/Yoga/Karana event comparison is accepted by this spot-check. Do not use the sunrise/Rahu match to certify the Drik engine or festival dates.
