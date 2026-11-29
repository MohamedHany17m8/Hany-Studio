// Makes external tools (ffmpeg, ffprobe, yt-dlp) findable by every script, even when the app/terminal
// that started Node has a stale PATH (typical right after `winget install`).
// Usage: require("./lib/tools") at the top of a script. It extends process.env.PATH in place, so
// plain spawnSync("ffmpeg") / ("yt-dlp") calls work afterwards. Also exports helpers.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const isWin = process.platform === "win32";
const sep = isWin ? ";" : ":";
const exts = isWin ? [".exe", ".cmd", ".bat", ""] : [""];
const root = path.resolve(__dirname, "..", "..");

function pathDirs() {
  return (process.env.PATH || process.env.Path || "").split(sep).filter(Boolean);
}

function inDirs(name, dirs) {
  for (const d of dirs) for (const e of exts) {
    const p = path.join(d, name + e);
    try { if (fs.statSync(p).isFile()) return p; } catch {}
  }
  return null;
}

// Fresh Machine+User PATH from the registry (Windows), for processes that started before an install.
function registryPath() {
  if (!isWin) return [];
  const out = [];
  for (const key of ["HKCU\\Environment", "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment"]) {
    const r = spawnSync("reg", ["query", key, "/v", "Path"], { encoding: "utf8" });
    const m = (r.stdout || "").match(/Path\s+REG(?:_EXPAND)?_SZ\s+(.+)/i);
    if (m) out.push(...m[1].trim().replace(/%([^%]+)%/g, (_, v) => process.env[v] || "").split(";").filter(Boolean));
  }
  return out;
}

// Search WinGet / common install folders (a few levels deep) for an executable.
function searchInstalls(name) {
  const bases = [];
  if (isWin) {
    const la = process.env.LOCALAPPDATA;
    if (la) bases.push(path.join(la, "Microsoft", "WinGet", "Packages"), path.join(la, "Microsoft", "WinGet", "Links"));
    bases.push("C:\\ProgramData\\chocolatey\\bin", "C:\\ffmpeg\\bin", path.join(process.env.USERPROFILE || "", "scoop", "shims"));
  } else {
    bases.push("/opt/homebrew/bin", "/usr/local/bin", path.join(process.env.HOME || "", ".local", "bin"));
  }
  const want = exts.filter(Boolean).map((e) => name + e).concat(isWin ? [] : [name]);
  const walk = (dir, depth) => {
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return null; }
    for (const e of ents) if (e.isFile() && want.includes(e.name)) return path.join(dir, e.name);
    if (depth <= 0) return null;
    for (const e of ents) if (e.isDirectory()) { const r = walk(path.join(dir, e.name), depth - 1); if (r) return r; }
    return null;
  };
  for (const b of bases) { const r = walk(b, 4); if (r) return r; }
  return null;
}

function find(name) {
  return inDirs(name, pathDirs()) || inDirs(name, registryPath()) || searchInstalls(name);
}

const found = {};
for (const n of ["ffmpeg", "ffprobe", "yt-dlp"]) {
  const p = find(n);
  found[n] = p;
  if (p && !inDirs(n, pathDirs())) process.env.PATH = path.dirname(p) + sep + process.env.PATH;
}

const venvPy = path.join(root, ".venv", isWin ? "Scripts/python.exe" : "bin/python");

// Returns { cmd, args } to run yt-dlp, or null. Falls back to the project .venv (installs yt-dlp there if missing).
function ytDlp() {
  if (found["yt-dlp"]) return { cmd: found["yt-dlp"], args: [] };
  if (fs.existsSync(venvPy)) {
    let t = spawnSync(venvPy, ["-m", "yt_dlp", "--version"], { encoding: "utf8" });
    if (t.status !== 0) {
      console.log("yt-dlp not found; installing it into the project .venv…");
      spawnSync(venvPy, ["-m", "pip", "install", "-q", "-U", "yt-dlp"], { stdio: "inherit" });
      t = spawnSync(venvPy, ["-m", "yt_dlp", "--version"], { encoding: "utf8" });
    }
    if (t.status === 0) return { cmd: venvPy, args: ["-m", "yt_dlp"] };
  }
  return null;
}

// Update yt-dlp in place (YouTube changes often; stale versions are the #1 cause of failed downloads).
function updateYtDlp(y) {
  if (y.args.length) return spawnSync(venvPy, ["-m", "pip", "install", "-q", "-U", "yt-dlp"], { stdio: "inherit" }).status === 0;
  const r = spawnSync(y.cmd, ["-U"], { stdio: "inherit" });
  return r.status === 0;
}

module.exports = { found, ytDlp, updateYtDlp, venvPy, root };

if (require.main === module) {
  // `npm run doctor`
  let bad = 0;
  for (const n of ["ffmpeg", "ffprobe", "yt-dlp"]) {
    console.log(`${found[n] ? "OK     " : "MISSING"} ${n}${found[n] ? "  " + found[n] : ""}`);
    if (!found[n] && n !== "yt-dlp") bad++;
  }
  const y = ytDlp();
  console.log(y ? `OK      yt-dlp usable via ${y.cmd}${y.args.length ? " " + y.args.join(" ") : ""}` : "MISSING yt-dlp (could not install into .venv either)");
  console.log(fs.existsSync(venvPy) ? "OK      .venv python (whisper)" : "MISSING .venv python (needed for transcription)");
  if (!y || bad || !fs.existsSync(venvPy)) process.exit(1);
}
