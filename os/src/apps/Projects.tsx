// Projects: every video in video-projects/ — its renders (play, compare two versions side by side), its compositions
// rendered live, snapshots, assets, brief, beat plan and data.
import { useEffect, useState } from "react";
import { Columns2, Scissors } from "lucide-react";
import { ago, bytes, liveCompUrl, useIndex, fsUrl, type Project } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { Button, Code, CopyBtn, Empty, FileTile, Grid, H2, Header, Markdown, Pill, Scroll, SelRow, Tabs, Video, WhenVisible, cx } from "../ui/kit";
import { LiveStage, LiveThumb } from "../ui/live";

type T = "renders" | "compositions" | "snapshots" | "assets" | "brief" | "beats" | "data";

function Renders({ p }: { p: Project }) {
  const [a, setA] = useState(p.renders[0]?.path);
  const [b, setB] = useState<string | null>(null);
  useEffect(() => { setA(p.renders[0]?.path); setB(null); }, [p.name]);
  if (!p.renders.length) return <Empty>No renders yet. Ask Claude to render this video and it appears here.</Empty>;
  const vertical = p.format === "vertical";
  const frame = vertical ? "h-[min(64vh,620px)] max-w-full aspect-[9/16]" : "w-full aspect-video";
  return (
    <div className={cx("grid gap-5", vertical ? "min-[900px]:grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-1")}>
      <div className={cx("flex gap-4", !vertical && b && "grid grid-cols-2")}>
        <div className="flex flex-col gap-2 min-w-0">
          <Video key={a} src={a!} className={cx(frame, "rounded-2xl border border-line")} />
          {b && <div className="text-[12px] font-mono text-muted truncate">{a!.split("/").pop()}</div>}
        </div>
        {b && <div className="flex flex-col gap-2 min-w-0"><Video key={b} src={b} className={cx(frame, "rounded-xl border-2 border-brand")} /><div className="text-[12px] font-mono text-brand truncate">{b.split("/").pop()}</div></div>}
      </div>
      <div className="min-w-0">
        <div className="text-[13px] text-muted mb-2">Versions, newest first. Click to play; the split button compares it with the one playing.</div>
        <div className="space-y-1">
          {p.renders.map((r) => (
            <div key={r.path} className="flex items-center gap-2">
              <div className="flex-1 min-w-0"><SelRow active={r.path === a} onClick={() => setA(r.path)} sub={`${bytes(r.size)} · ${ago(r.mtime)}`}>{r.name}</SelRow></div>
              <button title="Compare side by side" onClick={() => setB(b === r.path ? null : r.path)} className={cx("w-9 h-9 rounded-full grid place-items-center border shrink-0", b === r.path ? "bg-brand text-white border-brand" : "border-line hover:border-line-strong")}><Columns2 size={15} /></button>
            </div>
          ))}
        </div>
        {p.renderImages.length > 0 && <><H2>Render checks</H2><Grid min={150}>{p.renderImages.map((f) => <FileTile key={f.path} f={f} />)}</Grid></>}
      </div>
    </div>
  );
}

function Compositions({ p }: { p: Project }) {
  const [sel, setSel] = useState<string | null>(null);
  const [w, h] = p.format === "horizontal" ? [1920, 1080] : [1080, 1920];
  const list = p.compositions;
  if (!list.length) return <Empty>No compositions. They are written by reel:build from beats.js.</Empty>;
  const cur = list.find((c) => c.name === sel);
  return (
    <div>
      {cur && (
        <div className="mb-6 rounded-2xl border border-line p-4">
          <div className="flex items-center gap-3 mb-3 flex-wrap"><span className="font-semibold text-[17px]">{cur.id}</span>{cur.use && <span className="text-[13px] text-muted">built from <b className="text-fg font-medium">{cur.use}</b></span>}<span className="flex-1" /><CopyBtn text={cur.id} label="Copy name" small /><CopyBtn text={cur.path} label="Copy path" small /><button onClick={() => setSel(null)} className="text-[13px] text-muted hover:text-fg">Close</button></div>
          <LiveStage key={cur.path} src={liveCompUrl(p.name, cur.name)} w={w} h={h} maxH={520} />
        </div>
      )}
      <div className="text-[13px] text-muted mb-3">{list.filter((c) => c.inBuild).length} compositions in this build, in time order. Each plays on its own clock from 0: hover to play (it loops), click to open the player. Copy a name to ask Claude for it in another video.</div>
      <Grid min={p.format === "horizontal" ? 260 : 150}>
        {list.map((c) => (
          <div key={c.path} className={cx("rounded-xl overflow-hidden border bg-surface transition-colors duration-150 flex flex-col", sel === c.name ? "border-brand" : "border-line hover:border-line-strong", !c.inBuild && "opacity-60")}>
            <button onClick={() => setSel(c.name)} className="block text-left">
              <WhenVisible className="relative bg-monitor" style={{ aspectRatio: `${w}/${h}` }}><LiveThumb src={liveCompUrl(p.name, c.name)} w={w} h={h} at="mid" label={`${c.id} · ${c.use || "custom"}`} /></WhenVisible>
            </button>
            <div className="px-2.5 py-2 flex items-center gap-1.5 min-w-0">
              <button onClick={() => setSel(c.name)} className="min-w-0 flex-1 text-left">
                <div className="text-[12.5px] font-semibold truncate">{c.id}</div>
                <div className="text-[11.5px] text-muted truncate">{c.inBuild ? `${c.use || "custom"} · ${c.start != null ? `${Math.floor(c.start / 60)}:${(c.start % 60).toFixed(1).padStart(4, "0")}` : ""}` : "not in the build (old file)"}</div>
              </button>
              <CopyBtn text={c.id} label="" small />
            </div>
          </div>
        ))}
      </Grid>
    </div>
  );
}

export default function Projects() {
  const ix = useIndex();
  const open = useOS((s) => s.open);
  const [sel] = useParam("project", "apinex-reel");
  const [tab, setTab] = useParam<T>("tab", "renders");
  if (!ix) return null;
  const p = ix.projects.find((x) => x.name === sel) || ix.projects[0];
  if (!p) return <Scroll><Empty>No video projects yet.</Empty></Scroll>;
  const used = ix.components.filter((c) => p.components.includes(c.name));
  return (
    <>
      <Scroll>
        <Header title={p.title} sub={<span>video-projects/{p.name} · {bytes(p.size)} on disk{p.name === "apinex-reel" && <> · <span className="text-brand font-medium">the house standard every reel is measured against</span></>}</span>}>
          <Pill tone={p.format === "vertical" ? "reel" : "lf"}>{p.format === "vertical" ? "1080×1920" : "1920×1080"}</Pill>
          {p.compositions.length > 0 && <Button variant="primary" icon={<Scissors size={15} />} onClick={() => open("edit", { project: p.name })}>Open in Edit</Button>}
          <CopyBtn text={p.name} />
        </Header>
        {used.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 items-center">
            <span className="text-[13px] text-muted mr-1">Built from</span>
            {used.map((c) => <button key={c.name} onClick={() => open("library", { component: c.name }, "Library")} className="h-7 px-2.5 rounded-full text-[12px] font-medium border border-line hover:bg-brand hover:text-fg transition-colors duration-150">{c.name}</button>)}
          </div>
        )}
        <div className="mt-5">
          <Tabs value={tab} onChange={setTab} tabs={[
            { id: "renders", label: "Renders", count: p.renders.length }, { id: "compositions", label: "Compositions", count: p.compositions.length },
            { id: "snapshots", label: "Snapshots", count: p.snapshots.length }, { id: "assets", label: "Assets", count: p.assets.length },
            { id: "brief", label: "Brief" }, { id: "beats", label: "Beat plan" }, { id: "data", label: "Data", count: p.data.length },
          ]} />
        </div>
        <div className="mt-5">
          {tab === "renders" && <Renders p={p} />}
          {tab === "compositions" && <Compositions p={p} />}
          {tab === "snapshots" && (p.snapshots.length ? <Grid min={p.format === "horizontal" ? 300 : 170}>{p.snapshots.map((f) => (
            <button key={f.path} onClick={() => open("viewer", { path: f.path }, f.name)} className="rounded-xl overflow-hidden border border-line hover:border-line-strong bg-monitor text-left">
              <img src={fsUrl(f.path)} loading="lazy" className="w-full" /><div className="px-2.5 py-1.5 text-[12px] font-mono text-muted truncate">{f.name}</div>
            </button>))}</Grid> : <Empty>No snapshots.</Empty>)}
          {tab === "assets" && <Grid min={190}>{p.assets.map((f) => <FileTile key={f.path} f={f} />)}</Grid>}
          {tab === "brief" && (p.brief ? <Markdown path={p.brief} /> : <Empty>No brief.</Empty>)}
          {tab === "beats" && <Code path={`video-projects/${p.name}/beats.js`} />}
          {tab === "data" && <Grid min={190}>{p.data.map((f) => <FileTile key={f.path} f={f} />)}</Grid>}
        </div>
      </Scroll>
    </>
  );
}
