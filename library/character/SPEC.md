# AI Educator character system — specification (Phase 1)

Source: `assets/references/reference-sheet.webp` (the user's sprite-sheet reference, 2026-11-24) for style, and
`assets/references/photo-1..4.webp` (the user's photos) for likeness. The art is rebuilt programmatically, never cropped.

## 1. Reference analysis

### Character (reference main scene + photos)
- Young adult man, slim-athletic, upright seated posture. Head (with hair) : shoulder width ≈ 1 : 2.2; face width : shoulder
  width ≈ 1 : 3.
- Hair: short, dark brown-black, **curly on top** (round curl clusters, warm brown highlights on the lit side), volume
  rising above the forehead, **faded short sides** that show skin tone, neat hairline.
- Face: oval with a defined jaw and chin, straight nose, **large dark-brown eyes with a white catch-light**, thick natural
  dark brows, light warm smile at rest, clean-shaven. Warm tan skin (photos: olive-tan; reference: warm light tan).
- Clothes: charcoal-grey short-sleeve polo (quarter-zip), white collar standing round the neck, white zip tape, small
  green crocodile-style chest emblem (wearer's left chest, screen right), black clip-on wireless mic left of the zip
  (screen left); dark trousers, clean white casual sneakers.
- Outline: 1 px very dark warm brown around the silhouette; internal lines only where parts overlap.

### Rendering style
- High-detail "HD pixel art": head ~64 px tall in the main scene, cel shading in 3-5 tones per material, hue-shifted ramps
  (shadows cooler, lights warmer), one key light from the top-left front (warm white), soft fill from the right.
- Clean clusters, no dithering on the character, no anti-aliasing against transparency.

### Studio (reference main scene, corrected by the brief: warm, professional, no gaming RGB)
- Warm grey wall; vertical **natural-wood slat panel** on the left; floating **wood shelves** on the right with warm linear
  LED strips under them, books (muted navy, forest green, charcoal, cream), small plants, **one silver creator award**
  (the only YouTube play symbol in the scene), a warm **globe lamp**; a trailing pothos hanging from the top shelf.
- Light-oak desk. Left: **iMac** (silver chin with the Apple logo, black bezel, macOS-style wallpaper of smooth abstract
  waves in natural warm colours, no app logos), books under it, plant in a white pot. Centre: black **broadcast mic on a
  boom stand**. Right: **MacBook Pro** (silver, Apple logo on the lid). Minimal keyboard and mouse. Black mesh office chair
  behind the character.
- Light: warm neutral key from the upper left, warm shelf glow on the right; no purple/blue lighting, no neon.

### Composition
- 16:9. Character centred slightly right of middle, seen from the chest up behind the desk; iMac on the left third,
  MacBook bottom-right, shelves top-right.

### Sheet organisation (reference)
Expressions × 3 angles; head turntable (7 front-half + 3 rear); gestures facing left / right (13 each); loops
(talking 8, blink 4, nod 4, think 6, shake 6, look 6); full turnaround (6); body actions (9).

## 2. Technical approach: one 3D-to-pixel model, many renders

Hand-drawing 200+ frames would drift: faces change and proportions jump. Instead the character is **one parametric model**
(`system/character.py`): head, jaw, nose, ears, hair, neck, torso, collar, arms, hands with fingers, legs and shoes, built
from ellipsoids and capsules. It is posed by parameters (head yaw/pitch/roll, body yaw/lean, arm IK targets, hand shapes)
and rendered by `system/render3d.py` straight to the pixel grid (orthographic, one sample per pixel, z-buffer, analytic
normals). Each pixel then gets the colour of its material's ramp band (cel shading, one fixed key light), cast shadows
(under the chin, under the arms), a 1 px outline and depth lines where parts overlap. Eyes, brows, mouth, nostrils, the
emblem and the zip are drawn as **pixel-art features** at the projected positions, foreshortened with the head's turn.

So every angle, expression and gesture is the same person with the same proportions. Right-facing views are rendered,
not mirrored: the light stays on the left, so the shading is correct both ways.

Pixel Art Studio (`.claude/skills/pixel-art-studio`) is the canvas and finishing tool: `ramp()` for every palette,
`Sprite` for each sprite, `outline()` / `despeckle()` for clean edges, `preview()` / `zoom()` / `stats()` for the critique
loop, `save_gif()` and `save_spritesheet()` for animations and atlases.

## 3. Sizes (1 px = 1 art pixel; display at integer scale only)
| asset | canvas | notes |
|---|---|---|
| head sprites | 96 × 96 | head ≈ 66 px tall, with neck and collar |
| expressions | 96 × 96 | same framing as heads |
| upper-body gestures / animations | 192 × 176 | 128 × 128 is too small for this face detail; widened for hands beside the head |
| full body | 128 × 192 | smaller scale (≈ 0.56×), simplified features |
| studio background | 480 × 270 | ×4 = 1920 × 1080 |

## 4. Palette (ramps dark → light, Pixel Art Studio `ramp()`)
skin `#d69a72` · hair `#2c201c` · shirt `#4a4a50` · collar/zip `#ecebe6` · trousers `#2e3036` · shoes `#e9e7e2` ·
mic `#1f1f23` · emblem `#3f8a4f` · lips `#b0675a` · iris `#3a2418` · outline `#1c1416`.
Studio: wall `#5d5852`, wood `#a9784f`, oak desk `#c49a6c`, shelf light `#ffd9a0`, plants `#4e8a4a`.

## 5. Acceptance (checked by `system/qc.py` and by eye at 4-10x)
Same face, hair and outfit in every frame; transparent backgrounds; nothing touching a canvas edge (not cropped); fixed
anchor per collection (no jitter); colours only from the palette; animations loop without jumps (head-position drift and
pixel difference between consecutive frames are measured); left and right views compared side by side.
