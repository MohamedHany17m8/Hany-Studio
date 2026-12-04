// Overview: newest renders on their monitors, the workspace in numbers, every section, recent changes.
import { ArrowUpRight } from "lucide-react";
import { useIndex, fsUrl, ago, bytes } from "../lib/api";
import { useOS } from "../lib/store";
import { PAGES } from "./registry";
import { Card, H2, Pill, Scroll } from "../ui/kit";

export default function Home() {
  const ix = useIndex()!;
  const go = useOS((s) => s.go);
  const reels = ix.projects.filter((p) => p.renders.length).sort((a, b) => b.renders[0].mtime - a.renders[0].mtime);
  const renders = ix.projects.reduce((s, p) => s + p.renders.length, 0);
  const clips = ix.projects.filter((p) => p.meta?.parent && !p.pixelOf).length, pixel = ix.projects.filter((p) => p.pixelOf).length;   // reels cut from a long video sit in its clips folder
  const stats = [
    { label: "Videos", value: ix.projects.length - clips - pixel, page: "projects" as const },
    { label: "Renders", value: renders, page: "projects" as const },
    { label: "Components", value: ix.components.length, page: "library" as const },
    { label: "Skills", value: ix.skills.length, page: "skills" as const },
  ];
  const detail: Record<string, string> = {
    projects: `${ix.projects.length - clips - pixel} videos, ${clips} clips, ${pixel} pixel versions, ${renders} renders`, library: `${ix.components.filter((c) => c.family === "reel").length} reel, ${ix.components.filter((c) => c.family === "longform").length} long-form`,
    brand: `${ix.brand.tokens.length} tokens, ${ix.brand.fonts.length} fonts`, skills: `${ix.skills.length} skills`, captures: `${ix.captures.length} recordings`, references: `${ix.references.length} references`,
    sound: `${ix.sound.sfx.length} effects, ${ix.sound.music.length} music`, character: `${ix.character.groups.reduce((s, g) => s + g.files.length, 0)} sprites`, logos: `${ix.logos.length} logos`, scripts: `${ix.scripts.npm.length} commands`, files: "Every folder",
  };
  return (
    <Scroll>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[26px] min-[720px]:text-[30px] font-semibold tracking-[-0.03em] leading-tight">Overview</h1>
          <p className="text-muted mt-1">Your videos, the parts they are built from, and the tools that make them.</p>
        </div>
        <div className="grid grid-cols-4 bg-surface border border-line rounded-xl shadow-[var(--shadow-card)] divide-x divide-line">
          {stats.map((s) => (
            <button key={s.label} onClick={() => go(s.page)} className="px-4 min-[720px]:px-5 py-2.5 text-left hover:bg-sunken/60 first:rounded-l-xl last:rounded-r-xl">
              <div className="text-[18px] font-semibold tabular leading-tight">{s.value}</div>
              <div className="text-[12px] text-muted">{s.label}</div>
            </button>
          ))}
        </div>
      </div>

      <H2 right={<button onClick={() => go("projects")} className="text-[13px] text-brand hover:text-brand-deep font-medium flex items-center gap-1">All videos<ArrowUpRight size={14} /></button>}>Latest renders</H2>
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))" }}>
        {reels.map((p, i) => (
          <button key={p.name} onClick={() => go("projects", { project: p.name })} className="text-left group bg-surface border border-line rounded-xl overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-lift)] hover:border-line-strong transition-[box-shadow,border-color] duration-200">
            <div className="aspect-video bg-monitor relative">
              <video src={fsUrl(p.renders[0].path) + "#t=3"} muted autoPlay loop playsInline className="absolute inset-0 w-full h-full object-contain" />
              {i === 0 && <span className="absolute top-2.5 left-2.5"><Pill tone="live">Newest</Pill></span>}
            </div>
            <div className="p-3.5 flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[14.5px] truncate">{p.title}</div>
                <div className="text-[12.5px] text-muted truncate">{p.renders[0].name} · {ago(p.renders[0].mtime)}</div>
              </div>
              <Pill tone={p.format === "vertical" ? "reel" : "lf"}>{p.format === "vertical" ? "Reel 9:16" : "Long-form 16:9"}</Pill>
            </div>
          </button>
        ))}
      </div>

      <div className="grid gap-x-6 min-[1180px]:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <H2>Sections</H2>
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(240px, 100%), 1fr))" }}>
            {PAGES.filter((p) => p.nav && p.id !== "home").map((p) => {
              const Icon = p.icon;
              return (
                <button key={p.id} onClick={() => go(p.id)} className="text-left bg-surface border border-line rounded-xl p-3.5 flex gap-3 items-start hover:border-line-strong hover:shadow-[var(--shadow-lift)] transition-[box-shadow,border-color] duration-200">
                  <span className="w-9 h-9 rounded-lg bg-brand-soft text-brand grid place-items-center shrink-0"><Icon size={18} strokeWidth={1.9} /></span>
                  <span className="min-w-0"><span className="block font-semibold text-[14px]">{p.name}</span><span className="block text-[12.5px] text-muted leading-snug mt-0.5">{p.blurb}</span><span className="block text-[12px] text-faint mt-1">{detail[p.id]}</span></span>
                </button>
              );
            })}
          </div>
        </section>
        <section>
          <H2>Recent changes</H2>
          <Card pad={false}>
            <ul className="divide-y divide-line">
              {ix.git.commits.map((c) => <li key={c.hash} className="px-4 py-2.5"><div className="font-medium text-[13.5px] truncate">{c.subject}</div><div className="text-[12px] text-faint"><span className="font-mono">{c.hash}</span> · {c.when}</div></li>)}
            </ul>
            {ix.git.changed > 0 && <div className="px-4 py-2.5 border-t border-line text-[12.5px] text-muted bg-sunken/50 rounded-b-xl">{ix.git.changed} files changed since the last commit on <span className="font-medium text-fg">{ix.git.branch}</span></div>}
          </Card>
          <div className="mt-3 text-[12px] text-faint">{ix.projects.length} projects use {bytes(ix.projects.reduce((s, p) => s + p.size, 0))} on disk.</div>
        </section>
      </div>
    </Scroll>
  );
}
