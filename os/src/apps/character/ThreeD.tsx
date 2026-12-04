// The 3D character: the prompt that made it, how the code draws it, everything it made, and why the 2D one replaced it.
import { useState } from "react";
import { fsUrl, useText, type CharacterInfo } from "../../lib/api";
import { useOS } from "../../lib/store";
import { Card, CopyBtn, H2, Header, Markdown, cx } from "../../ui/kit";
import { CH, CopyLine, File, P, Pic, useTab } from "./shared";

export default function ThreeD({ ch }: { ch: CharacterInfo }) {
  const tab = useTab(), open = useOS((s) => s.open);
  const [full, setFull] = useState(false);
  const doc = useText(ch.threeD.prompt), prompt = doc ? doc.slice(doc.indexOf("\n---\n") + 5).trim() : "";
  const gifs = ch.groups.flatMap((g) => g.files).filter((f) => f.path.includes("animation-previews") && f.name.endsWith(".gif"));
  const sprites = ch.groups.filter((g) => g.name.includes("procedural")).reduce((n, g) => n + g.files.length, 0);
  return <>
    <Header title="The 3D character" sub="The first version. Claude Code wrote a 3D model of a person in Python and renders it straight to pixels, with no image model. It was replaced by the 2D one, and its room is still behind every video." />
    <div className="mt-5 grid gap-5 min-[1000px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-start">
      <Pic path={CH + "assets/previews/scene-explaining@4x.png"} ratio="16/9" />
      <div className="space-y-3">
        <Card><h2 className="text-[14.5px] font-semibold">What it can do</h2><P className="mt-1.5 text-[13.5px]">Ten head angles all the way round, 16 expressions, 15 gestures each way, 8 animations, full body and turnaround. {sprites} pictures, all from numbers in one file.</P></Card>
        <Card><h2 className="text-[14.5px] font-semibold">Why it was replaced</h2><P className="mt-1.5 text-[13.5px]">The shirt clung to the body and showed the belly, the calves looked wrong, and the face looked childish. Code has no taste: an image model draws a better person.</P></Card>
        <Card><h2 className="text-[14.5px] font-semibold">What is still used</h2><P className="mt-1.5 text-[13.5px]">The room: wall, shelves, iMac, desk, microphone and laptop. Changing it needs no new images.</P><button onClick={() => tab("adjust")} className="mt-1.5 text-[13px] font-medium text-brand hover:underline">How to change the room</button></Card>
      </div>
    </div>

    <H2>How it works</H2>
    <ol className="grid gap-4 min-[720px]:grid-cols-2 min-[1180px]:grid-cols-4">
      {[["One body", "Ellipsoids and capsules: head, jaw, nose, hair, neck, shirt, arms, hands with fingers, legs.", "character.py"],
        ["Numbers for a pose", "Where the hands go, which way the head turns, which expression. One line per pose.", "catalog.py"],
        ["Rays to pixels", "For every pixel, a ray finds which part it hits and how the light falls. One sample per pixel, so it is true pixel art.", "render3d.py"],
        ["Drawn face and checks", "Eyes, brows and mouth are drawn pixel by pixel on top, then every sprite is tested.", "qc.py"]].map(([t, d, f], i) => (
        <li key={t} className="rounded-xl border border-line bg-surface p-4"><h3 className="text-[14px] font-semibold">{i + 1}. {t}</h3><p className="mt-1 text-[13px] text-fg/85 leading-relaxed">{d}</p><p className="mt-2 font-mono text-[12px] text-muted">system/{f}</p></li>))}
    </ol>

    <H2 right={<div className="flex gap-2"><CopyBtn text={prompt} label="Copy the whole prompt" small /></div>}>The prompt that made it</H2>
    <P>Given to Claude Code with one style picture and photos of the person. Word for word. To make your own, change section 2 (the person) and section 3 (the room).</P>
    <div className={cx("mt-4 relative rounded-xl border border-line bg-surface p-5 overflow-hidden", !full && "max-h-[420px]")}>
      <Markdown text={prompt} />
      {!full && <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-surface to-transparent grid items-end justify-center pb-3"><button onClick={() => setFull(true)} className="h-8 px-3 rounded-lg border border-line-strong bg-surface text-[13px] font-medium hover:bg-sunken">Show all of it</button></div>}
    </div>

    {gifs.length > 0 && <><H2>Its animations</H2>
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(190px, 100%), 1fr))" }}>{gifs.map((f) => (
        <figure key={f.path} className="rounded-xl overflow-hidden border border-line bg-surface"><img src={fsUrl(f.path)} alt="" loading="lazy" className="pixelated w-full bg-[#5d5852]" /><figcaption className="px-3 py-1.5 text-[13px]">{f.name.replace(".gif", "").replace(/-/g, " ")}</figcaption></figure>))}</div></>}

    <H2>Everything it drew</H2>
    <div className="grid gap-4 min-[860px]:grid-cols-2">
      <Pic path={CH + "assets/sprite-sheets/overview.png"} label="The whole set" ratio="16/10" bg="bg-[#5d5852]" />
      <Pic path={CH + "assets/previews/master-character.png"} label="Model sheet: angles, palette, proportions" ratio="16/10" bg="bg-[#5d5852]" />
      {["heads", "expressions", "gestures-facing-right", "full-body"].map((n) => <Pic key={n} path={`${CH}assets/sprite-sheets/${n}.png`} label={n.replace(/-/g, " ")} ratio="16/10" bg="bg-[#5d5852]" />)}
    </div>

    <H2>Its files, and how to run it</H2>
    <div className="grid gap-4 min-[1000px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
      <div className="rounded-xl border border-line bg-surface overflow-hidden">{ch.threeD.files.map((f, i) => (
        <button key={f.path} onClick={() => open("viewer", { path: f.path })} className={cx("w-full text-left grid min-[720px]:grid-cols-[130px_1fr] gap-x-4 gap-y-0.5 px-4 py-2.5 hover:bg-sunken transition-colors duration-150", i > 0 && "border-t border-line")}><span className="font-mono text-[12.5px]">{f.name}</span><span className="text-[13px] text-muted leading-snug line-clamp-2">{f.about.split(/(?<=[.:])\s/)[0]}</span></button>))}</div>
      <div className="space-y-2"><CopyLine label="Draw everything (1 to 4 minutes)" text=".venv/Scripts/python.exe library/character/system/build.py" /><CopyLine label="Test every sprite" text=".venv/Scripts/python.exe library/character/system/qc.py" /><CopyLine label="Make the overview sheets" text=".venv/Scripts/python.exe library/character/system/sheets.py" />
        <p className="text-[13px] text-muted pt-1">Size, light and palette rules: <button onClick={() => open("viewer", { path: ch.threeD.spec })} className="text-brand font-medium hover:underline">the specification</button>. It needs <File>npm run setup</File> once.</p></div>
    </div>
  </>;
}
