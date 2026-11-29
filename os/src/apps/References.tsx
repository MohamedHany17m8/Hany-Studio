// References: the reels learned from (references/<name>), with the video, its shot cuts as a clickable strip, the measured
// palette, contact and zoom sheets, frames, the sound study and the written analysis and recipe.
import { useEffect, useRef, useState } from "react";
import { useIndex, fsUrl, type Reference } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { CopyBtn, Empty, FileTile, Grid, H2, Header, Markdown, Pill, Scroll, Tabs, Wave, cx } from "../ui/kit";

type T = "watch" | "sheets" | "frames" | "sound" | "analysis" | "recipe" | "data";

function Watch({ r }: { r: Reference }) {
  const v = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const shots: { n: number; start: number; end: number; dur: number }[] = r.cuts?.shots || [];
  const D = r.meta?.duration || shots[shots.length - 1]?.end || 1;
  const vertical = (r.meta?.height || 0) > (r.meta?.width || 1);
  const pal: { hex: string; share: number }[] = r.palette?.dominant || [];
  return (
    <div className={cx("grid gap-6", vertical ? "min-[900px]:grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-1")}>
      {r.video ? <video ref={v} src={fsUrl(r.video)} controls playsInline onTimeUpdate={(e) => setT((e.target as HTMLVideoElement).currentTime)} className={cx("rounded-2xl border border-line bg-monitor", vertical ? "h-[min(64vh,620px)]" : "w-full")} /> : <Empty>The video file is not on this machine.</Empty>}
      <div className="min-w-0">
        {shots.length > 0 && <>
          <div className="text-[13px] text-muted mb-2">{shots.length} shots · average {r.cuts.avgShotSeconds} s. Click a shot to jump to it.</div>
          <div className="relative h-14 flex rounded-lg overflow-hidden border border-line">
            {shots.map((s, i) => <button key={s.n} onClick={() => v.current && (v.current.currentTime = s.start + 0.01)} className={cx("h-full border-r border-surface text-[12px] font-medium px-1.5 text-left transition-colors duration-150", t >= s.start && t < s.end ? "bg-brand text-white" : i % 2 ? "bg-sunken hover:bg-sunken" : "bg-sunken hover:bg-sunken")} style={{ width: `${(s.dur / D) * 100}%` }}>{s.n}<div className="font-mono text-[10px] opacity-70">{s.dur.toFixed(1)}s</div></button>)}
            <i className="absolute top-0 bottom-0 w-0.5 bg-tally pointer-events-none" style={{ left: `${(t / D) * 100}%` }} />
          </div>
        </>}
        {pal.length > 0 && <>
          <H2>Measured palette</H2>
          <div className="flex h-20 rounded-xl overflow-hidden border border-line">{pal.map((p) => <div key={p.hex} className="relative group" style={{ background: p.hex, flex: p.share }} title={`${p.hex} · ${p.share}%`}><span className="absolute bottom-1 left-1.5 text-[10px] font-mono mix-blend-difference text-fg opacity-0 group-hover:opacity-100">{p.hex}</span></div>)}</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">{pal.map((p) => <span key={p.hex} className="font-mono text-[12px] text-muted"><i className="inline-block w-2.5 h-2.5 rounded-sm mr-1.5 align-middle" style={{ background: p.hex }} />{p.hex} {p.share}%</span>)}</div>
        </>}
        <H2>Facts</H2>
        <div className="grid min-[560px]:grid-cols-2 gap-x-6 gap-y-1 font-mono text-[12.5px] max-w-[520px]">
          {Object.entries(r.meta || {}).map(([k, val]) => <div key={k} className="flex justify-between gap-4 border-b border-line py-1"><span className="text-muted">{k}</span><span className="truncate">{String(val)}</span></div>)}
        </div>
      </div>
    </div>
  );
}

export default function References() {
  const ix = useIndex();
  const open = useOS((s) => s.open);
  const [sel] = useParam("ref", "short-1");
  const [tab, setTab] = useParam<T>("tab", "watch");
  if (!ix) return null;
  const r = ix.references.find((x) => x.name === sel) || ix.references[0];
  if (!r) return <Scroll><Empty>No references yet. Share a reel you like and ask Claude to analyze it.</Empty></Scroll>;
  const doc = (n: string) => r.docs.find((d) => d.name === n)?.path;
  const contact = r.sheets.filter((f) => f.name.startsWith("contact") || f.name.startsWith("hook"));
  const zoom = r.sheets.filter((f) => f.name.startsWith("zoom"));
  const img = (f: { path: string; name: string }, cls = "") => (
    <button key={f.path} onClick={() => open("viewer", { path: f.path }, f.name)} className={cx("rounded-xl overflow-hidden border border-line hover:border-line-strong bg-monitor text-left", cls)}>
      <img src={fsUrl(f.path)} loading="lazy" className="w-full" /><div className="px-2.5 py-1.5 text-[12px] font-mono text-muted truncate">{f.name}</div>
    </button>
  );
  return (
    <>
      <Scroll>
        <Header title={r.name} sub={r.meta?.source === "local file" ? "From a local file, measured frame by frame." : r.meta?.source}>
          <Pill tone={(r.meta?.height || 0) > (r.meta?.width || 0) ? "reel" : "lf"}>{(r.meta?.height || 0) > (r.meta?.width || 0) ? "reel" : "long-form"}</Pill><CopyBtn text={r.name} />
        </Header>
        <div className="mt-5"><Tabs value={tab} onChange={setTab} tabs={[
          { id: "watch", label: "Watch & cuts" }, { id: "sheets", label: "Sheets", count: r.sheets.length }, { id: "frames", label: "Frames", count: r.frames.length + r.comp.length },
          { id: "sound", label: "Sound study", count: r.audio.length }, { id: "analysis", label: "Analysis" }, { id: "recipe", label: "Recipe" }, { id: "data", label: "Data", count: r.data.length },
        ]} /></div>
        <div className="mt-6">
          {tab === "watch" && <Watch r={r} />}
          {tab === "sheets" && <>{contact.length > 0 && <><H2>Contact sheets</H2><Grid min={300}>{contact.map((f) => img(f))}</Grid></>}{zoom.length > 0 && <><H2>Zoom sheets · fast moments slowed down</H2><Grid min={300}>{zoom.map((f) => img(f))}</Grid></>}</>}
          {tab === "frames" && <>{r.comp.length > 0 && <><H2>Compared frames</H2><Grid min={260}>{r.comp.map((f) => img(f))}</Grid></>}<H2>Shot frames</H2><Grid min={160}>{r.frames.map((f) => img(f))}</Grid></>}
          {tab === "sound" && (r.audio.length ? <div className="space-y-4 max-w-[900px]">{r.audio.map((f) => <div key={f.path} className="rounded-xl border border-line p-4 bg-surface"><div className="font-medium text-[14px] mb-2">{f.name.replace(".wav", "").replace(/-/g, " ")}</div><Wave path={f.path} height={64} /></div>)}</div> : <Empty>No sound study for this reference.</Empty>)}
          {tab === "analysis" && (doc("analysis.md") ? <Markdown path={doc("analysis.md")} /> : <Empty>No analysis.md.</Empty>)}
          {tab === "recipe" && (doc("recipe.md") ? <Markdown path={doc("recipe.md")} /> : <Empty>No recipe.md.</Empty>)}
          {tab === "data" && <Grid min={180}>{[...r.data, ...r.docs].map((f) => <FileTile key={f.path} f={f} />)}</Grid>}
        </div>
      </Scroll>
    </>
  );
}
