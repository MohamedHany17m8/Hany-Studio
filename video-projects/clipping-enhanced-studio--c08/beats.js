// clipping-enhanced-studio--c08 — "The layout behind every reel" — clip c08 (clean cut, 1.25x, 29.7 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// The clip explains the layout itself, so the stage shows a real finished reel (reel-hany-studio-explainer--c01, 1080x1920)
// WHOLE in a vertical window on the left (R.reelCard(), the user 2026-12-02) with its parts listed on the right and boxed
// in the reel as he names them; then one real example of each kind of stage graphic he lists.
// Media (local, not committed): assets/broll/reel-c01.mp4 (the finished reel, 540x960), studio-components.mp4 (capture of
// Hany Studio's Components page), long-video.mp4 (the long video at 400 s), assets/images/ring-light.jpg (Unsplash Licence,
// Babak Eshaghian, used in the hany-studio-explainer reels).
//
// Shot list — strip | stage — says → shows:
//   0.0  title "One layout. Every reel."      | the rule file: the split layout            "انا حاولت ان انا عملله system يمشي عليه"
//   2.0  page address                         | Clips page: the reels it made (box)         "لكل الـ Reels اللي هو عملها"
//   4.15 key line                             | reels it made · reels to come               "الـ Reels اللي هنعملها بعدين"
//   5.7  —                                    | a finished reel (left) + its parts (right)  "ويساعدك ان احنا في النص اللي تحت …"
//   7.4  —                                    |   row 1 me, explaining · box: speaker       "النص اللي تحت … انا نفسي بشرح"
//   9.4  "Always me"                          |                                             "دايما"
//  11.7  "Captions · What I say"              |   row 2 captions · box: captions            "وفي نص الـ Reel بيبقى فيه الـ Caption"
//  15.5  key line "The top half"              |   box: the top half                         "وفي النص اللي فوق حاجتين"
//  18.5  Claude logo "Logos" · "Icons"        |   row 3 logos & icons · box: strip          "Logos وايكونات فوق"
//  20.0  "Motion graphic"                     |   row 4 graphic or B-roll · box: stage      "وتحتها Motion Graphic"
//  21.75 "Screen B-roll"                      | a screen recording (Components page)        "او B-roll للـ Screen اللي انا بشرح منها"
//  24.6  "Video B-roll"                       | a video (the long video)                    "او B-roll للفيديوهات مثلا"
//  27.4  "Images"                             | a photo                                     "او صور ليه علاقة بالكلام"
//  28.25 CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, capCloseUp, speakerFraming }) => {
  const D = 29.74;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const ST = R.split.stage;
  // measured (1920x1080) — Clips page: picks list x 530-785 y 315-755, header "Reels from Hany Studio · 10 picks" y 262-285
  const SCR = { w: 1920, h: 1080 }, own = (t) => Object.assign(rec("screen.mp4"), { from: t });
  // the finished reel in a 9:16 window on the left of the stage, its parts boxed with R.reelBox (scripts/lib/reel-helpers.js)
  const VERT = { w: 1080, h: 1920 }, WIN = Object.assign(R.reelCard(), { left: 60 }), W0 = 5.67;
  // the list beside the window: 4 rows, H = 110 + 3 x 166 + 178; 898 x 786 scaled 0.668 -> x 420-1020, y 382-907
  const LS = 0.668, LIST = { scale: LS, x: r2(420 - 91 * LS), y: r2(ST.top + (ST.h - 786 * LS) / 2) };
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "انا حاولت ان انا عملله system يمشي عليه" (I tried to make it a system it follows) → the claim; the rule file it follows
      { use: "title-typed", start: 0, dur: 1.95, track: 6, set: { LINE1: "One layout.", LINE2: "Every reel.", TOP: R.split.titleTop } },
      { use: "lf-doc", id: "doc-layout", start: 0, dur: 2.0, track: 5, fit: R.stage(0.84, 20), set: {
        ICON: "layout-dashboard", KICKER: "The split layout", SUB: "brand/reel-direction.md",
        LINES: [{ label: "Top", text: "logos, then the graphic", at: 0.35 }, { label: "Middle", text: "captions", at: 0.75 }, { label: "Bottom", text: "me, explaining", at: 1.15 }] } },
      // says: "لكل الـ Reels اللي هو عملها" (for all the reels it made) → the real list of reels it made
      { use: "screen-panel", id: "screen-picks", start: 2.0, dur: r2(4.15 - 2.0), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(2.0),
        focus: [{ t: 0, x: 520, y: 262, w: 900 }], hl: [{ t: rel(2.66, 2.0), x: 528, y: 316, w: 260, h: 440 }] },
      { use: "lf-urlpill", id: "u-clips", start: 2.05, dur: r2(4.1 - 2.05), track: 6, fit: lfFit(-240), set: { URL: "Hany Studio · Clips", ICON: "film", X: 700, Y: 470, AT: 0.05 } },
      // says: "الـ Reels اللي هنعملها بعدين" (and the reels we'll make later) → both, on their words
      { use: "lf-cards", id: "now-later", start: 4.15, dur: r2(W0 - 4.15), track: 5, fit: { scale: 0.85, x: -276, y: 215 }, set: {
        TITLE: null, CARDS: [{ icon: "film", label: "Reels it made", at: 0.05 }, { icon: "sparkles", label: "Reels to come", at: rel(4.74, 4.15) }] } },
      { use: "lf-keyline", id: "k-every", start: 4.2, dur: r2(5.62 - 4.2), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "*Every reel*, now and later", Y: 560, SCRIM: null } },
      // says: "في النص اللي تحت … انا نفسي بشرح · وفي نص الـ Reel … الـ Caption · وفي النص اللي فوق … Logos وايكونات … وتحتها Motion Graphic"
      // (bottom: me explaining · middle: the caption · top half: logos and icons, under them the motion graphic) → a real finished reel
      // shown whole, each part boxed as he names it, and the parts listed one by one beside it
      { use: "screen-panel", id: "screen-reel", start: W0, dur: r2(21.72 - W0), track: 5, url: "", ...WIN, src: VERT, media: Object.assign(rec("reel-c01.mp4"), { from: 3.17 }),
        focus: [{ t: 0, x: 0, y: 0, w: 1080 }],
        hl: [R.reelBox("speaker", 7.4, 11.3, W0), R.reelBox("captions", 11.7, 15.45, W0), R.reelBox("top", 16.1, 18.4, W0), R.reelBox("strip", 18.5, 19.9, W0),
          R.reelBox("stage", 19.97, 21.6, W0)] },
      // track 10: the window holds track 5 and the strip track 6 meanwhile; 9 is the mixed sound, 10+ are free (nothing it touches is above it)
      { use: "list-highlight", id: "parts", start: W0, dur: r2(21.72 - W0), track: 10, fit: LIST, set: {
        HEAD: "Every reel", HEAD_SUB: "one layout", TOP: 0, H: 786, CURSOR: false,
        ITEMS: [{ name: "Me, explaining", sub: "the bottom half", tag: "", logo: "1", color: "#6b6bff", at: rel(7.4, W0) },
          { name: "Captions", sub: "the middle", tag: "", logo: "2", color: "#6b6bff", at: rel(11.7, W0) },
          { name: "Logos & icons", sub: "the top", tag: "", logo: "3", color: "#6b6bff", at: rel(18.5, W0) },
          { name: "Graphic / B-roll", sub: "under them", tag: "", logo: "4", color: "#6b6bff", at: rel(19.97, W0) }] } },
      { use: "lf-chips", id: "c-always", start: 9.4, dur: r2(11.3 - 9.4), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "user", label: "Always me", at: 0.05 }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-caption", start: 11.7, dur: r2(15.45 - 11.7), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "captions", label: "Captions", at: rel(13.97, 11.7) }, { icon: "message-square", label: "What I say", at: rel(14.5, 11.7) }], Y: 560, SCRIM: null } },
      { use: "lf-keyline", id: "k-top", start: 15.5, dur: r2(18.4 - 15.5), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "The top half: *two things*", Y: 560, SCRIM: null } },
      R.logo("a-logos", 18.5, 19.9 - 18.5, "logo:claude", "Logos"),
      { use: "lf-chips", id: "c-mg", start: 19.97, dur: r2(21.7 - 19.97), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "sparkles", label: "Motion graphic", at: rel(20.51, 19.97) }], Y: 560, SCRIM: null } },
      // says: "او B-roll للـ Screen اللي انا بشرح منها" (or B-roll of the screen I explain from) → a real screen recording
      { use: "screen-panel", id: "screen-broll", start: 21.75, dur: r2(24.6 - 21.75), track: 5, url: "localhost:4321/#/library", ...R.card(), src: { w: 1600, h: 900 },
        media: Object.assign(rec("studio-components.mp4"), { from: 0 }), focus: [{ t: 0, x: 20, y: 150, w: 1340 }] },
      { use: "lf-chips", id: "c-screen", start: 21.8, dur: r2(24.55 - 21.8), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "monitor", label: "Screen B-roll", at: rel(22.1, 21.8) }], Y: 560, SCRIM: null } },
      // says: "او B-roll للفيديوهات مثلا" (or B-roll of videos, for example) → a video playing (the long video), no browser bar
      { use: "screen-panel", id: "video-broll", start: 24.6, dur: r2(27.39 - 24.6), track: 5, url: "", top: 390, h: 510, bar: false, src: { w: 1280, h: 720 },
        media: Object.assign(rec("long-video.mp4"), { from: 0 }), focus: [{ t: 0, x: 0, y: 0, w: 1280 }] },
      { use: "lf-chips", id: "c-video", start: 24.65, dur: r2(27.35 - 24.65), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "video", label: "Video B-roll", at: rel(25.6, 24.65) }], Y: 560, SCRIM: null } },
      // says: "او صور ليه علاقة بالكلام اللي انا بشرح" (or images related to what I'm explaining) → a photo, captioned
      { use: "lf-photo", id: "ph-image", start: 27.39, dur: r2(D - 27.39), track: 5, fit: lfFit(0), set: {
        SRC: "assets/images/ring-light.jpg", X: 580, Y: ST.top + 75, W: 760, H: 440, CAPTION: "Images that *fit the words*", ICON: "image", TILT: -2, AT: 0.05 } },
      { use: "lf-chips", id: "c-images", start: 27.45, dur: r2(D - 27.45), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "image", label: "Images", at: rel(27.9, 27.45) }], Y: 560, SCRIM: null } },
      { use: "cta-box", start: 28.25, dur: r2(D - 28.25), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "system", color: "highlight" }, { p: "reels", plain: true }, { p: "reel", plain: true }, { p: "caption", plain: true }, { p: "logos", plain: true },
          { p: "motion graphic", plain: true }, { p: "b-roll", plain: true }, { p: "screen", plain: true }],
        EMPHASIS: [{ p: "دايما", t: 9.38 }],
        HIDE: [{ from: 28.2, to: D }] },
        fixes: [['{ w: "reals"', '{ w: "Reels"', "all"], ['{ w: "real"', '{ w: "Reel"', "all"], ['{ w: "caption"', '{ w: "Caption"'], ['{ w: "logos"', '{ w: "Logos"'],
          ['{ w: "motion"', '{ w: "Motion"'], ['{ w: "graphic"', '{ w: "Graphic"'], ['{ w: "screen"', '{ w: "Screen"'],
          // Whisper split "B-roll" in two words
          ['{ w: "B", s: 21.76, e: 21.88 }, { w: "-roll", s: 22.104, e: 22.168 }', '{ w: "B-roll", s: 21.76, e: 22.168 }'],
          ['{ w: "B", s: 25.024, e: 25.592 }', '{ w: "B-roll", s: 25.024, e: 25.816 }'], ['{ w: "-roll", s: 25.616, e: 25.816 }, ', '']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Stage: a finished reel shown whole in a vertical window, its parts listed beside it; then one real example of each stage graphic."],
  };
};
