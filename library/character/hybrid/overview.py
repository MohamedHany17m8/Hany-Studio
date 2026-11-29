"""Overview of the imported hybrid character (run after importer.py):

    .venv/Scripts/python.exe library/character/hybrid/overview.py

  output/previews/hybrid-overview.png   every sprite of output/manifests/hybrid.json, grouped by collection, labelled
  output/previews/hybrid-studio.png     the master and a few gestures in the warm studio (studio-back -> character ->
                                        studio-front), 1920 x 1080 (x4), to judge scale and fit in the room
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, os.path.join(LIB, "system"))
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
from studio import CHAR  # noqa: E402  (head centre of the character in the 480 x 270 studio)

BG = "#5d5852"
INK = "#efe9df"
SCALE = 2
MAX_W = 3600


def font(px):
    try:
        return ImageFont.truetype("arial.ttf", px)
    except OSError:
        return ImageFont.load_default()


def overview(man):
    f_head, f_lab = font(34), font(18)
    groups = {}
    for s in man["sprites"]:
        if s["kind"] != "overlay":
            groups.setdefault(s["collection"], []).append(s)
    blocks = []                                   # (title, [(label, image)])
    for coll, items in groups.items():
        blocks.append((coll, [(s["label"], Image.open(os.path.join(LIB, s["file"]))) for s in items]))
    # layout: each collection starts a new row band; wrap at MAX_W
    pad, lab_h, title_h = 16, 26, 52
    rows, y = [], 0
    for title, items in blocks:
        rows.append(("title", title, y)); y += title_h
        x, band_h = 0, 0
        for label, im in items:
            w, h = im.width * SCALE, im.height * SCALE
            if x + w > MAX_W and x:
                y += band_h + lab_h + pad; x, band_h = 0, 0
            rows.append(("sprite", (label, im), (x, y))); x += w + pad; band_h = max(band_h, h)
        y += band_h + lab_h + pad * 2
    W = MAX_W
    out = Image.new("RGBA", (W, y), BG)
    d = ImageDraw.Draw(out)
    for kind, what, where in rows:
        if kind == "title":
            d.text((8, where + 8), what, fill=INK, font=f_head)
        else:
            label, im = what
            x, yy = where
            out.alpha_composite(im.resize((im.width * SCALE, im.height * SCALE), Image.NEAREST), (x, yy))
            d.text((x + 4, yy + im.height * SCALE + 2), label, fill=INK, font=f_lab)
    return out


def studio(man):
    st = os.path.join(LIB, "assets", "backgrounds", "studio")
    back, front = Image.open(os.path.join(st, "studio-back.png")).convert("RGBA"), Image.open(os.path.join(st, "studio-front.png")).convert("RGBA")
    head_px = man["head_px"]
    want = ["master", "explain-open-hand", "point-up", "count-two", "think-hand-on-chin", "wave"]
    sprites = {s["label"]: s for s in man["sprites"] if s["kind"] == "upper"}
    tiles = []
    for label in [w for w in want if w in sprites]:
        s = sprites[label]
        im = Image.open(os.path.join(LIB, s["file"]))
        ax, ay = s["anchor"]                       # head centre x, neck line y (hair top + head_px)
        frame = back.copy()
        frame.alpha_composite(im, (CHAR[0] - ax, CHAR[1] + head_px // 2 - ay))
        frame.alpha_composite(front)
        tiles.append(frame)
    big = tiles[0].resize((1920, 1080), Image.NEAREST)
    sheet = Image.new("RGBA", (480 * 3, 270 * 2), BG)
    for i, t in enumerate(tiles[:6]):
        sheet.alpha_composite(t, ((i % 3) * 480, (i // 3) * 270))
    return big, sheet.resize((1920, 720), Image.NEAREST)


if __name__ == "__main__":
    man = json.load(open(os.path.join(LIB, "output", "manifests", "hybrid.json")))
    prev = os.path.join(LIB, "output", "previews")
    os.makedirs(prev, exist_ok=True)
    overview(man).save(os.path.join(prev, "hybrid-overview.png"))
    big, sheet = studio(man)
    big.save(os.path.join(prev, "hybrid-studio.png"))
    sheet.save(os.path.join(prev, "hybrid-studio-gestures.png"))
    print("output/previews/hybrid-overview.png, hybrid-studio.png, hybrid-studio-gestures.png")
