// Helpers handed to every reel's beats.js (module.exports = (h) => config). Shared by build-reel.js and speaker-frame.js.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const tools = require("./tools");

function makeHelpers(root, proj) {
  const r2 = (n) => Math.round(n * 100) / 100;
  return {
    r2, rel: (t, base) => r2(t - base), J: JSON.stringify, root, proj, ffmpeg: tools.ffmpeg || "ffmpeg",
    hitLead: require(path.join(root, "library", "sound.js")).hitLead, // swells peak this long before a cut
    run: (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8" }),
    logo: (n) => "assets/logos/" + n + ".svg",
    rec: (f) => ({ src: "assets/broll/" + f, kind: "video" }),
    randomKey: (prefix = "sk-") => prefix + crypto.randomBytes(4).toString("hex") + "••••••••••" + crypto.randomBytes(2).toString("hex"),
    // speaker framing measured by `npm run speaker:frame -- <slug>` (speaker-framing.json), or `fallback` if it was not run yet
    speakerFraming: (fallback) => {
      const f = path.join(proj, "speaker-framing.json");
      if (!fs.existsSync(f)) { console.warn("  ⚠ no speaker-framing.json yet: run npm run speaker:frame -- " + path.basename(proj) + " (using the fallback framing)"); return fallback; }
      return JSON.parse(fs.readFileSync(f, "utf8")).framing;
    },
    // ---- pixel character (long-form videos): library/longform/components/stage/pixel-character.html ----
    // the character + studio art pack (library/character/hybrid/pack.py writes looks/hybrid.parts.json)
    look: (n = "hybrid") => readJson(path.join(root, "library", "character", "looks", n + ".parts.json")),
    // transcript.json words [{ w, s, e }] (scripts/transcribe.py)
    words: () => { const f = path.join(proj, "transcript.json"); if (!fs.existsSync(f)) throw new Error("no transcript.json: .venv/Scripts/python.exe scripts/transcribe.py <audio> " + path.relative(root, f)); return readJson(f).words; },
    // mouth shapes from the narration + transcript, cached in lipsync.json (rebuilt when either input changes)
    lipsync: (o = {}) => {
      const audio = path.join(proj, o.audio || "assets/narration.wav"), tr = path.join(proj, "transcript.json"), out = path.join(proj, "lipsync.json");
      const key = [audio, tr].map((f) => { const s = fs.statSync(f); return s.size + "-" + Math.round(s.mtimeMs); }).join("|") + "|v1";
      if (fs.existsSync(out)) { const c = readJson(out); if (c.key === key) return c.mouth; }
      const { mouthTrack } = require("./lipsync");
      const words = readJson(tr).words;
      const mouth = mouthTrack(audio, words, { duration: o.duration });
      fs.writeFileSync(out, JSON.stringify({ key, mouth }));
      console.log(`  lip sync: ${mouth.length} mouth changes`);
      return mouth;
    },
    autoActs: (o = {}) => require("./lipsync").autoActs(readJson(path.join(proj, "transcript.json")).words, o),
    // time of a spoken phrase (transcript.json), the first occurrence at or after `after` s: { s, e } of its first / last word
    at: (phrase, after = 0, which = "s") => {
      const W = readJson(path.join(proj, "transcript.json")).words, norm = (x) => x.toLowerCase().replace(/[^a-z0-9%$]/g, "");
      const q = phrase.split(/\s+/).map(norm).filter(Boolean);
      for (let i = 0; i < W.length; i++) { if (W[i].s < after) continue; let ok = true; for (let j = 0; j < q.length; j++) if (!W[i + j] || norm(W[i + j].w) !== q[j]) { ok = false; break; } if (ok) return Math.round((which === "e" ? W[i + q.length - 1].e : W[i].s) * 100) / 100; }
      throw new Error("phrase not found in transcript after " + after + " s: " + phrase);
    },
    // data keys -> component settings: { markAt: 1.2, title: "x" } -> { MARK_AT: 1.2, TITLE: "x" } (top level only)
    consts: (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase(), v])),
    autoNods: () => require("./lipsync").autoNods(readJson(path.join(proj, "transcript.json")).words),
    // long-form: scenes + overlays -> layers, with the reference's editing language (scripts/lib/longform.js)
    longform(o) { return require("./longform").assemble(this, root, o); },
  };
}
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

// The speaker states of a reel, from its cover-panel layer (window / cover / full), as [{ s, from, to }].
// A reel without a cover-panel is one full-frame state.
function speakerStates(cfg) {
  const cp = (cfg.layers || []).find((l) => l.use === "cover-panel");
  const D = cfg.duration;
  if (!cp || !cp.set || !cp.set.STATES) return { states: [{ s: "full", from: 0, to: D }], window: null };
  const S = cp.set.STATES;
  return { states: S.map((x, i) => ({ s: x.s, from: x.t, to: i + 1 < S.length ? S[i + 1].t : D })), window: cp.set.WINDOW || { x: 108, y: 1344, w: 864 } };
}

module.exports = { makeHelpers, speakerStates };
