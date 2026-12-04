"""Hybrid pipeline: AI-generated character sheets -> clean, consistent, palette-locked pixel-art sprites.

    .venv/Scripts/python.exe library/character/hybrid/importer.py               (every sheet found in hybrid/inbox/)
    .venv/Scripts/python.exe library/character/hybrid/importer.py --inbox DIR --out DIR   (test runs)
    .venv/Scripts/python.exe library/character/hybrid/importer.py --new-palette     (another character: new colours from its master)

Per sheet (layout in sheets.json, prompts in PROMPTS.md):
  1. key out the flat magenta background (and its fringe)
  2. slice the grid into cells, trim each to the character
  3. measure the head in every cell (hair top -> narrowest row = neck) and scale the cell so the head is HEAD_PX tall:
     Pixel Art Studio block sampling (pixelstudio.block_downscale), so every sheet lands on ONE pixel grid whatever
     resolution the image model used
  4. clean with Pixel Art Studio (harden alpha, despeckle, merge near-duplicate colours) and lock to ONE shared palette
     (built from the master on the first run, palette.json)
  5. place on a fixed canvas by an anchor (head centre x, hair top + HEAD_PX; feet for full bodies, whose sheet is scaled
     so the tallest figure is FULL_PX) so sprites never jump
  6. mouth / eye sheets: register every cell to the first one and keep only the pixels that differ -> overlays + offsets
Writes the sprites into assets/<dest>/, a manifest (output/manifests/hybrid.json), before/after previews.
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.abspath(os.path.join(HERE, ".."))
ROOT = os.path.abspath(os.path.join(LIB, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, ".claude", "skills", "pixel-art-studio", "scripts"))
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
from pixelstudio import Sprite, block_downscale, rgba2hex  # noqa: E402

HEAD_PX = 58                     # hair top -> neck, in art pixels (the studio grid is 480 x 270, x4 on screen)
FULL_PX = 184                    # whole figure height for full-body cells
CANVAS = {"head": (128, 112, (64, 80)), "upper": (256, 224, (128, 76)), "full": (176, 200, (88, 196))}   # w, h, anchor
# head: room for hands raised beside the face (thinking, explaining, excited); full: room above the tallest standing
# figure and for an arm held out to the side (presenting)
PALETTE_SIZE = 40
KEY = np.array([255, 0, 255])


def key_out(im):
    a = np.array(im.convert("RGBA")).astype(int)
    rgb = a[..., :3]
    d = np.abs(rgb - KEY).sum(-1)
    magentaish = (rgb[..., 0] > 140) & (rgb[..., 2] > 140) & (rgb[..., 1] < 120) & (np.abs(rgb[..., 0] - rgb[..., 2]) < 90)
    a[..., 3] = np.where((d < 160) | magentaish, 0, 255)
    # fringe: anti-aliased edge pixels mixed with the magenta (red and blue both well above green) -> transparent
    r, g, bl = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    fringe = (r - g > 45) & (bl - g > 45) & (np.abs(r - bl) < 110)
    a[..., 3] = np.where(fringe, 0, a[..., 3])
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def defringe(im):
    """after downscaling: drop any remaining magenta-tinted pixel on the silhouette edge."""
    a = np.array(im).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    tint = (r - g > 35) & (b - g > 35) & (a[..., 3] > 0)
    a[..., 3] = np.where(tint, 0, a[..., 3])
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def components(alpha, k=4):
    """connected opaque shapes (4-neighbour) on a k-times reduced mask (fast in plain numpy + a BFS); full-size labels."""
    H, W = alpha.shape
    h, w = -(-H // k), -(-W // k)
    pad = np.zeros((h * k, w * k), bool)
    pad[:H, :W] = alpha
    small = pad.reshape(h, k, w, k).any(axis=(1, 3))
    lab = np.zeros((h, w), np.int32)
    n = 0
    for y0, x0 in zip(*np.nonzero(small)):
        if lab[y0, x0]:
            continue
        n += 1
        lab[y0, x0] = n
        stack = [(y0, x0)]
        while stack:
            y, x = stack.pop()
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < h and 0 <= xx < w and small[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n
                    stack.append((yy, xx))
    full = np.kron(lab, np.ones((k, k), np.int32))[:H, :W]
    return np.where(alpha, full, 0), n


def cells(im, cols, rows):
    """one image per grid cell. A shape that lies mostly (>= 85 %) in one cell goes to that cell whole, even where a hand
    reaches into the next cell; shapes fused across cells (touching shoulders) are split on the grid lines."""
    a = np.array(im)
    alpha = a[..., 3] > 0
    H, W = alpha.shape
    lab, n = components(alpha)
    ys, xs = np.nonzero(alpha)
    cell_of_px = (np.minimum(ys * rows // H, rows - 1)) * cols + np.minimum(xs * cols // W, cols - 1)
    owner = np.full((H, W), -1, np.int32)
    labs = lab[ys, xs]
    for c in range(1, n + 1):
        sel = labs == c
        counts = np.bincount(cell_of_px[sel], minlength=cols * rows)
        total = counts.sum()
        if total < 150:                       # specks: to the cell holding them
            owner[ys[sel], xs[sel]] = int(np.argmax(counts))
        elif counts.max() >= 0.85 * total:    # one figure, maybe reaching over a border
            owner[ys[sel], xs[sel]] = int(np.argmax(counts))
        else:                                 # several figures fused: split on the grid
            owner[ys[sel], xs[sel]] = cell_of_px[sel]
    out = []
    for r in range(rows):
        for c in range(cols):
            i = r * cols + c
            box = (round(c * W / cols), round(r * H / rows), round((c + 1) * W / cols), round((r + 1) * H / rows))
            m = owner == i
            if not m.any():
                out.append((None, box)); continue
            yy, xx = np.nonzero(m)
            x0, y0, x1, y1 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
            part = a[y0:y1, x0:x1].copy()
            part[..., 3] = np.where(m[y0:y1, x0:x1], part[..., 3], 0)
            out.append((Image.fromarray(part, "RGBA"), (int(x0), int(y0), int(x1), int(y1))))
    return out


def profile(im):
    a = np.array(im)[..., 3] > 0
    widths = a.sum(1)
    rows = np.nonzero(widths)[0]
    return a, widths, rows


def neck(im):
    """(x, y) of the neck: the narrowest row between 30 % and 75 % of the head-and-shoulders zone."""
    a, widths, rows = profile(im)
    top, bot = rows[0], rows[-1]
    span = min(bot - top, int(im.width * 1.2))
    lo, hi = top + int(span * 0.30), top + int(span * 0.75)
    seg = widths[lo:hi]
    y = lo + int(np.argmin(np.where(seg > 0, seg, 10 ** 6)))
    xs = np.nonzero(a[y])[0]
    return int(round((xs[0] + xs[-1]) / 2)), int(y), int(top)


def scale_for(cell, kind):
    nx, ny, top = neck(cell)
    return (ny - top) / HEAD_PX


def clean(im, palette):
    s = Sprite(im.width, im.height)
    s.frames[0].cels["main"] = im
    s.clean(palette=palette, max_colors=None if palette else PALETTE_SIZE, despeckle_min=2, dedupe_tol=10)
    return s.composite(1)


def place(im, kind):
    """anchor: full bodies by the feet (bottom centre); heads / upper bodies by the top of the hair and the centre of the
    head (the same for every view, unlike a per-cell neck, which the back views get wrong). Returns (canvas, cropped px)
    where cropped counts only pixels lost over the top, left or right edge (the body may continue below)."""
    W, H, (ax, ay) = CANVAS[kind]
    canvas = Image.new("RGBA", (W, H))
    a, widths, rows = profile(im)
    if kind == "full":
        xs = np.nonzero(a.any(0))[0]
        px, py = int((xs[0] + xs[-1]) / 2), int(rows[-1])
    else:
        # the head: the widest run of opaque columns in the top band (a hand raised beside the head, even a finger
        # higher than the hair, is a narrower run of its own); the hair top is measured inside that run
        filled = a[rows[0]: rows[0] + HEAD_PX].any(0)
        runs, c = [], 0
        while c < len(filled):
            if filled[c]:
                s0 = c
                while c < len(filled) and filled[c]:
                    c += 1
                runs.append((c - s0, s0, c - 1))
            c += 1
        _, c0, c1 = max(runs)
        top = int(np.nonzero(a[:, c0:c1 + 1].any(1))[0][0])
        px = int(round((c0 + c1) / 2))
        py = top + HEAD_PX                      # the neck line every sprite of this kind shares
    ox, oy = ax - px, ay - py
    canvas.alpha_composite(im, (max(0, ox), max(0, oy)), (max(0, -ox), max(0, -oy)))
    al = a.astype(int)
    lost = int(al[:max(0, -oy)].sum() + al[:, :max(0, -ox)].sum() + al[:, max(0, W - ox):].sum())
    return canvas, lost


def register(ref, im, mask):
    """shift (dx, dy) in [-4, 4] that best lines im up with ref on the masked rows (outside the changing feature)."""
    A, B = np.array(ref).astype(int), np.array(im).astype(int)
    best, bd = 10 ** 18, (0, 0)
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            Bs = np.roll(np.roll(B, dy, 0), dx, 1)
            diff = (np.abs(A - Bs).sum(-1) * mask).sum()
            if diff < best:
                best, bd = diff, (dx, dy)
    return bd


def eye_row(im):
    """row of the eyes on a front head canvas: the most common row of the white eye pixels (whites and catch-lights),
    looked for between the hairline and above the mouth, within the face (head centre +- 18 px)."""
    W, H, (ax, ay) = CANVAS["head"]
    a = np.array(im).astype(int)
    rgb = a[..., :3]
    white = (a[..., 3] > 0) & (rgb.min(-1) > 185) & (rgb.max(-1) - rgb.min(-1) < 45)
    top = ay - HEAD_PX
    white[:top + int(HEAD_PX * 0.5)] = False
    white[top + int(HEAD_PX * 0.8):] = False         # teeth sit lower
    white[:, :ax - 18] = False
    white[:, ax + 19:] = False
    ys = np.nonzero(white)[0]
    return int(np.bincount(ys).argmax()) if len(ys) else top + int(HEAD_PX * 0.66)


def feature_box(placed, feature):
    """one box for the whole overlay sheet: the union, over every cell, of the non-skin pixels (lips, teeth, mouth,
    lids, lashes, brows) in a window around the feature. AI cells are redrawn slightly everywhere (hair most of all), so
    the feature is located from the face layout (eye row, head centre), never from cell-to-cell differences.
    Measured on the real sheets: eye row e, nose e+9..e+11, mouth e+13..e+21, chin e+27."""
    W, H, (ax, ay) = CANVAS["head"]
    e = eye_row(placed[0][1])
    y0, y1, hw = (e + 12, e + 24, 9) if feature == "mouth" else (e - 8, e + 6, 18)
    hit = np.zeros((H, W), bool)
    for _, im in placed:
        a = np.array(im).astype(int)
        win = a[y0:y1, ax - hw:ax + hw + 1]
        skin = np.median(win[..., :3][win[..., 3] > 0].reshape(-1, 3), 0)
        hit[y0:y1, ax - hw:ax + hw + 1] |= (np.abs(win[..., :3] - skin).sum(-1) > 90) & (win[..., 3] > 0)
    ys, xs = np.nonzero(hit)
    if not len(ys):
        return ax - hw, y0, ax + hw + 1, y1
    return int(xs.min()) - 1, int(ys.min()) - 1, int(xs.max()) + 2, int(ys.max()) + 2


def overlays(placed, feature):
    """placed: [(label, canvas)] head canvases. Returns [(label, patch, (x, y))]: every cell's feature box (one box for
    the sheet, feature_box), the cell first registered to cell 0 on the pixels outside the box."""
    W, H, (ax, ay) = CANVAS["head"]
    ref = placed[0][1]
    bx0, by0, bx1, by1 = feature_box(placed, feature)
    band = np.zeros((H, W), bool)
    band[by0:by1, bx0:bx1] = True
    mask = (~band).astype(int)
    out = []
    for label, im in placed:
        dx, dy = register(ref, im, mask)
        al = Image.fromarray(np.roll(np.roll(np.array(im), dy, 0), dx, 1), "RGBA")
        out.append((label, al.crop((bx0, by0, bx1, by1)), (int(bx0), int(by0))))
    return out


def run(inbox, out_root, only=None, new_palette=False):
    sheets = json.load(open(os.path.join(HERE, "sheets.json"), encoding="utf-8"))
    pal_file = os.path.join(out_root, "hybrid-palette.json")
    palette = json.load(open(pal_file)) if os.path.exists(pal_file) and not new_palette else None
    order = sorted(k for k in sheets if not k.startswith("_"))
    manifest, report = [], []
    for name in order:
        src = os.path.join(inbox, name)
        if not os.path.exists(src) or (only and name not in only):
            continue
        spec = sheets[name]
        im = key_out(Image.open(src))
        cs = cells(im, *spec["grid"])
        kind = spec["kind"]
        if kind == "full":                  # standing and seated figures differ in height: the tallest one sets the scale
            s = max(c.height for c, _ in cs if c is not None) / FULL_PX
            odd = []
        else:
            scales = [scale_for(c, kind) for c, _ in cs if c is not None]
            s = float(np.median(scales))    # robust: a few cells measured wrongly (backs of heads, hand on chin) do not move it
            odd = [lab for (c, _), lab in zip(cs, spec["labels"]) if c is not None and abs(scale_for(c, kind) - s) / s > 0.12]
        placed, lost_total = [], 0
        for (cell, box), label in zip(cs, spec["labels"]):
            if cell is None:
                report.append(f"{name}: cell {label} is empty")
                continue
            small = defringe(block_downscale(cell, s))
            if palette is None:           # the first sheet (the master) defines the shared palette
                cl = clean(small, None)
                palette = sorted({rgba2hex(p) for p in np.array(cl).reshape(-1, 4).tolist() if p[3] == 255})
                os.makedirs(out_root, exist_ok=True)
                json.dump(palette, open(pal_file, "w"))
            cl = clean(small, palette)
            canvas, lost = place(cl, kind)
            lost_total += lost
            label_full = label + spec.get("suffix", "")
            rel = f'{spec["dest"]}/{label_full}.png'
            os.makedirs(os.path.dirname(os.path.join(out_root, "assets", rel)), exist_ok=True)
            canvas.save(os.path.join(out_root, "assets", rel))
            placed.append((label_full, canvas))
            manifest.append(dict(file="assets/" + rel, collection=spec["collection"], label=label_full, kind=kind, width=canvas.width,
                                 height=canvas.height, anchor=CANVAS[kind][2], source=name, cell=box, scale=round(s, 3)))
        if lost_total:
            report.append(f"{name}: {lost_total} px fell outside the canvas (cropped): check the framing")
        if odd:
            report.append(f"{name}: these cells measured a different head size (>12 %), check them by eye: {', '.join(odd)}")
        if spec.get("overlay"):
            for label, patch, (x, y) in overlays(placed, spec["overlay"]):
                rel = f'{spec["dest"]}/overlay-{label}.png'
                patch.save(os.path.join(out_root, "assets", rel))
                manifest.append(dict(file="assets/" + rel, collection=spec["collection"] + "-overlays", label=label, kind="overlay",
                                     x=x, y=y, width=patch.width, height=patch.height, canvas="head", source=name))
        # before / after preview for the sheet
        prev = Image.new("RGBA", (sum(c.width for _, c in placed) * 3 + 10, CANVAS[kind][1] * 3), "#5d5852")
        x = 0
        for _, c in placed:
            prev.alpha_composite(c.resize((c.width * 3, c.height * 3), Image.NEAREST), (x, 0)); x += c.width * 3
        os.makedirs(os.path.join(out_root, "output", "previews"), exist_ok=True)
        prev.save(os.path.join(out_root, "output", "previews", name))
        print(f"{name}: {len(placed)} sprites, scale 1/{s:.2f}, {len(palette)} palette colours")
    os.makedirs(os.path.join(out_root, "output", "manifests"), exist_ok=True)
    man_file = os.path.join(out_root, "output", "manifests", "hybrid.json")
    if only and os.path.exists(man_file):   # a partial run keeps the other sheets' records and notes
        old = json.load(open(man_file))
        done = {m["source"] for m in manifest}
        manifest = [m for m in old["sprites"] if m["source"] not in done] + manifest
        report = [n for n in old.get("notes", []) if n.split(":")[0] not in done] + report
    json.dump(dict(head_px=HEAD_PX, canvases=CANVAS, palette=palette, sprites=manifest, notes=report),
              open(man_file, "w"), indent=1)
    for r in report:
        print("  ! " + r)
    return manifest, report


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--inbox", default=os.path.join(HERE, "inbox"))
    ap.add_argument("--out", default=LIB)
    ap.add_argument("--new-palette", action="store_true", help="another character: take the colours from its master sheet")
    ap.add_argument("sheets", nargs="*")
    a = ap.parse_args()
    run(a.inbox, a.out, a.sheets or None, a.new_palette)
