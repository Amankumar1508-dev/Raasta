# Raasta Data Sources

## Current source status

No Bhopal GTFS archive or documented manual metro dataset has been selected or
provided in this workspace. The sample records in `frontend/src/data/mockData.ts`
are frontend demonstration data only; they are not an approved source for database
imports, route graph generation, or claims of verified service.

Before importing a source, record its publisher, stable feed key, source URL, licence,
required attribution, file checksum, and the date it was received. Check the licence
and redistribution terms for both the source data and any derived graph. A public
download link does not by itself grant redistribution rights.

## Verification policy

The GTFS importer marks all generated staging records `unverified` and `draft`.
Importing a feed never verifies its correctness and never makes it visible to public
queries. A project maintainer must review route directions, stop locations, service
coverage, aliases, and licensing before explicitly publishing corresponding records.
Possible duplicate stop names are reported but are not merged automatically.

Manual metro or other manually verified records use the existing `routes`,
`route_directions`, `route_stops`, and `stops` tables with `transport_mode = 'metro'`,
source attribution, and verification status. No metro stations, routes, times, or
fares have been inserted by this phase.

## Planned source record

| Field | Status |
|---|---|
| Publisher / source name | Not provided |
| Download URL | Not selected |
| Licence and attribution | Must be reviewed before use |
| Import checksum and date | Recorded by the importer when a source is supplied |
| Verification status | Unverified until independently reviewed |

