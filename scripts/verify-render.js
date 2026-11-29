#!/usr/bin/env node
// After a render: prove every video is really on screen in the MP4 (not black, not empty, not frozen).
// Usage: npm run reel:verify -- <slug> [renders/<file>.mp4]
// For each top-level <video> (screen media blocks: their data-rect; the speaker #source: the full frame minus nothing), samples 6
// moments inside its window in the render (skipping the 0.35 s entrance) and checks:
//   BLANK   - the area is a flat colour (std dev < 5)
//   FROZEN  - the source clip moves in that window but the rendered area does not change at all
// Exit 1 on any failure. Run it after every render; finish-reel requires it.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
require("./lib/tools");

const slug = process.argv[2];
if (!slug) { console.error("Usage: npm run reel:verify -- <slug> [render.mp4]"); process.exit(1); }
const dir = path.join(__dirname, "..", "video-projects", slug);
const out = process.argv[3] ? path.resolve(process.argv[3]) : path.join(dir, "renders", slug + ".mp4");
if (!fs.existsSync(out)) { console.error("Render not found: " + out); process.exit(1); }
const idx = fs.readFileSync(path.join(dir, "index.html"), "utf8").replace(/<!--[\s\S]*?-->/g, ""); // comments may mention <video>
const attr = (tag, n) => { const m = tag.match(new RegExp("\\s" + n + '="([^"]*)"')); return m ? m[1] : null; };

const N = 24; // sample size (N x N grey)
function grab(file, t, crop) {
  const vf = (crop ? `crop=${crop.w}:${crop.h}:${crop.x}:${crop.y},` : "") + `scale=${N}:${N}:flags=area,format=gray`;
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-ss", String(Math.max(0, t)), "-i", file, "-frames:v", "1", "-vf", vf, "-f", "rawvideo", "-"], { maxBuffer: 1 << 20 });
  return r.stdout && r.stdout.length === N * N ? r.stdout : null;
}
const stats = (b) => { let s = 0, q = 0; for (const v of b) { s += v; q += v * v; } const m = s / b.length; return { mean: m, std: Math.sqrt(Math.max(0, q / b.length - m * m)) }; };
const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };

const items = [];
// attribute order is not fixed (the preview studio inserts data-hf-id first), so match the tag, then read attributes
for (const m of idx.matchAll(/<div\b[^>]*\bid="sm-([^"]+)"[^>]*\bdata-rect="([^"]+)"[\s\S]*?<(video|img)\b([^>]*)>/g)) {
  if (m[3] !== "video") continue;
  const [x, y, w, h] = m[2].split(",").map(Number);
  const tag = "<video" + m[4];
  items.push({ id: m[1], crop: { x, y, w, h }, start: Number(attr(tag, "data-start")), dur: Number(attr(tag, "data-duration")), ms: Number(attr(tag, "data-media-start") || 0), src: path.join(dir, attr(tag, "src")) });
}
const srcTag = (idx.match(/<video\b[^>]*\bid="source"[^>]*>/) || [])[0];
// a video that exists in index.html but was not found by the patterns above must not pass silently
const allVideos = (idx.match(/<video\b/g) || []).length;
if (!items.length && allVideos) { console.log(`  ✗ found ${allVideos} <video> tag(s) in index.html but could not read any of them`); process.exit(1); }
// speaker cut-outs: the strip above the window (data-popout) must show the head, not only the background
for (const m of idx.matchAll(/<video\b[^>]*\bclass="[^"]*\bspeaker-cut\b[^"]*"[^>]*>/g)) {
  const tag = m[0], pop = attr(tag, "data-popout");
  if (!pop) continue;
  const [x, y, w, h] = pop.split(",").map(Number);
  items.push({ id: attr(tag, "id"), crop: { x, y, w, h }, start: Number(attr(tag, "data-start")), dur: Number(attr(tag, "data-duration")), ms: Number(attr(tag, "data-media-start") || 0), src: null, popout: true });
}
if (srcTag) items.push({ id: "source", crop: null, start: Number(attr(srcTag, "data-start") || 0), dur: Number(attr(srcTag, "data-duration")), ms: Number(attr(srcTag, "data-media-start") || 0), src: path.join(dir, attr(srcTag, "src")), speaker: true });

let fail = 0;
for (const it of items) {
  const a = it.start + Math.min(0.35, it.dur / 3), b = it.start + it.dur - 0.05;
  const ts = Array.from({ length: 6 }, (_, k) => +(a + ((b - a) * k) / 5).toFixed(3));
  const rend = ts.map((t) => grab(out, t, it.crop));
  const srcf = it.src ? ts.map((t) => grab(it.src, it.ms + (t - it.start), null)) : [];
  const problems = [];
  if (rend.some((x) => !x)) problems.push("could not read frames");
  else if (it.popout) {
    // share of the strip that differs from its own median (= the background): the popped-out head
    const fg = rend.map((b) => { const s = [...b].sort((p, q) => p - q), med = s[s.length >> 1]; return b.filter((v) => Math.abs(v - med) > 25).length / b.length; });
    const missing = fg.filter((f) => f < 0.03).length;
    if (missing > 3) problems.push(`HEAD NOT POPPING OUT above the window in ${missing}/6 samples (cut-out missing, hidden or framed too low)`);
    it.info = `head covers ${(Math.min(...fg) * 100).toFixed(0)}-${(Math.max(...fg) * 100).toFixed(0)}% of the strip above the window`;
  } else {
    // speaker: graphics may cover it in some beats, so only the whole frame is checked for life (not blank)
    const blank = rend.filter((x) => stats(x).std < 5).length;
    if (!it.speaker && blank > 0) problems.push(`BLANK in ${blank}/6 samples`);
    const rMove = Math.max(...rend.slice(1).map((x, i) => diff(x, rend[i])));
    const sMove = srcf.every(Boolean) ? Math.max(...srcf.slice(1).map((x, i) => diff(x, srcf[i]))) : 0;
    if (!it.speaker && sMove > 1.5 && rMove < 0.3) problems.push(`FROZEN (source moves ${sMove.toFixed(1)}, render ${rMove.toFixed(1)})`);
    it.info = `std ${Math.min(...rend.map((x) => stats(x).std)).toFixed(1)}+, render change ${rMove.toFixed(1)}, source change ${sMove.toFixed(1)}`;
  }
  if (problems.length) fail++;
  console.log(`  ${problems.length ? "✗" : "✓"} ${it.id} ${it.start}-${(it.start + it.dur).toFixed(2)}s  ${problems.join("; ") || it.info}`);
}
console.log(fail ? `reel:verify failed (${fail} video(s)).` : `reel:verify passed (${items.length} video(s) on screen and moving where the source moves).`);
process.exit(fail ? 1 : 0);
