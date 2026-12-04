// Make the images: the three attachments, every prompt ready to paste, and the place the finished image goes.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight, ImagePlus, UserRound } from "lucide-react";
import { copy, fsUrl, refreshIndex, type CharacterInfo, type Sheet } from "../../lib/api";
import { Button, Card, H2, Header, Pill, Segmented, cx } from "../../ui/kit";
import { CH, CopyLine, File, P, Pic, useTab } from "./shared";

export type SheetState = "missing" | "new" | "built" | "gone";
/** missing: no image yet; new: in the inbox, not built; built; gone: built before, the image is not on this computer. */
export const stateOf = (s: Sheet): SheetState => s.inbox ? (!s.preview || s.inbox.mtime > s.preview.mtime ? "new" : "built") : s.preview ? "gone" : "missing";
const STATE: Record<SheetState, [string, string]> = { missing: ["No image yet", "bg-sunken text-muted"], new: ["Ready to build", "bg-brand-soft text-brand-deep"], built: ["Built", "bg-sunken text-ok"], gone: ["Built, image not here", "bg-sunken text-muted"] };
const remember = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const keep = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };

/** The text to paste: style block + this sheet's prompt + background. */
export function promptFor(ch: CharacterInfo, s: Sheet, own: boolean, person: string) {
  const st = ch.style, lead = own ? (s.file === "01-master.png" ? st.ownMaster : st.own) : st.same;
  const mine = person.trim().replace(/^the character:\s*/i, "").replace(/\.?$/, ".");
  const who = own ? (person.trim() ? `The character: ${mine} The clothes fit loosely and hang straight; arms and hands natural and in proportion.` : st.ownPerson) : st.person;
  return [lead, st.look, who, s.prompt.replace(/\*\*/g, ""), st.background].join("\n\n");
}

function SheetCard({ ch, s, own, person }: { ch: CharacterInfo; s: Sheet; own: boolean; person: string }) {
  const [show, setShow] = useState(false), [ok, setOk] = useState(false), [over, setOver] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const text = promptFor(ch, s, own, person), st = stateOf(s), cells = s.grid[0] * s.grid[1];
  const put = async (f: globalThis.File | undefined | null) => {
    if (!f) return; setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/pixel/image?file=" + encodeURIComponent(s.file), { method: "POST", headers: { "Content-Type": "image/png" }, body: f });
      const t = await r.text(); if (!r.ok) throw new Error(t);
      const d = JSON.parse(t); await refreshIndex(true);
      const [w, h] = s.size.split("x").map((x) => parseInt(x, 10)), off = Math.abs(Math.log((d.w / d.h) / (w / h))) > 0.2;
      setMsg(`Saved, ${d.w} x ${d.h}.${off ? ` The prompt asks for ${s.size}: check that nothing is cut off.` : ""}`);
    } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  const pic = s.inbox || s.preview;
  return (
    <article className={cx("bg-surface border rounded-xl overflow-hidden flex flex-col transition-colors duration-150", over ? "border-brand" : "border-line")}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); put(e.dataTransfer.files[0]); }}>
      <div className="relative bg-[#5d5852] aspect-[3/2] overflow-hidden">
        {pic ? <img src={fsUrl(pic.path) + "?v=" + pic.mtime} alt={s.title} loading="lazy" className={cx("absolute inset-0 w-full h-full object-contain", !s.inbox && "pixelated")} />
          : <div className="grid gap-1 p-6 w-full h-full" style={{ gridTemplateColumns: `repeat(${s.grid[0]}, 1fr)` }} aria-hidden>{Array.from({ length: cells }, (_, i) => <div key={i} className="border border-dashed border-white/30 rounded" />)}</div>}
        {over && <div className="absolute inset-0 bg-brand/85 text-white grid place-items-center text-[14px] font-medium pointer-events-none">Drop the image here</div>}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-2"><h3 className="text-[14.5px] font-semibold flex-1">{s.title}</h3><span className={cx("h-6 px-2 rounded-md text-[12px] font-medium inline-flex items-center whitespace-nowrap", STATE[st][1])}>{STATE[st][0]}</span></div>
        <p className="mt-1 text-[13px] text-fg/85 leading-snug">{s.why}</p>
        <p className="mt-1.5 text-[12px] text-muted leading-snug"><span className="font-mono break-all">{s.file}</span><br />{s.size}, {cells === 1 ? "one drawing" : `${cells} drawings, ${s.grid[0]} across and ${s.grid[1]} down`}</p>
        {s.notes.map((n) => <p key={n} className="mt-1.5 text-[12px] text-warn leading-snug">{n}</p>)}
        <div className="mt-auto pt-3 grid grid-cols-2 gap-2">
          <Button variant="primary" small icon={ok ? <Check size={13} /> : undefined} onClick={() => { copy(text); setOk(true); setTimeout(() => setOk(false), 1400); }}>{ok ? "Copied" : "Copy the prompt"}</Button>
          <Button small icon={<ImagePlus size={13} />} disabled={busy} onClick={() => file.current?.click()}>{busy ? "Saving" : s.inbox ? "Replace" : "Add image"}</Button>
          <input ref={file} type="file" accept="image/png" hidden aria-label={`Image for ${s.title}`} onChange={(e) => { put(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        {msg && <p className="mt-2 text-[12px] text-muted leading-snug" role="status">{msg}</p>}
        <button onClick={() => setShow(!show)} aria-expanded={show} className="mt-2 text-[12.5px] text-muted hover:text-fg inline-flex items-center gap-1 self-start">{show ? <ChevronDown size={13} /> : <ChevronRight size={13} />}Read the prompt</button>
        {show && <pre className="mt-2 max-h-[260px] overflow-auto rounded-lg bg-sunken p-3 text-[12px] leading-relaxed whitespace-pre-wrap font-sans">{text}</pre>}
      </div>
    </article>
  );
}

export default function Images({ ch }: { ch: CharacterInfo }) {
  const tab = useTab();
  const [who, setWho] = useState<"same" | "own">(() => (remember("hs-char-who", "same") === "own" ? "own" : "same"));
  const [person, setPerson] = useState(() => remember("hs-char-person", ""));
  useEffect(() => { keep("hs-char-who", who); keep("hs-char-person", person); }, [who, person]);
  const own = who === "own", core = ch.sheets.filter((s) => s.need === "core"), extra = ch.sheets.filter((s) => s.need !== "core");
  const fresh = ch.sheets.filter((s) => stateOf(s) === "new").length, have = core.filter((s) => stateOf(s) !== "missing").length;
  const grid = { gridTemplateColumns: "repeat(auto-fill, minmax(min(290px, 100%), 1fr))" };
  return <>
    <Header title="Make the images" sub={`An image model draws the character. Copy a prompt, attach three pictures, and bring the result back here. You need ${core.length} images; the other ${extra.length} are extras.`}>
      <Segmented value={who} onChange={setWho} options={[{ id: "same", label: "This character" }, { id: "own", label: "Your own character" }]} />
    </Header>

    {own && <Card className="mt-5">
      <label htmlFor="person" className="text-[14.5px] font-semibold">Describe the person</label>
      <P className="mt-1">Age, face, eyes, eyebrows, hair, beard or glasses, skin, clothes. It goes into every prompt below, so every image shows the same person.</P>
      <textarea id="person" value={person} onChange={(e) => setPerson(e.target.value)} rows={4} placeholder="a man in his 30s with a round friendly face, brown eyes, short black hair, a short beard, light brown skin. He wears a plain navy hoodie." className="mt-3 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-[14px] leading-relaxed resize-y placeholder:text-faint" />
      <p className="mt-1.5 text-[12.5px] text-muted">Saved in this browser only. Make image 1 first. When you like it, it becomes attachment A for all the others. Glasses, beards and long hair have not been tried yet: the build may need help finding the eyes or the mouth.</p>
    </Card>}

    <H2>First, the three attachments</H2>
    <P>Attach the same three to every prompt. They keep the face and the style the same from image to image.</P>
    <div className="mt-4 grid gap-4 min-[860px]:grid-cols-3">
      {ch.attach.map((a) => (
        <Card key={a.id} pad={false} className="overflow-hidden flex min-[860px]:flex-col">
          <div className="w-[120px] min-[860px]:w-full shrink-0">
            {a.entry && a.id !== "C" ? <Pic path={a.entry.path} label={undefined} className="rounded-none border-0 min-[860px]:border-b h-full" ratio="3/2" bg="bg-[#5d5852]" />
              : <div className="h-full min-[860px]:aspect-[3/2] bg-sunken grid place-items-center text-faint min-[860px]:border-b border-line"><UserRound size={34} strokeWidth={1.4} /></div>}
          </div>
          <div className="p-4 min-w-0"><h3 className="text-[14px] font-semibold">{a.id}. {a.what}</h3><p className="mt-1 text-[13px] text-fg/85 leading-snug">{own ? a.own : a.id === "C" ? "The photo stays on your computer, so it is not shown here." : "Already made. Attach it as it is."}</p><p className="mt-1.5 font-mono text-[12px] text-muted break-words">hybrid/{a.file}</p></div>
        </Card>
      ))}
    </div>

    <H2>Then, for every card below</H2>
    <ol className="grid gap-x-8 gap-y-3 min-[860px]:grid-cols-2 text-[13.5px] leading-snug">
      {[["Copy the prompt", "and paste it into ChatGPT, Codex, Gemini or any image model that takes pictures. Attach A, B and C."],
        ["Look at the result.", "One person, the same size in every cell, flat magenta behind, nothing cut off, no text. If one is wrong, ask for it again."],
        ["Download the full size PNG.", "Not a screenshot and not a JPG: both blur the pixel edges."],
        ["Drop it on the card.", "The studio saves it under the right name. The old image is kept, in the inbox’s previous folder."]].map(([b, t], i) => (
        <li key={b} className="flex gap-3"><span className="w-6 h-6 rounded-full bg-sunken grid place-items-center font-mono text-[12px] shrink-0">{i + 1}</span><span><b className="font-semibold">{b}</b> {t}</span></li>))}
    </ol>

    <H2 right={<span className="text-[13px] text-muted">{have} of {core.length} here</span>}>The {core.length} you need</H2>
    <div className="grid gap-4" style={grid}>{core.map((s) => <SheetCard key={s.file} ch={ch} s={s} own={own} person={person} />)}
      <div className="rounded-xl border border-dashed border-line-strong p-4 flex flex-col justify-center">
        <h3 className="text-[14.5px] font-semibold">Next: build the character</h3>
        <p className="mt-1.5 text-[13px] text-fg/85 leading-relaxed">{fresh ? `${fresh} new image${fresh > 1 ? "s are" : " is"} waiting in the inbox.` : have === core.length ? `All ${core.length} are here and built. Come back after you replace one.` : `When the ${core.length} are here, one button turns them into a character that talks.`}</p>
        <div className="mt-3"><Button variant={fresh ? "primary" : "secondary"} onClick={() => tab("import")}>Go to Build</Button></div>
      </div>
    </div>

    <H2>Extras</H2>
    <P>More heads, expressions and full-body drawings for thumbnails and scenes. The talking character does not use them.</P>
    <div className="mt-4 grid gap-4" style={grid}>{extra.map((s) => <SheetCard key={s.file} ch={ch} s={s} own={own} person={person} />)}</div>

    <H2>Which tool draws them</H2>
    <div className="grid gap-4 min-[860px]:grid-cols-3">
      <Card><h3 className="text-[14px] font-semibold">ChatGPT or Gemini</h3><P className="mt-1.5 text-[13.5px]">Attach A, B and C, paste the prompt, download the PNG. Start a new chat for each image: long chats drift away from the face.</P></Card>
      <Card><h3 className="text-[14px] font-semibold">Codex, or any agent on your computer</h3><P className="mt-1.5 text-[13.5px]">It can read the prompts and save the files itself. Paste this:</P><div className="mt-2"><CopyLine mono={false} text={`Read ${CH}hybrid/PROMPTS.md. For each of the ${core.length} images under "Needed for a talking character", generate it with your image tool, attaching the 3 files in ${CH}hybrid/attach/, and save it in ${CH}hybrid/inbox/ with the exact file name. Follow the rules at the top of the file.`} /></div></Card>
      <Card><h3 className="text-[14px] font-semibold">Saving it yourself</h3><P className="mt-1.5 text-[13.5px]">Put the file in <File>hybrid/inbox</File> with the exact name on the card. It shows up here after Rescan, the same as a dropped one.</P><div className="mt-3"><Pill tone="dim">PNG, at least 512 px</Pill></div></Card>
    </div>
  </>;
}
