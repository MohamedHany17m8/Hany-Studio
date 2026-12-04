#!/usr/bin/env node
// Turn a finished video (reel, clip, or camera long-form) into its PIXEL VERSION: the same voice, words, graphics, captions,
// screen recordings and sounds, with the pixel character talking in place of the camera.
// Usage: npm run pixel:convert -- <slug> [--plan] [--no-build] [--force]
//   --plan      only say what it found (the sources) and what it would make (JSON)
//   --no-build  make the files, skip reel:build
// It writes a NEW project video-projects/<slug>--pixel and never changes the original:
//   1. sources   finds the take / camera, the voice, the word timings, the screen recordings and the layout (beats.js)
//   2. copy      everything the build needs except the camera take (and nothing that the build makes again)
//   3. speaker   the pixel talking video from the voice + words (scripts/lib/pixel-speaker.js)
//   4. beats.js  = h.pixelVersion(<the original's beats>): a later edit of the original is picked up by the next run
//   5. build     npm run reel:build. It stops at the preview: rendering is the user's decision (Hany Studio, Edit page).
// Progress lines for tools start with "@ " (step, percent): Hany Studio's Character > Convert page reads them.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
require("./lib/tools");
const { makeHelpers } = require("./lib/reel-helpers");
const PS = require("./lib/pixel-speaker");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2], has = (f) => process.argv.includes("--" + f);
if (!slug || slug.startsWith("--")) { console.error("Usage: npm run pixel:convert -- <slug> [--plan] [--no-build]"); process.exit(1); }
const of = path.join(root, "video-projects", slug), proj = of + "--pixel";
const fail = (m) => { console.error("✗ " + m); process.exit(1); };
const step = (s, pct) => console.log(`@ ${s}${pct == null ? "" : " " + pct}`);
const size = (f) => { try { return fs.statSync(f).size; } catch { return 0; } };
if (!fs.existsSync(path.join(of, "beats.js"))) fail(`video-projects/${slug} has no beats.js: only videos built in this project can be converted`);

// ---------- 1. sources ----------
const cfg = require(path.join(of, "beats.js"))(makeHelpers(root, of));
const kind = PS.kindOf(cfg), rel = (f) => path.relative(root, f).split(path.sep).join("/");
const src = [];
const add = (what, f, need, note) => src.push({ what, path: rel(f), ok: fs.existsSync(f), need: !!need, note: note || null });
if (kind === "reel") add("Your take (picture is replaced, voice is kept)", path.join(of, "assets", "source.mp4"), true);
if (kind === "camera") { add("Your camera (replaced)", path.join(of, cfg.presenter.speaker.src), false); add("Your voice (kept)", path.join(of, cfg.audio || "assets/narration.wav"), true); if (cfg.presenter.screen) add("Screen recording (kept)", path.join(of, cfg.presenter.screen.src), true); }
add("Every word and its time", path.join(of, "transcript.json"), true);
add("The edit: graphics, captions, sounds", path.join(of, "beats.js"), true);
const plan = { slug, to: slug + "--pixel", kind, duration: cfg.duration, format: cfg.format || "vertical", layers: (cfg.layers || []).length, sources: src,
  ok: (kind === "reel" || kind === "camera") && src.every((s) => s.ok || !s.need) };
if (has("plan")) { console.log(JSON.stringify(plan, null, 2)); process.exit(0); }
if (kind === "pixel") fail(`${slug} is already presented by the pixel character`);
if (kind === "none") fail(`${slug}: nobody talks on camera in this video, nothing to replace`);
const missing = src.filter((s) => s.need && !s.ok);
if (missing.length) fail("sources not found: " + missing.map((s) => s.path).join(", "));
step("sources 100");
for (const s of src) console.log(`  ${s.ok ? "found" : "missing"}  ${s.what}: ${s.path}`);

// a folder of that name that is not a pixel version of this video is never touched
const metaF = path.join(proj, "meta.json");
if (fs.existsSync(proj)) { let m = {}; try { m = JSON.parse(fs.readFileSync(metaF, "utf8")); } catch { /* none */ } if (m.pixelOf !== slug) fail(`video-projects/${slug}--pixel exists and is not a pixel version of ${slug}: rename it first`); }

// ---------- 2. copy what the build needs ----------
const skipDir = new Set(["renders", "snapshots", "studio", "clips", "compositions", ".thumbnails", ".waveform-cache", ".transcode-cache"]);
const camera = kind === "camera" ? path.normalize(path.join(of, cfg.presenter.speaker.src)) : null;
const skipFile = (f) => {
  const r = rel(f).slice(("video-projects/" + slug + "/").length);
  return /^assets\/(source\.mp4|speaker-cut\.webm|part-audio\.wav)$/.test(r) || r.startsWith("assets/speaker/") || (camera && path.normalize(f) === camera)
    || /^(beats\.js|plan\.json|lipsync\.json|meta\.json|post\.json|[A-Z-]*\.md)$/.test(r) || /\.(part\.mp4|log)$/.test(r);
};
const jobs = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) { if (!skipDir.has(e.name)) walk(f); } else if (!skipFile(f)) jobs.push(f);
  }
})(of);
const todo = jobs.map((f) => ({ f, to: path.join(proj, path.relative(of, f)) })).filter(({ f, to }) => {
  // index.html is written again by the build: copied only once, so its markers stay
  if (path.basename(f) === "index.html" && fs.existsSync(to)) return false;
  const a = fs.statSync(f); if (!fs.existsSync(to)) return true; const b = fs.statSync(to); return b.size !== a.size || Math.abs(b.mtimeMs - a.mtimeMs) > 2000;
});
const bytes = todo.reduce((n, j) => n + size(j.f), 0); let doneB = 0;
step("copy", 0);
for (const { f, to } of todo) {
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(f, to);
  const st = fs.statSync(f); fs.utimesSync(to, st.atime, st.mtime);      // the build's caches go by time
  doneB += st.size; if (bytes) step("copy", Math.round((doneB / bytes) * 100));
}
step("copy", 100);
console.log(`  ${todo.length} file(s) copied (${(bytes / 1048576).toFixed(0)} MB)`);
let om = {}; try { om = JSON.parse(fs.readFileSync(path.join(of, "meta.json"), "utf8")); } catch { /* none */ }
fs.writeFileSync(metaF, JSON.stringify({ id: slug + "--pixel", name: (om.name || slug) + " (pixel)", createdAt: fs.existsSync(metaF) ? JSON.parse(fs.readFileSync(metaF, "utf8")).createdAt : new Date().toISOString(),
  format: cfg.format || "vertical", pixelOf: slug }, null, 2) + "\n");
const beats = `// PIXEL VERSION of ${slug}: the same edit, presented by the pixel character instead of the camera (npm run pixel:convert).
// The edit itself lives in video-projects/${slug}/beats.js: change it there, then run  npm run pixel:convert -- ${slug}
// Own settings of this version: look (character), seed (other gesture choices), acts: [{ t, pose, dur }] (extra gestures).
module.exports = (h) => h.pixelVersion(require("../${slug}/beats.js")(h), { of: "${slug}" });
`;
const beatsF = path.join(proj, "beats.js");
if (!fs.existsSync(beatsF)) fs.writeFileSync(beatsF, beats);
const briefF = path.join(proj, "BRIEF.md");
if (!fs.existsSync(briefF)) fs.writeFileSync(briefF, `# ${om.name || slug} (pixel version)

Made ${new Date().toISOString().slice(0, 10)} by \`npm run pixel:convert -- ${slug}\` from \`video-projects/${slug}\` (never changed by it).
The voice, words, captions, graphics, screen recordings and sounds are the original's; the camera is replaced by the pixel
character: lip sync and gestures come from the voice and \`transcript.json\` (\`scripts/lib/pixel-speaker.js\`).

- Edit the video in \`video-projects/${slug}/beats.js\`, then convert again.
- Only this version's own choices (look, seed, extra gestures) are in this folder's \`beats.js\`.
- Screen recordings and photos that show the real person are not changed.
`);

// ---------- 3. the pixel speaker ----------
(async () => {
  const h = makeHelpers(root, proj);
  delete require.cache[require.resolve(path.join(of, "beats.js"))];
  const base = require(path.join(of, "beats.js"))(h);
  let opts = { of: slug };
  // the version's own options (look, seed, acts) are the ones its beats.js passes to h.pixelVersion
  require(beatsF)(Object.assign(Object.create(h), h, { pixelVersion: (c, o) => { opts = o; return c; } }));
  const p = PS.plan(h, base, opts);
  step("speaker", 0);
  if (has("force")) for (const f of p.files) fs.rmSync(f.out + ".key", { force: true });
  const n = p.files.length; let i = 0;
  const made = await PS.makeFiles(p, (name, pct, s) => { step("speaker", Math.round(((i + pct / 100) / n) * 100)); if (pct === 100) { i++; console.log(`  ${name}: ${s.toFixed(0)} s`); } });
  step("speaker", 100);
  console.log(made ? `  pixel speaker: ${p.data.mouth.length} mouth changes, ${p.data.acts.length} gestures` : "  pixel speaker: up to date");
  if (has("no-build")) return;
  // ---------- 4. build (preview) ----------
  step("build", 0);
  const r = spawnSync(process.execPath, [path.join(__dirname, "build-reel.js"), slug + "--pixel"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
  console.log(((r.stdout || "") + (r.stderr || "")).trim());
  if (r.status !== 0) fail("the build failed");
  step("build", 100);
  console.log(`Preview: http://localhost:4321/#/edit?project=${slug}--pixel   (nothing is rendered until you ask)`);
})().catch((e) => fail(e.stack || String(e)));
