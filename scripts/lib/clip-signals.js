// Signals for clipping a long video (scripts/clip-mine.js): voice energy, screen and camera motion, sentences.
// No AI here: the engine measures, the agent (skill clip-reels) judges.
require("./tools");
const fs = require("fs");
const { spawnSync } = require("child_process");

const FR = 0.05;           // energy frame (s)
const RATE = 16000;

// ffmpeg → raw bytes (big buffers: 23 min of 16 kHz mono = 45 MB)
function raw(args) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", ...args, "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error("ffmpeg failed: " + String(r.stderr || "").slice(0, 400));
  return r.stdout;
}

// voice energy in dB per 0.05 s frame
function voiceEnergy(file) {
  const b = raw(["-i", file, "-ac", "1", "-ar", String(RATE), "-f", "s16le"]);
  const n = Math.floor(b.length / 2), per = Math.round(RATE * FR), out = [];
  for (let f = 0; f * per < n; f++) {
    let s = 0; const a = f * per, z = Math.min(n, a + per);
    for (let i = a; i < z; i++) { const v = b.readInt16LE(i * 2) / 32768; s += v * v; }
    out.push(+(10 * Math.log10(s / Math.max(1, z - a) + 1e-10)).toFixed(1));
  }
  return out;
}

// motion between keyframes (media:prep puts one every 1 s): mean abs difference of 64x36 grey frames, 0-255 scale
function keyframeMotion(file) {
  const W = 64, H = 36, b = raw(["-skip_frame", "nokey", "-i", file, "-fps_mode", "passthrough", "-vf", `scale=${W}:${H},format=gray`, "-f", "rawvideo"]);
  const sz = W * H, frames = Math.floor(b.length / sz), out = [0];
  for (let f = 1; f < frames; f++) {
    let d = 0; for (let i = 0; i < sz; i++) d += Math.abs(b[f * sz + i] - b[(f - 1) * sz + i]);
    out.push(+(d / sz).toFixed(2));
  }
  return out; // one value per second (keyframe interval 1 s)
}

const pct = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

// Sentences from word timings. The take was cut in Resolve and whisper has no punctuation here, so a break is:
// a gap between words, or a quiet run inside a word whose timing absorbed the pause.
function sentences(words, energy, o = {}) {
  const GAP = o.gap || 0.25, QUIET = o.quiet || 0.2, MAX = o.max || 14;
  const floor = pct(energy, 0.1), mid = pct(energy, 0.5), thr = floor + 0.35 * (mid - floor);
  const quietRun = (a, b) => { // longest run of frames under thr between a and b (s)
    let best = 0, run = 0;
    for (let f = Math.floor(a / FR); f < Math.min(energy.length, Math.ceil(b / FR)); f++) { run = energy[f] < thr ? run + FR : 0; best = Math.max(best, run); }
    return best;
  };
  const brk = words.map((w, i) => {
    if (i === words.length - 1) return 9;
    const n = words[i + 1], gap = n.s - w.e;
    const q = quietRun(Math.max(w.s + 0.15, w.e - 0.6), n.s);
    return Math.max(gap, q);
  });
  const out = []; let a = 0;
  const push = (i0, i1) => { // split long runs at their biggest pause
    const dur = words[i1].e - words[i0].s;
    if (dur > MAX && i1 > i0 + 4) {
      let k = -1, best = -1;
      for (let i = i0 + 2; i < i1 - 2; i++) if (brk[i] > best) { best = brk[i]; k = i; }
      if (k >= 0) { push(i0, k); push(k + 1, i1); return; }
    }
    out.push([i0, i1]);
  };
  for (let i = 0; i < words.length; i++) {
    if (brk[i] >= GAP || brk[i] >= QUIET && i - a >= 6) { push(a, i); a = i + 1; }
  }
  // merge fragments of < 3 words into the next sentence
  const merged = [];
  for (const s of out) {
    const prev = merged[merged.length - 1];
    if (prev && prev[1] - prev[0] < 2) prev[1] = s[1]; else merged.push(s);
  }
  return merged.map(([i0, i1], k) => ({ id: k, w0: i0, w1: i1, s: words[i0].s, e: words[i1].e, pauseAfter: +Math.min(9, brk[i1]).toFixed(2) }));
}

module.exports = { FR, voiceEnergy, keyframeMotion, sentences, pct };
