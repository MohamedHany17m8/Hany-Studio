"""The AI-educator character as ONE parametric 3D model, rendered to pixel art (SPEC.md §2). Poses: catalog.py.

render(pose, canvas) -> RGBA PIL image (+ anchors). Everything about the character lives here: proportions, materials,
palette ramps, shading, outline rules and the drawn facial features. Collections (catalog.py) only choose poses.

Body space (scale 1 = art pixels in the main scene): head centre at (0, 0, 0), y down, z towards the camera,
neck pivot at (0, 22, -4), shoulders at (+-50, 54, -8), hips at (+-16, 150, -8). L = screen-left side (the character's
right), R = screen-right side.
"""
import math
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, ".claude", "skills", "pixel-art-studio", "scripts"))
from pixelstudio import Sprite, ramp, mix, hex2rgba  # noqa: E402  (Pixel Art Studio)
from render3d import Ell, Cap, Raster, rot, basis, LIGHT, FILL  # noqa: E402

# ---------------- palette: hue-shifted ramps (Pixel Art Studio ramp), dark -> light ----------------
RAMPS = {
    "skin": ramp("#d69a72", 5, hue_shift=10, dark=0.46, light=0.42),
    "hair": ["#0e0909", "#1b1311", "#2a1d19", "#422e25", "#654636"],
    "fade": [mix("#1b1311", "#b07a5a", t) for t in (0.02, 0.07, 0.12, 0.18, 0.24)],
    "fadelow": [mix("#1b1311", "#b07a5a", t) for t in (0.2, 0.3, 0.4, 0.48, 0.56)],
    "shirt": ramp("#4b4b52", 5, hue_shift=8, dark=0.5, light=0.34),
    "collar": ["#9c9a95", "#c3c1bb", "#e1dfd9", "#efeee9", "#fbfaf6"],
    "mic": ["#0c0c0f", "#16161a", "#222227", "#303037", "#44444c"],
    "trousers": ramp("#2f3238", 5, hue_shift=8, dark=0.5, light=0.32),
    "shoe": ["#8f8c86", "#bdbab3", "#dcd9d2", "#ebe9e4", "#f8f7f3"],
    "sole": ["#6d6a65", "#8f8c86", "#a8a59f", "#bdbab3", "#cfccc6"],
    "prop_dark": ["#121215", "#1b1b20", "#25252b", "#30303a", "#3e3e48"],
    "prop_metal": ["#7d8189", "#9da1a8", "#bcc0c6", "#d6d9dd", "#eceef0"],
}
OUTLINE = "#1c1416"
EYE = {"lash": "#1f1512", "white": "#f2ebe3", "iris": "#3a2418", "iris2": "#5a3a28", "glint": "#ffffff"}
LIP = ["#7a3b33", "#9c5245", "#b8695a"]
MOUTH_IN, TEETH, TONGUE = "#3a1416", "#f4efe6", "#b9534f"
EMBLEM = ["#2f6e3c", "#4a9b5a", "#7cc58a"]
BANDS = {"shirt": [0.30, 0.58, 9.0], "default": [0.36, 0.64, 0.9], "hair": [0.42, 0.7, 0.92], "skin": [0.34, 0.70, 9.0]}   # -> ramp index 1..4

# ---------------- proportions (art px at scale 1) ----------------
NECK_PIVOT = np.array([0.0, 22.0, -4.0])          # head rotates about this point
SHOULDER = {"L": np.array([-46.0, 60.0, -8.0]), "R": np.array([46.0, 60.0, -8.0])}
L_UPPER, L_FORE = 58.0, 50.0          # measured against the shoulder width (upper arm ~0.63x, forearm ~0.54x)
SPINE_Z = -8.0
HIP_Y = 150.0
HAIRLINE = ([0, 30, 55, 80, 105, 140, 180], [-16.0, -15.0, -11.0, -4.0, 2.0, 8.0, 12.0])   # hairline y by azimuth (deg, 0 = front)

# head-local anchors (y down): eyes, brows, nose, mouth, ears
EYES = {"L": (-8.6, -2.5), "R": (8.6, -2.5)}       # L = screen-left eye
BROWS = {"L": (-8.8, -9.0), "R": (8.8, -9.0)}
NOSTRILS = {"L": (-2.6, 11.0), "R": (2.6, 11.0)}
MOUTH = (0.0, 17.0)
EMBLEM_AT = (21.0, 66.0)                          # torso-local (wearer's left chest = screen right)


def _head_shell():
    """head-local primitives used for the face surface (anchors) and for rendering."""
    return [
        Ell("skin", "head", (0, -6, -1), (20, 23.5, 22)),
        Ell("skin", "head", (0, 10, 3.5), (16.2, 18.5, 15.5)),
        Ell("skin", "head", (0, 23, 7), (7.5, 5.5, 6.5)),
        Cap("skin", "head", (0, -1, 19.2), (0, 8.5, 22.0), 2.2),
        Ell("skin", "head", (0, 9.8, 21.6), (3.0, 2.4, 2.8)),
    ]


_SHELL = _head_shell()


def surface(x, y):
    """front surface point + normal of the face at head-local (x, y)."""
    ro = np.array([[x, y, 100.0]]); rd = np.array([[0, 0, -1.0]])
    best, nb = np.inf, None
    for p in _SHELL:
        t, n = p.hit(ro, rd)
        if t[0] < best:
            best, nb = t[0], n[0]
    return np.array([x, y, 100.0 - best]), nb


ANCHOR = {}
for k, (x, y) in EYES.items():
    ANCHOR["eye" + k] = surface(x, y)
for k, (x, y) in BROWS.items():
    ANCHOR["brow" + k] = surface(x, y)
for k, (x, y) in NOSTRILS.items():
    ANCHOR["nos" + k] = surface(x, y)
ANCHOR["mouth"] = surface(*MOUTH)
ANCHOR["mouthL"] = surface(MOUTH[0] - 6, MOUTH[1])
ANCHOR["mouthR"] = surface(MOUTH[0] + 6, MOUTH[1])


# ---------------- 2-bone IK ----------------
def ik(S, W, l1, l2, pole):
    d = W - S
    dist = float(np.linalg.norm(d))
    dn = d / (dist + 1e-9)
    dist = min(max(dist, abs(l1 - l2) + 0.5), l1 + l2 - 0.5)
    W = S + dn * dist
    a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = math.sqrt(max(0.0, l1 * l1 - a * a))
    p = np.asarray(pole, float) - dn * np.dot(pole, dn)
    p = p / (np.linalg.norm(p) + 1e-9)
    return S + dn * a + p * h, W


# ---------------- hand shapes: extended fingers [index, middle, ring, pinky], thumb mode ----------------
HANDS = {
    "relaxed": ([0.5, 0.5, 0.5, 0.5], "side"), "open": ([1, 1, 1, 1], "out"), "spread": ([1, 1, 1, 1], "wide"),
    "point": ([1, 0, 0, 0], "fold"), "one": ([1, 0, 0, 0], "fold"), "two": ([1, 1, 0, 0], "fold"),
    "three": ([1, 1, 1, 0], "fold"), "fist": ([0, 0, 0, 0], "fold"), "thumb": ([0, 0, 0, 0], "up"),
    "flat": ([1, 1, 1, 1], "side"), "pen": ([0.3, 0, 0, 0], "fold"),
}


def hand_prims(side, W, fdir, palm, shape, grp, scale_r=1.0):
    """palm + 4 fingers + thumb. side: L / R (screen side of the body); fdir: finger direction; palm: palm normal."""
    B = basis(fdir, palm)              # columns: s, f, n
    S_, F, N = B[:, 0], B[:, 1], B[:, 2]
    T = (-1.0 if side == "L" else 1.0) * S_     # thumb side
    ext, tm = HANDS.get(shape, HANDS["relaxed"])
    rf = 1.95 * scale_r
    out = [Ell("skin", "hand", W + F * 6.4, (6.6, 7.6, 3.2), R=B, group=grp)]
    spread = 0.16 if tm == "wide" else 0.05
    for i, (off, ln) in enumerate(zip((4.5, 1.5, -1.5, -4.4), (9.6, 10.6, 9.8, 8.0))):
        k = W + F * 12.6 + T * off
        e = ext[i]
        if e >= 1:
            d = F + T * (spread * (1.5 - i))
            d = d / np.linalg.norm(d)
            out.append(Cap("skin", "finger", k, k + d * ln, rf, group=f"{grp}f{i}"))
        else:
            c = 1 - e
            tip = k + F * (3.2 * e + 1.4) - N * (4.2 * c)
            out.append(Cap("skin", "finger", k, tip, rf + 0.25, group=f"{grp}f{i}"))
    tb = W + F * 4.2 + T * 5.6 - N * 0.5
    if tm == "up":
        td = np.array([0, -1.0, 0.15])
    elif tm in ("out", "wide"):
        td = T * 0.8 + F * 0.55 + N * 0.15
    elif tm == "side":
        td = T * 0.35 + F * 0.8 - N * 0.3
    else:   # fold across the curled fingers
        td = F * 0.75 - N * 0.65 - T * 0.35
    td = td / np.linalg.norm(td)
    out.append(Cap("skin", "finger", tb, tb + td * (9.0 if tm == "up" else 7.8), rf + 0.2, group=f"{grp}t"))
    return out


# ---------------- the model ----------------
DEFAULT = dict(body_yaw=0.0, lean=0.0, breathe=0.0, head_yaw=0.0, head_pitch=0.0, head_roll=0.0,
               arms=None, legs="none", hair_seed=3, extra=None)
REST_ARMS = {
    "L": dict(target=(-50, 158, 16), pole=(-0.3, 0.2, -1), fdir=(0.1, 0.6, 0.8), palm=(0.3, 1, 0), hand="relaxed"),     # arms relaxed down
    "R": dict(target=(50, 158, 16), pole=(0.3, 0.2, -1), fdir=(-0.1, 0.6, 0.8), palm=(-0.3, 1, 0), hand="relaxed"),
}


def build(pose):
    """the posed model: list of primitives in world space + transforms for the features."""
    P = dict(DEFAULT); P.update(pose)
    arms = dict(REST_ARMS)
    if P["arms"]:
        for k, v in P["arms"].items():
            a = dict(REST_ARMS[k]); a.update(v); arms[k] = a
    # body transform: yaw about the spine, lean (pitch) about the hips, breathing shift
    Mb = rot(P["body_yaw"], P["lean"], 0)
    hip = np.array([0.0, HIP_Y, SPINE_Z])

    def B(p):     # body space -> world
        return Mb @ (np.asarray(p, float) - hip) + hip + np.array([0, P["breathe"], 0])

    Mh = Mb @ rot(P["head_yaw"], P["head_pitch"], P["head_roll"])
    piv = B(NECK_PIVOT)

    def Hd(p):    # head local -> world
        return Mh @ (np.asarray(p, float) - NECK_PIVOT) + piv

    prims = []
    hframe = (Hd((0, 0, 0)), Mh)
    # head
    for q in _head_shell():
        prims.append(Ell(q.mat, "head", Hd(q.k["c"]), q.k["r"], R=Mh, group="head", frame=hframe) if q.kind == "ell"
                     else Cap(q.mat, "head", Hd(q.k["a"]), Hd(q.k["b"]), q.k["r"], group="head", frame=hframe))
    for sx in (-1, 1):
        prims.append(Ell("skin", "ear", Hd((sx * 19.6, 1.5, -2)), (3.2, 6.6, 4.6), R=Mh @ rot(sx * 12, 0, 0), group="ear" + str(sx), frame=hframe))
    # hair: main mass (clipped to the hairline) + curl clumps that break the silhouette
    hair_keep = _hair_keep()
    prims.append(Ell("hair", "hair", Hd((0, -8.5, -2.5)), (21.6, 24.5, 23.8), R=Mh, group="head", frame=hframe, keep=hair_keep))
    for (az, el, r) in _curls(P["hair_seed"]):
        c = np.array([math.sin(az) * math.cos(el) * 22.5, -13.5 - math.sin(el) * 19.0, -2 + math.cos(az) * math.cos(el) * 24.0])
        prims.append(Ell("hair", "hair", Hd(c), (r, r * 0.85, r), R=Mh, group="head", frame=hframe))
    # neck (body, does not turn with the head)
    prims.append(Cap("skin", "neck", B((0, 12, -4)), B((0, 44, -5)), 9.6, group="neck"))
    tframe = (B((0, 0, 0)), Mb)
    # torso: chest, belly, shoulders (shirt)
    prims.append(Ell("shirt", "torso", B((0, 84, -8)), (44, 52, 17), R=Mb, group="torso", frame=tframe))
    prims.append(Ell("shirt", "torso", B((0, 130, -8)), (35, 34, 15), R=Mb, group="torso", frame=tframe))
    prims.append(Ell("shirt", "torso", B((0, 166, -8)), (35, 36, 15), R=Mb, group="torso", frame=tframe))   # hem continues below the waist
    for sx in (-1, 1):   # gentle trapezius slope from the neck to the shoulder
        prims.append(Ell("shirt", "torso", B((sx * 24, 50, -8)), (22, 10, 15), R=Mb @ rot(0, 0, sx * 22), group="torso", frame=tframe))
    # collar: standing band round the neck + two points lying on the chest
    def collar_keep(q):          # q: local to the band centre; open V at the front
        return ~((np.abs(q[:, 0]) < 3.2 + (q[:, 1] + 4) * 0.35) & (q[:, 2] > 0))
    prims.append(Cap("collar", "collar", B((0, 35.5, -4.5)), B((0, 39.0, -4.5)), 11.3, group="collar", keep=collar_keep, kc=B((0, 37.0, -4.5)), kR=Mb))
    # clip-on mic (screen-left of the zip)
    prims.append(Ell("mic", "mic", B((-12, 60, 14.8)), (2.6, 4.2, 2.0), R=Mb, group="mic"))
    # arms
    for side in ("L", "R"):
        a = arms[side]
        S = B(SHOULDER[side])
        tgt = B(a["target"])
        E, W = ik(S, tgt, L_UPPER, L_FORE, Mb @ np.asarray(a["pole"], float))
        g = "arm" + side
        prims.append(Cap("skin", "arm", S, E, 7.6, group=g))
        prims.append(Cap("shirt", "sleeve", S + (E - S) * 0.05, S + (E - S) * 0.52, 10.2, group=g))
        prims.append(Cap("skin", "arm", E, W, 6.6, group=g))
        prims += hand_prims(side, W, Mb @ np.asarray(a["fdir"], float), Mb @ np.asarray(a["palm"], float), a["hand"], g)
    # legs (full-body renders)
    if P["legs"] != "none":
        prims += _legs(P["legs"], B, Mb)
    if P["extra"]:
        prims += P["extra"](B, Mb)
    return prims, dict(Mh=Mh, Hd=Hd, Mb=Mb, B=B, P=P)


def _hair_keep():
    def keep(q):     # q: points in hair-ellipsoid local coords (relative to its centre (0,-8.5,-2.5))
        x, y, z = q[:, 0], q[:, 1] - 8.5, q[:, 2] - 2.5
        az = np.degrees(np.abs(np.arctan2(x, z)))
        return y < np.interp(az, *HAIRLINE)
    return keep


def _curls(seed):
    rng = np.random.default_rng(seed)
    out = []
    for el in (0.95, 0.68, 0.42, 0.18):
        n = {0.95: 4, 0.68: 9, 0.42: 12, 0.18: 13}[el]
        for i in range(n):
            az = -math.pi * 0.62 + (i + 0.5) / n * math.pi * 1.24 + rng.uniform(-0.08, 0.08)
            if el < 0.3 and abs(az) > 1.2:
                continue
            out.append((az, el + rng.uniform(-0.05, 0.05), 4.0 + rng.uniform(-0.5, 0.7)))
    for i in range(9):    # back of the head
        az = math.pi * (0.62 + i * 0.09) * (1 if i % 2 else -1)
        out.append((az, 0.55 + rng.uniform(-0.15, 0.15), 4.4))
    return out


def _legs(mode, B, Mb):
    out = [Ell("trousers", "pelvis", B((0, 146, -8)), (34, 18, 17), R=Mb, group="legs")]
    for sx in (-1, 1):
        hip = np.array([sx * 17.0, 150, -6])
        if mode == "stand":
            knee, ank = hip + (sx * 2, 78, 1), hip + (sx * 3, 152, -2)
            toe = ank + (sx * 2, 6, 16)
        else:   # sit: thighs forward, shins down
            knee, ank = hip + (sx * 4, 6, 72), hip + (sx * 5, 84, 76)
            toe = ank + (sx * 2, 6, 16)
        out.append(Cap("trousers", "leg", B(hip), B(knee), 13.5, group="leg" + str(sx)))
        out.append(Cap("trousers", "leg", B(knee), B(ank), 11.0, group="leg" + str(sx)))
        out.append(Ell("shoe", "shoe", B((ank + toe) / 2 + (0, 2, 0)), (8.5, 6.0, 13.0), R=Mb, group="shoe" + str(sx)))
        out.append(Ell("sole", "shoe", B((ank + toe) / 2 + (0, 6.5, 0)), (8.8, 2.4, 13.4), R=Mb, group="shoe" + str(sx)))
    return out


# ---------------- shading ----------------
def _hair_bands(ras, mask, base_band, hframe, seed):
    """curl texture: each pixel finds its curl cell on the head sphere; centre lighter, rim darker."""
    ys, xs = np.nonzero(mask)
    if not len(ys):
        return base_band
    o, M = hframe
    q = (ras.p[ys, xs] - o) @ M          # head-local points
    az = np.arctan2(q[:, 0], q[:, 2] + 2)
    el = np.arctan2(-(q[:, 1] + 13.5), np.hypot(q[:, 0], q[:, 2] + 2))
    cs_a, cs_e = 0.26, 0.24
    ia, ie = np.floor(az / cs_a), np.floor(el / cs_e)
    best = np.full(len(ys), 9.0); bdx = np.zeros(len(ys)); bdy = np.zeros(len(ys))
    for da in (-1, 0, 1):
        for de in (-1, 0, 1):
            ca, ce = ia + da, ie + de
            h = np.sin(ca * 12.9898 + ce * 78.233 + seed) * 43758.5453
            j1, j2 = h - np.floor(h), (h * 1.7) - np.floor(h * 1.7)
            pa, pe = (ca + 0.25 + 0.5 * j1) * cs_a, (ce + 0.25 + 0.5 * j2) * cs_e
            dx, dy = (az - pa) * 22 * np.cos(el), -(el - pe) * 20
            d = np.hypot(dx, dy)
            closer = d < best
            best = np.where(closer, d, best); bdx = np.where(closer, dx, bdx); bdy = np.where(closer, dy, bdy)
    r = 3.3
    nz = np.sqrt(np.clip(1 - (best / r) ** 2, 0, 1))
    li = (-bdx / r) * 0.55 + (-bdy / r) * 0.62 + nz * 0.55       # dome lit from the upper left
    b = base_band[ys, xs].copy()
    b = np.where(best < r, np.clip(np.round(b - 0.6 + li * 1.6), 1, 4), np.maximum(b - 2, 0))
    out = base_band.copy()
    out[ys, xs] = b
    return out


def _rgba(h):
    r, g, b, a = hex2rgba(h)
    return (r, g, b, 255)


def render(pose, W, H, ox, oy, s=1.0, features=True, face=None, clip_y=None):
    """render the posed character. (ox, oy): canvas pixel of body-space (0, 0) (the head centre at rest).
    clip_y: canvas row of a desk top; body, legs and sleeves below it are cut (hidden by the desk), hands and forearms
    resting on the desk stay. Returns (PIL RGBA image, info dict)."""
    prims, X = build(pose)
    # hair clipping: wrap the hair primitive's hit to ignore points below the hairline
    ras = Raster(_wrap_keep(prims), W, H, ox, oy, s)
    idx = ras.idx
    filled = idx >= 0
    mats = np.array([p.mat for p in prims] + ["none"])
    parts = np.array([p.part for p in prims] + ["none"])
    groups = np.array([p.group for p in prims] + ["none"])
    M = mats[idx]
    PART = parts[idx]
    G = groups[idx]
    n = ras.n
    I = 0.14 + 0.86 * np.clip(n @ LIGHT, 0, 1) + 0.14 * np.clip(n @ FILL, 0, 1)
    # cast shadows on neck, collar, torso, arms from head, hair, arms and hands
    occl = [i for i, p in enumerate(prims) if p.part in ("head", "hair", "arm", "sleeve", "hand", "finger", "ear")]
    receive = filled & np.isin(PART, ["neck", "collar", "torso", "sleeve", "arm", "mic"])
    sh = ras.shadow(receive, occl)
    I = np.where(sh, I * 0.58, I)
    band = np.zeros(idx.shape, int)
    for key in ("default", "skin", "hair", "shirt"):
        th = BANDS[key]
        sel = (M == key) if key != "default" else ~np.isin(M, ["skin", "hair", "shirt"])
        band = np.where(sel, np.digitize(I, th) + 1, band)
    # hair: fade on the lower sides, curl texture elsewhere
    hframe = (X["Hd"]((0, 0, 0)), X["Mh"])
    hairm = filled & (M == "hair")
    if hairm.any():
        ys, xs = np.nonzero(hairm)
        q = (ras.p[ys, xs] - hframe[0]) @ hframe[1]
        az = np.degrees(np.abs(np.arctan2(q[:, 0], q[:, 2])))
        side = (q[:, 1] > -12.5) & (az > 48)          # short sides + back (no curls)
        Mx = M.copy()
        Mx[ys[side], xs[side]] = "fade"
        low = side & (((q[:, 1] > -5.5) & (az < 120)) | (q[:, 1] > 6.5))   # skin shows through: sides above the ear, nape
        Mx[ys[low], xs[low]] = "fadelow"
        M = Mx
        band = _hair_bands(ras, filled & (M == "hair"), band, hframe, X["P"]["hair_seed"])
    img = np.zeros((H, W, 4), np.uint8)
    for mname, rp in RAMPS.items():
        sel = filled & (M == mname)
        if not sel.any():
            continue
        cols = np.array([_rgba(c) for c in rp], np.uint8)
        img[sel] = cols[np.clip(band[sel], 0, len(rp) - 1)]
    # zip tape + metal teeth on the torso (texture in torso-local space)
    tm = filled & (PART == "torso")
    if tm.any():
        ys, xs = np.nonzero(tm)
        o, Mb = X["B"]((0, 0, 0)), X["Mb"]
        q = (ras.p[ys, xs] - o) @ Mb
        z = (np.abs(q[:, 0]) < 2.6) & (q[:, 1] > 41) & (q[:, 1] < 96) & (q[:, 2] > 0)
        img[ys[z], xs[z]] = _rgba(RAMPS["collar"][3])
        zl = z & (np.abs(q[:, 0]) < 0.8)
        img[ys[zl], xs[zl]] = _rgba("#a4a8ae")
        pull = (np.abs(q[:, 0]) < 1.8) & (q[:, 1] > 48) & (q[:, 1] < 55) & (q[:, 2] > 0)
        img[ys[pull], xs[pull]] = _rgba("#c9cdd3")
        # collar points lying on the chest either side of the zip (triangles), with a dark lower edge
        ax, ay = np.abs(q[:, 0]), q[:, 1]
        inside = (ax > 2.6) & (ay > 37) & (q[:, 2] > 0) & (ay < 39 + (16.5 - ax) * 0.95) & (ay < 38 + (ax - 1.5) * 1.7) & (ax < 16.5)
        edge = inside & ~((ay < 38 + (16.5 - ax) * 0.95) & (ay < 37 + (ax - 1.5) * 1.7))
        cb = np.clip(band[ys, xs], 1, 4)
        ccol = np.array([_rgba(c) for c in RAMPS["collar"]], np.uint8)
        img[ys[inside], xs[inside]] = ccol[cb[inside]]
        img[ys[edge], xs[edge]] = _rgba(RAMPS["collar"][0])
    # internal lines where a part passes in front of another (or between fingers)
    zz = np.where(filled, ras.z, -1e6)
    line = np.zeros(idx.shape, bool)
    fing = np.char.startswith(G.astype(str), "arm") & (PART == "finger")
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        zn = np.roll(np.roll(zz, dy, 0), dx, 1)
        gn = np.roll(np.roll(G, dy, 0), dx, 1)
        fn = np.roll(np.roll(fing, dy, 0), dx, 1)
        diff = filled & (gn != G) & (gn != "none") & (((zn - zz) > 4.0) | (fing & fn & (zn >= zz)))
        line |= diff
    for mname, rp in RAMPS.items():
        sel = line & (M == mname)
        img[sel] = _rgba(mix(rp[0], OUTLINE, 0.45))
    if clip_y is not None:
        rows = np.arange(H)[:, None] >= clip_y
        cut = rows & ~np.isin(PART, ["hand", "finger", "arm"])
        cut |= np.arange(H)[:, None] >= clip_y + 10
        img[cut] = 0
    pim = Image.fromarray(img, "RGBA").copy()
    info = dict(ras=ras, X=X, s=s)
    if features:
        draw_features(pim, info, face or {})
        emblem(pim, info)
    # outer outline (Pixel Art Studio)
    spr = Sprite(W, H)
    spr._img().paste(pim, (0, 0))
    spr.outline(OUTLINE, where="outside")
    return spr._img().copy(), info


def _wrap_keep(prims):
    for p in prims:
        if "keep" in p.k:
            keep = p.k.pop("keep")
            c = p.k.pop("kc", None) if "kc" in p.k else p.k["c"]
            R = p.k.pop("kR", None) if "kR" in p.k else p.k["R"]
            base = p.hit

            def hit(ro, rd, base=base, keep=keep, c=c, R=R):
                t, n = base(ro, rd)
                ok = np.isfinite(t)
                pts = ro + np.where(ok, t, 0)[:, None] * rd
                q = (pts - c) @ R
                bad = ok & ~keep(q)
                t = t.copy(); t[bad] = np.inf
                return t, n
            p.hit = hit
    return prims


# ---------------- facial features (pixel-art drawing at projected anchors) ----------------
def draw_features(im, info, face):
    """face: eyes (open|half|closed|wide|happy|wink_l|wink_r|narrow), look (dx, dy) px, brows (dict lift, tilt, furrow,
    raise_l, raise_r), mouth (X|A|B|C|D|E|F|smile|big|open|laugh|frown|flat|smirk|pressed|o)."""
    ras, X, s = info["ras"], info["X"], info["s"]
    px = im.load()
    W, H = im.size
    lo = s < 0.75     # low-detail features for small renders

    def put(x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < H and px[x, y][3]:
            px[x, y] = _rgba(c)

    def rect(x0, y0, x1, y1, c):
        for yy in range(int(round(y0)), int(round(y1)) + 1):
            for xx in range(int(round(x0)), int(round(x1)) + 1):
                put(xx, yy, c)

    def anchor(name):
        q, nq = ANCHOR[name]
        p = X["Hd"](q)
        nw = X["Mh"] @ nq
        x, y, _ = ras.project(p)
        return x, y, float(nw[2]), ras.visible(p, tol=4.0), float((X["Mh"] @ np.array([1.0, 0, 0]))[0])

    eyes = face.get("eyes", "open")
    look = face.get("look", (0, 0))
    yawf = math.sin(math.radians(X["P"]["head_yaw"] + X["P"]["body_yaw"]))
    for side in ("L", "R"):
        x, y, f, vis, _ = anchor("eye" + side)
        if not vis or f < 0.18:
            continue
        kind = eyes
        if eyes == "wink_l":
            kind = "closed" if side == "L" else "open"
        if eyes == "wink_r":
            kind = "closed" if side == "R" else "open"
        _eye(rect, put, x, y, f, side, kind, look, yawf, lo, s)
    br = face.get("brows", {})
    for side in ("L", "R"):
        x, y, f, vis, _ = anchor("brow" + side)
        if not vis or f < 0.15:
            continue
        lift = br.get("lift", 0) + br.get("raise_" + side.lower(), 0)
        _brow(rect, put, x, y, f, side, lift, br.get("tilt", 0), lo, s)
    for side in ("L", "R"):
        x, y, f, vis, _ = anchor("nos" + side)
        if vis and f > 0.2:
            put(x, y, mix(RAMPS["skin"][0], OUTLINE, 0.3))
    x, y, f, vis, _ = anchor("mouth")
    if vis and f > 0.12:
        _mouth(rect, put, x, y, f, face.get("mouth", "smile"), yawf, lo, s)


def _eye(rect, put, x, y, f, side, kind, look, yawf, lo, s):
    w = max(2, round((5 if lo else 9.4) * min(1.0, f + 0.08) * (s if not lo else 1)))
    h = 3 if lo else 6
    x0, y0 = round(x - w / 2), round(y - h / 2)
    outer = -1 if side == "L" else 1
    if kind in ("closed",):
        rect(x0, y0 + h // 2, x0 + w - 1, y0 + h // 2, EYE["lash"])
        put(x0 + (w - 1 if outer > 0 else 0), y0 + h // 2 - 1, EYE["lash"])
        return
    if kind == "happy":
        rect(x0 + 1, y0 + 1, x0 + w - 2, y0 + 1, EYE["lash"])
        put(x0, y0 + 2, EYE["lash"]); put(x0 + w - 1, y0 + 2, EYE["lash"])
        return
    top = {"open": 0, "wide": -1, "half": 1, "narrow": 1}.get(kind, 0)
    bot = h - 2 if kind != "narrow" else h - 2
    rect(x0, y0 + 1 + top, x0 + w - 1, y0 + bot, EYE["white"])
    iw = max(2, round(w * 0.55)) if not lo else 2
    ix = round(x - iw / 2 + look[0] * (0.6 + 0.4 * f) + yawf * 0.9)
    ix = min(max(ix, x0), x0 + w - iw)
    iy0 = y0 + 1 + top + (1 if kind == "half" else 0)
    rect(ix, max(iy0, y0), ix + iw - 1, y0 + bot + (0 if lo else 1) + round(look[1] * 0.4), EYE["iris"])
    if not lo:
        rect(ix + 1, y0 + bot, ix + iw - 2, y0 + bot, EYE["iris2"])
        put(ix + 1, iy0, EYE["glint"])
    # upper lid: thick lash line, heavier at the outer corner; lower lid soft
    rect(x0, y0 + top, x0 + w - 1, y0 + top, EYE["lash"])
    if not lo:
        put(x0 + (w if outer > 0 else -1), y0 + top + 1, EYE["lash"])
        rect(x0 + 1, y0 + h - 1, x0 + w - 2, y0 + h - 1, RAMPS["skin"][1])
    if kind == "half":
        rect(x0, y0 + 1, x0 + w - 1, y0 + 1, RAMPS["skin"][1])


def _brow(rect, put, x, y, f, side, lift, tilt, lo, s):
    w = max(3, round((6 if lo else 10.5) * min(1.0, f + 0.1)))
    t = 1 if lo else 2
    inner = 1 if side == "L" else -1          # inner end is towards the nose
    y = y - lift
    xa = round(x - w / 2)
    for i in range(w):
        xx = xa + i
        u = i / max(1, w - 1)
        u = u if inner > 0 else 1 - u         # 0 = outer end, 1 = inner end (towards the nose)
        arch = -1.3 * math.sin(u * math.pi) if not lo else 0
        yy = y + arch - tilt * (u - 0.5) * 2.2
        thick = t + (1 if (not lo and 0.2 < u < 0.9) else 0)
        rect(xx, yy, xx, yy + thick - 1, "#24180f")


def _mouth(rect, put, x, y, f, m, yawf, lo, s):
    w = max(2, round((7 if lo else 12) * min(1.0, f + 0.15)))
    if m in ("A", "pressed"):
        w = max(2, round(w * 0.7))
    x0 = round(x - w / 2 + yawf * 0.6)
    yy = round(y)
    L0, L1, L2 = LIP
    if lo:
        if m in ("C", "D", "open", "laugh", "big", "E", "o"):
            rect(x0, yy, x0 + w - 1, yy + 1, MOUTH_IN)
        else:
            rect(x0, yy, x0 + w - 1, yy, L0)
        return
    if m in ("X", "smile", "neutral"):
        rect(x0 + 1, yy, x0 + w - 2, yy, L0)
        put(x0, yy - 1, L0); put(x0 + w - 1, yy - 1, L0)
        rect(x0 + 3, yy + 2, x0 + w - 4, yy + 2, L2)
    elif m == "flat":
        rect(x0, yy, x0 + w - 1, yy, L0); rect(x0 + 3, yy + 2, x0 + w - 4, yy + 2, L2)
    elif m in ("frown",):
        rect(x0 + 1, yy, x0 + w - 2, yy, L0); put(x0, yy + 1, L0); put(x0 + w - 1, yy + 1, L0)
    elif m == "smirk":
        rect(x0 + 1, yy, x0 + w - 1, yy, L0); put(x0 + w, yy - 1, L0); put(x0, yy + 1, L1)
    elif m in ("A", "pressed"):
        rect(x0, yy, x0 + w - 1, yy, L0); rect(x0, yy - 1, x0 + w - 1, yy - 1, L1); rect(x0 + 1, yy + 1, x0 + w - 2, yy + 1, L1)
    elif m == "B":
        rect(x0 + 1, yy - 1, x0 + w - 2, yy - 1, L1); rect(x0 + 1, yy, x0 + w - 2, yy + 1, MOUTH_IN); rect(x0 + 2, yy, x0 + w - 3, yy, TEETH)
        rect(x0 + 2, yy + 2, x0 + w - 3, yy + 2, L2)
    elif m in ("C", "open"):
        rect(x0 + 1, yy - 1, x0 + w - 2, yy - 1, L1); rect(x0, yy, x0 + w - 1, yy + 2, MOUTH_IN); rect(x0 + 1, yy, x0 + w - 2, yy, TEETH)
        rect(x0 + 3, yy + 2, x0 + w - 4, yy + 2, TONGUE); rect(x0 + 1, yy + 3, x0 + w - 2, yy + 3, L2)
    elif m in ("D", "laugh"):
        rect(x0 + 1, yy - 2, x0 + w - 2, yy - 2, L1); rect(x0, yy - 1, x0 + w - 1, yy + 3, MOUTH_IN); rect(x0 + 1, yy - 1, x0 + w - 2, yy - 1, TEETH)
        rect(x0 + 2, yy + 2, x0 + w - 3, yy + 3, TONGUE); rect(x0 + 1, yy + 4, x0 + w - 2, yy + 4, L2)
        if m == "laugh":
            put(x0 - 1, yy - 2, L0); put(x0 + w, yy - 2, L0)
    elif m == "big":
        put(x0 - 1, yy - 2, L0); put(x0 + w, yy - 2, L0)
        rect(x0, yy - 1, x0 + w - 1, yy + 1, MOUTH_IN); rect(x0, yy - 1, x0 + w - 1, yy - 1, TEETH); rect(x0 + 1, yy, x0 + w - 2, yy, TEETH)
        rect(x0 + 2, yy + 2, x0 + w - 3, yy + 2, L1)
    elif m in ("E", "o"):
        ww = max(2, round(w * 0.45)); xc = round(x - ww / 2 + yawf * 0.6)
        rect(xc, yy - 2, xc + ww - 1, yy - 2, L1); rect(xc - 1, yy - 1, xc + ww, yy + 2, MOUTH_IN); rect(xc, yy + 3, xc + ww - 1, yy + 3, L2)
    elif m == "F":
        ww = max(2, round(w * 0.35)); xc = round(x - ww / 2)
        rect(xc - 1, yy - 1, xc + ww, yy - 1, L1); rect(xc, yy, xc + ww - 1, yy + 1, MOUTH_IN); rect(xc - 1, yy + 2, xc + ww, yy + 2, L2)
    else:
        rect(x0 + 1, yy, x0 + w - 2, yy, L0)


def emblem(im, info):
    """the small green crocodile-style chest emblem, drawn on the torso where it faces the camera."""
    X, ras = info["X"], info["ras"]
    q = np.array([EMBLEM_AT[0], EMBLEM_AT[1], 40.0])
    # find the chest surface along z
    p = X["B"]((EMBLEM_AT[0], EMBLEM_AT[1], 14.5))
    if not ras.visible(p, tol=6):
        return
    x, y, _ = ras.project(p)
    px = im.load()
    pat = ["...ggg.....", "gggggggggt.", "gggggggggtt", ".l..l..l..."] if info["s"] >= 0.75 else [".gg..", "ggggt"]
    cmap = {"g": EMBLEM[1], "t": EMBLEM[0], "l": EMBLEM[0]}
    for j, row in enumerate(pat):
        for i, ch in enumerate(row):
            if ch in cmap:
                xx, yy = int(x) - len(pat[0]) // 2 + i, int(y) - 1 + j
                if 0 <= xx < im.size[0] and 0 <= yy < im.size[1] and px[xx, yy][3]:
                    px[xx, yy] = _rgba(cmap[ch])
    del q
