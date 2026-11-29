// Lip sync and automatic acting for the pixel character (library/longform/components/stage/pixel-character.html).
//   mouthTrack(audioFile, words, opts)  -> [[t, shape], ...]   shapes X A B C D E F (see library/character/pixel-rig.js)
//   autoActs(words, opts)               -> [{ t, pose, dur }]  gestures picked from what is being said
//   autoNods(words, opts)               -> [t, ...]            head dips on stressed words
// The mouth follows the transcript (which letter is being said at that moment) gated by the real loudness of the audio,
// on 15 steps per second ("on twos", the pixel-art rhythm). Nothing to install: ffmpeg + the whisper transcript.
const { spawnSync } = require("child_process");
require("./tools");

const STEP = 1 / 15;
const r2 = (n) => Math.round(n * 100) / 100;

// loudness envelope in dB per 1/30 s
function envelope(file) {
  const SR = 8000, hop = SR / 30;
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error("lipsync: cannot decode " + file);
  const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length / 4);
  const out = new Float32Array(Math.ceil(x.length / hop));
  for (let i = 0; i < out.length; i++) {
    let s = 0, n = 0; for (let j = i * hop; j < Math.min(x.length, (i + 1) * hop); j++) { s += x[j] * x[j]; n++; }
    out[i] = 10 * Math.log10(s / Math.max(1, n) + 1e-10);
  }
  return out;
}

const SHAPE = (c) => {
  if ("a".includes(c)) return "D";
  if ("eiy".includes(c)) return "C";
  if ("o".includes(c)) return "E";
  if ("uw".includes(c)) return "F";
  if ("mbp".includes(c)) return "A";
  return "B";
};
const SMALLER = { D: "C", C: "B", E: "E", F: "F", B: "B", A: "A" };

function mouthTrack(audioFile, words, opts = {}) {
  const env = envelope(audioFile);
  const dbAt = (t) => env[Math.min(env.length - 1, Math.max(0, Math.round(t * 30)))];
  // speech level = 80th percentile inside words; silence gate 22 dB under it, "quiet" 9 dB under it
  const inWords = [];
  for (const w of words) for (let t = w.s; t < w.e; t += 1 / 30) inWords.push(dbAt(t));
  inWords.sort((a, b) => a - b);
  const level = inWords.length ? inWords[Math.floor(inWords.length * 0.8)] : -20;
  const gate = level - (opts.gateDb || 22), quiet = level - 9;
  const D = opts.duration || (words.length ? words[words.length - 1].e + 1 : 1);
  const track = [];
  let wi = 0, last = null;
  for (let t = 0; t < D; t += STEP) {
    const tc = t + STEP / 2;
    while (wi < words.length && words[wi].e < tc) wi++;
    let shape = "X";
    const w = words[wi];
    if (w && w.s <= tc && tc < w.e) {
      const letters = (w.w || "").toLowerCase().replace(/[^a-zÀ-ɏ؀-ۿ]/g, "") || "a";
      const p = (tc - w.s) / Math.max(0.01, w.e - w.s);
      const c = letters[Math.min(letters.length - 1, Math.floor(p * letters.length))];
      shape = /[a-z]/.test(c) ? SHAPE(c) : (Math.floor(p * 4) % 2 ? "C" : "B");   // other scripts: open/close rhythm
      const db = Math.max(dbAt(tc), dbAt(tc - 1 / 30));
      if (db < gate) shape = "A";
      else if (db < quiet) shape = SMALLER[shape] || shape;
      // never hold the same open shape for more than 3 steps: alternate with a smaller one (talking, not a frozen mouth)
      if (last && last.s === shape && last.n >= 3 && shape !== "A") shape = SMALLER[shape] === shape ? "B" : SMALLER[shape];
    }
    if (last && last.s === shape) last.n++;
    else { last = { s: shape, n: 1 }; track.push([r2(t), shape]); }
  }
  return track;
}

// deterministic random
const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

function sentences(words) {
  const out = []; let cur = [];
  for (const w of words) { cur.push(w); if (/[.!?]["')\]]*$/.test(w.w)) { out.push(cur); cur = []; } }
  if (cur.length) out.push(cur);
  return out;
}

const NUM = /^(\d[\d,.]*%?|one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|hundred|thousand|million|billion)\b/i;
const POINT = /^(this|these|here|look|see|screen|watch|notice|that's)\b/i;
const WELCOME = /^(hey|hi|hello|welcome)\b/i;
const TWO = /^(two|2|second)\b/i, THREE = /^(three|3|third)\b/i;
const GREAT = /^(great|awesome|perfect|amazing|exactly)\b/i;

// gestures from the words: questions -> shrug or think, numbers -> one / two / three fingers, "look / this / here" -> point,
// greetings -> wave, "great / perfect / exactly" -> thumbs up (half the time); other sentences get "explain", "open" or
// "raise" about 45% of the time (seeded), the rest stay on the talking body. Poses: library/character/hybrid/pack.py POSES.
function autoActs(words, opts = {}) {
  const R = rng(opts.seed || 3), acts = [];
  let busyUntil = -1;
  const add = (t, pose, dur) => { if (t < busyUntil) return; acts.push({ t: r2(t), pose, dur: r2(dur) }); busyUntil = t + dur + 0.6; };
  for (const s of sentences(words)) {
    const t0 = s[0].s, t1 = s[s.length - 1].e, len = t1 - t0;
    const greet = s.slice(0, 2).find((w) => WELCOME.test(w.w));
    if (greet) { add(greet.s, opts.wave === false ? "raise" : "wave", 1.4); continue; }
    const num = s.find((w) => NUM.test(w.w));
    const pt = s.find((w) => POINT.test(w.w));
    if (pt && R() < 0.7) add(pt.s - 0.15, "point", Math.min(2.2, Math.max(1.2, t1 - pt.s)));
    else if (num && R() < 0.7) add(num.s - 0.12, TWO.test(num.w) ? "two" : THREE.test(num.w) ? "three" : "one", 1.3);
    else if (s.some((w) => GREAT.test(w.w)) && R() < 0.5) add(s.find((w) => GREAT.test(w.w)).s - 0.1, "thumbs", 1.3);
    else if (len > 1.2) { const x = R(); if (x < 0.2) add(t0 + 0.1, "explain", Math.min(4, len)); else if (x < 0.35) add(t0 + len * 0.3, "open", 1.6); else if (x < 0.45) add(t0 + len * 0.25, "raise", 1.4); }
    if (/\?["')\]]*$/.test(s[s.length - 1].w)) add(Math.max(t0, t1 - 0.7), R() < 0.6 ? "shrug" : "think", 1.2);
  }
  return acts;
}

// nods: the longest word of each ~2 s stretch (stressed content words), never closer than 1.4 s
function autoNods(words) {
  const out = []; let lastT = -9;
  for (let i = 0; i < words.length; i++) {
    const w = words[i], clean = w.w.replace(/[^\p{L}\d]/gu, "");
    if (clean.length >= 7 && w.s - lastT > 1.4) { out.push(r2(w.s)); lastT = w.s; }
  }
  return out;
}

module.exports = { mouthTrack, autoActs, autoNods, envelope };
