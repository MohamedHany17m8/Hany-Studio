#!/usr/bin/env node
// Put transcript words into a reel's captions component.
// Usage: npm run reel:captions -- <slug>
// Reads video-projects/<slug>/transcript.json ({"words":[{w,s,e}]}) and rewrites the WORDS array and
// durations in compositions/captions.html. Fix mis-heard words afterwards by editing that array.
const fs = require("fs");
const path = require("path");

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: npm run reel:captions -- <slug>");
  process.exit(1);
}
const dir = path.join(__dirname, "..", "video-projects", slug);
const tPath = path.join(dir, "transcript.json");
const cPath = path.join(dir, "compositions", "captions.html");
const iPath = path.join(dir, "index.html");
for (const p of [tPath, cPath, iPath]) {
  if (!fs.existsSync(p)) {
    console.error("Missing: " + p);
    process.exit(1);
  }
}

const words = JSON.parse(fs.readFileSync(tPath, "utf8")).words || [];
if (!words.length) {
  console.error("Transcript has no words.");
  process.exit(1);
}
const index = fs.readFileSync(iPath, "utf8");
const m = index.match(/data-composition-id="main"[\s\S]*?data-duration="([0-9.]+)"/);
const duration = m ? Number(m[1]) : Math.ceil(words[words.length - 1].e + 1);

const lines = [];
for (let i = 0; i < words.length; i += 6) {
  lines.push("          " + words.slice(i, i + 6).map((w) => `{ w: ${JSON.stringify(w.w)}, s: ${w.s}, e: ${w.e} }`).join(", "));
}
const arr = "const WORDS = [\n" + lines.join(",\n") + "\n        ];";

let html = fs.readFileSync(cPath, "utf8");
if (!/const WORDS = \[[\s\S]*?\];/.test(html)) {
  console.error("WORDS array not found in captions.html");
  process.exit(1);
}
html = html.replace(/const WORDS = \[[\s\S]*?\];/, () => arr);
html = html.replace(/(data-composition-id="captions" data-start="0" data-duration=")[0-9.]+(")/, `$1${duration}$2`);
html = html.replace(/tl\.set\(\{\}, \{\}, [0-9.]+\);/, `tl.set({}, {}, ${duration});`);
html = html.replace(/const DURATION = [0-9.]+;/, `const DURATION = ${duration};`);
fs.writeFileSync(cPath, html);
console.log(`Captions filled: ${words.length} words, duration ${duration}s (video-projects/${slug}/compositions/captions.html).`);
