"""Measure the EDITING PLAN of a long-form reference (the "editing mind" behind it), frame by frame:

  .venv/Scripts/python.exe scripts/measure-edit.py references/<name> [--fps 10]

Reads <ref>/source.mp4 (+ transcript.json when present) and writes <ref>/edit.json:
  - state per frame: "speaker" (the camera fills the frame), "window" (speaker in a window over a graphic), "graphic" (a
    full-screen graphic scene). Measured from the share of bright pixels (the speaker's room is light, graphic scenes are
    near-black).
  - zoom per frame while the speaker is full, by matching the static room (the person masked out: the left 28% and the
    upper right) against a base-framing frame scaled about the zoom anchor (screen 960, 104), scales 0.96-1.42 (--zoom fit,
    the default; validated on references/longform-1 0:10-0:30). --zoom neon: the old estimate, the width of the brightest
    object in the upper frame; it saturates when that object is cut by the frame edge.
  - segments: speaker stretches and graphic scenes with their lengths; camera events: punch-ins (zoom up >= 4% in <= 1.2 s),
    zoom-outs, slow drifts; for each, the words being said (transcript).
  - stats: the share of time per state, scene and stretch lengths, how long the speaker talks between graphics, punch-ins per
    minute, where they land (sentence start, number, key word).
The measured plan is summarised by hand in the reference's analysis.md and in brand/longform-edit-plan.md.
Limits: the zoom needs a bright fixed object in the speaker's room (it reports "no anchor" otherwise); overlays drawn over the
speaker (chips, name tags) are not detected here (they are timed from frames, see analysis.md)."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts", "lib"))


def ffmpeg():
    out = subprocess.run(["node", "-e", "const t=require('./scripts/lib/tools.js');const f=t.found;console.log(typeof f==='function'?f('ffmpeg'):f.ffmpeg)"],
                         cwd=ROOT, capture_output=True, text=True).stdout.strip()
    return out or "ffmpeg"


def frames(src, fps, w=480, h=270):
    p = subprocess.Popen([ffmpeg(), "-v", "error", "-i", src, "-vf", f"fps={fps},scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         stdout=subprocess.PIPE)
    n = w * h * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)


def zoom_fit(gray_frames, base, step_idx):
    """scale of each frame (or None) against base, about the anchor; gray frames at 320x180"""
    H, W = base.shape
    ys, xs = np.mgrid[0:H, 0:W]
    ax, ay = 960 / 6, 104 / 6
    mask = (xs < W * 0.28) | ((xs > W * 0.62) & (ys < H * 0.42))
    cands, warped = [], []
    for s in np.arange(0.96, 1.42, 0.01):
        for dx in (-6, -3, 0, 3, 6):
            for dy in (-6, -3, 0, 3, 6):
                sx = ax + (xs - ax - dx) / s; sy = ay + (ys - ay - dy) / s
                ok = (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
                warped.append((base[np.clip(sy.astype(int), 0, H - 1), np.clip(sx.astype(int), 0, W - 1)], mask & ok)); cands.append(s)
    out = {}
    for i, f in gray_frames:
        best = None
        for s, (b, m) in zip(cands, warped):
            if m.sum() < 500: continue
            e = np.median(np.abs((b[m] - b[m].mean()) - (f[m] - f[m].mean())))
            if best is None or e < best[0]: best = (e, s)
        out[i] = round(float(best[1]), 3) if best and best[0] < 14 else None
    return out


def words_at(W, t0, t1):
    return " ".join(x["w"] for x in W if t0 <= x["s"] < t1)


def main():
    ref = sys.argv[1]
    fps = float(sys.argv[sys.argv.index("--fps") + 1]) if "--fps" in sys.argv else 10.0
    src = os.path.join(ref, "source.mp4")
    W = json.load(open(os.path.join(ref, "transcript.json"), encoding="utf-8"))["words"] if os.path.exists(os.path.join(ref, "transcript.json")) else []
    mode = sys.argv[sys.argv.index("--zoom") + 1] if "--zoom" in sys.argv else "fit"
    zstep = max(1, int(fps / float(sys.argv[sys.argv.index("--zoom-fps") + 1]))) if "--zoom-fps" in sys.argv else max(1, int(fps / 2))
    state, width, grays = [], [], []
    for a in frames(src, fps):
        lum = a.mean(-1)
        bright = (lum > 95).mean()
        st = "speaker" if bright > 0.30 else ("graphic" if bright < 0.04 else "window")
        state.append(st)
        if st == "speaker":
            m = a.min(-1) > 238
            m[int(a.shape[0] * 0.42):] = False                 # upper part of the frame
            ys, xs = np.nonzero(m)
            width.append(float(np.percentile(xs, 99) - np.percentile(xs, 1)) if len(xs) > 40 else None)
            if mode == "fit" and len(state) % zstep == 1 % zstep:
                g = np.asarray(Image.fromarray(a).convert("L").resize((320, 180)), dtype=np.float32); grays.append((len(state) - 1, g))
        else:
            width.append(None)
    n = len(state)
    T = [i / fps for i in range(n)]
    ws = [w for w in width if w]
    base = float(np.percentile(ws, 20)) if ws else None             # the base framing = the widest-angle common width
    zoom = [round(w / base, 3) if (w and base) else None for w in width]
    if mode == "fit" and grays:
        # base framing = the speaker frame whose bright-object width is the common minimum (widest framing)
        bi = min((i for i, _ in grays if width[i]), key=lambda i: abs(width[i] - base), default=grays[0][0])
        bg = dict(grays)[bi]
        fit = zoom_fit(grays, bg, zstep)
        zoom = [None] * n
        keys = sorted(fit)
        for k, i in enumerate(keys):                                  # hold each fitted value until the next sample
            for j in range(i, keys[k + 1] if k + 1 < len(keys) else min(n, i + zstep)): zoom[j] = fit[i] if state[j] == "speaker" else None
    # smooth state (a 0.3 s flicker is not a state change)
    k = max(1, int(fps * 0.3))
    sm = state[:]
    for i in range(n):
        win = state[max(0, i - k):i + k + 1]
        sm[i] = max(set(win), key=win.count)
    segs, s0 = [], 0
    for i in range(1, n + 1):
        if i == n or sm[i] != sm[s0]:
            segs.append({"state": sm[s0], "from": round(T[s0], 2), "to": round(T[i - 1] + 1 / fps, 2)})
            s0 = i
    for s in segs:
        s["dur"] = round(s["to"] - s["from"], 2)
        if W:
            s["says"] = words_at(W, s["from"] - 0.3, s["from"] + 2.5)
    # camera events while the speaker is full
    ev = []
    zs = np.array([z if z else np.nan for z in zoom])
    i = 0
    while i < n - 1:
        if np.isnan(zs[i]):
            i += 1; continue
        j = i + 1
        while j < n and j - i <= int(1.2 * fps) and not np.isnan(zs[j]):
            j += 1
        seg = zs[i:j]
        if len(seg) >= 3 and not np.isnan(seg).any():
            d = seg[-1] - seg[0]
            if abs(d) >= 0.04:
                # find where it settles
                e = j - 1
                while e + 1 < n and not np.isnan(zs[e + 1]) and abs(zs[e + 1] - zs[e]) > 0.004:
                    e += 1
                kind = "punch-in" if d > 0 else "zoom-out"
                ev.append({"kind": kind, "t": round(T[i], 2), "dur": round(T[e] - T[i], 2), "from": round(float(seg[0]), 3), "to": round(float(zs[e]), 3),
                           "says": words_at(W, T[i] - 0.4, T[i] + 1.6) if W else ""})
                i = e + 1; continue
        i += 1
    # stats
    tot = n / fps
    share = {k2: round(sum(1 for s in sm if s == k2) / n, 3) for k2 in ("speaker", "window", "graphic")}
    sp = [s["dur"] for s in segs if s["state"] == "speaker"]
    gr = [s["dur"] for s in segs if s["state"] != "speaker"]
    pin = [e for e in ev if e["kind"] == "punch-in"]
    stats = {"seconds": round(tot, 1), "share": share,
             "speaker_stretch_s": {"median": float(np.median(sp)) if sp else None, "p25": float(np.percentile(sp, 25)) if sp else None, "p75": float(np.percentile(sp, 75)) if sp else None, "max": max(sp) if sp else None, "count": len(sp)},
             "graphic_scene_s": {"median": float(np.median(gr)) if gr else None, "p25": float(np.percentile(gr, 25)) if gr else None, "p75": float(np.percentile(gr, 75)) if gr else None, "count": len(gr)},
             "punch_ins_per_speaker_minute": round(len(pin) / max(1e-6, sum(sp) / 60), 2),
             "punch_in": {"count": len(pin), "median_size": float(np.median([e["to"] - e["from"] for e in pin])) if pin else None, "median_dur": float(np.median([e["dur"] for e in pin])) if pin else None},
             "zoom_outs": len([e for e in ev if e["kind"] == "zoom-out"])}
    out = {"source": src, "fps": fps, "base_anchor_px": base, "stats": stats, "segments": segs, "camera": ev,
           "zoom": [[round(T[i], 2), zoom[i]] for i in range(0, n, max(1, int(fps / 2))) if zoom[i]]}
    json.dump(out, open(os.path.join(ref, "edit.json"), "w", encoding="utf-8"), indent=1)
    print(json.dumps(stats, indent=1))
    print(f"{len(segs)} segments, {len(ev)} camera events -> {os.path.join(ref, 'edit.json')}")


if __name__ == "__main__":
    main()
