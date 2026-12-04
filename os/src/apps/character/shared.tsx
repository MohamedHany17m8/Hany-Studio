// Shared by the Character page's windows: the jobs it can run (server/pixel.ts), small building blocks.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Square } from "lucide-react";
import { copy, fsUrl, refreshIndex } from "../../lib/api";
import { useOS } from "../../lib/store";
import { Button, cx } from "../../ui/kit";

export const CH = "library/character/";
export interface Source { what: string; role: "replaced" | "kept"; path: string; ok: boolean; need: boolean }
export interface PixelVideo {
  slug: string; title: string; kind: "reel" | "camera" | "pixel" | "none" | "unbuilt"; format: "vertical" | "horizontal"; duration: number; parent: string | null; clip: string | null;
  graphics: number; sounds: number; words: number; sources: Source[]; ready: boolean; render: string | null;
  pixel: { slug: string; built: boolean; builtAt: string | null; stale: boolean; renders: string[] } | null;
}
export interface Job { kind: "convert" | "build"; slug: string; state: "running" | "done" | "failed" | "stopped"; step: string; pct: number; log: string[]; startedAt: number; endedAt: number | null }

/** The videos and the running job; asks again every second while something runs. */
export function usePixel() {
  const [videos, setVideos] = useState<PixelVideo[] | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(0);   // counts finished jobs: players and pictures reload on it
  const was = useRef<string>("");
  const load = useCallback(async () => {
    try { const d = await (await fetch("/api/pixel")).json(); setVideos(d.videos); setJob(d.job); setError(""); } catch (e) { setError("The studio server did not answer: " + (e as Error).message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (job?.state !== "running") return;
    const id = setInterval(async () => { try { setJob(await (await fetch("/api/pixel/job")).json()); } catch { /* the server restarts: ask again */ } }, 1000);
    return () => clearInterval(id);
  }, [job?.state]);
  useEffect(() => {
    if (!job) return;
    if (was.current === "running" && job.state !== "running") { load(); refreshIndex(true); setDone((n) => n + 1); }
    was.current = job.state;
  }, [job]);
  const post = async (what: "start" | "stop", body: object) => {
    setError("");
    const r = await fetch("/api/pixel/" + what, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) setError(await r.text()); else setJob(await r.json());
  };
  return { videos, job, error, done, load, convert: (slug: string) => post("start", { kind: "convert", slug }), build: (own: boolean) => post("start", { kind: "build", own }), stop: () => post("stop", {}) };
}

/** A running job: its steps with the one it is on, how far, and the way to stop it. */
export function JobSteps({ job, steps, onStop }: { job: Job; steps: [string, string][]; onStop: () => void }) {
  const at = steps.findIndex(([id]) => id === job.step), done = job.state === "done";
  const [, tick] = useState(0);
  useEffect(() => { if (job.state !== "running") return; const id = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(id); }, [job.state]);
  const s = Math.round(((job.endedAt || Date.now()) - job.startedAt) / 1000);
  return (
    <div className="rounded-lg border border-line bg-sunken/50 p-3" role="status" aria-live="polite">
      <ol className="space-y-1.5">
        {steps.map(([id, label], i) => {
          const st = done || i < at ? "done" : i === at ? (job.state === "running" ? "now" : "bad") : "next";
          return (
            <li key={id} className="flex items-center gap-2 text-[12.5px]">
              <span className={cx("w-[18px] h-[18px] rounded-full grid place-items-center text-[10px] font-mono shrink-0", st === "done" ? "bg-ok text-white" : st === "now" ? "bg-brand text-white" : st === "bad" ? "bg-warn text-white" : "bg-sunken text-faint border border-line")}>{st === "done" ? <Check size={11} /> : i + 1}</span>
              <span className={cx("flex-1", st === "next" ? "text-faint" : st === "now" ? "font-medium" : "")}>{label}</span>
              {st === "now" && job.pct > 0 && <span className="font-mono text-[11.5px] tabular text-muted">{job.pct}%</span>}
            </li>
          );
        })}
      </ol>
      {job.state === "running" && <div className="mt-2.5 h-1.5 rounded-full bg-sunken overflow-hidden"><div className="h-full bg-brand transition-[width] duration-500 ease-out" style={{ width: `${((Math.max(0, at) + job.pct / 100) / steps.length) * 100}%` }} /></div>}
      <div className="mt-2.5 flex items-center gap-2 text-[12px] text-muted">
        <span className="font-mono tabular">{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</span>
        <span className="flex-1">{job.state === "done" ? "Done" : job.state === "stopped" ? "Stopped" : job.state === "failed" ? "It stopped with an error" : "Running on this computer"}</span>
        {job.state === "running" && <Button small icon={<Square size={11} />} onClick={onStop}>Stop</Button>}
      </div>
      {job.state === "failed" && <pre className="mt-2 max-h-[160px] overflow-auto rounded-md bg-monitor text-[#d9dbe4] text-[11px] leading-relaxed font-mono p-2 whitespace-pre-wrap">{job.log.slice(-10).join("\n")}</pre>}
    </div>
  );
}

/** A picture that opens in the viewer; pixel art stays sharp. */
export function Pic({ path, label, className, bg = "bg-monitor", smooth, ratio, v }: { path: string; label?: string; className?: string; bg?: string; smooth?: boolean; ratio?: string; v?: string | number }) {
  const open = useOS((s) => s.open);
  return (
    <button onClick={() => open("viewer", { path })} className={cx("group block w-full text-left rounded-lg overflow-hidden border border-line hover:border-line-strong transition-colors duration-150", className)} title={path} aria-label={"Open " + (label || path)}>
      <span className={cx("block", bg)} style={ratio ? { aspectRatio: ratio } : undefined}><img src={fsUrl(path) + (v ? "?v=" + v : "")} alt="" loading="lazy" className={cx("block w-full", ratio && "h-full object-contain", !smooth && "pixelated")} /></span>
      {label && <span className="block px-2.5 py-1.5 text-[12px] text-muted bg-surface truncate">{label}</span>}
    </button>
  );
}

/** A command or a message to Claude: one line, copied whole. */
export function CopyLine({ text, mono = true, label }: { text: string; mono?: boolean; label?: string }) {
  const [ok, set] = useState(false);
  return (
    <button onClick={() => { copy(text); set(true); setTimeout(() => set(false), 1200); }} aria-label={`Copy: ${text}`}
      className="w-full text-left flex items-start gap-2 rounded-lg border border-line bg-sunken/60 hover:border-line-strong px-2.5 py-2 transition-colors duration-150">
      <span className="min-w-0 flex-1">{label && <span className="block text-[11.5px] text-muted mb-0.5">{label}</span>}<span className={cx("block break-words leading-snug", mono ? "font-mono text-[12px]" : "text-[13px]")}>{text}</span></span>
      <span className={cx("shrink-0 mt-0.5", ok ? "text-ok" : "text-faint")}>{ok ? <Check size={14} /> : <Copy size={14} />}</span>
    </button>
  );
}

export const P = ({ children, className }: { children: ReactNode; className?: string }) => <p className={cx("text-[14px] leading-relaxed text-fg/85 max-w-[72ch]", className)}>{children}</p>;
export const File = ({ children }: { children: ReactNode }) => <code className="font-mono text-[0.88em] px-1 py-0.5 rounded bg-sunken break-words">{children}</code>;
/** Go to another window of the Character page. */
export const useTab = () => { const go = useOS((s) => s.go); return (tab: string, more: Record<string, string> = {}) => go("character", { tab, ...more }); };
