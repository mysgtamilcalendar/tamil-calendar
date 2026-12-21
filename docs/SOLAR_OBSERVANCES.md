# Experimental Tamil solar-month observances

**Status:** a small, experimental subset only; not a complete Malaysia/Singapore festival calendar.

The module `src/festivals/solar-observances.js` currently derives three observances from the Drik Tamil solar month and its local civil-day number:

| Observance | Rule |
|---|---|
| Tamil New Year (Puthandu) | Chithirai 1 |
| Thai Pongal | Thai 1 |
| Aadi Perukku | Aadi 18 |

The month day number is calculated from the month start date produced by the Tamil sunset rule. Therefore, the same civil-date assignment is used consistently across the solar month and the observance marker.

## Not included yet

- Thaipusam, Vaikasi Visakam, Panguni Uthiram and Karthigai Deepam require lunar tithi/nakshatra overlap rules.
- Deepavali, Vinayagar Chaturthi, Skanda Sashti, Navaratri/Vijayadashami, Janmashtami, Maha Shivaratri and Holi require festival-specific time-window rules.
- Aadi Amavasai, Aadi Pooram and other monthly observances require tithi/nakshatra rules.
- Public holidays and temple-specific celebrations require separate Malaysia/Singapore sources.

Do not infer a named festival from a generic sunrise tithi marker alone. See `docs/TITHI_OBSERVANCES.md`.

## Tests

The current suite checks the three solar-month rules and their month-day calculations. GitHub Actions passed on commit `f615a75c66e185769fcc8cc29b29892740515a5d`: 79 tests passed, 0 failed.

The three rules still require confirmation against the current publisher's Malaysia/Singapore practice before production release.
