# Traditional Vakya source assessment

Prepared: 2026-12-20

Status: **historical computational source and multiple contemporary Malaysia/Singapore paired Vakya+Drik almanacs identified; production Vakya implementation remains blocked on exact edition rules and reuse permission.**

## Primary computational source identified

**Vākyakaraṇa with Sundararāja's Laghuprakāśikā commentary**, critically edited by T. S. Kuppanna Sastri and K. V. Sarma, Kuppuswami Sastri Research Institute, Madras, 1962.

Digitized copy consulted:
https://www.ebharatisampat.in/pdfs/ebharati-pdf-1644580379VakyaKarana-LaghuParkasikaVyakhya-Ed-KuppannaSastri-SarmaKV-1962.pdf

The edition's introduction identifies Vākyakaraṇa as a source-book for the Tamil Vākya Pañcāṅga tradition, while noting that many almanac-makers use adaptations such as Jyotiṣa Gaṇita Śāstram and Parahita Gaṇitam. The editors describe the edition as based on multiple manuscripts and include auxiliary Candra-vākya and planetary-vākya appendices.

## Relevant source structure

The edition's contents identify:
- Chapter I: Sun, Moon and Rahu longitudes, daily motion, and time calculations.
- Chapter II: planetary longitudes and motion.
- Chapter III: astronomical/trigonometric calculations, including ayanāṃśa and latitude.
- Chapter IV: eclipse calculations.
- Chapter V: risings, settings and related events.
- Appendix II: Candra-vākyas.
- Appendix III: planetary mahā-vākyas.

This is enough to establish a serious primary-source research path, but not enough by itself to define a single contemporary Vakya almanac implementation.

## Important distinction: source text versus a published almanac

The critical edition is a computational treatise. Contemporary Tamil Vakya almanacs may adapt its tables, constants, epochs, correction rules, sunrise conventions and presentation rules. Therefore the app must not claim that a generic implementation of the 1962 source exactly reproduces every printed Vakya Panchangam.

A secondary academic source describes the long-standing Tamil Vakya almanac tradition and its Parahita/Vākyakaraṇa lineage:
https://asianethnology.org/article/154583-chanting-horoscopic-narratives-exploring-performative-and-therapeutic-efficacy-among-the-valluvar-of-tamil-nadu.pdf

A public modern reference page reports that its own Vakya engine is checked against a named printed Vakya almanac for 2026-27. This is a useful lead for identifying a benchmark edition, not permission to copy its calculations, data or text:
https://www.epanchang.com/vakya-panchangam-calendar

## Contemporary Malaysia/Singapore reference candidates

The publisher's official site says Kannan Panchangam has been published for Malaysia and Singapore since 2011-12, and that Vakya and Thiru Ganita (Drik) are included separately:
https://kannanpanchangam.com/

The following English editions have been identified from publisher-hosted PDFs:

| Edition | Verified cover details | Source |
|---|---|---|
| 2020-2021 Sarvari | English; Vakkiyam + Dhirukkanitham; cast for Malaysia Time | https://kannanpanchangam.com/wp-content/uploads/2023/12/KP20-21-Sarvari.pdf |
| 2024-2025 Kurothi | English; Vakkiyam + Dhirukkanitham; cast for Malaysia and Singapore Time | https://kannanpanchangam.com/wp-content/uploads/2024/05/%E0%AE%95%E0%AF%81%E0%AE%B0%E0%AF%8B%E0%AE%A4%E0%AE%BF-%E0%AE%B5%E0%AE%B0%E0%AF%81%E0%AE%9F-%E0%AE%95%E0%AE%A3%E0%AF%8D%E0%AE%A3%E0%AE%A9%E0%AF%8D-%E0%AE%AA%E0%AE%9E%E0%AF%8D%E0%AE%9A%E0%AE%BE%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%AE%E0%AF%8D-%E0%AE%86%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%BF%E0%AE%B2%E0%AE%AE%E0%AF%8D.pdf |
| 2026-2027 Parabhava | English; separate Vakya and Drik sections; Malaysian Standard Time; Kuala Lumpur baseline described in introduction | https://kannanpanchangam.com/download/2382/ |

The 2026-2027 edition's contents list a separate Vakya Panchangam section on pages 18-41 and a separate Drikkanita section on pages 74-97. Its introduction says the almanac is calculated for Malaysian Standard Time using Kuala Lumpur's latitude, longitude and sunrise; it defines the Tamil date as sunrise-to-next-sunrise and presents Tithi/Nakshatra ending times separately by method.

These three editions provide possible historical, contemporary and overlapping-year comparison windows. They are not yet approved as computational authorities. Differences between editions may reflect changed rules, corrections or editorial conventions; they must not be treated as errors without publisher clarification.

The publisher also hosts some standalone city-specific accurate-time tables, including Singapore 2024:
https://kannanpanchangam.com/wp-content/uploads/2023/12/2024-Accurate-Times-Singapore.pdf
This is a useful local timing cross-check, not a substitute for a complete paired Vakya/Drik source.

### Rights and settings limitations

The PDFs' public availability is not an explicit licence to transcribe or redistribute tables, text or numeric values. The publisher's reuse permission and computational details must be confirmed before using the editions as formal benchmark fixtures or production authority.

Open questions for each edition:
- exact Vakya lineage, source tables, constants, epoch and any edition-specific corrections;
- sunrise convention (upper edge or middle limb), elevation and coordinate policy;
- time-scale, ayanāṃśa, tithi/nakshatra boundary and local-day rules;
- whether the 2026/2027 city-specific approach applies to both methods and to all pages;
- permission to store numerical values in this repository and redistribute them in the app.

Publisher contact page:
https://kannanpanchangam.com/contact/

## Required before coding

1. Select the exact Vakya lineage and printed almanac edition to reproduce.
2. Obtain confirmation from the publisher of the computational settings for each selected edition.
3. Document its epoch, Kali-day count, śodhya/dhruva constants, vākyas and table readings, planetary correction rules, ayanāṃśa, sunrise basis, time units and local-day conventions.
4. Obtain written permission specifying whether benchmark values may be stored in this repository, used in automated tests and redistributed in the app.
5. Capture independently checked examples for Sun/Moon longitudes and tithi/nakshatra/yoga/karana endings only after rights and source settings are clear.
6. Build the Vakya engine as a separate implementation and test suite. Never substitute Drik results when Vakya source data is unavailable.

## Current decision

The 1962 critical edition is a primary research reference, not yet a production specification. Kannan Panchangam 2020-2021, 2024-2025 and 2026-2027 are contemporary Malaysia/Singapore paired reference candidates. The 2024-2025 and 2026-2027 editions explicitly indicate Malaysia/Singapore coverage; the 2020-2021 cover says Malaysia Time. Exact adaptations, rules and reuse rights remain unconfirmed. Continue the Drik engine independently. Keep Vakya implementation blocked until an exact edition, rules and rights are established.

### Additional verified archive coverage (20 December 2026)

The publisher's Panchangam archive lists these English editions:
- 2021-2022 Pilava (ENG): https://kannanpanchangam.com/download/1590/
- 2022-2023 Subakiruthu (ENG): https://kannanpanchangam.com/download/1596/
- 2023-2024 Sobakiruthu (ENG): https://kannanpanchangam.com/download/1605/
- 2024-2025 Kurothi (ENG): https://kannanpanchangam.com/wp-content/uploads/2024/05/%E0%AE%95%E0%AF%81%E0%AE%B0%E0%AF%8B%E0%AE%A4%E0%AE%BF-%E0%AE%B5%E0%AE%B0%E0%AF%81%E0%AE%9F-%E0%AE%95%E0%AE%A3%E0%AF%8D%E0%AE%A9%E0%AE%A9%E0%AF%8D-%E0%AE%AA%E0%AE%9E%E0%AF%8D%E0%AE%9A%E0%AE%BE%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%AE%E0%AF%8D-%E0%AE%86%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%BF%E0%AE%B2%E0%AE%AE%E0%AF%8D.pdf
- 2025-2026 Vishvavasu (ENG): https://kannanpanchangam.com/download/1617/
- 2026-2027 Parabhava (ENG): https://kannanpanchangam.com/download/2382/

The archive page is https://kannanpanchangam.com/panchangam/. The 2025-2026 Vishvavasu PDF is 160 pages. Its index lists Vakya matters on pages 12-35 and Drikkanitha matters on pages 48-71; it also lists Malaysia city longitude/latitude tables on pages 145-146 and sunrise/sunset tables on pages 148-149. Its introduction explicitly says the book is calculated in Malaysian Standard Time using Kuala Lumpur latitude, longitude and sunrise, and describes Tamil date as sunrise-to-next-sunrise. It also explains local city adjustments and the distinction between tithi/nakshatra ending times and sunrise-day presentation.

The archive also lists 2013-2014 through 2020-2021 and 2021-2022 (Tamil); the 2021-2022, 2022-2023, 2023-2024, 2024-2025, 2025-2026 and 2026-2027 English links above are the identified English archive sequence. Direct access to some older archive PDFs was not successful during this check, so their covers, page structure and actual paired content still require inspection.

**Correction to earlier cross-reference notes:** pages 12-35 (Vakya) and 48-71 (Drik) are verified for the **2025-2026 Vishvavasu** edition, not yet for 2024-2025 Kurothi. Do not transfer those page numbers to another edition.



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
