// npm run reel:audit -- <slug>   — does the built reel follow the direction (brand/reel-direction.md)? Reads plan.json
// (written by reel:build) and library/catalog.js. Exit 1 on a FAIL. Checks:
//   stage     the top area (y 220-1000) holds a stage graphic or the screen recording ≥ 85% of the time after the hook
//   speaker   the speaker is on screen (window / close-up) ≥ 85% of the time — the split layout: stage on top, speaker below
//   variety   distinct components ≥ max(8, duration / 3) (captions, cover-panel and the CTA don't count)
//   screen    when the clip has a screen recording, the screen-panel is on ≥ 40% of the time
//   overlap   no overlay (logo, chips, photo, key line…) on top of the screen recording's card while both are on
//   cuts      no graphic left over across a screen-state change (warning)
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2];
if (!slug) { console.error("usage: npm run reel:audit -- <slug>"); process.exit(1); }
const proj = path.join(root, "video-projects", slug);
const plan = JSON.parse(fs.readFileSync(path.join(proj, "plan.json"), "utf8"));
const CAT = require(path.join(root, "library", "catalog.js")).components;
const D = plan.duration, L = plan.layers;
const STRUCT = new Set(["captions", "cover-panel", "cta-box", "lf-backdrop"]);
const roleOf = (u) => (u === "screen-panel" ? "stage" : (CAT[u] && CAT[u].role) || "overlay");
const on = (l, t) => t >= l.start && t < l.start + l.dur;
const cover = L.find((l) => l.use === "cover-panel");
const states = cover ? cover.set.STATES : [{ t: 0, s: "full" }];
const stateAt = (t) => { let s = states[0].s; for (const x of states) if (x.t <= t + 0.001) s = x.s; return s; };
const hookEnd = Math.min(3, D);

// vertical extent of an overlay in the reel (px): its own Y / TOP / H inside its canvas, through its fit
function yRange(l) {
  const s = l.set || {}, f = l.fit || { scale: 1, y: 0 }, sc = f.scale ?? 1, oy = f.y ?? 0;
  const h = s.LAYOUT === "row" ? s.SIZE : s.H || s.SIZE ? (s.H || s.SIZE + 50) : l.use === "lf-keyline" ? 90 : l.use === "lf-urlpill" ? 80 : l.use === "lf-chips" ? 70 : 160;
  const y = s.Y ?? s.TOP;
  if (y == null) return null;
  return l.fit ? [oy + y * sc, oy + (y + h) * sc] : [y, y + h];
}

const bad = [], warn = [], ok = [];
const step = 0.25, samples = [];
for (let t = 0; t < D; t += step) {
  const act = L.filter((l) => on(l, t) && !STRUCT.has(l.use));
  samples.push({ t, stage: act.some((l) => roleOf(l.use) === "stage"), screen: act.some((l) => l.use === "screen-panel"), speaker: stateAt(t) !== "cover" });
}
const frac = (k, from = 0) => { const s = samples.filter((x) => x.t >= from); return s.filter((x) => x[k]).length / Math.max(1, s.length); };
const spans = (k, from = 0) => { const out = []; let a = null; for (const x of samples.filter((y) => y.t >= from)) { if (!x[k] && a == null) a = x.t; if (x[k] && a != null) { if (x.t - a >= 1) out.push(`${a.toFixed(1)}-${x.t.toFixed(1)}`); a = null; } } if (a != null && D - a >= 1) out.push(`${a.toFixed(1)}-${D.toFixed(1)}`); return out; };

const st = frac("stage", hookEnd);
(st >= 0.85 ? ok : bad).push(`stage filled ${(st * 100).toFixed(0)}% after the hook${st < 0.85 ? " — empty: " + spans("stage", hookEnd).join(", ") : ""}`);
const sp = frac("speaker");
(sp >= 0.85 ? ok : bad).push(`speaker on screen ${(sp * 100).toFixed(0)}%${sp < 0.85 ? " — hidden: " + spans("speaker").join(", ") : ""}`);
const distinct = [...new Set(L.filter((l) => !STRUCT.has(l.use)).map((l) => l.use))], target = Math.max(8, Math.round(D / 3));
(distinct.length >= target ? ok : bad).push(`${distinct.length} different components (target ≥ ${target}): ${distinct.join(", ")}`);
const hasScreen = fs.existsSync(path.join(proj, "assets", "broll")) && fs.readdirSync(path.join(proj, "assets", "broll")).some((f) => /^screen.*\.mp4$/.test(f));
if (hasScreen) { const sc = frac("screen"); (sc >= 0.4 ? ok : bad).push(`screen recording on ${(sc * 100).toFixed(0)}% (≥ 40%)`); }

for (const card of L.filter((l) => l.use === "screen-panel")) {
  const top = card.top ?? card.set.TOP ?? 252, h = card.h ?? card.set.H ?? 1028, cy = [top, top + h];
  for (const o of L.filter((l) => !STRUCT.has(l.use) && roleOf(l.use) !== "stage" && l.use !== "cursor-click")) {
    const a = Math.max(card.start, o.start), b = Math.min(card.start + card.dur, o.start + o.dur);
    if (b - a <= 0.05) continue;
    const yr = yRange(o);
    if (yr && yr[1] > cy[0] + 10 && yr[0] < cy[1] - 10) bad.push(`overlap: ${o.id} (${o.use}) sits on the screen card ${card.id} at ${a.toFixed(1)}-${b.toFixed(1)} s (y ${yr.map(Math.round).join("-")} vs card ${cy.join("-")})`);
  }
}
for (const x of states.slice(1)) for (const l of L.filter((y) => !STRUCT.has(y.use) && y.start < x.t - 0.1 && y.start + y.dur > x.t + 0.1)) warn.push(`${l.id} runs across the cut at ${x.t} s`);

for (const x of ok) console.log("ok    " + x);
for (const x of warn) console.log("warn  " + x);
for (const x of bad) console.log("FAIL  " + x);
console.log(bad.length ? `reel:audit: ${bad.length} problem(s)` : "reel:audit passed");
process.exit(bad.length ? 1 : 0);
