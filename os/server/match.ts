// Which library component a built composition comes from. reel:build copies a component into compositions/<layer-id>.html
// and renames every occurrence of the component's name to the layer id, so the name in the copy is not reliable:
// match by name, then by "<prefix>-<name>" (lf-gallery's g-lf-bars), then by the description after the name.
import fs from "node:fs";
import path from "node:path";

const DIRS = ["library/components", "library/longform/components/stage", "library/longform/components/scenes", "library/longform/components/overlays"];
const desc = (s: string) => (s.match(/COMPONENT:\s*[\w-]+\s*(?:\([^)]*\))?\s*[—-]\s*([^\n]{0,80})/) || [])[1]?.trim() || "";

export function createMatcher(root: string) {
  let lib: { name: string; desc: string }[] | null = null;
  const load = () => {
    if (lib) return lib;
    lib = [];
    for (const d of DIRS) {
      try { for (const f of fs.readdirSync(path.join(root, d)).filter((x) => x.endsWith(".html"))) lib.push({ name: f.slice(0, -5), desc: desc(fs.readFileSync(path.join(root, d, f), "utf8").slice(0, 800)) }); } catch { /* missing folder */ }
    }
    return lib;
  };
  /** library component name for a composition file, or null when it is not built from one */
  return function componentOf(file: string): string | null {
    const L = load();
    let head = "";
    try { head = fs.readFileSync(file, "utf8").slice(0, 800); } catch { return null; }
    const name = (head.match(/COMPONENT:\s*([\w-]+)/) || [])[1] || path.basename(file, ".html");
    if (L.some((c) => c.name === name)) return name;
    const suffix = L.filter((c) => name.endsWith("-" + c.name)).sort((a, b) => b.name.length - a.name.length)[0];
    if (suffix) return suffix.name;
    const d = desc(head);
    return (d && L.find((c) => c.desc && c.desc === d)?.name) || null;
  };
}
