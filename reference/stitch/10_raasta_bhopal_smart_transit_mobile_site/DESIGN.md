# Raasta - Bhopal Smart Transit (Mobile Site - Light Theme) — Design Specification

> **Project:** Raasta Smart Transit App (ID: `11953697395659326980`)  
> **Screen ID:** `a906601329754e21aef3e2b8edfcdf32`  
> **Device Specification:** MOBILE (780px × 1768px)  
> **Visual Style:** Light Mode • Material 3 / Modern Transit UI  
> **Source Code:** [`code.html`](./code.html) | **Image:** [`screenshot.png`](./screenshot.png)

---

## 1. Visual Preview

![Raasta - Bhopal Smart Transit (Mobile Site - Light Theme) Screenshot](./screenshot.png)

---

## 2. Overview & User Goals

Lightweight responsive mobile web landing portal showcasing the Raasta transit ecosystem for Bhopal city commuters.

### Key User Intent & UX Objectives
- **High Glancibility:** Commuters need critical transit decisions (times, line numbers, platform) accessible within 2 seconds.
- **High Contrast & Readability:** Built with light-mode surfaces paired with deep indigo text (`#161a33`) to ensure visibility under bright outdoor sunlight.
- **Tactile Touch Targets:** All interactive icons, chips, and buttons conform to an ergonomic minimum touch target of 44px × 44px.

---

## 3. Color Token System (Tailwind CSS)

The interface uses a calibrated Material 3 color system with custom transit accents:

| Token Name | Hex Code | Visual Sample | Semantic Purpose |
|:---|:---:|:---:|:---|
| `purple` | `#8A63F0` | `<span style="background-color:#8A63F0;color:#fff;padding:2px 8px;border-radius:4px;">#8A63F0</span>` | Contextual interface element |
| `deep` | `#0E1126` | `<span style="background-color:#0E1126;color:#fff;padding:2px 8px;border-radius:4px;">#0E1126</span>` | Contextual interface element |
| `darkNavy` | `#090C21` | `<span style="background-color:#090C21;color:#fff;padding:2px 8px;border-radius:4px;">#090C21</span>` | Contextual interface element |
| `muted` | `#A3A7BD` | `<span style="background-color:#A3A7BD;color:#fff;padding:2px 8px;border-radius:4px;">#A3A7BD</span>` | Contextual interface element |
| `offwhite` | `#F8F9FC` | `<span style="background-color:#F8F9FC;color:#fff;padding:2px 8px;border-radius:4px;">#F8F9FC</span>` | Contextual interface element |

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

- **Mobile Web Navigation Header:** Raasta emblem, city selector ('Bhopal'), language toggle, and web hamburger menu.
- **Hero Value Proposition:** 'Bhopal Ki Smart Transit App' headline, live commuter counter, and 'Get Route Now' quick widget.
- **Quick Search Widget:** Embedded mini search field to check live bus arrival times without downloading the native app.
- **Smart Transit Features Grid:** Feature tiles for Live Bus GPS, Digital QR Tickets, Bhopal Metro Integration, and SOS Commuter Safety.
- **App Store & PWA Install Banner:** One-tap 'Add to Home Screen' PWA prompt and download badges.

---

## 7. Icons Extracted From Design

Iconography follows standard Material Symbols Outlined convention.


---

## 8. Development Implementation Checklist

- [x] Screen assets and full HTML saved to [`code.html`](./code.html)
- [x] High-resolution screenshot captured in [`screenshot.png`](./screenshot.png)
- [x] Responsive flexbox/grid layout conforming to mobile viewports
- [x] Material 3 Light theme styling with glassmorphism blur layers
- [x] Bhopal smart transit contextual content mapped to state models

---
*Specification auto-generated from Google Stitch MCP for screen ID `a906601329754e21aef3e2b8edfcdf32`.*