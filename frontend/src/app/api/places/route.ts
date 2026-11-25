import { NextResponse } from 'next/server';
import { listPublishedPlaces } from '@/lib/repositories/transit';
import { checkPublicRateLimit } from '@/lib/security/rate-limit';
import { PlaceListQuerySchema } from '@/lib/validation/transit-search';

function presentPlace(place: Awaited<ReturnType<typeof listPublishedPlaces>>['items'][number]) {
  return {
    id: place.id, name: place.name, nameHi: place.name_hi, slug: place.slug, category: place.category,
    description: place.description, latitude: place.latitude, longitude: place.longitude,
    entryFeeAdult: place.entry_fee_adult, entryFeeChild: place.entry_fee_child, entryFeeForeign: place.entry_fee_foreign,
    openingTime: place.opening_time, closingTime: place.closing_time, closedDay: place.closed_day,
    timeNeededMin: place.time_needed_min, bestSeason: place.best_season, bestTimeOfDay: place.best_time_of_day,
    viewTips: place.view_tips, accessibilityInfo: place.accessibility_info, safetyNotes: place.safety_notes,
    nearbyFacilities: place.nearby_facilities, verificationStatus: place.verification_status, lastVerifiedAt: place.last_verified_at,
    photos: [],
  };
}

export async function GET(request: Request) {
  const rate = await checkPublicRateLimit(request);
  if (!rate.allowed) {
    if (rate.reason === 'rate_limited') return NextResponse.json({ success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests. Try again shortly.' } }, { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds), 'Cache-Control': 'no-store' } });
    return NextResponse.json({ success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'Places are temporarily unavailable.' } }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }

  const params = new URL(request.url).searchParams;
  const parsed = PlaceListQuerySchema.safeParse({ q: params.get('q') || undefined, category: params.get('category') || undefined, sort: params.get('sort') || undefined, page: params.get('page') || undefined });
  if (!parsed.success) return NextResponse.json({ success: false, error: { code: 'INVALID_QUERY', message: 'Check the place search filters and try again.' } }, { status: 400, headers: { 'Cache-Control': 'no-store' } });

  try {
    const result = await listPublishedPlaces({ ...parsed.data, pageSize: 24 });
    return NextResponse.json({ success: true, data: { items: result.items.map(presentPlace), total: result.total, page: parsed.data.page, pageSize: 24 } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: { code: 'PLACE_DATA_UNAVAILABLE', message: 'Published places are temporarily unavailable.' } }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
