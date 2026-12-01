---
name: clip-reels
description: Turn a finished long-form video in this repo (video-projects/<slug>, e.g. hany-studio-explainer) into several fully edited vertical reels (Reels / Shorts / TikTok) — find the moments that stand on their own, score them, build each one as a reel on the split layout with the whole component library, review them with the user in the Clips page, render and verify. Use when the user asks to clip, cut shorts or reels out of, or repurpose a long video or podcast, or starts a new clipping project.
---

# Clip reels from a long video — the whole process

A clip is **never a crop** of the finished long video: it is a new reel project rebuilt from a window of the long
video's raw sources (camera take, screen recording, cleaned voice, word timings) and edited as a full reel. Every rule
below is something the user asked for while the first ten clips were made (hany-studio-explainer c01–c10, 2026-12-01).
Follow all of it on every clipping project without being asked again. Plan and history: `brand/clipping-plan.md`;
direction: `brand/reel-direction.md`; graphics: `library/GRAPHICS-GUIDE.md` + `library/catalog.js`.

## The user's standing instructions (all of them, every clip)
**Content and cut**
- Captions mostly Arabic, English terms written in English (Claude Code, ElevenLabs, Premiere…); fix Whisper's mishearings
  with `fixes` (Claude Code → تجعلك / لود كود / Cloud Code).
- Start on the **clean hook**, never on a false start or a spoken mistake; no mistakes anywhere in the reel. Pauses and
  repeated words are cut, the clip plays at **1.25×** (`clip:new` does it). Dropping a sentence inside a clip is allowed.
- Every clip ends on the CTA **"Full video: pinned comment"** (`cta-box`, the last ~1.5 s, captions hidden under it).
- Never a fact he did not say; never post anything; never invent views or results.

**Layout: the split layout, the whole reel** (`brand/reel-direction.md` §4, helpers in `h.reel()`)
- Top **strip** y 180–350: the title (`TOP: R.split.titleTop`), logos, chips, key lines, the page address.
- **Stage** y 365–925: the screen recording card (`...R.card()`) or ONE stage graphic — never empty after the hook.
- **Captions** in the middle (~990–1130). **The speaker** in the window at the bottom the WHOLE reel (one `window` state:
  `reel(D, [{ t: 0, s: "window" }], { dir: "rtl" })`); no cover states, no close-up on the face.
- Overlays live on the strip, **never on top of the screen recording**. Nothing crosses the captions, the face, or the
  frame's edges (scale long-form scenes with `R.stage(scale, dy)` / `fit` until they fit 1080 px; a tall reel card is
  shrunk with `fit` too).
- Crowded: something new every ~2 s, 2–3 layers at once (stage + strip + captions + speaker).

**Graphics: selection by context, from the whole library**
- Every graphic says what the sentence says (the mute test). Choose from BOTH libraries in any format; the user never
  has to name a component. `npm run reel:plan -- <clip>` proposes, from `library/catalog.js`, the components and logos
  for every 2 s; use all that fit. Variety target: ≥ max(8, duration ÷ 3) different components.
- **The screen recording first** (≥ 40 % of the reel): the clip's own stretch when it shows the thing; otherwise the right
  moment from anywhere in the long video with `parentScreen(t, dur)` (tile the parent's screen recording every 20 s to
  find it). Highlight boxes measured on a frame, never guessed. Crop out the recorded browser bar, bookmarks, the
  Windows taskbar (visible height ≈ 0.55 × focus width) and other apps.
- **Never show a reference creator's face or content** (their frames, contact sheets, video) — only the user's own work.
- **Logos**: every named brand gets its real logo, big and framed (`R.logo(id, t, dur, "logo:x", "Name")`, 130 px plate);
  app-tile logos (Premiere, After Effects…) fill their plate. A logo that is not in `library/logos/brands/` is added there
  first (ask before downloading one); the build refuses unknown logos.

**Look, motion, sound**
- Hany Studio palette (`brand/tokens.css`, `data-style="hany"`), Cairo for Arabic, Malinton/Inter for English.
- The motion rule: everything eases out, nothing pops (`npm run motion:lint`); with one window state there are no cuts for
  graphics to lag behind.
- Only the user's eight sounds, chosen by context and varied: `sfxAuto: true` (`library/sfx/sfx-map.md`).

**Speaker cut-out**
- `npx hyperframes remove-background … --quality best` (~14 s per second: start early, in the background), then
  `npm run speaker:frame -- <clip>` **again whenever the screen states change** (stale framing rows = a box beside the
  window). The build makes ONE speaker clip per window beat and framing row, runs it to the reel's last frame, chokes
  the mask 3 px (the model leaves a white fringe of the wall) — nothing to do by hand; never place the speaker by eye.

## Steps
1. **Mine** — `npm run clip:mine -- <slug>` (needs `transcript.json`, the audio; uses `plan.json`, the camera and screen
   recordings) → `clips/` (`sentences.json`, `transcript.md`, `candidates.json`, `chunks/` over 30 min).
2. **Score** — read `references/rubric.md`, then `clips/transcript.md` whole. Sentence ids are pause units; choose ranges by
   meaning, the last sentence ends the thought. `candidates.json` = leads, not verdicts. Write `clips/picks.json` (schema
   in `scripts/clip-check.js`): one live pick per 2–3 min, never two on the same idea; hook line = the clean hook.
   `npm run clip:check -- <slug>` until it passes.
3. **Make each clip** — `npm run clip:new -- <slug> <clipId>` (clean cut, 1.25×, re-timed transcript, its screen
   recording) and start its speaker cut-out in the background.
4. **Plan** — `npm run reel:plan -- <clip>` → `plan-draft.md`; look at the clip's screen recording every 2 s; pick the
   screen moments (own stretch or `parentScreen`), the stage graphics and the strip items. Write the shot list
   (strip | stage | words) at the top of `beats.js`.
5. **Write `beats.js`** on the split layout (examples: `video-projects/hany-studio-explainer--c08/beats.js`, `--c09`,
   `--c01`). One `// says: "…" → shows: … (component)` comment per layer; every layer its own `id`. Tested fits:
   two `lf-cards` `{ scale: 0.85, x: -276, y: 215 }`, three `{ scale: 0.64, x: -74, y: 285 }`; `lf-halves`
   `{ scale: 0.95, x: -372, y: 265 }`; `lf-prompt` `{ scale: 0.66, x: -94, y: 287 }`; `lf-loop` `{ scale: 0.71, x: -142,
   y: 322 }`; `lf-word` `R.stage(1.0, 40)`; `lf-flow` / `lf-bars` `R.stage(0.62)`; `lf-quote` `R.stage(0.64)`; `lf-doc`
   `R.stage(0.68, 30)`; `lf-titlecard` `R.stage(0.74)`; `lf-terminal` `R.stage(0.54)`; `lf-photo` `lfFit(0)` with
   `Y: R.split.stage.top + 20…75`; `motion-curve` `{ scale: 0.68, x: 173, y: 365 }, TOP: 0`; `list-highlight`
   `{ scale: 0.56, x: 238, y: 365 }, TOP: 0, H: 1000`; `lf-urlpill` `lfFit(-240)`, `Y: 470`; strip chips / key lines
   `R.strip(235, 0.95–1.15)`, `Y: 560`.
6. **Build and audit** — `npm run reel:build -- <clip>` (a PREVIEW when the cut-out isn't ready), `npm run reel:audit --
   <clip>` must pass (stage ≥ 85 % filled, speaker ≥ 85 %, variety, screen ≥ 40 %, no overlay on the screen card).
7. **Look** — snapshot every ~2 s (`npx hyperframes snapshot … --at …`), side by side; fix anything cut off at the frame's
   edges, too small, overlapping the title or the captions, over the face, a box off its element, an empty stage, a
   taskbar or bookmarks bar. Then the user reviews.
8. **Review in the Clips page** — http://localhost:4321/#/clips?project=<slug>: each clip's live preview with its timeline
   (starts at 0:00, speed 1–2×), the newest render beside it (Show / Hide render, ⤢ full window), every graphic next to the
   words spoken when it appears; Approve / Maybe / Reject → `clips/state.json`. Corrections the user makes while reviewing
   ("Copy moment" lines) are fixed in that clip AND written into this skill, the library or `brand/reel-direction.md`.
9. **Render and verify** — when the cut-out is ready: `npm run speaker:frame`, rebuild, `npm run reel:check`, render to
   `renders/<clipId>-<name>-vN.mp4` (a new name each time; EPERM = the old file is open), `npm run reel:verify -- <clip>
   <mp4>` and `npm run clip:verify -- <clip>` must pass; look at the last frames and a moving head edge.
10. **Package** — `renders/post.md`: YouTube Shorts title + description, TikTok caption, Instagram caption, pinned comment
    (Arabic with English terms, the link to the full video). Never posted by Claude.
11. **Keep it reusable** — `npm run lib:audit` must pass: no component, logo or helper that lives in one video only. A new
    component goes in the library (one file, its kind's folder) with its entry in `library/catalog.js` and
    `library/GRAPHICS-GUIDE.md`; a new logo in `library/logos/brands/`; a helper used twice in `scripts/lib/reel-helpers.js`.
    Then the `finish-reel` routine.
12. **Learn** — when the user posts: the window goes into `clips/history.json` (never suggested again) and the results into
    `clips/log.md`; patterns into `references/rubric.md`.

## Before showing the user anything
- [ ] starts on the clean hook, no mistakes, 1.25×, ends on "Full video: pinned comment"
- [ ] split layout the whole reel; speaker always in the window; stage never empty; nothing on the screen card
- [ ] every graphic says what is said; ≥ max(8, D/3) components; logos big and framed; no reference creator on screen
- [ ] screen recording ≥ 40 %, boxes measured, no browser bar / bookmarks / taskbar
- [ ] `reel:audit`, `reel:guard`, `motion:lint`, `lib:audit` pass; snapshots checked; renders pass `reel:verify`
