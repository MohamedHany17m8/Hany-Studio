# Free API Keys — Reel Brief

Status: finished (house standard) · Created: 2026-11-19 · Slug: `apinex-reel`

## Concept
- One-sentence idea:
- Audience:
- Platform / format: Reels · Shorts · TikTok, 1080x1920, 30 fps
- Target length:

## Style
- House style (green-pop): this reel IS the standard (brand/style.md). Rendered: renders/apinex-reel-v5.mp4.

## Beats (script / story)
| # | Time | What is said | Visual / component | SFX |
|---|------|--------------|--------------------|-----|
| 1 | 0–3 s | Hook: | title-card | whoosh |

## Assets
- Source video (graded in Resolve):
- B-roll (URL + where used):
- Music (source + license):
- SFX used (name + source/license):

## Open decisions
-

## Planning updates
- 2026-11-19: brief created from template.

## After-video notes (fill in when done)
- Worked well:
- Went wrong:
- Reusable parts to save to `library/`:
- Style/brand change to record in `brand/style.md`:

## Screen recordings (2026-11-20)
- home: https://apinex.bond/ — captures/apinex-home-sync (cursor visits title, $0, chips), prepped from 0.3 s.
- models: https://apinex.bond/models — captures/apinex-models, prepped from 5.0 s.
- register: https://apinex.bond/register — captures/apinex-register, prepped from 1.0 s.
- docs: https://apinex.bond/integrations — captures/apinex-docs-sync (still until 3.0 s, then scrolls).
- keys: user-supplied screenshot (page needs the user's login, no recording) with a placeholder key overlay. Only still in the reel.
- All recordings are top-level media (scripts/lib/screen-media.js); render checked with npm run reel:verify.

## Speaker cut-out and framing (2026-11-20)
- Cut-out: `npx hyperframes remove-background assets/source.mp4 -o assets/speaker-cut.webm --quality best` (u2net_human_seg, CPU, 1051 frames in 495 s). Edge quality approved by the user as is (thin light rim around the hair).
- Framing measured with `npm run speaker:frame -- apinex-reel` against references/short-1 (`speaker.json`): head top 1112 and head width 410 in every window beat, close-up head top 77 / width 918 as in the reference.
- Known difference: in window beats the head centre is 70-118 px left of the reference (the speaker sits left in the camera frame; moving the video right would open a gap in the window). Sit centred in future takes.

## Hook polish (2026-11-23, user-requested, matched to references/short-1 frame by frame)
- Font: **Malinton** (the reference's face, user's own trial copy) for all display text and captions. Files live in `brand/fonts/` (git-ignored: trial licence, check it before publishing commercially).
- Middle box opens 0.5 s (power2.out) and is resized, not stretched: outline/handles keep their size, content is clipped. Cards rise in left to right (0.12 / 0.25 / 0.38 s).
- Bottom window grows 0.6 s, cubic-bezier(0.4, 0.5, 0.2, 1).
- Title words rise in (Stop 0.10, Paying 0.27, For 0.43 s); "API Keys" sits in an iOS-style selection (#eecd43, handles: dot bottom-left, dot top-right).
- Window-shot background = moving cutting mat (`cover-panel` BACKGROUND "mat"): grid scrolls up 15 px/s, protractor arcs turn 2.56°/s. Not reproduced: a second, mostly hidden arc set at the bottom left of the reference.
- HyperFrames registry searched (catalog): no cutting-mat or iOS-selection component exists; closest were `dynamic-grid`, `inline-highlight`, `per-word-rise`, too far from the reference to use.
- Browser cards (all screen panels, library-wide): measured on every reference browser card — outer x 91–988 (898 px), 5 px white border, 67 px Safari-style toolbar (traffic lights, sidebar, back, centred 497x41 address field with lock, share / new tab / tabs). `scripts/lib/screen-media.js` uses the same numbers.
- Beat 2 header: APInex icon redrawn as a vector (`library/logos/apinex.svg`, black rounded tile, gold X with a lightning jog), 105 px, no outline; name 85 px.
- Caption accent words (APInex, model names) use **Midable** (user's installed copy, in `brand/fonts/`, git-ignored).
- Motion pass (2026-11-23): highlight boxes open from the centre; camera moves use the reference curve (motion blur was tried, then removed at the user's request); the docs recording's scroll was retimed to the reference curve (the live page has changed since, so a re-capture no longer matched — original kept as `captures/apinex-docs-sync.orig.mp4`); model list rebuilt at reference size with two opposite chip rows; rows and "Spent so far" rise in; ending = blue iOS selection (824x103, y 1442) with "check the" 84 px lower and accent words 1.2 em. Reel length 35.0 s (source's last frame rendered black). All of it lives in `library/motion.js` + components (see brand/style.md "Motion standard").

## Sound (2026-11-23, render `renders/apinex-reel-v8-sound.mp4`)
- Voice: left channel only (L/R were 0.17 ms apart), EQ and loudness from `library/sound.js`. The mix measures −14.9 LUFS, −1.6 dBTP.
- Bed: "Ambient Background Soft Air Drift" by alex-morgan (Pixabay Content License), 20 LU under the voice, no ducking.
- Cuts: `swell.wav` peaking 0.04 s before each of the 7 cuts; whoosh on the hook; Copy click at volume 0.3. Bed and sfx are mixed into `assets/sfx/fx-mix.wav`.
- v6/v7 renders are superseded (v6 was 3 dB too loud; both lost the last-cut swell inside HyperFrames).
