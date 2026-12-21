# Experimental Drik lunar month, Ritu and year rules

Status: research-backed prototype; not approved for production use.

## Month reckoning

The experimental module uses astronomical New Moon instants to delimit Amanta months. The month name is associated with the sidereal solar sign at the opening New Moon, using the standard offset where the Sun in Mesha (Aries) corresponds to Vaishakha. The next Sankranti within the lunation does not rename the month; ingress count is used to flag Adhika or Kshaya cases. Purnimanta differs during Krishna Paksha: it carries the following month's name, while Shukla Paksha carries the same name as Amanta.

This matches the broad month-reckoning distinction described in:
- Drik Panchang settings: https://www.drikpanchang.com/settings/drikpanchang-settings.html?lang=ta
- Hindu History's Amanta/Purnimanta explanation: https://www.hinduhistory.in/shiksha/calendar/masa-amanta-purnimanta/
- IIT Gandhinagar History of Mathematics material: https://sites.iitgn.ac.in/homi/assets/files/Sriram-%20HoMI%20Teachers%27%20Workshop%20-Feb%2024.pdf
- Calendar Reform Committee explanation summarized with citations to the 1955 report: https://www.astrotathya.com/methodology/why-dates-differ/amanta-purnimanta

## Implementation details

- New Moon is found by solving the geocentric Sun-Moon sidereal elongation crossing 0 degrees.
- Solar ingress events are found by tracking sidereal solar longitude across 30-degree sign boundaries between consecutive New Moons.
- Amanta month is named from the sidereal solar sign at the opening New Moon; the following Sankranti does not shift the month name.
- Purnimanta is shifted to the next month name during Krishna Paksha.
- A lunation with no solar ingress is flagged Adhika.
- A lunation with more than one solar ingress is flagged Kshaya and must not be treated as a normal month.

## Ritu and Ayana

The prototype assigns the six Ritus in two-sign groups:
- Meena/Mesha: Vasanta
- Vrishabha/Mithuna: Grishma
- Karka/Simha: Varsha
- Kanya/Tula: Sharad
- Vrischika/Dhanu: Hemanta
- Makara/Kumbha: Shishira

Uttarayana is assigned while the sidereal Sun is in Makara through Mithuna; Dakshinayana for the remaining signs. This is an explicit astronomical sign-based convention, not a claim that all regional almanacs use identical seasonal transition conventions.

## Lunisolar year labels

The prototype uses Chaitra as the lunisolar year boundary, a 60-year cycle anchored with Prabhava in 1987-88, Vikram Samvat = lunisolar Gregorian year + 57 and Shaka Samvat = lunisolar Gregorian year - 78. These formulas are a first-pass convention only. The local Tamil almanac may apply its own year rollover and terminology; compare against an approved Vakya/Drik reference before production.

## Known limitations

- No absolute independent reference dataset has yet validated the New Moon roots, ingress timestamps or month assignments for Malaysia/Singapore.
- Adhika/Kshaya handling is not fully implemented as a traditional month-classification engine; special cases require explicit rules and fixtures.
- The month naming convention and year rollover need comparison against a named, rights-cleared almanac edition.
- Samvatsara Tamil spellings, Tamil solar month, festival and Vratham observance rules are not included.
- This implementation is independent Drik code and is not a Vakya calculation.
- Ritu and Ayana are derived from the sidereal solar sign at sunrise using the pairs above; this is not a substitute for an almanac-specific regional convention.

Do not publish generated month/year values as authoritative until benchmark and regional convention review passes.
