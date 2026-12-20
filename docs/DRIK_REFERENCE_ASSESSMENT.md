# Drik Ganita reference-source assessment

Status: **a specific 2026-2027 Malaysia/Singapore paired Vakya + Drik almanac has now been identified as the strongest candidate; production authority and reuse permissions are not yet approved.**

## 1. Kannan Panchangam — strongest regional reference lead

The publisher's website states that Kannan Panchangam has been published for Malaysia and Singapore since 2011-12, originally calculated using Kuala Lumpur sunrise, and that Vakya and Thiru Ganita (Drik) are both included, with fasts, special observances and other details provided separately for each method.

The same site now describes a 2027 world-city calendar with location-specific sunrise, sunset and local time-zone calculations. This may represent a newer edition or expanded product, so the exact 2026/2027 edition and its location rules need to be confirmed rather than assuming the older Kuala Lumpur-sunrise method still applies.

Why it is useful:
- specifically intended for Malaysian and Singaporean Tamil calendar users;
- explicitly separates Vakya and Drik/Thiru Ganita;
- potentially provides a paired reference for both of this app's requested standards.

Open questions:
- exact edition, city coverage and whether the 2027 city-specific approach applies to both Vakya and Drik;
- sunrise convention (upper edge or middle limb), elevation and coordinates;
- time-scale, ayanamsa, tithi/nakshatra boundary and local-day rules;
- permission to use its values as fixtures or reproduce any content.

Publisher page: https://kannanpanchangam.com/

## 2. Kannan Panchangam 2026-2027 Parabhava edition — concrete paired reference

A publicly accessible 176-page English edition is available:
https://kannanpanchangam.com/download/2382/

Its contents identify separate calculation sections:
- Vakya Panchangam: pages 18-41.
- Drikkanita Panchangam: pages 74-97.
- Kuala Lumpur sunrise-difference table: page 169.
- Malaysian city coordinates: pages 170-171.
- Kuala Lumpur sunrise/sunset tables: pages 174-175.

The introduction says the almanac is calculated in Malaysian Standard Time using Kuala Lumpur's latitude, longitude and sunrise. It defines the Tamil date as sunrise-to-next-sunrise and explains that Tithi and Nakshatra ending times are printed as clock times. It also states that Drik and Vakya are presented separately.

This is now the strongest paired benchmark candidate for the app's two requested standards. Important limitations:
- the base almanac uses Kuala Lumpur as its reference; city-specific daily sunrise/sunset and auspicious-time rules need careful interpretation;
- the sunrise convention (upper edge or middle limb), elevation policy, ephemeris, ayanamsa and detailed computational settings are not fully specified in the extracted introduction;
- the public PDF is not an explicit licence to copy tables, text or data into the app or repository.

Do not commit its numeric values as fixtures or reproduce its contents until the publisher's reuse permission and exact calculation settings are confirmed.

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

## 5. Proposed reference acceptance procedure

Before accepting a Drik reference fixture:

1. Identify the publisher, exact title, edition/year, language and city.
2. Record whether the arithmetic is Thiru Ganita/Drik and the selected ayanamsa.
3. Record sunrise definition (Edge or Middle Limb), elevation policy, coordinates, timezone and day-assignment rule.
4. Obtain examples covering Sun/Moon longitude, Tithi, Nakshatra, Yoga, Karana, sunrise/sunset, and transitions close to sunrise.
5. Record whether fixture values may be stored in this repository and redistributed in the app. Public visibility alone is not treated as a licence.
6. Keep Vakya fixtures and calculations separate from Drik fixtures and calculations.

## Current decision

No candidate is yet approved as the production authority. The 2026-2027 Kannan Panchangam Parabhava edition is the strongest paired Malaysia/Singapore reference candidate for Vakya and Drik. Drik Panchang is a useful additional digital Thiru Ganita benchmark. The live app remains unchanged until an edition and its calculation conventions are confirmed.
