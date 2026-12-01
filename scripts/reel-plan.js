// npm run reel:plan -- <slug>   — the selection step BEFORE beats.js (brand/reel-direction.md, library/catalog.js).
// For every 2 s of a reel / clip it reads what is SAID (transcript.json) and what the SCREEN shows (assets/broll/screen.mp4
// activity), finds the contexts (library/catalog.js triggers, Arabic and English), the brands named (→ their logos), and
// proposes, from the WHOLE library by default:
//   stage  — what fills the top area (y 220-1000): the screen recording unless a stage component says the sentence better
//   strip  — what rides on the row above the stage: the logo of every brand named, chips for lists / negations, the key line
// and a variety target (distinct components for this length). Writes video-projects/<slug>/plan-draft.md (+ .json).
// Claude writes beats.js from it (one `// says → shows` comment per layer), then npm run reel:audit checks the result.
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2];
if (!slug) { console.error("usage: npm run reel:plan -- <slug>"); process.exit(1); }
const proj = path.join(root, "video-projects", slug);
const CAT = require(path.join(root, "library", "catalog.js"));
const words = JSON.parse(fs.readFileSync(path.join(proj, "transcript.json"), "utf8")).words;
const D = words.length ? Math.ceil(words[words.length - 1].e + 0.5) : 0;

// screen activity per second (keyframe differences) — a still page is fine for boxes, a moving one is a demo
let screen = null;
const scrF = path.join(proj, "assets", "broll", "screen.mp4");
if (fs.existsSync(scrF)) { try { screen = require("./lib/clip-signals").keyframeMotion(scrF); } catch { screen = null; } }

const norm = (s) => s.toLowerCase();
const brandAt = (text) => Object.entries(CAT.brands).filter(([, al]) => al.some((a) => norm(text).includes(a.toLowerCase()))).map(([b]) => b);
const rows = [];
for (let t = 0; t < D; t += 2) {
  const ws = words.filter((w) => w.s >= t && w.s < t + 2), text = ws.map((w) => w.w).join(" ");
  const ctx = new Set(), hits = [];
  for (const [name, c] of Object.entries(CAT.components)) {
    if (!c.weight) continue;
    const n = [...c.triggers.en, ...c.triggers.ar].filter((r) => new RegExp(r, "i").test(" " + text + " ")).length;
    if (n) { hits.push({ name, score: c.weight * 2 + n, role: c.role }); c.contexts.forEach((x) => ctx.add(x)); }
  }
  const brands = brandAt(text);
  if (brands.length) ctx.add("brand");
  const act = screen ? +(screen.slice(t, t + 2).reduce((a, b) => a + b, 0) / 2).toFixed(1) : null;
  const stageHits = hits.filter((h) => h.role === "stage").sort((a, b) => b.score - a.score);
  // the screen recording is the default stage (the user: "use the screen record as much as possible")
  const stage = [];
  if (screen) stage.push({ name: "screen-panel", why: act > 2 ? "the screen moves here (a demo)" : "the page he is on" });
  for (const h of stageHits) if (h.name !== "screen-panel") stage.push({ name: h.name, why: CAT.components[h.name].means });
  const strip = [];
  brands.forEach((b) => strip.push({ name: "lf-appicon", why: `logo:${b} — named here` }));
  for (const h of hits.filter((x) => x.role !== "stage").sort((a, b) => b.score - a.score)) if (!strip.some((s) => s.name === h.name)) strip.push({ name: h.name, why: CAT.components[h.name].means });
  rows.push({ t, words: text, contexts: [...ctx], brands, screen: act, stage: stage.slice(0, 3), strip: strip.slice(0, 3) });
}
const proposed = new Set(rows.flatMap((r) => [...r.stage, ...r.strip].map((x) => x.name)));
const target = Math.max(8, Math.round(D / 3));
const out = { slug, duration: D, varietyTarget: target, proposedComponents: [...proposed], rows };
fs.writeFileSync(path.join(proj, "plan-draft.json"), JSON.stringify(out, null, 1));
const md = [`# Plan draft — ${slug} (${D} s)`, "",
  `Proposals from library/catalog.js by what is said and what the screen shows (npm run reel:plan). Layout: stage on top (y 220-1000),`,
  `captions in the middle, the speaker at the bottom — the whole reel (brand/reel-direction.md). Use at least ${target} different components;`,
  `the screen recording is the default stage. Proposed here: ${[...proposed].join(", ")}.`, "",
  "| t | words | contexts | screen | stage (1st choice, then others) | strip |", "|---|---|---|---|---|---|",
  ...rows.map((r) => `| ${r.t}-${r.t + 2} | ${r.words} | ${r.contexts.join(", ")} | ${r.screen ?? "—"} | ${r.stage.map((x) => `**${x.name}** (${x.why})`).join("; ")} | ${r.strip.map((x) => `${x.name} (${x.why})`).join("; ")} |`)];
fs.writeFileSync(path.join(proj, "plan-draft.md"), md.join("\n") + "\n");
console.log(`plan-draft.md: ${rows.length} rows, ${proposed.size} components proposed (target ≥ ${target} in the reel), brands: ${[...new Set(rows.flatMap((r) => r.brands))].join(", ") || "none"}`);
