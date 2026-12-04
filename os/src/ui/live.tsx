// Live renders: a component or composition running in its own page (GSAP timeline), with a scrubber like a video.
import { useEffect, useRef, useState } from "react";
import { create } from "zustand";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cx } from "./kit";

function useFrame(ref: React.RefObject<HTMLIFrameElement | null>) {
  const [st, set] = useState({ t: 0, d: 1, playing: true });
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source === ref.current?.contentWindow && e.data?.hf) set({ t: e.data.t, d: e.data.d, playing: e.data.playing }); };
    window.addEventListener("message", on); return () => window.removeEventListener("message", on);
  }, []);
  const cmd = (hfcmd: string, t?: number) => ref.current?.contentWindow?.postMessage({ hfcmd, t }, "*");
  return { st, cmd };
}

/** Large live player with play / pause / restart and a scrubber. */
export function LiveStage({ src, w, h, className, maxH = 620 }: { src: string; w: number; h: number; className?: string; maxH?: number }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const { st, cmd } = useFrame(ref);
  const vertical = h > w;
  return (
    <div className={cx("flex flex-col gap-3", className)}>
      <div className={cx("relative rounded-xl overflow-hidden bg-monitor mx-auto shadow-[var(--shadow-lift)]", vertical ? "" : "w-full")} style={vertical ? { height: `min(${maxH}px, 70vh)`, maxWidth: "100%", aspectRatio: `${w}/${h}` } : { aspectRatio: `${w}/${h}`, maxHeight: maxH }}>
        <iframe ref={ref} src={src} className="absolute inset-0 w-full h-full" title="live render" />
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => cmd(st.playing ? "pause" : "play")} className="w-10 h-10 rounded-full bg-brand text-white grid place-items-center hover:bg-brand-deep transition-colors duration-150" aria-label={st.playing ? "Pause" : "Play"}>
          {st.playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
        </button>
        <button onClick={() => cmd("restart")} className="w-10 h-10 rounded-lg border border-line bg-surface grid place-items-center hover:border-line-strong" aria-label="Restart"><RotateCcw size={16} /></button>
        <input type="range" min={0} max={st.d} step={1 / 30} value={Math.min(st.t, st.d)} onChange={(e) => { cmd("pause"); cmd("seek", +e.target.value); }} className="flex-1 accent-[#3b3bf0]" aria-label="Scrub" />
        <span className="font-mono text-[12px] text-muted w-[112px] shrink-0 whitespace-nowrap text-right tabular">{Math.min(st.t, st.d).toFixed(2)} / {st.d.toFixed(2)}s</span>
      </div>
    </div>
  );
}

// ---------- hover preview: one floating player for the whole site ----------
// Small thumbnails open a bigger copy beside them while the pointer rests on them (it plays from the start and loops while
// hovered; the player page restarts at the end). The preview ignores the pointer, so leaving the thumbnail closes it.
interface Peek { src: string; w: number; h: number; label?: string; rect: DOMRect }
export const usePeek = create<{ peek: Peek | null; show: (p: Peek) => void; hide: () => void }>((set) => ({ peek: null, show: (peek) => set({ peek }), hide: () => set({ peek: null }) }));

export function PeekLayer() {
  const peek = usePeek((s) => s.peek);
  if (!peek) return null;
  const vw = window.innerWidth, vh = window.innerHeight, ar = peek.w / peek.h, M = 12;
  // as big as fits comfortably: ~56 % of the window height for vertical, ~44 % of its width for horizontal
  let h = ar < 1 ? Math.min(vh * 0.56, 560) : Math.min(vw * 0.44, 720) / ar, w = h * ar;
  if (w > vw - 2 * M) { w = vw - 2 * M; h = w / ar; }
  const r = peek.rect, right = r.right + M + w <= vw - M, left = r.left - M - w >= M;
  const x = right ? r.right + M : left ? r.left - M - w : Math.max(M, Math.min(vw - w - M, r.left + r.width / 2 - w / 2));
  const y = right || left ? Math.max(M, Math.min(vh - h - M - 24, r.top + r.height / 2 - h / 2)) : r.bottom + M + h <= vh - M ? r.bottom + M : Math.max(M, r.top - M - h - 24);
  return (
    <div className="fixed z-[100] pointer-events-none" style={{ left: x, top: y, width: w }} aria-hidden>
      <div className="rounded-xl overflow-hidden bg-monitor shadow-[0_24px_60px_-12px_rgba(0,0,0,.55)] ring-1 ring-black/10" style={{ height: h }}>
        <iframe src={peek.src + (peek.src.includes("?") ? "&" : "?") + "t=0&play=1"} className="w-full h-full" title="preview" />
      </div>
      {peek.label && <div className="mt-1.5 inline-block px-2 py-0.5 rounded-md bg-fg text-paper text-[12px] font-medium">{peek.label}</div>}
    </div>
  );
}

/** Small live preview for grids: still at `at` seconds, plays (and loops) while hovered; a small one also opens the
    hover preview after a short rest. */
export function LiveThumb({ src, w, h, at = 2.5, label, peek = true }: { src: string; w: number; h: number; at?: number | "mid"; label?: string; peek?: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const { show, hide } = usePeek.getState();
  const cmd = (hfcmd: string, t?: number) => ref.current?.contentWindow?.postMessage({ hfcmd, t }, "*");
  const enter = () => {
    cmd("restart");
    const el = box.current; if (!peek || !el) return;
    const r = el.getBoundingClientRect();
    if (r.width * r.height > 300 * 300) return;   // already big enough
    timer.current = window.setTimeout(() => show({ src, w, h, label, rect: el.getBoundingClientRect() }), 280);
  };
  const leave = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; hide(); cmd("pause"); if (at !== "mid") cmd("seek", at); };
  useEffect(() => () => { if (timer.current) { clearTimeout(timer.current); hide(); } }, []);
  return (
    <div ref={box} className="relative w-full h-full" onMouseEnter={enter} onMouseLeave={leave}>
      <iframe ref={ref} src={src + (src.includes("?") ? "&" : "?") + `t=${at}&play=0`} className="absolute inset-0 w-full h-full pointer-events-none" loading="lazy" title="preview" style={{ aspectRatio: `${w}/${h}` }} />
    </div>
  );
}
