#!/usr/bin/env node
// Makes the 2D character from the images in library/character/hybrid/inbox: keeps a copy of the character that is there now,
// then importer.py (images -> clean sprites) -> pack.py (sprites -> the rig the videos draw) -> overview.py (pictures to check).
// Usage: npm run character:build [-- --own] [-- --restore]
//   --own       another person: the colours come from the new 01-master.png
//   --restore   puts back the character saved by the last build
// The copies: library/character/output/previous/<date>/ (git-ignored, the last three). Progress for Hany Studio: "@ step pct".
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ROOT = path.join(__dirname, ".."), LIB = path.join(ROOT, "library", "character"), H = path.join(LIB, "hybrid"), PREV = path.join(LIB, "output", "previous");
const PY = [path.join(ROOT, ".venv", "Scripts", "python.exe"), path.join(ROOT, ".venv", "bin", "python")].find((p) => fs.existsSync(p)) || "python";
const PARTS = ["assets/character", "hybrid-palette.json", "looks/hybrid.parts.json", "output/manifests/hybrid.json"];
const die = (m) => { console.error("character:build: " + m); process.exit(1); };
const copyAll = (from, to) => PARTS.forEach((p) => { const a = path.join(from, p), b = path.join(to, p); if (fs.existsSync(a)) { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.cpSync(a, b, { recursive: true, force: true }); } });
const saved = () => { try { return fs.readdirSync(PREV).sort(); } catch { return []; } };
const say = (step, pct) => console.log(`@ ${step} ${Math.round(pct)}`);

const run = (file, args, step, total) => new Promise((ok) => {
  let n = 0, out = "";
  const c = spawn(PY, [path.join(H, file), ...args], { cwd: ROOT, env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUNBUFFERED: "1" } });
  const read = (d) => { for (const l of (out + d).split(/\r?\n/).slice(0, -1)) { console.log(l); if (/sprites, scale/.test(l)) say(step, (++n / total) * 100); } out = (out + d).split(/\r?\n/).pop(); };
  c.stdout.on("data", read); c.stderr.on("data", read);
  c.on("error", (e) => die(`${e.message}: run npm run setup first (it makes .venv)`));
  c.on("close", (code) => { if (out.trim()) console.log(out); code ? die(`${file} stopped. The message above says which image: make it again, put it in the inbox and run this once more.`) : ok(); });
});

(async () => {
  if (process.argv.includes("--restore")) {
    const last = saved().pop(); if (!last) die("no earlier character is saved");
    copyAll(path.join(PREV, last), LIB); console.log("Put back the character saved " + last); return;
  }
  const sheets = JSON.parse(fs.readFileSync(path.join(H, "sheets.json"), "utf8"));
  const names = Object.keys(sheets).filter((k) => !k.startsWith("_"));
  const here = names.filter((n) => fs.existsSync(path.join(H, "inbox", n))), miss = names.filter((n) => sheets[n].need === "core" && !here.includes(n));
  if (miss.length) die(`${miss.length} needed image(s) are not in library/character/hybrid/inbox: ${miss.join(", ")}`);
  say("save", 0);
  const was = (() => { try { return fs.statSync(path.join(LIB, "looks/hybrid.parts.json")).mtime; } catch { return null; } })();
  const d = new Date(), stamp = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace(/[T:]/g, "-");
  copyAll(LIB, path.join(PREV, stamp));
  saved().slice(0, -3).forEach((x) => fs.rmSync(path.join(PREV, x), { recursive: true, force: true }));
  say("import", 0); await run("importer.py", process.argv.includes("--own") ? ["--new-palette"] : [], "import", here.length);
  say("rig", 0); await run("pack.py", [], "rig", 1);
  // the same character again: keep its date, so finished videos are not called out of date
  const now = path.join(LIB, "looks/hybrid.parts.json"), old = path.join(PREV, stamp, "looks/hybrid.parts.json");
  if (was && fs.existsSync(old) && fs.readFileSync(now).equals(fs.readFileSync(old))) fs.utimesSync(now, was, was);
  say("pictures", 0); await run("overview.py", [], "pictures", 1);
  console.log("The character is ready. The one before is saved: npm run character:build -- --restore puts it back.");
})();
