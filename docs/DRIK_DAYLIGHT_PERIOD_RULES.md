# Experimental Drik daylight periods

Status: weekday segment calculation implemented; regional almanac verification pending.

## Method

The supplied local sunrise-to-sunset interval is divided into eight equal daylight parts. Rahu Kalam, Yamagandam and Kuligai are assigned by weekday using these conventional part numbers:

| Weekday | Rahu Kalam | Yamagandam | Kuligai |
|---|---:|---:|---:|
| Sunday | 8 | 5 | 7 |
| Monday | 2 | 4 | 6 |
| Tuesday | 7 | 3 | 5 |
| Wednesday | 5 | 2 | 4 |
| Thursday | 6 | 1 | 3 |
| Friday | 4 | 7 | 2 |
| Saturday | 3 | 6 | 1 |

Implementation: src/astro/drik-daylight-periods.js. The daily record builder uses the snapshot's local astronomical sunrise and sunset and the location's IANA timezone.

## Limitations

- This uses equal daylight segments, not fixed clock-time durations.
- It does not calculate nighttime Yamagandam, Gulikai, Hora, Choghadiya or Nalla Neram.
- The weekday tables and sunrise convention must be checked against the selected Malaysia/Singapore almanac edition.
- No festival or Vratham observance is inferred from these periods.

All results remain experimental and are not inserted into production calendar JSON files.
