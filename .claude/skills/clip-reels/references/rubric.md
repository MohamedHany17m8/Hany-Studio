# Clip rubric v1.0

Combined from social-media-skills/video-to-shorts-skill (weights, thresholds), Clippos (penalties, spikes),
joe-jns/long-video-to-shorts (refuse rules) and the reel standard (`brand/style.md`). Checked by `npm run clip:check`.
Change it when real results (clips/log.md) disagree.

## Gates (any fails → drop, whatever the score)
1. **Stands alone**: a viewer who never saw the long video understands it from the first sentence. No "as I said", no
   "this" pointing at something not in the clip.
2. **One thing**: one idea, one story, one argument, one demo.
3. **Payoff**: it lands something — an answer, a result, a reveal, a number, a "so you can…".
4. **Hook first**: the first sentence played is the hook. Cut everything before it. If the best line sits later, use a
   `coldOpen` (2–4 s played first) only when the clip still reads naturally.
5. **Can be shown**: the reel can show it from the sources (camera, screen recording at that moment, reel components).

## Score /100
| Part | Max | Full marks when |
|---|---|---|
| hook | 25 | the first 3 s create a question, a promise, a surprise or a pain the viewer has |
| standalone | 20 | zero context needed, names what it is talking about |
| payoff | 20 | a clear result or reveal near the end, worth the wait |
| emotion | 15 | delivery energy, conviction, humour, frustration, excitement (E/C columns help) |
| specifics | 10 | numbers, names, a concrete example or demo on screen |
| lastLine | 10 | the last sentence closes the thought (or loops back to the first line) |

Penalties (5–15 each, subtract): `buried_lead` (the point comes late), `dangling_question` (ends open), `rambling_middle`
(a stretch that adds nothing), `context_dependent` (needs the long video), `flat_delivery` (low energy throughout).

Spikes (note them in `spikes`, they raise hook/specifics): `big_number`, `contrarian`, `before_after`, `reveal`, `how_to`,
`quotable`, `demo` (the screen shows it happening), `pain` (names a problem the viewer has).

**Status**: ≥ 70 pick · 55–69 maybe · < 55 drop (a high score may still be dropped with a `dropReason`, e.g. a duplicate idea).

## Length
Reel standard 25–40 s. 45 s max; up to 60 s only for a story scoring ≥ 85. Under 25 s only if complete and strong.

## Angle (one per pick)
`how-to` (steps), `contrarian` (against common belief), `reveal` (how something is really done), `story`, `list`
(several items), `demo` (watch it happen on screen).

## Hook line and title
- `hookLine`: 3–8 English words, the typed title on screen for the first ~3.5 s (`title-typed`, line 2 selected in
  yellow). Promise or tension, never a repeat of the speaker's first words. E.g. "Edit videos by just talking".
- `title`: ≤ 60 chars, for the post (Shorts title / caption first line).

## Beat map (reel structure, brand/style.md)
`hook` → `solution` → `number` → `examples` → `steps` → `where` → `who` → `cta`, each at the sentence where it starts.
Not every clip uses all 8: keep hook first, a new visual state every 2–5 s, speaker window ↔ graphic only alternation and
the close-up `cta` at the end (the CTA graphic points to the full video; it can sit over the last sentence).

## Tightening
`segments` with more than one range removes a tangent at sentence edges; each join will land on a beat change. Allowed
(the user, 2026-12-01). Never to change what the speaker means.
