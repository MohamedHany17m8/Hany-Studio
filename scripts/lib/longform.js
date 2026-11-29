// Long-form assembly: turns a video's scene / overlay plan (beats.js) into layers, with the reference's editing language built
// in, so a new video only lists WHAT appears WHEN (brand/longform-edit-plan.md says which visual each kind of sentence gets).
//   beats.js:  return h.longform({ D, scenes, overlays, shots, notes })
//   scenes:    [{ id, from, to, type, data, mode }]   type -> lf-<type> (steps -> lf-<data.style>), mode: hide | pip | left | end
//   overlays:  [{ id, from, to, type, data }]          over the speaker, tracks 6-8 (the lowest free one)
//   recordings: [{ id, from, to, file, mediaFrom, frame: { x, y, w, h }, scroll }]  screen recordings of public pages
//              (npm run capture -> captures/<file>; prepared into assets/broll/), full frame by default, UNDER the character
//              window (the reference's speaker sits over the page). A scene with `under: true` (an app canvas drawn by a
//              component) goes there too (track 2), so the character window stays on top of it.
//   shots:     camera rows measured / chosen by hand ({ t, shot, zoom, dur, ease }); every talking stretch NOT covered by
//              them gets the reference's camera language automatically (autoCamera below), from `autoFrom` seconds on.
// What it does for every video:
//   - times in each scene's / overlay's data are absolute; they are made relative to the clip (TIME_KEYS);
//   - where the pixel character is (FRAMES): full between scenes, the scene's mode during it;
//   - an overlay's clip is kept long enough for its exit to finish (until + EXIT_HOLD), so nothing is cut mid-fade;
//   - every icon / logo name used in the data must exist in library/longform/kit/icons.js (the build stops otherwise).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const TIME_KEYS = ["at", "until", "markAt", "labelAt", "xAt", "brokenAt", "titleAt", "wordAt", "strikeAt", "fixedAt", "moveAt", "litAt", "dimAt", "noteAt", "barAt", "redAt", "t", "wordsAt"];
const EXIT_HOLD = 0.6;           // s an overlay's clip must run past its `until` (K.EXIT-paced fade + a chip-drop stagger)

const r2 = (v) => Math.round(v * 100) / 100;

function kitIcons(root) {
  const src = fs.readFileSync(path.join(root, "library", "longform", "kit", "icons.js"), "utf8");
  const win = {};
  vm.runInNewContext(src, { window: win });
  return new Set(win.LFK.iconNames);
}

function checkIcons(root, items) {
  const names = kitIcons(root), bad = new Set();
  const walk = (o, where) => {
    if (Array.isArray(o)) return o.forEach((x) => walk(x, where));
    if (!o || typeof o !== "object") return;
    for (const k in o) {
      if ((k === "icon" || k === "logos") && o[k] != null) [].concat(o[k]).forEach((n) => { if (typeof n === "string" && !names.has(n)) bad.add(`${n} (${where})`); });
      else walk(o[k], where);
    }
  };
  items.forEach((it) => walk(it.data, it.id));
  if (bad.size) throw new Error("unknown icon names (add them to library/longform/kit/icons.js by their Lucide name, or use logo:<name>): " + [...bad].join(", "));
}

// sentence starts from the transcript (a word after . ? !), used to land camera moves on the start of a sentence
function sentenceStarts(words) {
  const out = [];
  words.forEach((w, i) => { if (i === 0 || /[.?!]$/.test(words[i - 1].w)) out.push(w.s); });
  return out;
}

// The reference's camera language on the speaker (references/longform-1/edit.json, measured 2026-11-25 over the whole video):
// a talking stretch opens on the base framing; ~1-4 s in, on the start of the sentence that carries the point, the camera
// punches in +12% (0.85 s, ease-out about the face); if the stretch runs on, it zooms back out on a later sentence start
// (~7 s after the punch-in) and then drifts in very slowly (+2.4% over up to 5 s); a new stretch after a graphic starts
// from base again (reset while the character is hidden). 3.4 punch-ins per minute of speaker on screen.
function autoCamera(stretches, starts, from) {
  const rows = [];
  for (const [a, b] of stretches) {
    if (a < from) continue;
    rows.push({ t: r2(Math.max(0, a - 0.35)), shot: "base", zoom: 1, dur: 0.3 });             // hidden: back to base
    // one cycle = punch-in -> (zoom-out -> slow drift); a long stretch repeats it (~3.4 punch-ins per speaker-minute)
    let t = a;
    while (b - t >= 4) {
      const pin = starts.find((s) => s >= t + 1 && s <= Math.min(t + 4, b - 2.5));
      const tp = pin != null ? pin - 0.15 : t + 1.4;                                            // graphics lead speech by ~0.15 s
      rows.push({ t: r2(tp), shot: "base", zoom: 1.12, dur: 0.85 });
      if (b - tp <= 11) break;
      const out = starts.find((s) => s >= tp + 6.5 && s <= b - 4) ?? tp + 7;
      rows.push({ t: r2(out - 0.15), shot: "base", zoom: 1, dur: 0.9 });
      const drift = Math.min(5, b - out - 1.5);
      rows.push({ t: r2(out + 1), shot: "base", zoom: 1.024, dur: r2(drift), ease: "power1.out" });
      t = out + 1 + drift;                                                                      // the next cycle starts after the drift
    }
  }
  return rows;
}

function assemble(h, root, o) {
  const D = o.D, scenes = o.scenes.slice().sort((a, b) => a.from - b.from), overlays = (o.overlays || []).slice().sort((a, b) => a.from - b.from);
  checkIcons(root, scenes.concat(overlays));
  const rel = (v, base) => r2(Math.max(0, v - base));
  const shift = (x, base) => {
    if (Array.isArray(x)) return x.map((y) => shift(y, base));
    if (x && typeof x === "object") {
      const r = {};
      for (const k in x) r[k] = TIME_KEYS.includes(k) && typeof x[k] === "number" ? rel(x[k], base) : TIME_KEYS.includes(k) && Array.isArray(x[k]) ? x[k].map((v) => rel(v, base)) : shift(x[k], base);
      return r;
    }
    return x;
  };
  // backdrop track 0 (long-form has no source video), recordings / under-scenes track 2, character 3, scenes 5, overlays 6-8
  const layers = [{ use: "lf-backdrop", start: 0, dur: D, track: 0, set: Object.assign({ DURATION: D }, o.backdrop ? h.consts(o.backdrop) : {}) }];

  // where the pixel character is: full between scenes, else the scene's mode
  const FRAMES = [{ t: 0, mode: "full" }], stretches = [];
  let last = 0;
  // recordings place the speaker too (a small tall window over the page, reference 216 / 259 s)
  const placed = scenes.concat((o.recordings || []).map((r) => ({ from: r.from, to: r.to, mode: r.mode || "tallsm" }))).sort((p, q) => p.from - q.from);
  for (const s of placed) {
    if (s.from > last + 0.01) { FRAMES.push({ t: r2(last), mode: "full" }); stretches.push([last, s.from]); }
    FRAMES.push({ t: r2(s.from), mode: s.mode || "hide" });
    last = s.to;
  }
  if (last < D - 0.01) { FRAMES.push({ t: r2(last), mode: "full" }); stretches.push([last, D]); }
  const dedupe = (a, k) => a.filter((x, i, arr) => i === 0 || x[k] !== arr[i - 1][k]);

  const words = h.words();
  const SHOTS = [{ t: 0, shot: "base" }].concat(o.shots || [], autoCamera(stretches, sentenceStarts(words), o.autoFrom == null ? 0 : o.autoFrom)).sort((p, q) => p.t - q.t);
  layers.push({ use: "pixel-character", start: 0, dur: D, track: 3, set: {
    ART: h.look(o.look), MOUTH: h.lipsync(), NODS: h.autoNods(), ACTS: [...h.autoActs({ seed: o.actsSeed || 5 })],
    SHOTS, FRAMES: dedupe(FRAMES, "mode"), SEED: o.seed || 11, DURATION: D } });

  const component = (type, data) => "lf-" + (type === "steps" ? data.style || "roadmap" : type);
  const settings = (data, from, dur) => { const d = shift(data, from); delete d.style; return Object.assign(h.consts(d), { DURATION: dur }); };
  for (const s of scenes) layers.push({ use: component(s.type, s.data), id: "s-" + s.id, start: r2(s.from), dur: r2(s.to - s.from), track: s.under ? 2 : 5, set: settings(s.data, s.from, r2(s.to - s.from)) });
  const busy = { 6: [], 7: [], 8: [] };
  for (const ov of overlays) {
    const to = Math.min(D, Math.max(ov.to, ov.data && ov.data.until != null ? ov.data.until + EXIT_HOLD : 0));
    const tr = [6, 7, 8].find((k) => busy[k].every(([a, b]) => to <= a || ov.from >= b));
    if (!tr) throw new Error("no free overlay track for " + ov.id);
    busy[tr].push([ov.from, to]);
    layers.push({ use: component(ov.type, ov.data), id: "o-" + ov.id, start: r2(ov.from), dur: r2(to - ov.from), track: tr, set: settings(ov.data, ov.from, r2(to - ov.from)) });
  }
  const recs = (o.recordings || []).map((r) => ({ id: "rec-" + r.id, start: r2(r.from), dur: r2(r.to - r.from), src: "assets/broll/" + r.file, mediaStart: r.mediaFrom || 0,
    frame: r.frame, srcSize: r.srcSize || { w: 1280, h: 720 }, scroll: r.scroll || [], track: 2 }));
  const media = (o.recordings || []).map((r) => ({ in: "captures/" + r.file, out: r.file }));
  layers.sort((a, b) => a.track - b.track);                       // DOM order = stacking order = track
  return { format: "horizontal", duration: D, audio: o.audio || "assets/narration.wav", layers, screens: recs, media, notes: o.notes || [] };
}

module.exports = { assemble, autoCamera, sentenceStarts, TIME_KEYS };
