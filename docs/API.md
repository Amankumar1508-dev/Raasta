# Public transit search API

The Phase 5 search API reads only published, active transit locations and routes. It performs no writes and uses the Supabase server client with the project's row-level security policies. It never returns database error details.

## Search locations

`GET /api/search?q=<text>`

- `q`: 2–100 characters; letters, numbers, spaces, and basic location punctuation.
- Returns at most 8 matching published stops, published aliases, and published places.
- Suggestions are a minimal projection: identifier, display names, type, and hint.

## Plan a journey

`POST /api/plan`

```json
{
  "origin": "Published stop or place name",
  "destination": "Published stop or place name",
  "mode": "all"
}
```

`mode` is `all`, `bus`, `metro`, or `walk` (rank alternatives by walking distance). The request body must be JSON and is limited to 16 KiB. The server resolves the locations against published records, loads the published route graph, and runs the existing routing engine. The endpoint accepts names rather than coordinates, and does not accept routing limits or graph configuration from the browser.

`GET /api/plan?from=<origin>&to=<destination>&mode=<mode>&journeyId=<id>` returns the same response shape. `journeyId` is an opaque SHA-256 identifier from the current result set and is used to rehydrate one route on the detail page.

Route durations are estimates from published network data. Fare, schedules, walking paths, geometry/map previews, service alerts, and live trip tracking are unavailable in this slice; fare fields are returned as `null` and the UI labels them unavailable.

## Limits and errors

Both endpoints are public and use a server-side Upstash sliding window limit of 60 requests per minute per client IP. Exceeded limits return `429` and `Retry-After`. If Upstash is missing or unavailable, requests fail closed with `503`; configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in the server environment. Supabase connection values are also needed for published data. Missing configuration or unavailable data returns a generic `503` response. Invalid input returns `400`; unresolved or ambiguous locations return `422`.

No service-role key or other privileged secret is used or exposed by these routes.

## Published places

`GET /api/places?q=<text>&category=<category>&sort=<sort>&page=<number>` returns up to 24 published places per page. `q` accepts 2–100 letters, numbers, spaces, apostrophes, periods, or hyphens. `category` is one of `heritage`, `lake`, `nature`, `museum`, `temple`, `market`, `food`, or `other`. `sort` is `name`, `fee`, or `duration`; unknown fees and durations sort last. Page numbers are limited to 1–200.

`GET /api/places/<uuid>` returns one published place and up to 12 published photos, including photo credits and licence strings. Draft and archived places are not exposed. Missing place information is represented by `null`; an absent fee is not treated as free. Both endpoints use the same public 60 requests per minute rate limit and generic `503` failures as the transit search endpoints. Invalid filters or identifiers return `400`; an unpublished or missing place returns `404`.

Explore and place detail pages use these endpoints. They show unavailable labels where published values are missing. Transit stop connections and map previews are not represented until verified data and a map provider are available. Plan Route links prefill the destination field, which is still checked against published locations by the existing journey API.
