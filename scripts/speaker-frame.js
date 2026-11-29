#!/usr/bin/env node
// Measure the speaker in a reference reel and in the user's take, and compute the framing (scale, x, y per beat) that puts
// the user's head at the same size and position as the reference. Writes video-projects/<slug>/speaker-framing.json,
// which beats.js uses with  framing: h.speakerFraming(fallback).
// Usage: npm run speaker:frame -- <slug> [--ref <reference-name>] [--remeasure-ref]
//
// How: the background-removal matte is the person's outline. From it: head top, head width (widest row before the neck)
// and head centre. Reference: sampled every 0.5 s (references/<ref>/speaker.json, measured once and kept). Take: the
// cut-out video assets/speaker-cut.webm (npx hyperframes remove-background), 5 samples per beat, median.
// Per beat: scale = ref head width / take head width; x, y put the head centre and head top where the reference has them.
// Limits that keep the frame filled: window beats -> the video covers the whole window (scale >= window width / 1080,
// no gap at the sides or bottom); full beats -> the video covers the whole frame. Clamped values are reported.
const fs = require("fs");
const path = require("path");
const os = require("os");
const { spawnSync } = require("child_process");
require("./lib/tools");
const { alphaFrame, measure, median } = require("./lib/silhouette");
const { makeHelpers, speakerStates } = require("./lib/reel-helpers");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : undefined; };
const slug = args[0];
if (!slug || slug.startsWith("--")) { console.error("Usage: npm run speaker:frame -- <slug> [--ref <reference-name>] [--remeasure-ref]"); process.exit(1); }
const proj = path.join(root, "video-projects", slug);
const cfg = require(path.join(proj, "beats.js"))(makeHelpers(root, proj));
const refName = flag("ref") || cfg.reference;
if (!refName) { console.error("No reference: add  reference: \"<name>\"  to beats.js or pass --ref <name>."); process.exit(1); }
const W = 1080, H = 1920;
const npx = process.platform === "win32" ? "npx.cmd" : "npx";

// ---------- 1. reference targets (measured once per reference) ----------
const refDir = path.join(root, "references", refName);
const refJson = path.join(refDir, "speaker.json");
let ref;
if (fs.existsSync(refJson) && !args.includes("--remeasure-ref")) ref = JSON.parse(fs.readFileSync(refJson, "utf8"));
else {
  const src = path.join(refDir, "source.mp4");
  if (!fs.existsSync(src)) { console.error("Reference video not found: " + src); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "spk-"));
  const STEP = 0.5;
  console.log(`Measuring reference ${refName} (one frame every ${STEP} s)...`);
  spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-i", src, "-vf", `fps=${1 / STEP},scale=${W}:${H}`, "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", "-an", path.join(tmp, "s.mp4")]);
  const r = spawnSync(npx, ["hyperframes", "remove-background", path.join(tmp, "s.mp4"), "-o", path.join(tmp, "s.webm"), "--quality", "best"], { cwd: root, encoding: "utf8", shell: process.platform === "win32" });
  if (!fs.existsSync(path.join(tmp, "s.webm"))) { console.error("remove-background failed:\n" + (r.stderr || r.stdout || "").slice(-800)); process.exit(1); }
  const n = Number(spawnSync("ffprobe", ["-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", path.join(tmp, "s.mp4")], { encoding: "utf8" }).stdout.trim());
  const samples = [];
  for (let k = 0; k < n; k++) {
    const m = measure(alphaFrame(path.join(tmp, "s.webm"), k * STEP + 0.01, W, H), W, H);
    if (!m || !m.person) { samples.push({ t: k * STEP, state: "none" }); continue; }
    // a head wider than half the frame = full-frame close-up, otherwise the speaker is in a window
    samples.push({ t: k * STEP, state: m.headWidth > W * 0.5 ? "full" : "window", headTop: m.headTop, headWidth: m.headWidth, centerX: m.centerX });
  }
  const targets = {};
  for (const st of ["window", "full"]) {
    const s = samples.filter((x) => x.state === st);
    if (s.length) targets[st] = { headTop: median(s.map((x) => x.headTop)), headWidth: median(s.map((x) => x.headWidth)), centerX: median(s.map((x) => x.centerX)), samples: s.length };
  }
  ref = { reference: refName, measured: new Date().toISOString().slice(0, 10), method: "hyperframes remove-background matte, 1 frame / " + STEP + " s, median per state; px of the 1080x1920 reel", targets, samples };
  fs.writeFileSync(refJson, JSON.stringify(ref, null, 2) + "\n");
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("Saved " + path.relative(root, refJson));
}
console.log("Reference targets: " + JSON.stringify(ref.targets, (k, v) => (k === "samples" ? undefined : v)));

// ---------- 2. the take, per beat ----------
const cut = path.join(proj, (cfg.speaker && cfg.speaker.cutout) || "assets/speaker-cut.webm");
if (!fs.existsSync(cut)) { console.error(`Cut-out not found: ${path.relative(root, cut)}\nMake it first: npx hyperframes remove-background video-projects/${slug}/assets/source.mp4 -o ${path.relative(root, cut)} --quality best`); process.exit(1); }
const { states, window: WIN } = speakerStates(cfg);
const rows = [];
const report = [];
let prevVisible = false;
for (const st of states) {
  const visible = st.s === "window" || st.s === "full";
  if (!visible) { prevVisible = false; continue; }
  const target = ref.targets[st.s] || ref.targets.window;
  if (!target) { console.error("Reference has no '" + st.s + "' samples."); process.exit(1); }
  const a = st.from + 0.2, b = Math.max(a, st.to - 0.2);
  const ms = [0, 1, 2, 3, 4].map((k) => measure(alphaFrame(cut, a + ((b - a) * k) / 4, W, H), W, H)).filter((m) => m && m.person);
  if (!ms.length) { report.push(`  ${st.s.padEnd(6)} ${st.from}-${st.to}s  no speaker found in the cut-out, framing unchanged`); continue; }
  const take = { headTop: median(ms.map((m) => m.headTop)), headWidth: median(ms.map((m) => m.headWidth)), centerX: median(ms.map((m) => m.centerX)) };
  let s = target.headWidth / take.headWidth, notes = [];
  // limits: the video must cover the window (or the whole frame)
  const box = st.s === "window" && WIN ? { l: WIN.x, r: WIN.x + WIN.w, t: WIN.y, b: H } : { l: 0, r: W, t: 0, b: H };
  const minS = Math.max((box.r - box.l) / W, (box.b - box.t) / H);
  if (s < minS) { notes.push(`scale ${s.toFixed(3)} -> ${minS.toFixed(3)} (must fill the ${st.s === "window" ? "window" : "frame"})`); s = minS; }
  let x = target.centerX - s * take.centerX, y = target.headTop - s * take.headTop;
  const cx = Math.min(box.l, Math.max(box.r - W * s, x)), cy = Math.min(box.t, Math.max(box.b - H * s, y));
  if (Math.round(cx) !== Math.round(x)) notes.push(`x ${Math.round(x)} -> ${Math.round(cx)}`);
  if (Math.round(cy) !== Math.round(y)) notes.push(`y ${Math.round(y)} -> ${Math.round(cy)} (head ${Math.round(cy - y) > 0 ? "lower" : "higher"} than the reference by ${Math.abs(Math.round(cy - y))} px)`);
  x = Math.round(cx); y = Math.round(cy); s = +s.toFixed(4);
  const anim = prevVisible && rows.length && (st.s !== states[states.indexOf(st) - 1].s);
  rows.push({ t: rows.length ? st.from : 0, scale: s, x, y, origin: "0 0", dur: anim ? 0.3 : 0, ...(anim ? { ease: "power3.out" } : {}) });
  const headTop = Math.round(y + s * take.headTop), headW = Math.round(s * take.headWidth), headX = Math.round(x + s * take.centerX);
  report.push(`  ${st.s.padEnd(6)} ${String(st.from).padStart(5)}-${String(st.to).padEnd(5)}s  scale ${s.toFixed(3)} x ${x} y ${y} | head top ${headTop} (ref ${target.headTop}), width ${headW} (ref ${target.headWidth}), centre ${headX} (ref ${target.centerX})${notes.length ? "  [" + notes.join("; ") + "]" : ""}`);
  prevVisible = true;
}
const out = { reference: refName, cutout: path.relative(proj, cut).replace(/\\/g, "/"), measured: new Date().toISOString().slice(0, 10), framing: rows };
fs.writeFileSync(path.join(proj, "speaker-framing.json"), JSON.stringify(out, null, 2) + "\n");
console.log(report.join("\n"));
console.log(`Wrote video-projects/${slug}/speaker-framing.json (${rows.length} rows). Rebuild: npm run reel:build -- ${slug}`);
