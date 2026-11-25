export type TransportMode = 'walk' | 'bus' | 'metro' | 'feeder';

export interface RouteLeg {
  id: string;
  mode: TransportMode;
  from: string;
  to: string;
  durationMinutes: number;
  distanceMeters: number;
  routeName?: string;
  routeColor?: string;
  headsign?: string;
  intermediateStops?: string[];
  instructions?: string;
  estimatedFare?: number;
}

export interface JourneyResult {
  id: string;
  title: string;
  label: 'Cheapest' | 'Fastest' | 'Easiest' | 'Recommended';
  totalDurationMinutes: number;
  totalFare: number;
  transferCount: number;
  walkingDistanceMeters: number;
  departureTime?: string;
  arrivalTime?: string;
  isEstimate: boolean;
  legs: RouteLeg[];
  dataQuality: 'verified' | 'estimated';
  savingsAmount?: number;
}

export interface TransitSearchItem {
  id: string;
  name: string;
  nameHi: string | null;
  type: 'stop' | 'place';
  hint: string;
}

export interface TransitPlanLeg {
  id: string;
  mode: 'walk' | 'bus' | 'metro' | 'feeder';
  from: string;
  to: string;
  durationMinutes: number | null;
  distanceMeters: number;
  routeName?: string;
  headsign?: string;
  instructions: string;
  estimatedFare: null;
}

export interface TransitPlanJourney {
  id: string;
  title: string;
  label: 'Fastest' | 'Easiest' | 'Recommended';
  totalDurationMinutes: number | null;
  totalFare: null;
  transferCount: number;
  walkingDistanceMeters: number;
  isEstimate: true;
  dataQuality: 'estimated';
  legs: TransitPlanLeg[];
}

export interface TransitPlanResponse {
  origin: TransitSearchItem;
  destination: TransitSearchItem;
  journeys: TransitPlanJourney[];
}

export interface ActiveTripSession {
  journey: TransitPlanJourney;
  origin: string;
  destination: string;
  mode: 'all' | 'bus' | 'metro' | 'walk';
  currentStepIndex: number;
  completedStepIndexes: number[];
}

export interface Place {
  id: string;
  name: string;
  nameHi: string;
  category: 'Popular' | 'Lakes' | 'Heritage' | 'Museums' | 'Temples' | 'Parks and Nature' | 'Family' | 'Sunset' | 'Free';
  description: string;
  shortDescription: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  area: string;
  entryFee: string;
  timings: string;
  closedDay?: string;
  bestTime: string;
  estimatedVisitDurationMinutes: number;
  highlights: string[];
  nearestStop: string;
  nearestStopDistanceMeters: number;
  transitOptions: string[];
  isVerified: boolean;
  lastVerifiedDate: string;
}

export interface PublishedPlacePhoto {
  id: string;
  publicUrl: string;
  credit: string | null;
  license: string | null;
}

export interface PublishedPlace {
  id: string;
  name: string;
  nameHi: string | null;
  slug: string;
  category: 'heritage' | 'lake' | 'nature' | 'museum' | 'temple' | 'market' | 'food' | 'other';
  description: string | null;
  latitude: number;
  longitude: number;
  entryFeeAdult: number | null;
  entryFeeChild: number | null;
  entryFeeForeign: number | null;
  openingTime: string | null;
  closingTime: string | null;
  closedDay: string | null;
  timeNeededMin: number | null;
  bestSeason: string | null;
  bestTimeOfDay: string | null;
  viewTips: string | null;
  accessibilityInfo: string | null;
  safetyNotes: string | null;
  nearbyFacilities: string | null;
  verificationStatus: 'unverified' | 'community_reported' | 'verified';
  lastVerifiedAt: string | null;
  photos: PublishedPlacePhoto[];
}

export interface TransitStop {
  id: string;
  name: string;
  nameHi: string;
  type: 'bus' | 'metro' | 'hub';
  latitude: number;
  longitude: number;
  landmarkHint?: string;
  connectingRoutes: string[];
  isHub: boolean;
}

export interface TransitRoute {
  id: string;
  number: string;
  name: string;
  mode: 'bus' | 'metro';
  origin: string;
  destination: string;
  frequencyMinutes: number;
  firstService: string;
  lastService: string;
  stopsCount: number;
  fareMin: number;
  fareMax: number;
}

export interface TravelAlert {
  id: string;
  title: string;
  titleHi: string;
  description: string;
  severity: 'info' | 'warning' | 'alert';
  affectedRoute?: string;
  postedAt: string;
}

export interface RecentSearch {
  id: string;
  origin: string;
  destination: string;
  timestamp: string;
}

export interface CommuterProfile {
  name: string;
  phone: string;
  email: string;
  passType: string;
  passExpiry: string;
  balanceINR: number;
  ecoSavingsKgCO2: number;
  monthlyTripsCount: number;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedRoutes?: JourneyResult[];
  suggestedPlaces?: Place[];
  quickActions?: { label: string; action: string }[];
}

export interface PastTrip {
  id: string;
  from: string;
  to: string;
  date: string;
  fare: number;
  durationMinutes: number;
  mode: string;
  co2SavedKg: number;
}

export interface ReportSubmission {
  id: string;
  entityId: string;
  entityType: 'route' | 'place' | 'stop' | 'app';
  category: string;
  details: string;
  contact?: string;
  timestamp: string;
}

