# SFX Map

Which sound goes with which on-screen action (as used in `video-projects/apinex-reel`). `reel:build` copies the files a
reel's `beats.js` names into its `assets/sfx/`. Add a row only for a sound the user approved, with its source and licence.

**In the repo:** only the CC0 sounds (whoosh, mouse-click, switch). `swell.wav` is cut from a Pixabay sound, which may not be
redistributed: download the original from the link in its row, then ask Claude to cut it as described there (or let the
build skip it with a warning).

| Action on screen | File | Length | Volume | Track | Source / license |
|---|---|---|---|---|---|
| Every beat cut (screen state changes), peak 0.04 s before the cut (`peakAt`) | `swell.wav` | 0.95 s | 0.8 | 10 | Cut from "Cinematic Whoosh Reverse 1" by floraphonic, Pixabay Content License (https://pixabay.com/sound-effects/film-special-effects-cinematic-whoosh-reverse-1-235604/): 2.13–3.08 s, high-pass 110 Hz, +5 dB at 250 Hz, fades |
| (retired from cuts: too bright) | `switch.wav` | 0.33 s | — | — | "UI Audio - Switch 35" by Kenney (CC0), from remotion.media |
| Hook title entering (0.02 s); card dragged out of its corner | `whoosh.wav` | 0.16 s | 0.8 | 11 | "Woosh" by 1bob via Freesound (CC0), from remotion.media |
| Cursor click (Copy button, any UI click) | `mouse-click.wav` | 0.4 s | 0.3 | 12 | "Mouse Click Sound" by Pixeliota via Freesound (CC0), from remotion.media |

## Rules
- One sound per action; never two sounds on the same beat. Keep `data-duration` at least the real clip length.
- Music bed: continuous, from `library/music/` (see its README), set by `sound.bed` in `beats.js` (library/sound.js).
