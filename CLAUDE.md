# Thornfield Woods: project guide for Claude Code

## What this is

A showcase website for **Thornfield Woods**, a fictional development of modern homes built inside a protected pine woodland. It is a portfolio piece for Sharaf N. (front-end developer), so it has to feel like a real, premium real-estate launch site. Clients will judge it on how it looks and moves, not on the code.

The site is **front-end only**: no backend, no CMS, no real forms. All content lives in local data files.

### Reference

The structure and interactions are modeled on a TikTok screen recording of a real-estate site (houses among pines, lime-green accents, interactive floor plan, illustrated site map). We copy **how it works**, never its brand, name, logo, copy or photos. All text and visuals on this site are our own.

---

## Stack

- **Next.js** (App Router, TypeScript), static export (`output: 'export'`) so it can be hosted anywhere (Vercel by default)
- **Tailwind CSS** for styling; design tokens below go in the Tailwind theme / CSS variables
- **GSAP + ScrollTrigger** for every scroll and entrance animation
- **Lenis** for smooth scrolling, synced with ScrollTrigger
- **next/font** for fonts, **next/image** for all photos
- Floor plan and site map are **hand-written inline SVG components**, not images

Do not add other libraries (no Framer Motion, no Three.js, no UI kits) without asking first.

### Commands

```bash
npm run dev      # local dev server
npm run build    # static build, must pass with zero errors and zero type errors
npm run lint
```

---

## Folder structure

```
src/
  app/
    layout.tsx          # fonts, Lenis provider, <Loader/>
    page.tsx            # assembles the sections in order
    globals.css         # CSS variables, base styles
  components/
    Loader.tsx
    Nav.tsx
    sections/
      Hero.tsx
      Story.tsx
      Homes.tsx
      FloorPlan.tsx
      SiteMap.tsx
    ui/                 # Button, Pill, Tag, StatBlock, etc.
  data/
    homes.ts            # the three house models
    floorplan.ts        # rooms of The Hawthorn + matching photos
    lots.ts             # the 36 lots on the site map
    site.ts             # brand name, nav links, stats, copy strings
  lib/
    gsap.ts             # registers ScrollTrigger once, exports gsap
    useLenis.ts
public/
  images/
    hero/  homes/  interiors/  story/
```

Keep components small. One section = one file. Content (text, numbers, image paths) never hard-coded inside components; it comes from `src/data/`.

---

## Design system

The mood is a calm, bright Scandinavian forest: lots of white space, soft daylight, smoked-oak brown for weight, and one warm clay accent used sparingly (palette "smoked oak & clay").

### Colors

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#F5F4EF` | page background (warm off-white) |
| `--surface` | `#FFFFFF` | cards, panels |
| `--ink` | `#18201A` | main text |
| `--ink-soft` | `#645D56` | secondary text, captions |
| `--line` | `#E6E2DA` | borders, dividers |
| `--dark` | `#2E2621` | dark section background (floor plan), logo mark |
| `--dark-deep` | `#1E1915` | darkest surfaces inside the dark section |
| `--moss` | `#7A9A5B` | trees on the map, subtle details |
| `--accent` | `#E3A27A` | accent: buttons, active states, available lots, loader tiles |
| `--accent-text` | `#A8653F` | accent word in headlines and focus ring on light backgrounds |
| `--lake` | `#BFD9DE` | lake on the site map |

Rule: `--accent` is the only bright color. Use it for interactive/active things only, never for large backgrounds. Never use `--accent` as text on light backgrounds (use `--accent-text`); inside the dark section (`.on-dark`) the accent word and focus ring use `--accent`.

### Typography

- **Headings:** `Inter Tight`, weight 300 (light), tight letter-spacing (`-0.02em`). Big and airy.
- **Accent word:** `Instrument Serif` italic, in `--accent-text`, for one highlighted word per headline (e.g. "Live where the *woods* begin.").
- **Body / UI:** `Inter`, 400/500.
- Scale (desktop): display 72px, h2 48px, h3 28px, body 16px, small 13px. Scale down with `clamp()`.

### Shape and spacing

- Radius: cards and photos `24px`, buttons and pills `999px` (fully round), small tags `8px`.
- Section padding: `clamp(80px, 12vh, 160px)` top and bottom.
- Max content width `1440px`, side padding `clamp(20px, 4vw, 64px)`.
- Shadows: almost none. One soft shadow for floating cards: `0 20px 60px rgba(24,32,26,0.08)`.

### Motion

- Default ease `power3.out`, default duration `0.9s`.
- Text reveals: lines slide up 100% from a mask with a 0.08s stagger.
- Photos: reveal with a `clip-path` inset that opens, plus a slight scale from 1.08 to 1.
- Nothing bounces, nothing spins. Calm, slow and expensive-feeling.
- Respect `prefers-reduced-motion`: disable scroll scrubbing and show everything in place with a simple fade.

---

## Brand and content

- **Name:** Thornfield Woods
- **Logo:** small round mark (a simple pine or thorn glyph in SVG) + wordmark "Thornfield Woods" in Inter 500. Build it as an SVG component.
- **Tagline:** Homes in the pines.
- **Currency:** EUR (€). Easy to change in `site.ts`.

### Nav

Logo left. Links center: Homes, Floor plans, Site map, Location. Right: a ghost link "Contact" and an accent pill button "Book a visit". Nav sits on a white rounded bar, sticks to the top, and hides on scroll down / shows on scroll up.

### Copy (write in this tone: short, warm, confident, no clichés)

- Hero headline: "Live where the *woods* begin."
- Hero sub: "Thirty-six homes set among protected pines, eighteen minutes from town."
- Story headline: "Your flat in the city will *miss* you."
- Story body: one short paragraph about mornings in the trees, quiet, light through the pines.
- Homes headline: "Explore the homes"
- Floor plan headline: "Step inside *The Hawthorn*"
- Site map headline: "Find your *plot*"

### Stats (site map section)

| Value | Label |
|---|---|
| 36 | homes in total |
| 8 ha | protected woodland |
| 14 km | to the town centre |
| 18 min | by car |

### House models (`src/data/homes.ts`)

| Model | Beds | Baths | Living area | Plot | Price |
|---|---|---|---|---|---|
| The Hawthorn | 4 | 3 | 186 m² | 820 m² | €465,000 |
| The Rowan | 3 | 2 | 148 m² | 640 m² | €389,000 |
| The Alder | 5 | 3 | 224 m² | 960 m² | €548,000 |

Each model also has: a one-line description, 1 exterior photo, a status count (how many still available).

---

## Sections (build in this order)

### 1. Loader

- Full-screen `--bg`. Centered grid of 6×6 small rounded squares (`--line` color).
- Squares turn `--accent` one by one in a random order while images preload (tie progress to real image loading, with a minimum duration of about 1.6s).
- Small logo + "Thornfield Woods" under the grid.
- When done, the grid scales down and fades, and the page underneath reveals (hero photo clip-path opens from the center).
- Only plays on first visit in a session (`sessionStorage`, wrapped in try/catch).

### 2. Hero

- Full-viewport photo of a modern dark house among pines, inside a rounded frame with page margin around it.
- A white rounded card overlaps the bottom-left of the photo: headline, sub, and a compact search row (Model ▾ · Bedrooms ▾ · Budget ▾ · accent "Search" pill). The search is visual only and scrolls to the Homes section.
- A small floating card top-right of the photo: thumbnail + "From €389,000".
- **Scroll behaviour:** pinned for about one screen. As you scroll, the photo shrinks to the right (scale + translate) and the white card grows and slides up to take the left side, ending in the layout where the Story section begins. Scrubbed with ScrollTrigger.

### 3. Story

- Left: story headline + short paragraph + a small "See the site plan" pill.
- Right: 2–3 photos (house exteriors, forest path) of different sizes that slide in from the right with parallax at different speeds.
- Headline lines reveal on enter.

### 4. Homes ("Explore the homes")

- Headline left, model tabs right as pills: The Hawthorn / The Rowan / The Alder (active = `--accent`).
- Main area: large rounded photo left (about 60%), spec panel right: model name, description, specs grid (beds, baths, living area, plot), price large, "Book a visit" accent pill + "Floor plan →" text link.
- Switching tabs: the photo cross-fades with a clip-path wipe, specs and price animate (numbers count to the new value).
- On scroll into view, the previous section's photos lift away and this panel rises in.

### 5. Floor plan ("Step inside The Hawthorn")

- **Dark section**: `--dark` rounded container inside the page, so the page edges stay `--bg`.
- Left: an SVG floor plan of The Hawthorn, drawn as clean white lines (walls 2px, door arcs 1px). Each room is a `<path>` with an id.
- Right: a rounded photo of the selected room with a small pill label (room name + m²).
- Below the plan: a row of room pills (Living room 38 m², Kitchen & dining 24 m², Main bedroom 18 m², Bedroom 2, Bedroom 3, Bathroom, Main bathroom, Hall).
- **Interaction:** hovering or clicking a room on the plan, or its pill, fills that room with `--accent` at about 85% opacity, activates its pill, and cross-fades the photo. Default selected room: Living room.
- Keyboard accessible: rooms and pills are focusable, Enter/Space selects.
- Room data and photo paths live in `src/data/floorplan.ts`.

### 6. Site map ("Find your plot")

- Light section. A wide illustrated SVG map:
  - A winding lane (thick soft-white path with a subtle stroke) crossing the map from left to right.
  - 36 lots as small rounded squares placed along both sides of the lane. Colors: available = `--accent`, reserved = `--line` with a dot, sold = light grey.
  - Scattered tree dots in `--moss` at varied sizes and opacities (generate their positions once with a seeded random, then keep them fixed).
  - A lake on the right in `--lake` with a dashed outline.
- Hover or focus a lot: a small white tooltip card shows lot number, model, plot size, status and price.
- On scroll into view: the lane draws itself (stroke-dashoffset), trees pop in with a stagger, then lots appear.
- Below the map: the four stats in a row, the numbers counting up when they enter.
- Lot data lives in `src/data/lots.ts` (id, x, y, model, plotSize, status). Mix of statuses: about 60% available, 15% reserved, 25% sold.

---

## Images

Real photos go in `public/images/`. Until Sharaf adds them, use neutral placeholder blocks (a soft gradient in the palette with the intended file name written small in the corner) so layout and animations can be built without waiting.

| Folder | Files | What |
|---|---|---|
| `hero/` | `hero.jpg` | modern dark house among tall pines, daylight, wide (2400px+) |
| `story/` | `story-1.jpg`, `story-2.jpg`, `story-3.jpg` | house corner, forest path, terrace in the trees |
| `homes/` | `hawthorn.jpg`, `rowan.jpg`, `alder.jpg` | one exterior per model |
| `interiors/` | `living.jpg`, `kitchen.jpg`, `main-bedroom.jpg`, `bedroom-2.jpg`, `bedroom-3.jpg`, `bathroom.jpg`, `main-bathroom.jpg`, `hall.jpg` | one per floor-plan room |

All photos: JPG or WebP, landscape, optimized (under ~400 KB each). Always through `next/image` with proper `sizes`; the hero gets `priority`.

---

## Responsive

- Designed desktop-first (1440px), must work down to 375px.
- **Tablet / mobile:**
  - Hero pin-and-shrink is replaced by a simpler stacked layout (photo, then card) with a light parallax.
  - Homes: tabs become a horizontal scroll row; photo on top, specs below.
  - Floor plan: plan on top, photo below; the room pills scroll horizontally. Tap selects a room.
  - Site map: map is horizontally scrollable inside its container; tooltips open on tap.
  - Nav collapses to logo + "Book a visit" + menu button with a full-screen menu.
- Use `gsap.matchMedia()` to set up different animations per breakpoint and clean them up.

## Performance and quality

- Lighthouse target: Performance 90+, Accessibility 95+ on desktop.
- Animate only `transform`, `opacity` and `clip-path`. Never animate layout properties.
- Kill ScrollTriggers on unmount (`useGSAP` hook or context cleanup).
- Semantic HTML, alt text on every image, visible focus states (`--accent-text` outline), sufficient contrast (never `--accent` text on white).
- No console errors or warnings.

---

## Working rules for Claude

1. **Build one section at a time** in the order above. After each section, stop, say what was done, and wait for Sharaf to check it before moving on.
2. **Only build what is in this file or what Sharaf asks for.** Do not add extra sections, pages, features, copy or decorations on your own (no testimonials, newsletter, FAQ, blog, footer, etc. unless requested). If you think something is missing, suggest it in one line and wait.
3. Never use the reference site's brand name, text, logo or photos.
4. Content changes go in `src/data/`, not in components.
5. Keep the code readable: typed props, short components, comments only where the animation logic is not obvious.
6. Before saying a section is done: run `npm run build`, check it at 1440px and 375px, and check reduced motion.
7. If a decision is not covered here (a color, a size, a behaviour), pick the option that best fits the calm, premium forest mood, then say what you chose.

## Definition of done

- All six sections built, animated and responsive.
- `npm run build` passes with no errors or warnings.
- Smooth on a MacBook at 60fps while scrolling.
- Every text, number and image path comes from `src/data/`.
- Deployed on Vercel with a shareable link.
