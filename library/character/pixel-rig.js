/* Pixel character rig — the presenter of long-form videos: the user's pixel-art double (hybrid art: AI sheets cleaned
   by Pixel Art Studio) in the warm studio. Inlined into library/longform/components/stage/pixel-character.html by
   reel:build (marker INLINE:library/character/pixel-rig.js).

   Art pack: library/character/hybrid/pack.py -> library/character/looks/hybrid.parts.json (beats.js: h.look()):
     studio-back, studio-front        the studio; the character is drawn between them
     body-<label>                     seated upper-body sprites (master + front gestures) with their neck row
     mouth-<label>-<shape>            8 lip-sync patches fitted to each body's own face
     blink-<label>-<half|closed>      each body's own eyes half closed / closed
     poses                            rig pose name -> the bodies that can show it; calm = the talking / resting bodies
   The rig only copies pixels (no scaling, no rotation, no blending): every frame stays true pixel art. Everything is a
   pure function of t, so preview = render.

   Inputs: ART, MOUTH [[t, shape]], ACTS [{ t, pose, dur }], NODS [t], SEED, DURATION; scene: false = the character alone, on
   transparent (the cut-out of a pixel speaker video, scripts/lib/pixel-speaker.js); front: false = no desk, mic and laptop in front.
   Mouth shapes X A B C D E F (scripts/lib/lipsync.js) -> X-rest A-mbp B-teeth C-ah D-wide E-o F-oo; a pause of 0.6 s or
   longer shows the closed smile.
   Poses (ART.poses): rest talk explain open one two three raise point pointL shrug together wave think thumbs chest.
   Body choice: a gesture act shows its pose; otherwise a talking body per phrase group (changed at most every 3.5 s,
   held through short pauses) and a resting body in pauses of 1.2 s or more. Sprite changes are cuts, like frame swaps.
   Life: blink every 2.2-5.6 s (half / closed / half), breathing (1 px, 4 s), nods (the head dips 1 px; calm bodies only,
   whose hands are down).
   API: window.PixelRig.create(canvas, ART, data) -> { draw(t), W, H, poses } */
(function () {
  const SHAPE = { X: "X-rest", A: "A-mbp", B: "B-teeth", C: "C-ah", D: "D-wide", E: "E-o", F: "F-oo" };
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const find = (arr, t) => { let lo = 0, hi = arr.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (arr[m][0] <= t) { k = m; lo = m + 1; } else hi = m - 1; } return k; };

  function create(canvas, ART, data) {
    const W = ART.grid[0], H = ART.grid[1];
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const D = data.duration || 60;
    const PAL = ART.palette.map(hex);

    // ---------- decode the parts once (synchronous: a seek can draw at once, nothing to load) ----------
    const P = {};
    for (const name in ART.parts) {
      const p = ART.parts[name], c = document.createElement("canvas");
      c.width = p.w; c.height = p.h;
      const cx = c.getContext("2d"), img = cx.createImageData(p.w, p.h), px = img.data, raw = atob(p.d);
      const put = (i, v) => { if (!v) return; const k = PAL[v - 1]; px[i * 4] = k[0]; px[i * 4 + 1] = k[1]; px[i * 4 + 2] = k[2]; px[i * 4 + 3] = 255; };
      if (p.e === "rle") { let o = 0; for (let i = 0; i < raw.length; i += 2) { const n = raw.charCodeAt(i), v = raw.charCodeAt(i + 1); if (v) for (let j = 0; j < n; j++) put(o + j, v); o += n; } }
      else for (let i = 0; i < raw.length; i++) put(i, raw.charCodeAt(i));
      cx.putImageData(img, 0, 0);
      P[name] = { c: c, x: p.x, y: p.y, w: p.w, h: p.h, neck: p.neck };
    }
    const put = (name, dy) => { const p = P[name]; if (p) ctx.drawImage(p.c, p.x, p.y + (dy || 0)); };
    const POSES = ART.poses || {}, CALM = new Set(ART.calm || []);
    const bodies = (pose) => (POSES[pose] && POSES[pose].length ? POSES[pose] : POSES.rest || ART.bodies);

    // ---------- speech: mouth track, pauses, phrases ----------
    const MOUTH = data.mouth || [];
    const quietUntil = new Array(MOUTH.length);           // for an X entry: when the silence ends
    for (let i = MOUTH.length - 1, end = D; i >= 0; i--) { if (MOUTH[i][1] === "X") quietUntil[i] = end; else end = MOUTH[i][0]; }
    const mouthAt = (t) => {
      const k = find(MOUTH, t);
      if (k < 0) return "smile";
      const s = MOUTH[k][1];
      if (s !== "X") return SHAPE[s] || "X-rest";
      let k0 = k; while (k0 > 0 && MOUTH[k0 - 1][1] === "X") k0--;
      return quietUntil[k] - MOUTH[k0][0] >= 0.6 ? "smile" : "X-rest";
    };
    const PHR = []; { let start = null, lastOpen = -9; for (const [t, s] of MOUTH) { if (s !== "X") { if (start === null || t - lastOpen > 0.35) { if (start !== null) PHR.push([start, lastOpen]); start = t; } lastOpen = t + 0.07; } } if (start !== null) PHR.push([start, lastOpen]); }

    // ---------- which body: a base timeline (talking / resting) and gesture acts on top ----------
    const R = rng((data.seed || 7) * 31);
    const pick = (pose, avoid) => { const c = bodies(pose); let b = c[Math.floor(R() * c.length)]; if (b === avoid && c.length > 1) b = c[(c.indexOf(b) + 1) % c.length]; return b; };
    const BASE = [[0, pick("rest")]];
    { let cur = BASE[0][1], last = 0, prevEnd = -9;
      for (const [s, e] of PHR) {
        if (s - prevEnd >= 1.2) {                                     // a real pause: rest in it, a talking body on the phrase
          if (prevEnd > 0 && prevEnd + 0.3 - last >= 1) { cur = pick("rest", cur); BASE.push([prevEnd + 0.3, cur]); last = prevEnd + 0.3; }
          const ts = Math.max(last + 0.8, s - 0.15); cur = pick("talk", cur); BASE.push([ts, cur]); last = ts;
        } else if (s - last >= 3.5 && R() < 0.6) { const ts = s - 0.1; cur = pick("talk", cur); BASE.push([ts, cur]); last = ts; }
        prevEnd = e;
      } }
    const ACTS = (data.acts || []).slice().sort((a, b) => a.t - b.t).map((a) => ({ t: a.t, end: a.t + (a.dur || 1.6), body: pick(a.pose) }));
    const bodyAt = (t) => {
      for (let i = ACTS.length - 1; i >= 0; i--) { const a = ACTS[i]; if (a.t <= t && t < a.end) return a.body; if (a.end + 8 < t) break; }
      return BASE[Math.max(0, find(BASE, t))][1];
    };

    // ---------- life: blinks, breathing, nods ----------
    const BLINKS = []; { const r = rng(data.seed || 7); for (let t = 0.8 + r() * 2; t < D; t += 2.2 + r() * 3.4) { BLINKS.push(t); if (r() < 0.12) BLINKS.push(t + 0.3); } }
    const eyeAt = (t) => { for (const b of BLINKS) { if (b > t) break; const d = t - b; if (d < 0.034) return "half"; if (d < 0.1) return "closed"; if (d < 0.134) return "half"; } return "open"; };
    const NODS = (data.nods || []).slice().sort((a, b) => a - b);
    const nodAt = (t) => { for (let i = NODS.length - 1; i >= 0; i--) { const d = t - NODS[i]; if (d < 0) continue; return d >= 0.05 && d < 0.3 ? 1 : 0; } return 0; };
    const breath = (t) => (Math.sin((t / 4) * Math.PI * 2) > 0.2 ? 1 : 0);

    function draw(t) {
      t = Math.max(0, Math.min(D, t));
      ctx.clearRect(0, 0, W, H);
      if (data.scene !== false) put("studio-back");
      const lab = bodyAt(t), b = P["body-" + lab];
      if (b) {
        const by = breath(t), nod = CALM.has(lab) ? nodAt(t) : 0, hy = by + nod;
        if (nod && b.neck) {                                  // the head (above the neck row) dips; the body stays
          const n = b.neck - b.y;
          ctx.drawImage(b.c, 0, n, b.w, b.h - n, b.x, b.y + n + by, b.w, b.h - n);
          ctx.drawImage(b.c, 0, 0, b.w, n, b.x, b.y + hy, b.w, n);
        } else ctx.drawImage(b.c, b.x, b.y + by);
        put("mouth-" + lab + "-" + mouthAt(t), hy);
        const ey = eyeAt(t);
        if (ey !== "open") put("blink-" + lab + "-" + ey, hy);
      }
      if (data.scene !== false && data.front !== false) put("studio-front");
    }
    return { draw: draw, W: W, H: H, poses: Object.keys(POSES), bodyAt: bodyAt };
  }

  window.PixelRig = { create: create };
})();
