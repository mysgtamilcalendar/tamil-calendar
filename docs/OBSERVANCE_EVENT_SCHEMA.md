# Malaysia and Singapore observance data schema

Status: schema proposal. The empty event list is intentional; it does not imply that the calendar has no observances.

## Separation of event classes

Keep these independent:
- statutory public holidays;
- Hindu religious festivals and Vratham;
- astronomical observances (Pournami, Amavasai, Pradosham, Sankashti, etc.);
- temple-specific events;
- optional auspicious-time data.

A statutory holiday date must never be used as a proxy for the underlying religious calculation. A religious observance can occur without being a public holiday, and the public holiday may be observed on a different substitute date.

## Canonical event fields

Each event record must contain:
- `id`: stable unique identifier;
- `nameEn` and `nameTa`: display names;
- `eventType`: `public_holiday`, `festival`, `vratham`, `astronomical_observance`, or `temple_event`;
- `country`: `MY` or `SG`;
- `jurisdictions`: explicit scope, such as a Malaysian state/territory or `ALL`;
- `localDate`: YYYY-MM-DD for the displayed observance date;
- `dateRule`: how the date was determined;
- `source`: title, publisher/authority, URL, retrieval date, edition and reuse status;
- `validationStatus`: `verified`, `provisional`, or `pending`.

Religious date rules must additionally state the trigger and day-assignment rule, e.g. Tithi at sunrise, Tithi spanning Pradosha, Nakshatra at sunrise, solar ingress, or a named traditional observance rule. Do not infer the rule from the festival name.

## Dataset envelope

`data/observances.json` is an intentionally empty staging dataset until the source register has been transcribed and checked. Production must not load records with pending validation or uncleared reuse status.

## Malaysian jurisdiction identifiers

Use the 16 federal/state jurisdictions consistently:
- Johor
- Kedah
- Kelantan
- Kuala Lumpur
- Labuan
- Melaka
- Negeri Sembilan
- Pahang
- Penang
- Perak
- Perlis
- Putrajaya
- Sabah
- Sarawak
- Selangor
- Terengganu

Singapore uses the single jurisdiction identifier `Singapore`.

## Quality gates

- Unique event IDs.
- Valid Gregorian local dates.
- Country and jurisdiction combination is valid.
- Public holiday records identify the official authority and source edition.
- Religious events identify their astronomical or traditional trigger.
- MY and SG observance dates are stored separately where they differ.
- Replacement holidays are separate records linked by `substituteFor`.
- No raw publisher calendar table is copied into the dataset without explicit reuse permission.
- Every record has a source retrieval date and a review status.

## Current state

No new holiday or religious event dates have been populated by this schema change. The existing production event data remains untouched.
