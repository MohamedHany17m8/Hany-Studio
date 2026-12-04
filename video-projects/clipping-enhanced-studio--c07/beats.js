// clipping-enhanced-studio--c07 — "How it chooses every graphic" — clip c07 (clean cut, 1.25x, 27.7 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: from the long video's screen recording (parentScreen 250 s and 300 s): Hany Studio's Clips page with "What each graphic
// shows" (every graphic of a reel with its second and the words it goes with) and the reel's timeline (one row per layer).
// Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.95 "What each graphic shows" | the graphic list of a real reel (box on a row) "طيب هو بقى بيعرف الـ Component ده هيستخدمها … ازاي"
//   3.1  chip "A context for every part"      | a part of the video → its context → components "بيدي Context برضو لكل جزء في الفيديو"
//   7.5  key line                              | the list again: each graphic next to its words   "ويحاول يشوف ايه الـ Components اللي تنفع مع الـ Context"
//  12.9  chip "Motion graphics that fit"       | the reel's timeline, box on the graphics row     "ويبدأ يختار مجموعة الـ Motion Graphics اللي تنفع"
//  16.1  —                                     | all of them · the best · the best fit            "ويبدأ يحطهم كلهم او يحط الاحسن منهم او الانسب"
//  19.2  key line                              | picking by hand ✕ · every video ✕                "بتوفر عليك الجزء المانيوال … اختار بنفسي كل فيديو"
//  23.6  —                                     | "The whole video"                                "وانه هيقدر يعمل"
//  25.0  "Planning" · "Direction"              | the whole timeline                               "planning و direction للفيديو كله لوحده"
//  26.15 CTA "Full video: pinned comment"
module.exports = ({ r2, rel, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 27.65;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  // measured (1920x1080) — Clips page, 205-370 s: "What each graphic shows" rows: 11.0 Key line x 1282-1604 y 468-538, 12.0 Chips
  // y 548-632, 14.0 urlpill y 648-708; timeline x 530-1605 y 825-1005 (Words y 893-915, 8 CTA 920-942, 7 Captions 948-970, 6 Titles 975-1000)
  const SCR = { w: 1920, h: 1080 }, LIST = parentScreen(250, 3.0), LIST2 = parentScreen(262, 5.3), TL = parentScreen(280, 3.1), TL2 = parentScreen(300, 2.7);
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "طيب هو بقى بيعرف الـ Component ده هيستخدمها في الفيديو ازاي" (so how does it know where to use each component?) → the real list
      { use: "title-typed", start: 0, dur: 1.9, track: 6, set: { LINE1: "How it picks", LINE2: "every graphic.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-list", start: 0, dur: 3.1, track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: LIST,
        focus: [{ t: 0, x: 1000, y: 420, w: 615 }], hl: [{ t: 1.6, x: 1280, y: 546, w: 326, h: 88 }] },
      { use: "lf-urlpill", id: "u-list", start: 1.95, dur: r2(3.05 - 1.95), track: 6, fit: lfFit(-240), set: { URL: "What each graphic shows", ICON: "layers", X: 660, Y: 470, AT: 0.05 } },
      // says: "بيدي Context برضو لكل جزء في الفيديو" (it gives every part of the video a context) → a part → its context → components
      { use: "lf-flow", id: "flow-ctx", start: 3.1, dur: r2(7.5 - 3.1), track: 5, fit: R.stage(0.56), set: {
        LEFT: { icon: "film", label: "A part of the video" }, RIGHT: { icon: "layers", label: "Components" }, LINK: { icon: "message-square", label: "Its context", at: rel(3.6, 3.1), slide: true } } },
      { use: "lf-chips", id: "c-ctx", start: 3.15, dur: r2(7.45 - 3.15), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "message-square", label: "A context for every part", at: rel(4.4, 3.15) }], Y: 560, SCRIM: null } },
      // says: "ويحاول يشوف ايه الـ Components اللي تنفع مع الـ Context بتاعها … السياق بتاع الجزء ده من الفيديو" (which components fit the
      // context of this part) → the list: each graphic next to the words it goes with
      { use: "screen-panel", id: "screen-list2", start: 7.5, dur: r2(12.9 - 7.5), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: LIST2,
        focus: [{ t: 0, x: 1000, y: 420, w: 615 }],
        hl: [{ t: rel(8.7, 7.5), x: 1280, y: 466, w: 326, h: 74, until: rel(10.3, 7.5) }, { t: rel(10.4, 7.5), x: 1280, y: 646, w: 326, h: 64 }] },
      { use: "lf-keyline", id: "k-fit", start: 7.55, dur: r2(12.85 - 7.55), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Components *that fit*", Y: 560, SCRIM: null } },
      // says: "ويبدأ يختار مجموعة الـ Motion Graphics اللي تنفع في الجزء ده من الفيديو" (it picks the set of motion graphics that fit) → the
      // reel's timeline: its graphics row
      { use: "screen-panel", id: "screen-tl", start: 12.9, dur: r2(16.1 - 12.9), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: TL,
        focus: [{ t: 0, x: 525, y: 470, w: 1000 }], hl: [{ t: rel(13.8, 12.9), x: 528, y: 973, w: 1052, h: 30 }] },
      { use: "lf-chips", id: "c-mg", start: 12.95, dur: r2(16.05 - 12.95), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "sparkles", label: "Motion graphics that fit", at: rel(14.0, 12.95) }], Y: 560, SCRIM: null } },
      // says: "ويبدأ يحطهم كلهم او يحط الاحسن منهم او الانسب" (puts all of them, or the best, or the best fit) → the three, on their words
      { use: "list-highlight", id: "which", start: 16.1, dur: r2(19.2 - 16.1), track: 5, fit: { scale: 0.8, x: 108, y: 397 }, set: {
        HEAD: "It puts", HEAD_SUB: "", TOP: 0, H: 620,
        ITEMS: [{ name: "All of them", sub: "", tag: "", logo: "✦", color: "#6b6bff", at: rel(17.1, 16.1) }, { name: "The best", sub: "", tag: "", logo: "★", color: "#6b6bff", at: rel(18.0, 16.1) },
          { name: "The best fit", sub: "", tag: "", logo: "◎", color: "#6b6bff", at: rel(18.9, 16.1) }] } },
      // says: "فالعملية دي بتوفر عليك الجزء المانيوال او الجزء اليدوي ان انا ابدأ اختار بنفسي كل فيديو" (it saves you the manual part:
      // picking yourself, every video) → both struck
      { use: "lf-cards", id: "manual", start: 19.2, dur: r2(23.6 - 19.2), track: 5, fit: { scale: 0.85, x: -276, y: 215 }, set: {
        TITLE: null, CARDS: [{ icon: "mouse-pointer-click", label: "Picking by hand", at: rel(20.8, 19.2), xAt: rel(21.7, 19.2) }, { icon: "film", label: "Every video", at: rel(23.0, 19.2), xAt: rel(23.4, 19.2) }] } },
      { use: "lf-keyline", id: "k-saves", start: 19.25, dur: r2(23.55 - 19.25), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "No more *manual work*", Y: 560, SCRIM: null } },
      // says: "وانه هيقدر يعمل planning و direction للفيديو كله لوحده" (it can plan and direct the whole video by itself) → that, then the
      // whole timeline
      { use: "lf-word", id: "w-whole", start: 23.6, dur: r2(25.0 - 23.6), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "BY ITSELF", FROM: null, BIG: "The whole video", BIG_SCALE: 1.0, AT: 0.15 } },
      { use: "screen-panel", id: "screen-whole", start: 25.0, dur: r2(D - 25.0), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: TL2,
        focus: [{ t: 0, x: 525, y: 470, w: 1000 }], hl: [{ t: 0.3, x: 528, y: 822, w: 1080, h: 184 }] },
      { use: "lf-chips", id: "c-plan", start: 25.05, dur: r2(D - 25.05), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "list-checks", label: "Planning", at: 0.05 }, { icon: "film", label: "Direction", at: rel(25.8, 25.05) }], Y: 560, SCRIM: null } },
      { use: "cta-box", start: 26.15, dur: r2(D - 26.15), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "component", plain: true }, { p: "components", plain: true }, { p: "context", color: "highlight" }, { p: "motion graphics", plain: true },
          { p: "planning", color: "highlight" }, { p: "direction", color: "highlight" }],
        EMPHASIS: [{ p: "كلهم", t: 17.1 }, { p: "الاحسن", t: 18.0 }, { p: "لوحده", t: 27.2 }],
        HIDE: [{ from: 26.1, to: D }] },
        fixes: [['{ w: "component"', '{ w: "Component"'], ['{ w: "components"', '{ w: "Components"'], ['{ w: "context"', '{ w: "Context"', "all"], ['{ w: "تاعها"', '{ w: "بتاعها"'],
          ['{ w: "الصياق"', '{ w: "السياق"'], ['{ w: "motion"', '{ w: "Motion"'], ['{ w: "graphics"', '{ w: "Graphics"'], ['{ w: "المانت"', '{ w: "المانيوال"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments from the long video (parentScreen): the graphic list at 250 s and 262 s, the timeline at 280 s and 300 s."],
  };
};
