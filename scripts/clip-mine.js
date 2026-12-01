// npm run clip:mine -- <slug>   (skill clip-reels, step 1; plan in brand/clipping-plan.md)
// Reads a finished long video's project and writes, in video-projects/<slug>/clips/:
//   signals.json     voice energy (0.05 s), screen + camera motion (1 s) — cached, measured once
//   sentences.json   sentences cut from the word timings (ids s0..sN) with their signals
//   transcript.md    what the agent reads to choose moments: chapters, numbered sentences, times, signals, and the
//                    graphics the long edit placed there (English labels = what each moment is about)
//   candidates.json  the engine's hints: the best non-overlapping 25-45 s windows by signals (not a verdict)
//   chunks/NN.md     for videos over 30 min: 5-min parts with 1 min of look-ahead
// The agent then writes clips/picks.json (sentence ranges) and runs npm run clip:check.
const fs = require("fs");
const path = require("path");
const { voiceEnergy, keyframeMotion, sentences, FR } = require("./lib/clip-signals");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2];
if (!slug) { console.error("usage: npm run clip:mine -- <slug>"); process.exit(1); }
const proj = path.join(root, "video-projects", slug);
const out = path.join(proj, "clips");
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
if (!fs.existsSync(path.join(proj, "transcript.json"))) { console.error(`no transcript.json in ${proj}`); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

const words = J(path.join(proj, "transcript.json")).words;
const plan = fs.existsSync(path.join(proj, "plan.json")) ? J(path.join(proj, "plan.json")) : { layers: [] };
const D = plan.duration || words[words.length - 1].e;
const pick = (...c) => c.find((f) => f && fs.existsSync(path.join(proj, f)));
const voiceF = pick("assets/voice.wav", plan.audio, "assets/narration.wav", "assets/source.mp4");
const pres = plan.presenter || {};
const screenF = pick(pres.screen, "assets/broll/screen.mp4");
const camF = pick(pres.speaker, "assets/source.mp4", "assets/broll/speaker.mp4");
if (!voiceF) { console.error("no audio found (assets/voice.wav / narration.wav / source.mp4)"); process.exit(1); }

// ---------- signals (cached by file size + mtime) ----------
const stamp = (f) => { if (!f) return null; const s = fs.statSync(path.join(proj, f)); return f + ":" + s.size + ":" + Math.round(s.mtimeMs); };
const key = [voiceF, screenF, camF].map(stamp).join("|");
const sigF = path.join(out, "signals.json");
let sig = fs.existsSync(sigF) ? J(sigF) : null;
if (!sig || sig.key !== key) {
  const t0 = Date.now();
  console.log(`measuring voice energy (${voiceF})…`);
  sig = { key, frame: FR, energy: voiceEnergy(path.join(proj, voiceF)) };
  if (screenF) { console.log(`measuring screen motion (${screenF}, keyframes)…`); sig.screen = keyframeMotion(path.join(proj, screenF)); }
  if (camF) { console.log(`measuring camera motion (${camF}, keyframes)…`); sig.camera = keyframeMotion(path.join(proj, camF)); }
  fs.writeFileSync(sigF, JSON.stringify(sig));
  console.log(`signals measured in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

// ---------- the long edit: modes, chapters, graphics ----------
const frames = (pres.frames || []).slice().sort((a, b) => a.t - b.t);
const modeAt = (t) => { let m = frames.length ? frames[0].mode : "camera"; for (const f of frames) if (f.t <= t) m = f.mode; else break; return m; };
const clean = (s) => String(s).replace(/\*/g, "").replace(/\s+/g, " ").trim();
const TEXT_KEYS = /^(TEXT|TITLE|SUB|KICKER|LINE\d?|HEAD|label|text|title|sub|kicker|value|name|caption)$/;
function labels(v, acc = []) {
  if (Array.isArray(v)) v.forEach((x) => labels(x, acc));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) {
    if (typeof x === "string" && TEXT_KEYS.test(k) && !/^assets\//.test(x) && x.length > 1) acc.push(clean(x));
    else if (typeof x === "object") labels(x, acc);
  }
  return acc;
}
const SKIP = new Set(["lf-backdrop", "captions", "cover-panel"]);
const graphics = plan.layers.filter((l) => !SKIP.has(l.use)).map((l) => ({
  t: l.start, end: l.start + l.dur, use: l.use.replace(/^lf-/, ""), text: [...new Set(labels(l.set || {}))].join(" · ").slice(0, 140),
})).sort((a, b) => a.t - b.t);
const chapters = [{ t: 0, title: "Opening / hook" }];
for (const l of plan.layers.filter((x) => x.use === "lf-chapters")) {
  const st = (l.set.STEPS || [])[l.set.CURRENT];
  chapters.push({ t: l.start, title: st ? clean(st.label) : "Chapter" });
}
const sub = plan.layers.find((l) => l.use === "lf-subscribe");
if (sub) chapters.push({ t: Math.max(0, sub.start - 100), title: "Outro (estimate)", soft: true });
const chapterAt = (t) => { let c = 0; chapters.forEach((ch, i) => { if (!ch.soft && ch.t <= t) c = i; }); return c; };

// ---------- sentences + their signals ----------
const S = sentences(words, sig.energy);
const NUM = /[0-9٠-٩]/;
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const voiced = (a, b) => { const fr = sig.energy.slice(Math.floor(a / FR), Math.ceil(b / FR)); const top = fr.filter((x) => x > -45); return top.length ? mean(top) : -60; };
const perSec = (arr, a, b) => (arr ? mean(arr.slice(Math.floor(a), Math.max(Math.floor(a) + 1, Math.ceil(b)))) : 0);
for (const s of S) {
  const ws = words.slice(s.w0, s.w1 + 1);
  s.text = ws.map((w) => w.w).join(" ");
  s.dur = +(s.e - s.s).toFixed(2);
  s.words = ws.length;
  s.wps = +(ws.length / Math.max(0.5, s.dur)).toFixed(2);
  s.db = +voiced(s.s, s.e).toFixed(1);
  s.screen = +perSec(sig.screen, s.s, s.e).toFixed(2);
  s.camera = +perSec(sig.camera, s.s, s.e).toFixed(2);
  s.mode = modeAt((s.s + s.e) / 2);
  s.chapter = chapterAt(s.s);
  s.numbers = NUM.test(s.text);
  s.graphics = [];
}
// each graphic belongs to the last sentence that starts before it (0.2 s early: graphics land on their word)
for (const g of graphics) { let k = -1; S.forEach((s, i) => { if (s.s - 0.2 <= g.t) k = i; }); if (k >= 0 && g.t < S[k].e + 1.5) S[k].graphics.push(g); }
const z = (k) => { const v = S.map((s) => s[k]); const m = mean(v), sd = Math.sqrt(mean(v.map((x) => (x - m) ** 2))) || 1; S.forEach((s) => (s[k + "Z"] = +((s[k] - m) / sd).toFixed(2))); };
["db", "wps", "camera", "screen"].forEach(z);
fs.writeFileSync(path.join(out, "sentences.json"), JSON.stringify(S.map(({ graphics: g, ...s }) => Object.assign(s, { graphics: g.map((x) => x.use + ": " + x.text) })), null, 1));

// ---------- transcript.md (what the agent reads) ----------
const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const sgn = (x) => (x >= 0 ? "+" : "") + x.toFixed(1);
function md(list, title) {
  const L = [`# ${title}`, "",
    `Long video: ${slug} · ${D.toFixed(1)} s · ${S.length} sentences · language ${(J(path.join(proj, "transcript.json")).language) || "?"}`,
    "Line: `sID [start–end] dur | energy z, speech-rate z, camera-motion z | mode (full = camera, pip = screen + camera window, hide = full-screen graphic) | words`",
    "`▸` = a graphic the long edit placed there (English label of what the moment says). Whisper mishears names: read the labels.", ""];
  let ch = -1;
  for (const s of list) {
    if (s.chapter !== ch) { ch = s.chapter; L.push("", `## ${chapters[ch].title} (from ${mmss(chapters[ch].t)})`, ""); }
    L.push(`s${s.id} [${mmss(s.s)}–${mmss(s.e)}] ${s.dur.toFixed(1)}s | E${sgn(s.dbZ)} R${sgn(s.wpsZ)} C${sgn(s.cameraZ)} | ${s.mode}${s.numbers ? " | #" : ""} | ${s.text}`);
    for (const g of s.graphics) if (g.text) L.push(`    ▸ ${g.t.toFixed(1)} ${g.use}: ${g.text}`);
  }
  return L.join("\n") + "\n";
}
fs.writeFileSync(path.join(out, "transcript.md"), md(S, `Transcript for clipping — ${slug}`));
if (D > 1800) {
  fs.mkdirSync(path.join(out, "chunks"), { recursive: true });
  for (let a = 0, n = 1; a < D; a += 300, n++) {
    const part = S.filter((s) => s.s >= a && s.s < a + 360);
    fs.writeFileSync(path.join(out, "chunks", String(n).padStart(2, "0") + ".md"),
      md(part, `Chunk ${n}: ${mmss(a)}–${mmss(Math.min(D, a + 300))} (+1 min look-ahead: a moment belongs to the chunk it STARTS in)`));
  }
}

// ---------- candidates: engine hints, not a verdict ----------
const MIN = 25, MAX = 45;
const wins = [];
for (let i = 0; i < S.length; i++) for (let j = i; j < S.length; j++) {
  const dur = S[j].e - S[i].s;
  if (dur > MAX) break;
  if (dur < MIN) continue;
  const part = S.slice(i, j + 1);
  const crosses = part.some((s) => s.chapter !== part[0].chapter);
  const gfx = part.reduce((n, s) => n + s.graphics.length, 0);
  const h = mean(part.map((s) => s.dbZ)) * 0.35 + mean(part.map((s) => s.wpsZ)) * 0.2 + mean(part.map((s) => s.cameraZ)) * 0.1
    + Math.min(1.5, gfx / (dur / 8)) * 0.25 + (part.some((s) => s.numbers) ? 0.15 : 0)
    + Math.max(0, part[0].dbZ) * 0.15 /* a strong first line */ - (crosses ? 0.6 : 0) - (part[0].pauseAfter > 1.5 ? 0.1 : 0);
  wins.push({ i, j, s: S[i].s, e: S[j].e, dur, h, gfx, crosses });
}
wins.sort((a, b) => b.h - a.h);
const kept = [];
const overlap = (a, b) => Math.max(0, Math.min(a.e, b.e) - Math.max(a.s, b.s)) / Math.min(a.e - a.s, b.e - b.s);
for (const w of wins) { if (kept.length >= Math.max(8, Math.ceil(D / 50))) break; if (kept.every((k) => overlap(k, w) < 0.25)) kept.push(w); }
kept.sort((a, b) => a.s - b.s);
const cands = kept.map((w, n) => ({
  id: "k" + String(n + 1).padStart(2, "0"), sentences: [w.i, w.j], start: +w.s.toFixed(2), end: +w.e.toFixed(2), dur: +w.dur.toFixed(1),
  hint: +w.h.toFixed(2), chapter: chapters[S[w.i].chapter].title, crossesChapter: w.crosses,
  modes: [...new Set(S.slice(w.i, w.j + 1).map((s) => s.mode))],
  graphics: S.slice(w.i, w.j + 1).flatMap((s) => s.graphics.map((g) => g.use + ": " + g.text)).slice(0, 12),
  firstLine: S[w.i].text,
}));
fs.writeFileSync(path.join(out, "candidates.json"), JSON.stringify({ slug, duration: D, sentences: S.length, windows: wins.length,
  chapters: chapters.map((c) => ({ t: +c.t.toFixed(2), title: c.title, soft: !!c.soft })),
  media: { voice: voiceF, camera: camF || null, screen: screenF || null }, candidates: cands }, null, 1));

console.log(`${S.length} sentences (median ${[...S].map((s) => s.dur).sort((a, b) => a - b)[S.length >> 1].toFixed(1)} s), ${wins.length} windows of ${MIN}-${MAX} s, ${cands.length} engine candidates`);
console.log(`wrote clips/transcript.md, sentences.json, candidates.json${D > 1800 ? ", chunks/" : ""}`);
console.log(`next: the agent reads clips/transcript.md (skill clip-reels), writes clips/picks.json, then npm run clip:check -- ${slug}`);
