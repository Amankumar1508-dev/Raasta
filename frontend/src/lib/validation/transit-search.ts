import { z } from 'zod';

export const PlaceCategorySchema = z.enum(['heritage', 'lake', 'nature', 'museum', 'temple', 'market', 'food', 'other']);
export const PlaceListQuerySchema = z.object({
  q: z.string().trim().min(2).max(100).regex(/^[\p{L}\p{N}\s.'’()-]+$/u).optional(),
  category: PlaceCategorySchema.optional(),
  sort: z.enum(['name', 'fee', 'duration']).default('name'),
  page: z.coerce.number().int().min(1).max(200).default(1),
}).strict();
export const PlaceIdSchema = z.string().uuid();

const locationText = z.string()
  .trim()
  .min(2)
  .max(100)
  .regex(/^[\p{L}\p{N}\s.,'’()\-/]+$/u);

export const TransitSearchQuerySchema = locationText;

export const TransitPlanRequestSchema = z.object({
  origin: locationText,
  destination: locationText,
  mode: z.enum(['all', 'bus', 'metro', 'walk']).default('all'),
}).strict();

export const TransitPlanQuerySchema = z.object({
  origin: locationText,
  destination: locationText,
  mode: z.enum(['all', 'bus', 'metro', 'walk']).default('all'),
  journeyId: z.string().regex(/^[a-f0-9]{64}$/i).optional(),
}).strict();

export const TransitSuggestionQuerySchema = z.object({
  q: locationText,
}).strict();

export function normalizeLocationText(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase('en-IN').trim().replace(/\s+/g, ' ');
}

export function locationSlug(value: string): string {
  return normalizeLocationText(value).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

export type BoundedJsonResult =
  | { ok: true; value: unknown }
  | { ok: false; reason: 'too_large' | 'invalid_json' };

export async function readBoundedJson(request: Request, maximumBytes = 16 * 1024): Promise<BoundedJsonResult> {
  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maximumBytes) return { ok: false, reason: 'too_large' };
  if (!request.body) return { ok: false, reason: 'invalid_json' };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let byteLength = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      byteLength += value.byteLength;
      if (byteLength > maximumBytes) {
        await reader.cancel();
        return { ok: false, reason: 'too_large' };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }

  const bytes = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { ok: true, value: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as unknown };
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }
}
