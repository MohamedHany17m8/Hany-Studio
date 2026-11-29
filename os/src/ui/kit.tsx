// Hany Studio building blocks: page frame, headers, tabs, buttons, badges, cards, media, file tiles. Style guide: os/DESIGN.md.
import { useEffect, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Highlight, themes } from "prism-react-renderer";
import { Check, Copy, FileCode, FileText, Folder, Music, Pause, Play, Type } from "lucide-react";
import WaveSurfer from "wavesurfer.js";
import { bytes, copy, fsUrl, useText, type FileEntry } from "../lib/api";
import { useOS } from "../lib/store";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

/** Page frame: responsive gutters, readable max width. */
export function Scroll({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("px-4 min-[720px]:px-8 py-6 min-[720px]:py-8 max-w-[1440px] mx-auto w-full", className)}>{children}</div>;
}

export function Header({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex items-start gap-x-6 gap-y-3 flex-wrap">
      <div className="min-w-0 flex-1 basis-[320px]">
        <h1 className="text-[24px] min-[720px]:text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-balance">{title}</h1>
        {sub && <div className="text-muted text-[14px] mt-1.5 max-w-[72ch] leading-relaxed">{sub}</div>}
      </div>
      {children && <div className="flex gap-2 items-center flex-wrap">{children}</div>}
    </div>
  );
}

export function H2({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return <div className="flex items-end justify-between gap-3 mt-9 mb-3"><h2 className="text-[16px] font-semibold tracking-[-0.01em]">{children}</h2>{right}</div>;
}

/** Underlined tab bar (inside a page). Scrolls sideways on narrow screens instead of wrapping into a wall. */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="flex gap-5 border-b border-line overflow-x-auto overflow-y-hidden [scrollbar-width:none]">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cx("shrink-0 h-10 -mb-px border-b-2 text-[13.5px] transition-colors duration-150 flex items-center gap-1.5", value === t.id ? "border-brand text-fg font-semibold" : "border-transparent text-muted hover:text-fg")}>
          {t.label}{t.count != null && <span className={cx("font-mono text-[11px] px-1.5 rounded-md", value === t.id ? "bg-brand-soft text-brand-deep" : "bg-sunken text-faint")}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Segmented control for small option sets (backgrounds, views). */
export function Segmented<T extends string>({ options, value, onChange }: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex p-0.5 rounded-lg bg-sunken border border-line">
      {options.map((o) => <button key={o.id} onClick={() => onChange(o.id)} className={cx("h-7 px-3 rounded-md text-[12.5px] transition-colors duration-150", value === o.id ? "bg-surface text-fg font-semibold shadow-[var(--shadow-card)]" : "text-muted hover:text-fg")}>{o.label}</button>)}
    </div>
  );
}

export function Button({ children, onClick, variant = "secondary", small, icon, disabled, title }: { children?: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost"; small?: boolean; icon?: ReactNode; disabled?: boolean; title?: string }) {
  const v = { primary: "bg-brand text-white hover:bg-brand-deep border-brand", secondary: "bg-surface text-fg border-line-strong hover:bg-sunken shadow-[var(--shadow-card)]", ghost: "border-transparent text-muted hover:text-fg hover:bg-sunken" }[variant];
  return <button onClick={onClick} disabled={disabled} title={title} className={cx("inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium transition-colors duration-150 disabled:opacity-50 whitespace-nowrap", small ? "h-7 px-2.5 text-[12.5px]" : "h-9 px-3.5 text-[13.5px]", v)}>{icon}{children}</button>;
}

export function CopyBtn({ text, label = "Copy name", small }: { text: string; label?: string; small?: boolean }) {
  const [ok, set] = useState(false);
  return (
    <button onClick={(e) => { e.stopPropagation(); copy(text); set(true); setTimeout(() => set(false), 1200); }} title={label ? undefined : "Copy " + text} aria-label={label || "Copy " + text}
      className={cx("inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface hover:bg-sunken transition-colors duration-150 font-medium whitespace-nowrap shadow-[var(--shadow-card)]", small ? "h-7 px-2 text-[12px]" : "h-9 px-3 text-[13.5px]", ok && "text-ok")}>
      {ok ? <Check size={14} /> : <Copy size={14} className="text-muted" />}{label && (ok ? "Copied" : label)}
    </button>
  );
}

export function Pill({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "reel" | "lf" | "blue" | "dim" | "live" }) {
  const t = { plain: "bg-sunken text-fg", reel: "pill-reel", lf: "pill-lf", blue: "bg-brand-soft text-brand-deep", dim: "bg-sunken text-muted", live: "pill-live" }[tone];
  return <span className={cx("inline-flex items-center gap-1 h-6 px-2 rounded-md text-[12px] font-medium whitespace-nowrap", t)}>{tone === "live" && <i className="w-1.5 h-1.5 rounded-full bg-tally" />}{children}</span>;
}

/** A row in a list that can be selected. */
export function SelRow({ active, onClick, children, sub, right }: { active: boolean; onClick: () => void; children: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <button onClick={onClick} aria-current={active || undefined} className={cx("w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-colors duration-150", active ? "bg-brand-soft" : "hover:bg-sunken")}>
      <span className="min-w-0 flex-1">
        <span className={cx("block truncate text-[13.5px] leading-tight", active ? "text-brand-deep font-semibold" : "text-fg font-medium")}>{children}</span>
        {sub && <span className="block truncate text-[12px] mt-0.5 text-muted">{sub}</span>}
      </span>
      {right && <span className="shrink-0 text-[11px] font-mono text-faint">{right}</span>}
    </button>
  );
}

export function Card({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <div className={cx("bg-surface border border-line rounded-xl shadow-[var(--shadow-card)]", pad && "p-4 min-[720px]:p-5", className)}>{children}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="text-muted text-[14px] border border-dashed border-line-strong rounded-xl p-8 text-center bg-surface/50">{children}</div>;
}

export function Markdown({ path, text }: { path?: string | null; text?: string | null }) {
  const t = useText(text == null ? path : null);
  const src = text ?? t;
  if (src == null) return <div className="text-muted text-sm">Loading…</div>;
  return <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{src}</ReactMarkdown></div>;
}

export function Code({ path, text, lang }: { path?: string | null; text?: string | null; lang?: string }) {
  const t = useText(text == null ? path : null);
  const src = (text ?? t ?? "").replace(/\s+$/, "");
  const language = lang || (path?.endsWith(".py") ? "python" : path?.endsWith(".json") ? "json" : path?.endsWith(".css") ? "css" : path?.endsWith(".html") ? "markup" : "javascript");
  if (src.length > 400_000) return <pre className="text-[12px] font-mono whitespace-pre-wrap bg-monitor text-[#d9dbe4] rounded-xl p-4">{src.slice(0, 400_000)}</pre>;
  return (
    <Highlight theme={themes.oneDark} code={src} language={language}>
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre className="text-[12.5px] leading-[1.6] font-mono bg-monitor rounded-xl p-4 overflow-auto max-h-[75vh]">
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line })} className="table-row">
              <span className="table-cell pr-4 text-right select-none text-[#4b5060] w-10">{i + 1}</span>
              <span className="table-cell">{line.map((tk, k) => <span key={k} {...getTokenProps({ token: tk })} />)}</span>
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}

/** Mounts its children only once it scrolls into view (live iframes are heavy). */
export function WhenVisible({ children, className, style, placeholder }: { children: ReactNode; className?: string; style?: React.CSSProperties; placeholder?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && set(true)), { rootMargin: "200px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className} style={style}>{on ? children : placeholder}</div>;
}

export function Video({ src, poster, autoPlay, muted, loop, className, controls = true, onTime, refCb }: { src: string; poster?: string; autoPlay?: boolean; muted?: boolean; loop?: boolean; className?: string; controls?: boolean; onTime?: (t: number) => void; refCb?: (v: HTMLVideoElement | null) => void }) {
  return <video ref={refCb} src={fsUrl(src)} poster={poster ? fsUrl(poster) : undefined} autoPlay={autoPlay} muted={muted} loop={loop} playsInline controls={controls} preload="metadata"
    onTimeUpdate={onTime ? (e) => onTime((e.target as HTMLVideoElement).currentTime) : undefined} className={cx("bg-monitor", className)} />;
}

/** Video that plays while the pointer is over it (grids of recordings). */
export function HoverVideo({ src, poster, className }: { src: string; poster?: string | null; className?: string }) {
  const v = useRef<HTMLVideoElement>(null);
  return <video ref={v} src={fsUrl(src) + "#t=0.5"} poster={poster ? fsUrl(poster) : undefined} muted loop playsInline preload="metadata" className={className}
    onMouseEnter={() => v.current?.play().catch(() => {})} onMouseLeave={() => { if (v.current) { v.current.pause(); } }} />;
}

let playing: WaveSurfer | null = null;
const BIG = 40 * 1024 * 1024;   // above this a waveform would decode the whole file in the browser: use a plain player
/** Audio with its waveform; very long files (narrations) get a plain player instead. */
export function Wave(props: { path: string; height?: number; compact?: boolean; onReady?: (ws: WaveSurfer) => void }) {
  const [size, setSize] = useState<number | null>(null);
  useEffect(() => { fetch(fsUrl(props.path), { method: "HEAD" }).then((r) => setSize(+(r.headers.get("content-length") || 0))).catch(() => setSize(0)); }, [props.path]);
  if (size == null) return <div style={{ height: props.height ?? 56 }} />;
  if (size > BIG) return <audio src={fsUrl(props.path)} controls preload="metadata" className="w-full" />;
  return <WaveForm {...props} />;
}
function WaveForm({ path, height = 56, compact, onReady }: { path: string; height?: number; compact?: boolean; onReady?: (ws: WaveSurfer) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const ws = useRef<WaveSurfer | null>(null);
  const [on, setOn] = useState(false);
  const [dur, setDur] = useState(0);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!el.current) return;
    const w = WaveSurfer.create({ container: el.current, url: fsUrl(path), height, waveColor: "#c9cdf9", progressColor: "#3b3bf0", cursorColor: "#3b3bf0", cursorWidth: 2, barWidth: 2, barGap: 1.5, barRadius: 2, normalize: true });
    ws.current = w;
    w.on("ready", () => { setDur(w.getDuration()); onReady?.(w); });
    w.on("play", () => { if (playing && playing !== w) playing.pause(); playing = w; setOn(true); });
    w.on("pause", () => setOn(false)); w.on("finish", () => setOn(false));
    w.on("timeupdate", (x: number) => setT(x));
    return () => { if (playing === w) playing = null; w.destroy(); };
  }, [path]);
  return (
    <div className="flex items-center gap-3">
      <button onClick={() => ws.current?.playPause()} className={cx("shrink-0 rounded-full grid place-items-center transition-colors duration-150", compact ? "w-8 h-8" : "w-10 h-10", on ? "bg-brand-deep text-white" : "bg-brand text-white hover:bg-brand-deep")} aria-label={on ? "Pause" : "Play"}>
        {on ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ml-0.5" />}
      </button>
      <div ref={el} className="flex-1 min-w-0 cursor-pointer" />
      <span className="shrink-0 font-mono text-[11px] text-faint w-[76px] text-right tabular">{t.toFixed(1)} / {dur.toFixed(1)}s</span>
    </div>
  );
}

const ICON: Record<string, any> = { md: FileText, code: FileCode, json: FileCode, audio: Music, font: Type, dir: Folder, other: FileText };
/** Any file as a tile that shows what it is: images and videos as pictures, audio as a waveform. */
export function FileTile({ f, onOpen }: { f: FileEntry; onOpen?: () => void }) {
  const open = useOS((s) => s.open);
  const go = onOpen || (() => open(f.kind === "dir" ? "files" : "viewer", { path: f.path }, f.name));
  const Ico = ICON[f.kind] || FileText;
  const media = f.kind === "image" || f.kind === "video";
  return (
    <div className="group rounded-xl border border-line bg-surface overflow-hidden transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-[var(--shadow-lift)] flex flex-col">
      <button onClick={go} className={cx("block aspect-video w-full overflow-hidden relative", f.kind === "video" ? "bg-monitor" : media ? "checker" : "bg-sunken")}>
        {f.kind === "image" && <img src={fsUrl(f.path)} loading="lazy" alt="" className={cx("w-full h-full object-contain", f.name.endsWith(".png") && f.size < 60000 && "pixelated")} />}
        {f.kind === "video" && <HoverVideo src={f.path} className="w-full h-full object-contain" />}
        {!media && <span className="absolute inset-0 grid place-items-center text-faint"><Ico size={30} strokeWidth={1.5} /></span>}
      </button>
      {f.kind === "audio" && <div className="px-3 pt-2.5"><Wave path={f.path} height={28} compact /></div>}
      <div className="px-3 py-2.5 flex items-center gap-2 min-w-0">
        <button onClick={go} className="min-w-0 flex-1 text-left"><div className="truncate text-[13px] font-medium">{f.name}</div><div className="text-[11.5px] text-faint font-mono">{f.size ? bytes(f.size) : f.kind}</div></button>
        <CopyBtn text={f.path} label="" small />
      </div>
    </div>
  );
}

export function Grid({ children, min = 220 }: { children: ReactNode; min?: number }) {
  return <div className="grid gap-3 min-[720px]:gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))` }}>{children}</div>;
}

/** Kept for older pages; navigation now lives in the shell. */
export function Sidebar({ children }: { title?: string; children: ReactNode; footer?: ReactNode }) { return <>{children}</>; }
