// Clean cutting for clips (scripts/clip-new.js). Reels hold a low attention span (the user, 2026-12-01): no false start, no
// silence, no repeated words, a little faster than the speaker's own pace. From the pick's word ranges and the long video's
// voice energy (clips/signals.json, 0.05 s frames) this makes the list of intervals that are kept:
//   - the clip STARTS on the voiced onset of its first word: whisper often glues a false start to the next word ("أنا لو …
//     لو أنت"), so the start searches back from the first kept word to the last pause before it and starts right after it
//     (the pick's dropStart names the hook's first clean word);
//   - every pause of MIN_PAUSE or more inside the clip is cut down to PAD on each side (a breath, not a gap);
//   - a word said twice in a row ("يحاول يحاول", "او او") keeps only the second;
// then everything is played SPEED times faster (1.25 by default; pick.speed overrides).
const MIN_PAUSE = 0.25, PAD = 0.07, FPS = 30;

const norm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] || -30; };

function quietRuns(energy, frame, a, b, thr, min) {
  const out = []; let r0 = null;
  for (let t = a; t <= b; t += frame) {
    const q = (energy[Math.round(t / frame)] ?? -90) < thr;
    if (q && r0 == null) r0 = t;
    if ((!q || t + frame > b) && r0 != null) { const r1 = q ? b : t; if (r1 - r0 >= min) out.push([r0, r1]); r0 = null; }
  }
  return out;
}

/** cuts: [{ from, to, words: [w0, w1] }] (picks.checked.json) → { parts: [{ intervals: [[a, b], …] }], speed } */
function cleanCut({ cuts, words, energy, frame = 0.05, speed = 1.25 }) {
  const parts = cuts.map((c) => {
    const [w0, w1] = c.words;
    const mid = median(energy.slice(Math.floor(words[w0].s / frame), Math.ceil(words[w1].e / frame)));
    const thr = mid - 10;
    // start: the voiced onset of the first kept word (after the last pause in the 1.4 s before it)
    let a = Math.max(c.from, words[w0].s - 0.05);
    const before = quietRuns(energy, frame, words[w0].s - 1.4, words[w0].s + 0.05, thr, 0.18);
    if (before.length) a = Math.max(before[before.length - 1][1] - 0.04, words[w0].s - 1.4);
    // never reach into the previous word, unless whisper stretched it over a pause (a false start glued to it: > 0.9 s)
    const prev = words[w0 - 1];
    if (prev && prev.e - prev.s <= 0.9) a = Math.max(a, prev.e - 0.02);
    let b = Math.min(c.to, words[w1].e + 0.12);
    const cutsOut = [];
    for (const [q0, q1] of quietRuns(energy, frame, a, b, thr, MIN_PAUSE)) cutsOut.push([q0 + PAD, q1 - PAD]);
    for (let i = w0; i < w1; i++) if (norm(words[i].w) && norm(words[i].w) === norm(words[i + 1].w)) cutsOut.push([words[i].s - 0.02, words[i + 1].s - 0.02]);
    cutsOut.sort((x, y) => x[0] - y[0]);
    // kept = [a, b] minus the removed spans, on the 30 fps grid (so picture and sound stay in sync over many joins)
    const q = (t) => Math.round(t * FPS) / FPS;
    let kept = [[a, b]];
    for (const [r0, r1] of cutsOut) kept = kept.flatMap(([k0, k1]) => (r1 <= k0 || r0 >= k1 ? [[k0, k1]] : [[k0, r0], [r1, k1]].filter(([x, y]) => y - x > 0.04)));
    kept = kept.map(([x, y]) => [q(x), q(y)]).filter(([x, y]) => y - x >= 1 / FPS);
    return { intervals: kept };
  });
  return { parts, speed };
}

/** long-video time → reel time (null when that moment was cut) */
function makeMap({ parts, speed }) {
  const flat = []; let off = 0;
  for (const p of parts) for (const [a, b] of p.intervals) { flat.push({ a, b, off }); off += b - a; }
  const dur = off / speed;
  return { flat, dur, at: (t) => { const k = flat.find((x) => t >= x.a - 0.001 && t <= x.b + 0.001); return k ? (k.off + (t - k.a)) / speed : null; } };
}

module.exports = { cleanCut, makeMap };
