"""The educator's studio (480 x 270, x4 = 1920 x 1080), drawn with Pixel Art Studio. SPEC.md §1 / brief §3:
warm neutral light, natural wood, muted charcoal, soft greys, real plants, warm shelf light; no purple/blue lighting, no RGB.

Layers (the character goes between them):
  back()   wall, wood slat panel, shelves with warm LED strips, books, plants, the creator award (the only play symbol),
           globe lamp, iMac with a macOS-style wallpaper and the Apple logo, books, plant, office chair back
  front()  desk (top + front), broadcast mic on its desk stand, MacBook Pro lid (Apple logo), keyboard, mouse
  wallpaper(w, h)  the iMac wallpaper on its own (smooth abstract waves, natural warm colours, no logos)
Character anchor for this studio: CHAR = (x of the head centre, y of the head centre), DESK_Y = desk top."""
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, ".claude", "skills", "pixel-art-studio", "scripts"))
from pixelstudio import Sprite, ramp, mix  # noqa: E402

W, H = 480, 270
CHAR = (262, 66)
DESK_Y = 216


def _stamp_bbox(self, tmp, only):     # speed: scan only the shape's bounding box (same result)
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

WALL = ["#4a4540", "#544e48", "#5d5751", "#67615a", "#726b63"]
WOOD = ramp("#a9784f", 5, hue_shift=10, dark=0.45, light=0.35)
OAK = ramp("#c49a6c", 5, hue_shift=8, dark=0.4, light=0.4)
LEAF = ramp("#4e8a4a", 5, hue_shift=16, dark=0.5, light=0.45)
SILVER = ["#7e8288", "#a3a7ad", "#c3c6cb", "#dcdee1", "#eff0f2"]
BLACK = ["#0d0d10", "#17171b", "#222228", "#2e2e36", "#3c3c46"]
WARM = ["#ffe6b8", "#ffd391", "#f5b866", "#d99a4e"]
OUTL = "#1a1416"
APPLE = ["....#....", "...#.....", ".##.###..", "#########", "########.", "#######..", "#######..", "########.", "#########", ".#######.", "..##.##.."]


def apple_logo(s, x, y, col):
    for j, row in enumerate(APPLE):
        for i, ch in enumerate(row):
            if ch == "#":
                s.px(x + i, y + j, col)


def wallpaper(w, h):
    """macOS-style abstract waves in natural warm colours (sky to sunset hills), no logos or icons."""
    s = Sprite(w, h)
    bands = ["#f4e3c8", "#f3cfa2", "#efb07a", "#e48d55", "#c96b3f", "#9e4e33", "#6e3a2c"]
    s.rect(0, 0, w - 1, h - 1, bands[0])
    for k, col in enumerate(bands[1:], 1):
        base = h * (0.18 + 0.13 * k)
        amp = h * (0.10 - 0.008 * k)
        ph = k * 1.3
        pts = [(0, h)] + [(x, base + amp * math.sin(x / w * math.pi * 1.6 + ph) + amp * 0.4 * math.sin(x / w * math.pi * 4.1 + ph * 2)) for x in range(0, w + 1, 2)] + [(w, h)]
        s.polygon(pts, col)
    # a muted teal wave for a natural accent (no purple / no saturated blue)
    pts = [(0, h)] + [(x, h * 0.74 + h * 0.06 * math.sin(x / w * math.pi * 2.2 + 0.4)) for x in range(0, w + 1, 2)] + [(w, h)]
    s.polygon(pts, "#5b7f78")
    pts = [(0, h)] + [(x, h * 0.86 + h * 0.04 * math.sin(x / w * math.pi * 1.4 + 2.0)) for x in range(0, w + 1, 2)] + [(w, h)]
    s.polygon(pts, "#3f5d58")
    return s


def _plant(s, cx, base, w, h, seed, pot=None):
    import random
    r = random.Random(seed)
    if pot:
        px0, pw, ph, pc = pot
        s.rect(cx - pw // 2, base - ph, cx + pw // 2, base, pc[2]); s.rect(cx - pw // 2, base - ph, cx + pw // 2, base - ph + 1, pc[3])
        s.rect(cx + pw // 2 - 2, base - ph + 2, cx + pw // 2, base, pc[1])
        base = base - ph
    for i in range(int(w * h / 40)):
        a = r.uniform(-1.2, 1.2)
        d = r.uniform(0.2, 1.0)
        x = cx + math.sin(a) * w / 2 * d
        y = base - math.cos(a) * h * d
        rr = r.randint(3, 5)
        s.line(cx, base, int(x), int(y), LEAF[0])
        s.ellipse(x - rr, y - rr * 0.6, x + rr, y + rr * 0.6, LEAF[1 + (i % 2)])
        s.ellipse(x - rr + 1, y - rr * 0.6, x + rr - 2, y + rr * 0.6 - 1, LEAF[3], only=LEAF[1 + (i % 2)])


def back():
    s = Sprite(W, H)
    # wall: warm greige, lighter towards the warm shelf light on the right
    s.rect(0, 0, W - 1, H - 1, WALL[2])
    s.rect(0, 0, W - 1, 6, WALL[1])
    for x0, x1, c in ((300, 479, WALL[3]), (380, 479, WALL[4])):
        s.rect(x0, 8, x1, DESK_Y, c)
    s.dither(296, 8, 304, DESK_Y, "keep", WALL[3], mix=0.5, pattern="checker")
    s.dither(376, 8, 384, DESK_Y, "keep", WALL[4], mix=0.5, pattern="checker")
    # wood slat panel (left)
    s.rect(0, 0, 44, DESK_Y, WOOD[0])
    for x in range(1, 44, 6):
        s.rect(x, 0, x + 3, DESK_Y, WOOD[2]); s.rect(x, 0, x, DESK_Y, WOOD[3]); s.rect(x + 3, 0, x + 3, DESK_Y, WOOD[1])
    s.rect(45, 0, 45, DESK_Y, OUTL)
    # floating shelves (right) with warm LED strips and the glow they throw on the wall
    for sy in (56, 112):
        s.rect(352, sy, 479, sy + 4, WOOD[2]); s.rect(352, sy, 479, sy, WOOD[3]); s.rect(352, sy + 4, 479, sy + 4, WOOD[0])
        s.rect(354, sy + 5, 477, sy + 5, WARM[0])
        s.rect(354, sy + 6, 477, sy + 8, mix(WALL[4], WARM[1], 0.45)); s.rect(356, sy + 9, 475, sy + 12, mix(WALL[4], WARM[2], 0.22))
    books = ["#2d3a52", "#2f4a3a", "#3a3a40", "#e2d8c3", "#7a4a35", "#4a5a6a"]
    x = 356
    for i, (bw, bh) in enumerate([(5, 26), (4, 30), (6, 24), (4, 28), (5, 27)]):
        c = books[i % len(books)]
        s.rect(x, 56 - bh, x + bw - 1, 55, c); s.rect(x, 56 - bh, x, 55, mix(c, "#ffffff", 0.18)); s.rect(x + 1, 56 - bh + 4, x + bw - 2, 56 - bh + 5, mix(c, "#d8c08a", 0.5))
        x += bw + 1
    x = 440
    for i, (bw, bh) in enumerate([(5, 30), (4, 26), (6, 32), (5, 28), (4, 25), (6, 30)]):
        c = books[(i + 2) % len(books)]
        s.rect(x, 112 - bh, x + bw - 1, 111, c); s.rect(x, 112 - bh, x, 111, mix(c, "#ffffff", 0.18)); s.rect(x + 1, 112 - bh + 5, x + bw - 2, 112 - bh + 6, mix(c, "#d8c08a", 0.5))
        x += bw + 1
    # the creator award (silver plaque with a play symbol): the only YouTube-style mark in the scene
    ax, ay = 392, 16
    s.rect(ax, ay, ax + 30, ay + 39, SILVER[1]); s.rect(ax + 2, ay + 2, ax + 28, ay + 37, SILVER[3]); s.rect(ax + 2, ay + 2, ax + 28, ay + 3, SILVER[4])
    s.rect(ax + 26, ay + 4, ax + 28, ay + 37, SILVER[2])
    s.rect(ax + 8, ay + 11, ax + 22, ay + 21, "#d9312b"); s.px(ax + 8, ay + 11, SILVER[3]); s.px(ax + 22, ay + 11, SILVER[3]); s.px(ax + 8, ay + 21, SILVER[3]); s.px(ax + 22, ay + 21, SILVER[3])
    s.polygon([(ax + 13, ay + 13), (ax + 13, ay + 19), (ax + 18, ay + 16)], "#ffffff")
    s.rect(ax + 9, ay + 28, ax + 21, ay + 28, SILVER[1]); s.rect(ax + 11, ay + 31, ax + 19, ay + 31, SILVER[1])
    s.contour([(ax, ay), (ax + 30, ay), (ax + 30, ay + 39), (ax, ay + 39)], OUTL)
    # small plant on the top shelf, trailing pothos hanging down
    _plant(s, 462, 55, 22, 18, 3, pot=(0, 12, 9, ["#b8a58c", "#cdbba0", "#e4d6c0", "#f1e8d8"]))
    import random
    r = random.Random(9)
    for vine in range(4):
        x0 = 366 + vine * 7; y = 60
        for k in range(12 + vine * 3):
            y += 4; xx = x0 + int(3 * math.sin(k * 0.9 + vine))
            s.px(xx, y, LEAF[0]); s.px(xx, y + 1, LEAF[0])
            if k % 2 == 0:
                side = 1 if (k // 2) % 2 else -1
                s.ellipse(xx + side * 2 - 2, y - 1, xx + side * 2 + 2, y + 2, LEAF[2]); s.px(xx + side * 2 - 1 * side, y, LEAF[3])
    # warm globe lamp on the lower shelf
    gx, gy = 410, 98
    for rad, c in ((22, mix(WALL[4], WARM[1], 0.18)), (16, mix(WALL[4], WARM[1], 0.32))):
        s.circle(gx, gy, rad, c, fill=True)
    s.circle(gx, gy, 10, WARM[1], fill=True); s.circle(gx - 2, gy - 3, 6, WARM[0], fill=True)
    s.rect(gx - 4, gy + 9, gx + 4, 111, "#3b3430"); s.rect(gx - 4, gy + 9, gx + 4, gy + 9, "#5a504a")
    # iMac on two books (left), with the wallpaper, black bezel, silver chin and the Apple logo
    s.rect(60, 204, 176, 209, "#2f4a3a"); s.rect(60, 204, 176, 204, "#4a6a54"); s.rect(64, 210, 172, DESK_Y, "#7a4a35"); s.rect(64, 210, 172, 210, "#9a6a50")
    sx0, sy0, sx1, sy1 = 54, 40, 190, 128
    s.rect(sx0 - 3, sy0 - 3, sx1 + 3, sy1 + 3, BLACK[1])
    wp = wallpaper(sx1 - sx0 + 1, sy1 - sy0 + 1)
    s._img().alpha_composite(wp.composite(1), (sx0, sy0))
    s.rect(sx0, sy0, sx1, sy0, "#f7f0e6")       # thin menu bar
    s.rect(sx0 - 3, sy1 + 4, sx1 + 3, sy1 + 20, SILVER[2]); s.rect(sx0 - 3, sy1 + 4, sx1 + 3, sy1 + 4, SILVER[4]); s.rect(sx0 - 3, sy1 + 19, sx1 + 3, sy1 + 20, SILVER[1])
    apple_logo(s, (sx0 + sx1) // 2 - 4, sy1 + 7, "#6f7379")
    s.rect(112, sy1 + 21, 132, 203, SILVER[1]); s.rect(112, sy1 + 21, 114, 203, SILVER[3])
    s.contour([(sx0 - 4, sy0 - 4), (sx1 + 4, sy0 - 4), (sx1 + 4, sy1 + 21), (sx0 - 4, sy1 + 21)], OUTL)
    # plant in a white pot on the desk, far left
    _plant(s, 24, DESK_Y, 40, 44, 5, pot=(0, 22, 18, ["#cfccc6", "#e0ddd7", "#efede8", "#fbfaf7"]))
    # desk top (behind the character's hands, in front of the body: the character is clipped at the desk line)
    s.rect(0, DESK_Y, W - 1, DESK_Y + 13, OAK[3]); s.rect(0, DESK_Y, W - 1, DESK_Y, OAK[4])
    for x in range(8, W, 41):
        s.line(x, DESK_Y + 4 + (x % 3), x + 22, DESK_Y + 4 + (x % 3), OAK[2])
    # office chair back (behind the character): black mesh, rounded top
    cx = CHAR[0]
    s.polygon([(cx - 66, DESK_Y), (cx - 70, 150), (cx - 62, 126), (cx - 40, 118), (cx + 40, 118), (cx + 62, 126), (cx + 70, 150), (cx + 66, DESK_Y)], BLACK[1])
    s.polygon([(cx - 64, DESK_Y), (cx - 67, 152), (cx - 60, 130), (cx - 40, 122), (cx - 10, 121), (cx - 40, 150), (cx - 52, DESK_Y)], BLACK[3])
    for yy in range(126, DESK_Y, 5):
        s.line(cx - 60, yy, cx + 60, yy, BLACK[2], only=BLACK[1])
    s.contour([(cx - 66, DESK_Y), (cx - 70, 150), (cx - 62, 126), (cx - 40, 118), (cx + 40, 118), (cx + 62, 126), (cx + 70, 150), (cx + 66, DESK_Y)], OUTL, close=False)
    return s


def front():
    s = Sprite(W, H)
    # desk: light oak top + front edge
    s.rect(0, DESK_Y + 13, W - 1, H - 1, OAK[1]); s.rect(0, DESK_Y + 13, W - 1, DESK_Y + 13, OAK[0])
    s.rect(0, DESK_Y + 14, W - 1, DESK_Y + 15, OAK[2])
    s.rect(0, DESK_Y + 16, W - 1, DESK_Y + 18, OAK[0])                       # shadow under the desk lip
    for y, x0 in ((DESK_Y + 26, 30), (DESK_Y + 33, 150), (DESK_Y + 41, 70), (DESK_Y + 47, 300), (DESK_Y + 30, 380)):
        s.line(x0, y, x0 + 90, y + 1, OAK[0]); s.line(x0 + 92, y + 1, x0 + 130, y + 1, OAK[0])   # wood grain
    s.rect(0, H - 6, W - 1, H - 1, mix(OAK[0], "#2a1d14", 0.4))
    # keyboard + mouse (minimal, aluminium)
    s.rect(220, DESK_Y + 3, 304, DESK_Y + 9, SILVER[2]); s.rect(220, DESK_Y + 3, 304, DESK_Y + 3, SILVER[4])
    for kx in range(223, 302, 4):
        s.rect(kx, DESK_Y + 5, kx + 2, DESK_Y + 6, SILVER[3])
    s.rect(220, DESK_Y + 10, 304, DESK_Y + 10, OAK[0])
    s.ellipse(312, DESK_Y + 4, 322, DESK_Y + 10, SILVER[3]); s.line(317, DESK_Y + 4, 317, DESK_Y + 6, SILVER[1])
    # broadcast mic on a desk stand (black), angled up to the speaker
    s.rect(186, DESK_Y + 6, 214, DESK_Y + 9, BLACK[2]); s.rect(186, DESK_Y + 6, 214, DESK_Y + 6, BLACK[4])
    s.rect(198, 176, 202, DESK_Y + 6, BLACK[1]); s.rect(198, 176, 199, DESK_Y + 6, BLACK[3])
    s.polygon([(196, 178), (206, 170), (222, 140), (230, 146), (214, 176), (204, 184)], BLACK[1])
    s.polygon([(204, 172), (216, 148), (224, 152), (212, 176)], BLACK[3])
    for k in range(6):
        s.line(208 + k * 2, 170 - k * 4, 214 + k * 2, 174 - k * 4, BLACK[0])
    s.polygon([(198, 180), (204, 184), (200, 192), (194, 188)], BLACK[2])
    s.contour([(196, 178), (206, 170), (222, 140), (230, 146), (214, 176), (204, 184)], OUTL)
    # MacBook Pro (lid seen from behind): silver, Apple logo
    lx0, lx1, ly0, ly1 = 334, 470, 150, DESK_Y + 9
    s.polygon([(lx0 + 6, ly0), (lx1 - 6, ly0), (lx1, ly1), (lx0, ly1)], SILVER[2])
    s.polygon([(lx0 + 6, ly0), (lx1 - 6, ly0), (lx1 - 4, ly0 + 10), (lx0 + 4, ly0 + 10)], SILVER[3])
    s.line(lx0 + 6, ly0, lx1 - 6, ly0, SILVER[4])
    s.rect(lx0, ly1 + 1, lx1, ly1 + 3, SILVER[1]); s.rect(lx0 + 4, ly1 + 1, lx1 - 4, ly1 + 1, SILVER[0])
    apple_logo(s, (lx0 + lx1) // 2 - 4, (ly0 + ly1) // 2 - 6, SILVER[4])
    s.contour([(lx0 + 6, ly0), (lx1 - 6, ly0), (lx1, ly1 + 3), (lx0, ly1 + 3)], OUTL)
    # small mug-free accessory: a closed notebook + pen
    s.rect(140, DESK_Y + 5, 176, DESK_Y + 11, "#2f3a4a"); s.rect(140, DESK_Y + 5, 176, DESK_Y + 5, "#45546a"); s.line(144, DESK_Y + 3, 170, DESK_Y + 2, "#c49a3c")
    return s


def full():
    s = Sprite(W, H)
    s._img().alpha_composite(back().composite(1)); s._img().alpha_composite(front().composite(1))
    return s
