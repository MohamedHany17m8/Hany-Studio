---
name: studio-context
description: Know what the user is looking at in Hany Studio (the project website, os/) — the moment, layer and words they mean by "here", "this", "now", "at this point", "the selected one" — from video-projects/<slug>/studio/state.json. Use whenever the user asks for a change to a video while reviewing it in Hany Studio's Edit page, or pastes a "Copy moment" line.
---

# What the user is looking at in Hany Studio

Hany Studio (`os/`, `npm run os`, http://localhost:4321) only **shows** the project (the Character page also converts
videos and builds the character: skill `pixel-convert`); the user never edits there. They watch
a video on the **Edit** page (`#/edit?project=<slug>`): the build playing live in HyperFrames' player next to the
reference, the timeline (layers by track, sounds, spoken words) and the asset library. Then they tell you in the chat
what to change. Your job is to turn "put a whoosh here" or "make this card bigger" into an exact edit.

## Where "here" and "this" are
`video-projects/<slug>/studio/state.json` (written when the playhead settles or the selection changes; git-ignored):
- `time` / `timecode` — the playhead, seconds in the finished video; `words` — what is spoken around it
- `selected` — the clicked timeline block: `id`, `kind` (layer / video / audio / sfx), `component` (library name), `start`, `dur`, `track`
- `selectedWords` — a picked phrase: `from`, `to`, `text`
- `reference` — the reference and the time it shows (`synced` with an offset, or free)

Read it before acting on any deictic request, and say back what you understood in one line ("at 0:12.40, on 'free API
keys', layer screen-home (screen-panel)") before you change anything that is not obvious. If the file is older than the
conversation's request or the slug is not the one the user means, ask. A pasted "Copy moment" line carries the same
facts; prefer it when given.

## Then
Change `beats.js` (never compositions/ or the generated parts of index.html), using the components, sounds and logos by
the names the site shows; `video-projects/<slug>/plan.json` maps layer ids to components and settings. Rebuild
(`npm run reel:build -- <slug>`, long-form `npm run video:build -- <slug>`) and check: the Edit page reloads the preview
by itself and keeps the user's place, so they see the change at once. Render only when asked (`finish-reel`).
