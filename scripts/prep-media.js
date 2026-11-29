#!/usr/bin/env node
// Prepare a screen recording / B-roll clip for HyperFrames: trim, constant 30 fps, a keyframe every second, yuv420p, faststart, no audio.
// Sparse keyframes made the renderer seek wrongly (frozen or empty frames); every clip used in a reel goes through this.
// Usage: npm run media:prep -- <in.mp4> <out.mp4> [--from <s>] [--to <s>]
const path = require("path");
const fs = require("fs");
const { spawnSync } = require("child_process");
require("./lib/tools"); // makes ffmpeg findable

function prepMedia(input, output, opt = {}) {
  const args = ["-loglevel", "error", "-y"];
  if (opt.from) args.push("-ss", String(opt.from));
  args.push("-i", input);
  if (opt.to != null) args.push("-t", String(opt.to - (opt.from || 0)));
  // No frame blending / motion blur: tried on apinex-reel and rejected by the user. Recordings stay sharp.
  args.push("-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0",
    "-crf", "16", "-preset", "medium", "-an", "-movflags", "+faststart", output);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const r = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error("ffmpeg failed: " + (r.stderr || "").trim());
  return output;
}

if (require.main === module) {
  const a = process.argv.slice(2);
  const flag = (n) => { const i = a.indexOf("--" + n); return i >= 0 ? Number(a[i + 1]) : undefined; };
  const pos = a.filter((x, i) => !x.startsWith("--") && !(i > 0 && a[i - 1].startsWith("--")));
  if (pos.length < 2) { console.error("Usage: npm run media:prep -- <in.mp4> <out.mp4> [--from s] [--to s]"); process.exit(1); }
  prepMedia(path.resolve(pos[0]), path.resolve(pos[1]), { from: flag("from"), to: flag("to") });
  console.log("Prepared: " + pos[1]);
}

module.exports = { prepMedia };
