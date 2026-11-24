# Raasta — Product Specification

> **Document status:** College-project product specification  
> **Initial city:** Bhopal, Madhya Pradesh, India  
> **Product name:** Raasta (रास्ता)  
> **Primary audience:** People who are unfamiliar with local public transport, including students, visitors and residents  
> **Current scope:** Responsive website; mobile-browser and desktop experiences

---

## 1. Product overview

Raasta is a local travel-discovery and multimodal journey-planning website for Bhopal. It helps people understand **how to reach a destination using the transport options that are already available around them**—city buses, metro, walking and short feeder rides.

The problem is not simply that transport services do not exist. Often, people do not know:

- that a bus stop or metro station is within walking distance;
- which bus route serves a useful part of their journey;
- where they can change from one route or transport mode to another;
- whether a short ride to a useful stop or station could make the journey easier;
- how to combine these options instead of taking one expensive direct ride.

For example, a person travelling from Bhanpur to Lake View might not know that they can walk to a nearby stop, take bus 311 to Lalghati, change to another bus towards Kamla Park, and walk the remaining distance. Raasta should discover and explain such practical combinations from its transport data.

### Product promise

**Raasta helps people discover a practical, lower-cost way to reach places by combining local transport options.**

Raasta is not primarily a fare-calculation product, a bus-ticketing app, a ride-booking service or a replacement for Google Maps. Estimated costs can help users compare options, but the central value is discovering and explaining useful transport combinations.

---

## 2. Problem statement

People often choose a direct auto or cab because they do not know how to use the local transport network. Information is fragmented across different services and sources:

- bus apps may show bus information but not a complete journey involving walking, metro and feeder rides;
- map applications may not have complete or sufficiently reliable local bus coverage;
- visitors may not know local stop names, landmarks, gates or transfer points;
- people may not know which transport mode is available near their current location.

This can lead to unnecessarily expensive, inconvenient or confusing journeys.

## 3. Product goal

Build a working Bhopal-focused prototype that:

1. accepts a user's starting point and destination;
2. finds nearby useful bus stops, metro stations and other relevant connection points;
3. discovers direct and multi-leg public-transport journeys from the available route data;
4. considers walking and optional short feeder rides to reach useful stops or stations;
5. explains each journey as clear, ordered steps;
6. shows an estimated journey cost and duration when the required data is available;
7. lets users inspect the route on a map;
8. helps new visitors discover places in Bhopal and plan how to reach them.

### College-project success target

The project has an approximate **80% route-relevance/accuracy target** for its tested journeys. This is a project target, not a claim that all transport data or estimates will always be correct.

A proposed evaluation method is to test around 30 real origin-destination pairs against locally checked journeys. Record whether a useful known journey appears among Raasta's top three suggestions. If 24 of 30 tests include a suitable journey, the prototype reaches the 80% target under that test method.

---

## 4. What Raasta is — and is not

### Raasta is

- A multimodal journey-discovery and planning website.
- A Bhopal-focused local transport information layer.
- A tool for discovering combinations of walking, city buses, metro and short feeder rides.
- A step-by-step journey explainer.
- A local destination-discovery experience connected to route planning.
- A prototype that can show estimated costs and timings with clear uncertainty.

### Raasta is not (in the current project scope)

- A bus-ticket booking or payment platform.
- A Rapido, Uber, Ola or auto-booking service.
- A source of guaranteed live bus locations.
- A guarantee of exact fares, arrival times or ride-hailing quotes.
- A production-grade navigation replacement for Google Maps.
- An AI model that independently invents or decides transport routes.

---

## 5. Target users and access

### 5.1 Public user

The main experience should be usable without requiring an account.

A public/guest user can:
- search for a journey;
- inspect route alternatives and step-by-step details;
- view destinations in Explore;
- ask the Raasta assistant questions;
- open map directions or external map links where provided.

### 5.2 Admin

The admin maintains the information that makes Raasta useful:
- stops and stations;
- routes and ordered stop sequences;
- destination/place information;
- data verification status;
- user-submitted correction reports;
- configurable routing rules and estimates.

### Account approach

The earlier project plan specifies that public route search should not be blocked by login. Login can support saved places, saved trips and synced preferences. The exact authentication provider and whether all save features require an account remain implementation decisions.

---

## 6. Main website navigation

The primary navigation contains **five items in this exact order**:

| Order | Navigation | Hindi label | Purpose |
|---:|---|---|---|
| 1 | **Plan** | योजना | Search for a journey and see recent searches or travel alerts. |
| 2 | **Explore** | खोजें | Discover popular places, attractions, costs, timings and travel information. |
| 3 | **Ask** | पूछें | Ask Raasta questions using text or voice. |
| 4 | **Trips** | यात्राएँ | View active, saved and past journeys. |
| 5 | **Me** | मेरा | Profile, saved items, language, offline data, theme and help settings. |

### Navigation behaviour

**Mobile website**
- Use a sticky top header with the Raasta logo, language control and avatar.
- Use a floating, rounded bottom navigation bar on the main pages.
- Keep Ask visually prominent as the raised centre action with an indigo microphone button.
- Keep the order Plan → Explore → Ask → Trips → Me.
- Move the theme control into Me to avoid overcrowding the mobile header.

**Desktop website**
- Use a sticky top navbar.
- Place the Raasta logo on the left, the five navigation items centrally, and language/theme/account controls on the right.
- Highlight the active navigation item consistently.

**Focused pages**
- Login has no main navigation.
- Route results, Route detail, Live trip and Place detail use a focused header with a back action rather than the main bottom navigation.
- These pages should provide a clear way to return to the previous context.

---

## 7. Website pages and their content

The following pages define the current user-facing product. The mobile and desktop versions are responsive layouts of the same product pages, not separate products.

### 7.1 Landing page

**Purpose:** Explain Raasta quickly and let a visitor start planning.

**Content**
- Bhopal-focused hero image.
- Headline: “Bhopal ghoomo, smartly.”
- Short explanation of finding practical journeys using buses, metro, walking and short rides.
- From and To search fields.
- Find routes call-to-action.
- How it works: enter destination → compare combinations → follow the steps.
- Why Raasta: multimodal combinations, local information, Hindi/voice assistance and verified data.
- Trending places in Bhopal.
- Footer and a clear entry into the planner.

### 7.2 Login

**Purpose:** Let users sign in when they want account-based features.

**Content**
- Welcome back heading.
- Email and password fields.
- Sign-in action.
- Continue as guest action, clearly visible.
- Sign-up link.
- Optional social sign-in only if implemented.

Public route planning must remain accessible without login.

### 7.3 Plan

**Purpose:** Main journey-search page.

**Content**
- From field, including Use my location.
- To field, with text/voice entry.
- Swap origin and destination control.
- Find routes button.
- Useful saved-place shortcuts such as Home, College, Railway Station and Bus Stand (when available).
- Recent searches/trips.
- Relevant local travel alert, if verified.
- Optional trending-place content.

### 7.4 Route results

**Purpose:** Compare the best journey options found by the routing engine.

**Content on each route card**
- Route type/label, such as Cheapest, Easiest or Fastest, when the result supports that distinction.
- Transport-mode sequence (walk, bus, metro, feeder ride).
- Estimated total duration.
- Estimated cost, where enough data exists.
- Number of changes.
- Walking distance.
- A savings comparison only when a reasonable comparison baseline exists.
- Details and Start trip actions.

Show a small map or route preview. Do not show unsupported precision. If a fare, waiting time or ride estimate is uncertain, label it as an estimate.

### 7.5 Route detail

**Purpose:** Explain exactly how to complete a selected journey.

**Content**
- Route map.
- Ordered step timeline.
- Walking distance to the first stop/station.
- Stop/station name and useful landmark hint, when available.
- Bus/metro route identifier and direction.
- Boarding and getting-off points.
- Transfer instructions and interchange walking distance.
- Estimated fare/cost per leg, when available.
- Frequency or timing information only when supported by data.
- Last-service warning only when supported by verified schedule data.
- Share, Start trip and Report wrong information actions.

Illustrative journey:
1. Walk to Girnar Valley stop.
2. Take bus 311 towards Lalghati.
3. Change at Lalghati.
4. Take the connecting bus towards Kamla Park.
5. Walk to Lake View.

Stop names, route numbers, costs and timings in mockups are examples until verified against the project's data.

### 7.6 Live trip

**Purpose:** Help a user follow a selected journey and recover when plans change.

**Planned experience**
- Map with the planned route and the user's location, subject to location permission.
- Highlight the current journey step.
- Show the next action, such as “Get off at Lalghati”.
- Show remaining stops when route sequence data supports it.
- Mark completed steps.
- Offer “I missed it”, “Change plan”, “Add a stop” and “End trip”.
- Replan from the user's current location when the user changes the journey.

**Scope note:** Browser geolocation and step progress can be implemented without live bus GPS. Without an operator-provided real-time feed, Raasta must not claim to know the bus's live position or guarantee arrival countdowns. Live-trip tracking is a planned feature and should be implemented after the basic route planner works.

### 7.7 Explore

**Purpose:** Help residents and visitors discover places in Bhopal.

**Content**
- Place search.
- Categories and filters such as Popular, Lakes, Heritage, Free, Under ₹100, Family and Sunset.
- Destination cards with photos, name, area and useful cost information.
- Curated collections, such as first-timer places or sunset spots.
- Budget-day idea, such as “I have ₹300 and 5 hours”, if the itinerary feature is implemented.
- A Plan route action connected to the journey planner.

### 7.8 Place detail

**Purpose:** Give a visitor practical information before visiting a place.

**Place information may include**
- Name, category and description.
- Photos and image credits/licences.
- Entry fee and activity costs, where verified.
- Opening hours and weekly closing day.
- Approximate visit duration.
- Best season and best time of day.
- Important gate/entrance guidance.
- Viewpoints and practical visitor tips.
- Nearest transport stops/stations.
- Nearby facilities or accessibility notes, only when verified.
- Last verified date and Report wrong information action.
- “How do I get there cheaply?” action to open Plan with the destination filled in.

Every changeable fact—especially prices and opening hours—should carry a verification date or an “unverified/estimated” status.

### 7.9 Ask Raasta

**Purpose:** Provide a conversational text and voice interface to the same product data and functions.

**Example questions**
- “Bhanpur se Lake View kaise jaun?”
- “Van Vihar ka sasta route batao.”
- “Bachchon ke saath ₹300 mein kahan ja sakta hoon?”
- “Lalghati ke liye bus change kahan karna hai?”

**Assistant capabilities**
- Understand a typed or spoken origin/destination.
- Search the project's stops, routes and places.
- Call the route planner.
- Explain a route in plain Hindi, Hinglish or English.
- Show place and route result cards.
- Help the user open a journey or destination page.

**Important rule:** AI may interpret a request and explain tool results. The database and deterministic routing engine decide which routes exist. The assistant must not invent bus numbers, stops, fares, schedules or place facts. If the data is missing, it should say so.

### 7.10 Trips

**Purpose:** Keep the user's journey activity in one place.

**Content**
- Active journey with progress and Resume trip action.
- Saved journeys/routes.
- Past journeys with date and available journey details.
- Repeat trip action.
- Useful empty state that takes the user back to Plan.

### 7.11 Me

**Purpose:** Account and preference settings.

**Content**
- Profile information, if signed in.
- Saved places and saved trips shortcuts.
- Language preference (Hindi/English).
- Offline data controls/status, if implemented.
- Light/dark theme control.
- Help and report a problem.
- Sign-out action.

---

## 8. Core journey-planning behaviour

### 8.1 Inputs

The planner receives:
- origin coordinates or a selected origin;
- destination coordinates or a selected destination;
- optional preferences, such as lower cost, fewer changes or less walking;
- optional departure-time context if schedule data is available.

### 8.2 Transport modes in scope

- Walking.
- City buses.
- Metro, when the relevant service and station data are available.
- Short feeder rides (for example, a short Rapido/auto-style ride) as an estimated access/egress option.

Raasta does not book or dispatch a feeder ride. The user arranges that ride independently.

### 8.3 How a journey is found

The application uses transport data rather than asking an AI model to invent a route.

1. Find stops/stations near the origin and destination.
2. Find the routes that serve the nearby boarding stops.
3. Read each route's ordered stop sequence and direction.
4. Search for direct journeys.
5. Search for useful transfers where two routes share a stop or have a walkable interchange.
6. Consider permitted walking and short feeder-ride access/egress connections.
7. Discard incomplete or impractical journeys.
8. Rank the complete candidates and return a small set of useful alternatives.
9. Convert the selected path into ordered, human-readable instructions.

The initial college-project implementation can focus on direct journeys and one bus/metro change, then extend if the available data and testing justify it.

### 8.4 Feeder-ride handling

A short feeder ride can connect the user to a useful stop or station when walking is impractical. It should not be generated to every stop without limits.

The earlier design discussion proposed configurable safeguards:
- connect only to a limited number of nearby useful stops/hubs;
- set a maximum feeder distance;
- limit the number of feeder legs;
- prefer feeder rides at the beginning or end of a journey;
- avoid suggesting a feeder ride when a nearby walk is practical;
- discard a feeder-plus-transit option when it is clearly worse than a reasonable alternative.

These are proposed routing rules to tune through tests, not fixed real-world guarantees. Any feeder price is an estimate, not a live Rapido quote.

### 8.5 Ranking

The planner can provide options such as:
- Cheapest;
- Easiest / fewer changes or less walking;
- Fastest.

These labels must be based on available journey data and configured ranking rules. If the data does not support a reliable comparison, the UI should not imply certainty.

---

## 9. Data quality and transparency

Data quality is central to the usefulness of Raasta.

Every transport/place record should have an appropriate status, such as:
- Official/operator-provided;
- Community-derived;
- Manually verified;
- Estimated;
- Unverified.

Show “Last verified” information where it helps the user judge reliability.

### Data sources discussed for the project

- A community-maintained India GTFS repository was identified as a possible starting point for Bhopal bus route data. It is not an official Chalo API.
- OpenStreetMap can provide a starting layer for geographic features and stop locations, but coverage needs checking.
- Metro/station information may need to be entered and verified separately.
- Place descriptions, fees, timings, gates and photos should be curated and checked by the project team or supported by appropriately licensed sources.

Before importing or redistributing any third-party dataset, check its licence and terms. Do not assume that public visibility means unrestricted reuse.

### Reporting

Users should be able to report:
- incorrect stop or station information;
- a wrong route/stop sequence;
- incorrect place information;
- outdated costs or timings;
- a missing or unusable connection.

Reports should enter an admin review process rather than changing trusted data automatically.

---

## 10. Admin area

The admin area is separate from the five public navigation tabs. It is for the project team to maintain data.

| Admin section | Information shown | Main actions |
|---|---|---|
| Overview | Search activity, no-route searches, pending reports and data verification status | Review project health; publish updated routing data |
| Stops | Stop name, Hindi name, coordinates, landmark hint, hub status and verification status | Add, edit, merge, import and verify |
| Routes | Route name/number, mode, direction and ordered stops | Add/edit route, update stop order, enable/disable |
| Places | Place details, photos, costs, timings, tips and verification date | Draft, publish, update and re-verify |
| Reports | User-submitted corrections and their status | Review, approve, reject or request field verification |
| Analytics | Common searches, no-route queries and basic assistant usage | Filter and export |
| Rules | Configurable walking/feeder limits and route-ranking settings | Update and test routing settings |

For the college prototype, this can be a simple protected admin area. It does not need to become a complex multi-tenant dashboard.

---

## 11. Visual design system

### Brand personality
Premium, modern, technology-focused, approachable and locally useful.

### Colour palette

| Colour | Hex | Usage |
|---|---|---|
| Midnight Navy | `#171B35` | Headings, navigation and dark surfaces |
| Electric Indigo | `#635BDB` | Primary actions, active states and highlights |
| Soft Lavender | `#E9E7FF` | Selected cards and active backgrounds |
| Cloud White | `#F8F9FC` | Light page background |
| Slate Grey | `#73778C` | Secondary text and inactive controls |

Additional theme values used in the design exploration:
- Main CTA gradient: `#635BDB` to `#8A63F0`.
- Dark background: `#0E1126`.
- Dark elevated surface: `#1F2447`.
- Dark secondary text: `#A3A7BD`.
- Semantic status colours: success `#2FBF71`, warning `#F5A524`, error `#E5484D`.

Green is a semantic status/savings colour, not the brand's primary colour.

### Typography and shapes
- Typeface: Plus Jakarta Sans.
- Rounded cards: approximately 24–28px radius.
- Pill-shaped buttons and chips.
- Inputs approximately 20px radius.
- Rounded image corners and circular icon controls.
- Generous spacing and soft shadows in light theme.
- Subtle indigo glow in dark theme.
- Avoid sharp, rigid rectangular visual styling.

### Responsive website requirements
- Design both mobile-browser and desktop-browser layouts.
- Mobile: single-column content, sticky header and floating bottom navigation on main pages.
- Desktop: centred content container and a top navbar; use split panel/map layouts where useful.
- Do not render a phone mockup, phone status bar, battery, notch, home indicator or browser address bar as part of the page design.

---

## 12. Accessibility and usability principles

- Keep route instructions short, ordered and readable.
- Do not rely on colour alone to communicate status.
- Make boarding, transfer and getting-off instructions visually distinct.
- Provide clear loading, no-results and data-unavailable states.
- Ask permission before using the user's location or microphone.
- Provide a typed alternative to voice input.
- Make estimated and unverified information visibly different from verified information.
- Keep guest journey search available without a forced sign-in.

---

## 13. Delivery scope and staged roadmap

### Initial prototype
- Responsive website and five-item navigation.
- Plan search form.
- Bhopal stops/routes data import and cleanup.
- Direct and one-transfer route discovery.
- Walking access/egress connections.
- Route results and step-by-step details.
- Basic map display.
- Explore with a small curated set of places.
- Basic admin data maintenance.
- Manual testing against real journeys.

### Next iteration
- Short feeder-ride options with clearly labelled estimates.
- More robust ranking and duplicate-result filtering.
- Reports and data-verification workflow.
- Ask Raasta text assistant grounded in project data.
- Trips and saved items.

### Later enhancements
- Voice input and spoken responses.
- Live-trip step tracking and re-planning.
- Offline route/place data.
- Better service alerts and schedule support.
- Additional cities, only after the Bhopal data and workflow are validated.

This roadmap is a suggested implementation order based on the discussions; it is not a claim that these features are already built.

---

## 14. Product principles

1. **Useful combinations first:** the main job is to reveal a practical way to travel, not merely show a map.
2. **Data before AI:** route existence and route sequence come from structured transport data and the routing engine.
3. **Explain every transfer:** users should know where to board, where to get off and where to change.
4. **Be honest about uncertainty:** estimated costs and timings must not look like guaranteed quotes.
5. **Guest-first access:** a visitor should be able to plan a journey immediately.
6. **Local context matters:** landmark hints, gates and Hindi/Hinglish support can make directions easier to follow.
7. **Verify and improve:** user reports and field checks should improve the dataset over time.
