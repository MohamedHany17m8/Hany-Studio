// Projects: every video in video-projects/ — its renders (play, compare two versions side by side), its compositions
// rendered live, snapshots, assets, brief, beat plan and data. A long video's clips are one folder (?project=clips:<long>),
// numbered 1..n; each clip opens as its own video with a bar to step through the folder.
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Columns2, Folder, Scissors } from "lucide-react";
import { ago, bytes, liveCompUrl, useIndex, fsUrl, clipFolders, clipOf, CLIP_FOLDER, type ClipFolder, type Project } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { Button, Code, CopyBtn, Empty, FileTile, Grid, H2, Header, HoverVideo, Markdown, Pill, Scroll, SelRow, Tabs, Video, WhenVisible, cx } from "../ui/kit";
import { LiveStage, LiveThumb } from "../ui/live";

type T = "renders" | "compositions" | "snapshots" | "assets" | "brief" | "beats" | "data";

// the YouTube Shorts post text (video-projects/<slug>/post.json, written by Claude with the reel): copy and paste when uploading
function PostPanel({ p }: { p: Project }) {
  const y = p.post?.youtube;
  if (!y) return null;
  const fill = (t: string) => t.split("{full}").join(p.fullVideoUrl || "‹رابط الفيديو الكامل›");
  const title = fill(y.title), desc = fill(y.description), tags = (y.tags || []).join(", "), pinned = p.post?.pinned ? fill(p.post.pinned) : null;
  const n = [...title].length;
  const block = (label: string, text: string, copyLabel: string, extra?: React.ReactNode) => (
    <div className="mt-3 first:mt-0">
      <div className="flex items-center gap-2 mb-1"><span className="text-[12px] font-semibold text-muted">{label}</span>{extra}<span className="flex-1" /><CopyBtn text={text} label={copyLabel} small /></div>
      <div className="rounded-lg bg-sunken border border-line px-3 py-2 text-[13.5px] leading-relaxed whitespace-pre-wrap break-words" style={{ unicodeBidi: "plaintext" }}>{text}</div>
    </div>
  );
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 mb-5">
      <div className="flex items-baseline gap-2 mb-3"><span className="font-semibold text-[15px]">YouTube Shorts</span><span className="text-[12px] text-muted">copy each part when you upload</span></div>
      {!p.fullVideoUrl && <p className="text-[12.5px] text-warn mb-3">The full video's link isn't set yet. Tell Claude its YouTube link and it replaces ‹رابط الفيديو الكامل› in every clip.</p>}
      {block("Title", title, "Copy title", <span className={cx("text-[11.5px] font-mono", n > 100 ? "text-tally" : "text-faint")}>{n}/100</span>)}
      {block("Description", desc, "Copy description")}
      {tags && block("Tags", tags, "Copy tags")}
      {pinned && block("Pinned comment", pinned, "Copy comment")}
    </div>
  );
}

function Renders({ p }: { p: Project }) {
  const [a, setA] = useState(p.renders[0]?.path);
  const [b, setB] = useState<string | null>(null);
  useEffect(() => { setA(p.renders[0]?.path); setB(null); }, [p.name]);
  if (!p.renders.length) return <><PostPanel p={p} /><Empty>No renders yet. Ask Claude to render this video and it appears here.</Empty></>;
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
        <PostPanel p={p} />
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

// a long video's clips: one card per clip, numbered in order, each opening the clip's own page (renders, compositions…)
function ClipFolderView({ f }: { f: ClipFolder }) {
  const go = useOS((s) => s.go);
  const rendered = f.clips.filter((c) => c.renders.length).length, posts = f.clips.filter((c) => c.post?.youtube).length;
  return (
    <Scroll>
      <Header title={<span className="flex items-center gap-3"><Folder size={26} className="text-brand shrink-0" fill="currentColor" fillOpacity={0.2} />Clips of {f.title}</span>}
        sub={<span>{f.clips.length} reels cut from video-projects/{f.parent} · {rendered} rendered · {posts} with YouTube Shorts text</span>}>
        <Button onClick={() => go("projects", { project: f.parent })}>Open the long video</Button>
        <Button variant="primary" icon={<Scissors size={15} />} onClick={() => go("clips", { project: f.parent })}>Review in Clips</Button>
      </Header>
      <div className="mt-6"><Grid min={150}>
        {f.clips.map((c) => {
          const k = clipOf(c)!, r = c.renders[0], snap = c.snapshots.find((x) => x.name.startsWith("frame")) || c.snapshots[0];
          return (
            <button key={c.name} onClick={() => go("projects", { project: c.name })} className="group text-left rounded-xl border border-line bg-surface overflow-hidden transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-[var(--shadow-lift)] flex flex-col">
              <div className="relative aspect-[9/16] bg-monitor">
                {r ? <HoverVideo src={r.path} className="w-full h-full object-cover" /> : snap ? <img src={fsUrl(snap.path)} loading="lazy" alt="" className="w-full h-full object-cover" /> : null}
                <span className="absolute top-2 left-2 min-w-7 h-7 px-1.5 rounded-lg bg-brand text-white font-semibold text-[14px] grid place-items-center tabular shadow-[var(--shadow-card)]">{k.n}</span>
                {!r && <span className="absolute bottom-2 left-2 right-2 text-center text-[11.5px] font-medium text-white/90 bg-black/50 rounded-md py-1">Not rendered yet</span>}
              </div>
              <div className="px-3 py-2.5 flex-1 flex flex-col gap-1 min-w-0">
                <div className="text-[13.5px] font-semibold leading-snug line-clamp-2 group-hover:text-brand-deep">{k.hook}</div>
                <div dir="auto" className="text-[12px] text-muted leading-snug line-clamp-2 text-start">{c.post?.youtube?.title || c.title}</div>
                <div className="mt-auto pt-1 text-[11px] font-mono text-faint">{k.id}{r ? ` · ${bytes(r.size)} · ${ago(r.mtime)}` : " · built"}</div>
              </div>
            </button>
          );
        })}
      </Grid></div>
    </Scroll>
  );
}

// on a clip's page: back to its folder, and the previous / next clip
function ClipBar({ p, f }: { p: Project; f: ClipFolder }) {
  const go = useOS((s) => s.go);
  const i = f.clips.findIndex((c) => c.name === p.name), prev = f.clips[i - 1], next = f.clips[i + 1];
  const step = (c: Project | undefined, label: string, Icon: any, right?: boolean) => (
    <button disabled={!c} onClick={() => c && go("projects", { project: c.name })} title={c ? `${clipOf(c)!.n} · ${clipOf(c)!.hook}` : undefined}
      className="h-8 px-2.5 rounded-lg border border-line bg-surface text-[12.5px] font-medium flex items-center gap-1 hover:bg-sunken disabled:opacity-40 disabled:hover:bg-surface">
      {!right && <Icon size={14} />}{label}{right && <Icon size={14} />}
    </button>
  );
  return (
    <div className="mb-4 flex items-center gap-2 flex-wrap">
      <button onClick={() => go("projects", { project: CLIP_FOLDER + f.parent })} className="h-8 px-2.5 rounded-lg hover:bg-sunken text-[13px] text-muted hover:text-fg flex items-center gap-1.5 min-w-0">
        <Folder size={14} className="text-brand shrink-0" fill="currentColor" fillOpacity={0.2} /><span className="truncate">Clips of {f.title}</span>
      </button>
      <span className="text-[13px] font-semibold tabular">Clip {i + 1} of {f.clips.length}</span>
      <span className="flex-1" />
      {step(prev, "Previous", ChevronLeft)}{step(next, "Next", ChevronRight, true)}
    </div>
  );
}

export default function Projects() {
  const ix = useIndex();
  const open = useOS((s) => s.open);
  const [sel] = useParam("project", "apinex-reel");
  const [tab, setTab] = useParam<T>("tab", "renders");
  if (!ix) return null;
  const folders = clipFolders(ix);
  const folder = sel.startsWith(CLIP_FOLDER) ? folders.find((f) => CLIP_FOLDER + f.parent === sel) : null;
  if (folder) return <ClipFolderView f={folder} />;
  const p = ix.projects.find((x) => x.name === sel) || ix.projects[0];
  if (!p) return <Scroll><Empty>No video projects yet.</Empty></Scroll>;
  const used = ix.components.filter((c) => p.components.includes(c.name));
  const inFolder = clipOf(p) ? folders.find((f) => f.clips.includes(p)) : null;
  return (
    <>
      <Scroll>
        {inFolder && <ClipBar p={p} f={inFolder} />}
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
