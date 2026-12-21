# Experimental Drik Amanta and Purnimanta lunar months

**Status:** experimental; connected only to the diagnostic output, not the production UI or JSON.

## Naming rule

The implementation uses the Sankranti-in-lunation rule described in *The Indian Calendar* (Sewell and Dikshit, 1896): the Amanta lunar month containing Mesha Sankranti is Chaitra, and subsequent solar ingresses name subsequent lunar months in sequence.

For each new-moon-to-new-moon interval:
- one Sankranti: assign the month corresponding to the sign entered;
- no Sankranti: assign an Adhika month corresponding to the next sign;
- more than one Sankranti: flag as a Kshaya case requiring a separate authoritative rule; the module does not invent a display name.

For the current Purnimanta month, the diagnostic identifies the next full moon after the selected local sunrise and uses the new-moon interval containing that full moon. This keeps the Purnimanta month one paksha ahead of Amanta during Krishna Paksha, while both labels agree during Shukla Paksha.

The module uses Lahiri sidereal Sun/Moon positions. The selected local sunrise determines whether a new/full-moon boundary has already occurred for that local calendar day.

## Implemented outputs

- Amanta name and its new-moon/full-moon boundaries.
- Purnimanta name and its new-moon/full-moon boundaries.
- Adhika detection when no solar ingress occurs between consecutive new moons.
- Kshaya detection flag; name remains null pending authoritative handling.
- Local timestamp formatting is added by the daily diagnostic.

## Validation

- Selected December 2026 Kuala Lumpur labels are compared with the existing app dataset.
- Adhika Shravana 2023 is tested against the standard no-Sankranti rule.
- Historical/future smoke tests cover 1940 and 2100.
- The current suite passed on commit `51e4d92fe2880f9967c607ee74296b172c746d25`: 70 tests passed, 0 failed. These are internal consistency/regression checks; they do not establish publisher approval or validate every Adhika/Kshaya case.

## Limitations

- Kshaya masa naming and rare boundary cases require further research.
- The module does not yet generate a full 1940-2100 lunar-month dataset.
- No production JSON has been replaced.
- The current Kannan publisher's exact Amanta/Purnimanta rules and data-use permission remain to be confirmed.

## References

- *The Indian Calendar* (Sewell and Dikshit, 1896), Article 28 and discussion of lunar months: https://ignca.gov.in/Asi_data/34958.pdf
- Publisher's 2026-2027 Parabhava reference: https://kannanpanchangam.com/download/2382/
