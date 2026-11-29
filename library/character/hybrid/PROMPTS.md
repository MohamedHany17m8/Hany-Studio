# Prompt pack: the character art for the hybrid pipeline

Generate these images in the image tool that made the reference sheet. For **every** prompt, attach the 3 images in
`library/character/hybrid/attach/`:
- `A-style-and-character.png`: the style and the character to copy.
- `B-head-angles.png`: how the head turns.
- `C-likeness-photo.jpg`: your face.

Save each result into `library/character/hybrid/inbox/` with the **exact file name** given, then tell me. The importer
(`hybrid/importer.py`) slices the grids, brings every sheet onto one pixel grid and one palette, and builds the sprites.

Rules the importer relies on (they are in every prompt; regenerate a sheet if one is broken):
- Background: one flat colour, pure magenta #FF00FF, everywhere. No floor, no shadow, no gradient.
- Grids: equal cells, one character per cell, centred, the **same size and position in every cell**, nothing touching a
  cell edge, no text, no labels, no borders.
- Same person, same outfit, same lighting in every image.

---

## The style block (already included at the start of every prompt below)

> Use the attached images: copy the character and the art style of image A exactly, the head turning of image B, and
> the face of the man in photo C. Detailed 16-bit pixel art, crisp dark outlines, flat cel shading with few tones,
> soft warm light from the upper left, no blur, no glow, no gradients, no text. The character: a handsome young adult
> man (early 20s) with a well-defined, attractive face, defined jawline, straight nose, expressive dark-brown eyes
> with a small white catch-light, natural thick dark eyebrows, clean-shaven, short dark-brown curly hair with volume on
> top and short faded sides. He wears a charcoal-grey short-sleeve polo with a white collar and a white quarter zip,
> a small green crocodile-style emblem on his left chest, a small black clip-on mic on the right of the zip. The shirt
> fits loosely and hangs straight: no visible belly, chest or muscle contours; arms and hands natural and in proportion.
> Background: one flat solid pure magenta colour (#FF00FF) everywhere around him. No floor, no shadow.

---

## 1. `01-master.png` (square, 1024 × 1024)
> [style block] A single front-facing portrait of him seated, from the top of his hair down to his waist, centred,
> filling most of the image height, looking at the viewer with a friendly closed-mouth smile, both forearms resting
> forward on an invisible desk at the bottom edge, shoulders relaxed.

## 2. `02-heads.png` (landscape, 1536 × 1024)
> [style block] A grid of 5 columns × 2 rows of head-and-shoulders portraits of the same man, every cell the same size,
> same scale and same head height. Row 1: facing the viewer; turned 30° (face towards the left of the image); turned 60°
> to the left; full profile facing left; turned 30° to the right. Row 2: turned 60° to the right; full profile facing
> right; back three-quarter (back of the head, turned left); seen from directly behind; back three-quarter turned right.
> Neutral friendly expression, mouth closed.

## 3. `03-expressions-front.png` (square, 1024 × 1024)
> [style block] A grid of 4 × 4 head-and-shoulders portraits, all facing the viewer, identical head position, size and
> lighting in every cell, only the expression changes. In reading order: neutral; speaking; smiling; big smile with
> teeth; thinking (hand on chin); surprised; confident; serious; puzzled; excited; winking; laughing; concerned; focused;
> explaining; curious.

## 4. `04-expressions-left.png` and `05-expressions-right.png` (square, 1024 × 1024)
> [style block] The same 4 × 4 grid and expressions as before, but every portrait is turned three-quarter towards the
> **left** of the image. (For 05: towards the **right** of the image.)

## 5. `06-mouths.png` (landscape, 1536 × 1024): for lip sync
> [style block] A grid of 4 × 2 identical front-facing head-and-shoulders portraits. The head, eyes, hair and shoulders
> must be exactly the same in all 8 cells, same position and size; only the mouth changes. In reading order: mouth
> closed and relaxed; lips pressed together (as for M, B, P); slightly open showing the top teeth; open (as for "ah");
> wide open; round "O"; small pursed "oo"; closed smile.

## 6. `07-eyes.png` (landscape, 1536 × 1024): for blinks and glances
> [style block] A grid of 4 × 2 identical front-facing head-and-shoulders portraits, neutral mouth; everything identical
> except the eyes. In reading order: eyes open; half closed; closed (blink); wide open; looking left; looking right;
> looking up; happy closed eyes (smiling).

## 7. `08-gestures-front-a.png`, `-b.png`, `-c.png` (landscape, 1536 × 1024)
> [style block] A grid of 3 × 2 portraits of him seated, from the top of his hair down to his waist, facing the viewer,
> every cell the same size and scale, his whole arms and hands visible inside the cell.
> - a: open-hand explanation; pointing to the left of the image with his index finger; pointing to the right; pointing
>   upward; counting one finger; counting two fingers.
> - b: counting three fingers; presenting with his palm up to the side; emphasising with both hands open in front of his
>   chest; comparing two options (both hands apart, palms up); thinking with his hand on his chin; waving.
> - c: thumbs up; both hands resting on an invisible desk; arms relaxed; shrugging; a hand on his chest; holding up an
>   open palm ("stop").

## 8. Facing-left and facing-right gestures (optional, after the front set is approved)
Same three prompts as 7, adding "**his body and head turned three-quarter towards the left of the image**" (files
`09-gestures-left-a/b/c.png`) and "**towards the right of the image**" (`10-gestures-right-a/b/c.png`).

## 9. `11-full-body.png` (landscape, 1536 × 1024)
> [style block] A grid of 6 × 2 full-body figures, same scale, feet inside the cells. Row 1, standing: left profile,
> three-quarter left, front, three-quarter right, right profile, back. Row 2, seated on an office chair: idle; explaining;
> thinking; leaning forward; typing on a laptop; presenting to the side. Dark trousers and clean white sneakers. The
> trousers fall straight: no visible calf or thigh muscle shapes.
