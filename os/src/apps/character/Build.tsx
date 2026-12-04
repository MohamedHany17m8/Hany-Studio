// Build the character: what happens to an image after the image model made it, the button that does it, and how to check it.
import { useState } from "react";
import { Hammer } from "lucide-react";
import { fsUrl, type CharacterInfo } from "../../lib/api";
import { Button, Card, H2, Header, cx } from "../../ui/kit";
import { CH, CopyLine, File, JobSteps, P, Pic, usePixel, useTab } from "./shared";
import { stateOf } from "./Images";

const STEPS: [string, string][] = [["save", "Keep a copy of the character that is there now"], ["import", "Turn the images into clean sprites"], ["rig", "Find the mouth and eyes in every pose"], ["pictures", "Make the pictures to check"]];

export default function Build({ ch }: { ch: CharacterInfo }) {
  const tab = useTab(), px = usePixel();
  const [own, setOwn] = useState(false);
  const core = ch.sheets.filter((s) => s.need === "core"), missing = core.filter((s) => !s.inbox), fresh = ch.sheets.filter((s) => stateOf(s) === "new");
  const job = px.job?.kind === "build" ? px.job : null, busy = px.job?.state === "running";
  const v = px.done, notes = ch.sheets.flatMap((s) => s.notes.map((n) => ({ s, n })));
  const master = ch.sheets.find((s) => s.file === "01-master.png");
  return <>
    <Header title="Build the character" sub="What happens to the images after another model made them. One button does it, on this computer, in about a minute and a half. No AI is used here: it is the same result every time." />
    <div className="mt-5 grid gap-4 min-[1000px]:grid-cols-[minmax(0,1fr)_340px] items-start">
      <Card>
        <div className="flex items-start gap-4 flex-wrap">
          <div className="flex-1 min-w-[240px]">
            <h2 className="text-[15px] font-semibold">{missing.length ? `${missing.length} of ${core.length} needed images are missing` : fresh.length ? `${fresh.length} new image${fresh.length > 1 ? "s" : ""} in the inbox` : "Everything in the inbox is built"}</h2>
            <p className="mt-1 text-[13.5px] text-fg/85 leading-relaxed">{missing.length ? <>Missing: <span className="font-mono text-[12.5px]">{missing.map((s) => s.file).join(", ")}</span>. The inbox is on the computer where the images were made; a fresh copy of the project already has the built character.</> : "Building replaces the character in every video the next time that video is built. The one before is kept, so you can go back."}</p>
            <label className="mt-3 flex items-start gap-2.5 text-[13.5px] cursor-pointer"><input type="checkbox" checked={own} onChange={(e) => setOwn(e.target.checked)} className="mt-[3px] w-4 h-4 accent-[#3b3bf0]" /><span>This is another person <span className="text-muted">(take the colours from the new master image)</span></span></label>
          </div>
          <Button variant="primary" icon={<Hammer size={15} />} disabled={busy || missing.length > 0} onClick={() => px.build(own)}>{job?.state === "running" ? "Building" : "Build the character"}</Button>
        </div>
        {px.error && <p className="mt-3 text-[13px] text-warn">{px.error}</p>}
        {busy && !job && <p className="mt-3 text-[13px] text-muted">A video is being converted. Build when it is done.</p>}
        {job && <div className="mt-4"><JobSteps job={job} steps={STEPS} onStop={px.stop} /></div>}
      </Card>
      <Card><h2 className="text-[14px] font-semibold">In the terminal</h2>
        <div className="mt-2 space-y-2"><CopyLine label="Build" text="npm run character:build" /><CopyLine label="Another person" text="npm run character:build -- --own" /><CopyLine label="Go back to the one before" text="npm run character:build -- --restore" /></div></Card>
    </div>

    <H2>What happens to an image</H2>
    <ol className="grid gap-4 min-[720px]:grid-cols-2 min-[1180px]:grid-cols-4">
      {([
        ["1. The image you made", "Big, with soft edges and thousands of colours. Every image has a slightly different size of head.", master?.inbox?.path || master?.preview?.path, !master?.inbox, "bg-[#ff00ff]"],
        ["2. A clean sprite", `The magenta is removed, each cell is cut out, the head is scaled to exactly ${ch.headPx} pixels, and every colour is replaced by one of ${ch.palette.length}.`, CH + "assets/character/master/master.png", true, "checker"],
        ["3. Mouths and eyes", `In every pose the code finds the mouth and the eyes, removes them, and draws ${ch.mouths.length} mouths and 2 blinks in their place.`, CH + "output/previews/hybrid-rig-patches.png", true, "bg-[#5d5852]"],
        ["4. In the room", "The character sits between the wall and the desk. From here the rig can draw any frame of any video.", CH + "output/previews/hybrid-studio.png", true, "bg-monitor"],
      ] as const).map(([t, d, path, pixel, bg]) => (
        <li key={t}><div className={cx("rounded-lg overflow-hidden border border-line aspect-[4/3]", bg)}>{path && <img src={fsUrl(path) + "?v=" + v} alt="" loading="lazy" className={cx("w-full h-full", t[0] === "3" ? "object-cover object-left-top" : "object-contain", pixel && "pixelated")} />}</div>
          <h3 className="mt-2.5 text-[14px] font-semibold">{t}</h3><p className="mt-1 text-[13px] text-fg/85 leading-relaxed">{d}</p></li>
      ))}
    </ol>

    <H2>Before and after, sheet by sheet</H2>
    <div className="space-y-3">
      {[...core, ...ch.sheets.filter((s) => s.need !== "core")].filter((s) => s.preview).map((s) => (
        <div key={s.file} className="rounded-xl border border-line bg-surface p-3 grid gap-3 min-[860px]:grid-cols-[150px_minmax(0,240px)_minmax(0,1fr)] items-center">
          <div><h3 className="text-[13.5px] font-semibold">{s.title}</h3><p className="text-[12px] text-muted mt-0.5 font-mono break-all">{s.file}</p><p className="text-[12px] text-muted mt-0.5">{s.sprites.length} sprite{s.sprites.length === 1 ? "" : "s"}{s.need === "core" ? "" : ", extra"}</p></div>
          {s.inbox ? <Pic path={s.inbox.path} smooth ratio="3/2" bg="bg-[#ff00ff]" v={s.inbox.mtime} /> : <div className="rounded-lg border border-dashed border-line-strong aspect-[3/2] grid place-items-center text-[12px] text-muted p-3 text-center">The image is not on this computer</div>}
          <div className="flex gap-1.5 overflow-x-auto pb-1">{s.sprites.slice(0, 16).map((p) => <div key={p} className="checker shrink-0 w-[92px] h-[92px] rounded-md border border-line grid place-items-center" title={p}><img src={fsUrl(p) + "?v=" + v} alt="" loading="lazy" className="pixelated max-w-full max-h-full" /></div>)}</div>
        </div>
      ))}
    </div>

    <H2>Check it</H2>
    <P>Look at every pose with every mouth once. If a mouth sits in the wrong place or a pose looks like another person, that image needs to be made again.</P>
    <div className="mt-4 grid gap-4 min-[860px]:grid-cols-2">
      <Pic path={CH + "output/previews/hybrid-studio-gestures.png"} label="Gestures in the room" bg="bg-[#5d5852]" v={v} />
      <Pic path={CH + "output/previews/hybrid-overview.png"} label="Every sprite" bg="bg-[#5d5852]" v={v} ratio="16/9" />
    </div>
    {notes.length > 0 && <div className="mt-4 rounded-xl border border-line bg-surface p-4"><h3 className="text-[14px] font-semibold">The importer’s notes</h3><ul className="mt-2 space-y-1.5 text-[13.5px]">{notes.map(({ s, n }) => <li key={s.file + n}><span className="font-mono text-[12.5px] text-muted">{s.file}</span> {n}</li>)}</ul></div>}

    <H2>When something is wrong</H2>
    <dl className="rounded-xl border border-line bg-surface overflow-hidden">
      {[["A cell is empty", "The grid is not even. Ask for the same image again with “equal cells, one character per cell”."],
        ["A hand or elbow is cut off", "It touched the cell edge. Ask for “whole arms and hands inside the cell, with space around”."],
        ["Pink dots around the hair", "The background was not one flat colour. Ask for “pure magenta #FF00FF, no shadow, no gradient”."],
        ["One pose looks like another person", "Make that sheet again in a new chat with the three attachments. Do not edit the old one."],
        ["The head is bigger in one pose", "The importer reports it. Fine when a hand covers the chin; otherwise make the sheet again."],
        ["The mouth is in the wrong place", "The face is turned or a hand covers it. All gestures must face the viewer, mouth closed, lips visible."],
        ["The eyes do not blink", "Glasses, very narrow eyes or hair over the eyes hide them from the code. Tell Claude which pose."]].map(([a, b], i) => (
        <div key={a} className={cx("grid min-[720px]:grid-cols-[260px_1fr] gap-x-5 gap-y-0.5 px-4 py-2.5 text-[13.5px] leading-snug", i > 0 && "border-t border-line")}><dt className="font-medium">{a}</dt><dd className="text-fg/85">{b}</dd></div>))}
    </dl>

    <H2 right={<span className="text-[13px] text-muted">{ch.palette.length} colours</span>}>The palette</H2>
    <P>Every sprite uses only these. They come from the master image, the first time it is built.</P>
    <div className="mt-3 flex flex-wrap gap-1">{ch.palette.map((c) => <span key={c} title={c} className="w-8 h-8 rounded-md border border-line" style={{ background: c }} />)}</div>
    <p className="mt-6 text-[13px] text-muted">The code: <File>hybrid/importer.py</File>, <File>hybrid/pack.py</File>, <File>hybrid/overview.py</File>. <button onClick={() => tab("docs")} className="text-brand font-medium hover:underline">Read the full description</button></p>
  </>;
}
