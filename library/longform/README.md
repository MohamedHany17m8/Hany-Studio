# Long-form component library

Components for horizontal long-form videos (1920x1080, `brand/longform.md`). Same pattern as the reel library
(`library/components/`): **one component per file**, self-contained, configured only through its named settings, with
defaults that render a working demo. Measured on `references/longform-1` (see its `analysis.md`).

```
library/longform/
  README.md         this catalogue
  catalogue.jpg     one labelled frame per component, on its defaults (npm run lf:gallery regenerates it)
  kit/              shared building blocks, inlined into each component by reel:build
    base.css          card, lit card, icon tile, chip, title, marker, note styles (tokens --lf-* in brand/tokens.css)
    icons.js          Lucide line icons + brand logos: LFK.icon(name), LFK.icon("logo:openai")
    text.js           text markup: LFK.md(text, words)
    motion.js         rise, pop, fade, out, grow, words, marks, count, type (on top of library/motion.js)
    parts.js          card, tile, light/dim, titleBlock, note, chip, scrim (dark gradient under overlays), strike, windowDots, badge, stepCard
    sponsor.css/.js   the sponsor theme (lf-sp-*): mono kickers, light headlines, panels, brand mark + wordmark, stripes, link row
  components/
    stage/          what every long-form video stands on
    scenes/         full-screen graphics (track 5; the pixel character is hidden or windowed)
    overlays/       graphics over the speaker (tracks 6-8, transparent)
```

## Using a component
In `video-projects/<slug>/beats.js`, like any reel component: `use` is the file name, `set` its settings (UPPER_CASE,
listed at the top of the file under `settings`). Times inside a component are seconds from the clip's start.

```js
{ use: "lf-stat", id: "s-stat-95", start: 56.4, dur: 6.1, track: 5,
  set: { ICON: "down", COUNT: [0, 95], SUFFIX: "%", LABEL: "of companies got ~zero return~ on GenAI spending", LABEL_AT: 0.8 } }
```
`h.consts({ labelAt: 0.8 })` turns camelCase data into settings (`LABEL_AT`), and `h.at("phrase", after)` gives the moment
a phrase is spoken (transcript.json), so highlights land on their words. Example plan: `video-projects/fde-roadmap-dev/beats.js`.

Text settings accept the markup `*mint accent*` `~red~` `{dim}` `_marker highlight_` (write a literal tilde as `∼`).

## Components
Reference times are in `references/longform-1`.

### stage
| component | what it is | main settings | ref |
|---|---|---|---|
| `lf-backdrop` | near-black scene, slow teal glow, vignette; segment THEMES (sponsor: navy + accent glow + progress line); under everything (track 0) | DURATION GRID THEMES | all, 188.5 s |
| `pixel-character` | the presenter: pixel double in the studio, lip sync, gestures, camera shots, window modes | ART MOUTH ACTS NODS SHOTS FRAMES | — |

`pixel-character` FRAMES modes: `full`, `hide` (scenes), `pip` (bottom-right window), `left` (window left, a list right),
`end` (centred window), `tall` / `tallsm` (sponsor read: a tall window right, cropped around the face; smaller over a page). Rig and art: `library/character/`.

### scenes (track 5)
| component | what it is | main settings | ref |
|---|---|---|---|
| `lf-word` | kicker + one huge mint word popping in (optionally replacing a phrase) | KICKER BIG FROM AT | 15.1 s |
| `lf-stat` | icon tile, counting heavy-italic number, label, source | ICON COUNT SUFFIX LABEL LABEL_AT SOURCE | 56.4 s |
| `lf-bars` | vertical bars growing on their words, highlight bar, handwritten note | TITLE SUB MAX BARS NOTE | 6.8 s, 540.6 s |
| `lf-quote` | quote / document card, yellow marker sweep under the key phrase | ICON KICKER SOURCE LINES MARK_AT | 83.1 s |
| `lf-cards` | 1-4 icon cards lighting up one by one (dim again, red ✕) | TITLE CARDS H Y | 270 s, 569.4 s |
| `lf-roadmap` | numbered steps, progress line + dots, later steps softened, note | TITLE STEPS CURRENT DONE NOTE | 513 s |
| `lf-chapters` | app window with the video's chapters, current one lit | WINDOW STEPS CURRENT | 37.9 s |
| `lf-loop` | hexagon process steps joined by dotted lines, lit in turn | TITLE STEPS SINGLE KEEP | 416 s |
| `lf-list` | numbered list beside the speaker window ("In this video") | TITLE ITEMS X Y | 30 s |
| `lf-ring` | percentage ring drawing round, number counting, label | VALUE LABEL SUB AT | 387 s |
| `lf-range` | value scale with markers, labels and a growing band | TITLE MIN MAX STEP MARKS BAND | 129.6 s |
| `lf-pair` | two numbers in cards, lit on their words ("83% vs 12%") | TITLE ITEMS VS | 332.7 s |
| `lf-hbars` | ranked horizontal bars with counting values | TITLE SUB MAX ROWS | 703.7 s |
| `lf-prompt` | AI chat window, prompt typing itself | APP TITLE TEXT AT CPS | 626.4 s |
| `lf-week` | week planner columns lighting day by day, bullets rising | TITLE DAYS | 447.5 s |
| `lf-search` | search box typing a query, result chips by row | TITLE QUERY CPS CHIPS | 728.5 s |
| `lf-doc` | document card with labelled lines ("Problem: …") | ICON KICKER SUB LINES | 651.5 s |
| `lf-venn` | two circles, overlap lights, chip naming it | TITLE LEFT RIGHT AT CHIP | 309.7 s |
| `lf-flow` | two nodes + link pill, "?" badge, broken tool chips, middle node, pills | LEFT RIGHT LINK BADGE CHIPS MID PILLS | 41.6 s, 166.3 s |
| `lf-halves` | a choice between two big circles, each lighting on its word | TITLE ITEMS | 516.6 s |
| `lf-titlecard` | one wide card naming a thing: lights on its word, goes grey when it is over | ICON KICKER TITLE SUB AT LIT_AT DIM_AT | 407 s |
| `lf-terminal` | full-frame terminal: command, numbered highlighted code, output, caret (opaque: `under`) | CMD LINES HIGHLIGHT OUTPUT | 243.9 s |
| `lf-workflow` | light automation canvas: nodes run green, cursor clicks Execute, published card, credential dialog (opaque: `under`) | NODES MODEL RUN CURSOR TOAST MODAL | 193.1 s, 247.1 s |
| `lf-sp-lockup` | sponsor theme: kicker, brand mark + wordmark, product (+ pill), link row, stripes | KICKER BRAND PRODUCT LINK STRIPES | 188.5 s, 263.6 s |
| `lf-sp-headline` | sponsor theme: light headline with accent words, log panel turning paid, billed bar | KICKER LINES PRODUCT LINK PANEL | 198.8 s, 252.9 s |
| `lf-sp-price` | sponsor theme: small lockup, "runs MODEL [tag]", price panels | BRAND PRODUCT RUNS PANELS | 208.6 s |
| `lf-sp-bars` | sponsor theme: token chips, cost bars to scale, tags + formulas, footnote | KICKER CHIPS MAX ROWS FOOT | 222.9 s |

### overlays (tracks 6-8)
| component | what it is | main settings | ref |
|---|---|---|---|
| `lf-chips` | pill chips under the speaker, rising on their words (red = negative) | ITEMS X Y UNTIL | 19.3 s |
| `lf-keyline` | the sentence's key line in a caption bar, mint accent words | TEXT AT UNTIL Y | 108 s |
| `lf-nametag` | name / role / organisation box with corner brackets | NAME ROLE ORG X Y W AT UNTIL | 78.3 s |
| `lf-sidecard` | card beside the speaker: kicker + bullet rows | KICKER ICON ITEMS X Y W AT UNTIL | 143 s |
| `lf-appicon` | product icon tile + name popping in beside the speaker (real logos on a framed plate; app-tile logos fill it; LAYOUT "row" = name beside it, X "center") | ICON LABEL COLOR X Y SIZE LAYOUT AT UNTIL | 104 s |
| `lf-endbar` | end card bar: title, channel, Subscribe, Like (with FRAMES "end") | TITLE CHANNEL AT | 827.4 s |
| `lf-statchip` | small stat card: teal icon tile, kicker, counting value, tick bar | ICON KICKER VALUE X Y AT UNTIL | 339.1 s |
| `lf-promo` | promo card for the creator's own product: round logo, kicker, title, link row | LOGO KICKER TITLE LINK X Y W AT UNTIL | 323.5 s |
| `lf-urlpill` | web address pill over a page recording | URL ICON X Y AT | 259 s, 261 s |
| `lf-callout` | points at part of a screen recording: the frame dims, an accent box opens around the target, a label pill. **Rejected by the user over screen recordings (2026-11-29): do not use it on a screen recording** | BOXES DIM UNTIL | - |
| `lf-photo` | B-roll still (assets/images/) in a rounded card, focus pop-in, slow eased push-in, caption pill; or full frame. 3 s at most, never on the face (the engine clamps it) | SRC X Y W H FIT CAPTION ICON TILT FULL | hany-studio-explainer |
| `lf-subscribe` | end call to action over the speaker: channel card, a cursor clicks Subscribe (turns Subscribed, the bell rings) and Like | CHANNEL LINE LOGO X Y AT CLICK_AT LIKE_AT | hany-studio-explainer |

**The user's own camera + screen recording** (instead of the pixel character): `h.longform({ presenter: { speaker, screen },
screenSpans })` puts both videos on the main timeline (`scripts/lib/presenter-video.js`): modes full | pip | screen | hide |
left | end, screen zooms `screen.focus [{ t, x, y, w, dur }]`. Example: `video-projects/hany-studio-explainer/beats.js`.

Page recordings (public pages, `npm run capture`) are not components: `h.longform({ recordings })` places them full frame on
the main timeline under the speaker window (scripts/lib/screen-media.js `fullMedia`).

## Rules (also in CLAUDE.md)
- One component per file, in the folder of its kind. Never bundle several components in one file.
- Everything shared lives in `kit/` (one job per file). A component inlines the kit files with
  `/*INLINE:library/longform/kit/<file>*/`; it never copies their code.
- Settings at the top of the file, one `const` per line, with a comment. **Optional parts default to off** (`null`, `[]`),
  required content defaults to a demo, so the component renders on its own.
- Motion only through `kit/motion.js` (and `library/motion.js`): ease out, rise in, light by cross-fade, grow by scale,
  opacity and transforms only, no blur. A motion correction goes into the kit, not into one component or one video.
- After adding or changing a component: `npm run lf:gallery` (every component on its defaults, catalogue.jpg) and
  `npm run reel:check` on the video that uses it.

## Adding a component
1. Copy the closest component in its folder, rename the file and every `lf-<name>` inside it (`data-composition-id`,
   template id, `root`, `__timelines` key).
2. Put its settings at the top (defaults = a demo), build it from kit parts.
3. `npm run lf:gallery`, look at its frame in `catalogue.jpg`, then add a row to the table above.
