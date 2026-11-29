# longform-1 — analysis

Source: https://www.youtube.com/watch?v=ypvVi0oITFw · 834.85 s (13.9 min) · 1920x1080 · 30 fps (meta.json). Analysed 2026-11-23.
Use: the first long-form reference. The user builds the long-form library from it; the DEV ONLY project
`video-projects/fde-roadmap-dev` reuses its audio (never published) with the user's pixel character instead of the camera.

## Measured facts
- 83 shots (cuts.json, threshold 0.3), average 10.06 s. Every cut is a hard cut (zoom-266.5-1.4.jpg: one frame from the
  sponsor scene to the chapter window, no transition). Animation happens inside each scene.
- Speech: 3164 words, 3.79 words/s, first word at 0 s, 217 pauses over 0.3 s (speech.json, transcript.json).
- Audio: a steady background bed in speech gaps, median -39 dB (audio.json `backgroundBed`); 19 onsets outside speech.
- Palette (palette.json, a coarse k-means; it misread the accent as green): #080808 #f8f8f8 #080818 #889898. Measured accent: aqua #62ffdf (titles, values, FDE), bars #86fce2 -> #126555, gold notes #eec551 (2026-11-25).

## Structure (contact-1..11.jpg)
Talking head with graphic scenes cut in roughly every 10-20 s. Chapters are announced by a 4-card chapter window
(37.9, 266.5, 434.2, 511.0 s) and the roadmap section by a 5-step roadmap with a progress line (513, 537, 617, 670, 696, 824 s).
Sponsor block 188.5-266.5 s: speaker in a small window on the right, sponsor-branded scenes. End card 827.4 s: speaker in a
centred window with the video title, channel, Subscribe and Like.

## Speaker states (frames in comp/)
| state | where | measured on the 1920x1080 frame |
|---|---|---|
| full | talking head, camera framing | 24 s, 80 s |
| hidden | graphic scene fills the frame | most scenes |
| left window | x 90 y 208 w 1102, teal hairline + glow, list on the right | 31 s ("In this video"), 796-824 s |
| small window | bottom-right x 1484 y 800 w 356 | 450-490 s (week), sponsor (right side, taller) |
| centred window | end card | 827 s |

## Graphic system (comp/f-*.jpg, measured at 1920x1080)
- Scene: near-black (#0b0d0d-#141817) with a soft teal glow low in the frame; faint vignette.
- Titles: bold sans (font not determinable), white, ~64 px, accent words in mint (#5fe3c0-ish), centred at y ~70-130.
  Subtitle ~30 px grey under it.
- Cards: #1c1e1f, 2 px hairline border (white 8%), radius ~22 px, soft shadow. Lit card: teal border, teal glow rising
  from the bottom, icon tile becomes a teal gradient tile with a white line icon. Unlit / pending: grey icon, dim label;
  pending roadmap steps are also blurred (515 s).
- Quote card: doc / mic icon in a circle, small-caps source line + name, 58 px text, a yellow marker underline + faint
  yellow fill sweeps under the key phrase (87.5 s), big faint quote marks top-right.
- Numbers: heavy italic (95%, 83% / 12%, 67%), counts up. Bars grow from the base; highlighted bar is teal; handwritten
  serif-italic note with an arrow ("should be 100%", "which half?", "one is enough").
- Text reveals: words appear one after another; the reference blurs them in (58 s). Rebuilt with rise + fade (house rule:
  no blur in motion).
- Over the speaker: pill chips with a teal icon dot under the face (24 s), appearing on their words; red-icon chips for
  negatives (90 s); a key-line caption bar with accent words (110 s); name tag with corner brackets (80 s); side card with
  a kicker and bullet rows (143 s, 520 s); app icon tile (106 s).

## Component catalogue (time -> component in library/longform/components, `lf-<type>`; steps = lf-roadmap / lf-loop / lf-chapters)
0 quote(job posting $325,000) · 6.8 bars 1x->10x · 11 chips · 15.1 word THE JOB/FDE · 19.3 chips · 30 left window + list ·
37.9 chapters · 41.6 flow (company -> customer, ?, broken chips) · 52.9 quote (MIT) · 56.4 stat 95% · 65.5 flow (login, engineer)
· 78.3 name tag · 83.1 quote (Kevin Bai) · 89 chips neg · 94.7 quote · 104 app icon · 108 key line · 114 chips · 123 pair 24/200 ·
129.6 range $180K-$275K · 137.6 chips · 143 side card · 166.3 flow (agency) · 181 key line · 188.5-266.5 sponsor (word, hbars,
pair, hbars, code, word; speaker small) · 266.5 chapters · 270 cards x3 · 281.6 bars 80/80/75 · 303 app icon · 309.7 venn ·
318.6 chips · 323.5 side card · 332.7 pair 83/12 · 339 quote · 350 cards x3 · 368/381 chips · 387 ring 67% · 393 quote ·
401 key line · 407 card (Prompt Engineer) · 416 loop x3 · 427.5 chips · 434 chapters · 438 name tag · 441.8 quote ·
447.5 week (speaker small) · 489.9 quote · 496.9 prompt · 503 chips · 511 chapters · 513 roadmap · 516.6 halves ·
520.6 side card · 533 chips · 537.8 roadmap · 540.6 bars x5 + note · 559.6 loop · 569.4 cards (demo x / evals) ·
582.2 bars 70/95 · 593 key line · 599/606 chips · 617.6 roadmap · 620 chips · 626.4 prompt (typed) · 651.5 doc (scope) ·
661 key line · 666 chips · 670 roadmap · 674.5 chips · 678.6 loop x5 · 690.5 key line · 696.5 roadmap · 698.6 chips ·
703.7 hbars (companies) · 715.5 app icon · 720 chips · 728.5 search + chips · 745 key line · 751/761 chips · 765.7 quote ·
776.2 side card · 784.8 cards x4 · 795.7 left window + list · 824 roadmap (all) · 827.4 end card.

## Motion, measured frame by frame (2026-11-25, 30 fps, 0-30 s)
- Bars (6.8-11 s): 2025 bar grows 8.0-8.7 s, 71% of its height in 0.09 s (expo.out-like); value label rides the bar top;
  colours top #86fce2, middle #2cc2a7, base #126555, glow to ~60 px; tracks 310 x 577 px, 308 px apart, base y 912; a full
  bar = 83% of its track. Grid: 96 px, 1 px lines on x = 96k and y = 84 + 96k, +3 levels over the background, radial fade;
  present in every graphic scene (15, 45, 58, 125, 272 s). Slow push-in of the whole scene (~1% over 2 s).
- "10x+" note (9.63 s): gold #eec551 serif italic, focuses in 0.07 s, the arrow strokes from the note to the bar edge in 0.33 s
  (decelerating), the head appears as it lands (10.07 s).
- Chips (12.1, 14.07, 21.13, 23.43, 24.63 s): centred row laid out for all chips, pill top y 866, 68 px, 28 px gaps; pop from
  small, dim and blurred to sharp in ~0.13 s; a light streak (~120 px) runs along the top edge 0.23 s after landing, 0.27 s;
  exit 28.27 s: drop one after another 0.05 s apart (accelerating in the reference; ours eases out, house rule).
- Speaker zoom (neon sign width): punch-in +12% 11.93-12.8 s (zoom centre x 950, y ~104), starts zoomed +9% after the FDE
  scene (19.4 s), zoom-out 20.55-21.45 s, slow drift +2.4% 21.5-26.8 s, punch-in 26.85-27.75 s; the window shrink to the
  left window 28.45-28.9 s (animated, not a cut).
- THE JOB / FDE (15.1-19.3 s): kicker #fff 52 px letter-spaced, underline #6dfce0 5 px, 26 px under the text; the phrase is a
  ghost (#2d3130, blurred) until each word is spoken (16.24, 16.69, 17.22 s: 0.23 s, brightens + sharpens + rises 17 px);
  17.77 initials turn #5effe0 with a glow; 18.0-18.25 the other letters vanish from the word ends; initials grow 1.93x and slide
  together 17.97-18.34 s; final FDE centred, 462 px wide, glow ~30 px.
- Graphics lead the transcript's word times by 0.1-0.4 s.
- 28.45-62.5 s (measured the same way): "In this video" rows (602 x 102, 124 px apart) focus in 0.17 s at 29.87, 30.83,
  31.9; a locked 4th row at 35.6 (gold border, lock, blurred label, gold "STEP 5"); the window grows back to full 36.8-37.15
  into a 7% tighter framing. Chapters 37.87-39.87: window 1676 x 859, cards 347 x 410, pending ones dim + blurred; card 1
  lights at ~38.4 (pops 5.5%, teal border/tile, glow under it); a white note "what it is" is written on left to right
  (38.43, 0.2 s), its arrow draws down onto the card. Speaker 39.87-41.63 with a Palantir app tile (190 px) popping at 40.57,
  framing drifting 1.063 -> 1.049. Flow 41.63-54.6: "AI product" pill (281 x 90) pops by the left node at 45.1 and glides to
  the right node by 45.8; "$ Paid" 49.33; red "?" (100 px) 50.5; tilted rounded chips 51.6 + 0.075 s each; red zigzag draws
  52.03-52.27. Quote 54.6-57.55 (card 1600 x 500, body 64 px, words in ~0.5 s, marker 56.6, 0.27 s). Stat 57.55: tile pops,
  "95%" (~330 px, metallic white -> grey) focuses in, no count; label words 57.88, source 58.3. Scene changes inside this
  dark stretch are not found by the cut detector (cuts.json): time them from frames.
- 62.5-180 s: speaker punch-ins +12% (63.45, 105.9, 143.5), slow drifts, back to base (119.95, 157.75). Login flow 65.53
  (continues the previous diagram: chips, zigzag, "?" already there): login pill struck red 68.17, gone 68.93; "Engineer"
  card pops under the company 69.97, travels to the customer 70.3-70.9, lights 71.33; "?" leaves 73.3; "What they actually
  need" 73.37; zigzag leaves and the chips' borders turn teal 74.87; "In production, on their systems" 75.97. Name tag
  78.47 (box pops with focus blur; the name types itself with an underscore caret 78.51-78.84, about 27 characters/s, the
  caret goes when it is complete; role types out 78.89-79.69, 45/s, no caret; org 79.5). Kevin quote 83.1 (marker 86.75). Red chips 90.7 / 91.6, "An outcome" 93.7.
  Jobs quote 94.67 (marker per item from 98.6). Claude Code icon 108.75-110.7, key line 110.3-113.4, agency chips 116.83 /
  117.6 (out 119.73), "Not just OpenAI" icon 121.1. Pair 123.2 (one split card; 24 at 126.57, ~200 aqua at 128.53), range
  130.67 (low 134.13 + dot 134.38, high 135.3 + dot 135.55; band grows from the low dot to the high one 135.43-135.78,
  power2.out, brightening; full-res: track 44 px tall from x 240 to 1674, centre y 703; dots 68 px, #f2f2f4; band dark teal
  #1f9d95 to light aqua #79eedf). Pay chips 137.85 / 140.05 (out 143.43). Goldman side card 143.63 (full-res: 56 px tile
  at +38/+35, kicker at +110; rows 68 px apart, each icon in a 46 px round chip with a thin ring, red chip for the negative,
  text at +102; rows focus in 146.34, 148.49, 154.39, 155.19; out 157.63). Agency chip 163.83. Agency flow 166.27 ("Us"
  pops at the bottom left (266, 662), where "Engineer" started, at 166.5, glides to the customer 167.2-167.75, lit 167.8; chips 170.3, zigzag 170.73; LinkedIn pill 171.17, struck 175.93 with "What they actually need"; fixed 176.9;
  "Built what they needed" 177.63).

- 180-480 s (measured 2026-11-25, full-res frames + 2 fps strips; camera by matching the room against a base frame): stacked
  punch-in 182.8-184 s to x1.21; sponsor read 188.5-266.5 s in its own theme (navy #07101a, accent #ee1338 glow, a white progress
  line along the bottom edge, speaker in a tall window x 1545 y 456 320 x 568 / over pages x 1604 y 564 262 x 460, mono
  kickers with a dot, light 88 px headlines with bold accent words, log panel rows every ~0.5 s, values turning red 205.4,
  "BILLED TO YOU" bar 206.6-207.9, INPUT/OUTPUT panels 212.75/214.0, cost bars to scale on 1000 px ($200 grey, $28.80 and $15.40
  red), a terminal 243.9-247.1, the app canvas 193.1-198.8 and its credential dialog 247.1-252.9, page recordings with URL
  pills 215.8, 259.0, 260.9, closing lockup 263.6); chapter 2 lights 268.5; chips "The people stuff is everywhere" 279.75,
  "Code is part of everything" 300.1; app tiles Claude Code + Codex either side of the head 304.7-307.3 (190 px at x 364 /
  1366, y 337); venn labels light on their words (314.6 / 316.3); promo card 323.75-329.9 (616 x 306 at 1200, 302); pair 83% /
  12% as two 780 x 635 cards; stat chip "20% mention a degree" 339.4; founders quote from 341.5; ring 67% complete ~0.9 s after
  387.1 (centre 692, 444, r 264); chip "In that 10%? Great news" 402.4; Prompt Engineer title card lit 410.9, grey 413.0; loop
  hexagons 206 px at x 434 / 960 / 1482, steps 417.65 / 419.15 / 420.05, earlier ones dim ~1.5 s after the last; chapter 3 with
  the note "Monday to Friday" left of card 3; week from 450.5, only the current day lit.

## Editing plan, measured on the whole video (2026-11-25, scripts/measure-edit.py -> edit.json)
- Screen time: speaker full 42%, speaker in a window 21%, full-screen graphic 37%. 96 visual blocks (57 scenes, 39
  overlays): a new one every 6.9 s (median; 90% within 14.4 s); the speaker is never alone on screen for more than ~7 s.
- Speaker stretches median 6.1 s (max 28.7, filled with overlays); scenes median 5.7-7.6 s; 6.6 overlays per minute of speaker.
- Camera: 20 punch-ins (+12.4% median, ~1.2 s to settle) = 3.4 per speaker-minute, on the start of the sentence that carries
  the point, 1-4 s into a stretch; zoom-outs on a later sentence start; slow drifts; base again after each scene.
- The words spoken at each visual's start (which visual each kind of sentence gets): brand/longform-edit-plan.md section 2.
- Dark gradients under overlays (frame with the overlay / frame before it): chips and key lines: bottom, black 0 at y 600 ->
  ~62% at the edge, nearly linear; name tags (and side cards): left, 50% at the edge -> 0 at ~880 px, full height; app icons:
  none. In 0.2 s before the first element, ~0.4 s to 90%; out with the overlay (~0.15-0.3 s).
- Settle times (to the 98% point): chips, key lines, side-card rows ~0.27-0.3 s from the first change, app tile 0.3 s; our
  first parts settled in 0.07-0.2 s (too fast): the kit paces every duration x1.8 (K.PACE).
- Icons: the Lucide set (briefcase, user-check, route, building-2, box, settings, clock, workflow, handshake, chart-bar, coins,
  landmark, rocket, house ...); brand logos where a company is named (OpenAI, Anthropic "A\", Claude, Palantir, LinkedIn);
  negative chips keep their own icon in a red chip and the label is struck through on the rejecting word (91.35, 93.0 s);
  the Anthropic name tag uses the wordmark spelling "ANTHROP\C"; the quote card's faint mark is a closing quote.

## Limits of this analysis
- Font names (titles look like a geometric grotesk; numbers a heavy italic) — needs a font identifier on a clean frame.
- Easing curves after 0:30 are not measured yet (0-30 s above was measured frame by frame); measure each section the
  same way before building it.
- Music identity and level under continuous speech: the bed is measured in gaps only (-39 dB); separation needs demucs.
- Sound effects under speech: not separable with current tools.
- Brand logos are drawn from the logo library (OpenAI, Claude) or redrawn from their simple marks (Anthropic, Palantir); a logo not in the kit yet must be added before it is used.
