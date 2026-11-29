"""Automated quality control for the character system (SPEC.md §5). Run after build.py:
    .venv/Scripts/python.exe library/character/system/qc.py
Writes output/manifests/qc-report.json + qc-report.md and exits 1 if any check fails.

Checks: canvas size per collection; transparent background with binary alpha; nothing cropped (no opaque pixel on an edge
where the body does not continue); colours only from the character palette; same head (hair box) in every front-facing
head / expression; animation continuity (head-anchor drift and changed pixels between consecutive frames, incl. the loop
seam); left vs right gestures of the same name have matching size."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
import character as C  # noqa: E402
from pixelstudio import mix, hex2rgba  # noqa: E402

LIB = os.path.abspath(os.path.join(HERE, ".."))
man = json.load(open(os.path.join(LIB, "output", "manifests", "assets.json")))
CAN = man["canvases"]
SIZE = {"heads": CAN["head"], "expressions": CAN["head"], "gestures-facing-left": CAN["upper_body"], "gestures-facing-right": CAN["upper_body"],
        "animations": CAN["upper_body"], "full-body": CAN["full_body"], "turnaround": CAN["full_body"], "full-body-props": CAN["full_body"]}
OPEN_BOTTOM = {"heads", "expressions", "gestures-facing-left", "gestures-facing-right", "animations"}   # the body continues below


def rgb(h):
    return tuple(hex2rgba(h)[:3])


allowed = set()
for name, rp in C.RAMPS.items():
    allowed |= {rgb(c) for c in rp}
    allowed.add(rgb(mix(rp[0], C.OUTLINE, 0.45)))
allowed |= {rgb(c) for c in list(C.EYE.values()) + C.LIP + C.EMBLEM + [C.MOUTH_IN, C.TEETH, C.TONGUE, C.OUTLINE, "#a4a8ae", "#c9cdd3", "#24180f", "#3d4a5a",
                                                                          mix(C.RAMPS["skin"][0], C.OUTLINE, 0.3)]}
import studio  # noqa: E402
allowed |= {rgb(c) for c in studio.SILVER}

HAIR = np.array([rgb(c) for c in C.RAMPS["hair"] + C.RAMPS["fade"] + C.RAMPS["fadelow"]])


def hair_box(a):
    m = (a[..., 3] > 0) & (np.abs(a[..., None, :3].astype(int) - HAIR[None, None]).sum(-1) == 0).any(-1)
    ys, xs = np.nonzero(m)
    return None if not len(ys) else (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))


fails, warns, info = [], [], {}
imgs = {}
for r in man["assets"]:
    col = r.get("collection")
    if col not in SIZE:
        continue
    a = np.array(Image.open(os.path.join(LIB, r["file"])).convert("RGBA"))
    imgs[r["file"]] = a
    W, H = SIZE[col]["W"], SIZE[col]["H"]
    if (a.shape[1], a.shape[0]) != (W, H):
        fails.append(f'{r["file"]}: size {a.shape[1]}x{a.shape[0]}, expected {W}x{H}')
    al = a[..., 3]
    if not set(np.unique(al)) <= {0, 255}:
        fails.append(f'{r["file"]}: semi-transparent pixels (alpha must be 0 or 255)')
    if al[0, 0] or al[0, -1]:
        fails.append(f'{r["file"]}: background not transparent at the top corners')
    edges = {"top": al[0, :], "left": al[:, 0], "right": al[:, -1]}
    if col not in OPEN_BOTTOM:
        edges["bottom"] = al[-1, :]
    for e, v in edges.items():
        if v.any():
            fails.append(f'{r["file"]}: cropped (opaque pixels on the {e} edge)')
    cols = {tuple(c) for c in a[al > 0][:, :3]}
    bad = cols - allowed
    if bad:
        fails.append(f'{r["file"]}: {len(bad)} colour(s) outside the palette, e.g. #%02x%02x%02x' % sorted(bad)[0])

# same head: hair box of every front head / expression compared with the master (front head)
ref = None
for r in man["assets"]:
    if r.get("collection") == "heads" and r.get("direction") == "front":
        ref = hair_box(imgs[r["file"]])
info["master_hair_box"] = ref
for r in man["assets"]:
    if r.get("collection") == "expressions" and r.get("direction") == "front":
        b = hair_box(imgs[r["file"]])
        tol = 6 if r.get("expression") in ("thinking", "puzzled", "curious", "confident", "laughing", "explaining") else 2
        d = max(abs(x - y) for x, y in zip(b, ref))
        if d > tol:
            fails.append(f'{r["file"]}: head differs from the master by {d} px (tolerance {tol})')

# animation continuity
anim = {}
for r in man["assets"]:
    if r.get("collection") == "animations":
        anim.setdefault(r["animation"], []).append(r)
TURNING = {"head-shake": 16, "look-left-right": 12}
info["animations"] = {}
for g, frames in anim.items():
    frames.sort(key=lambda r: r["frame"])
    seq = [imgs[f["file"]] for f in frames]
    pairs = list(zip(seq, seq[1:])) + ([(seq[-1], seq[0])] if frames[0].get("loop") else [])
    drift, change = 0, 0.0
    for a, b in pairs:
        ba, bb = hair_box(a), hair_box(b)
        ca = ((ba[0] + ba[2]) / 2, ba[1]); cb = ((bb[0] + bb[2]) / 2, bb[1])
        drift = max(drift, abs(ca[0] - cb[0]), abs(ca[1] - cb[1]))
        op = (a[..., 3] > 0) | (b[..., 3] > 0)
        change = max(change, float((np.abs(a.astype(int) - b.astype(int)).sum(-1) > 0)[op].mean()))
    info["animations"][g] = dict(frames=len(frames), max_head_drift_px=drift, max_changed_pixels=round(change, 3))
    if drift > TURNING.get(g, 4):
        fails.append(f"animation {g}: head jumps {drift} px between frames (limit {TURNING.get(g, 4)})")
    if change > (0.6 if g in TURNING or g in ("thinking", "hand-emphasis") else 0.25):
        warns.append(f"animation {g}: up to {change:.0%} of pixels change between two frames")

# left vs right gestures
gl = {r["gesture"]: r for r in man["assets"] if r.get("collection") == "gestures-facing-left"}
gr = {r["gesture"]: r for r in man["assets"] if r.get("collection") == "gestures-facing-right"}
info["left_right"] = {}
for g in gl:
    a, b = imgs[gl[g]["file"]], imgs[gr[g]["file"]]
    na, nb = int((a[..., 3] > 0).sum()), int((b[..., 3] > 0).sum())
    ratio = na / max(1, nb)
    info["left_right"][g] = round(ratio, 3)
    if not 0.85 <= ratio <= 1.18:
        warns.append(f"gesture {g}: left / right sizes differ ({ratio:.2f})")

palette = set()
for a in imgs.values():
    palette |= {tuple(c) for c in a[a[..., 3] > 0][:, :3]}
info["character_colours"] = len(palette)
info["sprites_checked"] = len(imgs)
rep = dict(passed=not fails, fails=fails, warnings=warns, info=info)
out = os.path.join(LIB, "output", "manifests")
json.dump(rep, open(os.path.join(out, "qc-report.json"), "w"), indent=1)
md = ["# Character system QC", "", f"**{'PASS' if not fails else 'FAIL'}** — {len(imgs)} sprites, {len(palette)} colours used.", ""]
md += ["## Failures"] + ([f"- {f}" for f in fails] or ["- none"]) + ["", "## Warnings"] + ([f"- {w}" for w in warns] or ["- none"])
md += ["", "## Animations", "| animation | frames | max head drift (px) | max changed pixels |", "|---|---|---|---|"]
md += [f"| {g} | {v['frames']} | {v['max_head_drift_px']} | {v['max_changed_pixels']:.0%} |" for g, v in info["animations"].items()]
md += ["", "## Left / right gestures (opaque pixel ratio)", ""] + [f"- {g}: {v}" for g, v in info["left_right"].items()]
open(os.path.join(out, "qc-report.md"), "w", encoding="utf8").write("\n".join(md) + "\n")
print("\n".join(md[:2 + 3 + len(fails) + 3 + len(warns)]))
sys.exit(1 if fails else 0)
