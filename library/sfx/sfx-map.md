# SFX Map — the user's palette

**Only these eight sounds** (the user, 2026-12-01), in reels, clips and long-form videos alike. Every other file in this
folder is retired (kept for old projects, never used in a new one): `pop`, `pop-hard`, `tick`, `page-turn`, `swoosh-soft`.

| Sound | File | Context — play it when… | Volume | Alternative (variety) |
|---|---|---|---|---|
| **whoosh** | `whoosh.wav` 0.16 s | TEXT arrives: the hook title, a key line, a title card, a caption-sized statement | 0.7 | whip |
| **whip** | `whip.wav` 0.35 s | a FAST MOVE: a full-screen graphic / scene slides in, a camera push-in, a card dragged out, a screen card pans | 0.4 | whoosh |
| **swell** | `swell.wav` 0.95 s | a CUT: the screen state changes (speaker window ↔ graphic only ↔ close-up); peak 0.04 s before the cut (`peakAt`) | 0.8 | whip |
| **riser** | `riser.wav` 1.0 s | BUILD-UP: ~1 s before a reveal — a big number, the payoff, the end card / CTA; ends on the reveal | 0.35 | swell |
| **chime** | `chime.wav` 1.2 s | a POSITIVE LANDING: a number lands, "free", "done", a result, a ✓, the CTA box | 0.3 | mouse-click |
| **shutter-modern** | `shutter-modern.wav` 0.5 s | an IMAGE: a photo, a screenshot, a frame sheet, a page or a screen recording appearing | 0.35 | whip |
| **mouse-click** | `mouse-click.wav` 0.4 s | a UI ACTION: a click, a highlight box on a page, a row / step / chip / card lighting, an app icon popping in | 0.3 | switch |
| **switch** | `switch.wav` 0.33 s | a NO / TOGGLE: a strike-out, a red ✕, a rejected chip, a state flipping, one option chosen over another | 0.45 | mouse-click |

## Rules (the user's: variety keeps attention)
- A sound for everything that appears, chosen by its CONTEXT above — never one sound for the whole video.
- Variety: a reel uses at least 5 of the 8; the same sound never 3 times in a row (the third takes the alternative column);
  the same file never twice within 0.8 s; two sounds never within 0.12 s (the first wins).
- Automatic: `sfxAuto: true` in beats.js (reels: scripts/lib/reel-sfx.js; long-form: scripts/lib/longform.js autoSfx) places
  them from the layers by these contexts and applies the variety rules; hand-placed `sfx` entries are added on top.
- With `sound` in beats.js, `reel:build` mixes the bed and every sfx into one file (`assets/sfx/fx-mix.wav`).

## Sources and licences
| File | Source / licence |
|---|---|
| `whoosh.wav` | "Woosh" by 1bob via Freesound (CC0), from remotion.media |
| `whip.wav` | "SWSH_Badminton Racquet" by JW_Audio, Freesound 838766 (CC0), via remotion.media |
| `swell.wav` | cut from "Cinematic Whoosh Reverse 1" by floraphonic, Pixabay Content License (https://pixabay.com/sound-effects/film-special-effects-cinematic-whoosh-reverse-1-235604/): 2.13–3.08 s, high-pass 110 Hz, +5 dB at 250 Hz, fades. Not redistributable: `npm run setup` lists it |
| `riser.wav` | made with ffmpeg (filtered pink noise swell), no licence needed |
| `chime.wav` | made with ffmpeg (two sine bells, E6 + B6), no licence needed |
| `shutter-modern.wav` | "DSLR Shutter fast 006" by ristooooo1, Freesound 539136 (CC0), via remotion.media |
| `mouse-click.wav` | "Mouse Click Sound" by Pixeliota via Freesound (CC0), from remotion.media |
| `switch.wav` | "UI Audio - Switch 35" by Kenney (CC0), from remotion.media |
