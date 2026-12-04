// Studio OS indexer: reads the video production kit and describes everything in it as one JSON tree the UI renders.
// Nothing here writes to the project; it only reads files (and asks git for the branch and recent commits).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createMatcher } from "./match";

export const BLOCKED = new Set([".git", ".env", ".capture-profile", "node_modules", ".venv", "__pycache__", ".transcode-cache", ".waveform-cache", ".thumbnails", "os"]);

export type Kind = "video" | "audio" | "image" | "md" | "code" | "json" | "font" | "dir" | "other";
export interface FileEntry { path: string; name: string; size: number; mtime: number; kind: Kind }

const EXT: Record<string, Kind> = {
  ".mp4": "video", ".webm": "video", ".mov": "video", ".mkv": "video",
  ".wav": "audio", ".mp3": "audio", ".m4a": "audio", ".ogg": "audio", ".flac": "audio",
  ".png": "image", ".jpg": "image", ".jpeg": "image", ".webp": "image", ".gif": "image", ".svg": "image",
  ".md": "md", ".json": "json",
  ".js": "code", ".ts": "code", ".py": "code", ".html": "code", ".css": "code", ".log": "code", ".txt": "code",
  ".otf": "font", ".ttf": "font", ".woff": "font", ".woff2": "font",
};
export const kindOf = (p: string): Kind => EXT[path.extname(p).toLowerCase()] || "other";

export function createIndexer(root: string) {
  const matchComponent = createMatcher(root);
  const rel = (p: string) => path.relative(root, p).split(path.sep).join("/");
  const exists = (p: string) => fs.existsSync(path.join(root, p));
  const read = (p: string) => { try { return fs.readFileSync(path.join(root, p), "utf8"); } catch { return ""; } };
  const readJson = (p: string) => { try { return JSON.parse(read(p)); } catch { return null; } };
  const entry = (abs: string): FileEntry => { const st = fs.statSync(abs); return { path: rel(abs), name: path.basename(abs), size: st.size, mtime: st.mtimeMs, kind: st.isDirectory() ? "dir" : kindOf(abs) }; };

  function list(dir: string, opts: { depth?: number; filter?: (f: FileEntry) => boolean } = {}): FileEntry[] {
    const out: FileEntry[] = [];
    const walk = (abs: string, d: number) => {
      let names: string[] = [];
      try { names = fs.readdirSync(abs); } catch { return; }
      for (const n of names.sort()) {
        if (BLOCKED.has(n) || n.startsWith(".hf-") || n.includes(".hf-transaction")) continue;
        const p = path.join(abs, n);
        let st: fs.Stats; try { st = fs.statSync(p); } catch { continue; }
        if (st.isDirectory()) { if (d < (opts.depth ?? 8)) walk(p, d + 1); continue; }
        const e = { path: rel(p), name: n, size: st.size, mtime: st.mtimeMs, kind: kindOf(p) } as FileEntry;
        if (!opts.filter || opts.filter(e)) out.push(e);
      }
    };
    walk(path.join(root, dir), 0);
    return out;
  }
  const subdirs = (dir: string) => { try { return fs.readdirSync(path.join(root, dir)).filter((n) => !BLOCKED.has(n) && !n.startsWith("_") && !n.startsWith(".") && fs.statSync(path.join(root, dir, n)).isDirectory()).sort(); } catch { return []; } };

  // ---------- components ----------
  const TRACK: Record<string, number> = { "cover-panel": 2, "price-cards": 5, "screen-panel": 5, "list-highlight": 5, "number-roll": 5, "title-typed": 6, "cursor-click": 6, badge: 6, captions: 7, "cta-box": 8, "lf-backdrop": 2, "pixel-character": 3 };
  function parseComponent(p: string, group: string) {
    const s = read(p);
    const name = path.basename(p, ".html");
    const head = (s.match(/<!--\s*COMPONENT:([\s\S]*?)-->/) || [])[1] || "";
    const desc = head.replace(/^\s*[\w-]+\s*(\([^)]*\))?\s*[—-]\s*/, "").replace(/\s+/g, " ").trim();
    const summary = desc.split(/(?<=\.)\s/)[0];
    const use = (head.match(/Use:\s*([\s\S]*)$/) || [])[1]?.replace(/\s+/g, " ").trim() || "";
    const w = +(s.match(/data-width="(\d+)"/) || [])[1] || (group === "reel" ? 1080 : 1920);
    const h = +(s.match(/data-height="(\d+)"/) || [])[1] || (group === "reel" ? 1920 : 1080);
    const duration = +(s.match(/data-duration="([\d.]+)"/) || [])[1] || 5;
    const settings: { names: string[]; code: string; note: string }[] = [];
    for (const line of s.split(/\r?\n/)) {
      const m = line.match(/^\s*const\s+([A-Z][A-Z0-9_]*\s*=.*)$/);
      if (!m) continue;
      const names = [...m[1].matchAll(/(?:^|,\s*)([A-Z][A-Z0-9_]+)\s*=(?!=)/g)].map((x) => x[1]);
      if (!names.length) continue;
      const ci = m[1].indexOf("//");
      settings.push({ names, code: (ci >= 0 ? m[1].slice(0, ci) : m[1]).trim(), note: ci >= 0 ? m[1].slice(ci + 2).replace(/^\s*EDIT\s*/, "").trim() : "" });
    }
    const track = TRACK[name] ?? (group === "scenes" ? 5 : group === "overlays" ? 6 : 5);
    const reference = (desc.match(/references\/[\w-]+(?: at [\d.]+ s| beat \d+[^.;]*)?/) || [])[0] || "";
    return { name, group, family: group === "reel" ? "reel" : "longform", path: p, w, h, duration, summary, description: desc, use, settings, track, reference, lines: s.split("\n").length };
  }
  const components = () => [
    ...list("library/components", { depth: 0 }).filter((f) => f.name.endsWith(".html")).map((f) => parseComponent(f.path, "reel")),
    ...["stage", "scenes", "overlays"].flatMap((g) => list("library/longform/components/" + g, { depth: 0 }).filter((f) => f.name.endsWith(".html")).map((f) => parseComponent(f.path, g))),
  ];

  // ---------- brand ----------
  function tokens() {
    const css = read("brand/tokens.css");
    const out: { name: string; value: string; note: string; group: string; family: string }[] = [];
    let group = "colour", family = "reel";
    for (const line of css.split(/\r?\n/)) {
      if (/Long-form/.test(line)) family = "longform";
      const g = line.match(/^\s*\/\*\s*([a-z0-9x ,()-]+?)\s*(\(|\*\/)/i);
      if (g && !line.includes("--")) group = g[1].toLowerCase();
      const m = line.match(/^\s*(--[\w-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/);
      if (m) out.push({ name: m[1], value: m[2].trim(), note: m[3] || "", group: family === "longform" ? "long-form" : group, family });
    }
    return out;
  }
  const fonts = () => list("brand/fonts", { depth: 0 }).filter((f) => f.kind === "font").map((f) => {
    const w: Record<string, number> = { Thin: 100, ExtLt: 200, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtBd: 800, Black: 900 };
    const n = f.name.replace(/\.\w+$/, ""); const [fam, wt] = n.split("-");
    return { ...f, family: fam, weight: w[wt] || 400, style: wt || "Regular" };
  });
  function motion() {
    const js = read("library/motion.js");
    const beziers = [...js.matchAll(/(\w+):\s*bezier\(([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\)\s*,?\s*\/\/\s*(.*)/g)].map((m) => ({ name: m[1], p: [+m[2], +m[3], +m[4], +m[5]], note: m[6] }));
    const durBlock = (js.match(/const dur = \{([\s\S]*?)\};/) || [])[1] || "";
    const durations = [...durBlock.matchAll(/(\w+):\s*([\d.]+),?\s*\/\/\s*(.*)/g)].map((m) => ({ name: m[1], s: +m[2], note: m[3] }));
    const riseBlock = (js.match(/const rise = \{([^}]*)\}/) || [])[1] || "";
    const rise = [...riseBlock.matchAll(/(\w+):\s*(\d+)/g)].map((m) => ({ name: m[1], px: +m[2] }));
    const named = [...new Set([...js.matchAll(/"(power\d\.out|expo\.out|sine\.out|circ\.out|back\.out[^"]*)"/g)].map((m) => m[1]))];
    return { beziers, durations, rise, named };
  }

  // ---------- skills ----------
  function skills(compNames: string[], scriptNames: string[]) {
    return subdirs(".claude/skills").map((d) => {
      const p = `.claude/skills/${d}/SKILL.md`;
      const body = read(p);
      const fm = (body.match(/^---\n([\s\S]*?)\n---/) || [])[1] || "";
      const description = (fm.match(/description:\s*(.*)/) || [])[1] || "";
      const text = body.replace(/^---[\s\S]*?---/, "");
      const steps = [...text.matchAll(/^##\s+(?:(\d+)[.)]\s*)?(.+)$/gm)].map((m) => ({ n: m[1] ? +m[1] : null, title: m[2].trim() }));
      const components = compNames.filter((c) => new RegExp("[`\"' ]" + c.replace(/-/g, "\\-") + "[`\"' .,)]").test(text));
      const scripts = scriptNames.filter((s) => text.includes("npm run " + s + " ") || text.includes("npm run " + s + "`") || text.includes("npm run " + s + "\n"));
      const files = [...new Set([...text.matchAll(/`?((?:brand|library|references|video-projects|scripts|captures)\/[\w./@-]+\.\w+)`?/g)].map((m) => m[1]))].filter(exists);
      const others = list(`.claude/skills/${d}`, { depth: 3 }).filter((f) => f.name !== "SKILL.md");
      return { name: d, description, path: p, body: text.trim(), steps, components, scripts, files, others, lines: body.split("\n").length };
    });
  }

  // ---------- media groups ----------
  function captures() {
    const all = list("captures", { depth: 0 });
    const names = [...new Set(all.map((f) => f.name.replace(/(\.orig)?\.\w+$/, "")))];
    return names.map((n) => {
      const files = all.filter((f) => f.name.replace(/(\.orig)?\.\w+$/, "") === n);
      return { name: n, video: files.find((f) => f.name === n + ".mp4")?.path || null, original: files.find((f) => f.name === n + ".orig.mp4")?.path || null, poster: files.find((f) => f.kind === "image")?.path || null, meta: readJson(`captures/${n}.json`), files };
    });
  }
  function references() {
    return subdirs("references").map((d) => {
      const files = list("references/" + d);
      const top = files.filter((f) => !f.path.slice(("references/" + d + "/").length).includes("/"));
      return {
        name: d, meta: readJson(`references/${d}/meta.json`), palette: readJson(`references/${d}/palette.json`), cuts: readJson(`references/${d}/cuts.json`),
        video: top.find((f) => f.kind === "video")?.path || null,
        sheets: top.filter((f) => f.kind === "image"), frames: files.filter((f) => f.path.includes("/frames/") && f.kind === "image"),
        comp: files.filter((f) => f.path.includes("/comp/") && f.kind === "image"), audio: files.filter((f) => f.kind === "audio"),
        docs: top.filter((f) => f.kind === "md"), data: top.filter((f) => f.kind === "json"), files,
      };
    });
  }
  function projects() {
    return subdirs("video-projects").map((d) => {
      const base = "video-projects/" + d;
      const all = list(base);
      const under = (sub: string) => all.filter((f) => f.path.startsWith(base + "/" + sub + "/"));
      const beats = read(base + "/beats.js");
      const ixh = read(base + "/index.html");
      const fw = +(ixh.match(/data-width="(\d+)"/) || [])[1] || 1080, fh = +(ixh.match(/data-height="(\d+)"/) || [])[1] || 1920;
      const format = fw > fh ? "horizontal" : "vertical";
      const renders = under("renders");
      const brief = ["REEL-BRIEF.md", "BRIEF.md"].map((b) => base + "/" + b).find(exists) || null;
      const title = readJson(base + "/meta.json")?.name || (brief ? (read(brief).match(/^#\s+(.+)$/m) || [])[1] : null) || d;
      // the components a video really uses: the build's plan.json (helpers like R.logo or a long-form kit write no `use:` in
      // beats.js); beats.js only when it was never built
      const plan = readJson(base + "/plan.json");
      const layers: string[] = plan?.layers?.length ? plan.layers.map((l: { use: string }) => l.use).filter(Boolean) : [...beats.matchAll(/use:\s*"([\w-]+)"/g)].map((m) => m[1]);
      return {
        name: d, title, format, pixelOf: readJson(base + "/meta.json")?.pixelOf || null, meta: readJson(base + "/meta.json"), brief, clips: exists(base + "/clips/picks.checked.json"),
        renders: renders.filter((f) => f.kind === "video").sort((a, b) => b.mtime - a.mtime), renderImages: renders.filter((f) => f.kind === "image"),
        snapshots: under("snapshots").filter((f) => f.kind === "image"),
        compositions: under("compositions").filter((f) => f.name.endsWith(".html") && !f.path.includes("/components/")).map((f) => {
          const id = f.name.slice(0, -5), tag = ixh.split("<div").map((t) => "<div" + t.split(">")[0] + ">").find((t) => t.includes(`data-composition-src="compositions/${id}.html"`)) || "";
          const num = (a: string) => { const i = tag.indexOf(a + '="'); return i < 0 ? null : parseFloat(tag.slice(i + a.length + 2)); };
          return { ...f, id, use: matchComponent(path.join(root, f.path)), inBuild: !!tag, start: num("data-start"), dur: num("data-duration"), track: num("data-track-index") };
        }).sort((a, b) => (a.inBuild === b.inBuild ? (a.start ?? 1e9) - (b.start ?? 1e9) : a.inBuild ? -1 : 1)),
        assets: under("assets").filter((f) => !f.path.includes("/fonts/") && !f.name.endsWith(".min.js")),
        docs: all.filter((f) => f.kind === "md" && !f.path.slice(base.length + 1).includes("/")),
        data: all.filter((f) => (f.kind === "json" || f.name === "beats.js" || f.name.endsWith(".log")) && !f.path.slice(base.length + 1).includes("/")),
        components: [...new Set(layers)], layerCount: layers.length,
        // the YouTube Shorts post text (post.json) and the full video's link it points to (a clip: its long video's meta.json `youtube`)
        post: readJson(base + "/post.json"),
        fullVideoUrl: (() => { const c = readJson(base + "/clip.json"); return (c?.parent ? readJson(`video-projects/${c.parent}/meta.json`)?.youtube : readJson(base + "/meta.json")?.youtube) || null; })(),
        size: all.reduce((s, f) => s + f.size, 0),
      };
    });
  }
  function sound() {
    return {
      sfx: list("library/sfx", { depth: 0 }).filter((f) => f.kind === "audio"),
      music: list("library/music", { depth: 0 }).filter((f) => f.kind === "audio"),
      study: list("references", { filter: (f) => f.kind === "audio" }),
      map: read("library/sfx/sfx-map.md"), musicReadme: read("library/music/README.md"), soundJs: "library/sound.js",
    };
  }
  function character() {
    const imgs = list("library/character", { filter: (f) => f.kind === "image" && !f.path.includes("/individual-png/") && !f.path.includes("/inbox/") && !f.path.includes("/output/previous/") });
    const groups: Record<string, FileEntry[]> = {};
    for (const f of imgs) { const g = path.dirname(f.path).replace("library/character/", ""); (groups[g] ||= []).push(f); }
    // the guide: every image to generate (hybrid/sheets.json), whether it is in the inbox and what the importer made of it
    const C = "library/character/", raw = readJson(C + "hybrid/sheets.json") || {}, man = readJson(C + "output/manifests/hybrid.json") || {};
    const file = (p: string) => { try { return entry(path.join(root, p)); } catch { return null; } };
    const sheets = Object.entries(raw).filter(([k]) => !k.startsWith("_")).map(([name, s]: [string, any]) => ({
      file: name, title: s.title, size: s.size, need: s.need, why: s.why, prompt: s.prompt, grid: s.grid, labels: s.labels, kind: s.kind,
      inbox: file(C + "hybrid/inbox/" + name), preview: file(C + "output/previews/" + name),
      sprites: (man.sprites || []).filter((m: any) => m.source === name && m.kind !== "overlay").map((m: any) => C + m.file),
      notes: (man.notes || []).filter((n: string) => n.startsWith(name + ":")).map((n: string) => n.slice(name.length + 2)),
    }));
    const look = readJson(C + "looks/hybrid.parts.json") || {};
    const hybridFiles = new Set((man.sprites || []).map((m: any) => C + m.file));
    return {
      sheets, style: raw._style || {}, attach: (raw._attach || []).map((x: any) => ({ ...x, entry: file(C + "hybrid/" + x.file) })),
      poses: look.poses || {}, bodyCount: (look.bodies || []).length, mouths: look.mouths || [], palette: (man.palette || []) as string[], headPx: man.head_px || 58,
      hybridCount: hybridFiles.size, qc: exists(C + "output/manifests/qc-report.md") ? C + "output/manifests/qc-report.md" : null,
      threeD: { prompt: C + "system/PROMPTS.md", spec: C + "SPEC.md", files: list(C + "system", { depth: 0 }).filter((f) => f.kind === "code").map((f) => ({ ...f, about: (read(f.path).match(/^"""([\s\S]*?)(?:\n\n|""")/) || [])[1]?.replace(/\s+/g, " ").trim() || "" })) },
      groups: Object.entries(groups).map(([name, files]) => ({ name, files })).sort((a, b) => a.name.localeCompare(b.name)),
      docs: ["README.md", "hybrid/PROMPTS.md", "system/PROMPTS.md", "SPEC.md"].map((d) => "library/character/" + d).filter(exists),
      looks: list("library/character/looks", { depth: 0 }), code: list("library/character", { filter: (f) => f.kind === "code" && !f.path.includes("/output/") }),
      individualCount: list("library/character/output/individual-png").length,
    };
  }
  function scripts(pkgScripts: Record<string, string>) {
    const out = Object.entries(pkgScripts).map(([name, cmd]) => {
      const file = (cmd.match(/node\s+(scripts\/[\w./-]+)/) || [])[1] || null;
      const src = file ? read(file) : "";
      const header = src.split(/\r?\n/).filter((l) => /^\s*(\/\/|#)(?!!)/.test(l)).slice(0, 14).map((l) => l.replace(/^\s*(\/\/|#)\s?/, "")).join("\n").trim()
        || (src.match(/^\/\*([\s\S]*?)\*\//) || [])[1]?.trim() || "";
      return { name, cmd, file, header, lines: src ? src.split("\n").length : 0 };
    });
    const py = list("scripts", { depth: 0 }).filter((f) => f.name.endsWith(".py")).map((f) => {
      const src = read(f.path);
      const header = (src.match(/^(?:#!.*\n)?\s*(?:"""([\s\S]*?)"""|((?:#.*\n)+))/) || []).slice(1).find(Boolean)?.replace(/^#\s?/gm, "").trim() || "";
      return { name: f.name, cmd: `.venv/Scripts/python.exe ${f.path}`, file: f.path, header, lines: src.split("\n").length };
    });
    const libs = list("scripts/lib", { depth: 0 }).filter((f) => f.kind === "code");
    return { npm: out, python: py, libs };
  }
  function git() {
    const g = (args: string[]) => { try { return execFileSync("git", args, { cwd: root, encoding: "utf8", timeout: 4000 }).trim(); } catch { return ""; } };
    return { branch: g(["rev-parse", "--abbrev-ref", "HEAD"]), commits: g(["log", "-8", "--pretty=%h|%s|%cr"]).split("\n").filter(Boolean).map((l) => { const [h, s, w] = l.split("|"); return { hash: h, subject: s, when: w }; }), changed: g(["status", "--porcelain"]).split("\n").filter(Boolean).length };
  }

  function build() {
    const pkg = readJson("package.json") || { scripts: {} };
    const comps = components();
    const sc = scripts(pkg.scripts || {});
    return {
      root: path.basename(root), builtAt: Date.now(), pkg: { name: pkg.name, version: pkg.version, description: pkg.description, deps: { ...pkg.dependencies, ...pkg.devDependencies } },
      docs: { claude: "CLAUDE.md", style: "brand/style.md", longform: "brand/longform.md", editPlan: "brand/longform-edit-plan.md", lfReadme: "library/longform/README.md", refReadme: "references/README.md", logosReadme: "library/logos/README.md" },
      components: comps, catalogue: exists("library/longform/catalogue.jpg") ? "library/longform/catalogue.jpg" : null,
      kit: list("library/longform/kit", { depth: 0 }),
      brand: { tokens: tokens(), fonts: fonts(), motion: motion() },
      skills: skills(comps.map((c) => c.name), Object.keys(pkg.scripts || {})),
      captures: captures(), references: references(), projects: projects(), sound: sound(), character: character(),
      // every logo: the screen / price-card logos at the top of library/logos and the full-colour brand logos in brands/
      logos: list("library/logos").filter((f) => f.kind === "image").map((f) => ({ ...f, group: f.path.includes("/brands/") ? "brand" : "screen" })),
      templates: subdirs("library/templates").map((t) => ({ name: t, files: list("library/templates/" + t) })),
      scripts: sc, git: git(),
    };
  }

  let cache: { at: number; data: unknown } | null = null;
  return {
    index(force = false) { if (!cache || force || Date.now() - cache.at > 4000) cache = { at: Date.now(), data: build() }; return cache.data; },
    dir(p: string) { return list(p, { depth: 0 }).concat(subdirs(p).map((d) => entry(path.join(root, p, d)))); },
    read, list,
  };
}
