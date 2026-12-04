// The pixel character as a SPEAKER VIDEO: the same rig as the pixel-character component (library/character/pixel-rig.js), run
// in Node on a small pixel canvas (nothing to install, no browser), written by ffmpeg as a normal talking video. A pixel
// version of a video (npm run pixel:convert, h.pixelVersion in beats.js) uses that video in place of the camera take, so
// every layout (reel window with the head popping out, close-up, long-form side / pip window, punch-ins) works unchanged.
//
//   pixelVersion(h, cfg, { of })  the original's beats config -> the same config with the pixel speaker in it
//     reel (cfg.speaker / source.mp4)    -> assets/source.mp4 (pixel picture + the ORIGINAL audio) + assets/speaker-cut.webm
//                                           (the character alone, exact alpha: no matting), framing = identity
//     camera long-form (cfg.presenter)   -> assets/broll/pixel-speaker.mp4 in place of the camera recording
//   kindOf(cfg)  "reel" | "camera" | "pixel" (already the pixel character) | "none" (nobody talks on camera)
// Rendered files are cached by a key of everything they depend on (look, rig, words, mouth, gestures, states).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const { spawn } = require("child_process");
const tools = require("./tools");

const ROOT = path.resolve(__dirname, "..", "..");
const FPS = 30;
// Reel geometry (1080x1920 px, art px = 480x270 grid). The real head is ~590 px tall in the window; the character is shown at
// 6x (head 348 px) so its hands stay inside the 864 px window; hair top at y 1124 = under the captions' two lines.
// Close-up ("full"): 12x, hair top at y 80 (its bottom edge stays above the shortest sprite's end). Drawn at half size (3x / 6x)
// and doubled by ffmpeg (nearest neighbour). No desk / mic / laptop in front in a reel: a hand that opens past the window
// would show a piece of the laptop outside it.
const REEL = { w: 1080, h: 1920, cx: 540, window: { s: 6, top: 1124 }, full: { s: 12, top: 80 }, move: 0.45 };
const HEAD = { x: 262, top: 37 };                        // head centre column, hair-top row (pack.py places every body there)
// Long-form camera (1920x1080): 5x, the face exactly where the camera take has it (presenter.speaker.face).
const CAM = { w: 1920, h: 1080, s: 5 };

// ---------- a pixel canvas in plain JS: only what the rig uses (integer copies, no blending) ----------
function makeCanvas() {
  const c = { _w: 0, _h: 0, d: new Uint32Array(0),
    get width() { return c._w; }, set width(v) { c._w = v; c.d = new Uint32Array(c._w * c._h); },
    get height() { return c._h; }, set height(v) { c._h = v; c.d = new Uint32Array(c._w * c._h); } };
  const ctx = {
    imageSmoothingEnabled: false,
    clearRect() { c.d.fill(0); },
    createImageData(w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; },
    putImageData(im) { c.d.set(new Uint32Array(im.data.buffer)); },
    drawImage(src, ...a) {
      let sx = 0, sy = 0, sw = src.width, sh = src.height, dx, dy;
      if (a.length === 2) [dx, dy] = a; else [sx, sy, sw, sh, dx, dy] = a;
      for (let y = 0; y < sh; y++) {
        const ty = dy + y, iy = sy + y;
        if (ty < 0 || ty >= c._h || iy < 0 || iy >= src.height) continue;
        for (let x = 0; x < sw; x++) {
          const tx = dx + x; if (tx < 0 || tx >= c._w) continue;
          const v = src.d[iy * src.width + sx + x]; if (v) c.d[ty * c._w + tx] = v;
        }
      }
    },
  };
  c.getContext = () => ctx;
  return c;
}
function rig(art, data) {
  const win = {};
  const ctx = { window: win, document: { createElement: makeCanvas }, atob: (s) => Buffer.from(s, "base64").toString("latin1"), Uint8ClampedArray, Math, Set, Object };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "library", "character", "pixel-rig.js"), "utf8"), ctx);
  const canvas = makeCanvas();
  return { r: win.PixelRig.create(canvas, art, data), canvas };
}

// ---------- camera over the art: where art pixel (0,0) lands and how big one art pixel is, at time t ----------
const easeOut = (p) => 1 - Math.pow(1 - p, 3);           // motion rule: every move eases out
function reelView(states) {
  const V = (s) => { const k = s === "full" ? REEL.full : REEL.window; return { s: k.s, x: REEL.cx - HEAD.x * k.s, y: k.top - HEAD.top * k.s }; };
  // graphic-only beats hide the speaker: the picture takes the next visible state there, so it never jumps on screen
  const rows = [];
  states.forEach((st, i) => { const next = st.s === "cover" ? states.slice(i).find((x) => x.s !== "cover") : st; rows.push({ t: st.t, hidden: st.s === "cover", v: V((next || st).s === "cover" ? "window" : (next || st).s) }); });
  if (!rows.length) rows.push({ t: 0, v: V("window") });
  return (t) => {
    let i = 0; while (i + 1 < rows.length && rows[i + 1].t <= t) i++;
    const b = rows[i].v, a = i ? rows[i - 1].v : b;
    if (i === 0 || rows[i].hidden || rows[i - 1].hidden || t >= rows[i].t + REEL.move) return b;
    const q = easeOut((t - rows[i].t) / REEL.move), m = (k) => a[k] + (b[k] - a[k]) * q;
    return { s: m("s"), x: m("x"), y: m("y") };
  };
}

// ---------- write the video ----------
async function renderVideo({ out, art, data, duration, size, div, view, alpha, audio, log }) {
  const { r, canvas } = rig(art, Object.assign({}, data, { scene: !alpha, duration }));
  const W = size.w / div, H = size.h / div, buf = Buffer.alloc(W * H * 4), px = new Uint32Array(buf.buffer, buf.byteOffset, W * H);
  const n = Math.ceil((duration + 0.1) * FPS), tmp = out.replace(/(\.\w+)$/, ".part$1");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const args = ["-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${W}x${H}`, "-r", String(FPS), "-i", "-"];
  if (audio) args.push("-i", audio);
  args.push("-vf", `scale=${size.w}:${size.h}:flags=neighbor`, "-map", "0:v");
  if (audio) args.push("-map", "1:a:0?", "-c:a", "copy");
  if (alpha) args.push("-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "14", "-b:v", "0", "-deadline", "good", "-cpu-used", "5", "-row-mt", "1", "-metadata:s:v:0", "alpha_mode=1");
  else args.push("-c:v", "libx264", "-preset", "medium", "-tune", "animation", "-crf", "12", "-pix_fmt", "yuv420p", "-sc_threshold", "0", "-movflags", "+faststart");
  args.push("-g", "30", "-keyint_min", "30", "-r", String(FPS), tmp);
  const ff = spawn(tools.ffmpeg || "ffmpeg", args, { stdio: ["pipe", "ignore", "pipe"] });
  let err = "", wake = () => {}; ff.stderr.on("data", (d) => (err += d)); ff.stdin.on("error", () => {});
  const done = new Promise((res, rej) => ff.on("close", (c) => { wake(); return c === 0 ? res() : rej(new Error("ffmpeg: " + err.slice(-800))); }));
  let failed = null; done.catch((e) => (failed = e));
  const BG = alpha ? 0 : 0xff52585d;                                        // outside the studio art: its wall colour (#5d5852)
  const colsOf = new Int32Array(W); let lastPct = -1;
  for (let f = 0; f < n && !failed; f++) {
    const t = f / FPS, v = view(t), s = v.s / div, ox = v.x / div, oy = v.y / div;
    r.draw(t);
    for (let x = 0; x < W; x++) colsOf[x] = Math.floor((x + 0.5 - ox) / s);
    for (let y = 0, o = 0, pr = -2; y < H; y++, o += W) {
      const row = Math.floor((y + 0.5 - oy) / s);
      if (row === pr) { px.copyWithin(o, o - W, o); continue; }              // one art row = several identical rows
      pr = row;
      if (row < 0 || row >= canvas.height) { px.fill(BG, o, o + W); continue; }
      const base = row * canvas.width;
      for (let x = 0; x < W; x++) { const c = colsOf[x]; px[o + x] = c >= 0 && c < canvas.width ? canvas.d[base + c] || BG : BG; }
    }
    if (!ff.stdin.write(Buffer.from(buf))) await new Promise((res) => { ff.stdin.once("drain", res); wake = res; });
    const pct = Math.floor((f / n) * 100);
    if (log && pct >= lastPct + 5) { lastPct = pct; log(pct); }
  }
  ff.stdin.end(); await done;
  fs.renameSync(tmp, out);
}

// ---------- which kind of video is it ----------
function kindOf(cfg) {
  if ((cfg.layers || []).some((l) => l.use === "pixel-character") || cfg.pixelOf) return "pixel";
  if (cfg.presenter) return "camera";
  if ((cfg.layers || []).some((l) => l.use === "cover-panel")) return "reel";
  return "none";
}

// the files a pixel version needs and how to make them (shared by pixelVersion and pixel:convert)
function plan(h, cfg, o) {
  const of = path.join(ROOT, "video-projects", o.of), kind = kindOf(cfg), D = cfg.duration;
  const art = h.look(o.look), words = h.words();
  if (kind === "reel") {
    const audio = path.join(of, "assets", "source.mp4");
    const cover = cfg.layers.find((l) => l.use === "cover-panel");
    const states = (cover.set && cover.set.STATES) || [{ t: 0, s: "window" }];
    const data = { mouth: h.lipsync({ audio: "../" + o.of + "/assets/source.mp4", duration: D }), acts: h.autoActs({ seed: o.seed || 5, lively: true }).concat(o.acts || []), nods: h.autoNods(), seed: o.seed || 11, front: false };
    return { kind, art, data, duration: D, files: [
      { out: path.join(h.proj, "assets", "source.mp4"), size: REEL, div: 2, states, audio },
      { out: path.join(h.proj, "assets", "speaker-cut.webm"), size: REEL, div: 2, states, alpha: true },
    ] };
  }
  if (kind === "camera") {
    const data = { mouth: h.lipsync({ duration: D }), acts: h.autoActs({ seed: o.seed || 5 }).concat(o.acts || []), nods: h.autoNods(), seed: o.seed || 11 };
    const face = cfg.presenter.speaker.face || { x: 960, y: 360 }, f = art.face || [262, 83];
    const ox = Math.min(art.grid[0] - CAM.w / CAM.s, Math.max(0, Math.round(f[0] - face.x / CAM.s)));
    const oy = Math.min(art.grid[1] - CAM.h / CAM.s, Math.max(0, Math.round(f[1] - face.y / CAM.s)));
    return { kind, art, data, duration: D, origin: { ox, oy, face: { x: (f[0] - ox) * CAM.s, y: (f[1] - oy) * CAM.s } }, words: words.length, files: [
      { out: path.join(h.proj, "assets", "broll", "pixel-speaker.mp4"), size: CAM, div: CAM.s, fixed: { s: CAM.s, x: -ox * CAM.s, y: -oy * CAM.s } },
    ] };
  }
  throw new Error(kind === "pixel" ? o.of + " is already presented by the pixel character" : o.of + ": nobody talks on camera in this video, nothing to replace");
}
const keyOf = (p, f) => crypto.createHash("sha1").update(JSON.stringify([p.data, p.duration, f.states, f.fixed, f.size, f.alpha, f.audio && fs.statSync(f.audio).mtimeMs, 2]))
  .update(fs.readFileSync(path.join(ROOT, "library", "character", "pixel-rig.js"))).update(JSON.stringify(p.art)).digest("hex");
const fresh = (p, f) => { try { return fs.existsSync(f.out) && fs.readFileSync(f.out + ".key", "utf8") === keyOf(p, f); } catch { return false; } };
async function makeFiles(p, log = () => {}) {
  let made = 0;
  for (const f of p.files) {
    if (fresh(p, f)) continue;
    const t0 = Date.now(), name = path.basename(f.out);
    const part = (pct) => log(name, pct);
    await renderVideo({ out: f.out, art: p.art, data: p.data, duration: p.duration, size: f.size, div: f.div, alpha: f.alpha, audio: f.audio, view: f.fixed ? () => f.fixed : reelView(f.states), log: part });
    fs.writeFileSync(f.out + ".key", keyOf(p, f));
    log(name, 100, (Date.now() - t0) / 1000); made++;
  }
  return made;
}

// beats.js of a pixel version: module.exports = (h) => h.pixelVersion(require("../<original>/beats.js")(h), { of: "<original>" })
function pixelVersion(h, cfg, o) {
  const p = plan(h, cfg, o), stale = p.files.filter((f) => !fresh(p, f));
  if (stale.length && !o.planOnly) console.warn(`  ⚠ the pixel speaker is out of date (${stale.map((f) => path.basename(f.out)).join(", ")}): npm run pixel:convert -- ${o.of}`);
  const out = Object.assign({}, cfg, { pixelOf: o.of });
  if (p.kind === "reel") {
    out.framing = [{ t: 0, scale: 1, x: 0, y: 0, origin: "0 0", dur: 0 }];   // the video already has the character in place, per state
    out.speaker = { cutout: "assets/speaker-cut.webm", choke: 0 };           // exact alpha: no matting fringe to choke
  } else {
    const { face } = p.origin, top = face.y - (83 - HEAD.top) * CAM.s;       // hair top in the pixel video
    const box = (w, h2, headroom) => ({ x: Math.round(Math.min(CAM.w - w, Math.max(0, face.x - w / 2))), y: Math.round(Math.min(CAM.h - h2, Math.max(0, top - headroom))), w, h: h2 });
    out.presenter = Object.assign({}, cfg.presenter, { speaker: Object.assign({}, cfg.presenter.speaker, { src: "assets/broll/pixel-speaker.mp4", mediaStart: 0, face,
      crop: box(1100, 620, 90),                                               // pip 440x248: 2x pixels
      crops: Object.assign({}, cfg.presenter.speaker.crops, { side: box(533, 950, 120) }) }) });   // side 320x570: 3x pixels
  }
  return out;
}

module.exports = { pixelVersion, plan, makeFiles, kindOf, renderVideo, reelView, fresh, REEL, CAM };
