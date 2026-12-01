// hany-studio-explainer--c04 — "2 videos in, 108 components out" — clip c04 (clean cut, 1.25x, 22.9 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording — Hany Studio's Components page, the reel's page ("Built from", "Compositions 18"), then
// long-form components playing.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 0.8 Claude Code logo   | the Components page                        "انا حتى دلوقتي اديت Claude Code فيديوهين"
//   1.9  —                             | the two videos, each lit on its word       "واحد ريل وواحد لونج فورم فيديو كان ربع ساعة"
//   6.0  —                             | 48 rolling                                 "اعمل لي بالضبط 48 كمبوننت"
//   9.2  the reel's name               | the reel's page: "Built from" boxed        "دخلت علي كل فيديو … الريل ده"
//  13.8  chip "18 in the reel"          | push in, "Compositions 18" boxed           "هتلاقي معنا 18 كمبوننت"
//  16.0  —                             | 18 vs 108 bars                             "وفيديو ده … طلع لي 108 كمبوننت"
//  20.0  key line                      | long-form components on the screen         "كل الكمبوننت دول تقدر تستخدمها بعدين"
//  21.3  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, capCloseUp, speakerFraming }) => {
  const D = 22.88;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  // measured (1920x1080): the reel's page — "Built from" chips x 600-1500 y 420-470, "Compositions 18" tab x 690-840 y 528
  const SCR = { w: 1920, h: 1080 };
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "اديت Claude Code فيديوهين" (I gave Claude Code two videos) → the hook, its logo, the components it made
      { use: "title-typed", start: 0, dur: 0.8, track: 6, set: { LINE1: "2 videos in,", LINE2: "108 components out", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-comps", start: 0, dur: 1.9, track: 5, url: "localhost:4321/#/components", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 0 }),
        focus: [{ t: 0, x: 545, y: 160, w: 1060 }] },
      R.logo("a-claude", 0.8, 1.9 - 0.8, "logo:claude", "Claude Code"),
      // says: "واحد ريل وواحد لونج فورم فيديو كان ربع ساعة" (one reel, one long-form video of a quarter hour) → the two, each on its word
      { use: "lf-cards", id: "two-videos", start: 1.9, dur: r2(6.0 - 1.9), track: 5, fit: { scale: 0.85, x: -276, y: 215 }, set: {
        TITLE: "The *2 videos*", CARDS: [{ icon: "smartphone", label: "A reel", at: rel(3.4, 1.9) }, { icon: "monitor", label: "A 15-minute video", at: rel(4.5, 1.9) }] } },
      // says: "اعمل لي بالضبط 48 كمبوننت" (it made me exactly 48 components) → 48 rolling
      { use: "number-roll", start: 6.0, dur: r2(9.2 - 6.0), track: 5, set: {
        VALUE: 48, TAG: "components built", SUB: "from 2 videos", REFILL: "", BADGE: "", LIKE: "", CHIPS: [], TOP: 420, H: 400, TAG_AT: 0.1, ROLL_START: rel(6.8, 6.0), REFILL_AT: 99 } },
      // says: "دخلت علي كل فيديو … مثل الريل ده هتلاقي معنا 18 كمبوننت" (in each video — this reel has 18 components) → the real reel page
      { use: "screen-panel", id: "screen-reel", start: 9.2, dur: r2(16.0 - 9.2), track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 9.2 }),
        focus: [{ t: 0, x: 545, y: 160, w: 1060 }, { t: rel(13.4, 9.2), x: 580, y: 360, w: 640, dur: 0.6 }],
        hl: [{ t: rel(11.6, 9.2), x: 590, y: 410, w: 920, h: 66, until: rel(13.3, 9.2) }, { t: rel(13.9, 9.2), x: 680, y: 508, w: 170, h: 42 }] },
      { use: "lf-urlpill", id: "u-reel", start: 9.3, dur: r2(13.7 - 9.3), track: 6, fit: lfFit(-240), set: { URL: "Hany Studio · Free API Keys", ICON: "smartphone", X: 660, Y: 470, AT: 0.05 } },
      { use: "lf-chips", id: "c-18", start: 13.8, dur: r2(15.9 - 13.8), track: 6, fit: R.strip(235, 1.15), set: { ITEMS: [{ icon: "smartphone", label: "18 in the reel", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "وفيديو ده … طلع لي 108 كمبوننت" (and this video: 108 components) → 18 vs 108
      { use: "lf-bars", id: "bars", start: 16.0, dur: r2(20.0 - 16.0), track: 5, fit: R.stage(0.62), set: {
        TITLE: "Components *in each video*", MAX: 110, BARS: [{ label: "The reel", value: 18, text: "18", at: 0.2 }, { label: "The long video", value: 108, text: "108", at: rel(19.2, 16.0), hl: true }] } },
      // says: "كل الكمبوننت دول تقدر تستخدمها بعدين" (you can use all these components later) → them, on the screen
      { use: "screen-panel", id: "screen-lf", start: 20.0, dur: r2(D - 20.0), track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 19.85 }),   // the recording ends 0.1 s before the reel
        focus: [{ t: 0, x: 545, y: 160, w: 1060 }] },
      { use: "lf-keyline", id: "k-reuse", start: 20.0, dur: r2(21.3 - 20.0), track: 6, fit: R.strip(235, 1.0), set: { TEXT: "Use them all *later*, in any video", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 21.3, dur: r2(D - 21.3), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "claude code", color: "highlight" }, { p: "claude", plain: true }, { p: "generation", plain: true }],
        EMPHASIS: ["48", "18", "108", { p: "فيديوهين", t: 1.9 }],
        HIDE: [{ from: 21.2, to: D }] },
        fixes: [['{ w: "كلود"', '{ w: "Claude"'], ['{ w: "كود"', '{ w: "Code"'], ['{ w: "الو"', '{ w: ""', "all"], ['{ w: "جنراتي"', '{ w: "Generation"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
  };
};
