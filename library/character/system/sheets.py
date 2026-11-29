"""Presentation sheets built from the rendered assets (run after build.py):
  assets/previews/master-character.png   master reference: upper body, head turntable, palette, proportions
  assets/sprite-sheets/overview.png      the whole system on one sheet, laid out like the user's reference sheet
.venv/Scripts/python.exe library/character/system/sheets.py"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from PIL import Image, ImageDraw  # noqa: E402
import character as C  # noqa: E402

LIB = os.path.abspath(os.path.join(HERE, ".."))
man = json.load(open(os.path.join(LIB, "output", "manifests", "assets.json")))
BGC, PANEL, INK, ACC = "#151a26", "#1f2636", "#e9e4da", "#e8c37a"


def im(rel):
    return Image.open(os.path.join(LIB, rel)).convert("RGBA")


def on_bg(a, color="#5d5852"):
    b = Image.new("RGBA", a.size, color); b.alpha_composite(a); return b


def by(col, key=None):
    return [r for r in man["assets"] if r.get("collection") == col]


def panel(d, box, title):
    d.rounded_rectangle(box, 10, fill=PANEL, outline="#34405a", width=2)
    d.text((box[0] + 14, box[1] + 8), title, fill=ACC)


def master():
    W, H = 1600, 1000
    sh = Image.new("RGBA", (W, H), BGC); d = ImageDraw.Draw(sh)
    d.text((24, 16), "AI Educator - master character reference (1 px = 1 art pixel, shown at 3x / 2x)", fill=INK)
    panel(d, (16, 44, 820, 984), "Master: upper body, front (256 x 208)")
    front = [r for r in by("gestures-facing-right") if r["gesture"] == "hands-resting-on-desk"][0]
    from build import R, UPPER   # noqa
    m = R(dict(head_yaw=0, arms=None), dict(eyes="open", mouth="smile"), UPPER)
    sh.alpha_composite(on_bg(m).resize((256 * 3, 208 * 3), Image.NEAREST), (34, 76))
    del front
    panel(d, (836, 44, 1584, 420), "Head turntable (96 x 96)")
    heads = by("heads")
    for i, r in enumerate(heads):
        x, y = 852 + (i % 5) * 144, 74 + (i // 5) * 170
        sh.alpha_composite(on_bg(im(r["file"])).resize((136, 136), Image.NEAREST), (x, y))
        d.text((x, y + 140), r["direction"], fill=INK)
    panel(d, (836, 436, 1584, 984), "Palette (ramps dark -> light) and proportions")
    y = 470
    for name, rp in C.RAMPS.items():
        if name.startswith("prop"):
            continue
        d.text((852, y + 4), name, fill=INK)
        for k, c in enumerate(rp):
            d.rectangle((960 + k * 34, y, 990 + k * 34, y + 22), fill=c)
        y += 30
    notes = ["head (hair to chin) ~66 px; face 40 px wide; shoulders 92 px", "upper arm 58 px, forearm 50 px (measured on the shoulder width)",
             "key light top-left front, warm; fill from the right; 3 skin tones", "1 px outline #1c1416; depth lines where parts overlap",
             "curly top (domed curls), faded sides, dark-brown eyes with catch-light"]
    for k, n in enumerate(notes):
        d.text((852, y + 14 + k * 22), "- " + n, fill=INK)
    out = os.path.join(LIB, "assets", "previews", "master-character.png")
    sh.save(out)
    return out


def overview():
    W, H = 2400, 1560
    sh = Image.new("RGBA", (W, H), BGC); d = ImageDraw.Draw(sh)
    sc = im("assets/scenes/main-studio/main-studio.png").resize((960, 540), Image.NEAREST)
    sh.alpha_composite(sc, (16, 16))
    d.text((1000, 20), "AI Educator Character - complete sprite system", fill=INK)
    d.text((1000, 40), "one parametric model rendered to pixel art: same face, proportions and light in every frame", fill="#9aa3b5")
    panel(d, (996, 66, 2384, 556), "Head angle turntable")
    for i, r in enumerate(by("heads")):
        x, y = 1012 + (i % 5) * 272, 96 + (i // 5) * 230
        sh.alpha_composite(on_bg(im(r["file"])).resize((192, 192), Image.NEAREST), (x, y)); d.text((x, y + 196), r["direction"], fill=INK)
    panel(d, (16, 572, 2384, 960), "Expressions (16) x 3 angles")
    ex = sorted(by("expressions"), key=lambda r: ["left-3q", "front", "right-3q"].index(r["direction"]))
    for i, r in enumerate(ex):
        x, y = 32 + (i % 16) * 146, 600 + (i // 16) * 118
        sh.alpha_composite(on_bg(im(r["file"])).resize((112, 112), Image.NEAREST), (x, y))
        if i < 16:
            d.text((x, y - 12 + 112 + 2), "", fill=INK)
    for i, n in enumerate([r["expression"] for r in ex[:16]]):
        d.text((32 + i * 146, 946), n, fill=INK)
    for k, facing in enumerate(("facing-left", "facing-right")):
        y0 = 976 + k * 196
        panel(d, (16, y0, 2384, y0 + 186), "Gestures - " + facing)
        for i, r in enumerate(by("gestures-" + facing)):
            x = 32 + i * 156
            sh.alpha_composite(on_bg(im(r["file"])).crop((24, 0, 232, 166)).resize((156, 125), Image.NEAREST), (x, y0 + 28))
            d.text((x, y0 + 156), r["gesture"][:18], fill=INK)
    panel(d, (16, 1368, 1500, 1548), "Animation loops (frames)")
    x = 32
    groups = {}
    for r in by("animations"):
        groups.setdefault(r["animation"], []).append(r)
    for g, fr in groups.items():
        for r in fr[:4]:
            sh.alpha_composite(on_bg(im(r["file"])).crop((64, 0, 192, 112)).resize((44, 38), Image.NEAREST), (x, 1400)); x += 46
        d.text((x - 184, 1444), f"{g} ({len(fr)})", fill=INK); x += 8
        if x > 1300:
            break
    panel(d, (1516, 1368, 2384, 1548), "Full turnaround + body poses")
    for i, r in enumerate(by("turnaround") + by("full-body")[:3]):
        sh.alpha_composite(on_bg(im(r["file"])).resize((86, 129), Image.NEAREST), (1530 + i * 94, 1394))
    out = os.path.join(LIB, "assets", "sprite-sheets", "overview.png")
    sh.save(out)
    return out


if __name__ == "__main__":
    print(master()); print(overview())
