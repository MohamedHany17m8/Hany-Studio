// Hany Studio layout. Page on the left, navigation on the right, a slim sticky header over the page.
//   >= 1024 px  right sidebar (232 px) with labels; the open section unfolds to its items
//   720-1023 px icon rail (68 px); the open section's items become a tab bar under the header
//   < 720 px    no side bar; sections and items are two horizontal tab bars under the header
// Search lives in the header; its results are a page (#/search?q=), never a pop-up.
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Folder, FolderOpen, GitBranch, Monitor, Moon, PanelRightClose, PanelRightOpen, RefreshCw, Search, Sun, X } from "lucide-react";
import { useTheme, type ThemeMode } from "../lib/theme";
import { useOS, type Page } from "../lib/store";
import { PAGES, page } from "../apps/registry";
import { refreshIndex, useIndex, videoList, type Index } from "../lib/api";
import { allHits, search } from "../lib/search";
import { cx } from "../ui/kit";
import { PeekLayer, usePeek } from "../ui/live";

// folder / indent / num: the Videos page's clip folders (a long video's clips, numbered, under it)
interface Child { value: string; label: string; sub?: string; folder?: boolean; open?: boolean; indent?: boolean; num?: number }
interface Sub { param: string; def: string; items: Child[] }

function subnav(ix: Index, p: Page, params: Record<string, string> = {}): Sub | null {
  switch (p) {
    case "edit": return { param: "project", def: ix.projects.find((x) => x.compositions.length)?.name || "apinex-reel", items: ix.projects.filter((x) => x.compositions.length).map((x) => ({ value: x.name, label: x.title, sub: x.format === "vertical" ? "9:16" : "16:9" })) };
    case "clips": return { param: "project", def: ix.projects.find((x) => x.clips)?.name || "hany-studio-explainer", items: ix.projects.filter((x) => x.clips).map((x) => ({ value: x.name, label: x.title, sub: "clips" })) };
    case "projects": return { param: "project", def: "apinex-reel", items: videoList(ix, params.project) };
    case "library": return { param: "filter", def: "all", items: [
      { value: "all", label: "All", sub: String(ix.components.length) }, { value: "reel", label: "Reel", sub: String(ix.components.filter((c) => c.family === "reel").length) },
      { value: "scenes", label: "Scenes", sub: String(ix.components.filter((c) => c.group === "scenes").length) }, { value: "overlays", label: "Overlays", sub: String(ix.components.filter((c) => c.group === "overlays").length) },
      { value: "stage", label: "Stage", sub: String(ix.components.filter((c) => c.group === "stage").length) },
      { value: "videos", label: "In videos", sub: String(ix.projects.reduce((n, p) => n + p.compositions.filter((x) => x.inBuild).length, 0)) }] };
    case "brand": return { param: "tab", def: "colour", items: [{ value: "colour", label: "Colour" }, { value: "type", label: "Type" }, { value: "geometry", label: "Canvas" }, { value: "motion", label: "Motion" }, { value: "docs", label: "Style guides" }] };
    case "skills": return { param: "skill", def: "style-reel", items: ix.skills.map((s) => ({ value: s.name, label: s.name })) };
    case "captures": return { param: "capture", def: "", items: [{ value: "", label: "All", sub: String(ix.captures.length) }, ...ix.captures.map((c) => ({ value: c.name, label: c.name }))] };
    case "references": return { param: "ref", def: "short-1", items: ix.references.map((r) => ({ value: r.name, label: r.name, sub: (r.meta?.height || 0) > (r.meta?.width || 0) ? "9:16" : "16:9" })) };
    case "character": return { param: "tab", def: "start", items: [{ value: "start", label: "Start here" }, { value: "images", label: "Make the images" }, { value: "import", label: "Build the character" }, { value: "adjust", label: "Change it" }, { value: "convert", label: "Convert videos" }, { value: "3d", label: "The 3D character" }, { value: "sprites", label: "All sprites" }, { value: "docs", label: "Documents" }] };
    case "scripts": return { param: "script", def: "reel:build", items: [...ix.scripts.npm.map((s) => ({ value: s.name, label: s.name })), ...ix.scripts.python.map((s) => ({ value: s.name, label: s.name }))] };
    case "files": return { param: "path", def: "", items: ["", "brand", "library", "video-projects", "references", "captures", "scripts", ".claude/skills"].map((d) => ({ value: d, label: d || "Project" })) };
    default: return null;
  }
}
const count = (ix: Index | null, p: Page) => ix ? ({ projects: ix.projects.filter((x) => !x.meta?.parent && !x.pixelOf).length, library: ix.components.length, brand: ix.brand.tokens.length, skills: ix.skills.length, captures: ix.captures.length, references: ix.references.length, sound: ix.sound.sfx.length + ix.sound.music.length, character: ix.character.groups.reduce((s, g) => s + g.files.length, 0), logos: ix.logos.length, scripts: ix.scripts.npm.length } as Record<string, number>)[p] : undefined;

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="9" fill="var(--color-brand)" />
      <path d="M10 9v14M22 9v14M10 16h12" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <circle cx="25.5" cy="7.5" r="3" fill="var(--color-tally)" stroke="var(--color-brand)" strokeWidth="1.5" />
    </svg>
  );
}

function useCurrent() {
  const route = useOS((s) => s.route);
  const current: Page = route.page === "file" ? "files" : route.page === "search" ? "home" : route.page;
  return { route, current };
}

/** Right sidebar (full) or icon rail (compact). */
function SideNav({ ix, full, onToggle }: { ix: Index | null; full: boolean; onToggle: () => void }) {
  const { route, current } = useCurrent();
  const go = useOS((s) => s.go);
  return (
    <nav aria-label="Sections" data-full={full} className="group/nav hidden min-[720px]:flex shrink-0 h-full flex-col bg-surface border-l border-line w-[68px] data-[full=true]:w-[232px]">
      <button onClick={() => go("home")} className="h-14 shrink-0 w-full flex items-center gap-2.5 px-[18px] group-data-[full=true]/nav:px-4 border-b border-line text-left" aria-label="Hany Studio home">
        <Logo size={30} />
        <span className="hidden group-data-[full=true]/nav:block leading-tight"><span className="block font-semibold text-[15px] tracking-[-0.01em]">Hany Studio</span><span className="block text-[11.5px] text-faint">Video workspace</span></span>
      </button>
      {/* collapse / expand: its own row, always first and in the same place, styled like the sections (never next to the
          logo, which goes home) */}
      <div className="shrink-0 px-2.5 pt-2.5 pb-1.5 border-b border-line">
        <button onClick={onToggle} title={full ? "Collapse the sidebar" : "Expand the sidebar"} aria-label={full ? "Collapse the sidebar" : "Expand the sidebar"} aria-expanded={full}
          className="w-full h-9 flex items-center gap-3 rounded-lg px-[13px] group-data-[full=true]/nav:px-2.5 text-left text-muted hover:bg-sunken hover:text-fg transition-colors duration-150">
          {full ? <PanelRightClose size={18} strokeWidth={1.9} className="shrink-0" /> : <PanelRightOpen size={18} strokeWidth={1.9} className="shrink-0" />}
          <span className="hidden group-data-[full=true]/nav:block flex-1 text-[13.5px]">Collapse sidebar</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2.5 px-2.5 space-y-0.5">
        {PAGES.filter((p) => p.nav).map((p) => {
          const active = p.id === current;
          const sub = active && ix ? subnav(ix, p.id, route.params) : null;
          const Icon = p.icon;
          const n = count(ix, p.id);
          return (
            <div key={p.id}>
              <button onClick={() => go(p.id)} title={p.name} aria-label={p.name} aria-current={active ? "page" : undefined}
                className={cx("w-full h-9 flex items-center gap-3 rounded-lg px-[13px] group-data-[full=true]/nav:px-2.5 text-left transition-colors duration-150", active ? "nav-on font-semibold" : "text-muted hover:bg-sunken hover:text-fg")}>
                <Icon size={18} strokeWidth={1.9} className="shrink-0" />
                <span className="hidden group-data-[full=true]/nav:block flex-1 text-[13.5px]">{p.name}</span>
                {n != null && <span className={cx("hidden group-data-[full=true]/nav:block font-mono text-[11px] tabular", active ? "text-brand/70" : "text-faint")}>{n}</span>}
              </button>
              {sub && sub.items.length > 0 && (
                <div className="hidden group-data-[full=true]/nav:block ml-[21px] pl-2.5 border-l border-line my-1.5 space-y-px">
                  {sub.items.map((c) => {
                    const on = (route.params[sub.param] ?? sub.def) === c.value && route.page !== "file";
                    return (
                      <button key={c.value || "_"} onClick={() => go(p.id, c.value ? { [sub.param]: c.value } : {})} title={c.folder || c.indent ? c.label : undefined}
                        className={cx("w-full flex items-center gap-2 h-7 px-2 rounded-md text-left transition-colors duration-150", c.indent && "pl-5", on ? "text-fg font-semibold bg-sunken" : c.open ? "text-fg font-medium hover:bg-sunken/70" : "text-muted hover:text-fg hover:bg-sunken/70")}>
                        {c.folder && (c.open ? <FolderOpen size={14} className="text-brand shrink-0" /> : <Folder size={14} className="text-brand shrink-0" fill="currentColor" fillOpacity={0.2} />)}
                        {c.num != null && <span className="font-mono text-[10.5px] text-faint w-3.5 text-right shrink-0 tabular">{c.num}</span>}
                        <span className="text-[12.5px] truncate flex-1">{c.label}</span>
                        {c.sub && <span className="text-[10.5px] text-faint font-mono shrink-0">{c.sub}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Footer ix={ix} />
    </nav>
  );
}

const THEMES: { id: ThemeMode; label: string; Icon: any }[] = [{ id: "light", label: "Light", Icon: Sun }, { id: "dark", label: "Dark", Icon: Moon }, { id: "system", label: "Match system", Icon: Monitor }];
/** Light / dark / system. Full: three icon buttons; compact: one button that cycles. */
export function ThemeSwitch({ compact }: { compact?: boolean }) {
  const [mode, setMode] = useTheme();
  if (compact) {
    const i = THEMES.findIndex((t) => t.id === mode), cur = THEMES[i], next = THEMES[(i + 1) % 3];
    return <button onClick={() => setMode(next.id)} title={`Theme: ${cur.label} (switch to ${next.label.toLowerCase()})`} aria-label={`Theme: ${cur.label}. Switch to ${next.label}`} className="w-9 h-9 grid place-items-center rounded-lg text-muted hover:text-fg hover:bg-sunken shrink-0"><cur.Icon size={16} /></button>;
  }
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex p-0.5 rounded-lg bg-sunken border border-line">
      {THEMES.map((t) => (
        <button key={t.id} role="radio" aria-checked={mode === t.id} onClick={() => setMode(t.id)} title={t.label} aria-label={t.label}
          className={cx("w-8 h-7 grid place-items-center rounded-md transition-colors duration-150", mode === t.id ? "bg-surface text-fg shadow-[var(--shadow-card)]" : "text-faint hover:text-fg")}><t.Icon size={14} /></button>
      ))}
    </div>
  );
}

function Footer({ ix }: { ix: Index | null }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="border-t border-line p-2.5 group-data-[full=true]/nav:px-3 group-data-[full=true]/nav:py-3 flex flex-col gap-2 text-[12px] text-muted">
      <div className="hidden group-data-[full=true]/nav:flex items-center justify-between gap-2"><span className="text-faint">Theme</span><ThemeSwitch /></div>
      <div className="group-data-[full=true]/nav:hidden flex justify-center"><ThemeSwitch compact /></div>
      <div className="flex flex-col group-data-[full=true]/nav:flex-row items-center gap-2">
      {ix && <span className="hidden group-data-[full=true]/nav:flex items-center gap-1.5 min-w-0 flex-1" title={`${ix.git.changed} files changed since the last commit`}><GitBranch size={13} className="shrink-0" /><span className="truncate">{ix.git.branch}</span>{ix.git.changed > 0 && <span className="text-faint">· {ix.git.changed}</span>}</span>}
      <button onClick={async () => { setBusy(true); await refreshIndex(true); setBusy(false); }} title="Read the project again" aria-label="Rescan the project"
        className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg hover:bg-sunken hover:text-fg font-medium">
        <RefreshCw size={14} className={busy ? "animate-spin" : ""} /><span className="hidden group-data-[full=true]/nav:inline">Rescan</span>
      </button>
      </div>
    </div>
  );
}

function SearchField() {
  const { route, go } = useOS();
  const inSearch = route.page === "search";
  const [q, setQ] = useState(inSearch ? route.params.q || "" : "");
  const back = useRef<{ page: any; params: any } | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!inSearch) setQ(""); }, [inSearch]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.focus(); ref.current?.select(); } if (e.key === "/" && !(e.target as HTMLElement).closest("input,textarea")) { e.preventDefault(); ref.current?.focus(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const change = (v: string) => {
    setQ(v);
    if (v && !inSearch) back.current = { page: route.page, params: route.params };
    if (v) go("search" as any, { q: v }); else if (back.current) go(back.current.page, back.current.params);
  };
  return (
    <label className="flex items-center gap-2 h-9 w-full max-w-[420px] px-3 rounded-lg bg-sunken border border-transparent focus-within:bg-surface focus-within:border-brand/40 focus-within:ring-4 focus-within:ring-brand/10 transition-[background,border-color,box-shadow] duration-150">
      <Search size={15} className="text-faint shrink-0" />
      <input ref={ref} value={q} onChange={(e) => change(e.target.value)} placeholder="Search components, videos, skills, colours…" aria-label="Search the project"
        onKeyDown={(e) => { if (e.key === "Escape") { change(""); ref.current?.blur(); } if (e.key === "Enter") window.dispatchEvent(new CustomEvent("hs-open-first")); }}
        className="bg-transparent outline-none text-[13.5px] flex-1 min-w-0 placeholder:text-faint" />
      {q ? <button onClick={() => change("")} aria-label="Clear search" className="text-faint hover:text-fg"><X size={15} /></button> : <kbd className="hidden min-[900px]:inline font-mono text-[10.5px] text-faint border border-line rounded px-1.5 py-px bg-surface">Ctrl K</kbd>}
    </label>
  );
}

function Header({ ix, full }: { ix: Index | null; full: boolean }) {
  const { route, current } = useCurrent();
  const go = useOS((s) => s.go);
  const def = page(current);
  const sub = ix ? subnav(ix, current, route.params) : null;
  const item = sub?.items.find((c) => c.value === (route.params[sub.param] ?? sub.def));
  const crumb = route.page === "search" ? "Search" : route.page === "file" ? route.params.path?.split("/").pop() : route.params.component || (item && item.value !== sub?.def ? item.label : item?.label);
  return (
    <header className="sticky top-0 z-20 bg-paper/85 backdrop-blur-md border-b border-line">
      <div className="h-14 flex items-center gap-4 px-4 min-[720px]:px-6">
        <button onClick={() => go("home")} className="min-[720px]:hidden" aria-label="Hany Studio home"><Logo size={28} /></button>
        <nav aria-label="Breadcrumb" className="hidden min-[560px]:flex items-center gap-1.5 text-[13.5px] min-w-0 shrink">
          <button onClick={() => go(current)} className="text-muted hover:text-fg shrink-0">{route.page === "search" ? "Search" : def.name}</button>
          {crumb && route.page !== "search" && <><span className="text-faint">/</span><span className="font-medium truncate">{crumb}</span></>}
        </nav>
        <div className="flex-1 flex justify-end gap-1"><SearchField /><span className="min-[720px]:hidden"><ThemeSwitch compact /></span></div>
      </div>
      {/* phone: the sections as a horizontal bar */}
      <div className="min-[720px]:hidden flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] overflow-y-hidden">
        {PAGES.filter((p) => p.nav).map((p) => { const Icon = p.icon; return (
          <button key={p.id} onClick={() => go(p.id)} className={cx("shrink-0 h-8 px-3 rounded-lg flex items-center gap-1.5 text-[13px]", p.id === current ? "nav-on font-semibold after:hidden" : "text-muted")}><Icon size={15} />{p.name}</button>); })}
      </div>
      {/* rail and phone: the open section's items as a tab bar */}
      {sub && sub.items.length > 1 && route.page !== "search" && route.page !== "edit" && !full && (
        <div className="flex gap-1 overflow-x-auto px-3 min-[720px]:px-5 pb-2 [scrollbar-width:none] overflow-y-hidden">
          {sub.items.map((c) => { const on = (route.params[sub.param] ?? sub.def) === c.value; return (
            <button key={c.value || "_"} onClick={() => go(current, c.value ? { [sub.param]: c.value } : {})} className={cx("shrink-0 h-7 px-2.5 rounded-md text-[12.5px] border", on ? "bg-surface border-line-strong text-fg font-semibold shadow-[var(--shadow-card)]" : "border-transparent text-muted hover:text-fg")}>{c.label}</button>); })}
        </div>
      )}
    </header>
  );
}

function SearchPage({ ix }: { ix: Index }) {
  const q = useOS((s) => s.route.params.q || "");
  const go = useOS((s) => s.go);
  const hits = useMemo(() => allHits(ix), [ix]);
  const res = useMemo(() => search(hits, q, 120), [hits, q]);
  useEffect(() => { const f = () => res[0] && go(res[0].page, res[0].params); window.addEventListener("hs-open-first", f); return () => window.removeEventListener("hs-open-first", f); }, [res]);
  const groups = [...new Set(res.map((h) => h.group))];
  return (
    <div className="px-4 min-[720px]:px-8 py-8 max-w-[1100px]">
      <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{res.length ? `${res.length} results for “${q}”` : `Nothing matches “${q}”`}</h1>
      <p className="text-muted mt-1">{res.length ? "Enter opens the first one. Esc goes back to where you were." : "Try part of a file name, a component name or a colour value like #e8d848."}</p>
      {groups.map((g) => (
        <section key={g} className="mt-7">
          <h2 className="text-[13px] font-semibold text-muted mb-2">{g}</h2>
          <div className="bg-surface border border-line rounded-xl divide-y divide-line overflow-hidden shadow-[var(--shadow-card)]">
            {res.filter((h) => h.group === g).map((h) => (
              <button key={h.key} onClick={() => go(h.page, h.params)} className="w-full text-left px-4 py-2.5 flex items-baseline gap-3 hover:bg-sunken/60">
                <span className="font-medium text-[14px] shrink-0">{h.label}</span>
                <span className="text-[12.5px] text-muted truncate">{h.sub}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function Shell() {
  const ix = useIndex();
  const route = useOS((s) => s.route);
  // sidebar: full labels from 1024 px (from 720 px when expanded by hand), compact rail on the Edit page or when collapsed;
  // the collapse / expand button is there at every width the sidebar exists (720 px and up)
  const [vw, setVw] = useState(window.innerWidth);
  const [pref, setPref] = useState<string>(() => { try { return localStorage.getItem("hs-nav") || "auto"; } catch { return "auto"; } });
  useEffect(() => { const r = () => setVw(window.innerWidth); window.addEventListener("resize", r); return () => window.removeEventListener("resize", r); }, []);
  const full = vw >= 720 && (pref === "open" || (pref === "auto" && vw >= 1024 && route.page !== "edit" && route.page !== "clips" && !(route.page === "character" && route.params.tab === "convert")));
  // focus mode (Edit page): no sidebar and no header, the videos and the library get the whole window
  const focus = route.page === "edit" && route.params.mode === "focus";
  const toggleNav = () => { const n = full ? "closed" : "open"; setPref(n); try { localStorage.setItem("hs-nav", n); } catch { /* private window */ } };
  const def = route.page === "search" ? null : page(route.page);
  const main = useRef<HTMLElement>(null);
  // the header's real height (one row, or two with the tab bar) as --hdr, for working pages that fill the window exactly
  useEffect(() => {
    const h = main.current?.querySelector("header"); if (!h) return;
    const ro = new ResizeObserver(() => main.current?.style.setProperty("--hdr", h.offsetHeight + "px")); ro.observe(h); return () => ro.disconnect();
  }, [focus]);
  const key = route.page + "|" + (route.params.project || route.params.skill || route.params.ref || route.params.component || route.params.script || route.params.capture || route.params.path || route.params.filter || "") + (route.page === "character" ? route.params.tab || "" : "");
  useEffect(() => { main.current?.scrollTo({ top: 0 }); usePeek.getState().hide(); }, [key]);
  useEffect(() => { document.title = (def ? def.name : "Search") + " · Hany Studio"; }, [def?.name]);
  return (
    <div className="fixed inset-0 flex bg-paper">
      <main ref={main} className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden">
        {!focus && <Header ix={ix} full={full} />}
        <Suspense fallback={<div className="p-8 text-muted">Opening…</div>}>
          {!ix ? <div className="p-8 text-muted">Reading the project…</div> : route.page === "search" ? <SearchPage ix={ix} /> : def && <def.C />}
        </Suspense>
      </main>
      {!focus && <SideNav ix={ix} full={full} onToggle={toggleNav} />}
      <PeekLayer />
    </div>
  );
}
