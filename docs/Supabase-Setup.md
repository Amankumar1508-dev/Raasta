# Supabase Setup for Raasta

This guide prepares the local Next.js app for a future Supabase project. No project
or credentials are configured in this repository.

## 1. Create the project and configure local values

Create a Supabase project in the Supabase dashboard. Copy `frontend/.env.example`
to `frontend/.env.local`, then set `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from that project's API settings. The
publishable key is designed for client identification and is safe to expose only
when database grants and RLS are configured. The server client in this phase reads
the user's session cookies and uses this key; it does not use a service-role key.

Never put a service-role key in a `NEXT_PUBLIC_` variable or in browser code. No
service-role client is implemented in this phase. The app throws a clear server-side
configuration error if the URL or publishable key is absent; it does not fall back
to mock data and pretend to be connected.

## 2. Apply the database migration

Apply `frontend/supabase/migrations/0001_initial_schema.sql` followed by
`frontend/supabase/migrations/0002_transit_import_metadata.sql`. Ensure PostGIS is
available in the `extensions` schema, then apply the migrations with the Supabase
CLI or the SQL Editor. Review the generated schema and policies in a disposable
project before applying to any shared environment. Do not manually publish sample
records as verified facts.

The app does not add or bundle the Supabase CLI. Install and authenticate that
developer tool separately if you choose to manage migrations from a terminal.

## 3. Grant initial admin access

The migration deliberately provides no client-side path to assign the `admin`
role. After the intended user has registered, verify their Auth user UUID in the
dashboard and execute the following in the project's trusted SQL Editor, replacing
the placeholder with that UUID:

```sql
insert into public.user_roles (user_id, role)
values ('<verified-auth-user-uuid>', 'admin');
```

Do not expose a role assignment endpoint or accept an admin role from the browser.
Admin operations must check the authenticated user on the server, and the database
RLS policies independently check the same user against `user_roles`.

## 4. Data and deployment status

No Bhopal GTFS import, seed data, storage bucket, admin interface, or deployed
Supabase project is included in this phase. Transit and place rows must be imported
from permitted, documented sources, checked for direction and location accuracy,
then explicitly published. Keep unknown schedules and fares unavailable; do not
replace them with estimates without clear labels and a documented source.

Before connecting the UI to this database, add server-side input validation,
rate limits for public endpoints, safe error handling, and negative authorization
tests. Use a separate development Supabase project for migration and RLS checks.
