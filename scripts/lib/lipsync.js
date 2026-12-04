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

// Arabic: which mouth each letter makes. The short vowels are not written, so every consonant that no long vowel follows gets
// one (mostly "a"): the mouth opens and closes with the syllables instead of on a blind rhythm.
const AR_SHAPE = { "ا": "D", "أ": "D", "آ": "D", "إ": "C", "ى": "D", "ع": "D", "ح": "C", "ه": "C", "ة": "C", "خ": "C", "غ": "C", "ء": "C",
  "و": "F", "ؤ": "F", "ي": "C", "ئ": "C", "م": "A", "ب": "A", "ف": "B", "ق": "E", "ط": "E", "ض": "E", "ص": "E", "ظ": "E" };
const AR_VOWEL = "اأآإىويؤئ";
function arabicShapes(letters) {
  const out = [];
  for (let i = 0; i < letters.length; i++) {
    const c = letters[i], v = AR_VOWEL.includes(c);
    out.push(AR_SHAPE[c] || "B");
    if (!v && i < letters.length - 1 && !AR_VOWEL.includes(letters[i + 1]) && i % 2 === 0) out.push("C");
  }
  return out;
}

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
      if (/[\u0621-\u064A]/.test(letters)) {
        const seq = w.ar || (w.ar = arabicShapes(letters.replace(/[^\u0621-\u064A]/g, "")));
        shape = seq[Math.min(seq.length - 1, Math.floor(p * seq.length))];
      } else {
        const c = letters[Math.min(letters.length - 1, Math.floor(p * letters.length))];
        shape = /[a-z]/.test(c) ? SHAPE(c) : (Math.floor(p * 4) % 2 ? "C" : "B");   // other scripts: open/close rhythm
      }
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

function sentences(words, max) {
  const out = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    // whisper writes Arabic with almost no punctuation: there a sentence also ends at a pause, or after 12 words
    const next = words[i + 1], ar = /[\u0621-\u064A]/.test(w.w);
    if (/[.!?؟]["')\]]*$/.test(w.w) || (ar && next && (next.s - w.e > 0.45 || cur.length >= (max || 12)))) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}

const NUM = /^(\d[\d,.]*%?|one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|hundred|thousand|million|billion)\b/i;
const POINT = /^(this|these|here|look|see|screen|watch|notice|that's)\b/i;
const WELCOME = /^(hey|hi|hello|welcome)\b/i;
const TWO = /^(two|2|second)\b/i, THREE = /^(three|3|third)\b/i;
const GREAT = /^(great|awesome|perfect|amazing|exactly)\b/i;

// the same triggers in Egyptian / standard Arabic (diacritics and hamza forms folded), as whole words
const fold = (x) => x.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^\u0621-\u064Aa-z0-9%]/gi, "");
const set = (l) => new Set(l.split(" "));
const AR = { num: set("واحد واحده اول اولا الاول اتنين اثنين تاني ثاني الثاني تلاته ثلاثه تالت ثالث اربعه خمسه سته سبعه تمنيه تسعه عشره"), two: set("اتنين اثنين تاني ثاني الثاني"),
  three: set("تلاته ثلاثه تالت ثالث"), point: set("ده دي دول هنا بص بصوا شوف شوفوا هذا هذه الشاشه"), hi: set("اهلا اهلين مرحبا السلام ازيكم ازيك هاي"),
  great: set("ممتاز جامد عظيم تمام رهيب حلو"), ask: set("ايه ليه ازاي فين امتي مين هل لماذا كيف ماذا") };
const ar = (k, w) => AR[k].has(fold(w));

// opts.lively: reels (short sentences, a gesture on most of them).
// gestures from the words: questions -> shrug or think, numbers -> one / two / three fingers, "look / this / here" -> point,
// greetings -> wave, "great / perfect / exactly" -> thumbs up (half the time); other sentences get "explain", "open" or
// "raise" about 45% of the time (seeded), the rest stay on the talking body. Poses: library/character/hybrid/pack.py POSES.
function autoActs(words, opts = {}) {
  const R = rng(opts.seed || 3), acts = [];
  let busyUntil = -1;
  const add = (t, pose, dur) => { if (t < busyUntil) return; acts.push({ t: r2(t), pose, dur: r2(dur) }); busyUntil = t + dur + 0.6; };
  for (const s of sentences(words, opts.lively ? 7 : 12)) {
    const t0 = s[0].s, t1 = s[s.length - 1].e, len = t1 - t0;
    const greet = s.slice(0, 2).find((w) => WELCOME.test(w.w) || ar("hi", w.w));
    if (greet) { add(greet.s, opts.wave === false ? "raise" : "wave", 1.4); continue; }
    const num = s.find((w) => NUM.test(w.w) || ar("num", w.w));
    const pt = s.find((w) => POINT.test(w.w) || ar("point", w.w));
    if (pt && R() < 0.7) add(pt.s - 0.15, "point", Math.min(2.2, Math.max(1.2, t1 - pt.s)));
    else if (num && R() < 0.7) add(num.s - 0.12, TWO.test(num.w) || ar("two", num.w) ? "two" : THREE.test(num.w) || ar("three", num.w) ? "three" : "one", 1.3);
    else if (s.some((w) => (GREAT.test(w.w) || ar("great", w.w))) && R() < 0.5) add(s.find((w) => (GREAT.test(w.w) || ar("great", w.w))).s - 0.1, "thumbs", 1.3);
    else if (len > 1.2) { const x = R() * (opts.lively ? 0.5 : 1); if (x < 0.2) add(t0 + 0.1, "explain", Math.min(opts.lively ? 1.8 : 4, len)); else if (x < 0.35) add(t0 + len * 0.3, "open", 1.6); else if (x < 0.45) add(t0 + len * 0.25, "raise", 1.4); }
    if (/[?؟]["')\]]*$/.test(s[s.length - 1].w) || s.some((w) => ar("ask", w.w))) add(Math.max(t0, t1 - 0.7), R() < 0.6 ? "shrug" : "think", 1.2);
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
