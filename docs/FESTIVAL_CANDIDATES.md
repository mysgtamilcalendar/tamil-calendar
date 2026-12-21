# Experimental festival candidate engine

**Status:** provisional candidates only; no final festival dates are published.

The engine `src/festivals/festival-candidates.js` evaluates simultaneous tithi/nakshatra conditions within a selected local time window and applies a solar-month filter.

## Provisional rules

| Festival candidate | Current candidate condition |
|---|---|
| Thaipusam | Thai solar month; Pournami and Pushya overlap during daylight |
| Vaikasi Visakam | Vaikasi solar month; Pournami and Vishakha overlap during daylight |
| Panguni Uthiram | Panguni solar month; Pournami and Uttara Phalguni overlap during daylight |
| Karthigai Deepam | Karthigai solar month; Pournami and Krittika active at sunset |
| Vinayagar Chaturthi | Amanta Bhadrapada; Shukla Chaturthi during Madhyahna |
| Janmashtami (Nishita) | Amanta Bhadrapada; Krishna Ashtami during Nishita |
| Janmashtami (Rohini overlap) | Amanta Bhadrapada; Ashtami and Rohini overlap during Nishita |
| Maha Shivaratri | Amanta Magha; Krishna Chaturdashi during Nishita |
| Skanda Sashti | Aippasi; Panchami and Shukla Sashti both occur during daylight; adjacent-day selection remains necessary |
| Sharad Navaratri begins | Amanta Ashvina; Shukla Pratipada at sunrise |
| Chaitra Navaratri begins | Amanta Chaitra; Shukla Pratipada at sunrise |
| Rama Navami | Amanta Chaitra; Shukla Navami during Madhyahna |
| Aadi Amavasai | Aadi solar month; Amavasya at sunrise |
| Aadi Pooram | Aadi solar month; Pooram (Purva Phalguni) overlaps daylight |
| Vijayadashami | Amanta Ashvina; Shukla Dashami during Aparahna |

These conditions are candidate generators, not final date-selection rules. For example, Janmashtami has Smarta/Vaishnava differences; Vijayadashami can require Shravana tie-breaking; Skanda Sashti and Pradosham need adjacent-day comparisons. The current Kannan Malaysia/Singapore publisher practice must be confirmed.

### Reference checks

- Thaipusam: Sri Siva Vishnu Temple describes Thai month and Poosam around Pournami: https://ssvt.org/wp-content/uploads/2021/07/ThaiPooshyam.pdf
- Vaikasi Visakam: Drik Panchang's Ipoh, Perak 2027 page describes Visakam coinciding with Pournami: https://www.drikpanchang.com/festivals/vaikasi-visakam/vaikasi-visakam-date-time.html?geoname-id=1734634
- Panguni Uthiram: Drik Panchang's Butterworth 2027 page: https://www.drikpanchang.com/festivals/panguni-uthiram/panguni-uthiram-date.html?geoname-id=1735076
- Karthigai Deepam: Drik Panchang describes Karthigai nakshatra during the night and its coincidence with Pournami: https://www.drikpanchang.com/festivals/karthigai-deepam/karthigai-deepam-date-time.html
- Vinayagar Chaturthi: Ganapati puja during Madhyahna: https://www.drikpanchang.com/festivals/ganesh-chaturthi/ganesh-chaturthi-date-time.html
- Janmashtami: Kerala Tourism describes Ashtami at midnight and the Rohini distinction: https://www.keralatourism.org/1000festivals//assets/uploads/pdf/1507716309-0.pdf
- Maha Shivaratri: Nishita Chaturdashi and later-night selection when both nights qualify: https://shastrapanchangam.com/en/masik-shivaratri/
- Skanda Sashti: Panchami-Sashti conjunction and adjacent-day selection: https://www.drikpanchang.com/vrats/skanda-sashti-dates.html
- Vijayadashami: Dashami and Aparahna rule: https://www.drikpanchang.com/festivals/vijayadashami/vijayadashami-date-time.html

## Engine capabilities

- Filters by the current Tamil solar month.
- Evaluates a tithi/nakshatra pair only when both overlap simultaneously inside the requested window.
- Supports point windows (sunrise/sunset) and intervals (daylight, Madhyahna, Aparahna, Nishita, Pradosha).
- Returns a candidate status and flags the need for adjacent-day comparison.
- Does not claim a final observance date.

## Tests

- Synthetic tests verify simultaneous overlap, month filtering and sunset nakshatra matching.
- Date-level checks match published Malaysia references for 2027 Thaipusam (Penang, 22 January), Panguni Uthiram (Butterworth, 22 March), and Vaikasi Visakam (Ipoh, 20 May), plus 2026 Karthigai Deepam (Penang, 24 November).
- GitHub Actions passed on commit `bacf6c80eecae118d0ea98a19378d4cc080dce3b`: 99 tests passed, 0 failed.

Festival-specific rules for Deepavali, Vinayagar Chaturthi, Skanda Sashti, Navaratri, Janmashtami, Maha Shivaratri and other observances are not yet included.
