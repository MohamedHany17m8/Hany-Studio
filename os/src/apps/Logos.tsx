import { useState } from "react";
import { useIndex, fsUrl } from "../lib/api";
import { CopyBtn, H2, Header, Markdown, Scroll, Tabs, cx } from "../ui/kit";

// Logos: library/logos, on the backgrounds they appear on in videos.
export default function Logos() {
  const ix = useIndex();
  const [bg, setBg] = useState<"dark" | "mat" | "light" | "lf">("dark");
  if (!ix) return null;
  const cls = { dark: "bg-[#111013]", mat: "reel-mat", light: "bg-white", lf: "bg-[radial-gradient(80%_90%_at_50%_30%,#1a1e1d,#060a09)]" }[bg];
  return (
    <Scroll>
      <Header title="Logos" sub="Vector logos used in screen-panel headers, price cards and long-form icon tiles. Click a name to copy it." />
      <div className="mt-5"><Tabs value={bg} onChange={setBg} tabs={[{ id: "dark", label: "On a card" }, { id: "mat", label: "On the mat" }, { id: "light", label: "On white" }, { id: "lf", label: "Long-form scene" }]} /></div>
      {([["brand", "Brand logos", "Full colour, on a white plate: logo tiles, chips and cards in every video. In beats.js: logo:<name>. Add one: drop its SVG in library/logos/brands/ (it is picked up by the next build)."],
        ["screen", "Screen logos", "Flat marks for screen-panel headers and price cards (reels). In beats.js: h.logo(\"<name>\")."]] as const).map(([g, title, note]) => {
        const items = ix.logos.filter((l) => (l.group || "screen") === g);
        return items.length > 0 && <section key={g} className="mt-6">
          <H2>{title} <span className="font-mono text-[13px] text-faint">{items.length}</span></H2>
          <p className="text-[13px] text-muted -mt-1 mb-3">{note}</p>
          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
            {items.map((l) => {
              const name = l.name.replace(".svg", "");
              return (
                <div key={l.path} className="rounded-2xl overflow-hidden border border-line">
                  <div className={cx("aspect-[4/3] grid place-items-center p-8", cls)}>
                    {g === "brand" ? <div className="w-[46%] aspect-square rounded-[22%] bg-white grid place-items-center shadow-[0_0_0_3px_rgba(255,255,255,0.3)]"><img src={fsUrl(l.path)} className="w-[78%] h-[78%] object-contain" alt={name} /></div>
                      : <img src={fsUrl(l.path)} className="max-w-[70%] max-h-[70%]" alt={name} />}
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-surface"><span className="font-semibold text-[15px] flex-1">{name}</span><CopyBtn text={g === "brand" ? `logo:${name}` : name} label="" small /></div>
                </div>
              );
            })}
          </div>
        </section>;
      })}
      <H2>Sources and licences</H2>
      <div className="rounded-xl border border-line p-5 bg-surface"><Markdown path={ix.docs.logosReadme} /></div>
    </Scroll>
  );
}
