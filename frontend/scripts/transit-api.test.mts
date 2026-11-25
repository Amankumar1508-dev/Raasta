import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-expect-error Node type stripping allows tests to import these TypeScript helpers directly.
import { normalizeLocationText, readBoundedJson, TransitPlanRequestSchema, TransitSuggestionQuerySchema } from '../src/lib/validation/transit-search.ts';

test('search validation accepts bounded location queries and rejects unsafe characters', () => {
  assert.equal(TransitSuggestionQuerySchema.safeParse({ q: 'Bhopal Junction' }).success, true);
  assert.equal(TransitSuggestionQuerySchema.safeParse({ q: 'x' }).success, false);
  assert.equal(TransitSuggestionQuerySchema.safeParse({ q: 'x'.repeat(101) }).success, false);
  assert.equal(TransitSuggestionQuerySchema.safeParse({ q: '<script>' }).success, false);
  assert.equal(TransitSuggestionQuerySchema.safeParse('Bhopal Junction').success, false);
});

test('plan validation bounds fields and restricts mode to supported values', () => {
  assert.equal(TransitPlanRequestSchema.safeParse({ origin: 'Bhopal Junction', destination: 'Habibganj', mode: 'bus' }).success, true);
  assert.equal(TransitPlanRequestSchema.safeParse({ origin: 'Bhopal Junction', destination: 'Habibganj', mode: 'taxi' }).success, false);
  assert.equal(TransitPlanRequestSchema.safeParse({ origin: 'Bhopal Junction', destination: 'Habibganj', extra: true }).success, false);
  assert.equal(TransitPlanRequestSchema.safeParse({ origin: 'x', destination: 'Habibganj' }).success, false);
});

test('location normalization is stable across whitespace and case', () => {
  assert.equal(normalizeLocationText('  BHOPAL   Junction '), 'bhopal junction');
});

test('bounded JSON reader rejects oversized and malformed request bodies', async () => {
  const oversized = new Request('https://raasta.test/api/plan', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ value: 'x'.repeat(100) }),
  });
  assert.deepEqual(await readBoundedJson(oversized, 32), { ok: false, reason: 'too_large' });

  const malformed = new Request('https://raasta.test/api/plan', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{',
  });
  assert.deepEqual(await readBoundedJson(malformed), { ok: false, reason: 'invalid_json' });
});
