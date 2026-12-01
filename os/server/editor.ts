// The Edit page's back end: everything about one video project and the user's playhead, plus change events.
//   editorData(slug)   layers / clips / audio from the built index.html, merged with plan.json (written by reel:build),
//                      transcript words, the reference, the brief, the edit list
//   state              video-projects/<slug>/studio/state.json   (playhead + selection, so "here" / "this" in a prompt
//                      has a meaning; .claude/skills/studio-context). The site only shows; changes are asked for in Claude.
import fs from "node:fs";
import path from "node:path";
import { createMatcher } from "./match";


const attr = (tag: string, a: string) => (tag.match(new RegExp(`\\s${a}="([^"]*)"`)) || [])[1];
const num = (v: string | undefined) => (v == null || v === "" ? null : +v);

export function createEditor(root: string) {
  const projDir = (slug: string) => {
    if (!/^[\w.-]+$/.test(slug)) throw new Error("bad project name");
    const d = path.join(root, "video-projects", slug);
    if (!fs.existsSync(d)) throw new Error("no such project: " + slug);
    return d;
  };
  const read = (p: string) => { try { return fs.readFileSync(p, "utf8"); } catch { return ""; } };
  const readJson = (p: string) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } };

  const matchComponent = createMatcher(root);
  const componentOf = (file: string) => matchComponent(file);

  function editorData(slug: string) {
    const dir = projDir(slug);
    const html = read(path.join(dir, "index.html"));
    const rootTag = html.match(/<div[^>]*id="root"[^>]*>/)?.[0] || "";
    const width = num(attr(rootTag, "data-width")) || 1080, height = num(attr(rootTag, "data-height")) || 1920;
    const plan = readJson(path.join(dir, "plan.json"));
    const duration = num(attr(rootTag, "data-duration")) || plan?.duration || 0;
    const planLayers: Record<string, any> = {};
    for (const L of plan?.layers || []) planLayers[L.id] = L;

    // composition layers
    const layers = [...html.matchAll(/<div[^>]*class="layer"[^>]*data-composition-src="[^"]*"[^>]*>/g)].map((m) => {
      const t = m[0], id = attr(t, "id")!, src = attr(t, "data-composition-src")!;
      const p = planLayers[id];
      return { kind: "layer", id, src, start: num(attr(t, "data-start")) ?? 0, dur: num(attr(t, "data-duration")) ?? 0, track: num(attr(t, "data-track-index")) ?? 5,
        use: p?.use || componentOf(path.join(dir, src)) || id, set: p?.set || null };
    });
    // video / audio clips on the main timeline (source, screen recordings, speaker cut-outs, voice, music, sfx mix)
    const clips = [...html.matchAll(/<(video|audio)\b[^>]*>/g)].map((m) => {
      const t = m[0];
      return { kind: m[1], id: attr(t, "id") || "", src: attr(t, "src") || "", start: num(attr(t, "data-start")) ?? 0, dur: num(attr(t, "data-duration")) ?? duration,
        track: num(attr(t, "data-track-index")), cls: attr(t, "class") || "" };
    }).filter((c) => c.src);
    const transcript = readJson(path.join(dir, "transcript.json"));
    const beats = read(path.join(dir, "beats.js"));
    const reference = plan?.reference || (beats.match(/reference:\s*"([\w-]+)"/) || [])[1] || (beats.match(/references\/([\w-]+)/) || [])[1] || null;
    const brief = ["REEL-BRIEF.md", "BRIEF.md"].find((b) => fs.existsSync(path.join(dir, b)));
    const st = (f: string) => { try { return fs.statSync(path.join(dir, f)).mtimeMs; } catch { return 0; } };
    return {
      slug, width, height, duration, format: width > height ? "horizontal" : "vertical", title: readJson(path.join(dir, "meta.json"))?.name || slug,
      built: fs.existsSync(path.join(dir, "index.html")), builtAt: st("index.html"), beatsAt: st("beats.js"), hasPlan: !!plan,
      layers, clips, sfx: plan?.sfx || [], bed: plan?.bed || null,
      words: (transcript?.words || []).map((w: any) => ({ w: w.w, s: w.s, e: w.e })),
      reference, brief: brief ? `video-projects/${slug}/${brief}` : null,
    };
  }

  function saveState(slug: string, state: unknown) {
    const f = path.join(projDir(slug), "studio", "state.json");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({ about: "Where the user is in Hany Studio's Edit page right now (seconds in the video).", updated: new Date().toISOString(), ...(state as object) }, null, 2) + "\n");
  }

  /** Watch a project for rebuilds and edit-list changes; returns a stop function. */
  function watch(slug: string, onChange: (what: string) => void) {
    const dir = projDir(slug);
    const watchers: fs.FSWatcher[] = [];
    let timer: NodeJS.Timeout | null = null, pending = new Set<string>();
    const fire = (what: string) => { pending.add(what); if (timer) clearTimeout(timer); timer = setTimeout(() => { onChange([...pending].join(",")); pending = new Set(); }, 400); };
    const add = (p: string, what: string, only?: string) => { try { if (fs.existsSync(p)) watchers.push(fs.watch(p, { recursive: !only && fs.statSync(p).isDirectory() }, (_e, f) => { const n = String(f || ""); if (n.startsWith(".") || (only && n !== only)) return; fire(what); })); } catch { /* not watchable */ } };
    add(path.join(dir, "index.html"), "build");
    add(path.join(dir, "compositions"), "build");
    add(path.join(dir, "beats.js"), "beats");
    add(path.join(dir, "clips"), "clips");
    return () => { watchers.forEach((w) => w.close()); if (timer) clearTimeout(timer); };
  }

  return { projDir, editorData, saveState, watch };
}
