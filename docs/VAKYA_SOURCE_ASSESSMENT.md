# Traditional Vakya source assessment

Prepared: 2026-12-20

Status: **historical computational source identified; production Vakya implementation remains blocked on edition-specific rules, sample values and rights review.**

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

## Required before coding

1. Select the exact Vakya lineage and printed almanac edition to reproduce.
2. Obtain a lawfully accessible copy of the selected edition for at least one complete year.
3. Document its epoch, Kali-day count, śodhya/dhruva constants, vākyas and table readings, planetary correction rules, ayanāṃśa, sunrise basis, time units and local-day conventions.
4. Capture independently checked examples for Sun/Moon longitudes and tithi/nakshatra/yoga/karana endings.
5. Record rights for the source text, commentary, tables, scans and any transcribed values. Public web availability does not automatically grant reuse rights.
6. Build the Vakya engine as a separate implementation and test suite. Never substitute Drik results when Vakya source data is unavailable.

## Current decision

The 1962 critical edition is a primary research reference, not yet a production specification. Continue the Drik engine independently. Keep the Vakya implementation blocked until an exact edition and its rules/rights are established.
