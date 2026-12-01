# Clipping plan — long-form video → fully edited vertical reels

Status (2026-12-01, after the user's review of c09): every pick is built as a live PREVIEW before the user decides; graphics
are chosen by what is said (`library/GRAPHICS-GUIDE.md`, both libraries, any format via `fit`); the Clips page plays the
previews like the Edit page. Picks c01-c10 of hany-studio-explainer have previews; c09 has its cut-out. The cut-out and the
render come after approval. The user's corrections: graphics copied by slot were meaningless (v1 of c09); the first Clips page
was crowded and showed the raw sources instead of the reel.

## The idea
A clip is **not** a crop of the finished long video. It is a **new reel project rebuilt from a time window of the long
video's raw sources** (the camera take, the screen recording, the cleaned voice, the word-timed transcript), edited with
the reel library (`library/components/`) to the reel standard (`brand/style.md`, apinex-reel, the reel references).
The recording is reused; only the editing is new. Every clip should look like a reel recorded on purpose.

This is what none of the open-source clippers can do: they crop a finished 16:9 file and add captions. We own the
sources and the editing engine, so the vertical layout, graphics, screen cards and sound are rebuilt natively.

## What was taken from which project (ideas only; no code copied: podcli is AGPL, supoclip non-commercial)
| Idea | From |
|---|---|
| Engine mines candidates, the agent judges them, JSON hand-off validated by a script | Clippos, aliabbosashurov/video-clipper |
| Weighted rubric /100: hook 25, stands alone 20, payoff 20, emotion 15, specifics 10, last line 10; ≥70 ship, 55–69 maybe, <55 drop | social-media-skills/video-to-shorts-skill |
| Penalties (buried lead, dangling question, rambling middle, needs earlier context, flat delivery) and spike types (big number, contrarian, before/after, reveal, how-to, quotable line) | Clippos |
| Refuse instead of shipping (no payoff, silence, needs the long video to make sense) | joe-jns/long-video-to-shorts |
| Transcript read in chunks with look-ahead, a moment belongs to the chunk it starts in | aliabbosashurov/video-clipper |
| Cuts snapped to sentence/word edges; overlap ≥25 % of the shorter clip = duplicate | openshorts |
| Memory of published moments, never suggested twice; kept/skipped picks bias the next scoring | podcli, Clippos |
| Shortlist gate → one proof clip gate → the rest → delivery gate; never post automatically | mihm88, joe-jns |
| Hook line 3–8 words, on screen first ~3.5 s, never repeats the speaker's first words | social-media-skills |
| The picture changes at least every ~3.5 s; hook inside 2 s; every caption read; a human listens | umid150708/clip-studio |
| Results log after 3 and 7 days, never invented numbers | social-media-skills |
| Review page: candidate list with scores and reasons, preview, trim to word edges | podcli studio, openshorts editor, vidpipe review |

## Pipeline (skill `clip-reels`, run end to end like `style-reel`)
```
long project ──► 1 MINE ──► 2 SCORE ──► 3 REVIEW (Clips page) ──► 4 BUILD each clip as a reel ──► 5 CHECK ──► 6 PACKAGE ──► 7 LEARN
 transcript      script      agent       user approves            clip:new + beats.js           reel:check     mp4, cover,      results log,
 sources         candidates  picks.json  (gate 1)                 proof clip first (gate 2)     reel:verify    post text        history
```

### 1. Mine — `npm run clip:mine -- <slug>` (script, no AI)
Reads the long project and writes `video-projects/<slug>/clips/candidates.json`:
- **Sentences** from `transcript.json` words (end punctuation or a pause ≥ 0.35 s), with start/end, words/s, pause before.
- **Windows** of 20–60 s that start on a sentence start and end on a sentence end (all combinations inside 90 s chunks,
  30 s overlap), so the agent never has to compute times.
- **Signals per second**: voice energy (peaks, laughter-like bursts), speech rate, long pauses, screen activity (already
  measured for the long video), parent `beats.js` density (where the long edit placed graphics = moments with something to
  show), chapter boundaries (`BRIEF.md` chapters / `lf-chapters`), numbers and product names in the words.
- **Context per window**: which screen page is visible (from the screen recording + beats), which long-form graphics were
  on screen (they map to reel components in step 4).
- Long videos (1 h+): transcript chunks of ~5 min with 1 min look-ahead in `clips/chunks/NN.md`.

### 2. Score — the agent (skill `clip-reels`, rubric in `.claude/skills/clip-reels/references/rubric.md`)
The agent reads the whole transcript (chunks for long videos) plus `candidates.json` and writes `clips/picks.json`.
Each pick:
```json
{ "id": "c03", "start": 412.36, "end": 449.80, "segments": [[412.36, 431.10], [436.02, 449.80]],
  "score": 82, "scores": { "hook": 22, "standalone": 18, "payoff": 17, "emotion": 11, "specifics": 8, "lastLine": 6 },
  "penalties": [], "spikes": ["big_number"], "reason": "one line: why this travels on its own",
  "hookLine": "3–8 words, English, on screen", "title": "≤ 60 chars", "angle": "how-to | contrarian | reveal | story | list",
  "beats": [{ "beat": "hook", "from": 412.36 }, { "beat": "solution", "from": 415.9 }, "..."],
  "visuals": ["screen: Edit page 418–426", "number: 48 components"], "status": "pick | maybe | drop" }
```
Rules:
- **Gates first** (fail = drop): makes sense with zero earlier context; one idea / story / argument; has a payoff; the
  first sentence is the hook or the hook is moved to the front (cold open, below); no dependency on a visual the reel can't
  rebuild.
- **Length**: reel standard 25–40 s, 45 s default max, 60 s only for a story scoring ≥ 85.
- **Score /100** with the weights above, minus penalties (−5 to −15 each); ≥ 70 pick, 55–69 maybe, < 55 drop.
- **Hook in the first 3 s**: everything before the hook sentence is cut. If the strongest line is mid-window, a **cold
  open** puts it (2–4 s) first, then the clip starts from its setup (Hook-teaser idea, used only when it reads naturally).
- **Tightening inside a clip** (`segments`): a tangent or a repeated sentence may be removed, only at sentence edges, and
  every join lands on a reel beat change (cover-panel state switch + swell), so it reads as an edit, never a jump cut.
  (Allowed by the user, 2026-12-01.)
- **No duplicates**: overlap ≥ 25 % with another pick or with `clips/history.json` (moments already published, across
  all long videos) = drop the weaker one.
- **Count**: about one pick per 2–3 min of video; 23-min Hany Studio → 8–12 candidates, the best 5–8 picked.
- Each pick is mapped to the reel's **8-beat structure** (`brand/style.md`): hook → solution → number → examples → steps →
  where → who for → CTA, keeping the alternation speaker window ↔ graphic only and the close-up CTA. Not every clip has 8
  beats; a new visual state every 2–5 s is required.
- `npm run clip:check -- <slug>` validates `picks.json`: schema, times inside the video, sentence edges, lengths, overlaps,
  hook inside 3 s, segments ordered. The agent fixes until it passes.

### 3. Review — the **Clips** page in Hany Studio (gate 1)
New app `os/src/apps/Clips.tsx` (nav: "Clips", icon Scissors-variant), server routes in `os/server/clips.ts`. View-first,
like the Edit page: the site never builds or renders; the user's choices are written to `clips/state.json` (as the Edit page
writes `studio/state.json`) and Claude reads them.
- **Source picker**: every long project with a transcript.
- **Timeline strip** of the whole long video: chapters, candidate windows coloured by score, published moments greyed.
- **Candidate list** sorted by score: score + breakdown bars, angle, hook line, title, reason, length, status chip.
- **Candidate detail**: plays the window from the sources (camera + voice; screen recording beside it), the transcript of the
  window with the cut segments struck through, word-edge trim nudges (start/end move by one sentence or one word), the
  long-form preview at the same time for context.
- **Decide**: Pick / Maybe / Drop, "Copy clip" (a line for the chat, like "Copy moment"), "Make reels from picked" copies
  the instruction for Claude.
- **Built clips** (after step 4): the vertical HyperFrames preview live next to the source window, its checks (green/red),
  the render, the cover, the post text, and a link into the Edit page for detailed review.
- Indexer: clip projects show in Videos grouped under their parent (`meta.json` `parent`, `window`).

### 4. Build each clip as a reel — `npm run clip:new -- <slug> <clipId>` then the `style-reel` steps
Scaffold `video-projects/<slug>--<clipId>/` from `library/templates/reel-vertical`, `meta.json` with `parent` and `window`:
- **Media** cut from the parent's sources for the window (and its segments), through `media:prep`: camera → `assets/source.mp4`,
  screen recording → `assets/broll/screen.mp4`, cleaned voice → `assets/voice.wav`; `transcript.json` re-timed to 0.
- **Speaker cut-out** for the window only (`remove-background`, ~14 s per second: a 40 s clip ≈ 9–10 min, started in the
  background as soon as the clip is approved, two at a time), then `speaker:frame` against the reel reference.
- **beats.js** written by the agent from the pick's beat map, copying layer settings from `apinex-reel/beats.js`:
  - `cover-panel` states for the alternation, `title-typed` from `hookLine`, `captions` from the words, `cta-box` close-up;
  - **screen-panel** cards over the clip's own screen recording (the real page at that moment), focus/push-ins on the
    active area, highlights landing on the spoken words — the screen recording replaces new captures;
  - long-form graphics translated to reel components: chips → `list-highlight` / chip rows, stat → `number-roll` / `badge`,
    titlecard → `title-typed`, prompt → a screen-panel / typed card, logos → `library/logos`. A long-form graphic with no reel
    equivalent becomes a new reel component in `library/components/` (built twice → component).
- **Reel style per clip**: today the reel references are `short-1` (apinex-reel). Every new reel reference the user adds
  (`analyze-reference`) becomes a selectable reel recipe; a pick can name its recipe (`"recipe": "short-1"`).
- **Sound**: the house standard (voice −15 LUFS, bed `soft-air-drift`, swell on every cut, sfx-map).
- **Ending**: CTA to the full video ("Full video on my channel" / pinned comment) on the close-up; prefer a last line that
  loops back into the first (replays count).
- **Proof clip first (gate 2)**: the highest-scoring pick is built, rendered and shown; only after the user approves its
  look are the others built (same recipe, fewer surprises).

### 5. Check (every clip, before showing)
`reel:check`, `motion:lint`, `reel:verify` on the MP4, plus clip checks in `clip:verify`: hook title visible by 0.5 s and the
hook sentence starts ≤ 2 s; the picture changes at least every 3.5 s; text above the bottom 420 px and clear of the right
action column; no caption cut mid-word at segment joins; last frames not black; 30 fps sheets compared with apinex-reel.
Claude cannot hear: the user plays each clip once.

### 6. Package — `video-projects/<slug>--<clipId>/renders/`
`clip.mp4`, `cover.jpg` (frame with the hook title), `post.md` + `post.json`: YouTube Shorts title (≤ 100 chars) and
description with the link to the long video, TikTok caption + 3–5 hashtags, Instagram caption, pinned-comment text; the
language follows the video (Arabic text with the English tech terms). Never posted automatically; the user posts.

### 7. Learn
`clips/log.md` per long video: clip, platform, date posted, views/likes/retention at 3 and 7 days (from the user or
YouTube Studio, never estimated), and what was kept or dropped at gate 1. Patterns go into `brand/clipping.md`
("what works for this channel") and bias the rubric (e.g. +5 for the angle that performs). Published windows go into
`clips/history.json` so they are never suggested again.

## Files to add
| File | What |
|---|---|
| `scripts/clip-mine.js`, `scripts/lib/clip-signals.js` | sentences, windows, signals → `clips/candidates.json` |
| `scripts/clip-check.js` | validates `clips/picks.json` |
| `scripts/clip-new.js` | clip project from a parent window: media cut + prep, voice, re-timed transcript, cut-out started |
| `scripts/clip-verify.js` | the clip checks in step 5 (on top of `reel:verify`) |
| `.claude/skills/clip-reels/SKILL.md` + `references/rubric.md` | the workflow and the scoring rules |
| `brand/clipping.md` | the clipping standard (from this plan, after the test) |
| `os/src/apps/Clips.tsx`, `os/server/clips.ts`, `indexer.ts`, `registry.tsx` | the Clips page |
| `library/components/*` | any reel component a translated graphic needs; captions in Arabic (see decisions) |
| `package.json` | `clip:mine`, `clip:check`, `clip:new`, `clip:verify` |
| `CLAUDE.md`, `finish-reel`, `os/README.md` | the new workflow |
| `.gitignore` | `clips/` media and clip renders stay local (picks.json/state.json of DEV ONLY parents too) |

## Build order (each phase tested on hany-studio-explainer)
1. **Mine + score**: `clip:mine`, the skill + rubric, `clip:check` → candidates and picks for Hany Studio, shown as a table.
2. **Clips page**: list, timeline, detail player, decisions to `clips/state.json`.
3. **clip:new + proof reel**: one clip built with the reel library, checked against apinex-reel, rendered (gate 2).
4. **All picks + packaging**: the rest of the picks, covers, post text, `clip:verify`.
5. **Learning + docs**: log, history, `brand/clipping.md`, CLAUDE.md, skills.

## Decisions (the user, 2026-12-01)
1. **Captions**: mostly Arabic as spoken, with the English terms in English (Claude Code, HyperFrames, Premiere…); the
   captions component renders right-to-left Arabic with an Arabic display font. On-screen titles/graphics: English.
2. **Tightening is allowed**: a sentence inside a clip may be dropped (`segments`); every join lands on a beat change.
3. **Edit it as a reel**: motion graphics, animations, components, compositions and sound effects are added freely, like
   any reel — the clip is never just the source with captions.
4. **Reel style**: apinex-reel (reference short-1) is the only reel style for now; the user will add more reel references
   later, each becomes a recipe a clip can name.

## Limits
- Read from the repos' READMEs and main skill files (2026-12-01); their full prompt files were not all read.
- Scoring rewards what usually works on short platforms; real results decide (step 7). No virality number is a prediction.
- The speaker cut-out is the slow step (~10 min per 40 s clip on the CPU).
