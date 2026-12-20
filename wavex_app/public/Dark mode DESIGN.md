# Design System & UI Specification (`design.md`)

**Project:** Letterboxd Mobile Concept ("Box" Redesign)  
**Platform:** iOS Mobile (`393 × 852 pt` reference)  
**Theme:** Dark-first, Atmospheric, Tactile Media-Centric UI

---

## 1. Design Principles

1. **Atmospheric Immersion:** Backgrounds dynamically sample dominant hues from hero imagery (movie stills, posters, or profile box art) and dissolve smoothly into pure black (`#000000`).
2. **Tactile Collectibility:** User profiles and friend shortcuts are reimagined as physical-feeling 3D/extruded "Boxes" with vibrant colored rims, deep shadows, and layered media thumbnails.
3. **High-Contrast Legibility:** Pure white typography (`#FFFFFF`) and pill-shaped translucent glass surfaces ensure clear hierarchy over rich photographic backdrops.
4. **Expressive Data Visualization:** Ratings move away from static five-star rows toward a continuous, luminous spectrum slider with a circular numeric indicator.

---

## 2. Color System

### 2.1 Core Neutrals
| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#000000` | Primary screen canvas behind cards and navigation |
| `--surface-card` | `#121212` | Grouped containers (`Friend's box`, `Favorites`) |
| `--surface-glass` | `rgba(255, 255, 255, 0.14)` | Translucent pills, secondary buttons, nav chrome |
| `--surface-glass-strong` | `rgba(255, 255, 255, 0.22)` | Pressed states, icon button fills |
| `--border-subtle` | `rgba(255, 255, 255, 0.12)` | Hairline borders on glass pills and floating tab bar |
| `--text-primary` | `#FFFFFF` | Titles, active tab labels, primary values |
| `--text-secondary` | `rgba(255, 255, 255, 0.65)` | Metadata labels, inactive tabs, subtitles |
| `--action-primary-bg` | `#FFFFFF` | Primary CTA buttons (`Add to watchlist`, `Following`, `+`) |
| `--action-primary-fg` | `#0A0A0A` | Icons and text inside primary white CTAs |

### 2.2 Accent & "Box" Theme Colors
| Token | Hex | Usage |
|---|---|---|
| `--box-blue` | `#1A6BFF` | Blue extruded friend box / status ring |
| `--box-lime` | `#7ED936` | Lime green extruded profile & friend box |
| `--box-magenta` | `#C81CE8` | Magenta extruded friend box |
| `--box-orange` | `#E8741C` | Orange extruded friend box |
| `--badge-pink` | `#FF1E6E` | Profile avatar ring accent |
| `--badge-indigo` | `#5C73F2` | Stat badge pill (e.g., `545 ML`) |

### 2.3 Rating Spectrum Gradient
Used inside the continuous rating bar on media cards:
```css
background: linear-gradient(90deg, #7B2CBF 0%, #3A86FF 35%, #38B000 70%, #D9ED00 100%);
```

---

## 3. Typography

| Role | Style / Family | Size | Weight | Tracking | Notes |
|---|---|---|---|---|---|
| **Wordmark** | Sans-serif (Geometric/Grotesque) | `18px` | `700` | `-0.02em` | Centered top brand mark (`Letterboxd`) |
| **Profile Handle** | Serif (Display / Editorial) | `32px` | `500` | `-0.01em` | `sarah.lg` — adds personal, cinematic character |
| **Hero Film Title** | Custom Display Poster Art | — | — | — | Overlaid movie logo (`MARTY SUPREME`) |
| **Section Heading** | Sans-serif | `16px` | `600` | `-0.01em` | `Favorites`, `Recent activity` |
| **Card Title** | Sans-serif | `20px` | `600` | `-0.01em` | `Beating Hearts`, `John Wick 3` |
| **Button / Pill Label** | Sans-serif | `14px` | `600` | `0` | `Add to watchlist`, `Following`, `See all` |
| **Metadata / Micro** | Sans-serif | `12px` | `500` | `0` | `Popular this week`, `Top 19.9%`, nav labels |

---

## 4. Layout & Spacing

- **Horizontal Screen Padding:** `16px`
- **Card Internal Padding:** `16px` (standard cards), `12px` (compact grids)
- **Vertical Section Gap:** `20px`–`24px`
- **Corner Radii:**
  - Floating Tab Bar: `9999px` (full pill)
  - Buttons / Metadata Badges: `9999px` (full pill)
  - Major Cards (`Friend's box`, `Beating Hearts`, `Favorites`): `24px`
  - Large 3D Profile Box: `28px`
  - Movie Posters inside Favorites: `12px`
  - Small Friend Box Thumbnails: `16px`

---

## 5. Screen Breakdown

### 5.1 Home Screen (`Today`)
1. **Top Hero Backdrop (approx. 45% viewport height)**
   - Edge-to-edge film still fading smoothly at the bottom into `#000000`.
   - Overlay wordmark: `Letterboxd` centered below the Dynamic Island.
   - Centered film title logo (`MARTY SUPREME`).
   - **Metadata Pills Row:** `Popular this week` (glass pill) + `Rated by` (glass pill with stacked circular friend avatars).
   - **Primary Action Row:**
     - Left: Solid white pill button (`Add to watchlist` with clock/bookmark icon).
     - Right: Translucent pill/text action (`Reviews` with document/review icon).

2. **Secondary Content Tabs**
   - Horizontal row: `Today` (active, white), `Reviews`, `Lists`, `Journal` (inactive, `65%` white).

3. **`Friend's box` Module**
   - Dark rounded container (`#121212`, `24px` radius).
   - 4-column row of extruded/3D colored "box" tiles (blue, lime, magenta, orange), each showing a favorite film poster and a tiny overlapping circular avatar at the bottom center.
   - Footer row: `Friend's box` label (left), overflow menu `...` button (circular glass), and `See all` pill button (right).

4. **Popular Activity / Rating Card (`Beating Hearts`)**
   - Full-width rounded card (`24px` radius) with a blurred, warm gradient sampled from the movie poster.
   - Left: Vertical film poster thumbnail (`12px` radius).
   - Right: Eyebrow text (`Popular this week`), title (`Beating Hearts`), and the **Spectrum Rating Bar** with a glowing circular numeric badge (`4`) and `Average rating` subtitle underneath.

5. **Floating Bottom Navigation Bar**
   - Suspended capsule (`backdrop-filter: blur(24px)`, `rgba(25, 25, 25, 0.72)` fill, subtle hairline border).
   - Items: `Home` (active), `Search`, central **`+`** (oversized solid white circular FAB), `Activity`, `My box`.

---

### 5.2 Profile Screen (`sarah.lg's box`)
1. **Ambient Header**
   - Full-bleed green-tinted blurred mosaic background composed of the user's film posters, fading into `#000000`.
   - Top bar: Circular glass Back button (`<`) on the left, centered subtitle `sarah.lg's box`.

2. **3D Box Avatar Hero**
   - Large centered extruded square container (`--box-lime`) giving the illusion of depth along the bottom edge.
   - Inside: Featured poster/portrait art with rounded corners.
   - Overlapping at the bottom edge: Small circular user avatar framed in neon pink (`--badge-pink`).

3. **Identity & Stats**
   - Editorial serif handle: `sarah.lg`.
   - One-line bio: `I love getting into trouble`.
   - Stats pill row:
     - `Top 19.9%` (dark glass pill)
     - `12 Friends` + overlapping mini avatars (dark glass pill)
     - `545 ML` (highlighted indigo pill `#5C73F2`)
   - Action row: Solid white pill `Following` (with checkmark) + circular glass overflow button (`...`).

4. **`Favorites` Section**
   - Section header with star icon + `Favorites`.
   - Dark rounded container holding a 4-column grid of rounded vertical movie posters (`12px` radius).

5. **`Recent activity` Section**
   - Header row: `Recent activity` (left) + `See all` pill (right).
   - Rating card (`John Wick 3`) mirroring the Home screen's ambient gradient card style, displaying `Latest rating`, title, and the spectrum rating bar with badge `3`.

---

## 6. Component Specifications

### 6.1 3D Extruded "Box" Component
To replicate the physical thickness seen on both screens:
- **Face Layer:** Front-facing rounded square (`border-radius: 28px` large / `16px` small) with a bright colored border (`6px`–`10px` thick) surrounding the clipped poster image.
- **Depth / Base Layer:** Offset directly below the face layer (`transform: translateY(10px)` or solid `box-shadow`), shaded `15%–25%` darker than the face color to create a tactile 3D shelf/box silhouette.

### 6.2 Glassmorphism Pill & Bar
```css
.glass-pill {
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 9999px;
}
```

### 6.3 Spectrum Rating Bar
- **Track:** `10px`–`14px` height, full pill radius, horizontal purple-to-blue-to-green gradient.
- **Indicator Knob:** `28px`–`32px` circular badge centered vertically on the track, translucent tinted fill matching its position on the gradient, crisp bold numeral inside (`1`–`5`).