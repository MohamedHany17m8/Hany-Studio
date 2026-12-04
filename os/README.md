# Hany Studio

A local website for the whole video production kit: everything in the project, shown instead of listed.

Navigation is on the right: a sidebar that unfolds the open section into its items, an icon rail on mid widths, horizontal bars on phones; search sits in the header. Every page has its own address (`#/projects?project=apinex-reel`), so Back / Forward and bookmarks work. No windows, no pop-ups: the user asked for website navigation, not a desktop.

```sh
npm run os          # from the project root; opens http://localhost:4321
```
First time on a new machine: `npm run setup` (installs the site's packages with the rest of the kit).

## Edit (watch a video live, then ask Claude)
The site only **shows** (one exception: the Character page, below): you review here, you ask for changes in the Claude chat. `#/edit?project=<slug>`, made for Claude
Desktop's browser pane at about 75 % of the screen; everything fits one screen (sidebar collapses to icons on this page).
- **Program**: the project's `index.html` running in HyperFrames' own `<hyperframes-player>`, served at `/hf/p/<slug>/`. It reloads by itself after every build and keeps its place.
- **Reference**: the reference video, following the program's clock with an offset (or free); hide it to enlarge the program. Monitors place themselves side by side or stacked, whichever shows them bigger.
- **Assets**: **This video** (its own compositions in time order; click one to jump to it), **Library** (the reusable components, live), **Other videos** (every composition of the other videos), sounds, music, logos, captures, character animations — each with **copy name**.
- **Focus** (button or F; Esc leaves): no sidebar, header or timeline — the two videos across the whole window, a scrub bar, and the asset library full width underneath. For narrow windows (about 75 % of the screen or less).
- **Layer**: the clicked timeline block (component, times, preview, settings). **Words**: the transcript; click to jump, shift-click a phrase.
- **Timeline**: layers by track, sound effects, voice, spoken words; scrub, click, zoom.
- **Copy moment** copies the video, time, words and selection for a prompt. The same is written to `studio/state.json` (git-ignored) so "here" / "this" in the chat mean something (skill `studio-context`).
- Keys: Space play/pause, ← → one frame (shift: one second), Esc clear selection.
- `reel:build` also writes `plan.json` (the resolved plan: components, settings, every sfx time) for this page.

## Clips (the reels cut out of a long video)
`#/clips?project=<long video>` (skill `clip-reels`, `brand/clipping-plan.md`; back end `server/clips.ts`). Laid out like the Edit
page and sized for two thirds of a 1920 px screen with no page scroll:
- **List**: the picks, then the maybes (dropped ones folded), each with its score, start in the long video, length and state
  (not built / preview / built / rendered).
- **Preview**: the clip's reel build running live in HyperFrames' player, with its timeline under it (click a block to jump).
  **Speed** 1× / 1.25× / 1.5× / 2× in the control row (remembered between visits). A newly selected clip starts at 0:00.
- **Render**: the clip's newest MP4 (`renders/`, by date) plays in a window of the same size beside the live preview;
  **Show / Hide render** in the control row (remembered); the ⤢ button opens it over the whole window (Esc closes; real
  full screen too where the browser allows it, Claude's browser pane does not).
- **Details**: the hook line and post title, **Approve / Maybe / Reject** (keys A / M / R; ↑ ↓ clips, Space play) saved to
  `video-projects/<slug>/clips/state.json`, why the moment was picked, and **what each graphic shows** next to the words
  spoken when it appears (click to jump). **Copy** puts a message for Claude on the clipboard (render the approved ones).

## Character (the pixel character, A to Z)
Eight windows (`#/character?tab=`), written for someone who has never seen it:
- **Start here**: the character running live, 2D against 3D, the whole way in six steps, the words, where every file is.
- **Make the images**: the 3 attachments and every prompt ready to paste (`library/character/hybrid/sheets.json`), for this
  character or **your own** (a description kept in the browser). Drop the finished PNG on its card: it is saved in
  `hybrid/inbox/` under the right name (the old one goes to `inbox/previous/`).
- **Build the character**: what happens to an image, before and after for every sheet, what to do when something is wrong,
  and the button (`npm run character:build`; the character before is kept, `-- --restore` puts it back).
- **Change it**: what can change, where, and the sentence to ask Claude; every pose with the words that trigger it.
- **Convert videos**: every video with the sources it is made of (what is replaced, what is kept, what is missing), the
  **Convert** button with its progress, and the original next to the pixel version, playing together. It makes a new project
  `<slug>--pixel` (`npm run pixel:convert`), never touches the original and never renders. Keys: up / down video, Space play.
- **The 3D character**: the prompt that made it, how the code draws it, everything it drew, why it was replaced.
- **All sprites**, **Documents**. Photos of the person are never shown on the page.

## Sections
| section | what you see |
|---|---|
| Videos | every video in `video-projects/`; the reels cut from a long video sit in one folder under it, **Clips of <video>**, numbered 1..n (cards with each render; a clip page has Previous / Next and a link back to its folder): renders (play, compare two versions side by side), the YouTube Shorts title / description / tags / pinned comment from its `post.json` with Copy buttons, compositions playing live, snapshots, assets, brief, beat plan |
| Components | all 48 components, plus **In videos**: every composition of every video, grouped by video, labelled with the component it is built from (and each component page lists its versions in videos); (`library/components`, `library/longform/components`) rendered live on their defaults; scrub, read the settings, copy the `beats.js` line |
| Brand | `brand/tokens.css` as swatches, Malinton / Midable specimens, the 1080×1920 canvas with every geometry token drawn over a real frame, the `library/motion.js` curves running, the style guides |
| Skills | each skill's steps as a flow, what goes in and what comes out (real files from this project), the components, commands and files it uses |
| Captures | screen recordings with their scripted actions drawn as a timeline; raw vs prepared clip |
| References | the reference video with its shot cuts as a clickable strip, measured palette, contact / zoom sheets, frames, sound study, analysis and recipe |
| Sound | sound effects as pads (keys 1–9), music beds and voice studies as waveforms, the sfx map |
| Character | the pixel character from A to Z: see **Character** below |
| Logos | every logo on a card, the mat, white and the long-form scene |
| Commands | the production pipeline as a map, what each command does and what it made here |
| Files | every folder, with pictures instead of names |

Small live thumbnails (asset panel, component and composition grids) open a **hover preview**: a bigger copy beside them that plays from the start and loops while the pointer stays, then closes when it leaves. The sidebar's **Collapse sidebar** row sits right under the logo in both states.

Theme: light, dark or match the system (bottom of the sidebar; remembered in the browser).

The search field in the header (`Ctrl K` or `/`) finds anything by name; its results are a page you can go back from. It finds anything (a component, skill, colour token, render, sound, capture…). Every item has **Copy name**, so you can tell Claude exactly which one you mean.

## How it works
- `server/pixel.ts` runs the Character page's jobs (convert, build, save an image) and lists each video's sources.
- `server/indexer.ts` reads the project (read-only) into one JSON tree; `server/plugin.ts` serves it on the Vite dev server:
  `/api/index`, `/fs/<path>` (with ranges so videos seek; an open-ended media range is answered in 2 MB pieces so a preview with many videos never runs out of browser connections and leaves recordings black in its first seconds; `.env`, `.git`, caches and `node_modules` are blocked), `/api/editor`, `/api/watch` (build events), `/api/state` (the playhead). The site never builds, renders, runs or edits anything.
- **Live renders**: `/live/component/<name>` and `/live/project/<slug>/<composition>` build a small page with GSAP, `tokens.css` and `motion.js` (from a project's `assets/`), inline the long-form kit the way `reel:build` does, and drive the component's `window.__timelines` timeline with a player the OS controls (play, pause, scrub).
  Screen recordings are not inside components (house rule), so a `screen-panel` shows its frame and highlights only.
- Front end: React 19, Vite, Tailwind CSS 4, zustand + the URL hash (routing), WaveSurfer (waveforms; files over 40 MB get a plain player), react-markdown, prism-react-renderer.
- The look has its own identity ("a light studio with dark monitors"), written down in `DESIGN.md`. Design skills used: `ui-ux-pro-max`, `premium-saas-design`, `frontend-design`.
- New things appear by themselves: add a component, render, capture or skill, then press **Rescan** at the bottom of the bar.
