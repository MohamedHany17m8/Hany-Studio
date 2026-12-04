// Helpers handed to every reel's beats.js (module.exports = (h) => config). Shared by build-reel.js and speaker-frame.js.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const tools = require("./tools");

// the parts of a finished split-layout reel in its own 1080x1920 pixels: strip y 180-350, stage 365-925, captions ~990-1100,
// speaker window from 1330 with the head from ~1110 (R.reelBox)
const REEL_PARTS = { speaker: { x: 80, y: 1100, w: 920, h: 805 }, captions: { x: 50, y: 972, w: 980, h: 146 }, top: { x: 40, y: 172, w: 1000, h: 770 },
  strip: { x: 50, y: 182, w: 980, h: 176 }, stage: { x: 50, y: 360, w: 980, h: 578 } };

function makeHelpers(root, proj) {
  const r2 = (n) => Math.round(n * 100) / 100;
  return {
    r2, rel: (t, base) => r2(t - base), J: JSON.stringify, root, proj, ffmpeg: tools.ffmpeg || "ffmpeg",
    hitLead: require(path.join(root, "library", "sound.js")).hitLead, // swells peak this long before a cut
    run: (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8" }),
    logo: (n) => "assets/logos/" + n + ".svg",
    rec: (f) => ({ src: "assets/broll/" + f, kind: "video" }),
    // a clip may show ANY moment of its long video's screen recording, not only the moment it was cut from (the user:
    // "use the screen record as much as possible"): parentScreen(t, dur) cuts long-video seconds [t, t+dur] of the parent's
    // screen recording (sped up like the clip) into assets/broll/ (cached) and returns a screen-panel media source
    parentScreen: (t, dur) => {
      const clip = readJson(path.join(proj, "clip.json")); if (!clip) throw new Error("parentScreen: no clip.json (only for clips made by clip:new)");
      const P = path.join(root, "video-projects", clip.parent), cand = readJson(path.join(P, "clips", "candidates.json")) || {};
      const src = path.join(P, (cand.media && cand.media.screen) || "assets/broll/screen.mp4"), sp = clip.speed || 1;
      const name = `screen-at-${t}.mp4`, out = path.join(proj, "assets", "broll", name);
      if (!fs.existsSync(out)) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        const r = spawnSync(tools.ffmpeg || "ffmpeg", ["-loglevel", "error", "-y", "-ss", String(t), "-i", src, "-t", String(dur * sp + 0.5), "-vf", `setpts=PTS/${sp},fps=30`, "-an",
          "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0", out], { encoding: "utf8" });
        if (r.status !== 0) throw new Error("parentScreen failed: " + r.stderr);
      }
      return { src: "assets/broll/" + name, kind: "video" };
    },
    // a close-up of a camera that was already enlarged (a 16:9 1080p take cropped to 9:16 is 1.78x): keep the measured head
    // centre and head top, at a scale no larger than max (speaker:frame targets: head centre x 522, head top 77)
    capCloseUp: (rows, max = 1.5) => rows.map((r) => {
      if (!(r.scale > max)) return r;
      const cx = (522 - r.x) / r.scale, top = (77 - r.y) / r.scale, q = (n) => Math.round(n * 100) / 100;
      return Object.assign({}, r, { scale: max, x: q(522 - cx * max), y: q(77 - top * max) });
    }),
    // a long-form overlay (drawn on 1920x1080) at full size in a vertical reel: x 420-1500 of its canvas is on screen,
    // its y shifted by `y` (layer `fit`); scale > 1 enlarges it around the centre of the frame
    lfFit: (y = 0, scale = 1) => ({ scale, x: Math.round(540 - 960 * scale), y }),
    // long-form components in the reel's colours (yellow accent, green tiles, near-black cards): beats.js theme
    // long-form components inside a reel: the brand palette (brand/tokens.css sets the same --lf-* values; kept for old projects
    // whose assets/tokens.css predates the Hany Studio palette)
    lfReelTheme: { "--lf-font": '"Malinton", "Inter", sans-serif', "--lf-accent": "#8f8fff", "--lf-teal-1": "#8a8aff", "--lf-teal-2": "#4b4be6",
      "--lf-lit-border": "rgba(107, 107, 255, 0.85)", "--lf-lit-glow": "rgba(107, 107, 255, 0.30)", "--lf-lit-shadow": "rgba(107, 107, 255, 0.28)",
      "--lf-card": "#15181e", "--lf-card-lit": "#191b2e", "--lf-mark": "#6b6bff", "--lf-mark-fill": "rgba(107, 107, 255, 0.18)", "--lf-red": "#f0483e" },
    // the reel's screen states in one place (brand/style.md): states = [{ t, s: "window" | "cover" | "full" }, …] →
    // the cover-panel layer, the cut times, a captions layer placed for each state (Arabic: right to left), a swell
    // peaking just before every cut, and a speaker framing (measured rows from speaker:frame, else the fallback) with the
    // close-up capped for enlarged cameras
    reel: (D, states, o = {}) => {
      const SPLIT = { strip: { top: 180, h: 170 }, stage: { top: 365, h: 560 }, titleTop: 172, captionY: 1037, window: 1344 };   // titleTop: a two-line title-typed ends above the stage
      const q = (n) => Math.round(n * 100) / 100, Y = { window: 0, cover: 363, full: 367 };
      const cuts = states.slice(1).map((s) => s.t), lead = require(path.join(root, "library", "sound.js")).hitLead;
      return {
        cuts,
        cover: { use: "cover-panel", start: 0, dur: D, track: 2, set: { STATES: states.map((s, i) => Object.assign({ t: s.t, s: s.s }, i === 0 && s.s === "window" ? { grow: true } : {})), TOTAL: D, WINDOW: { x: 108, y: 1344, w: 864 } } },
        captions: (c = {}) => ({ use: "captions", start: 0, dur: D, track: 7, set: Object.assign({ CUTS: cuts, Y_STATES: states.map((s) => ({ t: s.t, y: Y[s.s] })), DIR: o.dir || "auto", ACCENT: [], EMPHASIS: [], HIDE: [] }, c.set || {}), fixes: c.fixes || [] }),
        swells: cuts.map((c) => ({ file: "swell", peakAt: q(c - lead), track: 10, volume: 0.8 })),
        // THE SPLIT LAYOUT (brand/reel-direction.md, the user 2026-12-01: "graphics or screen records at the top, captions in
        // the middle, me at the bottom … crowded"): strip row y 180-350 (logos, chips, key lines, address), stage y 365-925
        // (the screen recording card or one stage graphic, never empty; it ends above the captions' two lines), captions at 1037, the speaker window from 1344.
        // Overlays live on the strip, never on the screen card (npm run reel:audit checks it).
        split: SPLIT,
        // a long-form strip overlay (lf-chips / lf-keyline / lf-callout drawn at canvas y 560) with its row on reel y `y`
        strip: (y = SPLIT.strip.top + 30, scale = 1) => ({ scale, x: q(540 - 960 * scale), y: q(y - 560 * scale) }),
        // a brand logo on the strip row, label beside it, centred: R.logo("a-claude", 23.0, 1.0, "logo:claude", "Claude Code")
        logo: (id, start, dur, icon, label, o = {}) => ({ use: "lf-appicon", id, start, dur: q(dur), track: o.track || 6, fit: { scale: 1, x: -420, y: 0 },
          set: Object.assign({ ICON: icon, LABEL: label, X: "center", Y: SPLIT.strip.top + 20, SIZE: 130, LAYOUT: "row", AT: 0.05 }, o.set || {}) }),
        // a full 1920x1080 long-form scene (cards, loop, flow, stat…) centred on the stage; 0.56 = the reel's full width
        stage: (scale = 0.56, dy = 0) => { const cy = SPLIT.stage.top + SPLIT.stage.h / 2; return { scale, x: q(540 - 960 * scale), y: q(cy - 540 * scale + dy) }; },
        // the stage area for a screen-panel card: { top, h }
        card: () => ({ top: SPLIT.stage.top, h: SPLIT.stage.h }),
        // a vertical reel (a finished reel playing on the page) shown WHOLE: a 9:16 window with no browser toolbar, centred,
        // from just under the strip items to the stage's bottom; never a wide card with black sides (the user, 2026-12-02).
        // Focus the screen-panel on the reel's own rectangle on the page (9:16, e.g. { t: 0, x: 976, y: 170, w: 474 }).
        reelCard: (top = 345) => { const h = SPLIT.stage.top + SPLIT.stage.h - top, w = Math.round((h - 10) * 9 / 16) + 10;
          return { top, h, left: Math.round(540 - w / 2), w, bar: false }; },
        // a finished reel FILE (1080x1920) in that window: src { w: 1080, h: 1920 }, focus [{ t: 0, x: 0, y: 0, w: 1080 }]; its
        // parts (the split layout, measured on reel-hany-studio-explainer--c01 / --c09) boxed as he names them:
        // hl: [R.reelBox("speaker", 7.4, 11.3, panelStart), …] — part: speaker | captions | strip | stage | top (strip + stage)
        reelParts: REEL_PARTS,
        reelBox: (part, t0, t1, base = 0) => Object.assign({ t: q(t0 - base), until: q(t1 - base) }, REEL_PARTS[part]),
      };
    },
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
      const key = [audio, tr].map((f) => { const s = fs.statSync(f); return s.size + "-" + Math.round(s.mtimeMs); }).join("|") + "|v2";
      if (fs.existsSync(out)) { const c = readJson(out); if (c.key === key) return c.mouth; }
      const { mouthTrack } = require("./lipsync");
      const words = readJson(tr).words;
      const mouth = mouthTrack(audio, words, { duration: o.duration });
      fs.writeFileSync(out, JSON.stringify({ key, mouth }));
      console.log(`  lip sync: ${mouth.length} mouth changes`);
      return mouth;
    },
    // the pixel version of another video (npm run pixel:convert writes the beats.js that calls it): the original's config with
    // the pixel character's speaker video in place of the camera take (scripts/lib/pixel-speaker.js)
    pixelVersion(cfg, o) { return require("./pixel-speaker").pixelVersion(this, cfg, o); },
    autoActs: (o = {}) => require("./lipsync").autoActs(readJson(path.join(proj, "transcript.json")).words, o),
    // time of a spoken phrase (transcript.json), the first occurrence at or after `after` s: { s, e } of its first / last word
    at: (phrase, after = 0, which = "s") => {
      const W = readJson(path.join(proj, "transcript.json")).words, norm = (x) => x.toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^a-z0-9%$؀-ۿ]/g, "");   // Arabic: no diacritics / tatweel, alef and taa marbuta folded
      const q = phrase.split(/\s+/).map(norm).filter(Boolean);
      for (let i = 0; i < W.length; i++) { if (W[i].s < after) continue; let ok = true; for (let j = 0; j < q.length; j++) if (!W[i + j] || norm(W[i + j].w) !== q[j]) { ok = false; break; } if (ok) return Math.round((which === "e" ? W[i + q.length - 1].e : W[i].s) * 100) / 100; }
      throw new Error("phrase not found in transcript after " + after + " s: " + phrase);
    },
    // data keys -> component settings: { markAt: 1.2, title: "x" } -> { MARK_AT: 1.2, TITLE: "x" } (top level only)
    consts: (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase(), v])),
    autoNods: () => require("./lipsync").autoNods(readJson(path.join(proj, "transcript.json")).words),
    // long-form: scenes + overlays -> layers, with the reference's editing language (scripts/lib/longform.js)
    longform(o) { return require("./longform").assemble(this, root, o); },
    // THE LONG-FORM KIT (first written for hany-studio-explainer, 2026-11-29; moved here 2026-12-01 so every long-form video
    // reuses it): const K = h.lfKit(); K.key(…), K.chips(…), K.app(…), K.photo(…), K.stat(…), K.S(…), K.chapter(…), K.SCR(…);
    // return K.done({ D, presenter, … }) — cuts the screen recording around the full-screen scenes and calls h.longform.
    // o.sx: left edge of overlays that sit beside the screen content (right of Claude Code's panel); o.chapters: the chapter list
    // o.screenMode: how the screen recording is shown — "pip" (whole frame, camera window over it: hany-studio-explainer) or
    // "side" (the user, 2026-12-02: the screen scaled into a card on the right, the camera in a tall window beside it, on the
    // moving mat; overlays over the screen keep their dark gradient inside the card: K.CARD)
    lfKit(o = {}) {
      const h = this, MISS = [], scenes = [], ov = [], screen = [], sfx = [], rec = [], MODE = o.screenMode || "pip";
      const SR = require("./presenter-video").SRECT.side;
      // the side layout's screen card on the frame, and a source-pixel position of the recording -> frame pixels
      const CARD = { x: SR.x, y: SR.y, w: Math.round(1920 * SR.s), h: Math.round(1080 * SR.s), s: SR.s, at: (x, y) => ({ x: Math.round(SR.x + x * SR.s), y: Math.round(SR.y + y * SR.s) }) };
      const SX = o.sx ?? (MODE === "side" ? CARD.x + Math.round(510 * SR.s) + 20 : 560);
      // over the side layout's card, the bottom gradient stays inside the card (never over the camera window or the mat)
      const scrimS = MODE === "side" ? { scrim: { side: "bottom", left: CARD.x, right: 1920 - CARD.x - CARD.w, bottom: 1080 - CARD.y - CARD.h, radius: SR.r } } : {};
      const P = (q, after = 0, fb) => { try { return h.at(q, after); } catch (e) { MISS.push(q + " @" + after); return fb != null ? fb : after + 1; } };
      const S = (id, from, to, type, data, mode = "hide") => scenes.push({ id, from, to, type, data, mode });
      const O = (id, from, to, type, data) => ov.push({ id, from, to, type, data });
      const key = (id, from, to, text, x = {}) => O(id, from, to, "keyline", Object.assign({ text, at: from + 0.05, until: to - 0.3 }, x));
      const chips = (id, from, to, items, x = {}) => {
        // strikeAt: every negative chip is struck, one after another (0.25 s apart)
        if (x.strikeAt != null) { items = items.map((c, i) => (c.neg ? Object.assign({}, c, { strikeAt: x.strikeAt + i * 0.25 }) : c)); x = Object.assign({}, x); delete x.strikeAt; }
        O(id, from, to, "chips", Object.assign({ items, until: to - 0.3 }, x));
      };
      const K = {
        P, S, O, key, chips, scenes, overlays: ov, screen, sfx, recordings: rec, MISS, SX, CARD, MODE,
        // a wall of vertical videos — other projects' renders, e.g. the reels clipped from a long video (2026-12-02): side by
        // side, centred, rounded and framed, rising in one after another (0.12 s apart); the presenter is hidden while they
        // play. items: [{ project, file, at }] (at: the second of that render to start from). x: { h (700), y (60), gap (44), x }.
        // Returns the wall's geometry, so an overlay can sit beside or under it.
        reels: (id, from, to, items, x = {}) => {
          const hh = x.h || 700, w = Math.round(hh * 9 / 16), gap = x.gap ?? 44, n = items.length, y = x.y ?? 60;
          const x0 = x.x ?? Math.round((1920 - (n * w + (n - 1) * gap)) / 2);
          items.forEach((it, i) => {
            const st = h.r2(from + i * 0.12), len = to - st;
            rec.push({ id: id + "-" + i, from: st, to, file: `reel-${it.project}-${it.at}-${Math.ceil(len)}.mp4`, in: `video-projects/${it.project}/renders/${it.file}`,
              inFrom: it.at, inTo: h.r2(it.at + len + 0.5), frame: { x: x0 + i * (w + gap), y, w, h: hh }, srcSize: { w: 1080, h: 1920 }, mode: "hide",
              radius: 22, border: true, rise: true, track: 20 + i });
          });
          return { x: x0, y, w, h: hh, gap, right: x0 + n * w + (n - 1) * gap };
        },
        keyS: (id, from, to, text, x = {}) => key(id, from, to, text, Object.assign({ x: SX }, scrimS, x)),
        // over the side layout's card a chip row never runs past the card's right edge (lf-chips RIGHT)
        chipsS: (id, from, to, items, x = {}) => chips(id, from, to, items, Object.assign({ x: SX }, scrimS, MODE === "side" ? { right: CARD.x + CARD.w - 24 } : {}, x)),
        app: (id, from, to, icon, label, x = {}) => O(id, from, to, "appicon", Object.assign({ icon, label, at: from + 0.05, until: to - 0.3, color: "#ffffff" }, x)),
        // photos: 3 s at most (the engine enforces it), left of the face (camera full)
        photo: (id, at, src, x = {}) => O(id, at, at + 3, "photo", Object.assign({ src: "assets/images/" + src, at: at + 0.05, until: at + 2.7, x: 110, y: 170, w: 600, h: 400, tilt: -2.5 }, x)),
        stat: (id, from, to, icon, kicker, value, at, x = {}) => O(id, from, to, "statchip", Object.assign({ icon, kicker, value, suffix: "", x: SX, y: 120, w: 620, at, until: to - 0.3, scrim: null }, x)),
        chapter: (i, at) => S("ch-" + (i + 1), at, at + 2.8, "steps", { style: "chapters", window: o.window || "", steps: o.chapters || [], current: i, at: at + 0.5 }),
        // the screen recording is on (camera in its window), whole, never zoomed
        SCR: (from, to, mode = MODE) => screen.push({ from, to, mode }),
        done(a) {
          const cuts = scenes.map((s) => [s.from, s.to]).concat(rec.map((r) => [r.from, r.to])).sort((x, y) => x[0] - y[0]), screenSpans = [];
          for (const sp of screen) {
            let t = sp.from;
            for (const [s0, s1] of cuts) { if (s1 <= t || s0 >= sp.to) continue; if (s0 > t + 0.3) screenSpans.push({ from: t, to: s0, mode: sp.mode }); t = Math.max(t, s1); }
            if (sp.to > t + 0.3) screenSpans.push({ from: t, to: sp.to, mode: sp.mode });
          }
          if (MISS.length) console.warn("  phrases not found (fallback times used): " + MISS.join(" | "));
          return h.longform(Object.assign({ scenes, overlays: ov, shots: [], screenSpans, sfxAuto: true, sfx, recordings: rec }, a));
        },
      };
      return K;
    },
    // the Hany Studio palette for long-form scenes (os/src/styles.css dark theme) and the reels' font (Malinton)
    hanyTheme: {
      "--lf-font": '"Malinton", "Inter", system-ui, sans-serif',
      "--lf-bg": "#0e1014", "--lf-bg-2": "#15181e", "--lf-bg-edge": "#06070a", "--lf-glow": "rgba(107, 107, 255, 0.16)",
      "--lf-card": "#15181e", "--lf-card-lit": "#191b2e", "--lf-chip-top": "#1c2028", "--lf-chip-bot": "#15181e",
      "--lf-chip-border": "rgba(255, 255, 255, 0.08)", "--lf-tile-off": "#1c2028", "--lf-border": "#252a33",
      "--lf-lit-border": "rgba(107, 107, 255, 0.85)", "--lf-lit-glow": "rgba(107, 107, 255, 0.30)", "--lf-lit-shadow": "rgba(107, 107, 255, 0.28)",
      "--lf-text": "#e9ebf1", "--lf-num": "#e9ebf1", "--lf-dim": "#a3a9b8", "--lf-faint": "#707788", "--lf-axis": "#353b47",
      "--lf-accent": "#8f8fff", "--lf-accent-glow": "rgba(107, 107, 255, 0.45)", "--lf-teal-1": "#8a8aff", "--lf-teal-2": "#4b4be6",
      "--lf-bar-1": "#a5a5ff", "--lf-bar-2": "#6b6bff", "--lf-bar-3": "#2a2ac4", "--lf-bar-glow": "rgba(107, 107, 255, 0.30)",
      "--lf-red": "#f0483e", "--lf-red-1": "#ff6b62", "--lf-note": "#9a9aff", "--lf-mark": "#6b6bff", "--lf-mark-fill": "rgba(107, 107, 255, 0.18)",
    },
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
