// Automatic sound design with the user's palette (library/sfx/sfx-map.md, library/sound.js palette + context):
// every element that appears gets the sound of its CONTEXT (text → whoosh, a fast move → whip, a cut → swell, a build-up →
// riser, a positive landing → chime, an image → shutter-modern, a UI action → mouse-click, a no / strike → switch), then a
// variety pass: never the same sound three times in a row, never the same file within 0.8 s, never two sounds within 0.12 s.
// reel:build uses reelEvents() when beats.js has `sfxAuto: true`; scripts/lib/longform.js uses vary() for long-form.
const path = require("path");

function vary(root, events) {
  const S = require(path.join(root, "library", "sound.js")), P = S.palette, C = S.context, gap = (S.auto && S.auto.gap) || 0.12, same = (S.auto && S.auto.sameGap) || 0.8;
  const prio = { cut: 3, buildup: 2, positive: 1 };
  const ev = events.filter((e) => e && e.t != null && e.t >= 0).sort((a, b) => a.t - b.t || (prio[b.ctx] || 0) - (prio[a.ctx] || 0));
  const kept = [];
  for (const e of ev) { const last = kept[kept.length - 1]; if (last && e.t - last.t < gap) { if ((prio[e.ctx] || 0) > (prio[last.ctx] || 0)) kept[kept.length - 1] = e; continue; } kept.push(e); }
  const out = [];
  for (const e of kept) {
    let file = e.file || C[e.ctx] || "mouse-click";
    const prev = out.slice(-2).map((x) => x.file);
    const recent = out.filter((x) => e.t - x.t < same).map((x) => x.file);
    if ((prev.length === 2 && prev[0] === file && prev[1] === file) || recent.includes(file)) file = P[file] ? P[file].alt : file;
    const o = { file, track: 10, volume: e.volume ?? (P[file] ? P[file].volume : 0.4), ctx: e.ctx };
    if (e.ctx === "cut" || e.peak) o.peakAt = +e.t.toFixed(2); else o.at = +Math.max(0, e.t).toFixed(2);
    out.push(Object.assign(o, { t: e.t }));
  }
  return out.map(({ t, ...x }) => x);
}

/** sound events from a reel's layers (times inside each layer's `set` are relative to the layer start) */
function reelEvents(layers, hitLead = 0.04) {
  const ev = [], add = (ctx, t, o = {}) => t != null && ev.push(Object.assign({ ctx, t }, o));
  for (const L of layers) {
    const s = L.set || {}, t0 = L.start, at = (x) => (x == null ? null : t0 + x);
    const items = (arr, ctx = "ui") => (arr || []).forEach((x) => { if (x && typeof x.at === "number") add(ctx, at(x.at) - 0.02); if (x && typeof x.strikeAt === "number") add("no", at(x.strikeAt) - 0.02); if (x && typeof x.xAt === "number") add("no", at(x.xAt) - 0.02); });
    switch (L.use) {
      case "cover-panel": (s.STATES || []).slice(1).forEach((st) => add("cut", st.t - hitLead)); break;
      case "title-typed": add("text", t0 + 0.02); break;
      case "lf-keyline": case "lf-prompt": case "lf-word": add("text", at(s.AT ?? 0.05)); break;
      case "lf-titlecard": add("text", at(s.AT ?? 0.05)); if (s.LIT_AT != null) add("ui", at(s.LIT_AT)); break;
      case "lf-photo": add("image", at(s.AT ?? 0.1)); break;
      case "screen-panel": add("image", t0 + 0.05); (L.focus || []).slice(1).forEach((f) => add("move", t0 + f.t)); (L.hl || []).forEach((h) => add("ui", t0 + h.t)); break;
      case "lf-chips": items(s.ITEMS); break;
      case "lf-halves": case "lf-cards": case "lf-loop": case "lf-roadmap": items(s.ITEMS || s.CARDS || s.STEPS); if (s.TITLE) add("text", at(s.AT ?? 0.05)); break;
      case "list-highlight": items(s.ITEMS); if (s.SUMMARY) add("positive", at(s.SUMMARY.at)); break;
      case "lf-bars": (s.BARS || []).forEach((b) => add(b.hl ? "positive" : "ui", at(b.at))); break;
      case "number-roll": add("buildup", at((s.ROLL_START ?? 0.3) - 0.9)); add("positive", at((s.ROLL_START ?? 0.3) + 0.8)); break;
      case "lf-stat": case "lf-ring": case "lf-pair": add("buildup", t0 - 0.7); add("positive", t0 + 0.9); break;
      case "lf-flow": add("move", t0 + 0.05); if (s.MID && s.MID.at != null) add("ui", at(s.MID.at)); if (s.LINK && s.LINK.at != null) add("move", at(s.LINK.at)); break;
      case "lf-appicon": case "lf-urlpill": case "lf-statchip": case "lf-promo": case "lf-nametag": add("ui", at(s.AT ?? 0.05)); break;
      case "motion-curve": add("move", at(s.RUN_AT ?? 0.6)); break;
      case "badge": add("positive", at(s.AT ?? 0)); break;
      case "cta-box": add("buildup", t0 - 0.9); add("positive", t0 + 0.1); break;
      case "cursor-click": (s.CLICKS || []).forEach((c) => add("ui", at(c))); break;
      default: break;
    }
  }
  return ev;
}

module.exports = { vary, reelEvents };
