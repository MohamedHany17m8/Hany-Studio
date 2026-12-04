// What the Character page runs (the user, 2026-12-03; everything else in the site only shows). Three fixed things, one at a time:
//   convert   node scripts/pixel-convert.js <slug>: a new project <slug>--pixel, never the original, stops at the preview (no render)
//   build     node scripts/character-build.js: images in the inbox -> the character (the one before is saved)
//   inbox     an image dropped on a sheet's card is saved in hybrid/inbox/ under that sheet's name (the old one is kept beside it)
// Plus the list of videos, the sources a pixel version is made from, and the pixel version that exists.
import fs from "node:fs";
import path from "node:path";
import { spawn, type ChildProcess } from "node:child_process";

const readJson = (p: string) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } };
const mtime = (p: string) => { try { return fs.statSync(p).mtimeMs; } catch { return 0; } };
interface Job { kind: "convert" | "build"; slug: string; state: "running" | "done" | "failed" | "stopped"; step: string; pct: number; log: string[]; startedAt: number; endedAt: number | null; child?: ChildProcess }

export function createPixel(root: string) {
  const vp = path.join(root, "video-projects");
  // kept on globalThis: a restart of the dev server (a change in os/server) must not lose a running job
  const G = globalThis as unknown as { __hsPixelJob?: Job | null };

  function video(slug: string) {
    const dir = path.join(vp, slug), plan = readJson(path.join(dir, "plan.json")), meta = readJson(path.join(dir, "meta.json")) || {};
    if (slug === "lf-gallery" || meta.pixelOf || !fs.existsSync(path.join(dir, "beats.js"))) return null;
    const layers: any[] = plan?.layers || [];
    const kind = !plan ? "unbuilt" : layers.some((l) => l.use === "pixel-character") ? "pixel" : plan.presenter ? "camera" : layers.some((l) => l.use === "cover-panel") ? "reel" : "none";
    const src: { what: string; role: "replaced" | "kept"; path: string; ok: boolean; need: boolean }[] = [];
    const add = (what: string, role: "replaced" | "kept", rel: string, need: boolean) => src.push({ what, role, path: `video-projects/${slug}/${rel}`, ok: fs.existsSync(path.join(dir, rel)), need });
    if (kind === "reel") { add("Your take, the picture", "replaced", "assets/source.mp4", true); add("Your take, the voice", "kept", "assets/source.mp4", true); }
    if (kind === "camera") { add("Your camera", "replaced", plan.presenter.speaker, false); add("Your voice", "kept", "assets/narration.wav", true); if (plan.presenter.screen) add("Screen recording", "kept", plan.presenter.screen, true); }
    if (kind === "reel" || kind === "camera") {
      add("Every word and its time", "kept", "transcript.json", true);
      const recs = [...new Set([...layers.map((l) => l.media?.src), ...(plan.screens || []).map((s: any) => s.src)].filter(Boolean))] as string[];
      for (const r of recs) add("Recording", "kept", r, true);
      add("The edit: graphics, captions, sounds", "kept", "beats.js", true);
    }
    const words = kind === "reel" || kind === "camera" ? (readJson(path.join(dir, "transcript.json"))?.words || []).length : 0;
    const pdir = path.join(vp, slug + "--pixel"), pmeta = readJson(path.join(pdir, "meta.json")), pplan = pmeta?.pixelOf === slug ? readJson(path.join(pdir, "plan.json")) : null;
    const art = Math.max(mtime(path.join(root, "library/character/looks/hybrid.parts.json")), mtime(path.join(root, "library/character/pixel-rig.js")));
    const builtAt = pplan ? Date.parse(pplan.builtAt) : 0;
    const renders = (d: string, s: string) => { try { return fs.readdirSync(path.join(d, "renders")).filter((f) => f.endsWith(".mp4")).map((f) => ({ path: `video-projects/${s}/renders/${f}`, at: mtime(path.join(d, "renders", f)) })).sort((a, b) => b.at - a.at); } catch { return []; } };
    // the render of the whole video (parts and tests are shorter); the newest otherwise
    const orig = renders(dir, slug), whole = orig.find((r) => !/part|test|zoom|raw/.test(r.path));
    return {
      slug, title: meta.name || slug, kind, format: plan?.format || meta.format || "vertical", duration: plan?.duration || 0, parent: meta.parent || null, clip: meta.clip || null,
      graphics: layers.filter((l) => !["cover-panel", "captions", "lf-backdrop"].includes(l.use)).length, sounds: (plan?.sfx || []).length, words, sources: src,
      ready: (kind === "reel" || kind === "camera") && src.every((s) => s.ok || !s.need), render: whole?.path || null,
      pixel: pmeta?.pixelOf === slug ? { slug: slug + "--pixel", built: !!pplan, builtAt: pplan?.builtAt || null, stale: !!pplan && (Date.parse(plan?.builtAt || "") > builtAt || mtime(path.join(dir, "beats.js")) > builtAt || art > builtAt), renders: renders(pdir, slug + "--pixel").map((r) => r.path) } : null,
    };
  }
  const list = () => fs.readdirSync(vp).filter((d) => { try { return fs.statSync(path.join(vp, d)).isDirectory(); } catch { return false; } }).sort().map(video).filter(Boolean);
  const jobView = () => { const job = G.__hsPixelJob; return job ? { kind: job.kind, slug: job.slug, state: job.state, step: job.step, pct: job.pct, log: job.log.slice(-40), startedAt: job.startedAt, endedAt: job.endedAt } : null; };

  function start(kind: "convert" | "build", slug: string, own: boolean) {
    const job = G.__hsPixelJob;
    if (job?.state === "running") throw new Error(job.kind === "build" ? "The character is being built" : `${job.slug} is being converted`);
    if (kind === "convert" && (!/^[\w.-]+$/.test(slug) || !fs.existsSync(path.join(vp, slug, "beats.js")))) throw new Error("No such video: " + slug);
    const args = kind === "convert" ? [path.join(root, "scripts", "pixel-convert.js"), slug] : [path.join(root, "scripts", "character-build.js"), ...(own ? ["--own"] : [])];
    const j: Job = { kind, slug: kind === "convert" ? slug : "", state: "running", step: kind === "convert" ? "sources" : "save", pct: 0, log: [], startedAt: Date.now(), endedAt: null };
    const c = spawn(process.execPath, args, { cwd: root, windowsHide: true });
    j.child = c; G.__hsPixelJob = j;
    let rest = "";
    const read = (d: Buffer) => { const lines = (rest + d).split(/\r?\n/); rest = lines.pop() || ""; for (const l of lines) { const m = l.match(/^@ (\w+)(?: (\d+))?$/); if (m) { j.step = m[1]; j.pct = +(m[2] || 0); } else if (l.trim()) j.log.push(l); } };
    c.stdout.on("data", read); c.stderr.on("data", read);
    c.on("error", (e) => { j.log.push(String(e)); j.state = "failed"; j.endedAt = Date.now(); });
    c.on("close", (code) => { if (rest.trim()) j.log.push(rest); if (j.state === "running") j.state = code === 0 ? "done" : "failed"; j.endedAt = Date.now(); delete j.child; });
    return jobView();
  }
  function stop() { const job = G.__hsPixelJob; if (job?.state === "running") { job.state = "stopped"; const pid = job.child?.pid; if (pid && process.platform === "win32") spawn("taskkill", ["/pid", String(pid), "/t", "/f"], { windowsHide: true }); else job.child?.kill(); } return jobView(); }
  const INBOX = path.join(root, "library/character/hybrid/inbox");
  function image(file: string, buf: Buffer) {
    const sheets = readJson(path.join(root, "library/character/hybrid/sheets.json")) || {};
    if (file.startsWith("_") || !Object.hasOwn(sheets, file)) throw new Error("Not one of the sheets: " + file);
    const png = buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47;
    if (!png) throw new Error("Save it as a PNG first: other formats blur the pixels");
    const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
    if (Math.min(w, h) < 512) throw new Error(`Too small (${w} x ${h}): download the full size image`);
    fs.mkdirSync(path.join(INBOX, "previous"), { recursive: true });
    const to = path.join(INBOX, file);
    if (fs.existsSync(to)) fs.renameSync(to, path.join(INBOX, "previous", `${Date.now()}-${file}`));
    fs.writeFileSync(to, buf);
    return { file, w, h };
  }
  return { image, data: () => ({ videos: list(), job: jobView() }), job: jobView, start, stop };
}
