# Drik Ganita reference-source assessment

Status: **candidate references identified; no single almanac edition has been approved as the production authority.**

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

## 2. Drik Panchang — useful digital Thiru Ganita benchmark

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

## 3. Drikganita.com — secondary software comparison

Its Kuala Lumpur page describes Swiss Ephemeris with Lahiri ayanamsa and city-specific coordinates. It may help detect gross differences in calculated values, but it is not an edition-matched printed almanac and should not be treated as the final authority for the app's Drik Ganita tradition.

Reference: https://drikganita.com/cities/kuala-lumpur/tamil-panchangam

## 4. Proposed reference acceptance procedure

Before accepting a Drik reference fixture:

1. Identify the publisher, exact title, edition/year, language and city.
2. Record whether the arithmetic is Thiru Ganita/Drik and the selected ayanamsa.
3. Record sunrise definition (Edge or Middle Limb), elevation policy, coordinates, timezone and day-assignment rule.
4. Obtain examples covering Sun/Moon longitude, Tithi, Nakshatra, Yoga, Karana, sunrise/sunset, and transitions close to sunrise.
5. Record whether fixture values may be stored in this repository and redistributed in the app. Public visibility alone is not treated as a licence.
6. Keep Vakya fixtures and calculations separate from Drik fixtures and calculations.

## Current decision

No candidate is yet approved as the production authority. The regional Kannan Panchangam is the strongest lead for a matched Malaysia/Singapore Vakya and Drik reference. Drik Panchang is a useful digital Thiru Ganita benchmark. The live app remains unchanged until an edition and its calculation conventions are confirmed.
