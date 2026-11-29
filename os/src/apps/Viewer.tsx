// Viewer: one file, shown the way it should be seen — video plays, audio as a waveform, images pixel-sharp when small,
// markdown rendered, code highlighted, fonts as a specimen, components and compositions live.
import { useState } from "react";
import { FolderOpen } from "lucide-react";
import { fsUrl, kindOf, liveCompUrl, useIndex } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { Code, CopyBtn, Markdown, Scroll, Wave, cx } from "../ui/kit";
import { LiveStage } from "../ui/live";

export default function Viewer() {
  const [p] = useParam("path", "");
  const open = useOS((s) => s.open);
  const [raw, setRaw] = useState(false);
  const ix = useIndex();
  const k = kindOf(p);
  const comp = p.match(/^video-projects\/([^/]+)\/compositions\/([^/]+\.html)$/);
  return (
    <Scroll className="flex flex-col">
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="font-mono text-[13px] text-muted flex-1 truncate">{p}</span>
        {(k === "md" || comp) && <button onClick={() => setRaw(!raw)} className="h-8 px-3 rounded-lg border border-line bg-surface text-[13px] font-medium">{raw ? "Show rendered" : "Show source"}</button>}
        <button onClick={() => open("files", { path: p.split("/").slice(0, -1).join("/") }, "Files")} className="h-8 px-3 rounded-lg border border-line bg-surface hover:bg-sunken text-[13px] font-medium flex items-center gap-1.5"><FolderOpen size={14} />Folder</button>
        <a href={fsUrl(p)} target="_blank" className="h-8 px-3 rounded-lg border border-line bg-surface hover:bg-sunken text-[13px] font-medium grid place-items-center">Open raw</a>
        <CopyBtn text={p} label="Copy path" small />
      </div>
      <div className="flex-1 min-h-0">
        {k === "video" && <video src={fsUrl(p)} controls autoPlay className="max-w-full max-h-[calc(100%-8px)] mx-auto rounded-xl border border-line bg-monitor" />}
        {k === "audio" && <div className="max-w-[900px] rounded-2xl border border-line p-6 bg-surface"><Wave path={p} height={120} /></div>}
        {k === "image" && <div className="checker rounded-xl p-4 grid place-items-center min-h-[300px]"><img src={fsUrl(p)} className={cx("max-w-full", (p.endsWith(".png") || p.endsWith(".gif")) && "pixelated min-w-[240px]")} /></div>}
        {k === "md" && (raw ? <Code path={p} lang="markdown" /> : <Markdown path={p} />)}
        {comp && !raw ? <LiveStage src={liveCompUrl(comp[1], comp[2])} {...(ix?.projects.find((x) => x.name === comp[1])?.format === "horizontal" ? { w: 1920, h: 1080 } : { w: 1080, h: 1920 })} maxH={560} /> : (k === "code" || k === "json") && <Code path={p} />}
        {k === "font" && <div style={{ fontFamily: "Malinton" }} className="space-y-3"><div className="text-[72px] font-semibold leading-none">Aa Bb 0123</div><div className="text-[28px]">The quick brown fox jumps over the lazy dog</div></div>}
        {k === "other" && <div className="text-muted">This kind of file has no preview. Use Open raw or Folder.</div>}
      </div>
    </Scroll>
  );
}
