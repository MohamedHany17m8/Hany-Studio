# Recipe — short-1

Rebuild with this project and **one continuous take** (silence and mistakes removed in Resolve). Technique and structure only; no copying of the creator's content, branding or footage.

## Plan
- Target length 26–30 s · New style variant `green-pop` · 1080x1920
- Structure to copy: 8 segments, speaker visible in odd segments (window), hidden in even segments (graphic only), final segment full-frame close-up.
- Film: head-and-shoulders, centered, plain wall, head centre at about 38% of frame height (so the window crop in the framing plan lands right), mic out of the face. Speak at about 3.5–3.7 words/s.

## Script (one take; word budget per beat from speech.json at ~3.7 words/s)
| Beat | Target time | Words | What to say |
|---|---|---|---|
| 1 Hook | 0–2.6 s | ~10–12 | The pain + promise in one sentence, no greeting. Starts at 0.05 s. |
| 2 Solution | 2.6–7.4 s | ~15 | "Instead, use <thing>, which gives you <big benefit>." |
| 3 Number | 7.4–9.8 s | ~9 | The headline number ("with N <units> every day"). |
| 4 Examples | 9.8–16.9 s | ~19 | "This includes A, B, C, D and more." Say each name separately with a 0.3 s beat between them. |
| 5 Step 1 | 16.9–18.7 s | ~7 | "Just <action 1>, <action 2>," |
| 6 Step 2 | 18.7–22.2 s | ~16 | "and then <action 3> into <where>." |
| 7 Who for | 22.2–26.1 s | ~16 | Three use cases ("Perfect for X, Y, or Z"). |
| 8 CTA | 26.1–28 s | ~9 | "It's free below, check the pinned comment." (full-frame, look at the lens) |

Record it in one pass; Resolve removes mistakes. The framing plan below assumes the finished video keeps these approximate timings; Claude re-times the plan from the transcript of the user's edit (`transcribe.py`), so exact timing doesn't have to match.

## Framing plan (single source video; fills `FRAMING` in `index.html`)
Values are starting points to tune with `npx hyperframes snapshot`. "Window" shows only the lower part of the speaker; a green cover panel (gap below) hides the rest of the video above the window.
| t (s) | State | scale | y (px) | origin | dur | Reference shot |
|---|---|---|---|---|---|---|
| 0 | Window | 0.9 | +760 | 50% 38% | 0 | 1 |
| 2.6 | Hidden (cover panel full, video under it) | 0.9 | +760 | 50% 38% | 0 | 2 |
| 7.4 | Window | 0.9 | +760 | 50% 38% | 0 | 3 |
| 9.8 | Hidden | 0.9 | +760 | 50% 38% | 0 | 4 |
| 16.9 | Window | 0.9 | +760 | 50% 38% | 0 | 5 |
| 18.7 | Hidden | 0.9 | +760 | 50% 38% | 0 | 6 |
| 22.2 | Window | 0.9 | +760 | 50% 38% | 0 | 7 |
| 26.1 | Full-frame close-up | 1.25 | 0 | 50% 30% | 0.3 | 8 (power3.out) |

Window/hidden alternation is done by the cover panel (a green layer above the video covering the top ~70%): it is hidden for shot 8 and for the first frame of each shot, per the reference where the incoming graphic is already mid-entrance on the cut frame.

## Graphics map (what each shot needs in this project)
| Shot | Graphic | Component |
|---|---|---|
| 1 | Typed title + yellow bar; 3 price cards rolling to $0 | `title-card` (extend) + `price-cards` (gap) |
| 2 | Screenshot card with logo header + zoom; badge "15+" | `screen-panel` (gap), `stat-counter` badge |
| 3 | Counter rolling to N + logo chips | `stat-counter` + `digit-roll` (gap) |
| 4 | Scrolled list; one card per name with a highlight box | `screen-panel`, `list-highlight` (gap) |
| 5 | Sign-up + key screens, cursor click on Copy | `screen-panel`, `cursor-click` (gap) |
| 6 | Docs screenshot, scroll | `screen-panel` |
| 7 | Three-row card | `list-highlight` |
| 8 | Captions only | `captions` + `cta` text |
| all | Captions: 1–3 words, lowercase, y = 54% in window shots, 73% otherwise, yellow emphasis word, italic accent font for names | `captions` (setting change, see below) |

## Screen recordings / B-roll needed
One 1080-wide screen recording per product screen the user shows (home, list, sign-up, key/settings, docs), 5–8 s each, slow mouse. Saved in `video-projects/<slug>/assets/broll/`.

## Component gaps (build to `library/components/` after the user agrees)
| Gap | Status |
|---|---|
| `cover-panel` (green grid layer that slides over the video; carries the window outline + handles) | built (library/components) |
| `screen-panel` (framed card with handles, slow zoom/scroll of a screen recording) | built (library/components) |
| `list-highlight` (rows + moving highlight box) | built (library/components) |
| `price-cards` / `digit-roll` (numbers that scramble then settle) | built (library/components) |
| `cursor-click` (cursor path + click pulse) | built (library/components) |
| Typed title with highlight bar (extend `title-card`) | built (library/components) |
| Captions: lowercase option, MAX_WORDS 3, y per segment, italic accent font for names | built (library/components) |

## Style changes
- `[data-style="green-pop"]`: `--bg` green (measured `#187848` to `#28a868` range), card `#181818`, accent yellow `#e8d848`, text white; add a faint grid background asset.

## Sound plan
Measured: no sound effect occurs outside speech in the reference, and nothing can be said about sounds under the voice. The plan below is a **design choice**, not a copy:
| Time | Event | Sound |
|---|---|---|
| each cut (2.6, 7.4, 9.8, 16.9, 18.7, 22.2, 26.1) | Cover panel/graphic enters | `switch.wav` on the cut, `whoosh.wav` on the title/card entrance |
| Copy click | Cursor click | `mouse-click.wav` |
| whole video | Quiet music bed at -26 dB under the voice | none in the library yet: add one to `library/music/` (decide with the user) |

## Caption settings
`MAX_WORDS = 3`, lowercase (remove `text-transform: uppercase`), y by segment, `--highlight` for the emphasis word, names in the accent italic font.

## How to beat the reference
- Hook starts a bit later than the first word is audible; start the title animation at 0.0 so the first frame already has the headline.
- Captions at 73% of height (1402 px) are inside our safe zone (bottom 420 px starts at 1500 px). Keep that position, and keep the speaker window's face above 1500 px as well.
- Highlight box and card entrances land exactly on the spoken word (the transcript timing is exact here); in the reference they drift by a few frames.
- Add the sound design and a music bed (measured as undetectable in the reference).

## Verify
Snapshots at 0.5, 3, 8, 12, 19, 24, 27 s against the reference frames; list remaining differences here.

## Reusable lessons
- Structure: pain hook → solution → number → named examples → steps → use cases → CTA in ~28 s.
- Rhythm: speaker/graphic alternation at every cut; one graphic event per 0.5–1 s inside each segment.
