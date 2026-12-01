// npm run lib:audit [-- --clean]   — is everything a video made reusable by the next one? (the user, 2026-12-01: "I don't want
// an improvement to stay in one video"). Looks at every video-projects/<slug>/ and the library, and reports:
//   FAIL  a layer whose component is not in library/components or library/longform/components (a one-video component)
//   FAIL  a logo:<name> that is not in library/logos/brands (a one-video logo)
//   FAIL  a component the studio cannot read (no data-width/height) or missing from library/catalog.js (the planner can't pick it)
//   warn  a helper function defined in two or more beats.js files (shared behaviour copied by hand: move it to scripts/lib)
//   warn  compositions/*.html no build uses any more (left over from older builds; --clean deletes them)
// Exit 1 on a FAIL. Runs in the finish-reel / clip-reels / style-longform routines.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const CLEAN = process.argv.includes("--clean");
const rd = (p) => fs.readFileSync(path.join(root, p), "utf8");
const exists = (p) => fs.existsSync(path.join(root, p));

// the library
const compFiles = {};
for (const d of ["library/components", "library/longform/components/stage", "library/longform/components/scenes", "library/longform/components/overlays"])
  if (exists(d)) for (const f of fs.readdirSync(path.join(root, d))) if (f.endsWith(".html")) compFiles[f.slice(0, -5)] = d + "/" + f;
const catalog = require(path.join(root, "library", "catalog.js")).components;
const ctx = { window: {} };
vm.runInNewContext(rd("library/longform/kit/icons.js"), ctx);
const LK = ctx.window.LFK;
const brandFiles = fs.readdirSync(path.join(root, "library/logos/brands")).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4));

const bad = [], warn = [], ok = [];
for (const [name, file] of Object.entries(compFiles)) {
  if (!/data-width="\d+"\s+data-height="\d+"/.test(rd(file))) bad.push(`component ${name}: no data-width / data-height (${file})`);
  if (!catalog[name]) bad.push(`component ${name}: not in library/catalog.js — give it a meaning, contexts and triggers so reel:plan can choose it`);
}
const missingKit = brandFiles.filter((n) => !LK.brands.includes(n));
if (missingKit.length) warn.push(`kit list behind the folder (${missingKit.join(", ")}): the next reel:build syncs it`);

const helpers = {};
const projects = fs.readdirSync(path.join(root, "video-projects")).filter((d) => exists(`video-projects/${d}/beats.js`));
for (const slug of projects) {
  const base = `video-projects/${slug}`, beats = rd(base + "/beats.js");
  const plan = exists(base + "/plan.json") ? JSON.parse(rd(base + "/plan.json")) : null;
  const uses = plan?.layers?.length ? plan.layers.map((l) => l.use) : [...beats.matchAll(/use:\s*"([\w-]+)"/g)].map((m) => m[1]);
  for (const u of new Set(uses)) if (u && !compFiles[u]) bad.push(`${slug}: uses "${u}", which is not a library component — move it to library/ (one component per file)`);
  const text = JSON.stringify(plan?.layers || []) + beats;
  for (const n of new Set([...text.matchAll(/logo:([a-z0-9-]+)/g)].map((m) => m[1]))) if (!LK.isLogo("logo:" + n)) bad.push(`${slug}: logo:${n} is not in library/logos/brands`);
  // helpers: `const name = (…) =>` or `function name(` at the top of a beats file
  for (const m of beats.matchAll(/(?:const|let)\s+([A-Za-z_]\w*)\s*=\s*\([^)]*\)\s*=>|function\s+([A-Za-z_]\w*)\s*\(/g)) {
    const n = m[1] || m[2]; if (n.length < 3) continue; (helpers[n] = helpers[n] || new Set()).add(slug);
  }
  // compositions no build uses
  const ix = exists(base + "/index.html") ? rd(base + "/index.html") : "";
  if (ix && exists(base + "/compositions")) {
    const stale = fs.readdirSync(path.join(root, base, "compositions")).filter((f) => f.endsWith(".html") && !ix.includes(`compositions/${f}"`));
    if (stale.length) {
      if (CLEAN) { stale.forEach((f) => fs.unlinkSync(path.join(root, base, "compositions", f))); ok.push(`${slug}: deleted ${stale.length} leftover composition(s)`); }
      else warn.push(`${slug}: ${stale.length} composition file(s) no build uses (npm run lib:audit -- --clean): ${stale.slice(0, 6).join(", ")}${stale.length > 6 ? "…" : ""}`);
    }
  }
}
// short aliases each clip writes for itself (OV, STRIP…) are fine; a real helper copied into several videos is not
for (const [n, set] of Object.entries(helpers)) if (set.size >= 2 && !/^(OV|STRIP|P|S|O|R)$/.test(n))
  warn.push(`helper "${n}" is defined in ${set.size} beats.js files (${[...set].slice(0, 4).join(", ")}${set.size > 4 ? "…" : ""}): move it to scripts/lib/reel-helpers.js`);

ok.push(`${Object.keys(compFiles).length} components, ${brandFiles.length} brand logos, ${projects.length} videos checked`);
for (const x of ok) console.log("ok    " + x);
for (const x of warn) console.log("warn  " + x);
for (const x of bad) console.log("FAIL  " + x);
console.log(bad.length ? `lib:audit: ${bad.length} problem(s)` : "lib:audit passed");
process.exit(bad.length ? 1 : 0);
