---
name: add-motion-sfx
description: Place motion-graphic components and sound effects in a reel using the project library, sfx-map and brand style. Use when adding graphics, sounds or music to a reel.
---

> **Sounds:** only the user's eight (whoosh, whip, swell, riser, chime, shutter-modern, mouse-click, switch), chosen by context and varied — `library/sfx/sfx-map.md`; use `sfxAuto: true` and add hand-placed ones only where the context needs it. This overrides any other sound named below.

> **Choosing graphics:** read `library/GRAPHICS-GUIDE.md` first. Every graphic must pass its test (mute test, the speaker's own words/numbers, the real thing before a symbol, nothing he did not say); use components from BOTH libraries in any format; write `// says: "…" → shows: … (component)` above each layer. The structure of a reference (window ↔ graphic alternation, beat rhythm) is kept; its graphics are never copied by slot.

# Add Motion + SFX

## Graphics
1. Read `brand/style.md` and the reel's `REEL-BRIEF.md` beats.
2. Reuse `library/components/` first. Add each graphic as a layer in `beats.js` (`use`, `id`, `start`, `dur`, `track`, `set`), then `npm run reel:build -- <slug>`. Build something new only if nothing fits; a new setting a reel needs becomes a `const` in the component so `set` can reach it.
3. Anything new that you would plausibly reuse goes to `library/components/` in the same `<template>` format, using tokens only.
4. GSAP: transforms and opacity only (no layout props); every element enters with motion; hold beats at least 0.8 s.
5. **Motion standard is built in** (`brand/style.md` "Motion standard", `library/motion.js` = `window.HFMotion`). Do not re-tune easing,
   rise distances, box openings or camera curves in a reel's `beats.js`. In a new or edited component use `HFMotion.riseIn`
   (entrances), `HFMotion.openX` (any box/selection/highlight that opens: from its centre, resized not stretched, handles keep size),
   `HFMotion.camera` (any pan/zoom: the house curve, never motion blur) and `HFMotion.ease` / `HFMotion.dur`. Never a linear entrance,
   never a box that appears at full size in one frame, never `scale` on a box that has an outline or handles.
6. When the user corrects a motion, fix it in `library/motion.js` or the component (so every reel gets it) and add the rule to
   `brand/style.md`, not only in the current reel.

## Sound
1. Choose sounds from `library/sfx/sfx-map.md` by action (swell on every cut, placed with `peakAt: cut - hitLead`; whoosh on the hook title; soft mouse-click on clicks).
2. Add each sound to `sfx` in `beats.js` (`{ file, at, dur, track: 10+, volume }`, file = name in `library/sfx/`); `reel:build` mixes them (with the bed) into `assets/sfx/fx-mix.wav`, one `<audio>` on track 9 between `<!-- SFX-START -->` and `<!-- SFX-END -->` (separate tags only for reels without `sound`; HyperFrames dropped a separate clip once). Duration must be at least the clip length. One track index per kind of sound.
3. Voice and music: `sound: { voice: true, bed: "<file in library/music>" }` in `beats.js` (library/sound.js: one-channel voice when L/R are incoherent, EQ, -15 LUFS; continuous bed on track 9, 20 LU under the voice, no ducking). A new bed: Pixabay or CC0, measured against the reference (soft, sustained, few drums), added to `library/music/README.md` with source and licence.
4. Need a sound the library lacks: find a free/CC0 one (e.g. Kenney, Freesound CC0, remotion.media), tell the user the source and license, add it to `library/sfx/` and a row in `sfx-map.md`. Do not claim a license from a title alone.
5. After editing, `grep -c "<audio" video-projects/<slug>/index.html` to confirm the tags landed, then `npm run reel:check -- <slug>`.

## Screen recordings in panels
- Media never goes inside a component (it renders black). For each `screen-panel`, add a top-level block with `screenMedia({ id, start, dur, src, mediaStart, top, h, srcSize, focus, entrance })` from `scripts/lib/screen-media.js` and write it with `writeScreenMedia(indexHtml, blocks)`; use the same TOP/H/SRC/FOCUS/ENTRANCE in the panel.
- Prepare each clip with `npm run media:prep -- <in> <out> [--from s] [--to s]` (or list it in `beats.js` `media`, which does the same).
- Camera keyframes (`focus`) take `t, x, y, w, dur` only: the curve comes from `HFMotion.camera` (no motion blur: rejected by the user).
- Highlight boxes are in source pixels and only stay on their word while the page is still: record with `--actions` that hold still during highlights (see CLAUDE.md), and end a highlight (`until`) before the page scrolls.
