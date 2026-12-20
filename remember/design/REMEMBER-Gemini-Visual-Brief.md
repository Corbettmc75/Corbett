# REMEMBER — Gemini Image Generation Handoff Package

**App:** REMEMBER, a mobile-first spiritual awareness app (React PWA, iPhone first)
**Tagline:** *Withdraw your belief, not your love.*
**Purpose of this document:** a complete visual audit of the working app, plus a production-ready brief for generating every custom visual asset with Gemini so that all imagery feels like it comes from one spiritual universe.

> **How to use this with Gemini**
> 1. Upload this file and the reference screenshots (`REMEMBER-reference-screenshots.zip`, unzipped) to Gemini.
> 2. First ask Gemini to read **Part A: Unified Visual Style Guide** and confirm it understands the STYLE LOCK.
> 3. Then generate assets one at a time with the **individual prompts** in Part C, in the order of the **Asset Checklist** (Part D). Start with the Tier 1 assets.
> 4. Every individual prompt already ends with the STYLE LOCK sentence, so each prompt also works on its own.
> 5. Generate each asset at the largest size Gemini allows, in the stated aspect ratio, then export and crop it to the exact pixel dimensions given.

---

## Contents

- **Part A: Unified Visual Style Guide** (palette, light, materials, composition rules, do and don't, STYLE LOCK)
- **Part B: Production Rules** (image vs. code, transparency strategy, layering model, dimensions, formats, naming)
- **Part C: Asset Specifications** in 15 categories:
  1. App logo and home screen icon
  2. Homepage backgrounds
  3. Consciousness and awareness spheres
  4. Five A's exercise illustrations
  5. Interactive thought-form simulator
  6. Five spiritual AI companions
  7. Council of Wisdom
  8. Guided meditation artwork
  9. Daily spiritual lessons
  10. Journal and reflection backgrounds
  11. Sacred geometry and decorative elements
  12. Onboarding and welcome screens
  13. Navigation icons
  14. Loading and transition screens
  15. Achievement and completion visuals
- **Part D: Numbered Asset Checklist**
- **Part E: Screenshot Index** (the current app, for reference)

---

## Current app at a glance (audit summary)

The app already has a coherent look, drawn entirely in code. This is what exists today:

| Element | Current implementation | Audit finding |
|---|---|---|
| Global background | Canvas starfield: twinkling stars, rising gold motes, faint rotating Flower of Life | Beautiful, but flat midnight between the stars. **A painted nebula and light-veil layer would add depth.** |
| Awareness sphere (Home, Remember, onboarding, Five A's, meditation "sphere") | Canvas radial-gradient orb with halo rings, breathing and touch ripples | Strong. **Keep it in code.** Image textures (inner light swirl, corona) would make it richer. |
| Companion avatars | Small gradient orbs with a unicode glyph (◉ ♡ ? ✶ △) | **The biggest gap.** Glyphs read as placeholders. Each guide needs a distinct luminous emblem. |
| Meditation list | Small circular icons, no cover art | **Big gap.** Each of the 10 meditations needs cover art and a player backdrop. |
| Meditation player | 10 code-drawn scenes (ocean, leaf on stream, vesica, heart…) | Motion is good, but the scenes are sparse. **Painted backdrop layers under the code motion** would make them immersive. |
| Five A's | SVG cloud inside a sphere | The cloud reads as a "weather icon". It needs a soft, painterly thought-cloud sprite. |
| Simulator | SVG thought-form with animated states | Works. **Painted textures** for each state would make the four responses feel more different. |
| Program / Learn / Teaching cards | Text only, glass cards | Needs header art: week banners, lens illustrations, library section headers. |
| Journal / Insights / Check-ins | Text and SVG charts | Calm, but there's no emotional imagery. Needs empty-state illustrations and a soft paper-of-light texture. |
| Onboarding | Sphere and text over the starfield | Needs four distinct "chapter" backdrops. |
| Completion moments | Toast and text | **Gap.** Gentle, non-competitive completion "blooms" (no ranks, no trophies). |
| Navigation icons | 5 hand-drawn SVG line icons | Good. **Keep them in code**; refine only for consistency (spec given). |
| App icon | Simple SVG gold sphere | Needs a professional icon and splash screen. |

Screenshots of every screen are listed in **Part E**.

---

# PART A: UNIFIED VISUAL STYLE GUIDE

### A1. The universe in one sentence
*A vast, quiet night sky of deep midnight blue, where everything that appears (thoughts, guides, symbols) is made of soft living light, gently held by a larger, warmer golden light of awareness.*

### A2. The core metaphor
- **Awareness** is the light, the space and the sky: warm gold and soft white, always the largest and calmest element.
- **Thoughts and emotions** are forms that appear in that light: clouds, mists and small luminous shapes. They are never monsters, never evil and never frightening.
- **Love** is warm gold light *surrounding* a form, not destroying it.
- **Oneness** is many points of light that belong to one field: waves of one ocean, rays of one sun.
- **Individuality** stays visible inside oneness: each form keeps its own edge and color while sharing the light.

### A3. Master color palette (use these HEX values exactly)

| Role | Name | HEX | Use |
|---|---|---|---|
| Background deepest | Night 0 | `#03061A` | Edges, vignettes, bottom of screens |
| Background base | Night 1 | `#060B22` | Main app background |
| Background raised | Night 2 | `#0B1435` | Panels, sheet backgrounds |
| Background glow | Night 3 | `#142152` | Top-of-screen glow, nebula mid-tones |
| Indigo haze | Indigo | `#1E2A6B` | Nebula clouds (sparingly) |
| Awareness gold | Gold | `#E8C77A` | Primary light, accents |
| Light gold | Gold Light | `#F6DFA4` | Highlights, inner glows |
| Deep gold | Gold Deep | `#B8913F` | Shadows of gold, line art on dark |
| Core light | Soft White | `#F7F3EA` | Hottest centre of light |
| Pure core | Core White | `#FFF8E1` | Tiny brightest points only |
| Observer | Teal | `#8FD3D0` | The Observer, calm water, peace |
| Healer / tenderness | Rose | `#E9A3A0` | The Healer, heart, forgiveness |
| The One / mystery | Violet | `#B6A6F2` | The One, oneness, cosmos |
| Suppression / fog | Slate | `#8A93B8` | Suppressed emotion, mist |
| Resistance / heat | Coral | `#FF8A7A` | Resistance, agitation (sparingly) |
| Triggered warmth | Ember | `#F0A36B` | "I'm Triggered" warmth (with `#FFD9B0` → `#C0583E`) |
| Text on dark | Parchment | `#ECE7DC` | Never put generated text in images |

**Ratio rule:** in every image, about 70% of the area is midnight tones (Night 0 to Night 3), 20% is light (gold and white), and at most 10% is an accent color (teal, rose, violet, slate, coral). Gold always outshines the accents.

### A4. Light
- Light is **soft, volumetric and emissive**: it glows from inside forms, with gentle bloom and no hard specular highlights.
- Main light source: **a warm gold source** (the awareness sphere), usually upper-centre or centre.
- Secondary: faint cool starlight (`#C8CEEC`) on rims.
- No harsh lens flares, no anamorphic streaks, no neon, no lasers.

### A5. Materials and rendering
- **Medium:** luminous digital painting, somewhere between ethereal concept art and fine-art astrophotography. Soft-focus painterly gradients, gentle film grain of 2–3% noise, no visible brush gimmicks.
- **Forms:** soft edges, translucency, mist, liquid light, fine gold filament line work for sacred geometry (hair-thin, 1–2 px at final size).
- **Depth:** atmospheric perspective. Far elements are dimmer and bluer; near light is warmer.
- **Not:** 3D-plastic, cartoon, anime, clip-art, photoreal humans, glossy UI, chrome, cyberpunk.

### A6. Figures and faces
- **No human faces and no realistic people.** Guides are never portraits of real teachers (the companions are *inspired by* real authors and must not depict them).
- Human presence, where needed, is a **silhouette made of light** or a pair of open hands. Hands should be ambiguous in gender, age and ethnicity, and abstract.
- No religious iconography tied to one tradition (no crosses, Buddhas, deities or specific yantras). Sacred geometry is universal: Flower of Life, Seed of Life, Vesica Piscis, Metatron's cube, concentric circles.
- Nothing frightening: no dark entities, demons, eyes in the dark, or threatening shadows. Even "negative thought" visuals are soft and sympathetic.

### A7. Composition for a phone app
- Portrait-first, designed for a 390 × 844 pt screen (rendered at 3x).
- **Top 12% and bottom 14% stay quiet and dark** on every full-screen background. They sit behind the status bar, header, tab bar and thumb buttons.
- The light focal point sits in the **upper-middle third** (40–55% of the height from the top on Home and onboarding).
- Generous negative space. One focal idea per image.
- **No text, letters, numbers, logos or watermarks inside any image.** All words are added by the app.

### A8. Mood words
Sanctuary · stillness · reverent · tender · vast · warm · gentle · luminous · unhurried · intimate · timeless · hopeful.

### A9. Do and don't

| Do | Don't |
|---|---|
| Midnight blue fields with warm gold light | Purple-pink "galaxy wallpaper" saturation |
| Soft bloom, mist, translucency | Hard edges, lens flares, neon glow |
| Abstract luminous forms | Faces, realistic people, deities |
| Gentle symmetry, sacred geometry as faint filigree | Dense mandala clutter, busy patterns |
| Dark, quiet zones where UI text goes | Bright areas behind text or buttons |
| Sympathetic depictions of difficult emotions | Scary, dramatic or violent imagery |
| Consistent gold `#E8C77A` light source | Mixed white-blue "tech" lighting |

### A10. STYLE LOCK (paste at the end of any prompt)
> **STYLE LOCK:** Luminous ethereal digital painting for the REMEMBER meditation app. Deep midnight blue night (#060B22, #0B1435, #142152) with warm soft gold light (#E8C77A, #F6DFA4) and soft white core light (#F7F3EA). Soft volumetric glow and gentle bloom, fine 2% film grain, atmospheric depth, faint hair-thin gold sacred-geometry filigree where appropriate. Calm, reverent, tender, vast. No text, no letters, no logos, no watermark, no human faces, no realistic people, no religious icons, nothing frightening, no lens flares, no neon. Keep the top 12% and bottom 14% of the frame dark and quiet for app UI.

---

# PART B: PRODUCTION RULES

### B1. Image vs. code: the decision rule
- **Generate as an image:** painterly backgrounds, nebulae, textures, illustrative scenes, cover art, emblem art, mood illustrations, and the app icon and splash.
- **Keep in code (SVG, canvas, CSS):** anything that must **move with logic** (breathing, touch response, choice-driven state changes), **thin line icons**, **charts**, **text**, and **geometry that rotates**. For these, Gemini produces a **style reference** or a **texture layer**, and code does the animation.
- Each asset in Part C is labelled **IMAGE**, **CODE** or **HYBRID** (image textures layered under or over code motion).

### B2. Transparency strategy (important for Gemini)
Gemini usually cannot output true alpha transparency. For every asset marked "transparent":
- **Luminous assets** (glows, light, particles, spheres, halos): generate on **pure black `#000000`** and place them in the app with `mix-blend-mode: screen`, where black becomes invisible. Ask for "on a pure black background, nothing else in frame". **This is the preferred method.**
- **Solid assets** (clouds, leaves, emblems with dark parts): generate on a flat **chroma background `#00FF00`**. Remove it with a background-removal tool, then export a PNG or WebP with alpha.
- Never ask Gemini for a "checkerboard transparent background": it paints the checkerboard.

### B3. Layering model for animated scenes
Every animated scene is split into up to five layers, drawn bottom to top:

| Layer | Code | Content | Typical file |
|---|---|---|---|
| L0 Background | `bg` | Painted sky, nebula, water. Opaque. | WebP, full screen |
| L1 Midground | `mid` | Large soft forms (horizon, ocean, distant light). Screen-blended or alpha. | WebP on black, or PNG |
| L2 Subject | `fg` | The focal element (sphere, cloud, emblem). Usually code-driven, or a sprite. | PNG with alpha, or black for screen |
| L3 Particles | `ptc` | Motes, sparks, dust. A small sprite set, animated by code. | PNG sprites on black |
| L4 Light overlay | `lit` | Bloom, god-rays, vignette, light veil. Screen-blended. | WebP on black |

Code supplies the motion: parallax drift (L0 at 0.2x, L1 at 0.5x, L3 at 1x), breathing scale on L2, opacity crossfades between states, and **reduced motion** (all layers static, crossfades only).

### B4. Canonical dimensions
| Type | Pixels | Ratio | Notes |
|---|---|---|---|
| Full-screen background (iPhone Pro Max @3x) | **1290 × 2796** | 9:19.5 | Covers every iPhone. Crop the centre for smaller screens. |
| Tall scene layer (parallax headroom) | **1290 × 3200** | ~2:5 | Extra height so layers can drift |
| Square sprite / emblem | **1024 × 1024** | 1:1 | Displayed at 120–360 pt |
| Card header / banner | **1200 × 600** | 2:1 | Displayed full card width (~354 pt) |
| Cover art (meditation) | **1200 × 1500** | 4:5 | Displayed as a card thumbnail or hero |
| Wide band | **1290 × 900** | ~1.43:1 | Hero bands at the top of screens |
| App icon master | **1024 × 1024** | 1:1 | iOS. No transparency, no rounded corners (iOS masks them). |
| Particle sprite | **256 × 256** | 1:1 | On black, for screen blending |

### B5. Formats
- **WebP** (quality 82) for opaque backgrounds and painted art: much smaller than PNG.
- **PNG-24 with alpha** for chroma-keyed cut-outs, and the icon master.
- **WebP on black** for screen-blended light layers.
- **SVG** stays for icons, geometry and charts (code).
- Also keep a lossless master (PNG) of every generation in `/design/masters/`.

### B6. File naming and placement
`remember/public/art/<category>/<id>_<name>[@layer].<ext>`, for example `public/art/meditation/MED-02_ocean@bg.webp`. Filenames are lowercase kebab-case, as listed in each spec.

### B7. Performance budget
- Total art payload should stay below **6 MB**, so the app can cache everything for offline use.
- Full-screen WebP ≤ 350 KB. Sprites ≤ 120 KB. Covers ≤ 180 KB.

---

# PART C: ASSET SPECIFICATIONS

Each spec uses the same fields. "Clear zones" are where text and buttons sit and must stay dark and low-detail. Percentages are measured from the top-left of the frame.

---

## 1. App logo and home screen icon

### LOGO-01: App icon master
- **Type:** IMAGE
- **Filename:** `public/art/logo/logo-01_app-icon.png` (then export `icon-192.png`, `icon-512.png`, `apple-touch-icon-180.png`)
- **Location:** iPhone Home Screen, PWA install, browser tab. Replaces the current `public/icon.svg` (screenshot: none; see `public/icon-512.png` in the repo).
- **Purpose and meaning:** the single glowing sphere of awareness, the "I" that witnesses. A thin outer ring is the boundary of individuality held inside a larger light (oneness). It should read instantly at 60 px.
- **Dimensions:** 1024 × 1024 · **Ratio:** 1:1 · **Format:** PNG-24 · **Transparency:** none (iOS requires opaque; no pre-rounded corners)
- **Composition:** a sphere centred, diameter ≈ 46% of the canvas; soft halo to ≈ 80%; one hair-thin gold circle at ≈ 72% diameter; a faint Seed of Life filigree inside the halo at 8% opacity. Background is a radial gradient from Night 3 at the centre to Night 0 at the corners.
- **Clear zones:** the outer 10% margin has no important detail (the maskable icon crops to a circle at 80%).
- **Palette:** `#03061A` `#142152` `#E8C77A` `#F6DFA4` `#FFF8E1` `#B8913F`
- **Prompt:**
  > App icon, perfectly centered single glowing sphere of warm golden light on a deep midnight blue background, the sphere's core soft white (#FFF8E1) fading to gold (#E8C77A) then a gentle halo, one hair-thin gold ring around it, a barely visible Seed of Life geometry within the halo, radial background from #142152 at center to #03061A at corners, symmetric, minimal, iconic, readable at small size, flat square canvas, no rounded corners, no text. STYLE LOCK.
- **Animation and layering:** static. The in-app animated version is SPH-01 (code).

### LOGO-02: Wordmark lockup
- **Type:** HYBRID. Gemini generates the *symbol and light*; set the word "REMEMBER" in the app's serif type in a design tool, not in Gemini.
- **Filename:** `public/art/logo/logo-02_wordmark-light.png`
- **Location:** onboarding page 1 (above "REMEMBER"), About in Settings, the splash screen.
- **Purpose:** a soft gold light-trail horizon line beneath the wordmark: the moment of remembering, like dawn.
- **Dimensions:** 2400 × 600 · **Ratio:** 4:1 · **Format:** WebP on black (screen blend)
- **Composition:** a horizontal hair-thin luminous line through the vertical centre, brightest at the middle and fading to nothing at 10% and 90% of the width; tiny motes above it.
- **Clear zones:** the area above the line (y 15–45%) stays empty so the word can sit there.
- **Palette:** `#000000` `#E8C77A` `#F6DFA4` `#FFF8E1`
- **Prompt:**
  > A single delicate horizontal line of golden light on pure black, brightest at the center (#FFF8E1) and fading smoothly to nothing at both ends, soft bloom, a few tiny drifting gold motes above the line, extremely minimal, like the first light of dawn on a horizon, pure black background, nothing else. STYLE LOCK.
- **Animation:** code fades it in from the centre outward (scaleX 0→1 over 1.2 s).

### LOGO-03: Symbol mark (transparent)
- **Type:** IMAGE
- **Filename:** `public/art/logo/logo-03_symbol.webp`
- **Location:** splash screen, loading screen, share images, About.
- **Purpose:** the sphere-in-ring emblem without its background, for use on any surface.
- **Dimensions:** 1024 × 1024 · **Ratio:** 1:1 · **Format:** WebP on black (screen blend)
- **Composition:** the same as LOGO-01 but on pure black, with no background gradient.
- **Clear zones:** none.
- **Palette:** `#000000` `#E8C77A` `#F6DFA4` `#FFF8E1` `#B8913F`
- **Prompt:**
  > A glowing golden sphere of light with a soft halo and one hair-thin gold ring, faint Seed of Life filigree within the halo, centered on a pure black background, nothing else in frame. STYLE LOCK.
- **Animation:** code breathing (scale 1→1.035, 9 s cycle).

### LOGO-04: Maskable icon (Android and PWA)
- **Type:** IMAGE (derived from LOGO-01)
- **Filename:** `public/art/logo/logo-04_maskable-512.png`
- **Dimensions:** 512 × 512 · **Format:** PNG · **Transparency:** none
- **Composition:** the sphere within the central 60% safe circle; the background fills the whole canvas.
- **Prompt:** use LOGO-01 with the sphere scaled to 38% of the canvas (no new generation needed).

### LOGO-05: Launch splash (iOS startup image)
- **Type:** IMAGE
- **Filename:** `public/art/logo/logo-05_splash-1290x2796.webp`
- **Location:** shown while the installed app opens.
- **Purpose:** the first breath: a sphere rising in a vast quiet sky.
- **Dimensions:** 1290 × 2796 · **Ratio:** 9:19.5 · **Format:** WebP (plus a PNG copy for apple-touch-startup-image)
- **Composition:** the sphere centred at 42% height with diameter 30% of the width; faint concentric ripple rings; deep vignette.
- **Clear zones:** 55–70% height is kept dark for the wordmark, which is added in code.
- **Palette:** `#03061A` `#060B22` `#142152` `#E8C77A` `#F7F3EA`
- **Prompt:**
  > Tall portrait phone splash screen, a vast calm midnight blue night sky, a single softly glowing golden sphere of light centered at 42% height, faint concentric ripples of light expanding around it like on still water, scattered tiny stars, deep vignette at the edges, lower middle area left dark and empty. STYLE LOCK.
- **Animation:** static image. The app then crossfades into the live code sphere.

---

## 2. Homepage backgrounds

> Screenshot: `02-home.jpg`, `03-home-scrolled.jpg`. The Home screen scrolls. The background is fixed; cards scroll over it.

### BG-01: Celestial base sky (global background)
- **Type:** IMAGE (L0), placed under the existing code starfield
- **Filename:** `public/art/bg/bg-01_celestial-base.webp`
- **Location:** behind every screen (fixed). Replaces the flat CSS gradient in `body`.
- **Purpose:** the "sky of awareness": vast, calm and holding everything.
- **Dimensions:** 1290 × 2796 · **Ratio:** 9:19.5 · **Format:** WebP (opaque)
- **Composition:** a soft vertical gradient (Night 3 glow at the top centre, Night 1 in the middle, Night 0 at the bottom); two very soft indigo nebula wisps at 20–35% and 60–75% height; a faint Milky-Way-like haze diagonally from the top-right; **no** bright stars (stars come from code).
- **Clear zones:** everything is low-contrast. Maximum brightness anywhere is `#1E2A6B`, so text stays readable.
- **Palette:** `#03061A` `#060B22` `#0B1435` `#142152` `#1E2A6B`
- **Prompt:**
  > Tall portrait background, deep calm midnight blue night sky gradient, subtle soft glow at the top center (#142152) fading to near black (#03061A) at the bottom, two extremely faint indigo nebula wisps, a gentle diagonal haze of distant galaxy dust from the top right, very low contrast and very dark, no bright stars, no planets, restful, minimal, space for text everywhere. STYLE LOCK.
- **Animation:** static, or a 0.1x scroll parallax. The code starfield (L3) sits on top.

### BG-02: Nebula light veil (overlay)
- **Type:** IMAGE (L1/L4, screen blend)
- **Filename:** `public/art/bg/bg-02_light-veil.webp`
- **Location:** above BG-01 and below the cards on Home and onboarding.
- **Purpose:** the "flowing energy". Slow-moving veils of golden and violet light.
- **Dimensions:** 1290 × 3200 · **Ratio:** ~2:5 · **Format:** WebP on black
- **Composition:** 2–3 soft ribbons of light, mostly dim gold with one violet thread, flowing in S-curves from bottom-left to top-right. Peak brightness 35%.
- **Clear zones:** ribbons avoid 0–12% and 86–100% of the height.
- **Palette:** `#000000` `#B8913F` `#E8C77A` `#B6A6F2`
- **Prompt:**
  > On a pure black background, two or three very soft flowing ribbons of luminous mist, mostly dim warm gold with one faint violet thread, gently curving upward like silk in water, dreamy and slow, low brightness, wide empty black areas, nothing else in frame. STYLE LOCK.
- **Animation:** code translates it slowly upward (40 px over 60 s, looping) with opacity 0.35–0.55. Static when motion is reduced.

### BG-03: Home horizon glow (under the sphere)
- **Type:** IMAGE (L1, screen blend)
- **Filename:** `public/art/bg/bg-03_home-horizon.webp`
- **Location:** Home, behind the awareness sphere (top 45% of the screen).
- **Purpose:** the sphere rests above a faint luminous water horizon. "Still water reflects the sky": the calm mind.
- **Dimensions:** 1290 × 1290 · **Ratio:** 1:1 · **Format:** WebP on black
- **Composition:** a soft glow at the centre (where the code sphere sits, 50% / 42%), a faint horizontal reflective water line at 70% height with a gentle elongated reflection of the glow, and concentric ripple ellipses.
- **Clear zones:** 0–15% height (greeting text sits there).
- **Palette:** `#000000` `#E8C77A` `#F6DFA4` `#8FD3D0` (a hint on the ripples)
- **Prompt:**
  > On pure black, a soft warm golden glow in the upper center, below it a faint still-water horizon line with a gentle elongated golden reflection and a few delicate concentric elliptical ripples, very subtle hint of teal in the ripples, serene, minimal, nothing else in frame. STYLE LOCK.
- **Animation:** the ripples (code) expand when the sphere is touched. The image stays static, and its opacity rises from 0.6 to 0.85 on touch.

### BG-04: Dawn variant (morning, 5:00–11:00)
- **Type:** IMAGE (alternative to BG-01)
- **Filename:** `public/art/bg/bg-04_dawn.webp`
- **Location:** Home background in the morning (time-of-day theming).
- **Purpose:** morning remembrance: first light on the horizon of awareness.
- **Dimensions:** 1290 × 2796 · **Format:** WebP
- **Composition:** the same structure as BG-01, but the bottom 30% warms to a faint gold-rose dawn glow (`#3A2A3F` → `#6B4A3A`, kept dark).
- **Clear zones:** the bottom 14% stays dark enough for the tab bar (brightness ≤ 25%).
- **Palette:** `#060B22` `#142152` `#3A2A3F` `#6B4A3A` `#E8C77A`
- **Prompt:**
  > Tall portrait night sky just before dawn, deep midnight blue above, the lowest third warming very subtly into a muted rose-gold glow on the horizon, a few fading stars, quiet and hopeful, very dark overall so text remains readable. STYLE LOCK.
- **Animation:** code crossfades BG-01, BG-04 and BG-05 based on the time of day.

### BG-05: Evening variant (18:00–24:00)
- **Type:** IMAGE
- **Filename:** `public/art/bg/bg-05_evening.webp`
- **Location:** Home in the evening, and the evening integration check-in.
- **Purpose:** evening integration: the day settling into stillness.
- **Dimensions:** 1290 × 2796 · **Format:** WebP
- **Composition:** deeper and more violet than BG-01; a faint crescent-shaped light arc high in the top-left; calm.
- **Palette:** `#03061A` `#0B1435` `#2A2358` `#B6A6F2` `#E8C77A`
- **Prompt:**
  > Tall portrait deep evening sky, midnight blue with a faint violet depth, one soft thin crescent of golden light high in the upper left, gentle stillness, very dark and restful, nothing bright behind the center. STYLE LOCK.

---

## 3. Consciousness and awareness spheres

> Screenshots: `02-home.jpg` (Home sphere), `28-remember.jpg` (Remember Who I Am), `01-onboarding.jpg`, `19-meditation-player-sphere.jpg`. **The sphere stays code-driven** (canvas: breathing, touch-lean and ripples). Gemini provides textures that the canvas composites.

### SPH-01: Sphere inner light texture
- **Type:** HYBRID (texture drawn into the canvas orb)
- **Filename:** `public/art/sphere/sph-01_inner-light.webp`
- **Location:** inside every awareness sphere (Home, Remember, onboarding, meditations).
- **Purpose:** awareness is alive. Slow luminous currents inside the light suggest consciousness, not an object.
- **Dimensions:** 1024 × 1024 · **Ratio:** 1:1 · **Format:** WebP on black (screen blend)
- **Composition:** a circular field of soft swirling golden-white light currents, like a slow-motion sun surface made of silk; brightest at the centre; it fades to black at 48% radius (a hard circular boundary is not needed).
- **Clear zones:** none.
- **Palette:** `#000000` `#B8913F` `#E8C77A` `#F6DFA4` `#FFF8E1`
- **Prompt:**
  > On pure black, a circular field of soft swirling currents of golden and white light, like silk flowing inside a gentle sun, luminous and calm, brightest at the center and fading smoothly to black at the edge of the circle, no hard outline, centered, nothing else in frame. STYLE LOCK.
- **Animation:** code rotates it slowly (360° per 120 s), masked to the orb radius, at 0.35 opacity. Static when motion is reduced.

### SPH-02: Corona and halo rings
- **Type:** HYBRID (L4 overlay)
- **Filename:** `public/art/sphere/sph-02_corona.webp`
- **Location:** around the sphere on Home, Remember and the meditation "sphere" scene.
- **Purpose:** awareness extends beyond its centre. The field is larger than the form.
- **Dimensions:** 1024 × 1024 · **Format:** WebP on black
- **Composition:** an empty dark centre (36% diameter, where the code orb sits); around it a soft corona of fine radial light filaments and three hair-thin concentric rings at 55%, 72% and 90% diameter, the rings at 25% brightness.
- **Clear zones:** the centre 36% stays black.
- **Palette:** `#000000` `#E8C77A` `#F6DFA4` `#B8913F`
- **Prompt:**
  > On pure black, a soft golden corona of very fine radial light filaments surrounding an empty dark circular center, three hair-thin faint gold concentric rings at increasing distances, delicate, symmetrical, ethereal, nothing else in frame. STYLE LOCK.
- **Animation:** code counter-rotates it slowly and scales it 1→1.04 with the breath.

### SPH-03: Touch ripple sprite
- **Type:** HYBRID (particle, L3)
- **Filename:** `public/art/sphere/sph-03_ripple.webp`
- **Location:** where the user touches the sphere.
- **Purpose:** every touch of attention sends love outward.
- **Dimensions:** 512 × 512 · **Format:** WebP on black
- **Composition:** a single thin luminous ring with a soft inner glow, centred, ring diameter 80%.
- **Palette:** `#000000` `#F6DFA4` `#E8C77A`
- **Prompt:**
  > On pure black, a single thin glowing golden ring like a ripple of light on water, soft inner glow, centered, nothing else. STYLE LOCK.
- **Animation:** code scales it 0.2→1.6 and fades its opacity 0.8→0 over 1.4 s at the touch point.

### SPH-04 to SPH-08: Palette sphere set (five hues)
- **Type:** IMAGE (sprites), used where a static sphere is needed (cards, emblems, notifications); the code orb is used elsewhere.
- **Filenames:** `sph-04_sphere-gold.webp`, `sph-05_sphere-teal.webp`, `sph-06_sphere-rose.webp`, `sph-07_sphere-violet.webp`, `sph-08_sphere-white.webp`
- **Location:** companion list fallback, practice cards, meditation list icons, check-in headers.
- **Purpose:** one light in different colors: individuality within oneness.
- **Dimensions:** 512 × 512 each · **Format:** WebP on black
- **Composition:** a centred sphere, diameter 50%; soft halo to 90%; inner swirl like SPH-01.
- **Palettes:** gold `#FFFAEB/#F6DFA4/#E8C77A/#B8913F` · teal `#F0FFFC/#B6E8E4/#8FD3D0/#3E808C` · rose `#FFF2EE/#F6C4BA/#E9A3A0/#B06268` · violet `#F6F2FF/#D6CCFA/#B6A6F2/#6858AA` · white `#FFFFFF/#ECECF8/#C8CEEC/#6E78AA`
- **Prompt (swap the color names):**
  > On pure black, a single softly glowing sphere of [teal] light, core almost white, mid tone [#B6E8E4], edge [#8FD3D0], gentle halo, faint inner swirling light currents, centered, nothing else in frame. STYLE LOCK.
- **Animation:** static, or a code breathing scale.

---

## 4. Five A's exercise illustrations

> Screenshot: `12-five-as.jpg`. The current cloud is an icon-like SVG. The five steps are a **state machine in code**. Each step crossfades and transforms the layers below. Gemini supplies the sprite and the per-step light layers. **The visuals must never imply that the emotion has to disappear for the practice to "work".**

**Scene layer stack:** L0 `fa-bg` (BG-01) → L1 `fa-field` (the sphere field, code plus SPH-02) → L2 `fa-cloud` (FA-01 sprite, with a code transform per step) → L3 particles (GEO-07) → L4 per-step light overlay (FA-02 to FA-05).

### FA-01: Thought-cloud sprite
- **Type:** IMAGE sprite (L2)
- **Filename:** `public/art/fiveas/fa-01_thought-cloud.png`
- **Location:** inside the sphere in the Five A's, at every step.
- **Purpose:** a thought: soft, temporary and not the self. It should look gentle and slightly heavy, never ugly.
- **Dimensions:** 1024 × 768 · **Ratio:** 4:3 · **Format:** PNG with alpha (generate on `#00FF00`, then key it out)
- **Composition:** one soft cumulus-like wisp of mist, blue-grey with slate shadows, lit faintly from above by gold; slightly translucent edges; centred with a 10% margin.
- **Clear zones:** the centre 40% is smooth and low-detail, because the user's thought text is printed over it.
- **Palette:** `#8A93B8` `#5D6690` `#C8CEEC` `#E8C77A` (rim light), on `#00FF00` for keying
- **Prompt:**
  > A single soft small cloud of mist, blue-grey (#8A93B8) with gentle slate shadows and a faint warm gold rim light from above, translucent wispy edges, smooth calm center area, painterly and gentle, isolated and centered on a flat pure green (#00FF00) background, no other elements. STYLE LOCK.
- **Animation per step (code):** 1 Awareness: fade in, scale 0.6→1 inside a small sphere. 2 Allowance: the sphere expands, and the cloud keeps its size but becomes relatively smaller. 3 Acknowledgment: cloud opacity 1→0.45 and a slight blur. 4 Acceptance: FA-04 gold light wraps it. 5 Alignment: either "dissolve into light" (cloud fades into GEO-07 particles drifting upward) or "let it drift" (it translates off-screen to the right over 6 s).

### FA-02: Awareness (step 1 light layer)
- **Type:** IMAGE (L4, screen)
- **Filename:** `public/art/fiveas/fa-02_awareness-light.webp`
- **Purpose:** the first moment of noticing: a small light switches on around the thought.
- **Dimensions:** 1024 × 1024 · **Format:** WebP on black
- **Composition:** a small soft golden sphere outline (40% diameter) with a gentle inner glow; an empty centre.
- **Palette:** `#000000` `#E8C77A` `#F6DFA4`
- **Prompt:**
  > On pure black, a small softly glowing golden sphere of light seen as a luminous transparent bubble with a gentle inner glow and empty dark center, delicate, like the moment of first noticing, nothing else in frame. STYLE LOCK.

### FA-03: Allowance (step 2 expanded field)
- **Filename:** `public/art/fiveas/fa-03_allowance-field.webp` · **Type:** IMAGE (L4) · 1024 × 1024 · WebP on black
- **Purpose:** spaciousness. The light grows large enough to hold the thought without fighting it.
- **Composition:** a large luminous bubble (85% diameter), very soft, with faint concentric breathing rings; an empty centre.
- **Palette:** `#000000` `#E8C77A` `#F6DFA4` `#8FD3D0` (a hint)
- **Prompt:**
  > On pure black, a large spacious bubble of soft golden light filling most of the frame, faint concentric rings like slow breath, empty calm center, a whisper of teal at the outer edge, nothing else. STYLE LOCK.

### FA-04: Acceptance (step 4 golden embrace)
- **Filename:** `public/art/fiveas/fa-04_acceptance-embrace.webp` · **Type:** IMAGE (L4) · 1024 × 1024 · WebP on black
- **Purpose:** love surrounds the thought without believing its story. A warm embrace of light.
- **Composition:** a ring of warm gold light with soft inward-curling tendrils, like cupped hands of light, around an empty centre (55%).
- **Palette:** `#000000` `#E8C77A` `#F6DFA4` `#E9A3A0` (a hint of tenderness)
- **Prompt:**
  > On pure black, a warm embracing ring of golden light with soft inward curling tendrils like gentle cupped hands made of light, faint rose warmth, empty dark center, tender and protective, nothing else in frame. STYLE LOCK.

### FA-05: Acknowledgment veil (step 3)
- **Filename:** `public/art/fiveas/fa-05_acknowledgment-veil.webp` · **Type:** IMAGE (L4) · 1024 × 1024 · WebP on black
- **Purpose:** seeing beneath the thought: a soft light that makes the cloud translucent and reveals a tiny tender glow (the fear or need underneath) at its centre.
- **Composition:** a faint vertical shaft of soft white light from above onto the centre, and a tiny rose-gold ember at the centre.
- **Palette:** `#000000` `#F7F3EA` `#E9A3A0` `#E8C77A`
- **Prompt:**
  > On pure black, a faint soft vertical beam of white light from above illuminating the center, where a tiny tender rose-gold ember glows gently, compassionate and quiet, nothing else in frame. STYLE LOCK.

### FA-06: Alignment dissolve sprite sheet
- **Type:** IMAGE (L3 particles)
- **Filename:** `public/art/fiveas/fa-06_dissolve-motes.webp`
- **Purpose:** the thought returns to light. It is not destroyed but transformed.
- **Dimensions:** 1024 × 256 (4 frames of 256 × 256) · **Format:** WebP on black
- **Composition:** four separate soft gold motes of slightly different shapes (round, star-soft, elongated, tiny cluster).
- **Prompt:**
  > On pure black, four separate small soft glowing golden particles of light in a horizontal row, each slightly different: a round mote, a soft four-point sparkle, an elongated drifting wisp, a tiny cluster, evenly spaced, nothing else. STYLE LOCK.
- **Animation:** code emits 40 motes from the cloud's area. They rise with sinusoidal drift over 4 s and fade.

---

## 5. Interactive thought-form simulator

> Screenshot: `13-simulator.jpg`. A disclaimer reads: *"An illustrative metaphor, not a measurement of energy."* The four choices animate in code. Gemini supplies the **texture for each state**; code morphs scale, turbulence and opacity, and crossfades between textures.

**Layer stack:** L0 `sim-bg` (SIM-01) → L1 `sim-field` (an awareness field that grows and shrinks, from SIM-02) → L2 `sim-thought` (one of SIM-03 to SIM-07, crossfaded) → L3 particles → L4 the lesson card (UI).

### SIM-01: Field of awareness background
- **Type:** IMAGE (L0)
- **Filename:** `public/art/simulator/sim-01_field-bg.webp`
- **Location:** the full simulator canvas area (the top ~60% of the screen).
- **Purpose:** the space in which thoughts appear.
- **Dimensions:** 1290 × 1600 · **Ratio:** ~4:5 · **Format:** WebP
- **Composition:** a dark midnight field with a very faint circular luminosity at the centre and a few stars.
- **Clear zones:** the bottom 20% is darkest (the choice buttons sit below).
- **Palette:** `#03061A` `#060B22` `#142152`
- **Prompt:**
  > Portrait dark midnight blue space with a very faint circular luminosity at the center, sparse tiny stars, extremely calm and empty, darker toward the bottom. STYLE LOCK.

### SIM-02: Awareness field glow (scalable)
- **Filename:** `public/art/simulator/sim-02_awareness-glow.webp` · **Type:** HYBRID (L1) · 1024 × 1024 · WebP on black
- **Purpose:** awareness expands (Observe) or shrinks (Attach).
- **Composition:** a large soft radial gold-white glow with an extremely soft edge.
- **Prompt:**
  > On pure black, a large perfectly soft radial glow of pale gold and white light, very gentle falloff, centered, nothing else. STYLE LOCK.
- **Animation:** code scale: Attach 0.55, Resist 0.7, Observe 1.5, Love 1.3.

### SIM-03: Thought form, neutral (entry state)
- **Filename:** `public/art/simulator/sim-03_thought-neutral.png` · **Type:** IMAGE (L2) · 1024 × 1024 · PNG with alpha (key from `#00FF00`)
- **Purpose:** a thought as a floating form: an expression of consciousness (a *metaphysical lens*), soft and grey-blue.
- **Composition:** a rounded, slightly irregular orb of dense mist, grey-blue, with a gentle inner shadow; the centre 50% is smooth for the thought text.
- **Palette:** `#8A93B8` `#5D6690` `#C8CEEC`
- **Prompt:**
  > A rounded slightly irregular floating orb of dense soft mist, grey-blue (#8A93B8) with gentle inner shadow, smooth calm center area, soft edges, isolated on flat pure green (#00FF00) background, nothing else. STYLE LOCK.

### SIM-04: Thought form, Attach state
- **Filename:** `public/art/simulator/sim-04_thought-attach.png` · IMAGE (L2) · 1024 × 1024 · PNG with alpha
- **Purpose:** **Attachment:** believing and identifying. The thought becomes dense, heavy and enveloping, and fills the view.
- **Composition:** the same form, darker and denser (`#3A4170`), heavier at the bottom, with tendrils reaching outward toward the frame edges, as if it is enveloping the viewer. Still sympathetic, not scary.
- **Palette:** `#3A4170` `#5D6690` `#2A2F55` `#8A93B8`
- **Prompt:**
  > A dense heavy floating orb of dark blue-grey mist (#3A4170) with soft tendrils reaching outward toward the edges as if wanting to fill all space, heavier at the bottom, melancholic but not frightening, smooth center area, isolated on flat pure green (#00FF00) background. STYLE LOCK.
- **Animation:** code scales it 1→2.2 over 3 s, and the awareness field shrinks to 0.55.

### SIM-05: Thought form, Resist state
- **Filename:** `public/art/simulator/sim-05_thought-resist.png` · IMAGE (L2) · 1024 × 1024 · PNG with alpha
- **Purpose:** **Resistance:** fighting it makes it turbulent and gives it energy. What we resist persists.
- **Composition:** a turbulent form with jagged, flickering edges, coral-red heat at the rim (`#FF8A7A`), and agitated swirls inside. Energetic, not violent.
- **Palette:** `#8A93B8` `#FF8A7A` `#C0583E` `#3A4170`
- **Prompt:**
  > A turbulent agitated orb of swirling blue-grey mist with jagged flickering edges glowing faint coral red (#FF8A7A), restless inner swirls, energetic but not violent, smooth-ish center area, isolated on flat pure green (#00FF00) background. STYLE LOCK.
- **Animation:** code adds a 6–10 Hz jitter of ±6 px, scale 1→1.25, and rim opacity flicker. With reduced motion it is a static, slightly larger texture.

### SIM-06: Thought form, Observe state
- **Filename:** `public/art/simulator/sim-06_thought-observe.png` · IMAGE (L2) · 1024 × 1024 · PNG with alpha
- **Purpose:** **Observation:** the same thought, now small and light, drifting calmly in a large space.
- **Composition:** a lighter, more translucent form (`#C8CEEC` at 70%), softly defined, with a faint teal rim.
- **Palette:** `#C8CEEC` `#8FD3D0` `#8A93B8`
- **Prompt:**
  > A light translucent floating orb of pale silvery-blue mist (#C8CEEC) with a faint teal rim (#8FD3D0), calm and airy, softly defined, isolated on flat pure green (#00FF00) background. STYLE LOCK.
- **Animation:** scale 1→0.55; slow drift; the field expands to 1.5.

### SIM-07: Thought form, Love state
- **Filename:** `public/art/simulator/sim-07_thought-love.png` · IMAGE (L2) · 1024 × 1024 · PNG with alpha
- **Purpose:** **Love:** warm light surrounds it. It softens, warms and is allowed to integrate or pass.
- **Composition:** the form is now soft rose-gold mist, wrapped in a warm gold aura, with edges dissolving into light motes.
- **Palette:** `#E8C77A` `#F6DFA4` `#E9A3A0` `#FFF8E1`
- **Prompt:**
  > A soft floating orb of warm rose-gold mist wrapped in a gentle golden aura, edges dissolving into tiny motes of light, tender and peaceful, isolated on flat pure green (#00FF00) background. STYLE LOCK.
- **Animation:** crossfade from the current state over 2.5 s; then either integrate (scale 0.6, merge into SIM-02) or pass (drift upward and fade).

### SIM-08 to SIM-11: Lesson card emblems (×4)
- **Type:** IMAGE (small)
- **Filenames:** `sim-08_emblem-attach.webp`, `sim-09_emblem-resist.webp`, `sim-10_emblem-observe.webp`, `sim-11_emblem-love.webp`
- **Location:** the top-left of the lesson card after each choice.
- **Dimensions:** 256 × 256 · **Format:** WebP on black
- **Purpose:** an at-a-glance symbol for each response: a knot (attach), a spiral storm (resist), an open eye made of light rings (observe), a heart of light (love).
- **Prompts (one each):**
  > On pure black, a minimal luminous emblem of a soft knot of blue-grey light, centered, simple. STYLE LOCK.
  > On pure black, a minimal luminous emblem of a small spiral storm with a faint coral rim, centered, simple. STYLE LOCK.
  > On pure black, a minimal luminous emblem of concentric teal-gold rings forming an abstract open eye of light, centered, simple. STYLE LOCK.
  > On pure black, a minimal luminous emblem of a soft heart made of warm golden light, centered, simple. STYLE LOCK.

---

## 6. Five spiritual AI companions

> Screenshots: `14-companions.jpg`, `15-companion-observer.jpg`. These are currently a gradient orb with a unicode glyph, which is the most visible placeholder. **The companions must be abstract luminous emblems, not human portraits.** They are *inspired by* teachers but must never depict them.

**Shared spec for CMP-01 to CMP-05**
- **Type:** IMAGE
- **Dimensions:** 1024 × 1024 · **Ratio:** 1:1 · **Format:** WebP on black (screen blend); displayed at 64 pt (list), 120 pt (chat header) and 96 pt (council).
- **Composition:** a centred luminous orb (55% diameter) with an internal symbolic structure; the companion's color dominates and the shared gold rim ties all five together. **Each must remain recognizable at 64 pt.**
- **Clear zones:** none (the emblem only). The outer 15% fades to black.
- **Layering:** L2 emblem (static image) plus code breathing (scale 1→1.03, a 7 s cycle offset per companion) and a code halo in the companion color while it is "typing".

### CMP-01: The Observer
- **Filename:** `public/art/companions/cmp-01_observer.webp`
- **Inspired by:** Michael Singer and Eckhart Tolle (disidentification, presence)
- **Meaning:** the witness: the still seat behind all experience; "you are the one who notices".
- **Palette:** `#8FD3D0` `#B6E8E4` `#F0FFFC` `#3E808C` with a gold rim `#E8C77A`
- **Prompt:**
  > On pure black, a luminous teal sphere of calm light (#8FD3D0) containing a perfectly still central point of white light surrounded by quiet concentric rings like an abstract eye of pure awareness, utterly serene, thin gold rim, faint distant stars inside the sphere, centered, nothing else in frame. STYLE LOCK.

### CMP-02: The Healer
- **Filename:** `public/art/companions/cmp-02_healer.webp`
- **Inspired by:** A Course in Miracles and A Course in Love (forgiveness, fear into love)
- **Meaning:** tenderness. The heart opens; light passes through a wound and turns it into a window.
- **Palette:** `#E9A3A0` `#F6C4BA` `#FFF2EE` `#B06268` with gold `#E8C77A`
- **Prompt:**
  > On pure black, a luminous rose-colored sphere of soft light (#E9A3A0) with a gentle abstract heart-shaped bloom of warm light at its center, petals of light opening outward like a flower, a faint golden rim, tender and healing, centered, nothing else in frame. STYLE LOCK.

### CMP-03: The Questioner
- **Filename:** `public/art/companions/cmp-03_questioner.webp`
- **Inspired by:** Byron Katie (inquiry: "Is it true?", turnarounds)
- **Meaning:** clarity. A prism or lens that turns a belief around and reveals the light inside it.
- **Palette:** `#E8C77A` `#F6DFA4` `#FFF8E1` `#B8913F` with a hint of teal `#8FD3D0`
- **Prompt:**
  > On pure black, a luminous golden sphere containing a delicate clear crystal prism at its center that turns light around and splits it into soft gentle rays, sense of clarity and honest questioning, thin gold rim, centered, nothing else in frame. STYLE LOCK.

### CMP-04: The One
- **Filename:** `public/art/companions/cmp-04_the-one.webp`
- **Inspired by:** the Law of One (unity, polarity, service, free will)
- **Meaning:** unity holding polarity: many points of light in one field, light and shadow in balance. **Not** an alien or "entity" image. Avoid UFOs, beings and eyes in space.
- **Palette:** `#B6A6F2` `#D6CCFA` `#F6F2FF` `#6858AA` with gold `#E8C77A`
- **Prompt:**
  > On pure black, a luminous violet sphere (#B6A6F2) containing a tiny galaxy-like spiral of countless points of light all flowing into one bright center, gentle balance of light and soft shadow, a faint six-pointed starlight at the core, thin gold rim, cosmic and peaceful, no figures, centered, nothing else in frame. STYLE LOCK.

### CMP-05: The Integrator
- **Filename:** `public/art/companions/cmp-05_integrator.webp`
- **Inspired by:** all of the perspectives, translated into everyday action.
- **Meaning:** grounding: the light descends into the earth. A soft triangle (stability) holds the four colors of the other guides woven together.
- **Palette:** `#F6DFA4` `#E8C77A` `#8FD3D0` `#E9A3A0` `#B6A6F2`
- **Prompt:**
  > On pure black, a luminous pale-gold sphere containing a soft stable triangle of light at its center, with four delicate threads of teal, rose, gold and violet light weaving together into it, grounded and practical yet radiant, thin gold rim, centered, nothing else in frame. STYLE LOCK.

### CMP-06: Companion chat backdrop
- **Type:** IMAGE (L0)
- **Filename:** `public/art/companions/cmp-06_chat-bg.webp`
- **Location:** behind the chat messages (`15-companion-observer.jpg`); tinted in code with the companion color at 8%.
- **Purpose:** a private, intimate sanctuary: candle-like warmth in a dark room of stars.
- **Dimensions:** 1290 × 2796 · **Format:** WebP
- **Composition:** a very dark field; a soft pool of light at the top centre (behind the emblem header, 0–30% height) fading downward.
- **Clear zones:** 30–100% height is nearly uniform dark, for the message bubbles and composer.
- **Palette:** `#03061A` `#060B22` `#142152` `#E8C77A` (a trace)
- **Prompt:**
  > Tall portrait, very dark intimate midnight blue space, a soft pool of warm light at the top center fading gently downward, the rest almost uniformly dark and quiet, like sitting with a friend by candlelight under the stars. STYLE LOCK.

---

## 7. Council of Wisdom

> Screenshot: `16-council.jpg`. The user enters one situation. Five perspectives appear one after another, then a gold synthesis card.

### CNL-01: The council circle (header scene)
- **Type:** HYBRID. The image is the scene; code lights each seat as its perspective arrives.
- **Filename:** `public/art/council/cnl-01_circle.webp`
- **Location:** the top hero of the Council screen (1290 × 900 band) and the loading state while "convening".
- **Purpose:** five lights in a circle around one shared centre: many perspectives, one truth.
- **Dimensions:** 1290 × 900 · **Ratio:** ~1.43:1 · **Format:** WebP
- **Composition:** five evenly spaced soft orbs (teal, rose, gold, violet, pale gold) on an ellipse seen in gentle perspective, as if seated around a still pool of light; a faint Flower of Life on the pool's surface; the centre glows softly.
- **Clear zones:** the bottom 25% is dark (the title text overlaps it).
- **Palette:** `#060B22` `#8FD3D0` `#E9A3A0` `#E8C77A` `#B6A6F2` `#F6DFA4`
- **Prompt:**
  > Wide scene, five softly glowing orbs of light in teal, rose, gold, violet and pale gold arranged evenly in a circle as if seated around a still luminous pool, seen from a gentle elevated angle, faint Flower of Life pattern reflected on the pool surface, a soft shared light rising from the center, deep midnight blue surroundings, reverent council atmosphere, bottom quarter dark. STYLE LOCK.
- **Layering:** L0 the scene image; L4 five code "seat glows" placed at the orb positions (coordinates are taken after generation) that brighten in sequence; the reduced-motion version shows all five lit.

### CNL-02: Synthesis convergence light
- **Filename:** `public/art/council/cnl-02_synthesis.webp` · IMAGE (L4) · 1200 × 600 · WebP on black
- **Location:** the header of the gold synthesis card.
- **Purpose:** five streams of colored light braid into one golden thread: integration.
- **Prompt:**
  > On pure black, five delicate streams of light in teal, rose, gold, violet and pale gold flowing from the left and braiding together into a single radiant golden thread on the right, elegant and calm, nothing else in frame. STYLE LOCK.
- **Animation:** code reveals it left to right with a mask over 1.5 s.

### CNL-03: Perspective card glow strips (×5)
- **Type:** CODE. Use a CSS gradient in each companion's color; no image needed.

---

## 8. Guided meditation artwork

> Screenshots: `17-meditations.jpg` (list), `18-meditation-player-ocean.jpg`, `19-meditation-player-sphere.jpg`. Each meditation has a **cover** (list card and player intro) and a **player scene** made of layers. The current code animations (waves, leaf, vesica, heart) remain as L2 and L3 motion. Gemini paints L0 and L1 under them.

**Shared cover spec:** 1200 × 1500 · 4:5 · WebP · the focal element in the upper 60%; **bottom 35% kept dark** (the title and Short/Extended buttons overlap it).
**Shared scene spec:** L0 `@bg` 1290 × 2796 WebP opaque + L1 `@mid` 1290 × 3200 WebP on black (screen blend, parallax). **Clear zones:** 55–80% height (the large serif guidance text) must be dark and low-detail, and the bottom 14% (the transport controls) dark.
**Animation:** L0 static; L1 drifts upward at 0.2 px/s; code L2 motion stays as built; L4 bloom pulses with the narration segments. Reduced motion: static L0 and L1, with crossfades only on segment changes.

| ID | Meditation | Visual key | Meaning |
|---|---|---|---|
| MED-01 | Remembering Who I Am | sphere | Resting as the awareness behind every thought |
| MED-02 | The Ocean and the Wave | ocean | The wave was always ocean |
| MED-03 | Loving the Thought | thought | Meeting a thought with love without becoming it |
| MED-04 | Releasing Resistance | release | The fight leaving body and mind |
| MED-05 | Surrendering Control | surrender | Setting down what was never yours |
| MED-06 | Forgiving Myself | forgive | Light passing through, mercy for oneself |
| MED-07 | Returning to Oneness | oneness | Nothing is outside the whole |
| MED-08 | Falling in Love with Love | heart | Living from love itself |
| MED-09 | Releasing the Need to Be Right | right | Two circles becoming one |
| MED-10 | Resting in Awareness | rest | Doing nothing; still water |

### MED-01: Remembering Who I Am
- **Files:** `public/art/meditation/med-01_remembering@cover.webp`, `med-01_remembering@bg.webp`, `med-01_remembering@mid.webp`
- **Palette:** `#03061A` `#142152` `#E8C77A` `#F6DFA4` `#FFF8E1`
- **Cover prompt:**
  > Portrait 4:5, a single radiant golden sphere of awareness floating in a vast midnight blue sky, its light gently illuminating a faint sea of clouds far below, enormous calm space, the lower third dark. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, vast dark midnight blue sky above a faint distant sea of clouds lit very softly by a light above the frame, very dark, a large calm empty middle area. STYLE LOCK.
- **@mid prompt:**
  > On pure black, very faint wide concentric rings of golden light filling the frame like slow ripples of awareness, extremely subtle, nothing else. STYLE LOCK.
- **Code L2:** the existing breathing sphere.

### MED-02: The Ocean and the Wave
- **Files:** `med-02_ocean@cover.webp`, `@bg`, `@mid`
- **Palette:** `#03061A` `#0B1435` `#1E3A5C` `#8FD3D0` `#E8C77A`
- **Cover prompt:**
  > Portrait 4:5, a single gentle wave of luminous teal water rising from a calm night ocean, its crest catching soft golden moonlight, the wave clearly part of the endless ocean, stars above reflected below, lower third dark water. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, calm vast night ocean under a midnight blue sky, horizon at 45% height, soft golden moon-glow above the horizon reflected as a long shimmering path on the water, the middle band of the image dark and calm. STYLE LOCK.
- **@mid prompt:**
  > On pure black, soft horizontal bands of shimmering light reflections like moonlight on gentle ocean swells, faint teal and gold, nothing else. STYLE LOCK.
- **Code L2:** the existing rising-and-returning wave line.

### MED-03: Loving the Thought
- **Files:** `med-03_loving-thought@cover.webp`, `@bg`, `@mid`
- **Palette:** `#060B22` `#8A93B8` `#E8C77A` `#E9A3A0`
- **Cover prompt:**
  > Portrait 4:5, a small soft blue-grey cloud of mist gently held within a large warm halo of golden light, as if cradled, the cloud slightly translucent and glowing faintly rose at its center, midnight sky, tender, lower third dark. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, soft midnight blue sky with faint warm golden haze at center height, gentle and enveloping, very dark around the middle-lower text area. STYLE LOCK.
- **@mid:** reuse FA-04 (the acceptance embrace) at 70% scale.
- **Code L2:** the existing softening cloud (swap in the FA-01 sprite).

### MED-04: Releasing Resistance
- **Files:** `med-04_releasing-resistance@cover.webp`, `@bg`, `@mid`
- **Palette:** `#060B22` `#FF8A7A` (fading) `#E8C77A` `#8FD3D0`
- **Cover prompt:**
  > Portrait 4:5, a tight knot of glowing threads of light slowly loosening and unraveling into soft flowing ribbons, the tense coral color at the knot's center cooling into calm gold and teal as the threads relax, midnight background, lower third dark. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, deep midnight blue sky with a very faint warm glow fading upward into cool calm blue, restful, dark middle area. STYLE LOCK.
- **@mid prompt:**
  > On pure black, several long soft ribbons of golden and teal light flowing loosely downward like released threads, relaxed and slow, nothing else. STYLE LOCK.

### MED-05: Surrendering Control
- **Files:** `med-05_surrendering-control@cover.webp`, `@bg`, `@mid`
- **Palette:** `#03061A` `#0B1435` `#8FD3D0` `#E8C77A`
- **Cover prompt:**
  > Portrait 4:5, a single glowing golden leaf resting on a dark calm stream at night, carried gently by the current, soft reflections of stars on the water, peaceful trust, lower third dark water. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, a calm dark stream winding gently from top to bottom through a midnight landscape of soft shadowy banks, starlight reflected on the water, very dark and quiet, no people. STYLE LOCK.
- **@mid prompt:**
  > On pure black, soft flowing lines of shimmering reflected light like a gentle stream current, faint teal and gold, nothing else. STYLE LOCK.
- **Code L2:** the existing leaf. Replace the drawn leaf with the sprite **MED-05-leaf** (`med-05_leaf.png`, 512 × 512, PNG alpha; prompt: *"A single small golden glowing leaf, softly luminous veins, isolated on flat pure green (#00FF00) background. STYLE LOCK."*).

### MED-06: Forgiving Myself
- **Files:** `med-06_forgiving-myself@cover.webp`, `@bg`, `@mid`
- **Palette:** `#060B22` `#E9A3A0` `#F7F3EA` `#E8C77A`
- **Cover prompt:**
  > Portrait 4:5, a pair of softly glowing open hands made of light, abstract, ageless and genderless, held palms up, a gentle rose-gold light resting in them and passing through them like through a window, midnight background, merciful and warm, lower third dark. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, soft midnight blue with a gentle shaft of warm white-rose light descending from the top center, very soft, the middle and bottom dark and quiet. STYLE LOCK.
- **@mid prompt:**
  > On pure black, soft falling particles of rose-gold light like warm gentle rain of light, sparse, nothing else. STYLE LOCK.

### MED-07: Returning to Oneness
- **Files:** `med-07_oneness@cover.webp`, `@bg`, `@mid`
- **Palette:** `#03061A` `#B6A6F2` `#E8C77A` `#F6DFA4`
- **Cover prompt:**
  > Portrait 4:5, countless tiny points of light of many soft colors drifting from all directions and gently merging into one luminous golden field at the center, each point still faintly distinct as it joins, cosmic and peaceful, lower third dark. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, deep cosmic midnight sky with a very faint violet nebula, calm, dark center-lower region. STYLE LOCK.
- **@mid prompt:**
  > On pure black, a delicate faint web of light connecting many small points like a constellation of everything, extremely subtle, nothing else. STYLE LOCK.

### MED-08: Falling in Love with Love
- **Files:** `med-08_falling-in-love@cover.webp`, `@bg`, `@mid`
- **Palette:** `#060B22` `#E9A3A0` `#F6C4BA` `#E8C77A`
- **Cover prompt:**
  > Portrait 4:5, a softly pulsing abstract heart of rose-gold light (not a cartoon heart, more a blooming radiance with a heart-like shape) floating in midnight space, warm light radiating outward in gentle waves, lower third dark. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, midnight blue sky warmed by a faint rose-gold glow at center height, dreamy and tender, dark lower region. STYLE LOCK.
- **@mid prompt:**
  > On pure black, soft concentric waves of rose-gold light radiating outward, very faint, nothing else. STYLE LOCK.

### MED-09: Releasing the Need to Be Right
- **Files:** `med-09_need-to-be-right@cover.webp`, `@bg`, `@mid`
- **Palette:** `#060B22` `#8FD3D0` `#E9A3A0` `#E8C77A`
- **Cover prompt:**
  > Portrait 4:5, two softly glowing circles of light, one teal and one rose, overlapping gently to form a vesica piscis, the overlapping almond-shaped center glowing bright warm gold, midnight background, peaceful reconciliation, lower third dark. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, calm midnight sky, balanced and symmetrical soft glow at center height, dark lower area. STYLE LOCK.
- **@mid:** GEO-04 (vesica line art) at 30% opacity.

### MED-10: Resting in Awareness
- **Files:** `med-10_resting-awareness@cover.webp`, `@bg`, `@mid`
- **Palette:** `#03061A` `#0B1435` `#8FD3D0` `#F7F3EA`
- **Cover prompt:**
  > Portrait 4:5, perfectly still dark water at night reflecting a soft moon of white-gold light, a single slow ripple spreading across the mirror surface, nothing else, profound stillness, lower third dark water. STYLE LOCK.
- **@bg prompt:**
  > Tall portrait, perfectly still dark lake under a midnight sky, horizon at 40%, faint soft moonlight reflected in the mirror-like water, utterly calm, very dark. STYLE LOCK.
- **@mid prompt:**
  > On pure black, a few faint concentric elliptical ripples of light seen in perspective on water, extremely subtle, nothing else. STYLE LOCK.

### MED-11: Meditation list icon set (×10)
- **Type:** IMAGE (derived from the covers): a center-crop of each cover into a 256 × 256 circle.
- **Filenames:** `med-01_remembering@icon.webp` … `med-10_resting-awareness@icon.webp`
- **Location:** the round icons in the meditation list (`17-meditations.jpg`).
- **Composition:** crop around the focal element; no new generation needed.

### MED-12: Meditation completion backdrop
- See **ACH-02**.

---

## 9. Daily spiritual lessons

> Screenshots: `02-home.jpg` (Today's teaching card), `20-program.jpg`, `21-program-day.jpg`, `22-learn.jpg`. Teachings are tagged with one of six **lenses**. The 30-day program has five **weeks**. The library has seven **sections**.

**Shared spec, lesson banners:** 1200 × 600 · 2:1 · WebP (opaque, dark) · displayed as a header strip on a card. **Clear zones:** the left 55% stays dark, because the eyebrow and title text overlap it when the banner is used as a background. The focal element goes in the right 40%. **Animation:** a static image with a slow 4% scale-in on view (code). Static when motion is reduced.

### LSN-01 to LSN-06: Teaching lens illustrations
| ID | Filename | Lens | Meaning | Prompt (append STYLE LOCK) |
|---|---|---|---|---|
| LSN-01 | `lsn-01_lens-observer.webp` | Observer | The witness behind thoughts | *Wide banner, dark midnight left side, on the right a quiet teal-gold sphere of light watching small soft clouds drift past it.* |
| LSN-02 | `lsn-02_lens-love.webp` | Love | Love that surrounds without possessing | *Wide banner, dark left side, on the right a warm golden glow gently surrounding a small rose-tinted light like an embrace.* |
| LSN-03 | `lsn-03_lens-inquiry.webp` | Inquiry | Questioning what we believe | *Wide banner, dark left side, on the right a clear crystal prism turning a beam of light into soft gentle rays.* |
| LSN-04 | `lsn-04_lens-oneness.webp` | Oneness | All is one field | *Wide banner, dark left side, on the right many tiny lights flowing together into one soft violet-gold field.* |
| LSN-05 | `lsn-05_lens-imagination.webp` | Imagination | Assuming the feeling of the wish fulfilled (Neville) | *Wide banner, dark left side, on the right a soft golden doorway of light opening onto a dawn-lit landscape, dreamlike.* |
| LSN-06 | `lsn-06_lens-presence.webp` | Presence | Only this moment | *Wide banner, dark left side, on the right a single candle-like point of white-gold light on still dark water.* |

**Palette (all):** `#060B22` `#0B1435` + the lens accent (Observer `#8FD3D0`, Love `#E9A3A0`, Inquiry `#F6DFA4`, Oneness `#B6A6F2`, Imagination `#E8C77A`, Presence `#F7F3EA`).

### PRG-W1 to PRG-W5: 30-day program week banners
| ID | Filename | Week | Meaning | Prompt (append STYLE LOCK) |
|---|---|---|---|---|
| PRG-W1 | `prg-w1_becoming-the-observer.webp` | Week 1, Becoming the Observer | Stepping back to see | *Wide banner, dark left, on the right a figure-less vantage point: a soft golden sphere above a sea of drifting clouds seen from far above.* |
| PRG-W2 | `prg-w2_understanding-attachment.webp` | Week 2, Understanding Attachment | Seeing the threads that bind | *Wide banner, dark left, on the right fine luminous threads tied to a small heavy grey cloud, some threads glowing gold as they begin to loosen.* |
| PRG-W3 | `prg-w3_transforming-through-love.webp` | Week 3, Transforming Through Love | Fear softened by love | *Wide banner, dark left, on the right a grey mist slowly turning rose-gold where warm light touches it.* |
| PRG-W4 | `prg-w4_living-in-oneness.webp` | Week 4, Living in Oneness | Awareness in relationships and life | *Wide banner, dark left, on the right two soft lights side by side whose halos overlap into a shared golden glow, a faint city of lights far below.* |
| PRG-W5 | `prg-w5_integration.webp` | Days 29–30, Integration and Embodiment | Light becomes life | *Wide banner, dark left, on the right a golden light descending to a calm horizon and spreading along it as dawn.* |

**Palette:** `#060B22` `#142152` `#E8C77A` `#F6DFA4` + week accent (W1 teal, W2 slate, W3 rose, W4 violet, W5 gold).
**Location:** the top of each week section in `20-program.jpg`, and the header of the day reader `21-program-day.jpg`, above "WEEK 1 · DAY 6".

### LIB-01 to LIB-07: Understanding library section headers
| ID | Filename | Section | Prompt (append STYLE LOCK) |
|---|---|---|---|
| LIB-01 | `lib-01_responses.webp` | The Four Responses + Non-Engagement | *Wide banner, dark left, on the right five small soft orbs in a row: rose, coral, slate, gold, teal.* |
| LIB-02 | `lib-02_question.webp` | The Central Question | *Wide banner, dark left, on the right a golden light holding a small cloud without touching it, a question-like curve of light around them.* |
| LIB-03 | `lib-03_paradoxes.webp` | Living Paradoxes | *Wide banner, dark left, on the right a single wave that is clearly also the ocean, rendered in light.* |
| LIB-04 | `lib-04_tensions.webp` | Honest Contradictions | *Wide banner, dark left, on the right two lights of different colors facing each other with a soft bridge of light forming between them.* |
| LIB-05 | `lib-05_thoughtforms.webp` | Thought Forms (metaphysical lens) | *Wide banner, dark left, on the right small luminous forms condensing out of a field of soft light like mist into droplets.* |
| LIB-06 | `lib-06_new-practices.webp` | Practices You May Not Have Considered | *Wide banner, dark left, on the right an unlit lantern being lit by a small golden spark.* |
| LIB-07 | `lib-07_safety.webp` | When to Seek Help | *Wide banner, dark left, on the right a calm warm lighthouse glow on a gentle shore, safe and steady (no people).* |

**Location:** `22-learn.jpg` section cards (as backgrounds or a top strip).

---

## 10. Journal and reflection backgrounds

> Screenshots: `06-journal-tab.jpg`, `23-journal-entry.jpg`, `24-journal-edit.jpg`, `25-mirror.jpg`, `26-checkin-evening.jpg`, `07-insights-tab.jpg`.

### JRN-01: Paper of light texture
- **Type:** IMAGE (L1 texture, tiled)
- **Filename:** `public/art/journal/jrn-01_paper-of-light.webp`
- **Location:** behind the journal list, entry and edit screens, at 6% opacity over BG-01.
- **Purpose:** the journal as a sacred, private page: honesty written in light.
- **Dimensions:** 1024 × 1024 (seamless tile) · **Format:** WebP
- **Composition:** a very subtle fibrous handmade-paper texture in deep indigo with faint gold flecks; seamless on all edges.
- **Palette:** `#0B1435` `#142152` `#B8913F` (flecks)
- **Prompt:**
  > Seamless tileable texture, very subtle dark indigo handmade paper with faint soft fibers and rare tiny gold flecks, extremely low contrast, uniform, no vignette, no objects. STYLE LOCK.
- **Animation:** none.

### JRN-02: Journal empty state
- **Type:** IMAGE
- **Filename:** `public/art/journal/jrn-02_empty-journal.webp`
- **Location:** the Journal tab when there are no entries.
- **Purpose:** an invitation, not a void. An open book of light, its first page glowing softly.
- **Dimensions:** 1024 × 1024 · **Format:** WebP on black (screen)
- **Composition:** an open book seen from slightly above, its pages made of soft light, a small golden quill-like ray resting on it; centred in the upper 70%.
- **Palette:** `#000000` `#E8C77A` `#F6DFA4` `#F7F3EA`
- **Prompt:**
  > On pure black, an open book whose pages are made of soft glowing light, seen from slightly above, a delicate ray of golden light resting across the first page like a pen, inviting and gentle, nothing else in frame. STYLE LOCK.

### JRN-03: Reflection entry header
- **Filename:** `public/art/journal/jrn-03_entry-header.webp` · IMAGE · 1290 × 600 · WebP (opaque)
- **Location:** the top of the journal entry view (`23-journal-entry.jpg`), behind the title.
- **Purpose:** a quiet horizon, the calm after the storm.
- **Composition:** dark sky; at the bottom a faint calm water horizon with a soft gold line.
- **Clear zones:** the top 70% is dark (the title and intensity widget overlap it).
- **Prompt:**
  > Wide dark midnight sky banner with a faint calm water horizon near the bottom edge and a soft thin golden line of light along it, peaceful after-storm stillness, upper part very dark. STYLE LOCK.

### JRN-04: Relationship Mirror illustration
- **Type:** IMAGE
- **Filename:** `public/art/journal/jrn-04_mirror.webp`
- **Location:** the Relationship Mirror intro (`25-mirror.jpg`), above "What the mirror means".
- **Purpose:** two separate lights whose reflections meet on still water. Understanding without merging, with healthy boundaries.
- **Dimensions:** 1200 × 600 · **Format:** WebP (opaque)
- **Composition:** two soft orbs (teal left, rose right), clearly separate with space between them, reflected in still water below, where their reflections touch gently.
- **Clear zones:** the top 20% is dark.
- **Palette:** `#060B22` `#8FD3D0` `#E9A3A0` `#E8C77A`
- **Prompt:**
  > Wide banner, two separate soft glowing orbs of light, teal on the left and rose on the right, with clear space between them, hovering above perfectly still dark water where their reflections gently meet and overlap in a soft golden shimmer, respectful distance, calm, midnight sky. STYLE LOCK.

### JRN-05: Pause before responding (breathing ring backdrop)
- **Type:** HYBRID. The ring is code (`PauseRing`); the image is its glow.
- **Filename:** `public/art/journal/jrn-05_pause-glow.webp` · 1024 × 1024 · WebP on black
- **Prompt:**
  > On pure black, a soft circular warm ember glow, calm, centered, with a gentle cooler outer haze, nothing else. STYLE LOCK.
- **Animation:** code scales it with the 3–5 s breath.

### JRN-06 to JRN-09: Check-in headers (×4)
| ID | Filename | Check-in | Prompt (append STYLE LOCK) |
|---|---|---|---|
| JRN-06 | `jrn-06_checkin-awareness.webp` | Awareness check (9:30) | *Wide banner, dark left, on the right a soft beam of attention like a gentle spotlight of gold falling on a small flower of light.* |
| JRN-07 | `jrn-07_checkin-inventory.webp` | Emotional inventory (12:00) | *Wide banner, dark left, on the right three small translucent vessels of light holding softly glowing colors of different emotions.* |
| JRN-08 | `jrn-08_checkin-control.webp` | Release control (15:00) | *Wide banner, dark left, on the right abstract open hands made of light releasing a small glowing bird-like spark upward.* |
| JRN-09 | `jrn-09_checkin-evening.webp` | Evening integration (21:00) | *Wide banner, dark left, on the right the day's light settling as a soft golden glow into still dark water under the first stars.* |

**Spec:** 1200 × 600 · 2:1 · WebP · left 55% clear · palette `#060B22` `#142152` `#E8C77A` + accent.

### JRN-10: Insights empty state
- **Filename:** `public/art/journal/jrn-10_insights-empty.webp` · IMAGE · 1024 × 1024 · WebP on black
- **Location:** Insights when there is no data.
- **Purpose:** a seedling of light: every return counts. No pressure.
- **Prompt:**
  > On pure black, a tiny seedling made of soft golden light sprouting from a small glowing point, two delicate leaves, gentle and hopeful, nothing else in frame. STYLE LOCK.
- **Note:** charts stay **CODE** (SVG). Do not generate charts.

---

## 11. Sacred geometry and decorative elements

> These are best kept as **vector code** (crisp at any size, animatable rotation, tiny file size). Gemini's role is to produce **style references**. Ask for them as flat line art on black, then vectorize them (or redraw them in SVG) so the line weight matches.

### GEO-01: Flower of Life
- **Type:** CODE (SVG). Gemini makes the reference.
- **Filename (reference):** `design/reference/geo-01_flower-of-life.png` → implementation `src/components/geometry/FlowerOfLife.svg`
- **Location:** the global starfield (very faint, rotating), Council pool and Declaration.
- **Meaning:** creation as one pattern; every circle is distinct and all are part of one whole.
- **Dimensions:** 2048 × 2048 reference · stroke 1.5 px at 1x · color `#B8913F` at 6–12% opacity in the app
- **Prompt:**
  > Precise Flower of Life sacred geometry, 19 overlapping circles in a hexagonal arrangement enclosed by two concentric circles, hair-thin even golden lines (#B8913F) on pure black, perfectly symmetric, technical line art, no glow, no fill. STYLE LOCK.
- **Animation:** rotate 360° per 240 s; static when motion is reduced.

### GEO-02: Seed of Life mandala (Declaration)
- **Type:** HYBRID. The SVG lines are code; Gemini paints a glow layer.
- **Files:** `design/reference/geo-02_seed-of-life.png`, `public/art/geometry/geo-02_mandala-glow.webp` (1290 × 1290, WebP on black)
- **Location:** behind the declaration lines (`27-declaration.jpg`).
- **Meaning:** the eight lines of the declaration arise from one centre.
- **Prompt (glow):**
  > On pure black, a soft luminous golden mandala glow based on the Seed of Life, seven overlapping circles rendered as gentle light rather than lines, an eight-fold faint starburst behind, centered, ethereal. STYLE LOCK.
- **Animation:** code rotates the SVG lines (360° per 180 s). The glow pulses 0.5→0.8 as each declaration line appears.

### GEO-03: Metatron's cube
- **Type:** CODE (SVG). Gemini makes the reference.
- **Reference filename:** `design/reference/geo-03_metatrons-cube.png`
- **Location:** the Insights page header and loading screens (at 5% opacity).
- **Prompt:**
  > Precise Metatron's Cube sacred geometry, thirteen circles connected by straight lines, hair-thin golden lines on pure black, perfectly symmetric line art, no glow. STYLE LOCK.

### GEO-04: Vesica Piscis
- **Type:** CODE (SVG). Gemini makes the reference.
- **Reference filename:** `design/reference/geo-04_vesica-piscis.png`
- **Location:** the "Need to Be Right" meditation and Relationship Mirror.
- **Meaning:** two whole beings overlapping without either losing itself.
- **Prompt:**
  > Precise vesica piscis, two equal overlapping circles, hair-thin golden lines on pure black, the almond-shaped overlap very faintly filled with warm light. STYLE LOCK.

### GEO-05: Ornamental divider
- **Type:** IMAGE
- **Filename:** `public/art/geometry/geo-05_divider.webp` · 1200 × 120 · WebP on black (screen)
- **Location:** between sections in long readings (Learn, Program day) and the Declaration end.
- **Prompt:**
  > On pure black, a delicate horizontal ornamental divider of hair-thin golden light: a small central circle with a dot, two thin lines extending left and right fading to nothing, tiny symmetric dots, elegant and minimal. STYLE LOCK.

### GEO-06: Corner filigree (×1, mirrored in code)
- **Filename:** `public/art/geometry/geo-06_corner.webp` · 512 × 512 · WebP on black
- **Location:** the corners of the Declaration and completion cards.
- **Prompt:**
  > On pure black, an elegant corner ornament of hair-thin golden arcs and small circles from sacred geometry, placed in the top-left corner, fading toward the center, minimal. STYLE LOCK.

### GEO-07: Energy mote particle sprites
- **Type:** IMAGE (L3), used by the code starfield, Five A's dissolve and completion blooms
- **Filename:** `public/art/particles/geo-07_motes.webp` · 1024 × 256 (4 frames of 256) · WebP on black
- **Prompt:**
  > On pure black, four separate soft glowing particles of light in a row: a warm gold round mote, a pale white tiny star, a soft violet wisp, a teal glimmer, evenly spaced, nothing else. STYLE LOCK.

### GEO-08: Star sprite
- **Filename:** `public/art/particles/geo-08_star.webp` · 128 × 128 · WebP on black
- **Prompt:**
  > On pure black, a single tiny soft white-gold star with a very subtle four-point glow, centered, nothing else. STYLE LOCK.

---

## 12. Onboarding and welcome screens

> Screenshot: `01-onboarding.jpg`. There are four pages: Welcome, "You are the awareness", the four responses, and personalization. The code sphere remains as the subject layer on each page. Each page gets its own L0 backdrop, crossfaded as the user swipes.

**Shared spec:** 1290 × 2796 · 9:19.5 · WebP · **clear zones:** 45–80% height (title, tagline and body text) must be dark and low-detail; the bottom 14% is dark (Continue button); 0–8% (the Skip link) is dark. The focal light sits in 15–40%, behind the code sphere.
**Animation:** crossfade 600 ms between pages; L1 parallax shifts 12 px with the swipe direction; static when motion is reduced.

### OB-01: Welcome ("REMEMBER: Withdraw your belief, not your love")
- **Filename:** `public/art/onboarding/ob-01_welcome.webp`
- **Meaning:** arrival: the light was always here.
- **Palette:** `#03061A` `#142152` `#E8C77A` `#F6DFA4`
- **Prompt:**
  > Tall portrait, vast calm midnight blue sky, a soft golden radiance high in the upper third as if a sun of awareness is gently rising behind the clouds, faint Flower of Life filigree within the glow, the middle and lower areas very dark and empty for text. STYLE LOCK.

### OB-02: "You are the awareness experiencing your thoughts"
- **Filename:** `public/art/onboarding/ob-02_awareness.webp`
- **Meaning:** you are the sky, not the weather.
- **Prompt:**
  > Tall portrait, an immense dark sky seen from above with small soft clouds drifting through it far below, a large calm golden light in the upper third holding all of it, sense of vast spaciousness, middle and lower areas dark. STYLE LOCK.

### OB-03: The four responses
- **Filename:** `public/art/onboarding/ob-03_four-responses.webp`
- **Meaning:** four ways to meet a thought. Healing is the gentlest light.
- **Prompt:**
  > Tall portrait, midnight sky with four faint small lights arranged in a gentle arc in the upper third: a dense grey one, a flickering coral one, a dim veiled slate one, and a warm radiant gold one that is softest and brightest, the rest dark and empty. STYLE LOCK.

### OB-04: Personalization ("Everything stays on this device")
- **Filename:** `public/art/onboarding/ob-04_sanctuary.webp`
- **Meaning:** a private sanctuary, safe and yours.
- **Prompt:**
  > Tall portrait, a calm secluded sanctuary of light at night, a soft golden glow in the upper third like a lantern inside a gentle dome of stars, sheltered and private, the lower areas dark and empty for controls. STYLE LOCK.

---

## 13. Navigation icons

> Screenshot: the bottom tab bar on any tab screen, e.g. `02-home.jpg`. **Keep these as CODE (SVG).** Line icons must be pixel-crisp, recolorable (inactive `rgba(236,231,220,.45)`, active `#E8C77A` with a glow) and tiny in file size. Generated raster icons would look blurry and can't change state.

**Gemini's role:** generate one **style reference sheet** so a designer can redraw the icons consistently. Do not ship the raster.

### NAV-REF: Icon style reference sheet
- **Type:** reference only
- **Filename:** `design/reference/nav-ref_icon-sheet.png` · 2400 × 600 · 4:1
- **Spec for the redraw (SVG):** 24 × 24 viewBox · 1.5 px stroke · round caps and joins · no fills · optical size 22 px · gold `#E8C77A` active, parchment 45% inactive.
- **Prompt:**
  > A clean icon style sheet on deep midnight blue (#060B22): five minimal line icons in hair-thin gold (#E8C77A) strokes, evenly spaced in a row, consistent 1.5px stroke weight and rounded line caps: (1) Home — a small circle within a larger faint circle (a sphere of awareness), (2) Practice — a circle with four short rays like a gentle sun, (3) Transform — a soft five-point star, (4) Journal — a bookmark-shaped page with two lines, (5) Insights — three vertical bars of increasing height on a baseline; flat vector style, no text, no glow, no shading.

| ID | Tab | Current SVG (keep) | Meaning |
|---|---|---|---|
| NAV-01 | Home | Sphere within a halo | Return to the awareness that you are |
| NAV-02 | Practice | Sun with four rays | Daily light, repetition |
| NAV-03 | Transform | Star | A thought turned into light |
| NAV-04 | Journal | Page or bookmark | Honest reflection |
| NAV-05 | Insights | Rising bars | Patterns, not rank |

Utility icons (back chevron, settings gear, microphone, speak, play, pause, skip, close) are also **CODE**. Follow the same stroke spec.

---

## 14. Loading and transition screens

### LD-01: Launch splash
- See **LOGO-05**.

### LD-02: Loading breath orb
- **Type:** CODE. A small SPH-04 gold sprite with a CSS breathing scale (4 s in, 6 s out). No new art is needed.

### LD-03: Page transition light veil
- **Type:** HYBRID (L4)
- **Filename:** `public/art/transition/ld-03_light-veil.webp` · 1290 × 2796 · WebP on black
- **Location:** a brief overlay when entering immersive screens (meditation player, Remember Who I Am, Declaration).
- **Purpose:** crossing a threshold into stillness.
- **Composition:** a soft vertical curtain of golden mist, brightest at the centre line, fading to black at the sides.
- **Prompt:**
  > On pure black, a soft vertical curtain of golden luminous mist, brightest along the vertical center line and fading smoothly to black at both sides, gentle and veil-like, nothing else. STYLE LOCK.
- **Animation:** opacity 0→0.6→0 over 900 ms with scaleX 0.6→1.4. With reduced motion, a simple 300 ms fade.

### LD-04: Remember Who I Am immersive backdrop
- **Type:** IMAGE (L0)
- **Filename:** `public/art/transition/ld-04_remember-bg.webp` · 1290 × 2796 · WebP
- **Location:** `28-remember.jpg`, behind the full-screen sphere.
- **Purpose:** "You are not the weather. You are the sky." This is the deepest, most spacious backdrop in the app.
- **Clear zones:** 60–80% (the guidance line) is dark, and the bottom 10% (dots and "Tap anywhere") is dark.
- **Prompt:**
  > Tall portrait, the most vast and silent midnight sky imaginable, very soft light at 40% height radiating gently in all directions, faint high-altitude clouds far below lit from above, infinite space, the lower middle dark. STYLE LOCK.
- **Layering:** L0 this image, L2 the code sphere, L4 SPH-02 corona, L3 code motes.

### LD-05: "I'm Triggered" pause backdrop
- **Type:** IMAGE (L0)
- **Filename:** `public/art/transition/ld-05_triggered-pause.webp` · 1290 × 2796 · WebP
- **Location:** `10-triggered-start.jpg`, the first screen after tapping "I'm Triggered".
- **Purpose:** immediate safety and grounding. Warmth meets agitation and slows it down. It must feel **calming within one second**, with no red alarm.
- **Composition:** the upper 45% holds a soft ember-warm glow (`#F0A36B` at low intensity) cooling outward into a calm midnight; very gentle horizontal stillness lines (like a calm lake) at 55%.
- **Clear zones:** 45–100% is dark, for the "Pause…" text and the mode cards.
- **Palette:** `#060B22` `#0B1435` `#F0A36B` `#FFD9B0` `#E8C77A`
- **Prompt:**
  > Tall portrait, a soft warm ember glow in the upper area gently cooling outward into calm deep midnight blue, below it faint still horizontal lines like a quiet lake, soothing, grounding, the lower half dark and empty. STYLE LOCK.

### LD-06: Offline and reconnect state
- **Type:** CODE. A text notice is enough; no art is needed.

---

## 15. Achievement and completion visuals

> **Philosophy rule:** no ranks, trophies, levels, medals, streak flames or scores. Completion visuals celebrate *a moment of remembering*, not status. Frame each one as a bloom, a light or a gift.

**Shared spec:** WebP on black (screen blend) · shown centred in a completion card or sheet · **Animation:** code scale 0.85→1 with opacity 0→1 over 1.2 s, then a slow breath; the GEO-07 particles drift up for 3 s; a soft `chime()` (code). With reduced motion, a fade only.

| ID | Filename | Moment | Meaning | Dimensions | Prompt (append STYLE LOCK) |
|---|---|---|---|---|---|
| ACH-01 | `ach-01_practice-bloom.webp` | Any practice completed | A lotus-like bloom of light opening | 1024 × 1024 | *On pure black, an abstract flower of soft golden light opening its petals, luminous center, gentle motes rising, nothing else in frame.* |
| ACH-02 | `ach-02_meditation-complete.webp` | Meditation finished | Settled stillness: a ripple fading on a lake | 1290 × 1290 | *On pure black, a single last ripple of golden light fading on perfectly still dark water reflecting one soft star, nothing else.* |
| ACH-03 | `ach-03_day-complete.webp` | A 30-day program day completed | A lantern lit along a path | 1024 × 1024 | *On pure black, a small glowing lantern of golden light newly lit, warm and modest, tiny sparks around it, nothing else.* |
| ACH-04 | `ach-04_week-constellation.webp` | A program week finished (7 days explored, not required in sequence) | Seven stars forming a gentle constellation | 1200 × 600 | *On pure black, seven soft golden stars connected by hair-thin lines of light forming a gentle flowing constellation, nothing else.* |
| ACH-05 | `ach-05_program-integration.webp` | All 30 days explored | The light becoming the sky: integration | 1290 × 2796 | *Tall portrait on pure black, thirty small lights rising and merging into one vast soft golden dawn across the upper sky, deeply peaceful, lower half dark.* |
| ACH-06 | `ach-06_journal-saved.webp` | A journal entry saved | A page sealed with light | 512 × 512 | *On pure black, a small softly glowing folded page of light with a tiny golden seal of light, nothing else.* |
| ACH-07 | `ach-07_trigger-met.webp` | "I'm Triggered" finished | The storm was met: calm water with a gold reflection | 1024 × 1024 | *On pure black, calm dark water after a storm with a soft golden light reflected in its stillness, a few dissolving clouds, nothing else.* |
| ACH-08 | `ach-08_declaration.webp` | Declaration completed | A radiant eight-fold star of light | 1024 × 1024 | *On pure black, a radiant soft eight-pointed star of golden light with gentle rays, sacred and calm, nothing else.* |

**Palette (all):** `#000000` `#E8C77A` `#F6DFA4` `#FFF8E1` `#B8913F` (+ a trace of teal or rose where noted).

---

# PART D: NUMBERED ASSET CHECKLIST

**Generation priority:** **Tier 1** has the biggest visible impact (icon, companions, meditation covers, home background, Five A's cloud, simulator states, onboarding). **Tier 2** adds depth and polish. **Tier 3** is references and nice-to-haves.

Legend: **I** = generate as an image · **H** = hybrid (image textures plus code motion) · **C** = keep in code (Gemini makes a reference only, or nothing)

| # | ID | File | Type | Size | Tier | ☐ |
|---|---|---|---|---|---|---|
| 1 | LOGO-01 | logo-01_app-icon.png | I | 1024×1024 | 1 | ☐ |
| 2 | LOGO-02 | logo-02_wordmark-light.png | H | 2400×600 | 2 | ☐ |
| 3 | LOGO-03 | logo-03_symbol.webp | I | 1024×1024 | 2 | ☐ |
| 4 | LOGO-04 | logo-04_maskable-512.png | I (derived) | 512×512 | 1 | ☐ |
| 5 | LOGO-05 | logo-05_splash-1290x2796.webp | I | 1290×2796 | 1 | ☐ |
| 6 | BG-01 | bg-01_celestial-base.webp | I | 1290×2796 | 1 | ☐ |
| 7 | BG-02 | bg-02_light-veil.webp | H | 1290×3200 | 2 | ☐ |
| 8 | BG-03 | bg-03_home-horizon.webp | H | 1290×1290 | 1 | ☐ |
| 9 | BG-04 | bg-04_dawn.webp | I | 1290×2796 | 3 | ☐ |
| 10 | BG-05 | bg-05_evening.webp | I | 1290×2796 | 3 | ☐ |
| 11 | SPH-01 | sph-01_inner-light.webp | H | 1024×1024 | 1 | ☐ |
| 12 | SPH-02 | sph-02_corona.webp | H | 1024×1024 | 2 | ☐ |
| 13 | SPH-03 | sph-03_ripple.webp | H | 512×512 | 3 | ☐ |
| 14 | SPH-04 | sph-04_sphere-gold.webp | I | 512×512 | 2 | ☐ |
| 15 | SPH-05 | sph-05_sphere-teal.webp | I | 512×512 | 2 | ☐ |
| 16 | SPH-06 | sph-06_sphere-rose.webp | I | 512×512 | 2 | ☐ |
| 17 | SPH-07 | sph-07_sphere-violet.webp | I | 512×512 | 2 | ☐ |
| 18 | SPH-08 | sph-08_sphere-white.webp | I | 512×512 | 3 | ☐ |
| 19 | FA-01 | fa-01_thought-cloud.png | I | 1024×768 | 1 | ☐ |
| 20 | FA-02 | fa-02_awareness-light.webp | H | 1024×1024 | 2 | ☐ |
| 21 | FA-03 | fa-03_allowance-field.webp | H | 1024×1024 | 2 | ☐ |
| 22 | FA-04 | fa-04_acceptance-embrace.webp | H | 1024×1024 | 1 | ☐ |
| 23 | FA-05 | fa-05_acknowledgment-veil.webp | H | 1024×1024 | 2 | ☐ |
| 24 | FA-06 | fa-06_dissolve-motes.webp | H | 1024×256 | 2 | ☐ |
| 25 | SIM-01 | sim-01_field-bg.webp | I | 1290×1600 | 2 | ☐ |
| 26 | SIM-02 | sim-02_awareness-glow.webp | H | 1024×1024 | 2 | ☐ |
| 27 | SIM-03 | sim-03_thought-neutral.png | I | 1024×1024 | 1 | ☐ |
| 28 | SIM-04 | sim-04_thought-attach.png | I | 1024×1024 | 1 | ☐ |
| 29 | SIM-05 | sim-05_thought-resist.png | I | 1024×1024 | 1 | ☐ |
| 30 | SIM-06 | sim-06_thought-observe.png | I | 1024×1024 | 1 | ☐ |
| 31 | SIM-07 | sim-07_thought-love.png | I | 1024×1024 | 1 | ☐ |
| 32 | SIM-08 | sim-08_emblem-attach.webp | I | 256×256 | 3 | ☐ |
| 33 | SIM-09 | sim-09_emblem-resist.webp | I | 256×256 | 3 | ☐ |
| 34 | SIM-10 | sim-10_emblem-observe.webp | I | 256×256 | 3 | ☐ |
| 35 | SIM-11 | sim-11_emblem-love.webp | I | 256×256 | 3 | ☐ |
| 36 | CMP-01 | cmp-01_observer.webp | I | 1024×1024 | 1 | ☐ |
| 37 | CMP-02 | cmp-02_healer.webp | I | 1024×1024 | 1 | ☐ |
| 38 | CMP-03 | cmp-03_questioner.webp | I | 1024×1024 | 1 | ☐ |
| 39 | CMP-04 | cmp-04_the-one.webp | I | 1024×1024 | 1 | ☐ |
| 40 | CMP-05 | cmp-05_integrator.webp | I | 1024×1024 | 1 | ☐ |
| 41 | CMP-06 | cmp-06_chat-bg.webp | I | 1290×2796 | 2 | ☐ |
| 42 | CNL-01 | cnl-01_circle.webp | H | 1290×900 | 1 | ☐ |
| 43 | CNL-02 | cnl-02_synthesis.webp | H | 1200×600 | 2 | ☐ |
| 44 | CNL-03 | (card glow strips) | C | none | none | ☐ |
| 45 | MED-01 | med-01_remembering @cover/@bg/@mid | I+H | 1200×1500 / 1290×2796 / 1290×3200 | 1 | ☐ |
| 46 | MED-02 | med-02_ocean @cover/@bg/@mid | I+H | as above | 1 | ☐ |
| 47 | MED-03 | med-03_loving-thought @cover/@bg | I+H | as above | 1 | ☐ |
| 48 | MED-04 | med-04_releasing-resistance @cover/@bg/@mid | I+H | as above | 1 | ☐ |
| 49 | MED-05 | med-05_surrendering-control @cover/@bg/@mid + leaf | I+H | as above + 512×512 | 1 | ☐ |
| 50 | MED-06 | med-06_forgiving-myself @cover/@bg/@mid | I+H | as above | 1 | ☐ |
| 51 | MED-07 | med-07_oneness @cover/@bg/@mid | I+H | as above | 1 | ☐ |
| 52 | MED-08 | med-08_falling-in-love @cover/@bg/@mid | I+H | as above | 1 | ☐ |
| 53 | MED-09 | med-09_need-to-be-right @cover/@bg | I+H | as above | 1 | ☐ |
| 54 | MED-10 | med-10_resting-awareness @cover/@bg/@mid | I+H | as above | 1 | ☐ |
| 55 | MED-11 | med-xx @icon (×10, cropped from covers) | I (derived) | 256×256 | 2 | ☐ |
| 56 | LSN-01 | lsn-01_lens-observer.webp | I | 1200×600 | 2 | ☐ |
| 57 | LSN-02 | lsn-02_lens-love.webp | I | 1200×600 | 2 | ☐ |
| 58 | LSN-03 | lsn-03_lens-inquiry.webp | I | 1200×600 | 2 | ☐ |
| 59 | LSN-04 | lsn-04_lens-oneness.webp | I | 1200×600 | 2 | ☐ |
| 60 | LSN-05 | lsn-05_lens-imagination.webp | I | 1200×600 | 2 | ☐ |
| 61 | LSN-06 | lsn-06_lens-presence.webp | I | 1200×600 | 2 | ☐ |
| 62 | PRG-W1 | prg-w1_becoming-the-observer.webp | I | 1200×600 | 2 | ☐ |
| 63 | PRG-W2 | prg-w2_understanding-attachment.webp | I | 1200×600 | 2 | ☐ |
| 64 | PRG-W3 | prg-w3_transforming-through-love.webp | I | 1200×600 | 2 | ☐ |
| 65 | PRG-W4 | prg-w4_living-in-oneness.webp | I | 1200×600 | 2 | ☐ |
| 66 | PRG-W5 | prg-w5_integration.webp | I | 1200×600 | 2 | ☐ |
| 67 | LIB-01 | lib-01_responses.webp | I | 1200×600 | 3 | ☐ |
| 68 | LIB-02 | lib-02_question.webp | I | 1200×600 | 3 | ☐ |
| 69 | LIB-03 | lib-03_paradoxes.webp | I | 1200×600 | 3 | ☐ |
| 70 | LIB-04 | lib-04_tensions.webp | I | 1200×600 | 3 | ☐ |
| 71 | LIB-05 | lib-05_thoughtforms.webp | I | 1200×600 | 3 | ☐ |
| 72 | LIB-06 | lib-06_new-practices.webp | I | 1200×600 | 3 | ☐ |
| 73 | LIB-07 | lib-07_safety.webp | I | 1200×600 | 3 | ☐ |
| 74 | JRN-01 | jrn-01_paper-of-light.webp | I | 1024×1024 tile | 3 | ☐ |
| 75 | JRN-02 | jrn-02_empty-journal.webp | I | 1024×1024 | 2 | ☐ |
| 76 | JRN-03 | jrn-03_entry-header.webp | I | 1290×600 | 3 | ☐ |
| 77 | JRN-04 | jrn-04_mirror.webp | I | 1200×600 | 2 | ☐ |
| 78 | JRN-05 | jrn-05_pause-glow.webp | H | 1024×1024 | 3 | ☐ |
| 79 | JRN-06 | jrn-06_checkin-awareness.webp | I | 1200×600 | 2 | ☐ |
| 80 | JRN-07 | jrn-07_checkin-inventory.webp | I | 1200×600 | 2 | ☐ |
| 81 | JRN-08 | jrn-08_checkin-control.webp | I | 1200×600 | 2 | ☐ |
| 82 | JRN-09 | jrn-09_checkin-evening.webp | I | 1200×600 | 2 | ☐ |
| 83 | JRN-10 | jrn-10_insights-empty.webp | I | 1024×1024 | 2 | ☐ |
| 84 | GEO-01 | Flower of Life (reference → SVG) | C | 2048×2048 ref | 3 | ☐ |
| 85 | GEO-02 | Seed of Life mandala glow | H | 1290×1290 | 2 | ☐ |
| 86 | GEO-03 | Metatron's cube (reference → SVG) | C | 2048×2048 ref | 3 | ☐ |
| 87 | GEO-04 | Vesica Piscis (reference → SVG) | C | 2048×2048 ref | 3 | ☐ |
| 88 | GEO-05 | geo-05_divider.webp | I | 1200×120 | 3 | ☐ |
| 89 | GEO-06 | geo-06_corner.webp | I | 512×512 | 3 | ☐ |
| 90 | GEO-07 | geo-07_motes.webp | H | 1024×256 | 1 | ☐ |
| 91 | GEO-08 | geo-08_star.webp | H | 128×128 | 3 | ☐ |
| 92 | OB-01 | ob-01_welcome.webp | I | 1290×2796 | 1 | ☐ |
| 93 | OB-02 | ob-02_awareness.webp | I | 1290×2796 | 1 | ☐ |
| 94 | OB-03 | ob-03_four-responses.webp | I | 1290×2796 | 1 | ☐ |
| 95 | OB-04 | ob-04_sanctuary.webp | I | 1290×2796 | 1 | ☐ |
| 96 | NAV-REF | nav-ref_icon-sheet.png (reference only) | C | 2400×600 | 3 | ☐ |
| 97 | NAV-01–05 | Tab icons | C | SVG 24×24 | none | ☐ |
| 98 | LD-02 | Loading breath orb | C | none | none | ☐ |
| 99 | LD-03 | ld-03_light-veil.webp | H | 1290×2796 | 2 | ☐ |
| 100 | LD-04 | ld-04_remember-bg.webp | I | 1290×2796 | 1 | ☐ |
| 101 | LD-05 | ld-05_triggered-pause.webp | I | 1290×2796 | 1 | ☐ |
| 102 | LD-06 | Offline state | C | none | none | ☐ |
| 103 | ACH-01 | ach-01_practice-bloom.webp | I | 1024×1024 | 2 | ☐ |
| 104 | ACH-02 | ach-02_meditation-complete.webp | I | 1290×1290 | 2 | ☐ |
| 105 | ACH-03 | ach-03_day-complete.webp | I | 1024×1024 | 2 | ☐ |
| 106 | ACH-04 | ach-04_week-constellation.webp | I | 1200×600 | 3 | ☐ |
| 107 | ACH-05 | ach-05_program-integration.webp | I | 1290×2796 | 3 | ☐ |
| 108 | ACH-06 | ach-06_journal-saved.webp | I | 512×512 | 3 | ☐ |
| 109 | ACH-07 | ach-07_trigger-met.webp | I | 1024×1024 | 2 | ☐ |
| 110 | ACH-08 | ach-08_declaration.webp | I | 1024×1024 | 3 | ☐ |

**Totals:** 110 checklist lines. That is about 125 individual image files once the meditation layers and icons are counted. **Tier 1 has 36 lines** (Tier 2: 41, Tier 3: 29, code-only: 4) (the meditation rows expand to about 60 files), so do those first.

**Which assets stay in code (summary):** every animation and state change (sphere breathing and touch, the Five A's state machine, simulator morphs, meditation motion, declaration reveal, transitions), all charts, all navigation and utility icons, all text, and the precise sacred-geometry linework (Gemini provides references only).

---

# PART E: SCREENSHOT INDEX (current app, iPhone 390 × 844 pt at 2x)

These are in `REMEMBER-reference-screenshots.zip` under `screenshots/`. Each was captured from the working build with sample journal data. Contact sheets (`contact-sheet-*.jpg`) show many screens at once.

| File | Screen | Assets that apply |
|---|---|---|
| `01-onboarding.jpg` | Onboarding, page 1 | OB-01 to OB-04, LOGO-02, SPH-01/02 |
| `02-home.jpg` | Home (top) | BG-01 to BG-05, BG-03, SPH-01 to SPH-03, LSN-01 to LSN-06 |
| `03-home-scrolled.jpg` | Home (intention, emotional state, next practice, progress) | BG-01/02, ACH-01 |
| `04-practice-tab.jpg` | Practice hub | PRG-W*, SPH-04 to SPH-08, MED-11 |
| `05-transform-tab.jpg` | Transform hub | SIM-08 to SIM-11, CMP-01 to CMP-05, LIB-01 |
| `06-journal-tab.jpg` | Journal list | JRN-01, JRN-02 |
| `07-insights-tab.jpg` | Insights, weekly reflection | JRN-10, GEO-03 |
| `08-insights-scrolled.jpg` | Insights charts and consistency | (charts stay code) |
| `10-triggered-start.jpg` | I'm Triggered, pause screen | LD-05, ACH-07 |
| `11-triggered-deep.jpg` | Guided inquiry, one question at a time | LD-05 |
| `12-five-as.jpg` | The Five A's | FA-01 to FA-06 |
| `13-simulator.jpg` | Consciousness Simulator | SIM-01 to SIM-11 |
| `14-companions.jpg` | Spiritual Companions list | CMP-01 to CMP-05, CNL-01 |
| `15-companion-observer.jpg` | Chat with The Observer | CMP-01, CMP-06 |
| `16-council.jpg` | Council of Wisdom | CNL-01, CNL-02 |
| `17-meditations.jpg` | Meditation list | MED-01 to MED-10 @cover, MED-11 |
| `18-meditation-player-ocean.jpg` | Player: The Ocean and the Wave | MED-02 @bg/@mid |
| `19-meditation-player-sphere.jpg` | Player: Remembering Who I Am | MED-01 @bg/@mid, SPH-01/02 |
| `20-program.jpg` | 30-Day Training overview | PRG-W1 to PRG-W5, ACH-03/04 |
| `21-program-day.jpg` | Day reader (Day 6) | PRG-W1, GEO-05 |
| `22-learn.jpg` | Understanding library | LIB-01 to LIB-07 |
| `23-journal-entry.jpg` | Journal entry (reflection) | JRN-03 |
| `24-journal-edit.jpg` | New journal entry | JRN-01, ACH-06 |
| `25-mirror.jpg` | Relationship Mirror intro | JRN-04, JRN-05, GEO-04 |
| `26-checkin-evening.jpg` | Evening integration check-in | JRN-09, BG-05 |
| `27-declaration.jpg` | Daily Declaration | GEO-02, GEO-06, ACH-08 |
| `28-remember.jpg` | Remember Who I Am | LD-04, SPH-01/02 |
| `29-schedule.jpg` | Daily Schedule | JRN-06 to JRN-09 (as slot thumbnails) |
| `30-settings.jpg` | Settings | LOGO-03 (About) |

---

### Final note for Gemini
Every image belongs to one universe: **a dark, vast, kind sky where everything is made of light, and the warm gold light of awareness is always gently present.** If an image feels dramatic, scary, busy, neon or religious-specific, regenerate it softer, darker, calmer and more spacious. When in doubt, add more space and less detail.
