-- Provenance and alternative-name support for reviewed transit imports.
-- Imported records stay unpublished until an authorized maintainer reviews them.

create table public.transit_feeds (
  id uuid primary key default gen_random_uuid(),
  feed_key text not null unique check (char_length(feed_key) between 1 and 120),
  source_name text not null check (char_length(source_name) between 1 and 200),
  source_url text not null check (char_length(source_url) between 1 and 2048),
  license text not null check (char_length(license) between 1 and 500),
  attribution text not null check (char_length(attribution) between 1 and 1000),
  checksum_sha256 text not null check (checksum_sha256 ~ '^[0-9a-f]{64}$'),
  imported_at timestamptz not null default now(),
  verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index transit_feeds_publication_idx on public.transit_feeds (publication_status, imported_at desc);

-- GTFS IDs are scoped to their source feed; route codes and service codes need not be global keys.
alter table public.routes drop constraint routes_route_code_operator_key;
alter table public.transit_services drop constraint transit_services_service_code_key;
alter table public.transit_services
  add column source_feed_id uuid references public.transit_feeds (id) on delete set null,
  add column source_id text check (source_id is null or char_length(source_id) between 1 and 200);
create unique index transit_services_feed_source_unique_idx
  on public.transit_services (source_feed_id, source_id)
  where source_feed_id is not null and source_id is not null;

alter table public.transit_trips
  add column source_feed_id uuid references public.transit_feeds (id) on delete set null;
create unique index transit_trips_feed_trip_unique_idx
  on public.transit_trips (source_feed_id, feed_trip_id)
  where source_feed_id is not null;

-- Separate a shape's identity/visibility from its ordered coordinate points.
drop policy route_shapes_public_read on public.route_shapes;
drop policy route_shapes_admin_manage on public.route_shapes;
alter table public.transit_trips drop constraint if exists transit_trips_shape_id_route_id_direction_id_fkey;
alter table public.route_shapes rename to route_shape_points;
alter index public.route_shapes_geom_gist_idx rename to route_shape_points_geom_gist_idx;
alter table public.route_shape_points drop constraint route_shapes_direction_id_shape_sequence_key;

create table public.route_shapes (
  id uuid primary key default gen_random_uuid(),
  route_id uuid not null references public.routes (id) on delete cascade,
  direction_id uuid not null,
  source_feed_id uuid references public.transit_feeds (id) on delete set null,
  source_id text check (source_id is null or char_length(source_id) between 1 and 200),
  verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft',
  created_at timestamptz not null default now(),
  foreign key (direction_id, route_id) references public.route_directions (id, route_id) on delete cascade,
  unique (id, route_id, direction_id)
);

create unique index route_shapes_feed_source_unique_idx
  on public.route_shapes (source_feed_id, source_id, route_id, direction_id)
  where source_feed_id is not null and source_id is not null;

alter table public.route_shape_points add column shape_id uuid;

-- Preserve existing single-shape-per-direction points if a project applied phase 1.
insert into public.route_shapes (route_id, direction_id)
select distinct route_id, direction_id from public.route_shape_points
on conflict do nothing;

update public.route_shape_points points
set shape_id = shapes.id
from public.route_shapes shapes
where shapes.route_id = points.route_id and shapes.direction_id = points.direction_id;

update public.transit_trips trips
set shape_id = points.shape_id
from public.route_shape_points points
where trips.shape_id = points.id;

alter table public.route_shape_points
  add constraint route_shape_points_shape_route_direction_fkey
    foreign key (shape_id, route_id, direction_id)
    references public.route_shapes (id, route_id, direction_id) on delete cascade,
  add constraint route_shape_points_shape_sequence_key unique (shape_id, shape_sequence);

alter table public.transit_trips
  add constraint transit_trips_shape_route_direction_fkey
    foreign key (shape_id, route_id, direction_id)
    references public.route_shapes (id, route_id, direction_id) on delete set null (shape_id);

alter table public.route_shapes enable row level security;
alter table public.route_shape_points enable row level security;

create policy route_shapes_public_read on public.route_shapes for select to anon, authenticated
  using (publication_status = 'published' and exists (
    select 1 from public.routes r
    join public.route_directions d on d.route_id = r.id
    where r.id = route_shapes.route_id and d.id = route_shapes.direction_id
      and r.is_active and r.publication_status = 'published'
      and d.is_active and d.publication_status = 'published'
  ));
create policy route_shapes_admin_manage on public.route_shapes for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy route_shape_points_public_read on public.route_shape_points for select to anon, authenticated
  using (exists (
    select 1 from public.route_shapes sh
    where sh.id = route_shape_points.shape_id and sh.route_id = route_shape_points.route_id
      and sh.direction_id = route_shape_points.direction_id and sh.publication_status = 'published'
  ));
create policy route_shape_points_admin_manage on public.route_shape_points for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.route_shapes, public.route_shape_points to anon, authenticated;
grant select, insert, update, delete on public.route_shapes, public.route_shape_points to authenticated;

alter table public.stops
  add column source_feed_id uuid references public.transit_feeds (id) on delete set null,
  add column source_id text check (source_id is null or char_length(source_id) between 1 and 200);

create unique index stops_feed_source_unique_idx
  on public.stops (source_feed_id, source_id)
  where source_feed_id is not null and source_id is not null;

alter table public.routes
  add column source_feed_id uuid references public.transit_feeds (id) on delete set null,
  add column source_id text check (source_id is null or char_length(source_id) between 1 and 200);

create unique index routes_feed_source_unique_idx
  on public.routes (source_feed_id, source_id)
  where source_feed_id is not null and source_id is not null;

-- A loop route may visit the same stop more than once; stop_sequence remains unique.
alter table public.route_stops drop constraint route_stops_direction_id_stop_id_key;

create table public.stop_aliases (
  id uuid primary key default gen_random_uuid(),
  stop_id uuid not null references public.stops (id) on delete cascade,
  alias text not null check (char_length(alias) between 1 and 200),
  normalized_alias text not null check (char_length(normalized_alias) between 1 and 220),
  language text not null default 'und' check (language in ('en', 'hi', 'und')),
  source_feed_id uuid references public.transit_feeds (id) on delete set null,
  source text check (source is null or char_length(source) <= 500),
  verification_status public.verification_status not null default 'unverified',
  publication_status public.publication_status not null default 'draft',
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (stop_id, normalized_alias, language)
);

create index stop_aliases_normalized_idx on public.stop_aliases (normalized_alias);
create index stop_aliases_stop_idx on public.stop_aliases (stop_id);

create trigger transit_feeds_set_updated_at before update on public.transit_feeds for each row execute function private.set_updated_at();
create trigger stop_aliases_set_updated_at before update on public.stop_aliases for each row execute function private.set_updated_at();

alter table public.transit_feeds enable row level security;
alter table public.stop_aliases enable row level security;

create policy transit_feeds_public_read on public.transit_feeds for select to anon, authenticated
  using (publication_status = 'published');
create policy transit_feeds_admin_manage on public.transit_feeds for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy stop_aliases_public_read on public.stop_aliases for select to anon, authenticated
  using (publication_status = 'published' and exists (
    select 1 from public.stops s
    where s.id = stop_aliases.stop_id and s.is_active and s.publication_status = 'published'
  ));
create policy stop_aliases_admin_manage on public.stop_aliases for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.transit_feeds, public.stop_aliases to anon, authenticated;
grant select, insert, update, delete on public.transit_feeds, public.stop_aliases to authenticated;
