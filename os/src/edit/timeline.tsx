// Timeline: every layer and clip on its track (top = drawn on top, like an editor), the sound effects, the voice, the spoken
// words, under one playhead. Click or drag the ruler to scrub, click a block to select it,
// click a word to jump there (shift-click to select a phrase).
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cx } from "../ui/kit";
import { tc } from "./util";

export interface Block { id: string; kind: "layer" | "video" | "audio" | "sfx"; start: number; dur: number; track: number | null; label: string; use?: string; set?: any; src?: string }
export interface Word { w: string; s: number; e: number }

const REEL_TRACKS: Record<number, string> = { 0: "Source", 1: "Voice", 2: "Cover", 3: "Speaker", 4: "Screens", 5: "Cards", 6: "Titles", 7: "Captions", 8: "CTA", 9: "Sound" };
const LF_TRACKS: Record<number, string> = { 0: "Backdrop", 1: "Voice", 2: "Stage", 3: "Character", 4: "Screens", 5: "Scenes", 6: "Overlays", 7: "Overlays", 8: "End card", 9: "Sound" };
const ROW = 22, LABEL = 76;

export function Timeline({ blocks, words, duration, t, pps, setPps, horizontal, selected, onSelect, onSeek, wordSel, onWordSel }: {
  blocks: Block[]; words: Word[]; duration: number; t: number; pps: number; setPps: (n: number) => void; horizontal: boolean;
  selected: string | null; onSelect: (b: Block | null) => void; onSeek: (t: number) => void; wordSel: [number, number] | null; onWordSel: (r: [number, number] | null) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const cb = useRef({ onSeek, onSelect, onWordSel }); cb.current = { onSeek, onSelect, onWordSel };
  const seek = useCallback((x: number) => cb.current.onSeek(x), []), select = useCallback((b: Block | null) => cb.current.onSelect(b), []), pickWords = useCallback((r: [number, number] | null) => cb.current.onWordSel(r), []);
  const names = horizontal ? LF_TRACKS : REEL_TRACKS;
  const rows = useMemo(() => {
    const tracks = [...new Set(blocks.filter((b) => b.kind !== "audio" && b.kind !== "sfx").map((b) => b.track ?? 5))].sort((a, b) => b - a);
    const r: { key: string; label: string; items: Block[]; kind: string }[] = [];
    for (const tr of tracks) r.push({ key: "t" + tr, label: `${tr} ${names[tr] || "Track"}`, items: blocks.filter((b) => (b.kind === "layer" || b.kind === "video") && (b.track ?? 5) === tr), kind: "visual" });
    const sfx = blocks.filter((b) => b.kind === "sfx");
    const aud = blocks.filter((b) => b.kind === "audio");
    const voice = aud.filter((b) => b.id === "source-audio"), other = aud.filter((b) => b.id !== "source-audio");
    if (sfx.length) r.push({ key: "sfx", label: "Sound fx", items: sfx, kind: "sfx" });
    if (other.length) r.push({ key: "mix", label: sfx.length ? "Sound mix" : "Sound", items: other, kind: "audio" });
    if (voice.length) r.push({ key: "voice", label: "Voice", items: voice, kind: "audio" });
    return r;
  }, [blocks, horizontal]);
  const W = Math.max(1, duration * pps);
  const step = pps >= 80 ? 1 : pps >= 30 ? 2 : pps >= 12 ? 5 : pps >= 5 ? 10 : 30;

  // keep the playhead in view while it moves
  useEffect(() => {
    const s = scroller.current; if (!s) return;
    const x = t * pps, view = s.clientWidth - LABEL;
    if (x < s.scrollLeft + 20 || x > s.scrollLeft + view - 40) s.scrollLeft = Math.max(0, x - view * 0.25);
  }, [Math.floor(t * pps / 200), pps]);

  const timeAt = (clientX: number) => { const s = scroller.current!; const r = s.getBoundingClientRect(); return Math.max(0, Math.min(duration, (clientX - r.left - LABEL + s.scrollLeft) / pps)); };
  const scrub = useCallback((e: React.PointerEvent) => {
    seek(timeAt(e.clientX));
    const move = (ev: PointerEvent) => seek(timeAt(ev.clientX));
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  }, [pps, duration]);
  const [vis, setVis] = useState<[number, number]>([0, 60]);
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    let raf = 0;
    const upd = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const a = Math.floor(el.scrollLeft / pps / 2) * 2, b = Math.ceil((el.scrollLeft + el.clientWidth) / pps / 2) * 2; setVis((v) => (v[0] === a && v[1] === b ? v : [a, b])); }); };
    upd(); el.addEventListener("scroll", upd, { passive: true }); const ro = new ResizeObserver(upd); ro.observe(el);
    return () => { el.removeEventListener("scroll", upd); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [pps]);
  const fit = () => { const s = scroller.current; if (s) setPps(Math.max(1, (s.clientWidth - LABEL - 16) / Math.max(1, duration))); };
  useEffect(() => { fit(); }, [duration]);

  return (
    <div className="bg-surface border border-line rounded-lg overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-3 px-2.5 h-8 border-b border-line text-[12px] shrink-0">
        <span className="font-semibold text-[12.5px]">Timeline</span>
        <span className="text-faint hidden min-[560px]:inline">{rows.filter((r) => r.kind === "visual").reduce((s, r) => s + r.items.length, 0)} visuals · {words.length} words</span>
        <span className="flex-1" />
        <button onClick={fit} className="h-7 px-2 rounded-md text-muted hover:text-fg hover:bg-sunken">Fit</button>
        <label className="flex items-center gap-2 text-muted">Zoom<input type="range" min={1} max={200} step={1} value={Math.min(200, pps)} onChange={(e) => setPps(+e.target.value)} className="w-24 accent-[var(--color-brand)]" aria-label="Timeline zoom" /></label>
      </div>
      <div ref={scroller} className="relative overflow-auto select-none min-h-0 flex-1">
        <div style={{ width: W + LABEL + 16, contain: "layout paint" }} className="relative">
          <Body vis={vis} rows={rows} words={words} W={W} pps={pps} duration={duration} step={step} selected={selected} wordSel={wordSel} scrub={scrub} seek={seek} select={select} pickWords={pickWords} />
          {/* playhead */}
          <div className="absolute top-0 bottom-0 w-px bg-tally pointer-events-none z-30" style={{ left: LABEL + t * pps }}><span className="absolute -top-0 -left-[5px] w-[11px] h-[9px] bg-tally [clip-path:polygon(0_0,100%_0,50%_100%)]" /></div>
        </div>
      </div>
    </div>
  );
}

const Body = memo(function Body({ vis, rows, words, W, pps, duration, step, selected, wordSel, scrub, seek, select, pickWords }: {
  vis: [number, number]; rows: { key: string; label: string; items: Block[]; kind: string }[]; words: Word[]; W: number; pps: number; duration: number; step: number; selected: string | null; wordSel: [number, number] | null;
  scrub: (e: React.PointerEvent) => void; seek: (t: number) => void; select: (b: Block | null) => void; pickWords: (r: [number, number] | null) => void;
}) {
  const phrases = useMemo(() => { const out: { i: number; j: number; s: number; e: number; text: string }[] = []; let cur: any = null;
    words.forEach((w, i) => { if (cur && w.s - cur.e < 0.35) { cur.j = i; cur.e = w.e; cur.text += " " + w.w; } else { if (cur) out.push(cur); cur = { i, j: i, s: w.s, e: w.e, text: w.w }; } });
    if (cur) out.push(cur); return out; }, [words]);
  const color = (b: Block) => b.kind === "layer" ? "bg-brand-soft border-brand/50 text-brand-deep" : b.kind === "video" ? "bg-sunken border-line-strong text-muted" : b.kind === "sfx" ? "pill-reel border-transparent" : "bg-sunken border-line text-faint";

  return (
    <>
          {/* ruler */}
          <div className="flex h-6 border-b border-line sticky top-0 bg-surface z-40">
            <div className="shrink-0 sticky left-0 z-20 bg-surface border-r border-line" style={{ width: LABEL }} />
            <div className="relative cursor-col-resize" style={{ width: W }} onPointerDown={scrub}>
              {Array.from({ length: Math.floor(duration / step) + 1 }, (_, i) => i * step).map((s) => (
                <span key={s} className="absolute top-0 h-full border-l border-line-strong" style={{ left: s * pps }}><span className="absolute left-1 top-0.5 font-mono text-[10px] text-faint tabular">{s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s}s`}</span></span>
              ))}
            </div>
          </div>
          {/* words */}
          {words.length > 0 && (
            <div className="flex border-b border-line" style={{ height: ROW }}>
              <div className="shrink-0 sticky left-0 z-20 bg-surface border-r border-line px-2 text-[11px] text-muted flex items-center" style={{ width: LABEL }}>Words</div>
              <div className="relative" style={{ width: W }}>
                {pps < 8 ? phrases.filter((p) => p.e >= vis[0] - 4 && p.s <= vis[1] + 4).map((p) => (
                  <button key={p.i} title={`${p.text}  ${tc(p.s)}`} onClick={() => { seek(p.s); pickWords([p.i, p.j]); }} className="absolute top-0.5 bottom-0.5 rounded-[3px] bg-sunken hover:bg-brand-soft" style={{ left: p.s * pps, width: Math.max(2, (p.e - p.s) * pps - 1) }} />
                )) : words.map((w, i) => {
                  if (w.e < vis[0] - 4 || w.s > vis[1] + 4) return null;   // only what is in view (thousands on a long video)
                  const inSel = wordSel && i >= wordSel[0] && i <= wordSel[1];
                  return <button key={i} title={`${w.w}  ${tc(w.s)}`} onClick={(e) => { seek(w.s); pickWords(e.shiftKey && wordSel ? [Math.min(wordSel[0], i), Math.max(wordSel[1], i)] : [i, i]); }}
                    className={cx("absolute top-0.5 bottom-0.5 rounded-[3px] text-[10px] px-0.5 overflow-hidden whitespace-nowrap text-left", inSel ? "bg-brand text-white" : "bg-sunken text-muted hover:bg-brand-soft")}
                    style={{ left: w.s * pps, width: Math.max(2, (w.e - w.s) * pps - 1) }}>{(w.e - w.s) * pps > 18 ? w.w : ""}</button>;
                })}
              </div>
            </div>
          )}
          {rows.map((r) => (
            <div key={r.key} className="flex border-b border-line last:border-b-0" style={{ height: ROW }}>
              <div className="shrink-0 sticky left-0 z-20 bg-surface border-r border-line px-2 text-[11px] text-muted flex items-center truncate" style={{ width: LABEL }} title={r.label}>{r.label}</div>
              <div className="relative" style={{ width: W }} onPointerDown={(e) => { if (e.target === e.currentTarget) { select(null); scrub(e); } }}>
                {r.items.filter((b) => b.start + b.dur >= vis[0] - 4 && b.start <= vis[1] + 4).map((b) => (
                  <button key={b.kind + b.id + b.start} onClick={() => select(b)} title={`${b.label}${b.use && b.use !== b.label ? ` (${b.use})` : ""}  ${tc(b.start)} – ${tc(b.start + b.dur)}`}
                    className={cx("absolute top-[2px] bottom-[2px] rounded border text-[10.5px] font-medium px-1 overflow-hidden whitespace-nowrap text-left transition-shadow", color(b), selected === b.id && "ring-2 ring-brand ring-offset-1 ring-offset-surface z-10")}
                    style={{ left: b.start * pps, width: Math.max(3, b.dur * pps - 1) }}>{b.dur * pps > 30 ? b.label : ""}</button>
                ))}
              </div>
            </div>
          ))}
    </>
  );
});
