# Analysis — short-1

Duration 28.13 s · 1080x1920 · 30 fps · Analyzed from: cuts.json, speech.json, audio.json, palette.json, transcript.json, hook-sheet.jpg, contact-1/2.jpg, shot frames, and a measured speaker-visibility probe (bottom-centre pixel sampled 4×/s).
Every statement is measured (file named) or seen (frame named). What could not be established is in "Limits of this analysis".

## Why this reference (what the user likes)
- Not stated yet. Ask the user which part they want to match: the framing/graphic alternation, the captions, the animated cards, or the pacing.

## Structure (speech.json shots + speaker probe)
The video is 8 shots. **The speaker alternates with graphic-only shots at every cut**, and the final shot is a full-frame close-up.

| Shot | Time | Speaker on screen | Words said | Graphic |
|---|---|---|---|---|
| 1 | 0–2.63 | Yes, in a window, lower 30% | "You don't need to pay hundreds of dollars for API keys anymore." (12 words) | Title "Stop Paying For / API Keys"; card with 3 prices ($140/$100/$60) that roll to $0 with "not anymore" |
| 2 | 2.63–7.37 | No | "Instead, use Appinex, which gives you free API access to our 15 top AI models" (15) | Product screenshot in a framed card with logo + name header; zooms to the account area; "15+ top AI models for free" badge |
| 3 | 7.37–9.83 | Yes (7.25–9.75) | "with 3 million tokens you can spend every day." (9) | Counter card rolling to 3,000,000 with model logo chips |
| 4 | 9.83–16.87 | No | "This free list includes models like GPT-6 Luna, DeepSeek V4, GLM 5.3, Kimi K3, and way more." (~19) | Model list screenshot scrolled, then one card per model name with a yellow highlight box |
| 5 | 16.87–18.7 | Yes | "Just sign up, grab your API key," (7) | Sign-up screen, then API key screen with a Copy button and cursor |
| 6 | 18.7–22.2 | No | "and then plug it straight into Cloud Code, Codex, or whatever it is that you're working on." (16) | Docs/integrations page scrolled |
| 7 | 22.2–26.1 | Yes | "Perfect for AI agents, side projects, or just testing stuff without having to spend any money." (16) | Card with 3 rows (AI agents, Side projects, Testing stuff) |
| 8 | 26.1–28.13 | Full-frame close-up, no graphic | "It's free down below, just check the pinned comment." (9) | None; captions only |

## Footage type and speaker framing (seen in frames)
- The speaker was filmed against a plain gray wall (the gray wall is visible; no keying). Head-and-shoulders, centered, microphone in the lower edge.
- Window state (shots 1, 3, 5, 7): the clip appears as a rectangle with a white outline and corner/edge handles, about 10%–90% of frame width, top edge at about 70% of frame height, running off the bottom edge. Head centre sits at roughly 80% of height. (shot-007.jpg; percentages read from the image, ±3%.)
- Full-frame state (shot 8): face and shoulders fill the frame, head top near the upper edge; no window or handles (contact-2.jpg).
- Graphic-only state (shots 2, 4, 6): the whole frame is green background plus cards; no speaker.

## Pacing (cuts.json, speech.json)
- 8 shots, average 3.52 s, 7 cuts in 28.13 s (2.5 cuts per 10 s). Cut times: 2.63, 7.37, 9.83, 16.87, 18.7, 22.2, 26.1.
- Speech: 3.72 words/s, first word at 0.04 s. Only 3 pauses over 0.3 s, all inside the model list: at 13.48 s (0.34 s), 14.82 s (0.36 s), 15.84 s (0.30 s).
- Graphic events: within shots, a new card/row/number state appears about every 0.5–1 s (counted on hook-sheet.jpg and contact-1.jpg).

## On-screen text (frames)
- Captions: bold sans, white, lowercase, no visible outline, soft shadow, 1–3 words at a time. Position: about 54% from the top in window shots, about 73% in graphic-only shots and in shot 8. Emphasis word turns yellow ("hundreds"). Product and model names ("APInex", "GPT-6 Luna", "DeepSeek V4", "GLM 5.3", "Kimi K3", "Codex", "check the") use a handwritten-style italic font, white or yellow.
- Title (shot 1): "Stop Paying For" in white; "API Keys" in dark text on a yellow rounded bar; top area (15–21% from top); the characters are revealed progressively.
- Cards: near-black rounded rectangles with a thin white outline, 8 white handles and a mouse cursor at a corner; about 80% of frame width, placed at about 13–49% of frame height.
- Other text: price numbers that scramble then settle (roll), a green pill badge "15+ top AI models for free", a logo + name header, a yellow highlight box moving down a list.

## Color (palette.json; quantized to 16 levels, so ±8 per channel)
- Dominant: green background `#187848`, `#188858`, `#28a868` (the top three greens together ≈ 20% of sampled pixels, the grid lines lighter); near-black card fills `#181818`, `#080818`, `#080808` (≈ 19%).
- Accents (saturated, not background): yellow `#e8d848` (0.1%, title bar and highlights); `#885848` (0.2%, skin tones).
- Style match: none of `tech`, `clean`, `punchy` (they differ in background). A new variant is needed.

## Motion (hook-sheet.jpg at 8 fps, frames)
- Cards: start as a thin vertical bar, widen to full size over about 4 frames at 8 fps (≈0.5 s); handles visible throughout.
- Title: characters appear left to right over ≈0.5 s; the yellow bar fills in before the text.
- Numbers: digits scramble for ≈0.3–0.5 s before settling.
- Transitions: hard cuts at the 7 cut times; the incoming card is already mid-entrance on the first frame after the cut (hook-sheet.jpg and shot frames).
- Screenshots: zoom/scroll inside the card during the shot (contact-1.jpg consecutive frames).

## Sound (audio.json, 20 ms resolution, 3 bands)
- Speech level: median -22.7 dB (p10 -34.5, p90 -14.5). Average over the whole video: -23.7 dB.
- Non-speech audio: only 7 windows (0.14 s total) were clean of speech, so **the background level cannot be measured**. A music bed under the voice can be neither confirmed nor excluded.
- Onsets: 63 loudness jumps ≥10 dB. 53 coincide with a word start, 10 occur inside speech; **0 occur outside speech**. So there is no measurable sound effect in a speech gap. (My first-pass note listing effect candidates at 0.1/1.5/2.7 s was wrong: those are speech onsets.)
- Sound effects layered under the voice: not determinable (see Limits).

## Limits of this analysis
| Unknown | Why | Tool that would settle it |
|---|---|---|
| Whether music or sound effects sit under the voice | Voice is nearly continuous; 0.14 s of clean non-speech audio | A source-separation model (e.g. demucs) to split voice from the rest. Skipped by the user (does not install on Python 3.15) |
| Identity of any sound (which effect, which song) | Loudness and band energy do not identify content | Listening by the user, or an audio-fingerprint service |
| Exact fonts | No font-recognition tool; seen only as "bold rounded sans" and "handwritten italic" | A font identification service on a cropped frame, or the creator's description |
| Exact speaker size/position per shot | No face detector installed; numbers are read from frames (±3–10%) | A face/pose detector (e.g. OpenCV or MediaPipe) |
| Exact easing curves and durations of entrances | Resolution of the contact sheets is 8 fps in the hook only | Re-extract the segment at 30 fps and compare against the HyperFrames render |
| Whisper accuracy on names | "Appinex" vs the on-screen "APInex"; "Cloud Code" is "Claude Code" spoken | The on-screen text is the source of truth for names |

## Not recreatable / platform-native
- The creator's product screenshots, product name, claims and pinned comment (YouTube feature).

## Corrections and additions (review 2026-11-20, from zoom-*.jpg at 30 fps, contact sheets, ffmpeg pixel samples, motion.json)
These override the statements above where they differ.
- **Speaker is cut out**: in window shots the head and shoulders sit on the green background *above* the gray window (zoom-0-0.7.jpg). "No keying" above is wrong. Needs a speaker matte to recreate.
- **Hidden cuts on the same background**: 12.53 s (models screenshot → "Free models" card) and 17.77 s (sign-up → API keys screen) (motion.json bigChanges).
- **Layout per state** (px on 1080x1920):
  | State | Background | Card | Window | Caption centre |
  |---|---|---|---|---|
  | Speaker window | grid + soft diagonal light, #128a62 (sample 1.5 s) | 252–980 (hook price card 512–984 under the title) | top 1344, x 108–972, runs off the bottom | ≈1035 |
  | Graphic only | **no grid**, vertical gradient #168b65 → #0f6445 (sample 12.0 s) | 252–1276; 440–1272 when a logo header/badge sits above | — | ≈1400 |
  | Close-up | — | — | full frame, face ≈80% of width | ≈1400, CTA box below |
- **Captions**: words appear as spoken (faint → solid in ~2 frames) and build up to 3; new line at punctuation, at pauses and at cuts; no per-word karaoke colour. Case is not all lowercase: API, AI, GLM, "Claude Code" keep capitals. Yellow words: hundreds, free (beat 2 only), 15, 3 million, money. Accent font: APInex and GPT-6 Luna (yellow), DeepSeek V4, GLM 5.3, Kimi K3, "check the" (white). "Claude Code" and "Codex" are in the normal bold font, not the accent font. No caption during the first ~1 s of shot 8.
- **Prices**: $0 (0.3 s) → odometer roll up to $140/$100/$60 (0.67–1.4 s) → masked key lines (1.6 s) → yellow "not anymore" + yellow $0 per card (2.17 s, 0.1 s stagger). Three sub-cards with coloured borders and logos.
- **Entrances** (30 fps): hook card widens from a thin centre bar in ~0.2 s; window dragged out of its bottom-left corner in ~0.33 s with a cursor on its top-right handle; title words fade in one by one (0.10/0.27/0.43 s), yellow bar grows from a small centre square (0.30–0.50 s); number card already full on the cut, digits roll vertically left to right (7.58–8.18 s); beat-7 card dragged out of its top-left corner (22.2–22.6 s). A cursor rides a card or window corner in almost every shot.
- **Missed graphics**: logo + name header typed above the beat-2 screenshot; yellow highlight boxes on "APInex", "$0", the chips, "Gpt 6 Luna", "Claude Code CLI", "Codex CLI" on their spoken words; "15+ top AI models *for free*" pill; scrolling chip strip on "and way more"; "Spent so far $0" row in beat 7; blue "Pinned Comment" box with handles in beat 8.
- The hook sheet is 10 fps, not 8.

- **Speaker size/position measured (2026-11-20):** `speaker.json` (remove-background matte, 1 frame / 0.5 s). Window beats: head top y ≈ 1112, head width ≈ 410 px, head centre x ≈ 583. Close-up: head top ≈ 72, width ≈ 910, centre ≈ 520. This settles the "Exact speaker size/position per shot" limit above.

- **Sound measured (2026-11-23, stereo mid/side + 1/3-octave spectra; scripts and listening files in `sound-study/`, git-ignored).** Settles "music or effects under the voice" above.
  - **Background bed: yes.** The voice is centred (L/R correlation 0.98), so the side channel (L−R) holds what is not the voice. Side level is the same inside words and in gaps (−44 / −43 dB): a continuous stereo bed independent of the speech, about 23 dB under the voice. Its pitch content keeps returning to C, G, B, E (2 s chroma blocks): a soft, sustained major-7 / minor-type harmony, i.e. an ambient / lo-fi pad. Identity of the track: not determinable. Listen: `sound-study/ref-side-bed.wav`.
  - **Cut sounds: yes, on every cut.** A stereo swell in the side channel peaks 0.03–0.06 s before each cut (18.7 s: 0.17 s before), rising for 0.3–0.5 s and decaying in 0.25–0.4 s, 94–96 % of its energy under 500 Hz (centroid 190–260 Hz) with strong tonal partials: a soft, pitched, low "swoosh into the cut", not a click. Listen: `sound-study/ref-cut-sounds.wav`.
  - **Voice:** −19.2 LUFS, true peak −1.0 dBTP, LRA 2.3 LU, short-term spread 7.9 dB, 10 ms crest 8.3 dB. Spectrum (rel. 1 kHz): +6…+8 dB 125–630 Hz, flat 1–3.2 kHz, −5…−7 dB 4–8 kHz, −12.5 dB at 10 kHz.
