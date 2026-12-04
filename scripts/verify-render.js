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
// long-form camera presenter (scripts/lib/presenter-video.js): the camera and the screen recording are checked only where the
// FRAMES rows show them (camera: full / window; screen: pip / screen), on the area they fill there
{
  const pv = idx.match(/window\.__pv = (\{[^\n]*\});/);
  const sp = (idx.match(/<video\b[^>]*\bid="pv-speaker-m"[^>]*>/) || [])[0], sc = (idx.match(/<video\b[^>]*\bid="pv-screen-m"[^>]*>/) || [])[0];
  if (pv && sp) {
    const P = JSON.parse(pv[1]), rows = P.frames, D = Number(attr(sp, "data-duration"));
    const FRm = {}; for (const m in P.show) FRm[m] = Object.assign({ o: P.show[m].cam, scr: P.show[m].scr }, P.show[m].rect ? P.rect[P.show[m].rect] : {});
    const spans = (want) => rows.map((r, i) => ({ m: r.mode, a: r.t, b: i + 1 < rows.length ? rows[i + 1].t : D })).map((s) => ({ m: s.m, a: s.a, b: Math.min(s.b, D) })).filter((s) => want(s.m) && s.b - s.a > 1.5);
    const add = (id, tag, list, crop) => {
      if (!tag || !list.length) return;
      // 6 moments spread over the spans (0.8 s in, past the window move), each checked with its own crop
      const total = list.reduce((n, s) => n + (s.b - s.a - 1), 0), ts = [];
      for (let k = 0; k < 6; k++) { let need = (total * (k + 0.5)) / 6; for (const s of list) { const len = s.b - s.a - 1; if (need <= len) { ts.push({ t: s.a + 0.8 + need, m: s.m }); break; } need -= len; } }
      items.push({ id, presenter: true, samples: ts.map((x) => ({ t: +x.t.toFixed(2), crop: crop(x.m) })), ms: Number(attr(tag, "data-media-start") || 0), src: path.join(dir, attr(tag, "src")), start: 0, dur: D });
    };
    const winCrop = (m) => { const f = FRm[m]; return f && f.w < 1900 ? { x: Math.round(f.x + 6), y: Math.round(f.y + 6), w: Math.round(f.w - 12), h: Math.round(f.h - 12) } : null; };
    add("pv-speaker", sp, spans((m) => FRm[m] && FRm[m].o > 0), winCrop);
    // the screen: the whole frame (pip / screen) or the side layout's card (P.srect), checked right of Claude Code's panel
    const scrCrop = (m) => { const G = P.srect && P.show[m].srect && P.srect[P.show[m].srect]; if (!G || G.s === 1) return { x: 520, y: 0, w: 1400, h: 1080 };
      return { x: Math.round(G.x + 520 * G.s), y: Math.round(G.y + 8), w: Math.round(1400 * G.s - 8), h: Math.round(1080 * G.s - 16) }; };
    add("pv-screen", sc, spans((m) => FRm[m] && FRm[m].scr > 0), scrCrop);
  }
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
  // a screen media block fades out over its last 0.4 s (screen-media.js): its last sample is taken before that fade, or a
  // darker clip reads as "blank" while it is only fading (2026-12-02, walls of reels)
  const a = it.start + Math.min(0.35, it.dur / 3), b = it.start + it.dur - (it.popout || it.presenter || it.id === "source" ? 0.05 : Math.min(0.45, it.dur / 3));
  const ts = it.samples ? it.samples.map((s) => s.t) : Array.from({ length: 6 }, (_, k) => +(a + ((b - a) * k) / 5).toFixed(3));
  const rend = ts.map((t, k) => grab(out, t, it.samples ? it.samples[k].crop : it.crop));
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
// the very end: the last 0.5 s must not go black where the camera is (hany-studio-explainer 2026-11-29: the renderer dropped the
// camera's last 10 frames, 0.33 s of black at the very end, which the in-span samples missed). Fix without a re-render: hold
// the last good frame (ffmpeg trim=end_frame=N,tpad=stop_mode=clone:stop=K), see brand/longform.md.
{
  const sp = items.find((x) => x.id === "pv-speaker" || x.id === "source");
  if (sp) {
    const D = sp.start + sp.dur, ts = [0.45, 0.3, 0.15, 0.05].map((d) => +(D - d).toFixed(3));
    const dark = ts.filter((t) => { const b = grab(out, t, { x: 560, y: 140, w: 800, h: 600 }); return b && stats(b).mean < 12; });
    if (dark.length) { fail++; console.log(`  ✗ last frames: the camera is BLACK at ${dark.join(", ")} s (the end of the video)`); }
    else console.log("  ✓ last frames: the camera is on screen to the end");
  }
}
console.log(fail ? `reel:verify failed (${fail} video(s)).` : `reel:verify passed (${items.length} video(s) on screen and moving where the source moves).`);
process.exit(fail ? 1 : 0);
