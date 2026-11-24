# Raasta — Technical Architecture

> **Document status:** Initial architecture for the college-project prototype  
> **Product:** Raasta (रास्ता)  
> **Initial geography:** Bhopal, Madhya Pradesh, India  
> **Primary web stack:** Next.js App Router + TypeScript  
> **Database direction:** PostgreSQL + PostGIS through Supabase  
> **Architecture style:** Modular monolith

---

## 1. Architecture goals

The architecture must support Raasta's central workflow:

1. Receive an origin and destination from the website.
2. find nearby useful transport stops/stations;
3. discover journeys across bus, metro, walking and permitted short feeder rides;
4. rank complete journey candidates;
5. return structured steps, estimates and map geometry;
6. let the UI display the journey clearly.

The architecture should be understandable and maintainable by a student project team. The first version should avoid unnecessary microservices and avoid making an AI model responsible for deterministic route decisions.

### Core rule

**The routing engine and structured data decide which journey is possible. AI may interpret the user's request and explain the engine's results, but it must not invent routes.**

---

## 2. High-level architecture

```text
┌──────────────────────────────────────────────────────────────┐
│                    User's browser                            │
│                                                              │
│  Responsive Next.js website                                  │
│  Plan | Explore | Ask | Trips | Me                            │
│  Route results | Route detail | Live trip | Place detail      │
│  Map UI | Location permission | Voice/text input              │
└──────────────────────────────┬───────────────────────────────┘
                               │ HTTPS
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                 Next.js application                           │
│                                                              │
│  App Router pages and layouts                                 │
│  Route handlers / server actions                              │
│                                                              │
│  ┌──────────────────┐  ┌───────────────────────────────────┐  │
│  │ Product services │  │ Routing domain                    │  │
│  │                  │  │                                   │  │
│  │ Places           │  │ Stop lookup                       │  │
│  │ Trips/saved data │  │ Candidate generation              │  │
│  │ Reports          │  │ Transfer discovery                │  │
│  │ Admin            │  │ Walking/feeder connections        │  │
│  │ AI orchestration │  │ Ranking and step generation       │  │
│  └──────────────────┘  └───────────────────────────────────┘  │
└───────────────┬──────────────────────────┬─────────────────────┘
                │                          │
                ▼                          ▼
┌──────────────────────────────┐  ┌─────────────────────────────┐
│ Supabase PostgreSQL          │  │ Published routing dataset   │
│ + PostGIS                    │  │ graph.json / equivalent     │
│                              │  │                             │
│ Stops, routes, route_stops   │  │ Loaded/cached by the        │
│ Places, photos, reports      │  │ routing module at runtime   │
│ Users/saved data as needed   │  │                             │
└──────────────────────────────┘  └─────────────────────────────┘

External/optional services:
- Map tiles and geocoding provider
- Road/walking geometry provider
- Gemini API for natural-language/voice assistant features
```

The diagram describes the intended logical boundaries. It does not mean every optional external service must be connected in the first milestone.

---

## 3. Selected technology direction

| Layer | Selected direction | Responsibility |
|---|---|---|
| Frontend | Next.js App Router | Responsive website pages and layouts |
| Language | TypeScript | Shared types and application logic |
| Backend | Next.js Route Handlers / server-side modules | API endpoints and business services |
| Database | PostgreSQL on Supabase | Persistent project data |
| Geospatial database features | PostGIS | Nearby-stop and geographic queries |
| Routing | TypeScript routing module | Generate and rank multimodal journey candidates |
| Routing runtime data | Generated in-memory graph/dataset | Avoid repeated database reads for every graph step |
| Map display | Map component behind a provider-neutral interface | Render stops, routes and user location |
| AI | Gemini API, optional and server-side | Interpret natural-language/voice requests and explain tool results |
| Hosting direction | Vercel + Supabase | Convenient prototype deployment |

### Decisions that are not yet locked

The earlier discussions considered Leaflet and MapLibre for map rendering, and OSRM/OpenRouteService for road geometry. The exact provider has not been selected in the source discussion. Keep these behind interfaces so the project can choose after a small technical test.

Authentication details, ORM/query library, validation library, test framework and final deployment settings also remain to be selected.

---

## 4. Suggested repository structure

The following is a proposed structure based on the selected Next.js + TypeScript direction. It is a starting point, not a claim that these files already exist.

```text
raasta/
├── frontend/                         # Next.js website application
│   ├── public/                       # Static images, icons and assets
│   ├── src/
│   │   ├── app/                      # Next.js App Router
│   │   │   ├── (marketing)/
│   │   │   │   └── page.tsx          # Landing page
│   │   │   ├── (main)/
│   │   │   │   ├── plan/
│   │   │   │   ├── explore/
│   │   │   │   ├── ask/
│   │   │   │   ├── trips/
│   │   │   │   └── me/
│   │   │   ├── login/
│   │   │   ├── results/
│   │   │   ├── route/
│   │   │   ├── live-trip/
│   │   │   ├── places/
│   │   │   ├── admin/
│   │   │   └── api/
│   │   │       ├── plan/
│   │   │       ├── places/
│   │   │       ├── reports/
│   │   │       └── assistant/
│   │   ├── components/
│   │   │   ├── shared/               # Header, navigation, buttons, cards
│   │   │   ├── map/                  # Map, markers, route overlays
│   │   │   ├── planner/              # Search form and route cards
│   │   │   ├── explore/              # Place cards and filters
│   │   │   ├── assistant/            # Chat and voice controls
│   │   │   └── admin/                # Admin tables and forms
│   │   ├── features/
│   │   │   ├── routing/
│   │   │   ├── places/
│   │   │   ├── trips/
│   │   │   ├── reports/
│   │   │   └── assistant/
│   │   ├── lib/
│   │   │   ├── db/                   # Database client and queries
│   │   │   ├── auth/                 # Authentication helpers
│   │   │   ├── geo/                  # Distance and coordinate helpers
│   │   │   ├── maps/                 # Map-provider adapter
│   │   │   └── validation/           # Request validation
│   │   └── types/                    # Shared TypeScript types
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.ts
│
├── data/                             # Source data and local fixtures
│   ├── gtfs/                         # Imported GTFS source files
│   ├── manual/                       # Manually verified metro/place data
│   └── samples/                      # Test journeys and sample fixtures
│
├── scripts/                          # Data import/build utilities
│   ├── import-gtfs.ts
│   ├── validate-transit-data.ts
│   └── build-routing-data.ts
│
├── docs/
│   ├── Product.md
│   ├── Architecture.md
│   ├── Design.md                     # To be added/maintained
│   ├── Data-Sources.md               # To be added/maintained
│   └── Development-Rules.md          # To be added/maintained
│
├── .env.example
├── .gitignore
└── README.md
```

### Structure notes

- `frontend/` contains the Next.js application. Keeping it in a folder leaves room for future tooling without requiring it now.
- `features/` groups product/domain logic so page components do not contain routing algorithms or database rules.
- `app/api/` contains HTTP entry points; the actual business logic should live in feature/service modules.
- `data/` contains source files and test fixtures. Do not commit secrets or datasets whose licence does not permit redistribution.
- `scripts/` handles imports, validation and generation of routing data.
- `docs/` contains the product and engineering decisions.

If the team prefers a simpler repository, the `frontend/` directory can be removed and the Next.js project can live at the repository root. That is a repository organisation choice, not an architectural requirement.

---

## 5. Application modules

### 5.1 Planner module

Responsibilities:
- accept origin/destination input;
- resolve typed place/stop names to coordinates or known records;
- request a route search;
- return route alternatives and explanatory steps.

### 5.2 Routing module

Suggested internal files:

```text
features/routing/
├── index.ts
├── types.ts
├── stop-lookup.ts
├── graph-builder.ts
├── candidate-generator.ts
├── transfer-finder.ts
├── feeder-options.ts
├── ranking.ts
├── instructions.ts
└── route-service.ts
```

Responsibilities:
- load or receive the published transit dataset;
- find stops near the origin/destination;
- follow route stop sequences in the correct direction;
- discover direct and transfer journeys;
- add permitted walking connections;
- optionally add short feeder-ride access/egress candidates;
- reject incomplete or impractical candidates;
- rank complete journeys;
- return structured legs and user-readable instructions.

Do not put all this logic directly inside a Next.js page or API route.

### 5.3 Explore/places module

Responsibilities:
- search and filter places;
- retrieve place details;
- provide categories, tags, photos and practical visitor information;
- link a selected place to the route planner.

### 5.4 Trips module

Responsibilities:
- represent a selected or active journey;
- track completed steps in the browser;
- store saved journeys when account functionality is enabled;
- request a new plan when the user changes destination or asks to replan.

### 5.5 Assistant module

Responsibilities:
- accept text input and, when implemented, voice-transcribed input;
- extract intent and entities such as origin, destination, category or budget;
- call approved application functions;
- present tool results in natural language.

The assistant should not directly query arbitrary database tables or calculate a route from model memory. Expose narrow tools such as `searchPlaces`, `getPlaceDetails` and `planRoute`.

### 5.6 Admin module

Responsibilities:
- maintain stops, routes, route sequences and places;
- review user reports;
- view basic search/no-result analytics;
- update routing configuration;
- trigger or request a new routing-data build.

---

## 6. Routing data model

The initial relational model should represent the transport network clearly.

### Core tables

#### `stops`

Stores bus stops, metro stations and other supported boarding/alighting points.

Suggested fields:
- `id`
- `name`
- `name_hi`
- `stop_code` (nullable)
- `stop_type`
- `landmark_hint`
- `latitude`
- `longitude`
- `geom` (PostGIS geography/geometry point)
- `is_hub`
- `data_source`
- `verification_status`
- `last_verified_at`

#### `routes`

Stores a service/route identity.

Suggested fields:
- `id`
- `source_route_id`
- `short_name`
- `long_name`
- `mode` (`bus`, `metro`)
- `operator_name` (nullable)
- `data_source`
- `verification_status`
- `is_active`

#### `route_directions`

Represents a direction or pattern of a route, because the same route can travel in opposite directions or have different stop sequences.

Suggested fields:
- `id`
- `route_id`
- `direction_name`
- `direction_code` (nullable)
- `headsign` (nullable)

#### `route_stops`

Stores the ordered stops for each direction.

Suggested fields:
- `id`
- `route_direction_id`
- `stop_id`
- `stop_sequence`
- `arrival_time` (nullable)
- `departure_time` (nullable)
- `source_trip_id` (nullable)

The ordering is essential. A journey search must not treat a route as an unordered collection of stops.

#### `transfers`

Stores known or precomputed connections between different stops/stations.

Suggested fields:
- `id`
- `from_stop_id`
- `to_stop_id`
- `walk_distance_m`
- `estimated_walk_minutes`
- `verification_status`

#### `fare_rules` / `fare_estimates`

Stores available fare information or project estimates. Exact fare modelling is not the core product objective. Keep estimates explicitly labelled and avoid implying that incomplete fare data is authoritative.

Suggested fields:
- `id`
- `mode`
- `route_id` (nullable)
- `from_km` (nullable)
- `to_km` (nullable)
- `amount`
- `is_estimate`
- `source`
- `last_verified_at`

### Explore tables

#### `places`
- `id`
- `name`
- `name_hi`
- `category`
- `description`
- `latitude`
- `longitude`
- `entry_fee_adult` (nullable)
- `entry_fee_child` (nullable)
- `timings` (nullable)
- `closed_day` (nullable)
- `time_needed_minutes` (nullable)
- `best_season` (nullable)
- `best_time_of_day` (nullable)
- `best_gate` (nullable)
- `view_tips` (nullable)
- `nearest_stop_id` (nullable)
- `tags`
- `verification_status`
- `last_verified_at`

#### `place_photos`
- `id`
- `place_id`
- `image_url`
- `credit`
- `licence`
- `alt_text`

#### `place_tips`
- `id`
- `place_id`
- `text`
- `status`
- `created_at`

### Reports and basic analytics

#### `reports`
- `id`
- `report_type`
- `reference_type`
- `reference_id`
- `description`
- `status`
- `created_at`
- `reviewed_at` (nullable)

#### `search_logs`
- `id`
- `origin_reference` / coordinates
- `destination_reference` / coordinates
- `route_found`
- `created_at`

Store only the minimum information needed for project analytics. Define retention and privacy rules before storing identifiable location histories.

---

## 7. GTFS import and routing-data publishing

### Import flow

```text
GTFS ZIP / manual source data
          │
          ▼
   Import and parse script
          │
          ▼
  Validate and normalize data
          │
          ▼
   PostgreSQL + PostGIS
          │
          ▼
   Build routing dataset
          │
          ▼
  Validate graph and sample trips
          │
          ▼
  Publish graph.json (or equivalent)
          │
          ▼
  Routing module loads published data
```

### GTFS files relevant to the initial import

- `agency.txt`
- `routes.txt`
- `stops.txt`
- `trips.txt`
- `stop_times.txt`
- `calendar.txt` and/or `calendar_dates.txt`
- `shapes.txt` when present

The importer should preserve source identifiers and route direction/trip information. It should not silently treat every feed record as verified.

### Data validation

Before publishing:
- check duplicate or missing stop identifiers;
- check invalid coordinates;
- check route references to missing stops;
- check stop sequence ordering;
- separate directions/patterns;
- identify routes with incomplete timetable data;
- record source and verification status;
- run known sample journey tests.

### Published graph strategy

The earlier design discussion proposed generating a compact routing dataset from the database and loading it into memory, rather than querying the database for every edge during every journey search.

For the current prototype scale, this is a reasonable implementation direction. The exact file format (`graph.json` or another serialized structure) can be chosen during implementation.

An admin publish action or controlled build script should regenerate the routing dataset after relevant data changes. The runtime must know which dataset version it has loaded.

---

## 8. Journey-search flow

### Request flow

```text
Browser
  │
  │ POST /api/plan
  │ { origin, destination, preferences }
  ▼
Request validation
  │
  ▼
Resolve origin and destination
  │
  ▼
Find nearby stops/stations (PostGIS or in-memory index)
  │
  ▼
Generate start/end access options
  │
  ├── Walk to nearby stop/station
  └── Optional estimated short feeder ride to selected useful hubs
  │
  ▼
Search transit network
  │
  ├── Direct route candidates
  ├── One-transfer candidates
  └── Additional transfers only if later enabled
  │
  ▼
Add destination access/egress
  │
  ▼
Validate and filter complete journeys
  │
  ▼
Rank candidates
  │
  ▼
Generate structured steps and map geometry
  │
  ▼
Return route alternatives to the website
```

### Search approach

The project discussion established a route-sequence search:
- identify routes serving each nearby boarding stop;
- follow only stops after the boarding stop in the selected direction;
- find destination-area stops;
- identify transfer points served by another route;
- follow the second route's remaining stop sequence;
- accept only journeys that reach a destination-area stop.

This can first be implemented as a direct + one-transfer search. A graph-based implementation can be introduced/refined as the route network grows. The exact algorithm implementation is not yet locked; the essential requirement is direction-aware search over ordered route-stop data.

### Walking connections

Use coordinates and a geographic distance calculation to identify nearby stops/stations. PostGIS can perform the nearby-stop query. The walking threshold should be configurable and tested rather than treated as a universal fixed value.

### Feeder ride candidates

Feeder rides are optional estimated access/egress legs, not booked rides.

The earlier design discussion proposed:
- only a limited number of nearby useful hub/stop candidates;
- a configurable maximum distance;
- limits on the number and position of feeder legs;
- avoiding a feeder ride when walking to a nearby stop is reasonable;
- rejecting a feeder combination when it is clearly inferior to another complete journey.

The estimate formula and limits must be configurable and validated with local observations. Do not describe the result as a live Rapido price.

### Ranking and result types

The product intends to show options such as Cheapest, Easiest and Fastest. The routing service should return the underlying metrics so the UI can label results honestly.

Potential metrics:
- estimated cost;
- estimated duration;
- walking distance;
- number of transfers;
- number of transport legs;
- data confidence/quality.

The exact scoring weights are tuning parameters and have not been finalized. Keep ranking logic isolated in its own module.

---

## 9. API boundaries

Initial API route suggestions:

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/plan` | POST | Generate journey alternatives |
| `/api/places` | GET | Search/filter Explore places |
| `/api/places/[id]` | GET | Retrieve one place |
| `/api/reports` | POST | Submit a correction report |
| `/api/assistant` | POST | Process an assistant message and invoke approved tools |
| `/api/trips` | GET/POST | Retrieve or save trips, if account persistence is enabled |

These are proposed endpoint names, not existing endpoints.

### Example planner request

```json
{
  "origin": {
    "latitude": 23.27,
    "longitude": 77.40,
    "label": "Bhanpur"
  },
  "destination": {
    "latitude": 23.25,
    "longitude": 77.39,
    "label": "Lake View"
  },
  "preferences": {
    "priority": "balanced",
    "maxTransfers": 1,
    "allowFeederRide": true
  }
}
```

Coordinates and labels above are illustrative only.

### Example planner response shape

```json
{
  "routes": [
    {
      "id": "candidate-1",
      "label": "Cheapest",
      "estimatedDurationMinutes": 52,
      "estimatedCost": {
        "amount": 50,
        "currency": "INR",
        "isEstimate": true
      },
      "transferCount": 1,
      "legs": [
        {
          "mode": "walk",
          "from": "Origin",
          "to": "Girnar Valley",
          "distanceMeters": 200
        },
        {
          "mode": "bus",
          "routeName": "311",
          "from": "Girnar Valley",
          "to": "Lalghati"
        },
        {
          "mode": "bus",
          "routeName": "Example connecting route",
          "from": "Lalghati",
          "to": "Kamla Park"
        },
        {
          "mode": "walk",
          "from": "Kamla Park",
          "to": "Lake View",
          "distanceMeters": 300
        }
      ],
      "dataQuality": "estimated"
    }
  ]
}
```

The response is a contract example only. The real schema should be refined after the first route-engine implementation and actual dataset inspection.

---

## 10. Maps and directions

The map is a visual and guidance layer. It does not decide which bus/metro combination is valid.

### Map responsibilities
- display origin and destination;
- display nearby stops/stations;
- draw the selected journey;
- distinguish walking, bus, metro and feeder legs;
- show the user's current location after permission;
- show transfer points and boarding/alighting points.

### Provider boundary

The map provider has not been finalized. Keep a provider-neutral interface for:
- map rendering;
- markers;
- polylines;
- map camera movement;
- optional geocoding;
- optional road/walking route geometry.

Leaflet and MapLibre were both discussed as possible map-rendering choices. OSRM and OpenRouteService were discussed as possible road-geometry services. Select after checking coverage, terms, usage limits and implementation effort.

Do not mix data from providers in ways that violate their licence or display requirements.

### Start Trip and re-planning

A later live-trip implementation can use browser geolocation:
- request permission;
- watch the user's location while the trip is active;
- compare location with the current planned step;
- update progress when the user reaches a relevant stop/waypoint;
- offer re-planning from the current location after a deviation or user-requested change.

This is step tracking, not guaranteed bus tracking. Without a real-time operator feed, do not display a live bus marker or precise bus arrival countdown.

---

## 11. AI assistant architecture

AI is optional to the core route engine. The basic planner must work even if the AI provider is unavailable.

### Safe request flow

```text
User text / voice
       │
       ▼
Speech-to-text (if voice is enabled)
       │
       ▼
Server-side assistant endpoint
       │
       ▼
LLM extracts intent and entities
       │
       ▼
Approved application tools
       ├── searchPlaces(...)
       ├── getPlaceDetails(...)
       └── planRoute(...)
       │
       ▼
Structured tool results from Raasta
       │
       ▼
LLM explains the results
       │
       ▼
UI displays answer + source/result cards
```

### Guardrails
- Keep API keys on the server.
- The model can call only approved tools.
- Route results must come from the routing service.
- Place facts and prices must come from the database.
- Include verification/estimate status in tool results.
- If information is absent, the assistant must say it does not have that information.
- Add rate limits and caching if an external AI API is enabled.
- The app's route search must continue to work without AI.

Gemini was discussed as the likely AI provider, but the exact model, API configuration, quota and voice implementation are not finalized.

---

## 12. Authentication and permissions

The current product discussion defines two initial user types:
1. Public user/guest.
2. Admin.

Public users should be able to plan journeys without signing in.

Admin routes and data-editing operations must be protected. Do not rely only on hiding admin links in the UI; enforce access on the server and in database policies.

If saved trips and preferences are persisted across devices, add a registered-user flow when needed. That role was discussed as a later extension rather than a requirement for basic public route search.

---

## 13. Security, privacy and reliability

- Store secrets in environment variables; never expose server API keys in browser bundles.
- Validate all incoming API data.
- Protect admin actions on the server.
- Configure Supabase Row Level Security for tables exposed to client-side access.
- Do not expose private user trip histories to other users.
- Request location and microphone permission only when the related feature is used.
- Avoid retaining precise location histories unless there is a clear project need and the user has been informed.
- Apply rate limits to public APIs and AI endpoints.
- Handle missing or stale routing data gracefully.
- Show an unavailable/uncertain state rather than fabricating a route.
- Keep a known-good published routing dataset available if a new import fails validation.

---

## 14. Testing and validation

### Routing tests
Create known origin-destination test cases and check:
- nearby stop discovery;
- correct route direction;
- correct stop ordering;
- valid transfer points;
- destination reachability;
- walking distance;
- feeder-ride candidate filtering;
- duplicate candidate removal;
- result ranking;
- generated step instructions.

### Project-level accuracy check
Use approximately 30 locally checked Bhopal journeys. Record:
- whether a valid journey is found;
- whether a useful journey appears in the top three;
- incorrect/missing stops;
- incorrect route direction or transfer;
- missing data versus algorithm failure.

The 80% figure should be reported with the test-set size and definition of a successful result.

### UI tests
Check mobile-browser and desktop layouts, guest access, keyboard navigation, location-permission denial, empty results, stale data and network/API failure states.

---

## 15. Suggested implementation sequence

1. Create the Next.js + TypeScript project and shared responsive layout.
2. Set up Supabase PostgreSQL and PostGIS.
3. Inspect and import the permitted Bhopal GTFS source data.
4. Add data validation and manual corrections.
5. Build stop lookup and direction-aware direct/one-transfer search.
6. Return structured journey legs from `/api/plan`.
7. Build Plan, Results and Route detail pages.
8. Add map rendering through the chosen map provider.
9. Add Explore places and place-detail pages.
10. Add feeder-ride estimates and ranking rules.
11. Build the basic admin data-maintenance area.
12. Add Ask Raasta using server-side tools.
13. Add Trips persistence and live-trip step tracking.
14. Test the 30-trip set and tune data/rules.

The order can change with team capacity, but the route engine and transport data should be validated before investing heavily in AI or live-trip polish.

---

## 16. Open technical decisions

These items were not conclusively selected in the project discussion and should be decided before implementation depends on them.

| Decision | Options already discussed / current status |
|---|---|
| Map renderer | Leaflet or MapLibre; not finalized |
| Road/walking geometry | OSRM or OpenRouteService; not finalized |
| AI provider/model | Gemini discussed; exact model and voice approach not finalized |
| Authentication | Public guest + protected admin required; provider not finalized |
| Database access layer | Supabase client/direct SQL or an ORM; not finalized |
| Routing serialization | `graph.json` was proposed; exact format not finalized |
| Fare and feeder estimates | Must be sourced/calibrated; formulas and values not finalized |
| Live transit data | No confirmed Bhopal live vehicle feed in the current project notes |
| Metro data | Needs current local verification and structured import |
| Deployment configuration | Vercel + Supabase proposed; final environment and limits to be checked |

Do not silently treat an open decision as a confirmed technology choice.
