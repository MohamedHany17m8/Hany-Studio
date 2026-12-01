# Hany Studio — long-form brief

Created 2026-11-29. Format: horizontal 1920x1080, 23.3 min (1398.74 s). Standard: `brand/longform.md`, edit plan
`brand/longform-edit-plan.md`. Language: Egyptian Arabic with English terms; on-screen text is English (the tech terms the
speaker uses). Topic: an introduction to Hany Studio (this repo): what it does, the tools inside, the UI, references and
the edit plan, the pixel presenter, how to get it.

## Source
- Two recordings of ONE take, in sync, uncut (the user cut them already): `C:\Users\msi\OneDrive\Desktop\hany studio\`
  - `video record.mp4` → `assets/broll/speaker.mp4` (camera, 1920x1080) and `assets/narration.wav` (the audio)
  - `screen record.mp4` → `assets/broll/screen.mp4` (the laptop screen: Claude Code chat left, Hany Studio in the browser right)
  Both prepared with media:prep (30 fps CFR, key every 1 s). The narration is the user's own voice (sound.voice: EQ, -15 LUFS).
- Transcript: `transcript.json` (whisper turbo, Arabic, word timing). Whisper writes "Claude Code" as تجعلك / لود كود / Cloud Code.
- No reference video for this one: the long-form edit plan (measured on references/longform-1) is the editing standard.

## Presenter (the user's camera instead of the pixel character) — after the review of 2026-11-29
`h.longform({ presenter, screenSpans })` → `scripts/lib/presenter-video.js` puts both videos on the main timeline:
- **full**: the camera fills the frame (hook, tools, no-pro-tools, outro); soft punch-ins (+8 % / 1.2 s);
- **pip**: the screen recording WHOLE (never zoomed), the camera in a window on the LEFT above Claude Code's prompt box
  (x 40 y 604, 440x248); places change by fading, the window is never resized;
- **hide**: a full-screen graphic, only where the screen is idle (screen activity measured per second).
- The end: `lf-subscribe` over the camera. No music; 221 sound effects from `sfxAuto` (+ clicks).
- Theme: Hany Studio's dark palette (#6b6bff), Malinton font (`beats.js theme` → assets/theme.css). Real colour logos.
- Proof that zooms are smooth: `renders/zoom-test-250-280.mp4`, measured frame by frame (one direction only).

## Chapters (lf-chapters, 4 cards)
| # | from | topic | screen in the recording |
|---|------|-------|---------------------|
| hook | 0 | Claude Code edits your video from a reference link; no code, no editing app; open source | (camera) |
| 1 | 48 | How it works: HyperFrames, frame-by-frame screenshots → components, refine by talking, 48 components | Videos → compositions, Components |
| 2 | 250 | What's inside: Claude Code (brain), skills, HyperFrames preview vs the Edit page, FFmpeg, Whisper, Playwright, yt-dlp, Hany Studio UI (brand, type, style guides, captures) | Skills, Edit (FDE), Brand, Captures |
| 3 | 700 | References & the plan: sheets, analysis, the 7-second rule, the director, recipe, sound | References longform-1 / short-1, Sound |
| 4 | 933 | Pixel presenter & setup: ElevenLabs voice, sheets from ChatGPT, lip sync, logos, GitHub, Edit page, A to Z | Character, Logos, GitHub README, Edit (Free API Keys) |
| end | 1280 | next videos, comments, a course, design skills, end card | (camera) |

## Rhythm (checked against the edit plan)
~100 visual blocks + ~70 screen zooms over 23.3 min: a new visual every ~6-8 s; the camera never alone for long except
in short stretches between overlays. 22 full-screen scenes (prompt typing, titlecards, flow, loop, pair, stat, cards,
halves, doc, bars, chapters, end bar).

## Assets from the internet
- Logos (`library/longform/kit/icons.js`, Simple Icons, CC0 data, trademarks of their owners): YouTube, GitHub, FFmpeg, GSAP,
  Node, Python, Chrome, ElevenLabs, DaVinci, HTML5, JavaScript, TikTok, Instagram, Figma, Premiere, After Effects, npm, git.
- Photos (`assets/images/`, Unsplash License, free to use): editor-timeline (Peter Stumpf, unsplash.com/photos/yk9VXp4W5-Q),
  editor-desk (Sanjeev Nagaraj, u4bvBOOpZB4), ring-light (Babak Eshaghian, McNPAXmBhUY), tired-night (BehindTheTmuna,
  IIfjlnc7lbk), laptop-code (Shamin Haky, Uhx-gHPpCDg), film-camera (Viktor Forgacs, po9g4_qy6Q4), youtube-phone (Szabo
  Viktor, UfseYCHvIH0), studio-mic (Jonathan Velasquez, c1ZN57GfDB0), money (Giorgio Trovato, WyxqQpyFNk8). Used as B-roll
  photo cards (lf-photo, 3 s each, left of the face) at 27, 490, 514, 562, 914, 937, 1281 s; tired-night and money are unused. `frame-sheet.jpg` is made from the
  user's own apinex-reel render (the FFmpeg "sheet" moment, 490 s).
- Sounds (`library/sfx/sfx-map.md`): whip, page-turn, shutter-modern (CC0, remotion.media), pop, chime, riser, tick (made
  with ffmpeg). Music bed: soft-air-drift.

## Notes
- Screen captures of other sites: none (the user's own screen recording covers every page).
- No stills used as screen media.
- Review in Hany Studio: http://localhost:4321/#/edit?project=hany-studio-explainer
