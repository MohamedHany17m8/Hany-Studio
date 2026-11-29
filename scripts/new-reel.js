#!/usr/bin/env node
// Create a new reel project from library/templates/reel-vertical.
// Usage: npm run reel:new -- <slug> [--video path/to/graded.mp4] [--title "My Reel"] [--duration 30]
// - copies the template (house style: brief, beats.js skeleton of the 8-beat structure) and the brand tokens;
//   reel:build then copies the components, fonts, motion.js, logos and sfx the beats name
// - with --video: copies the video to assets/source.mp4 and uses its real duration
require("./lib/tools");
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf("--" + name);
  return i >= 0 ? args[i + 1] : undefined;
};
const slug = args[0];
if (!slug || slug.startsWith("--") || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('Usage: npm run reel:new -- <slug-lowercase-with-dashes> [--video file] [--title "Title"] [--duration seconds] ');
  process.exit(1);
}

const dest = path.join(root, "video-projects", slug);
if (fs.existsSync(dest)) {
  console.error(`video-projects/${slug} already exists. Pick another slug.`);
  process.exit(1);
}

const tpl = path.join(root, "library", "templates", "reel-vertical");
const comps = path.join(root, "library", "components");
const title = flag("title") || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const date = new Date().toISOString().slice(0, 10);

let duration = Number(flag("duration") || 30);
const video = flag("video");
if (video) {
  const src = path.resolve(video);
  if (!fs.existsSync(src)) {
    console.error("Video not found: " + src);
    process.exit(1);
  }
  try {
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", src]).toString();
    duration = Math.round(parseFloat(out) * 100) / 100;
  } catch (e) {
    console.error("ffprobe failed; using duration " + duration);
  }
}
// CTA runs up to 4 s at the end but never starts before the 3 s hook title has finished.
const ctaStart = Math.round(Math.max(3.5, duration - 4) * 100) / 100;
const ctaDur = Math.round(Math.max(0.5, Math.min(4, duration - ctaStart)) * 100) / 100;
if (duration < 8) console.warn("Warning: videos under ~8 s leave little room for hook + CTA; consider removing one of them.");

fs.mkdirSync(path.join(dest, "compositions", "components"), { recursive: true });
fs.mkdirSync(path.join(dest, "assets", "sfx"), { recursive: true });

const fill = (text) =>
  text
    .replace(/__TITLE__/g, title)
    .replace(/__SLUG__/g, slug)
    .replace(/__DATE__/g, date)
    .replace(/__DURATION__/g, String(duration))
    .replace(/__CTA_START__/g, String(ctaStart))
    .replace(/__CTA_DUR__/g, String(ctaDur));

let index = fs.readFileSync(path.join(tpl, "index.html"), "utf8");
index = index.replace(
  "<!-- SOURCE-VIDEO -->",
  video
    ? `<video id="source" class="layer" data-start="0" data-duration="${duration}" data-track-index="0" src="assets/source.mp4" muted playsinline></video>\n      <audio id="source-audio" data-start="0" data-duration="${duration}" data-track-index="1" src="assets/source.mp4" data-volume="1"></audio>`
    : "<!-- No source video yet. Re-run with --video, or add a <video> on track 0. -->"
);
fs.writeFileSync(path.join(dest, "index.html"), fill(index));
fs.writeFileSync(path.join(dest, "REEL-BRIEF.md"), fill(fs.readFileSync(path.join(tpl, "REEL-BRIEF.md"), "utf8")));
fs.copyFileSync(path.join(tpl, "hyperframes.json"), path.join(dest, "hyperframes.json"));
fs.writeFileSync(path.join(dest, "beats.js"), fill(fs.readFileSync(path.join(tpl, "beats.js"), "utf8"))); // the reel plan: npm run reel:build
fs.writeFileSync(path.join(dest, "meta.json"), JSON.stringify({ id: slug, name: title, createdAt: new Date().toISOString() }, null, 2) + "\n");
fs.copyFileSync(path.join(root, "brand", "tokens.css"), path.join(dest, "assets", "tokens.css"));


// Ingest: the reel master must be 1080x1920 (9:16). Footage exported in a 16:9 timeline with black bars on the sides
// (or top/bottom) is cropped to the real picture and scaled; the original file is never modified.
function ingest(srcPath, dstPath) {
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", srcPath]).toString());
  const { width: w, height: h } = probe.streams[0];
  const target = 9 / 16;
  const ratio = w / h;
  if (Math.abs(ratio - target) < 0.01) {
    if (w === 1080 && h === 1920) { fs.copyFileSync(srcPath, dstPath); return "already 1080x1920"; }
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", srcPath, "-vf", "scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "copy", dstPath]);
    return `scaled ${w}x${h} -> 1080x1920`;
  }
  // detect black bars on 6 s of video, keep the most frequent crop
  const cd = spawnSync("ffmpeg", ["-hide_banner", "-ss", "1", "-t", "6", "-i", srcPath, "-vf", "cropdetect=limit=24:round=2:reset=0", "-an", "-f", "null", "-"], { encoding: "utf8" });
  const counts = {};
  for (const m of (cd.stderr || "").matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)) counts[m[0]] = (counts[m[0]] || 0) + 1;
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (best) {
    const [, cw0, ch0, cx0, cy0] = best[0].match(/crop=(\d+):(\d+):(\d+):(\d+)/).map(Number);
    // Dark footage (black clothing) can make the detector cut the far edge, so when the width is a 9:16 match for the full
    // height (side bars) trust width/x and keep the full height; the same for top/bottom bars.
    let cw = cw0, ch = ch0, cx = cx0, cy = cy0;
    if (Math.abs(cw0 - h * target) <= h * target * 0.04 && cw0 < w * 0.9) { cw = cw0; ch = h; cy = 0; }
    else if (Math.abs(ch0 - w / target) <= (w / target) * 0.04 && ch0 < h * 0.9) { ch = ch0; cw = w; cx = 0; }
    if (Math.abs(cw / ch - target) < 0.04) {
      const cropArg = `crop=${cw}:${ch}:${cx}:${cy}`;
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", srcPath, "-vf", `${cropArg},scale=1080:1920:flags=lanczos`, "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "copy", dstPath]);
      return `source is ${w}x${h} with black bars; real picture ${cw}x${ch} cropped and scaled to 1080x1920 (upscaled ${(1920 / ch).toFixed(2)}x: re-export from the editor as 1080x1920 for full sharpness)`;
    }
  }
  fs.copyFileSync(srcPath, dstPath);
  return `WARNING: ${w}x${h} is not 9:16 and no 9:16 picture was found inside it; copied as is. Re-export the video as 1080x1920.`;
}
let ingestNote = "";
if (video) ingestNote = ingest(path.resolve(video), path.join(dest, "assets", "source.mp4"));
if (ingestNote) console.log("Source: " + ingestNote);

console.log(`Created video-projects/${slug} (duration ${duration}s${video ? ", source video attached" : ", no source video"}).`);
console.log(`Next: edit REEL-BRIEF.md and beats.js, then: npm run reel:build -- ${slug} (and npx hyperframes preview video-projects/${slug})`);
