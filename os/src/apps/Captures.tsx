// Captures: the screen recordings in captures/ (npm run capture). Each one plays; its actions are drawn as a timeline under it.
import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useIndex, fsUrl, ago, type Capture } from "../lib/api";
import { useParam } from "../lib/store";
import { CopyBtn, FileTile, Grid, H2, Header, HoverVideo, Pill, Scroll, cx } from "../ui/kit";

function parseActions(a: string) {
  // "wait:2.5;scroll:600:2;hover:#sel;click:#sel" -> steps with a length in seconds
  let t = 0.25;
  return (a || "").split(";").filter(Boolean).map((x) => {
    const [k, ...r] = x.split(":");
    const d = k === "wait" ? +r[0] || 1 : k === "scroll" ? +r[1] || 1 : 0.7;
    const s = { kind: k, arg: k === "wait" ? `${r[0]} s` : k === "scroll" ? `${r[0]} px` : r.join(":"), start: t, dur: d };
    t += d; return s;
  });
}
const TONE: Record<string, string> = { wait: "#3a3940", scroll: "#2f86ff", click: "#eecd43", hover: "#62ffdf", type: "#ff5d73" };

function Detail({ c }: { c: Capture }) {
  const v = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [orig, setOrig] = useState(false);
  const steps = parseActions(c.meta?.actions || "");
  const total = c.meta?.durationSeconds || steps.reduce((s, x) => Math.max(s, x.start + x.dur), 0) || 1;
  const src = orig && c.original ? c.original : c.video;
  return (
    <div className="rounded-2xl border border-line p-5 bg-surface mb-6">
      <div className="flex items-start gap-4 flex-wrap">
        <div className="min-w-0 flex-1"><div className="font-semibold text-[22px]">{c.name}</div><div className="text-[13px] text-muted truncate">{c.meta?.title}</div></div>
        {c.meta?.requestedUrl && <a href={c.meta.requestedUrl} target="_blank" rel="noreferrer" className="h-8 px-3 rounded-lg border border-line bg-surface hover:bg-sunken text-[13px] font-medium flex items-center gap-1.5"><ExternalLink size={14} />Open page</a>}
        <CopyBtn text={c.video || c.name} label="Copy path" />
      </div>
      {src ? <video ref={v} key={src} src={fsUrl(src)} controls autoPlay muted playsInline onTimeUpdate={(e) => setT((e.target as HTMLVideoElement).currentTime)} className="mt-4 w-full rounded-xl bg-monitor border border-line" />
        : c.poster && <img src={fsUrl(c.poster)} className="mt-4 w-full rounded-xl" />}
      {steps.length > 0 && (
        <div className="mt-3">
          <div className="relative h-9 rounded-lg bg-sunken overflow-hidden flex">
            {steps.map((s, i) => <button key={i} onClick={() => v.current && (v.current.currentTime = s.start)} className="h-full border-r border-black/40 text-[11px] font-medium px-1.5 truncate text-left hover:brightness-125" style={{ width: `${(s.dur / total) * 100}%`, background: TONE[s.kind] || "#555", color: s.kind === "click" || s.kind === "hover" ? "#111" : "#fff", marginLeft: i === 0 ? `${(s.start / total) * 100}%` : 0 }}>{s.kind} {s.arg}</button>)}
            <i className="absolute top-0 bottom-0 w-0.5 bg-white" style={{ left: `${(t / total) * 100}%` }} />
          </div>
          <div className="text-[12px] text-muted mt-1.5">The recorder's actions, on the video's clock. Click one to jump there.</div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2 items-center">
        {c.meta?.viewport && <Pill tone="dim">{c.meta.viewport}</Pill>}{c.meta?.colorScheme && <Pill tone="dim">{c.meta.colorScheme}</Pill>}
        {c.meta?.capturedAt && <Pill tone="dim">captured {ago(Date.parse(c.meta.capturedAt))}</Pill>}
        {c.original && <button onClick={() => setOrig(!orig)} className={cx("h-7 px-3 rounded-full text-[12px] font-medium border", orig ? "bg-brand text-white border-brand" : "border-line")}>{orig ? "Showing the raw recording" : "Show raw recording (before media:prep)"}</button>}
      </div>
    </div>
  );
}

export default function Captures() {
  const ix = useIndex();
  const [sel, setSel] = useParam("capture", "");
  if (!ix) return null;
  const c = ix.captures.find((x) => x.name === sel);
  return (
    <Scroll>
      <Header title="Screen captures" sub="Recordings of public pages made with npm run capture, timed to the speech with scripted scrolls and clicks. Hover to play." />
      <div className="mt-6">{c && <Detail c={c} />}</div>
      <Grid min={280}>
        {ix.captures.map((x) => (
          <button key={x.name} onClick={() => setSel(x.name)} className={cx("text-left rounded-xl overflow-hidden border bg-surface transition-colors duration-150", sel === x.name ? "border-brand" : "border-line hover:border-line-strong")}>
            <div className="aspect-video bg-monitor">{x.video ? <HoverVideo src={x.video} poster={x.poster} className="w-full h-full object-cover" /> : x.poster && <img src={fsUrl(x.poster)} className="w-full h-full object-cover" />}</div>
            <div className="p-3"><div className="font-semibold text-[15px]">{x.name}</div><div className="text-[12px] text-muted truncate">{x.meta?.requestedUrl?.replace(/^https?:\/\//, "") || "still only"}</div></div>
          </button>
        ))}
      </Grid>
      {c && <><H2>All files of {c.name}</H2><Grid min={180}>{c.files.map((f) => <FileTile key={f.path} f={f} />)}</Grid></>}
    </Scroll>
  );
}
