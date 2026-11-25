type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type Table<Row, Insert = Partial<Row>, Update = Partial<Insert>, Relationships extends Relationship[] = Relationship[]> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: Relationships;
};

export type VerificationStatus = 'unverified' | 'community_reported' | 'verified';
export type PublicationStatus = 'draft' | 'published' | 'archived';
export type TransportMode = 'bus' | 'metro';

export type StopRow = {
  id: string;
  name: string;
  name_hi: string | null;
  normalized_name: string;
  landmark_hint: string | null;
  latitude: number;
  longitude: number;
  geom: unknown;
  stop_type: 'bus' | 'metro' | 'shared_pickup' | 'hub';
  is_hub: boolean;
  is_active: boolean;
  source: string | null;
  source_feed_id: string | null;
  source_id: string | null;
  verification_status: VerificationStatus;
  publication_status: PublicationStatus;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
};

export type RouteRow = {
  id: string;
  route_code: string;
  route_name: string;
  route_name_hi: string | null;
  transport_mode: TransportMode;
  operator: string | null;
  description: string | null;
  is_active: boolean;
  source: string | null;
  source_feed_id: string | null;
  source_id: string | null;
  verification_status: VerificationStatus;
  publication_status: PublicationStatus;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
};

export type RouteDirectionRow = {
  id: string;
  route_id: string;
  direction_name: string;
  direction_code: string;
  headsign: string | null;
  is_active: boolean;
  publication_status: PublicationStatus;
  created_at: string;
};

export type RouteStopRow = {
  id: string;
  route_id: string;
  direction_id: string;
  stop_id: string;
  stop_sequence: number;
  distance_from_previous_m: number | null;
  estimated_travel_seconds: number | null;
  created_at: string;
};

export type TransitFeedRow = {
  id: string;
  feed_key: string;
  source_name: string;
  source_url: string;
  license: string;
  attribution: string;
  checksum_sha256: string;
  imported_at: string;
  verification_status: VerificationStatus;
  publication_status: PublicationStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type StopAliasRow = {
  id: string;
  stop_id: string;
  alias: string;
  normalized_alias: string;
  language: 'en' | 'hi' | 'und';
  source_feed_id: string | null;
  source: string | null;
  verification_status: VerificationStatus;
  publication_status: PublicationStatus;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
};

type RouteStopRelationships = [
  {
    foreignKeyName: 'route_stops_direction_id_route_id_fkey';
    columns: ['direction_id', 'route_id'];
    isOneToOne: false;
    referencedRelation: 'route_directions';
    referencedColumns: ['id', 'route_id'];
  },
  {
    foreignKeyName: 'route_stops_stop_id_fkey';
    columns: ['stop_id'];
    isOneToOne: false;
    referencedRelation: 'stops';
    referencedColumns: ['id'];
  },
];

export type PlaceRow = {
  id: string;
  name: string;
  name_hi: string | null;
  slug: string;
  category: 'heritage' | 'lake' | 'nature' | 'museum' | 'temple' | 'market' | 'food' | 'other';
  description: string | null;
  description_hi: string | null;
  latitude: number;
  longitude: number;
  geom: unknown;
  entry_fee_adult: number | null;
  entry_fee_child: number | null;
  entry_fee_foreign: number | null;
  opening_time: string | null;
  closing_time: string | null;
  closed_day: string | null;
  time_needed_min: number | null;
  best_season: string | null;
  best_time_of_day: string | null;
  crowd_level: string | null;
  best_gate: string | null;
  view_tips: string | null;
  accessibility_info: string | null;
  safety_notes: string | null;
  nearby_facilities: string | null;
  nearest_stop_id: string | null;
  typical_spend_min: number | null;
  typical_spend_max: number | null;
  status: PublicationStatus;
  verification_status: VerificationStatus;
  last_verified_at: string | null;
  verified_by: string | null;
  created_at: string;
  updated_at: string;
};

type PublicInsert<Row extends { id: string; created_at: string }> = Omit<Row, 'id' | 'created_at' | 'updated_at'> &
  Partial<Pick<Row, Extract<keyof Row, 'id' | 'created_at' | 'updated_at'>>>;

export type Database = {
  __InternalSupabase: { PostgrestVersion: '12' };
  public: {
    Tables: {
      profiles: Table<{ id: string; display_name: string | null; email: string | null; preferred_language: 'en' | 'hi'; avatar_url: string | null; created_at: string; updated_at: string }>;
      user_roles: Table<{ id: string; user_id: string; role: 'admin'; created_at: string }>;
      transit_feeds: Table<TransitFeedRow, PublicInsert<TransitFeedRow>>;
      stop_aliases: Table<StopAliasRow, PublicInsert<StopAliasRow>>;
      stops: Table<StopRow, PublicInsert<StopRow>>;
      routes: Table<RouteRow, PublicInsert<RouteRow>>;
      route_directions: Table<RouteDirectionRow, PublicInsert<RouteDirectionRow>>;
      route_stops: Table<RouteStopRow, PublicInsert<RouteStopRow>, Partial<PublicInsert<RouteStopRow>>, RouteStopRelationships>;
      transit_services: Table<{ id: string; service_code: string; source_feed_id: string | null; source_id: string | null; monday: boolean; tuesday: boolean; wednesday: boolean; thursday: boolean; friday: boolean; saturday: boolean; sunday: boolean; start_date: string; end_date: string; publication_status: PublicationStatus }>;
      service_exceptions: Table<{ id: string; service_id: string; exception_date: string; exception_type: 1 | 2 }>;
      route_shapes: Table<{ id: string; route_id: string; direction_id: string; source_feed_id: string | null; source_id: string | null; verification_status: VerificationStatus; publication_status: PublicationStatus; created_at: string }>;
      route_shape_points: Table<{ id: string; shape_id: string | null; route_id: string; direction_id: string; shape_sequence: number; geom: unknown }>;
      transit_trips: Table<{ id: string; feed_trip_id: string; source_feed_id: string | null; route_id: string; direction_id: string; service_id: string; headsign: string | null; shape_id: string | null; publication_status: PublicationStatus }>;
      stop_times: Table<{ id: string; trip_id: string; stop_id: string; stop_sequence: number; arrival_time: string | null; departure_time: string | null }>;
      fare_rules: Table<{ id: string; transport_mode: TransportMode; route_id: string | null; minimum_fare: number | null; maximum_fare: number | null; fare_type: 'fixed' | 'distance_based' | 'estimate'; configuration: Record<string, unknown>; source: string | null; verification_status: VerificationStatus; publication_status: PublicationStatus; last_verified_at: string | null; created_at: string }>;
      fare_slabs: Table<{ id: string; transport_mode: TransportMode; minimum_distance_km: number; maximum_distance_km: number | null; fare: number; effective_from: string; effective_until: string | null; source: string | null; verification_status: VerificationStatus; publication_status: PublicationStatus }>;
      places: Table<PlaceRow, PublicInsert<PlaceRow>>;
      place_photos: Table<{ id: string; place_id: string; storage_path: string; public_url: string | null; credit: string | null; license: string | null; display_order: number; publication_status: PublicationStatus; created_at: string }>;
      place_tips: Table<{ id: string; place_id: string; tip: string; language: 'en' | 'hi'; status: PublicationStatus; created_at: string }>;
      service_alerts: Table<{ id: string; route_id: string | null; stop_id: string | null; title: string; description: string; severity: 'info' | 'warning' | 'disruption'; valid_from: string; valid_until: string | null; source: string | null; status: PublicationStatus; created_at: string }>;
      reports: Table<{ id: string; report_type: 'wrong_stop' | 'wrong_route' | 'incorrect_fare' | 'incorrect_timing' | 'wrong_place_information' | 'missing_connection' | 'other'; reference_id: string | null; description: string; submitted_by: string | null; status: 'pending' | 'reviewing' | 'resolved' | 'rejected'; reviewed_by: string | null; created_at: string; resolved_at: string | null }>;
      search_logs: Table<{ id: string; origin_label: string | null; destination_label: string | null; origin_geom: unknown | null; destination_geom: unknown | null; found: boolean; result_count: number; language: 'en' | 'hi' | null; created_at: string }>;
      routing_config: Table<{ id: string; configuration_key: string; configuration_value: Record<string, unknown>; description: string | null; updated_at: string; updated_by: string | null }>;
      user_trips: Table<{ id: string; user_id: string; origin_label: string; destination_label: string; selected_route: Record<string, unknown>; status: 'planned' | 'active' | 'completed' | 'cancelled'; started_at: string | null; completed_at: string | null; created_at: string }>;
      saved_places: Table<{ user_id: string; place_id: string; created_at: string }>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      verification_status: VerificationStatus;
      publication_status: PublicationStatus;
      transport_mode: TransportMode;
      place_category: PlaceRow['category'];
      report_status: 'pending' | 'reviewing' | 'resolved' | 'rejected';
      report_type: Database['public']['Tables']['reports']['Row']['report_type'];
    };
    CompositeTypes: Record<string, never>;
  };
};

