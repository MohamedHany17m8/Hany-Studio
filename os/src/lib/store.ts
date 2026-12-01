// Navigation: the URL hash is the single source of truth (#/library?component=lf-stat), so Back / Forward and bookmarks work.
// Pages read their selection with useParam; links call go(page, params).
import { create } from "zustand";

export type Page = "home" | "search" | "edit" | "clips" | "projects" | "library" | "brand" | "skills" | "captures" | "references" | "sound" | "character" | "logos" | "scripts" | "files" | "file";
export type AppId = Page | "viewer";
export interface Route { page: Page; params: Record<string, string> }

function parse(): Route {
  const h = location.hash.replace(/^#\/?/, "");
  const [p, q] = h.split("?");
  const params: Record<string, string> = {};
  new URLSearchParams(q || "").forEach((v, k) => (params[k] = v));
  return { page: ((p || "home") as Page), params };
}
const build = (page: Page, params: Record<string, string | undefined>) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v != null && v !== "" && q.set(k, v));
  const s = q.toString();
  return "#/" + page + (s ? "?" + s : "");
};

interface Nav { route: Route; go: (page: AppId, params?: Record<string, any>) => void; setParam: (k: string, v: string | null, keep?: boolean) => void; open: (page: AppId, params?: Record<string, any>, _title?: string) => void; say: (m: string) => void }

export const useOS = create<Nav>((set, get) => {
  window.addEventListener("hashchange", () => set({ route: parse() }));
  const go = (page: AppId, params: Record<string, any> = {}) => {
    const pg: Page = page === "viewer" ? "file" : page;
    const str: Record<string, string> = {};
    Object.entries(params).forEach(([k, v]) => v != null && (str[k] = String(v)));
    const next = build(pg, str);
    if (location.hash !== next) location.hash = next;
  };
  return {
    route: parse(),
    go, open: (page, params) => go(page, params),
    // change one setting of the current page (a tab, a selection); `keep` false drops the other params
    setParam: (k, v, keep = true) => { const r = get().route; go(r.page, { ...(keep ? r.params : {}), [k]: v ?? undefined }); },
    say: () => {},
  };
});

/** One URL parameter of the current page as state: [value, setValue]. */
export function useParam<T extends string = string>(key: string, def: NoInfer<T>): [T, (v: T) => void] {
  const v = useOS((s) => s.route.params[key]) as T | undefined;
  const setParam = useOS((s) => s.setParam);
  return [v ?? def, (x: T) => setParam(key, x)];
}
