// npm run lib:usage   — where every library component was used in our finished videos, and what was being SAID while it
// was on screen (transcript words in its time span) next to what it SHOWED (its text settings). Writes library/usage.json
// (git-ignored: it holds spoken words) and prints a summary. The meanings and the when-to-use rules written from it live in
// library/GRAPHICS-GUIDE.md: read that guide, not this file, when choosing a graphic.
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const J = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const SKIP_PROJECTS = /--c\d+$|^lf-gallery$|^character-test$/;          // clip drafts and demos are not evidence
const SKIP_USES = new Set(["lf-backdrop", "captions", "cover-panel", "pixel-character"]);
const KEYS = /^(TEXT|TITLE|SUB|KICKER|LINE\d?|HEAD|HEAD_SUB|TAG|FIG|label|text|title|sub|kicker|value|name|caption|from|tag)$/;
const labels = (v, acc = []) => {
  if (Array.isArray(v)) v.forEach((x) => labels(x, acc));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) {
    if (typeof x === "string" && KEYS.test(k) && !/^assets\//.test(x)) acc.push(x.replace(/\*/g, ""));
    else if (typeof x === "object") labels(x, acc);
  }
  return acc;
};

const out = {};
for (const slug of fs.readdirSync(path.join(root, "video-projects"))) {
  if (SKIP_PROJECTS.test(slug)) continue;
  const dir = path.join(root, "video-projects", slug), plan = J(path.join(dir, "plan.json"));
  if (!plan) continue;
  const words = (J(path.join(dir, "transcript.json")) || {}).words || [];
  const brief = ["BRIEF.md", "REEL-BRIEF.md"].map((b) => path.join(dir, b)).find((f) => fs.existsSync(f));
  const devOnly = brief && /DEV ONLY/.test(fs.readFileSync(brief, "utf8"));
  for (const L of plan.layers) {
    if (SKIP_USES.has(L.use)) continue;
    const said = devOnly ? "(reference audio: words not kept)" : words.filter((w) => w.s >= L.start - 0.3 && w.s < L.start + L.dur).map((w) => w.w).join(" ");
    (out[L.use] = out[L.use] || []).push({ project: slug, format: plan.format || "vertical", at: L.start, dur: L.dur, track: L.track,
      showed: [...new Set(labels(L.set || {}))].join(" · ").slice(0, 200), said: said.slice(0, 400) });
  }
}
fs.writeFileSync(path.join(root, "library", "usage.json"), JSON.stringify(out, null, 1));
const all = new Set();
for (const d of ["library/components", "library/longform/components"]) (function walk(p) { for (const e of fs.readdirSync(p, { withFileTypes: true })) e.isDirectory() ? walk(path.join(p, e.name)) : e.name.endsWith(".html") && all.add(e.name.slice(0, -5)); })(path.join(root, d));
for (const n of [...all].sort()) {
  const u = out[n] || [];
  console.log(`\n## ${n} — ${u.length} use(s)`);
  for (const x of u.slice(0, Number(process.argv[2] || 4))) console.log(`  ${x.project} ${x.at}s ${x.dur}s | showed: ${x.showed.slice(0, 110)} | said: ${x.said.split(" ").slice(0, 16).join(" ")}`);
}
