"""Build the whole character system: every sprite, the studio, scenes, atlases, GIFs, manifests, previews, then QC.

Run:  .venv/Scripts/python.exe library/character/system/build.py            (everything)
      .venv/Scripts/python.exe library/character/system/build.py heads expressions   (some collections)
Outputs (library/character/): assets/ (1x masters, organised), output/ (atlases, GIF previews, manifests, 4x copies).
Nothing here is drawn by hand: poses come from catalog.py, the look from character.py and studio.py (SPEC.md)."""
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402
import character as C  # noqa: E402
import catalog as K  # noqa: E402
import studio  # noqa: E402
from render3d import Ell, Cap, rot  # noqa: E402
from pixelstudio import Sprite  # noqa: E402

LIB = os.path.abspath(os.path.join(HERE, ".."))
A = os.path.join(LIB, "assets")
O = os.path.join(LIB, "output")
HEAD = dict(W=96, H=96, ox=48, oy=52, s=1.0)
UPPER = dict(W=256, H=208, ox=128, oy=48, s=1.0)        # down to the desk top (hands resting on it)
FULL = dict(W=128, H=192, ox=64, oy=25, s=0.52)
DISPLAY = 4
BG = "#5d5852"                      # neutral studio-wall grey for previews and GIFs
MANIFEST = []                       # every sprite: one record (filled by save())


def path(*p):
    f = os.path.join(*p)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    return f


def save(im, rel, **meta):
    """1x master into assets/, a 4x nearest-neighbour copy into output/individual-png/, one manifest record.
    The procedural character was rejected; assets/character/ belongs to the hybrid art (hybrid/importer.py), so this
    model's character sprites go to assets/procedural/character/."""
    if rel.startswith("character/"):
        rel = "procedural/" + rel
    im.save(path(A, rel))
    flat = rel.replace("/", "__").replace("\\", "__")
    im.resize((im.width * DISPLAY, im.height * DISPLAY), Image.NEAREST).save(path(O, "individual-png", flat.replace(".png", f"@{DISPLAY}x.png")))
    a = np.array(im)
    rec = dict(file="assets/" + rel.replace("\\", "/"), width=im.width, height=im.height, transparent_background=bool(a.shape[2] == 4 and (a[..., 3] == 0).any()))
    rec.update({k: v for k, v in meta.items() if v is not None})
    MANIFEST.append(rec)
    return rec


def R(pose, face, box, clip_y=None):
    im, _ = C.render(pose, box["W"], box["H"], box["ox"], box["oy"], box["s"], face=face, clip_y=clip_y)
    return im


# ---------------- collections ----------------
def build_heads():
    out = []
    for name, group, yaw in K.HEAD_ANGLES:
        im = R(dict(head_yaw=yaw), dict(eyes="open", mouth="smile"), HEAD)
        out.append((save(im, f"character/heads/{group}/{name}.png", collection="heads", direction=name, yaw=yaw, expression="smiling", frame=0, duration_ms=None), im))
    return out


def build_expressions():
    out = []
    for ename, e in K.EXPRESSIONS.items():
        for aname, yaw in K.EXPRESSION_ANGLES:
            pose = dict(e.get("pose", {})); pose["head_yaw"] = pose.get("head_yaw", 0) + yaw
            im = R(pose, e["face"], HEAD)
            out.append((save(im, f"character/expressions/{ename}-{aname}.png", collection="expressions", direction=aname, yaw=yaw, expression=ename, frame=0), im))
    return out


def build_gestures():
    out = {}
    for facing in ("facing-left", "facing-right"):
        out[facing] = []
        for g in K.GESTURES:
            pose, face = K.gesture_pose(g, facing)
            im = R(pose, face, UPPER)
            out[facing].append((save(im, f"character/gestures/{facing}/{g}.png", collection="gestures-" + facing, direction=facing, gesture=g, frame=0), im))
    return out


def build_animations():
    out = {}
    for group, spec in K.animations().items():
        out[group] = []
        ms = spec["ms"]
        for i, (pose, face) in enumerate(spec["frames"]):
            im = R(pose, face, UPPER)
            d = ms[i] if isinstance(ms, list) else ms
            out[group].append((save(im, f"character/animations/{group}/{group}-{i + 1:02d}.png", collection="animations", animation=group, frame=i + 1, duration_ms=d, loop=spec["loop"], direction="front"), im))
    return out


def _props(names, B, Mb):
    back, front = [], []
    if "chair" in names:
        back += [Ell("prop_dark", "chair", B((0, 160, 2)), (40, 6, 34), R=Mb), Ell("prop_dark", "chair", B((0, 96, -38)), (44, 56, 8), R=Mb),
                 Cap("prop_metal", "chair", B((0, 166, -4)), B((0, 222, -4)), 4.5)]
        for k in range(5):
            a = k / 5 * 6.283 + 0.3
            end = (34 * np.sin(a), 228, -4 + 34 * np.cos(a))
            back += [Cap("prop_metal", "chair", B((0, 224, -4)), B(end), 3.2), Ell("prop_dark", "chair", B((end[0], 234, end[2])), (4.5, 4.5, 4.5))]
    # flat props are slabs (4 corners projected and filled), not ellipsoids
    if "macbook" in names:
        front += [dict(c=(0, 146, 70), u=(36, 0, 0), v=(0, 0, 24), ramp="prop_metal", band=2),
                  dict(c=(0, 122, 94), u=(36, 0, 0), v=(0, -24 * 0.98, -24 * 0.2), ramp="prop_metal", band=3, logo=True)]
    if "tablet" in names:
        front += [dict(c=(4, 134, 56), u=(22, 0, 0), v=(0, -16 * 0.64, 16 * 0.77), ramp="prop_dark", band=1, screen=True)]
    return back, front


def _render_slabs(slabs, B, box):
    spr = Sprite(box["W"], box["H"])
    s, ox, oy = box["s"], box["ox"], box["oy"]
    for sl in slabs:
        c, u, v = np.array(sl["c"], float), np.array(sl["u"], float), np.array(sl["v"], float)
        pts = [B(c + a * u + b * v) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        xy = [(p[0] * s + ox, p[1] * s + oy) for p in pts]
        ramp = C.RAMPS[sl["ramp"]]
        spr.polygon(xy, ramp[sl["band"]])
        if sl.get("screen"):
            inner = [B(c + a * u * 0.86 + b * v * 0.82) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            spr.polygon([(p[0] * s + ox, p[1] * s + oy) for p in inner], "#3d4a5a")
        spr.contour(xy, C.OUTLINE)
        if sl.get("logo"):
            m = B(c)
            studio.apple_logo(spr, int(m[0] * s + ox) - 4, int(m[1] * s + oy) - 6, ramp[4])
    return spr._img().copy()


def _render_prims(prims, box):
    from render3d import Raster, LIGHT
    ras = Raster(prims, box["W"], box["H"], box["ox"], box["oy"], box["s"])
    img = np.zeros((box["H"], box["W"], 4), np.uint8)
    filled = ras.idx >= 0
    I = 0.2 + 0.8 * np.clip(ras.n @ LIGHT, 0, 1)
    band = np.digitize(I, [0.36, 0.64, 0.9]) + 1
    mats = np.array([p.mat for p in prims] + ["none"])[ras.idx]
    for m in ("prop_dark", "prop_metal"):
        sel = filled & (mats == m)
        cols = np.array([C._rgba(c) for c in C.RAMPS[m]], np.uint8)
        img[sel] = cols[np.clip(band[sel], 0, 4)]
    spr = Sprite(box["W"], box["H"]); spr._img().paste(Image.fromarray(img, "RGBA"), (0, 0)); spr.outline(C.OUTLINE, where="outside")
    return spr._img().copy()


def build_full_body():
    out = []
    for name, p in K.FULL_BODY.items():
        pose = {k: v for k, v in p.items() if k not in ("face", "props")}
        im = R(pose, dict(dict(eyes="open"), **p.get("face", {})), FULL)
        rec = save(im, f"character/full-body/{name}.png", collection="full-body", pose=name, direction="front", frame=0, props=p.get("props", []))
        layers = {}
        if p.get("props"):
            _, X = C.build(pose)
            back, front = _props(p["props"], X["B"], X["Mb"])
            for k, prims in (("back", back), ("front", front)):
                if prims:
                    pim = _render_prims(prims, FULL) if k == "back" else _render_slabs(prims, X["B"], FULL)
                    save(pim, f"character/full-body/props/{name}-props-{k}.png", collection="full-body-props", pose=name, layer=k)
                    layers[k] = pim
        out.append((rec, im, layers))
    turn = []
    for view, yaw in K.TURNAROUND:
        im = R(dict(legs="stand", body_yaw=yaw, arms=K.STAND_ARMS), dict(eyes="open", mouth="smile"), FULL)
        turn.append((save(im, f"character/full-body/turnaround/{view}.png", collection="turnaround", direction=view, yaw=yaw, frame=0), im))
    return out, turn


def build_studio():
    b, f = studio.back().composite(1), studio.front().composite(1)
    full = Image.new("RGBA", b.size); full.alpha_composite(b); full.alpha_composite(f)
    save(b, "backgrounds/studio/studio-back.png", collection="background", layer="back (behind the character)")
    save(f, "backgrounds/studio/studio-front.png", collection="background", layer="front (in front of the character)")
    save(full, "backgrounds/studio/studio.png", collection="background", layer="both")
    save(studio.wallpaper(240, 135).composite(1), "backgrounds/desktop-wallpapers/macos-waves.png", collection="wallpaper")
    return b, f


SCENES = {
    "main-studio": ("hands-resting-on-desk", "front", dict(mouth="smile")),
    "explaining": ("explain-open-hand", "front", None),
    "coding": (None, None, None),
    "concept-explanation": ("present-palm-up", "facing-left", None),
}


def build_scenes(b, f):
    out = {}
    for name, (g, facing, face) in SCENES.items():
        if g:
            pose, fc = K.gesture_pose(g, facing)
            if face:
                fc.update(face)
        else:   # coding: turned to the MacBook, hands forward-right on the keyboard area, looking down at the screen
            arm = dict(target=(40, 146, 50), pole=(0.6, 1, -0.2), fdir=(0.1, 0.05, 1), palm=(0, 1, 0), hand="relaxed")
            pose = dict(body_yaw=22, head_yaw=16, head_pitch=9, arms={"R": arm, "L": dict(arm, target=(-22, 146, 58))})
            fc = dict(eyes="half", look=(2, 2), mouth="pressed")
        ch = R(pose, fc, dict(W=480, H=270, ox=studio.CHAR[0], oy=studio.CHAR[1], s=1.0), clip_y=studio.DESK_Y + 2)
        save(ch, f"scenes/{name}/{name}-character.png", collection="scenes", scene=name, layer="character")
        sc = Image.new("RGBA", b.size); sc.alpha_composite(b); sc.alpha_composite(ch); sc.alpha_composite(f)
        save(sc, f"scenes/{name}/{name}.png", collection="scenes", scene=name, layer="composite")
        out[name] = sc
    return out


# ---------------- atlases, GIFs, labelled sheets ----------------
def atlas(name, items, box, tags=None, durations=None):
    """Pixel Art Studio spritesheet (PNG + Aseprite JSON) + our manifest coordinates for every frame."""
    spr = Sprite(box["W"], box["H"])
    for i, (rec, im) in enumerate(items):
        if i:
            spr.add_frame(copy=False)
        spr.use(frame=i + 1)
        spr._img().paste(im, (0, 0))
        spr.set_duration(rec.get("duration_ms") or 100)
    for t, (a, b, d) in (tags or {}).items():
        spr.tag(t, a, b, d)
    png = path(O, "sprite-atlases", name + ".png")
    spr.save_spritesheet(png, layout="grid", padding=2)
    js = json.load(open(png.replace(".png", ".json")))
    for (rec, _), fr in zip(items, js["frames"]):
        rec.setdefault("atlas", []).append(dict(atlas="output/sprite-atlases/" + name + ".png", x=fr["frame"]["x"], y=fr["frame"]["y"], w=fr["frame"]["w"], h=fr["frame"]["h"]))
    return spr


def labelled(items, cols, box, label, path_out, scale=2):
    rows = (len(items) + cols - 1) // cols
    W, H = box["W"] * scale, box["H"] * scale
    sheet = Image.new("RGBA", (cols * W, rows * (H + 18)), "#1d2230")
    d = ImageDraw.Draw(sheet)
    for i, (rec, im) in enumerate(items):
        x, y = (i % cols) * W, (i // cols) * (H + 18)
        bg = Image.new("RGBA", im.size, BG); bg.alpha_composite(im)
        sheet.alpha_composite(bg.resize((W, H), Image.NEAREST), (x, y + 18))
        d.text((x + 4, y + 3), label(rec), fill="#e9e4da")
    sheet.save(path(A, "sprite-sheets", path_out))


def main(which):
    t0 = time.time()
    res = {}
    if "heads" in which: res["heads"] = build_heads()
    if "expressions" in which: res["expressions"] = build_expressions()
    if "gestures" in which: res["gestures"] = build_gestures()
    if "animations" in which: res["animations"] = build_animations()
    if "full-body" in which: res["full"], res["turn"] = build_full_body()
    if "studio" in which:
        b, f = build_studio()
        res["scenes"] = build_scenes(b, f)
    print("rendered %d sprites in %.0f s" % (len(MANIFEST), time.time() - t0))
    # atlases + labelled sheets + GIFs
    if "heads" in res:
        atlas("heads", res["heads"], HEAD); labelled(res["heads"], 10, HEAD, lambda r: r["direction"], "heads.png")
    if "expressions" in res:
        atlas("expressions", res["expressions"], HEAD)
        ordered = sorted(res["expressions"], key=lambda x: (["front", "left-3q", "right-3q"].index(x[0]["direction"]), list(K.EXPRESSIONS).index(x[0]["expression"])))
        labelled(ordered, 16, HEAD, lambda r: r["expression"][:10], "expressions.png")
    if "gestures" in res:
        for facing, items in res["gestures"].items():
            atlas("gestures-" + facing, items, UPPER); labelled(items, 5, UPPER, lambda r: r["gesture"], f"gestures-{facing}.png", scale=1)
    if "animations" in res:
        allf = []
        for group, items in res["animations"].items():
            spr = atlas("animation-" + group, items, UPPER, tags={group: (1, len(items), "forward")})
            spr.save_gif(path(O, "animation-previews", group + ".gif"), scale=2, bg=BG)
            allf += items
        labelled(allf, 8, UPPER, lambda r: f'{r["animation"]} {r["frame"]}', "animations.png", scale=1)
    if "full" in res:
        atlas("full-body", [(r, im) for r, im, _ in res["full"]], FULL); atlas("turnaround", res["turn"], FULL)
        comp = []
        for r, im, layers in res["full"]:
            c = Image.new("RGBA", im.size)
            if "back" in layers: c.alpha_composite(layers["back"])
            c.alpha_composite(im)
            if "front" in layers: c.alpha_composite(layers["front"])
            comp.append((r, c))
        labelled(comp, 10, FULL, lambda r: r["pose"][:16], "full-body.png")
        labelled(res["turn"], 6, FULL, lambda r: r["direction"], "turnaround.png")
    if "scenes" in res:
        for name, sc in res["scenes"].items():
            sc.resize((1920, 1080), Image.NEAREST).save(path(A, "previews", f"scene-{name}@4x.png"))
    # manifest
    with open(path(O, "manifests", "assets.json"), "w") as fh:
        json.dump(dict(generated=time.strftime("%Y-%m-%d %H:%M"), spec="library/character/SPEC.md", display_scale=DISPLAY,
                       canvases=dict(head=HEAD, upper_body=UPPER, full_body=FULL, studio=dict(W=480, H=270)), assets=MANIFEST), fh, indent=1)
    print("manifest: %d assets -> output/manifests/assets.json (%.0f s total)" % (len(MANIFEST), time.time() - t0))


if __name__ == "__main__":
    which = sys.argv[1:] or ["heads", "expressions", "gestures", "animations", "full-body", "studio"]
    main(which)
