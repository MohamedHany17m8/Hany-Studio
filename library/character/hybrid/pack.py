"""Rig pack: the imported hybrid sprites + the warm studio -> one palette-indexed JSON the long-form rig draws from.

    .venv/Scripts/python.exe library/character/hybrid/pack.py        (after importer.py)

Writes library/character/looks/hybrid.parts.json (h.look("hybrid") in beats.js; drawn by library/character/pixel-rig.js)
and output/previews/hybrid-rig-patches.png (every body with every mouth shape and blink, to check by eye).

What it contains (480 x 270 grid, x4 = 1920 x 1080):
  studio-back, studio-front       the warm studio (system/studio.py); the character goes between them
  body-<label>                    the seated upper-body sprites (master + front gestures), placed so the head centre
                                  is at studio.CHAR; each with its eye row (e), face centre (fx) and neck row (split for nods)
  mouth-<label>-<shape>           per body, one patch per mouth shape (X-rest A-mbp B-teeth C-ah D-wide E-o F-oo smile):
                                  the body's own mouth painted out with its skin, the shape from the mouth sheet drawn in,
                                  aligned on the body's eye row and face centre (every sheet shares one head size)
  blink-<label>-<half|closed>     per body, its own eyes half closed / closed (painted out, lid line in its lash colour)
  poses                           rig pose name -> body labels it may show
Every patch is computed here, offline, so the browser only copies pixels (preview = render, nothing to load).
"""
import base64
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(LIB, "system"))
sys.path.insert(0, HERE)
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
from importer import CANVAS, HEAD_PX  # noqa: E402
from studio import CHAR, DESK_Y  # noqa: E402

GRID = (480, 270)
MOUTHS = ["X-rest", "A-mbp", "B-teeth", "C-ah", "D-wide", "E-o", "F-oo", "smile"]
BLINKS = ["half", "closed"]
BOARD = (54, 40, 191, 129)                 # the iMac screen in the studio (grid px)
# rig pose names (scripts/lib/lipsync.js autoActs + your own acts) -> the body sprites that show them. The first calm
# poses are the talking / resting bases; NODS only play on these (the hands are down, so the head can dip alone).
POSES = {
    "rest": ["hands-resting-on-desk", "master"],
    "talk": ["arms-relaxed", "master", "hands-resting-on-desk"],
    "explain": ["explain-open-hand", "emphasize-both-hands"],
    "open": ["present-palm-up", "compare-two-options"],
    "one": ["count-one", "point-up"],
    "two": ["count-two"],
    "three": ["count-three"],
    "raise": ["stop-palm-out", "hand-on-chest"],
    "point": ["point-left", "point-right"],
    "pointL": ["point-left"],
    "shrug": ["shrug", "compare-two-options"],
    "together": ["emphasize-both-hands", "hand-on-chest"],
    "wave": ["wave"],
    "think": ["think-hand-on-chin"],
    "thumbs": ["thumbs-up"],
    "chest": ["hand-on-chest"],
}
CALM = sorted(set(POSES["rest"] + POSES["talk"]))
ASSETS = os.path.join(LIB, "assets")


def load(rel):
    return np.array(Image.open(os.path.join(ASSETS, rel)).convert("RGBA")).astype(int)


def eyes(a, ax, top):
    """eye row, left / right eye centre x: the white eye pixels (whites + catch-lights) in the face, most common row,
    split into two eyes at the widest gap."""
    rgb = a[..., :3]
    white = (a[..., 3] > 0) & (rgb.min(-1) > 185) & (rgb.max(-1) - rgb.min(-1) < 45)
    white[:top + int(HEAD_PX * 0.5)] = False
    white[top + int(HEAD_PX * 0.8):] = False
    white[:, :ax - 20] = False
    white[:, ax + 21:] = False
    ys, xs = np.nonzero(white)
    if not len(ys):
        raise ValueError("no eye whites found")
    e = int(np.bincount(ys).argmax())
    xs = np.sort(xs[np.abs(ys - e) <= 2])
    g = int(np.argmax(np.diff(xs))) if len(xs) > 1 else 0
    left, right = xs[: g + 1], xs[g + 1:]
    if not len(right) or xs[g + 1] - xs[g] < 6:          # one cluster: both eyes merged or one eye hidden
        c = (xs[0] + xs[-1]) / 2
        return e, c - 9, c + 9
    return e, (left[0] + left[-1]) / 2, (right[0] + right[-1]) / 2


def skin_of(win):
    """the skin: the most common skin-like colour (warm, light: r > 150, r > g > b) in the box; not a median, which
    brows, lashes and lips pull towards brown."""
    px = win[win[..., 3] > 0][:, :3]
    warm = px[(px[:, 0] > 150) & (px[:, 0] > px[:, 1]) & (px[:, 1] > px[:, 2])]
    if not len(warm):
        return np.median(px, 0) if len(px) else np.array([240, 160, 90])
    cols, n = np.unique(warm, axis=0, return_counts=True)
    return cols[np.argmax(n)]


def locate(a, ref, box, guess, rx, ry, a_box=None):
    """where the ref box (y0, y1, x0, x1 in ref) best matches in a: template matching (mean colour difference over
    pixels opaque in both, transparency mismatches penalised), searched +-rx / +-ry around guess (the offset a - ref).
    Returns the offset (dx, dy)."""
    y0, y1, x0, x1 = box
    t = ref[y0:y1, x0:x1]
    top = t[..., 3] > 0
    best, bo = 1e18, guess
    for dy in range(guess[1] - ry, guess[1] + ry + 1):
        for dx in range(guess[0] - rx, guess[0] + rx + 1):
            Y0, X0 = y0 + dy, x0 + dx
            if Y0 < 0 or X0 < 0 or Y0 + t.shape[0] > a.shape[0] or X0 + t.shape[1] > a.shape[1]:
                continue
            w = a[Y0:Y0 + t.shape[0], X0:X0 + t.shape[1]]
            wop = w[..., 3] > 0
            both = top & wop
            if both.sum() < 0.5 * top.sum():
                continue
            score = np.abs(t[..., :3] - w[..., :3]).sum(-1)[both].mean() + 400 * (top ^ wop).mean()
            if score < best:
                best, bo = score, (dx, dy)
    return bo


def inpaint(a, mask, skin):
    """fill the masked pixels from the nearest unmasked skin pixel on the same row (keeps the skin's own shading, so no
    flat box shows); the box's skin where a row has none within 12 px."""
    H, W = mask.shape
    near = lambda c: np.abs(c - skin).sum() <= 90
    for y, x in zip(*np.nonzero(mask)):
        for d in range(1, 13):
            hit = [xx for xx in (x - d, x + d) if 0 <= xx < W and not mask[y, xx] and a[y, xx, 3] > 0 and near(a[y, xx, :3])]
            if hit:
                a[y, x, :3] = a[y, hit[0], :3]
                break
        else:
            a[y, x, :3] = skin
    return a


def paint_out(a, y0, y1, x0, x1, tol=50):
    """paint out the non-skin pixels in the box (a mouth) with the neighbouring skin."""
    skin = skin_of(a[max(0, y0 - 2):y1 + 2, max(0, x0 - 4):x1 + 4])
    mask = np.zeros(a.shape[:2], bool)
    win = a[y0:y1, x0:x1]
    mask[y0:y1, x0:x1] = (win[..., 3] > 0) & (np.abs(win[..., :3] - skin).sum(-1) > tol)
    return inpaint(a, mask, skin)


def paint_out_mouth(a, y0, y1, x0, x1, mouth_bottom, tol=50):
    """paint out a drawn mouth (and its lip shading) in the box, but NEVER the jaw: the box can reach the chin outline on
    bodies whose chin sits close to the mouth, and painting it out cut a piece out of the jaw line (its two cut ends showed
    as the corners of a box at the chin, user note on fde-roadmap-dev part 3 at 1:31). The jaw = the non-skin pixels below
    the mouth that connect to the box's left, right or bottom edge; they stay as drawn."""
    skin = skin_of(a[max(0, y0 - 2):y1 + 2, max(0, x0 - 4):x1 + 4])
    win = a[y0:y1, x0:x1]
    m = (win[..., 3] > 0) & (np.abs(win[..., :3] - skin).sum(-1) > tol)
    below = mouth_bottom + 2 - y0                                  # rows of the box under the mouth (+1 row of its shade)
    jaw = np.zeros_like(m)
    H, W = m.shape
    stack = [(y, x) for y in range(max(0, below), H) for x in (0, W - 1) if m[y, x]]
    stack += [(H - 1, x) for x in range(W) if H - 1 >= below and m[H - 1, x]]
    for y, x in stack:
        jaw[y, x] = True
    while stack:
        y, x = stack.pop()
        for yy in (y - 1, y, y + 1):
            for xx in (x - 1, x, x + 1):
                if below <= yy < H and 0 <= xx < W and m[yy, xx] and not jaw[yy, xx]:
                    jaw[yy, xx] = True
                    stack.append((yy, xx))
    mask = np.zeros(a.shape[:2], bool)
    mask[y0:y1, x0:x1] = m & ~jaw
    return inpaint(a, mask, skin)


def find_eyes(a, ax, top, spacing):
    """the two eyes of a head (any turn, any tilt): compact blobs of dark (iris, lashes) and white (sclera,
    catch-light) pixels in the eye band. Blobs touching the band's edge or too big are hair; a blob with another blob
    3-9 px straight below it is a brow. The pair closest to the head centre wins, an eye with white in it first.
    Returns [(x, y), (x, y)] (iris centres, left to right) or one estimated from the other with the reference spacing."""
    y0, y1, x0, x1 = top + 26, top + 47, ax - 26, ax + 27
    win = a[y0:y1, x0:x1]
    rgb, op = win[..., :3], win[..., 3] > 0
    dark = op & (rgb.sum(-1) < 230)
    white = op & (rgb.min(-1) > 185) & (rgb.max(-1) - rgb.min(-1) < 45)
    feat = dark | white
    lab = np.zeros(feat.shape, int)
    blobs = []
    for sy, sx in zip(*np.nonzero(feat)):
        if lab[sy, sx]:
            continue
        lab[sy, sx] = len(blobs) + 1
        pts, stack = [], [(sy, sx)]
        while stack:
            y, x = stack.pop()
            pts.append((y, x))
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < feat.shape[0] and 0 <= xx < feat.shape[1] and feat[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = len(blobs) + 1
                        stack.append((yy, xx))
        ys, xs = np.array(pts).T
        w, h = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
        edge = xs.min() == 0 or xs.max() == feat.shape[1] - 1 or ys.min() == 0
        if edge or not (4 <= w <= 14 and 2 <= h <= 9 and len(pts) >= 6):
            blobs.append(None); continue
        dk = dark[ys, xs]
        blobs.append(dict(x=x0 + xs[dk].mean(), y=y0 + ys[dk].mean(), white=bool(white[ys, xs].any()), x0=xs.min(), x1=xs.max()))
    cand = [b for b in blobs if b]
    cand = [b for b in cand if not any(o is not b and 3 <= o["y"] - b["y"] <= 9 and abs(o["x"] - b["x"]) < 6 for o in cand)]
    best, pair = 1e9, None
    for i, p in enumerate(cand):
        for q in cand[i + 1:]:
            l, r = (p, q) if p["x"] < q["x"] else (q, p)
            d = r["x"] - l["x"]
            if 8 <= d <= 26 and abs(l["y"] - r["y"]) <= 5:
                score = abs((l["x"] + r["x"]) / 2 - ax) + 3 * abs(d - spacing) - 6 * (l["white"] + r["white"])
                if score < best:
                    best, pair = score, [(int(round(l["x"])), int(round(l["y"]))), (int(round(r["x"])), int(round(r["y"])))]
    if pair:
        return pair
    if cand:                                   # one eye visible: mirror the other towards the head centre
        b = min(cand, key=lambda b: abs(b["x"] - ax) - 6 * b["white"])
        x, y = int(round(b["x"])), int(round(b["y"]))
        return sorted([(x, y), (int(round(x + spacing)) if x < ax else int(round(x - spacing)), y)])
    raise ValueError("no eyes found")


def find_mouth(a, e, fx):
    """the body's own drawn mouth: the biggest shape of non-skin pixels (lip line, opening, teeth) between the nose and
    the chin, under the eyes. Shapes touching the search window's sides are the jaw outline. The image model draws the
    mouth 15-22 rows under the eyes depending on the cell, so it is searched for, never assumed (a patch put where the
    mouth 'should' be left the real one visible: two mouths). Returns (top, bottom, left, right) rows / columns."""
    c = int(round(fx))
    y0, y1, x0, x1 = e + 14, e + 28, c - 11, c + 12
    skin = skin_of(a[e + 5:e + 26, x0:x1])
    win = a[y0:y1, x0:x1]
    m = (win[..., 3] > 0) & (np.abs(win[..., :3] - skin).sum(-1) > 60)
    seen = np.zeros_like(m)
    best = None
    for sy, sx in zip(*np.nonzero(m)):
        if seen[sy, sx]:
            continue
        pts, stack = [], [(sy, sx)]
        seen[sy, sx] = True
        while stack:
            y, x = stack.pop()
            pts.append((y, x))
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < m.shape[0] and 0 <= xx < m.shape[1] and m[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True
                        stack.append((yy, xx))
        ys, xs = np.array(pts).T
        if xs.min() == 0 or xs.max() == m.shape[1] - 1 or len(pts) < 4:
            continue
        if best is None or len(pts) > best[0]:
            best = (len(pts), ys.min(), ys.max(), xs.min(), xs.max())
    if best is None:
        return e + 15, e + 18, c - 4, c + 4
    _, t, b, l, r = best
    return y0 + int(t), y0 + int(b), x0 + int(l), x0 + int(r)


def eye_mask(a, cx, cy):
    """the eye's own pixels (sclera, iris, lashes; not the brow, not the hair): non-skin pixels connected to the eye
    centre, inside a tight box around it. Returns (mask, skin)."""
    y0, y1, x0, x1 = cy - 4, cy + 4, cx - 7, cx + 8          # an eye is ~12 px wide: the ear and hair stay out
    skin = skin_of(a[y0 - 3:y1 + 5, x0 - 4:x1 + 4])
    win = a[y0:y1, x0:x1]
    m = (win[..., 3] > 0) & (np.abs(win[..., :3] - skin).sum(-1) > 80)
    seen = np.zeros_like(m)
    stack = [(y, x) for y in range(2, 7) for x in range(4, 11) if m[y, x]]
    for y, x in stack:
        seen[y, x] = True
    while stack:
        y, x = stack.pop()
        for yy in (y - 1, y, y + 1):
            for xx in (x - 1, x, x + 1):
                if 0 <= yy < m.shape[0] and 0 <= xx < m.shape[1] and m[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True
                    stack.append((yy, xx))
    full = np.zeros(a.shape[:2], bool)
    full[y0:y1, x0:x1] = seen
    return full, skin


def blink(a, eyes_at, state):
    """the body's own eyes half closed / closed: the eye painted out with the neighbouring skin (all of it, or its
    upper half for 'half') and a lid line drawn in the eye's own lash colour (closed: a soft downward curve)."""
    b = a.copy()
    boxes = []
    for cx, cy in eyes_at:
        mk, skin = eye_mask(a, cx, cy)
        ys, xs = np.nonzero(mk)
        if not len(ys):
            continue
        ey0, ey1, ex0, ex1 = ys.min(), ys.max(), xs.min(), xs.max()
        cols = a[mk][:, :3]
        lash = cols[np.argmin(cols.sum(-1))]
        if state == "closed":
            inpaint(b, mk, skin)
            yl = ey0 + int(round(0.6 * (ey1 - ey0)))
            for x in range(ex0, ex1 + 1):
                mid = ex0 + 0.3 * (ex1 - ex0) <= x <= ex0 + 0.7 * (ex1 - ex0)
                b[yl + (1 if mid else 0), x] = list(lash) + [255]
        else:
            ym = ey0 + (ey1 - ey0) // 2
            up = mk.copy()
            up[ym:] = False
            inpaint(b, up, skin)
            for x in range(ex0, ex1 + 1):
                if mk[max(0, ym - 1):ym + 2, x].any():
                    b[ym, x] = list(lash) + [255]
        boxes.append((ey0, ey1, ex0, ex1))
    return b, boxes


def stamp(dst, src, dy, dx, y0, y1, x0, x1, tol=45):
    """draw the feature pixels of src (non-skin, inside src's box) onto dst, shifted by (dy, dx)."""
    win = src[y0:y1, x0:x1]
    skin = skin_of(win)
    feat = (win[..., 3] > 0) & (np.abs(win[..., :3] - skin).sum(-1) > tol)
    ys, xs = np.nonzero(feat)
    for y, x in zip(ys, xs):
        Y, X = y0 + y + dy, x0 + x + dx
        if 0 <= Y < dst.shape[0] and 0 <= X < dst.shape[1] and dst[Y, X, 3] > 0:
            dst[Y, X] = win[y, x]
    return dst


LINE, END, LIP = (0x44, 0x21, 0x22), (0xA0, 0x5A, 0x47), (0xD4, 0x6D, 0x39)    # lip line, its ends, lip shade (palette)
# the closed mouths, drawn as pixel art in the mouth sheet's coordinates (head canvas): the image model draws them in
# near-skin colours, which vanish on screen between words. Line on the row where the open mouths start + 1 (sheet: 75),
# 7 px wide around the face centre (64). Each entry: (dy, dx0, dx1, colour) relative to (75, 64).
CLOSED = {
    "X-rest": [(0, -2, 2, LINE), (0, -3, -3, END), (0, 3, 3, END), (2, -1, 1, LIP)],
    "A-mbp": [(-1, -2, 2, LIP), (0, -3, 3, LINE), (1, -2, 2, LIP)],
    "smile": [(0, -2, 2, LINE), (0, -3, -3, LINE), (0, 3, 3, LINE), (-1, -4, -4, END), (-1, 4, 4, END), (2, -1, 1, LIP)],
}


def closed_mouth(dst, kind, dx, dy, row=75, col=64):
    for ry, x0, x1, c in CLOSED[kind]:
        for x in range(x0, x1 + 1):
            Y, X = row + ry + dy, col + x + dx
            if dst[Y, X, 3] > 0:
                dst[Y, X, :3] = c
    return dst


def part(a, x, y, **meta):
    """a cropped RGBA array -> a part record (pixels are indexed into the shared palette later)."""
    return dict(x=int(x), y=int(y), w=int(a.shape[1]), h=int(a.shape[0]), px=a, **meta)


def encode(parts):
    cols = {}
    for p in parts.values():
        a = p["px"]
        for c in map(tuple, a[a[..., 3] >= 128][:, :3].tolist()):
            cols.setdefault(c, len(cols) + 1)
    if len(cols) > 255:
        raise ValueError(f"{len(cols)} colours: more than 255")
    palette = ["#%02x%02x%02x" % c for c in cols]
    out = {}
    for name, p in parts.items():
        a = p["px"]
        idx = np.zeros(a.shape[:2], np.uint8)
        op = a[..., 3] >= 128
        for (y, x) in zip(*np.nonzero(op)):
            idx[y, x] = cols[tuple(a[y, x, :3].tolist())]
        flat = idx.reshape(-1).tolist()
        rle, i = bytearray(), 0
        while i < len(flat):                       # (count, index) pairs: long transparent / flat runs shrink
            j = i
            while j < len(flat) and j - i < 255 and flat[j] == flat[i]:
                j += 1
            rle += bytes([j - i, flat[i]])
            i = j
        raw = bytes(flat)
        rec = {k: v for k, v in p.items() if k != "px"}
        rec.update(dict(e="rle", d=base64.b64encode(bytes(rle)).decode()) if len(rle) < len(raw) else dict(e="raw", d=base64.b64encode(raw).decode()))
        out[name] = rec
    return palette, out


def main():
    man = json.load(open(os.path.join(LIB, "output", "manifests", "hybrid.json")))
    W, H, (ax, ay) = CANVAS["upper"]
    top = ay - HEAD_PX
    ox, oy = CHAR[0] - ax, CHAR[1] + HEAD_PX // 2 - ay           # body canvas -> studio grid
    hw, hh, (hax, hay) = CANVAS["head"]
    htop = hay - HEAD_PX
    # the reference face: the mouth sheet's rest cell (front head canvas); its eye row and eye centres from the whites
    msheet = {m: load(f"character/mouths/{m}.png") for m in MOUTHS}
    ref = msheet["X-rest"]
    me, ml, mr = eyes(ref, hax, htop)
    mfx = (ml + mr) / 2
    MOUTH = (me + 8, me + 24, int(mfx) - 10, int(mfx) + 11)                # nose + mouth

    parts, bodies, report = {}, [], []
    for n in ["studio-back", "studio-front"]:
        parts[n] = part(load(f"backgrounds/studio/{n}.png"), 0, 0)
    labels = [s["label"] for s in man["sprites"] if s["kind"] == "upper"]
    for lab in labels:
        rel = next(s["file"] for s in man["sprites"] if s["label"] == lab and s["kind"] == "upper")
        a = np.array(Image.open(os.path.join(LIB, rel)).convert("RGBA")).astype(int)
        # find the face by template matching (tilted heads, hands near the face), then each eye and the mouth on their own
        try:
            centres = find_eyes(a, ax, top, mr - ml)
        except ValueError:
            report.append(f"{lab}: no eyes found, skipped"); continue
        e = int(round((centres[0][1] + centres[1][1]) / 2))
        fx = (centres[0][0] + centres[1][0]) / 2
        my0, my1, mx0, mx1 = find_mouth(a, e, fx)                       # the body's own drawn mouth
        line, mcx = my0 + int(round((my1 - my0) * 0.35)), int(round((mx0 + mx1) / 2))
        if not 13 <= line - e <= 24:
            report.append(f"{lab}: mouth found {line - e} rows under the eyes (usual 15-20): check the patch sheet")
        ys, xs = np.nonzero(a[..., 3] > 0)
        bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        sx = ox                                  # the importer's anchor (head centre, hair top) places every body
        parts["body-" + lab] = part(a[by0:by1, bx0:bx1], sx + bx0, oy + by0, eye=int(oy + e), fx=round(float(sx + fx), 1), neck=int(oy + e + 28))
        bodies.append(lab)
        # mouths: the body's own mouth (and its lip shading below) painted out with the neighbouring skin, then every
        # shape drawn on the same spot: the sheet's lip line (row me + 15, column mfx) lands on the body's lip line
        base = paint_out_mouth(a.copy(), my0 - 1, my1 + 5, mx0 - 2, mx1 + 3, my1)
        dy, dx = line - (me + 15), mcx - int(round(mfx))
        py0, py1 = min(my0 - 1, line - 3), max(my1 + 5, line + 8)
        px0, px1 = min(mx0 - 2, mcx - 10), max(mx1 + 3, mcx + 11)
        for m in MOUTHS:
            if m in CLOSED:                # drawn: the sheet's closed mouths are too faint to read on screen
                b = closed_mouth(base.copy(), m, dx, dy, row=me + 15, col=int(round(mfx)))
            else:
                b = stamp(base.copy(), msheet[m], dy, dx, me + 12, me + 23, int(mfx) - 8, int(mfx) + 9)
            parts[f"mouth-{lab}-{m}"] = part(b[py0:py1, px0:px1], sx + px0, oy + py0)
        # blinks: drawn from the body's own eyes (found at the matched eye centres)
        for bl in BLINKS:
            b, boxes = blink(a, centres, bl)
            if not boxes:
                report.append(f"{lab}: no eyes found for the blink"); continue
            ey0, ey1 = min(q[0] for q in boxes) - 1, max(q[1] for q in boxes) + 2
            ex0, ex1 = min(q[2] for q in boxes) - 1, max(q[3] for q in boxes) + 2
            parts[f"blink-{lab}-{bl}"] = part(b[ey0:ey1, ex0:ex1], sx + ex0, oy + ey0)
        if abs(fx - ax) > 7:
            report.append(f"{lab}: eyes centred {fx - ax:+.0f} px from the head centre (turned head?): check the patch sheet")

    preview(parts, bodies)
    palette, enc = encode(parts)
    pack = dict(kind="sprites", grid=list(GRID), palette=palette, parts=enc, bodies=bodies, calm=[c for c in CALM if c in bodies],
                poses={k: [v for v in vs if v in bodies] for k, vs in POSES.items()}, mouths=MOUTHS, blinks=BLINKS,
                face=[CHAR[0], CHAR[1] + 17], board=list(BOARD), desk=DESK_Y, source="library/character/hybrid/pack.py")
    out = os.path.join(LIB, "looks", "hybrid.parts.json")
    json.dump(pack, open(out, "w"), separators=(",", ":"))
    print(f"{len(bodies)} bodies, {len(enc)} parts, {len(palette)} colours -> looks/hybrid.parts.json ({os.path.getsize(out) // 1024} KB)")
    for r in report:
        print("  ! " + r)


def preview(parts, bodies):
    """every body's face with every mouth shape and blink, 4x, to check the patches by eye."""
    cols = len(MOUTHS) + len(BLINKS) + 1
    tile = 64
    sheet = Image.new("RGBA", (cols * tile * 3, len(bodies) * tile * 3), "#5d5852")
    for r, lab in enumerate(bodies):
        b = parts["body-" + lab]
        names = [None] + [f"mouth-{lab}-{m}" for m in MOUTHS] + [f"blink-{lab}-{bl}" for bl in BLINKS]
        for c, nm in enumerate(names):
            canvas = np.zeros((GRID[1], GRID[0], 4), int)
            canvas[b["y"]:b["y"] + b["h"], b["x"]:b["x"] + b["w"]] = b["px"]
            if nm:
                p = parts[nm]
                canvas[p["y"]:p["y"] + p["h"], p["x"]:p["x"] + p["w"]] = np.where(p["px"][..., 3:] > 0, p["px"], canvas[p["y"]:p["y"] + p["h"], p["x"]:p["x"] + p["w"]])
            cx, cy = int(b["fx"]), b["eye"] + 8
            crop = Image.fromarray(canvas[cy - tile // 2:cy + tile // 2, cx - tile // 2:cx + tile // 2].astype(np.uint8), "RGBA")
            sheet.alpha_composite(crop.resize((tile * 3, tile * 3), Image.NEAREST), (c * tile * 3, r * tile * 3))
    os.makedirs(os.path.join(LIB, "output", "previews"), exist_ok=True)
    sheet.save(os.path.join(LIB, "output", "previews", "hybrid-rig-patches.png"))


if __name__ == "__main__":
    main()
