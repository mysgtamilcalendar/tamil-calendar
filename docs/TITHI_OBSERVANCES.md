# Experimental tithi observance markers

**Status:** experimental diagnostic markers only; not a festival calendar and not connected to production UI/JSON.

## Current rules

`src/astro/tithi-observances.js` reads the tithi active at local sunrise and local sunset:

- Pournami: tithi 14 at sunrise.
- Amavasai: tithi 29 at sunrise.
- Sashti: tithi 5 or 20 at sunrise.
- Ekadashi: tithi 10 or 25 at sunrise.
- Chaturthi: tithi 3 or 18 at sunrise.
- Ashtami: tithi 7 or 22 at sunrise.
- Chaturdashi: tithi 13 or 28 at sunrise.
- Pradosham candidate: Trayodashi (tithi 12 or 27) overlaps the three-muhurta Pradosha Kala after sunset. The candidate is not a final selected observance date if Trayodashi also overlaps the next evening; the adjacent-day selection rule must compare both windows.

Intervals are half-open `[start, end)`, so a tithi beginning exactly at sunset is treated as active at sunset.

## Important distinction

These are simple calendar markers, not complete observance-date rules for named festivals. Many festivals require additional criteria such as Aparahna, Nishita, moonrise, Rohini nakshatra, a specific paksha/month, or a tithi spanning particular time windows. Do not label a day as Vinayagar Chaturthi, Janmashtami, Maha Shivaratri, Thaipusam or another festival solely from these generic markers.

## Tests

- Unit tests cover sunrise tithi markers, sunset Trayodashi for Pradosham, half-open boundary handling and invalid coverage.
- The daily diagnostic validates markers across the configured locations and seasonal dates.
- GitHub Actions passed on commit `6a62a34795c0d848fe53a498f3c93ee0c9a24e47`: 75 tests passed, 0 failed.

Publisher confirmation is still required for the current Malaysian/Singapore observance rules and festival-specific exceptions.
