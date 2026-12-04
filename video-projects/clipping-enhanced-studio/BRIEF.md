# Clipping Enhanced Studio — long-form brief

Created 2026-12-02. Format: horizontal 1920x1080, 13.8 min (830.61 s). Standard: `brand/longform.md`, edit plan
`brand/longform-edit-plan.md`, style = the Hany Studio video (`video-projects/hany-studio-explainer`). Language: Egyptian
Arabic with English terms; on-screen text is English. Topic: the new **Clipping** feature of Hany Studio (a long video or
podcast → fully edited reels): how it picks the moments, how it edits them, how you review them, the direction work
(meaning of every component), titles for each platform, and where to get it (GitHub).

## Source
- Two recordings of ONE take, in sync, already cut by the user (silences, mistakes) — **nothing is cut here**:
  `C:\Users\msi\OneDrive\Desktop\davinci course\clipping\`
  - `video record.mp4` → `assets/broll/speaker.mp4` (camera) and `assets/narration.wav` (the audio, sound.voice: EQ, -15 LUFS)
  - `screen record.mp4` → `assets/broll/screen.mp4` (Claude Code chat left, Hany Studio in the browser right; YouTube Studio 722-765 s)
  Both 830.61 s, 1920x1080, prepared with media:prep (30 fps CFR, key every 1 s).
- Transcript: `transcript.json` (whisper turbo, Arabic). English names missing or misspelt, checked with an English pass:
  Whisper 72.1 s, transcript 75.2, Claude Code 77.3, "not clipping, but video editing" 797.7-799.1. Whisper writes Claude
  Code as "cloud code" / "clode".

## Presenter — the SIDE layout (the user, 2026-12-02)
"Not an overlay": the screen recording is scaled down (78 %, a rounded card x 386 y 119, 1498x842, accent hairline) and the
camera is a **vertical 9:16 window on the left** (x 36 y 255, 320x570, rounded, cropped round the face) — like a reel —
both standing on the **cutting mat** (`lf-backdrop` theme `mat`: the reels' background drawn for 16:9: grid, rulers with
numbers top and bottom, protractor arcs, sliding left 15 px/s, in the Hany Studio colours).
- `h.lfKit({ screenMode: "side" })` → `presenter-video.js` mode `side`; places change by fading (the card rises 24 px while
  it fades in, then the window); never resized.
- **full**: the camera fills the frame (soft punch-ins); **hide**: full-screen graphics, only where the screen is idle
  (activity measured per 0.5 s: busy at 200-225, 280-290, 380-396, 420-460, 727-765).
- Walls of reels (`K.reels`): the feature's own output — the renders of `hany-studio-explainer--c01…c10` — shown big on the
  mat, muted, one sound per wall. Reel D (c09) at 429.31 s is in sync with its sound in the narration (measured by
  loudness-envelope correlation, 0.95 over 0-24 s).
- The end: `lf-subscribe` over the camera with the real channel (Mohamad Hany, @Therealhany, his avatar); Subscribe is
  clicked on "اشتركوا" (829.5 s). No music; ~255 sound effects from `sfxAuto` (only the eight sounds) + clicks.

## Chapters
| # | from | topic | visuals |
|---|------|-------|---------|
| hook | 0 | long video → fully edited reels, no editing experience | chips, wall of 3 reels, photo, struck chips, promo "Previous video" |
| recap | 18.8 | Hany Studio: references → components | side screen, halves, flow, chips |
| 1 | 57.6 | The new feature | titlecard Clipping, flow (Whisper → Claude Code), loop, sidecard (other tools), cards, stat 10, wall of 5 reels |
| 2 | 179.9 | Picking the moments | doc (transcript), side screen (Clips page: picks, maybes, scores), loop (hook / loop / CTA), statchip 70 % |
| 3 | 294.3 | Editing & your review | struck chips (mistakes, silences), photo, pair 1.25× vs 1×, flow, side screen (review, copy this clip), reel D big + sidecard, reel c01 big + its layout |
| 4 | 503.0 | Direction & sharing | titlecard Direction, ring 80 %, doc (component meanings), flow (part ↔ library), cards, side screen (YouTube titles), promo GitHub, loop, subscribe |

## Plan (time · words · type → visual) — every layer has its `// says → shows` line in beats.js
| s | words (gist) | type | visual |
|---|---|---|---|
| 0.5 | long YouTube videos or podcasts | the input | chips YouTube · Podcasts |
| 4.9 | it makes fully edited reels | the real thing | K.reels (c04, c07, c01) + chips motion graphics · animation · captions · sound |
| 11.6 | without editing experience | claim | photo editor-timeline (3 s) + struck chips |
| 15.8 | the previous video: Hany Studio | reference | promo (no link: none said) |
| 18.8 | an editing app inside Claude Code Desktop | the real thing | side screen + keyline |
| 25.4 | a reference: a reel or a long video | comparison | halves |
| 33.6 | analyses it, extracts its components | process | flow + chips |
| 57.6 | a new feature | chapter | chapters card, titlecard "Clipping" |
| 68.8 | Whisper → transcript → Claude Code | process | flow with real logos |
| 90.0 | take every part, cut it, edit it like the reference | steps | loop |
| 100.9 | other clipping tools | comparison | sidecard |
| 116.0 | B-roll, motion graphics, animation, sound | list | cards |
| 143.3 | it picked 10 reels | number | stat 10, then a wall of 5 of them |
| 182.8 | the transcript | the real thing | doc with this video's own words |
| 190.9-236 | it analyses, scores, picks 10 / 6 / 3 | the real thing (busy screen) | side screen + keylines, chips |
| 241.4 | hook, loop, call to action | structure | loop |
| 282.6 | a minimum score of 70 % | number | statchip |
| 297.4 | cuts mistakes and silences | list | struck chips |
| 323.0 | 1.25× faster than my long videos | comparison | pair |
| 353.2-426 | your style, your review, copy this clip, describe the fix | the real thing | side screen + keylines, chips, click |
| 429.3 | reel D plays | the real thing | reel D big in sync + sidecard of what it says |
| 473.0 | the layout of every reel | the real thing | reel c01 big + sidecard naming its layers |
| 539.4 | direction / planning | concept | titlecard |
| 546.8 | solved 80 % | number | ring |
| 559.0 | when to use / not / what it means | the real thing | doc (library/GRAPHICS-GUIDE.md) |
| 596.2 | each part's context ↔ library meaning | process | flow |
| 662.4 | B-roll, photo, logo, caption | list | cards |
| 693.0 | this reel, every reel, the process | list | cards |
| 722.4-785 | titles and descriptions, compositions, GitHub | the real thing | side screen + chips, promo `git pull` |
| 785.0 | reference → components → your style → every clip | steps | loop |
| 827.9 | subscribe | end | lf-subscribe |

## Assets from the internet
- Logos (`library/logos/brands/`, sources and licences in `library/logos/README.md`): YouTube, Claude, OpenAI (Whisper),
  ElevenLabs, GitHub. No Instagram / TikTok logo in the library: said as words only (no stand-in).
- Photos (`assets/images/`, Unsplash License, free to use; the same files as hany-studio-explainer): editor-timeline (Peter
  Stumpf, unsplash.com/photos/yk9VXp4W5-Q), youtube-phone (Szabo Viktor, UfseYCHvIH0); ring-light and editor-desk copied, unused.
  `channel-avatar.png` is the user's own channel picture.
- Reels shown: the user's own renders (`video-projects/hany-studio-explainer--cNN/renders/`), local media, never committed.
- Sounds: `library/sfx/sfx-map.md` (the eight approved sounds). No music.

## Renders
- `renders/part-01.mp4` (0-30 s review part), `renders/clipping-enhanced-studio-draft.mp4` (the draft, 13:50; the render's last 2 frames were black, held from the last good frame; `reel:verify` passes).
- Review live: Hany Studio Edit page `http://localhost:4321/#/edit?project=clipping-enhanced-studio`.
