import { NextResponse } from 'next/server';
import { searchPublishedLocations } from '@/lib/repositories/transit';
import { checkPublicRateLimit } from '@/lib/security/rate-limit';
import { TransitSuggestionQuerySchema } from '@/lib/validation/transit-search';

export async function GET(request: Request) {
  const rate = await checkPublicRateLimit(request);
  if (!rate.allowed) {
    if (rate.reason === 'rate_limited') {
      return NextResponse.json({ success: false, error: { code: 'RATE_LIMITED', message: 'Too many searches. Try again shortly.' } }, {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds), 'Cache-Control': 'no-store' },
      });
    }
    return NextResponse.json({ success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'Search is temporarily unavailable.' } }, {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const params = new URL(request.url).searchParams;
  const query = TransitSuggestionQuerySchema.safeParse({ q: params.get('q') });
  if (!query.success) {
    return NextResponse.json({ success: false, error: { code: 'INVALID_SEARCH', message: 'Enter at least two letters or numbers to search.' } }, {
      status: 400,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  try {
    const locations = await searchPublishedLocations(query.data.q, 8);
    return NextResponse.json({
      success: true,
      data: { items: locations.map(({ id, name, nameHi, type, hint }) => ({ id, name, nameHi, type, hint })) },
      meta: { generatedAt: new Date().toISOString() },
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ success: false, error: { code: 'TRANSIT_DATA_UNAVAILABLE', message: 'Published transit locations are temporarily unavailable.' } }, {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}
