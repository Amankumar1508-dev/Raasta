import 'server-only';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { locationSlug, normalizeLocationText } from '@/lib/validation/transit-search';
import type { PlaceRow, RouteDirectionRow, RouteRow, RouteStopRow, StopAliasRow, StopRow, TransitFeedRow } from '@/types/database';

export type TransitRepositoryErrorCode = 'database_unavailable';

export class TransitRepositoryError extends Error {
  readonly code: TransitRepositoryErrorCode;

  constructor(code: TransitRepositoryErrorCode, message: string) {
    super(message);
    this.name = 'TransitRepositoryError';
    this.code = code;
  }
}

export type PublishedLocationMatch = {
  id: string;
  name: string;
  nameHi: string | null;
  type: 'stop' | 'place';
  hint: string;
  latitude: number;
  longitude: number;
  normalizedNames: string[];
};

export type PublishedRouteStop = RouteStopRow & {
  direction: Pick<RouteDirectionRow, 'id' | 'route_id' | 'direction_code' | 'headsign'>;
  stop: Pick<StopRow, 'id' | 'name' | 'name_hi' | 'latitude' | 'longitude' | 'is_hub'>;
};

function boundedLimit(value: number, fallback: number, maximum: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(1, Math.min(Math.floor(value), maximum));
}

function throwDatabaseError(context: string): never {
  throw new TransitRepositoryError(
    'database_unavailable',
    `Transit data could not be loaded (${context}). Check the Supabase connection and database policies.`,
  );
}

export async function listPublishedStops(limit = 500): Promise<StopRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('stops')
    .select('id,name,name_hi,normalized_name,landmark_hint,latitude,longitude,geom,stop_type,is_hub,is_active,source,source_feed_id,source_id,verification_status,publication_status,last_verified_at,created_at,updated_at')
    .eq('publication_status', 'published')
    .eq('is_active', true)
    .order('normalized_name')
    .limit(boundedLimit(limit, 500, 500));

  if (error || !data) throwDatabaseError('stops');
  return data;
}

export async function listPublishedRoutes(limit = 200): Promise<RouteRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('routes')
    .select('id,route_code,route_name,route_name_hi,transport_mode,operator,description,is_active,source,source_feed_id,source_id,verification_status,publication_status,last_verified_at,created_at,updated_at')
    .eq('publication_status', 'published')
    .eq('is_active', true)
    .order('route_code')
    .limit(boundedLimit(limit, 200, 200));

  if (error || !data) throwDatabaseError('routes');
  return data;
}

export async function listPublishedRouteStops(routeId: string, limit = 2000): Promise<Array<RouteStopRow & { direction: RouteDirectionRow; stop: StopRow }>> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('route_stops')
    .select('id,route_id,direction_id,stop_id,stop_sequence,distance_from_previous_m,estimated_travel_seconds,created_at,direction:route_directions!route_stops_direction_id_route_id_fkey!inner(id,route_id,direction_name,direction_code,headsign,is_active,publication_status,created_at),stop:stops!route_stops_stop_id_fkey!inner(id,name,name_hi,normalized_name,landmark_hint,latitude,longitude,geom,stop_type,is_hub,is_active,source,source_feed_id,source_id,verification_status,publication_status,last_verified_at,created_at,updated_at)')
    .eq('route_id', routeId)
    .eq('direction.is_active', true)
    .eq('direction.publication_status', 'published')
    .eq('stop.is_active', true)
    .eq('stop.publication_status', 'published')
    .order('direction_id')
    .order('stop_sequence')
    .limit(boundedLimit(limit, 2000, 2000));

  if (error || !data) throwDatabaseError('route stops');
  return data;
}

export type PublishedPlacePhoto = {
  id: string;
  public_url: string;
  credit: string | null;
  license: string | null;
};

export type PublishedPlaceDetail = { place: PlaceRow; photos: PublishedPlacePhoto[] };

export async function listPublishedPlaces(options: { q?: string; category?: PlaceRow['category']; sort?: 'name' | 'fee' | 'duration'; page?: number; pageSize?: number } = {}): Promise<{ items: PlaceRow[]; total: number }> {
  const supabase = await createSupabaseServerClient();
  const pageSize = boundedLimit(options.pageSize ?? 24, 24, 50);
  const page = boundedLimit(options.page ?? 1, 1, 200);
  let query = supabase
    .from('places')
    .select('id,name,name_hi,slug,category,description,description_hi,latitude,longitude,geom,entry_fee_adult,entry_fee_child,entry_fee_foreign,opening_time,closing_time,closed_day,time_needed_min,best_season,best_time_of_day,crowd_level,best_gate,view_tips,accessibility_info,safety_notes,nearby_facilities,nearest_stop_id,typical_spend_min,typical_spend_max,status,verification_status,last_verified_at,verified_by,created_at,updated_at', { count: 'exact' })
    .eq('status', 'published')
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (options.category) query = query.eq('category', options.category);
  if (options.q) query = query.ilike('name', `%${options.q}%`);
  if (options.sort === 'fee') query = query.order('entry_fee_adult', { ascending: true, nullsFirst: false });
  else if (options.sort === 'duration') query = query.order('time_needed_min', { ascending: true, nullsFirst: false });
  else query = query.order('name');
  const { data, error, count } = await query;

  if (error || !data) throwDatabaseError('places');
  return { items: data, total: count ?? data.length };
}

export async function getPublishedPlaceDetail(id: string): Promise<PublishedPlaceDetail | null> {
  const supabase = await createSupabaseServerClient();
  const { data: place, error } = await supabase
    .from('places')
    .select('id,name,name_hi,slug,category,description,description_hi,latitude,longitude,geom,entry_fee_adult,entry_fee_child,entry_fee_foreign,opening_time,closing_time,closed_day,time_needed_min,best_season,best_time_of_day,crowd_level,best_gate,view_tips,accessibility_info,safety_notes,nearby_facilities,nearest_stop_id,typical_spend_min,typical_spend_max,status,verification_status,last_verified_at,verified_by,created_at,updated_at')
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle();
  if (error) throwDatabaseError('place details');
  if (!place) return null;

  const { data: photos, error: photoError } = await supabase
    .from('place_photos')
    .select('id,public_url,credit,license')
    .eq('place_id', id)
    .eq('publication_status', 'published')
    .order('display_order')
    .limit(12);
  if (photoError || !photos) throwDatabaseError('place photos');
  return {
    place,
    photos: photos.filter((photo): photo is typeof photo & { public_url: string } => typeof photo.public_url === 'string' && photo.public_url.length > 0),
  };
}

export async function listPublishedTransitFeeds(limit = 100): Promise<TransitFeedRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('transit_feeds')
    .select('id,feed_key,source_name,source_url,license,attribution,checksum_sha256,imported_at,verification_status,publication_status,created_by,created_at,updated_at')
    .eq('publication_status', 'published')
    .order('imported_at', { ascending: false })
    .limit(boundedLimit(limit, 100, 100));

  if (error || !data) throwDatabaseError('transit feed metadata');
  return data;
}

export async function findPublishedStopAliases(normalizedAlias: string, limit = 20): Promise<StopAliasRow[]> {
  if (!normalizedAlias || normalizedAlias !== normalizedAlias.trim() || normalizedAlias.length > 220) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('stop_aliases')
    .select('id,stop_id,alias,normalized_alias,language,source_feed_id,source,verification_status,publication_status,last_verified_at,created_at,updated_at')
    .eq('normalized_alias', normalizedAlias)
    .eq('publication_status', 'published')
    .order('alias')
    .limit(boundedLimit(limit, 20, 20));

  if (error || !data) throwDatabaseError('stop aliases');
  return data;
}

export async function searchPublishedLocations(query: string, limit = 8): Promise<PublishedLocationMatch[]> {
  const normalized = normalizeLocationText(query);
  const slug = locationSlug(query);
  if (normalized.length < 2 || normalized.length > 100) return [];
  const resultLimit = boundedLimit(limit, 8, 8);
  const supabase = await createSupabaseServerClient();

  const [stopsResult, aliasesResult, placesResult] = await Promise.all([
    supabase.from('stops')
      .select('id,name,name_hi,normalized_name,landmark_hint,latitude,longitude')
      .eq('is_active', true)
      .eq('publication_status', 'published')
      .ilike('normalized_name', `${normalized}%`)
      .order('normalized_name')
      .limit(resultLimit),
    supabase.from('stop_aliases')
      .select('id,stop_id,alias,normalized_alias,stop:stops!inner(id,name,name_hi,normalized_name,landmark_hint,latitude,longitude,is_active,publication_status)')
      .eq('publication_status', 'published')
      .eq('stop.is_active', true)
      .eq('stop.publication_status', 'published')
      .ilike('normalized_alias', `${normalized}%`)
      .order('normalized_alias')
      .limit(resultLimit),
    supabase.from('places')
      .select('id,name,name_hi,slug,latitude,longitude')
      .eq('status', 'published')
      .ilike('slug', `${slug}%`)
      .order('slug')
      .limit(resultLimit),
  ]);
  if (stopsResult.error || !stopsResult.data || aliasesResult.error || !aliasesResult.data || placesResult.error || !placesResult.data) {
    throwDatabaseError('location search');
  }

  const matches = new Map<string, PublishedLocationMatch>();
  for (const stop of stopsResult.data) {
    matches.set(`stop:${stop.id}`, {
      id: stop.id,
      name: stop.name,
      nameHi: stop.name_hi,
      type: 'stop',
      hint: stop.landmark_hint ?? 'Transit stop',
      latitude: stop.latitude,
      longitude: stop.longitude,
      normalizedNames: [stop.normalized_name],
    });
  }

  type AliasStopProjection = Pick<StopRow, 'id' | 'name' | 'name_hi' | 'normalized_name' | 'landmark_hint' | 'latitude' | 'longitude'>;
  type AliasProjection = Pick<StopAliasRow, 'normalized_alias'> & { stop: AliasStopProjection | AliasStopProjection[] | null };
  for (const aliasRow of aliasesResult.data as unknown as AliasProjection[]) {
    const relation = aliasRow.stop;
    const stop = Array.isArray(relation) ? relation[0] : relation;
    if (!stop) continue;
    const key = `stop:${stop.id}`;
    const existing = matches.get(key);
    if (existing) {
      existing.normalizedNames.push(aliasRow.normalized_alias);
    } else {
      matches.set(key, {
        id: stop.id,
        name: stop.name,
        nameHi: stop.name_hi,
        type: 'stop',
        hint: stop.landmark_hint ?? 'Transit stop',
        latitude: stop.latitude,
        longitude: stop.longitude,
        normalizedNames: [stop.normalized_name, aliasRow.normalized_alias],
      });
    }
  }

  for (const place of placesResult.data) {
    matches.set(`place:${place.id}`, {
      id: place.id,
      name: place.name,
      nameHi: place.name_hi,
      type: 'place',
      hint: 'Bhopal destination',
      latitude: place.latitude,
      longitude: place.longitude,
      normalizedNames: [normalizeLocationText(place.name), ...(place.name_hi ? [normalizeLocationText(place.name_hi)] : []), normalizeLocationText(place.slug.replace(/-/g, ' '))],
    });
  }
  return [...matches.values()]
    .sort((a, b) => {
      const aExact = a.normalizedNames.includes(normalized) ? 0 : 1;
      const bExact = b.normalizedNames.includes(normalized) ? 0 : 1;
      return aExact - bExact || a.name.localeCompare(b.name);
    })
    .slice(0, resultLimit);
}

export async function listPublishedRoutingRows(): Promise<{ routes: RouteRow[]; routeStops: PublishedRouteStop[] }> {
  const supabase = await createSupabaseServerClient();
  const [routesResult, stopsResult] = await Promise.all([
    supabase.from('routes')
      .select('id,route_code,route_name,route_name_hi,transport_mode,operator,description,is_active,source,source_feed_id,source_id,verification_status,publication_status,last_verified_at,created_at,updated_at')
      .eq('is_active', true)
      .eq('publication_status', 'published')
      .order('route_code')
      .limit(2000),
    supabase.from('route_stops')
      .select('id,route_id,direction_id,stop_id,stop_sequence,distance_from_previous_m,estimated_travel_seconds,created_at,direction:route_directions!route_stops_direction_id_route_id_fkey!inner(id,route_id,direction_code,headsign,is_active,publication_status),stop:stops!route_stops_stop_id_fkey!inner(id,name,name_hi,latitude,longitude,is_hub,is_active,publication_status)')
      .eq('direction.is_active', true)
      .eq('direction.publication_status', 'published')
      .eq('stop.is_active', true)
      .eq('stop.publication_status', 'published')
      .order('route_id')
      .order('direction_id')
      .order('stop_sequence')
      .limit(10000),
  ]);

  if (routesResult.error || !routesResult.data || stopsResult.error || !stopsResult.data) throwDatabaseError('published route graph');
  if (routesResult.data.length >= 2000 || stopsResult.data.length >= 10000) throwDatabaseError('published route graph exceeds configured limits');

  return {
    routes: routesResult.data,
    routeStops: stopsResult.data as unknown as PublishedRouteStop[],
  };
}
