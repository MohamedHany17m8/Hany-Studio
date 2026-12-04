# Reel direction — how a reel (or a clip) is directed

The user, 2026-12-01, after reviewing the first ten clips: "Our focus is not the functionalities, it's the direction: the
planning, the context, how the components are used. That is the bottleneck." This is the editing mind for every vertical
reel and clip. Graphics' meanings: `library/GRAPHICS-GUIDE.md`. Sounds: `library/sfx/sfx-map.md`. Look: `brand/tokens.css`
(Hany Studio palette). The user will add reel references to sharpen this; their measured plans extend these rules.

## 1. Pace (the viewer has a low attention span)
- **No mistake on screen, ever.** A clip starts on the first clean word of the hook — never on a false start, a stumble or
  "uh" (c09 started on "أنا لو…" before the real "لو أنت مش عايز تصور": rejected). The pick's `segments` start at the hook's
  sentence; `clip:new` snaps to its voiced onset.
- **No silence, no repeats, a little faster.** `clip:new` cuts every pause over 0.25 s to a breath, drops a word said twice,
  and plays the clip at 1.25× (the user's pace is slow; the reel must be faster). A tangent or a stumble mid-clip is cut
  with `segments`.

## 2. Density (attention)
- Something new on screen at least every **2 seconds**; never a frame with only the mat and captions ("so empty").
- **Two or three layers at once** most of the time: e.g. the screen recording + a highlight box + a chip naming it; a photo +
  its caption pill + an icon; a list card whose rows arrive on their words + a logo.
- **Every named tool, product or thing gets its logo or icon** the moment it is named (`lf-appicon`, chips with `logo:`).
- Motion never stops: rows rise, boxes open, the camera pushes in on the screen, numbers roll.

## 3. The screen recording first
- The desktop recording of the same moment is the **main B-roll**: use it as much as possible — every graphic-only beat
  where the screen shows the thing he talks about is a `screen-panel` on it, pushed in on the exact part, with highlight
  boxes and chips/labels on top. Symbols (cards, chips) come second.
- **Highlight boxes must contain their element**: measure its box on a frame of the recording (extract the frame, read the
  pixel bounds) — never estimate. Check the snapshot: the box sits around the thing with even margins.
- Show only content: crop out the recorded browser bar, the taskbar and other apps.

## 4. Layout — the split layout, the whole reel (the user, 2026-12-01)
"Captions in the middle, me at the bottom, graphics or screen records inside components at the top. Make the reel crowded."
Two footages on screen all the time: the speaker AND the screen recording (or a stage graphic). `h.reel(D, [{ t: 0, s: "window" }])`
gives the geometry (`R.split`) and the helpers:

| zone | y (px) | what | helper |
|---|---|---|---|
| strip | 180–350 | the title (`TOP: R.split.titleTop`), then logos, chips, key lines, the page address | `R.strip(y, scale)` (fit for lf-chips / lf-keyline), `R.logo(id, t, dur, "logo:x", "Name")` |
| stage | 365–925 | the screen recording card, or ONE stage graphic (photo, cards, halves, prompt…) — never empty after the hook | `...R.card()` on a `screen-panel` (top, h); `R.stage(scale, dy)` centres a long-form scene; `fit` also shrinks a tall reel card (motion-curve, list-highlight) |
| captions | ~990–1130 | the words (two lines at most) | `R.captions(...)` |
| speaker | 1344 → bottom | the speaker window, head popping out above it, the WHOLE reel | `R.cover` |

- The speaker window clip lasts to the reel's last frame (the build holds the footage's last frame when the audio runs a few
  frames longer), so the head never disappears above the window at the end.
- The cut-out's mask is choked 3 px and softened 1 px by the build (the matting model leaves a fringe of the wall: a white
  outline when the head moves). Its timing is exact: mask and footage were measured frame-aligned (offset 0) on c08.
- **Overlays live on the strip, never on the screen card** (a photo or chip on top of the recording hides it: the user,
  c09 0:21). `npm run reel:audit` fails an overlap.
- The cover state (graphic only, speaker hidden) is the exception, not the rhythm: the audit wants the speaker on ≥ 85 %.
- **Close-up**: nothing on the face, nothing at the ear or the eyes; keep it short (≤ 3 s).
- Never let a graphic cross the captions or run off the frame (scale a long-form part with `fit` until it fits 1080 px).
- **Logos are big and framed**: `R.logo` = a 130 px plate with a light frame, the name beside it; a logo that is itself an
  app tile (Premiere, After Effects…) fills its plate (kit `isTileLogo`), never a small square inside another tile. Logos in
  chips (60 px) and card tiles get the same plate. Add a missing logo to `library/logos/brands/` (ask before downloading).
- **A reel shown on screen goes WHOLE in a vertical window** (the user, 2026-12-02: "a vertical window that shows the whole
  reel", never a 16:9 card with black sides): `screen-panel` with `...R.reelCard()` (9:16, no toolbar; override `left:` to
  put it beside a list). A reel file: `src: { w: 1080, h: 1920 }`, `focus: [{ t: 0, x: 0, y: 0, w: 1080 }]` (a 540x960 file
  works: `src` is the coordinate space). A reel on a page (the Clips page preview): focus on its rectangle in the recording.
  Box its parts as they are named with `R.reelBox("speaker" | "captions" | "strip" | "stage" | "top", t0, t1, base)`
  (`base` = the panel's start). The panel thickens its box lines below camera scale 0.7, so they keep the card size.
- A two-line `title-typed` reaches y ~440: a stage card under it starts after the title ends, or sits lower
  (`{ top: 455, h: 470 }`). A 16:9 video card without a toolbar: `{ top: 390, h: 510, bar: false }`.
- A second stage element beside a window (e.g. a list-highlight next to the reel window) goes on track 10: track 9 is the
  sound mix (`fx-mix.wav`), and two clips on one track fail `reel:check`.

## 5. Structure of a clip
1. **Hook (0–3 s)**: the title (≤ 6 words) + a visual already moving by 0.3 s (the screen, a photo, a logo).
2. **Body**: a new stage every 2–5 s (screen moment ↔ stage graphic) with the speaker always below; the strip changes on
   every named thing; each beat = what that sentence says.
3. **Ending (last 2–3 s)**: the call to the full video, ALWAYS: "Full video: link in the pinned comment" (`cta-box`, with a
   riser into it and a chime on it), over the speaker window or a short close-up. It's the reel's convention even when
   the sentence doesn't say it.

## 6. Planning a clip (before any layer) — selection by context, from the whole library
1. `npm run reel:plan -- <clip>`: for every 2 s it reads the words and the screen activity, finds the contexts and brands
   (`library/catalog.js`: every component's meaning, contexts, slot, triggers in Arabic and English) and proposes the stage
   and strip components → `plan-draft.md`. Use ALL that fit by default; the user never has to name a component.
2. Look at the clip's screen recording every 2 s. When the clip's own stretch shows something unrelated, take the right
   moment from anywhere in the long video: `parentScreen(t, dur)` (tile the parent's screen recording to find it). Never
   a frame showing a reference creator's face or content (theirs, not ours to publish).
3. Write the **shot list** at the top of beats.js (strip | stage | words) and check it against §2–§5.
4. Then the layers, one `// says: … → shows: …` comment each; `sfxAuto: true`.
5. `npm run reel:build`, then `npm run reel:audit -- <clip>` (stage filled ≥ 85 %, speaker ≥ 85 %, distinct components
   ≥ max(8, D/3), screen recording ≥ 40 %, no overlay on the screen card) must pass; snapshot every 2 s and fix what is
   empty, misplaced, too small, over the face or off the box; then show the user.
