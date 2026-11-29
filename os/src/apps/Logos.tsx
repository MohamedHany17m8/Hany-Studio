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
      <div className="mt-6 grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
        {ix.logos.map((l) => {
          const name = l.name.replace(".svg", "");
          return (
            <div key={l.path} className="rounded-2xl overflow-hidden border border-line">
              <div className={cx("aspect-[4/3] grid place-items-center p-8", cls)}><img src={fsUrl(l.path)} className="max-w-[70%] max-h-[70%]" alt={name} /></div>
              <div className="flex items-center gap-2 px-3 py-2.5 bg-surface"><span className="font-semibold text-[15px] flex-1">{name}</span><CopyBtn text={`logo:${name}`} label="" small /></div>
            </div>
          );
        })}
      </div>
      <H2>Sources and licences</H2>
      <div className="rounded-xl border border-line p-5 bg-surface"><Markdown path={ix.docs.logosReadme} /></div>
    </Scroll>
  );
}
