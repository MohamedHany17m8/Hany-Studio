// Clips: review the reels Claude cut out of a long video before anything is rendered (skill clip-reels, brand/clipping-plan.md).
//   List      the picked moments (picks, then maybes; dropped ones folded away), by score
//   Preview   the clip's reel BUILD running live in HyperFrames' player (like the Edit page), with its timeline
//   Details   the hook, your decision, why it was picked, and every graphic next to the words spoken when it appears
// Approve / Maybe / Reject go to video-projects/<slug>/clips/state.json; Claude renders what is approved. Built to fit about
// two thirds of a 1920 px screen (Claude Code Desktop's browser pane) with no page scroll.
// Keys: ↑ ↓ clip · Space play · A approve · M maybe · R reject.
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight, CircleHelp, Clipboard, Film, Maximize2, Pause, Play, X } from "lucide-react";
import { copy, fsUrl, useIndex } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { Empty, cx } from "../ui/kit";
import { ProgramPlayer, type PlayerApi } from "../edit/player";
import { Timeline, type Block, type Word } from "../edit/timeline";
import { tc } from "../edit/util";

type Status = "pick" | "maybe" | "drop";
type Decision = "approve" | "maybe" | "reject";
interface Graphic { id: string; use: string; start: number; dur: number; shows: string; said: string }
interface Pick {
  id: string; status: Status; score: number; angle: string; hookLine: string; title: string; reason: string; dropReason: string | null;
  duration: number; start: number; end: number; decision: Decision | null;
  built: { slug: string; renders: string[]; renderAt?: string | null; hasBuild: boolean; preview: boolean; builtAt: string | null; duration: number | null; graphics: Graphic[] } | null;
}
interface ClipsData { slug: string; ready: boolean; reason?: string; ok?: boolean; picks: Pick[]; decisions: Record<string, Decision> }
interface Build { width: number; height: number; duration: number; layers: { id: string; src: string; start: number; dur: number; track: number; use: string; set: any }[];
  clips: { kind: "video" | "audio"; id: string; src: string; start: number; dur: number; track: number | null }[]; sfx: { file: string; at: number; dur: number; track: number }[]; words: Word[] }

const DEC: Record<Decision, { label: string; icon: any; on: string }> = {
  approve: { label: "Approve", icon: Check, on: "bg-ok text-white border-ok" },
  maybe: { label: "Maybe", icon: CircleHelp, on: "bg-warn text-white border-warn" },
  reject: { label: "Reject", icon: X, on: "bg-fg text-paper border-fg" },
};
const NAME: Record<string, string> = {
  "title-typed": "Hook title", "screen-panel": "Screen recording", "list-highlight": "List", "number-roll": "Number", "price-cards": "Prices",
  "badge": "Badge", "cursor-click": "Click", "cta-box": "Call to action", "lf-photo": "Photo", "lf-chips": "Chips", "lf-halves": "Two options",
  "lf-appicon": "App icon", "lf-keyline": "Key line", "lf-statchip": "Stat", "lf-stat": "Big number", "lf-cards": "Cards", "lf-flow": "How it works",
  "lf-loop": "Steps", "lf-titlecard": "Title card", "lf-prompt": "Prompt", "lf-pair": "Two numbers", "lf-bars": "Bars", "lf-ring": "Share",
};
const nameOf = (u: string) => NAME[u] || u.replace(/^lf-/, "").replace(/-/g, " ");

function useClips(slug: string) {
  const [data, setData] = useState<ClipsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    try { const r = await fetch("/api/clips?slug=" + encodeURIComponent(slug)); if (!r.ok) throw new Error(await r.text()); setData(await r.json()); setError(null); }
    catch (e) { setError(String((e as Error).message || e)); }
  }, [slug]);
  useEffect(() => { setData(null); load(); }, [slug]);
  useEffect(() => { const es = new EventSource("/api/watch?slug=" + encodeURIComponent(slug)); es.onmessage = () => load(); return () => es.close(); }, [slug]);
  return { data, setData, error, load };
}

/** The clip's build (layers, clips, words) for the timeline; reloads the player when the clip is rebuilt. */
function useBuild(slug: string | null) {
  const [b, setB] = useState<Build | null>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    setB(null); if (!slug) return;
    const load = (bump: boolean) => fetch("/api/editor?slug=" + encodeURIComponent(slug)).then((r) => (r.ok ? r.json() : null)).then((d) => { setB(d); if (bump) setVersion((v) => v + 1); }).catch(() => {});
    load(true);
    const es = new EventSource("/api/watch?slug=" + encodeURIComponent(slug));
    es.onmessage = (m) => { if (String(JSON.parse(m.data).what).includes("build")) load(true); };
    return () => es.close();
  }, [slug]);
  return { b, version };
}

const Row = memo(function Row({ p, active, onClick }: { p: Pick; active: boolean; onClick: () => void }) {
  const D = p.decision ? DEC[p.decision] : null;
  const state = !p.built?.hasBuild ? "not built" : p.built.renders.length ? "rendered" : p.built.preview ? "preview" : "built";
  return (
    <button onClick={onClick} aria-current={active || undefined} data-clip={p.id}
      className={cx("w-full text-left pl-2 pr-1.5 py-1.5 rounded-md flex items-center gap-2 transition-colors duration-150", active ? "bg-brand-soft" : "hover:bg-sunken")}>
      <span className={cx("shrink-0 w-7 h-7 rounded-md grid place-items-center font-mono text-[11.5px] font-semibold tabular",
        p.status === "pick" ? "bg-brand text-white" : p.status === "maybe" ? "bg-warn/15 text-warn" : "bg-sunken text-faint")} title={`Score ${p.score} of 100`}>{p.score}</span>
      <span className="min-w-0 flex-1">
        <span className={cx("block line-clamp-2 text-[12.5px] leading-tight", active ? "text-brand-deep font-semibold" : "font-medium", p.decision === "reject" && "line-through text-faint")}>{p.hookLine}</span>
        <span className="block truncate text-[11px] mt-0.5 text-muted">{tc(p.start).slice(0, -3)} · {(p.built?.duration ?? p.duration).toFixed(0)} s · {state}</span>
      </span>
      {D && <D.icon size={14} className={cx("shrink-0", p.decision === "approve" ? "text-ok" : p.decision === "maybe" ? "text-warn" : "text-faint")} aria-label={D.label} />}
    </button>
  );
});

function ClipsPage() {
  const ix = useIndex()!;
  const go = useOS((s) => s.go);
  const sources = ix.projects.filter((p) => p.clips);
  const [slug] = useParam("project", sources[0]?.name || "hany-studio-explainer");
  const [selParam, setSel] = useParam("clip", "");
  const { data, setData, error } = useClips(slug);
  const [showDropped, setShowDropped] = useState(false);
  const [copied, setCopied] = useState(false);

  const all = data?.picks || [];
  const byScore = (a: Pick, b: Pick) => b.score - a.score;
  const picks = useMemo(() => all.filter((p) => p.status === "pick").sort(byScore), [data]);
  const maybes = useMemo(() => all.filter((p) => p.status === "maybe").sort(byScore), [data]);
  const dropped = useMemo(() => all.filter((p) => p.status === "drop").sort(byScore), [data]);
  const order = [...picks, ...maybes, ...(showDropped ? dropped : [])];
  const sel = all.find((p) => p.id === selParam) || picks[0] || maybes[0] || null;
  const clipSlug = sel?.built?.hasBuild ? sel.built.slug : null;
  const { b, version } = useBuild(clipSlug);

  const player = useRef<PlayerApi>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pps, setPps] = useState(24);
  const [rate, setRate] = useState(() => { try { return +(localStorage.getItem("hs-clip-rate") || 1); } catch { return 1; } });
  const pickRate = (r: number) => { setRate(r); try { localStorage.setItem("hs-clip-rate", String(r)); } catch { /* private window */ } };
  const [blockSel, setBlockSel] = useState<Block | null>(null);
  // the latest render beside the live preview (the user, 2026-12-01), shown or hidden, remembered
  const [showRender, setShowRender] = useState(() => { try { return localStorage.getItem("hs-clip-render") !== "0"; } catch { return true; } });
  const toggleRender = () => { const v = !showRender; setShowRender(v); try { localStorage.setItem("hs-clip-render", v ? "1" : "0"); } catch { /* private window */ } };
  const renderVid = useRef<HTMLVideoElement>(null);
  // full screen: an in-page view over the whole window (works inside Claude's browser pane, where the Fullscreen API is not
  // granted), asking the browser for real full screen too where it allows it
  const [big, setBig] = useState<number | null>(null);
  const bigBox = useRef<HTMLDivElement>(null);
  const openBig = () => { const v = renderVid.current; const at = v ? v.currentTime : 0; v?.pause(); setBig(at); };
  const closeBig = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); setBig(null); };
  useEffect(() => { if (big == null) return; bigBox.current?.requestFullscreen?.().catch(() => {}); const k = (e: KeyboardEvent) => { if (e.key === "Escape") closeBig(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [big != null]);
  const lastRender = sel?.built?.renders?.[0] || null;
  useEffect(() => { setT(0); setPlaying(false); setBlockSel(null); }, [clipSlug]);
  const seek = (x: number) => { const v = Math.max(0, Math.min(b?.duration || x, x)); player.current?.seek(v); setT(v); };

  const blocks: Block[] = useMemo(() => !b ? [] : [
    ...b.layers.map((l) => ({ id: l.id, kind: "layer" as const, start: l.start, dur: l.dur, track: l.track, label: l.id, use: l.use, set: l.set, src: l.src })),
    ...b.clips.filter((c) => c.kind === "video").map((c) => ({ id: c.id, kind: "video" as const, start: c.start, dur: c.dur, track: c.track ?? 0, label: c.id.replace(/^sm-|-m$/g, ""), src: c.src })),
    ...b.clips.filter((c) => c.kind === "audio").map((c) => ({ id: c.id, kind: "audio" as const, start: c.start, dur: c.dur, track: c.track, label: c.id === "source-audio" ? "voice" : c.id, src: c.src })),
    ...b.sfx.map((x, i) => ({ id: `sfx-${i}-${x.file}`, kind: "sfx" as const, start: x.at, dur: Math.max(0.15, x.dur), track: x.track, label: x.file, src: `library/sfx/${x.file}.wav` })),
  ], [b]);

  const decide = async (id: string, d: Decision) => {
    if (!data) return;
    const next: Record<string, Decision | null> = { ...data.decisions, [id]: data.decisions[id] === d ? null : d };
    Object.keys(next).forEach((k) => next[k] == null && delete next[k]);
    setData({ ...data, decisions: next as Record<string, Decision>, picks: data.picks.map((p) => (p.id === id ? { ...p, decision: (next[id] as Decision) || null } : p)) });
    await fetch("/api/clips/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, decisions: next }) });
  };
  const approved = all.filter((p) => p.decision === "approve");
  const request = approved.length
    ? `Render the approved clips of ${slug}: ${approved.map((p) => `${p.id} “${p.hookLine}”`).join(", ")} (video-projects/${slug}/clips/state.json)`
    : sel ? `Clip ${sel.id} of ${slug} (“${sel.hookLine}”)${clipSlug ? ` at ${tc(t)}` : ""}: ` : "";

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select")) return;
      if (!sel) return;
      const i = order.findIndex((p) => p.id === sel.id);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = order[Math.max(0, Math.min(order.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]; if (n) { setSel(n.id); document.querySelector(`[data-clip="${n.id}"]`)?.scrollIntoView({ block: "nearest" }); } }
      else if (e.key === " ") { e.preventDefault(); player.current?.toggle(); }
      else if (e.key === "a" || e.key === "A") decide(sel.id, "approve");
      else if (e.key === "m" || e.key === "M") decide(sel.id, "maybe");
      else if (e.key === "r" || e.key === "R") decide(sel.id, "reject");
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (error) return <div className="p-6"><Empty>{error}</Empty></div>;
  if (!data) return <div className="p-6 text-muted">Reading the clips…</div>;
  if (!data.ready) return <div className="p-6"><Empty>{data.reason}<br /><span className="text-[12.5px]">Ask Claude: “find the clips in {slug}”.</span></Empty></div>;
  const project = ix.projects.find((p) => p.name === slug);
  const D = b?.duration || sel?.duration || 0;

  const group = (title: string, items: Pick[]) => items.length > 0 && (
    <div className="mb-1.5">
      <div className="px-2 pt-1.5 pb-1 text-[11px] font-medium text-faint">{title} <span className="font-mono">{items.length}</span></div>
      {items.map((p) => <Row key={p.id} p={p} active={sel?.id === p.id} onClick={() => setSel(p.id)} />)}
    </div>
  );

  return (
    <div className="flex flex-col gap-2 p-2 min-[720px]:p-2.5 min-[900px]:h-[calc(100dvh-57px)]">
      {/* one line: what this is, how far the review is, and the one action */}
      <div className="h-9 shrink-0 flex items-center gap-3 px-1">
        <h1 className="text-[15px] font-semibold tracking-[-0.01em] truncate">Reels from {project?.title || slug}</h1>
        <span className="text-[12px] text-muted whitespace-nowrap hidden min-[860px]:inline">{picks.length} picks, {maybes.length} maybes, <span className={approved.length ? "text-ok font-medium" : ""}>{approved.length} approved</span></span>
        <span className="flex-1" />
        <button onClick={() => { copy(request); setCopied(true); setTimeout(() => setCopied(false), 1300); }} disabled={!request}
          className={cx("h-8 px-3 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5 shrink-0", copied ? "bg-sunken text-ok" : "bg-brand text-white hover:bg-brand-deep")}
          title={approved.length ? "Copies a message asking Claude to render the approved clips" : "Copies this clip and moment, to paste into Claude"}>
          {copied ? <Check size={14} /> : <Clipboard size={14} />}{copied ? "Copied" : approved.length ? `Copy “render ${approved.length}” for Claude` : "Copy this clip for Claude"}
        </button>
      </div>

      <div className="flex-1 min-h-0 flex flex-col min-[900px]:flex-row gap-2">
        {/* the clips */}
        <aside className="min-[900px]:w-[208px] shrink-0 bg-surface border border-line rounded-lg p-1 overflow-y-auto max-h-[260px] min-[900px]:max-h-none" aria-label="Clips">
          {group("Picks", picks)}
          {group("Maybe", maybes)}
          {dropped.length > 0 && <>
            <button onClick={() => setShowDropped(!showDropped)} className="w-full flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-faint hover:text-fg">
              {showDropped ? <ChevronDown size={12} /> : <ChevronRight size={12} />}Dropped <span className="font-mono">{dropped.length}</span>
            </button>
            {showDropped && dropped.map((p) => <Row key={p.id} p={p} active={sel?.id === p.id} onClick={() => setSel(p.id)} />)}
          </>}
        </aside>

        {/* the live preview and, beside it, the latest render */}
        <section className="flex-1 min-w-0 min-h-[360px] flex items-stretch justify-center gap-2 bg-surface border border-line rounded-lg p-2" aria-label="Preview">
          {clipSlug ? <>
            <figure className="flex flex-col items-center gap-1 min-w-0 h-full" style={{ maxWidth: showRender ? "calc(50% - 4px)" : "100%" }}>
              <figcaption className="h-5 shrink-0 text-[11.5px] text-muted">Live preview</figcaption>
              <div className="relative max-w-full rounded-md overflow-hidden bg-monitor shadow-[var(--shadow-lift)]" style={{ aspectRatio: "9 / 16", height: "calc(100% - 24px)" }}>
                <ProgramPlayer ref={player} slug={clipSlug} version={version} aspect="1080/1920" muted={false} rate={rate} onTime={setT} onState={(s) => setPlaying(s.playing)} />
              </div>
            </figure>
            {showRender && <figure className="flex flex-col items-center gap-1 min-w-0 h-full" style={{ maxWidth: "calc(50% - 4px)" }}>
              <figcaption className="h-5 shrink-0 w-full flex items-center justify-center gap-1.5 text-[11.5px] text-muted">
                <span className="truncate">{lastRender ? `Render · ${lastRender.split("/").pop()}` : "Render"}</span>
                {lastRender && <button onClick={openBig} className="w-5 h-5 rounded grid place-items-center hover:bg-sunken hover:text-fg shrink-0" aria-label="Show the render in full screen" title="Full screen"><Maximize2 size={12} /></button>}
              </figcaption>
              <div className="relative max-w-full rounded-md overflow-hidden bg-monitor shadow-[var(--shadow-lift)]" style={{ aspectRatio: "9 / 16", height: "calc(100% - 24px)" }}>
                {lastRender ? <video ref={renderVid} key={lastRender + (sel?.built?.renderAt || "")} src={fsUrl(lastRender) + "?v=" + encodeURIComponent(sel?.built?.renderAt || "")} controls playsInline preload="metadata" className="absolute inset-0 w-full h-full object-contain bg-black" />
                  : <div className="absolute inset-0 grid place-items-center p-4 text-center"><p className="text-[12.5px] text-white/60 leading-relaxed">Not rendered yet. Ask Claude to render this clip, and the MP4 plays here.</p></div>}
              </div>
            </figure>}
          </> : (
            <div className="max-w-[300px] text-center self-center">
              <p className="text-[13.5px] font-medium">No preview yet</p>
              <p className="text-[12.5px] text-muted mt-1 leading-relaxed">{sel ? "Claude hasn’t edited this clip as a reel yet. Ask Claude to build the previews, and it plays here." : "Pick a clip on the left."}</p>
            </div>
          )}
        </section>

        {/* details */}
        {sel && <aside className="min-[900px]:w-[272px] shrink-0 bg-surface border border-line rounded-lg flex flex-col min-h-0" aria-label="Clip details">
          <div className="p-3 border-b border-line shrink-0">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold leading-snug">{sel.hookLine}</h2>
              <span className="font-mono text-[11px] text-faint shrink-0" title="Score out of 100">{sel.score}</span>
            </div>
            <p className="text-[12px] text-muted mt-0.5 leading-snug">{sel.title}</p>
            <div className="grid grid-cols-3 gap-1 mt-2.5" role="group" aria-label="Your decision">
              {(Object.keys(DEC) as Decision[]).map((d) => { const X = DEC[d], on = sel.decision === d; return (
                <button key={d} onClick={() => decide(sel.id, d)} aria-pressed={on} title={`${X.label} (${d[0].toUpperCase()})`}
                  className={cx("h-7 rounded-md border text-[12px] font-medium inline-flex items-center justify-center gap-1 transition-colors duration-150", on ? X.on : "bg-surface border-line-strong hover:bg-sunken")}><X.icon size={13} />{X.label}</button>); })}
            </div>
          </div>
          <div className="p-3 overflow-y-auto min-h-0 space-y-3">
            <div>
              <h3 className="text-[11.5px] font-semibold text-muted mb-1">Why this moment</h3>
              <p className="text-[12.5px] leading-relaxed">{sel.dropReason || sel.reason}</p>
            </div>
            {sel.built?.graphics?.length ? <div>
              <h3 className="text-[11.5px] font-semibold text-muted mb-1">What each graphic shows</h3>
              <ol className="space-y-1">{sel.built.graphics.map((g) => (
                <li key={g.id}><button onClick={() => seek(g.start + 0.3)} className="w-full text-left rounded-md hover:bg-sunken px-1.5 py-1">
                  <span className="flex items-baseline gap-1.5"><span className="font-mono text-[10.5px] text-faint w-[30px] shrink-0">{g.start.toFixed(1)}</span><span className="text-[12px] font-semibold">{nameOf(g.use)}</span></span>
                  {g.shows && <span className="block pl-[36px] text-[12px] text-fg/80 leading-snug">{g.shows}</span>}
                  {g.said && <span dir="rtl" lang="ar" className="block pl-[36px] text-[12px] text-muted leading-snug text-right">“{g.said}”</span>}
                </button></li>))}</ol>
            </div> : null}
            {sel.built?.preview && <p className="text-[11.5px] text-muted leading-relaxed">Preview build: the speaker cut-out is made after you approve, then the reel is rendered.</p>}
            {sel.built?.renders.length ? <button onClick={() => go("file", { path: sel.built!.renders[0] })} className="text-[12px] text-brand font-medium hover:underline">Open the rendered MP4</button> : null}
          </div>
        </aside>}
      </div>

      {/* transport + timeline of the clip's reel */}
      {clipSlug && b && <>
        <div className="h-9 shrink-0 flex items-center gap-1.5 bg-surface border border-line rounded-lg px-1.5">
          <button onClick={() => player.current?.toggle()} className="w-7 h-7 rounded-full bg-brand text-white grid place-items-center hover:bg-brand-deep shrink-0" aria-label={playing ? "Pause (space)" : "Play (space)"}>{playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" className="ml-0.5" />}</button>
          <span className="font-mono text-[12px] tabular px-1"><span className="font-medium">{tc(t)}</span><span className="text-faint"> / {tc(D)}</span></span>
          <div className="inline-flex p-0.5 rounded-md bg-sunken border border-line ml-1" role="group" aria-label="Preview speed">
            {[1, 1.25, 1.5, 2].map((r) => <button key={r} onClick={() => pickRate(r)} aria-pressed={rate === r} title={`Play at ${r}×`}
              className={cx("h-6 px-2 rounded text-[11.5px] font-mono tabular transition-colors duration-150", rate === r ? "bg-surface text-fg font-semibold shadow-[var(--shadow-card)]" : "text-muted hover:text-fg")}>{r}×</button>)}
          </div>
          <button onClick={toggleRender} aria-pressed={showRender} title={showRender ? "Hide the render" : "Show the latest render beside the preview"}
            className={cx("h-7 px-2 ml-1 rounded-md border text-[11.5px] font-medium inline-flex items-center gap-1 transition-colors duration-150", showRender ? "bg-sunken border-line-strong text-fg" : "border-line text-muted hover:text-fg")}>
            <Film size={13} />{showRender ? "Hide render" : "Show render"}</button>
          <span className="flex-1" />
          <span className="text-[11.5px] text-muted truncate">{sel?.id} · {(sel?.built?.duration ?? sel?.duration ?? 0).toFixed(1)} s, cut from {tc(sel?.start).slice(0, -3)} in the long video</span>
        </div>
        <div className="shrink-0" style={{ height: "min(150px, 22vh)", minHeight: 110 }}>
          <Timeline blocks={blocks} words={b.words} duration={D} t={t} pps={pps} setPps={setPps} horizontal={false} selected={blockSel?.id || null}
            onSelect={(x) => { setBlockSel(x); if (x) seek(x.start + 0.05); }} onSeek={seek} wordSel={null} onWordSel={() => {}} />
        </div>
      </>}

      {big != null && lastRender && (
        <div ref={bigBox} className="fixed inset-0 z-50 bg-black flex items-center justify-center" role="dialog" aria-label="Render, full screen" onClick={(e) => { if (e.target === e.currentTarget) closeBig(); }}>
          <video src={fsUrl(lastRender) + "?v=" + encodeURIComponent(sel?.built?.renderAt || "")} controls autoPlay playsInline className="h-full max-w-full object-contain"
            onLoadedMetadata={(e) => { e.currentTarget.currentTime = big; }} />
          <button onClick={closeBig} className="absolute top-3 right-3 h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[12.5px] font-medium inline-flex items-center gap-1.5" aria-label="Close full screen (Esc)"><X size={14} />Close</button>
        </div>
      )}
    </div>
  );
}

export default memo(ClipsPage);
