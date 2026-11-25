-- Raasta's initial Supabase schema. Apply with Supabase CLI after enabling PostGIS.
-- Public transportation content is readable only when published and active.
-- User-owned rows are scoped to auth.uid(); administrative writes require a
-- database-backed admin role. No service-role credentials are used by this schema.

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
create schema if not exists private;

create type public.verification_status as enum ('unverified', 'community_reported', 'verified');
create type public.publication_status as enum ('draft', 'published', 'archived');
create type public.transport_mode as enum ('bus', 'metro');
create type public.place_category as enum ('heritage', 'lake', 'nature', 'museum', 'temple', 'market', 'food', 'other');
create type public.report_status as enum ('pending', 'reviewing', 'resolved', 'rejected');
create type public.report_type as enum ('wrong_stop', 'wrong_route', 'incorrect_fare', 'incorrect_timing', 'wrong_place_information', 'missing_connection', 'other');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 100),
  email text check (email is null or char_length(email) <= 320),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 2048),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create index user_roles_user_id_idx on public.user_roles (user_id);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create table public.stops (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  name_hi text check (name_hi is null or char_length(name_hi) <= 200),
  normalized_name text not null check (char_length(normalized_name) between 1 and 220),
  landmark_hint text check (landmark_hint is null or char_length(landmark_hint) <= 500),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  geom extensions.geography(point, 4326) not null,
  stop_type text not null check (stop_type in ('bus', 'metro', 'shared_pickup', 'hub')),
  is_hub boolean not null default false,
  is_active boolean not null default true,
  source text check (source is null or char_length(source) <= 500),
  verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft',
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (abs(extensions.st_y(geom::extensions.geometry) - latitude) < 0.000001),
  check (abs(extensions.st_x(geom::extensions.geometry) - longitude) < 0.000001)
);

create index stops_geom_gist_idx on public.stops using gist (geom);
create index stops_normalized_name_idx on public.stops (normalized_name);
create index stops_active_publication_idx on public.stops (publication_status, is_active);

create table public.routes (
  id uuid primary key default gen_random_uuid(),
  route_code text not null check (char_length(route_code) between 1 and 40),
  route_name text not null check (char_length(route_name) between 1 and 200),
  route_name_hi text check (route_name_hi is null or char_length(route_name_hi) <= 200),
  transport_mode public.transport_mode not null,
  operator text check (operator is null or char_length(operator) <= 200),
  description text check (description is null or char_length(description) <= 4000),
  is_active boolean not null default true,
  source text check (source is null or char_length(source) <= 500),
  verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft',
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (route_code, operator)
);

create index routes_code_idx on public.routes (route_code);
create index routes_publication_idx on public.routes (publication_status, is_active);

create table public.route_directions (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes (id) on delete cascade,
  direction_name text not null check (char_length(direction_name) between 1 and 200),
  direction_code text not null check (char_length(direction_code) <= 40),
  headsign text check (headsign is null or char_length(headsign) <= 200),
  is_active boolean not null default true,
  publication_status public.publication_status not null default 'draft',
  created_at timestamptz not null default now(),
  unique (route_id, direction_code),
  unique (id, route_id)
);

create index route_directions_route_idx on public.route_directions (route_id, is_active);

create table public.route_stops (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes (id) on delete cascade,
  direction_id uuid not null,
  stop_id uuid not null references public.stops (id) on delete restrict,
  stop_sequence integer not null check (stop_sequence > 0),
  distance_from_previous_m integer check (distance_from_previous_m is null or distance_from_previous_m >= 0),
  estimated_travel_seconds integer check (estimated_travel_seconds is null or estimated_travel_seconds >= 0),
  created_at timestamptz not null default now(),
  foreign key (direction_id, route_id) references public.route_directions (id, route_id) on delete cascade,
  unique (direction_id, stop_sequence),
  unique (direction_id, stop_id)
);

create index route_stops_stop_idx on public.route_stops (stop_id);
create index route_stops_route_direction_idx on public.route_stops (route_id, direction_id, stop_sequence);

create table public.transit_services (
  id uuid primary key default gen_random_uuid(),
  service_code text not null unique check (char_length(service_code) between 1 and 100),
  monday boolean not null default false,
  tuesday boolean not null default false,
  wednesday boolean not null default false,
  thursday boolean not null default false,
  friday boolean not null default false,
  saturday boolean not null default false,
  sunday boolean not null default false,
  start_date date not null,
  end_date date not null,
  publication_status public.publication_status not null default 'draft',
  check (end_date >= start_date)
);

create table public.service_exceptions (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.transit_services (id) on delete cascade,
  exception_date date not null,
  exception_type smallint not null check (exception_type in (1, 2)),
  unique (service_id, exception_date)
);

create table public.route_shapes (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes (id) on delete cascade,
  direction_id uuid not null,
  shape_sequence integer not null check (shape_sequence > 0),
  geom extensions.geography(point, 4326) not null,
  foreign key (direction_id, route_id) references public.route_directions (id, route_id) on delete cascade,
  unique (direction_id, shape_sequence),
  unique (id, route_id, direction_id)
);

create index route_shapes_geom_gist_idx on public.route_shapes using gist (geom);

create table public.transit_trips (
  id uuid primary key default gen_random_uuid(),
  feed_trip_id text not null check (char_length(feed_trip_id) between 1 and 120),
  route_id uuid not null references public.routes (id) on delete cascade,
  direction_id uuid not null,
  service_id uuid not null references public.transit_services (id) on delete restrict,
  headsign text check (headsign is null or char_length(headsign) <= 200),
  shape_id uuid,
  publication_status public.publication_status not null default 'draft',
  foreign key (direction_id, route_id) references public.route_directions (id, route_id) on delete cascade,
  foreign key (shape_id, route_id, direction_id) references public.route_shapes (id, route_id, direction_id) on delete set null (shape_id),
  unique (route_id, feed_trip_id)
);

create index transit_trips_service_idx on public.transit_trips (service_id, publication_status);

create table public.stop_times (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.transit_trips (id) on delete cascade,
  stop_id uuid not null references public.stops (id) on delete restrict,
  stop_sequence integer not null check (stop_sequence > 0),
  arrival_time time,
  departure_time time,
  unique (trip_id, stop_sequence),
  check (arrival_time is not null or departure_time is not null)
);

create index stop_times_stop_idx on public.stop_times (stop_id, trip_id);

create table public.fare_rules (
  id uuid primary key default gen_random_uuid(),
  transport_mode public.transport_mode not null,
  route_id uuid references public.routes (id) on delete cascade,
  minimum_fare numeric(8, 2) check (minimum_fare is null or minimum_fare >= 0),
  maximum_fare numeric(8, 2) check (maximum_fare is null or maximum_fare >= 0),
  fare_type text not null check (fare_type in ('fixed', 'distance_based', 'estimate')),
  configuration jsonb not null default '{}'::jsonb,
  source text check (source is null or char_length(source) <= 500),
  verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft',
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  check (minimum_fare is null or maximum_fare is null or maximum_fare >= minimum_fare)
);

create index fare_rules_route_idx on public.fare_rules (route_id, publication_status);

create table public.fare_slabs (
  id uuid primary key default gen_random_uuid(),
  transport_mode public.transport_mode not null,
  minimum_distance_km numeric(8, 3) not null check (minimum_distance_km >= 0),
  maximum_distance_km numeric(8, 3) check (maximum_distance_km is null or maximum_distance_km > minimum_distance_km),
  fare numeric(8, 2) not null check (fare >= 0),
  effective_from date not null,
  effective_until date,
  source text check (source is null or char_length(source) <= 500),
  verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft',
  check (effective_until is null or effective_until >= effective_from)
);

create index fare_slabs_lookup_idx on public.fare_slabs (transport_mode, effective_from, effective_until, publication_status);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  name_hi text check (name_hi is null or char_length(name_hi) <= 200),
  slug text not null unique check (char_length(slug) between 1 and 220),
  category public.place_category not null default 'other',
  description text check (description is null or char_length(description) <= 8000),
  description_hi text check (description_hi is null or char_length(description_hi) <= 8000),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  geom extensions.geography(point, 4326) not null,
  entry_fee_adult numeric(8, 2) check (entry_fee_adult is null or entry_fee_adult >= 0),
  entry_fee_child numeric(8, 2) check (entry_fee_child is null or entry_fee_child >= 0),
  entry_fee_foreign numeric(8, 2) check (entry_fee_foreign is null or entry_fee_foreign >= 0),
  opening_time time,
  closing_time time,
  closed_day text check (closed_day is null or char_length(closed_day) <= 30),
  time_needed_min integer check (time_needed_min is null or time_needed_min >= 0),
  best_season text check (best_season is null or char_length(best_season) <= 500),
  best_time_of_day text check (best_time_of_day is null or char_length(best_time_of_day) <= 200),
  crowd_level text check (crowd_level is null or char_length(crowd_level) <= 100),
  best_gate text check (best_gate is null or char_length(best_gate) <= 300),
  view_tips text check (view_tips is null or char_length(view_tips) <= 2000),
  accessibility_info text check (accessibility_info is null or char_length(accessibility_info) <= 2000),
  safety_notes text check (safety_notes is null or char_length(safety_notes) <= 2000),
  nearby_facilities text check (nearby_facilities is null or char_length(nearby_facilities) <= 2000),
  nearest_stop_id uuid references public.stops (id) on delete set null,
  typical_spend_min numeric(8, 2) check (typical_spend_min is null or typical_spend_min >= 0),
  typical_spend_max numeric(8, 2) check (typical_spend_max is null or typical_spend_max >= 0),
  status public.publication_status not null default 'draft',
  verification_status public.verification_status not null default 'unverified',
  last_verified_at timestamptz,
  verified_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (typical_spend_min is null or typical_spend_max is null or typical_spend_max >= typical_spend_min),
  check (abs(extensions.st_y(geom::extensions.geometry) - latitude) < 0.000001),
  check (abs(extensions.st_x(geom::extensions.geometry) - longitude) < 0.000001)
);

create index places_geom_gist_idx on public.places using gist (geom);
create index places_category_status_idx on public.places (category, status);

create table public.place_photos (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  storage_path text not null check (char_length(storage_path) between 1 and 1000),
  public_url text check (public_url is null or char_length(public_url) <= 2048),
  credit text check (credit is null or char_length(credit) <= 500),
  license text check (license is null or char_length(license) <= 500),
  display_order integer not null default 0,
  publication_status public.publication_status not null default 'draft',
  created_at timestamptz not null default now()
);

create index place_photos_place_idx on public.place_photos (place_id, display_order);

create table public.place_tips (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  tip text not null check (char_length(tip) between 1 and 2000),
  language text not null check (language in ('en', 'hi')),
  status public.publication_status not null default 'draft',
  created_at timestamptz not null default now()
);

create index place_tips_place_idx on public.place_tips (place_id, status);

create table public.service_alerts (
  id uuid primary key default gen_random_uuid(),
  route_id uuid references public.routes (id) on delete cascade,
  stop_id uuid references public.stops (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  description text not null check (char_length(description) between 1 and 4000),
  severity text not null check (severity in ('info', 'warning', 'disruption')),
  valid_from timestamptz not null,
  valid_until timestamptz,
  source text check (source is null or char_length(source) <= 500),
  status public.publication_status not null default 'draft',
  created_at timestamptz not null default now(),
  check (valid_until is null or valid_until > valid_from),
  check (route_id is not null or stop_id is not null)
);

create index service_alerts_public_window_idx on public.service_alerts (status, valid_from, valid_until);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  report_type public.report_type not null,
  reference_id uuid,
  description text not null check (char_length(description) between 1 and 4000),
  submitted_by uuid references auth.users (id) on delete set null,
  status public.report_status not null default 'pending',
  reviewed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index reports_status_created_idx on public.reports (status, created_at desc);
create index reports_submitter_idx on public.reports (submitted_by, created_at desc);

create table public.search_logs (
  id uuid primary key default gen_random_uuid(),
  origin_label text check (origin_label is null or char_length(origin_label) <= 300),
  destination_label text check (destination_label is null or char_length(destination_label) <= 300),
  origin_geom extensions.geography(point, 4326),
  destination_geom extensions.geography(point, 4326),
  found boolean not null,
  result_count integer not null default 0 check (result_count >= 0),
  language text check (language is null or language in ('en', 'hi')),
  created_at timestamptz not null default now()
);

create index search_logs_created_idx on public.search_logs (created_at desc);

create table public.routing_config (
  id uuid primary key default gen_random_uuid(),
  configuration_key text not null unique check (char_length(configuration_key) between 1 and 100),
  configuration_value jsonb not null,
  description text check (description is null or char_length(description) <= 1000),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create table public.user_trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  origin_label text not null check (char_length(origin_label) between 1 and 300),
  destination_label text not null check (char_length(destination_label) between 1 and 300),
  selected_route jsonb not null,
  status text not null default 'planned' check (status in ('planned', 'active', 'completed', 'cancelled')),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  check (completed_at is null or started_at is not null)
);

create index user_trips_user_created_idx on public.user_trips (user_id, created_at desc);

create table public.saved_places (
  user_id uuid not null references auth.users (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

-- Centralized updated_at behavior for mutable records.
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

create trigger profiles_set_updated_at before update on public.profiles for each row execute function private.set_updated_at();
create trigger stops_set_updated_at before update on public.stops for each row execute function private.set_updated_at();
create trigger routes_set_updated_at before update on public.routes for each row execute function private.set_updated_at();
create trigger places_set_updated_at before update on public.places for each row execute function private.set_updated_at();
create trigger routing_config_set_updated_at before update on public.routing_config for each row execute function private.set_updated_at();

-- Enable RLS on every application table.
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.stops enable row level security;
alter table public.routes enable row level security;
alter table public.route_directions enable row level security;
alter table public.route_stops enable row level security;
alter table public.transit_services enable row level security;
alter table public.service_exceptions enable row level security;
alter table public.route_shapes enable row level security;
alter table public.transit_trips enable row level security;
alter table public.stop_times enable row level security;
alter table public.fare_rules enable row level security;
alter table public.fare_slabs enable row level security;
alter table public.places enable row level security;
alter table public.place_photos enable row level security;
alter table public.place_tips enable row level security;
alter table public.service_alerts enable row level security;
alter table public.reports enable row level security;
alter table public.search_logs enable row level security;
alter table public.routing_config enable row level security;
alter table public.user_trips enable row level security;
alter table public.saved_places enable row level security;

-- Public transportation data: read published rows only; admin writes are role-checked.
create policy stops_public_read on public.stops for select to anon, authenticated
  using (is_active and publication_status = 'published');
create policy stops_admin_manage on public.stops for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy routes_public_read on public.routes for select to anon, authenticated
  using (is_active and publication_status = 'published');
create policy routes_admin_manage on public.routes for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy route_directions_public_read on public.route_directions for select to anon, authenticated
  using (is_active and publication_status = 'published' and exists (
    select 1 from public.routes r where r.id = route_id and r.is_active and r.publication_status = 'published'
  ));
create policy route_directions_admin_manage on public.route_directions for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy route_stops_public_read on public.route_stops for select to anon, authenticated
  using (exists (
    select 1 from public.routes r
    join public.route_directions d on d.route_id = r.id
    join public.stops s on s.id = route_stops.stop_id
    where r.id = route_stops.route_id and d.id = route_stops.direction_id and r.is_active
      and r.publication_status = 'published' and d.is_active
      and d.publication_status = 'published' and s.is_active
      and s.publication_status = 'published'
  ));
create policy route_stops_admin_manage on public.route_stops for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy transit_services_public_read on public.transit_services for select to anon, authenticated
  using (publication_status = 'published');
create policy transit_services_admin_manage on public.transit_services for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy service_exceptions_public_read on public.service_exceptions for select to anon, authenticated
  using (exists (select 1 from public.transit_services s where s.id = service_id and s.publication_status = 'published'));
create policy service_exceptions_admin_manage on public.service_exceptions for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy route_shapes_public_read on public.route_shapes for select to anon, authenticated
  using (exists (
    select 1 from public.routes r join public.route_directions d on d.route_id = r.id
    where r.id = route_shapes.route_id and d.id = route_shapes.direction_id and r.is_active
      and r.publication_status = 'published' and d.is_active and d.publication_status = 'published'
  ));
create policy route_shapes_admin_manage on public.route_shapes for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy transit_trips_public_read on public.transit_trips for select to anon, authenticated
  using (publication_status = 'published' and exists (
    select 1 from public.routes r where r.id = route_id and r.is_active and r.publication_status = 'published'
  ));
create policy transit_trips_admin_manage on public.transit_trips for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy stop_times_public_read on public.stop_times for select to anon, authenticated
  using (exists (select 1 from public.transit_trips t where t.id = trip_id and t.publication_status = 'published'));
create policy stop_times_admin_manage on public.stop_times for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy fare_rules_public_read on public.fare_rules for select to anon, authenticated
  using (publication_status = 'published');
create policy fare_rules_admin_manage on public.fare_rules for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy fare_slabs_public_read on public.fare_slabs for select to anon, authenticated
  using (publication_status = 'published');
create policy fare_slabs_admin_manage on public.fare_slabs for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy places_public_read on public.places for select to anon, authenticated
  using (status = 'published');
create policy places_admin_manage on public.places for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy place_photos_public_read on public.place_photos for select to anon, authenticated
  using (publication_status = 'published' and exists (
    select 1 from public.places p where p.id = place_id and p.status = 'published'
  ));
create policy place_photos_admin_manage on public.place_photos for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy place_tips_public_read on public.place_tips for select to anon, authenticated
  using (status = 'published' and exists (
    select 1 from public.places p where p.id = place_id and p.status = 'published'
  ));
create policy place_tips_admin_manage on public.place_tips for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy service_alerts_public_read on public.service_alerts for select to anon, authenticated
  using (status = 'published' and valid_from <= now() and (valid_until is null or valid_until > now()));
create policy service_alerts_admin_manage on public.service_alerts for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Profiles and user-owned records: identity comes from the authenticated JWT, never from the browser's role field.
create policy profiles_read_self_or_admin on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy profiles_insert_self on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy user_roles_admin_read on public.user_roles for select to authenticated
  using ((select private.is_admin()));

create policy reports_public_submit on public.reports for insert to anon, authenticated
  with check (submitted_by is null or submitted_by = (select auth.uid()));
create policy reports_admin_read on public.reports for select to authenticated
  using ((select private.is_admin()));
create policy reports_admin_update on public.reports for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy search_logs_admin_read on public.search_logs for select to authenticated
  using ((select private.is_admin()));
create policy routing_config_admin_read on public.routing_config for select to authenticated
  using ((select private.is_admin()));
create policy routing_config_admin_manage on public.routing_config for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy user_trips_read_own on public.user_trips for select to authenticated
  using (user_id = (select auth.uid()));
create policy user_trips_insert_own on public.user_trips for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy user_trips_update_own on public.user_trips for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy user_trips_delete_own on public.user_trips for delete to authenticated
  using (user_id = (select auth.uid()));

create policy saved_places_read_own on public.saved_places for select to authenticated
  using (user_id = (select auth.uid()));
create policy saved_places_insert_own on public.saved_places for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy saved_places_delete_own on public.saved_places for delete to authenticated
  using (user_id = (select auth.uid()));

-- Explicit table grants complement RLS; no anonymous writes except report submission.
grant usage on schema public to anon, authenticated;
grant select on public.stops, public.routes, public.route_directions, public.route_stops,
  public.transit_services, public.service_exceptions, public.route_shapes,
  public.transit_trips, public.stop_times, public.fare_rules, public.fare_slabs,
  public.places, public.place_photos, public.place_tips, public.service_alerts to anon, authenticated;
grant insert on public.reports to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.user_trips, public.saved_places to authenticated;
grant select, insert, update, delete on public.stops, public.routes, public.route_directions,
  public.route_stops, public.transit_services, public.service_exceptions, public.route_shapes,
  public.transit_trips, public.stop_times, public.fare_rules, public.fare_slabs,
  public.places, public.place_photos, public.place_tips, public.service_alerts,
  public.reports, public.search_logs, public.routing_config to authenticated;

-- Prevent direct client access to role assignments and private analytics/configuration.
revoke all on public.user_roles, public.search_logs, public.routing_config from anon;
revoke insert, update, delete on public.user_roles, public.search_logs from authenticated;

