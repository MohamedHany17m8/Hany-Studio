// Character: the pixel presenter from A to Z. Windows (the section's items in the sidebar): Start here, Make the images, Build
// the character, Change it, Convert videos, The 3D character, All sprites, Documents. Files: ./character/.
import { useState } from "react";
import { useIndex, fsUrl, type CharacterInfo } from "../lib/api";
import { useOS, useParam } from "../lib/store";
import { Grid, H2, Header, Markdown, Scroll, Segmented, Tabs, cx } from "../ui/kit";
import Start from "./character/Start";
import Images from "./character/Images";
import Build from "./character/Build";
import Adjust from "./character/Adjust";
import ThreeD from "./character/ThreeD";
import Convert from "./character/Convert";

function Sprites({ ch }: { ch: CharacterInfo }) {
  const open = useOS((s) => s.open);
  const [bg, setBg] = useState<"checker" | "room" | "dark">("checker");
  const [set, setSet] = useState<"2d" | "3d" | "room">("2d");
  const bgc = { checker: "checker", room: "bg-[#5d5852]", dark: "bg-monitor" }[bg];
  const of = (name: string) => name.includes("procedural") || name.includes("sprite-sheets") || name.includes("animation-previews") || name.includes("sprite-atlases") ? "3d" : name.includes("backgrounds") || name.includes("scenes") || name === "assets/previews" ? "room" : name.startsWith("assets/character") || name === "output/previews" ? "2d" : null;
  const groups = ch.groups.filter((g) => of(g.name) === set);   // references and attachments (photos of the person) are not shown
  return <>
    <Header title="All sprites" sub="Every drawing, at its real size. Click one to open it and copy its path."><Segmented value={bg} onChange={setBg} options={[{ id: "checker", label: "Transparent" }, { id: "room", label: "Room colour" }, { id: "dark", label: "Dark" }]} /></Header>
    <div className="mt-5"><Tabs value={set} onChange={setSet} tabs={[{ id: "2d", label: "2D character" }, { id: "3d", label: "3D character" }, { id: "room", label: "Room and scenes" }]} /></div>
    {groups.map((g) => (
      <div key={g.name}><H2 right={<span className="font-mono text-[12px] text-muted">{g.files.length}</span>}>{g.name.replace(/^assets\//, "").replace("procedural/character/", "").replace("character/", "").replace(/\//g, ", ").replace(/-/g, " ")}</H2>
        <Grid min={g.name.includes("sprite") || g.name.includes("previews") || g.name.includes("backgrounds") || g.name.includes("scenes") ? 260 : 120}>{g.files.map((f) => (
          <button key={f.path} onClick={() => open("viewer", { path: f.path }, f.name)} className="rounded-lg overflow-hidden border border-line hover:border-line-strong text-left transition-colors duration-150">
            <div className={cx("aspect-square grid place-items-center p-2", bgc)}><img src={fsUrl(f.path)} alt="" loading="lazy" className="pixelated max-w-full max-h-full" /></div>
            <div className="px-2 py-1 text-[11.5px] font-mono text-muted truncate bg-surface">{f.name}</div>
          </button>))}</Grid></div>
    ))}
  </>;
}

const DOC: Record<string, string> = { "README.md": "How it all works", "hybrid/PROMPTS.md": "2D prompts", "system/PROMPTS.md": "3D prompt", "SPEC.md": "3D specification" };
function Docs({ ch }: { ch: CharacterInfo }) {
  const [doc, setDoc] = useParam("doc", ch.docs[0]);
  return <>
    <Header title="Documents" sub="The files behind this page, as they are in the project." />
    <div className="mt-5"><Tabs value={doc} onChange={setDoc} tabs={ch.docs.map((d) => ({ id: d, label: DOC[d.replace("library/character/", "")] || d }))} /></div>
    <div className="mt-6"><Markdown path={doc} /></div>
  </>;
}

export default function Character() {
  const ix = useIndex();
  const [tab] = useParam("tab", "start");
  if (!ix) return null;
  const ch = ix.character;
  if (tab === "convert") return <Convert />;
  return (
    <Scroll>
      {tab === "images" ? <Images ch={ch} /> : tab === "import" ? <Build ch={ch} /> : tab === "adjust" ? <Adjust ch={ch} /> : tab === "3d" ? <ThreeD ch={ch} /> : tab === "sprites" ? <Sprites ch={ch} /> : tab === "docs" ? <Docs ch={ch} /> : <Start ix={ix} />}
    </Scroll>
  );
}
