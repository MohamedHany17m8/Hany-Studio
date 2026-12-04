#!/usr/bin/env node
// Build a reel from its beat file: video-projects/<slug>/beats.js -> compositions/*.html + the layers, sfx, framing and
// screen-media sections of index.html. Re-runnable; run it after every change to beats.js.
// Usage: npm run reel:build -- <slug>
//
// beats.js exports  module.exports = (h) => ({ ...config })  where h has helpers:
//   h.r2(n)            round to 0.01 s           h.rel(t, base)   t - base, rounded (times inside a layer)
//   h.logo(name)       "assets/logos/<name>.svg" (library/logos is copied in)
//   h.rec(file)        { src: "assets/broll/<file>", kind: "video" } for a screen-panel's media
//   h.randomKey(prefix) random placeholder API key (never a real one)
//   h.root, h.proj, h.ffmpeg, h.run(cmd, args)
// config:
//   duration                 length of the finished take (s)
//   media: [{ in, out, from?, to? }]   screen recordings -> assets/broll/<out> through media:prep (30 fps CFR, key every 1 s)
//   copy:  [[from, to]]      extra files, paths relative to the repo root / the reel folder
//   prepare(h)               optional custom step (e.g. crop a logo with ffmpeg)
//   layers: [ ... ]          in index.html order (later = on top). Each layer:
//     { use: "<library component>", id?, start, dur, track, set: { CONST_NAME: value, ... }, replace?: [[find, text]] }
//     (replace: for components whose text is in the markup, e.g. title-card / cta; edit beats.js, never compositions/: they are rebuilt)
//     screen-panel layers also take: url, top, h, src, focus, hl, overlay, swaps, header, entrance, cursor,
//       media: h.rec("x.mp4") | { src, kind: "image" }, mediaFrom (trim in s). The recording is placed on the main timeline
//       (track 3) with scripts/lib/screen-media.js. Never inside the component (it renders black).
//     the captions layer also takes fixes: [[find, replace]] applied after the transcript words are filled in
//   sfx: [{ file, at | peakAt, dur?, track, volume? }]   file = name in library/sfx (without .wav). peakAt: the file's
//                            loudest moment lands there (swells: peakAt = cut - h.hitLead). dur defaults to the file length.
//   sound: { voice: true, bed: "<file in library/music>" | { file, from?, underVoiceLU? } }   library/sound.js:
//                            voice -> assets/voice.wav (one channel if L/R incoherent, EQ, loudness) as the source audio;
//                            bed -> continuous music bed, trimmed to the reel, ~20 LU under the voice. With `sound`, bed + sfx
//                            are mixed by ffmpeg into assets/sfx/fx-mix.wav (one <audio> on track 9).
//   framing: [...]           FRAMING table for the speaker video (scale, x, y, origin, dur, ease per time).
//                            Measured: framing: h.speakerFraming(fallback)  after  npm run speaker:frame -- <slug>
//   reference: "<name>"      the reference reel in references/ the speaker framing is matched to
//   speaker: { cutout }      the speaker cut out of the background (npx hyperframes remove-background source.mp4 -o assets/speaker-cut.webm).
//                            In every "window" beat of the cover-panel it is laid over the green, above the window, so the head
//                            pops out of the window like the reference. It follows the same FRAMING as #source (track 3).
//                            choke: 0 = the matte is exact (the pixel character), it is not shrunk
//   notes: [strings]         printed at the end (e.g. the placeholder key)
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
require("./lib/tools");
const { makeHelpers, speakerStates } = require("./lib/reel-helpers");
const { prepMedia } = require("./prep-media.js");
const { screenMedia, fullMedia, writeScreenMedia } = require("./lib/screen-media.js");
const { presenterBlocks, shiftRows } = require("./lib/presenter-video.js");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2];
if (!slug) { console.error("Usage: npm run reel:build -- <slug>"); process.exit(1); }
const proj = path.join(root, "video-projects", slug);
const beatsFile = path.join(proj, "beats.js");
if (!fs.existsSync(beatsFile)) { console.error(`No beats file: video-projects/${slug}/beats.js (copy one from library/templates/reel-vertical/beats.js).`); process.exit(1); }
// component index: every <name>.html in the component folders (reel: library/components; long-form: library/longform/components/
// stage | scenes | overlays). A layer's `use` is the file name; names must be unique across all folders.
const COMPONENT_DIRS = [path.join(root, "library", "components"), path.join(root, "library", "longform", "components")];
const COMPONENTS = {};
(function index(dirs) {
  for (const d of dirs) {
    if (!fs.existsSync(d)) continue;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { index([p]); continue; }
      if (!e.name.endsWith(".html")) continue;
      const n = e.name.slice(0, -5);
      if (COMPONENTS[n]) throw new Error(`two components named ${n}: ${path.relative(root, COMPONENTS[n])} and ${path.relative(root, p)}`);
      COMPONENTS[n] = p;
    }
  }
})(COMPONENT_DIRS);
const comp = path.join(proj, "compositions");

// ---------- helpers ----------
const read = (f) => fs.readFileSync(f, "utf8");
const write = (f, s) => fs.writeFileSync(f, s);
const J = JSON.stringify;
const r2 = (n) => Math.round(n * 100) / 100;
// replaces the value of `const NAME = ...` or of `NAME = ...` inside a multi-name const line (`const A = 1, NAME = 2;`)
function setConst(src, name, literal) {
  const m = new RegExp("(const\\s+|,\\s*)" + name + " = ").exec(src);
  if (!m) throw new Error("const not found: " + name);
  const i = m.index + m[1].length;
  let j = i + (name + " = ").length, depth = 0, q = null;
  for (; j < src.length; j++) {
    const c = src[j];
    if (q) { if (c === "\\") j++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if ("[{(".includes(c)) depth++;
    else if ("]})".includes(c)) depth--;
    else if ((c === ";" || c === ",") && depth === 0) break;
  }
  return src.slice(0, i) + name + " = " + literal + src.slice(j);
}
const hasConst = (src, name) => new RegExp("(const\\s+|,\\s*)" + name + " = ").test(src);
const setDur = (src, d) => (hasConst(src, "DURATION") ? setConst(src, "DURATION", String(d)) : src)
  .replace(/(data-composition-id="[a-z0-9-]+" data-start="0" data-duration=")[0-9.]+"/, "$1" + d + '"');
const h = makeHelpers(root, proj);
const run = h.run;
const cfg = require(beatsFile)(h);
if (!cfg.duration) throw new Error("beats.js: duration is missing");
// --part N [--part-len 30]: build only seconds [len*(N-1), len*N] of the video, for review renders of long videos (render
// time ~2x real time). Clips are cut to the window and start at 0; a clip already running at the window start keeps its
// own clock (its timeline is wrapped with the offset, OFFSET below); the narration starts at the window (data-media-start).
// Build again without --part for the whole video. Not for reels with a speaker cut-out or captions (absolute times).
const FULL_D = cfg.duration;   // the whole video (part builds shorten cfg.duration; the cleaned voice is always made whole)
const argv = process.argv.slice(3), arg = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
// --from S --to S: any window instead (e.g. --from 60 --to 180 for a 2-minute part); same rules as --part.
const PART = arg("--from") != null ? (() => {
  const from = r2(+arg("--from")), to = r2(Math.min(cfg.duration, +(arg("--to") || cfg.duration)));
  if (!(from >= 0) || from >= to) throw new Error(`--from ${arg("--from")} --to ${arg("--to")}: not a window inside 0-${cfg.duration} s`);
  return { n: `${from}-${to}`, from, to };
})() : arg("--part") ? (() => {
  const n = +arg("--part"), len = +(arg("--part-len") || 30), from = r2((n - 1) * len), to = r2(Math.min(cfg.duration, n * len));
  if (!(n >= 1) || from >= cfg.duration) throw new Error(`--part ${arg("--part")}: the video is ${cfg.duration} s long`);
  return { n, from, to };
})() : null;
if (PART) {
  const { from, to } = PART;
  cfg.layers = cfg.layers.filter((L) => L.start < to && L.start + L.dur > from).map((L) => {
    const s = Math.max(L.start, from), e = Math.min(L.start + L.dur, to);
    return Object.assign({}, L, { start: r2(s - from), dur: r2(e - s), fullDur: L.dur, offset: r2(s - L.start) });
  });
  cfg.sfx = (cfg.sfx || []).filter((x) => x.at >= from && x.at < to).map((x) => Object.assign({}, x, { at: r2(x.at - from) }));
  // long-form full-frame recordings: cut to the window like layers; the clip plays from its own offset
  cfg.screens = (cfg.screens || []).filter((m) => m.start < to && m.start + m.dur > from).map((m) => {
    const s = Math.max(m.start, from), e = Math.min(m.start + m.dur, to);
    return Object.assign({}, m, { start: r2(s - from), dur: r2(e - s), mediaStart: r2((m.mediaStart || 0) + s - m.start), scroll: (m.scroll || []).map((x) => Object.assign({}, x, { t: r2(x.t - (s - m.start)) })).filter((x) => x.t >= 0) });
  });
  // long-form camera presenter: both recordings play from the window start, state rows shift (scripts/lib/presenter-video.js)
  if (cfg.presenter) {
    const P = cfg.presenter;
    P.speaker = Object.assign({}, P.speaker, { mediaStart: r2((P.speaker.mediaStart || 0) + from) });
    if (P.screen) P.screen = Object.assign({}, P.screen, { mediaStart: r2((P.screen.mediaStart || 0) + from), focus: shiftRows(P.screen.focus || [], from) });
    P.frames = shiftRows(P.frames, from); P.shots = shiftRows(P.shots, from);
  }
  cfg.duration = r2(to - from);
  console.log(`  part ${PART.n}: ${from}-${to} s of the video (${cfg.layers.length} layers)`);
}
const D = cfg.duration;

// ---------- assets ----------
fs.mkdirSync(comp, { recursive: true });
for (const d of ["broll", "sfx", "logos"]) fs.mkdirSync(path.join(proj, "assets", d), { recursive: true });
for (const f of fs.readdirSync(path.join(root, "library", "logos"))) if (f.endsWith(".svg")) fs.copyFileSync(path.join(root, "library", "logos", f), path.join(proj, "assets", "logos", f));
// the kit's list of brand logos IS the folder library/logos/brands (drop an SVG there and logo:<name> works in every video
// and shows on the studio's Logos page; the user, 2026-12-01: "everything is saved so I can reuse it")
{
  const kitF = path.join(root, "library", "longform", "kit", "icons.js"), kit = fs.readFileSync(kitF, "utf8");
  const names = fs.readdirSync(path.join(root, "library", "logos", "brands")).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)).sort();
  const line = `  const BRANDS = ${JSON.stringify(names).replace(/","/g, '", "')};`;
  const next = kit.replace(/^  const BRANDS = \[[\s\S]*?\];$/m, line);
  if (next !== kit) { fs.writeFileSync(kitF, next); console.log(`  kit logos synced with library/logos/brands (${names.length})`); }
}
// every logo:<name> a video asks for must be in the library (never a logo that only one video has): unknown names stop the build
{
  const vm = require("vm"), ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, "library", "longform", "kit", "icons.js"), "utf8"), ctx);
  const LK = ctx.window.LFK, used = [...new Set([...JSON.stringify(cfg.layers || []).matchAll(/logo:([a-z0-9-]+)/g)].map((m) => m[1]))];
  const missing = used.filter((n) => !LK.isLogo("logo:" + n));
  if (missing.length) throw new Error(`logo(s) not in the library: ${missing.join(", ")}. Add each as library/logos/brands/<name>.svg (source + licence in library/logos/README.md), then build again.`);
}
// full-colour brand logos used by the long-form kit (logo:<name> -> assets/logos/brands/<name>.svg)
fs.mkdirSync(path.join(proj, "assets", "logos", "brands"), { recursive: true });
for (const f of fs.readdirSync(path.join(root, "library", "logos", "brands"))) if (f.endsWith(".svg")) fs.copyFileSync(path.join(root, "library", "logos", "brands", f), path.join(proj, "assets", "logos", "brands", f));
for (const [a, b] of cfg.copy || []) fs.copyFileSync(path.resolve(root, a), path.resolve(proj, b));
// a prepared clip is reused while it is newer than its source (its file name carries the trim, e.g. K.reels)
for (const m of cfg.media || []) {
  const src = path.resolve(root, m.in), out = path.join(proj, "assets", "broll", m.out);
  if (fs.existsSync(out) && fs.existsSync(src) && fs.statSync(out).mtimeMs > fs.statSync(src).mtimeMs) continue;
  prepMedia(src, out, { from: m.from, to: m.to });
}
fs.copyFileSync(path.join(root, "node_modules", "gsap", "dist", "gsap.min.js"), path.join(proj, "assets", "gsap.min.js")); // renders do not depend on the CDN
fs.copyFileSync(path.join(root, "brand", "tokens.css"), path.join(proj, "assets", "tokens.css"));
fs.copyFileSync(path.join(root, "library", "motion.js"), path.join(proj, "assets", "motion.js")); // motion standard used by every component
// brand fonts (local, git-ignored) next to tokens.css so its @font-face url("fonts/...") resolves in preview and render
const fontDir = path.join(root, "brand", "fonts");
if (fs.existsSync(fontDir)) {
  fs.mkdirSync(path.join(proj, "assets", "fonts"), { recursive: true });
  for (const f of fs.readdirSync(fontDir)) if (/\.(otf|ttf|woff2?)$/i.test(f)) fs.copyFileSync(path.join(fontDir, f), path.join(proj, "assets", "fonts", f));
}
// sounds that are not in the repo (Pixabay licence: everyone downloads them once, see library/sfx/sfx-map.md) are skipped
// automatic sound design (the user's palette, library/sfx/sfx-map.md): reels derive the sounds from their layers by context
if (cfg.sfxAuto && cfg.format !== "horizontal") {
  const RS = require("./lib/reel-sfx");
  const auto = RS.vary(root, RS.reelEvents(cfg.layers, require(path.join(root, "library", "sound.js")).hitLead));
  cfg.sfx = auto.concat(cfg.sfx || []);
  const used = [...new Set(auto.map((x) => x.file))];
  console.log(`  sfxAuto: ${auto.length} sounds, ${used.length} different (${used.join(", ")})`);
}
const missingSfx = [...new Set((cfg.sfx || []).map((x) => x.file))].filter((n) => !fs.existsSync(path.join(root, "library", "sfx", n + ".wav")));
if (missingSfx.length) { console.warn(`  WARNING: sound effect(s) not downloaded, left out: ${missingSfx.join(", ")} (links in library/sfx/sfx-map.md)`); cfg.sfx = cfg.sfx.filter((x) => !missingSfx.includes(x.file)); }
for (const n of new Set((cfg.sfx || []).map((x) => x.file))) fs.copyFileSync(path.join(root, "library", "sfx", n + ".wav"), path.join(proj, "assets", "sfx", n + ".wav"));
if (cfg.prepare) cfg.prepare(h);

// ---------- sound (library/sound.js): cleaned voice on track 1, music bed on track 9, swells peak-aligned ----------
const SOUND = require(path.join(root, "library", "sound.js"));
const sound = require("./lib/sound.js");
let voiceSrc = null, fxEl = null, bedFile = null;
if (cfg.sound && cfg.sound.voice) { const v = sound.voiceTrack(proj, FULL_D, SOUND); voiceSrc = "assets/voice.wav"; console.log("  " + v.note); }
const bedName = cfg.sound && cfg.sound.bed && (typeof cfg.sound.bed === "string" ? cfg.sound.bed : cfg.sound.bed.file);
if (bedName && !fs.existsSync(path.join(root, "library", "music", bedName))) { console.warn(`  WARNING: music bed library/music/${bedName} is not downloaded, built without music (link in library/music/README.md)`); }
else if (cfg.sound && cfg.sound.bed) {
  const b = sound.bedTrack(root, proj, typeof cfg.sound.bed === "string" ? { file: cfg.sound.bed } : cfg.sound.bed, D, SOUND);
  bedFile = b.out; console.log("  " + b.note);
}
// sfx with peakAt: start so the file's loudest 10 ms lands on peakAt; dur defaults to the file length
for (const x of cfg.sfx || []) {
  const f = path.join(root, "library", "sfx", x.file + ".wav");
  if (x.peakAt != null) x.at = r2(Math.max(0, x.peakAt - sound.peakTime(f)));
  if (x.dur == null) x.dur = r2(sound.lengthOf(f));
}
// with `sound`, bed + sfx are mixed into one file on track 9 (HyperFrames dropped a separate sfx clip in a full reel)
if (cfg.sound) {
  const m = sound.fxMix(proj, bedFile, (cfg.sfx || []).map((x) => ({ file: path.join(root, "library", "sfx", x.file + ".wav"), at: x.at, dur: x.dur, volume: x.volume ?? 0.55 })), D);
  fxEl = `      <audio id="fx-mix" data-start="0" data-duration="${D}" data-track-index="${SOUND.bed.track}" src="assets/sfx/fx-mix.wav" data-volume="1"></audio>`;
  console.log("  " + m.note + " (" + (cfg.sfx || []).map((x) => `${x.file}@${x.at}`).join(", ") + ")");
}

// ---------- speaker cut-out (track 3, above the cover-panel's green, below screen media 4 and cards 5): one clip per window beat (dense keyframes, alpha kept), cached by beat times ----------
const SPEAKER = [];
let PREVIEW_ONLY = false;
if (cfg.speaker && cfg.speaker.cutout) {
  const cut = path.join(proj, cfg.speaker.cutout);
  if (!fs.existsSync(cut)) {
    // PREVIEW build: everything but the head popping out above the window (the window still shows the speaker). The cut-out
    // takes ~14 s per second of video, so previews (Clips page, Edit page) come first and the cut-out before the render.
    PREVIEW_ONLY = true;
    console.warn(`  ⚠ PREVIEW ONLY: no speaker cut-out yet (${cfg.speaker.cutout}). Make it before rendering: npx hyperframes remove-background video-projects/${slug}/assets/source.mp4 -o video-projects/${slug}/${cfg.speaker.cutout} --quality best`);
  }
}
if (cfg.speaker && cfg.speaker.cutout && !PREVIEW_ONLY) {
  const cut = path.join(proj, cfg.speaker.cutout);
  const dir = path.join(proj, "assets", "speaker");
  fs.mkdirSync(dir, { recursive: true });
  const { states, window: WIN } = speakerStates(cfg);
  // data-popout = the strip just above the window where the head should show (reel:verify checks it in the MP4)
  const pop = `${WIN.x},${Math.max(0, WIN.y - 160)},${WIN.w},${Math.min(160, WIN.y)}`;
  // one clip per window beat AND per framing row inside it: the window cut-out is baked into the clip in source pixels for ONE
  // framing, so a framing change inside a beat would leave the cut box beside the window (the user, 2026-12-01: "a box appears
  // above the component box" in c04/c05/c06 after the framing jumped)
  const segs = [];
  for (const st of states.filter((x) => x.s === "window")) {
    const cuts = (cfg.framing || []).map((r) => r.t).filter((t) => t > st.from + 0.05 && t < st.to - 0.05);
    const pts = [st.from, ...cuts, st.to];
    for (let i = 0; i < pts.length - 1; i++) segs.push({ s: "window", from: r2(pts[i]), to: r2(pts[i + 1]) });
  }
  for (const st of segs) {
    // the clip covers its whole window beat, to the reel's last frame (the user, 2026-12-01: the cut-out ended 0.35 s before the
    // reel and the head vanished above the window). The footage can be a few frames shorter than the reel (its audio runs
    // longer): the last frame is held (tpad) instead of ending early.
    const d = r2(st.to - st.from);
    // ONE clip per window beat (the user, 2026-12-01: the cut-out lagged the footage in the live preview — two videos of the
    // same person decode on their own clocks and drift, which shows as a doubled edge when the speaker moves). The clip is the
    // source itself, opaque inside the window (10 px in from its outline) and cut out above it, so nothing can drift.
    const fr = (cfg.framing || []).filter((r) => r.t <= st.from + 0.01).pop() || { scale: 1, x: 0, y: 0 };
    const srcF = path.join(proj, "assets", "source.mp4");
    const [sw, sh] = (spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", srcF], { encoding: "utf8" }).stdout || "1080,1920").trim().split(",").map(Number);
    const sc = fr.scale || 1, inset = 10;
    const bx = Math.max(0, Math.round((WIN.x + inset - (fr.x || 0)) / sc)), by = Math.max(0, Math.round((WIN.y + inset - (fr.y || 0)) / sc));
    const bw = Math.round((WIN.w - 2 * inset) / sc), bh = Math.max(2, sh - by);
    const file = `win4-${st.from}-${st.to}-${bx}-${by}-${bw}.webm`, out = path.join(dir, file);
    if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(cut).mtimeMs || fs.statSync(out).mtimeMs < fs.statSync(srcF).mtimeMs) {
      // the matting model's mask keeps a 1-3 px fringe of the wall behind the speaker (a white outline when the head moves, the
      // user 2026-12-01): the mask is choked 3 px and softened 1 px before it cuts the head out (measured on c08: fringe gone)
      const graph = `[0:v]format=rgba,alphaextract${cfg.speaker.choke === 0 ? "" : ",erosion,erosion,erosion,gblur=sigma=1"},tpad=stop_mode=clone:stop_duration=2[ca];color=c=black:s=${sw}x${sh}:r=30,drawbox=x=${bx}:y=${by}:w=${bw}:h=${bh}:color=white:t=fill,format=gray[box];` +
        `[ca][box]blend=all_mode=lighten:shortest=1[am];[1:v]fps=30,format=rgba,tpad=stop_mode=clone:stop_duration=2[sv];[sv][am]alphamerge[o]`;
      const r = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-c:v", "libvpx-vp9", "-ss", String(st.from), "-t", String(r2(d + 0.3)), "-i", cut, "-ss", String(st.from), "-t", String(r2(d + 0.3)), "-i", srcF, "-filter_complex", graph, "-map", "[o]", "-t", String(r2(d + 0.1)), "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-r", "30", "-g", "30", "-keyint_min", "30", "-crf", "18", "-b:v", "0",
        "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", "-an", "-metadata:s:v:0", "alpha_mode=1", out], { encoding: "utf8" });
      if (r.status !== 0) throw new Error("speaker window clip failed: " + r.stderr);
    }
    SPEAKER.push(`      <video id="speaker-cut-${SPEAKER.length}" class="layer speaker-cut" style="transform-origin:0 0;" data-popout="${pop}" src="assets/speaker/${file}" muted playsinline data-start="${st.from}" data-duration="${d}" data-media-start="0" data-track-index="3"></video>`);
  }
}

// ---------- compositions ----------
const MEDIA = [];
for (const m of cfg.screens || []) MEDIA.push(fullMedia(m));
if (cfg.presenter) MEDIA.push(...presenterBlocks(Object.assign({ D }, cfg.presenter)));
const PANEL_KEYS = { url: "URL_TEXT", top: "TOP", h: "H", left: "LEFT", w: "W", bar: "BAR", src: "SRC", focus: "FOCUS", hl: "HIGHLIGHTS", overlay: "OVERLAY", swaps: "SWAPS", header: "HEADER" };
let captionFixes = null;
const seenIds = new Set();
for (const L of cfg.layers) {
  const id = L.id || L.use;
  // two layers with one id share one composition file: the later one silently replaces the earlier one (c06, 2026-12-01)
  if (seenIds.has(id)) throw new Error(`two layers have the id "${id}": give each layer its own id`);
  seenIds.add(id);
  if (!COMPONENTS[L.use]) throw new Error(`layer ${id}: no component named ${L.use} in library/components or library/longform/components`);
  let s = read(COMPONENTS[L.use]);
  if (id !== L.use) s = s.split(L.use).join(id);
  s = setDur(s, L.dur);
  // part builds: the component keeps its whole length as its own clock; the clip on screen is the window
  if (L.fullDur && hasConst(s, "DURATION")) s = setConst(s, "DURATION", String(L.fullDur));
  if (L.use === "screen-panel") {
    if (!L.media) throw new Error(`screen-panel ${id}: media is missing (a recording: h.rec("file.mp4"))`);
    MEDIA.push(screenMedia({ id, start: L.start, dur: L.dur, src: L.media.src, kind: L.media.kind || "video", mediaStart: (L.media.from || 0) + (L.offset || 0),
      top: L.top, h: L.h, left: L.left, w: L.w, bar: L.bar, srcSize: L.src || { w: 1280, h: 944 }, focus: L.focus, entrance: L.entrance || "corner", track: 4 }));
    const p = Object.assign({ src: { w: 1280, h: 944 }, hl: [] }, L);
    for (const [k, c] of Object.entries(PANEL_KEYS)) if (p[k] !== undefined) s = setConst(s, c, J(p[k]));
    s = setConst(s, "ENTRANCE", J(L.entrance || "corner"));
    s = setConst(s, "CURSOR", String(L.cursor !== false));
  }
  for (const [k, v] of Object.entries(L.set || {})) s = setConst(s, k, J(v));
  for (const [a, b] of L.replace || []) { if (!s.includes(a)) throw new Error(`layer ${id}: replace text not found: ${a}`); s = s.replace(a, b); }
  // shared library code inlined into the component (after the consts are set, so its own names never collide with them)
  s = s.replace(/\/\*INLINE:([^*]+)\*\//g, (m, f) => read(path.join(root, f.trim())));
  // part builds: a clip already running at the window start plays from its own time OFFSET (its timeline is wrapped)
  if (L.offset > 0) {
    const wrap = `    <script>
      (function () {   // part build: this clip starts ${L.offset} s into its own timeline
        const inner = window.__timelines[${J(id)}], OFFSET = ${L.offset}, LEN = ${L.dur}, P = { t: 0 };
        const outer = gsap.timeline({ paused: true });
        inner.seek(OFFSET, false);
        outer.fromTo(P, { t: 0 }, { t: LEN, duration: LEN, ease: "none", immediateRender: false, onUpdate: function () { inner.seek(OFFSET + P.t, false); } }, 0);
        window.__timelines[${J(id)}] = outer;
      })();
    </script>
`;
    const at = s.lastIndexOf("</template>"), close = s.lastIndexOf("</div>", at);
    if (at < 0 || close < 0) throw new Error(`layer ${id}: cannot wrap its timeline for --part (no </div></template> at the end)`);
    s = s.slice(0, close) + wrap + "  " + s.slice(close);
  }
  if (L.use === "captions") captionFixes = L.fixes || [];
  write(path.join(comp, id + ".html"), s);
}

// ---------- index.html ----------
// format: "vertical" (reels, 1080x1920, default) | "horizontal" (long-form YouTube, 1920x1080)
const [FW, FH] = cfg.format === "horizontal" ? [1920, 1080] : [1080, 1920];
// any component works in any format: a component drawn for the other canvas (a long-form scene in a reel, a reel card in a
// long-form video) keeps its own size and is scaled into this one. Default: fit the frame, centred; `fit: { scale, x, y }`
// in beats.js places it (x, y = its top-left on this canvas). Its timeline and motion are unchanged.
const nativeSize = (use) => { const t = read(COMPONENTS[use]); const m = t.match(/data-width="(\d+)"\s+data-height="(\d+)"/); return m ? [+m[1], +m[2]] : [FW, FH]; };
const el = (L) => {
  const id = L.id || L.use, [nw, nh] = nativeSize(L.use);
  let size = `data-width="${FW}" data-height="${FH}"`;
  // `fit` also scales a component of this canvas (e.g. a tall reel card made smaller to sit in the split layout's stage)
  if (nw !== FW || nh !== FH || L.fit) {
    const f = L.fit || {}, sc = f.scale ?? Math.min(FW / nw, FH / nh);
    const x = f.x ?? r2((FW - nw * sc) / 2), y = f.y ?? r2((FH - nh * sc) / 2);
    size = `data-width="${nw}" data-height="${nh}" style="transform-origin:0 0;transform:translate(${x}px,${y}px) scale(${sc});width:${nw}px;height:${nh}px;"`;
  }
  return `      <div id="${id}" class="layer" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${L.start}" data-duration="${L.dur}" data-track-index="${L.track}" ${size}></div>`;
};
let n = 0;
const sfx = (cfg.sfx || []).map((x) => `      <audio id="sfx${n++}" data-start="${x.at}" data-duration="${x.dur}" data-track-index="${x.track}" src="assets/sfx/${x.file}.wav" data-volume="${x.volume ?? 0.55}"></audio>`);
let idx = read(path.join(proj, "index.html"));
const need = (m) => { if (!idx.includes(m)) throw new Error("index.html: marker " + m + " is missing (start from library/templates/reel-vertical)"); };
need("<!-- LAYERS-START -->"); need("<!-- SFX-START -->");
idx = idx.replace(/<!-- LAYERS-START -->[\s\S]*?<!-- LAYERS-END -->/, () => "<!-- LAYERS-START -->\n" + cfg.layers.map(el).join("\n\n") + "\n      <!-- LAYERS-END -->");
idx = idx.replace(/<!-- SFX-START -->[\s\S]*?<!-- SFX-END -->/, () => "<!-- SFX-START -->\n" + (fxEl ? [fxEl] : sfx).join("\n") + "\n      <!-- SFX-END -->");
// source audio: the cleaned voice (library/sound.js) when sound.voice is on, else the take itself
// (long-form: cfg.audio = the narration file, e.g. "assets/narration.wav")
idx = idx.replace(/(<audio[^>]*id="source-audio"[^>]*src=")[^"]+"/, "$1" + (voiceSrc || cfg.audio || "assets/source.mp4") + '"');
// part builds play a narration file cut at the window (assets/part-audio.wav) from 0; a whole build plays the full file.
// (2026-11-29: a part used to make voice.wav only part-long, so data-media-start pointed past its end and the render's audio
// mix failed with "Queue input is backward in time"; voice.wav is now always whole, and a part plays its own cut.)
idx = idx.replace(/(<audio[^>]*id="source-audio")( data-media-start="[0-9.]+")?/, "$1");
if (PART) {
  const full = path.join(proj, voiceSrc || cfg.audio || "assets/source.mp4"), cutA = path.join(proj, "assets", "part-audio.wav");
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", String(PART.from), "-t", String(D), "-i", full, "-vn", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", cutA], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("part narration cut failed: " + r.stderr);
  idx = idx.replace(/(<audio[^>]*id="source-audio"[^>]*src=")[^"]+"/, "$1assets/part-audio.wav\"");
}
if (cfg.framing) idx = setConst(idx, "FRAMING", J(cfg.framing));
// beats.js duration drives the reel length: root composition and the source video clip
idx = idx.replace(/(<div[^>]*id="root"[^>]*data-duration=")[0-9.]+"/, "$1" + D + '"');
idx = idx.replace(/(<video[^>]*id="source"[^>]*data-duration=")[0-9.]+"/, "$1" + D + '"');
idx = idx.replace(/(<audio[^>]*id="source-audio"[^>]*data-duration=")[0-9.]+"/, "$1" + D + '"');
idx = idx.replace(/(\/\/ SCREEN-MEDIA-END\s*\n\s*tl\.set\(\{\}, \{\}, )[0-9.]+\)/, "$1" + D + ")");
idx = idx.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[0-9.]+\/dist\/gsap\.min\.js/, "assets/gsap.min.js");
// shared motion standard (library/motion.js: measured eases, durations, open-from-centre, rise-in) right after GSAP
if (!idx.includes('src="assets/motion.js"')) idx = idx.replace('<script src="assets/gsap.min.js"></script>', '<script src="assets/gsap.min.js"></script>\n      <script src="assets/motion.js"></script>');
// a video's own colour/font theme: beats.js `theme: { "--lf-accent": "#6b6bff", ... }` -> assets/theme.css, loaded right
// after tokens.css (it overrides the tokens for this video only; every component reads them)
{
  const tf = path.join(proj, "assets", "theme.css"), link = '<link rel="stylesheet" href="assets/theme.css" />';
  if (cfg.theme) {
    write(tf, "/* written by reel:build from beats.js theme */\n:root {\n" + Object.entries(cfg.theme).map(([k, v]) => `  ${k}: ${v};`).join("\n") + "\n}\n");
    if (!idx.includes(link)) idx = idx.replace('<link rel="stylesheet" href="assets/tokens.css" />', '<link rel="stylesheet" href="assets/tokens.css" />\n    ' + link);
  } else idx = idx.split("\n    " + link).join("");
}
idx = writeScreenMedia(idx, MEDIA);
// speaker cut-out clips: right after the screen media (above the cover-panel's green, under cards and captions)
idx = idx.replace(/\s*<!-- SPEAKER-CUT-START -->[\s\S]*?<!-- SPEAKER-CUT-END -->/, "");
if (SPEAKER.length) {
  idx = idx.replace("<!-- SCREEN-MEDIA-END -->", () => "<!-- SCREEN-MEDIA-END -->\n      <!-- SPEAKER-CUT-START -->\n" + SPEAKER.join("\n") + "\n      <!-- SPEAKER-CUT-END -->");
}
// the cut-out follows the same framing as #source
idx = idx.replace(/tl\.(set|to)\("#source(?:, \.speaker-cut)?", /g, (m, fn) => `tl.${fn}("#source${SPEAKER.length ? ", .speaker-cut" : ""}", `);
write(path.join(proj, "index.html"), idx);

// ---------- plan.json: the resolved plan for Hany Studio's editor (os/), whole builds only ----------
// Layers with their component and settings, every sfx at its final time, the bed, the reference. Read-only for tools.
if (!PART) {
  const short = (v) => (typeof v === "string" && v.length > 240 ? v.slice(0, 237) + "…" : v);
  const clean = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === "function" ? undefined : short(v))));
  write(path.join(proj, "plan.json"), JSON.stringify({
    slug, pixelOf: cfg.pixelOf || undefined, builtAt: new Date().toISOString(), preview: PREVIEW_ONLY || undefined, format: cfg.format || "vertical", width: FW, height: FH, duration: D,
    reference: cfg.reference || null, audio: voiceSrc || cfg.audio || "assets/source.mp4", bed: cfg.sound && cfg.sound.bed || null,
    layers: cfg.layers.map((L) => ({ id: L.id || L.use, use: L.use, start: L.start, dur: L.dur, track: L.track, set: clean(L.set || {}), media: L.media ? clean(L.media) : undefined, fit: L.fit || undefined, top: L.top, h: L.h })),
    sfx: (cfg.sfx || []).map((x) => ({ file: x.file, at: x.at, dur: x.dur, track: x.track, volume: x.volume ?? 0.55 })),
    screens: (cfg.screens || []).map((m) => clean({ id: m.id, src: m.src, start: m.start, dur: m.dur })),
    presenter: cfg.presenter ? clean({ speaker: cfg.presenter.speaker.src, screen: cfg.presenter.screen && cfg.presenter.screen.src, frames: cfg.presenter.frames, focus: cfg.presenter.screen && cfg.presenter.screen.focus }) : undefined,
  }, null, 2) + "\n");
}

// ---------- captions: transcript.json words, then spelling fixes ----------
if (captionFixes) {
  const r = run("node", [path.join(root, "scripts", "fill-captions.js"), slug]);
  console.log((r.stdout || "").trim() || (r.stderr || "").trim());
  if (r.status !== 0) process.exit(1);
  const cp = path.join(comp, "captions.html");
  let c = read(cp);
  // [find, replace] fixes the first match; [find, replace, "all"] every match
  for (const [a, b, all] of captionFixes) { if (!c.includes(a)) console.warn("  ⚠ caption fix not found: " + a); c = all === "all" ? c.split(a).join(b) : c.replace(a, b); }
  write(cp, c);
}
console.log(`Built ${slug}: ${cfg.layers.length} layers, ${MEDIA.length} screen recording(s), ${(cfg.sfx || []).length} sfx${fxEl ? " (mixed into fx-mix.wav)" : ""}.`);
for (const s of cfg.notes || []) console.log(s);

// ---------- motion rule (fails the build): every component this video uses + the shared motion code ----------
// (.claude/skills/motion-standard: everything eases out, nothing pops on or off, no ease-in, no linear moves)
{
  const used = [...new Set(cfg.layers.map((L) => COMPONENTS[L.use]))];
  const shared = [path.join(root, "library", "motion.js"), path.join(root, "library", "longform", "kit"), path.join(root, "library", "character", "pixel-rig.js")];
  const bad = require("./motion-lint").run(used.concat(shared));
  if (bad.length) {
    for (const f of bad) console.error(`  ✗ ${f.file}:${f.line}  ${f.rule}  ${f.code}`);
    console.error(`motion rule: ${bad.length} violation(s). Fix them in the component (ease-out tween, never a set) and build again.`);
    process.exit(1);
  }
  console.log(`motion rule: ${used.length} component(s) checked, every motion eases out.`);
}

// ---------- media rules (fails the build) ----------
const g = run("node", [path.join(root, "scripts", "reel-guard.js"), slug]);
console.log((g.stdout || "").trim());
if (g.status !== 0) process.exit(1);
