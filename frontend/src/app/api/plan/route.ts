import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { planTransitJourneys, type RoutingJourney } from '@/lib/routing/engine';
import { loadPublishedGraph } from '@/lib/routing/published-graph';
import { searchPublishedLocations, type PublishedLocationMatch } from '@/lib/repositories/transit';
import { checkPublicRateLimit } from '@/lib/security/rate-limit';
import { normalizeLocationText, readBoundedJson, TransitPlanQuerySchema, TransitPlanRequestSchema } from '@/lib/validation/transit-search';

type PlanInput = { origin: string; destination: string; mode: 'all' | 'bus' | 'metro' | 'walk'; journeyId?: string };

function apiError(status: number, code: string, message: string, headers: HeadersInit = {}) {
  return NextResponse.json({ success: false, error: { code, message } }, {
    status,
    headers: { ...headers, 'Cache-Control': 'no-store' },
  });
}

function rateLimitError(result: Awaited<ReturnType<typeof checkPublicRateLimit>>) {
  if (result.allowed) return null;
  if (result.reason === 'rate_limited') {
    return apiError(429, 'RATE_LIMITED', 'Too many route searches. Try again shortly.', { 'Retry-After': String(result.retryAfterSeconds) });
  }
  return apiError(503, 'SERVICE_UNAVAILABLE', 'Route search is temporarily unavailable.');
}

async function resolveLocation(query: string): Promise<PublishedLocationMatch | 'not_found' | 'ambiguous'> {
  const matches = await searchPublishedLocations(query, 8);
  const normalized = normalizeLocationText(query);
  const exactMatches = matches.filter((match) => match.normalizedNames.includes(normalized));
  if (exactMatches.length === 1) return exactMatches[0];
  if (exactMatches.length > 1 || matches.length > 1) return 'ambiguous';
  return 'not_found';
}

function journeyId(journey: RoutingJourney): string {
  return createHash('sha256').update(journey.id).digest('hex');
}

function publicJourney(journey: RoutingJourney, origin: string, destination: string) {
  const id = journeyId(journey);
  return {
    id,
    title: `${origin} → ${destination}`,
      label: journey.label,
    totalDurationMinutes: journey.totalDurationSeconds === null ? null : Math.ceil(journey.totalDurationSeconds / 60),
    totalFare: null,
    transferCount: journey.transferCount,
    walkingDistanceMeters: Math.round(journey.walkingDistanceMeters),
    isEstimate: true,
    dataQuality: 'estimated' as const,
    legs: journey.legs.map((leg, index) => ({
      id: `${id}-${index}`,
      mode: leg.mode,
      from: leg.from,
      to: leg.to,
      durationMinutes: leg.durationSeconds === null ? null : Math.ceil(leg.durationSeconds / 60),
      distanceMeters: Math.round(leg.distanceMeters),
      routeName: leg.routeCode,
      headsign: leg.directionCode,
      instructions: leg.mode === 'walk'
        ? `Walk approximately ${Math.round(leg.distanceMeters)} metres from ${leg.from} to ${leg.to}.`
        : `Take ${leg.routeCode ?? leg.mode} from ${leg.from} to ${leg.to}${leg.directionCode ? ` (direction ${leg.directionCode})` : ''}.`,
      estimatedFare: null,
    })),
  };
}

async function getPlan(input: PlanInput) {
  const [origin, destination, graph] = await Promise.all([
    resolveLocation(input.origin),
    resolveLocation(input.destination),
    loadPublishedGraph(),
  ]);
  if (origin === 'not_found' || destination === 'not_found') {
    return { error: apiError(422, 'LOCATION_NOT_FOUND', 'Choose a published stop or place from the suggestions.') };
  }
  if (origin === 'ambiguous' || destination === 'ambiguous') {
    return { error: apiError(422, 'LOCATION_AMBIGUOUS', 'Choose an exact stop or place from the suggestions.') };
  }
  if (origin.id === destination.id && origin.type === destination.type) {
    return { error: apiError(400, 'SAME_LOCATION', 'Starting point and destination must be different.') };
  }

  let journeys = planTransitJourneys(
    graph,
    { latitude: origin.latitude, longitude: origin.longitude },
    { latitude: destination.latitude, longitude: destination.longitude },
  );
  if (input.mode === 'bus') journeys = journeys.filter((journey) => journey.legs.some((leg) => leg.mode === 'bus') && !journey.legs.some((leg) => leg.mode === 'metro'));
  if (input.mode === 'metro') journeys = journeys.filter((journey) => journey.legs.some((leg) => leg.mode === 'metro') && !journey.legs.some((leg) => leg.mode === 'bus'));
  if (input.mode === 'walk') journeys = journeys.sort((a, b) => a.walkingDistanceMeters - b.walkingDistanceMeters || a.transferCount - b.transferCount);

  const results = journeys.map((journey) => ({ routeId: journeyId(journey), value: publicJourney(journey, origin.name, destination.name) }));
  if (input.journeyId) {
    const selected = results.find((result) => result.routeId === input.journeyId);
    if (!selected) return { error: apiError(404, 'ROUTE_NOT_FOUND', 'This route is no longer available. Search again for current published options.') };
    return { data: { origin, destination, journeys: [selected.value] } };
  }
  return { data: { origin, destination, journeys: results.map((result) => result.value) } };
}

async function respond(input: PlanInput) {
  try {
    const result = await getPlan(input);
    if (result.error) return result.error;
    return NextResponse.json({
      success: true,
      data: {
        origin: { id: result.data.origin.id, name: result.data.origin.name, nameHi: result.data.origin.nameHi, type: result.data.origin.type, hint: result.data.origin.hint },
        destination: { id: result.data.destination.id, name: result.data.destination.name, nameHi: result.data.destination.nameHi, type: result.data.destination.type, hint: result.data.destination.hint },
        journeys: result.data.journeys,
      },
      meta: { generatedAt: new Date().toISOString() },
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return apiError(503, 'TRANSIT_DATA_UNAVAILABLE', 'Published route data is not available right now.');
  }
}

export async function POST(request: Request) {
  const limited = rateLimitError(await checkPublicRateLimit(request));
  if (limited) return limited;
  if (!request.headers.get('content-type')?.toLowerCase().includes('application/json')) {
    return apiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Send a JSON request body.');
  }
  const body = await readBoundedJson(request);
  if (!body.ok) return apiError(body.reason === 'too_large' ? 413 : 400, body.reason === 'too_large' ? 'REQUEST_TOO_LARGE' : 'INVALID_JSON', 'The route search request is invalid.');
  const parsed = TransitPlanRequestSchema.safeParse(body.value);
  if (!parsed.success) return apiError(400, 'INVALID_SEARCH', 'Provide a valid origin, destination, and transit mode.');
  return respond(parsed.data);
}

export async function GET(request: Request) {
  const limited = rateLimitError(await checkPublicRateLimit(request));
  if (limited) return limited;
  const params = new URL(request.url).searchParams;
  const parsed = TransitPlanQuerySchema.safeParse({
    origin: params.get('from'),
    destination: params.get('to'),
    mode: params.get('mode') ?? 'all',
    journeyId: params.get('journeyId') ?? undefined,
  });
  if (!parsed.success) return apiError(400, 'INVALID_SEARCH', 'Provide a valid origin, destination, transit mode, and route identifier.');
  return respond(parsed.data);
}
