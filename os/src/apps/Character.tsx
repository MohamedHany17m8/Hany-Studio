// Character: the pixel presenter. The live rig (pixel-character component on the hybrid look), its animations, sprite sheets
// and every sprite folder, drawn pixel-sharp; plus the README / SPEC / prompts.
import { useState } from "react";
import { useIndex, fsUrl, liveUrl } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { CopyBtn, Grid, H2, Header, Markdown, Pill, Scroll, Tabs, cx } from "../ui/kit";
import { LiveStage } from "../ui/live";

export default function Character() {
  const ix = useIndex();
  const open = useOS((s) => s.open);
  const [tab] = useParam<"live" | "sprites" | "docs">("tab", "live");
  const [doc, setDoc] = useState(0);
  const [bg, setBg] = useState<"checker" | "mat" | "dark">("checker");
  if (!ix) return null;
  const ch = ix.character;
  const gifs = ch.groups.flatMap((g) => g.files).filter((f) => f.name.endsWith(".gif"));
  const hybrid = ch.groups.filter((g) => !g.name.includes("procedural") && !g.name.startsWith("output") && !g.name.includes("references"));
  const legacy = ch.groups.filter((g) => g.name.includes("procedural") || g.name.startsWith("output"));
  const refs = ch.groups.filter((g) => g.name.includes("references"));
  const bgc = { checker: "checker", mat: "reel-mat", dark: "bg-monitor" }[bg];
  const sprite = (f: { path: string; name: string }) => (
    <button key={f.path} onClick={() => open("viewer", { path: f.path }, f.name)} className="rounded-lg overflow-hidden border border-line hover:border-line-strong text-left">
      <div className={cx("aspect-square grid place-items-center p-2", bgc)}><img src={fsUrl(f.path)} loading="lazy" className="pixelated max-w-full max-h-full" /></div>
      <div className="px-2 py-1 text-[11px] font-mono text-muted truncate bg-surface">{f.name}</div>
    </button>
  );
  const section = (gs: typeof hybrid) => gs.map((g) => (
    <div key={g.name}><H2 right={<span className="font-mono text-[12px] text-muted">{g.files.length}</span>}>{g.name.replace("assets/", "").replace(/\//g, " / ")}</H2>
      <Grid min={g.files[0]?.name.includes("sheet") || g.name.includes("sprite") || g.name.includes("previews") ? 260 : 110}>{g.files.map(sprite)}</Grid></div>
  ));
  return (
    <Scroll>
      <Header title="The pixel presenter" sub="Your pixel-art double for long-form videos: lip-synced, gesturing, in the pixel studio. Art comes from the hybrid pipeline (AI sheets cleaned up into one grid and one palette).">
        <Pill tone="lf">library/character</Pill><CopyBtn text="pixel-character" />
      </Header>
      <div className="mt-5 flex items-center gap-4 flex-wrap">
        {tab === "sprites" && <div className="flex gap-1 ml-auto">{(["checker", "mat", "dark"] as const).map((b) => <button key={b} onClick={() => setBg(b)} className={cx("h-8 px-3 rounded-full text-[12px] font-medium border", bg === b ? "bg-brand text-white border-line-strong" : "border-line")}>{b === "checker" ? "Transparent" : b === "mat" ? "On the mat" : "Dark"}</button>)}</div>}
      </div>
      <div className="mt-6">
        {tab === "live" && <>
          <LiveStage src={liveUrl("pixel-character")} w={1920} h={1080} maxH={560} />
          {gifs.length > 0 && <><H2>Animations</H2><Grid min={170}>{gifs.map((f) => (
            <div key={f.path} className="rounded-xl overflow-hidden border border-line bg-surface"><div className="checker aspect-square grid place-items-center"><img src={fsUrl(f.path)} className="pixelated w-full h-full object-contain" /></div><div className="px-3 py-2 text-[13px] font-medium">{f.name.replace(".gif", "").replace(/-/g, " ")}</div></div>))}
          </Grid></>}
          <H2>Looks</H2><div className="flex gap-2 flex-wrap">{ch.looks.map((l) => <button key={l.path} onClick={() => open("viewer", { path: l.path }, l.name)} className="h-8 px-3 rounded-full bg-sunken hover:bg-sunken font-mono text-[12px]">{l.name}</button>)}</div>
        </>}
        {tab === "sprites" && <>{section(hybrid)}{refs.length > 0 && <div className="mt-10"><div className="text-[13px] text-muted">References the art was made from</div>{section(refs)}</div>}
          {legacy.length > 0 && <div className="mt-10 opacity-75"><div className="text-[13px] text-muted">Older procedural model (replaced by the hybrid art) and generated previews</div>{section(legacy)}</div>}</>}
        {tab === "docs" && <><Tabs value={String(doc)} onChange={(v) => setDoc(+v)} tabs={ch.docs.map((d, i) => ({ id: String(i), label: d.replace("library/character/", "") }))} /><div className="mt-6"><Markdown path={ch.docs[doc]} /></div></>}
      </div>
    </Scroll>
  );
}
