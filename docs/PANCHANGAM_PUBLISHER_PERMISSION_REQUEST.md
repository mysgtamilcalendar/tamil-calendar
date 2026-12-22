# MY & SG CALENDAR — Panchangam publisher clarification and permission request

**Purpose:** Obtain an edition-specific technical specification and written rights clearance before using Kannan Panchangam material as formal Drik/Vakya validation data or redistributing any derived/reference content.

**Status:** Prepared for publisher review. No request has been sent.

## Proposed message

**Subject:** Request for technical clarification and permission to validate MY & SG CALENDAR against Kannan Panchangam

Dear Kannan Panchangam team,

We are developing MY & SG CALENDAR, a bilingual Tamil-English calendar for Malaysia and Singapore. We have identified your 2025–2026 Vishvavasu and 2026–2027 Parabhava English editions as useful paired references because they present separate Vakya and Drik Panchangam sections for the region.

Before we use either edition in software validation, could you please clarify the following for each edition separately?

### A. Calculation conventions

1. What exact Drik/Thiru Ganita method and ephemeris/configuration are used?
2. Which ayanamsa is used, and are any edition-specific corrections applied?
3. Is sunrise calculated using the Sun's upper limb, centre (middle limb), or another convention? Is atmospheric refraction included?
4. What are the reference coordinates and elevation used for Kuala Lumpur?
5. How are local civil time, time scales and events crossing midnight handled?
6. For Malaysia and Singapore locations, should we reproduce the Kuala Lumpur baseline plus the printed sunrise-difference adjustments, or use the city-specific method described for the world-city calendars?
7. For the Vakya section, which source lineage, tables, epoch, constants and correction rules are used? Are these identical across the two editions?
8. Are there errata or corrections for either edition?

### B. Permission requested

Please confirm in writing whether MY & SG CALENDAR may:

1. Transcribe a limited set of numeric event times and daily Panchangam values from the named editions solely to create private/internal automated validation fixtures.
2. Store those limited fixtures in a private development repository and use them in CI tests.
3. Publish the resulting software calculations, without reproducing the almanac pages, tables, prose, layout or artwork.
4. If desired in a later release, redistribute selected numeric values in the public app or downloadable datasets.

Please specify any attribution wording, limits, fees, licence conditions or restrictions. We will not assume that publicly downloadable PDFs grant these rights, and we will not reproduce or redistribute any material unless expressly permitted.

If permission for public redistribution is not available, please indicate whether private/internal validation use is allowed.

Thank you for your time and guidance.

Kind regards,

MY & SG CALENDAR development team

---

## Project details to complete before sending

- Publisher/legal name of the developer: **[confirm]**
- Reply-to email: **[confirm monitored email]**
- Repository: https://github.com/mysgtamilcalendar/tamil-calendar
- Public preview: https://mysgtamilcalendar.github.io/tamil-calendar/
- Editions in scope:
  - Kannan Panchangam 2025–2026 Vishvavasu
  - Kannan Panchangam 2026–2027 Parabhava
- Publisher contact page: https://kannanpanchangam.com/contact/

## Decision rules after reply

- Record the response date, sender role, exact editions, granted rights and restrictions.
- Keep permission for private testing separate from permission for public redistribution.
- Do not create or commit copied numerical fixtures until the permitted scope is explicit.
- If technical settings are not confirmed, retain the relevant convention as unresolved and do not claim exact reproduction.
- If no response is received, continue with independently generated calculations and non-copied public diagnostics, but do not treat the publisher's values as approved acceptance fixtures.
