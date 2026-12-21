# MY & SG calendar observance source register

Prepared: 2026-12-21

Status: source inventory only. No 2027 public-holiday or religious-observance values have been inserted into production datasets in this change.

## Malaysia public holidays

Primary source:
- Cabinet Division, Prime Minister's Department — Hari Kelepasan Am: https://www.kabinet.gov.my/hari-kelepasan-am/
- The official page lists a 2027 federal/state holiday schedule and shows it was updated on 20 August 2026.
- Relevant legislation and gazettes: https://www.kabinet.gov.my/akta-dan-warta/

Additional state-level verification leads:
- Sabah Government public holidays (2027 included): https://sabah.gov.my/public-holidays
- Penang 2027 calendar published by Visit Penang: https://www.visitpenang.com/downloads/penang-2027-calendar-a4.pdf

The Malaysia dataset must preserve state/territory applicability separately for all 16 Malaysian jurisdictions represented by the app. Do not treat a federal/state schedule as a universal Malaysian holiday list. Replacement holidays and additional notices must be represented as distinct event types with a source and retrieval date.

## Singapore public holidays

Primary sources:
- Ministry of Manpower, Public Holidays for 2027 (18 June 2026): https://www.mom.gov.sg/newsroom/press-releases/2026/0618-public-holidays-for-2027
- Singapore Government Gazette, Public Holidays in 2027: https://assets.egazette.gov.sg/2026/Government%20Gazette/Others/3467.pdf
- data.gov.sg dataset: https://data.gov.sg/datasets/d_0ba69fc6d56717ff0bf8083c6af3bb84/view

The Singapore 2027 public-holiday list contains 11 gazetted holidays and the observed Monday holiday for Chinese New Year falling on Sunday. Deepavali is listed as 28 October 2027.

## Hindu observances versus public holidays

Public-holiday dates are not sufficient to establish religious observance dates. Deepavali, Thaipusam, Pongal, Pournami, Amavasai, Pradosham, Sashti, Ekadashi, Shivaratri, Navaratri, and other observances must be sourced/calculated separately and may not share the same legal-holiday scope or date rule.

For each Hindu observance, the event record must identify:
- astronomical trigger (Tithi, Nakshatra, solar ingress, weekday or fixed civil date);
- observance window (sunrise, sunset/Pradosha, moonrise, midnight/Nishita or other rule);
- sunrise convention and timezone;
- regional adoption (Malaysia-wide, named Malaysian states, Singapore, temple-specific if applicable);
- source edition, publisher, retrieval date and reuse status;
- confidence/status: verified, provisional, or pending.

Never infer a festival date from a public-holiday list alone. Never copy publisher calendar tables into the application without an explicit reuse licence.

## Current findings for 2027

- Singapore MOM and Gazette agree on the 2027 Deepavali public holiday: 28 October.
- Malaysia's official Cabinet Division has a 2027 federal/state schedule available; the state-by-state event matrix must be transcribed and checked against the official document before use.
- Sabah Government lists its 2027 public holidays, including Deepavali on 28 October.
- Penang's 2027 calendar lists Thaipusam on 22 January and Deepavali on 28 October; this is a local verification source, not a substitute for the federal schedule.

## Data publication gate

The event dataset remains empty until the state-by-state official schedule is captured, validated, and transformed into a documented schema. Religious observance data remains separate from legal public holidays and requires its own source and method validation.
