// Assets: everything that can go into a video, so the right name is in front of you when you ask Claude for a change.
//   This video    its own compositions in time order (click: jump there), each with the library component it is built from
//   Library       the reusable components (live), Other videos: every composition of the other videos, by video
//   Sounds, Music, Logos, Captures, Character
// View and copy only. layout "list" = the side panel, "grid" = full width (focus mode).
import { memo, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { fsUrl, liveCompUrl, liveUrl, type Composition, type Index } from "../lib/api";
import { CopyBtn, HoverVideo, Wave, WhenVisible, cx } from "../ui/kit";
import { LiveThumb } from "../ui/live";
import { tc } from "./util";

type Tab = "video" | "library" | "others" | "sounds" | "music" | "logos" | "captures" | "character";

function Thumb({ src, w, h, at, size, label }: { src: string; w: number; h: number; at: number | "mid"; size: "s" | "l"; label?: string }) {
  const v = h > w;
  const cls = size === "l" ? (v ? "w-full aspect-[9/16]" : "w-full aspect-video") : v ? "w-[34px] h-[60px]" : "w-[88px] h-[50px]";
  return <WhenVisible className={cx("relative shrink-0 rounded overflow-hidden bg-monitor", cls)}><LiveThumb src={src} w={w} h={h} at={at} label={label} /></WhenVisible>;
}

export const Assets = memo(function Assets({ ix, slug, horizontal, layout = "list", onPick }: { ix: Index; slug: string; horizontal: boolean; layout?: "list" | "grid"; onPick?: (c: Composition) => void }) {
  const [tab, setTab] = useState<Tab>("video");
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const grid = layout === "grid";
  const match = (s: string) => !q || s.toLowerCase().includes(q.toLowerCase());
  const project = ix.projects.find((p) => p.name === slug);
  const [W, H] = horizontal ? [1920, 1080] : [1080, 1920];
  const mine = (project?.compositions || []).filter((c) => c.inBuild && match(c.id + " " + (c.use || "")));
  const comps = useMemo(() => ix.components.filter((c) => (all || (horizontal ? c.family === "longform" : c.family === "reel")) && match(c.name + " " + c.summary)), [ix, all, q, horizontal]);
  const others = ix.projects.filter((p) => p.name !== slug && p.compositions.some((c) => c.inBuild));
  const gifs = ix.character.groups.flatMap((g) => g.files).filter((f) => f.name.endsWith(".gif"));
  const tabs: { id: Tab; label: string; n?: number }[] = [
    { id: "video", label: "This video", n: project?.compositions.filter((c) => c.inBuild).length }, { id: "library", label: "Library", n: ix.components.length },
    { id: "others", label: "Other videos" }, { id: "sounds", label: "Sounds" }, { id: "music", label: "Music" }, { id: "logos", label: "Logos" }, { id: "captures", label: "Captures" }, { id: "character", label: "Character" },
  ];
  const wrap = grid ? "grid gap-2.5" : "space-y-0.5";
  const gridStyle = (min: number) => (grid ? { gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))` } : undefined);
  const card = (key: string, thumb: React.ReactNode, title: string, sub: React.ReactNode, copyText: string, onClick?: () => void) => grid ? (
    <div key={key} className="rounded-lg overflow-hidden bg-sunken/60 hover:bg-sunken flex flex-col">
      <button onClick={onClick} className="block text-left">{thumb}</button>
      <div className="flex items-start gap-1 p-1.5"><button onClick={onClick} className="min-w-0 flex-1 text-left"><div className="text-[12px] font-semibold truncate">{title}</div><div className="text-[11px] text-muted truncate">{sub}</div></button><CopyBtn text={copyText} label="" small /></div>
    </div>
  ) : (
    <li key={key} className="flex gap-2 items-center p-1 rounded-md hover:bg-sunken/70">
      <button onClick={onClick} className="shrink-0">{thumb}</button>
      <button onClick={onClick} className="min-w-0 flex-1 text-left"><div className="text-[12.5px] font-semibold truncate">{title}</div><div className="text-[11px] text-muted line-clamp-2 leading-snug">{sub}</div></button>
      <CopyBtn text={copyText} label="" small />
    </li>
  );
  // a function, not a component: a component made inside render would remount every live thumbnail on each render
  const list = (min: number, children: React.ReactNode) => grid ? <div className={wrap} style={gridStyle(min)}>{children}</div> : <ul className={wrap}>{children}</ul>;
  const compMin = horizontal ? 200 : 110;

  return (
    <div className="flex flex-col min-h-0 h-full">
      <div className="flex gap-2 items-center shrink-0">
        <div className="flex gap-0.5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] min-w-0 flex-1">
          {tabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={cx("shrink-0 h-7 px-2 rounded-md text-[12px] whitespace-nowrap", tab === t.id ? "bg-sunken font-semibold text-fg" : "text-muted hover:text-fg")}>{t.label}{t.n != null && <span className="ml-1 font-mono text-[10.5px] text-faint">{t.n}</span>}</button>)}
        </div>
        {grid && <label className="w-[220px] flex items-center gap-1.5 h-7 px-2 rounded-md bg-sunken"><Search size={13} className="text-faint" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter" className="bg-transparent outline-none text-[12.5px] flex-1 min-w-0" aria-label="Filter assets" /></label>}
      </div>
      {!grid && <div className="flex gap-1.5 items-center my-2 shrink-0">
        <label className="flex-1 flex items-center gap-1.5 h-7 px-2 rounded-md bg-sunken"><Search size={13} className="text-faint" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter" className="bg-transparent outline-none text-[12.5px] flex-1 min-w-0" aria-label="Filter assets" /></label>
        {tab === "library" && <button onClick={() => setAll(!all)} className="h-7 px-2 rounded-md text-[12px] text-muted hover:text-fg bg-sunken" title="Show the other format's components too">{all ? "All" : horizontal ? "Long-form" : "Reel"}</button>}
      </div>}
      <div className={cx("overflow-y-auto min-h-0 flex-1 -mx-1 px-1", grid && "mt-2")}>
        {tab === "video" && <>
          <p className="text-[11px] text-faint mb-1.5">{mine.length} compositions in this build, in time order. Click one to jump to it. Each is a library component with this video's settings.</p>
          {list(compMin, <>{mine.map((c) => card(c.path, <Thumb src={liveCompUrl(slug, c.name)} w={W} h={H} at="mid" size={grid ? "l" : "s"} label={`${c.id} · ${c.use || "custom"}`} />, c.id,
            <>{c.use ? <span>{c.use}</span> : <span className="text-tally">not from the library</span>} · {tc(c.start)}{c.track != null ? ` · track ${c.track}` : ""}</>, c.id, () => onPick?.(c)))}</>)}
        </>}

        {tab === "library" && list(horizontal ? 200 : 110, <>{comps.map((c) => card(c.name, <Thumb src={liveUrl(c.name)} w={c.w} h={c.h} at={Math.min(c.duration * 0.6, 3.5)} size={grid ? "l" : "s"} label={c.name} />, c.name, c.summary, c.name))}
          {!comps.length && <p className="text-[12.5px] text-muted p-2">No component matches “{q}”.</p>}</>)}

        {tab === "others" && others.map((p) => {
          const items = p.compositions.filter((c) => c.inBuild && match(c.id + " " + (c.use || "")));
          if (!items.length) return null;
          const [w, h] = p.format === "horizontal" ? [1920, 1080] : [1080, 1920];
          return <section key={p.name} className="mb-3">
            <h3 className="text-[12px] font-semibold text-muted mb-1 sticky top-0 bg-surface py-0.5 z-10">{p.title} <span className="font-mono text-faint">{items.length}</span></h3>
            {list(p.format === "horizontal" ? 200 : 110, <>{items.map((c) => card(p.name + c.path, <Thumb src={liveCompUrl(p.name, c.name)} w={w} h={h} at="mid" size={grid ? "l" : "s"} label={`${p.name}/${c.id} · ${c.use || "custom"}`} />, c.id, <>{c.use || "custom"} · {tc(c.start)}</>, `${p.name}/${c.id}`))}</>)}
          </section>;
        })}

        {tab === "sounds" && <div className={grid ? "grid gap-2" : "space-y-1.5"} style={gridStyle(220)}>{ix.sound.sfx.filter((f) => match(f.name)).map((f) => (
          <div key={f.path} className="p-2 rounded-md bg-sunken/60">
            <div className="flex items-center gap-2 mb-1"><span className="text-[12.5px] font-semibold flex-1">{f.name.replace(/\.\w+$/, "")}</span><CopyBtn text={f.name.replace(/\.\w+$/, "")} label="" small /></div>
            <Wave path={f.path} height={24} compact />
          </div>))}</div>}

        {tab === "music" && <div className={grid ? "grid gap-2" : "space-y-1.5"} style={gridStyle(320)}>{ix.sound.music.filter((f) => match(f.name)).map((f) => (
          <div key={f.path} className="p-2 rounded-md bg-sunken/60">
            <div className="flex items-center gap-2 mb-1"><span className="text-[12.5px] font-semibold flex-1 truncate">{f.name}</span><CopyBtn text={f.name} label="" small /></div>
            <Wave path={f.path} height={30} compact />
          </div>))}</div>}

        {tab === "logos" && <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${grid ? 120 : 84}px, 1fr))` }}>{ix.logos.filter((l) => match(l.name)).map((l) => { const n = l.name.replace(".svg", ""); return (
          <div key={l.path} className="rounded-md overflow-hidden bg-sunken/60">
            <div className="aspect-[4/3] bg-[#111013] grid place-items-center p-2"><img src={fsUrl(l.path)} alt={n} className="max-w-[70%] max-h-[70%]" /></div>
            <div className="flex items-center gap-1 p-1"><span className="text-[11.5px] font-medium truncate flex-1">{n}</span><CopyBtn text={`logo:${n}`} label="" small /></div>
          </div>); })}</div>}

        {tab === "captures" && list(220, <>{ix.captures.filter((c) => c.video && match(c.name + (c.meta?.requestedUrl || ""))).map((c) =>
          card(c.name, <div className={cx("shrink-0 rounded overflow-hidden bg-monitor", grid ? "w-full aspect-video" : "w-[88px] h-[50px]")}><HoverVideo src={c.video!} poster={c.poster} className="w-full h-full object-cover" /></div>,
            c.name, c.meta?.requestedUrl?.replace(/^https?:\/\//, ""), c.name))}</>)}

        {tab === "character" && <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${grid ? 120 : 84}px, 1fr))` }}>{gifs.filter((f) => match(f.name)).map((f) => { const n = f.name.replace(".gif", ""); return (
          <div key={f.path} className="rounded-md overflow-hidden bg-sunken/60">
            <div className="aspect-square checker"><img src={fsUrl(f.path)} alt={n} className="pixelated w-full h-full object-contain" /></div>
            <div className="flex items-center gap-1 p-1"><span className="text-[11.5px] font-medium truncate flex-1">{n.replace(/-/g, " ")}</span><CopyBtn text={n} label="" small /></div>
          </div>); })}</div>}
      </div>
    </div>
  );
});
