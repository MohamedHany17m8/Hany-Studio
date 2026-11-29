// Everything findable by name, for the search field in the navigation bar.
import type { AppId } from "./store";
import { base, type Index } from "./api";

export interface Hit { group: string; label: string; sub: string; page: AppId; params: Record<string, string>; key: string }

export function allHits(ix: Index): Hit[] {
  const h: Hit[] = [];
  ix.components.forEach((c) => h.push({ group: "Components", label: c.name, sub: (c.family === "reel" ? "reel" : "long-form " + c.group) + " · " + c.summary, page: "library", params: { component: c.name }, key: "c " + c.name }));
  ix.skills.forEach((s) => h.push({ group: "Skills", label: s.name, sub: s.description, page: "skills", params: { skill: s.name }, key: "s " + s.name }));
  ix.projects.forEach((p) => p.compositions.filter((x) => x.inBuild).forEach((x) => h.push({ group: "In videos", label: x.id, sub: `${p.title} · ${x.use || "not from the library"}`, page: "edit", params: { project: p.name }, key: "v " + p.name + x.id })));
  ix.projects.forEach((p) => {
    h.push({ group: "Videos", label: p.title, sub: p.name, page: "projects", params: { project: p.name }, key: "p " + p.name });
    p.renders.forEach((r) => h.push({ group: "Renders", label: r.name, sub: p.name, page: "file", params: { path: r.path }, key: "r " + r.path }));
  });
  ix.brand.tokens.forEach((t) => h.push({ group: "Brand tokens", label: t.name, sub: t.value, page: "brand", params: { tab: "colour", token: t.name }, key: "t " + t.name }));
  [...ix.sound.sfx, ...ix.sound.music].forEach((f) => h.push({ group: "Sounds", label: f.name, sub: f.path, page: "sound", params: { file: f.path }, key: "a " + f.path }));
  ix.captures.forEach((c) => h.push({ group: "Captures", label: c.name, sub: c.meta?.requestedUrl || "", page: "captures", params: { capture: c.name }, key: "cap " + c.name }));
  ix.references.forEach((r) => h.push({ group: "References", label: r.name, sub: "", page: "references", params: { ref: r.name }, key: "ref " + r.name }));
  ix.logos.forEach((l) => h.push({ group: "Logos", label: base(l.path).replace(".svg", ""), sub: "", page: "logos", params: {}, key: "l " + l.path }));
  ix.scripts.npm.forEach((s) => h.push({ group: "Commands", label: "npm run " + s.name, sub: s.header.split("\n")[0] || s.cmd, page: "scripts", params: { script: s.name }, key: "sc " + s.name }));
  Object.values(ix.docs).forEach((d) => h.push({ group: "Documents", label: base(d), sub: d, page: "file", params: { path: d }, key: "d " + d }));
  return h;
}

export function search(hits: Hit[], q: string, limit = 40) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return hits
    .map((h) => { const l = h.label.toLowerCase(), s = (h.label + " " + h.sub + " " + h.group).toLowerCase(); if (!words.every((w) => s.includes(w))) return null; return { h, score: (l.startsWith(words[0]) ? 0 : l.includes(words[0]) ? 1 : 2) }; })
    .filter(Boolean).sort((a, b) => a!.score - b!.score).slice(0, limit).map((x) => x!.h);
}
