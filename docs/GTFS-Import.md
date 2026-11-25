# GTFS Import and Graph Preview

The Phase 2 tools validate a local GTFS ZIP and create review-only staging data.
They do not connect to Supabase, insert records, mark rows verified, or publish a
graph. Keep source archives and generated staging data outside Git unless the source
licence explicitly permits storing and redistributing them.

## Import a feed

Node.js 22.18 or later is required for direct execution of the `.mts` scripts.
From `frontend/`, run:

```powershell
npm run gtfs:import -- "C:\data\bhopal-feed.zip" `
  --feed-key bhopal-community-feed `
  --source-name "Feed publisher name" `
  --source-url https://example.org/feed `
  --license "Exact licence identifier or terms URL" `
  --attribution "Required attribution text" `
  --out "C:\data\bhopal-staging.json"
```

The feed key must remain stable for later repeat imports. A successful import writes
only to the explicitly named new output path; it refuses to overwrite a file. The
report lists record counts, validation errors, and warnings. Invalid feeds return a
non-zero exit code and do not produce staging JSON.

The importer accepts bus (`route_type=3`) and subway/metro (`route_type=1`) routes.
It validates the required agency, stop, route, trip, stop-time, and service files,
their headers and record widths, IDs, stop references, coordinates, trip direction,
stop order, calendar references, and available optional
shape, transfer, and fare files. It preserves source IDs and route patterns. It does
not estimate missing times or fares. ZIP input is capped at 50 MB, a single expanded
file at 20 MB, total expanded selected text files at 100 MB, and the archive at 500
entries.

If supplied, `stop_aliases.txt` is a Raasta extension with `stop_id,alias,language`
columns (`language` is `en`, `hi`, or `und`). Standard GTFS `stop_code` values are
also retained as aliases. Normalized names use Unicode NFKC, English (India)
lowercasing, and whitespace collapsing; names are not transliterated. Suspected
duplicate stop names are reported, never merged.

## Preview a versioned graph

After a successful validation, generate a local, non-deployable graph preview:

```powershell
npm run gtfs:build-graph -- "C:\data\bhopal-staging.json" "C:\data\bhopal-graph.json"
```

The `raasta.route-graph.v1` format contains stop nodes and directed ride edges for
each route direction, plus available GTFS shape points. It never adds reverse edges,
walking connections, fares, or invented travel times. The snapshot records source attribution and a content hash,
and is always marked `staging`, `unverified`, and `deployable: false`. The production
routing engine must not load it. A real graph cannot be generated until a permitted
source dataset is supplied and reviewed.

## Database import status

This toolchain does not write to the database. Supabase is not configured, and no
service-role credential is used. A later import/publish workflow must apply validated
rows transactionally, use the stable `source_feed_id`/`source_id` keys for safe
re-import, and keep all rows unpublished until an authorized maintainer approves
them.
