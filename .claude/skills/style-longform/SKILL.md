---
name: style-longform
description: Make a long-form horizontal YouTube video (1920x1080, 10 min and up) presented by the user's pixel-art character instead of a camera recording — narration in, character lip-synced and gesturing in the pixel room, visuals on the board, build, check, render, verify. Use when the user asks for a long-form / YouTube / horizontal video, gives narration audio or a reference for one, or mentions the pixel character.
---

> **Sounds:** only the user's eight (whoosh, whip, swell, riser, chime, shutter-modern, mouse-click, switch), chosen by context and varied — `library/sfx/sfx-map.md`; use `sfxAuto: true` and add hand-placed ones only where the context needs it. This overrides any other sound named below.

> **Choosing graphics:** read `library/GRAPHICS-GUIDE.md` first. Every graphic must pass its test (mute test, the speaker's own words/numbers, the real thing before a symbol, nothing he did not say); use components from BOTH libraries in any format; write `// says: "…" → shows: … (component)` above each layer. The structure of a reference (window ↔ graphic alternation, beat rhythm) is kept; its graphics are never copied by slot.

# Long-form video (narration in → pixel-character video out)

Standard: `brand/longform.md` (the look) and **`brand/longform-edit-plan.md` (the editing plan: which visual each kind of
sentence gets, the rhythm, the camera, the icons, measured on the reference: follow it for every video, the user should never
have to explain the edit)**. Motion: the `motion-standard` skill (every motion eases out; nothing pops on or off; durations
are paced by the kit, `K.PACE`). Engine: the same as reels (`beats.js` -> `npm run reel:build`), with `format: "horizontal"`.
The presenter is `library/longform/components/stage/pixel-character.html` (rig `library/character/pixel-rig.js`) with the
hybrid character art: sheets the user generates from `library/character/hybrid/PROMPTS.md` (prompts live in `hybrid/sheets.json`,
`npm run character:prompts`; import + pack in one command: `npm run character:build`), imported by
`library/character/hybrid/importer.py`, packed with the warm studio by `library/character/hybrid/pack.py` ->
`looks/hybrid.parts.json` (`h.look()`). Art change: new or regenerated sheets in `hybrid/inbox/`, run importer.py, then
pack.py, look at `output/previews/hybrid-overview.png`, `hybrid-studio*.png` and `hybrid-rig-patches.png` (every body with
every mouth and blink). Never draw the character procedurally. Graphics come from the long-form component library `library/longform/` (catalogue: its README.md and catalogue.jpg); a missing
graphic becomes a new component file there, never code inside one video. Do every step without asking for each one.

## 0. Camera + screen recording instead of the character
If the user gives their own camera take and a screen recording of the same take (in sync, already cut): scaffold with
`--audio <camera file>`, `media:prep` both into `assets/broll/` (speaker.mp4, screen.mp4), measure the face for the window
crop and where Claude Code's prompt box is (the camera window sits above it), map the screen recording (frame sheets every
20 s: which page when) and MEASURE its activity per second (full-screen graphics only where it is idle). Plan with
`h.longform({ presenter, screenSpans, sfxAuto: true, theme })`. Follow every rule in `brand/longform.md` "Presenter: the
user's own camera" (whole screen, no zoom on the screen, soft camera zooms that never shake, no callout boxes, window never resized, photos <= 3 s off the face, real logos,
product palette + Malinton, a sound for everything, subscribe at the end). **Layout: the SIDE layout** (the user,
2026-12-02: the camera is not an overlay): `h.lfKit({ screenMode: "side", window, chapters })` — the screen as a 78 % rounded
card on the right, the camera as a vertical 9:16 window on the left, both on the moving cutting mat; use `keyS` / `chipsS`
over the card and `K.reels(id, from, to, [{ project, file, at }])` to show other videos of the repo big on the mat (a
feature's own output, a reel being played on screen: sync it to the narration by loudness-envelope correlation). Example:
`video-projects/clipping-enhanced-studio/beats.js` (side), `video-projects/hany-studio-explainer/beats.js` (the older pip).
Snapshot a 23-min build in windows (`--from/--to`, `--no-proxy`): the whole page times out in the snapshot tool. Before a
full render, render a 30 s part around a camera zoom and record the Studio preview playing it; track an edge frame by frame
in both (it must move one way only). Never remove an effect the user dislikes instead of fixing it. The end card shows the user's REAL channel (Mohamad Hany,
@Therealhany, their avatar), never invented details.

## 1. Narration
One of (write which in the brief):
- the user's voice recording (audio only) — preferred for published videos;
- an ElevenLabs voice reading a script (ElevenLabs connector: `creative_list_voices`, then `creative_generate_speech`);
- a reference video's audio — **DEV ONLY** (the user builds the library with it and never publishes it). Download with
  `npm run ref:analyze -- <url> <name>` (it also gives the analysis), then use that video file as `--audio`.

## 2. Scaffold + transcript
```sh
npm run video:new -- <slug> --audio "<file>" --title "<Title>"     # --from / --to to trim, --no-transcribe to skip
```
It writes `assets/narration.wav`, the length, `beats.js` (character layer ready), `BRIEF.md`, and transcribes with whisper
turbo into `transcript.json` (10 min of speech takes several minutes on the CPU: run it in the background).

## 3. Plan the edit (BRIEF.md, then beats.js) — `brand/longform-edit-plan.md`
Read the whole transcript. Split it into chapters (topic changes). Then go sentence by sentence (edit plan section 2): mark
each sentence that carries a point, its type (a number, a list, a quote, a person, a company, a process, a comparison, a
takeaway, a story...), its trigger word, and the visual the plan gives it (full-screen scene or overlay, component, mode).
Check the rhythm (section 1): a new visual every ~7 s, the speaker never alone for more than ~7 s, scenes 5-12 s, chapters
announced by the chapter card. Write the plan as a table in `BRIEF.md` (time, words, type, visual), then as `S(...)` scenes
and `O(...)` / `chips(...)` overlays in `beats.js`, each element on its word (`P("phrase", after)`) — use the shared kit
`const K = h.lfKit({ sx, window, chapters })` (`K.S`, `K.O`, `K.key`, `K.chips`, `K.app`, `K.photo`, `K.stat`, `K.chapter`,
`K.SCR`; never redefine these in a video) and `theme: h.hanyTheme` — and end with `return K.done({ D, presenter, … })` or
`return h.longform({ D, scenes, overlays, shots })`: the library assembles the layers, places the character (FRAMES), gives
every talking stretch the reference's camera language (punch-ins on sentence starts), holds each overlay long enough for its
exit and checks every icon name. Icons: Lucide names by meaning (plan section 5); a named company gets its logo
(`logo:<name>`; add a missing logo to `library/longform/kit/icons.js` once). Every overlay lays its dark gradient under
itself (SCRIM, on by default). Add gestures that matter on top of `h.autoActs()` (`{ t, pose, dur }`; poses: rest talk explain open one two three
raise point pointL shrug together wave think thumbs chest: point when a visual lands, `one` / `two` / `three` on
enumerations, `think` before an answer).

## 4. Build and look
```sh
npm run reel:build -- <slug>
npx hyperframes snapshot video-projects/<slug> --at <times> --no-end --describe false
```
Check: mouth moves on speech and rests in pauses, blinks, the gestures land on their words, shots frame the character /
board, nothing covers the face, every visual lands on its word, icons and logos are the right ones, the dark gradient sits
under each overlay. Compare each moment with the reference moment of the same type (side by side), not only by eye. Fix in `beats.js`; generic fixes go into the rig, look, room or `brand/longform.md`.

## 5. Preview first, render only when the user asks (the user, 2026-12-02)
**Never render before the user has previewed the build.** After the build, the checks and your own snapshots, hand over
the live preview — Hany Studio's Edit page `http://localhost:4321/#/edit?project=<slug>` — and STOP. The user watches it,
asks for fixes ("here" / "this": `studio-context` skill), you rebuild; render only when they ask for the render. This
holds for long videos especially (a full render is ~40 min), and for reels and clips too (their preview: the Clips page).
When the user asks to review in 30-second parts: build one part, let them preview it, render it only on their word, fix
what they say, then the next part. A part render takes about a minute.
```sh
npm run video:build -- <slug> --part 1          # seconds 0-30 (--part 2 = 30-60 ...; --part-len 20 for other lengths)
npx hyperframes render video-projects/<slug> -o video-projects/<slug>/renders/part-01.mp4
```
Never build while a render of the same project is running (the build rewrites its compositions). When every part is
approved, build the whole video (no `--part`) and render it:
```sh
npm run reel:check -- <slug>
npx hyperframes render video-projects/<slug> -o video-projects/<slug>/renders/<slug>.mp4     # ~2x real time: 14 min ~ 25 min
```
Then extract frames across the whole length (mouth sheet of 30 consecutive frames around speech, start / middle / end,
last frame not black) and check the audio is present and the same length as the video.

## 6. After
Run `finish-reel`. Every correction the user makes goes into the rig, look, room, components or `brand/longform.md`.
