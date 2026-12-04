// Long-form assembly: turns a video's scene / overlay plan (beats.js) into layers, with the reference's editing language built
// in, so a new video only lists WHAT appears WHEN (brand/longform-edit-plan.md says which visual each kind of sentence gets).
//   beats.js:  return h.longform({ D, scenes, overlays, shots, notes })
//   scenes:    [{ id, from, to, type, data, mode }]   type -> lf-<type> (steps -> lf-<data.style>), mode: hide | pip | left | end
//   overlays:  [{ id, from, to, type, data }]          over the speaker, tracks 6-8 (the lowest free one)
//   recordings: [{ id, from, to, file, mediaFrom, frame: { x, y, w, h }, scroll, mode, in, inFrom, inTo, srcSize, radius, border, rise, track }]
//              screen recordings of public pages, or any other video of the repo (in: its path, e.g. another project's render;
//              inFrom / inTo trim it): rounded (radius), framed (border) and rising in (rise) when asked; mode "hide" hides the
//              presenter while they play (a wall of reels, K.reels); each needs its own track when several play at once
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

const TIME_KEYS = ["at", "until", "markAt", "labelAt", "xAt", "brokenAt", "titleAt", "wordAt", "strikeAt", "fixedAt", "moveAt", "litAt", "dimAt", "noteAt", "barAt", "redAt", "t", "wordsAt", "clickAt", "likeAt"];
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

// The camera on the speaker. Measured on references/longform-1 (edit.json, 2026-11-25): a talking stretch opens on the base
// framing and ~1-4 s in, on the start of the sentence that carries the point, the camera punches in; on a later sentence start
// (~7 s on) it goes back out. The user's correction (2026-11-29, hany-studio-explainer): the reference's +12 % in 0.85 s and
// the slow +2.4 % creep read as a shake: punch-ins are +8 % over 1.2 s and back out over 1.2 s (ease-out), with no creep.
// The reset to base happens while the speaker is hidden or fading (never a visible snap).
const PUNCH = { zoom: 1.08, dur: 1.2, outDur: 1.2 };
function autoCamera(stretches, starts, from) {
  const rows = [];
  for (const [a, b] of stretches) {
    if (a < from) continue;
    rows.push({ t: r2(a + 0.24), shot: "base", zoom: 1, dur: 0.01 });                         // when the window has faded out: base
    let t = a;
    while (b - t >= 4) {
      const pin = starts.find((s) => s >= t + 1 && s <= Math.min(t + 4, b - 2.5));
      const tp = pin != null ? pin - 0.15 : t + 1.4;                                            // graphics lead speech by ~0.15 s
      // every punch-in is back out (smoothly) before the stretch ends, so nothing ever has to snap back to base under a fade
      // (a punch-in left at 108 % snapped to 100 % as the speaker faded back in: the user saw it as a shake, 2026-11-29)
      if (b - tp < 4.5) break;                                                                  // too short for in + out
      rows.push({ t: r2(tp), shot: "base", zoom: PUNCH.zoom, dur: PUNCH.dur });
      if (b - tp <= 11) { rows.push({ t: r2(Math.max(tp + PUNCH.dur + 0.8, b - PUNCH.outDur - 0.3)), shot: "base", zoom: 1, dur: PUNCH.outDur }); break; }
      const out = starts.find((s) => s >= tp + 6.5 && s <= b - 4) ?? tp + 7;
      rows.push({ t: r2(out - 0.15), shot: "base", zoom: 1, dur: PUNCH.outDur });
      t = out + 2;                                                                              // the next cycle
    }
  }
  return rows;
}

// Sound design for a long-form video (library/sound.js `auto`): a sound for every scene, overlay, element inside a graphic,
// photo, camera zoom and window change. Returns sfx rows { file, at, track, volume }.
function autoSfx(root, scenes, overlays, cam, windows, recordings = []) {
  // the user's palette by context (library/sfx/sfx-map.md), varied (scripts/lib/reel-sfx.js vary)
  const ev = [], add = (ctx, t) => { if (t != null && t >= 0) ev.push({ ctx, t }); };
  const inner = (data) => { const ts = []; for (const k in data) if (Array.isArray(data[k])) data[k].forEach((x) => { if (x && typeof x.at === "number") ts.push(x); }); return ts; };
  for (const s of scenes) {
    add(s.type === "steps" && s.data.style === "chapters" ? "chapter" : ["titlecard", "word", "prompt"].includes(s.type) ? "text" : ["stat", "ring", "pair"].includes(s.type) ? "buildup" : "scene", s.from - 0.08);
    inner(s.data).forEach((x) => add(x.neg || x.xAt != null ? "no" : x.hl ? "positive" : "item", x.at - 0.02));
    if (s.data.litAt != null) add("positive", s.data.litAt - 0.02);
    if (s.data.link && s.data.link.at != null) add("move", s.data.link.at - 0.02);
    if (s.data.mid && s.data.mid.at != null) add("item", s.data.mid.at - 0.02);
  }
  for (const ov of overlays) {
    const first = ov.data.at != null ? ov.data.at : ov.from;
    if (ov.type === "photo") add("photo", first - 0.02);
    else if (ov.type === "chips") (ov.data.items || []).forEach((c) => { add(c.neg ? "no" : "item", c.at - 0.02); });
    else if (ov.type === "keyline") add("text", first - 0.02);
    else if (ov.type === "subscribe") { add("buildup", first - 0.9); add("positive", first + 0.2); }
    else { add("overlay", first - 0.02); inner(ov.data).forEach((x) => add("item", x.at - 0.02)); }
  }
  // a video card appears; a wall of reels (cards rising 0.12 s apart) gets ONE sound, not one per card
  recordings.filter((r, i, a) => i === 0 || r.from - a[i - 1].from > 0.6).forEach((r) => add("image", r.from - 0.02));
  cam.filter((r) => r.zoom && r.zoom !== 1 && r.dur >= 0.5).forEach((r) => add("zoom", r.t - 0.05));
  windows.forEach((t) => add("window", t - 0.05));
  return require("./reel-sfx").vary(root, ev);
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
  // camera presenter (o.presenter): screen spans show the screen recording with the camera in a window (mode pip / screen)
  const placed = scenes.concat((o.recordings || []).map((r) => ({ from: r.from, to: r.to, mode: r.mode || "tallsm" })),
    (o.screenSpans || []).map((r) => ({ from: r.from, to: r.to, mode: r.mode || "pip" }))).sort((p, q) => p.from - q.from);
  for (const s of placed) {
    // a gap shorter than 0.6 s between two graphics is not a talking stretch: no flash of the speaker between them
    if (s.from > last + 0.6) { FRAMES.push({ t: r2(last), mode: "full" }); stretches.push([last, s.from]); }
    FRAMES.push({ t: r2(s.from), mode: s.mode || "hide" });
    last = s.to;
  }
  if (last < D - 0.01) { FRAMES.push({ t: r2(last), mode: "full" }); stretches.push([last, D]); }
  const dedupe = (a, k) => a.filter((x, i, arr) => i === 0 || x[k] !== arr[i - 1][k]);

  const words = h.words();
  // camera: false = no zooms at all on the speaker (the user, 2026-11-29: the zoom read as a shake in the preview; with a camera
  // take the speaker stays still, retention comes from the graphics and sound)
  const SHOTS = [{ t: 0, shot: "base" }].concat(o.shots || [], o.camera === false ? [] : autoCamera(stretches, sentenceStarts(words), o.autoFrom == null ? 0 : o.autoFrom)).sort((p, q) => p.t - q.t);
  let presenter = null;
  if (o.presenter) {
    // the user's camera recording + screen recording on the main timeline (scripts/lib/presenter-video.js); camera punch-ins
    // only while the camera fills the frame
    presenter = { speaker: o.presenter.speaker, screen: o.presenter.screen, frames: dedupe(FRAMES, "mode"),
      shots: SHOTS.filter((r) => r.t > 0).map((r) => ({ t: r.t, zoom: r.zoom || 1, dur: r.dur, ease: r.ease })) };
    // the side layout (camera window + screen card, presenter-video.js) sits on the moving cutting mat (lf-backdrop THEMES
    // "mat"): one span per side stretch, held 0.5 s past its end so it fades out under the next graphic or the full camera.
    // A wall of reels (recordings with mode "hide", K.reels) stands on the same mat.
    const fr = presenter.frames, mat = [], spans = [];
    fr.forEach((f, i) => { if (f.mode === "side") spans.push([f.t, i + 1 < fr.length ? fr[i + 1].t : D]); });
    (o.recordings || []).forEach((r) => { if (r.mode === "hide") spans.push([r.from, r.to]); });
    spans.sort((a, b) => a[0] - b[0]).forEach(([s0, s1]) => { const last = mat[mat.length - 1];
      if (last && s0 - last.to < 1) last.to = r2(Math.min(D, Math.max(last.to, s1 + 0.5))); else mat.push({ from: r2(s0), to: r2(Math.min(D, s1 + 0.5)), theme: "mat" }); });
    if (mat.length) layers[0].set.THEMES = (layers[0].set.THEMES || []).concat(mat);
  } else layers.push({ use: "pixel-character", start: 0, dur: D, track: 3, set: {
    ART: h.look(o.look), MOUTH: h.lipsync(), NODS: h.autoNods(), ACTS: [...h.autoActs({ seed: o.actsSeed || 5 })],
    SHOTS, FRAMES: dedupe(FRAMES, "mode"), SEED: o.seed || 11, DURATION: D } });

  const component = (type, data) => "lf-" + (type === "steps" ? data.style || "roadmap" : type);
  const settings = (data, from, dur) => { const d = shift(data, from); delete d.style; return Object.assign(h.consts(d), { DURATION: dur }); };
  for (const s of scenes) layers.push({ use: component(s.type, s.data), id: "s-" + s.id, start: r2(s.from), dur: r2(s.to - s.from), track: s.under ? 2 : 5, set: settings(s.data, s.from, r2(s.to - s.from)) });
  // B-roll photos stay at most 3 s (the user, 2026-11-29: a photo held longer over the speaker is bad)
  for (const ov of overlays) if (ov.type === "photo" && !(ov.data && ov.data.full)) {
    const end = Math.min(ov.to, (ov.data.at != null ? ov.data.at : ov.from) + 3);
    ov.data = Object.assign({}, ov.data, { until: Math.min(ov.data.until != null ? ov.data.until : end, end - 0.3) }); ov.to = end;
  }
  const busy = { 6: [], 7: [], 8: [] };
  for (const ov of overlays) {
    const to = Math.min(D, Math.max(ov.to, ov.data && ov.data.until != null ? ov.data.until + EXIT_HOLD : 0));
    const tr = [6, 7, 8].find((k) => busy[k].every(([a, b]) => to <= a || ov.from >= b));
    if (!tr) throw new Error("no free overlay track for " + ov.id);
    busy[tr].push([ov.from, to]);
    layers.push({ use: component(ov.type, ov.data), id: "o-" + ov.id, start: r2(ov.from), dur: r2(to - ov.from), track: tr, set: settings(ov.data, ov.from, r2(to - ov.from)) });
  }
  const recs = (o.recordings || []).map((r) => ({ id: "rec-" + r.id, start: r2(r.from), dur: r2(r.to - r.from), src: "assets/broll/" + r.file, mediaStart: r.mediaFrom || 0,
    frame: r.frame, srcSize: r.srcSize || { w: 1280, h: 720 }, scroll: r.scroll || [], track: r.track || 2, radius: r.radius, border: r.border, rise: r.rise }));
  const media = (o.recordings || []).filter((r, i, a) => a.findIndex((x) => x.file === r.file) === i)
    .map((r) => ({ in: r.in || "captures/" + r.file, out: r.file, from: r.inFrom, to: r.inTo }));
  layers.sort((a, b) => a.track - b.track);                       // DOM order = stacking order = track
  let sfx = o.sfx || [];
  if (o.sfxAuto) {
    const fr = dedupe(FRAMES, "mode"), W = (m) => m === "pip" || m === "side", win = fr.filter((f, i) => i > 0 && (W(f.mode) || (f.mode === "full" && W(fr[i - 1].mode)))).map((f) => f.t);
    sfx = autoSfx(root, scenes, overlays, SHOTS, win, o.recordings || []).concat(sfx).sort((a, b) => a.at - b.at);
  }
  return { format: "horizontal", duration: D, audio: o.audio || "assets/narration.wav", layers, screens: recs, media: media.concat(o.media || []), presenter,
    sfx, sound: o.sound, theme: o.theme, notes: o.notes || [] };
}

module.exports = { assemble, autoCamera, autoSfx, sentenceStarts, TIME_KEYS };
