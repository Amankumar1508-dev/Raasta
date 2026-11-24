# Raasta Smart Transit App — Master Design System (DESIGN.md)

> **Project:** Raasta Smart Transit App  
> **Project ID:** `11953697395659326980`  
> **Target Platform:** Mobile Web & Android / iOS (Max Container: 480px)  
> **Theme:** Light Transit Theme  

---

## 1. Visual Theme & Atmosphere

- **Tone & Personality:** Clean, intuitive, modern, commuter-first transit utility tailored specifically for Bhopal.
- **Style Language:** Material 3 meets glassmorphic floating islands. Translucent sticky headers (`backdrop-blur-xl`), softly elevated cards (`shadow-sm` to `shadow-md`), and vibrant indigo/purple gradient accents (`from-primary-container via-primary to-secondary`).
- **Contrast & Accessibility:** High contrast text on light tinted surface backgrounds (`#fbf8ff`), green pulsating badges for real-time live events (`#2FBF71`), and strict 44px+ touch targets.

---

## 2. Core Color Palette

| Color Token | Hex Value | Purpose |
|:---|:---:|:---|
| `primary` | `#4a40c1` | Primary brand CTA, active tab icons, main titles |
| `primary-container` | `#635bdb` | Hero gradients and high-emphasis bento cards |
| `secondary` | `#683ecc` | Gradient companion, secondary highlights |
| `surface` | `#fbf8ff` | Primary viewport background |
| `surface-container-high` | `#e6e6ff` | Elevated cards, search inputs, pills |
| `on-surface` | `#161a33` | Primary body and headline text |
| `on-surface-variant` | `#474554` | Muted descriptions, timestamps, subtext |
| `outline` | `#777585` | Dividers and borders |
| `error` | `#ba1a1a` | Delays and transit disruptions |

---

## 3. Typography Rules

- **Primary Font:** `Plus Jakarta Sans`
- **Icons:** `Material Symbols Outlined`
- **Weights:** Regular (400), Medium (500), SemiBold (600), Bold (700), ExtraBold (800)

---

## 4. Screen Directory

- **Raasta - Me** (`d61ab2fbcc4246beb8a73726f54c32d0`): [Specification](./01_raasta_me/DESIGN.md) | [Code](./01_raasta_me/code.html)
- **Raasta - Place Detail** (`61fd24f599084598be79c230d9ff32ba`): [Specification](./02_raasta_place_detail/DESIGN.md) | [Code](./02_raasta_place_detail/code.html)
- **Raasta - Ask Raasta** (`f5af410a1ab442258596967bc6705906`): [Specification](./03_raasta_ask_raasta/DESIGN.md) | [Code](./03_raasta_ask_raasta/code.html)
- **Raasta - Live Trip** (`3a7a601060dd48b4bd38effd11803c5c`): [Specification](./04_raasta_live_trip/DESIGN.md) | [Code](./04_raasta_live_trip/code.html)
- **Raasta - Explore** (`4bd0312a49154c579f0fb6a43b7452f6`): [Specification](./05_raasta_explore/DESIGN.md) | [Code](./05_raasta_explore/code.html)
- **Raasta - Route Detail** (`e9137df1a9d34149b47aeed461c53e6b`): [Specification](./06_raasta_route_detail/DESIGN.md) | [Code](./06_raasta_route_detail/code.html)
- **Raasta - Login** (`5b7a4f398f41486e9caae8576874d9bd`): [Specification](./07_raasta_login/DESIGN.md) | [Code](./07_raasta_login/code.html)
- **Raasta - Route Results** (`15098bb6bc4a42a8bb4e03229f2f1aa0`): [Specification](./08_raasta_route_results/DESIGN.md) | [Code](./08_raasta_route_results/code.html)
- **Raasta - Plan (Bhopal Smart Transit)** (`01378d4a728d4bb3b61f2c1e2c38c6f6`): [Specification](./09_raasta_plan/DESIGN.md) | [Code](./09_raasta_plan/code.html)
- **Raasta - Bhopal Smart Transit (Mobile Site - Light Theme)** (`a906601329754e21aef3e2b8edfcdf32`): [Specification](./10_raasta_bhopal_smart_transit_mobile_site/DESIGN.md) | [Code](./10_raasta_bhopal_smart_transit_mobile_site/code.html)
