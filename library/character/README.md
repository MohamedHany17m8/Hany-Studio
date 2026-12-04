# AI Educator character system

> **The character art comes from the hybrid pipeline** (`hybrid/`): AI-generated sheets in the reference's style,
> cleaned and locked by Pixel Art Studio. The procedural 3D model below (`system/`) was rejected for the character (clingy
> shirt showing belly and calves, childish face) and remains only for the studio and as a fallback.

**New here?** Open Hany Studio (`npm run os`), Character, Start here: this whole folder explained from A to Z, with the prompts
to copy, the place to drop the images, the build button and the window that converts videos.

| | 2D (hybrid) | 3D (procedural) |
|---|---|---|
| prompts | `hybrid/sheets.json` -> `hybrid/PROMPTS.md` (`npm run character:prompts`) | `system/PROMPTS.md` |
| made by | an image model, then `hybrid/importer.py` and `hybrid/pack.py` | Claude Code's Python (`system/`) |
| build | `npm run character:build` | `system/build.py`, `qc.py`, `sheets.py` |
| used for | the character in every video | the studio room only |

## Hybrid pipeline (the character)
Steps 2 to 4 and the rig pack in one command: `npm run character:build` (the character before is kept; `-- --restore` puts it
back, `-- --own` for another person). `npm run pixel:convert -- <slug>` then puts the character in a finished video.

1. Generate the sheets in `hybrid/PROMPTS.md` (5 are needed to talk: 01, 06, 08a, 08b, 08c) (attach the 3 images in `hybrid/attach/`), save them in `hybrid/inbox/` with
   the exact names.
2. `.venv/Scripts/python.exe library/character/hybrid/importer.py`: keys out the magenta, slices each grid
   (`hybrid/sheets.json`), scales every cell so the head is 58 px (Pixel Art Studio block sampling: one pixel grid for
   every sheet), cleans and locks one shared palette (`hybrid-palette.json`, set by the master), anchors every sprite at
   the hair top and head centre, and turns the mouth and eye sheets into overlays for lip sync and blinks.
3. Read its report (cropped cells, cells whose head size differs) and `output/previews/<sheet>.png`; regenerate any bad
   sheet. Manifest: `output/manifests/hybrid.json`. `importer.py 06-mouths.png` re-imports only the named sheets and
   keeps the others' records.
4. `.venv/Scripts/python.exe library/character/hybrid/overview.py`: `output/previews/hybrid-overview.png` (every sprite,
   labelled), `hybrid-studio.png` / `hybrid-studio-gestures.png` (the character in the warm studio, 1920 x 1080).

Canvases (art px; x4 on screen): heads / expressions / mouths / eyes 128 x 112, anchor (64, 80) = head centre, hair top +
58; upper body 256 x 224, anchor (128, 76); full body 176 x 200, feet at (88, 196), tallest figure 184 px. Mouth and eye
overlays are one fixed box per sheet, located from the face layout (eye row, head centre), not from cell differences:
the image model redraws every cell slightly. `assets/character/` holds only this art; the rejected procedural model
writes its character sprites to `assets/procedural/character/`.

The user's pixel-art double and studio, as a reusable, programmable asset system. Spec: [SPEC.md](SPEC.md)
(reference analysis, approach, sizes, palette, acceptance). Built with the Pixel Art Studio skill
(`.claude/skills/pixel-art-studio`) + Pillow + numpy.

## How it works
One parametric 3D model of the character (`system/character.py`: head, jaw, nose, ears, curly hair, neck, collar, torso,
arms with IK, hands with fingers, legs, shoes) is posed by parameters (`system/catalog.py`) and rendered straight onto
the pixel grid (`system/render3d.py`), cel-shaded with hue-shifted ramps under one key light, outlined, with pixel-art
eyes, brows and mouth drawn at the projected positions. Every frame is the same person with the same proportions; right
views are rendered (not mirrored), so the light stays on the left.

## Run
```sh
.venv/Scripts/python.exe library/character/system/build.py     # every collection (~1-4 min)
.venv/Scripts/python.exe library/character/system/qc.py        # automated QC -> output/manifests/qc-report.md (exit 1 on failure)
.venv/Scripts/python.exe library/character/system/sheets.py    # master reference + overview sheet
```
`build.py heads expressions` builds only some collections. Change a pose in `catalog.py`, the look in `character.py`
(materials, proportions, features) or the studio in `studio.py`, rebuild, run QC, look at the sheets.

## What is in it
```
assets/                                    1x masters (transparent PNG, nearest-neighbour only)
  references/                              the reference sheet + the user's photos (local only, not committed)
  character/heads/{front,left,right,rear}/  10 head angles, 96 x 96
  character/expressions/                   16 expressions x front / left-3q / right-3q, 96 x 96
  character/gestures/{facing-left,facing-right}/   15 gestures each, 256 x 208
  character/animations/<group>/            talking 8, blinking 4, nodding 4, thinking 6, head-shake 6,
                                           look-left-right 6, hand-emphasis 8, idle 6 (256 x 208)
  character/full-body/                     10 poses (128 x 192) + props/ (chair behind, MacBook / tablet in front)
  character/full-body/turnaround/          left, left-3q, front, right-3q, right, back
  backgrounds/studio/                      studio-back (behind the character), studio-front, studio (480 x 270)
  backgrounds/desktop-wallpapers/          the iMac's macOS-style wave wallpaper
  scenes/<main-studio|explaining|coding|concept-explanation>/   character layer + composite (480 x 270)
  sprite-sheets/                           labelled sheets per collection + overview.png (the whole system)
  previews/                                master-character.png, scene-*@4x.png (1920 x 1080)
output/
  sprite-atlases/<collection>.png + .json  Pixel Art Studio atlases (Aseprite-compatible JSON, frame tags)
  animation-previews/<group>.gif           animation previews (2x, studio-wall background)
  manifests/assets.json                    every sprite: file, size, collection, direction, expression, gesture,
                                           animation, frame, duration, loop, transparency, atlas coordinates
  manifests/qc-report.md / .json           automated QC results
  individual-png/                          4x copies of every sprite (regenerated, not committed)
```

## Using the sprites
Look a sprite up in `output/manifests/assets.json` by collection + name (never by remembered coordinates). Scenes
compose as `studio-back` -> character (clipped at the desk line, hands may rest on the desk) -> `studio-front`;
character anchor in the studio: head centre at (262, 66), desk top at y 216 (`system/studio.py`).

## In the video (the rig)
`.venv/Scripts/python.exe library/character/hybrid/pack.py` packs the seated sprites (master + front gestures) with the warm
studio into `looks/hybrid.parts.json` for the long-form rig (`library/character/pixel-rig.js`, component
`library/longform/components/stage/pixel-character.html`, `h.look()` in beats.js). Per body it finds the eyes (compact dark /
white blobs in the eye band) and the mouth (template match of the mouth sheet's nose and mouth), then precomputes 8 mouth
patches (the body's mouth painted out with its neighbouring skin, each shape stamped in) and 2 blink patches (its own eyes
painted out, a lid line in its lash colour). Check `output/previews/hybrid-rig-patches.png` (a row per body: the body,
8 mouths, half, closed) after every change. Poses -> bodies: `POSES` in pack.py. The older art (`looks/me.parts.json`,
`art/me/`) is no longer used.
