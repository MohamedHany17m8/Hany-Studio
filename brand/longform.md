# Long-form standard (horizontal YouTube, 10 min and up)

The second house format, next to the vertical reel (`brand/style.md`, apinex-reel). Started 2026-11-23. It becomes "the
standard" once the first long-form video is finished and approved; until then this file describes the parts that are proven.

## Format
- 1920x1080, 30 fps, `format: "horizontal"` in `beats.js` (the build writes 1920x1080 layers).
- Length: from 10 minutes up. Narration: `assets/narration.wav`, on track 1 (`audio` in `beats.js`).
- Built exactly like a reel: `video-projects/<slug>/beats.js` -> `npm run reel:build -- <slug>` (alias `video:build`).

## Presenter: the pixel character (instead of a camera recording)
- `library/longform/components/stage/pixel-character.html` on track 3, the whole length. Rig: `library/character/pixel-rig.js`.
- A video already made with the camera gets the character with `npm run pixel:convert -- <slug>` (skill `pixel-convert`).
- Art: **the hybrid pipeline** (2026-11-25). The user generates the sheets in `library/character/hybrid/PROMPTS.md` with
  their image tool (style, head turns, expressions, mouths, eyes, gestures, full body); `hybrid/importer.py` puts them on
  one pixel grid (head 58 px) and one 40-colour palette with Pixel Art Studio; `hybrid/pack.py` packs the seated sprites
  with the warm studio (`system/studio.py`: wood slats, shelves, iMac, MacBook, broadcast mic, one creator award) into
  `library/character/looks/hybrid.parts.json` (`h.look()`). The procedural 3D character was rejected (clingy shirt,
  childish face); never draw the character procedurally.
- Pixel grid 480x270 shown at 4x (`image-rendering: pixelated`). The rig only copies pixels: studio back -> the body sprite
  of the moment -> its mouth patch -> its blink patch -> studio front. No scaling, rotation or blending.
- Bodies: 19 seated sprites (master + 18 front gestures). A gesture act shows its pose; otherwise a talking body per phrase
  group (changed at most every 3.5 s) and a resting body in pauses of 1.2 s or more. Changes are cuts (frame swaps).
  Every body is placed by its head (centre of the head's columns, hair top), so the head never jumps between gestures.
- Lip sync: `h.lipsync()` (scripts/lib/lipsync.js): the letter being said (whisper word timing) gated by the real loudness,
  15 steps per second, 7 shapes (X rest, A m/b/p, B teeth, C ah, D wide, E o, F oo) + the closed smile in pauses of 0.6 s
  or more. Every body has its own 8 mouth patches: its mouth painted out with its neighbouring skin, the shape from the
  mouth sheet drawn in at the matched mouth position (pack.py).
- Blinks every 2.2-5.6 s (half, closed, half), drawn from each body's own eyes (painted out, lid line in its lash colour).
  Breathing: 1 px, 4 s. Nods (`h.autoNods()`, stressed long words): the head dips 1 px, on calm bodies only.
- Gestures: `h.autoActs()` from the words (greeting -> wave, "this / look / here" -> point, numbers -> one / two / three,
  "great / perfect" -> thumbs, questions -> shrug or think, other sentences: explain / open / raise about 45% of the time).
  Poses -> bodies: `POSES` in pack.py. Add your own `{ t, pose, dur }` on top.
- Camera (`SHOTS`): wide | medium | close | board (the iMac screen), moved with the house camera curve. No motion blur.
- Review: 30-second parts (`npm run video:build -- <slug> --part N`, render, show, fix), the whole video last.

## Presenter: the user's own camera + screen recording (hany-studio-explainer, user's review 2026-11-29)
When the user records themself AND their screen in one take, both go on the main timeline (`h.longform({ presenter,
screenSpans })`, `scripts/lib/presenter-video.js`). The user's rules, every one of them asked for in the review:
- **The screen recording is always shown whole**, the Claude Code app on the left included: no zoom in, no zoom out, no pan,
  no outline/spotlight boxes on it (`lf-callout` was rejected for this).
- **The SIDE layout is the default now (the user, 2026-12-02: "I don't want it to be an overlay")**: the screen recording is
  scaled down to 78 % into a rounded card on the right (x 386 y 119, 1498x842, accent hairline, soft shadow) and the camera
  is a **vertical 9:16 window on the left** (x 36 y 255, 320x570, rounded, cropped round the face), "like cutting a vertical
  reel"; both stand on the **cutting mat**, the reels' background drawn for 16:9 (`lf-backdrop` theme `mat`: 49 px grid with
  a major line every 245 px, rulers with numbers along the top and bottom, protractor arcs, sliding left 15 px/s, the sheen,
  in the product palette). `h.lfKit({ screenMode: "side" })`; overlays over the card stay inside it (`keyS` / `chipsS` start
  right of Claude Code's chat at x 804, their gradient is clipped to the card, a chip row never passes the card's right
  edge). A wall of other videos (`K.reels`: e.g. the reels a feature made, muted, rounded, rising in 0.12 s apart, one sound
  per wall) stands on the same mat. Example: `video-projects/clipping-enhanced-studio`.
- The older PIP layout (`screenMode: "pip"`, hany-studio-explainer): the camera window on the left above Claude Code's
  prompt box (x 40 y 604, 440x248, rounded, accent hairline) over the whole screen recording.
- **The camera window is never resized or zoomed as a transition.** A change of place (full camera <-> window) fades the
  window out, moves it while invisible and fades it in; a full-screen graphic fades over both videos, nothing scales.
- **Full-screen graphics only when the screen is idle** (nothing explained on it). Measure the screen's activity (pixels
  changing per second) and, while it is busy, use small overlays beside the content (stat chips at the top, chips and key
  lines at x 560 along the bottom), never a graphic that hides what is being shown.
- **Camera zooms YES, shake NO** (the user wants the zooms; removing them was wrong). Punch-ins +8 % over 1.2 s and back out
  over 1.2 s, ease-out, no slow creep; every punch-in is back out before its stretch ends (nothing ever snaps to base under a
  fade). The zoom layer is GPU-composited with sub-pixel positions (`will-change: transform`, `force3D`, and a 0.01 deg
  rotation so the browser does not round it to whole pixels): without these the live preview stepped back and forth at the
  slow end of each zoom. Proof method: record the Studio preview playing a zoom (Playwright recordVideo) and track an edge
  frame by frame; it must move one way only (and the same in a render).
- **Photos (B-roll stills) stay 3 s at most** and never sit on the face (left, x 110); the engine clamps them.
- **Real logos in their own colours** (`library/logos/brands/`, `logo:<name>` in the kit), never outlined or re-coloured.
- **Colours and type**: a video about a product wears that product's palette (Hany Studio's dark theme: surfaces #0e1014 /
  #15181e, ultramarine #6b6bff), set with `beats.js theme`; the text font is Malinton (the font of the reels the user
  analysed), not the reference's teal and Inter.
- **Every text fits its card** (`K.fit` shrinks a line that would spill out).
- **Sound**: a sound for everything that appears (`sfxAuto`, `library/sound.js auto`): the switch sound for pop-ups (the hard
  pop was rejected), a soft swoosh for window changes, ticks for items, a whip for scenes, a shutter for photos; no music bed unless asked.
- **The last frames**: the renderer can drop a camera video's final ~0.3 s (black at the very end). `reel:verify` checks the
  last 0.5 s; fix without re-rendering by holding the last good frame:
  `ffmpeg -i raw.mp4 -vf "trim=end_frame=N,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop=K" -c:v libx264 -crf 16 -c:a copy out.mp4`.
- **The end**: a subscribe graphic over the camera (`lf-subscribe`), never a zoom-out to a small window or an end card.
  It shows the user's REAL channel: Mohamad Hany, @Therealhany, their profile picture (`AVATAR`); never an invented
  channel name or line.

## Motion and look (measured frame by frame on references/longform-1, 2026-11-25)
The motion rule applies to everything (skill `motion-standard`: ease-out, nothing pops on or off, `motion:lint`).
- Colours: the accent is aqua `#62ffdf` (not green); bars `#86fce2 -> #2cc2a7 -> #126555` with an outer glow, a light inner
  edge and a floor glow; chip icons aqua `#67fcdc -> #24b499`, red `#c63a4e`; notes gold `#eec551`. Tokens `--lf-*`.
- Every graphic scene sits on the backdrop's faint 96 px grid (lf-backdrop, on by default) and pushes in ~1.2% while on screen.
- Text: words wait as blurred ghosts and focus in (blur clears, 17 px rise, 0.23 s) when spoken; titles and source lines
  focus in word by word. Focus blur on reveals is the reference look; motion blur is never used.
- Chips: one centred row at y 866, pop in (scale 0.8 -> 1 with an overshoot, blur clearing, 0.15 s), a light runs along the
  top edge 0.37 s later (0.3 s), they drop out one after another (0.05 s apart).
- Bars grow with expo.out (0.7 s), the value riding the bar top; a full bar reaches 83% of its track. Handwritten notes focus
  in, then their arrow draws itself to the target (0.33 s) and the head snaps on.
- Acronyms (lf-word): the initials light up, the other letters vanish from the end of each word, the initials grow in place
  and slide together into the big glowing word.
- Lists ("In this video"): rows focus in on their words; a locked teaser row (gold border, lock, blurred label, "STEP n").
- Chapter window: pending chapters dim and blurred; the current one pops 5.5% and lights; a handwritten note (white) is
  written on left to right and its arrow comes down onto the card. Notes: gold for data ("10x+"), white for labels.
- Flows: the link pill glides from one node to the other on its word; tags ("$ Paid") and badges pop; tilted chips and a
  red zigzag that draws itself mark a broken setup.
- Diagrams tell a story over time (lf-flow): a link pill can be struck red and leave; a badge can leave; a "fixed" moment
  removes the zigzag and turns the chips teal; a middle card ("Engineer", "Us") travels to the customer and lights up;
  pills can be struck through. A diagram that comes back after the speaker opens in its previous state.
- The editing plan (which visual for which sentence, the rhythm, the camera, the icons): `brand/longform-edit-plan.md`.
- Every overlay over the speaker has the reference's dark gradient under it (kit `K.scrim`, SCRIM setting, on by default):
  bottom gradient (0 at y 600 -> 62% black at the edge) under chips and key lines, a side gradient (50% at the edge -> 0 at
  880 px) under name tags and side cards; it starts 0.2 s before the first element (0.45 s fade) and leaves with the overlay.
- Icons are Lucide (the reference's set); a named company gets its real logo (`logo:<name>`), never a stand-in symbol.
- Motion durations are paced by the kit (`K.PACE` 1.8, exits `K.EXIT` 1.3, base curve power3.out): the reference's elements
  take ~0.3 s to settle with a long soft landing; measured to the 98% point.
- Over the speaker: name tags type the name (underscore caret while typing) and then the role; side cards (left, each row's
  icon in a round chip, a red chip for a negative); range bands grow from dot to dot without stretching; app icons pop with their label on one
  line; key lines and chip rows centred near the bottom (y 866-880).
- Number pairs: one card split in two under a small-caps kicker, each number focusing in on its word (lf-pair KICKER).
- Camera on the presenter: the talking framing ("base") with 12% punch-ins on key words (0.85 s), zoom-outs back (0.9 s) and a
  slow drift in (2.4% over ~5 s), all about the head (anchor 960, 104). Scenes come in with a 0.25 s fade; the speaker window
  shrinks / grows in 0.45 s. No cuts.

## Component library (measured on references/longform-1)
- `library/longform/` — catalogue in its README.md, picture of every component in catalogue.jpg. One component per file:
  `components/stage` (lf-backdrop, pixel-character), `components/scenes` (20 full-screen graphics, track 5: lf-word lf-stat
  lf-bars lf-quote lf-cards lf-roadmap lf-chapters lf-loop lf-list lf-ring lf-range lf-pair lf-hbars lf-prompt lf-week
  lf-search lf-doc lf-venn lf-flow lf-halves), `components/overlays` (6 over the speaker, tracks 6-8: lf-chips lf-keyline
  lf-nametag lf-sidecard lf-appicon lf-endbar). Shared building blocks in `kit/` (base.css icons.js text.js motion.js
  parts.js), inlined by the build. Tokens `--lf-*` in `brand/tokens.css`.
- Used like reel components: `{ use: "lf-stat", id, start, dur, track, set: { LABEL, LABEL_AT, ... } }`. Optional parts default to
  off; every component renders on its defaults (`npm run lf:gallery` proves it and regenerates catalogue.jpg).
  Text markup: *mint* ~red~ _marker_ {dim}.
- Speaker states = pixel-character FRAMES: full | hide | pip | left | end (hard cuts, like the reference).
- Sync every highlight to its words with `h.at("phrase", after)` (transcript.json); the example plan is
  `video-projects/fde-roadmap-dev/beats.js` (57 scenes + 37 overlays over 13.9 min).
- Look: near-black scene + teal glow, hairline cards, teal icon tiles that light up on their word, heavy italic numbers that
  count, bars that grow from the base, yellow marker on quotes, handwritten serif notes. Text rises in word by word (the
  reference blurs words in; we do not blur).

## Layout
- Character in the middle of the warm studio, behind the desk (head centre at grid 262, 66 = screen 1048, 264). The iMac on
  the left is the "board" (grid 54-191 x 40-129 = screen 216-764 x 160-516). Graphics are mostly full-screen scenes over
  the backdrop (FRAMES hide / pip / left), like the reference.
- Keep text above the bottom 120 px (YouTube controls) and clear of the top-right 300x120 px (cards / info button).

## Sound
- The narration as it is (the voice is not re-EQ'd: it is not the user's mic). Music bed and sfx follow `library/sound.js`.

## Sources of the narration
1. The user's own voice, recorded without a camera (preferred for published videos).
2. An ElevenLabs voice reading a script.
3. A reference video's audio: **development only** (to build and test the long-form library). Such a project is marked
   `DEV ONLY` in its brief and is never published. Its audio stays local (git-ignored like all media).

## Still to build (the first real long-form video adds these)
- Horizontal visual components for the board (lists, numbers, screen recordings, titles) and chapter cards.
- Captions for 16:9. Section transitions. A long-form check of render time (a 35 s test rendered in 78 s: ~2.2x real time,
  so 10 min ~ 22 min; run renders in the background).
