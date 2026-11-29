// Library: every component of library/components (reels) and library/longform/components (long-form), rendered live on
// its own defaults. Hover a card to play it; open it to scrub, read its settings and copy the beats.js line that uses it.
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { liveUrl, liveCompUrl, useIndex, fsUrl, type Component, type Composition, type Index } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { CopyBtn, Code, Grid, H2, Header, Pill, Scroll, Tabs, WhenVisible, cx } from "../ui/kit";
import { LiveStage, LiveThumb } from "../ui/live";

type F = "all" | "reel" | "stage" | "scenes" | "overlays" | "videos";
const LABEL: Record<string, string> = { reel: "Reel", stage: "Long-form stage", scenes: "Long-form scene", overlays: "Long-form overlay" };

export function snippet(c: Component) {
  const names = c.settings.flatMap((s) => s.names).filter((n) => !["DURATION", "SEED"].includes(n)).slice(0, 3);
  const set = names.length ? `, set: { ${names.map((n) => n + ": …").join(", ")} }` : "";
  return `{ use: "${c.name}", start: 0, dur: ${c.duration}, track: ${c.track}${set} }`;
}

function Card({ c, onOpen }: { c: Component; onOpen: () => void }) {
  const vertical = c.h > c.w;
  return (
    <div className="rounded-2xl border border-line hover:border-line-strong bg-surface overflow-hidden transition-colors duration-150 flex flex-col group">
      <button onClick={onOpen} className={cx("relative w-full bg-monitor overflow-hidden", vertical ? "aspect-[9/16]" : "aspect-video")}>
        <WhenVisible className="absolute inset-0" placeholder={<div className="absolute inset-0 grid place-items-center text-faint text-sm">…</div>}>
          <LiveThumb src={liveUrl(c.name)} w={c.w} h={c.h} at={Math.min(c.duration * 0.6, 3.5)} />
        </WhenVisible>
        <span className="absolute top-2 left-2"><Pill tone={c.family === "reel" ? "reel" : "lf"}>{c.family === "reel" ? "reel" : c.group}</Pill></span>
      </button>
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-center gap-2"><button onClick={onOpen} className="font-semibold text-[16px] truncate text-left flex-1">{c.name}</button><CopyBtn text={c.name} label="" small /></div>
        <div className="text-[12.5px] text-muted leading-snug line-clamp-2">{c.summary}</div>
      </div>
    </div>
  );
}

function Detail({ c, ix, back }: { c: Component; ix: Index; back: () => void }) {
  const [tab, setTab] = useState<"about" | "source">("about");
  const open = useOS((s) => s.open);
  const versions = ix.projects.map((p) => ({ p, items: p.compositions.filter((x) => x.inBuild && x.use === c.name) })).filter((v) => v.items.length);
  const vertical = c.h > c.w;
  return (
    <Scroll>
      <button onClick={back} className="flex items-center gap-1.5 text-muted hover:text-fg text-[13px] mb-4"><ArrowLeft size={15} />All components</button>
      <Header title={c.name} sub={c.summary}>
        <Pill tone={c.family === "reel" ? "reel" : "lf"}>{LABEL[c.group]}</Pill>
        <Pill tone="dim">{c.w}×{c.h}</Pill><Pill tone="dim">track {c.track}</Pill>
        <CopyBtn text={c.name} /><CopyBtn text={snippet(c)} label="Copy beats.js line" />
      </Header>
      <div className={cx("mt-6 grid gap-6", vertical ? "min-[900px]:grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-1 min-[1400px]:grid-cols-[3fr_2fr]")}>
        <LiveStage src={liveUrl(c.name)} w={c.w} h={c.h} maxH={vertical ? 600 : 560} />
        <div className="min-w-0">
          <Tabs tabs={[{ id: "about", label: "What it does" }, { id: "source", label: "Source", count: c.lines }]} value={tab} onChange={setTab} />
          {tab === "about" ? (
            <div className="mt-4 space-y-4">
              <p className="text-[14.5px] leading-relaxed text-fg max-w-[72ch]">{c.description}</p>
              {c.reference && <div className="text-[13px] text-muted">Measured on <span className="text-fg font-medium">{c.reference}</span></div>}
              <div>
                <div className="text-[13px] text-muted mb-2">Settings you can change in beats.js (<code className="font-mono text-brand">set: {"{ … }"}</code>)</div>
                <div className="rounded-xl border border-line divide-y divide-line overflow-hidden">
                  {c.settings.map((s, i) => (
                    <div key={i} className="px-3 py-2.5 grid grid-cols-[minmax(110px,auto)_1fr] gap-x-4 gap-y-1 items-baseline hover:bg-sunken">
                      <div className="font-mono text-[12.5px] font-medium text-brand">{s.names.join(", ")}</div>
                      <div className="text-[13px] text-fg">{s.note || <span className="text-faint">—</span>}</div>
                      <div className="col-start-2 font-mono text-[11.5px] text-muted truncate" title={s.code}>{s.code}</div>
                    </div>
                  ))}
                  {!c.settings.length && <div className="p-3 text-muted text-[13px]">No named settings.</div>}
                </div>
              </div>
              <div>
                <div className="text-[13px] text-muted mb-2">Versions in videos</div>
                {!versions.length && <span className="text-[13px] text-faint">No video uses it yet.</span>}
                {versions.map(({ p, items }) => <div key={p.name} className="mb-3">
                  <div className="text-[12.5px] font-semibold mb-1.5">{p.title} <span className="font-mono text-faint font-normal">{items.length}</span></div>
                  <Grid min={p.format === "horizontal" ? 180 : 96}>{items.map((x) => <VersionCard key={x.path} slug={p.name} x={x} horizontal={p.format === "horizontal"} />)}</Grid>
                </div>)}
              </div>
              <div className="text-[13px] text-muted">To use it, tell Claude: <span className="text-fg">“put <b>{c.name}</b> at 12 s in my reel with …”</span></div>
            </div>
          ) : <div className="mt-4"><Code path={c.path} lang="markup" /></div>}
        </div>
      </div>
    </Scroll>
  );
}

export default function Library() {
  const ix = useIndex();
  const [sel, setSel] = useParam("component", "");
  const [f] = useParam<F>("filter", "all");
  const [q, setQ] = useState("");
  const list = useMemo(() => (ix?.components || []).filter((c) => (f === "all" || (f === "reel" ? c.family === "reel" : c.group === f)) && (!q || (c.name + c.description).toLowerCase().includes(q.toLowerCase()))), [ix, f, q]);
  if (!ix) return null;
  const c = sel ? ix.components.find((x) => x.name === sel) : null;
  if (c) return <Detail c={c} ix={ix} back={() => setSel("")} />;
  if (f === "videos") return <InVideos ix={ix} q={q} setQ={setQ} />;
  return (
    <Scroll>
      <Header title="Component library" sub="Every motion graphic the videos are built from, playing live on its own defaults. Hover to play, open one to scrub it and copy the line that puts it in a video.">
        <label className="flex items-center gap-2 h-9 px-3 rounded-full bg-sunken border border-line focus-within:border-line-strong"><Search size={15} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name or purpose" className="bg-transparent outline-none text-[14px] w-52" /></label>
      </Header>
      {(f === "all" || f === "reel") && list.some((c) => c.family === "reel") && <H2>Reel · 1080×1920</H2>}
      <Grid min={150}>{list.filter((c) => c.family === "reel").map((c) => <Card key={c.name} c={c} onOpen={() => setSel(c.name)} />)}</Grid>
      {list.some((c) => c.family === "longform") && <H2 right={ix.catalogue && <a href={fsUrl(ix.catalogue)} target="_blank" className="text-[13px] text-muted hover:text-fg underline">catalogue.jpg</a>}>Long-form · 1920×1080</H2>}
      <Grid min={260}>{list.filter((c) => c.family === "longform").map((c) => <Card key={c.name} c={c} onOpen={() => setSel(c.name)} />)}</Grid>
    </Scroll>
  );
}

/** One composition of a video: its own text and timing, playing on hover. */
function VersionCard({ slug, x, horizontal }: { slug: string; x: Composition; horizontal: boolean }) {
  const open = useOS((s) => s.open);
  const [w, h] = horizontal ? [1920, 1080] : [1080, 1920];
  return (
    <div className="rounded-lg overflow-hidden border border-line bg-surface hover:border-line-strong transition-colors duration-150">
      <button onClick={() => open("edit", { project: slug })} className="block w-full" title={`Open ${slug} in Edit`}>
        <WhenVisible className="relative bg-monitor" style={{ aspectRatio: `${w}/${h}` }}><LiveThumb src={liveCompUrl(slug, x.name)} w={w} h={h} at="mid" /></WhenVisible>
      </button>
      <div className="px-2 py-1.5 flex items-center gap-1">
        <div className="min-w-0 flex-1"><div className="text-[12px] font-semibold truncate">{x.id}</div><div className="text-[11px] text-muted truncate">{x.use || "not from the library"}{x.start != null ? ` · ${Math.floor(x.start / 60)}:${(x.start % 60).toFixed(1).padStart(4, "0")}` : ""}</div></div>
        <CopyBtn text={`${slug}/${x.id}`} label="" small />
      </div>
    </div>
  );
}

/** Every composition of every video, grouped by video, with the library component it is built from. */
function InVideos({ ix, q, setQ }: { ix: Index; q: string; setQ: (s: string) => void }) {
  const projects = ix.projects.filter((p) => p.compositions.some((x) => x.inBuild));
  const total = projects.reduce((s, p) => s + p.compositions.filter((x) => x.inBuild).length, 0);
  const custom = projects.flatMap((p) => p.compositions.filter((x) => x.inBuild && !x.use));
  const match = (x: Composition) => !q || (x.id + " " + (x.use || "")).toLowerCase().includes(q.toLowerCase());
  return (
    <Scroll>
      <Header title="In videos" sub={`${total} compositions across ${projects.length} videos. Each is a library component with that video's own text, numbers and timing; ${custom.length ? `${custom.length} are not from the library yet.` : "all of them come from the library."}`}>
        <label className="flex items-center gap-2 h-9 px-3 rounded-full bg-sunken border border-line focus-within:border-line-strong"><Search size={15} className="text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name or component" className="bg-transparent outline-none text-[14px] w-52" /></label>
      </Header>
      {projects.map((p) => {
        const items = p.compositions.filter((x) => x.inBuild && match(x));
        if (!items.length) return null;
        const uses = new Set(items.map((x) => x.use)).size;
        return <section key={p.name}>
          <H2 right={<span className="text-[12.5px] text-muted">{items.length} compositions from {uses} components</span>}>{p.title}</H2>
          <Grid min={p.format === "horizontal" ? 220 : 120}>{items.map((x) => <VersionCard key={x.path} slug={p.name} x={x} horizontal={p.format === "horizontal"} />)}</Grid>
        </section>;
      })}
    </Scroll>
  );
}
