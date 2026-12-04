import { useEffect, useState } from "react";

export type Kind = "video" | "audio" | "image" | "md" | "code" | "json" | "font" | "dir" | "other";
export interface FileEntry { path: string; name: string; size: number; mtime: number; kind: Kind }
export interface Setting { names: string[]; code: string; note: string }
export interface Component { name: string; group: string; family: "reel" | "longform"; path: string; w: number; h: number; duration: number; summary: string; description: string; use: string; settings: Setting[]; track: number; reference: string; lines: number }
export interface Skill { name: string; description: string; path: string; body: string; steps: { n: number | null; title: string }[]; components: string[]; scripts: string[]; files: string[]; others: FileEntry[]; lines: number }
export interface Capture { name: string; video: string | null; original: string | null; poster: string | null; meta: Record<string, any> | null; files: FileEntry[] }
export interface Reference { name: string; meta: any; palette: any; cuts: any; video: string | null; sheets: FileEntry[]; frames: FileEntry[]; comp: FileEntry[]; audio: FileEntry[]; docs: FileEntry[]; data: FileEntry[]; files: FileEntry[] }
export interface Composition extends FileEntry { id: string; use: string | null; inBuild: boolean; start: number | null; dur: number | null; track: number | null }
export interface Sheet { file: string; title: string; size: string; need: "core" | "extra"; why: string; prompt: string; grid: [number, number]; labels: string[]; kind: string; inbox: FileEntry | null; preview: FileEntry | null; sprites: string[]; notes: string[] }
export interface CharacterInfo {
  groups: { name: string; files: FileEntry[] }[]; docs: string[]; looks: FileEntry[]; code: FileEntry[]; individualCount: number;
  sheets: Sheet[]; style: Record<string, string>; attach: { id: string; file: string; what: string; own: string; entry: FileEntry | null }[];
  poses: Record<string, string[]>; bodyCount: number; mouths: string[]; palette: string[]; headPx: number; hybridCount: number; qc: string | null;
  threeD: { prompt: string; spec: string; files: (FileEntry & { about: string })[] };
}
export interface Project { clips?: boolean; pixelOf?: string | null; name: string; title: string; format: "vertical" | "horizontal"; meta: any; brief: string | null; renders: FileEntry[]; renderImages: FileEntry[]; snapshots: FileEntry[]; compositions: Composition[]; assets: FileEntry[]; docs: FileEntry[]; data: FileEntry[]; components: string[]; layerCount: number; size: number;
  post?: { youtube?: { title: string; description: string; tags?: string[] }; pinned?: string } | null; fullVideoUrl?: string | null }
export interface Token { name: string; value: string; note: string; group: string; family: string }
export interface ScriptInfo { name: string; cmd: string; file: string | null; header: string; lines: number }
export interface Index {
  root: string; builtAt: number; pkg: { name: string; version: string; description: string; deps: Record<string, string> };
  docs: Record<string, string>; components: Component[]; catalogue: string | null; kit: FileEntry[];
  brand: { tokens: Token[]; fonts: (FileEntry & { family: string; weight: number; style: string })[]; motion: { beziers: { name: string; p: number[]; note: string }[]; durations: { name: string; s: number; note: string }[]; rise: { name: string; px: number }[]; named: string[] } };
  skills: Skill[]; captures: Capture[]; references: Reference[]; projects: Project[];
  sound: { sfx: FileEntry[]; music: FileEntry[]; study: FileEntry[]; map: string; musicReadme: string; soundJs: string };
  character: CharacterInfo;
  logos: (FileEntry & { group?: "brand" | "screen" })[]; templates: { name: string; files: FileEntry[] }[];
  scripts: { npm: ScriptInfo[]; python: ScriptInfo[]; libs: FileEntry[] };
  git: { branch: string; commits: { hash: string; subject: string; when: string }[]; changed: number };
}

export const fsUrl = (p: string) => "/fs/" + p.split("/").map(encodeURIComponent).join("/");
export const liveUrl = (name: string, q = "") => "/live/component/" + encodeURIComponent(name) + (q ? "?" + q : "");
export const liveCompUrl = (slug: string, file: string, q = "") => `/live/project/${encodeURIComponent(slug)}/${encodeURIComponent(file)}` + (q ? "?" + q : "");

export const bytes = (n: number) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(0) + " KB" : n < 1073741824 ? (n / 1048576).toFixed(1) + " MB" : (n / 1073741824).toFixed(2) + " GB";
export const ago = (ms: number) => { const s = (Date.now() - ms) / 1000; if (s < 90) return "just now"; if (s < 5400) return Math.round(s / 60) + " min ago"; if (s < 129600) return Math.round(s / 3600) + " h ago"; return Math.round(s / 86400) + " days ago"; };
export const base = (p: string) => p.split("/").pop() || p;

// Clips (reels cut from a long video, video-projects/<long>--cNN) live in one folder per long video on the Videos page,
// numbered in order: ?project=clips:<long> opens the folder, a clip opens as its own project (the user, 2026-12-02)
export const CLIP_FOLDER = "clips:";
export interface ClipInfo { parent: string; id: string; n: number; hook: string }
export const clipOf = (p: Project): ClipInfo | null => p.meta?.parent && p.meta?.clip
  ? { parent: p.meta.parent, id: p.meta.clip, n: parseInt(String(p.meta.clip).replace(/\D/g, ""), 10) || 0, hook: p.meta.hookLine || p.title } : null;
export interface ClipFolder { parent: string; title: string; clips: Project[] }
/** Every long video's clips, numbered 1..n. */
export function clipFolders(ix: Index): ClipFolder[] {
  const by = new Map<string, Project[]>();
  for (const p of ix.projects) { const c = clipOf(p); if (c) by.set(c.parent, [...(by.get(c.parent) || []), p]); }
  return [...by].map(([parent, clips]) => ({ parent, title: ix.projects.find((x) => x.name === parent)?.title || parent, clips: clips.sort((a, b) => clipOf(a)!.n - clipOf(b)!.n) }));
}
/** The Videos page's list: each video, its clips' folder right under it; a folder's clips only while it is open. */
export function videoList(ix: Index, sel: string | undefined) {
  const folders = clipFolders(ix);
  // a pixel version (npm run pixel:convert) is a row right under the video it was made from
  const pixelRow = (name: string) => ix.projects.filter((p) => p.pixelOf === name).map((p) => ({ value: p.name, label: "Pixel version", indent: true, sub: p.format === "vertical" ? "9:16" : "16:9" }));
  const open = folders.find((f) => sel === CLIP_FOLDER + f.parent || f.clips.some((c) => c.name === sel || sel === c.name + "--pixel"));
  const folderRows = (f: ClipFolder) => [
    { value: CLIP_FOLDER + f.parent, label: `Clips of ${f.title}`, sub: String(f.clips.length), folder: true, open: f === open },
    ...(f === open ? f.clips.flatMap((c) => [{ value: c.name, label: clipOf(c)!.hook, num: clipOf(c)!.n, indent: true }, ...pixelRow(c.name)]) : []),
  ];
  const rows = ix.projects.filter((p) => !clipOf(p) && !p.pixelOf).flatMap((p) => {
    const f = folders.find((x) => x.parent === p.name);
    return [{ value: p.name, label: p.title, sub: p.format === "vertical" ? "9:16" : "16:9" }, ...pixelRow(p.name), ...(f ? folderRows(f) : [])];
  });
  return [...rows, ...folders.filter((f) => !ix.projects.some((p) => p.name === f.parent)).flatMap(folderRows)];
}

let current: Index | null = null;
const subs = new Set<(i: Index) => void>();
export async function refreshIndex(fresh = false) {
  const r = await fetch("/api/index" + (fresh ? "?fresh=1" : ""));
  current = await r.json();
  subs.forEach((f) => f(current!));
  return current!;
}
export function useIndex(): Index | null {
  const [ix, set] = useState<Index | null>(current);
  useEffect(() => { subs.add(set); if (!current) refreshIndex(); return () => { subs.delete(set); }; }, []);
  return ix;
}

const textCache = new Map<string, string>();
export function useText(path: string | null | undefined) {
  const [t, set] = useState<string | null>(path ? textCache.get(path) ?? null : null);
  useEffect(() => {
    if (!path) { set(null); return; }
    let live = true;
    fetch("/api/text?path=" + encodeURIComponent(path)).then((r) => (r.ok ? r.text() : "")).then((s) => { textCache.set(path, s); if (live) set(s); });
    return () => { live = false; };
  }, [path]);
  return t;
}

export function copy(text: string) { navigator.clipboard?.writeText(text).catch(() => {}); }

const EXT: Record<string, Kind> = { mp4: "video", webm: "video", mov: "video", wav: "audio", mp3: "audio", m4a: "audio", png: "image", jpg: "image", jpeg: "image", webp: "image", gif: "image", svg: "image", md: "md", json: "json", js: "code", ts: "code", py: "code", html: "code", css: "code", log: "code", txt: "code", otf: "font", ttf: "font" };
export const kindOf = (p: string): Kind => EXT[(p.split(".").pop() || "").toLowerCase()] || "other";
