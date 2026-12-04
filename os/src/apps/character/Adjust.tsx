// Change it: what can be changed, where it lives, and the exact sentence to ask Claude.
import { fsUrl, type CharacterInfo } from "../../lib/api";
import { H2, Header, cx } from "../../ui/kit";
import { CH, CopyLine, File, P, useTab } from "./shared";

const POSE_WHEN: Record<string, string> = {
  rest: "Between sentences", talk: "While talking, when no gesture fits", explain: "A sentence that explains something", open: "Offering or presenting", one: "A number, “first”", two: "“Two”, “second”, “اتنين”",
  three: "“Three”, “third”, “تلاتة”", raise: "A short strong sentence", point: "“This”, “look”, “here”, “بص”", pointL: "Pointing left on purpose", shrug: "A question", together: "Bringing things together",
  wave: "“Hi”, “hello”, “أهلا”", think: "A question, half of the time", thumbs: "“Great”, “exactly”, “تمام”", chest: "“I”, “me”, on purpose",
};

export default function Adjust({ ch }: { ch: CharacterInfo }) {
  const tab = useTab();
  const rows: { want: string; how: string; file: string; ask: string }[] = [
    { want: "Different clothes, hair or face", how: "Make the 5 images again with the new description, then build.", file: "hybrid/sheets.json (_style.person)", ask: "Change the pixel character’s clothes to a navy hoodie: update the description in sheets.json and give me the prompts to generate again." },
    { want: "A new gesture", how: "Make one more sheet with the gesture, add it to the list, build, then say which words trigger it.", file: "hybrid/sheets.json, hybrid/pack.py (POSES), scripts/lib/lipsync.js", ask: "Add a gesture to the pixel character: hands together like asking please. Write the sheet prompt for me, then connect it to the words “please” and “من فضلك”." },
    { want: "A gesture at another moment", how: "Add it to the video’s own list: a time, a pose, how long.", file: "beats.js (acts) of the video or its pixel version", ask: "In this video, make the character wave at 0:12 and point at the board at 0:31." },
    { want: "More or fewer gestures", how: "Reels already use the lively setting. Another seed gives another choice of gestures.", file: "beats.js (seed, acts)", ask: "The character moves too much in this video. Use fewer gestures and another seed." },
    { want: "The room", how: "The wall, shelves, desk, lamp and the frame on the wall are drawn by code, so any of them can change without new images.", file: "system/studio.py", ask: "Change the pixel studio: remove the plant on the desk and make the wall dark blue. Show me the room before you rebuild anything." },
    { want: "Where the character sits, how close", how: "Reels: the window is 6 times, the close-up 12 times the drawn size. Long videos: the face is placed where yours was.", file: "scripts/lib/pixel-speaker.js (REEL, CAM)", ask: "Make the character a little bigger in the reel window." },
    { want: "The mouth moves too early or too late", how: "The mouth follows the voice loudness and the time of each word. Fix the word times first.", file: "transcript.json, scripts/lib/lipsync.js", ask: "The lips are late at 0:20 in this video. Check the word times there." },
    { want: "A second character", how: "Another person, or you in other clothes, kept beside this one and chosen per video.", file: "looks/, h.look() in beats.js", ask: "Build the images in the inbox as a second look called office, without replacing the current character." },
  ];
  return <>
    <Header title="Change it" sub="Everything about the character that can change, where it lives, and a sentence to paste into Claude. Click a sentence to copy it." />
    <div className="mt-5 rounded-xl border border-line bg-surface overflow-hidden">
      {rows.map((r, i) => (
        <div key={r.want} className={cx("grid gap-x-6 gap-y-2 px-4 py-3.5 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-start", i > 0 && "border-t border-line")}>
          <div><h2 className="text-[14.5px] font-semibold">{r.want}</h2><p className="mt-1 text-[13.5px] text-fg/85 leading-relaxed">{r.how}</p><p className="mt-1 text-[12px] text-muted font-mono break-words">{r.file}</p></div>
          <CopyLine mono={false} text={r.ask} />
        </div>
      ))}
    </div>

    <H2>The poses, and when each one is used</H2>
    <P>The words choose the pose. “Two” raises two fingers, a question shrugs, “look” points. It works in English and Arabic. A pose with two pictures uses either, so it does not repeat.</P>
    <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(210px, 100%), 1fr))" }}>
      {Object.entries(ch.poses).map(([name, bodies]) => (
        <figure key={name} className="rounded-xl border border-line bg-surface overflow-hidden">
          <div className="checker flex justify-center aspect-[2/1]">{bodies.slice(0, 2).map((b) => <div key={b} className="h-full w-1/2 overflow-hidden"><img src={fsUrl(CH + (b === "master" ? "assets/character/master/master.png" : `assets/character/gestures/front/${b}.png`))} alt={b} loading="lazy" className="pixelated w-full h-full object-cover" /></div>)}</div>
          <figcaption className="px-3 py-2"><span className="font-mono text-[12.5px] font-medium">{name}</span><span className="block text-[12.5px] text-muted leading-snug mt-0.5">{POSE_WHEN[name] || "On purpose, from beats.js"}</span></figcaption>
        </figure>
      ))}
    </div>

    <H2>The {ch.mouths.length} mouths</H2>
    <P>The letters are the standard ones animators use. X is silence; A is “m, b, p”; B is teeth together; C and D are open; E and F are rounded. Arabic letters use the same eight.</P>
    <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(120px, 45%), 1fr))" }}>
      {ch.mouths.map((m) => (
        <figure key={m} className="rounded-xl border border-line bg-surface overflow-hidden"><div className="bg-[#5d5852] aspect-square overflow-hidden"><img src={fsUrl(CH + `assets/character/mouths/${m}.png`)} alt={m} loading="lazy" className="pixelated w-full h-full object-cover scale-[1.35]" /></div><figcaption className="px-3 py-1.5 font-mono text-[12px]">{m}</figcaption></figure>
      ))}
    </div>
    <p className="mt-6 text-[13px] text-muted">After changing images: <button onClick={() => tab("import")} className="text-brand font-medium hover:underline">build the character</button>, then convert a video again so it uses the new one. Older videos keep their look until they are built again. The rig itself is <File>library/character/pixel-rig.js</File>.</p>
  </>;
}
