import 'server-only';

import { createHash } from 'node:crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

type PublicRateLimit =
  | { allowed: true }
  | { allowed: false; reason: 'rate_limited'; retryAfterSeconds: number }
  | { allowed: false; reason: 'unavailable' };

let limiter: Ratelimit | null = null;

function getLimiter(): Ratelimit {
  if (limiter) return limiter;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Rate limit service is not configured.');

  limiter = new Ratelimit({
    redis: new Redis({ url, token, enableTelemetry: false }),
    limiter: Ratelimit.slidingWindow(60, '1 m'),
    prefix: 'raasta:public-api',
  });
  return limiter;
}

function requestIdentifier(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const forwardedIp = forwardedFor?.split(',').map((value) => value.trim()).filter(Boolean).at(-1);
  const ip = forwardedIp || request.headers.get('x-real-ip')?.trim() || 'unknown';
  return createHash('sha256').update(ip).digest('hex');
}

export async function checkPublicRateLimit(request: Request): Promise<PublicRateLimit> {
  try {
    const result = await getLimiter().limit(requestIdentifier(request));
    if (result.success) return { allowed: true };
    return {
      allowed: false,
      reason: 'rate_limited',
      retryAfterSeconds: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
    };
  } catch {
    return { allowed: false, reason: 'unavailable' };
  }
}
