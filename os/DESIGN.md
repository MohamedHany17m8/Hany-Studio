# Hany Studio — style guide

The living source of truth for how Hany Studio looks (the `premium-saas-design` "style guide" artifact). Update it when a
design decision changes. Tokens live in `src/styles.css` (`@theme`); building blocks in `src/ui/kit.tsx`.

## Philosophy
**The site only shows.** It is the visual assistant for the project: see everything, find the right name, point at a
moment — then ask Claude in the chat. No editing, building, running or request forms in the site.
**One exception, the Character page** (the user, 2026-12-03): it converts a video to the pixel character, builds the character
from the images in the inbox, and takes an image dropped on a sheet's card. Three fixed jobs, one at a time, only from the
site's own pages (`server/pixel.ts`); never the original video, never a render. Do not add other actions without being asked.

**A light studio with dark monitors.** The interface is calm, light and quiet, like a SaaS workspace; everything you *watch*
(renders, live components, screen recordings, code) sits on a near-black monitor panel, the way an editing suite frames
footage. The app has its own identity: it never borrows the reel's look (green mat, yellow iOS selection, Malinton).
Those appear only on the Brand page, as content.

## Colour
| token | hex | use |
|---|---|---|
| `paper` | `#f4f5f8` | page background |
| `surface` | `#ffffff` | cards, sidebar, inputs on focus |
| `sunken` | `#eceef2` | wells, search field, hovered rows |
| `line` / `line-strong` | `#e4e6ec` / `#cfd3dc` | hairlines / control outlines |
| `fg` / `muted` / `faint` | `#14161b` / `#5d6372` / `#8d92a0` | text levels |
| `brand` (+ `brand-deep`, `brand-soft`) | `#3b3bf0` | ultramarine: primary buttons, active nav, focus, links, waveforms |
| `tally` | `#f0483e` | the on-air light: only "live / newest" |
| `monitor` | `#0d0f14` | behind every video, live render and code block |

Do: one brand colour, used for what is active or clickable. Don't: colour as decoration, gradients as fills, tally for errors.

## Type
- Geist (400/500/600) for everything; Geist Mono only for real data (timecodes, sizes, paths, counts, code).
- Page title 28 px / 600 / -0.025em · section title 16 px / 600 · body 14 px / 1.5 · small 12–12.5 px.
- Sentence case everywhere; no all-caps labels.

## Layout
- Navigation on the right. ≥1024 px: 232 px sidebar with labels, the open section unfolds to its items.
  720–1023 px: 68 px icon rail; the section's items become a tab bar under the header. <720 px: sections and items are
  two horizontal bars under the header.
- Sticky 56 px header: breadcrumb left, search right (results are a page, `#/search?q=`).
- Page frame: 32 px gutters (16 px on phones), max 1440 px. Grids use `minmax(min(Npx, 100%), 1fr)` so nothing overflows.
- No horizontal page scroll, no pop-ups, modals, toasts or floating windows. Feedback is inline ("Copied").
- Target window: Claude Desktop's browser pane at ~75 % of a 1920 px screen (~1360 × 860). Working pages (Edit) fit one
  screen with no page scroll; the sidebar collapses to the icon rail there (and anywhere on request). Nothing in a toolbar
  may change width while a video plays. The collapse / expand button exists at every width the sidebar exists (720 px+).
- Focus mode on the Edit page (F): the shell hides the sidebar and header; only the monitors, one control row and the
  library remain. Heavy lists (timeline words, blocks) draw only what is in view, so resizing stays instant.

## Components
- Cards: white, 1 px `line`, 12 px radius, `--shadow-card`; on hover `line-strong` + `--shadow-lift`.
- Buttons: primary = brand fill; secondary = white + `line-strong` outline; ghost = text only. 36 px (28 px small), 8 px radius.
- Tabs inside a page: underlined, brand underline on the active one, count chips.
- Active nav item: `brand-soft` tint, brand text, 3 px brand bar on the inner edge.
- Badges (`Pill`): 6 px radius, tinted: reel (amber), long-form (teal), brand, live (tally dot).

## Motion
- 150–200 ms colour/shadow transitions on hover; no entrance animations on pages; `prefers-reduced-motion` respected.

## Checklist before shipping a page
Works at 375, 768, 1082 (Claude Desktop two-thirds), 1280 and 1440 px · no horizontal scroll · keyboard focus visible ·
text contrast 4.5:1 · icons are SVG (Lucide) · every clickable thing has a hover state and an accessible name.
