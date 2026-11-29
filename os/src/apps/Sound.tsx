// Sound: the approved sound effects as a pad board (click or press 1-9), music beds and the voice studies with waveforms,
// and the sfx map that says when each one plays.
import { useEffect, useRef, useState } from "react";
import { useIndex, fsUrl, type FileEntry } from "../lib/api";
import { useOS } from "../lib/store";
import { CopyBtn, H2, Header, Markdown, Scroll, Wave, cx } from "../ui/kit";

function Pad({ f, n, hot }: { f: FileEntry; n: number; hot: boolean }) {
  const a = useRef<HTMLAudioElement>(null);
  const [k, setK] = useState(0);
  const hit = () => { if (!a.current) return; a.current.currentTime = 0; a.current.play().catch(() => {}); setK((x) => x + 1); };
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === String(n) && !(e.target as HTMLElement).closest("input,textarea")) hit(); };
    window.addEventListener("keydown", on); return () => window.removeEventListener("keydown", on);
  }, [n]);
  const name = f.name.replace(/\.\w+$/, "");
  return (
    <div className={cx("rounded-xl border bg-surface p-4 shadow-[var(--shadow-card)] flex flex-col gap-3", hot ? "border-brand" : "border-line")}>
      <audio ref={a} src={fsUrl(f.path)} preload="auto" />
      <button onClick={hit} className="relative h-28 rounded-xl bg-sunken hover:bg-brand-soft border border-line active:scale-[.97] transition-transform duration-100 overflow-hidden grid place-items-center">
        {k > 0 && <span key={k} className="absolute inset-0 bg-brand" style={{ animation: "flash .5s cubic-bezier(0.25,0.8,0.25,1) forwards" }} />}
        <span className="relative font-semibold text-[22px]">{name.replace(/-/g, " ")}</span>
        <kbd className="absolute top-2 right-2.5 font-mono text-[11px] text-muted">{n}</kbd>
      </button>
      <Wave path={f.path} height={36} compact />
      <div className="flex items-center gap-2"><span className="font-mono text-[12px] text-muted flex-1 truncate">{f.path}</span><CopyBtn text={name} label="" small /></div>
      <style>{`@keyframes flash { from { opacity: .9 } to { opacity: 0 } }`}</style>
    </div>
  );
}

export default function Sound() {
  const ix = useIndex();
  const file = useOS((st) => st.route.params.file);
  if (!ix) return null;
  const s = ix.sound;
  return (
    <Scroll>
      <Header title="Sound" sub="The approved sound effects, the music beds and the voice studies from the references. Press a pad or its number key." />
      <H2>Sound effects</H2>
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>{s.sfx.map((f, i) => <Pad key={f.path} f={f} n={i + 1} hot={file === f.path} />)}</div>
      <H2>Music beds</H2>
      <div className="space-y-3 max-w-[980px]">{s.music.map((f) => (
        <div key={f.path} className={cx("rounded-xl border p-5 bg-surface shadow-[var(--shadow-card)]", file === f.path ? "border-brand" : "border-line")}>
          <div className="flex items-center gap-3 mb-3"><span className="font-semibold text-[17px] flex-1">{f.name.replace(/\.\w+$/, "").replace(/-/g, " ")}</span><CopyBtn text={f.path} label="Copy path" small /></div>
          <Wave path={f.path} height={84} />
        </div>))}
      </div>
      {s.musicReadme && <div className="mt-4 rounded-xl border border-line p-5 bg-surface"><Markdown text={s.musicReadme} /></div>}
      {s.study.length > 0 && <><H2>Voice and sound studies</H2>
        <div className="grid gap-3 max-w-[1100px]" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))" }}>{s.study.map((f) => (
          <div key={f.path} className="rounded-xl border border-line p-4 bg-surface"><div className="font-medium text-[14px]">{f.name.replace(/\.\w+$/, "").replace(/-/g, " ")}</div><div className="font-mono text-[11px] text-muted mb-2 truncate">{f.path}</div><Wave path={f.path} height={48} /></div>))}
        </div></>}
      <H2>When each sound plays</H2>
      <div className="rounded-xl border border-line p-5 bg-surface"><Markdown text={s.map} /></div>
    </Scroll>
  );
}
