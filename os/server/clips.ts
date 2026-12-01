// The Clips page's back end (skill clip-reels, brand/clipping-plan.md): the moments Claude picked in a long video, ready to
// review. Reads video-projects/<slug>/clips/ (picks.checked.json from clip:check, candidates.json + sentences.json from
// clip:mine) and the transcript. The user's decisions (approve / maybe / reject) are written to clips/state.json, which
// Claude reads; the site never cuts, builds or renders anything.
import fs from "node:fs";
import path from "node:path";

const readJson = (p: string) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; } };

export function createClips(root: string) {
  const proj = (slug: string) => {
    if (!/^[\w.-]+$/.test(slug)) throw new Error("bad project name");
    const d = path.join(root, "video-projects", slug);
    if (!fs.existsSync(d)) throw new Error("no such project: " + slug);
    return d;
  };

  function clipsData(slug: string) {
    const dir = proj(slug), cdir = path.join(dir, "clips");
    const checked = readJson(path.join(cdir, "picks.checked.json"));
    if (!checked) return { slug, ready: false, reason: fs.existsSync(cdir) ? "no picks yet: Claude scores the moments (skill clip-reels), then npm run clip:check" : `not mined yet: npm run clip:mine -- ${slug}` };
    const cand = readJson(path.join(cdir, "candidates.json")) || {};
    const S: any[] = readJson(path.join(cdir, "sentences.json")) || [];
    const words: { w: string; s: number; e: number }[] = readJson(path.join(dir, "transcript.json"))?.words || [];
    const state = readJson(path.join(cdir, "state.json")) || {};
    const text = (a: number, b: number) => words.slice(a, b + 1).map((w) => w.w).join(" ");

    const picks = (checked.picks || []).map((p: any) => {
      // the clip as the viewer hears it, with what was left out in between (struck through on the page)
      const parts: { kind: "keep" | "drop" | "context"; text: string; from: number; to: number }[] = [];
      const cuts = p.cuts || [];
      const ordered = p.coldOpen ? cuts.slice(1) : cuts;
      const first = ordered[0], last = ordered[ordered.length - 1];
      if (first && first.words[0] > 0) { const a = Math.max(0, first.words[0] - 14); parts.push({ kind: "context", text: text(a, first.words[0] - 1), from: words[a].s, to: words[first.words[0] - 1].e }); }
      ordered.forEach((c: any, i: number) => {
        if (i > 0) { const g0 = ordered[i - 1].words[1] + 1, g1 = c.words[0] - 1; if (g1 >= g0) parts.push({ kind: "drop", text: text(g0, g1), from: words[g0].s, to: words[g1].e }); }
        parts.push({ kind: "keep", text: c.text, from: c.from, to: c.to });
      });
      if (last && last.words[1] < words.length - 1) { const b = Math.min(words.length - 1, last.words[1] + 14); parts.push({ kind: "context", text: text(last.words[1] + 1, b), from: words[last.words[1] + 1].s, to: words[b].e }); }
      const clipSlug = `${slug}--${p.id}`, cd = path.join(root, "video-projects", clipSlug);
      // newest render first (the Clips page shows renders[0] next to the live preview)
      const rd = path.join(cd, "renders");
      const renderList = fs.existsSync(rd) ? fs.readdirSync(rd).filter((f) => f.endsWith(".mp4")).map((f) => ({ f, at: fs.statSync(path.join(rd, f)).mtimeMs })).sort((a, b) => b.at - a.at) : [];
      const renders = renderList.map((r) => `video-projects/${clipSlug}/renders/${r.f}`);
      const renderAt = renderList.length ? new Date(renderList[0].at).toISOString() : null;
      // the reel's graphics next to the words spoken when each appears (so the user can check that each one says what is said)
      const plan = readJson(path.join(cd, "plan.json"));
      const cw: { w: string; s: number; e: number }[] = readJson(path.join(cd, "transcript.json"))?.words || [];
      const STRUCT = new Set(["cover-panel", "captions", "lf-backdrop"]);
      const shows = (set: any) => { const out: string[] = []; const walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (typeof x === "string" && /^(TEXT|TITLE|LINE1|LINE2|HEAD|CAPTION|LABEL|FIG|label|name|title)$/.test(k) && !/^assets\//.test(x)) out.push(x.replace(/\*/g, "")); else if (typeof x === "object") walk(x); } }; walk(set || {}); return [...new Set(out)].join(" · "); };
      const graphics = (plan?.layers || []).filter((l: any) => !STRUCT.has(l.use)).sort((a: any, b: any) => a.start - b.start).map((l: any) => ({
        id: l.id, use: l.use, start: l.start, dur: l.dur, shows: l.use === "screen-panel" ? "the screen recording" : shows(l.set),
        said: cw.filter((w) => w.s >= l.start - 0.4 && w.s < l.start + Math.min(l.dur, 3)).map((w) => w.w).join(" "),
      }));
      return {
        id: p.id, status: p.status, score: p.score, scores: p.scores, penalties: p.penalties || [], spikes: p.spikes || [], angle: p.angle,
        hookLine: p.hookLine, title: p.title, reason: p.reason, dropReason: p.dropReason || null, recipe: p.recipe || null,
        beats: (p.beats || []).map((b: any) => ({ beat: b.beat, at: S[b.at]?.s ?? null, text: S[b.at]?.text ?? "" })),
        visuals: p.visuals || [], duration: p.duration, start: p.start, end: p.end,
        play: (p.coldOpen ? [cuts[0], ...ordered] : ordered).map((c: any) => ({ from: c.from, to: c.to })), coldOpen: !!p.coldOpen,
        parts, built: fs.existsSync(cd) ? { slug: clipSlug, renders, renderAt, hasBuild: !!plan, preview: !!plan?.preview, builtAt: plan?.builtAt || null, duration: plan?.duration || null, graphics } : null,
        decision: (state.decisions || {})[p.id] || null,
      };
    });
    const media = cand.media || {};
    const rel = (f: string | null) => (f ? `video-projects/${slug}/${f}` : null);
    return {
      slug, ready: true, checkedAt: checked.checkedAt, ok: checked.ok, errors: checked.errors || [], warnings: checked.warnings || [],
      duration: cand.duration || (words.length ? words[words.length - 1].e : 0), chapters: cand.chapters || [],
      media: { voice: rel(media.voice), camera: rel(media.camera), screen: rel(media.screen) },
      picks, decisions: state.decisions || {},
    };
  }

  function saveState(slug: string, decisions: Record<string, string | null>) {
    const f = path.join(proj(slug), "clips", "state.json");
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(decisions || {})) if (/^[\w-]+$/.test(k) && ["approve", "maybe", "reject"].includes(String(v))) clean[k] = String(v);
    fs.writeFileSync(f, JSON.stringify({ about: "The user's decisions on the Clips page of Hany Studio (approve = build this clip as a reel). Claude reads this (skill clip-reels).", updated: new Date().toISOString(), decisions: clean }, null, 2) + "\n");
    return clean;
  }

  return { clipsData, saveState };
}
