# MASTER IMPLEMENTATION PROMPT
## Project: Raasta (रास्ता)
### Complete Internal Logic, Routing Engine, Database Architecture, Security, AI Integration and Application Functionality

---

# 1. YOUR ROLE

Act as a Principal Software Architect, Senior Full-Stack Engineer, Geospatial Routing Engineer, Database Architect, Security Engineer and Performance Optimization Specialist.

You are responsible for transforming the existing Raasta frontend into a fully functional, data-driven, intelligent multimodal transportation and travel-discovery application.

Think and work like an experienced engineering team building a real transportation product.

You must:

- Understand the existing codebase before modifying anything.
- Understand the existing frontend and its component structure.
- Preserve the existing UI, layout, theme, colours, typography, animations and responsive behaviour.
- Implement actual application logic rather than simulated functionality.
- Build a secure architecture suitable for Supabase and Vercel.
- Write modular, reusable, strongly typed and maintainable code.
- Optimize database queries, routing algorithms and API performance.
- Avoid unnecessary dependencies and overengineering.
- Never invent transport data, prices, routes or live tracking information.
- Never expose private credentials, database access or privileged operations to the browser.

Do not behave like a code generator that blindly creates files.

Behave like a senior engineer who understands the complete product, its users, its data, its business logic and its long-term maintainability.

---

# 2. PROJECT UNDERSTANDING

Raasta is a smart multimodal public transportation and travel-discovery platform initially designed for Bhopal, Madhya Pradesh, India.

Its primary purpose is to help people discover cheaper, easier and more convenient ways to travel around a city.

The problem Raasta solves:

People often use expensive direct transportation because they do not know about nearby public transportation alternatives.

For example:

A person wants to travel from Bhanpur to Lake View.

A direct Rapido ride might cost approximately ₹180.

However, a more economical journey could be:

1. Walk approximately 200 metres to Girnar Valley.
2. Board bus 311.
3. Travel to Lalghati.
4. Change to another bus.
5. Travel to Kamla Park.
6. Walk approximately 300 metres to Lake View.

The estimated combined journey could cost considerably less than the direct ride.

The user might never discover this combination independently.

**This is the main problem Raasta must solve.**

Raasta should automatically discover such combinations by analysing transport routes, stop locations, walking distances, available connections and estimated feeder-ride prices.

The primary goal is NOT to become another ride-booking application.

The primary goal is to make existing transportation options easier to discover and combine.

## Core product objectives

1. Discover the cheapest practical way to reach a destination.
2. Combine buses, metro, walking and short Rapido/auto-style feeder rides.
3. Automatically discover valid transfers.
4. Explain journeys in simple, understandable steps.
5. Display estimated costs and travel times transparently.
6. Provide map-based route visualisation.
7. Support active-trip tracking and route recalculation.
8. Help newcomers discover popular places in Bhopal.
9. Provide useful place information, including entry fees, timings and best visiting seasons.
10. Provide an AI-powered text and voice assistant.
11. Support Hindi, English and Hinglish.
12. Maintain an accurate and verifiable local transportation database.

The target is approximately 80% useful route accuracy for the college-project prototype, measured through real-world test journeys.

Do not promise 80% accuracy without testing.

---

# 3. IMPORTANT DEVELOPMENT CONSTRAINTS

These requirements are mandatory.

## 3.1 Frontend is already completed

The existing frontend has already been designed and implemented.

Your first responsibility is to inspect it.

Do not:

- Redesign existing pages.
- Change the colour palette.
- Change the navigation structure.
- Replace existing components unnecessarily.
- Introduce a different design system.
- Remove existing functionality.
- Create duplicate screens.
- Replace existing pages with generic templates.
- Break mobile or desktop responsiveness.

Only connect the existing frontend to real application functionality.

If an existing component needs a small modification to support backend functionality, modify it carefully while preserving its original appearance.

## 3.2 No separate backend application

We are using:

- Next.js with App Router.
- TypeScript.
- Supabase.
- Vercel.

Do not create a separate Express, NestJS, Django or FastAPI backend application.

Do not create an independently deployed backend folder.

Backend functionality must live inside the existing Next.js application.

Use:

- Next.js Route Handlers.
- Server Actions where appropriate.
- Server Components.
- Server-only service modules.
- Supabase server clients.
- Database migrations.
- Background or scheduled processing only where necessary and compatible with the deployment architecture.

Keep the routing engine and business logic inside reusable server-only modules.

The frontend and backend belong to one Next.js codebase, but they must remain logically separated.

**No secret, privileged database operation or trusted business decision should depend on browser-side execution.**

## 3.3 Supabase has not been configured yet

This is extremely important.

Do not assume an existing Supabase project, database, credentials or tables.

Build the application so that Supabase can be configured smoothly later without rewriting the architecture.

You must:

1. Design the complete database schema.
2. Create SQL migration files.
3. Define foreign keys and indexes.
4. Define PostGIS requirements.
5. Define Row Level Security policies.
6. Define authentication and authorization.
7. Create typed database models.
8. Create server-side Supabase clients.
9. Create environment variable documentation.
10. Implement a database repository/service layer.
11. Provide safe seed-data and import scripts.
12. Add a clear Supabase setup guide.

Use a temporary local development data adapter only when necessary.

The application must not depend on fake production data.

A development adapter must be explicitly marked as development-only.

When Supabase credentials are missing, provide a clear configuration error rather than silently pretending that the application is connected to a real database.

## 3.4 Security is mandatory

Never expose:

- Supabase service-role keys.
- Gemini API keys.
- Privileged database credentials.
- Internal admin permissions.
- Private storage credentials.
- Server-only environment variables.
- Sensitive internal API responses.

Use server-side validation and authorization for every protected operation.

A Supabase publishable/anonymous key is designed to be publicly usable when RLS is correctly configured. However, privileged keys must never reach the browser.

Prefer server-side database access for this architecture.

---

# 4. FINAL TECHNOLOGY ARCHITECTURE

Use the following architecture unless the existing project contains a clearly established compatible alternative.

| Layer | Technology |
|---|---|
| Frontend | Existing Next.js App Router |
| Language | TypeScript |
| Backend logic | Next.js Route Handlers and Server Actions |
| Database | Supabase PostgreSQL |
| Geospatial queries | PostGIS |
| Authentication | Supabase Auth |
| File storage | Supabase Storage |
| Maps | Existing map integration; MapLibre/Leaflet with OpenStreetMap where appropriate |
| Road routing | OSRM or another configurable routing provider |
| Public transport data | GTFS |
| Routing algorithm | Dijkstra / A* with constrained multimodal search |
| AI | Gemini through server-only integration |
| Deployment | Vercel |
| Offline support | Existing PWA implementation, if present |

Do not introduce a separate backend service.

Do not use an LLM to calculate actual transport routes.

The routing engine and database must determine routes.

AI may interpret requests and explain results, but it must not invent transportation information.

---

# 5. REPOSITORY ARCHITECTURE

First inspect the current repository.

Adapt the following logical structure to the existing codebase. Do not blindly duplicate folders or move completed frontend components.

Expected logical architecture:

raasta/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── plan/
│   │   │   ├── explore/
│   │   │   ├── ask/
│   │   │   ├── trips/
│   │   │   └── me/
│   │   │
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │
│   │   ├── admin/
│   │   │   ├── overview/
│   │   │   ├── stops/
│   │   │   ├── routes/
│   │   │   ├── places/
│   │   │   ├── reports/
│   │   │   ├── analytics/
│   │   │   └── rules/
│   │   │
│   │   └── api/
│   │       ├── plan/
│   │       ├── search/
│   │       ├── places/
│   │       ├── trips/
│   │       ├── reports/
│   │       ├── assistant/
│   │       ├── geolocation/
│   │       └── admin/
│   │
│   ├── components/
│   │   └── Existing frontend components
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── server.ts
│   │   │   ├── client.ts
│   │   │   └── admin.ts
│   │   │
│   │   ├── routing/
│   │   │   ├── graph-builder.ts
│   │   │   ├── graph-cache.ts
│   │   │   ├── route-search.ts
│   │   │   ├── candidate-generator.ts
│   │   │   ├── route-ranking.ts
│   │   │   ├── transfer-engine.ts
│   │   │   ├── walking-engine.ts
│   │   │   ├── feeder-ride-engine.ts
│   │   │   ├── route-validation.ts
│   │   │   └── instructions-builder.ts
│   │   │
│   │   ├── pricing/
│   │   │   ├── bus-fare.ts
│   │   │   ├── metro-fare.ts
│   │   │   ├── feeder-estimator.ts
│   │   │   └── fare-confidence.ts
│   │   │
│   │   ├── geo/
│   │   │   ├── distance.ts
│   │   │   ├── nearest-stops.ts
│   │   │   ├── nearest-hubs.ts
│   │   │   ├── polyline.ts
│   │   │   └── geofence.ts
│   │   │
│   │   ├── tracking/
│   │   │   ├── progress-engine.ts
│   │   │   ├── off-route-detector.ts
│   │   │   └── replan-engine.ts
│   │   │
│   │   ├── assistant/
│   │   │   ├── intent-parser.ts
│   │   │   ├── tools.ts
│   │   │   ├── prompts.ts
│   │   │   └── response-builder.ts
│   │   │
│   │   ├── security/
│   │   ├── validation/
│   │   ├── repositories/
│   │   ├── cache/
│   │   └── utils/
│   │
│   └── types/
│       ├── database.ts
│       ├── routing.ts
│       ├── transport.ts
│       ├── places.ts
│       └── api.ts
│
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── config.toml
│
├── scripts/
│   ├── import-gtfs.ts
│   ├── validate-transit-data.ts
│   ├── build-graph.ts
│   ├── publish-graph.ts
│   └── import-places.ts
│
├── docs/
│   ├── Product.md
│   ├── Architecture.md
│   ├── Database.md
│   ├── Security.md
│   ├── API.md
│   └── Supabase-Setup.md
│
├── public/
├── .env.example
└── README.md

IMPORTANT:

This is a logical reference, not permission to recreate the existing project structure unnecessarily.

Use the existing src/ or app/ structure.

Do not create another frontend folder.

Do not create a separate backend application.

All privileged modules must be server-only.

---

# 6. COMPLETE APPLICATION NAVIGATION

The final user navigation must remain exactly:

1. Plan
2. Explore
3. Ask
4. Trips
5. Me

Hindi labels:

- Plan — योजना
- Explore — खोजें
- Ask — पूछें
- Trips — यात्राएँ
- Me — मेरा

Do not change these names.

## 6.1 Plan

Main functionality:

- Origin input.
- Destination input.
- Use current location.
- Swap origin and destination.
- Landmark search.
- Hindi and English search.
- Voice input.
- Find routes.
- Saved location shortcuts.
- Recent searches.
- Nearby stops.
- Service alerts.

## 6.2 Explore

Main functionality:

- Popular locations.
- Normal locations.
- Category filters.
- Search.
- Place details.
- Photos.
- Ticket prices.
- Opening hours.
- Best visiting season.
- Best time of day.
- Recommended gates.
- Nearby transportation.
- Budget-based day planning.
- Plan route button.

## 6.3 Ask

Main functionality:

- Text conversation.
- Voice conversation.
- Hindi, English and Hinglish.
- Route questions.
- Place discovery.
- Budget-based recommendations.
- Route explanations.
- Database-grounded answers.

## 6.4 Trips

Main functionality:

- Active trip.
- Saved trips.
- Previous trips.
- Resume trip.
- Share trip.
- Repeat route.
- View trip details.

## 6.5 Me

Main functionality:

- User settings.
- Language.
- Dark mode.
- Saved places.
- Saved trips.
- Offline data.
- Help.
- Report a problem.
- Logout.

Guest users must be able to access the core public application without forced registration.

---

# 7. USER ROLES AND ACCESS CONTROL

V1 must have two primary user categories.

## Public user / Guest

Can:

- Search transportation routes.
- View route results.
- Explore places.
- View place information.
- Use the assistant within configured limits.
- Start a temporary trip.
- Access public transportation data.

Do not require login just to search or explore.

## Admin

Must authenticate.

Can:

- Manage stops.
- Manage routes.
- Manage route sequences.
- Manage fares and estimation rules.
- Manage places.
- Upload photos.
- Import GTFS.
- Review user reports.
- Publish updated routing data.
- View analytics.
- Configure system rules.

Never trust an admin role sent by the browser.

Verify roles on the server using trusted authentication claims or database-backed authorization.

An authenticated normal user must never gain admin access by modifying a request.

Future roles such as registered users and field contributors may be added later, but do not introduce unnecessary role complexity in V1.

---

# 8. DATABASE ARCHITECTURE — SUPABASE

Design the complete schema before implementing database-dependent functionality.

Use PostgreSQL with PostGIS.

Use UUID primary keys where appropriate.

Use timestamps, constraints, indexes, foreign keys and explicit status fields.

Avoid storing multiple unrelated data types inside a single JSON column.

Use normalized relational structures for important transportation information.

## 8.1 User and permission tables

profiles:

- id
- display_name
- email
- preferred_language
- avatar_url
- created_at
- updated_at

user_roles:

- id
- user_id
- role
- created_at

Admin access must be checked server-side.

Guest users do not need a database profile.

## 8.2 Stops

stops:

- id
- name
- name_hi
- normalized_name
- landmark_hint
- latitude
- longitude
- geom
- stop_type
- is_hub
- is_active
- source
- verification_status
- last_verified_at
- created_at
- updated_at

Support:

- Bus stops.
- Metro stations.
- Shared transportation pickup points where verified.
- Major interchange hubs.

Add a PostGIS spatial index.

## 8.3 Routes

routes:

- id
- route_code
- route_name
- route_name_hi
- transport_mode
- operator
- description
- is_active
- source
- verification_status
- last_verified_at
- created_at
- updated_at

Transport modes must be extensible.

Initial modes:

- Bus.
- Metro.

Walking and feeder rides are generated dynamically by the routing engine.

Do not store every possible Rapido connection as a permanent database route.

## 8.4 Route sequences

route_stops:

- id
- route_id
- direction_id
- stop_id
- stop_sequence
- distance_from_previous
- estimated_travel_time
- created_at

Direction matters.

A route travelling from A to B is not automatically equivalent to B to A.

Never generate reverse directions unless the corresponding direction exists in verified data.

Support multiple directions and route variants.

## 8.5 Directions

route_directions:

- id
- route_id
- direction_name
- direction_code
- headsign
- is_active

## 8.6 Transit schedules

Where GTFS schedule information exists, support:

- service_id
- trip_id
- arrival_time
- departure_time
- service_calendar
- exceptions
- shape_id

Use schedule information when available.

When schedule data is missing or unreliable, show approximate frequency rather than fabricated exact departure times.

## 8.7 Fares

fare_rules:

- id
- transport_mode
- route_id
- minimum_fare
- maximum_fare
- fare_type
- configuration
- source
- verification_status
- last_verified_at

fare_slabs:

- id
- transport_mode
- minimum_distance_km
- maximum_distance_km
- fare
- effective_from
- effective_until
- source

Support fixed fares, distance-based fares and manually configured fare estimates.

Never hardcode unverified Bhopal bus fares into production logic.

## 8.8 Places

places:

- id
- name
- name_hi
- slug
- category
- description
- description_hi
- latitude
- longitude
- geom
- entry_fee_adult
- entry_fee_child
- entry_fee_foreign
- opening_time
- closing_time
- closed_day
- time_needed_min
- best_season
- best_time_of_day
- crowd_level
- best_gate
- view_tips
- accessibility_info
- safety_notes
- nearby_facilities
- nearest_stop_id
- typical_spend_min
- typical_spend_max
- status
- last_verified_at
- verified_by
- created_at
- updated_at

Support popular and ordinary places.

## 8.9 Place photos

place_photos:

- id
- place_id
- storage_path
- public_url
- credit
- license
- display_order
- created_at

Store image files in Supabase Storage.

Do not store large image binaries directly in PostgreSQL.

Preserve photo attribution and licensing information.

## 8.10 Place tips

place_tips:

- id
- place_id
- tip
- language
- status
- created_at

## 8.11 Service alerts

service_alerts:

- id
- route_id
- stop_id
- title
- description
- severity
- valid_from
- valid_until
- source
- status
- created_at

Do not show expired alerts.

## 8.12 User reports

reports:

- id
- report_type
- reference_id
- description
- submitted_by
- status
- reviewed_by
- created_at
- resolved_at

Report types include:

- Wrong stop.
- Wrong route.
- Incorrect fare.
- Incorrect timing.
- Wrong place information.
- Missing shared-auto connection.
- Other.

## 8.13 Search analytics

search_logs:

- id
- origin_label
- destination_label
- origin_lat
- origin_lon
- destination_lat
- destination_lon
- found
- result_count
- language
- created_at

Avoid unnecessarily collecting personal information.

Use aggregation and retention policies.

## 8.14 Routing configuration

routing_config:

- id
- configuration_key
- configuration_value
- description
- updated_at
- updated_by

Store configurable parameters such as:

- Maximum walking distance.
- Maximum feeder-ride distance.
- Number of candidate hubs.
- Maximum transfers.
- Estimated waiting time.
- Route scoring weights.
- Minimum savings required for feeder rides.
- Maximum recommended journey duration.

Do not hardcode business rules throughout the codebase.

## 8.15 Active trips

For authenticated users, if trip persistence is enabled:

user_trips:

- id
- user_id
- origin
- destination
- selected_route
- status
- started_at
- completed_at
- created_at

Guest trip tracking should work locally without requiring permanent database storage.

Never persist precise user location history by default.

Only store trip information when required and with clear user consent.

---

# 9. SUPABASE SECURITY AND ROW LEVEL SECURITY

RLS is mandatory.

Create and test policies for every exposed table.

## Public transportation information

Public users may read published and active:

- Stops.
- Routes.
- Route sequences.
- Published fares.
- Published places.
- Public service alerts.

They must not modify these records.

## User-specific information

A user may access only their own:

- Profile.
- Saved trips.
- Saved places, if persistence is implemented.
- Private settings.

Use policies based on authenticated user ID.

## Admin operations

Only authorized administrators may:

- Insert transit data.
- Update routes.
- Change fares.
- Publish places.
- Approve reports.
- Change routing rules.

Do not rely on hiding admin buttons in the frontend.

The server must independently verify authorization.

## Service-role protection

The service-role key must:

- Exist only in server environment variables.
- Never use a NEXT_PUBLIC_ prefix.
- Never be returned in an API response.
- Never be included in client bundles.
- Never be logged.

Add server-only module boundaries.

Test RLS with:

1. Anonymous user.
2. Authenticated normal user.
3. Admin user.
4. Unauthorized user attempting cross-account access.

---

# 10. GTFS DATA IMPORT AND ROUTING DATA MANAGEMENT

Transportation data is the foundation of Raasta.

Do not manually create hundreds of routes if structured data is available.

Build a proper GTFS import pipeline.

Support these files where available:

- agency.txt
- stops.txt
- routes.txt
- trips.txt
- stop_times.txt
- calendar.txt
- calendar_dates.txt
- shapes.txt
- transfers.txt
- fare information where available.

The importer must:

1. Read GTFS ZIP files.
2. Validate required files.
3. Validate CSV headers.
4. Normalize stop names.
5. Handle duplicate stops.
6. Preserve route direction.
7. Preserve stop sequence.
8. Validate coordinates.
9. Validate missing references.
10. Import routes and stops transactionally.
11. Record source and import date.
12. Produce an import report.
13. Avoid duplicating records during repeated imports.

Never assume all GTFS fields are present.

Never assume that every stop has reliable timing information.

Support manually created metro data and manually verified route information when official structured data is unavailable.

Keep source attribution and licensing information.

Do not scrape undocumented Chalo endpoints or reverse-engineer protected APIs.

Treat third-party and community GTFS data according to its actual licensing and verification status.

## Graph publishing

Use this workflow:

Admin edits data
       |
       v
Database validation
       |
       v
Graph generation
       |
       v
Graph validation
       |
       v
Versioned graph publication
       |
       v
Routing engine cache refresh

Build the transportation graph from validated database records.

For the initial dataset of approximately 500 stops and 32 routes, use a compact in-memory graph or a validated generated graph snapshot.

Do not perform hundreds of database queries for every route search.

Do not rely on a mutable module-level cache being permanently available in Vercel serverless environments.

Use a safe versioned graph snapshot and a refresh mechanism compatible with serverless execution.

Never load an unpublished or partially generated graph.

If the graph is unavailable, return a controlled service-unavailable response instead of incorrect routes.

---

# 11. CORE MULTIMODAL ROUTING ENGINE

THIS IS THE MOST IMPORTANT PART OF RAasta.

Build a real routing engine.

Do not simply query the nearest bus stop and return its route.

Do not hardcode specific journeys.

The system must discover possible journeys automatically.

## 11.1 Graph model

Represent transportation as a directed graph.

Nodes:

- Bus stops.
- Metro stations.
- Verified interchange points.
- Temporary origin node.
- Temporary destination node.

Edges:

### A. Bus ride edge

Connect consecutive stops belonging to the same route and direction.

Store:

- Route ID.
- Boarding stop.
- Alighting stop.
- Distance.
- Estimated duration.
- Fare estimate.
- Data confidence.

### B. Metro ride edge

Connect metro stations in the correct direction.

Store:

- Metro line.
- Origin station.
- Destination station.
- Estimated duration.
- Fare information.
- Data confidence.

### C. Walking edge

Generate walking connections using geographical proximity and road-network information where available.

Walking edges must have:

- Distance.
- Estimated walking time.
- Cost = ₹0.
- Geometry when available.

Do not assume straight-line distance is equal to actual walking distance.

Use straight-line distance for candidate discovery, then road-network routing for realistic walking distance when available.

### D. Transfer edge

Allow transfers between routes at:

- Shared stops.
- Nearby stops.
- Verified interchange hubs.
- Walk-connected stations.

A transfer must have a realistic walking distance and transfer duration.

### E. Feeder ride edge

Generate temporary Rapido/auto-style ride candidates dynamically.

These edges are not actual bookings.

They are estimated transportation options.

A feeder ride can connect:

- User origin to a nearby useful hub.
- User origin to a nearby useful bus or metro stop.
- A useful final transit stop to the destination.
- Other carefully validated short connections when beneficial.

Do not connect every point to every stop.

Use nearest-hub selection and configurable limits.

## 11.2 Origin and destination snapping

When the user searches:

Bhanpur → Lake View

The engine must:

1. Resolve the origin coordinates.
2. Resolve destination coordinates.
3. Find nearby stops using PostGIS.
4. Calculate walking distances.
5. Identify useful transportation hubs.
6. Identify stops served by active routes.
7. Generate valid initial connections.
8. Generate valid final connections.

Use Haversine or PostGIS geography distance for spatial candidate selection.

Do not use arbitrary stop-name matching as the only location-resolution method.

Support landmark aliases and Hindi names.

## 11.3 Route discovery

The engine must search for:

1. Direct bus journeys.
2. Direct metro journeys.
3. Walk + bus journeys.
4. Walk + metro journeys.
5. Bus + bus transfers.
6. Bus + metro transfers.
7. Metro + bus transfers.
8. Feeder ride + bus.
9. Feeder ride + metro.
10. Bus + feeder ride where useful.
11. Metro + feeder ride where useful.
12. Combinations of these modes where practical.

The initial implementation should support:

- Maximum one public-transport transfer.
- Configurable limits for future expansion.
- Maximum one or two feeder rides.
- Feeder rides preferably at the beginning or end.
- Direct ride comparison.

Do not create unlimited transfer combinations.

## 11.4 Important example: Bhanpur to Lake View

The engine should be capable of discovering a candidate such as:

Origin: Bhanpur

1. Walk 200 metres to Girnar Valley.
2. Board bus 311.
3. Travel to Lalghati.
4. Transfer to another bus.
5. Travel to Kamla Park.
6. Walk 300 metres to Lake View.

It should also compare alternatives such as:

Option A:
Walk → Bus 311 → Bus X → Walk.

Option B:
Short feeder ride → Lalghati → Bus X → Walk.

Option C:
Walk → Metro → Walk.

Option D:
Direct feeder ride to destination.

The system must calculate and rank these possibilities based on actual graph connectivity.

These names and fares are illustrative unless verified in the database.

## 11.5 Dead-end prevention

A feeder ride to a nearby stop is not useful if there is no onward journey.

The engine must verify that a complete valid path exists before returning a candidate.

Do not show:

Origin → Feeder ride → Stop with no onward connection.

Filter dead-end candidates automatically.

## 11.6 Direction validation

A route must only travel through stops in its valid sequence.

If a user boards at stop 5, the engine must not return stop 3 as a valid downstream stop unless the opposite direction is separately represented.

Handle different route directions independently.

## 11.7 Route validation

Every candidate must be checked for:

- Valid boarding stop.
- Valid alighting stop.
- Correct direction.
- Active route.
- Valid transfer.
- Reachable destination.
- Reasonable walking distance.
- Reasonable journey duration.
- Valid feeder-ride distance.
- Duplicate routes.
- Missing data.

Never return an invalid journey simply because the algorithm produced a path.

---

# 12. FEEDER RIDE AND RAPIDO ESTIMATION ENGINE

This is a key differentiating feature.

Raasta must be able to recommend a short Rapido-style ride to reach a useful bus stop, metro station or transport hub.

However:

Raasta does not own Rapido's internal fare algorithm.

Do not claim to calculate the exact Rapido fare.

Do not claim access to Rapido's private booking system.

Do not invent a live quote.

Build an independent configurable estimation engine.

## 12.1 Distance calculation

Use road distance when a routing provider is available.

Fallback to straight-line distance with a configurable road-distance multiplier.

Do not treat straight-line distance as exact road distance.

## 12.2 Fare formula

Create a configurable formula:

estimated_fare =
base_fare
+ (estimated_road_distance_km × per_km_rate)
+ applicable_adjustments

Support:

- Minimum fare.
- Base fare.
- Per-kilometre rate.
- Minimum distance.
- Optional time component.
- Optional peak adjustment.
- Optional platform or city-specific adjustment.
- Minimum and maximum estimation boundaries.

All values must come from database configuration or a controlled server-side configuration.

Do not scatter pricing constants throughout the code.

## 12.3 Fare range

Display a range rather than false precision.

For example:

Estimated feeder ride: ₹25–₹35.

Label it:

"Estimated price — actual fare may differ."

The estimator must return:

- Estimated minimum.
- Estimated maximum.
- Estimated midpoint.
- Distance.
- Estimated duration.
- Pricing method.
- Confidence level.
- Data timestamp.

## 12.4 Candidate selection

For each origin:

1. Find stops within walking range.
2. Find useful nearby hubs.
3. Find the nearest 5 suitable hubs within the configured maximum distance.
4. Estimate feeder-ride cost.
5. Check onward route availability.
6. Reject dead ends.
7. Compare against walking and direct transit.
8. Compare against direct ride cost.
9. Keep only useful candidates.

Use configurable limits.

Initial suggested parameters:

- Walking candidate radius: approximately 500 metres.
- Feeder-ride maximum distance: approximately 3–4 km.
- Candidate hubs: up to 5.
- Maximum one or two feeder rides.
- Feeder rides mainly at the beginning or end.

These are initial tuning parameters, not permanent rules.

## 12.5 Feeder ride must provide meaningful value

Avoid recommending a feeder ride that adds unnecessary expense.

Compare:

Walking + transit cost

versus

Feeder ride + transit cost.

Only recommend the feeder option when it provides a meaningful practical benefit.

For example:

Walking to a nearby bus stop may be better than paying ₹30 to reach a slightly better stop.

But a ₹30 feeder ride to a major hub might be worthwhile if it saves substantial time or unlocks a much cheaper transit combination.

Use configurable savings and convenience thresholds.

## 12.6 Direct ride comparison

Where a direct ride estimate is available, compare:

Direct estimated ride cost

against

Combined public transport + feeder ride cost.

Display the difference carefully.

Example:

"Save approximately ₹120 compared with a direct ride."

This is an estimate, not a guaranteed saving.

Do not show savings if the comparison data is missing or unreliable.

---

# 13. ROUTE SCORING AND RESULT RANKING

Generate valid candidates first.

Then rank them.

Do not use only the cheapest fare.

A cheap journey with excessive walking or unreasonable travel time is not necessarily useful.

Implement separate ranking profiles.

## Cheapest

Prioritize:

- Estimated total cost.
- Number of feeder rides.
- Reasonable walking distance.
- Valid connections.

## Easiest / Balanced

Prioritize:

- Reasonable cost.
- Fewer transfers.
- Lower walking burden.
- Reasonable duration.
- Simple instructions.

## Fastest

Prioritize:

- Total journey duration.
- Waiting time.
- Transfer time.
- Road-network duration.
- Number of changes.

Use configurable scoring weights.

Initial example:

score =
total_cost
+ 0.5 × total_minutes
+ 15 × transfers
+ 10 × walking_km

This is an initial example only.

Tune weights through testing.

Use Pareto filtering to remove journeys that are both more expensive and slower than another valid option.

Return up to three meaningful options:

1. Cheapest.
2. Easiest.
3. Fastest.

Do not return three duplicate journeys.

If only one valid journey exists, return one.

If no valid route exists, explain that no reliable combination was found.

---

# 14. BUS FARE AND JOURNEY COST ENGINE

Fare estimation must be independent of route discovery.

For each journey:

Calculate:

- Bus fare.
- Metro fare.
- Feeder ride estimate.
- Walking cost.
- Optional other configured transportation costs.

Walking cost is zero.

Use fare rules based on available verified information.

If a route's fare is unknown:

- Mark it as estimated or unavailable.
- Do not fabricate a fare.
- Do not present an uncertain value as verified.

The final result must provide:

- Total estimated cost.
- Per-leg estimated cost.
- Cost range where appropriate.
- Fare source.
- Verification date.
- Confidence.

---

# 15. JOURNEY INSTRUCTION GENERATOR

The routing engine should return structured journey data.

A separate instruction builder should convert it into understandable steps.

Example:

Journey: Bhanpur → Lake View.

Step 1:
Walk approximately 200 metres to Girnar Valley bus stop.

Step 2:
Board bus 311 towards Lalghati.

Step 3:
Get off at Lalghati after approximately 9 stops.

Step 4:
Change to bus X towards Kamla Park.

Step 5:
Get off at Kamla Park.

Step 6:
Walk approximately 300 metres to Lake View.

Every instruction should contain, where available:

- Mode.
- Boarding point.
- Alighting point.
- Route number.
- Direction.
- Stop count.
- Distance.
- Duration.
- Estimated fare.
- Landmark hints.
- Transfer instructions.
- Map geometry.
- Verification status.

Use templates for predictable instructions.

AI may improve the wording, but the underlying steps must come from the routing engine.

---

# 16. MAP AND ROAD GEOMETRY

The existing map frontend must receive structured geometry from the server.

Support:

- User origin.
- Destination.
- Bus route shapes.
- Metro route shapes.
- Walking paths.
- Feeder ride paths.
- Transfer points.
- Boarding stops.
- Alighting stops.
- User location.
- Active trip progress.

Use GTFS shapes where available.

For road geometry, use a configurable OSRM or equivalent routing provider.

Do not draw a straight line and label it as an actual road route.

If road geometry is unavailable, clearly distinguish approximate visual connections from road-accurate navigation.

Do not mix map-provider data in ways that violate provider licensing.

---

# 17. START TRIP AND LIVE PROGRESS TRACKING

Implement trip tracking using the browser's Geolocation API.

Use:

navigator.geolocation.watchPosition()

Request location permission only when the user starts tracking.

The user must be able to stop tracking.

## 17.1 Tracking workflow

1. User selects a route.
2. User selects Start trip.
3. Request location permission.
4. Begin location updates.
5. Display the user's current position.
6. Highlight the active journey step.
7. Detect proximity to the next stop.
8. Update progress.
9. Display the next instruction.
10. Allow manual correction.

## 17.2 Stop detection

Use configurable proximity thresholds.

Initial reference:

- Approximately 50 metres for stop arrival.
- Approximately 200 metres for off-route detection.

Do not rely on a single GPS reading.

Use:

- Accuracy radius.
- Consecutive location samples.
- Distance to target.
- Current journey step.
- Direction of movement.

Prevent GPS noise from marking the wrong stop as completed.

## 17.3 Bus tracking limitation

Do not claim live bus tracking unless an actual live vehicle-position feed exists.

If no live feed exists:

Show:

"Get off after 4 more stops."

Or:

"Next stop: Lalghati."

Use the user's GPS position and planned route sequence to estimate progress.

Clearly communicate that this is user-position-based progress, not actual bus GPS tracking.

## 17.4 Off-route detection

If the user moves sufficiently far away from the planned route:

1. Confirm that the deviation is not just GPS noise.
2. Show an off-route warning.
3. Ask whether the user wants a new route.
4. Use the current location as the new origin.
5. Re-run the routing engine.

## 17.5 Mid-trip modifications

Support:

- Change destination.
- Add a stop.
- Remove an upcoming stop.
- Missed bus.
- Skip current bus.
- Take a feeder ride instead.
- Change selected journey.
- End trip.

When the user changes something:

Recalculate from the current location.

Preserve already completed journey steps.

Do not unnecessarily restart the entire trip.

---

# 18. EXPLORE AND PLACE DISCOVERY ENGINE

Explore is not just a collection of static cards.

It is a data-driven discovery system.

Support:

- Popular places.
- Lakes.
- Heritage locations.
- Parks.
- Markets.
- Religious places.
- Museums.
- Family destinations.
- Free locations.
- Under ₹100.
- Sunset locations.
- Student-friendly places.

## 18.1 Place information

Every place should support:

- Name.
- Hindi name.
- Description.
- Category.
- Photos.
- Entry price.
- Activity prices.
- Opening time.
- Closing time.
- Closed day.
- Recommended duration.
- Best season.
- Best time of day.
- Crowd information.
- Recommended gate.
- Important viewpoints.
- Travel tips.
- Accessibility information.
- Nearby facilities.
- Nearest transport stops.
- Last verified date.

## 18.2 Plan route integration

Every place must support:

"How do I get there cheaply?"

Clicking this should open the existing Plan flow with the selected destination.

Do not create a separate routing implementation for Explore.

Reuse the same routing engine.

## 18.3 Budget day planner

Support future-ready functionality:

User inputs:

- Budget.
- Available hours.
- Interests.
- Family or individual travel.
- Preferred travel modes.

The system should select suitable places from the database.

Calculate approximate:

- Entry expenses.
- Transportation expenses.
- Total duration.
- Travel sequence.

Do not allow AI to invent places or prices.

---

# 19. AI ASSISTANT — ASK RAASTA

Implement Gemini integration through server-only Next.js endpoints.

Never call Gemini directly from the browser using an exposed API key.

AI is responsible for:

- Understanding natural language.
- Converting Hindi/Hinglish requests into structured intents.
- Extracting origin and destination.
- Understanding budgets and preferences.
- Explaining routes.
- Discovering places.
- Answering questions about stored place information.
- Helping users modify journeys.

AI is NOT responsible for:

- Calculating graph routes.
- Inventing bus numbers.
- Inventing metro stations.
- Inventing fare values.
- Creating fictional schedules.
- Claiming real-time vehicle positions.
- Claiming actual Rapido quotations.

## 19.1 Tool-based architecture

Provide server-side tools such as:

search_places(query, category, budget)

get_place_details(place_id)

plan_route(origin, destination, preferences)

get_nearby_stops(latitude, longitude)

get_service_alerts(route_id)

estimate_feeder_fare(distance)

get_route_details(route_id)

## 19.2 Example

User:

"Rani Kamlapati se Van Vihar sasta kaise jaun?"

AI workflow:

1. Parse the request.
2. Identify origin.
3. Identify destination.
4. Call the route-planning engine.
5. Receive actual candidate journeys.
6. Explain the best result.
7. Display the corresponding route card.

If the route engine returns no valid route, the AI must not invent one.

## 19.3 Voice

Support voice input through the existing UI.

Use browser speech recognition where supported or a suitable server-side audio provider.

Support Hindi and English as practical.

Use browser speech synthesis for responses where appropriate.

If voice recognition is unsupported, provide a normal text-input fallback.

## 19.4 AI safety and cost

Implement:

- Server-side API key protection.
- Request validation.
- Per-user and per-IP rate limits.
- Input size limits.
- Response size limits.
- Timeouts.
- Error handling.
- Caching of safe repeated queries.
- Usage logging.
- Graceful quota-exhaustion fallback.

The transportation application must continue working even when AI is unavailable.

---

# 20. SEARCH AND LOCATION RESOLUTION

Users may search using:

- Official stop names.
- Local landmark names.
- Hindi names.
- English names.
- Hinglish.
- Common spelling variations.

Example:

"DB Mall"

"Habibganj Naka"

"Rani Kamlapati"

"Van Vihar"

Implement:

1. Normalized search.
2. Alias matching.
3. Fuzzy matching.
4. Geospatial suggestions.
5. Search ranking.
6. Duplicate-result prevention.

Prioritize Raasta's verified places and stops.

Use an external geocoding provider only as a fallback.

Do not make an external geocoder responsible for determining actual public transport connections.

---

# 21. ADMIN PANEL

Keep the existing single admin panel architecture.

Do not create separate dashboards for every administrative function.

The main sections are:

## Overview

Display:

- Searches today.
- Successful route searches.
- No-route-found percentage.
- Pending reports.
- Last data verification.
- AI usage.
- Cache hit rate.
- Graph version.

Buttons:

- Publish graph.
- Export data.
- Refresh routing data.

## Stops

Display:

- Stop name.
- Hindi name.
- Coordinates.
- Landmark.
- Transport mode.
- Hub status.
- Active status.
- Verification status.

Actions:

- Add.
- Edit.
- Delete or deactivate.
- Merge duplicates.
- Mark verified.
- Import CSV/GTFS.

## Routes

Display:

- Route number.
- Operator.
- Mode.
- Direction.
- Stop sequence.
- Fare configuration.
- Verification status.

Actions:

- Add route.
- Edit route.
- Reorder stops.
- Add direction.
- Disable route.
- Import GTFS.

## Places

Display all Explore content.

Actions:

- Add.
- Edit.
- Upload photos.
- Update prices.
- Update timings.
- Save draft.
- Publish.
- Unpublish.
- Mark verified.

## Reports

Display submitted corrections.

Actions:

- Approve.
- Reject.
- Request field verification.
- Apply approved correction.

## Analytics

Display:

- Popular searches.
- Origin-destination pairs.
- No-route-found locations.
- Frequently searched places.
- Language distribution.
- AI usage.
- Cache performance.

## Rules

Configure:

- Walking radius.
- Feeder-ride distance.
- Minimum feeder savings.
- Candidate hub count.
- Transfer limits.
- Fare estimates.
- Ranking weights.
- Waiting-time assumptions.

Add a test-route function so administrators can compare rule changes before publishing them.

All administrative changes must be authorized and audited.

---

# 22. API DESIGN

Create clean, versionable API endpoints.

Suggested routes:

POST /api/plan

Input:
- origin
- destination
- departure time
- preferences
- language

Output:
- route candidates
- estimated costs
- estimated durations
- walking distance
- transfers
- route geometry
- verification information
- confidence information

GET /api/search

Search places, stops and landmarks.

GET /api/places

List published places with filters.

GET /api/places/[id]

Return place details.

POST /api/assistant

Process text or structured assistant requests.

POST /api/trips/start

Initialize trip state.

POST /api/trips/replan

Recalculate from the user's current position.

POST /api/reports

Submit a correction report.

GET /api/alerts

Retrieve active public service alerts.

GET /api/admin/overview

Return protected administrative metrics.

POST /api/admin/import

Import validated transportation data.

POST /api/admin/publish-graph

Publish a validated graph version.

POST /api/admin/rules

Update routing configuration.

Validate all incoming requests using a schema-validation library such as Zod.

Use consistent response formats.

Example success response:

{
  "success": true,
  "data": {},
  "meta": {
    "requestId": "...",
    "generatedAt": "...",
    "dataVersion": "..."
  }
}

Example error response:

{
  "success": false,
  "error": {
    "code": "NO_VALID_ROUTE",
    "message": "No reliable route was found."
  }
}

Never return raw database errors or secret information.

---

# 23. PERFORMANCE AND EFFICIENCY

Optimize for Vercel's serverless execution model.

Do not assume that application memory is permanent across requests.

Use:

- Versioned graph snapshots.
- Spatial database indexes.
- Efficient graph traversal.
- Cached public place information.
- Cached static transportation data.
- Database connection reuse through supported Supabase clients.
- Pagination.
- Selective database columns.
- Bounded search candidate generation.
- API response compression where appropriate.
- Query timeouts.
- Rate limiting.

Avoid:

- N+1 database queries.
- Fetching every stop for every search.
- Rebuilding the graph on every request.
- Unbounded graph traversal.
- Duplicate API calls.
- Unnecessary AI calls.
- Large JSON responses.
- Blocking operations inside frequently used API endpoints.

The route planner must be optimized for a Bhopal-scale dataset of approximately 500 stops initially, while allowing future expansion.

Measure actual performance.

Do not invent performance benchmarks.

---

# 24. DATA ACCURACY AND TRUST

Data accuracy is more important than algorithm complexity.

Every important transportation record should have:

- Source.
- Verification status.
- Last verified date.
- Active/inactive status.

Possible verification states:

- Official.
- Community verified.
- Manually verified.
- Estimated.
- Unverified.

Never display estimated information as official.

If a bus has no reliable schedule, display an approximate frequency only when supported by data.

If the last bus time is unknown, do not invent one.

If a fare is missing, communicate that it is unavailable or estimated.

Make incorrect information easy to report.

## Accuracy testing

Create a repeatable route-validation dataset.

Use at least 30 real Bhopal origin-destination journeys.

For each journey:

1. Record a locally verified expected route.
2. Run Raasta's route engine.
3. Check whether the correct route appears in the top three.
4. Record missing stops.
5. Record incorrect directions.
6. Record invalid transfers.
7. Record pricing errors.
8. Improve the data or algorithm.
9. Repeat the test.

Calculate:

Top-3 route accuracy =
Journeys where an acceptable route appears in top three
/
Total tested journeys
× 100

Report the actual result.

---

# 25. ERROR HANDLING

Handle all expected failures.

Examples:

- Supabase not configured.
- Database unavailable.
- No route found.
- Origin not resolved.
- Destination not resolved.
- Invalid coordinates.
- Missing GTFS file.
- Invalid route direction.
- Missing fare.
- Routing provider unavailable.
- Gemini quota exceeded.
- Geolocation permission denied.
- GPS signal unavailable.
- Graph snapshot unavailable.
- Unauthorized admin request.
- Expired session.

Provide clear user-facing messages.

Never silently return fake data when an important service fails.

Use structured server logs without logging passwords, API keys or unnecessary location history.

---

# 26. TESTING REQUIREMENTS

Create automated tests.

## Unit tests

Test:

- Distance calculations.
- Nearest-stop selection.
- Fare estimation.
- Feeder candidate selection.
- Route direction.
- Transfer validation.
- Dead-end rejection.
- Duplicate removal.
- Route scoring.
- Journey instruction generation.
- Off-route detection.

## Integration tests

Test:

- Supabase repository operations.
- GTFS imports.
- Graph generation.
- Route planning endpoint.
- AI tool execution.
- User authorization.
- Admin authorization.
- RLS behaviour.

## End-to-end tests

Test:

1. Guest opens Plan.
2. Guest searches a journey.
3. Route results appear.
4. User opens route details.
5. User starts trip.
6. Location progress updates.
7. User changes destination.
8. Route is recalculated.
9. User opens Explore.
10. User selects a place.
11. User plans a journey to that place.
12. User opens Ask.
13. Assistant searches the actual database.
14. Unauthorized user attempts to open Admin.

The existing frontend must remain visually unchanged during these tests.

---

# 27. ENVIRONMENT CONFIGURATION

Create `.env.example`.

Include clearly named placeholders for the required environment variables.

Examples:

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

SUPABASE_SERVICE_ROLE_KEY=

GEMINI_API_KEY=

ROUTING_PROVIDER_URL=

Additional variables should be added only when genuinely required.

Never commit real credentials.

Do not create fake production keys.

Do not expose server-only keys through NEXT_PUBLIC_ variables.

Document which variables are required and which are optional.

---

# 28. IMPLEMENTATION PHASES

Do not implement everything in one uncontrolled change.

Work in structured phases.

## Phase 0 — Codebase audit

- Inspect the entire repository.
- Identify the framework and existing dependencies.
- Inspect the completed frontend.
- Identify existing routes and components.
- Identify current data sources.
- Identify existing APIs.
- Identify missing functionality.
- Identify possible security problems.
- Produce an implementation plan.

Do not modify existing frontend designs.

## Phase 1 — Database foundation

- Design SQL schema.
- Create migrations.
- Configure PostGIS.
- Add indexes.
- Add foreign keys.
- Add RLS.
- Create typed models.
- Create repositories.
- Prepare Supabase setup instructions.

Supabase does not exist yet.

Prepare everything without pretending it has been connected.

## Phase 2 — Transportation data

- Build GTFS importer.
- Validate imported records.
- Add manual metro support.
- Add route directions.
- Add stop aliases.
- Add verification metadata.
- Create initial graph snapshot.

## Phase 3 — Routing engine

Implement:

- Origin and destination resolution.
- Nearby stop discovery.
- Bus and metro graph.
- Walking edges.
- Transfer connections.
- Candidate generation.
- Dead-end rejection.
- Direction validation.
- Dijkstra/A* search.
- Ranking.
- Journey instructions.

Test direct and transfer routes before adding feeder rides.

## Phase 4 — Feeder ride engine

Implement:

- Road distance.
- Configurable fare estimation.
- Nearby hub selection.
- Feeder candidates.
- Dead-end rejection.
- Direct ride comparison.
- Cost and convenience ranking.
- Fare confidence.

Test multiple origins and destinations.

## Phase 5 — Frontend integration

Connect the existing UI to:

- Search endpoints.
- Route results.
- Route details.
- Maps.
- Place details.
- Service alerts.

Preserve the frontend design.

## Phase 6 — Trip tracking

Implement:

- Geolocation.
- Progress tracking.
- Stop detection.
- Off-route detection.
- Missed bus.
- Change destination.
- Add stop.
- Replanning.

## Phase 7 — Explore

Implement:

- Places.
- Categories.
- Filters.
- Place details.
- Photos.
- Verification information.
- Budget planner.
- Plan route integration.

## Phase 8 — AI

Implement:

- Natural language parsing.
- Hindi/Hinglish support.
- Route explanation.
- Place discovery.
- Tool calling.
- Voice support.
- Rate limiting.
- AI fallback.

## Phase 9 — Admin

Implement:

- Overview.
- Stops.
- Routes.
- Places.
- Reports.
- Analytics.
- Rules.
- Graph publishing.

## Phase 10 — Testing and deployment

- Run all tests.
- Verify RLS.
- Verify admin permissions.
- Verify secret isolation.
- Verify production build.
- Configure Vercel.
- Connect Supabase.
- Validate environment variables.
- Test deployed endpoints.

---

# 29. EXPECTED OUTPUT AND DELIVERABLES

Your implementation is not complete merely because the application compiles.

Deliver all of the following.

## A. Working application

- Existing frontend connected to real business logic.
- Real route-search engine.
- Real graph generation.
- Real fare estimation.
- Real feeder-ride estimation.
- Real place discovery.
- Real map geometry where available.
- Trip tracking.
- Replanning.
- AI integration with database-grounded tools.
- Secure admin functionality.

## B. Database deliverables

- SQL migrations.
- Database schema.
- RLS policies.
- Indexes.
- Foreign keys.
- Seed scripts.
- GTFS import scripts.
- Typed database definitions.

## C. Documentation

Create or update:

docs/Database.md

Explain every table and relationship.

docs/Security.md

Explain RLS, roles, server-only credentials and access control.

docs/API.md

Document every API endpoint, input, output and error.

docs/Supabase-Setup.md

Explain how to create a Supabase project, enable PostGIS, apply migrations, configure credentials and seed data.

docs/Routing-Engine.md

Explain the graph, candidate generation, search, transfer logic, feeder rides, ranking and accuracy testing.

docs/Data-Sources.md

Document data origins, attribution, licences and verification status.

## D. Final engineering report

At completion, report:

1. What was already present.
2. What you implemented.
3. What files you created.
4. What existing files you modified.
5. What functionality is working.
6. What tests passed.
7. What tests failed.
8. What remains incomplete.
9. What environment variables are needed.
10. What Supabase setup steps remain.
11. What external services are required.
12. Any known limitations.

Never claim that an external service is configured when it is not.

---

# 30. NON-NEGOTIABLE ENGINEERING RULES

1. Never redesign the completed frontend.
2. Never create a separate backend application.
3. Never expose privileged credentials.
4. Never trust browser-supplied admin roles.
5. Never skip RLS.
6. Never use AI to invent routes.
7. Never claim actual Rapido prices without an authorised live quotation source.
8. Never show fake bus GPS tracking.
9. Never fabricate fares or schedules.
10. Never return an incomplete journey as a valid route.
11. Never ignore route direction.
12. Never generate unlimited feeder-ride combinations.
13. Never persist precise location history without consent.
14. Never hardcode important routing rules in multiple files.
15. Never replace verified data with mock data silently.
16. Never leave important buttons with fake interactions.
17. Never swallow errors.
18. Never introduce unnecessary dependencies.
19. Never compromise existing mobile or desktop layouts.
20. Never mark incomplete functionality as complete.

---

# 31. FINAL INSTRUCTION

Before writing code, inspect the existing Raasta repository thoroughly.

Understand its frontend, current structure, installed dependencies and existing implementations.

Then produce a short technical audit and an ordered implementation plan.

After the audit, implement the application in the phases described above.

Do not stop after producing architecture diagrams or documentation.

Write actual production-quality code suitable for the college-project prototype.

However, do not pretend this is a fully production-hardened commercial transportation platform. Clearly document prototype limitations.

Prioritize correctness, security, data integrity and maintainability over unnecessary complexity.

The most important success criterion is this:

When someone enters an origin and destination, Raasta must intelligently discover practical combinations of walking, city buses, metro and short feeder rides, compare them, explain the journey and help the user follow it.

**Raasta should not merely show people where transportation exists. It should help them understand how to combine the transportation already available to reach their destination more economically and conveniently.**