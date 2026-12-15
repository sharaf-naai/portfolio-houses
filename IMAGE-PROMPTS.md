# Thornfield Woods: image prompts

All 15 photos the site needs, with ready-to-paste prompts for Astra.

**How to use this file**

1. Generate each image with its prompt (paste the **Shared style** block at the end of every prompt).
2. Export as JPG (or WebP), at the size given, **under ~400 KB**.
3. Save it at the exact path given (same file name). It replaces the placeholder with no code change.
4. If the picture doesn't match its alt text any more, update the alt text in the data file named under the image.

> **Crop notes matter.** The site crops photos differently on desktop and mobile (and the hero photo shrinks during scroll). Each image says where the subject must sit so nothing important gets cut off.

---

## Shared style (append to every prompt)

```
Photorealistic architectural photography, shot on a full-frame camera with a 35mm lens, natural soft daylight, calm Scandinavian mood, muted natural colour grading with deep pine greens, warm wood tones and soft off-white highlights, gentle contrast, fine detail, quiet and expensive-feeling, editorial real-estate brochure quality.
Setting: a protected forest of tall Scots pines with straight trunks, orange-brown bark higher up, a soft carpet of moss, heather and pine needles on sandy ground.
Architecture: modern Nordic houses clad in dark charred or black-stained vertical timber, black standing-seam metal roofs, large black-framed windows, warm oak details, no fences.
```

**Negative prompt (use for every image)**

```
people, cars, text, signage, logos, watermark, brand names, snow, autumn colours, sunset, dramatic sky, HDR look, oversaturated, fisheye, tilted verticals, clutter, plastic furniture, suburban lawn, power lines, CGI render look, distorted architecture, extra windows, warped lines
```

**Keep these consistent across the whole set:** the same dark timber cladding, the same black roofs and window frames, the same pine forest, and the same time of day (late morning, soft light). The interiors should feel like they belong to the dark exteriors: oak floors, white or limewashed walls, linen and wool, views of pines through every window.

---

## 1. Hero

| | |
|---|---|
| **File** | `public/images/hero/hero.jpg` |
| **Size** | 2400 × 1350 px (16:9) or wider, landscape |
| **Where** | Full-screen photo at the top of the page |
| **Alt text** (`src/data/site.ts`) | A modern dark timber house among tall pines in daylight |

**Crop notes:** the white headline card covers the **bottom-left** third and the price card sits **top-right**. When you scroll, the photo shrinks and only its **right ~65%** stays visible. → Put the house **centre-right**, keep the bottom-left calm (forest floor, soft shadows), and leave headroom of pine canopy at the top.

**Prompt**

```
Wide establishing photograph of a single-storey modern house with a steep pitched black metal roof and dark vertical timber cladding, standing alone in a clearing among very tall straight Scots pines. The house sits in the centre-right of the frame, seen slightly from the side at eye level, with a large floor-to-ceiling glass gable glowing faintly warm from inside. Long pine trunks rise out of frame at the top, sunlight filters through the canopy in soft diagonal shafts, a sandy path of pine needles leads gently towards the front door. Bottom-left of the frame is calm, shaded forest floor with moss and low heather. Late-morning light, airy, peaceful, lots of vertical rhythm from the tree trunks.
```

---

## 2. Story (3 photos)

Shown as a collage next to "Your flat in the city will *miss* you." (`src/data/site.ts → story.images`).

### 2a. House corner between trunks

| | |
|---|---|
| **File** | `public/images/story/story-1.jpg` |
| **Size** | 1400 × 1750 px (**4:5 portrait**) |
| **Where** | Tall photo, left of the collage |
| **Alt text** | The corner of a timber house between pine trunks |

**Crop notes:** used as 4:5 on every screen. Keep the corner of the house in the middle third.

> Note: CLAUDE.md asks for landscape photos, but this slot is a tall portrait in the layout. A portrait image looks much better here.

**Prompt**

```
Vertical close architectural detail: the sharp corner of a dark vertical-timber house seen between two tall pine trunks in the foreground, shallow depth of field so the trunks are slightly soft. The black window frame and the texture of the charred wood are crisp, a strip of the black metal roof edge at the top. Dappled sunlight falls across the cladding. Moss and pine needles at the base. Calm, tactile, intimate.
```

### 2b. Forest path

| | |
|---|---|
| **File** | `public/images/story/story-2.jpg` |
| **Size** | 1600 × 1067 px (3:2 landscape) |
| **Where** | Wide photo, top-right of the collage (full width on mobile) |
| **Alt text** | A sandy path winding through the pine woods |

**Crop notes:** shown at 3:2 everywhere, so the full frame is visible.

**Prompt**

```
A narrow sandy footpath winding gently through a forest of tall straight Scots pines, curving away into soft light in the distance. Low heather and blueberry bushes line the path, fallen pine needles on the sand. Morning sunlight streams through the trees in soft shafts with a faint haze. No buildings visible. Quiet, inviting, the feeling of a morning walk.
```

### 2c. Terrace in the trees

| | |
|---|---|
| **File** | `public/images/story/story-3.jpg` |
| **Size** | 1400 × 1050 px (4:3 landscape) |
| **Where** | Smaller photo, bottom-right of the collage |
| **Alt text** | A wooden terrace raised among the trees |

**Crop notes:** shown as 4:3 on desktop but **4:5 (tall)** on mobile. → Keep the main subject in the **centre**.

**Prompt**

```
A raised wooden terrace of warm oak boards extending from a dark timber house into the pine forest, two simple wooden lounge chairs with linen cushions and a small side table with a ceramic coffee cup. Tall pine trunks rise around and beyond the terrace edge. Soft morning light, long gentle shadows across the boards. Centre the terrace in the frame. Calm, slow, Sunday-morning mood.
```

---

## 3. Homes (one exterior per model)

Shown large in "Explore the homes" (`src/data/homes.ts`). The **Rowan** photo is also used as the small square thumbnail in the hero price card.

**Crop notes for all three:** about 5:4 on desktop and 4:3 on mobile. → Keep the whole house in the **central 80%** of the frame, with some forest on every side. Shoot all three from a similar angle and height so the tab switch feels consistent.

### 3a. The Hawthorn (4 bed, 186 m²)

| | |
|---|---|
| **File** | `public/images/homes/hawthorn.jpg` |
| **Size** | 1800 × 1200 px (3:2) |
| **Alt text** | The Hawthorn, a dark timber house with tall windows among pine trees |

**Prompt**

```
Three-quarter front view of a generous single-storey family house with a tall pitched black metal roof over a vaulted living room, dark vertical timber cladding, a full-height glazed gable with black frames, and a covered oak entrance porch. The house sits in a clearing of tall Scots pines, centred in the frame with forest on all sides. A sandy path and low heather in front. Soft late-morning light, calm and welcoming.
```

### 3b. The Rowan (3 bed, 148 m²)

| | |
|---|---|
| **File** | `public/images/homes/rowan.jpg` |
| **Size** | 1800 × 1200 px (3:2) |
| **Alt text** | The Rowan, a low modern house with a wooden terrace in the woods |

**Extra crop note:** also shown as a **56 px square thumbnail**. → The house must read clearly when cropped to a centred square.

**Prompt**

```
Three-quarter view of a compact, low single-storey modern house with a shallow mono-pitch black roof, dark vertical timber cladding and wide horizontal windows, built around a sheltered oak terrace set into an L-shaped corner. The house is centred in the frame among tall Scots pines, smaller and more intimate than its neighbours. Morning light, warm glow from the windows, cosy and full of light.
```

### 3c. The Alder (5 bed, 224 m²)

| | |
|---|---|
| **File** | `public/images/homes/alder.jpg` |
| **Size** | 1800 × 1200 px (3:2) |
| **Alt text** | The Alder, a large two-storey house framed by pines |

**Prompt**

```
Three-quarter view of a large two-storey modern house with a black pitched metal roof and dark vertical timber cladding, a long ribbon window at ground level looking onto the forest floor, and a cantilevered upper floor. The house is centred in the frame and framed by tall Scots pines in the foreground on both sides. Generous, quiet, confident. Soft late-morning light.
```

---

## 4. Interiors of The Hawthorn (8 rooms)

Shown in "Step inside *The Hawthorn*" (`src/data/floorplan.ts`). The room photo changes as you hover the floor plan.

**Crop notes for all eight:** 4:3 on mobile, but on desktop the box is **taller than wide (about 5:6)**, so only the **central ~60% of the width** shows. → Generate at 4:3 and keep the key subject (bed, bath, table, sofa…) **in the centre**.

**Shared interior look (add to each interior prompt):**

```
Interior of a modern Scandinavian forest house: wide-plank light oak floors, limewashed white walls, black-framed windows looking straight into tall pine trunks, linen, wool and natural stone, a few ceramics, no clutter, soft diffused daylight, warm and calm, photographed at chest height with straight verticals.
```

| # | File | Alt text | Prompt |
|---|---|---|---|
| 4a | `public/images/interiors/living.jpg` | Living room with tall windows looking into the pines | Spacious living room under a high vaulted ceiling with exposed oak beams, a full-height glass gable wall framing tall pine trunks outside, a low oatmeal linen sofa and a wool rug centred in the frame, a black steel wood-burning stove to one side, soft daylight pouring in. |
| 4b | `public/images/interiors/kitchen.jpg` | Kitchen with a long oak dining table | Open kitchen and dining area: a long solid oak dining table with simple wooden chairs centred in the frame, behind it a matte dark-green kitchen run with a pale stone worktop, pendant lights in paper or linen, a window over the sink looking into the pines, a bowl of fruit and ceramic jugs. |
| 4c | `public/images/interiors/main-bedroom.jpg` | Main bedroom with linen bedding and a window onto the trees | Calm main bedroom with a low oak bed dressed in rumpled natural linen, centred in the frame, a large window beside it framing pine trunks and soft green light, a wool throw, a ceramic bedside lamp, nothing else. Restful, morning light. |
| 4d | `public/images/interiors/bedroom-2.jpg` | A calm second bedroom in soft daylight | Small, calm double bedroom with a simple oak bed and white linen centred in the frame, a wool blanket in muted sage, a single window with sheer curtains showing pines outside, soft even daylight. |
| 4e | `public/images/interiors/bedroom-3.jpg` | A small bedroom with a desk under the window | Small single bedroom or study: an oak desk and chair placed under a wide window looking into the forest, centred in the frame, a narrow bed with a grey wool blanket along the wall, a few books, a plant. Quiet and focused. |
| 4f | `public/images/interiors/bathroom.jpg` | Bathroom with pale stone tiles | Compact family bathroom with pale limestone tiles floor to ceiling, a floating oak vanity with a stone basin centred in the frame, a round mirror, a walk-in shower behind clear glass, a small high window with a glimpse of pine branches. |
| 4g | `public/images/interiors/main-bathroom.jpg` | Main bathroom with a freestanding bath | En-suite bathroom with a white freestanding bath centred in front of a low wide window that frames pine trunks and moss outside, limewashed walls, a pale stone floor, a wooden stool with a folded linen towel. Serene, spa-like, soft light. |
| 4h | `public/images/interiors/hall.jpg` | Entrance hall with a timber bench and coat hooks | Entrance hall seen from inside the front door: a built-in oak bench with simple wooden coat hooks above it centred in the frame, wool coats and a canvas bag hanging, boots on a slatted rack, oak floor, a glimpse of the pines through the glazed front door. Welcoming and orderly. |

---

## Checklist

- [ ] `hero/hero.jpg`, 2400 × 1350, house centre-right
- [ ] `story/story-1.jpg`, 1400 × 1750 (portrait)
- [ ] `story/story-2.jpg`, 1600 × 1067
- [ ] `story/story-3.jpg`, 1400 × 1050, subject centred
- [ ] `homes/hawthorn.jpg`, 1800 × 1200
- [ ] `homes/rowan.jpg`, 1800 × 1200, reads as a square thumbnail
- [ ] `homes/alder.jpg`, 1800 × 1200
- [ ] `interiors/living.jpg` · `kitchen.jpg` · `main-bedroom.jpg` · `bedroom-2.jpg` · `bedroom-3.jpg` · `bathroom.jpg` · `main-bathroom.jpg` · `hall.jpg`, 1600 × 1067 each, subject centred
- [ ] Every file under ~400 KB (JPG quality ~75–80, or WebP)
- [ ] Alt texts still match the pictures (`src/data/site.ts`, `homes.ts`, `floorplan.ts`)

After adding the photos, run `npm run build` and check the page. Note that `npm run placeholders` only creates **missing** files, so it will never overwrite your photos.
