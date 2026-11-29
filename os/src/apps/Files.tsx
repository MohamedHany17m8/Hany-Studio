// Files: every folder of the project, with pictures instead of names wherever a file can be shown.
import { useEffect, useState } from "react";
import { ChevronRight, Folder } from "lucide-react";
import { bytes, type FileEntry } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { FileTile, Grid, Scroll } from "../ui/kit";

const ROOTS = ["brand", "library", "video-projects", "references", "captures", "scripts", ".claude/skills"];

export default function Files() {
  const [dir, setDir] = useParam("path", "");
  const [items, setItems] = useState<FileEntry[] | null>(null);
  const open = useOS((s) => s.open);
  useEffect(() => { setItems(null); fetch("/api/dir?path=" + encodeURIComponent(dir || ".")).then((r) => r.json()).then(setItems).catch(() => setItems([])); }, [dir]);
  const parts = dir ? dir.split("/") : [];
  const dirs = (items || []).filter((f) => f.kind === "dir"), files = (items || []).filter((f) => f.kind !== "dir");
  return (
    <Scroll>
      <div className="flex items-center gap-1 flex-wrap text-[15px] font-medium">
        <button onClick={() => setDir("")} className="hover:text-brand">Project</button>
        {parts.map((p, i) => <span key={i} className="flex items-center gap-1"><ChevronRight size={15} className="text-faint" /><button onClick={() => setDir(parts.slice(0, i + 1).join("/"))} className="hover:text-brand">{p}</button></span>)}
      </div>
      {!dir && <div className="flex gap-2 flex-wrap mt-4">{ROOTS.map((r) => <button key={r} onClick={() => setDir(r)} className="h-9 px-3.5 rounded-lg border border-line bg-surface hover:bg-sunken text-[13px] font-medium">{r}</button>)}</div>}
      {items == null ? <div className="text-muted mt-6">Reading…</div> : <>
        {dirs.length > 0 && <div className="mt-5 grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
          {dirs.map((d) => <button key={d.path} onClick={() => setDir(d.path)} className="flex items-center gap-3 h-12 px-3 rounded-xl bg-surface border border-line hover:border-line-strong text-left"><Folder size={20} className="text-brand shrink-0" fill="currentColor" fillOpacity={0.2} /><span className="font-medium text-[14px] truncate">{d.name}</span></button>)}
        </div>}
        {files.length > 0 && <div className="mt-5"><div className="text-[12px] text-muted mb-2">{files.length} files · {bytes(files.reduce((s, f) => s + f.size, 0))}</div><Grid min={190}>{files.slice(0, 400).map((f) => <FileTile key={f.path} f={f} onOpen={() => open("viewer", { path: f.path }, f.name)} />)}</Grid></div>}
        {!dirs.length && !files.length && <div className="text-muted mt-6">This folder is empty.</div>}
      </>}
    </Scroll>
  );
}
