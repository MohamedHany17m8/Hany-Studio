#!/usr/bin/env node
// Extract facts from a reference video so it can be analyzed and recreated with this project.
// Usage: npm run ref:analyze -- <url-or-file> <name> [--no-transcribe] [--threshold 0.3]
// Output: references/<name>/ with source.mp4, meta.json, cuts.json, frames/, contact-*.jpg, hook-sheet.jpg,
//         audio.json, speech.json, palette.json, transcript (if available), analysis.md + recipe.md templates.
// Requires: ffmpeg, ffprobe (always) and yt-dlp (only for URLs). Run from anywhere.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const tools = require("./lib/tools"); // makes ffmpeg/ffprobe/yt-dlp findable even with a stale PATH

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const flag = (n) => {
  const i = args.indexOf("--" + n);
  return i >= 0 ? args[i + 1] : undefined;
};
const has = (n) => args.includes("--" + n);
const valueFlags = ["threshold", "cookies-from-browser", "fps"];
const positional = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && valueFlags.includes(args[i - 1].replace(/^--/, ""))));
const [input, name] = positional;

if (!input || !name || !/^[a-z0-9][a-z0-9-]*$/.test(name)) {
  console.error("Usage: npm run ref:analyze -- <url-or-file> <name-lowercase-dashes> [--no-transcribe] [--threshold 0.3]");
  process.exit(1);
}

const dir = path.join(root, "references", name);
if (fs.existsSync(path.join(dir, "source.mp4")) && !has("force")) {
  console.error(`references/${name} already exists. Choose another name or pass --force to redo it.`);
  process.exit(1);
}
fs.mkdirSync(path.join(dir, "frames"), { recursive: true });

const run = (cmd, argv, opts = {}) => spawnSync(cmd, argv, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, shell: process.platform === "win32" && cmd === "npx", ...opts });
const log = (m) => console.log(m);
const source = path.join(dir, "source.mp4");
const isUrl = /^https?:\/\//i.test(input);

// 1. Get the file
if (isUrl) {
  log("Downloading reference with yt-dlp…");
  const y = tools.ytDlp();
  if (!y) {
    console.error("yt-dlp is not installed and could not be installed into .venv. Run: winget install yt-dlp.yt-dlp  (then retry).");
    process.exit(1);
  }
  const ff = tools.found.ffmpeg ? ["--ffmpeg-location", path.dirname(tools.found.ffmpeg)] : [];
  const base = [...y.args, "-f", "bv*[height<=1920]+ba/b", "--merge-output-format", "mp4", "--no-playlist", "--no-part", "-o", source, ...ff];
  const cookies = flag("cookies-from-browser") ? ["--cookies-from-browser", flag("cookies-from-browser")] : [];
  // Attempts in order: normal -> update yt-dlp -> other YouTube clients -> best single file.
  const attempts = [
    { label: "normal", extra: [] },
    { label: "after updating yt-dlp", extra: [], update: true },
    { label: "alternate YouTube client", extra: ["--extractor-args", "youtube:player_client=android,web,tv"] },
    { label: "single best file", extra: ["-f", "b"] },
  ];
  let ok = false, lastErr = "";
  for (const a of attempts) {
    if (a.update) { log("Updating yt-dlp…"); tools.updateYtDlp(y); }
    log(`yt-dlp attempt: ${a.label}`);
    const r = run(y.cmd, [...base, ...a.extra, ...cookies, input], { stdio: ["ignore", "inherit", "pipe"] });
    lastErr = (r.stderr || "").trim().split(/\r?\n/).slice(-3).join(" | ");
    if (r.status === 0 && fs.existsSync(source)) { ok = true; break; }
  }
  if (!ok) {
    console.error("Download failed after all attempts: " + lastErr);
    console.error("Try: add --cookies-from-browser chrome (for age/login-gated videos), or pass the saved video file path instead.");
    process.exit(1);
  }
} else {
  const src = path.resolve(input);
  if (!fs.existsSync(src)) {
    console.error("File not found: " + src);
    process.exit(1);
  }
  if (path.resolve(src) !== path.resolve(source)) fs.copyFileSync(src, source);
}

// 2. Probe
const probe = JSON.parse(
  run("ffprobe", ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", source]).stdout
);
const v = probe.streams.find((s) => s.codec_type === "video") || {};
const hasAudio = probe.streams.some((s) => s.codec_type === "audio");
const [fn, fd] = (v.r_frame_rate || "30/1").split("/").map(Number);
const duration = Math.round(parseFloat(probe.format.duration) * 100) / 100;
const meta = {
  name,
  source: isUrl ? input : "local file",
  analyzedAt: new Date().toISOString(),
  duration,
  width: v.width,
  height: v.height,
  fps: Math.round((fn / (fd || 1)) * 100) / 100,
  hasAudio,
};
fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
log(`Video: ${meta.width}x${meta.height}, ${meta.fps} fps, ${duration}s, audio: ${hasAudio}`);

// 3. Scene cuts
const threshold = Number(flag("threshold") || 0.3);
log(`Detecting cuts (threshold ${threshold})…`);
const sc = run("ffmpeg", ["-hide_banner", "-i", source, "-vf", `select='gt(scene,${threshold})',showinfo`, "-an", "-f", "null", "-"]);
const cutTimes = [];
for (const m of (sc.stderr || "").matchAll(/pts_time:([0-9.]+)/g)) cutTimes.push(Math.round(parseFloat(m[1]) * 100) / 100);
const bounds = [0, ...cutTimes.filter((t) => t > 0.2 && t < duration - 0.2), duration];
const shots = [];
for (let i = 0; i < bounds.length - 1; i++) {
  const start = bounds[i], end = bounds[i + 1];
  if (end - start < 0.15) continue;
  shots.push({ n: shots.length + 1, start, end, dur: Math.round((end - start) * 100) / 100 });
}
const avg = shots.length ? Math.round((duration / shots.length) * 100) / 100 : duration;
fs.writeFileSync(path.join(dir, "cuts.json"), JSON.stringify({ threshold, shotCount: shots.length, avgShotSeconds: avg, shots }, null, 2) + "\n");
log(`Shots: ${shots.length}, average ${avg}s`);

// 4. One frame per shot (cap 40, evenly sampled)
const MAX_FRAMES = 40;
const picks = shots.length > MAX_FRAMES ? Array.from({ length: MAX_FRAMES }, (_, i) => shots[Math.floor((i * shots.length) / MAX_FRAMES)]) : shots;
for (const s of picks) {
  const t = Math.min(s.start + Math.min(0.4, s.dur / 2), duration - 0.05);
  run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(t), "-i", source, "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "3", path.join(dir, "frames", `shot-${String(s.n).padStart(3, "0")}.jpg`)]);
}

// 5. Contact sheets: dense sampling because graphics move fast. Default 6 frames/s, 24 frames per sheet
//    (6 x 4, read left-to-right then top-to-bottom), each frame stamped with its time in seconds.
//    --fps N changes the density (video of 28 s at 6 fps = 7 sheets). Capped at 12 sheets (fps is lowered and reported).
for (const f of fs.readdirSync(dir)) if (/^contact-\d+\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f));
let sheetFps = Number(flag("fps") || 6);
const PER_SHEET = 24;
if (Math.ceil((duration * sheetFps) / PER_SHEET) > 12) {
  sheetFps = Math.floor((12 * PER_SHEET) / duration * 10) / 10;
  log(`Long video: contact sheet density lowered to ${sheetFps} fps to stay within 12 sheets.`);
}
const sheetSpan = PER_SHEET / sheetFps; // seconds covered by one sheet
const sheets = Math.max(1, Math.ceil(duration / sheetSpan));
const fontFile = process.platform === "win32" ? "C\\:/Windows/Fonts/arialbd.ttf" : "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
for (let k = 0; k < sheets; k++) {
  const ss = Math.round(k * sheetSpan * 1000) / 1000;
  const frames = Math.max(1, Math.min(PER_SHEET, Math.ceil((duration - ss) * sheetFps)));
  const rows = Math.max(1, Math.ceil(frames / 6));
  const stamp = `drawtext=fontfile='${fontFile}':text='%{pts\\:flt\\:${ss}}':x=4:y=4:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.65`;
  const r = run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(ss), "-t", String(sheetSpan), "-i", source, "-vf", `fps=${sheetFps},scale=270:-2,${stamp},tile=6x${rows}:padding=4:color=black`, "-frames:v", "1", "-q:v", "3", path.join(dir, `contact-${k + 1}.jpg`)]);
  if (r.status !== 0) log("Contact sheet " + (k + 1) + " failed: " + (r.stderr || "").trim().split(/\r?\n/).slice(-1)[0]);
}
log(`Contact sheets: ${sheets} at ${sheetFps} fps (${sheetSpan.toFixed(1)} s each, time stamped)`);

// 6. Hook sheet: first 3 s at 10 fps (6 x 5), stamped, to see entrance motion
run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-t", "3", "-i", source, "-vf", `fps=10,scale=270:-2,drawtext=fontfile='${fontFile}':text='%{pts\\:flt}':x=4:y=4:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.65,tile=6x5:padding=4:color=black`, "-frames:v", "1", "-q:v", "3", path.join(dir, "hook-sheet.jpg")]);

// 7. Transcript first (whisper turbo, word timing). Everything about audio is then measured against the words,
//    so "speech" vs "everything else" is known, not guessed.
let transcript = null;
if (hasAudio && !has("no-transcribe")) {
  const py = path.join(root, ".venv", process.platform === "win32" ? "Scripts/python.exe" : "bin/python");
  if (!fs.existsSync(py)) {
    log("Transcript skipped: .venv with openai-whisper/stable-ts not found.");
  } else {
    log("Transcribing with whisper turbo (word timing)…");
    const tr = run(py, [path.join(root, "scripts", "transcribe.py"), source, path.join(dir, "transcript.json"), "--model", "turbo"]);
    const tail = ((tr.stdout || "") + (tr.stderr || "")).trim().split(/\r?\n/).slice(-1)[0];
    log(tr.status === 0 ? "Transcript: " + tail : "Transcript failed: " + tail);
    try { transcript = JSON.parse(fs.readFileSync(path.join(dir, "transcript.json"), "utf8")); } catch {}
  }
}

if (!transcript && fs.existsSync(path.join(dir, "transcript.json"))) {
  try { transcript = JSON.parse(fs.readFileSync(path.join(dir, "transcript.json"), "utf8")); log("Transcript: reusing existing transcript.json"); } catch {}
}

// 8. Audio, measured at exact 20 ms resolution (raw PCM decoded by ffmpeg, RMS computed here) in three bands:
//    low <250 Hz (boom/impact), mid 250-4000 Hz (voice/most music), high >4000 Hz (whoosh/click/air).
const HOP = 320; // samples at 16 kHz = 20 ms
const rmsSeries = (filter) => {
  const r = run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", source, "-vn", "-ac", "1", "-ar", "16000", ...(filter ? ["-af", filter] : []), "-f", "s16le", "-"], { encoding: "buffer", maxBuffer: 1 << 28 });
  const b = r.stdout || Buffer.alloc(0);
  const n = Math.floor(b.length / 2 / HOP);
  const out = new Array(n);
  for (let k = 0; k < n; k++) {
    let sum = 0;
    for (let i = 0; i < HOP; i++) { const v = b.readInt16LE((k * HOP + i) * 2) / 32768; sum += v * v; }
    const db = 10 * Math.log10(sum / HOP + 1e-12);
    out[k] = Math.max(-90, Math.round(db * 10) / 10);
  }
  return out; // dB per 20 ms window; time = index * 0.02
};
const pct = (arr, p) => { if (!arr.length) return null; const s = [...arr].sort((a, c) => a - c); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const audio = { available: hasAudio, resolutionSeconds: 0.02 };
if (hasAudio) {
  log("Analyzing audio (3 bands, 20 ms)…");
  const all = rmsSeries("");
  const low = rmsSeries("lowpass=f=250");
  const mid = rmsSeries("highpass=f=250,lowpass=f=4000");
  const high = rmsSeries("highpass=f=4000");
  const words = (transcript && transcript.words) || [];
  const PAD = 0.12;
  const inSpeech = (t) => words.some((w) => t >= w.s - PAD && t <= w.e + PAD);
  const T = (i) => Math.round(i * 0.02 * 100) / 100;
  audio.averageRmsDb = Math.round((all.reduce((a, b) => a + b, 0) / (all.length || 1)) * 10) / 10;
  audio.speechAvailable = words.length > 0;

  if (words.length) {
    // Non-speech windows: not within a word (+/-120 ms) and not the final 200 ms (fade-out)
    const idx = all.map((_, i) => i).filter((i) => !inSpeech(T(i)) && T(i) < duration - 0.2);
    // Keep only windows in gaps long enough to be clean (>= 3 consecutive windows)
    const clean = idx.filter((i) => idx.includes(i - 1) && idx.includes(i + 1));
    const stat = (arr) => ({ p10: pct(arr, 0.1), median: pct(arr, 0.5), p90: pct(arr, 0.9) });
    audio.speechWindows = all.length - idx.length;
    audio.nonSpeechWindows = clean.length;
    audio.levelsDb = {
      speech: stat(all.filter((_, i) => inSpeech(T(i)))),
      nonSpeechAll: stat(clean.map((i) => all[i])),
      nonSpeechLow: stat(clean.map((i) => low[i])),
      nonSpeechMid: stat(clean.map((i) => mid[i])),
      nonSpeechHigh: stat(clean.map((i) => high[i])),
    };
    const med = audio.levelsDb.nonSpeechAll.median;
    audio.backgroundBed =
      clean.length < 25 ? "NOT MEASURABLE: under 0.5 s of clean non-speech audio (voice is nearly continuous), so a music bed under the voice cannot be confirmed or ruled out"
      : med > -50 ? `PRESENT: median ${med} dB in speech gaps (steady level means music/room tone; check the gap-spectrum by band)`
      : `NONE: median ${med} dB in speech gaps is near silence`;
  }

  // Onsets: level jumps >= 10 dB over the previous ~100 ms, debounced 0.25 s
  const hits = [];
  for (let i = 10; i < all.length - 2; i++) {
    const base = (all[i - 8] + all[i - 7] + all[i - 6] + all[i - 5] + all[i - 4]) / 5;
    const peak = Math.max(all[i], all[i + 1], all[i + 2]);
    if (peak - base >= 10 && peak > -45 && (!hits.length || T(i) - hits[hits.length - 1].t > 0.25)) {
      const t = T(i);
      const nearWordStart = words.some((w) => Math.abs(w.s - t) <= 0.15);
      const bands = { low: Math.max(low[i], low[i + 1]), mid: Math.max(mid[i], mid[i + 1]), high: Math.max(high[i], high[i + 1]) };
      const dom = Object.entries(bands).sort((a, c) => c[1] - a[1])[0][0];
      const type = !words.length ? "unclassified" : inSpeech(t) ? (nearWordStart ? "speech-onset" : "inside-speech (cannot separate)") : "NON-SPEECH";
      hits.push({ t, riseDb: Math.round(peak - base), type, dominantBand: dom, bandsDb: bands });
    }
  }
  audio.hits = hits;
  audio.nonSpeechEvents = hits.filter((h) => h.type === "NON-SPEECH");
  audio.note = "NON-SPEECH = a loudness jump that is outside every whisper word span: a candidate sound effect or music hit. Sounds layered UNDER continuous speech cannot be separated with these tools (needs a source-separation model such as demucs). The identity of a sound (which effect, which song) is never determined here.";
}
fs.writeFileSync(path.join(dir, "audio.json"), JSON.stringify(audio) + "\n");
if (audio.hits) log(`Audio: ${audio.hits.length} onsets, ${(audio.nonSpeechEvents || []).length} outside speech. Background: ${audio.backgroundBed || "n/a"}`);

// 9. Speech facts and what is said in each shot (for mapping text to visuals)
if (transcript && transcript.words.length) {
  const w = transcript.words;
  const spoken = w[w.length - 1].e - w[0].s;
  const pauses = [];
  for (let i = 1; i < w.length; i++) if (w[i].s - w[i - 1].e >= 0.3) pauses.push({ at: w[i - 1].e, len: Math.round((w[i].s - w[i - 1].e) * 100) / 100 });
  const perShot = shots.map((s) => ({
    n: s.n, start: s.start, end: s.end,
    text: w.filter((x) => x.s >= s.start - 0.05 && x.s < s.end - 0.05).map((x) => x.w).join(" "),
  }));
  const speech = {
    language: transcript.language,
    firstWordAt: w[0].s,
    lastWordEndsAt: w[w.length - 1].e,
    wordCount: w.length,
    wordsPerSecond: Math.round((w.length / spoken) * 100) / 100,
    pausesOver300ms: pauses,
    shots: perShot,
  };
  fs.writeFileSync(path.join(dir, "speech.json"), JSON.stringify(speech, null, 2) + "\n");
  log(`Speech: ${speech.wordsPerSecond} words/s, first word at ${speech.firstWordAt}s, ${pauses.length} pauses over 0.3s`);
}

// 10. Palette, measured from the frames (dominant colors + saturated accent colors), not eyeballed
{
  const bins = new Map();
  const frameDir = path.join(dir, "frames");
  const files = fs.readdirSync(frameDir).filter((f) => f.endsWith(".jpg"));
  const perFrame = [];
  for (const f of files) {
    const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", path.join(frameDir, f), "-vf", "scale=27:48:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 24 });
    const b = r.stdout;
    if (!b || !b.length) continue;
    const local = new Map();
    for (let i = 0; i + 2 < b.length; i += 3) {
      const q = (v) => Math.min(255, (v >> 4) * 16 + 8);
      const key = `${q(b[i])},${q(b[i + 1])},${q(b[i + 2])}`;
      local.set(key, (local.get(key) || 0) + 1);
      bins.set(key, (bins.get(key) || 0) + 1);
    }
    perFrame.push({ frame: f, top: [...local.entries()].sort((a, c) => c[1] - a[1]).slice(0, 3).map(([k]) => k) });
  }
  const total = [...bins.values()].reduce((a, c) => a + c, 0) || 1;
  const hex = (k) => "#" + k.split(",").map((n) => Number(n).toString(16).padStart(2, "0")).join("");
  const sat = (k) => { const [r, g, b] = k.split(",").map(Number); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx ? (mx - mn) / mx : 0; };
  const sorted = [...bins.entries()].sort((a, c) => c[1] - a[1]);
  // merge near-identical bins for readability by keeping the top distinct ones
  const dominant = sorted.slice(0, 8).map(([k, n]) => ({ hex: hex(k), share: Math.round((n / total) * 1000) / 10 }));
  const hue = (k) => { const [r, g, b] = k.split(',').map(Number); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn || 1; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return ((h * 60) + 360) % 360; };
  const bgSat = sorted.find(([k]) => sat(k) > 0.4);
  const hd = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
  const accents = sorted.filter(([k, n]) => sat(k) > 0.45 && Math.max(...k.split(',').map(Number)) > 120 && n / total > 0.0008 && (!bgSat || hd(hue(k), hue(bgSat[0])) > 40)).slice(0, 8).map(([k, n]) => ({ hex: hex(k), share: Math.round((n / total) * 1000) / 10 }));
  fs.writeFileSync(path.join(dir, "palette.json"), JSON.stringify({ note: "colors quantized to 16 levels per channel (approximate within ~8 units); share = % of sampled pixels across shot frames", dominant, saturatedAccents: accents }, null, 2) + "\n");
  log("Palette: " + dominant.slice(0, 4).map((d) => d.hex).join(" ") + " | accents: " + accents.slice(0, 3).map((d) => d.hex).join(" "));
}

// 10b. Motion + regions (motion.json) and 30 fps close-ups after every cut (zoom-<t>-0.7.jpg).
//   - events: frame changes below the cut threshold (scene score >= --event-threshold, default 0.015; peaks >= 0.25 s apart). Approximate. = cards, rows, numbers, highlights appearing.
//     Counted per shot -> events per second (pacing of graphics, not only of cuts).
//   - bigChanges: changes >= 0.05 inside shots = screen switches, scrolls, cuts on the same background (missed by the 0.3 threshold).
//   - regions: average colour of 9 areas per shot frame (background vs card vs bottom), so gradients and per-state backgrounds show up.
{
  const evThr = Number(flag("event-threshold") || 0.015); // calibrated on short-1: 0.015 matches the ~45 graphic changes counted by eye
  const ev = run("ffmpeg", ["-hide_banner", "-i", source, "-vf", `select='gt(scene,${evThr})',metadata=print`, "-an", "-f", "null", "-"]);
  const raw = [];
  let lastT = null;
  for (const line of (ev.stderr || "").split(/\r?\n/)) {
    const mt = line.match(/pts_time:([0-9.]+)/); if (mt) lastT = Math.round(parseFloat(mt[1]) * 100) / 100;
    const ms = line.match(/lavfi\.scene_score=([0-9.]+)/); if (ms && lastT != null) raw.push({ t: lastT, score: Math.round(parseFloat(ms[1]) * 1000) / 1000 });
  }
  // peaks: strongest change first, then any other change at least 0.25 s away from an accepted one (one animation = one event)
  const isCut = (t) => cutTimes.some((c) => t >= c - 0.05 && t <= c + 0.1);
  const events = [];
  for (const e of [...raw].filter((x) => !isCut(x.t)).sort((a, b) => b.score - a.score)) if (!events.some((x) => Math.abs(x.t - e.t) < 0.25)) events.push(e);
  events.sort((a, b) => a.t - b.t);
  const bigChanges = events.filter((e) => e.score >= 0.05);
  const perShot = shots.map((s) => {
    const n = events.filter((e) => e.t > s.start && e.t < s.end).length;
    return { n: s.n, events: n, perSecond: Math.round((n / Math.max(0.1, s.dur)) * 100) / 100 };
  });
  const AREAS = { topLeft: [0.02, 0.02], top: [0.46, 0.02], topRight: [0.9, 0.02], midLeft: [0.02, 0.48], center: [0.46, 0.48], midRight: [0.9, 0.48], bottomLeft: [0.02, 0.9], bottom: [0.46, 0.9], bottomRight: [0.9, 0.9] };
  const regions = [];
  for (const f of fs.readdirSync(path.join(dir, "frames")).filter((x) => x.endsWith(".jpg")).sort()) {
    const out = { frame: f };
    for (const [k, [fx, fy]] of Object.entries(AREAS)) {
      const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", path.join(dir, "frames", f), "-vf", `crop=iw*0.08:ih*0.05:iw*${fx}:ih*${fy},scale=1:1:flags=area`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
      if (r.stdout && r.stdout.length >= 3) out[k] = "#" + [...r.stdout.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("");
    }
    regions.push(out);
  }
  fs.writeFileSync(path.join(dir, "motion.json"), JSON.stringify({ note: "events = peaks of on-screen change below the cut threshold (scene score >= " + evThr + ", >= 0.25 s apart); APPROXIMATE: small graphic changes score about as low as speaker movement (0.01-0.02), so counts can include speaker motion and miss small rows; bigChanges = score >= 0.05 (screen switches, scrolls, cards on the same background that the cut threshold misses); regions = average colour of 8%x5% areas per shot frame", perShot, bigChanges, events, regions }, null, 2) + "\n");
  log(`Graphic events (approx.): ${events.length} (${Math.round((events.length / duration) * 10) / 10}/s), big changes inside shots: ${bigChanges.length}`);

  // 30 fps close-ups of the first 0.7 s after t=0 and every hard cut (cap 12): entrance speed and easing are read from these
  for (const f of fs.readdirSync(dir)) if (/^zoom-.*\.jpg$/.test(f)) fs.unlinkSync(path.join(dir, f));
  const starts = [0, ...cutTimes.filter((t) => t > 0.2 && t < duration - 0.3)].slice(0, 12);
  for (const st of starts) {
    const ss = Math.max(0, Math.round((st - 0.03) * 100) / 100);
    const stamp = `drawtext=fontfile='${fontFile}':text='%{pts\\:flt\\:${ss}}':x=4:y=4:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.65`;
    run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(ss), "-t", "0.7", "-i", source, "-vf", `fps=30,scale=360:-2,${stamp},tile=7x3:padding=4:color=black`, "-frames:v", "1", "-q:v", "3", path.join(dir, `zoom-${ss}-0.7.jpg`)]);
  }
  log(`Close-up sheets: ${starts.length} (30 fps, 0.7 s after each cut) -> zoom-*.jpg`);
}

// 11. Analysis templates
const tpl = path.join(root, "references", "_template");
for (const f of ["analysis.md", "recipe.md"]) {
  const dst = path.join(dir, f);
  if (fs.existsSync(path.join(tpl, f)) && !fs.existsSync(dst)) fs.writeFileSync(dst, fs.readFileSync(path.join(tpl, f), "utf8").replace(/__NAME__/g, name).replace(/__DURATION__/g, String(duration)));
}

log(`\nDone: references/${name}/`);
log("Next: have Claude read contact-*.jpg, hook-sheet.jpg, frames/, cuts.json, audio.json, transcript, then fill analysis.md and recipe.md (skill: analyze-reference).");
