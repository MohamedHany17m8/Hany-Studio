// Skills: each skill in .claude/skills as what it does — its steps as a flow, what goes in and what comes out (real files from
// this project, playing), and the components, commands and files it uses.
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useIndex, fsUrl, liveUrl, type Index, type Skill } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { CopyBtn, Empty, FileTile, Grid, H2, Header, Markdown, Pill, Scroll, Tabs, Wave, WhenVisible, cx } from "../ui/kit";
import { LiveThumb } from "../ui/live";

type Media = { path: string; label: string } | { live: string; label: string } | { audio: string; label: string };
interface Show { before?: Media; after: Media; line: string }

// What each skill turns into what, using the project's own files. Paths that no longer exist are skipped.
function showcase(ix: Index, s: string): Show | null {
  const proj = (n: string) => ix.projects.find((p) => p.name === n);
  const latest = (n: string) => proj(n)?.renders[0]?.path;
  const ref = ix.references.find((r) => r.name === "short-1");
  const lf = ix.references.find((r) => r.name === "longform-1");
  const m = (path?: string | null, label = ""): Media | undefined => (path ? { path, label } : undefined);
  switch (s) {
    case "style-reel": return { before: m("video-projects/apinex-reel/assets/source.mp4", "your recording"), after: m(latest("apinex-reel"), "finished reel")!, line: "One continuous take goes in; a reel in the house style comes out: cut-out speaker, screens, cards, captions, sound." };
    case "style-longform": return { before: { audio: "video-projects/fde-roadmap-dev/assets/narration.wav", label: "narration" }, after: m(latest("fde-roadmap-dev"), "long-form video")!, line: "Narration goes in; a horizontal video comes out, presented by the pixel character with scenes on its words." };
    case "analyze-reference": return { before: m(ref?.video, "reference reel"), after: m(ref?.sheets.find((f) => f.name.startsWith("hook-sheet"))?.path || ref?.sheets[0]?.path, "measured sheets")!, line: "A reel you like goes in; measured facts, contact sheets, palette and a recipe come out." };
    case "captions": return { before: m("video-projects/apinex-reel/assets/source.mp4", "spoken words"), after: { live: "captions", label: "captions component" }, line: "The finished video is transcribed and every word lands on its moment, accent words in Midable yellow." };
    case "add-motion-sfx": return { after: { live: "list-highlight", label: "a graphic, timed" }, line: "Graphics from the library and sounds from the sfx map are placed on the beats." };
    case "finish-reel": return { before: m(proj("apinex-reel")?.renders[proj("apinex-reel")!.renders.length - 1]?.path, "first render"), after: m(latest("apinex-reel"), "verified final")!, line: "Check, render, verify the MP4, then save what was learned back into the library." };
    case "motion-standard": return { after: { live: "title-typed", label: "eases out, nothing pops" }, line: "Every element eases out: fast start, soft landing. Open Brand → Motion to see the curves." };
    case "new-reel": return { after: { live: "cover-panel", label: "template start" }, line: "A new folder with the brief, the 8-beat plan and the house tokens." };
    case "reel-context": return { after: m(proj("apinex-reel")?.brief, "REEL-BRIEF.md")!, line: "The brief keeps the concept, script, visual plan and component choices while a reel is planned." };
    case "pixel-art-studio": return { before: m(ix.character.groups.find((g) => g.name.includes("references"))?.files[0]?.path, "reference"), after: m(ix.character.groups.find((g) => g.name === "output/animation-previews")?.files.find((f) => f.name === "talking.gif")?.path, "pixel sprite")!, line: "Sprites, palettes and animations drawn pixel by pixel with Python." };
    default: return lf ? null : null;
  }
}

function MediaView({ m, tall }: { m: Media; tall?: boolean }) {
  if ("live" in m) return <div className={cx("relative rounded-xl overflow-hidden border border-line bg-monitor", tall ? "h-[380px] max-w-full aspect-[9/16]" : "aspect-video w-full")}><WhenVisible className="absolute inset-0"><iframe src={liveUrl(m.live)} className="absolute inset-0 w-full h-full" /></WhenVisible></div>;
  if ("audio" in m) return <div className="w-full max-w-[320px] rounded-xl border border-line p-4 bg-surface"><Wave path={m.audio} height={70} /></div>;
  const p = m.path;
  if (/\.(mp4|webm)$/i.test(p)) return <video src={fsUrl(p)} controls muted loop playsInline preload="metadata" className={cx("rounded-xl border border-line bg-monitor", tall ? "h-[380px] w-auto" : "max-h-[380px] max-w-full w-auto")} />;
  if (/\.md$/i.test(p)) return <div className="w-full max-w-[420px] h-[380px] overflow-auto rounded-xl border border-line p-5 bg-surface text-[13px]"><Markdown path={p} /></div>;
  return <img src={fsUrl(p)} className={cx("rounded-xl border border-line bg-monitor max-h-[380px] max-w-full w-auto", p.endsWith(".gif") && "pixelated h-[380px]")} />;
}

function Flow({ s }: { s: Skill }) {
  const steps = s.steps.filter((x) => x.n != null).length >= 2 ? s.steps.filter((x) => x.n != null) : s.steps;
  const [open, setOpen] = useState<number | null>(null);
  const sections = useMemo(() => s.body.split(/^##\s+/m).slice(1), [s.body]);
  if (!steps.length) return <Empty>This skill is one instruction sheet without numbered steps. Read it under “Instructions”.</Empty>;
  const numbered = steps.some((x) => x.n != null);
  return (
    <div>
      <div className="flex flex-wrap items-stretch gap-y-3">
        {steps.map((st, i) => (
          <div key={i} className="flex items-center">
            <button onClick={() => setOpen(open === i ? null : i)} className={cx("text-left w-[178px] min-h-[92px] rounded-xl border shadow-[var(--shadow-card)] p-3 transition-colors duration-150", open === i ? "bg-brand text-white border-brand" : "bg-surface border-line hover:border-brand")}>
              {numbered && <div className={cx("font-mono text-[12px]", open === i ? "text-muted" : "text-brand")}>{st.n ?? "·"}</div>}
              <div className="font-semibold text-[14px] leading-tight mt-1">{st.title.replace(/\(.*?\)/g, "").trim()}</div>
            </button>
            {i < steps.length - 1 && <ChevronRight size={20} className="mx-1 text-faint shrink-0" />}
          </div>
        ))}
      </div>
      {open != null && <div className="mt-4 rounded-2xl border border-line p-5 bg-surface"><Markdown text={"## " + (sections.find((x) => x.startsWith(steps[open].n != null ? steps[open].n + "." : steps[open].title)) || sections[open] || "")} /></div>}
    </div>
  );
}

export default function Skills() {
  const ix = useIndex();
  const open = useOS((s) => s.open);
  const [sel] = useParam("skill", "style-reel");
  const [tab, setTab] = useParam<"overview" | "doc">("view", "overview");
  if (!ix) return null;
  const s = ix.skills.find((x) => x.name === sel) || ix.skills[0];
  const show = showcase(ix, s.name);
  const comps = ix.components.filter((c) => s.components.includes(c.name));
  return (
    <>
      <Scroll>
        <Header title={s.name} sub={s.description}><CopyBtn text={"/" + s.name} label={"/" + s.name} /></Header>
        <div className="mt-5"><Tabs value={tab} onChange={setTab} tabs={[{ id: "overview", label: "What it does" }, { id: "doc", label: "Instructions", count: s.lines }]} /></div>
        {tab === "doc" ? <div className="mt-6"><Markdown text={s.body} /></div> : (
          <>
            {show && (
              <>
                <H2>What goes in, what comes out</H2>
                <p className="text-[14.5px] text-fg max-w-[70ch] mb-4">{show.line}</p>
                <div className="flex items-center gap-5 flex-wrap">
                  {show.before && <div className="flex flex-col gap-2"><MediaView m={show.before} tall /><span className="text-[13px] text-muted">{show.before.label}</span></div>}
                  {show.before && <span className="w-12 h-12 rounded-full bg-brand text-white grid place-items-center shrink-0"><ArrowRight size={22} strokeWidth={2.6} /></span>}
                  {show.after && <div className="flex flex-col gap-2"><MediaView m={show.after} tall /><span className="text-[13px] text-brand font-medium">{show.after.label}</span></div>}
                </div>
              </>
            )}
            <H2>Steps</H2>
            <Flow s={s} />
            {comps.length > 0 && <><H2>Components it uses</H2>
              <Grid min={170}>{comps.map((c) => (
                <button key={c.name} onClick={() => open("library", { component: c.name }, "Library")} className="text-left rounded-xl overflow-hidden border border-line hover:border-line-strong bg-surface">
                  <WhenVisible className="relative bg-monitor" style={{ aspectRatio: c.h > c.w ? "9/16" : "16/9" }}><LiveThumb src={liveUrl(c.name)} w={c.w} h={c.h} at={Math.min(3, c.duration * 0.6)} /></WhenVisible>
                  <div className="px-2.5 py-2 text-[13px] font-medium">{c.name}</div>
                </button>))}
              </Grid></>}
            {s.scripts.length > 0 && <><H2>Commands it runs</H2>
              <div className="flex flex-wrap gap-2">{s.scripts.map((x) => <button key={x} onClick={() => open("scripts", { script: x }, "Scripts")} className="h-9 px-3.5 rounded-lg border border-line bg-surface hover:bg-sunken font-mono text-[13px]">npm run {x}</button>)}</div></>}
            {s.files.length > 0 && <><H2>Files it relies on</H2>
              <div className="flex flex-wrap gap-2">{s.files.map((f) => <button key={f} onClick={() => open("viewer", { path: f }, f.split("/").pop())} className="h-8 px-3 rounded-full bg-sunken hover:bg-sunken font-mono text-[12px]">{f}</button>)}</div></>}
            {s.others.length > 0 && <><H2>Bundled with it</H2><Grid min={180}>{s.others.slice(0, 24).map((f) => <FileTile key={f.path} f={f} />)}</Grid></>}
            <div className="mt-8"><Pill tone="dim">{s.path}</Pill></div>
          </>
        )}
      </Scroll>
    </>
  );
}
