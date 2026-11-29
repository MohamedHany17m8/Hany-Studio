#!/usr/bin/env node
// Dense zoom-in contact sheet for one moment of a reference, to read fast animations.
// Usage: npm run ref:sheet -- <name> <startSeconds> <durationSeconds> [fps=15] [cols=6]
// Output: references/<name>/zoom-<start>-<dur>.jpg  (frames stamped with their time in seconds)
require("./lib/tools");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const [name, start, dur, fpsArg, colsArg] = process.argv.slice(2);
if (!name || start === undefined || dur === undefined) {
  console.error("Usage: npm run ref:sheet -- <name> <startSeconds> <durationSeconds> [fps=15] [cols=6]");
  process.exit(1);
}
const src = path.resolve(__dirname, "..", "references", name, "source.mp4");
if (!fs.existsSync(src)) { console.error("No such reference: " + name); process.exit(1); }
const fps = Number(fpsArg || 15), cols = Number(colsArg || 6), ss = Number(start), d = Number(dur);
const n = Math.max(1, Math.ceil(d * fps));
const rows = Math.ceil(n / cols);
const font = process.platform === "win32" ? "C\\:/Windows/Fonts/arialbd.ttf" : "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
const out = path.join(path.dirname(src), `zoom-${start}-${dur}.jpg`);
const vf = `fps=${fps},scale=360:-2,drawtext=fontfile='${font}':text='%{pts\\:flt\\:${ss}}':x=4:y=4:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.65,tile=${cols}x${rows}:padding=4:color=black`;
const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(ss), "-t", String(d), "-i", src, "-vf", vf, "-frames:v", "1", "-q:v", "3", out], { encoding: "utf8" });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(`${n} frames (${fps} fps, ${ss}s to ${ss + d}s) -> ${out}`);
