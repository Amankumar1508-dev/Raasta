# Raasta - Desktop Landing (Visual-First & Reduced Text) — Design Specification

> **Project:** Raasta Smart Transit App (ID: `11953697395659326980`)  
> **Screen ID:** `b4da64021476409ca0b986d667d9fd57`  
> **Device Specification:** DESKTOP (2560px × 5714px)  
> **Visual Style:** Dark Theme (Deep Navy/Indigo Material 3 Transit System)  
> **Source Code:** [`code.html`](./code.html) | **Image:** [`screenshot.png`](./screenshot.png)

---

## 1. Visual Preview

![Raasta - Desktop Landing (Visual-First & Reduced Text) Screenshot](./screenshot.png)

---

## 2. Overview & Layout Strategy

Visual-first desktop landing homepage featuring high-impact visual mockups, streamlined quick-plan widget, Bhopal transit network stats, live vehicle tracking demo, and reduced-text marketing layout.

### Key Desktop UX Considerations
- **Wide Viewport Optimization:** Structured multi-column dashboard layout (e.g. sidebar navigation, central content canvas, persistent contextual panels).
- **Dark Mode Accessibility:** Deep tinted surfaces (`#0b0e24` or `#131733`) paired with soft luminous purple/indigo accents to minimize eye strain in low-light environments while maintaining high contrast.
- **Information Density:** Takes advantage of expanded horizontal desktop real estate to present live departure boards, timetable comparisons, and route maps side-by-side without pagination.

---

## 3. Dark Theme Color Token System

Extracted directly from the screen's Tailwind CSS configuration:

| Token Name | Hex Code | Visual Sample | Dark Theme Role / Purpose |
|:---|:---:|:---:|:---|
| `error` | `#ffb4ab` | `<span style="background-color:#ffb4ab;color:#fff;padding:2px 8px;border-radius:4px;">#ffb4ab</span>` | Disruptions, delays, and critical alerts |
| `surface-variant` | `#30334a` | `<span style="background-color:#30334a;color:#fff;padding:2px 8px;border-radius:4px;">#30334a</span>` | Contextual interface element |
| `surface-container` | `#1b1e34` | `<span style="background-color:#1b1e34;color:#fff;padding:2px 8px;border-radius:4px;">#1b1e34</span>` | Card, list container, and dialog background surface |
| `inverse-primary` | `#544bcb` | `<span style="background-color:#544bcb;color:#fff;padding:2px 8px;border-radius:4px;">#544bcb</span>` | Contextual interface element |
| `on-surface-variant` | `#c8c4d6` | `<span style="background-color:#c8c4d6;color:#fff;padding:2px 8px;border-radius:4px;">#c8c4d6</span>` | Secondary descriptions, timestamps, and muted metadata |
| `surface-dim` | `#0e1126` | `<span style="background-color:#0e1126;color:#fff;padding:2px 8px;border-radius:4px;">#0e1126</span>` | Contextual interface element |
| `inverse-surface` | `#dfe0fe` | `<span style="background-color:#dfe0fe;color:#fff;padding:2px 8px;border-radius:4px;">#dfe0fe</span>` | Contextual interface element |
| `primary-container` | `#635bdb` | `<span style="background-color:#635bdb;color:#fff;padding:2px 8px;border-radius:4px;">#635bdb</span>` | Hero highlights, featured journey cards, gradient fills |
| `primary-fixed` | `#e3dfff` | `<span style="background-color:#e3dfff;color:#fff;padding:2px 8px;border-radius:4px;">#e3dfff</span>` | Contextual interface element |
| `outline` | `#918f9f` | `<span style="background-color:#918f9f;color:#fff;padding:2px 8px;border-radius:4px;">#918f9f</span>` | Subtle dark-mode panel borders and card dividers |
| `primary` | `#c4c0ff` | `<span style="background-color:#c4c0ff;color:#fff;padding:2px 8px;border-radius:4px;">#c4c0ff</span>` | Luminous primary purple/indigo CTA and active indicator |
| `surface-container-high` | `#26283f` | `<span style="background-color:#26283f;color:#fff;padding:2px 8px;border-radius:4px;">#26283f</span>` | Elevated panels, active rows, and floating widgets |
| `on-error` | `#690005` | `<span style="background-color:#690005;color:#fff;padding:2px 8px;border-radius:4px;">#690005</span>` | Contextual interface element |
| `on-error-container` | `#ffdad6` | `<span style="background-color:#ffdad6;color:#fff;padding:2px 8px;border-radius:4px;">#ffdad6</span>` | Contextual interface element |
| `inverse-on-surface` | `#2c2f45` | `<span style="background-color:#2c2f45;color:#fff;padding:2px 8px;border-radius:4px;">#2c2f45</span>` | Contextual interface element |
| `secondary-fixed-dim` | `#c1c4e7` | `<span style="background-color:#c1c4e7;color:#fff;padding:2px 8px;border-radius:4px;">#c1c4e7</span>` | Contextual interface element |
| `on-primary-fixed-variant` | `#3b2fb3` | `<span style="background-color:#3b2fb3;color:#fff;padding:2px 8px;border-radius:4px;">#3b2fb3</span>` | Contextual interface element |
| `outline-variant` | `#474554` | `<span style="background-color:#474554;color:#fff;padding:2px 8px;border-radius:4px;">#474554</span>` | Muted gridlines and inactive card strokes |
| `surface` | `#0e1126` | `<span style="background-color:#0e1126;color:#fff;padding:2px 8px;border-radius:4px;">#0e1126</span>` | Deep canvas root background for immersive low-light viewing |
| `on-secondary` | `#2b2f4a` | `<span style="background-color:#2b2f4a;color:#fff;padding:2px 8px;border-radius:4px;">#2b2f4a</span>` | Contextual interface element |
| `secondary-container` | `#434764` | `<span style="background-color:#434764;color:#fff;padding:2px 8px;border-radius:4px;">#434764</span>` | Supporting badge container and secondary chips |
| `on-primary` | `#23099d` | `<span style="background-color:#23099d;color:#fff;padding:2px 8px;border-radius:4px;">#23099d</span>` | High-contrast text on primary brand buttons |
| `error-container` | `#93000a` | `<span style="background-color:#93000a;color:#fff;padding:2px 8px;border-radius:4px;">#93000a</span>` | Muted dark red alert callouts |
| `surface-container-lowest` | `#090c21` | `<span style="background-color:#090c21;color:#fff;padding:2px 8px;border-radius:4px;">#090c21</span>` | Deepest contrast background layers |
| `tertiary-container` | `#7951de` | `<span style="background-color:#7951de;color:#fff;padding:2px 8px;border-radius:4px;">#7951de</span>` | Contextual interface element |
| `background` | `#0e1126` | `<span style="background-color:#0e1126;color:#fff;padding:2px 8px;border-radius:4px;">#0e1126</span>` | Contextual interface element |
| `on-secondary-fixed` | `#161a33` | `<span style="background-color:#161a33;color:#fff;padding:2px 8px;border-radius:4px;">#161a33</span>` | Contextual interface element |
| `tertiary-fixed-dim` | `#cfbdff` | `<span style="background-color:#cfbdff;color:#fff;padding:2px 8px;border-radius:4px;">#cfbdff</span>` | Contextual interface element |
| `secondary-fixed` | `#dee0ff` | `<span style="background-color:#dee0ff;color:#fff;padding:2px 8px;border-radius:4px;">#dee0ff</span>` | Contextual interface element |
| `on-secondary-fixed-variant` | `#414561` | `<span style="background-color:#414561;color:#fff;padding:2px 8px;border-radius:4px;">#414561</span>` | Contextual interface element |
| `surface-container-highest` | `#30334a` | `<span style="background-color:#30334a;color:#fff;padding:2px 8px;border-radius:4px;">#30334a</span>` | Borders, inactive toggles, and modal headers |
| `on-primary-container` | `#f2eeff` | `<span style="background-color:#f2eeff;color:#fff;padding:2px 8px;border-radius:4px;">#f2eeff</span>` | Contextual interface element |
| `on-tertiary-container` | `#f5edff` | `<span style="background-color:#f5edff;color:#fff;padding:2px 8px;border-radius:4px;">#f5edff</span>` | Contextual interface element |
| `tertiary` | `#cfbdff` | `<span style="background-color:#cfbdff;color:#fff;padding:2px 8px;border-radius:4px;">#cfbdff</span>` | Contextual interface element |
| `on-tertiary-fixed` | `#22005d` | `<span style="background-color:#22005d;color:#fff;padding:2px 8px;border-radius:4px;">#22005d</span>` | Contextual interface element |
| `on-secondary-container` | `#b3b6d8` | `<span style="background-color:#b3b6d8;color:#fff;padding:2px 8px;border-radius:4px;">#b3b6d8</span>` | Contextual interface element |
| `on-primary-fixed` | `#120068` | `<span style="background-color:#120068;color:#fff;padding:2px 8px;border-radius:4px;">#120068</span>` | Contextual interface element |
| `primary-fixed-dim` | `#c4c0ff` | `<span style="background-color:#c4c0ff;color:#fff;padding:2px 8px;border-radius:4px;">#c4c0ff</span>` | Contextual interface element |
| `surface-container-low` | `#171a2f` | `<span style="background-color:#171a2f;color:#fff;padding:2px 8px;border-radius:4px;">#171a2f</span>` | Recessed areas and secondary panel fills |
| `on-background` | `#dfe0fe` | `<span style="background-color:#dfe0fe;color:#fff;padding:2px 8px;border-radius:4px;">#dfe0fe</span>` | Contextual interface element |
| `tertiary-fixed` | `#e8ddff` | `<span style="background-color:#e8ddff;color:#fff;padding:2px 8px;border-radius:4px;">#e8ddff</span>` | Contextual interface element |
| `on-tertiary` | `#3a0093` | `<span style="background-color:#3a0093;color:#fff;padding:2px 8px;border-radius:4px;">#3a0093</span>` | Contextual interface element |
| `on-tertiary-fixed-variant` | `#5221b5` | `<span style="background-color:#5221b5;color:#fff;padding:2px 8px;border-radius:4px;">#5221b5</span>` | Contextual interface element |
| `surface-tint` | `#c4c0ff` | `<span style="background-color:#c4c0ff;color:#fff;padding:2px 8px;border-radius:4px;">#c4c0ff</span>` | Contextual interface element |
| `secondary` | `#c1c4e7` | `<span style="background-color:#c1c4e7;color:#fff;padding:2px 8px;border-radius:4px;">#c1c4e7</span>` | Secondary action accent, status highlights |
| `on-surface` | `#dfe0fe` | `<span style="background-color:#dfe0fe;color:#fff;padding:2px 8px;border-radius:4px;">#dfe0fe</span>` | High-contrast primary typography and icons (crisp white/off-white) |
| `surface-bright` | `#35384f` | `<span style="background-color:#35384f;color:#fff;padding:2px 8px;border-radius:4px;">#35384f</span>` | Contextual interface element |

---

## 4. Typography & Icons

- **Primary Typeface:** `Plus Jakarta Sans`
- **Icon Library:** `Material Symbols Outlined`

### Icons Used in Layout
`alt_route`, `android`, `arrow_forward`, `compare_arrows`, `dark_mode`, `directions_bus`, `eco`, `electric_bolt`, `electric_rickshaw`, `explore`, `favorite`, `flag`, `gps_fixed`, `location_on`, `mic`, `my_location`, `navigation`, `near_me`, `offline_bolt`, `person`, `phone_iphone`, `qr_code_scanner`, `savings`, `search_insights`, `signal_wifi_off`, `smart_toy`, `star`, `subway`, `swap_horiz`, `timer`, `verified`, `wb_twilight`

---

## 5. Structural Components & Architecture

1. **Desktop Global Navigation:**
   - Left persistent sidebar or sticky top header with brand emblem, city selector ('Bhopal'), active route search, and commuter profile access.
2. **Panoramic Content Canvas:**
   - Responsive multi-column layout with flexible grids tailored for high-resolution monitors.
3. **Interactive Side Panels:**
   - Contextual panels for live vehicle tracking, stop lists, and transit timetable inspections.

---

## 6. Implementation Checklist

- [x] Production HTML markup saved to [`code.html`](./code.html)
- [x] High-resolution desktop screenshot captured in [`screenshot.png`](./screenshot.png)
- [x] Dark mode color tokens extracted and documented
- [x] Responsive desktop layout specifications defined

---
*Specification auto-generated from Google Stitch MCP for screen ID `b4da64021476409ca0b986d667d9fd57`.*