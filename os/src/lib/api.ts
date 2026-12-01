import { useEffect, useState } from "react";

export type Kind = "video" | "audio" | "image" | "md" | "code" | "json" | "font" | "dir" | "other";
export interface FileEntry { path: string; name: string; size: number; mtime: number; kind: Kind }
export interface Setting { names: string[]; code: string; note: string }
export interface Component { name: string; group: string; family: "reel" | "longform"; path: string; w: number; h: number; duration: number; summary: string; description: string; use: string; settings: Setting[]; track: number; reference: string; lines: number }
export interface Skill { name: string; description: string; path: string; body: string; steps: { n: number | null; title: string }[]; components: string[]; scripts: string[]; files: string[]; others: FileEntry[]; lines: number }
export interface Capture { name: string; video: string | null; original: string | null; poster: string | null; meta: Record<string, any> | null; files: FileEntry[] }
export interface Reference { name: string; meta: any; palette: any; cuts: any; video: string | null; sheets: FileEntry[]; frames: FileEntry[]; comp: FileEntry[]; audio: FileEntry[]; docs: FileEntry[]; data: FileEntry[]; files: FileEntry[] }
export interface Composition extends FileEntry { id: string; use: string | null; inBuild: boolean; start: number | null; dur: number | null; track: number | null }
export interface Project { clips?: boolean; name: string; title: string; format: "vertical" | "horizontal"; meta: any; brief: string | null; renders: FileEntry[]; renderImages: FileEntry[]; snapshots: FileEntry[]; compositions: Composition[]; assets: FileEntry[]; docs: FileEntry[]; data: FileEntry[]; components: string[]; layerCount: number; size: number }
export interface Token { name: string; value: string; note: string; group: string; family: string }
export interface ScriptInfo { name: string; cmd: string; file: string | null; header: string; lines: number }
export interface Index {
  root: string; builtAt: number; pkg: { name: string; version: string; description: string; deps: Record<string, string> };
  docs: Record<string, string>; components: Component[]; catalogue: string | null; kit: FileEntry[];
  brand: { tokens: Token[]; fonts: (FileEntry & { family: string; weight: number; style: string })[]; motion: { beziers: { name: string; p: number[]; note: string }[]; durations: { name: string; s: number; note: string }[]; rise: { name: string; px: number }[]; named: string[] } };
  skills: Skill[]; captures: Capture[]; references: Reference[]; projects: Project[];
  sound: { sfx: FileEntry[]; music: FileEntry[]; study: FileEntry[]; map: string; musicReadme: string; soundJs: string };
  character: { groups: { name: string; files: FileEntry[] }[]; docs: string[]; looks: FileEntry[]; code: FileEntry[]; individualCount: number };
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
