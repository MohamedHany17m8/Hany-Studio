---
name: style-reel
description: Turn the user's finished talking-head recording into a complete reel in the house style (the apinex-reel standard) — scaffold, transcribe, speaker cut-out, screen recordings, beats, build, checks, render, verify. Use whenever the user gives a recording and asks to style it, edit it, make a reel/short from it, or "do what we did before".
---

> **Sounds:** only the user's eight (whoosh, whip, swell, riser, chime, shutter-modern, mouse-click, switch), chosen by context and varied — `library/sfx/sfx-map.md`; use `sfxAuto: true` and add hand-placed ones only where the context needs it. This overrides any other sound named below.

> **Choosing graphics:** read `library/GRAPHICS-GUIDE.md` first. Every graphic must pass its test (mute test, the speaker's own words/numbers, the real thing before a symbol, nothing he did not say); use components from BOTH libraries in any format; write `// says: "…" → shows: … (component)` above each layer. The structure of a reference (window ↔ graphic alternation, beat rhythm) is kept; its graphics are never copied by slot.
> **Selection and layout (the user, 2026-12-01):** run `npm run reel:plan -- <slug>` (components proposed from `library/catalog.js` by what is said — use all that fit, the user never names them), build on the split layout of `brand/reel-direction.md` §4 (`R.split`, `R.card()`, `R.strip()`, `R.logo()`: strip on top, the screen recording or one stage graphic under it, captions in the middle, the speaker window the whole reel, overlays never on the screen card), and `npm run reel:audit -- <slug>` must pass before the user sees it.

# Style a Reel (recording in → finished reel out)

The user gives a recording; you do every step below without being asked for each one. The quality bar is the finished
`video-projects/apinex-reel` (renders/apinex-reel-v4.mp4 or newer): the new reel must look and move like it, using as many
of its components as the script allows. House style: `brand/style.md`. Motion: `library/motion.js`. Never invent a new
look; improvements go into the library so every reel gets them.

Ask the user only for what you cannot find yourself: the URLs of pages to show if the speech doesn't name a site, and a
screenshot of any page behind their login. Everything else (beats, components, text, timing, sounds) you decide from the
transcript and the house style, then show the result.

## 1. Scaffold
```sh
npm run reel:new -- <slug> --video "<recording>" --title "<Title>"
```
It ingests the video to 1080x1920 (crops black bars), copies the template (8-beat `beats.js` skeleton, brief) and tokens.

## 2. Start the speaker cut-out now (slow: ~14 s of CPU per second of video; run it in the background)
```sh
npx hyperframes remove-background video-projects/<slug>/assets/source.mp4 -o video-projects/<slug>/assets/speaker-cut.webm --quality best
```
Continue with steps 3–6 while it runs.

## 3. Transcribe and read the script
```sh
.venv/Scripts/python.exe scripts/transcribe.py video-projects/<slug>/assets/source.mp4 video-projects/<slug>/transcript.json
```
Read every word with its time. Fix mis-heard names in the captions layer `fixes`. Never cut audio or silence.

## 4. Map the script onto the house structure (write it into REEL-BRIEF.md)
Use the 8 beats in `brand/style.md` → Structure: hook (window, `title-typed` + `price-cards` or the closest card), solution
(graphic, `screen-panel` with logo header + `badge`), number (window, `number-roll`), examples (graphic, `screen-panel` then
`list-highlight` with chip rows), steps (window, `screen-panel`s + `cursor-click`), where (graphic, `screen-panel`), who it
is for (window, `list-highlight` + summary), CTA (close-up, `cta-box`). Cut times = the first word of each beat.
Keep the speaker-window ↔ graphic-only alternation and the close-up CTA even when the script has fewer beats; merge or drop
beats rather than inventing new looks. Each graphic element lands on the word that names it (word times from the transcript).
Logos: reuse `library/logos/`; a missing product icon is redrawn as a clean vector SVG there (rounded tile, no outline ring).

## 5. Screen recordings (public pages only)
For each page the speech shows, record it synced to the words:
```sh
npm run capture -- <slug>-<page> <url> --actions "wait:<s>;hover:text=<label>;wait:<s>;scroll:<px>:<s>;wait:<s>" --duration <s>
```
Waits come from the transcript so the page holds still while a highlight is on screen and moves on the matching words
(capture starts 0.25 s before the actions; hover/click glides take 0.7 s; scrolls use the house curve). Look at the
capture's frames before using it. Pages behind a login: the user's screenshot, named in the brief (the only stills allowed).
List every recording in `beats.js` `media` (`from` trims the start); `reel:build` prepares them.

## 6. Write beats.js
Start from the template skeleton and copy the matching layers from `video-projects/apinex-reel/beats.js`: same components,
same geometry (`top: 446, h: 830` browser card under a header; `top: 252, h: 1028` tall; `top: 254, h: 1022` list;
`top: 254, h: 724` window-beat list), same sound (`sound: { voice: true, bed }`, a `swell` with `peakAt: cut - hitLead` on every cut, whoosh on the hook,
soft mouse-click on clicks; brand/style.md "Sound"). Highlights (`hl`) are in source pixels of the capture (measure on its .png), each with `until`
before the page moves. Camera `focus` keyframes give `t, x, y, w, dur` only (the curve is built in; no blur). Captions:
`CUTS`, `Y_STATES` (0 window, 363 graphic, 367 close-up), `ACCENT` (product/model names, "check the"), `EMPHASIS` (2–5 key
words), `HIDE` (first ~1 s of the close-up, and under the CTA box).

## 7. Frame the speaker, build, check
When the cut-out is done:
```sh
npm run speaker:frame -- <slug>
npm run reel:build -- <slug>
npm run reel:check -- <slug>
```
`reel:check` must pass (the guard + `hyperframes check`, 0 errors).

## 8. Review against the standard before rendering
- `npx hyperframes snapshot video-projects/<slug> --at <one time per beat> --describe false`: compare each beat side by side
  with the same beat of the reference (`references/short-1/source.mp4`) and of apinex-reel: layout, sizes (content fills the
  cards), fonts, colours, caption position, nothing in the bottom 420 px.
- Motion check at 30 fps (ffmpeg sheets of reference vs render) for: title words, selection boxes, card entrances, highlight
  boxes opening, rows rising, the list highlight gliding, chip rows (opposite directions), camera moves, the CTA selection.
  Fix differences in the component / `library/motion.js` when they would apply to any reel, otherwise in `beats.js`.
- Then hand the user the live review: Hany Studio Edit page `http://localhost:4321/#/edit?project=<slug>` (`npm run os`),
  the build playing next to the reference with the timeline and the library. They ask for changes in the chat
  ("here" / "this": `studio-context` skill); change beats.js, rebuild (the page reloads), repeat. Render only when they are happy.

## 9. Render and verify
```sh
npx hyperframes render video-projects/<slug> --quiet -o video-projects/<slug>/renders/<slug>.mp4
npm run reel:verify -- <slug> video-projects/<slug>/renders/<slug>.mp4
```
If the render fails with EPERM on the final rename, the old MP4 is open in a player: render to `<slug>-v2.mp4` instead.
`reel:verify` must pass. Check the last frames are not black (if the source's last frame does not decode, set `duration`
in `beats.js` a frame or two shorter). Look at a few frames yourself before reporting.

## 10. Report and learn
Tell the user where the file is, what each beat shows, and anything you could not do (e.g. a page you had to show as a
still). Then run `finish-reel`'s after-video routine: every correction the user gives goes into the library, `brand/style.md`
or this skill, so it never has to be said twice.
