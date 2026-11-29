// Edit: watch a video the way it is built right now, next to its reference, with everything reusable in reach, so you can
// tell Claude exactly what to change and where. The site never changes anything itself.
//   Monitors   program = the build running live in HyperFrames' player (reloads after every build, keeps its place);
//              reference = the reference video, following the program's clock (with an offset) or free
//   Panel      Assets (components, sounds, music, logos, captures, character) · Layer (the clicked block) · Words
//   Timeline   layers by track, sound, voice, spoken words; scrub, click blocks, click words
// The playhead, selected layer and selected words are written to video-projects/<slug>/studio/state.json, so "here" and
// "this" in a prompt have a meaning (.claude/skills/studio-context). "Copy moment" puts the same thing on the clipboard.
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, Clipboard, Eye, EyeOff, Link2, Link2Off, Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { copy, fsUrl, liveCompUrl, useIndex, type Composition } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { Code, CopyBtn, Empty, HoverVideo, Wave, WhenVisible, cx } from "../ui/kit";
import { LiveThumb } from "../ui/live";
import { ProgramPlayer, type PlayerApi } from "../edit/player";
import { Timeline, type Block, type Word } from "../edit/timeline";
import { Assets } from "../edit/assets";
import { tc } from "../edit/util";

interface EditorData {
  slug: string; title: string; width: number; height: number; duration: number; format: "vertical" | "horizontal"; built: boolean; builtAt: number; beatsAt: number; hasPlan: boolean;
  layers: { id: string; src: string; start: number; dur: number; track: number; use: string; set: any }[];
  clips: { kind: "video" | "audio"; id: string; src: string; start: number; dur: number; track: number | null; cls: string }[];
  sfx: { file: string; at: number; dur: number; track: number; volume: number }[]; bed: string | null;
  words: Word[]; reference: string | null; brief: string | null;
}
type Panel = "assets" | "layer" | "words";
const FPS = 30;

function useEditor(slug: string) {
  const [data, setData] = useState<EditorData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const load = useCallback(async (bump = false) => {
    try {
      const r = await fetch("/api/editor?slug=" + encodeURIComponent(slug));
      if (!r.ok) throw new Error(await r.text());
      setData(await r.json()); setError(null);
      if (bump) setVersion((v) => v + 1);
    } catch (e) { setError(String((e as Error).message || e)); }
  }, [slug]);
  useEffect(() => { setData(null); load(); setVersion((v) => v + 1); }, [slug]);
  useEffect(() => {
    const es = new EventSource("/api/watch?slug=" + encodeURIComponent(slug));
    es.onmessage = (m) => load((JSON.parse(m.data).what as string).includes("build"));
    return () => es.close();
  }, [slug]);
  return { data, error, version };
}

/** Lays out 1-2 monitors in the space they get: side by side or stacked, whichever shows them bigger. */
function Monitors({ items }: { items: { key: string; ar: number; label: string; node: ReactNode; extra?: ReactNode }[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const GAP = 10, CAP = 22;   // gap between monitors, caption line under each
  const fit = (dir: "row" | "col") => {
    const n = items.length;
    if (dir === "row") { const h = size.h - CAP, sumAr = items.reduce((s, i) => s + i.ar, 0), hh = Math.min(h, (size.w - GAP * (n - 1)) / sumAr); return items.map((i) => ({ w: hh * i.ar, h: hh })); }
    const w = size.w, sumInv = items.reduce((s, i) => s + 1 / i.ar, 0), ww = Math.min(w, (size.h - (CAP + GAP) * n) / sumInv); return items.map((i) => ({ w: ww, h: ww / i.ar }));
  };
  const area = (d: "row" | "col") => fit(d).reduce((s, x) => s + Math.max(0, x.w) * Math.max(0, x.h), 0);
  const dir = items.length > 1 && area("col") > area("row") * 1.08 ? "col" : "row";
  const dims = size.w ? fit(dir) : items.map(() => ({ w: 0, h: 0 }));
  return (
    <div ref={box} className={cx("flex-1 min-w-0 min-h-0 flex items-center justify-center", dir === "row" ? "flex-row" : "flex-col")} style={{ gap: GAP }}>
      {items.map((it, i) => (
        <figure key={it.key} className="flex flex-col items-center" style={{ width: Math.max(0, dims[i].w) }}>
          <div className="relative w-full rounded-lg overflow-hidden bg-monitor shadow-[var(--shadow-lift)]" style={{ height: Math.max(0, dims[i].h) }}>{it.node}</div>
          <figcaption className="h-[22px] w-full flex items-center justify-center gap-1.5 text-[11.5px] text-muted whitespace-nowrap overflow-hidden">{it.label}{it.extra}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function EditPage() {
  const ix = useIndex()!;
  const go = useOS((s) => s.go);
  const built = ix.projects.filter((p) => p.compositions.length);
  const [slug] = useParam("project", built[0]?.name || "apinex-reel");
  const [panel, setPanel] = useParam<Panel>("panel", "assets");
  const [mode, setMode] = useParam("mode", "");
  const focus = mode === "focus";
  const { data, error, version } = useEditor(slug);
  const player = useRef<PlayerApi>(null);
  const refVid = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [pps, setPps] = useState(20);
  const [sel, setSel] = useState<Block | null>(null);
  const [wordSel, setWordSel] = useState<[number, number] | null>(null);
  const [refOn, setRefOn] = useState(true);
  const [linked, setLinked] = useState(true);
  const [offset, setOffset] = useState(0);
  const [copied, setCopied] = useState(false);

  const horizontal = data?.format === "horizontal";
  const reference = ix.references.find((r) => r.name === data?.reference) || null;
  const words = data?.words || [];
  const D = data?.duration || 0;

  const blocks: Block[] = useMemo(() => !data ? [] : [
    ...data.layers.map((l) => ({ id: l.id, kind: "layer" as const, start: l.start, dur: l.dur, track: l.track, label: l.id, use: l.use, set: l.set, src: l.src })),
    ...data.clips.filter((c) => c.kind === "video").map((c) => ({ id: c.id, kind: "video" as const, start: c.start, dur: c.dur, track: c.track ?? 0, label: c.id.replace(/^sm-|-m$/g, ""), src: c.src })),
    ...data.clips.filter((c) => c.kind === "audio").map((c) => ({ id: c.id, kind: "audio" as const, start: c.start, dur: c.dur, track: c.track, label: c.id === "source-audio" ? "voice" : c.id, src: c.src })),
    ...data.sfx.map((x, i) => ({ id: `sfx-${i}-${x.file}`, kind: "sfx" as const, start: x.at, dur: Math.max(0.15, x.dur), track: x.track, label: x.file, src: `library/sfx/${x.file}.wav` })),
  ], [data]);

  const near = (at: number, span = 1.2) => words.filter((w) => w.e > at - span && w.s < at + span).map((w) => w.w).join(" ");
  const phrase = wordSel ? words.slice(wordSel[0], wordSel[1] + 1).map((w) => w.w).join(" ") : "";
  const seek = (x: number) => { const v = Math.max(0, Math.min(D || x, x)); player.current?.seek(v); setT(v); if (linked && refVid.current) refVid.current.currentTime = Math.max(0, v + offset); };

  // reference follows the program
  useEffect(() => {
    const v = refVid.current; if (!v || !linked) return;
    if (playing) { if (Math.abs(v.currentTime - (t + offset)) > 0.3) v.currentTime = Math.max(0, t + offset); if (v.paused) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  }, [playing, linked, Math.round(t * 4)]);

  // where the user is, for "here" / "this" in a prompt (studio/state.json)
  useEffect(() => {
    if (!data || playing) return;
    const id = setTimeout(() => fetch("/api/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, state: {
      time: +t.toFixed(2), timecode: tc(t), words: near(t),
      selected: sel ? { id: sel.id, kind: sel.kind, component: sel.use || null, start: sel.start, dur: sel.dur, track: sel.track } : null,
      selectedWords: wordSel ? { from: words[wordSel[0]]?.s, to: words[wordSel[1]]?.e, text: phrase } : null,
      reference: reference ? { name: reference.name, time: +(t + offset).toFixed(2), synced: linked } : null,
    } }) }).catch(() => {}), 500);
    return () => clearTimeout(id);
  }, [t, playing, sel?.id, wordSel?.[0], wordSel?.[1], slug, !!data, offset, linked]);

  const moment = () => `${slug} at ${tc(t)}` + (near(t, 0.8) ? ` (“${near(t, 0.8)}”)` : "") + (sel ? `, ${sel.kind === "layer" ? `layer ${sel.id} (${sel.use})` : sel.label} ${tc(sel.start)}–${tc(sel.start + sel.dur)}` : "") + (phrase ? `, words “${phrase}”` : "");

  // keys: space play/pause, arrows step a frame (shift: a second), Home start, F focus mode, Esc leaves focus / clears the selection
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === " ") { e.preventDefault(); player.current?.toggle(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); seek(t + (e.shiftKey ? 1 : 1 / FPS)); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); seek(t - (e.shiftKey ? 1 : 1 / FPS)); }
      else if (e.key === "Home") seek(0);
      else if (e.key === "Escape") { if (focus) setMode(""); else { setSel(null); setWordSel(null); } }
      else if (e.key.toLowerCase() === "f" && !e.ctrlKey && !e.metaKey) setMode(focus ? "" : "focus");
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  // stable word-click handler (declared before the early returns: hooks must run in the same order every render)
  const pickRef = useRef<(i: number, shift: boolean) => void>(() => {});
  const pickWord = useCallback((i: number, shift: boolean) => pickRef.current(i, shift), []);

  if (!built.length) return <div className="p-6"><Empty>No video has been built yet. Ask Claude to build one, and it opens here.</Empty></div>;
  if (error) return <div className="p-6"><Empty>{error}</Empty></div>;
  if (!data) return <div className="p-6 text-muted">Opening {slug}…</div>;

  const ar = data.width / data.height;
  const refAr = (reference?.meta?.width || 9) / (reference?.meta?.height || 16);
  const selLayer = sel && sel.kind === "layer" ? data.layers.find((l) => l.id === sel.id) : null;
  const rowsN = new Set(blocks.filter((b) => b.kind === "layer" || b.kind === "video").map((b) => b.track ?? 5)).size + (data.sfx.length ? 1 : 0) + 2 + (words.length ? 1 : 0);
  const iconBtn = "w-8 h-8 grid place-items-center rounded-md hover:bg-sunken text-muted hover:text-fg shrink-0";

  const monitors = [
    { key: "p", ar, label: <span className="truncate">Program · {data.title}</span> as any, node: <ProgramPlayer ref={player} slug={slug} version={version} aspect={`${data.width}/${data.height}`} muted={muted} rate={rate} onTime={setT} onState={(s) => setPlaying(s.playing)} /> },
    ...(reference?.video && refOn ? [{ key: "r", ar: refAr, label: <span className="truncate">Reference · {reference.name}</span> as any,
      extra: <>
        <button onClick={() => setLinked(!linked)} className={cx("inline-flex items-center gap-1 h-5 px-1.5 rounded", linked ? "text-brand-deep bg-brand-soft" : "hover:bg-sunken")} title={linked ? "Follows the program; click to play it on its own" : "Plays on its own; click to follow the program"}>{linked ? <Link2 size={12} /> : <Link2Off size={12} />}{linked ? "synced" : "free"}</button>
        {linked && <label className="inline-flex items-center gap-0.5" title="Reference time = program time + offset">±<input type="number" step="0.1" value={offset} onChange={(e) => setOffset(+e.target.value)} className="w-11 h-5 px-1 rounded bg-surface border border-line text-[11px]" aria-label="Reference offset in seconds" />s</label>}
      </>,
      node: <video ref={refVid} src={fsUrl(reference.video)} muted playsInline controls={!linked} preload="metadata" className="absolute inset-0 w-full h-full" /> }] : []),
  ];

  const pickComposition = (c: Composition) => { if (c.start != null) seek(c.start + 0.05); const b = blocks.find((x) => x.id === c.id); if (b) setSel(b); };
  pickRef.current = (i: number, shift: boolean) => { seek(words[i].s); setWordSel((ws) => (shift && ws ? [Math.min(ws[0], i), Math.max(ws[1], i)] : [i, i])); };
  const refBtn = reference?.video && (
    <button onClick={() => setRefOn(!refOn)} aria-pressed={refOn} title={refOn ? "Hide the reference" : "Show the reference"}
      className={cx("h-7 px-2 rounded-md inline-flex items-center gap-1.5 text-[12px] font-medium shrink-0 transition-colors", refOn ? "bg-brand-soft text-brand-deep" : "bg-sunken text-muted hover:text-fg")}>
      {refOn ? <Eye size={14} /> : <EyeOff size={14} />}<span>Reference</span>
    </button>
  );
  const transport = (
    <div className="h-9 shrink-0 flex items-center gap-1 bg-surface border border-line rounded-lg px-1.5">
      {!focus && <>
        <select value={slug} onChange={(e) => go("edit", { project: e.target.value })} aria-label="Video" className="h-7 px-1.5 rounded-md bg-sunken text-[12.5px] font-semibold w-[150px] min-[1200px]:w-[200px] truncate">
          {built.map((p) => <option key={p.name} value={p.name}>{p.title}</option>)}
        </select>
        <span className="w-px h-5 bg-line mx-1" />
      </>}
      <button onClick={() => player.current?.toggle()} className="w-8 h-8 rounded-full bg-brand text-white grid place-items-center hover:bg-brand-deep shrink-0" aria-label={playing ? "Pause (space)" : "Play (space)"} title={playing ? "Pause (space)" : "Play (space)"}>{playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ml-0.5" />}</button>
      <button onClick={() => seek(t - 1 / FPS)} className={iconBtn} aria-label="Back one frame" title="Back one frame (←, shift: 1 s)"><ChevronLeft size={16} /></button>
      <button onClick={() => seek(t + 1 / FPS)} className={iconBtn} aria-label="Forward one frame" title="Forward one frame (→, shift: 1 s)"><ChevronRight size={16} /></button>
      <span className="font-mono text-[12.5px] tabular shrink-0 text-center whitespace-nowrap px-1.5 min-w-[128px]"><span className="font-medium">{tc(t)}</span><span className="text-faint"> / {tc(D)}</span></span>
      {focus ? <input type="range" min={0} max={D} step={1 / FPS} value={t} onChange={(e) => seek(+e.target.value)} className="flex-1 min-w-[80px] mx-2 accent-[var(--color-brand)]" aria-label="Scrub" /> : <span className="flex-1" />}
      {refBtn}
      <button onClick={() => setMuted(!muted)} className={iconBtn} aria-label={muted ? "Sound on" : "Mute"} title={muted ? "Sound on" : "Mute"}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button>
      <select value={rate} onChange={(e) => setRate(+e.target.value)} className="h-7 px-1 rounded-md bg-sunken text-[12px] shrink-0" aria-label="Speed">{[0.25, 0.5, 1, 1.5, 2].map((r) => <option key={r} value={r}>{r}×</option>)}</select>
      <button onClick={() => { copy(moment()); setCopied(true); setTimeout(() => setCopied(false), 1300); }} className={cx("h-7 px-2 rounded-md text-[12px] font-medium flex items-center gap-1.5 shrink-0 ml-1", copied ? "bg-sunken text-ok" : "bg-brand text-white hover:bg-brand-deep")} title="Copy this moment (time, words, selected layer) to paste into Claude">
        {copied ? <Check size={13} /> : <Clipboard size={13} />}<span className="w-[80px] text-left">{copied ? "Copied" : "Copy moment"}</span>
      </button>
      <button onClick={() => setMode(focus ? "" : "focus")} title={focus ? "Back to the full Edit page (Esc)" : "Focus: only the videos and the library, full window (F)"}
        className={cx("h-7 px-2 rounded-md inline-flex items-center gap-1.5 text-[12px] font-medium shrink-0 ml-1", focus ? "bg-fg text-paper" : "bg-sunken text-muted hover:text-fg")}>
        {focus ? <Minimize2 size={14} /> : <Maximize2 size={14} />}<span>{focus ? "Exit focus" : "Focus"}</span>
      </button>
    </div>
  );

  // focus: no sidebar, header or timeline (the shell hides them); the two videos across the window, the library under them
  if (focus) return (
    <div className="h-[100dvh] flex flex-col gap-2 p-2">
      <div className="min-h-0 flex" style={{ flex: "3 1 0" }}><Monitors items={monitors} /></div>
      {transport}
      <section className="min-h-[140px] bg-surface border border-line rounded-lg p-2.5 flex flex-col" style={{ flex: "2 1 0" }}>
        <Assets ix={ix} slug={slug} horizontal={horizontal} layout="grid" onPick={pickComposition} />
      </section>
    </div>
  );

  return (
    <div className="flex flex-col gap-2 p-2.5 min-[720px]:p-3 min-[720px]:h-[calc(100dvh-57px)]">
      <div className="flex-1 min-h-[300px] flex flex-col min-[900px]:flex-row gap-3">
        <Monitors items={monitors} />
        <aside className="min-[900px]:w-[290px] min-[1350px]:w-[330px] shrink-0 bg-surface border border-line rounded-lg flex flex-col min-h-0 max-h-[420px] min-[900px]:max-h-none">
          <div role="tablist" className="flex gap-3 px-3 border-b border-line shrink-0">
            {([["assets", "Assets"], ["layer", sel ? `Layer · ${sel.label}` : "Layer"], ["words", "Words"]] as [Panel, string][]).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={panel === id} onClick={() => setPanel(id)} className={cx("h-9 -mb-px border-b-2 text-[12.5px] truncate max-w-[150px]", panel === id ? "border-brand font-semibold" : "border-transparent text-muted hover:text-fg")}>{label}</button>
            ))}
          </div>
          <div className="p-2.5 min-h-0 flex-1 overflow-hidden flex flex-col">
            {panel === "assets" && <Assets ix={ix} slug={slug} horizontal={horizontal} onPick={pickComposition} />}
            {panel === "layer" && <div className="overflow-y-auto min-h-0 space-y-2.5">{!sel ? <p className="text-[12.5px] text-muted">Click a block on the timeline to see what it is, where it sits and how it is set.</p> : <>
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1"><div className="text-[14px] font-semibold truncate">{sel.label}</div>
                  <div className="text-[11.5px] text-muted">{sel.kind === "layer" ? <>component <button onClick={() => go("library", { component: sel.use })} className="text-brand hover:underline font-medium">{sel.use}</button></> : sel.kind === "sfx" ? "sound effect" : sel.kind === "audio" ? "audio" : "video clip"} · track {sel.track ?? "—"}</div></div>
                <CopyBtn text={sel.kind === "layer" ? `${sel.id} (${sel.use})` : sel.label} label="" small />
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                {([["Starts", sel.start], ["Length", null], ["Ends", sel.start + sel.dur]] as [string, number | null][]).map(([k, v]) => <button key={k} disabled={v == null} onClick={() => v != null && seek(k === "Ends" ? v - 0.05 : v)} className="rounded-md bg-sunken py-1 enabled:hover:bg-brand-soft"><div className="text-[10.5px] text-muted">{k}</div><div className="font-mono text-[12px] tabular">{v == null ? `${sel.dur.toFixed(2)} s` : tc(v)}</div></button>)}
              </div>
              {selLayer && <WhenVisible className="relative rounded-md overflow-hidden bg-monitor mx-auto" style={{ aspectRatio: `${data.width}/${data.height}`, height: horizontal ? undefined : 200, width: horizontal ? "100%" : undefined }}><LiveThumb src={liveCompUrl(slug, selLayer.src.split("/").pop()!)} w={data.width} h={data.height} at="mid" /></WhenVisible>}
              {sel.kind === "video" && sel.src && <div className="rounded-md overflow-hidden bg-monitor"><HoverVideo src={`video-projects/${slug}/${sel.src}`} className="w-full max-h-[180px] object-contain" /></div>}
              {(sel.kind === "sfx" || sel.kind === "audio") && sel.src && <Wave path={sel.kind === "sfx" ? sel.src : `video-projects/${slug}/${sel.src}`} height={32} compact />}
              {selLayer?.set && Object.keys(selLayer.set).length > 0 && <div><div className="text-[11.5px] text-muted mb-1">Settings</div><Code text={JSON.stringify(selLayer.set, null, 2)} lang="json" /></div>}
            </>}</div>}
            {panel === "words" && <div className="overflow-y-auto min-h-0">{words.length ? <>
              {wordSel && <div className="mb-2 rounded-md bg-brand-soft/60 px-2.5 py-1.5 text-[12px] flex gap-2 items-center"><span className="flex-1 min-w-0 truncate">“{phrase}” · {tc(words[wordSel[0]].s)}–{tc(words[wordSel[1]].e)}</span><CopyBtn text={`“${phrase}” (${tc(words[wordSel[0]].s)}–${tc(words[wordSel[1]].e)})`} label="" small /></div>}
              <WordsText words={words} t={t} wordSel={wordSel} onPick={pickWord} />
            </> : <p className="text-[12.5px] text-muted">This video has no transcript.json yet.</p>}</div>}
          </div>
        </aside>
      </div>
      {transport}
      <div className="shrink-0" style={{ height: `min(${rowsN * 22 + 34 + 26}px, 34vh)`, minHeight: 130 }}>
        <Timeline blocks={blocks} words={words} duration={D} t={t} pps={pps} setPps={setPps} horizontal={horizontal} selected={sel?.id || null}
          onSelect={(b) => { setSel(b); if (b) setPanel("layer"); }} onSeek={seek} wordSel={wordSel} onWordSel={(r) => { setWordSel(r); }} />
      </div>
    </div>
  );
}

/** The transcript as text, drawn once per video; the spoken word is marked through the DOM, so playback does not redraw
    thousands of words every frame. */
function WordsText({ words, t, wordSel, onPick }: { words: Word[]; t: number; wordSel: [number, number] | null; onPick: (i: number, shift: boolean) => void }) {
  const box = useRef<HTMLParagraphElement>(null);
  const cur = useMemo(() => { let lo = 0, hi = words.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (words[m].s <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r >= 0 && t < words[r].e ? r : -1; }, [words, t]);
  useEffect(() => { const el = box.current?.querySelector(`[data-i="${cur}"]`); el?.classList.add("bg-tally/20"); return () => el?.classList.remove("bg-tally/20"); }, [cur]);
  return <Para box={box} words={words} wordSel={wordSel} onPick={onPick} />;
}
const Para = memo(function Para({ box, words, wordSel, onPick }: { box: React.RefObject<HTMLParagraphElement | null>; words: Word[]; wordSel: [number, number] | null; onPick: (i: number, shift: boolean) => void }) {
  return <p ref={box} className="text-[13px] leading-[1.85]">{words.map((w, i) => {
    const inSel = wordSel && i >= wordSel[0] && i <= wordSel[1];
    return <button key={i} data-i={i} onClick={(e) => onPick(i, e.shiftKey)} className={cx("rounded px-0.5", inSel ? "bg-brand text-white" : "hover:bg-sunken")}>{w.w}</button>;
  })}</p>;
});

export default memo(EditPage);
