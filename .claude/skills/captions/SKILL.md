---
name: captions
description: Add word-timed burned-in captions to a reel by transcribing the finished video and filling the captions component. Use when the user asks for captions or subtitles.
---

# Captions

Whisper/transcribe is used only for caption text and timing. Never use it to cut silence or mistakes.

1. Transcribe the finished video (word-level, uses the project's `.venv` with whisper; multilingual turbo model, language auto-detected; add `--language ar` etc. only to force a language):
   ```sh
   .venv/Scripts/python.exe scripts/transcribe.py video-projects/<slug>/assets/source.mp4 video-projects/<slug>/transcript.json
   ```
   The output is `{"words":[{"w","s","e"}]}` in seconds, the same shape the captions component uses. (`hyperframes transcribe` needs whisper-cpp, which is not installed; don't use it.)
2. The captions layer lives in `beats.js` (`use: "captions"`). `reel:build` fills the words from `transcript.json` and applies the layer's `fixes: [[find, replace]]` for mis-heard names. The steps below describe what that does; set the options in the layer's `set`, not in `compositions/captions.html` (it is rebuilt).
3. Replace the `WORDS` array with `{ w, s, e }` entries (seconds). Fix obvious mis-hearings (names, brand words, numbers) using the user's script or brief. Keep the original timing.
4. Set the root `data-duration` and `const DURATION` to the video length (`npm run reel:captions -- <slug>` does both), and the `data-duration` of the captions entry in `index.html` to match.
   Then set the per-reel options in the component: `CUTS` (shot changes; a line never crosses one), `Y_STATES` (caption y per state), `ACCENT` (names in the accent font: `{ p, color }`, or `{ p, plain: true }` to only keep their case), `EMPHASIS` (the few words shown in `--highlight`; `{ p, t }` for one occurrence), `HIDE` (stretches with no captions). Words appear as they are spoken and lines break on punctuation, pauses over `GAP`, `MAX_WORDS` and cuts.
5. Style comes from `tokens.css`: `--fs-caption`, `--highlight`, `--caption-y`. Do not move captions into the bottom 420 px.
6. Run `npm run reel:check -- <slug>` and preview. If the source audio is also muted in the video tag, keep the separate audio track so the speech is still heard.
7. If the user later gives a better caption style, update `library/components/captions.html` and add a line in `brand/style.md`.
