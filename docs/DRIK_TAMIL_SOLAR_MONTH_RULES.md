# Experimental Drik Tamil solar month and Sankranti rules

Status: implemented as a separate experimental module; not connected to the production calendar UI.

## Calculation

`src/astro/drik-solar-month.js` computes the Swiss Ephemeris sidereal solar longitude at the selected local sunrise, identifies the occupied 30-degree zodiac sign and finds the previous and next Sankranti by numerical root-solving.

The Tamil solar month sequence is:
1. Chithirai — Mesha
2. Vaikasi — Vrishabha
3. Aani — Mithuna
4. Aadi — Karka
5. Avani — Simha
6. Purattasi — Kanya
7. Aippasi — Tula
8. Karthigai — Vrischika
9. Margazhi — Dhanu
10. Thai — Makara
11. Maasi — Kumbha
12. Panguni — Meena

The module returns the previous and next ingress as UT1 Julian days. A separate location-aware formatter must convert those instants to local date/time before the UI displays them.

## Local sunrise date rule

The month in the daily record is assigned from the Sun's sidereal sign at the selected local sunrise. The precise civil date on which a Sankranti is observed may differ depending on whether ingress occurs before or after sunrise and on the selected almanac's rules. This prototype does not silently decide special observance dates.

## Validation required

- Compare ingress instants against an independent astronomical source with matching apparent/geometric, time-scale and ayanamsa conventions.
- Compare month start dates against a named, rights-cleared Malaysia/Singapore Drik edition.
- Test dates where ingress occurs close to local sunrise in Peninsular Malaysia, East Malaysia and Singapore.
- Validate the chosen Lahiri mode and all historical/future supported dates.
- Keep Vakya calculations entirely separate.

No generated month data has been inserted into the live JSON datasets.
