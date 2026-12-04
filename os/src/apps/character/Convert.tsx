// Convert videos: pick any video of the project, see the sources it is made of, put the pixel character where the camera was.
//   List      every video that can be converted, with its state
//   Monitors  the original and the pixel version, playing together
//   Details   what is replaced and what is kept, the Convert button with its progress, what to do next
// Converting writes a new project <slug>--pixel and stops at the preview. Nothing is rendered here.
// Keys: ↑ ↓ video · Space play.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Clapperboard, Mic, Pause, Play, RefreshCw, Sparkles, TriangleAlert, UserRound } from "lucide-react";
import { copy } from "../../lib/api";
import { useOS, useParam } from "../../lib/store";
import { Button, Segmented, cx } from "../../ui/kit";
import { ProgramPlayer, type PlayerApi } from "../../edit/player";
import { tc } from "../../edit/util";
import { CopyLine, JobSteps, usePixel, type PixelVideo } from "./shared";

const STEPS: [string, string][] = [["sources", "Find the sources"], ["copy", "Copy what is kept"], ["speaker", "Draw the character talking"], ["build", "Put it in the edit"]];
type Group = "all" | "reel" | "clip" | "long";
const groupOf = (v: PixelVideo): Group => v.clip ? "clip" : v.format === "vertical" ? "reel" : "long";
const can = (v: PixelVideo) => v.kind === "reel" || v.kind === "camera";
const WHY: Record<string, string> = { pixel: "The pixel character already presents this video.", none: "You are not on camera in this video, so there is nothing to replace.", unbuilt: "This video has not been built yet. Ask Claude to build it first." };
const about = (v: PixelVideo) => { const s = v.kind === "reel" ? 45 + v.duration * 1.4 : 25 + v.duration * 0.3; return s < 90 ? "about a minute" : `about ${Math.round(s / 60)} minutes`; };
const state = (v: PixelVideo, converting: boolean) => converting ? "converting" : v.pixel?.built ? (v.pixel.stale ? "pixel version, out of date" : "pixel version ready") : !can(v) ? (v.kind === "pixel" ? "already pixel" : v.kind === "unbuilt" ? "not built yet" : "no camera in it") : v.ready ? "not converted" : "a source is missing";

function Row({ v, active, converting, onClick }: { v: PixelVideo; active: boolean; converting: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} data-video={v.slug} aria-current={active || undefined} className={cx("w-full text-left pl-2 pr-1.5 py-1.5 rounded-md flex items-center gap-2.5 transition-colors duration-150", active ? "bg-brand-soft" : "hover:bg-sunken")}>
      <span className={cx("shrink-0 rounded-[3px] border", v.format === "vertical" ? "w-[14px] h-[24px] mx-[5px]" : "w-[24px] h-[14px]", v.pixel?.built ? "bg-brand border-brand" : can(v) && v.ready ? "border-line-strong bg-surface" : "border-line bg-sunken")} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className={cx("block truncate text-[12.5px] leading-tight", active ? "text-brand-deep font-semibold" : can(v) ? "font-medium" : "text-muted")}>{v.title}</span>
        <span className={cx("block truncate text-[11px] mt-0.5", converting ? "text-brand" : "text-muted")}>{v.duration ? tc(v.duration).slice(0, -3) + " · " : ""}{state(v, converting)}</span>
      </span>
      {v.pixel?.built && !v.pixel.stale && <Check size={14} className="text-ok shrink-0" aria-label="Pixel version ready" />}
    </button>
  );
}

export default function Convert() {
  const go = useOS((s) => s.go);
  const px = usePixel();
  const [sel, setSel] = useParam("video", "");
  const [group, setGroup] = useState<Group>("all");
  const [view, setView] = useState<"both" | "original" | "pixel">("both");
  const [copied, setCopied] = useState(false);
  const a = useRef<PlayerApi>(null), b = useRef<PlayerApi>(null);
  const [t, setT] = useState(0), [playing, setPlaying] = useState(false);

  const videos = useMemo(() => [...(px.videos || [])].sort((x, y) => +can(y) - +can(x) || +!!y.pixel?.built - +!!x.pixel?.built || ["reel", "clip", "long"].indexOf(groupOf(x)) - ["reel", "clip", "long"].indexOf(groupOf(y)) || x.slug.localeCompare(y.slug)), [px.videos]);
  const shown = group === "all" ? videos : videos.filter((v) => groupOf(v) === group);
  const v = videos.find((x) => x.slug === sel) || videos.find((x) => x.pixel?.built) || videos[0] || null;
  const job = px.job?.kind === "convert" ? px.job : null, busy = px.job?.state === "running", mine = !!v && job?.slug === v.slug ? job : null;
  const has = !!v?.pixel?.built, mode = has ? view : "original", D = v?.duration || 0;
  const ver = px.done + (v?.pixel?.builtAt ? Date.parse(v.pixel.builtAt) % 1e6 : 0);

  // a monitor that has just appeared (another view, a finished conversion) goes to the moment the others show
  const tNow = useRef(0), want = useRef(0), seen = useRef({ original: false, pixel: false });
  tNow.current = t;
  useEffect(() => { want.current = tNow.current; seen.current.pixel = false; setPlaying(false); }, [has, ver]);
  useEffect(() => { want.current = 0; seen.current = { original: false, pixel: false }; setT(0); setPlaying(false); }, [v?.slug]);
  const ready = (which: "original" | "pixel", s: { playing: boolean; ready: boolean }) => {
    if (master === (which === "original" ? a : b)) setPlaying(s.playing);
    if (!s.ready || seen.current[which]) return;
    seen.current[which] = true;
    const at = want.current; if (at > 0.1) setTimeout(() => seek(at), 60);
  };
  useEffect(() => { if (v) document.querySelector(`[data-video="${v.slug}"]`)?.scrollIntoView({ block: "nearest" }); }, [v?.slug, px.videos, group]);
  // while both play, the pixel one (it has the sound) gives the time and the silent original follows it
  const master = mode === "original" ? a : b, synced = useRef(0);
  const onTime = (x: number) => { setT(x); const o = a.current; if (mode === "both" && playing && o && Math.abs(o.time() - x) > 0.1 && Date.now() - synced.current > 1500) { synced.current = Date.now(); o.seek(x + 0.04); o.play(); } };
  const each = (f: (p: PlayerApi) => void) => { if (mode !== "pixel" && a.current) f(a.current); if (mode !== "original" && b.current) f(b.current); };
  const seek = (x: number) => { const y = Math.max(0, Math.min(D, x)); each((p) => p.seek(y)); setT(y); };
  const toggle = () => { if (playing) { const at = master.current?.time() ?? t; each((p) => p.pause()); each((p) => p.seek(at)); setPlaying(false); } else { const at = t; each((p) => p.seek(at)); each((p) => p.play()); setPlaying(true); } };
  const pickView = (m: typeof view) => { each((p) => p.pause()); setPlaying(false); want.current = t; seen.current = { original: false, pixel: false }; setView(m); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select,button")) { if (e.key === " ") return; }
      if (e.key === " ") { e.preventDefault(); toggle(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const i = shown.findIndex((x) => x.slug === v?.slug), n = shown[Math.max(0, Math.min(shown.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]; if (n) { setSel(n.slug); document.querySelector(`[data-video="${n.slug}"]`)?.scrollIntoView({ block: "nearest" }); } }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });

  if (!px.videos) return <div className="p-6 text-muted">{px.error || "Reading the videos…"}</div>;
  if (!v) return <div className="p-6 text-muted">There are no videos in this project yet.</div>;
  const vertical = v.format === "vertical", made = videos.filter((x) => x.pixel?.built).length, able = videos.filter(can).length;
  const replaced = v.sources.filter((s) => s.role === "replaced"), recs = v.sources.filter((s) => s.what === "Recording"), many = recs.length > 2 && recs.every((s) => s.ok);
  const kept = v.sources.filter((s) => s.role === "kept" && !(many && s.what === "Recording")), miss = v.sources.filter((s) => !s.ok && s.need);
  // the box takes the biggest 9:16 / 16:9 that fits its half (container units: it never stretches into black bars)
  const ar = vertical ? 9 / 16 : 16 / 9;
  const monitor = (which: "original" | "pixel") => (
    <figure key={which} className="flex-1 min-w-0 min-h-0 w-full flex flex-col gap-1">
      <figcaption className="h-5 shrink-0 text-center text-[11.5px] text-muted">{which === "original" ? "Original" : "Pixel version"}</figcaption>
      <div className="flex-1 min-h-0 grid place-items-center" style={{ containerType: "size" }}>
      <div className="relative rounded-md overflow-hidden bg-monitor shadow-[var(--shadow-lift)]" style={{ aspectRatio: ar, width: `min(100cqw, ${ar * 100}cqh)` }}>
        {which === "original"
          ? <ProgramPlayer ref={a} slug={v.slug} version={1} aspect="" muted={mode === "both"} rate={1} onTime={(x) => master === a && setT(x)} onState={(s) => ready("original", s)} />
          : <ProgramPlayer ref={b} slug={v.pixel!.slug} version={ver} aspect="" muted={false} rate={1} onTime={(x) => master === b && onTime(x)} onState={(s) => ready("pixel", s)} />}
      </div>
      </div>
    </figure>
  );
  const ask = has ? `Render ${v.pixel!.slug} (I reviewed the preview in Hany Studio)` : `Convert video-projects/${v.slug} to the pixel character: npm run pixel:convert -- ${v.slug}, then check it and give me the preview link. Do not render.`;

  return (
    <div className="flex flex-col gap-2 p-2 min-[720px]:p-2.5 min-[900px]:h-[calc(100dvh-var(--hdr,57px))]">
      <div className="h-9 shrink-0 flex items-center gap-3 px-1">
        <h1 className="text-[15px] font-semibold tracking-[-0.01em] truncate">Convert videos</h1>
        <span className="text-[12px] text-muted whitespace-nowrap hidden min-[860px]:inline">{able} can be converted, {made} {made === 1 ? "is" : "are"} done</span>
        <span className="flex-1" />
        {has && <Segmented value={view} onChange={pickView} options={[{ id: "both", label: "Both" }, { id: "original", label: "Original" }, { id: "pixel", label: "Pixel" }]} />}
      </div>

      <div className="flex-1 min-h-0 flex flex-col min-[900px]:flex-row gap-2">
        <aside className="min-[900px]:w-[200px] min-[1280px]:w-[232px] shrink-0 bg-surface border border-line rounded-lg flex flex-col min-h-0 max-h-[280px] min-[900px]:max-h-none" aria-label="Videos">
          <div className="p-1.5 border-b border-line shrink-0 grid grid-cols-4 gap-0.5">{([["all", "All"], ["reel", "Reels"], ["clip", "Clips"], ["long", "Long"]] as [Group, string][]).map(([g, l]) => <button key={g} onClick={() => setGroup(g)} aria-pressed={group === g} className={cx("h-7 rounded-md text-[12px] transition-colors duration-150", group === g ? "bg-brand-soft text-brand-deep font-semibold" : "text-muted hover:bg-sunken")}>{l}</button>)}</div>
          <div className="p-1 overflow-y-auto min-h-0">{shown.map((x) => <Row key={x.slug} v={x} active={x.slug === v.slug} converting={job?.state === "running" && job.slug === x.slug} onClick={() => setSel(x.slug)} />)}
            {!shown.length && <p className="p-3 text-[12.5px] text-muted">None yet.</p>}</div>
        </aside>

        <section className={cx("flex-1 min-w-0 min-h-[420px] flex gap-2 bg-surface border border-line rounded-lg p-2", !vertical && "flex-col")} aria-label="Preview">
          {v.kind === "unbuilt" ? <p className="m-auto text-[13px] text-muted max-w-[280px] text-center leading-relaxed">{WHY.unbuilt}</p> : <>
            {mode !== "pixel" && monitor("original")}
            {mode !== "original" && monitor("pixel")}
          </>}
        </section>

        <aside className="min-[900px]:w-[264px] min-[1280px]:w-[300px] shrink-0 bg-surface border border-line rounded-lg flex flex-col min-h-0" aria-label="Conversion">
          <div className="p-3 border-b border-line shrink-0">
            <h2 className="text-[15px] font-semibold leading-snug">{v.title}</h2>
            <p className="text-[12px] text-muted mt-0.5">{vertical ? "Reel, 9:16" : "Long video, 16:9"}{v.duration ? `, ${tc(v.duration).slice(0, -3)}` : ""}{v.words ? `, ${v.words} words` : ""}</p>
            {can(v) && <div className="mt-3 space-y-2">
              {mine && (mine.state === "running" || !has || mine.state !== "done") ? <JobSteps job={mine} steps={STEPS} onStop={px.stop} /> : null}
              {!(mine?.state === "running") && (
                has ? <div className="grid grid-cols-2 gap-2">
                  <Button variant="primary" icon={<Clapperboard size={14} />} onClick={() => go("edit", { project: v.pixel!.slug })}>Open in Edit</Button>
                  <Button icon={<RefreshCw size={14} />} disabled={busy || !v.ready} onClick={() => px.convert(v.slug)}>Convert again</Button>
                </div> : <div className="[&>button]:w-full"><Button variant="primary" icon={<Sparkles size={14} />} disabled={busy || !v.ready} onClick={() => px.convert(v.slug)}>Convert to the pixel character</Button></div>)}
              {!has && !mine && v.ready && <p className="text-[12px] text-muted leading-snug">Takes {about(v)}. The original is not changed, and nothing is rendered.</p>}
              {has && v.pixel!.stale && !mine && <p className="text-[12px] text-warn leading-snug">The original or the character changed after this version was made. Convert again to update it.</p>}
              {busy && !mine && <p className="text-[12px] text-muted">{px.job!.kind === "build" ? "The character is being built." : `${px.job!.slug} is being converted.`} One at a time.</p>}
              {px.error && <p className="text-[12px] text-warn leading-snug">{px.error}</p>}
            </div>}
            {!can(v) && <p className="mt-2 text-[12.5px] text-fg/85 leading-relaxed">{WHY[v.kind]}</p>}
          </div>
          <div className="p-3 overflow-y-auto min-h-0 space-y-4">
            {miss.length > 0 && <div className="flex gap-2 text-[12.5px] leading-snug"><TriangleAlert size={15} className="text-warn shrink-0 mt-px" /><span>Missing on this computer: {miss.map((s) => s.path.split("/").slice(2).join("/")).join(", ")}. Media is not in the public repository: put the file back, or ask Claude to build the video again.</span></div>}
            {v.sources.length > 0 && <div>
              <h3 className="text-[11.5px] font-semibold text-muted mb-1.5">Replaced by the pixel character</h3>
              <ul className="space-y-1">{replaced.map((s) => <Src key={s.what} s={s} icon={<UserRound size={13} />} />)}</ul>
              <h3 className="text-[11.5px] font-semibold text-muted mt-3 mb-1.5">Kept as it is</h3>
              <ul className="space-y-1">{kept.map((s) => <Src key={s.what + s.path} s={s} icon={/voice/i.test(s.what) ? <Mic size={13} /> : <Check size={13} />} />)}
                {many && <li className="flex items-start gap-2 text-[12.5px] leading-snug" title={recs.map((s) => s.path).join(", ")}><span className="mt-px shrink-0 text-ok"><Check size={13} /></span><span className="min-w-0"><span className="block">{recs.length} recordings and pictures</span><span className="block font-mono text-[11px] text-muted truncate">{recs.map((s) => s.path.split("/").pop()).join(", ")}</span></span></li>}</ul>
              <p className="mt-2 text-[12px] text-muted">{v.graphics} graphics and {v.sounds} sounds stay at their own moments.</p>
            </div>}
            {has && <div><h3 className="text-[11.5px] font-semibold text-muted mb-1.5">Next</h3>
              <p className="text-[12.5px] leading-relaxed text-fg/85">Watch it in Edit. To change a moment, copy it there and ask Claude. When you like it, ask for the render:</p>
              <div className="mt-2"><button onClick={() => { copy(ask); setCopied(true); setTimeout(() => setCopied(false), 1300); }} className="text-[12.5px] font-medium text-brand hover:underline inline-flex items-center gap-1">{copied ? <><Check size={13} />Copied</> : <>Copy “render it” for Claude<ArrowRight size={13} /></>}</button></div>
              {v.pixel!.renders.length > 0 && <button onClick={() => go("file", { path: v.pixel!.renders[0] })} className="mt-1 text-[12.5px] text-brand font-medium hover:underline">Open the last render</button>}</div>}
            {can(v) && !has && <div><h3 className="text-[11.5px] font-semibold text-muted mb-1.5">Or ask Claude</h3><CopyLine mono={false} text={ask} /></div>}
            <div><h3 className="text-[11.5px] font-semibold text-muted mb-1.5">A video that is not in the list</h3>
              <p className="text-[12.5px] leading-relaxed text-fg/85">The list has every video made in this project. A finished MP4 from somewhere else has the face and graphics in one picture, so they cannot be separated. Bring the raw recording and Claude makes it here first:</p>
              <div className="mt-2"><CopyLine mono={false} text="Make a reel from C:/path/recording.mp4 (style-reel), then convert it to the pixel character. Show me the preview before rendering." /></div></div>
          </div>
        </aside>
      </div>

      <div className="h-9 shrink-0 flex items-center gap-2 bg-surface border border-line rounded-lg px-1.5 max-[899px]:sticky max-[899px]:bottom-2 z-10">
        <button onClick={toggle} disabled={v.kind === "unbuilt"} className="w-7 h-7 rounded-full bg-brand text-white grid place-items-center hover:bg-brand-deep shrink-0 disabled:opacity-50" aria-label={playing ? "Pause (space)" : "Play (space)"}>{playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" className="ml-0.5" />}</button>
        <span className="font-mono text-[12px] tabular px-1 w-[150px] shrink-0"><span className="font-medium">{tc(t)}</span><span className="text-faint"> / {tc(D)}</span></span>
        <input type="range" min={0} max={D || 1} step={1 / 30} value={Math.min(t, D)} onChange={(e) => seek(+e.target.value)} className="flex-1 min-w-0 accent-[#3b3bf0]" aria-label="Move through the video" />
      </div>
    </div>
  );
}

const Src = ({ s, icon }: { s: PixelVideo["sources"][number]; icon: React.ReactNode }) => (
  <li className="flex items-start gap-2 text-[12.5px] leading-snug" title={s.path}>
    <span className={cx("mt-px shrink-0", s.ok ? "text-ok" : s.need ? "text-warn" : "text-faint")}>{s.ok || !s.need ? icon : <TriangleAlert size={13} />}</span>
    <span className="min-w-0"><span className="block">{s.what}</span><span className="block font-mono text-[11px] text-muted truncate">{s.path.split("/").slice(2).join("/")}</span></span>
  </li>
);
