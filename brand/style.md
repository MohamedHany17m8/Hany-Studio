# House Style

> **Colours since 2026-12-01: the Hany Studio palette** (`brand/tokens.css`: dark #12141c / #15181e, ultramarine #3b3bf0 →
> #8f8fff accents and selections, red #f0483e for struck-out items). The green / yellow values below describe the first
> reel (apinex-reel, `data-style="green-pop"`). **Direction** of every reel and clip: `brand/reel-direction.md`.

The standard every reel is held to. It is the style of the first finished reel, `video-projects/apinex-reel`
(built from the reference `references/short-1`, matched to it frame by frame and approved by the user).
Values live in `brand/tokens.css` (look) and `library/motion.js` (motion); the components implement them.
A new reel reaches this standard by reusing those components, not by re-describing the style.
Raise the bar over time: when a reel improves on something, update this file, the tokens, `motion.js` or the component.

## Format
- Vertical 1080x1920, 30 fps, 25–40 s. Reels / Shorts / TikTok. Bottom 420 px is platform UI: keep text above it.
- Source = **one continuous take** of the speaker (graded and cleaned in DaVinci Resolve by the user). Never cut its audio.
- Fast talking head, ~3.5–3.7 words/s. A new visual state at every beat (every 2–5 s); a graphic change every 0.5–1 s inside a beat.

## Structure (the reel's 8 beats — map any script onto them)
| Beat | Screen state | Graphic (component) |
|---|---|---|
| 1 Hook (0–3.6 s) | speaker window | two-line title with a yellow iOS selection on line 2 (`title-typed`) + price cards rolling to $0 (`price-cards`) |
| 2 Solution | graphic only | browser card of the product with logo header, highlights on the spoken words, camera pans (`screen-panel`) + badge (`badge`) |
| 3 Number | speaker window | big number rolling, logo chips (`number-roll`) |
| 4 Examples | graphic only | browser card of a list (`screen-panel`), then a list card, one row per spoken name, moving highlight box, two chip rows "and way more" (`list-highlight`) |
| 5 Steps | speaker window | sign-up page recording, key page with a cursor click on Copy (`screen-panel` + `cursor-click`) |
| 6 Where to use it | graphic only | docs page recording, highlights on the names, camera push-in (`screen-panel`) |
| 7 Who it is for | speaker window | card dragged out of its corner, three use-case rows, "Spent so far $0" summary (`list-highlight`) |
| 8 CTA | full-frame close-up | captions ("check the" in the accent font) + blue iOS selection "Pinned Comment" (`cta-box`) |
Not every script has 8 beats: keep the alternation (speaker window ↔ graphic only), the hook title + cards, and the close-up CTA.

## Screen states (`cover-panel`)
- **Speaker window:** speaker in a framed window at the bottom (x 108–972, top 1344, runs off the frame), cut out so the head
  pops above it; behind it the moving **cutting mat** (49 px grid, ruler edges with numbers, protractor arcs R10/R15 with
  30°/45°/60° labels; grid scrolls up 15 px/s, arcs turn 2.56°/s). The window is dragged out of its corner on the first beat (0.6 s).
- **Graphic only:** speaker hidden, vertical green gradient, a tall card in the middle. Caption at 1400.
- **Close-up:** full frame speaker (head top ~77, width ~918), no panel.
- Speaker size/position is measured, never placed by eye (`npm run speaker:frame`).

## Look
- Colours: greens `--bg` / `--mat` / cover gradient, near-black cards `--surface`, white outlines `--border`, yellow `--accent`
  (#e8d848) for highlights and emphasis, `--select` (#eecd43) for the title selection, blue `--cta-blue` for the CTA selection.
- Cards and windows: white 5 px outline with round corner handles and pill edge handles, a mouse cursor on a corner.
- Browser cards: outer x 91–988 (898 px), 67 px Safari toolbar (traffic lights, sidebar, back, centred 497×41 address field
  with lock, share / new tab / tabs). Content fills the card: no large empty areas.
- List rows: 148 px tall on a 166 px pitch, 104 px logo tiles, 52 px names, mono sub-line, 98×38 FREE tag; per-row border colour.
- Logos: `library/logos/` (vector, no outline ring; product icons as rounded tiles).

## Typography
- Display, titles, cards, captions: **Malinton 800**. Title line 1 78 px; title selection 86 px; header name 85 px.
- Caption accent words (product and model names, "check the"): **Midable** at 1.2 em, white or yellow.
- Browser chrome: Inter. Model ids, keys, ruler numbers: JetBrains Mono.
- Captions: lowercase as spoken, 1–3 words per line, 78 px, soft shadow, at `--caption-y` (1037 speaker beats, +363 graphic
  beats, +367 close-up); the few emphasis words in yellow; no captions under the CTA box.

## Motion standard (built into `library/motion.js` and the components)
- **Everything eases out**: fast start, soft landing (`power2.out` and the measured curves in the `motion-standard` skill). Nothing appears or leaves in one frame, nothing linear, no ease-in / in-out, no camera or window cuts (the user, 2026-11-25: "I want it everywhere"). `npm run motion:lint` enforces it; `reel:build` stops on a violation.
- **Rise in**: rows, cards, list items, summary rows rise ~10 px while fading 0.3 → 1 in 0.15 s; caption words 9 px in 0.1 s;
  title words 16 px in 0.13 s (Stop 0.10, Paying 0.27, For 0.43 s); price sub-cards 12 px, left to right.
- **Boxes open from their centre and are resized, not stretched**: highlight boxes 0.2 s (first frame ~12% wide, half faded);
  iOS selections (yellow title 0.4 s, blue CTA 0.36 s) with handles (dot below the left edge, dot above the right edge), the text
  fading in clipped inside; price card 0.5 s. Outlines, corner squares and handles keep their size.
- **Highlight box between list rows**: glides 0.2 s `power2.out`.
- **Camera moves in browser cards**: `cubic-bezier(0.15, 0.1, 0.1, 1)` (brisk start, long soft landing). **No motion blur**
  (tried and rejected by the user). Screen recordings scroll and move the cursor on the same curve (`npm run capture`).
- **Speaker window** grows 0.6 s `cubic-bezier(0.4, 0.5, 0.2, 1)`; list card dragged out of its corner 0.3 s.
- **Chip rows** ("and way more"): two rows drifting in opposite directions, 55 px/s, the second 0.13 s later.
- Transforms and opacity only. Times follow the words in `transcript.json` (graphics land on the word that names them).

## Sound (measured against references/short-1, 2026-11-23; values in `library/sound.js`)
- **The palette (the user, 2026-12-01): only whoosh, whip, swell, riser, chime, shutter-modern, mouse-click, switch**, each for
  its context and varied (`library/sfx/sfx-map.md`; `sfxAuto: true` in beats.js places them from the layers). Any older rule
  below naming another sound is superseded.
- **Voice** (`sound.voice`): the user's take has L/R ~0.17 ms apart (two mics), which dulls it when summed, so ONE channel
  is used; EQ −6 dB at 450 Hz, +2 dB at 2.2 kHz, −4 dB at 4.5 kHz, +4 dB shelf from 7.5 kHz (matches the reference
  spectrum within ~3 dB per band); −15 LUFS. Built into `assets/voice.wav` by `reel:build`, used as the source audio.
- **Music bed** (`sound.bed`, track 9): continuous soft ambient pad (default `library/music/soft-air-drift.mp3`, chosen
  for its harmony C/E/G, closest to the reference's), 20 LU under the voice, same level in words and pauses (no ducking),
  0.3 s fade in, 1.2 s fade out. This is what keeps the reference "flowing".
- **Cut sound**: `swell.wav` (0.95 s low reverse swell, rise 0.43 s, tail 0.32 s) on every cut, its peak 0.04 s before
  the cut (`peakAt: cut - hitLead`), volume 0.8, track 10. `whoosh.wav` on the hook title (0.02 s, track 11);
  `mouse-click.wav` on UI clicks at volume 0.3 (track 12).
- With `sound` in `beats.js`, `reel:build` mixes the bed and every sfx into one file (`assets/sfx/fx-mix.wav`, track 9) with
  ffmpeg: HyperFrames silently dropped one separate sfx clip inside the full reel (2026-11-23), never trust separate sfx tags.
- Rejected: bright click cut sounds (`switch.wav`, 62 % of its energy above 6 kHz: "harsh"); no bed (sounds dry).

## Rejected (do not bring back)
- Motion blur (camera or recordings). Logos with a white ring. Boxes that stretch their outline. Small rows / chips that leave
  half a card empty. Chip rows moving the same way.

## Changelog
- v1 (2026-11-23): house style = apinex-reel, matched to references/short-1 frame by frame (layout, fonts, colours, motion).
