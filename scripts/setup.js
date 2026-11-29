#!/usr/bin/env node
// One-line setup for a fresh clone:  npm run setup
// Installs everything the kit needs that is not in the repo (nothing here is committed: node_modules, the Python
// environment, Chrome for rendering, ffmpeg / yt-dlp, the third-party pixel-art skill), then checks the result.
// Uses only Node built-ins, so it runs before `npm install`. Safe to run again: finished steps are skipped.
//
// Options:  --no-python    skip the Python environment (transcription, character tools; ~2.5 GB with Whisper)
//           --no-system    do not install ffmpeg / yt-dlp with winget / brew (only report them)
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const isWin = process.platform === "win32", isMac = process.platform === "darwin";
const args = new Set(process.argv.slice(2));
const report = [];   // [ok, label, hint]

const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const step = (s) => console.log("\n" + bold("▸ " + s));
const run = (cmd, a, opts = {}) => spawnSync(cmd, a, { cwd: root, stdio: "inherit", shell: isWin, ...opts }).status === 0;
const quiet = (cmd, a) => spawnSync(cmd, a, { cwd: root, encoding: "utf8", shell: isWin });
const has = (cmd) => quiet(cmd, ["--version"]).status === 0;

// ---------- 1. Node ----------
step("Node.js");
const major = +process.versions.node.split(".")[0];
if (major < 22) { console.error(`Node ${process.versions.node} is too old: install Node 22 or newer (https://nodejs.org) and run again.`); process.exit(1); }
console.log(`Node ${process.versions.node}`);

// ---------- 2. npm packages (kit + Hany Studio website) ----------
step("npm packages (HyperFrames, GSAP, Playwright)");
report.push([run("npm", ["install", "--no-fund", "--no-audit"]), "npm packages", "npm install failed: see the error above"]);
step("Hany Studio website packages (os/)");
report.push([run("npm", ["install", "--no-fund", "--no-audit"], { cwd: path.join(root, "os") }), "Hany Studio packages", "cd os && npm install"]);

// ---------- 3. browsers: Chrome for HyperFrames renders, Chromium for screen recordings ----------
step("Chrome for rendering (hyperframes browser ensure)");
report.push([run("npx", ["hyperframes", "browser", "ensure"]), "Chrome for rendering", "npx hyperframes browser ensure"]);
step("Chromium for screen recordings (playwright)");
report.push([run("npx", ["playwright", "install", "chromium"]), "Chromium for captures", "npx playwright install chromium"]);

// ---------- 4. ffmpeg / ffprobe / yt-dlp ----------
step("ffmpeg, ffprobe, yt-dlp");
const tools = () => { delete require.cache[require.resolve("./lib/tools")]; return require("./lib/tools").found; };
let found = tools();
const want = [["ffmpeg", "Gyan.FFmpeg", "ffmpeg"], ["yt-dlp", "yt-dlp.yt-dlp", "yt-dlp"]].filter(([n]) => !found[n]);
if (want.length && !args.has("--no-system")) {
  for (const [n, wingetId, brewName] of want) {
    if (isWin && has("winget")) { console.log(`installing ${n} with winget…`); run("winget", ["install", "--id", wingetId, "-e", "--accept-source-agreements", "--accept-package-agreements"]); }
    else if (isMac && has("brew")) { console.log(`installing ${n} with Homebrew…`); run("brew", ["install", brewName]); }
  }
  found = tools();
}
for (const n of ["ffmpeg", "ffprobe", "yt-dlp"]) {
  const hint = isWin ? "winget install Gyan.FFmpeg / winget install yt-dlp.yt-dlp" : isMac ? "brew install ffmpeg yt-dlp" : "sudo apt install ffmpeg && pipx install yt-dlp";
  report.push([!!found[n] || (n === "yt-dlp" && !args.has("--no-python")), n, hint + (n === "yt-dlp" ? " (or it is installed into .venv on first use)" : "")]);
  console.log(found[n] ? `${n}: ${found[n]}` : `${n}: not found`);
}

// ---------- 5. Python environment: Whisper transcription, character and design tools ----------
const venvPy = path.join(root, ".venv", isWin ? "Scripts/python.exe" : "bin/python");
if (!args.has("--no-python")) {
  step("Python environment (.venv: Whisper, stable-ts, Pillow, NumPy)");
  if (!fs.existsSync(venvPy)) {
    const cands = isWin ? [["py", ["-3"]], ["python", []]] : [["python3", []], ["python", []]];
    const py = cands.find(([c, a]) => { const r = quiet(c, [...a, "-c", "import sys; print(sys.version_info >= (3, 10))"]); return r.status === 0 && r.stdout.trim() === "True"; });
    if (!py) console.log("Python 3.10+ not found: install it (https://python.org) and run `npm run setup` again.");
    else run(py[0], [...py[1], "-m", "venv", ".venv"]);
  }
  if (fs.existsSync(venvPy)) {
    run(venvPy, ["-m", "pip", "install", "-q", "--upgrade", "pip"]);
    report.push([run(venvPy, ["-m", "pip", "install", "-r", "requirements.txt"]), "Python packages (.venv)", ".venv python -m pip install -r requirements.txt"]);
  } else report.push([false, "Python environment (.venv)", "install Python 3.10+ and run npm run setup again"]);
}

// ---------- 6. third-party skill kept out of the repo (it has its own git history) ----------
step("Claude Code skill: pixel-art-studio (MIT, github.com/Gamezxz/pixel-art-studio)");
const pas = path.join(root, ".claude", "skills", "pixel-art-studio");
if (fs.existsSync(path.join(pas, "SKILL.md"))) console.log("already there");
else {
  const ok = run("git", ["clone", "--quiet", "https://github.com/Gamezxz/pixel-art-studio.git", pas]);
  if (ok) run("git", ["-C", pas, "checkout", "--quiet", "f8c2466"]);   // the version this kit was built with
  report.push([ok, "pixel-art-studio skill", "git clone https://github.com/Gamezxz/pixel-art-studio.git .claude/skills/pixel-art-studio"]);
}

// ---------- 7. empty working folders ----------
for (const d of ["captures", "references", "video-projects", "brand/fonts"]) fs.mkdirSync(path.join(root, d), { recursive: true });

// ---------- 8. files everyone downloads once (their licences do not allow sharing them in a repo) ----------
const optional = [
  ["library/music/soft-air-drift.mp3", "music bed (Pixabay)", "https://pixabay.com/music/ambient-ambient-background-soft-air-drift-575882/  (save it as library/music/soft-air-drift.mp3)"],
  ["library/sfx/swell.wav", "cut swell sound (Pixabay)", "cut from https://pixabay.com/sound-effects/film-special-effects-cinematic-whoosh-reverse-1-235604/ as described in library/sfx/sfx-map.md (or ask Claude to make it)"],
  ["brand/fonts/Malinton-ExtBd.otf", "Malinton font (trial licence)", "put Malinton-*.otf and Midable.ttf in brand/fonts/; without them titles fall back to Inter / system fonts"],
];

// ---------- summary ----------
step("Result");
for (const [ok, label, hint] of report) console.log(`${ok ? "  OK      " : "  MISSING "}${label}${ok ? "" : "\n            → " + hint}`);
console.log("\n" + bold("Optional files (not in the repo because of their licences; the build skips them with a warning):"));
for (const [f, label, hint] of optional) {
  const ok = fs.existsSync(path.join(root, f));
  console.log(`${ok ? "  OK      " : "  ---     "}${label}${ok ? "" : "\n            → " + hint}`);
}
const failed = report.filter((r) => !r[0]).length;
console.log("\n" + (failed ? bold(`${failed} step(s) need attention (see above).`) : bold("Ready.")) + `
  Open the project in Claude Code and ask, for example:
    "Make a reel from my recording C:/videos/take.mp4"     (style-reel skill)
    "Analyze this reference: https://youtube.com/shorts/…"  (analyze-reference skill)
    "Give me the script of apinex-reel so I can record my own"
  See every component, sound and video:  npm run os   → http://localhost:4321
`);
process.exit(failed ? 1 : 0);
