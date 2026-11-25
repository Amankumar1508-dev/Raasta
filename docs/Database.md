# Raasta Database

Raasta's initial database is PostgreSQL with PostGIS on Supabase. The migration is
`frontend/supabase/migrations/0001_initial_schema.sql`. It is a schema foundation:
it contains no imported Bhopal transit feed and does not mean that a Supabase project
has been created or connected.

## Data model

| Area | Tables | Purpose |
|---|---|---|
| Identity | `profiles`, `user_roles` | User profile fields and a database-backed admin role. Authentication identities live in Supabase Auth. |
| Data provenance | `transit_feeds` | Feed key, source URL, licence, attribution, checksum, import time, verification, and publication state. |
| Transit network | `stops`, `routes`, `route_directions`, `route_stops`, `route_shapes`, `route_shape_points` | Stops, direction-specific route variants, ordered stops, shape provenance, and ordered shape coordinates. A direction is explicit; the schema does not infer a reverse journey. |
| Stop names | `stop_aliases` | Alternate names and stop codes linked to a stop, with language, source, verification, and publication status. |
| Timetables | `transit_services`, `service_exceptions`, `transit_trips`, `stop_times` | GTFS-compatible service calendars, exceptions, trips, and stop times. Publish schedule rows only when sourced and validated. |
| Fares | `fare_rules`, `fare_slabs` | Published fare facts or explicitly labelled estimates with source and verification status. No Bhopal fare values are seeded. |
| Places | `places`, `place_photos`, `place_tips` | Place facts, licensed photo references, and reviewed visitor tips. |
| Operations | `service_alerts`, `reports`, `search_logs`, `routing_config` | Time-bounded published alerts, correction reports, restricted search analytics, and admin-managed routing parameters. |
| User data | `user_trips`, `saved_places` | Optional authenticated-user records. Guest trip progress remains local; exact location histories are not stored. |

Every UUID-backed public entity uses a generated UUID unless it references an
existing Supabase Auth user. Place/stop coordinates are stored as latitude and
longitude plus a PostGIS geography point; database checks ensure they agree. Spatial
indexes support future nearby-stop/place queries. Route sequence and relationship
indexes support ordered itinerary loading. Lists in the server repository are capped.

Amounts are stored in INR (`numeric`, not floating point). Missing or unverified
fares and schedules remain null/unpublished instead of being filled with invented
values. The `verification_status`, `publication_status`, `source`, and verification
timestamps keep evidence and publication state distinct.

## Access rules

RLS is enabled on every application table. Anonymous and signed-in users can read
only active/published transit, place, fare, schedule, photo, tip, and currently valid
alert rows. They cannot write those records. A report can be submitted without an
account; an authenticated report may only identify its own submitter. Reports are
not readable by the submitter through this initial policy.

Signed-in users can read or change only their own profile fields, trips, and saved
places. `user_roles` is not writable through the Data API. Admin policies call the
private, database-backed `private.is_admin()` function, which checks the current
verified Supabase user ID against `user_roles`. Browser-supplied role fields are
never used for authorization. Granting the first admin must be done by a trusted
project owner in the Supabase SQL Editor after checking the account UUID.

Search logs and routing configuration have no public read policy. Analytics do not
yet have a client write path; precise origin/destination geometry should only be
recorded with an approved retention and consent policy.

## Migration and verification limits

Apply migrations to a newly created Supabase project only after reviewing the SQL
and confirming PostGIS is available in the `extensions` schema. This workspace has
no configured project, credentials, Supabase CLI, or PostgreSQL server, so the
migration and RLS policies have not been run against a live database. Before using
this schema with real users, apply it to a disposable Supabase project and verify
anonymous, normal-user, cross-account, and admin access paths.

GTFS source identifiers are unique within a `transit_feeds` row, not globally.
`source_feed_id` is nullable so manually maintained routes and metro lines can use
the same direction-aware tables without pretending they came from GTFS. Repeated
stops are allowed within a route direction when their stop sequence differs.
Feed-scoped source IDs on stops, routes, services, and trips support safe repeat
imports without treating display route codes as globally unique identifiers.
