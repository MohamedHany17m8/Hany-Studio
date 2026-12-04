# Hany Studio

**AI video editing with Claude Code.** You record one take of yourself talking; Claude Code turns it into a finished,
motion-designed video: short vertical reels (1080×1920) and long-form horizontal YouTube videos (1920×1080), with
animated cards, screen recordings, captions, sound effects and music. All of it is code: HTML + GSAP compositions,
rendered with [HyperFrames](https://www.npmjs.com/package/hyperframes).

You don't edit anything by hand. You talk to Claude Code; it plans the video, builds it from a library of reusable
components, checks it and renders it. **Hany Studio** is a local website that shows you everything (the live preview,
the timeline, every component, sound and logo) so you can point at a moment and ask for a change.

```text
your recording ──► transcript ──► beat plan (beats.js) ──► compositions ──► checks ──► MP4
                     Whisper        Claude Code              component        motion lint,
                                                             library          reel:check, verify
```

---

## Quick start

You need [Node.js 22+](https://nodejs.org), [Git](https://git-scm.com), [Python 3.10+](https://python.org) and
[Claude Code](https://claude.com/claude-code). Then one line:

```sh
git clone https://github.com/YOUR-USERNAME/Hany-Studio.git && cd Hany-Studio && npm run setup
```

`npm run setup` installs everything that is not in the repo, then checks it:

| What | Why |
|---|---|
| npm packages (HyperFrames, GSAP, Playwright) | build, preview and render the videos |
| Hany Studio packages (`os/`) | the visual studio website |
| Chrome (headless, for HyperFrames) | rendering |
| Chromium (Playwright) | scripted screen recordings of web pages |
| ffmpeg, ffprobe, yt-dlp (with winget on Windows, Homebrew on macOS) | media preparation, audio mixing, downloading references |
| `.venv` with Whisper + stable-ts, Pillow, NumPy (`requirements.txt`) | word-timed transcription, the pixel character tools |
| the `pixel-art-studio` Claude Code skill (MIT, cloned from GitHub) | drawing and cleaning the pixel character |

Options: `npm run setup -- --no-python` skips the Python environment (about 2.5 GB with Whisper and PyTorch);
`--no-system` does not install ffmpeg / yt-dlp. Run it again any time: finished steps are skipped. The Whisper model
(about 1.6 GB) downloads the first time you transcribe.

### Files you download yourself
Their licences don't allow sharing them in a repository. The build works without them (it skips a missing sound with a
warning) and `npm run setup` tells you which ones are missing:

- **Music bed** `library/music/soft-air-drift.mp3`: free on Pixabay, link in [library/music/README.md](library/music/README.md).
- **Cut swell** `library/sfx/swell.wav`: cut from a free Pixabay sound, described in [library/sfx/sfx-map.md](library/sfx/sfx-map.md) (ask Claude to cut it).
- **Fonts** Malinton and Midable in `brand/fonts/`: without them, titles use Inter / system fonts.

### Open it in Claude Code
```sh
claude
```
Claude reads [CLAUDE.md](CLAUDE.md) (the rules of the kit) and the skills in `.claude/skills/`, so plain requests work:

> Make a reel from my recording `C:/videos/take.mp4`
>
> Give me the script of apinex-reel so I can record my own version
>
> Analyze this reference: https://youtube.com/shorts/…

---

## What's inside

| Folder | What it is |
|---|---|
| `brand/` | the house style: [style.md](brand/style.md) (look, typography, motion, sound, rejected ideas), [tokens.css](brand/tokens.css) (colours, fonts, sizes), [longform.md](brand/longform.md) and the long-form [editing plan](brand/longform-edit-plan.md) |
| `library/components/` | reel components: `cover-panel`, `title-typed`, `price-cards`, `screen-panel`, `badge`, `number-roll`, `list-highlight`, `cursor-click`, `captions`, `cta-box` |
| `library/longform/` | long-form components: stage (backdrop, pixel character), 27 full-screen scenes, 9 overlays; shared kit; catalogue |
| `library/motion.js` | the motion standard every video loads (ease-out curves, rise-in, open-from-centre, camera curve) |
| `library/sound.js`, `sfx/`, `music/` | voice cleanup, music level and swell timing; the approved sounds and when each plays |
| `library/character/` | the pixel-art presenter for long-form videos: rig, sprites, lip sync, the image-to-sprite pipeline |
| `library/logos/`, `templates/` | AI provider logos (SVG); what a new reel starts from |
| `scripts/` | every command below (Node.js; `transcribe.py` for Whisper) |
| `references/` | measured analyses of videos worth learning from (written facts only; no frames, audio or words of the creator) |
| `video-projects/` | one folder per video: brief, `beats.js` plan, generated compositions, transcript; **no media** |
| `os/` | Hany Studio, the visual studio website |
| `.claude/skills/` | the Claude Code skills that run the workflow |

### The skills

| Skill | What Claude does with it |
|---|---|
| `style-reel` | recording in, finished reel out: every step, from scaffold to verified render |
| `style-longform` | a 10-minute-plus horizontal video presented by the pixel character, reviewed in 30-second parts |
| `remake-video` | the recording script of a video in this repo, then your own version of it |
| `analyze-reference` | measures a video you like (cuts, pace, palette, motion, layout) into a recipe |
| `motion-standard` | the motion rule, applied to every element and checked before each render |
| `add-motion-sfx`, `captions`, `new-reel`, `reel-context`, `finish-reel` | the single steps, on their own |
| `studio-context` | knows what you mean by "here" or "this" while you review in Hany Studio |
| `ui-ux-pro-max`, `premium-saas-design` | design knowledge for the Hany Studio website |

---

## Make a video

### Remake a video from this repo
The repo has no videos in it, only their plans. To make your own version:

1. Ask Claude: *"Give me the script of apinex-reel."* It runs `npm run video:script -- apinex-reel` and shows each
   sentence with its start time and the graphics that appear on it. Ask it to rewrite the script for your product.
2. Record it in **one continuous take** at about the same pace (phone vertical for a reel), cut pauses and mistakes in
   your editor, export one MP4.
3. Give Claude the file: *"Make my version of apinex-reel from `my-take.mp4`."* It keeps every component, sound and
   camera move, moves them to your words, swaps in your names and numbers, records your web pages, and renders.

### Start from your own recording
*"Make a reel from `take.mp4`."* The `style-reel` skill runs every step without asking:

1. **Scaffold** `video-projects/<slug>/` with a brief and an 8-beat plan (hook, solution, number, examples, steps,
   docs, who it is for, call to action).
2. **Cut out the speaker** (`npx hyperframes remove-background`, runs in the background) and frame them like the standard.
3. **Transcribe** with Whisper (word timing), map the script onto the beats, write it into the brief.
4. **Record the screens** you talk about: `npm run capture` scripts a real browser (scroll, hover, click) so the page
   moves on the matching words. Public pages only; Claude never types passwords.
5. **Write `beats.js`** (which component, when, with which text) and build: `npm run reel:build -- <slug>`.
6. **Check**: `reel:check` (timing, overlaps, layout), `motion:lint` (no linear or ease-in motion), snapshots side by
   side with the standard reel and the reference.
7. **Render and verify** (`npm run reel:verify` checks the MP4, including that the last frames are not black).

Every correction you make goes back into the library or the style guide, so you never ask for it twice.

### Long-form YouTube videos
*"Make a long-form video from `narration.wav`."* The `style-longform` skill plans each sentence with the editing plan
(which kind of sentence gets which scene), lip-syncs the pixel character to your voice, and builds the video in
30-second parts you review one by one: `npm run video:build -- <slug> --part N`.

---

## Analyze a reference

Found a video whose editing you like? *"Analyze this reference: <link or file>."*

`npm run ref:analyze -- <url-or-file> <name>` downloads it locally, then measures (it does not guess): shot cuts, words
per second and pauses, colour palette, where the speaker sits, motion curves of the graphics, and sound. Claude writes
`references/<name>/analysis.md` (what was measured, plus a "Limits of this analysis" list) and `recipe.md` (how to
rebuild that style with this kit and your own footage). `npm run ref:sheet -- <name> <start> <dur>` makes frame sheets
to compare a moment frame by frame. Only the technique and structure are reused, never the creator's content or
branding, and the reference's video, frames and words stay on your machine.

---

## Hany Studio: see everything, then ask

```sh
npm run os        # http://localhost:4321
```

A local website that shows the whole kit. It only shows; you ask for every change in Claude Code (the Character page is the
one place with buttons that do something). Open it in
**Claude Code's built-in browser pane** (Claude Desktop) next to the chat, or in any browser.

- **Edit**: the video you're working on playing live (the real HyperFrames preview, reloaded after every build), the
  reference next to it in sync, a timeline of every layer, sound and spoken word, and the full asset library. Pause on a
  moment and press **Copy moment**, or just say *"move this card here"*: Claude reads where your playhead is
  (`studio/state.json`, skill `studio-context`). **Focus** mode (F) shows only the two videos and the library.
- **Character**: the pixel character from A to Z. Copy the prompts, drop the images an AI model makes, build the character
  with one button, then **convert any reel or long video**: the character talks in your place, everything else stays.
- **Videos**: renders (compare two versions side by side), every composition playing live, the brief and the plan.
- **Components**: all 48 components rendered live on their defaults, and every composition of every video grouped by
  video. Hover a small one to see it bigger, looping.
- **Brand, Skills, Captures, References, Sound, Character, Logos, Commands, Files**: the style guide as swatches and
  running curves, each skill as a flow, sound pads, the pixel character running, the pipeline as a map.

Light and dark theme, fits a window shared with the chat (about 1360×860).

---

## Commands

| Command | Does |
|---|---|
| `npm run setup` | install everything that is not in the repo, then check it |
| `npm run os` | start Hany Studio |
| `npm run reel:new -- <slug> --video <file>` | new reel project from a recording |
| `npm run video:new -- <slug> --audio <file>` | new long-form project from narration |
| `npm run reel:build -- <slug>` | build the video from its `beats.js` |
| `npm run video:script -- <slug>` | the recording script of a video (`SCRIPT.md`) |
| `npm run capture -- <name> <url> --actions "…"` | scripted screen recording of a web page |
| `npm run speaker:frame -- <slug>` | measure and place the speaker like the reference |
| `npm run reel:captions -- <slug>` | word-timed captions from the transcript |
| `npm run reel:check -- <slug>` | timing, overlap and layout checks |
| `npm run motion:lint` | every animation eases out (the motion rule) |
| `npx hyperframes preview` / `render` | preview in HyperFrames' studio / render the MP4 |
| `npm run reel:verify -- <slug> [mp4]` | check the rendered file |
| `npm run ref:analyze -- <url-or-file> <name>` | measure a reference |
| `npm run lf:gallery` | render every long-form component into one catalogue image |
| `npm run doctor` | find ffmpeg, yt-dlp and the Python environment |

## The rules the kit follows
- **Motion**: everything that appears, moves or leaves eases out (fast start, slow end). Nothing pops, nothing linear,
  no motion blur. `motion:lint` and the build stop on a violation.
- **Reusable or wrong**: one component per file, settings at the top, defaults render a demo. A video's own text and
  timing live in its `beats.js`; never hand-edit generated compositions.
- **One take**: you record one continuous take; the "segments" are visual, never cuts of your audio.
- Details in [CLAUDE.md](CLAUDE.md) and [brand/style.md](brand/style.md).

## What is not in the repo
Videos, recordings, captures, renders and anything generated from them; reference frames, audio and transcripts;
`node_modules` and the Python environment; and files whose licences forbid sharing them (above). The `.gitignore` keeps
them out, so you can work in your clone and push without uploading media.

## Licence
The kit's code, components, skills and docs: [MIT](LICENSE). Third-party parts keep their own licences:
`ui-ux-pro-max` (MIT, Next Level Builder), `pixel-art-studio` (MIT, Gamezxz, cloned by setup), logos from
`@lobehub/icons` (MIT; the logos are their owners' trademarks), sounds from Freesound / Kenney (CC0). HyperFrames, GSAP
and the other npm packages are installed from npm under their own licences.
