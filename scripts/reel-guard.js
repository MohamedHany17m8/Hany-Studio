#!/usr/bin/env node
// Guard against media that renders wrong. Run before check/render (npm run reel:check runs it first). Exit 1 on any error.
// Usage: npm run reel:guard -- <slug>
// Errors:
//  - a <video> or screenshot <img> inside compositions/*.html (nested media: preview and render time it differently -> black/empty)
//  - a screen-panel composition with no matching top-level media block (scripts/lib/screen-media.js)
//  - a top-level <video> whose file is missing, too short for data-media-start + data-duration, has a keyframe gap over 1.1 s
//    (fix: npm run media:prep), or a variable frame rate
// Warning:
//  - screenshots (<img>) used as screen media: allowed only when no recording exists (say so in the brief)
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
require("./lib/tools");

const slug = process.argv[2];
if (!slug) { console.error("Usage: npm run reel:guard -- <slug>"); process.exit(1); }
const dir = path.join(__dirname, "..", "video-projects", slug);
const idx = fs.readFileSync(path.join(dir, "index.html"), "utf8").replace(/<!--[\s\S]*?-->/g, ""); // comments may mention <video>
const errors = [], warns = [];
const attr = (tag, n) => { const m = tag.match(new RegExp("\\s" + n + '="([^"]*)"')); return m ? m[1] : null; };

// 1. no media inside compositions
const compDir = path.join(dir, "compositions");
const panels = [];
if (fs.existsSync(compDir)) for (const f of fs.readdirSync(compDir).filter((x) => x.endsWith(".html"))) {
  const s = fs.readFileSync(path.join(compDir, f), "utf8");
  const body = s.replace(/<!--[\s\S]*?-->/g, "");
  if (/<video\b/i.test(body)) errors.push(`compositions/${f}: contains a <video>. Nested video renders black/empty (preview and render time it differently). Put it on the main timeline with scripts/lib/screen-media.js.`);
  if (/<img\b[^>]*src="assets\/broll\//i.test(body)) errors.push(`compositions/${f}: contains a screenshot <img> from assets/broll. Screen media goes on the main timeline (scripts/lib/screen-media.js).`);
  if (/class="sp-card"/.test(body)) panels.push(f.replace(/\.html$/, ""));
}
// 2. every screen panel has its media block
const mediaIds = [...idx.matchAll(/data-screen-media="([^"]+)"/g)].map((m) => m[1]);
for (const p of panels) if (idx.includes(`data-composition-id="${p}"`) && !mediaIds.includes(p)) errors.push(`${p}: screen panel has no top-level media block (data-screen-media="${p}").`);
for (const id of mediaIds) if (idx.includes(`<img id="sm-${id}-m"`)) warns.push(`${id}: uses a still screenshot, not a recording.`);

// 3. top-level videos
const probe = (file, args) => spawnSync("ffprobe", ["-v", "error", ...args, file], { encoding: "utf8", maxBuffer: 1 << 26 }).stdout || "";
for (const m of idx.matchAll(/<video\b[^>]*>/g)) {
  const tag = m[0], id = attr(tag, "id") || "?", src = attr(tag, "src");
  const start = Number(attr(tag, "data-start") || 0), d = Number(attr(tag, "data-duration") || 0), ms = Number(attr(tag, "data-media-start") || 0);
  const file = path.join(dir, src || "");
  if (!src || !fs.existsSync(file)) { errors.push(`${id}: file not found (${src}).`); continue; }
  const dur = Number(probe(file, ["-show_entries", "format=duration", "-of", "csv=p=0"]).trim());
  if (d && dur + 0.04 < ms + d) errors.push(`${id}: clip is ${dur.toFixed(2)} s but needs ${(ms + d).toFixed(2)} s (data-media-start ${ms} + data-duration ${d}).`);
  const rates = probe(file, ["-select_streams", "v:0", "-show_entries", "stream=r_frame_rate,avg_frame_rate", "-of", "csv=p=0"]).trim().split(",");
  const fr = (x) => { const [a, b] = (x || "0/1").split("/").map(Number); return b ? a / b : 0; };
  if (rates.length === 2 && Math.abs(fr(rates[0]) - fr(rates[1])) > 0.5) errors.push(`${id}: variable frame rate (${rates.join(" vs ")}). Run npm run media:prep.`);
  if (id === "source") continue; // the speaker take is long; keyframes checked on screen media only
  // speaker cut-outs must keep their alpha channel, or the clip covers the scene with an opaque rectangle
  if (/\bspeaker-cut\b/.test(tag) && !/alpha_mode=1/i.test(probe(file, ["-select_streams", "v:0", "-show_entries", "stream_tags", "-of", "default=nw=1"]))) errors.push(`${id}: speaker cut-out has no alpha channel (expected VP9 WebM with alpha_mode=1). Rebuild with npm run reel:build.`);
  const keys = probe(file, ["-select_streams", "v:0", "-skip_frame", "nokey", "-show_entries", "frame=pts_time", "-of", "csv=p=0"]).trim().split(/\r?\n/).map(Number).filter((x) => !isNaN(x));
  keys.push(dur);
  let gap = 0; for (let i = 1; i < keys.length; i++) gap = Math.max(gap, keys[i] - keys[i - 1]);
  if (gap > 1.1) errors.push(`${id}: keyframe gap ${gap.toFixed(2)} s (max 1.1). Run npm run media:prep -- ${src} <out>.`);
}

for (const w of warns) console.log("  ⚠ " + w);
for (const e of errors) console.log("  ✗ " + e);
console.log(errors.length ? `reel:guard failed (${errors.length} error(s)).` : `reel:guard passed (${mediaIds.length} screen media block(s), ${panels.length} panel(s)).`);
process.exit(errors.length ? 1 : 0);
