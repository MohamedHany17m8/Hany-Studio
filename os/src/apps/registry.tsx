import { lazy } from "react";
import { AudioLines, Clapperboard, ListVideo, Scissors, FileText, Film, FolderTree, Gamepad2, Hexagon, House, MonitorPlay, Palette, Shapes, Sparkles, SquareTerminal } from "lucide-react";
import type { Page } from "../lib/store";

export interface PageDef { id: Page; name: string; icon: any; blurb: string; C: React.LazyExoticComponent<React.ComponentType<any>>; nav?: boolean }

export const PAGES: PageDef[] = [
  { id: "home", name: "Overview", icon: House, blurb: "The whole project at a glance", C: lazy(() => import("./Home")), nav: true },
  { id: "edit", name: "Edit", icon: Scissors, blurb: "Watch a video live next to its reference and ask for changes", C: lazy(() => import("./Edit")), nav: true },
  { id: "clips", name: "Clips", icon: ListVideo, blurb: "Moments of a long video picked to become vertical reels", C: lazy(() => import("./Clips")), nav: true },
  { id: "projects", name: "Videos", icon: Clapperboard, blurb: "Every video, its renders, compositions and assets", C: lazy(() => import("./Projects")), nav: true },
  { id: "library", name: "Components", icon: Shapes, blurb: "Every component, rendered live", C: lazy(() => import("./Library")), nav: true },
  { id: "brand", name: "Brand", icon: Palette, blurb: "Colours, type, geometry and motion curves", C: lazy(() => import("./Brand")), nav: true },
  { id: "skills", name: "Skills", icon: Sparkles, blurb: "What each skill does and what it makes", C: lazy(() => import("./Skills")), nav: true },
  { id: "captures", name: "Captures", icon: MonitorPlay, blurb: "Screen recordings of the pages", C: lazy(() => import("./Captures")), nav: true },
  { id: "references", name: "References", icon: Film, blurb: "The reels you learn from, measured", C: lazy(() => import("./References")), nav: true },
  { id: "sound", name: "Sound", icon: AudioLines, blurb: "Sound effects, music beds, voice studies", C: lazy(() => import("./Sound")), nav: true },
  { id: "character", name: "Character", icon: Gamepad2, blurb: "The pixel character from A to Z, and videos converted to it", C: lazy(() => import("./Character")), nav: true },
  { id: "logos", name: "Logos", icon: Hexagon, blurb: "Vector logos for the screens", C: lazy(() => import("./Logos")), nav: true },
  { id: "scripts", name: "Commands", icon: SquareTerminal, blurb: "The production pipeline and what each command makes", C: lazy(() => import("./Scripts")), nav: true },
  { id: "files", name: "Files", icon: FolderTree, blurb: "Browse every folder", C: lazy(() => import("./Files")), nav: true },
  { id: "file", name: "File", icon: FileText, blurb: "One file", C: lazy(() => import("./Viewer")) },
];
export const page = (id: Page) => PAGES.find((a) => a.id === id) || PAGES[0];
