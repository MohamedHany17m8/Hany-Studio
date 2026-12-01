// Sound step of reel:build (settings in library/sound.js): cleaned voice, music bed, sfx peak alignment.
//   voiceTrack(proj, D)        assets/source.mp4 -> assets/voice.wav (one channel if L/R are not coherent, EQ, loudness)
//   bedTrack(root, proj, b, D) library/music/<file> -> assets/sfx/bed.wav, trimmed to the reel, level set under the voice
//   peakTime(file)             seconds from the start of a sound file to its loudest 10 ms
// Results are cached (a .json next to the output records the inputs), so rebuilding is fast.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
require("./tools");

const SR = 48000;
const ff = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error("ffmpeg failed: " + (r.stderr || "").slice(-600));
  return r;
};
const pcm = (file, ch, extra = []) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, ...extra, "-ac", String(ch), "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error("ffmpeg decode failed: " + file);
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length / 4);
};
const lufs = (file, af = "") => {
  const r = ff(["-i", file, "-af", (af ? af + "," : "") + "ebur128=framelog=quiet", "-f", "null", "-"]);
  const m = /I:\s+(-?[0-9.]+) LUFS/.exec(r.stderr.split("Summary:").pop());
  if (!m) throw new Error("loudness not measured: " + file);
  return parseFloat(m[1]);
};
const cached = (out, key) => {
  const meta = out + ".json";
  if (fs.existsSync(out) && fs.existsSync(meta) && fs.readFileSync(meta, "utf8") === key) return true;
  return false;
};
const stamp = (f) => { const s = fs.statSync(f); return `${s.size}-${s.mtimeMs}`; };

function voiceTrack(proj, D, S) {
  // reels: the take (assets/source.mp4); long-form: the narration extracted by video:new (assets/narration.wav)
  const take = path.join(proj, "assets", "source.mp4"), src = fs.existsSync(take) ? take : path.join(proj, "assets", "narration.wav"), out = path.join(proj, "assets", "voice.wav");
  const key = JSON.stringify({ v: S.voice, D, src: stamp(src) });
  if (cached(out, key)) return { out, note: "voice: cached" };
  // L/R coherence on 20 s from 2 s in
  const x = pcm(src, 2, ["-ss", "2", "-t", "20"]);
  let sl = 0, sr = 0, slr = 0;
  for (let i = 0; i < x.length; i += 2) { sl += x[i] * x[i]; sr += x[i + 1] * x[i + 1]; slr += x[i] * x[i + 1]; }
  const corr = slr / Math.sqrt(sl * sr + 1e-20);
  const ch = corr < S.voice.monoBelowCorrelation ? (sl >= sr ? 0 : 1) : -1;
  const pick = ch < 0 ? "pan=mono|c0=0.5*c0+0.5*c1" : `pan=mono|c0=c${ch}`;
  // centred dual-mono stereo: the reel plays in stereo, so loudness is measured (and written) as it will be heard
  const chain = `${pick},${S.voice.eq},pan=stereo|c0=c0|c1=c0`;
  const gain = S.voice.lufs - lufs(src, chain);
  ff(["-y", "-i", src, "-t", String(D), "-vn", "-af", `${chain},volume=${gain.toFixed(2)}dB,alimiter=limit=${Math.pow(10, S.voice.truePeak / 20).toFixed(3)}:level=false`, "-ar", String(SR), "-c:a", "pcm_s16le", out]);
  fs.writeFileSync(out + ".json", key);
  return { out, note: `voice: L/R correlation ${corr.toFixed(2)} -> ${ch < 0 ? "both channels" : "channel " + "LR"[ch]}, EQ, ${S.voice.lufs} LUFS` };
}

function bedTrack(root, proj, bed, D, S) {
  const src = path.join(root, "library", "music", bed.file);
  if (!fs.existsSync(src)) throw new Error(`music bed not found: library/music/${bed.file} (source and licence are in library/music/README.md)`);
  const out = path.join(proj, "assets", "sfx", "bed.wav");
  const B = { ...S.bed, ...bed };
  const key = JSON.stringify({ B, D, v: S.voice.lufs, src: stamp(src) });
  if (cached(out, key)) return { out, B, note: "bed: cached" };
  const from = B.from || 0;
  const trim = `atrim=start=${from}:duration=${D},asetpts=PTS-STARTPTS`;
  const gain = S.voice.lufs - B.underVoiceLU - lufs(src, trim);
  ff(["-y", "-stream_loop", "-1", "-i", src, "-t", String(from + D), "-af",
    `${trim},volume=${gain.toFixed(2)}dB,afade=t=in:d=${B.fadeIn},afade=t=out:st=${(D - B.fadeOut).toFixed(2)}:d=${B.fadeOut}`,
    "-ar", String(SR), "-ac", "2", "-c:a", "pcm_s16le", out]);
  fs.writeFileSync(out + ".json", key);
  return { out, B, note: `bed: ${bed.file} from ${from} s, ${B.underVoiceLU} LU under the voice` };
}

const peaks = {};
function peakTime(file) {
  if (peaks[file] != null) return peaks[file];
  const x = pcm(file, 1); const h = SR / 100; let best = 0, at = 0;
  for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let j = i; j < i + h; j++) s += x[j] * x[j]; if (s > best) { best = s; at = i; } }
  return (peaks[file] = (at + h / 2) / SR);
}
const lengthOf = (file) => pcm(file, 1).length / SR;

// Bed + every sfx mixed into ONE file (assets/sfx/fx-mix.wav). HyperFrames dropped a single sfx clip inside the full
// apinex-reel page (the same clips rendered fine on an empty page), so sounds are mixed here, exactly, by ffmpeg.
// items: [{ file (absolute), at, dur, volume }]
function fxMix(proj, bedFile, items, D) {
  const out = path.join(proj, "assets", "sfx", "fx-mix.wav");
  const key = JSON.stringify({ D, bed: bedFile && stamp(bedFile), items: items.map((x) => [x.file, stamp(x.file), x.at, x.dur, x.volume]) });
  if (cached(out, key)) return { out, note: "fx mix: cached" };
  // one input per distinct sound file (asplit for its uses) and the filter graph in a file: a long video has 150+ sounds,
  // and one input per sound made the command longer than Windows allows (32 KB; ffmpeg then failed with no message)
  const inputs = [], parts = [], files = [...new Set(items.map((x) => x.file))];
  if (bedFile) { inputs.push("-i", bedFile); parts.push(`[0:a]aformat=channel_layouts=stereo,apad,atrim=0:${D}[b]`); }
  const base = bedFile ? 1 : 0;
  files.forEach((f, j) => {
    inputs.push("-i", f);
    const uses = items.map((x, i) => (x.file === f ? i : -1)).filter((i) => i >= 0);
    parts.push(`[${base + j}:a]aformat=channel_layouts=stereo:sample_rates=${SR},asplit=${uses.length}${uses.map((i) => `[u${i}]`).join("")}`);
  });
  items.forEach((x, i) => {
    const ms = Math.round(x.at * 1000);
    parts.push(`[u${i}]atrim=0:${x.dur},volume=${x.volume},adelay=${ms}|${ms},apad,atrim=0:${D}[s${i}]`);
  });
  const labels = (bedFile ? ["[b]"] : []).concat(items.map((_, i) => `[s${i}]`));
  parts.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest[o]`);
  const graph = path.join(proj, "assets", "sfx", "fx-mix.filter.txt");
  fs.writeFileSync(graph, parts.join(";\n"));
  ff(["-y", ...inputs, "-/filter_complex", graph, "-map", "[o]", "-t", String(D), "-ar", String(SR), "-c:a", "pcm_s16le", out]);
  fs.writeFileSync(out + ".json", key);
  return { out, note: `fx mix: ${bedFile ? "bed + " : ""}${items.length} sfx` };
}

module.exports = { voiceTrack, bedTrack, peakTime, lengthOf, fxMix };
