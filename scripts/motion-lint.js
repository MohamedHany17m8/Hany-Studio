// Motion lint — enforces the house motion rule (brand/style.md, .claude/skills/motion-standard):
//   every element that appears, moves, changes or leaves is animated on an EASE-OUT curve: fast start, slow end.
//   Never a pop-on (an element switched visible in one frame), never linear, never ease-in or in-out.
// Usage: npm run motion:lint                 (the whole library)
//        node scripts/motion-lint.js <files>  (reel:build runs it on the components a video uses; a failure stops the build)
// Rules (each finding: file:line, the rule, the code):
//   ease-in      an ease that starts slow: "*.in", "*.inOut", "sine.inOut" ... (also stored in constants)
//   linear       ease: "none" / "linear" on a visible property
//   pop-on       tl.set / gsap.set that makes something visible (opacity / autoAlpha > 0, visibility visible, display)
//                at a time after 0. Hiding at t = 0 (the start state) is fine; showing must be a tween.
//   pop-off      the same for hiding after t = 0: leaving is a motion too (fade / move out with an ease-out tween)
//   zero-length  duration: 0
// A line may opt out only with a reason in a comment on the same line: // motion-ok: <reason>  (clocks that drive a
// canvas or a counter, typing at the reference's speed, ambient loops). Never opt out an entrance or an exit.
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const DEFAULT = [path.join(root, "library", "components"), path.join(root, "library", "longform"), path.join(root, "library", "motion.js")];

function files(list) {
  const out = [];
  const walk = (p) => {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isDirectory()) { for (const e of fs.readdirSync(p)) walk(path.join(p, e)); return; }
    if (/\.(html|js)$/.test(p)) out.push(p);
  };
  list.forEach(walk);
  return out;
}

// the argument list of a call starting at `open` (index of "("): top-level comma split, string- and bracket-aware
function args(src, open) {
  let depth = 0, cur = "", out = [], q = null;
  for (let i = open + 1; i < src.length; i++) {
    const c = src[i];
    if (q) { cur += c; if (c === q && src[i - 1] !== "\\") q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; cur += c; continue; }
    if ("([{".includes(c)) depth++;
    if (")]}".includes(c)) { if (depth === 0) { out.push(cur.trim()); return { args: out, end: i }; } depth--; }
    if (c === "," && depth === 0) { out.push(cur.trim()); cur = ""; continue; }
    cur += c;
  }
  return { args: out, end: src.length };
}

const EASE_IN = /["'`](?:power\d|sine|expo|circ|back|elastic|bounce|quad|cubic|quart|quint|strong)\.(?:in|inOut)(?:\([^)"'`]*\))?["'`]/;
const LINEAR = /\bease\s*:\s*["'`](?:none|linear)["'`]/;
const ZERO = /\bduration\s*:\s*0(?![.\d])/;

function lint(file) {
  const src = fs.readFileSync(file, "utf8");
  const lines = src.split(/\r?\n/);
  const found = [];
  const ok = (ln) => /motion-ok\s*:/.test(lines[ln] || "");
  const lineOf = (idx) => src.slice(0, idx).split("\n").length - 1;
  lines.forEach((l, i) => {
    if (ok(i) || /^\s*(\/\/|\*|<!--)/.test(l)) return;
    if (EASE_IN.test(l)) found.push([i, "ease-in", l]);
    if (LINEAR.test(l)) found.push([i, "linear", l]);
    if (ZERO.test(l)) found.push([i, "zero-length", l]);
  });
  const re = /\b(?:tl|gsap)\.set\(/g;
  let m;
  while ((m = re.exec(src))) {
    const ln = lineOf(m.index);
    if (ok(ln)) continue;
    const { args: a } = args(src, m.index + m[0].length - 1);
    if (a.length < 3 && m[0].startsWith("gsap")) continue;          // gsap.set without a time: the start state
    const pos = (a[2] || "").trim();
    if (!pos || pos === "0") continue;                               // start state at t = 0
    const props = a[1] || "";
    if (!/^\{/.test(props)) {                                         // a variable: cannot prove it only hides
      found.push([ln, "pop-on", lines[ln] + "   (props not a literal: animate it, or set only hidden states at 0)"]);
      continue;
    }
    const vis = /(?:opacity|autoAlpha|visibility|display)\s*:/.test(props);
    const hides = /(?:opacity|autoAlpha)\s*:\s*0(?![.\d])\s*[,}]/.test(props) || /visibility\s*:\s*["'`]hidden["'`]/.test(props) || /display\s*:\s*["'`]none["'`]/.test(props);
    const shows = /(?:opacity|autoAlpha)\s*:(?!\s*0(?![.\d])\s*[,}])\s*[^,}\s]/.test(props) || /visibility\s*:\s*(?!["'`]hidden["'`])/.test(props) || /display\s*:\s*(?!["'`]none["'`])/.test(props);
    if (shows) found.push([ln, "pop-on", lines[ln]]);
    else if (vis && hides) found.push([ln, "pop-off", lines[ln] + "   (leaving is a motion too: fade / move it out with an ease-out tween)"]);
  }
  return found.map(([i, rule, code]) => ({ file: path.relative(root, file).replace(/\\/g, "/"), line: i + 1, rule, code: code.trim().slice(0, 160) }));
}

function run(list) {
  const all = files(list.length ? list : DEFAULT).flatMap(lint);
  return all;
}

if (require.main === module) {
  const res = run(process.argv.slice(2).map((p) => path.resolve(p)));
  for (const f of res) console.log(`${f.file}:${f.line}  ${f.rule}  ${f.code}`);
  if (res.length) {
    console.log(`\nmotion:lint FAILED: ${res.length} motion(s) break the house rule (ease-out only: fast start, slow end; nothing pops on). See .claude/skills/motion-standard.`);
    process.exit(1);
  }
  console.log("motion:lint passed (every motion eases out; nothing pops on).");
}
module.exports = { run, lint };
