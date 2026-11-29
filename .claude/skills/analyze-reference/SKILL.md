---
name: analyze-reference
description: Analyze a reference reel or video (link or file) and produce a measured recipe to recreate it with this project and the user's own single-take footage. Use when the user shares a video they like or asks how to make a reel like it.
---

# Analyze Reference

Goal: turn a reference video into `analysis.md` (what it does, measured) and `recipe.md` (how to rebuild it and beat it). Recreate technique and structure only, not the creator's content, branding or footage. The reference file never goes into a published reel.

**No guessing.** Every claim in `analysis.md` is either (a) read from a measured file (`cuts.json`, `speech.json`, `audio.json`, `palette.json`, `transcript.json`), (b) seen in a frame/contact sheet (say which one), or (c) listed under "Not determinable with current tools". Do not write "probably", "(guess)" or "likely". If something can't be established, put it in section "Limits of this analysis" with what tool would settle it.

## 1. Extract
Ask for the link or file if missing. A URL download is the user's request, so proceed.
```sh
npm run ref:analyze -- "<url-or-file>" <name>
```
The script finds ffmpeg and yt-dlp by itself (PATH, registry, WinGet folders, project `.venv`), retries with updated yt-dlp and other YouTube clients, and gives a clear message if all fail. If a login/age-gated video fails, retry with `--cookies-from-browser chrome`. `npm run doctor` shows which tools are found.

Output in `references/<name>/`: `meta.json`, `cuts.json`, `frames/shot-*.jpg`, `contact-*.jpg` (**6 frames/s**, 24 frames = 4 s per sheet, every frame stamped with its time in seconds, read left-to-right then top-to-bottom; `--fps N` changes the density; about 7-8 sheets for a 28 s video), `hook-sheet.jpg` (first 3 s at 10 fps, stamped), `transcript.json` (whisper turbo, word timing), `speech.json` (words/s, pauses, **what is said in each shot**), `audio.json` (20 ms loudness in 3 bands, speech vs non-speech levels, onsets classified against the words), `palette.json` (measured dominant and accent colors), `motion.json` (approximate graphic events per shot, bigChanges = screen switches and same-background cuts inside shots, average colours of 9 regions per shot frame), `zoom-<t>-0.7.jpg` (30 fps close-ups of the 0.7 s after t=0 and every cut: read entrance speeds and easing here), blank `analysis.md` / `recipe.md`.

## 2. Look and measure
- Read `meta.json`, `cuts.json`, `speech.json`, `palette.json`, and from `audio.json` only `levelsDb`, `backgroundBed`, `nonSpeechEvents`, and the non-speech/inside-speech onset counts. Never claim to have heard anything.
- View `hook-sheet.jpg`, then every `contact-*.jpg`, then every `zoom-*.jpg`, then single frames where detail matters (caption style, text, layout). Check each `motion.json` bigChanges time in the sheets: it is often a cut the cut detector missed.
- Fill "Layout per state" with px read from frames, and the caption block line by line (reveal, breaks, case, highlighted words, accent words). These were the biggest gaps in the short-1 analysis.
- Per shot, from the frames, measure the **speaker's framing** (rough size as % of frame width, position as % from top/left, whether cropped or in a window) and the graphic layout. State as "about N%" because no face-detection tool is installed.
- Read **every** contact sheet, in order, not a sample. For one fast moment (an entrance, a transition, a number roll) make a closer sheet: `npm run ref:sheet -- <name> <startSec> <durSec> [fps=15]` (stamped frames at 360 px wide).

- **The editing plan, not only the components** (user, 2026-11-25: "we are extracting the editing mind behind the reference"):
  for a long-form reference run `.venv/Scripts/python.exe scripts/measure-edit.py references/<name>` (screen state per frame,
  every camera punch-in / zoom-out with the words said, stretch and scene lengths -> `edit.json`), list every visual with the
  words spoken at its start, and derive: which visual each kind of sentence gets, the rhythm (a new visual every N s, the
  longest empty speaker stretch), the camera language, where the speaker sits. Write it into `brand/longform-edit-plan.md`
  (or the reel's structure section of `brand/style.md`).
- **Icons and logos**: identify the icon set the reference draws from (the long-form reference: Lucide) and every brand logo
  it shows; never replace a logo with a generic symbol.
- **The dark gradients under overlays**: divide a frame with the overlay by the frame just before it (same framing): the
  ratio map shows the gradient's shape, strength and timing. Every overlay type gets its measured gradient.
- **Timing to the settle point**: measure entrances to the 98% point as well as 10 / 50 / 90%; the 90% point understates how
  long the reference's motions really take (our first parts were too fast because of it).

## 3. Write analysis.md
Fill every section. Put what the user likes at the top (ask if unknown). Keep the "Limits of this analysis" section: list everything that couldn't be determined (font names, sound identity, music under continuous speech, exact easing curves, exact speaker bounding boxes) and the tool that would settle it.

## 4. Write recipe.md (single-take workflow)
The user films **one continuous take** following a script; silence and mistakes are removed in Resolve. They do not film separate segments. So the recipe is:
1. **Script**: the words to say, written to match the reference's beat structure and speech rate (from `speech.json`). Timing per beat from the reference.
2. **Framing plan**: a table `t, scale, x, y, origin, dur, ease` for the single source video (fills `FRAMING` in the reel's `index.html`). Derive one row per reference shot/beat from the measured speaker size/position (full frame, small window low in the frame, punch-in, etc.). Transforms only. Segments are visual, never cuts of the audio.
3. **Graphics map**: for each beat, the library component and settings (text, duration, tokens); graphics sit in the area the framing plan leaves free.
4. **Component gaps** and style differences. Don't build until the user agrees.
5. **Screen recordings / B-roll** the user must capture or approve (only items the reference shows that need real footage).
6. **Sound plan**: only from `audio.json` non-speech events and `sfx-map.md`. If the analysis shows no measurable sound events, say so and propose a plan on its merits (labelled as "design choice", not as the reference's).
7. **How to beat the reference**: concrete improvements (tighter hook, better contrast, cleaner captions, safe zones, stronger CTA).

## 5. Close the loop
- Summary to the user: structure, measured facts, gaps, the script, limits.
- Build with `new-reel`, apply the framing plan, then compare with `npx hyperframes snapshot` against reference frames at the same timestamps; list remaining differences.
- **Motion check (do it before showing the user, not after they complain):** for every entrance, box, highlight, camera move and
  strip, make a 30 fps sheet of the reference and of the render at the same moment (side by side) and compare: easing shape,
  duration, rise distance, whether boxes open from the centre, handle behaviour, direction of drifting rows, sizes
  (no large empty areas). Measure, don't eyeball: pixel tracking / phase correlation for velocity profiles, fit a cubic-bezier.
  A difference that applies to any reel goes into `library/motion.js` / the component and `brand/style.md` (Motion standard).
  Never add motion blur, even if a reference has it (the user rejected it).
- After the reel, save new components and style lessons to `library/` and `brand/`.
