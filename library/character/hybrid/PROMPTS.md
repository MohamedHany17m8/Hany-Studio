# The prompts that made the 2D character (hybrid pipeline)

<!-- written by npm run character:prompts from sheets.json: edit sheets.json, not this file -->

An image model draws the sheets (ChatGPT, Codex, Gemini or any other that takes reference images), then
`hybrid/importer.py` turns them into clean sprites on one pixel grid and one palette. The easiest way to use these prompts is
Hany Studio, Character page, "Make the images": it joins each prompt with the style block and copies it whole.

For **every** prompt, attach the 3 images in `library/character/hybrid/attach/`:
- `A-style-and-character.png`: the style and the character to copy. Your own character: For the first image: any pixel-art portrait whose style you like. For every image after it: your approved 01-master.png.
- `B-head-angles.png`: how the head turns. Your own character: Keep this one: it only shows the angles.
- `C-likeness-photo.jpg`: a clear photo of the face. Your own character: Your own photo: front view, even light, whole head visible. It stays on your computer (git-ignored).

Save each result into `library/character/hybrid/inbox/` with the **exact file name** given.

Rules the importer relies on (regenerate a sheet that breaks one):
- Background: one flat colour, pure magenta #FF00FF, everywhere. No floor, no shadow, no gradient.
- Grids: equal cells, one character per cell, centred, the **same size and position in every cell**, nothing touching a
  cell edge, no text, no labels, no borders.
- Same person, same outfit, same lighting in every image.

## The style block (goes before every prompt)

This project's character:

> Use the attached images: copy the character and the art style of image A exactly, the head turning of image B, and
> the face of the man in photo C. Detailed 16-bit pixel art, crisp dark outlines, flat cel shading with few tones,
> soft warm light from the upper left, no blur, no glow, no gradients, no text. The character: a handsome young adult
> man (early 20s) with a well-defined, attractive face, defined jawline, straight nose, expressive dark-brown eyes
> with a small white catch-light, natural thick dark eyebrows, clean-shaven, short dark-brown curly hair with volume
> on top and short faded sides. He wears a charcoal-grey short-sleeve polo with a white collar and a white quarter
> zip, a small green crocodile-style emblem on his left chest, a small black clip-on mic on the right of the zip. The
> shirt fits loosely and hangs straight: no visible belly, chest or muscle contours; arms and hands natural and in
> proportion. Background: one flat solid pure magenta colour (#FF00FF) everywhere around the character. No floor, no
> shadow.

Your own character, the first image (`01-master.png`):

> Use the attached images: copy ONLY the pixel-art style of image A (the drawing technique, never the person in it),
> and the likeness of the person in photo C. Detailed 16-bit pixel art, crisp dark outlines, flat cel shading with few
> tones, soft warm light from the upper left, no blur, no glow, no gradients, no text. The character: describe the
> person here (age, face, eyes, eyebrows, hair, facial hair or glasses, skin) and the clothes. The clothes fit loosely
> and hang straight; arms and hands natural and in proportion. Background: one flat solid pure magenta colour
> (#FF00FF) everywhere around the character. No floor, no shadow.

Your own character, every other image (image A is now your approved `01-master.png`):

> Use the attached images: copy the character and the art style of image A exactly (it is the approved portrait of
> this character), use image B only to see how a head turns, and keep the likeness of the person in photo C. Detailed
> 16-bit pixel art, crisp dark outlines, flat cel shading with few tones, soft warm light from the upper left, no
> blur, no glow, no gradients, no text. The character: describe the person here (age, face, eyes, eyebrows, hair,
> facial hair or glasses, skin) and the clothes. The clothes fit loosely and hang straight; arms and hands natural and
> in proportion. Background: one flat solid pure magenta colour (#FF00FF) everywhere around the character. No floor,
> no shadow.

## Needed for a talking character (5 images)

### 1. `01-master.png`: master portrait (1024 x 1024)
The character itself: its face, clothes and the colour palette every other sheet is locked to.

> [style block] A single front-facing portrait of him seated, from the top of his hair down to his waist, centred,
> filling most of the image height, looking at the viewer with a friendly closed-mouth smile, both forearms resting
> forward on an invisible desk at the bottom edge, shoulders relaxed.

### 2. `06-mouths.png`: mouths (1536 x 1024)
Eight mouth shapes: this is the lip sync.

> [style block] A grid of 4 × 2 identical front-facing head-and-shoulders portraits. The head, eyes, hair and
> shoulders must be exactly the same in all 8 cells, same position and size; only the mouth changes. In reading order:
> mouth closed and relaxed; lips pressed together (as for M, B, P); slightly open showing the top teeth; open (as for
> "ah"); wide open; round "O"; small pursed "oo"; closed smile.

### 3. `08-gestures-front-a.png`: gestures 1 of 3 (1536 x 1024)
Explaining, pointing, counting one and two.

> [style block] A grid of 3 × 2 portraits of him seated, from the top of his hair down to his waist, facing the
> viewer, every cell the same size and scale, his whole arms and hands visible inside the cell. In reading order:
> open-hand explanation; pointing to the left of the image with his index finger; pointing to the right; pointing
> upward; counting one finger; counting two fingers.

### 4. `08-gestures-front-b.png`: gestures 2 of 3 (1536 x 1024)
Counting three, presenting, comparing, thinking, waving.

> [style block] A grid of 3 × 2 portraits of him seated, from the top of his hair down to his waist, facing the
> viewer, every cell the same size and scale, his whole arms and hands visible inside the cell. In reading order:
> counting three fingers; presenting with his palm up to the side; emphasising with both hands open in front of his
> chest; comparing two options (both hands apart, palms up); thinking with his hand on his chin; waving.

### 5. `08-gestures-front-c.png`: gestures 3 of 3 (1536 x 1024)
Thumbs up, resting, shrugging, hand on chest, stop.

> [style block] A grid of 3 × 2 portraits of him seated, from the top of his hair down to his waist, facing the
> viewer, every cell the same size and scale, his whole arms and hands visible inside the cell. In reading order:
> thumbs up; both hands resting on an invisible desk; arms relaxed; shrugging; a hand on his chest; holding up an open
> palm ("stop").

## Extra art (6 images, optional)

### 1. `02-heads.png`: head angles (1536 x 1024)
Ten head turns, from the front all the way round.

> [style block] A grid of 5 columns × 2 rows of head-and-shoulders portraits of the same man, every cell the same
> size, same scale and same head height. Row 1: facing the viewer; turned 30° (face towards the left of the image);
> turned 60° to the left; full profile facing left; turned 30° to the right. Row 2: turned 60° to the right; full
> profile facing right; back three-quarter (back of the head, turned left); seen from directly behind; back
> three-quarter turned right. Neutral friendly expression, mouth closed.

### 2. `03-expressions-front.png`: expressions, front (1024 x 1024)
Sixteen expressions facing the viewer.

> [style block] A grid of 4 × 4 head-and-shoulders portraits, all facing the viewer, identical head position, size and
> lighting in every cell, only the expression changes. In reading order: neutral; speaking; smiling; big smile with
> teeth; thinking (hand on chin); surprised; confident; serious; puzzled; excited; winking; laughing; concerned;
> focused; explaining; curious.

### 3. `04-expressions-left.png`: expressions, left (1024 x 1024)
The same sixteen, turned to the left.

> [style block] A grid of 4 × 4 head-and-shoulders portraits, every portrait turned three-quarter towards the **left**
> of the image, identical head position, size and lighting in every cell, only the expression changes. In reading
> order: neutral; speaking; smiling; big smile with teeth; thinking (hand on chin); surprised; confident; serious;
> puzzled; excited; winking; laughing; concerned; focused; explaining; curious.

### 4. `05-expressions-right.png`: expressions, right (1024 x 1024)
The same sixteen, turned to the right.

> [style block] A grid of 4 × 4 head-and-shoulders portraits, every portrait turned three-quarter towards the
> **right** of the image, identical head position, size and lighting in every cell, only the expression changes. In
> reading order: neutral; speaking; smiling; big smile with teeth; thinking (hand on chin); surprised; confident;
> serious; puzzled; excited; winking; laughing; concerned; focused; explaining; curious.

### 5. `07-eyes.png`: eyes (1536 x 1024)
Eight eye states (blinks while talking are drawn from each body's own eyes).

> [style block] A grid of 4 × 2 identical front-facing head-and-shoulders portraits, neutral mouth; everything
> identical except the eyes. In reading order: eyes open; half closed; closed (blink); wide open; looking left;
> looking right; looking up; happy closed eyes (smiling).

### 6. `11-full-body.png`: full body (1536 x 1024)
Standing and seated figures, for scenes away from the desk.

> [style block] A grid of 6 × 2 full-body figures, same scale, feet inside the cells. Row 1, standing: left profile,
> three-quarter left, front, three-quarter right, right profile, back. Row 2, seated on an office chair: idle;
> explaining; thinking; leaning forward; typing on a laptop; presenting to the side. Dark trousers and clean white
> sneakers. The trousers fall straight: no visible calf or thigh muscle shapes.
