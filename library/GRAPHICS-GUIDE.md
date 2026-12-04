# Graphics guide — what every component MEANS and when the words call for it

The user (2026-12-01): "They are good motion graphics, but they don't represent what is being said." A graphic is chosen
by **what the sentence says**, never by its slot in a reference's structure. This guide gives every component in both
libraries (`library/components/` reel, `library/longform/components/` long-form) a meaning, the kinds of sentences it
belongs to, the ones it doesn't, and the data it needs. Every video — reel, clip or long-form — chooses from ALL of them
(`reel:build` scales a component drawn for the other canvas into this one; see "Formats" at the end) and may add a new
component when none says the thing.

Evidence: `npm run lib:usage` lists every place a component was used in our finished videos with the words spoken while
it was on screen (`library/usage.json`, git-ignored). Sentence → visual rules measured on the long-form reference:
`brand/longform-edit-plan.md` §2 (this guide extends them to every component and to reels).

**Machine-readable twin: `library/catalog.js`** — the same meanings as data (contexts, slot: stage / strip, role, weight,
trigger phrases in Arabic and English, the brands and their spoken names → logos). `npm run reel:plan -- <slug>` uses it to
propose, for every 2 s of a reel, the components that say what is said; `npm run reel:audit` checks the result. A new
component gets its entry in both files (the planner and the audit use the catalogue).

## The test every graphic must pass (before it goes in beats.js)
1. **Mute test**: with the sound off, does the graphic tell the viewer what the speaker is saying *right now*? If it
   only decorates, it is wrong.
2. **Same words**: its text uses the speaker's own claim, names and numbers (translated to English when the video is
   Arabic). Never a fact, price, number, step or list item the speaker did not say (c09 invented a "SKIP" checklist and
   "0 cameras" — rejected).
3. **Right kind**: the component's *meaning* (below) matches what the sentence *does* (names a product, gives a number,
   compares two things, lists, shows a process, shows the real thing on screen…). A list card is for a list the speaker
   says; a number card is for a number he says; a browser card is for a page he is showing.
4. **On the word**: it appears on the word that names it (`transcript.json`), and leaves when the idea ends.
5. **The real thing beats a symbol**: if the recording shows the thing being talked about (the screen, the product, the
   character), show it (screen-panel / screen recording) before drawing a card about it.
6. Write the choice down: in beats.js, one comment per graphic — `// says: "<the words>" → shows: <what> (<component>)`.
   A reel's brief gets the same table ("Graphic plan").

## Quick finder — what is the sentence doing?
| the sentence… | component (reel canvas / long-form canvas — both work in both formats) |
|---|---|
| is the hook: a pain, a promise, a question | `title-typed` (the claim in 2 lines) + the real thing it is about (screen-panel / photo / app icon) |
| names a product, tool, company | `lf-appicon` (logo tile), `screen-panel` header logo; 2 tools → 2 `lf-appicon`; 3-4 → `lf-cards` |
| shows a website, an app, a page, a demo on the screen | `screen-panel` (reel) / the screen recording full or pip + `lf-callout`, `lf-urlpill` (long-form) |
| gives one number | `number-roll` (count + its unit, logos it applies to), `lf-stat` (full screen), `lf-statchip` (aside), `badge` (a number + 2 short words on top of a page) |
| two numbers / a before-after | `lf-pair`, `lf-bars` (few values), `price-cards` (prices that drop to $0 / free) |
| a share of a whole, a percentage | `lf-ring` |
| a range low → high | `lf-range` |
| a ranking | `lf-hbars` |
| lists 2-4 things he names | `lf-chips` (short, under the face), `list-highlight` (rows with a name + detail each, on a card), `lf-sidecard` (facts of a story) |
| lists many things ("and way more") | `list-highlight` MARQUEE chip rows |
| compares two options / ways | `lf-halves` (two circles), `lf-cards` (one ✕), `lf-venn` (the overlap), `lf-pair` (two numbers) |
| explains how something works: A → B | `lf-flow` (two actors + what passes between) |
| describes how a motion moves (speed, easing, "fast start, slow end") | `motion-curve` |
| a process / steps in order / a loop | `lf-loop` (steps lighting), `lf-roadmap` (where we are on a path), `list-highlight` (numbered steps with detail) |
| the structure of the video ("in this video") | `lf-list`, `lf-chapters`, `lf-roadmap` |
| names a concept, a term, a role | `lf-word` (the word assembling big), `lf-titlecard` (a named thing + one line) |
| the punchline, the takeaway, a rule | `lf-keyline` (the sentence itself, accent words) |
| quotes someone / a document | `lf-quote` |
| describes a document, a file, data | `lf-doc` |
| types a prompt, asks the AI | `lf-prompt` |
| searches for something | `lf-search` |
| shows code / a command | `lf-terminal` |
| an automation / workflow tool | `lf-workflow` |
| a person | `lf-nametag` |
| a real-world thing the screen can't show (a camera, a studio, a desk) | `lf-photo` (a real photo, 3 s, with a caption in his words) |
| a schedule, a week | `lf-week` |
| the creator's own product / repo / link | `lf-promo`, `lf-urlpill` |
| a click / an action on the page | `cursor-click` (+ the page in screen-panel) |
| the call to action | `cta-box` (reel: the exact CTA word), `lf-subscribe`, `lf-endbar` (long-form end) |
| a sponsor read | `lf-sp-*` (only for a sponsor) |
| the speaker just talks, nothing to show | keep the speaker (window or full) and the captions; a camera punch-in — do NOT invent a card |

## Reel components (`library/components/`, 1080x1920)
**title-typed** — the hook headline: line 1 rises word by word, line 2 sits in the yellow iOS selection.
*Means*: "this is what this video is about / the claim". *Use*: the first 0-4 s, the hook sentence's promise or question in
≤ 6 words, line 2 = the key phrase ("API Keys", "film yourself?"). *Not*: any other beat, a sentence that is not the hook.

**price-cards** — 2-4 provider cards whose prices roll up, then flip to a yellow $0 + note.
*Means*: "you pay this much for these things — now you don't". *Use*: the speaker says money is spent on named products
and that it's free / cheaper now (apinex: "pay hundreds of dollars for API keys … anymore"). *Needs*: real products and
real prices said or verifiable. *Not*: costs nobody said, things that are not paid (time, effort), a single price.

**screen-panel** — a Safari card over a screen recording: logo header, camera pans/push-ins, highlight boxes on the words.
*Means*: "look, here is the real thing". *Use*: whenever he shows or talks about a page, an app, a result on screen; push
in on what he names, a highlight box on the exact element on its word (apinex: "free API access to 15 top AI models" →
the home page, boxes on APInex / $0 / chips). In clips: the long video's own screen recording of that moment. *Needs*: a
recording of the right page at the right moment; focus on the content only (no recorded browser bar / taskbar).
*Not*: a page unrelated to the sentence; a static screenshot when a recording exists.

**badge** — a dark-green pill: big figure + two short lines, over a page.
*Means*: "the headline fact about the thing on screen". *Use*: a number + its 2-word meaning he says while a page is
shown ("15+ / top AI models / for free"); replaces the header of a screen-panel. *Not*: a number he did not say; alone
on an empty mat (it is a label, not a scene).

**number-roll** — an odometer number, a fill bar, logo chips that light one by one.
*Means*: "this many, for these". *Use*: one quantity with its unit ("3 million tokens every day") and the products it
applies to. *Not*: a zero, a count he doesn't say, a number with no unit.

**list-highlight** — a card of rows added on the words that name them; the yellow box marks the current row; optional
summary row and drifting chip rows ("and way more").
*Means*: "these are the items". *Use*: the speaker names items one after another, each worth a name + a detail line
(apinex: "GPT-6 Luna, DeepSeek V3, GLM 5.3, Kimi K3 and way more"; "perfect for AI agents, side projects, testing").
Summary row = a total he states ("spent so far $0"). *Needs*: ≥ 2 items he names, each row on its word; card sized to its
rows. *Not*: a checklist he didn't say; one item; items that are not parallel; filling time on a "graphic" beat.

**cursor-click** — an arrow that glides and clicks over a screen-panel.
*Means*: "you do this action here". *Use*: "just sign in", "copy your key", "click X" while the page shows it. *Not*:
without a page under it.

**cta-box** — the blue iOS selection behind a short label on the close-up.
*Means*: "the action to take now". *Use*: the speaker's own call to action word(s) ("pinned comment"); every clip ends on
"Full video: link in the pinned comment" (brand/reel-direction.md §5, the user 2026-12-01). *Not*: mid-video.

**motion-curve** — an easing curve on a graph: it draws itself, a dot runs along it on that curve, "Fast" / "Slow" labels.
*Means*: "this is how the motion moves". *Use*: the speaker describes a motion's speed or feel ("curved: fast at the start,
slower at the end"). *Not*: data, progress or growth (use a number or bars). Built 2026-12-01 for clip c03.

**captions** — word-timed captions (RTL for Arabic). Always on; not a graphic choice.
**cover-panel** — the reel's screen states (speaker window / graphic only / close-up). Structure, not a graphic.

## Long-form overlays (`library/longform/components/overlays/`, 1920x1080, beside the speaker)
**lf-appicon** — an app/product tile with its name. *Means*: "this tool". *Use*: the moment a product is named
("Claude Code", "Opus 5.5", "FFmpeg", "Whisper"). Two tools named together → two tiles. *Not*: a generic idea (use an icon
card), a product not named.
**lf-chips** — 1-4 pill chips in a row, each on its word; `neg` + strike for rejected ones. *Means*: "these few things".
*Use*: a short enumeration in one sentence ("captions, cards, panels"; "no Premiere, After Effects, DaVinci" struck out).
*Not*: long phrases (> 3 words per chip), one item.
**lf-keyline** — the sentence's key line in a caption bar, accent words. *Means*: "the point". *Use*: the takeaway / rule
/ punchline in his words ("You talk. Claude Code does the editing."). *Not*: every sentence (it becomes subtitles); a
line he didn't say.
**lf-statchip** — a small stat card (kicker, value, tick bar). *Means*: "an aside number". *Use*: a number mentioned in
passing while the screen or speaker continues ("2 videos", "48 components"). *Not*: the main number of a section (lf-stat).
**lf-sidecard** — a card of bullet rows building on facts (✕ for a negative). *Means*: "the facts of this story". *Use*: a
personal story / a case with 2-4 facts.
**lf-photo** — a real photo in a card, 3 s, captioned. *Means*: "the real-world thing". *Use*: something physical or a
situation the screen can't show (an editor's timeline, a ring light, a studio mic). *Not*: as decoration; > 3 s; over the face.
**lf-callout** — dims a screen recording and boxes one part with a label. *Means*: "this part of the screen". *Use*:
pointing at a button / field on a full-screen recording.
**lf-urlpill** — an address pill over a page. *Means*: "this site". *Use*: the moment a site is opened or named.
**lf-promo** — the creator's own product card with a link. *Use*: "link in the description", the repo, the community.
**lf-nametag** — a person's name, role, org. *Use*: a person is introduced.
**lf-subscribe** / **lf-endbar** — the end call to subscribe / the end card. *Use*: the end only.

## Long-form scenes (`library/longform/components/scenes/`, 1920x1080, full screen)
**lf-word** — a term assembling big. *Means*: "the name of the thing". *Use*: introducing the video's key term.
**lf-titlecard** — a named thing + kicker + one line, lights on its word. *Means*: "meet X". *Use*: a section or tool is
introduced ("The engine: HyperFrames", "The director"). Can grey out for "was big, now over".
**lf-stat** — one big number counting up + label + source. *Means*: "this number matters". *Use*: the headline statistic
of a section ("7 s"). **lf-ring** — a percentage of a whole. **lf-pair** — two numbers side by side. **lf-bars** — a few
values / before-after ("1 reference → 18, 2 → 48"). **lf-hbars** — a ranking. **lf-range** — a band low → high.
**lf-cards** — 1-4 icon cards lighting on their words, one can get ✕. *Means*: "these options / members". *Use*: naming
2-4 alternatives or parts ("Claude Code, Codex, Antigravity").
**lf-halves** — two big circles, each lit on its word. *Means*: "one or the other". *Use*: a choice between two ways.
**lf-venn** — two circles and their overlap. *Means*: "where the two meet". *Use*: a rare combination.
**lf-flow** — node → link → node, optional middle actor and label. *Means*: "A turns into B through C". *Use*: explaining a
mechanism ("the reference → Claude Code (frame by frame) → your components").
**lf-loop** — hexagon steps lighting in order. *Means*: "the process". *Use*: 3-5 steps he lists in order ("generate the
sheet, add a photo, Claude builds the character"; "script → AI voice → pixel you → final video").
**lf-roadmap** — step cards on a progress line, current one lit. *Means*: "where we are on the path".
**lf-list** — a numbered list beside the speaker window. *Means*: "what's coming". *Use*: "in this video…".
**lf-chapters** — the chapter window, current chapter lit. *Use*: a new chapter starts.
**lf-doc** — a document card with labelled lines. *Means*: "this file says". *Use*: a file, a transcript, a spec he describes.
**lf-quote** — a quote with its source and a marker. *Use*: quoting a person or a text.
**lf-prompt** — an AI chat window typing a prompt. *Means*: "you just ask". *Use*: he says what you type to the AI.
**lf-search** — a search box + results. **lf-terminal** — a command + code. **lf-workflow** — an automation canvas.
**lf-week** — a week planner. **lf-sp-*** — sponsor segment only.
Stage: **lf-backdrop** (long-form background; theme `mat` = the reels' cutting mat for 16:9, behind the side layout and
walls of reels), **pixel-character** (the pixel presenter) — structure, not graphics.
**A wall of reels** (`K.reels`, long-form kit; not a component: real videos of the repo on the mat). *Means*: "here is what
it made" / "watch this one". *Use*: he talks about reels or clips that exist in the repo (a feature's output, "you'll find
them on my Shorts"), or one reel plays on his screen (show it big, in sync). *Not*: a reel that does not exist yet.

## Formats (any component in any video)
- `reel:build` places a component drawn for the other canvas scaled into this one: a 1920x1080 scene in a reel is
  scaled to the frame width (0.5625) and centred; `fit: { scale, x, y }` in the layer sets its size and top-left (e.g.
  `{ scale: 0.75, x: -180, y: 560 }` crops the sides of a scene whose content sits in the middle 1440 px). A reel card in
  a long-form video: `fit: { scale: 0.5, x: 1400, y: 60 }` puts it beside the speaker.
- Step / chip labels: ≤ 2-3 words when a long-form scene is shown at full size in a reel (the steps sit closer than in 16:9).
- Text must stay readable: in a reel, a long-form scene's body text (30 px) at 0.56 is 17 px — too small. Prefer scenes
  with big type (lf-stat, lf-word, lf-titlecard, lf-pair, lf-ring, lf-flow, lf-loop with ≤ 3 steps, lf-halves) and scale
  ≥ 0.75; overlays (chips, keyline, appicon, statchip, photo) work at ~0.75-1.0 placed above the caption line.
- Colours: long-form components follow `--lf-*` (beats.js `theme` maps them, e.g. to the reel yellow `--lf-accent:
  #e8d848`); reel components follow `brand/tokens.css`.
- When nothing in either library says the thing, build a new component (one file, settings on top, defaults render a
  demo) and add it to this guide.
