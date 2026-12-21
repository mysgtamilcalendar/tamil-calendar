# Experimental festival candidate engine

**Status:** provisional candidates only; no final festival dates are published.

The engine `src/festivals/festival-candidates.js` evaluates simultaneous tithi/nakshatra conditions within a selected local time window and applies a solar-month filter.

## Provisional rules

| Festival candidate | Current candidate condition |
|---|---|
| Thaipusam | Thai solar month; Pournami and Pushya overlap during daylight |
| Vaikasi Visakam | Vaikasi solar month; Pournami and Vishakha overlap during daylight |
| Panguni Uthiram | Panguni solar month; Pournami and Uttara Phalguni overlap during daylight |
| Karthigai Deepam | Karthigai solar month; Krittika is active at sunset |

These conditions are intentionally marked as candidates. The current rules do not resolve cases where a required combination spans two civil dates or where the publisher selects a different observance window. They require confirmation against the Malaysia/Singapore publisher's Vakya and Drik sections.

## Engine capabilities

- Filters by the current Tamil solar month.
- Evaluates a tithi/nakshatra pair only when both overlap simultaneously inside the requested window.
- Supports point windows (sunrise/sunset) and intervals (daylight, Madhyahna, Aparahna, Nishita, Pradosha).
- Returns a candidate status and flags the need for adjacent-day comparison.
- Does not claim a final observance date.

## Tests

- Synthetic tests verify simultaneous overlap, month filtering and sunset nakshatra matching.
- GitHub Actions passed on commit `9a73d3752dd182d942810ebb851ab893c64c6a4b`: 86 tests passed, 0 failed.

Festival-specific rules for Deepavali, Vinayagar Chaturthi, Skanda Sashti, Navaratri, Janmashtami, Maha Shivaratri and other observances are not yet included.
