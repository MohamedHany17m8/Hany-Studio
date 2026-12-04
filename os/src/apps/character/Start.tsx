// Start here: what the pixel character is, the two versions, the whole way from nothing to a finished video.
import { ArrowRight } from "lucide-react";
import { liveUrl, type Index } from "../../lib/api";
import { useOS } from "../../lib/store";
import { Button, Card, H2, Header, Pill, cx } from "../../ui/kit";
import { LiveStage } from "../../ui/live";
import { CH, CopyLine, File, P, Pic, useTab } from "./shared";

export default function Start({ ix }: { ix: Index }) {
  const ch = ix.character, tab = useTab(), go = useOS((s) => s.go);
  const core = ch.sheets.filter((s) => s.need === "core"), extra = ch.sheets.length - core.length;
  const steps: { title: string; what: string; get: string; to?: [string, string]; cmd?: string }[] = [
    { title: "Install", what: "One command downloads everything the project needs.", get: "a working project", cmd: "npm run setup" },
    { title: "Make the images", what: `Copy ${core.length} prompts into ChatGPT, Codex or Gemini. Each one gives you one image.`, get: `${core.length} images`, to: ["images", "Open the prompts"] },
    { title: "Put them here", what: "Drop each image on its card. The studio saves it with the right name in the inbox folder.", get: "images in the inbox", to: ["images", "Open the cards"] },
    { title: "Build the character", what: "One button cleans the images into real pixel art and finds the mouth and the eyes in each one.", get: `${ch.bodyCount} poses that can talk`, to: ["import", "Build it"] },
    { title: "Change what you want", what: "The clothes, the gestures, the room: where each one lives and what to ask for.", get: "your own character", to: ["adjust", "See what can change"] },
    { title: "Put it in a video", what: "Convert a video you already made, or start from a voice recording with no camera at all.", get: "a video without your face", to: ["convert", "Convert a video"] },
  ];
  const words: [string, string][] = [
    ["Sheet", "One image from the image model, with several drawings in a grid (for example 6 gestures)."],
    ["Sprite", "One drawing cut out of a sheet and cleaned: real pixels, transparent background."],
    ["Inbox", "The folder your images go in. Only the build reads it."],
    ["Palette", `The ${ch.palette.length} colours every sprite may use. This is why ${ch.bodyCount} separate drawings look like one person.`],
    ["Rig", "The small program that draws the character for every frame: the right pose, mouth and blink."],
    ["Mouth shape", `One of ${ch.mouths.length} drawings of the mouth. Each sound you say has one (“ah” is open, “m” is closed).`],
    ["Lip sync", "The list that says which mouth to show at which moment, made from your voice and the transcript."],
    ["Gesture", "A pose chosen by your words: “two” raises two fingers, a question shrugs."],
  ];
  return <>
    <Header title="The pixel character, from A to Z" sub="A pixel-art version of you that talks with your voice. There is no camera and no animation by hand: it is a set of drawings, and the project shows the right one for every sound you say." />
    <div className="mt-6 grid gap-6 min-[1180px]:grid-cols-[minmax(0,1.65fr)_minmax(280px,1fr)] items-start">
      <LiveStage src={liveUrl("pixel-character")} w={1920} h={1080} maxH={480} />
      <div>
        <h2 className="text-[16px] font-semibold tracking-[-0.01em]">What you are watching</h2>
        <P className="mt-2">This is not a video. It is drawn live from pictures, in three layers:</P>
        <ul className="mt-3 space-y-2.5 text-[13.5px] leading-snug">
          <li className="flex gap-3"><b className="font-mono text-[18px] leading-none w-8 text-right shrink-0 tabular">{ch.bodyCount}</b><span>poses: hands on the desk, pointing, counting, thinking, waving.</span></li>
          <li className="flex gap-3"><b className="font-mono text-[18px] leading-none w-8 text-right shrink-0 tabular">{ch.mouths.length}</b><span>mouths, drawn on top of every pose. They follow the voice.</span></li>
          <li className="flex gap-3"><b className="font-mono text-[18px] leading-none w-8 text-right shrink-0 tabular">2</b><span>eyelids, half closed and closed, so it blinks.</span></li>
        </ul>
        <P className="mt-3">You make {core.length} images. The project makes everything else.</P>
        <div className="mt-4 flex gap-2 flex-wrap"><Button variant="primary" onClick={() => tab("images")}>Make your own</Button><Button onClick={() => tab("convert")}>Convert a video</Button></div>
      </div>
    </div>

    <H2>The whole way, in order</H2>
    <ol className="grid gap-3 min-[720px]:grid-cols-2 min-[1180px]:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.title} className="bg-surface border border-line rounded-xl p-4 flex flex-col">
          <div className="flex items-center gap-2.5"><span className="w-6 h-6 rounded-full bg-brand text-white grid place-items-center font-mono text-[12px] shrink-0">{i + 1}</span><h3 className="text-[14.5px] font-semibold">{s.title}</h3></div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-fg/85">{s.what}</p>
          <p className="mt-1.5 text-[12.5px] text-muted">You get {s.get}.</p>
          <div className="mt-auto pt-3">{s.cmd ? <CopyLine text={s.cmd} /> : s.to && <button onClick={() => tab(s.to![0])} className="text-[13px] font-medium text-brand hover:underline inline-flex items-center gap-1">{s.to[1]}<ArrowRight size={14} /></button>}</div>
        </li>
      ))}
    </ol>

    <H2>Two characters: 2D and 3D</H2>
    <P>There are two in the project. They were made in opposite ways. The 2D one is in the videos.</P>
    <div className="mt-4 grid gap-4 min-[860px]:grid-cols-2">
      {[
        { t: "2D character", tag: "Used in the videos", tone: "lf" as const, img: CH + "output/previews/hybrid-studio.png", rows: [["Who draws it", "An image model (ChatGPT, Codex, Gemini)"], ["What you give", "Written prompts and 3 attached images"], ["What the code does", "Cleans the drawings into one size and one palette"], ["Good at", "Looking like a person, drawn with taste"], ["Weak at", "Every new pose needs a new image"]], to: "images", link: "Its prompts and images" },
        { t: "3D character", tag: "Replaced; its room is still used", tone: "dim" as const, img: CH + "assets/previews/scene-explaining@4x.png", rows: [["Who draws it", "Python code written by Claude Code"], ["What you give", "One long prompt, a style picture, photos"], ["What the code does", "Poses a 3D model and renders it straight to pixels"], ["Good at", "Any angle or pose, always the same person"], ["Weak at", "The shirt clung to the body and the face looked childish"]], to: "3d", link: "Its prompt and how it works" },
      ].map((c) => (
        <Card key={c.t} pad={false} className="overflow-hidden flex flex-col">
          <Pic path={c.img} className="rounded-none border-0 border-b" ratio="16/9" />
          <div className="p-4 flex-1 flex flex-col">
            <div className="flex items-center gap-2 flex-wrap"><h3 className="text-[15px] font-semibold">{c.t}</h3><Pill tone={c.tone}>{c.tag}</Pill></div>
            <dl className="mt-3 text-[13px] leading-snug">{c.rows.map(([k, v]) => <div key={k} className="grid grid-cols-[112px_1fr] min-[480px]:grid-cols-[132px_1fr] gap-3 py-1.5 border-b border-line last:border-0"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="mt-auto pt-3"><button onClick={() => tab(c.to)} className="text-[13px] font-medium text-brand hover:underline inline-flex items-center gap-1">{c.link}<ArrowRight size={14} /></button></div>
          </div>
        </Card>
      ))}
    </div>

    <H2>Two ways to make a video with it</H2>
    <div className="grid gap-4 min-[860px]:grid-cols-2">
      <Card><h3 className="text-[14.5px] font-semibold">From a video of you</h3>
        <P className="mt-1.5">Any reel, clip or long video made in this project. The studio finds its files, draws the character saying your words, and puts it where you were. Your voice, graphics, captions and sounds stay.</P>
        <div className="mt-3"><Button variant="primary" onClick={() => tab("convert")}>Open Convert videos</Button></div></Card>
      <Card><h3 className="text-[14.5px] font-semibold">From a voice only</h3>
        <P className="mt-1.5">A voice recording, or a voice made in ElevenLabs, with no camera. Make the project with this command, then ask Claude to make the video.</P>
        <div className="mt-3 space-y-2"><CopyLine text="npm run video:new -- my-video --audio C:/path/voice.mp3" /><CopyLine mono={false} text="Make a long-form pixel video from video-projects/my-video (use the style-longform skill)" /></div></Card>
    </div>

    <H2>Words you will see here</H2>
    <dl className="grid gap-x-8 min-[860px]:grid-cols-2">{words.map(([w, d]) => <div key={w} className="grid grid-cols-[104px_1fr] gap-3 py-2.5 border-b border-line text-[13.5px] leading-snug"><dt className="font-semibold">{w}</dt><dd className="text-fg/85">{d}</dd></div>)}</dl>

    <H2>Where everything is</H2>
    <div className="rounded-xl border border-line bg-surface overflow-hidden">
      {([["hybrid/sheets.json", "Every 2D prompt, in one file", "images"], ["hybrid/attach/", "The 3 images you attach to every prompt", "images"], ["hybrid/inbox/", "Where your generated images go (stays on your computer)", "images"],
        ["hybrid/importer.py", "Turns the images into clean sprites", "import"], ["hybrid/pack.py", "Turns the sprites into the rig: mouths, blinks, poses", "import"], ["assets/character/", `The clean 2D sprites (${ch.hybridCount} files)`, "sprites"],
        ["looks/hybrid.parts.json", "The finished character: the one file videos draw from", "import"], ["pixel-rig.js", "Draws the character, frame by frame", "adjust"], ["system/", "The 3D model, its prompt and the studio room", "3d"]] as const).map(([f, d, t], i) => (
        <button key={f} onClick={() => tab(t)} className={cx("w-full text-left grid min-[720px]:grid-cols-[220px_1fr] gap-x-4 gap-y-0.5 px-4 py-2.5 hover:bg-sunken transition-colors duration-150", i > 0 && "border-t border-line")}><span className="font-mono text-[12.5px]">{f}</span><span className="text-[13.5px] text-muted">{d}</span></button>
      ))}
    </div>
    <p className="mt-2 text-[12.5px] text-muted">All inside <File>library/character</File>. {extra} more sheets are optional. <button className="text-brand font-medium hover:underline" onClick={() => go("files", { path: "library/character" })}>Open the folder</button></p>
  </>;
}
