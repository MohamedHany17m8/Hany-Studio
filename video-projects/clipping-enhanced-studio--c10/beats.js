// clipping-enhanced-studio--c10 — "The 80% fix: every component gets a meaning" — clip c10 (clean cut, 1.25x, 33.8 s). THE SPLIT
// LAYOUT (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the real pages he means — Hany Studio's Components page (the library), its lf-ring card, and the Sound page (captures/studio-components, studio-ring,
// studio-sound, recorded 2026-12-02), and the long video's screen recording at 754 s (a video's "Built from" row: the
// components picked for it). Media (local, not committed): assets/broll/studio-components.mp4, studio-ring.mp4, studio-sound.mp4.
// The ending was re-transcribed (Whisper merged "امتى بستخدمه، امتى مستخدمهوش"): the captions take the second pass.
//
// Shot list — strip | stage — says → shows:
//   0.0  title "Every graphic, picked by hand." | the Components page (the library)      "بس كان فيه مشكلة … ادخل على الـ Library"
//   2.3  page address                         |   box: the components                       "Library"
//   4.9  "The ones I want"                    | a video's components ("Built from", box)    "وانه هو الـ Components اللي انا عايز استخدمها"
//   6.95 "Sound effects"                      | the Sound page (box on the sounds)          "او ادخل على الـ Sound Effects وحدد له …"
//   9.45 "At the exact second"                |                                             "عند الثانية المعينة"
//  11.75 key line "A direction problem"       | direction · planning · the whole edit       "مشكلة لها علاقة بالـ Direction … الـ Planning بتاع المونتاج"
//  16.55 "The fix"                            | 80 % solved                                 "فانا علشان احل حاجة زي دي حلتها بنسبة 80%"
//  20.7  "The solution" · key line            | every component: context · meaning          "بدأت ادي Context او سياق او Meaning لكل Components"
//  25.4  —                                    | the reference → its components, extracted   "تعمله استخراج من الـ Reference"
//  28.2  Claude Code logo                     | the lf-ring card on the Components page (box)
//  30.25 —                                    | what it knows about it: use · not · shows "بحيث انه يعرف الـ Component ده …"
//  32.35 CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, parentScreen, lfFit, capCloseUp, speakerFraming }) => {
  const D = 33.84;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  // measured — Components page capture (1600x900, scrolled to the long-form cards from 4.5 s): long-form heading y 490, cards
  // y 536-860; Sound page capture (1600x900): sound pads x 27-1066 y 197-826 until 2.5 s, then it scrolls to the music beds;
  // Videos page at 754-756.5 s of the long video's screen recording (1920x1080): "Built from" chips x 554-1520 y 257-329
  const CAP = { w: 1600, h: 900 }, SCR = { w: 1920, h: 1080 };
  // the two-line title reaches y ~440: the first card sits under it (a shorter card, same width)
  const UNDER = { top: 455, h: 470 };
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "بس كان فيه مشكلة وهي ان انا ببقى مضطر ان انا ادخل على الـ Library" (the problem: I had to go into the library)
      // → the claim; the real library
      { use: "title-typed", start: 0, dur: 2.25, track: 6, set: { LINE1: "Every graphic,", LINE2: "picked by hand.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-library", start: 0, dur: 4.85, track: 5, url: "localhost:4321/#/library", ...UNDER, src: CAP,
        media: Object.assign(rec("studio-components.mp4"), { from: 0.9 }), focus: [{ t: 0, x: 20, y: 260, w: 1340 }],
        hl: [{ t: 3.85, x: 22, y: 500, w: 1320, h: 350 }] },
      { use: "lf-urlpill", id: "u-library", start: 2.3, dur: r2(4.85 - 2.3), track: 6, fit: lfFit(-240), set: { URL: "Hany Studio · Components", ICON: "layers", X: 690, Y: 470, AT: 0.05 } },
      // says: "وانه هو الـ Components اللي انا عايز استخدمها" (and the components I want to use) → a video's own components
      { use: "screen-panel", id: "screen-built", start: 4.9, dur: r2(6.9 - 4.9), track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: parentScreen(754, 2.0),
        focus: [{ t: 0, x: 520, y: 170, w: 1100 }], hl: [{ t: rel(5.7, 4.9), x: 548, y: 250, w: 985, h: 86 }] },
      { use: "lf-chips", id: "c-want", start: 4.95, dur: r2(6.85 - 4.95), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "mouse-pointer-click", label: "The ones I want", at: rel(6.05, 4.95) }], Y: 560, SCRIM: null } },
      // says: "او ادخل على الـ Sound Effects وحدد له الـ Sound Effects اللي انا عايز استخدمه عند الثانية المعينة" (or go into the sound
      // effects and set the one I want at the exact second) → the real Sound page
      { use: "screen-panel", id: "screen-sound", start: 6.95, dur: r2(12.2 - 6.95), track: 5, url: "localhost:4321/#/sound", ...R.card(), src: CAP,
        media: Object.assign(rec("studio-sound.mp4"), { from: 0 }), focus: [{ t: 0, x: 10, y: 120, w: 1080 }],
        hl: [{ t: rel(8.05, 6.95), x: 28, y: 195, w: 1040, h: 470, until: rel(9.4, 6.95) }] },
      { use: "lf-chips", id: "c-sfx", start: 7.0, dur: r2(9.4 - 7.0), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "volume-2", label: "Sound effects", at: rel(8.02, 7.0) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-second", start: 9.45, dur: r2(12.15 - 9.45), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "timer", label: "At the exact second", at: rel(10.95, 9.45) }], Y: 560, SCRIM: null } },
      // says: "دي كانت مشكلة لها علاقة بالـ Direction او الاخراج او الـ Planning بتاع المونتاج بشكل عام" (a problem of direction, of
      // planning the edit in general) → the three, on their words
      { use: "lf-cards", id: "direction", start: 12.2, dur: r2(18.0 - 12.2), track: 5, fit: { scale: 0.64, x: -74, y: 285 }, set: {
        TITLE: null, CARDS: [{ icon: "video", label: "Direction", at: rel(13.57, 12.2) }, { icon: "list-checks", label: "Planning", at: rel(14.66, 12.2) },
          { icon: "film", label: "The whole edit", at: rel(15.6, 12.2) }] } },
      { use: "lf-keyline", id: "k-direction", start: 12.25, dur: r2(16.5 - 12.25), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "A *direction* problem", Y: 560, SCRIM: null } },
      // says: "فانا علشان احل حاجة زي دي حلتها بنسبة 80%" (to solve it, I solved it 80%) → the share, counting up to land on "80"
      // (the cards stay through "to solve something like this": a ring at 0% would say nothing was solved)
      { use: "lf-ring", id: "ring-80", start: 18.0, dur: r2(20.7 - 18.0), track: 5, fit: Object.assign(R.stage(0.85), { x: R.stage(0.85).x + 70 }), set: { VALUE: 80, LABEL: "*solved*", SUB: null, AT: rel(18.6, 18.0) } },
      { use: "lf-chips", id: "c-fix", start: 16.6, dur: r2(20.65 - 16.6), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "wrench", label: "The fix", at: rel(18.75, 16.6) }], Y: 560, SCRIM: null } },
      // says: "الحل اللي انا وصلت له ان انا بدأت ادي Context او سياق او Meaning لكل Components" (the solution: I started giving context,
      // or meaning, to every component) → a component's entry, the two lines on their words
      { use: "lf-doc", id: "doc-meaning", start: 20.7, dur: r2(25.4 - 20.7), track: 5, fit: R.stage(0.84, 20), set: {
        ICON: "layers", KICKER: "Every component", SUB: "library/catalog.js",
        LINES: [{ label: "Context", text: "when it fits what is said", at: rel(22.53, 20.7) }, { label: "Meaning", text: "what it shows", at: rel(24.16, 20.7) }] } },
      { use: "lf-chips", id: "c-solution", start: 20.75, dur: r2(22.4 - 20.75), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "lightbulb", label: "The solution", at: 0.05 }], Y: 560, SCRIM: null } },
      { use: "lf-keyline", id: "k-meaning", start: 22.45, dur: r2(25.35 - 22.45), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "A *meaning* for each one", Y: 560, SCRIM: null } },
      // says: "تعمله استخراج من الـ Reference" (that it extracts from the reference) → the reference, its components taken out of it
      { use: "lf-flow", id: "flow-ref", start: 25.4, dur: r2(28.2 - 25.4), track: 5, fit: R.stage(0.56), set: {
        LEFT: { icon: "film", label: "The reference" }, RIGHT: { icon: "layers", label: "Its components" }, LINK: { icon: "scissors", label: "Extracted", at: rel(26.23, 25.4), slide: true } } },
      // says: "بحيث انه يعرف الـ Component ده بستخدمه امتى، امتى بستخدمه، امتى مستخدمهوش، هو يمثل ايه بالضبط" (so it knows this
      // component: when I use it, when I don't, what exactly it shows) → what Claude Code knows about one real component (lf-ring,
      // the ring just shown; its entry in library/catalog.js: means "a share of a whole", needs "the %")
      // the real card first (Components page, captures/studio-ring: lf-ring card x 1024-1336 y 250-505, its live preview playing)
      { use: "screen-panel", id: "screen-ring", start: 28.2, dur: r2(30.25 - 28.2), track: 5, url: "localhost:4321/#/library", ...R.card(), src: CAP,
        media: Object.assign(rec("studio-ring.mp4"), { from: 3.6 }), focus: [{ t: 0, x: 20, y: 120, w: 1340 }, { t: rel(28.9, 28.2), x: 690, y: 170, w: 680, dur: 0.6 }],
        hl: [{ t: rel(29.3, 28.2), x: 1018, y: 244, w: 324, h: 266 }] },
      R.logo("a-claude", 28.25, 29.6 - 28.25, "logo:claude", "Claude Code"),
      { use: "list-highlight", id: "knows", start: 30.25, dur: r2(D - 30.25), track: 5, fit: { scale: 0.8, x: 108, y: 397 }, set: {
        HEAD: "lf-ring", HEAD_SUB: "what Claude Code knows", TOP: 0, H: 620,
        ITEMS: [{ name: "When to use it", sub: "a percentage is said", tag: "", logo: "✓", color: "#6b6bff", at: rel(30.3, 30.25) },
          { name: "When not to", sub: "no % in the words", tag: "", logo: "✕", color: "#6b6bff", at: rel(31.55, 30.25) },
          { name: "What it shows", sub: "a share of a whole", tag: "", logo: "◎", color: "#6b6bff", at: rel(32.32, 30.25) }] } },
      { use: "cta-box", start: 32.35, dur: r2(D - 32.35), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "library", plain: true }, { p: "components", plain: true }, { p: "component", plain: true }, { p: "sound effects", plain: true },
          { p: "direction", color: "highlight" }, { p: "planning", plain: true }, { p: "context", color: "highlight" }, { p: "meaning", color: "highlight" },
          { p: "reference", plain: true }],
        EMPHASIS: [{ p: "مضطر", t: 2.23 }, { p: "80%", t: 20.1 }],
        HIDE: [{ from: 32.3, to: D }] },
        fixes: [['{ w: "library"', '{ w: "Library"'], ['{ w: "components"', '{ w: "Components"', "all"], ['{ w: "component"', '{ w: "Component"'],
          ['{ w: "sound"', '{ w: "Sound"', "all"], ['{ w: "effects"', '{ w: "Effects"', "all"], ['{ w: "direction"', '{ w: "Direction"'], ['{ w: "planning"', '{ w: "Planning"'],
          ['{ w: "context"', '{ w: "Context"'], ['{ w: "صياق"', '{ w: "سياق"'], ['{ w: "meaning"', '{ w: "Meaning"'], ['{ w: "reference"', '{ w: "Reference"'],
          ['{ w: "80", s: 20.096, e: 20.28 }', '{ w: "80%", s: 20.096, e: 20.696 }'], ['{ w: "%", s: 20.304, e: 20.696 }, ', ''],
          // the ending, from the second Whisper pass on 29-34 s: "بستخدمه امتى، امتى بستخدمه، امتى مستخدمهوش، هو يمثل ايه بالضبط"
          ['{ w: "بستخدمه", s: 29.744, e: 30.264 }', '{ w: "بستخدمه", s: 29.58, e: 30.264 }'], ['{ w: "امتى", s: 30.288, e: 30.632 }', '{ w: "امتى,", s: 30.3, e: 30.66 }'],
          ['{ w: "استخدمه", s: 30.656, e: 31.4 }', '{ w: "امتى", s: 30.7, e: 30.92 }'], ['{ w: "امتى", s: 31.4, e: 31.448 }', '{ w: "بستخدمه,", s: 30.94, e: 31.44 }'],
          ['{ w: "استخدمه", s: 31.424, e: 31.472 }', '{ w: "امتى", s: 31.48, e: 31.64 }'], ['{ w: "امتى", s: 31.472, e: 31.64 }', '{ w: "مستخدمهوش,", s: 31.66, e: 32.25 }'],
          ['{ w: "مستخدمه", s: 31.84, e: 32.056 },', ''], ['{ w: "امتى", s: 32.032, e: 32.08 }, ', ''], ['{ w: "مستخدمهش", s: 32.096, e: 32.248 }, ', ''],
          ['{ w: "بيمثل"', '{ w: "يمثل"'], ['{ w: "بالظبط"', '{ w: "بالضبط"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen: Hany Studio's Components and Sound pages (captures) and a video's Built-from row from the long video's screen recording at 754 s."],
  };
};
