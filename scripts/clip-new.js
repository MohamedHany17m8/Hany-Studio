// npm run clip:new -- <long-slug> <clipId> [--force]      (skill clip-reels, step 4; brand/clipping-plan.md)
// Turns one checked pick (video-projects/<long>/clips/picks.checked.json) into a reel project
// video-projects/<long>--<clipId>/, cut from the long video's RAW sources — never from its finished render:
//   assets/source.mp4        the camera take, the clip's parts joined (cold open first), cropped 9:16 around the face,
//                            1080x1920, 30 fps CFR, keyframe every 1 s, with the RAW narration (reel:build cleans the
//                            voice once, with the house sound standard) and 10 ms fades at every join
//   assets/broll/screen.mp4  the screen recording of the same moments (whole 16:9 frame), same timeline
//   transcript.json          the words of the clip re-timed to the reel (captions, beats)
//   clip.json                the pick and the time map (reel time ↔ long-video time)
//   meta.json                parent, clip id, window; REEL-BRIEF.md gets a "Clip" section
// Then: the speaker cut-out (printed command, ~14 s per second of video), beats.js by Claude, reel:build.
require("./lib/tools");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const [parent, clipId] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const force = process.argv.includes("--force");
if (!parent || !clipId) { console.error("usage: npm run clip:new -- <long-slug> <clipId> [--force]"); process.exit(1); }
const P = path.join(root, "video-projects", parent);
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const checked = J(path.join(P, "clips", "picks.checked.json"));
if (!checked.ok) { console.error("clips/picks.checked.json has errors: run npm run clip:check -- " + parent); process.exit(1); }
const pick = checked.picks.find((p) => p.id === clipId);
if (!pick) { console.error(`no pick ${clipId} in ${parent}`); process.exit(1); }
if (pick.status === "drop") console.warn(`warning: ${clipId} was dropped by the scoring (${pick.score})`);

const slug = `${parent}--${clipId}`;
const dest = path.join(root, "video-projects", slug);
if (fs.existsSync(dest)) {
  if (!force) { console.error(`video-projects/${slug} exists (--force rebuilds its media and transcript, beats.js is kept)`); process.exit(1); }
}
const plan = J(path.join(P, "plan.json"));
const cand = J(path.join(P, "clips", "candidates.json"));
const pres = plan.presenter || {};
const camF = path.join(P, (cand.media && cand.media.camera) || pres.speaker || "assets/source.mp4");
const scrF = cand.media && cand.media.screen ? path.join(P, cand.media.screen) : null;
const rawAudio = ["assets/narration.wav", "assets/voice.wav", plan.audio].map((f) => f && path.join(P, f)).find((f) => f && fs.existsSync(f));
const words = J(path.join(P, "transcript.json")).words;
const cuts = pick.cuts;            // in play order (cold open first)

// the 9:16 window inside the 16:9 camera, centred on the face the long edit measured
const probe = (f) => JSON.parse(spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", f], { encoding: "utf8" }).stdout).streams[0];
const cam = probe(camF);
let faceX = cam.width / 2;
const m = fs.readFileSync(path.join(P, "beats.js"), "utf8").match(/face:\s*\{\s*x:\s*(\d+)/);
if (m) faceX = +m[1];
const cw = Math.round((cam.height * 9) / 16 / 2) * 2, cx = Math.max(0, Math.min(cam.width - cw, Math.round(faceX - cw / 2)));
const vertical = cam.width > cam.height;

// clean cut (scripts/lib/clip-cut.js): starts on the hook's voiced onset, pauses and repeated words cut, SPEED x faster
const { cleanCut, makeMap } = require("./lib/clip-cut");
const sig = J(path.join(P, "clips", "signals.json"));
const CUT = cleanCut({ cuts, words, energy: sig.energy, frame: sig.frame || 0.05, speed: pick.speed || 1.25 });
const MAP = makeMap(CUT);
const SPEED = CUT.speed;

// one file per part: the part's window is read once, its kept intervals are selected on the 30 fps grid, joined, sped up
function cutJoin(input, out, { crop, audio }) {
  const files = [];
  CUT.parts.forEach((p, n) => {
    const lo = Math.max(0, p.intervals[0][0] - 0.5), hi = p.intervals[p.intervals.length - 1][1] + 0.5, f = [], iv = p.intervals.map(([a, b]) => [a - lo, b - lo]);
    const sel = iv.map(([a, b]) => `between(t\\,${a.toFixed(4)}\\,${(b - 0.0005).toFixed(4)})`).join("+");
    f.push(`[0:v]fps=30${crop ? `,crop=${cw}:${cam.height}:${cx}:0,scale=1080:1920:flags=lanczos` : ""},select='${sel}',setpts=N/30/TB,setpts=PTS/${SPEED},fps=30,format=yuv420p[v]`);
    if (audio) {
      f.push(`[1:a]aresample=48000,asplit=${iv.length}${iv.map((_, k) => `[s${k}]`).join("")}`);
      iv.forEach(([a, b], k) => f.push(`[s${k}]atrim=${a.toFixed(4)}:${b.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st=${Math.max(0, b - a - 0.008).toFixed(4)}:d=0.008[a${k}]`));
      f.push(iv.map((_, k) => `[a${k}]`).join("") + `concat=n=${iv.length}:v=0:a=1,atempo=${SPEED}[a]`);
    }
    const script = path.join(tmp, `graph-${path.basename(out)}-${n}.txt`), part = path.join(tmp, `part-${path.basename(out)}-${n}.mov`);
    fs.writeFileSync(script, f.join(";\n"));
    const args = ["-hide_banner", "-loglevel", "error", "-y", "-ss", lo.toFixed(3), "-to", hi.toFixed(3), "-i", input];
    if (audio) args.push("-ss", lo.toFixed(3), "-to", hi.toFixed(3), "-i", audio);
    args.push("-/filter_complex", script, "-map", "[v]");
    if (audio) args.push("-map", "[a]", "-c:a", "pcm_s16le");
    args.push("-c:v", "libx264", "-crf", crop ? "15" : "20", "-preset", "medium", "-r", "30", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0", part);
    const r = spawnSync("ffmpeg", args, { stdio: ["ignore", "inherit", "inherit"] });
    if (r.status !== 0) throw new Error("ffmpeg failed for " + out);
    files.push(part);
  });
  if (files.length === 1) { fs.copyFileSync(files[0], out); return; }
  const list = path.join(tmp, "list-" + path.basename(out) + ".txt");
  fs.writeFileSync(list, files.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"));
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c:v", "libx264", "-crf", crop ? "15" : "20", "-preset", "medium", "-r", "30", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0", "-c:a", "copy", out], { stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0) throw new Error("ffmpeg concat failed for " + out);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "clip-"));   // (declared before cutJoin runs)
const src = path.join(tmp, "source.mov");     // mov: holds h264 + pcm (the voice stays lossless until reel:build)
console.log(`cutting ${cuts.length} part(s) of the camera${vertical ? ` (9:16 window x ${cx}-${cx + cw} around the face)` : ""} + narration…`);
cutJoin(camF, src, { crop: vertical, audio: rawAudio });
const dur = +MAP.dur.toFixed(2);

if (!fs.existsSync(dest)) {
  const r = spawnSync(process.execPath, [path.join(__dirname, "new-reel.js"), slug, "--video", src, "--title", pick.title], { stdio: "inherit" });
  if (r.status !== 0) process.exit(1);
} else {
  fs.copyFileSync(src, path.join(dest, "assets", "source.mp4"));
}
// new-reel copies a 1080x1920 file as is; make sure the master is an .mp4 with AAC-free lossless audio kept for reel:build
const master = path.join(dest, "assets", "source.mp4");
const remux = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", src, "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", master + ".tmp.mp4"]);
if (remux.status === 0) fs.renameSync(master + ".tmp.mp4", master);

if (scrF && fs.existsSync(scrF)) {
  fs.mkdirSync(path.join(dest, "assets", "broll"), { recursive: true });
  console.log("cutting the screen recording…");
  cutJoin(scrF, path.join(dest, "assets", "broll", "screen.mp4"), { crop: false, audio: null });
}
fs.rmSync(tmp, { recursive: true, force: true });

// words of the clip on the reel's clock (kept words only, sped up)
const out = [];
cuts.forEach((c) => { for (const w of words.slice(c.words[0], c.words[1] + 1)) {
  const s0 = MAP.at(w.s + Math.min(0.06, (w.e - w.s) / 2)), e0 = MAP.at(Math.max(w.s, w.e - 0.03));
  if (s0 == null) continue;
  out.push({ w: w.w, s: +Math.max(0, s0 - 0.06 / SPEED).toFixed(3), e: +((e0 ?? s0 + 0.2) ).toFixed(3) });
} });
const map = MAP.flat.map((x) => ({ reel: +(x.off / SPEED).toFixed(3), from: x.a, to: x.b }));
const tj = J(path.join(P, "transcript.json"));
fs.writeFileSync(path.join(dest, "transcript.json"), JSON.stringify({ language: tj.language, duration: dur, source: `${parent} ${clipId}`, words: out }));
fs.writeFileSync(path.join(dest, "clip.json"), JSON.stringify({ parent, clip: clipId, duration: dur, speed: SPEED, map, crop: vertical ? { x: cx, w: cw, h: cam.height } : null, pick }, null, 1));
const meta = J(path.join(dest, "meta.json"));
Object.assign(meta, { format: "vertical", parent, clip: clipId, window: [pick.start, pick.end], hookLine: pick.hookLine });
fs.writeFileSync(path.join(dest, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
const brief = path.join(dest, "REEL-BRIEF.md");
let b = fs.readFileSync(brief, "utf8").replace(/\n## Clip[\s\S]*$/, "");
b += `\n## Clip\nCut from \`video-projects/${parent}\` (${pick.id}, score ${pick.score}, ${pick.angle}) by \`npm run clip:new\`; parts of the long video:\n` +
  map.map((x) => `- reel ${x.reel.toFixed(2)} s ← long ${x.from.toFixed(2)}–${x.to.toFixed(2)} s`).join("\n") +
  `\nHook line: “${pick.hookLine}” · post title: ${pick.title}\nWhy: ${pick.reason}\nVisuals the long edit had: ${(pick.visuals || []).join("; ")}\n` +
  `Captions: mostly Arabic as spoken, English terms in English (the user, 2026-12-01). Style: apinex-reel (short-1).\n`;
fs.writeFileSync(brief, b);

console.log(`\nvideo-projects/${slug}: ${dur} s, ${cuts.length} part(s), ${out.length} words`);
console.log(`next:\n  npx hyperframes remove-background video-projects/${slug}/assets/source.mp4 -o video-projects/${slug}/assets/speaker-cut.webm --quality best   (background, ~${Math.round(dur * 14 / 60)} min)` +
  `\n  write beats.js (skill clip-reels / style-reel), npm run speaker:frame -- ${slug}, npm run reel:build -- ${slug}`);
