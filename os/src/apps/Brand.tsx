// Brand: brand/tokens.css, brand/fonts and library/motion.js drawn instead of read — swatches, type specimens, the 1080x1920
// canvas with its safe zones and card geometry over a real frame, and every motion curve moving.
import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { useIndex, copy, fsUrl, type Index, type Token } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { CopyBtn, H2, Header, Markdown, Pill, Scroll, Tabs, cx } from "../ui/kit";

type T = "colour" | "type" | "geometry" | "motion" | "docs";
const isColour = (v: string) => /^#|^rgba?\(/.test(v);

function Swatch({ t, hot }: { t: Token; hot: boolean }) {
  const [ok, setOk] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (hot) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [hot]);
  return (
    <button ref={ref} onClick={() => { copy(`var(${t.name})`); setOk(true); setTimeout(() => setOk(false), 1200); }} className={cx("text-left rounded-xl overflow-hidden bg-surface border transition-colors duration-150 group", hot ? "border-brand ring-2 ring-brand" : "border-line hover:border-line-strong")}>
      <div className="h-24 checker relative"><div className="absolute inset-0" style={{ background: t.value }} /></div>
      <div className="p-3">
        <div className="font-mono text-[12.5px] font-medium text-fg truncate">{ok ? "Copied var(" + t.name + ")" : t.name}</div>
        <div className="font-mono text-[12px] text-brand">{t.value}</div>
        {t.note && <div className="text-[12px] text-muted mt-1 leading-snug line-clamp-2">{t.note}</div>}
      </div>
    </button>
  );
}

function Colours({ ix, hot }: { ix: Index; hot?: string }) {
  const reel = ix.brand.tokens.filter((t) => t.family === "reel" && isColour(t.value));
  const lf = ix.brand.tokens.filter((t) => t.family === "longform" && isColour(t.value));
  return (
    <>
      <div className="rounded-2xl overflow-hidden border border-line flex h-24">
        {reel.filter((t) => t.value.startsWith("#")).map((t) => <div key={t.name} className="flex-1 hover:flex-[2.5] transition-[flex] duration-300 ease-out-soft relative group" style={{ background: t.value }} title={t.name}>
          <span className="absolute bottom-1.5 left-2 text-[10px] font-mono opacity-0 group-hover:opacity-100 mix-blend-difference text-white">{t.name}</span></div>)}
      </div>
      <H2 right={<Pill tone="reel">reels · 1080×1920</Pill>}>Reel palette</H2>
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }}>{reel.map((t) => <Swatch key={t.name} t={t} hot={hot === t.name} />)}</div>
      <H2 right={<Pill tone="lf">long-form · 1920×1080</Pill>}>Long-form palette</H2>
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }}>{lf.map((t) => <Swatch key={t.name} t={t} hot={hot === t.name} />)}</div>
    </>
  );
}

function TypeSpecimen({ ix }: { ix: Index }) {
  const [text, setText] = useState("Stop Paying For API Keys");
  const tok = (n: string) => ix.brand.tokens.find((t) => t.name === n)?.value;
  const mal = ix.brand.fonts.filter((f) => f.family === "Malinton").sort((a, b) => a.weight - b.weight);
  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} className="w-full h-12 px-4 rounded-xl bg-sunken border border-line focus:border-line-strong outline-none text-[16px] font-medium" aria-label="Sample text" />
      <div className="text-[12px] text-muted mt-1.5">Type your own line to see it in every weight.</div>
      <H2 right={<CopyBtn text="var(--font-display)" label="var(--font-display)" small />}>Malinton · display, titles, captions, cards</H2>
      <div className="space-y-1">
        {mal.map((f) => (
          <div key={f.path} className={cx("flex items-baseline gap-5 py-2 border-b border-line min-w-0", f.weight === 800 && "bg-brand-soft -mx-3 px-3 rounded-lg")}>
            <span className="w-28 shrink-0 font-mono text-[12px] text-muted">{f.weight} {f.style}{f.weight === 800 && <b className="text-brand"> · house</b>}</span>
            <span className="font-reel text-[32px] min-[900px]:text-[44px] leading-[1.15] truncate min-w-0" style={{ fontWeight: f.weight }}>{text}</span>
          </div>
        ))}
      </div>
      <H2>Midable · accent words in captions</H2>
      <div className="rounded-xl bg-[#111013] px-6 py-5 text-[44px] min-[900px]:text-[64px] leading-none break-words" style={{ fontFamily: "Midable", color: "var(--color-reel-hl)" }}>{text}</div>
      <H2>How they meet in a caption</H2>
      <div className="rounded-xl p-6 min-[900px]:p-10 reel-mat text-center font-reel text-white">
        <span className="text-[36px] min-[900px]:text-[52px] font-extrabold leading-[1.05] drop-shadow-[0_3px_0_rgba(0,0,0,.35)]">get free keys for </span>
        <span className="text-[44px] min-[900px]:text-[62px] leading-[1.05]" style={{ fontFamily: "Midable", color: "var(--color-reel-hl)" }}>DeepSeek</span>
        <div className="text-[12.5px] text-white/85 mt-4 font-mono">caption {tok("--fs-caption")} · accent word 1.2 em · y {tok("--caption-y")}</div>
      </div>
      <H2>The title selection</H2>
      <div className="rounded-xl p-6 min-[900px]:p-10 reel-mat flex flex-col items-center gap-3 font-reel text-white">
        <span className="text-[40px] min-[900px]:text-[56px] font-extrabold leading-none">Stop Paying For</span>
        <span className="ios-sel text-[40px] min-[900px]:text-[56px] font-extrabold leading-none px-3 py-1">API Keys</span>
      </div>
      <H2>Long-form type</H2>
      <div className="rounded-xl p-6 min-[900px]:p-8 text-white overflow-hidden" style={{ background: "radial-gradient(80% 90% at 50% 30%, #1a1e1d, #060a09)" }}>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontStyle: "italic", fontSize: 96, lineHeight: 1, background: "linear-gradient(180deg,#fafafb,#b8babe)", WebkitBackgroundClip: "text", color: "transparent" }}>95%</div>
        <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 26 }} className="mt-2">of companies got <span style={{ color: "#62ffdf", textShadow: "0 0 18px rgba(94,255,224,.45)" }}>zero return</span></div>
        <div style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: 40, color: "#eec551" }} className="mt-3">which half? ↗</div>
        <div className="font-mono text-[12px] text-white/60 mt-4">Inter (--lf-font) · Instrument Serif (--lf-hand) · JetBrains Mono (--lf-mono)</div>
      </div>
    </>
  );
}

const ZONES = [
  { id: "safe", label: "Safe zones", c: "#ff5d73" }, { id: "window", label: "Speaker window", c: "#ffffff" }, { id: "card", label: "Number card", c: "#eecd43" },
  { id: "hook", label: "Hook cards", c: "#2f86ff" }, { id: "gcard", label: "Graphic-only card", c: "#62ffdf" }, { id: "caption", label: "Caption line", c: "#e8d848" },
];
function Geometry({ ix }: { ix: Index }) {
  const n = (k: string) => parseFloat(ix.brand.tokens.find((t) => t.name === k)?.value || "0");
  const [on, setOn] = useState<Record<string, boolean>>({ safe: true, window: true, card: true, caption: true });
  const [frame, setFrame] = useState(0);
  const snaps = ix.projects.find((p) => p.name === "apinex-reel")?.snapshots.filter((f) => f.name.startsWith("frame")) || [];
  const R = (x: number, y: number, w: number, h: number, c: string, label: string) => (
    <g><rect x={x} y={y} width={w} height={h} fill={c + "1f"} stroke={c} strokeWidth="5" strokeDasharray="22 12" /><text x={x + 14} y={y + 44} fill={c} fontSize="34" fontWeight="800" fontFamily="Malinton">{label}</text></g>
  );
  return (
    <div className="grid gap-8 min-[900px]:grid-cols-[auto_minmax(0,1fr)]">
      <div className="relative h-[min(70vh,720px)] aspect-[9/16] rounded-2xl overflow-hidden border border-line bg-monitor">
        {snaps[frame] && <img src={fsUrl(snaps[frame].path)} className="absolute inset-0 w-full h-full object-cover opacity-80" />}
        <svg viewBox="0 0 1080 1920" className="absolute inset-0 w-full h-full">
          {on.safe && <g>
            <rect x="0" y="0" width="1080" height={n("--safe-top")} fill="#ff5d7333" /><rect x="0" y={1920 - n("--safe-bottom")} width="1080" height={n("--safe-bottom")} fill="#ff5d7333" />
            <rect x="0" y="0" width={n("--safe-side")} height="1920" fill="#ff5d731f" /><rect x={1080 - n("--safe-side")} y="0" width={n("--safe-side")} height="1920" fill="#ff5d731f" />
            <text x="540" y={1920 - n("--safe-bottom") / 2} textAnchor="middle" fill="#ff5d73" fontSize="38" fontWeight="800" fontFamily="Malinton">platform UI · keep text out</text>
          </g>}
          {on.window && R(n("--window-left"), n("--window-top"), n("--window-w"), 1920 - n("--window-top") + 10, "#ffffff", "speaker window")}
          {on.card && R(n("--card-left"), n("--card-top"), n("--card-w"), n("--card-h"), "#eecd43", "number card")}
          {on.hook && R(n("--card-left"), n("--hook-card-top"), n("--card-w"), n("--hook-card-h"), "#2f86ff", "hook cards")}
          {on.gcard && R(n("--panel-left"), n("--gcard-top"), n("--panel-w"), n("--gcard-h"), "#62ffdf", "graphic-only card")}
          {on.caption && <g><line x1="0" x2="1080" y1={n("--caption-y")} y2={n("--caption-y")} stroke="#e8d848" strokeWidth="5" /><text x="1060" y={n("--caption-y") - 14} textAnchor="end" fill="#e8d848" fontSize="32" fontWeight="800" fontFamily="Malinton">caption y {n("--caption-y")}</text></g>}
        </svg>
      </div>
      <div>
        <p className="text-[14.5px] text-fg max-w-[60ch] leading-relaxed">The reel canvas is 1080×1920. Every box below is a token in brand/tokens.css, drawn to scale over a real frame of the house reel. Toggle them to see where things sit.</p>
        <div className="mt-5 space-y-2">
          {ZONES.map((z) => (
            <label key={z.id} className="flex items-center gap-3 cursor-pointer select-none">
              <input type="checkbox" checked={!!on[z.id]} onChange={(e) => setOn({ ...on, [z.id]: e.target.checked })} className="w-4 h-4 accent-[#3b3bf0]" />
              <i className="w-4 h-4 rounded-sm" style={{ background: z.c }} /><span className="font-medium text-[14px]">{z.label}</span>
            </label>
          ))}
        </div>
        {snaps.length > 1 && <div className="mt-6"><div className="text-[13px] text-muted mb-2">Frame underneath</div><div className="flex gap-2">{snaps.map((s, i) => <button key={s.path} onClick={() => setFrame(i)} className={cx("w-14 aspect-[9/16] rounded-md overflow-hidden border-2", i === frame ? "border-brand" : "border-line")}><img src={fsUrl(s.path)} className="w-full h-full object-cover" /></button>)}</div></div>}
        <div className="mt-6 grid min-[560px]:grid-cols-2 gap-x-6 gap-y-1 font-mono text-[12px]">
          {ix.brand.tokens.filter((t) => /px$/.test(t.value) && t.family === "reel").map((t) => <div key={t.name} className="flex justify-between border-b border-line py-1"><span className="text-muted">{t.name}</span><span className="text-fg">{t.value}</span></div>)}
        </div>
      </div>
    </div>
  );
}

const bez = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  let lo = 0, hi = 1, u = x;
  for (let k = 0; k < 30; k++) { u = (lo + hi) / 2; const bx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u; if (bx < x) lo = u; else hi = u; }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
};
const EASES: Record<string, (t: number) => number> = { "power2.out": (t) => 1 - Math.pow(1 - t, 3), "power3.out": (t) => 1 - Math.pow(1 - t, 4), "expo.out": (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)) };

function useLoop(period: number) {
  const [t, set] = useState(0);
  useEffect(() => { let r = 0; const s = performance.now(); const f = (n: number) => { set(((n - s) / 1000) % period); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, [period]);
  return t;
}
function Curve({ name, fn, note, dur = 0.8, bad }: { name: string; fn: (x: number) => number; note: string; dur?: number; bad?: boolean }) {
  const t = useLoop(dur + 0.9);
  const p = Math.min(1, t / dur), v = fn(p);
  const pts = Array.from({ length: 61 }, (_, i) => { const x = i / 60; return `${10 + x * 180},${190 - fn(x) * 180}`; }).join(" ");
  return (
    <div className={cx("rounded-2xl border p-4 bg-surface", bad ? "border-line opacity-55" : "border-line")}>
      <div className="flex items-baseline gap-2"><span className="font-semibold text-[16px]">{name}</span>{bad && <Pill tone="dim">never</Pill>}</div>
      <div className="text-[12.5px] text-muted leading-snug mt-1 min-h-[34px]">{note}</div>
      <svg viewBox="0 0 200 200" className="w-full mt-2">
        <rect x="10" y="10" width="180" height="180" fill="none" stroke="#ffffff22" />
        <polyline points={pts} fill="none" stroke={bad ? "#ff5d73" : "#eecd43"} strokeWidth="3" strokeLinecap="round" />
        <circle cx={10 + p * 180} cy={190 - v * 180} r="7" fill="#fff" />
      </svg>
      <div className="relative h-10 mt-2 rounded-lg bg-sunken overflow-hidden">
        <div className="absolute top-1.5 w-7 h-7 rounded-md" style={{ left: `calc(${v * 100}% - ${v * 28}px)`, background: bad ? "#ff5d73" : "#fff" }} />
      </div>
    </div>
  );
}
function DurationBar({ d, max }: { d: { name: string; s: number; note: string }; max: number }) {
  const [k, setK] = useState(0);
  return (
    <div className="grid grid-cols-[90px_1fr_44px] gap-3 items-center py-2 border-b border-line">
      <span className="font-medium text-[14px]">{d.name}</span>
      <div><div className="relative h-8 rounded-md bg-sunken overflow-hidden" style={{ width: `${(d.s / max) * 100}%`, minWidth: 60 }}>
        <div key={k} className="absolute inset-y-1 left-1 w-6 rounded bg-brand" style={{ animation: k ? `slide ${d.s}s cubic-bezier(0.215,0.61,0.355,1) forwards` : undefined }} />
      </div><div className="text-[12px] text-muted mt-1">{d.note}</div></div>
      <button onClick={() => setK(k + 1)} className="w-10 h-10 rounded-full bg-brand text-white grid place-items-center hover:bg-brand-deep" aria-label={"Play " + d.name}><Play size={15} fill="currentColor" /></button>
      <style>{`@keyframes slide { to { left: calc(100% - 28px); } }`}</style>
    </div>
  );
}
function Motion({ ix }: { ix: Index }) {
  const m = ix.brand.motion;
  const max = Math.max(...m.durations.map((d) => d.s));
  return (
    <>
      <p className="text-[14.5px] text-fg max-w-[70ch] leading-relaxed">Your rule for every video: everything that appears, moves, changes or leaves eases out — fast start, soft landing. These are the curves in library/motion.js, running. The faded ones are what motion:lint rejects.</p>
      <H2>Curves</H2>
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
        {m.beziers.map((b) => <Curve key={b.name} name={"ease." + b.name} fn={bez(b.p[0], b.p[1], b.p[2], b.p[3])} note={`cubic-bezier(${b.p.join(", ")}) · ${b.note}`} />)}
        {m.named.map((n) => <Curve key={n} name={n} fn={EASES[n] || EASES["power2.out"]} note="ease.out: entrances, boxes opening, the highlight moving between rows" />)}
        <Curve name="linear" fn={(x) => x} note="no acceleration, mechanical" bad />
        <Curve name="ease-in" fn={(x) => x * x * x} note="slow start, hard stop" bad />
      </div>
      <H2>Durations</H2>
      <div>{m.durations.map((d) => <DurationBar key={d.name} d={d} max={max} />)}</div>
      <H2>Rise distances</H2>
      <div className="flex gap-6 flex-wrap">
        {m.rise.map((r) => (
          <div key={r.name} className="flex flex-col items-center gap-2">
            <div className="h-24 w-24 rounded-xl bg-sunken relative overflow-hidden"><RiseBox px={r.px} /></div>
            <span className="font-medium text-[14px]">{r.name}</span><span className="font-mono text-[12px] text-muted">{r.px} px</span>
          </div>
        ))}
      </div>
    </>
  );
}
function RiseBox({ px }: { px: number }) {
  const t = useLoop(1.4), p = Math.min(1, t / 0.15), e = 1 - Math.pow(1 - p, 3);
  return <div className="absolute left-5 right-5 top-8 h-8 rounded-md bg-white" style={{ transform: `translateY(${(1 - e) * px * 2.4}px)`, opacity: e }} />;
}

export default function Brand() {
  const ix = useIndex();
  const [tab] = useParam<T>("tab", "colour");
  const [doc, setDoc] = useParam("doc", "style");
  const token = useOS((s) => s.route.params.token);
  if (!ix) return null;
  return (
    <Scroll>
      <Header title="Brand" sub="The house style measured on references/short-1 and proven in apinex-reel, plus the long-form look from references/longform-1. Click any swatch to copy its token." />
      <div className="mt-6">
        {tab === "colour" && <Colours ix={ix} hot={token} />}
        {tab === "type" && <TypeSpecimen ix={ix} />}
        {tab === "geometry" && <Geometry ix={ix} />}
        {tab === "motion" && <Motion ix={ix} />}
        {tab === "docs" && <>
          <Tabs value={doc} onChange={setDoc} tabs={[{ id: "style", label: "Reel style" }, { id: "longform", label: "Long-form" }, { id: "editPlan", label: "Long-form edit plan" }]} />
          <div className="mt-6"><Markdown path={ix.docs[doc]} /></div>
        </>}
      </div>
    </Scroll>
  );
}
