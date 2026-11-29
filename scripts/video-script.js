#!/usr/bin/env node
// The recording script of a finished video: what was said, sentence by sentence, with the time it starts and the
// graphics that appear while it is said. Use it to record your own take of a video in this repo, then rebuild it with
// the same compositions (skill: remake-video).
//
//   npm run video:script -- <slug>          writes video-projects/<slug>/SCRIPT.md and prints it
//
// Reads video-projects/<slug>/transcript.json ({ words: [{ w, s, e }] }) and plan.json (written by reel:build).
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2];
if (!slug) { console.error("usage: npm run video:script -- <slug>"); process.exit(1); }
const dir = path.join(root, "video-projects", slug);
const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { return null; } };
const tr = read("transcript.json") || read("assets/transcript.json");
if (!tr || !tr.words?.length) { console.error(`No transcript for ${slug}: video-projects/${slug}/transcript.json is missing.`); process.exit(1); }
const plan = read("plan.json");

// sentences: end on . ? ! or a pause over 0.6 s
const sentences = [];
let cur = [];
tr.words.forEach((w, i) => {
  cur.push(w);
  const next = tr.words[i + 1];
  if (!next || /[.?!]["')\]]?$/.test(w.w) || next.s - w.e > 0.6) { sentences.push(cur); cur = []; }
});

const tc = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const layers = (plan?.layers || []).filter((l) => !["cover-panel", "captions"].includes(l.use) && l.track !== 2 && l.track !== 7);
const total = tr.duration || tr.words[tr.words.length - 1].e;
const wps = tr.words.length / total;

let md = `# Recording script: ${slug}\n\n`;
md += `${tr.words.length} words in ${total.toFixed(1)} s (${wps.toFixed(1)} words per second${tr.language ? `, language: ${tr.language}` : ""}).\n`;
md += `Record it in **one continuous take**, at about the same pace, then remove pauses and mistakes in your editor. Change the\n`;
md += `product, names and numbers to your own: Claude moves every graphic to your timing when it builds your version.\n\n`;
md += `| Time | Say | On screen |\n|---|---|---|\n`;
for (const s of sentences) {
  const a = s[0].s, b = s[s.length - 1].e;
  const on = layers.filter((l) => l.start >= a - 0.3 && l.start < b - 0.15).map((l) => `${l.id}${l.use && l.use !== l.id ? ` (${l.use})` : ""}`);
  md += `| ${tc(a)} | ${s.map((w) => w.w).join(" ").replace(/\|/g, "\\|")} | ${on.join(", ") || ""} |\n`;
}
if (plan?.sfx?.length) md += `\nSounds: ${[...new Set(plan.sfx.map((x) => x.file))].join(", ")}${plan.bed ? `, music bed ${plan.bed.file || plan.bed}` : ""}.\n`;
md += `\nThe graphics, their settings and timing are in \`video-projects/${slug}/beats.js\`.\n`;

fs.writeFileSync(path.join(dir, "SCRIPT.md"), md);
console.log(md);
console.log(`Written: video-projects/${slug}/SCRIPT.md`);
