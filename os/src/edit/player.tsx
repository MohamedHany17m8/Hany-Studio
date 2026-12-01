// Program monitor: the project's index.html running in HyperFrames' own <hyperframes-player> (node_modules/hyperframes),
// the same runtime that renders the MP4 — a live preview, not a render. Reloads when the build changes and keeps its place.
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

declare module "react" {
  namespace JSX { interface IntrinsicElements { "hyperframes-player": any } }
}
export interface HFElement extends HTMLElement { play(): void; pause(): void; seek(t: number): void; currentTime: number; duration: number; paused: boolean; muted: boolean; volume: number }
export interface PlayerApi { play(): void; pause(): void; toggle(): void; seek(t: number): void; time(): number; playing(): boolean }

let loading: Promise<void> | null = null;
function loadPlayer() {
  if (customElements.get("hyperframes-player")) return Promise.resolve();
  return (loading ||= new Promise<void>((res, rej) => {
    const s = document.createElement("script"); s.src = "/hf/player.js"; s.onload = () => res(); s.onerror = () => rej(new Error("player")); document.head.appendChild(s);
  }));
}

export const ProgramPlayer = forwardRef<PlayerApi, { slug: string; version: number; aspect: string; onTime: (t: number) => void; onState: (s: { playing: boolean; duration: number; ready: boolean }) => void; muted: boolean; rate: number }>(
  function ProgramPlayer({ slug, version, aspect, onTime, onState, muted, rate }, ref) {
    const el = useRef<HFElement | null>(null);
    const [ok, setOk] = useState(false);
    const keep = useRef(0);   // time to return to after a reload
    useEffect(() => { loadPlayer().then(() => setOk(true)).catch(() => setOk(false)); }, []);
    // a different video starts at its beginning; only a rebuild of the same video keeps its place (the user, 2026-12-01: a clip
    // opened at the previous clip's time)
    const readySlug = useRef<string | null>(null);
    useEffect(() => { keep.current = 0; onTime(0); }, [slug]);
    useImperativeHandle(ref, () => ({
      play: () => el.current?.play(), pause: () => el.current?.pause(),
      toggle: () => { const p = el.current; if (!p) return; p.paused ? p.play() : p.pause(); },
      seek: (t: number) => { el.current?.seek(Math.max(0, t)); onTime(Math.max(0, t)); },
      time: () => el.current?.currentTime || 0, playing: () => !!el.current && !el.current.paused,
    }), []);
    useEffect(() => {
      const p = el.current; if (!p) return;
      const tu = (e: any) => { const t = e.detail?.currentTime ?? p.currentTime; if (readySlug.current === slug) keep.current = t; onTime(t); };
      const st = () => onState({ playing: !p.paused, duration: p.duration || 0, ready: true });
      const ready = () => {
        if (readySlug.current !== slug) { keep.current = 0; readySlug.current = slug; }
        st(); p.seek(keep.current); onTime(keep.current);   // always seek: before its first seek the runtime shows every layer at once
      };
      p.addEventListener("timeupdate", tu); p.addEventListener("play", st); p.addEventListener("pause", st); p.addEventListener("ended", st); p.addEventListener("ready", ready);
      return () => { p.removeEventListener("timeupdate", tu); p.removeEventListener("play", st); p.removeEventListener("pause", st); p.removeEventListener("ended", st); p.removeEventListener("ready", ready); };
    }, [ok, version, slug]);
    useEffect(() => { if (el.current) el.current.muted = muted; }, [muted, ok]);
    useEffect(() => { el.current?.setAttribute("playback-rate", String(rate)); }, [rate, ok]);
    return (
      <div className="absolute inset-0 bg-monitor" data-aspect={aspect}>
        {ok ? <hyperframes-player key={version} ref={el} src={`/hf/p/${encodeURIComponent(slug)}/index.html?v=${version}`} style={{ display: "block", width: "100%", height: "100%" }} />
          : <div className="absolute inset-0 grid place-items-center text-[13px] text-white/50">Loading the player…</div>}
      </div>
    );
  });
