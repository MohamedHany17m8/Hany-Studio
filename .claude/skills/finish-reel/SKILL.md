---
name: finish-reel
description: Check, render and export a reel, then run the after-video routine that saves reusable parts and updates the brand notes. Use when a reel is ready to render or just finished.
---

# Finish Reel

## 1. Check
`npm run reel:check -- <slug>` must pass: the media guard (no video inside components, clips long enough, keyframe every ≤1.1 s) and then `hyperframes check` with 0 errors. A guard warning about a still screenshot must be explained to the user. Warnings `composition_self_attribute_selector` and `google_fonts_import` are known and fine.
Contrast errors over real footage: judge by eye in the preview; add a darker scrim layer or stronger caption stroke if text is hard to read.
Confirm sfx exist: `grep -c "<audio" video-projects/<slug>/index.html`.

## 2. Render
```sh
npx hyperframes render video-projects/<slug> --quiet -o video-projects/<slug>/renders/<slug>.mp4
```
Reels are 1080x1920, 30 fps. If the render ends with EPERM on the final rename, the old MP4 is open in a player: render to
`<slug>-v2.mp4` (next free number) instead of retrying.
Then **always** run `npm run reel:verify -- <slug> video-projects/<slug>/renders/<file>.mp4`: it samples every video window in the MP4 and fails if one is blank or frozen while its source moves, or if a speaker cut-out does not show above the window. Do not tell the user the render is good until it passes; also look at a few frames yourself and check the last frames are not black (if they are, shorten `duration` in `beats.js` by a frame or two). Tell the user where the file is.

## 3. After-video routine (do this every time, keep it short)
- `npm run lib:audit` must pass: every component, logo and helper the video used is in the library (a new one goes there,
  with its `library/catalog.js` + `library/GRAPHICS-GUIDE.md` entry), so the next video can reuse it from the studio's pages.
Ask the user what worked and what to fix. Every correction becomes a rule in the library, `brand/style.md`, `library/motion.js` or the `style-reel` skill so it never has to be said again. Then:
- **Save:** keep `beats.js` as the reel's source of truth (it is committed); move any behaviour a reel needed into `scripts/build-reel.js` or a component instead of leaving it in that reel; copy reusable new graphics to `library/components/`; add approved sounds to `library/sfx/` and `sfx-map.md`; new product icons as vector SVGs in `library/logos/`.
- **Update:** fill the "After-video notes" section of `REEL-BRIEF.md`; update `brand/style.md` (and its changelog) for any style lesson — it describes the current best reel, so raise it when a reel beats it; add a line to `CLAUDE.md` only for a recurring mistake.
- **Upgrade (every ~5 reels):** improve `library/templates/reel-vertical`, delete unused components, check whether a repeated task deserves its own skill. Rule: the second time something is built, make it a component.

Do not upload or publish anything; the user does that.
