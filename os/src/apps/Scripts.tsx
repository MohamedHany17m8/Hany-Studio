// Scripts: the production pipeline as a map, each npm command with what it does (its own header comment) and what it made in
// this project. (The site shows; commands are run by Claude.)
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Play } from "lucide-react";
import { useIndex, fsUrl, liveCompUrl, type FileEntry, type Index } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { Code, CopyBtn, FileTile, Grid, H2, Header, Pill, Scroll, WhenVisible, cx } from "../ui/kit";
import { LiveThumb } from "../ui/live";

const PIPES: { name: string; tone: string; steps: { s: string; label: string }[] }[] = [
  { name: "Reel", tone: "#b08a10", steps: [{ s: "reel:new", label: "Scaffold" }, { s: "capture", label: "Record pages" }, { s: "media:prep", label: "Prepare clips" }, { s: "speaker:frame", label: "Frame speaker" }, { s: "reel:captions", label: "Captions" }, { s: "reel:build", label: "Build" }, { s: "reel:check", label: "Check" }, { s: "reel:render", label: "Render" }, { s: "reel:verify", label: "Verify" }] },
  { name: "Long-form", tone: "#13957b", steps: [{ s: "video:new", label: "Scaffold" }, { s: "video:build", label: "Build" }, { s: "reel:check", label: "Check" }, { s: "reel:render", label: "Render" }, { s: "reel:verify", label: "Verify" }] },
  { name: "Learn", tone: "var(--color-brand)", steps: [{ s: "ref:analyze", label: "Analyze a reference" }, { s: "ref:sheet", label: "Zoom sheet" }] },
  { name: "Library", tone: "var(--color-muted)", steps: [{ s: "lf:gallery", label: "Gallery" }, { s: "motion:lint", label: "Motion lint" }, { s: "doctor", label: "Doctor" }] },
];

type Out = { files?: FileEntry[]; live?: { slug: string; file: string; w: number; h: number }[]; note?: string };
function effect(ix: Index, s: string): Out {
  const ap = ix.projects.find((p) => p.name === "apinex-reel");
  const f = (path: string): FileEntry => ({ path, name: path.split("/").pop()!, size: 0, mtime: 0, kind: /\.(mp4|webm)$/.test(path) ? "video" : /\.(png|jpg|gif|svg)$/.test(path) ? "image" : /\.json$/.test(path) ? "json" : "code" });
  const short = ix.references.find((r) => r.name === "short-1");
  switch (s) {
    case "reel:new": return { files: ix.templates.find((t) => t.name === "reel-vertical")?.files, note: "Copies this template into video-projects/<slug>." };
    case "video:new": return { files: ix.templates.find((t) => t.name === "longform-horizontal")?.files, note: "Copies this template into video-projects/<slug>." };
    case "capture": return { files: ix.captures.filter((c) => c.video).slice(0, 6).map((c) => f(c.video!)), note: "Writes captures/<name>.mp4 + .png + .json." };
    case "media:prep": { const c = ix.captures.find((x) => x.original); return { files: c ? [f(c.original!), f(c.video!)] : [], note: "Raw recording, then the prepared clip: 30 fps, a keyframe every second." }; }
    case "speaker:frame": return { files: [f("video-projects/apinex-reel/speaker-framing.json"), ...(ap?.snapshots.slice(0, 3) || [])], note: "Measures the speaker against the reference and writes the framing." };
    case "reel:build": case "video:build": return { live: (ap?.compositions || []).slice(0, 6).map((c) => ({ slug: "apinex-reel", file: c.name, w: 1080, h: 1920 })), note: "beats.js becomes one composition per layer, plus index.html." };
    case "reel:captions": return { live: [{ slug: "apinex-reel", file: "captions.html", w: 1080, h: 1920 }], note: "Fills the captions component from transcript.json." };
    case "reel:render": return { files: ix.projects.flatMap((p) => p.renders.slice(0, 1)), note: "HyperFrames renders the MP4 into renders/." };
    case "reel:verify": return { files: ix.projects.flatMap((p) => p.renderImages).slice(0, 6), note: "Proves every video is on screen in the MP4, checks the last frames." };
    case "ref:analyze": return { files: short?.sheets.filter((x) => x.name.startsWith("contact")).slice(0, 4), note: "Writes meta, cuts, palette, motion, contact sheets and frames into references/<name>." };
    case "ref:sheet": return { files: short?.sheets.filter((x) => x.name.startsWith("zoom")).slice(0, 4), note: "A dense zoom-in sheet of one moment, to read fast animations." };
    case "lf:gallery": return { files: ix.catalogue ? [f(ix.catalogue)] : [], note: "Renders every long-form component on its defaults into one catalogue." };
    default: return {};
  }
}

export default function Scripts() {
  const ix = useIndex();
  const [sel, setSel] = useParam("script", "reel:build");
  if (!ix) return null;
  const s = ix.scripts.npm.find((x) => x.name === sel) || ix.scripts.python.find((x) => x.name === sel);
  const out = s ? effect(ix, s.name) : {};
  const usedBy = ix.skills.filter((k) => s && k.scripts.includes(s.name));
  return (
    <>
      <Scroll>
        <Header title="Pipeline" sub="How a video gets made, command by command. Click a step to see what it does and what it produced here." />
        <div className="mt-5 space-y-3">
          {PIPES.map((p) => (
            <div key={p.name} className="flex items-center gap-2 flex-wrap">
              <span className="w-24 shrink-0 font-semibold text-[14px]" style={{ color: p.tone }}>{p.name}</span>
              {p.steps.map((st, i) => (
                <span key={i} className="flex items-center gap-2">
                  <button onClick={() => setSel(st.s)} className={cx("h-9 px-3 rounded-lg border text-left transition-colors duration-150", sel === st.s ? "bg-brand text-white border-brand" : "bg-surface border-line hover:border-line-strong")}>
                    <span className="block text-[13px] font-semibold leading-tight">{st.label}</span>
                  </button>
                  {i < p.steps.length - 1 && <ChevronRight size={16} className="text-faint" />}
                </span>
              ))}
            </div>
          ))}
        </div>
        {s && <>
          <div className="mt-8 rounded-2xl border border-line p-5 bg-surface">
            <div className="flex items-center gap-3 flex-wrap"><h2 className="font-semibold text-[24px] flex-1">{s.name}</h2><CopyBtn text={s.name.endsWith(".py") ? s.cmd : `npm run ${s.name}`} label="Copy command" />{s.file && <Pill tone="dim">{s.file} · {s.lines} lines</Pill>}</div>
            <div className="font-mono text-[13px] text-brand mt-2">{s.name.endsWith(".py") ? s.cmd : `npm run ${s.name}  →  ${s.cmd}`}</div>
            {s.header && <p className="mt-3 text-[14.5px] text-fg whitespace-pre-line leading-relaxed max-w-[80ch]">{s.header}</p>}
            {usedBy.length > 0 && <div className="mt-3 text-[13px] text-muted">Used by the skills <span className="text-fg font-medium">{usedBy.map((k) => k.name).join(", ")}</span></div>}
          </div>
          {(out.files?.length || out.live?.length) ? <>
            <H2>What it made in this project</H2>
            {out.note && <p className="text-[14px] text-muted mb-3">{out.note}</p>}
            {out.files && <Grid min={220}>{out.files.map((f) => <FileTile key={f.path} f={f} />)}</Grid>}
            {out.live && <Grid min={150}>{out.live.map((l) => (
              <div key={l.file} className="rounded-xl overflow-hidden border border-line bg-surface"><WhenVisible className="relative bg-monitor" style={{ aspectRatio: `${l.w}/${l.h}` }}><LiveThumb src={liveCompUrl(l.slug, l.file)} w={l.w} h={l.h} at="mid" /></WhenVisible><div className="px-2.5 py-1.5 text-[12px] font-medium truncate">{l.file}</div></div>))}
            </Grid>}
          </> : null}
          {s.file && <><H2>Source</H2><Code path={s.file} /></>}
        </>}
      </Scroll>
    </>
  );
}
