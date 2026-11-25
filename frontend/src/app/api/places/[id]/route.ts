import { NextResponse } from 'next/server';
import { getPublishedPlaceDetail } from '@/lib/repositories/transit';
import { checkPublicRateLimit } from '@/lib/security/rate-limit';
import { PlaceIdSchema } from '@/lib/validation/transit-search';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const rate = await checkPublicRateLimit(request);
  if (!rate.allowed) {
    if (rate.reason === 'rate_limited') return NextResponse.json({ success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests. Try again shortly.' } }, { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds), 'Cache-Control': 'no-store' } });
    return NextResponse.json({ success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'Place details are temporarily unavailable.' } }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }

  const { id } = await context.params;
  const parsed = PlaceIdSchema.safeParse(id);
  if (!parsed.success) return NextResponse.json({ success: false, error: { code: 'INVALID_ID', message: 'This place identifier is invalid.' } }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  try {
    const result = await getPublishedPlaceDetail(parsed.data);
    if (!result) return NextResponse.json({ success: false, error: { code: 'NOT_FOUND', message: 'Published place not found.' } }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
    const place = result.place;
    return NextResponse.json({ success: true, data: {
      id: place.id, name: place.name, nameHi: place.name_hi, slug: place.slug, category: place.category,
      description: place.description, latitude: place.latitude, longitude: place.longitude,
      entryFeeAdult: place.entry_fee_adult, entryFeeChild: place.entry_fee_child, entryFeeForeign: place.entry_fee_foreign,
      openingTime: place.opening_time, closingTime: place.closing_time, closedDay: place.closed_day,
      timeNeededMin: place.time_needed_min, bestSeason: place.best_season, bestTimeOfDay: place.best_time_of_day,
      viewTips: place.view_tips, accessibilityInfo: place.accessibility_info, safetyNotes: place.safety_notes,
      nearbyFacilities: place.nearby_facilities, verificationStatus: place.verification_status, lastVerifiedAt: place.last_verified_at,
      photos: result.photos.map((photo) => ({ id: photo.id, publicUrl: photo.public_url, credit: photo.credit, license: photo.license })),
    } }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: { code: 'PLACE_DATA_UNAVAILABLE', message: 'Place details are temporarily unavailable.' } }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
