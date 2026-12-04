---
name: pixel-convert
description: Turn any finished video of this project (reel, clip or camera long-form) into its pixel-character version — find its sources, draw the pixel character saying the same words, and put it where the user was on camera, keeping the voice, graphics, captions, recordings and sounds. Use when the user asks to convert a video to the pixel character, remove their face from a video, make a faceless version, or "use the pixel art instead of me".
---

# Pixel version of a video

`npm run pixel:convert -- <slug>` does all of it; Hany Studio's Character page, **Convert videos**, runs the same command.
It writes `video-projects/<slug>--pixel` and never changes the original. It stops at the preview.

## Steps
1. **Which video.** It must have a `beats.js` in `video-projects/`. A raw recording: make it first (`style-reel`, or `video:new`
   with the camera take). A finished MP4 from elsewhere cannot be converted: the face and the graphics are one picture.
2. **Sources.** `npm run pixel:convert -- <slug> --plan` lists what it found. Missing media (git-ignored, another computer):
   ask the user for the file; never convert around it.
3. **Convert.** Reel 26 to 35 s: about 1.5 minutes. Camera video 14 minutes: about 4.5 minutes (run it in the background).
   Unchanged speaker files are reused (`.key` files); `--force` makes them again.
4. **Check.** `npm run reel:check -- <slug>--pixel`, then frames next to the original: head above the window in reels, hands in
   front of it, the face centred in the side window of long videos, the mouth closed in pauses, gestures that fit the words,
   nothing of the real person left except inside screen recordings and photos (say so if there is any).
5. **Hand over** `http://localhost:4321/#/character?tab=convert&video=<slug>` (both playing side by side) and
   `#/edit?project=<slug>--pixel`. **Never render until the user asks.**

## Changing it
- An edit (graphics, captions, timing) belongs in the original's `beats.js`; convert again and the pixel version follows.
- Its own settings in `<slug>--pixel/beats.js`: `look` (another character), `seed` (other gesture choices),
  `acts: [{ t, pose, dur }]` (extra gestures; poses: `POSES` in `library/character/hybrid/pack.py`).
- Size and place of the character: `REEL` and `CAM` in `scripts/lib/pixel-speaker.js` (for every video, never one).
- Gesture words (English and Arabic) and mouth shapes: `scripts/lib/lipsync.js`.
- The character itself: `library/character/README.md`, `npm run character:build`.

## How it works
- **Reel** (cover-panel): `assets/source.mp4` becomes the pixel picture with the original voice, `assets/speaker-cut.webm` the
  character alone with alpha, so the head and hands leave the window exactly like the real cut-out. No desk, microphone or
  laptop in a reel: they would show where a hand passes the window.
- **Camera long-form** (`presenter`): `assets/broll/pixel-speaker.mp4` replaces the camera file; the face is drawn where
  `presenter.speaker.face` says the real one was, so every camera move and window keeps working.
- The rig is the same one the long-form character uses (`library/character/pixel-rig.js`), run in Node on a small canvas.
