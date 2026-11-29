// Light / dark / system theme. The choice is remembered in this browser ("hs-theme"); index.html applies it before paint.
import { useEffect, useState } from "react";

export type ThemeMode = "light" | "dark" | "system";
const media = () => window.matchMedia("(prefers-color-scheme: dark)");
const apply = (m: ThemeMode) => document.documentElement.setAttribute("data-theme", m === "dark" || (m === "system" && media().matches) ? "dark" : "light");
const load = (): ThemeMode => { try { return (localStorage.getItem("hs-theme") as ThemeMode) || "system"; } catch { return "system"; } };

export function useTheme(): [ThemeMode, (m: ThemeMode) => void] {
  const [mode, setMode] = useState<ThemeMode>(load);
  useEffect(() => {
    apply(mode);
    try { localStorage.setItem("hs-theme", mode); } catch { /* private window */ }
    if (mode !== "system") return;
    const mq = media(), on = () => apply("system");
    mq.addEventListener("change", on); return () => mq.removeEventListener("change", on);
  }, [mode]);
  return [mode, setMode];
}
