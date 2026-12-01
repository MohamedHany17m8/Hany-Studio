// hany-studio-explainer--c07 — "The 7-second rule for YouTube" — clip c07 (clean cut, 1.25x, 27 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording — the analysis of the long-form reference in Hany Studio (text only: "Measured facts"
// x 570-1480 y 690-1010; no frames of the creator).
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.6 chip                | the reference's analysis page              "الشخص بياخد وقت معين ان هو يتكلم … في الفيديوهات الطويلة"
//   4.5  YouTube logo                   | "10–15 minutes"                            "بتاعت اليوتيوب … من 10 دقايق الربع ساعة"
//   9.4  —                              | B-roll ✕, Zoom ✕, Motion graphic ✕          "يتكلم بدون اي B-roll او … Zoom او Motion Graphic"
//  12.7  key line                       | 7 s counting                               "لمدة لا تتجاوز السبع ثواني"
//  14.4  chip "The edit plan"            | the analysis: the measured facts boxed     "الـ Plan دي مهمتها … تـ Analyze الاخراج بتاع الفيديو"
//  20.5  —                              | a row for each thing the plan adds         "امتى بنضيف Motion Graphic، B-roll، Sound Effect، Zoom، Animation Text"
//  25.6  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, capCloseUp, speakerFraming }) => {
  const D = 26.96;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const SCR = { w: 1920, h: 1080 };
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "الشخص بياخد وقت معين ان هو يتكلم" (how long a person talks) → the hook; the analysis that measured it
      { use: "title-typed", start: 0, dur: 1.6, track: 6, set: { LINE1: "The 7-second rule", LINE2: "for YouTube", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-analysis", start: 0, dur: 5.5, track: 5, url: "localhost:4321/#/references", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 0 }),
        focus: [{ t: 0, x: 545, y: 260, w: 1000 }, { t: 2.6, x: 545, y: 440, w: 1000, dur: 0.6 }] },
      { use: "lf-chips", id: "c-talk", start: 1.6, dur: r2(4.4 - 1.6), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "clock", label: "How long you just talk", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "في الفيديوهات الطويلة بتاعت اليوتيوب … من 10 دقايق الربع ساعة" (in YouTube videos of 10 to 15 minutes) → YouTube + the length
      R.logo("a-yt", 4.5, 9.3 - 4.5, "logo:youtube", "Long YouTube videos"),
      { use: "lf-word", id: "w-length", start: 5.5, dur: r2(9.4 - 5.5), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "VIDEO LENGTH", FROM: null, BIG: "10–15 min", BIG_SCALE: 1.2, AT: 0.15 } },
      // says: "يتكلم بدون اي B-roll او بدون اي Zoom او Motion Graphic" (talking with no B-roll, zoom or motion graphic) → the three, struck
      { use: "lf-cards", id: "none", start: 9.4, dur: r2(12.7 - 9.4), track: 5, fit: { scale: 0.64, x: -74, y: 285 }, set: {
        TITLE: "With *nothing* on screen", CARDS: [{ icon: "image", label: "B-roll", at: rel(10.2, 9.4), xAt: rel(10.8, 9.4) }, { icon: "zoom-in", label: "Zoom", at: rel(11.4, 9.4), xAt: rel(11.9, 9.4) },
          { icon: "sparkles", label: "Motion graphic", at: rel(12.1, 9.4), xAt: rel(12.5, 9.4) }] } },
      // says: "لمدة لا تتجاوز السبع ثواني" (for no more than seven seconds) → 7 s counting
      { use: "lf-stat", id: "stat-7", start: 12.7, dur: r2(14.4 - 12.7), track: 5, fit: R.stage(0.7), set: {
        ICON: "timer", COUNT: [0, 7], SUFFIX: " s", LABEL: "the most you talk with *nothing new on screen*", LABEL_AT: 0.3, SOURCE: "YouTube videos of 10–15 minutes" } },
      { use: "lf-keyline", id: "k-7", start: 12.7, dur: r2(14.3 - 12.7), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "*7 seconds*, then something new", Y: 560, SCRIM: null } },
      // says: "الـ Plan دي مهمتها انها تبدأ تـ Analyze الاخراج بتاع الفيديو" (the plan analyses how the video is directed) → the real analysis
      { use: "screen-panel", id: "screen-plan", start: 14.4, dur: r2(20.5 - 14.4), track: 5, url: "localhost:4321/#/references", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 14.4 }),
        focus: [{ t: 0, x: 545, y: 260, w: 1000 }, { t: rel(17.8, 14.4), x: 545, y: 470, w: 960, dur: 0.6 }],
        hl: [{ t: rel(16.6, 14.4), x: 566, y: 686, w: 910, h: 330 }] },
      { use: "lf-chips", id: "c-plan", start: 14.8, dur: r2(20.4 - 14.8), track: 6, fit: R.strip(235, 1.15), set: { ITEMS: [{ icon: "film", label: "The edit plan", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "امتى بنضيف Motion Graphic … B-roll … Sound Effect … Zoom In Zoom Out … Animation Text" (when to add each) → a row each, on its word
      { use: "list-highlight", id: "list-when", start: 20.5, dur: r2(D - 20.5), track: 5, fit: { scale: 0.56, x: 238, y: 365 }, set: {
        HEAD: "The plan decides when to add", HEAD_SUB: "",
        ITEMS: [
          { name: "Motion graphic", sub: "", tag: "WHEN", logo: "✦", color: "#6b6bff", at: rel(21.1, 20.5) },
          { name: "B-roll", sub: "", tag: "WHEN", logo: "▣", color: "#8f8fff", at: rel(22.3, 20.5) },
          { name: "Sound effect", sub: "", tag: "WHEN", logo: "♪", color: "#4b4be6", at: rel(23.3, 20.5) },
          { name: "Zoom in / out", sub: "", tag: "WHEN", logo: "⊕", color: "#a5a5ff", at: rel(25.0, 20.5) },
          { name: "Animated text", sub: "", tag: "WHEN", logo: "T", color: "#3b3bf0", at: rel(26.0, 20.5) },
        ], TOP: 0, H: 1000, ENTRANCE: "corner" } },
      { use: "cta-box", start: 25.6, dur: r2(D - 25.6), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "b -roll", plain: true }, { p: "zoom", plain: true }, { p: "motion graphic", plain: true }, { p: "plan", plain: true }, { p: "direction", plain: true }, { p: "sound effect", plain: true }, { p: "analyze", plain: true }],
        EMPHASIS: [{ p: "السبع ثواني", t: 13.7 }, "10"],
        HIDE: [{ from: 25.5, to: D }] },
        fixes: [['{ w: "القصيارة"', '{ w: "الطويلة"'], ['{ w: "-roll"', '{ w: "roll"', "all"]] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
  };
};
