# Long-form editing plan — the editing mind behind the reference

This is **how** a long-form video is edited, not what it looks like (`brand/longform.md` is the look, `motion-standard` the
motion). It is extracted from `references/longform-1` (13.9 min) by measurement:
- `scripts/measure-edit.py`: screen state per frame and every camera move, written to `references/longform-1/edit.json`;
- the scene map in its `analysis.md`, with the words spoken at each visual's start.

When the user gives a recording or narration, plan the edit with this file **before** writing `beats.js`. Every number here
was measured on the reference; when a new reference is analysed, run the same measurements and update this file.

## 1. The rhythm (measured on the whole reference)
| what | measured |
|---|---|
| screen time | speaker full 42%, speaker in a window over a graphic 21%, full-screen graphic 37% |
| visual blocks | 96 in 13.9 min: 57 full-screen scenes + 39 overlays over the speaker |
| a new visual starts every | median 6.9 s, 75% within 11 s, 90% within 14.4 s (the longest was a 42 s week walkthrough) |
| speaker alone (nothing on screen) | never more than ~7 s; median 2.5 s |
| full-screen scene length | median 7.6 s (5.7 s by screen state; p25 2.6 s, p75 11.6 s); steps / chapter cards 2-4 s |
| speaker stretch between scenes | median 6.1 s (p25 3.6, p75 9.7, max 28.7, and the long ones carry overlays) |
| overlays while the speaker talks | 6.6 per minute of speaker on screen (median 5.6 s each) |
| camera punch-ins | 3.4 per minute of speaker on screen, +12% (median), 0.85-1.2 s, then back out |

So: **something new every ~7 s**. The speaker never talks for long with an empty frame, and a long talking stretch is
filled with overlays (chips, a side card, a key line), never with a long dead shot.

## 2. Which visual each kind of sentence gets
Read the transcript sentence by sentence and give each sentence that carries a point one visual. These are the reference's
choices, with its examples:

| the narration... | visual | component | reference |
|---|---|---|---|
| opens with the hook fact (a salary, a job posting) | the source itself, full screen | `quote` (doc) or a recording | 0 s "$325,000" |
| states a number, a growth or a share | a full-screen stat that the number lands on | `stat` (one number), `bars` (a few values or a before/after), `pair` (two numbers), `range` (low to high), `ring` (a share of a whole), `hbars` (a ranking) | 6.8 bars 10x, 57.5 stat 95%, 123 pair 24/200, 130.7 range, 387 ring 67%, 703 hbars |
| names the thing the video is about (a term) | the word typed big, letters assembling | `word` | 15.1 "Forward Deployed Engineer / FDE" |
| lists 2-4 things in one sentence | chips under the face, one on each word | `chips` overlay (`neg` + `strikeAt` for the ones it rejects) | 11 s, 19.3 s, 89.1 s "not software, not someone's time: an outcome" |
| announces the structure ("in this video", "who is this for", "step one") | a list next to the speaker window, or the chapter / roadmap card lighting up its step | `list` (mode left), `steps` chapters / roadmap | 28.4, 37.9, 266.5, 434.2, 511, 513 |
| names a company or a product | its logo on an app tile | `appicon` overlay with `logo:<name>` | 39.9 Palantir, 108.6 Claude Code, 120.9 OpenAI |
| introduces a person | a name tag (name typed, role, company) | `nametag` overlay | 78.3 Kevin Bai, 438 Colin Jarvis |
| quotes someone or a document | a quote card: source, the words, a marker on the key phrase on its word | `quote` (mic for said, doc for written) | 54.6, 83.1, 94.7, 339, 393, 441.8 |
| explains how something works (a process with actors) | a diagram that builds sentence by sentence and comes back when the story continues | `flow` | 41.6, 65.5, 166.3 |
| a sequence or loop of steps | step cards lighting one after another | `steps` loop / roadmap | 416, 559.6, 678.6 |
| compares two or three options | cards side by side (an x on the one that loses), two halves, a venn | `cards`, `halves`, `venn` | 270, 516.6, 569.4, 309.7 |
| tells a personal story with a few facts | a side card whose rows build on each fact | `sidecard` overlay | 143.5 Goldman Sachs |
| says the punchline / the takeaway | the sentence as a key line under the face, accent words in aqua | `keyline` overlay | 110.2, 181, 401, 593, 661, 690 |
| walks through a day, a week, a timeline | a long scene with the speaker small in a corner | `week` (mode pip) | 447.5 |
| shows a prompt, code or a search | it types itself out | `prompt`, `search`, `doc` | 496.9, 626.4, 728.5, 651.5 |
| the end | the speaker in a centred window, title, subscribe | `endbar` (mode end) | 827.4 |
| a sponsor read | its own segment: sponsor theme, speaker in a tall window right, a progress line along the bottom (section 3b) | `sp-lockup`, `sp-headline`, `sp-price`, `sp-bars`, `workflow`, `terminal`, page recordings + `urlpill` | 188.5-266.5 |
| an aside stat while talking ("only one in five mention a degree") | a small stat card beside the speaker | `statchip` overlay | 339.1 |
| the creator's own product / community | a promo card with the link | `promo` overlay | 323.5 |
| a thing that was big and is over ("Prompt Engineer was the hottest job") | a title card that lights, then greys out | `titlecard` | 407 |
| two tools named together ("Claude Code or Codex") | two app tiles either side of the head | 2 x `appicon` | 304.7 |

Rules that hold across the table:
- **One idea, one visual.** A sentence gets the visual of its strongest element (a number beats a list, a quote beats a
  number). Two visuals never compete: an overlay never sits over a full-screen scene.
- **Every element lands on its word.** Time each element to the word that names it (`P("phrase", after)` = the transcript
  time); graphics lead the word by 0.1-0.4 s (measured). The marker on a quote sweeps on the key phrase, a strike on the
  negating word, a card lights on its step word.
- **A diagram is a story.** A flow keeps its state between visits (the next flow starts where the last one ended) and adds one
  change per sentence: a pill, a "?", the broken chips, the engineer walking in, the fix.
- **Chapters are announced** by the chapter window lighting the next card, before the first sentence of the chapter.
- **Overlays fill talking stretches.** When the speaker talks more than ~7 s without a scene, put the next list as chips, the
  next fact as a side-card row, or the next takeaway as a key line, so the gap closes.
- **Dark gradient under every overlay.** Chips and key lines get the bottom gradient, name tags and side cards the side one;
  app icons none (kit `K.scrim`, on by default in every overlay component).
- **Icons say the idea, logos name the company.** Lucide icons only (the reference's set), chosen for the meaning (section 5);
  a named company or product gets its real logo (`logo:openai`, `logo:anthropic`, `logo:claude`, `logo:palantir`); a logo
  not in the kit yet is added to `library/longform/kit/icons.js` once.

## 3. Where the speaker is
| state | when | measured |
|---|---|---|
| full (camera framing) | talking stretches, with overlays | 42% of the time |
| hidden | a full-screen scene | 37% |
| left window + list on the right | the "in this video" list and the closing list | 28.4-36.8, 795.7-824 |
| small window bottom-right | a long walkthrough or a sponsor segment (the speaker keeps talking over it) | 447.5-489.9, 188.5-266.5 |
| centred window | the end card | 827.4 |
Changes between states are animated window moves (`FRAMES`, eased), never cuts.

### 3b. A sponsor read (measured 188.5-266.5 s)
- Announced by its own lockup ("• TODAY'S SPONSOR", the brand mark + wordmark, the product with a tag), then the pitch in
  beats: the problem as a light headline with one accent word ("Can you *afford* to leave it running?") and a log that turns
  into a bill; the price ("runs GLM 5.3": input / output panels); proof on a real page (a recording); the saving as bars to scale;
  how it fits (code in a terminal, the setting in the app); the call to action ("Sign up for …", "LINK IN THE DESCRIPTION");
  the pages with their address pills; the closing lockup.
- The whole segment wears the sponsor theme (backdrop THEMES: navy, the sponsor's accent, a progress line along the bottom
  that fills over the segment) and the speaker sits in a tall window on the right (FRAMES `tall`, `tallsm` over pages and app
  screens). Everything is left-aligned at x 150. App screens (canvas, terminal) are `under` the speaker window.
- A new beat every 5-10 s, as in the rest of the video; each element on its word.

## 4. The camera on the speaker
Measured on the whole reference (`edit.json` camera, the zoom of a bright fixed object):
- A talking stretch opens on the **base framing**.
- About 1-4 s in, at the **start of the sentence that carries the point**, the camera **punches in +12%** about the face
  (0.85-1.2 s, ease-out). Examples: "because companies are buying AI", "landing this job", "I quoted that all the time",
  "$230,000. So when I", "So even though it has the word engineer".
- If the stretch runs on, it **zooms back out** on a later sentence start (~7 s later), then **drifts in very slowly**
  (+2.4% over up to 5 s). It can punch in a second time on a stronger line (181.8 then 183.1: +12% then +9%).
- A long stretch repeats the cycle (punch-in, zoom-out, drift), one punch-in roughly every 15-17 s.
- After a full-screen scene the next stretch starts from base again (reset while the speaker is hidden).
- 3.4 punch-ins per minute of speaker on screen; never a cut, never a fast zoom.
Measure a reference's camera by matching the static room against a base-framing frame at many scales
(`scripts/measure-edit.py`, `--zoom fit`, the default); the bright-object width (`--zoom neon`) saturates when the object
leaves the frame.
This is automatic: `h.longform` (`scripts/lib/longform.js` `autoCamera`) applies it to every talking stretch that the video's
own `shots` do not cover, landing each move on a sentence start from the transcript.

## 5. Icons (what the reference shows for each idea)
| idea | icon | idea | icon |
|---|---|---|---|
| the job, a role, consultants | `briefcase` | are you a fit, a person who qualifies | `user-check` |
| engineers, code | `code` | founders, launching, an agency | `rocket` |
| growth, buying fast | `trending-up` | a drop, zero return | `trending-down` |
| a roadmap, a path | `route` | a week, a schedule | `calendar` |
| the customer, a company | `building-2` | a bank, a big institution | `landmark` |
| a home, real estate, listings | `house` | a product, software | `box` |
| a document, data, a posting | `file-text` | something said, a talk | `mic` |
| a login, access | `key` | locked, not yet | `lock` |
| a CRM, a stack, layers | `layers` | old tools, settings | `settings` |
| email | `mail` | time | `clock` |
| automation, a workflow | `workflow` | a consultancy, a partnership | `handshake` |
| pay, a chart of values | `chart-bar` | stock, bonuses, money | `coins` |
| what they actually need, an outcome | `target` | done, in production | `circle-check` |
| a negative / rejected item | the item's own icon in a red chip + strike | wrong, no | `x` |
The full set: `library/longform/kit/icons.js` (Lucide names; older kit names map to these).

## 6. Planning a new video, step by step
1. Transcript (`transcript.json`) and the chapters (topic changes) in `BRIEF.md`.
2. Go sentence by sentence; mark the ones that carry a point and their type (section 2). Note the trigger word for each.
3. Choose the visual and its mode from the table; give each element its word (`P(...)`); set strikes, markers and lights on
   their words.
4. Check the rhythm (section 1): a new visual every ~7 s, the speaker never empty for more than ~7 s, full-screen scenes
   5-12 s, chapters announced. Fill long talking stretches with overlays.
5. Leave the camera to `h.longform` unless a moment needs a hand-placed move (`shots`).
6. Build and review in 30-second parts against the reference's moments of the same type (snapshots side by side).
7. Every correction the user makes goes into this file, the library or the skill, so it is never asked twice.

## 7. The user's corrections (2026-11-29, hany-studio-explainer): they override the reference where they differ
- A full-screen graphic never hides the screen while the user is explaining something on it: check the screen's activity;
  while it is busy, the point goes in a small overlay (stat chip, chips, key line) beside the content.
- No zoom on the screen recording, ever; no outline boxes on it. The camera window never resizes or zooms as a transition.
- Camera zooms are wanted, but must never shake in the preview or the render: soft punch-ins (+8 % / 1.2 s), always zoomed back out before a graphic, GPU layer with no pixel rounding (scripts/lib/presenter-video.js).
- A photo is a 2-3 s accent, never held over the face.
- A sound for every element that appears (switch for pop-ups, whip for scenes, shutter for photos; the hard pop was rejected); no music unless asked.
- The end is a subscribe graphic over the speaker, never a zoom-out.

## Limits of this extraction
- Overlays over the speaker are timed from frames (they are too small for the state detector); their counts come from the
  scene map.
- Why one punch-in lands on one sentence and not another is a judgement (the sentence that carries the point); the
  automatic camera approximates it with the first sentence start 1-4 s into a stretch. Hand-place `shots` when a stronger
  line comes later.
- Sound design (music bed, whooshes under the cuts) is not part of this plan yet (`analysis.md`: the bed is -39 dB in gaps;
  effects under speech are not separable with current tools).
