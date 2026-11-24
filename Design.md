# Raasta — Master Design System (Design.md)

> **Document Status:** Authoritative Design Contract extracted directly from Stitch visual design references  
> **Product:** Raasta (रास्ता) — Bhopal Smart Transportation & Travel Discovery Platform  
> **Target Platforms:** Mobile Web (320px–480px), Tablet (768px–1024px), Desktop & Widescreen (1280px–2560px)  
> **Typography:** Plus Jakarta Sans  
> **Iconography:** Lucide Icons & Material Symbols Outlined compatible  

---

## 1. Visual Theme & Personality

Raasta combines a high-glanceability, commuter-first public transit utility with an inviting travel discovery portal tailored specifically for Bhopal, Madhya Pradesh.

- **Atmosphere:** Modern, clean, and tactile. Built on fluid glassmorphism (`backdrop-blur-xl`), soft floating container elevations, rounded bento grids, and distinctive Electric Indigo / Purple transit gradients.
- **Dual-Theme Paradigm:**
  - **Light Mode (Primary for Mobile Transit):** Clean, crisp, high-contrast surfaces (`#fbf8ff`) with deep navy text (`#161a33`) ensuring effortless outdoor sunlight legibility at bus stops and metro stations.
  - **Dark Mode (Primary for Desktop Portals):** Immersive, high-contrast deep navy canvas (`#0e1126` / `#090c21`) with luminous lavender/indigo highlights (`#c4c0ff`, `#635bdb`), reducing visual fatigue for wide-screen itinerary planning and route inspection.

---

## 2. Color Token System

Extracted directly from Stitch source code and specifications:

### 2.1 Core Brand & Semantic Colors

| Token Name | Hex Code | Purpose & Semantic Role |
|:---|:---:|:---|
| **Primary Brand** | `#4a40c1` | Core brand identity, primary CTA buttons, active mobile navigation states |
| **Primary Container** | `#635bdb` | Vibrant hero gradients, bento header cards, high-emphasis highlights |
| **Secondary Accent** | `#683ecc` | Companion gradient tone, secondary badge backgrounds, bus route badges |
| **Tertiary Accent** | `#8a63f0` | Gradient termination, interactive focus states, icon accents |
| **Success / Live Transit** | `#2fbf71` | Real-time transit indicators, live GPS pulse, on-time arrivals, fare savings |
| **Warning / Moderate** | `#f5a524` | Moderate delays, high-crowding warnings, transfer advisory |
| **Disruption / Error** | `#e5484d` / `#ba1a1a` | Route disruptions, cancelled trips, validation error messages |

---

### 2.2 Light Mode Palette (Mobile & Light Desktop)

| Token Name | Hex Code | Role in Light Theme |
|:---|:---:|:---|
| `surface` | `#fbf8ff` | Primary viewport & page background |
| `surface-container-low` | `#ffffff` | Floating card background, search inputs, modal bodies |
| `surface-container-high` | `#e6e6ff` | Selected route cards, elevated pill chips, subtle badges |
| `surface-container-highest` | `#dcdcfa` | Input borders, card stroke outlines, dividers |
| `on-surface` | `#161a33` | Primary headings, station names, high-contrast body copy |
| `on-surface-variant` | `#474554` | Secondary descriptions, timestamps, transfer steps, muted subtext |
| `outline` | `#777585` | Subtle dividers, borders, inactive tab icons |
| `outline-variant` | `#e2e0ed` | Inactive card borders, timeline connector lines |

---

### 2.3 Dark Mode Palette (Desktop & Dark Mode)

| Token Name | Hex Code | Role in Dark Theme |
|:---|:---:|:---|
| `surface-lowest` | `#090c21` | Deepest background canvas, recessed map frames |
| `surface` | `#0e1126` | Primary page background, desktop canvas |
| `surface-container-low` | `#171a2f` | Recessed container panels, sidebar backgrounds |
| `surface-container` | `#1b1e34` | Primary card background, bento container panels |
| `surface-container-high` | `#26283f` | Elevated modals, search panels, active row highlights |
| `surface-container-highest` | `#30334a` | Elevated dropdowns, active chip fills, subtle borders |
| `primary` (Luminous) | `#c4c0ff` | Glowing primary text buttons, active desktop navigation indicators |
| `on-surface` | `#dfe0fe` | Crisp high-contrast headings and primary typography |
| `on-surface-variant` | `#c8c4d6` | Secondary body text, timestamps, route metadata |
| `outline` | `#918f9f` | Panel borders, card dividers |
| `outline-variant` | `#474554` | Muted gridlines, inactive icon strokes |

---

## 3. Typography Hierarchy

- **Primary Typeface:** `Plus Jakarta Sans`
- **Fallback Stack:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`

| Scale Token | Font Size | Line Height | Weight | Letter Spacing | Applied Usage |
|:---|:---:|:---:|:---:|:---:|:---|
| `headline-xl` | 32px (2rem) | 40px (2.5rem) | 800 ExtraBold | -0.03em | Page hero titles, major marketing headings |
| `headline-lg` | 26px (1.625rem) | 32px (2rem) | 700 Bold | -0.02em | Section titles, bento card headers |
| `headline-md` | 20px (1.25rem) | 26px (1.625rem) | 700 Bold | -0.01em | Destination titles, route numbers, card titles |
| `headline-sm` | 18px (1.125rem) | 24px (1.5rem) | 600 SemiBold | 0.0em | Modal headers, group subheaders, drawer titles |
| `body-lg` | 16px (1rem) | 24px (1.5rem) | 500 Medium | 0.0em | Prominent descriptions, hero lead text |
| `body-md` | 14px (0.875rem) | 20px (1.25rem) | 400 Regular / 500 Medium | 0.0em | Primary content, instructions, transit steps |
| `body-sm` | 13px (0.8125rem) | 18px (1.125rem) | 400 Regular | 0.0em | Station hints, timestamps, fare breakdown items |
| `label-lg` | 14px (0.875rem) | 20px (1.25rem) | 600 SemiBold | +0.01em | Primary button text, active tab labels |
| `label-md` | 12px (0.75rem) | 16px (1rem) | 600 SemiBold | +0.02em | Badges, filter chips, arrival countdown pills |
| `label-sm` | 11px (0.6875rem) | 14px (0.875rem) | 700 Bold | +0.04em | Live pulse badges, micro tags, bottom nav labels |

---

## 4. Layout Architecture & Geometry

### 4.1 Viewport Breakpoints & Constraints
- **Mobile Container (Mobile Web):** `max-w-[480px]` centered (`mx-auto`), padded for mobile viewport.
- **Tablet / Responsive Medium:** 768px – 1024px, 2-column bento grids.
- **Desktop & Widescreen:** `max-w-7xl` (1280px) or full-width panoramic dashboard layout with persistent left navigation or sticky top bar.

### 4.2 Spacing & Margins
- **Safe Areas:** `.pt-safe` and `.pb-safe` (or `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`) to prevent collisions with device notches, status bars, and floating navigation bars.
- **Page Padding:** Mobile `px-4` (16px), Desktop `px-8` to `px-12` (32px–48px).
- **Element Spacing:** `gap-3` (12px), `gap-4` (16px), `gap-6` (24px).

### 4.3 Corner Radii Tokens
- **Bento & Feature Cards:** `rounded-[26px]` to `rounded-[28px]`
- **Interactive Tiles, Inputs, Modals:** `rounded-2xl` (16px)
- **Sub-elements, inner chips, small cards:** `rounded-xl` (12px)
- **Buttons, Badges, Search Bars, Nav Pills:** `rounded-full` (9999px)

### 4.4 Shadows & Elevation
- **Card Hover / Float:** `shadow-sm` transitioning to `shadow-md` / `shadow-lg`
- **Glassmorphism Backdrop:** `backdrop-blur-xl bg-surface/80` or `backdrop-blur-md bg-white/70` (light) / `bg-[#1b1e34]/80` (dark)

---

## 5. Component Design Specifications

### 5.1 Navigation Systems

#### A. Mobile Navigation (5-Tab Floating Island)
Fixed to bottom viewport with bottom safe area offset:
1. **Plan** (`/plan`) — Icon: `Route` / `Navigation` (Label: Plan / योजना)
2. **Explore** (`/explore`) — Icon: `Compass` / `MapPin` (Label: Explore / खोजें)
3. **Ask** (`/ask`) — **Raised Floating Centre Action Button**: Glowing Indigo circle (`w-14 h-14 rounded-full bg-gradient-to-r from-[#4a40c1] to-[#8a63f0] text-white shadow-lg -mt-5 flex items-center justify-center`) with Microphone icon.
4. **Trips** (`/trips`) — Icon: `Luggage` / `Ticket` (Label: Trips / यात्राएँ)
5. **Me** (`/me`) — Icon: `User` / `Settings` (Label: Me / मेरा)

#### B. Desktop Top Navigation Bar
Sticky frosted glass navbar:
- **Left:** Raasta brand logo (`रास्ता`) with vibrant transit indicator and City Selector badge (`Bhopal, MP`).
- **Center:** 5 primary navigation tabs with clean hover/active indicators.
- **Right:** Language toggle (`EN / हिंदी`), Theme toggle (Light/Dark mode), and User Profile / Sign In button.

#### C. Focused View Header
On sub-detail pages (`/login`, `/results`, `/route/[id]`, `/live-trip`, `/place/[id]`):
- Back button (`ArrowLeft`), page title, and contextual action (Share, Save, or Report).

---

### 5.2 Card Components

- **Route Option Card (`/results`):**
  - Category badge: "Cheapest" (Green `#2fbf71`), "Fastest" (Indigo `#635bdb`), "Easiest" (Lavender).
  - Mode timeline pill sequence: Walk $\rightarrow$ Bus 311 $\rightarrow$ Transfer $\rightarrow$ Bus 116 $\rightarrow$ Walk.
  - Duration, Estimated Fare in ₹ (INR), number of transfers, and walking distance.
  - Action buttons: "Details" and "Start Trip".

- **Route Timeline Component (`/route/[id]`):**
  - Vertical connected dots: Walking (dashed line), Bus (solid colored route line), Transfer (amber/dotted interchange), Destination (green pin).
  - Landmark hints ("Near Lalghati Square, Platform 2").

- **Destination Card (`/explore`):**
  - High-res photo with rounded-[24px] corners.
  - Category chip ("Heritage", "Lake", "Nature", "Museum").
  - Cost ("Free" or "₹20 entry"), verified tag, and "Plan Route" action.

- **Mock Interactive Map Preview (`/plan`, `/results`, `/live-trip`):**
  - Stylized SVG/Canvas transit map showing Bhopal landmarks (Upper Lake, Lalghati, MP Nagar, Bhopal Junction).
  - Interactive route polylines and stop markers without reliance on paid external APIs.

---

## 6. Public User Pages Directory

| # | Route | Purpose | Screen Source |
|:---:|:---|:---|:---|
| 1 | `/` | Marketing landing, quick search, Bhopal stats, transit overview | `reference/stitch/desktop/06_desktop_landing` & `reference/stitch/10_...` |
| 2 | `/login` | Commuter onboarding, guest bypass, OTP demo | `reference/stitch/desktop/10_desktop_login` & `reference/stitch/07_...` |
| 3 | `/plan` | Journey planner, location inputs, swap, recent searches | `reference/stitch/desktop/09_desktop_plan` & `reference/stitch/09_...` |
| 4 | `/results` | Multimodal journey alternatives comparison | `reference/stitch/desktop/08_desktop_route_results` & `reference/stitch/08_...` |
| 5 | `/route/[id]` | Turn-by-turn route timeline, intermediate stops, transfer guide | `reference/stitch/desktop/05_desktop_route_detail` & `reference/stitch/06_...` |
| 6 | `/live-trip` | Live step-tracking HUD, next stop alert, SOS, change plan | `reference/stitch/desktop/07_desktop_live_trip` & `reference/stitch/04_...` |
| 7 | `/explore` | Bhopal destination discovery grid, category filters, split map | `reference/stitch/desktop/02_desktop_explore` & `reference/stitch/05_...` |
| 8 | `/place/[id]` | Landmark details, photos, entry fees, nearest transit stops | `reference/stitch/desktop/01_desktop_place_detail` & `reference/stitch/02_...` |
| 9 | `/ask` | Conversational travel assistant, suggestions, voice input demo | `reference/stitch/desktop/04_desktop_ask` & `reference/stitch/03_...` |
| 10 | `/trips` | Active trip status, saved routes, commute history | `reference/stitch/desktop/03_desktop_trips_and_me` |
| 11 | `/me` | Profile settings, digital transit QR pass, theme/language toggles | `reference/stitch/desktop/03_desktop_trips_and_me` & `reference/stitch/01_...` |

---

## 7. Data Transparency & Verification Standards

To honor the core product philosophy in [Product.md](file:///c:/Users/amank/OneDrive/Microsoft%20Copilot%20Chat%20Files/Documents/college%20project/Raasta/docs/Product.md):
- Every fare and duration must be explicitly labelled with `isEstimate: true` or `Estimated`.
- Landmark hints, entrance gates, and timings carry a verification badge ("Verified Nov 2026" or "Unverified Community Data").
- AI assistant responses are strictly grounded in Raasta mock transit data; no hallucinated bus numbers or fake GPS coordinates.
- Browser storage (`localStorage`) safely stores saved places, active trip progress, recent searches, and language/theme selections with full SSR hydration safety.
