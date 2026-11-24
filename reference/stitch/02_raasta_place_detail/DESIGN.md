# Raasta - Place Detail — Design Specification

> **Project:** Raasta Smart Transit App (ID: `11953697395659326980`)  
> **Screen ID:** `61fd24f599084598be79c230d9ff32ba`  
> **Device Specification:** MOBILE (780px × 4098px)  
> **Visual Style:** Light Mode • Material 3 / Modern Transit UI  
> **Source Code:** [`code.html`](./code.html) | **Image:** [`screenshot.png`](./screenshot.png)

---

## 1. Visual Preview

![Raasta - Place Detail Screenshot](./screenshot.png)

---

## 2. Overview & User Goals

Comprehensive Point-of-Interest (POI) showcase providing transit connectivity, departure boards, and routing for key Bhopal destinations.

### Key User Intent & UX Objectives
- **High Glancibility:** Commuters need critical transit decisions (times, line numbers, platform) accessible within 2 seconds.
- **High Contrast & Readability:** Built with light-mode surfaces paired with deep indigo text (`#161a33`) to ensure visibility under bright outdoor sunlight.
- **Tactile Touch Targets:** All interactive icons, chips, and buttons conform to an ergonomic minimum touch target of 44px × 44px.

---

## 3. Color Token System (Tailwind CSS)

The interface uses a calibrated Material 3 color system with custom transit accents:

| Token Name | Hex Code | Visual Sample | Semantic Purpose |
|:---|:---:|:---:|:---|
| `on-surface` | `#161a33` | `<span style="background-color:#161a33;color:#fff;padding:2px 8px;border-radius:4px;">#161a33</span>` | Primary typography and high-emphasis icons |
| `secondary` | `#683ecc` | `<span style="background-color:#683ecc;color:#fff;padding:2px 8px;border-radius:4px;">#683ecc</span>` | Deep purple gradient accent for micro-interactions and secondary emphasis |
| `outline-variant` | `#c8c4d6` | `<span style="background-color:#c8c4d6;color:#fff;padding:2px 8px;border-radius:4px;">#c8c4d6</span>` | Low-contrast borders for segmented controls and inactive chips |
| `surface-container-highest` | `#dee0ff` | `<span style="background-color:#dee0ff;color:#fff;padding:2px 8px;border-radius:4px;">#dee0ff</span>` | Divider states, disabled toggles, and neutral chips |
| `on-secondary-fixed-variant` | `#5221b5` | `<span style="background-color:#5221b5;color:#fff;padding:2px 8px;border-radius:4px;">#5221b5</span>` | Contextual interface element |
| `tertiary-container` | `#6b6b7f` | `<span style="background-color:#6b6b7f;color:#fff;padding:2px 8px;border-radius:4px;">#6b6b7f</span>` | Contextual interface element |
| `on-tertiary-fixed-variant` | `#454558` | `<span style="background-color:#454558;color:#fff;padding:2px 8px;border-radius:4px;">#454558</span>` | Contextual interface element |
| `surface-dim` | `#d5d8fb` | `<span style="background-color:#d5d8fb;color:#fff;padding:2px 8px;border-radius:4px;">#d5d8fb</span>` | Contextual interface element |
| `on-surface-variant` | `#474554` | `<span style="background-color:#474554;color:#fff;padding:2px 8px;border-radius:4px;">#474554</span>` | Secondary metadata, timestamps, bus route descriptions, subtitles |
| `secondary-fixed` | `#e8ddff` | `<span style="background-color:#e8ddff;color:#fff;padding:2px 8px;border-radius:4px;">#e8ddff</span>` | Contextual interface element |
| `background` | `#fbf8ff` | `<span style="background-color:#fbf8ff;color:#fff;padding:2px 8px;border-radius:4px;">#fbf8ff</span>` | Global screen viewport root background |
| `on-tertiary` | `#ffffff` | `<span style="background-color:#ffffff;color:#fff;padding:2px 8px;border-radius:4px;">#ffffff</span>` | Contextual interface element |
| `on-primary-fixed` | `#120068` | `<span style="background-color:#120068;color:#fff;padding:2px 8px;border-radius:4px;">#120068</span>` | Contextual interface element |
| `error` | `#ba1a1a` | `<span style="background-color:#ba1a1a;color:#fff;padding:2px 8px;border-radius:4px;">#ba1a1a</span>` | Critical transit delays, missed stops, route cancellation warnings |
| `inverse-surface` | `#2b2f4a` | `<span style="background-color:#2b2f4a;color:#fff;padding:2px 8px;border-radius:4px;">#2b2f4a</span>` | Contextual interface element |
| `inverse-on-surface` | `#f0efff` | `<span style="background-color:#f0efff;color:#fff;padding:2px 8px;border-radius:4px;">#f0efff</span>` | Contextual interface element |
| `on-tertiary-fixed` | `#1a1a2b` | `<span style="background-color:#1a1a2b;color:#fff;padding:2px 8px;border-radius:4px;">#1a1a2b</span>` | Contextual interface element |
| `error-container` | `#ffdad6` | `<span style="background-color:#ffdad6;color:#fff;padding:2px 8px;border-radius:4px;">#ffdad6</span>` | Light red alert card fill for delay notices |
| `surface-container` | `#edecff` | `<span style="background-color:#edecff;color:#fff;padding:2px 8px;border-radius:4px;">#edecff</span>` | Standard container background for cards, list items, and tiles |
| `on-background` | `#161a33` | `<span style="background-color:#161a33;color:#fff;padding:2px 8px;border-radius:4px;">#161a33</span>` | Contextual interface element |
| `surface-container-high` | `#e6e6ff` | `<span style="background-color:#e6e6ff;color:#fff;padding:2px 8px;border-radius:4px;">#e6e6ff</span>` | Elevated card background with soft shadow separation |
| `tertiary-fixed-dim` | `#c6c4db` | `<span style="background-color:#c6c4db;color:#fff;padding:2px 8px;border-radius:4px;">#c6c4db</span>` | Contextual interface element |
| `on-error-container` | `#93000a` | `<span style="background-color:#93000a;color:#fff;padding:2px 8px;border-radius:4px;">#93000a</span>` | Contextual interface element |
| `secondary-fixed-dim` | `#cfbdff` | `<span style="background-color:#cfbdff;color:#fff;padding:2px 8px;border-radius:4px;">#cfbdff</span>` | Contextual interface element |
| `on-secondary-container` | `#fffbff` | `<span style="background-color:#fffbff;color:#fff;padding:2px 8px;border-radius:4px;">#fffbff</span>` | Contextual interface element |
| `surface-bright` | `#fbf8ff` | `<span style="background-color:#fbf8ff;color:#fff;padding:2px 8px;border-radius:4px;">#fbf8ff</span>` | Contextual interface element |
| `primary` | `#4a40c1` | `<span style="background-color:#4a40c1;color:#fff;padding:2px 8px;border-radius:4px;">#4a40c1</span>` | Primary brand indigo; main CTA buttons, active tab indicators, and key titles |
| `on-primary-container` | `#f2eeff` | `<span style="background-color:#f2eeff;color:#fff;padding:2px 8px;border-radius:4px;">#f2eeff</span>` | Contextual interface element |
| `outline` | `#777585` | `<span style="background-color:#777585;color:#fff;padding:2px 8px;border-radius:4px;">#777585</span>` | Subtle borders, card strokes, and divider lines |
| `tertiary` | `#535366` | `<span style="background-color:#535366;color:#fff;padding:2px 8px;border-radius:4px;">#535366</span>` | Special utility icons and secondary informational tags |
| `primary-container` | `#635bdb` | `<span style="background-color:#635bdb;color:#fff;padding:2px 8px;border-radius:4px;">#635bdb</span>` | Elevated brand container; gradient backgrounds and hero headers |
| `on-primary-fixed-variant` | `#3b2fb3` | `<span style="background-color:#3b2fb3;color:#fff;padding:2px 8px;border-radius:4px;">#3b2fb3</span>` | Contextual interface element |
| `on-error` | `#ffffff` | `<span style="background-color:#ffffff;color:#fff;padding:2px 8px;border-radius:4px;">#ffffff</span>` | Contextual interface element |
| `surface-variant` | `#dee0ff` | `<span style="background-color:#dee0ff;color:#fff;padding:2px 8px;border-radius:4px;">#dee0ff</span>` | Contextual interface element |
| `tertiary-fixed` | `#e2e0f8` | `<span style="background-color:#e2e0f8;color:#fff;padding:2px 8px;border-radius:4px;">#e2e0f8</span>` | Contextual interface element |
| `secondary-container` | `#8159e6` | `<span style="background-color:#8159e6;color:#fff;padding:2px 8px;border-radius:4px;">#8159e6</span>` | Supportive container surface for badges and complementary tags |
| `surface` | `#fbf8ff` | `<span style="background-color:#fbf8ff;color:#fff;padding:2px 8px;border-radius:4px;">#fbf8ff</span>` | Main canvas background with soft off-white tint for eye comfort |
| `surface-tint` | `#544bcb` | `<span style="background-color:#544bcb;color:#fff;padding:2px 8px;border-radius:4px;">#544bcb</span>` | Contextual interface element |
| `on-secondary` | `#ffffff` | `<span style="background-color:#ffffff;color:#fff;padding:2px 8px;border-radius:4px;">#ffffff</span>` | Contextual interface element |
| `on-secondary-fixed` | `#22005d` | `<span style="background-color:#22005d;color:#fff;padding:2px 8px;border-radius:4px;">#22005d</span>` | Contextual interface element |
| `primary-fixed` | `#e3dfff` | `<span style="background-color:#e3dfff;color:#fff;padding:2px 8px;border-radius:4px;">#e3dfff</span>` | Soft accent container fill for pills and highlighted transit cards |
| `on-tertiary-container` | `#f0eeff` | `<span style="background-color:#f0eeff;color:#fff;padding:2px 8px;border-radius:4px;">#f0eeff</span>` | Contextual interface element |
| `surface-container-lowest` | `#ffffff` | `<span style="background-color:#ffffff;color:#fff;padding:2px 8px;border-radius:4px;">#ffffff</span>` | Pure crisp white surface for input fields and floating sheets |
| `on-primary` | `#ffffff` | `<span style="background-color:#ffffff;color:#fff;padding:2px 8px;border-radius:4px;">#ffffff</span>` | High-contrast text and icons on primary brand elements |
| `primary-fixed-dim` | `#c4c0ff` | `<span style="background-color:#c4c0ff;color:#fff;padding:2px 8px;border-radius:4px;">#c4c0ff</span>` | Contextual interface element |
| `inverse-primary` | `#c4c0ff` | `<span style="background-color:#c4c0ff;color:#fff;padding:2px 8px;border-radius:4px;">#c4c0ff</span>` | Contextual interface element |
| `surface-container-low` | `#f4f2ff` | `<span style="background-color:#f4f2ff;color:#fff;padding:2px 8px;border-radius:4px;">#f4f2ff</span>` | Subtle recessed panel background |

---

## 4. Typography & Font Specifications

- **Primary Typeface:** `Plus Jakarta Sans`
- **Icon Library:** `Material Symbols Outlined`

### Typography Hierarchy
| Scale Token | Font Size | Line Height | Weight | Letter Spacing | Usage |
|:---|:---:|:---:|:---:|:---:|:---|
| `headline-xl` | 32px | 40px | 800 ExtraBold | -0.03em | Screen hero greeting and primary headline |
| `headline-lg` | 26px | 32px | 700 Bold | -0.02em | Section titles and bento card headers |
| `headline-md` | 20px | 26px | 700 Bold | -0.01em | Station titles and route numbers |
| `headline-sm` | 18px | 24px | 600 SemiBold | Normal | Modal titles and group subheads |
| `body-lg` | 16px | 24px | 500 Medium | Normal | Prominent body text, card leads |
| `body-md` | 14px | 20px | 400 Regular | Normal | Standard reading content, transit instructions |
| `body-sm` | 13px | 18px | 400 Regular | Normal | Timestamps, platform details, secondary hints |
| `label-lg` | 14px | 20px | 600 SemiBold | +0.01em | Primary button labels and active action chips |
| `label-md` | 12px | 16px | 600 SemiBold | +0.02em | Badges, tags, arrival countdown pills |
| `label-sm` | 11px | 14px | 700 Bold | +0.04em | Live pulse chips, micro tags, bottom tab titles |

---

## 5. Layout Architecture & Geometry

- **Viewport Constraint:** Mobile centered container constrained with `max-w-[480px]` and `mx-auto`.
- **Safe Areas:** Uses `.pt-safe` and `.pb-safe` to prevent collision with iOS/Android home indicators and status bars.
- **Margins & Gutters:**
  - Margin: `margin` (`1.25rem` / 20px) | Mobile margin: `1rem` (16px)
  - Gutter: `gutter` (`1rem` / 16px) | Mobile gutter: `0.75rem` (12px)
  - Spacing Scale: `space-xs: 0.25rem` (4px), `space-sm: 0.5rem` (8px), `space-md: 1rem` (16px), `space-lg: 1.5rem` (24px), `space-xl: 2rem` (32px)
- **Corner Radii:**
  - Bento / Cards: `rounded-[26px]` / `rounded-[28px]`
  - Interactive Tiles: `rounded-2xl` (16px)
  - Pills & Chips: `rounded-full` (9999px)

---

## 6. Key Components Breakdown

- **Hero Landmark Media:** Immersive photo card of the landmark (e.g. Upper Lake / Van Vihar / DB City) with bookmark and share action buttons.
- **POI Quick Stats:** Category badge, live opening status ('Open Now • Closes 8 PM'), user rating, and accessibility badge.
- **Multi-modal Transit Access Card:** Identifies nearest transit hubs (e.g. 'DB City Mall BRTS Station - 2 min walk', 'MP Nagar Metro Station - 6 min walk').
- **Live Transit Departures Board:** Real-time departures table showing Route TR-1, SR-2, and Metro Orange Line with live arrival countdowns (e.g. 'In 3 mins', 'In 8 mins') and occupancy levels.
- **Amenities & Accessibility Matrix:** Chip tags for wheelchair access, ticket kiosk, public Wi-Fi, and bike parking.
- **Sticky Bottom Route CTA:** High-contrast 'Plan Route Here' primary action button with duration preview.

---

## 7. Icons Extracted From Design

The following Material Symbols icons are explicitly used in this screen's markup:

`arrow_back`, `arrow_forward`, `calendar_month`, `directions_bus`, `directions_transit`, `explore`, `info`, `light_mode`, `location_on`, `meeting_room`, `mic`, `payments`, `person`, `schedule`, `sell`, `share`, `timelapse`, `transfer_within_a_station`, `verified`, `wb_sunny`, `wb_twilight`


---

## 8. Development Implementation Checklist

- [x] Screen assets and full HTML saved to [`code.html`](./code.html)
- [x] High-resolution screenshot captured in [`screenshot.png`](./screenshot.png)
- [x] Responsive flexbox/grid layout conforming to mobile viewports
- [x] Material 3 Light theme styling with glassmorphism blur layers
- [x] Bhopal smart transit contextual content mapped to state models

---
*Specification auto-generated from Google Stitch MCP for screen ID `61fd24f599084598be79c230d9ff32ba`.*