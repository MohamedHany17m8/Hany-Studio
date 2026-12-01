// hany-studio-explainer--c02 — "It copies a reel frame by frame" — clip c02 (clean cut, 1.25x, 29 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording — Hany Studio's page of the reel "Free API Keys" (its frames, then its Compositions tab).
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.0 Claude Code logo      | the reel's page in Hany Studio             "انت بتدي له الرفرنس وClaude Code بيبدأ ياخد سكرينشوت"
//   2.7  —                                | "Frame by frame", word by word             "فريم باي فريم من الرفرنس"
//   4.1  chip "Every frame, one sheet"     | the real frame sheet                       "بحيث يعرف الجرافيكت دي شكلها عامل ازاي"
//   6.0  chip "HTML for every graphic"     | the reel → Claude Code → components        "يبني HTML لكل موشن جرافيكت"
//   9.8  chip "Saved as components"        | one component, one file                    "ويخزنها ككومبوننت … يستخدمها في الفيديو"
//  13.7  the reel's name                   | a frame of that reel                       "مثلاً ده ريل انا كنت اديته Claude Code الرفرنس بتاعه"
//  17.0  Captions, Cards, Panels on words  | its Compositions tab, a box on each        "بدأ يجيب لي كل الكمبوزيشن … كابشنز او كاردز او بانيلز"
//  24.0  key line                          |                                            "بدأ يعمل اناليسيز للرفرنس … ويبني كل كومبوننت"
//  27.4  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, capCloseUp, speakerFraming }) => {
  const D = 29.07;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const ST = R.split.stage;
  // measured (1920x1080): the reel's page — frames row x 570-1570 y 330-560; Compositions tab (from ~12 s) — cards: captions
  // x 570-802, cover-panel x 826-1058, price-cards x 1082-1314, y 326-860
  const SCR = { w: 1920, h: 1080 };
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "انت بتدي له الرفرنس وClaude Code بيبدأ ياخد سكرينشوت" (you give it the reference, Claude Code takes screenshots) → hook, its logo
      { use: "title-typed", start: 0, dur: 1.0, track: 6, set: { LINE1: "It copies a reel", LINE2: "frame by frame", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-reel", start: 0, dur: 2.7, track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 0 }),
        focus: [{ t: 0, x: 545, y: 160, w: 1060 }] },
      R.logo("a-claude", 1.0, 2.7 - 1.0, "logo:claude", "Claude Code"),
      // says: "فريم باي فريم من الرفرنس" (frame by frame from the reference) → the words themselves
      { use: "lf-word", id: "w-fbf", start: 2.7, dur: r2(4.1 - 2.7), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "SCREENSHOTS", FROM: null, BIG: "Frame by frame", BIG_SCALE: 1.1, AT: 0.1 } },
      // says: "بحيث يعرف الجرافيكت دي شكلها عامل ازاي" (so it knows how each graphic looks) → the real sheet
      { use: "lf-photo", id: "ph-sheet", start: 4.1, dur: r2(6.0 - 4.1), track: 5, fit: lfFit(0), set: {
        SRC: "assets/images/frame-sheet.jpg", X: 420, Y: ST.top + 40, W: 1080, H: 420, FIT: "contain", BG: "#15181e", CAPTION: "Every frame, *one sheet*", ICON: "image", AT: 0.05 } },
      { use: "lf-chips", id: "c-sheet", start: 4.2, dur: r2(5.9 - 4.2), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "image", label: "How each graphic looks", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "يبني HTML لكل موشن جرافيكت موجودة في الفيديو" (builds HTML for every motion graphic in the video) → how it works
      { use: "lf-flow", id: "flow", start: 6.0, dur: r2(9.8 - 6.0), track: 5, fit: R.stage(0.62), set: {
        LEFT: { icon: "film", label: "The reel" }, RIGHT: { icon: "layers", label: "Components" },
        MID: { icon: "logo:claude", label: "Claude Code", at: 0.2 }, LINK: { icon: "code", label: "HTML", at: rel(6.9, 6.0), slide: true } } },
      { use: "lf-chips", id: "c-html", start: 6.8, dur: r2(9.7 - 6.8), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "code", label: "HTML for every graphic", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "ويخزنها ككومبوننت … يستخدمها في الفيديو اللي انت هتخليه يعمله" (stores it as a component to use in the video you ask for)
      { use: "lf-doc", id: "doc-comp", start: 9.8, dur: r2(13.7 - 9.8), track: 5, fit: R.stage(0.68, 30), set: {
        ICON: "layers", KICKER: "One graphic, one component", SUB: "an HTML file in your library",
        LINES: [{ label: "Built", text: "the graphic, in HTML", at: 0.3 }, { label: "Saved", text: "as a component", at: rel(10.3, 9.8) }, { label: "Reused", text: "in the video you ask for", at: rel(11.6, 9.8) }] } },
      { use: "lf-chips", id: "c-saved", start: 10.3, dur: r2(13.6 - 10.3), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "layers", label: "Saved as components", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "مثلاً ده ريل انا كنت اديته Claude Code الرفرنس بتاعه" (for example this reel, I gave Claude Code its reference) → that reel
      { use: "lf-photo", id: "ph-reel", start: 13.7, dur: r2(17.0 - 13.7), track: 5, fit: lfFit(0), set: {
        SRC: "assets/images/apinex-frame.jpg", X: 830, Y: ST.top + 15, W: 260, H: 462, FIT: "cover", CAPTION: "*This* reel", ICON: "smartphone", TILT: 3, AT: 0.05 } },
      { use: "lf-urlpill", id: "u-reel", start: 13.8, dur: r2(16.9 - 13.8), track: 6, fit: lfFit(-240), set: { URL: "Hany Studio · Free API Keys", ICON: "film", X: 660, Y: 470, AT: 0.05 } },
      // says: "بدأ يجيب لي كل الكمبوزيشن … سواء كابشنز او كاردز او بانيلز" (it brought every composition: captions, cards, panels) → the real tab
      { use: "screen-panel", id: "screen-comps", start: 17.0, dur: r2(D - 17.0), track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 17.0 }),
        focus: [{ t: 0, x: 545, y: 280, w: 1060 }, { t: rel(19.4, 17.0), x: 560, y: 300, w: 800, dur: 0.6 }, { t: rel(24.0, 17.0), x: 545, y: 280, w: 1060, dur: 0.6 }],
        hl: [{ t: rel(19.7, 17.0), x: 566, y: 322, w: 240, h: 540, until: rel(20.7, 17.0) }, { t: rel(20.8, 17.0), x: 1078, y: 322, w: 240, h: 540, until: rel(21.5, 17.0) },
          { t: rel(21.6, 17.0), x: 822, y: 322, w: 240, h: 540, until: rel(23.8, 17.0) }] },
      { use: "lf-chips", id: "c-kinds", start: 19.6, dur: r2(23.9 - 19.6), track: 6, fit: R.strip(235, 0.95), set: {
        ITEMS: [{ icon: "captions", label: "Captions", at: rel(19.7, 19.6) }, { icon: "layout-dashboard", label: "Cards", at: rel(20.8, 19.6) }, { icon: "monitor", label: "Panels", at: rel(21.6, 19.6) }], Y: 560, SCRIM: null } },
      // says: "بدأ يعمل اناليسيز للرفرنس … ويبني كل كومبوننت" (it analysed the reference and built every component) → his point
      { use: "lf-keyline", id: "k-built", start: 24.0, dur: r2(27.4 - 24.0), track: 6, fit: R.strip(235, 0.95), set: { TEXT: "It analyses the reel, *builds every component*", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 27.4, dur: r2(D - 27.4), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "claude code", color: "highlight" }, { p: "claude", plain: true }, { p: "html", plain: true }],
        EMPHASIS: [{ p: "فريم باي فريم", t: 2.8 }, { p: "كابشنز", t: 19.7 }, { p: "كاردز", t: 20.8 }, { p: "بانيلز", t: 21.6 }],
        HIDE: [{ from: 27.3, to: D }] },
        fixes: [['{ w: "وكله"', '{ w: "Claude"'], ['{ w: "كود"', '{ w: "Code"'], ['{ w: "الكلود"', '{ w: "Claude"'], ['{ w: "ريال"', '{ w: "ريل"'], ['{ w: "فكمسال"', '{ w: "فمثلاً"'], ['{ w: "ادعيه"', '{ w: "اديته"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
  };
};
