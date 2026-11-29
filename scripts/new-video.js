#!/usr/bin/env node
// Create a long-form horizontal video project (1920x1080, 10 min and up) from library/templates/longform-horizontal.
// Usage: npm run video:new -- <slug> --audio <audio-or-video file> [--title "Title"] [--from s] [--to s] [--no-transcribe]
// - extracts the narration to assets/narration.wav (48 kHz) and takes the video length from it
// - transcribes it (scripts/transcribe.py, whisper turbo, word timing) into transcript.json: lip sync, gestures, captions
// Then: edit beats.js and BRIEF.md, npm run reel:build -- <slug>, npx hyperframes preview video-projects/<slug>.
require("./lib/tools");
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : undefined; };
const slug = args[0];
if (!slug || slug.startsWith("--") || !/^[a-z0-9][a-z0-9-]*$/.test(slug) || !flag("audio")) {
  console.error('Usage: npm run video:new -- <slug> --audio <file> [--title "Title"] [--from s] [--to s] [--no-transcribe]');
  process.exit(1);
}
const dest = path.join(root, "video-projects", slug);
if (fs.existsSync(dest)) { console.error(`video-projects/${slug} already exists. Pick another slug.`); process.exit(1); }
const src = path.resolve(flag("audio"));
if (!fs.existsSync(src)) { console.error("Audio not found: " + src); process.exit(1); }

const tpl = path.join(root, "library", "templates", "longform-horizontal");
const title = flag("title") || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
fs.mkdirSync(path.join(dest, "compositions"), { recursive: true });
fs.mkdirSync(path.join(dest, "assets"), { recursive: true });

// narration
const narr = path.join(dest, "assets", "narration.wav");
const cut = [...(flag("from") ? ["-ss", flag("from")] : []), ...(flag("to") ? ["-to", flag("to")] : [])];
const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...cut, "-i", src, "-vn", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", narr], { encoding: "utf8" });
if (r.status !== 0) { console.error("ffmpeg failed: " + r.stderr); process.exit(1); }
const duration = Math.round(parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", narr]).toString()) * 100) / 100;

const fill = (s) => s.replace(/__TITLE__/g, title).replace(/__SLUG__/g, slug).replace(/__DATE__/g, new Date().toISOString().slice(0, 10)).replace(/__DURATION__/g, String(duration));
fs.writeFileSync(path.join(dest, "index.html"), fill(fs.readFileSync(path.join(tpl, "index.html"), "utf8")));
fs.writeFileSync(path.join(dest, "beats.js"), fill(fs.readFileSync(path.join(tpl, "beats.js"), "utf8")));
fs.writeFileSync(path.join(dest, "BRIEF.md"), fill(fs.readFileSync(path.join(tpl, "BRIEF.md"), "utf8")));
fs.copyFileSync(path.join(tpl, "hyperframes.json"), path.join(dest, "hyperframes.json"));
fs.writeFileSync(path.join(dest, "meta.json"), JSON.stringify({ id: slug, name: title, format: "horizontal", createdAt: new Date().toISOString() }, null, 2) + "\n");
console.log(`Created video-projects/${slug}: narration ${duration} s (${(duration / 60).toFixed(1)} min).`);

if (!args.includes("--no-transcribe")) {
  const py = path.join(root, ".venv", "Scripts", "python.exe");
  console.log("Transcribing (whisper turbo on the CPU: roughly 1-2 min per 10 min of speech on a fast machine, longer on others)…");
  const t = spawnSync(py, [path.join(root, "scripts", "transcribe.py"), narr, path.join(dest, "transcript.json")], { stdio: "inherit" });
  if (t.status !== 0) { console.error("Transcription failed. Run it yourself: .venv/Scripts/python.exe scripts/transcribe.py " + path.relative(root, narr) + " video-projects/" + slug + "/transcript.json"); process.exit(1); }
}
console.log(`Next: npm run reel:build -- ${slug}   then   npx hyperframes preview video-projects/${slug}`);
