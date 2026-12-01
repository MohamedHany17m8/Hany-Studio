// npm run clip:verify -- <clip-slug> [render.mp4]     (skill clip-reels, step 5; run after reel:check and reel:verify)
// The checks a reel cut from a long video needs on top of the reel checks:
//   - the hook title is on screen by 0.5 s and the first word is spoken within 2 s
//   - the picture changes at least every 3.5 s (motion measured on the render, 4 frames a second)
//   - the clip ends on its last word (no dead air over 1.2 s at the end) and the last frame is not black
//   - post text exists (renders/post.md) once the reel is packaged (warning only)
require("./lib/tools");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2];
if (!slug) { console.error("usage: npm run clip:verify -- <clip-slug> [render.mp4]"); process.exit(1); }
const proj = path.join(root, "video-projects", slug);
const J = (f) => JSON.parse(fs.readFileSync(path.join(proj, f), "utf8"));
const plan = J("plan.json");
const words = J("transcript.json").words;
const renders = fs.existsSync(path.join(proj, "renders")) ? fs.readdirSync(path.join(proj, "renders")).filter((f) => f.endsWith(".mp4")).map((f) => path.join(proj, "renders", f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs) : [];
const mp4 = process.argv[3] ? path.resolve(process.argv[3]) : renders[0];
const bad = [], warn = [], ok = [];

if (plan.preview) bad.push("built as a PREVIEW (no speaker cut-out): make the cut-out, rebuild, then render");
const title = plan.layers.find((l) => l.use === "title-typed");
if (!title) bad.push("no hook title (title-typed) in the reel");
else if (title.start > 0.5) bad.push(`hook title starts at ${title.start} s (by 0.5 s)`); else ok.push(`hook title at ${title.start} s`);
if (words[0].s > 2) bad.push(`first word at ${words[0].s} s (within 2 s)`); else ok.push(`first word at ${words[0].s} s`);
const tail = plan.duration - words[words.length - 1].e;
if (tail > 1.2) bad.push(`${tail.toFixed(1)} s after the last word`); else ok.push(`ends ${tail.toFixed(2)} s after the last word`);

if (!mp4 || !fs.existsSync(mp4)) warn.push("no render yet: motion and last-frame checks skipped");
else {
  const W = 54, H = 96, sz = W * H;
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", mp4, "-vf", `fps=4,scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
  const b = r.stdout, n = Math.floor(b.length / sz);
  let still = 0, worst = 0, at = 0;
  for (let f = 1; f < n; f++) {
    let d = 0; for (let i = 0; i < sz; i++) d += Math.abs(b[f * sz + i] - b[(f - 1) * sz + i]);
    if (d / sz < 0.6) { still += 0.25; if (still > worst) { worst = still; at = f / 4; } } else still = 0;
  }
  if (worst > 3.5) bad.push(`the picture is still for ${worst.toFixed(1)} s (until ${at.toFixed(1)} s): something must change every 3.5 s`);
  else ok.push(`longest still stretch ${worst.toFixed(2)} s`);
  let last = 0; for (let i = (n - 1) * sz; i < n * sz; i++) last += b[i];
  if (last / sz < 8) bad.push("the last frame is black"); else ok.push("last frame not black");
}
if (!fs.existsSync(path.join(proj, "renders", "post.md"))) warn.push("no renders/post.md yet (titles, captions, hashtags)");

for (const x of ok) console.log("ok    " + x);
for (const x of warn) console.log("warn  " + x);
for (const x of bad) console.log("FAIL  " + x);
console.log(bad.length ? `${bad.length} problem(s)` : `clip:verify passed${mp4 ? " (" + path.basename(mp4) + ")" : ""}`);
process.exit(bad.length ? 1 : 0);
