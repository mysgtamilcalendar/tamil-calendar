# Panchangam reference and licensing research

**Reviewed:** 22 December 2026  
**Project:** MY & SG CALENDAR  
**Status:** Research notes only; not a validated calculation specification and not legal advice.

## 1. Kannan Panchangam: what the public material confirms

The publisher's current website states that Kannan Panchangam publishes both **Vakya** and **Drik/Thirukanitha** calculations separately, and that observances and special details are also provided separately by those methods.

Source: https://kannanpanchangam.com/

The same site describes the Malaysia/Singapore almanac as historically calculated using Kuala Lumpur sunrise. It also describes its newer 2027 world-city calendar as customized to each city's sunrise, sunset and local time zone. These statements describe different publication contexts and should not be collapsed into one universal rule.

The publisher's 2024 English user guide is more specific for that edition: it describes the almanac as calculated in Malaysian Standard Time using Kuala Lumpur's latitude, longitude and sunrise; it defines the Tamil date as sunrise-to-next-sunrise; and it explains that the tithi/nakshatra end times are expressed within that sunrise-day. It gives examples of applying Kuala Lumpur sunrise differences to other Malaysian cities for Lagna and good/bad time periods such as Rahu Kalam. It also says daily tithi, nakshatra and planetary positions are not changed in the same way in those horoscope examples.

Source: https://kannanpanchangam.com/wp-content/uploads/2024/05/%E0%AE%95%E0%AF%81%E0%AE%B0%E0%AF%8B%E0%AE%A4%E0%AE%BF-%E0%AE%B5%E0%AE%B0%E0%AF%81%E0%AE%9F-%E0%AE%95%E0%AE%A3%E0%AF%8D%E0%AE%A3%E0%AE%A9%E0%AF%8D-%E0%AE%AA%E0%AE%9E%E0%AF%8D%E0%AE%9A%E0%AE%BE%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%AE%E0%AF%8D-%E0%AE%86%E0%AE%99%E0%AF%8D%E0%AE%95%E0%AE%BF%E0%AE%B2%E0%AE%AE%E0%AF%8D.pdf

### What this does not establish

The public material reviewed here does **not** fully specify the exact modern calculation rules needed to reproduce the publisher's Vakya and Drik calendar for every supported city and year. In particular, it does not conclusively settle:

- the precise sunrise limb/refraction convention used for each publication and each calculation;
- the exact source edition, parameters and corrections used by the Vakya tables;
- which values are fixed to Kuala Lumpur and which are recalculated or time-shifted for other cities;
- month-start, tithi/nakshatra observance and festival tie-break rules;
- the exact method for Muhurtham, Karinaal, Hora, Choghadiya and other daily periods;
- whether the publisher's printed data may be used as test fixtures, redistributed, or reproduced in an app.

Do not infer these rules from isolated examples or copy publisher data into the app without permission.

## 2. Questions required before Vakya implementation

Obtain written answers from the publisher (or another rights-cleared authoritative source) for:

1. Which exact Vakya text/edition, table set, corrections and epoch are used?
2. Which sunrise convention and local-time convention govern each table?
3. For Malaysia and Singapore, which calculations use Kuala Lumpur sunrise and which use each selected city's sunrise?
4. How are tithi, nakshatra, yoga, karana, Tamil month/year, samvatsara and ayana assigned at boundaries?
5. What are the selection rules for each major festival and vratham, including adjacent-day conflicts?
6. How are Rahu Kalam, Yamagandam, Kuligai, Hora, Choghadiya, Muhurtham and Karinaal derived?
7. May the project use supplied dates/times as validation fixtures? May any data, tables or explanatory text be redistributed? Under what attribution and licence?
8. Can the publisher provide a small, permission-cleared reference set covering ordinary days, boundary days, month/year transitions and major observances for Kuala Lumpur, Penang, Singapore and East Malaysia?

Keep Vakya and Drik implementations independent. A Drik result must never be used as a substitute for a missing Vakya result.

## 3. Swiss Ephemeris licensing checkpoint

Astrodienst's current licensing page says Swiss Ephemeris is dual-licensed under the GNU Affero General Public License (AGPL) or a Swiss Ephemeris Professional License. It says the choice must be made before distributing software containing Swiss Ephemeris or activating a public service using it. Under the AGPL route, the whole software project must be under AGPL or a compatible licence.

Official source: https://www.astro.com/swisseph/sweph_e.htm

The repository currently declares `AGPL-3.0-only` in `package.json`, and the selected WASM dependency is also described as AGPL-covered. That declaration is not, by itself, proof that all source, data files, build tooling, assets, and contributor rights have been audited.

Before a public app release:

- verify the exact Swiss Ephemeris version, source commit and data files bundled by the WASM package;
- inspect the WASM wrapper's licence and notices independently of the upstream engine;
- inventory all transitive dependencies and third-party content;
- ensure all project files distributed with the app have compatible licensing and that the project can satisfy the applicable source-code and notice obligations;
- prepare corresponding source and reproducible build instructions for distributed binaries;
- obtain qualified legal review if any ownership, compatibility or source-disclosure question remains.

The Professional License is an alternative only after reviewing and completing Astrodienst's current contract and purchase process. No licence purchase or legal declaration has been made for this project.

## 4. Engineering decision

Until the above evidence is obtained:

- keep the current live calendar and its JSON data untouched;
- keep Swiss Ephemeris and all new Drik calculations isolated as experimental diagnostics;
- label generated festival dates as candidates, not final observances;
- do not publish generated Vakya data or claim that either standard has been independently validated;
- build a traceable fixture set and record the source, edition, city, timezone, convention and expected result for every test vector.

## 5. Release gate

**Blocked:** authoritative Vakya rules, complete city-handling rules, written reference-data permission, full dependency/licence audit, and independent calendar accuracy validation remain outstanding.
