# Design System Specification — Velora (Music App)

## 1. Visual Aesthetic & Philosophy
* **Style:** Clean, airy, light-mode editorial music discovery UI with frosted glassmorphism overlays and tactile 3D/vinyl-inspired media cards.
* **Theme:** High-contrast pure white canvas accented by rich album photography, soft pastel-lavender/indigo interactive states, and subtle drop shadows.
* **Mood:** Modern, curated, boutique streaming experience.

---

## 2. Color Palette & Tokens

### Surfaces & Backgrounds
| Token | Value (Approx.) | Usage |
| :--- | :--- | :--- |
| `bg-canvas` | `#FFFFFF` | Primary screen background |
| `bg-surface-subtle` | `#F4F5F8` | Card containers (e.g., *Blast Today* tiles, *Connect Spotify* pill) |
| `bg-glass-dock` | `rgba(255, 255, 255, 0.35)` + `blur(20px)` | Floating bottom navigation bar over scrolled media |
| `bg-badge-overlay` | `rgba(0, 0, 0, 0.55)` + `blur(8px)` | Metadata pills over album art |

### Text & Icons
| Token | Value (Approx.) | Usage |
| :--- | :--- | :--- |
| `text-primary` | `#0F172A` / `#111111` | Headings, song/playlist titles, primary icons |
| `text-secondary` | `#64748B` | Subtitles, artist names, metadata (`2010 • 10 Tracks`) |
| `text-eyebrow` | `#3B4275` | Section labels (`EXCLUSIVE PLAYLIST`, `BLAST TODAY`) |
| `text-on-media` | `#FFFFFF` | Text overlaid on dark album artwork |

### Accents & Brand
| Token | Value (Approx.) | Usage |
| :--- | :--- | :--- |
| `accent-indigo` | `#3B429F` / `#4A50B5` | Active tab icon, notification badge dot, wordmark undertone |
| `accent-lavender` | `#C7C9F2` | Subtle tint on frosted play button & secondary action badges |
| `accent-green` | `#22C55E` | Online/count badge dot (`99+` avatar cluster indicator) |

---

## 3. Typography

* **Brand Wordmark (`Velora`):** Expressive calligraphic/script font (e.g., *Dancing Script*, *Great Vibes*, or custom brush script) centered in the top navigation bar.
* **UI Sans-Serif:** Clean geometric neo-grotesque (e.g., *SF Pro Display*, *Inter*, or *Plus Jakarta Sans*).

### Type Scale
* **Section Eyebrow:** `11px`–`12px`, `600` (SemiBold), Uppercase, Tracking `+0.06em`, Color `text-eyebrow`.
* **Card Title / Album Title:** `16px`–`18px`, `600`–`700` (Bold), Tracking `-0.02em`.
* **Body / Subtitle:** `12px`–`13px`, `400`–`500`, Line-height `1.4`, Color `text-secondary`.
* **Ranked Poster Numbers (`1`, `2`, `3`):** `22px`–`24px`, `700` (Bold), White with subtle drop shadow.

---

## 4. Layout & Grid System

* **Screen Margins:** `16px` horizontal padding (`px-4`).
* **Section Spacing:** `24px` vertical gap between major content blocks.
* **Card Gutter:** `12px` gap between horizontally scrolling cards and grid tiles.
* **Border Radii:**
  * Large hero/feature cards: `24px`
  * Square/vertical media cards: `18px`–`20px`
  * Utility pills & buttons: `9999px` (Full pill)
  * Circular artwork/avatars: `50%`

---

## 5. Screen Breakdown

### Screen 1: Home / Discovery Feed
1. **Top Navigation Bar:**
   * Left: Circular user avatar (`36x36px`) with a small indigo notification dot at top-right.
   * Center: *Velora* script wordmark.
   * Right: Circular bell icon button with count badge dot.
2. **Exclusive Playlist Carousel (Horizontal Scroll):**
   * Eyebrow label (`EXCLUSIVE PLAYLIST`) above title (`Best Songs for 2026`) and script sub-brand (`Velora Music`).
   * Landscape media card (`~280px` wide) with full-bleed artwork, dark bottom gradient scrim, description text on bottom-left, and a frosted circular **Play** button on bottom-right.
3. **Blast Today (2-Column Grid):**
   * Two soft rounded tiles (`bg-surface-subtle`).
   * Feature a circular album/playlist art cutout surrounded by a subtle concentric ring (vinyl/CD motif).
   * Floating overlapping social avatars (friends listening) with a green `99+` counter badge.
   * Centered stack below: Eyebrow (`PUBLIC PLAYLIST`), Title (`Pop Sauce`), Subtitle (`Next gen pop: Haute & Freddy`).
4. **Playlist of the Day (Peek Carousel):**
   * Horizontal scroll of heavily blurred/soft-focus moody album art cards with small translucent category pills (`Album`, `Song`).

### Screen 2: Now Playing / Album Detail & Rankings
1. **Top Navigation Bar:**
   * Left: Minimal back arrow (`←`).
   * Center: *Velora* script wordmark.
   * Right: Sparkle/AI-discovery icon button.
2. **Integration Pill:**
   * Centered soft-gray pill button: `Connect Spotify` with Spotify glyph.
3. **Stacked Fan Album Carousel (Hero):**
   * A centered primary rounded square album cover flanked by 2–3 angled, progressively scaled-down album sleeves fanned out on each side with soft drop shadows.
4. **Track / Album Metadata Block:**
   * Artist name (`Marc Demarco`) in secondary text.
   * Album title (`Rock And Roll Night Club`) in bold primary text.
   * Inline metadata: `2010 • 10 Tracks`.
5. **Minimal Transport Controls:**
   * Centered horizontal row: Rewind (`«`), Play/Pause circular icon (`▷`), Fast-Forward (`»`).
6. **Top Charts / Ranked Row:**
   * Horizontal scroll of vertical portrait artist/album cards (`3:4` aspect ratio) labeled with bold top-left rank numbers (`1`, `2`, `3`).

---

## 6. Signature Components

### Floating Glass Bottom Dock
* **Position:** Fixed `16px` above the home indicator, spanning full width minus horizontal padding.
* **Style:** Translucent frosted pill (`backdrop-filter: blur(20px)`) housing 5 circular icon buttons.
* **Items:** Home (active state: dark indigo solid circle with white icon), Library/Playlist, Quick Add (`+` white solid circle), Favorites/Diamond (VIP/Curated), Search.

### Tactile Vinyl-Ring Card
* Circular artwork inset inside a light-gray rounded rectangle card.
* Surrounded by a thin white/contrast outer ring and anchored with clustered mini-avatars at the card's bottom perimeter to signal social listening activity.

### Stacked Coverflow Carousel
* Center item: `scale(1.0)`, `rotate(0deg)`, `z-index: 10`, deep soft shadow.
* Adjacent items: `scale(0.85)`, `rotate(±6deg)`, `translateX(±40%)`, `z-index: 5`.
* Outer items: `scale(0.70)`, `rotate(±12deg)`, `translateX(±70%)`, `z-index: 1`.
```[cite: 2]

Let me know if you'd like this exported as a downloadable `.md` file or converted into **SwiftUI**, **React Native**, or **Tailwind CSS** code.