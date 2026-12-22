# Draft: request for Panchangam calculation specifications

**Purpose:** Obtain authoritative implementation guidance for MY & SG CALENDAR.  
**Status:** Draft only. Not sent.

**Subject:** Request for calculation conventions and validation guidance for Malaysia/Singapore Tamil calendar

Dear Kannan Panchangam team,

We are developing MY & SG CALENDAR, a bilingual Tamil-English calendar for Malaysia and Singapore. We want to ensure that any Drik Ganita and Traditional Vakya calculations are implemented separately and follow the correct regional conventions.

We have reviewed your public material describing the Malaysia/Singapore almanac and the separate Vakya and Drik presentations. Before implementing or validating calendar data, could you please clarify the following?

1. **Calculation editions and standards**
   - Which exact Vakya edition, source tables, corrections and epoch should be followed?
   - Which Drik settings and ayanamsa are used in the current Malaysia/Singapore publications?
   - Are there separate calculation specifications for the printed Malaysia/Singapore almanac and the 2027 world-city calendar?

2. **Local day and sunrise**
   - Is the Tamil calendar day always sunrise-to-next-sunrise?
   - Which sunrise convention is used (including limb, refraction and atmospheric assumptions)?
   - For Malaysia and Singapore, which fields are calculated using Kuala Lumpur coordinates and which are recalculated for each selected city?
   - Are local time-zone offsets and city-specific sunrise/sunset used for all daily periods?

3. **Panchangam elements and month/year**
   - What are the exact boundary and day-assignment rules for tithi, nakshatra, yoga and karana?
   - What rules determine Tamil solar month, Tamil year, samvatsara, ayana and ritu?
   - Which rules determine Amanta and Purnimanta month names, including Adhika and Kshaya cases?

4. **Observances and daily periods**
   - What selection rules are used for Pournami, Amavasai, Sashti, Chaturthi, Ekadashi and Pradosham?
   - How are major festivals selected when a tithi or nakshatra spans two sunrise days?
   - What are the rules for Thaipusam, Deepavali, Karthigai Deepam, Panguni Uthiram, Vaikasi Visakam, Navaratri, Vijayadashami and other Malaysia/Singapore observances?
   - How are Rahu Kalam, Yamagandam, Gulikai, Abhijit, Brahma Muhurta, Hora, Choghadiya, Muhurtham and Karinaal calculated?

5. **Validation reference material and permissions**
   - Would you be able to provide a small reference set of dates and times for Kuala Lumpur, Penang, Singapore and one East Malaysian city, including ordinary days and boundary cases?
   - May those values be used privately as software test fixtures? If yes, what attribution and restrictions apply?
   - Is any redistribution or display of derived dates/times, tables, explanatory text or other almanac content permitted in a public app? If so, under what written licence and conditions?
   - If you cannot provide data, could you recommend an authoritative published source or technical reference for these rules?

We will not reproduce your tables or content, or claim that our calculations match your almanac, without appropriate permission and validation.

Thank you for your time and guidance.

Kind regards,

MY & SG CALENDAR development team
