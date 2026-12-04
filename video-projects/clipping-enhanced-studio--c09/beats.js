// clipping-enhanced-studio--c09 — "A reel must never be empty" — clip c09 (clean cut, 1.25x, 29.7 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// A crowded reel is shown with a real one: finished reels of hany-studio-explainer WHOLE in the vertical window
// (R.reelCard(), the user 2026-12-02), each element boxed as he names it; the reel's timeline in the Clips page for
// "split the reel into parts". Media (local, not committed): assets/broll/reel-c01.mp4, reel-c09.mp4 (finished reels, 540x960).
// Whisper misheard شبه فاضية, اهتميت and B-roll: fixed in the captions.
//
// Shot list — strip | stage — says → shows:
//   0.0  title "Never an empty second."       | a crowded finished reel, playing            "مشكلة برضو في الـ process بتاع المنتاج"
//   3.3  key line "Always crowded"            |                                             "ان هو الـ Reel لازم تبقى crowded"
//   4.3  "Elements · Attention"               |   box: logos, then the graphic, the caption  "او مزدحمة دايما بالعناصر تجذب الانتباه"
//   7.6  "The viewer"                         | "Retention"                                 "او الـ retention بتاع المشاهد"
//   9.3  —                                    | crowded ✕ · grabs attention ✕               "فهو ما كانش بيعمل اللي هذا بشكل مناسب"
//  11.7  —                                    | some seconds: almost empty · just talking   "كان في بعض الثواني … شبه فاضية ويبقى فيها كلام"
//  15.85 page address                         | the reel's timeline in the Clips page (box)  "فأنا برضو اهتميت اكتر ان هو ازاي يقدر يقسم"
//  19.15 key line "One element in each"        | the reel in parts, each with an element     "الـ Reel لكذا جزء وان كل جزء دايما يبقى فيه عنصر معين"
//  22.9  B-roll · Image | logo | Caption | Any | a finished reel: each element boxed          "سواء كان B-roll او صورة او لوجو او Caption …"
//  28.15 CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, capCloseUp, speakerFraming }) => {
  const D = 29.66;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const SCR = { w: 1920, h: 1080 }, own = (t) => Object.assign(rec("screen.mp4"), { from: t });
  // a finished reel (1080x1920) shown whole, its parts boxed with R.reelBox (scripts/lib/reel-helpers.js)
  const VERT = { w: 1080, h: 1920 }, WIN = R.reelCard();
  const B0 = 22.9;
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "مشكلة برضو في الـ process بتاع المنتاج ان هو الـ Reel لازم تبقى crowded او مزدحمة دايما بالعناصر تجذب الانتباه"
      // (another problem in the editing process: the reel must be crowded, always busy with elements that grab attention)
      // → the claim (the window waits for the two-line title: it reaches y ~440); a real crowded reel playing whole, its elements boxed one after another
      { use: "title-typed", start: 0, dur: 2.3, track: 6, set: { LINE1: "Never an", LINE2: "empty second.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-crowded", start: 2.3, dur: r2(7.6 - 2.3), track: 5, url: "", ...WIN, src: VERT, media: Object.assign(rec("reel-c01.mp4"), { from: 23.1 }),
        focus: [{ t: 0, x: 0, y: 0, w: 1080 }], hl: [R.reelBox("strip", 4.7, 5.33, 2.3), R.reelBox("stage", 5.37, 6.13, 2.3), R.reelBox("captions", 6.17, 7.5, 2.3)] },
      { use: "lf-keyline", id: "k-crowded", start: 2.4, dur: r2(4.3 - 2.4), track: 6, fit: R.strip(235, 1.1), set: { TEXT: "Always *crowded*", Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-elements", start: 4.35, dur: r2(7.55 - 4.35), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "layers", label: "Elements", at: rel(5.37, 4.35) }, { icon: "eye", label: "Attention", at: rel(6.73, 4.35) }], Y: 560, SCRIM: null } },
      // says: "او الـ retention بتاع المشاهد" (or the viewer's retention) → the term
      { use: "lf-word", id: "w-retention", start: 7.6, dur: r2(9.28 - 7.6), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "THE VIEWER'S", FROM: null, BIG: "Retention", BIG_SCALE: 1.15, AT: rel(8.2, 7.6) } },
      { use: "lf-chips", id: "c-viewer", start: 7.65, dur: r2(9.25 - 7.65), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "user", label: "The viewer", at: rel(8.83, 7.65) }], Y: 560, SCRIM: null } },
      // says: "فهو ما كانش بيعمل اللي هذا بشكل مناسب" (it wasn't doing this properly) → both, struck
      { use: "lf-cards", id: "not-done", start: 9.28, dur: r2(11.69 - 9.28), track: 5, fit: { scale: 0.85, x: -276, y: 215 }, set: {
        TITLE: null, CARDS: [{ icon: "layers", label: "Always crowded", at: 0.05, xAt: rel(10.45, 9.28) }, { icon: "eye", label: "Grabs attention", at: 0.3, xAt: rel(10.95, 9.28) }] } },
      { use: "lf-keyline", id: "k-notwell", start: 9.33, dur: r2(11.65 - 9.33), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Not *always* done well", Y: 560, SCRIM: null } },
      // says: "دايما كان في بعض الثواني من الـ Reel بتبقى شبه فاضية ويبقى فيها كلام" (some seconds were almost empty, just talking)
      { use: "lf-halves", id: "empty", start: 11.69, dur: r2(15.85 - 11.69), track: 5, fit: { scale: 0.95, x: -372, y: 265 }, set: {
        TITLE: "Some *seconds*", AT: 0.1,
        ITEMS: [{ icon: "square-pen", label: "Almost empty", at: rel(14.62, 11.69) }, { icon: "message-square", label: "Just talking", at: rel(15.36, 11.69) }] } },
      // says: "فأنا برضو اهتميت اكتر ان هو ازاي يقدر يقسم" (so I focused more on how it can split) → the reel's timeline, boxed
      { use: "screen-panel", id: "screen-timeline", start: 15.85, dur: r2(19.15 - 15.85), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(15.85),
        focus: [{ t: 0, x: 530, y: 440, w: 1080 }], hl: [{ t: rel(17.9, 15.85), x: 535, y: 832, w: 1070, h: 180 }] },
      { use: "lf-urlpill", id: "u-timeline", start: 15.9, dur: r2(19.1 - 15.9), track: 6, fit: lfFit(-240), set: { URL: "Clips · the reel's timeline", ICON: "film", X: 690, Y: 470, AT: 0.05 } },
      // says: "الـ Reel لكذا جزء وان كل جزء دايما يبقى فيه عنصر معين" (the reel in several parts, each part always has an element)
      { use: "lf-roadmap", id: "parts", start: 19.15, dur: r2(B0 - 19.15), track: 5, fit: R.stage(0.54), set: {
        TITLE: "The reel, *in parts*", AT: 0.05, CURRENT: null, DONE: null, LINE: true,
        STEPS: [{ icon: "monitor", label: "Part 1", at: rel(20.07, 19.15) }, { icon: "image", label: "Part 2", at: rel(20.8, 19.15) }, { icon: "captions", label: "Part 3", at: rel(21.5, 19.15) }] } },
      { use: "lf-keyline", id: "k-element", start: 20.4, dur: r2(22.85 - 20.4), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Each part: *one element*", Y: 560, SCRIM: null } },
      // says: "سواء كان B-roll او صورة او لوجو او Caption او اي نوع من انواع البصريات" (B-roll, an image, a logo, a caption,
      // any kind of visual) → a real finished reel, each element boxed on its word
      { use: "screen-panel", id: "screen-elements", start: B0, dur: r2(D - B0), track: 5, url: "", ...WIN, src: VERT, media: Object.assign(rec("reel-c09.mp4"), { from: 18.38 }),
        focus: [{ t: 0, x: 0, y: 0, w: 1080 }],
        hl: [R.reelBox("stage", 23.42, 24.7, B0), R.reelBox("strip", 24.77, 25.5, B0), R.reelBox("captions", 25.58, 26.28, B0), R.reelBox("top", 26.33, 28.0, B0)] },
      { use: "lf-chips", id: "c-broll", start: 22.95, dur: r2(24.72 - 22.95), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "monitor", label: "B-roll", at: rel(23.42, 22.95) }, { icon: "image", label: "Image", at: rel(24.06, 22.95) }], Y: 560, SCRIM: null } },
      R.logo("a-logo", 24.75, 25.55 - 24.75, "logo:youtube", "Logo"),
      { use: "lf-chips", id: "c-caption", start: 25.58, dur: r2(26.3 - 25.58), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "captions", label: "Caption", at: 0.05 }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-any", start: 26.33, dur: r2(28.1 - 26.33), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "sparkles", label: "Any visual", at: 0.05 }], Y: 560, SCRIM: null } },
      { use: "cta-box", start: 28.15, dur: r2(D - 28.15), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "crowded", color: "highlight" }, { p: "retention", color: "highlight" }, { p: "reel", plain: true }, { p: "process", plain: true },
          { p: "b-roll", plain: true }, { p: "caption", plain: true }],
        EMPHASIS: [{ p: "مزدحمة", t: 4.7 }, { p: "فاضية", t: 14.83 }],
        HIDE: [{ from: 28.1, to: D }] },
        fixes: [['{ w: "real"', '{ w: "Reel"', "all"], ['{ w: "شب"', '{ w: "شبه"'], ['{ w: "فضيئ"', '{ w: "فاضية"'], ['{ w: "اضيتم"', '{ w: "اهتميت"'],
          ['{ w: "بيرول"', '{ w: "B-roll"'], ['{ w: "caption"', '{ w: "Caption"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Stage: finished reels shown whole in a vertical window (crowded, then each element boxed); the Clips page timeline for the parts."],
  };
};
