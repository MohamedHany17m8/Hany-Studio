"""The user's pixel-art double + studio, drawn with Pixel Art Studio (.claude/skills/pixel-art-studio/scripts/pixelstudio.py).
Source of truth for every part: edit this file and rerun, never edit the PNGs.
Run:  .venv/Scripts/python.exe library/character/art/me/build.py
Out:  parts.json (palette-indexed parts for library/character/pixel-rig.js) + previews in ./out/

Reference: the user's photos (2026-11-23): short dark textured hair, longer on top with faded sides; clean-shaven; thick
straight dark brows, heavy-lidded dark-brown eyes; straight long nose; olive skin; charcoal short-sleeve quarter-zip with a
white collar and white zip tape; a black clip-on mic left of the zip. Light from the top-left (key light), one source.
Scene grid 384x216 (shown at 5x on 1920x1080)."""
import json, os, sys, base64
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, ".claude", "skills", "pixel-art-studio", "scripts"))
from pixelstudio import Sprite, ramp, mix  # noqa: E402


# speed: the library stamps PIL shapes by scanning the whole canvas in Python; scan only the shape's bounding box
# (same result: pixels outside the bbox are transparent in the temporary image and were skipped anyway)
def _stamp_bbox(self, tmp, only):
    bb = tmp.getbbox()
    if not bb:
        return
    im = self._img(); tp = tmp.load()
    for y in range(bb[1], bb[3]):
        for x in range(bb[0], bb[2]):
            c = tp[x, y]
            if c[3] > 0:
                self._put(im, x, y, c, only)
Sprite._stamp = _stamp_bbox

OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
CX = 116            # character centre x on the scene grid
HEAD_AT = (CX - 28, 20)
TORSO_AT = (CX - 64, 76)

# ---------------- palette (ramps dark -> light, hue-shifted) ----------------
SKIN = ramp("#cf9a76", 5, hue_shift=12, dark=0.42, light=0.55)    # 0 deep shadow .. 4 highlight
HAIR = ramp("#2b2220", 4, hue_shift=10, dark=0.45, light=0.30)    # near-black brown
SHIRT = ramp("#4b4b52", 5, hue_shift=10, dark=0.50, light=0.30)   # charcoal
WHITE = ["#8f95a3", "#c4c8d0", "#eceef0", "#fbfbf8"]                # collar / zip tape
EYE = {"white": "#e9e2da", "iris": "#2a1a14", "lid": "#3a2420", "lash": "#1c1210"}
LIP = ["#7c3f3a", "#a5584e", "#bd7363"]
MOUTH_IN = "#3a1418"; TEETH = "#f1ece4"; TONGUE = "#b4504e"
OUTL = "#1e1418"     # outline / deepest shared shade
MIC = ["#141418", "#2c2c33", "#4a4a55"]; LED = "#46e07a"


def head_base():
    """Head without eyes/brows/mouth (those are swappable parts). 56x72 canvas."""
    s = Sprite(56, 72)
    c = 28
    # ears (behind the face)
    for ex in (9, 47):
        s.ellipse(ex - 3, 37, ex + 3, 48, SKIN[1])
        s.ellipse(ex - 2, 38, ex + 1 if ex < c else ex + 2, 46, SKIN[2], only="opaque")
        s.line(ex - (1 if ex < c else -1), 40, ex - (1 if ex < c else -1), 44, SKIN[0])
    # skull + jaw silhouette (darkest first)
    s.ellipse(10, 10, 46, 56, SKIN[1])
    s.polygon([(10, 38), (12, 52), (17, 60), (23, 64), (33, 64), (39, 60), (44, 52), (46, 38)], SKIN[1])
    # mid tone shifted to the light (top-left)
    s.ellipse(10, 9, 43, 54, SKIN[2], only="opaque")
    s.polygon([(10, 38), (12, 51), (17, 58), (23, 62), (31, 62), (37, 58), (41, 50), (43, 38)], SKIN[2], only="opaque")
    # highlight planes: forehead, left cheek, nose bridge
    s.polygon([(17, 24), (22, 22), (30, 22), (33, 25), (30, 29), (22, 30), (18, 28)], SKIN[3], only="opaque")   # forehead plane
    s.line(15, 44, 18, 43, SKIN[3]); s.line(15, 45, 16, 45, SKIN[3])   # cheekbone catch-light
    s.rect(26, 39, 27, 45, SKIN[3], only="opaque"); s.px(27, 38, SKIN[3])
    s.px(26, 47, SKIN[4]); s.px(27, 47, SKIN[4]); s.px(18, 20, SKIN[4]); s.px(19, 20, SKIN[4]); s.px(20, 21, SKIN[4])
    # nose: shadow side (right), nostrils, tip
    s.line(29, 36, 30, 46, SKIN[1]); s.line(30, 46, 31, 48, SKIN[1])
    s.rect(24, 49, 32, 49, SKIN[1]); s.px(25, 49, SKIN[0]); s.px(31, 49, SKIN[0]); s.px(24, 48, SKIN[1])
    s.px(27, 50, SKIN[1]); s.px(28, 50, SKIN[1])
    # eye sockets (soft shade under the brow, both sides; deeper on the shadow side)
    s.rect(15, 35, 23, 35, SKIN[1], only="opaque"); s.rect(33, 35, 41, 35, SKIN[1], only="opaque")
    s.rect(34, 36, 41, 36, SKIN[1], only="opaque")
    # under-eye
    s.rect(17, 42, 22, 42, SKIN[2]); s.rect(34, 42, 39, 42, SKIN[1])
    # philtrum + chin shadow + jaw shadow (right side)
    s.px(27, 51, SKIN[1]); s.px(28, 51, SKIN[1])
    s.rect(24, 60, 32, 60, SKIN[1], only="opaque"); s.rect(22, 61, 34, 62, SKIN[1], only="opaque")
    s.line(41, 44, 38, 57, SKIN[1]); s.line(42, 44, 39, 57, SKIN[1])
    s.rect(26, 58, 29, 58, SKIN[3], only="opaque")   # chin highlight
    # selout
    s.outline(SKIN[0], where="inside")
    # hair -------------------------------------------------------------------
    s.layer("hair")
    # top volume (darkest silhouette)
    s.polygon([(9, 30), (8, 19), (10, 10), (16, 3), (25, 0), (35, 1), (43, 5), (47, 13), (48, 24), (47, 31),
               (44, 28), (43, 23), (39, 22), (33, 23), (26, 22), (19, 22), (14, 24), (12, 29)], HAIR[0])
    s.polygon([(10, 21), (12, 11), (18, 5), (26, 2), (35, 3), (42, 8), (45, 16), (44, 22), (38, 20), (30, 21), (20, 20), (14, 23)], HAIR[1], only="opaque")
    # tufts breaking the silhouette (short textured crop): small bumps along the top edge
    for x, y, r in [(13, 9, 3), (18, 4, 3), (24, 1, 3), (30, 1, 3), (36, 3, 3), (41, 6, 3), (45, 11, 2), (10, 15, 2)]:
        s.circle(x, y, r, HAIR[0], fill=True)
        s.line(x - r + 1, y - 1, x, y - r + 1, HAIR[1])
    # strands catching the key light (top-left), short curved clusters
    for x0, y0, x1, y1 in [(15, 12, 20, 9), (19, 11, 25, 8), (24, 10, 30, 7), (29, 9, 34, 8), (14, 16, 18, 14),
                           (20, 15, 26, 12), (27, 14, 32, 12), (34, 12, 38, 11), (17, 19, 22, 17), (24, 18, 29, 16)]:
        s.line(x0, y0, x1, y1, HAIR[2], only="opaque")
    for x0, y0, x1, y1 in [(17, 7, 22, 4), (23, 6, 29, 3), (30, 5, 35, 4), (36, 7, 40, 7)]:
        s.line(x0, y0, x1, y1, HAIR[2], only="opaque")
    for x0, y0, x1, y1 in [(12, 20, 15, 17), (38, 15, 42, 14), (36, 19, 40, 18), (31, 18, 35, 17)]:
        s.line(x0, y0, x1, y1, HAIR[2], only="opaque")
    for x, y in [(21, 9), (27, 8), (32, 10), (18, 13), (24, 13), (30, 15), (20, 5), (26, 4), (16, 8), (23, 2), (29, 1)]:
        s.px(x, y, HAIR[3])
    # front fringe texture: little points dropping onto the forehead
    for x, y in [(16, 23), (20, 22), (25, 23), (30, 22), (35, 22), (39, 23)]:
        s.px(x, y, HAIR[0])
    # faded sides: short hair over skin, temple to ear (mixed tone)
    FADE = [mix(HAIR[0], SKIN[1], 0.35), mix(HAIR[1], SKIN[1], 0.55)]
    for side in (0, 1):
        xs = range(9, 13) if side == 0 else range(44, 48)
        for x in xs:
            for y in range(24, 37):
                d = (y - 24) / 13
                col = FADE[0] if d < 0.45 else FADE[1]
                if d < 0.85:
                    s.px(x, y, col)
    s.outline(OUTL, where="inside")
    s.use(layer="hair")
    # whole-head outer outline on its own layer below everything
    s.layer("outline")
    return s


def flatten_outline(s):
    """Outer dark outline around head + hair (outside, on the composite)."""
    im = s.composite(1)
    t = Sprite(s.w, s.h)
    t._img().paste(im, (0, 0))
    t.outline(OUTL, where="outside")
    return t


def torso():
    s = Sprite(128, 140)
    c = 64
    # neck
    s.rect(c - 10, 0, c + 10, 36, SKIN[1])
    s.rect(c - 10, 0, c + 3, 36, SKIN[2], only="opaque")
    s.rect(c - 10, 4, c + 10, 13, SKIN[1], only="opaque")             # shadow cast by the jaw
    s.line(c - 1, 18, c + 1, 26, SKIN[1])                             # throat line
    # shirt body (darkest silhouette): shoulders slope down to the frame bottom
    body = [(10, 139), (9, 70), (12, 48), (20, 37), (36, 30), (c - 12, 26), (c + 12, 26), (92, 30), (108, 37), (116, 48), (119, 70), (118, 139)]
    s.polygon(body, SHIRT[0])
    s.polygon([(11, 139), (10, 70), (13, 49), (21, 39), (37, 32), (c - 12, 28), (c + 10, 28), (90, 32), (104, 39), (110, 49), (112, 70), (111, 139)], SHIRT[2], only="opaque")
    s.polygon([(11, 80), (13, 52), (21, 41), (36, 34), (48, 32), (40, 46), (28, 62), (20, 90), (17, 139), (11, 139)], SHIRT[3], only="opaque")   # lit left shoulder
    s.polygon([(13, 56), (19, 44), (30, 37), (24, 48), (17, 62)], SHIRT[4], only="opaque")                                                       # shoulder top catch-light
    # fabric folds (follow gravity), shadow side
    for pts in [[(88, 52), (93, 74), (94, 100)], [(100, 56), (104, 92)], [(34, 74), (37, 104)], [(80, 84), (82, 124)]]:
        s.contour(pts, SHIRT[1], close=False)
    # shoulder seams (short sleeves start here)
    s.line(20, 38, 14, 52, SHIRT[1]); s.line(108, 38, 114, 52, SHIRT[1])
    s.outline(OUTL, where="inside")
    # collar (white, stands up around the neck, two points)
    s.polygon([(c - 22, 29), (c - 14, 19), (c - 10, 21), (c - 2, 41), (c - 8, 45), (c - 26, 37)], WHITE[2])
    s.polygon([(c + 22, 29), (c + 14, 19), (c + 10, 21), (c + 2, 41), (c + 8, 45), (c + 26, 37)], WHITE[1])
    s.line(c - 14, 20, c - 3, 40, WHITE[3]); s.line(c - 25, 36, c - 9, 44, WHITE[1])
    s.line(c + 14, 20, c + 3, 40, WHITE[2]); s.line(c + 25, 36, c + 9, 44, WHITE[0])
    for pts in [[(c - 22, 29), (c - 14, 19), (c - 10, 21), (c - 2, 41), (c - 8, 45), (c - 26, 37)],
                [(c + 22, 29), (c + 14, 19), (c + 10, 21), (c + 2, 41), (c + 8, 45), (c + 26, 37)]]:
        s.contour(pts, OUTL)
    # zip: white tape from the collar down, metal pull
    s.rect(c - 2, 41, c + 2, 85, WHITE[2]); s.rect(c + 1, 41, c + 2, 85, WHITE[1]); s.line(c, 42, c, 85, WHITE[0])
    for y in range(43, 85, 2):
        s.px(c, y, "#9aa0ab")
    s.rect(c - 3, 86, c + 3, 87, WHITE[1]); s.contour([(c - 3, 40), (c - 3, 88), (c + 3, 88), (c + 3, 40)], OUTL, close=False)
    s.rect(c - 1, 47, c + 1, 53, "#c9ced6"); s.px(c, 48, "#f4f6f8"); s.rect(c - 1, 54, c + 1, 54, OUTL)
    # clip-on mic (screen left of the zip), green LED
    mx = c - 13
    s.rect(mx, 51, mx + 4, 60, MIC[1]); s.rect(mx, 51, mx + 1, 60, MIC[2]); s.contour([(mx - 1, 50), (mx + 5, 50), (mx + 5, 61), (mx - 1, 61)], OUTL)
    s.px(mx + 2, 53, MIC[0]); s.px(mx + 3, 57, LED); s.px(mx + 2, 57, mix(LED, MIC[1], 0.5))
    # small chest emblem (generic, no brand): a 4x2 green mark
    s.rect(c + 20, 70, c + 24, 71, "#3f7a4e"); s.px(c + 25, 70, "#3f7a4e"); s.px(c + 21, 69, "#5fa06a")
    return s


def eyes(kind="open", look=0):
    """Both eyes on a 56x72 head canvas (same coords as head_base). kind: open | half | closed."""
    s = Sprite(56, 72)
    for x0 in (16, 33):
        if kind == "closed":
            s.line(x0, 39, x0 + 6, 39, EYE["lash"]); s.px(x0 + 1, 40, SKIN[1]); s.px(x0 + 5, 40, SKIN[1])
            continue
        top = 38 if kind == "open" else 39
        s.rect(x0, top, x0 + 6, 40, EYE["white"])
        ix = x0 + 2 + look
        s.rect(ix, top, ix + 2, 40, EYE["iris"]); s.px(ix, top, "#5a3a2c")
        s.px(ix + 2, top, "#4a2e22") if kind == "open" else None
        # heavy upper lid (thick line, the user's sleepy-cool look) + crease
        s.line(x0 - 1, top - 1, x0 + 7, top - 1, EYE["lash"]); s.px(x0 + 7, top, EYE["lash"])
        s.line(x0, top - 2, x0 + 6, top - 2, SKIN[1])
        if kind == "half":
            s.rect(x0, 39, x0 + 6, 39, EYE["lid"]); s.rect(ix, 40, ix + 2, 40, EYE["iris"])
        s.px(ix + 1, top + (1 if kind == "open" else 1), "#ffffff") if kind == "open" else None
        s.px(x0, 41, SKIN[1]); s.px(x0 + 6, 41, SKIN[1])
    return s


def brows(lift=0, frown=0):
    s = Sprite(56, 72)
    y = 33 - lift
    # thick straight brows, slightly lower at the inner end; outer tail thins
    s.rect(15, y, 23, y + 1, HAIR[0]); s.px(14, y + 1, HAIR[0]); s.px(24, y + 1 + frown, HAIR[0]); s.rect(16, y - 1, 21, y - 1, HAIR[1])
    s.rect(33, y, 41, y + 1, HAIR[0]); s.px(42, y + 1, HAIR[0]); s.px(32, y + 1 + frown, HAIR[0]); s.rect(35, y - 1, 40, y - 1, HAIR[1])
    if frown:
        s.px(23, y + 2, HAIR[0]); s.px(33, y + 2, HAIR[0])
    return s


MOUTHS = "XABCDEF"


def mouth(shape):
    """Mouth shapes on the head canvas. X rest, A m/b/p, B small, C open, D wide, E o, F u/w."""
    s = Sprite(56, 72)
    cx, y = 28, 55
    if shape == "X":       # relaxed, closed, slight downturn (the user's neutral)
        s.line(cx - 5, y, cx + 4, y, LIP[0]); s.px(cx - 6, y + 1, LIP[0]); s.rect(cx - 3, y + 1, cx + 2, y + 1, LIP[2]); s.px(cx + 5, y + 1, LIP[0])
    elif shape == "A":     # lips pressed
        s.line(cx - 5, y, cx + 4, y, LIP[0]); s.rect(cx - 4, y - 1, cx + 3, y - 1, LIP[1]); s.rect(cx - 3, y + 1, cx + 2, y + 1, LIP[1])
    elif shape == "B":     # slightly open, teeth
        s.rect(cx - 4, y - 1, cx + 3, y - 1, LIP[1]); s.rect(cx - 4, y, cx + 3, y + 1, MOUTH_IN); s.rect(cx - 3, y, cx + 2, y, TEETH)
        s.rect(cx - 3, y + 2, cx + 2, y + 2, LIP[2]); s.px(cx - 5, y, LIP[0]); s.px(cx + 4, y, LIP[0])
    elif shape == "C":     # open
        s.rect(cx - 4, y - 1, cx + 3, y - 1, LIP[1]); s.rect(cx - 5, y, cx + 4, y + 2, MOUTH_IN); s.rect(cx - 4, y, cx + 3, y, TEETH)
        s.rect(cx - 2, y + 2, cx + 1, y + 2, TONGUE); s.rect(cx - 4, y + 3, cx + 3, y + 3, LIP[2])
    elif shape == "D":     # wide open
        s.rect(cx - 4, y - 2, cx + 3, y - 2, LIP[1]); s.rect(cx - 5, y - 1, cx + 4, y + 3, MOUTH_IN); s.rect(cx - 4, y - 1, cx + 3, y - 1, TEETH)
        s.rect(cx - 3, y + 2, cx + 2, y + 3, TONGUE); s.rect(cx - 4, y + 4, cx + 3, y + 4, LIP[2]); s.px(cx - 6, y, LIP[0]); s.px(cx + 5, y, LIP[0])
    elif shape == "E":     # o
        s.rect(cx - 2, y - 2, cx + 1, y - 2, LIP[1]); s.rect(cx - 3, y - 1, cx + 2, y + 2, MOUTH_IN); s.px(cx - 3, y - 1, LIP[1]); s.px(cx + 2, y - 1, LIP[1])
        s.rect(cx - 2, y + 3, cx + 1, y + 3, LIP[2]); s.px(cx - 3, y + 2, LIP[1]); s.px(cx + 2, y + 2, LIP[1])
    elif shape == "F":     # u / w: pucker
        s.rect(cx - 2, y - 1, cx + 1, y - 1, LIP[1]); s.rect(cx - 1, y, cx, y + 1, MOUTH_IN); s.px(cx - 2, y, LIP[1]); s.px(cx + 1, y, LIP[1]); s.rect(cx - 2, y + 2, cx + 1, y + 2, LIP[2])
    return s


# ---------------- preview: compose the portrait like the rig does ----------------
def compose_preview(path, eye="open", look=0, m="C", lift=0, bg="#33384a"):
    from PIL import Image
    W, H = 200, 216
    canvas = Image.new("RGBA", (W, H), bg)
    ox = 100 - CX
    t = torso(); canvas.alpha_composite(t.composite(1), (TORSO_AT[0] + ox, TORSO_AT[1]))
    hb = head_base(); ho = flatten_outline(hb)
    for part in (ho, hb):
        canvas.alpha_composite(part.composite(1), (HEAD_AT[0] + ox, HEAD_AT[1]))
    for part in (eyes(eye, look), brows(lift), mouth(m)):
        canvas.alpha_composite(part.composite(1), (HEAD_AT[0] + ox, HEAD_AT[1]))
    canvas.resize((W * 4, H * 4), Image.NEAREST).save(path)


if __name__ == "__main__":
    compose_preview(os.path.join(OUT, "portrait.png"))
    from PIL import Image
    row = Image.new("RGBA", (7 * 60, 40), "#33384a")
    for i, m in enumerate(MOUTHS):
        hb = head_base().composite(1); mo = mouth(m).composite(1); ey = eyes("open").composite(1); br = brows().composite(1)
        img = Image.new("RGBA", (56, 72)); img.alpha_composite(hb); img.alpha_composite(ey); img.alpha_composite(br); img.alpha_composite(mo)
        row.alpha_composite(img.crop((8, 30, 48, 70)), (i * 60, 0))
    row.resize((row.width * 6, row.height * 6), Image.NEAREST).save(os.path.join(OUT, "mouths.png"))
    print("previews in", OUT)


# ---------------- hands (screen-right hand; the left one is mirrored). anchor = wrist point ----------------
def hand(kind):
    """kind: open (palm to camera, fingers up) | one (index up) | fist | point (index to the right)."""
    S0, S1, S2, S3 = SKIN[0], SKIN[1], SKIN[2], SKIN[3]
    if kind == "point":
        s = Sprite(22, 14)
        s.rect(1, 3, 9, 11, S1); s.rect(1, 3, 8, 9, S2, only="opaque")                  # fist
        s.rect(9, 4, 19, 6, S1); s.rect(9, 4, 18, 5, S2, only="opaque"); s.px(18, 4, S3)  # index finger
        s.rect(9, 7, 11, 10, S1); s.line(3, 6, 8, 6, S1); s.line(3, 9, 8, 9, S1)          # curled fingers
        s.line(2, 3, 6, 3, S3); s.px(5, 11, S0)
        s.outline(OUTL, where="outside")
        return s, (1, 8)
    s = Sprite(18, 23)
    if kind == "open":
        s.rect(4, 9, 13, 18, S1); s.rect(4, 9, 12, 16, S2, only="opaque")                # palm
        for fx, top in ((4, 2), (6, 1), (9, 1), (11, 3)):                                  # fingers
            s.rect(fx, top, fx + 1, 9, S2); s.px(fx, top, S3)
        s.line(8, 2, 8, 9, S1); s.line(6, 9, 6, 9, S1); s.line(10, 3, 10, 9, S1)          # finger gaps (shade)
        s.rect(13, 4, 13, 9, S1)
        s.polygon([(1, 12), (2, 9), (4, 11), (4, 15)], S2); s.line(1, 12, 3, 15, S1)     # thumb (inner side)
        s.line(5, 13, 10, 12, S1); s.px(8, 15, S1)                                         # palm lines
        s.rect(5, 19, 12, 21, S1)                                                          # wrist
    elif kind == "one":
        s.rect(3, 9, 13, 18, S1); s.rect(3, 9, 12, 16, S2, only="opaque")                 # fist
        s.rect(6, 0, 7, 9, S2); s.px(6, 0, S3); s.line(8, 1, 8, 9, S1)                     # index up
        for kx in (3, 9, 11):
            s.rect(kx, 8, kx + 1, 9, S2)
        s.line(4, 11, 12, 11, S1); s.line(4, 14, 12, 14, S1)                              # finger folds
        s.polygon([(1, 13), (3, 10), (5, 13), (4, 16)], S2)                                # thumb across
        s.rect(5, 19, 12, 21, S1)
    else:  # fist
        s.rect(3, 8, 13, 18, S1); s.rect(3, 8, 12, 16, S2, only="opaque")
        for kx in (3, 6, 9, 11):
            s.rect(kx, 7, kx + 1, 8, S2); s.px(kx, 7, S3)
        s.line(4, 11, 12, 11, S1); s.line(4, 14, 12, 14, S1)
        s.polygon([(1, 12), (3, 9), (6, 12), (4, 15)], S2)
        s.rect(5, 19, 12, 21, S1)
    s.outline(OUTL, where="outside")
    return s, (8, 20)


# ---------------- export: palette-indexed parts for the browser rig (library/character/pixel-rig.js) ----------------
def export():
    from PIL import Image
    import studio
    parts, palette, index = {}, [], {}

    def add(name, img, at, anchor=None):
        img = img.convert("RGBA")
        bb = img.getbbox()
        if not bb:
            return
        crop = img.crop(bb)
        w, h = crop.size
        data = bytearray()
        for (r, g, b, a) in crop.getdata():
            if a < 128:
                data.append(0); continue
            key = "#%02x%02x%02x" % (r, g, b)
            if key not in index:
                palette.append(key); index[key] = len(palette)
            data.append(index[key])
        parts[name] = {"x": at[0] + bb[0], "y": at[1] + bb[1], "w": w, "h": h, "d": base64.b64encode(bytes(data)).decode()}
        if anchor:
            parts[name]["ax"] = anchor[0] - bb[0]; parts[name]["ay"] = anchor[1] - bb[1]

    add("bg", studio.background().composite(1), (0, 0))
    for f in range(4):
        add("fan%d" % f, studio.pc_fans(f).composite(1), (0, 0))
    add("desk", studio.desk_front().composite(1), (0, 0))
    add("torso", torso().composite(1), TORSO_AT)
    hb = head_base(); ho = flatten_outline(hb)
    head = Image.new("RGBA", (56, 72)); head.alpha_composite(ho.composite(1)); head.alpha_composite(hb.composite(1))
    add("head", head, HEAD_AT)
    for k in ("open", "half", "closed"):
        for lk in ((-1, 0, 1) if k == "open" else (0,)):
            add("eyes-%s%s" % (k, "" if lk == 0 else ("-l" if lk < 0 else "-r")), eyes(k, lk).composite(1), HEAD_AT)
    for name, lift, frown in (("0", 0, 0), ("1", 1, 0), ("2", 2, 0), ("f", 0, 1)):
        add("brows-" + name, brows(lift, frown).composite(1), HEAD_AT)
    for m in MOUTHS:
        add("mouth-" + m, mouth(m).composite(1), HEAD_AT)
    for k in ("open", "one", "fist", "point"):
        sp, anc = hand(k)
        im = sp.composite(1)
        add("hand-%s-R" % k, im, (0, 0), anc)
        add("hand-%s-L" % k, im.transpose(Image.FLIP_LEFT_RIGHT), (0, 0), (im.width - 1 - anc[0], anc[1]))
    out = {"grid": [studio.W, studio.H], "palette": palette, "parts": parts,
           "head": {"x": HEAD_AT[0], "y": HEAD_AT[1]}, "torso": {"x": TORSO_AT[0], "y": TORSO_AT[1]},
           "shoulders": {"L": [TORSO_AT[0] + 25, TORSO_AT[1] + 48], "R": [TORSO_AT[0] + 103, TORSO_AT[1] + 48]},
           "board": list(studio.BOARD), "deskY": studio.DESK_Y,
           "arm": {"skin": SKIN, "shirt": SHIRT, "outline": OUTL}}
    path = os.path.join(HERE, "..", "..", "looks", "me.parts.json")
    with open(path, "w") as f:
        json.dump(out, f, separators=(",", ":"))
    scene = Image.new("RGBA", (studio.W, studio.H))

    def put(n):
        p = parts[n]; raw = base64.b64decode(p["d"])
        im = Image.new("RGBA", (p["w"], p["h"]))
        im.putdata([(0, 0, 0, 0) if v == 0 else tuple(int(palette[v - 1][i:i + 2], 16) for i in (1, 3, 5)) + (255,) for v in raw])
        scene.alpha_composite(im, (p["x"], p["y"]))
    for n in ("bg", "fan0", "torso", "head", "eyes-open", "brows-0", "mouth-X", "desk"):
        put(n)
    scene.resize((studio.W * 4, studio.H * 4), Image.NEAREST).save(os.path.join(OUT, "scene.png"))
    print("parts.json: %d parts, %d colours, %d KB" % (len(parts), len(palette), os.path.getsize(path) // 1024))


if __name__ == "__main__" and "--export" in sys.argv:
    export()
