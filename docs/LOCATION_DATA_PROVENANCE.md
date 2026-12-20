# Location data provenance and elevation validation

## Purpose

This document records what is and is not established for the 17 location entries used by MY & SG CALENDAR. It is a validation record, not a claim that the current coordinates or elevations are survey-grade.

## Current application data

The application registry is `src/data/locations.js`. Its coordinates are explicitly marked `coordinateStatus: "provisional"`. They represent regional/city reference points and are not precision coordinates for every town in a state.

Sunrise tests must import this registry rather than maintain a second, drifting list of coordinates and timezones.

## Timezones

The registry uses IANA identifiers:
- Peninsular Malaysia: `Asia/Kuala_Lumpur`
- Sabah, Sarawak and Labuan: `Asia/Kuching`
- Singapore: `Asia/Singapore`

The test suite checks that these identifiers are present and uses them for local-date conversion. Historical civil-time behavior must continue to be derived from the IANA time-zone database; do not replace it with a fixed UTC+08:00 offset for historical calculations.

## Candidate authoritative geographic sources

### Malaysia

The Department of Survey and Mapping Malaysia (JUPEM) describes Digital Terrain Model (DTM) products for Peninsular Malaysia at 10 m horizontal intervals (2017 series) and for Sabah/Sarawak (2008 series). These are the preferred official starting points for ground-elevation extraction, subject to obtaining the data, checking its licence/terms, coordinate reference system, vertical datum and coverage at each selected point.

Source: https://www.jupem.gov.my/en/orang-awam/peta-laman

JUPEM's digital topographic data portal lists separate products for Peninsular Malaysia and Borneo Malaysia (Sabah, Sarawak and Labuan).

Source: https://ebiz.jupem.gov.my/Produk/DataTopografiDigital

**Access and licensing gate:** JUPEM's FAQ says obtaining JUPEM digital data requires a copyright licence; it lists an annual licence fee of RM200 for the private sector/higher-education institutions and RM100 for government-sector applicants, with applications through eBiz. These terms must be reconfirmed directly with JUPEM for the specific DTM product, applicant type and intended app redistribution before acquiring or embedding any JUPEM data. No JUPEM data has been downloaded or cleared for reuse in this project.

Source: https://www.jupem.gov.my/en/faq

### Singapore

The Singapore Land Authority identifies OneMap as Singapore's authoritative national map platform and provides developer-facing geospatial services. Use it to confirm named place/address coordinates where the selected representative point can be identified unambiguously.

Source: https://www.sla.gov.sg/geospatial/onemap/

SLA's SGEOID09 is a geoid model for converting ellipsoidal GNSS heights to the Singapore vertical datum. It is not itself a terrain-elevation raster and must not be substituted for a digital terrain model.

Source: https://app.sla.gov.sg/sirent/About/SGEOID09

SLA also describes separate licensing for certain digitised land datasets used in products and services. Check the exact OneMap/API terms and any dataset-specific licence before using SLA data in the published app.

Source: https://www.sla.gov.sg/geospatial/digitised-land-information/

### Interim global elevation candidate: Copernicus DEM GLO-30

Copernicus DEM GLO-30 offers global coverage at 30 m resolution and has a published free licence with source-attribution obligations. It is a **digital surface model (DSM)**, not a bare-earth DTM: buildings, infrastructure and vegetation can affect the elevation value. Therefore it is a practical provisional cross-check, not a substitute for JUPEM ground-terrain DTM where ground elevation is required.

Before using any downloaded tile, record the exact release/product, source pixel, vertical reference, sampling/interpolation method and required attribution. Do not bundle tiles into the app until the exact licence terms and distribution obligations have been reviewed.

Official source and access/licence notes: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM

Copernicus DEM technical documentation: https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM.html

## Elevation test status

The current sunrise location matrix supplies `elevationMeters: 0` as an explicitly documented baseline only. It is not a measured elevation for any of the 17 places. Do not label this baseline as verified city elevation.

For each future elevation fixture, record:
- location ID and exact latitude/longitude sampled;
- elevation in metres and whether it is terrain, surface, ellipsoidal or orthometric height;
- dataset/provider, product/version, resolution and retrieval date;
- horizontal and vertical coordinate reference systems/datums;
- pixel sampling method and any interpolation;
- licence/redistribution status and uncertainty.

Do not change production location coordinates or elevations until the source, point selection, datum and usage rights have been reviewed.

## Acceptance gate

- [ ] Verify each representative point against an authoritative gazetteer/map or documented source.
- [ ] Confirm JUPEM data access, cost and reuse rights before obtaining or redistributing its DTM.
- [ ] If JUPEM access is not yet approved, use Copernicus GLO-30 only as a clearly labelled DSM cross-check with required attribution; do not mislabel it as ground terrain.
- [ ] Confirm an appropriate Singapore terrain-elevation source; do not treat SGEOID09 as terrain elevation.
- [ ] Record exact sampled values, data version, datums and permissions.
- [ ] Add fixtures and tolerances based on source resolution and uncertainty.
- [ ] Re-run sunrise comparisons with sourced elevations and the agreed sunrise convention.

Until these checks are complete, location data remains provisional and elevation remains a zero-metre test baseline. This does not block testing the location-specific timezone behavior, but it does block claims of fully validated local sunrise accuracy.
