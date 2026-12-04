// clipping-enhanced-studio--c03 — "How it picks which moments become reels" — clip c03 (clean cut, 1.25x, 32 s). THE SPLIT
// LAYOUT (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window.
// Screen: the clip's own stretch of the long video's screen recording is Hany Studio's Clips page (every pick with its score);
// from the long video (parentScreen): the "Why this moment" panel (150 s) and a finished reel playing full-window (432 s).
// The bars show the real scores on that page (Hany Studio clips c09 83, c08 82, c01 80, c06 77). Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.95 stat "83"                | Clips page → the picks and their scores (box)  "طيب الاختيار ده بيحصل بناء على ايه بناء على Score"
//   4.6  key line                             | its text → the reel's structure                "بيشوف النص بتاعه بيمشي بـ structure الريل"
//   7.9  "Why this moment", chip "Attention"   | the reason it wrote for a pick (box)          "اللي بيحافظ على الـ Retention … انتباه المشاهد"
//  11.2  key line, "First second" "Last second"| a reel it made, playing                        "الريل الناجح … من اول ثانية لآخر ثانية"
//  15.2  key line                             | starts with a hook · ends with a call to action "لازم يبتدي بـ hook وينتهي بـ call to action"
//  18.1  —                                    | "A loop"                                       "والريل ذات نفسه جواه يبقى loop"
//  21.4  —                                    | the loop: curiosity → the answer               "بتثير فضول المشاهد وفي الاخر تدي له المعلومة"
//  26.3  —                                    | the real scores                                "فكل ما المقطع … بيمشي مع الـ structure ده"
//  29.9  key line                             | the picks, box on the scores                   "كل ما الـ score بتاعه بيبقى اعلى"
//  30.5  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 32.03;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  // measured (1920x1080) — Clips page: picks list x 530-785 y 315-755, score badges x 540-580 y 366-712, "Why this moment" text
  // x 1282-1604 y 448-653 (100-200 s and 371 s on); full-window reel (432-455 s) x 976-1450 y 170-1018
  const SCR = { w: 1920, h: 1080 }, WHY = parentScreen(150, 3.3), REEL = parentScreen(432, 3.9), own = (t) => Object.assign(rec("screen.mp4"), { from: t });
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "طيب الاختيار ده بيحصل بناء على ايه بناء على Score هو بيديه لكل مقطع" (so how does it choose? a score it gives every clip)
      { use: "title-typed", start: 0, dur: 1.9, track: 6, set: { LINE1: "Which moments", LINE2: "become reels?", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-scores", start: 0, dur: 4.6, track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(0),
        focus: [{ t: 0, x: 525, y: 245, w: 1090 }, { t: 1.9, x: 520, y: 300, w: 760, dur: 0.6 }], hl: [{ t: 2.4, x: 536, y: 360, w: 50, h: 356 }] },
      { use: "lf-statchip", id: "st-score", start: 1.95, dur: r2(4.55 - 1.95), track: 6, fit: R.strip(235, 1.0), set: {
        ICON: "gauge", KICKER: "A score for every clip", VALUE: 83, SUFFIX: "", X: 650, Y: 505, W: 620, AT: 0.3, SCRIM: null } },
      // says: "بيشوف النص بتاعه بيمشي بـ structure الريل" (it checks whether its text follows the reel's structure) → the check
      { use: "lf-flow", id: "flow-text", start: 4.6, dur: r2(7.9 - 4.6), track: 5, fit: R.stage(0.56), set: {
        LEFT: { icon: "file-text", label: "Its text" }, RIGHT: { icon: "layers", label: "The reel's structure" }, LINK: { icon: "search", label: "Checked", at: rel(5.9, 4.6), slide: true } } },
      { use: "lf-keyline", id: "k-text", start: 4.65, dur: r2(7.85 - 4.65), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Its text vs *the structure*", Y: 560, SCRIM: null } },
      // says: "اللي بيحافظ على الـ Retention او بيحافظ على انتباه المشاهد ولا لا" (does it hold retention, the viewer's attention) → the reason
      // it wrote for a real pick
      { use: "screen-panel", id: "screen-why", start: 7.9, dur: r2(11.2 - 7.9), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: WHY,
        focus: [{ t: 0, x: 1000, y: 300, w: 615 }], hl: [{ t: 0.5, x: 1280, y: 446, w: 326, h: 209 }] },
      { use: "lf-urlpill", id: "u-why", start: 7.95, dur: r2(9.9 - 7.95), track: 6, fit: lfFit(-240), set: { URL: "Why this moment", ICON: "lightbulb", X: 700, Y: 470, AT: 0.05 } },
      { use: "lf-chips", id: "c-attn", start: 9.95, dur: r2(11.15 - 9.95), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "eye", label: "The viewer's attention", at: 0.1 }], Y: 560, SCRIM: null } },
      // says: "لان الريل الناجح هو اللي بيقدر يجذب انتباه المشاهد من اول ثانية لآخر ثانية" (a reel that works holds you from the first second
      // to the last) → a reel it made, playing
      { use: "screen-panel", id: "screen-reel", start: 11.2, dur: r2(15.2 - 11.2), track: 5, url: "localhost:4321/#/clips", ...R.reelCard(), src: SCR, media: REEL,
        focus: [{ t: 0, x: 976, y: 170, w: 474 }] },
      { use: "lf-keyline", id: "k-works", start: 11.25, dur: r2(13.5 - 11.25), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "A reel that *works*", Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-seconds", start: 13.55, dur: r2(15.15 - 13.55), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "play", label: "First second", at: rel(13.7, 13.55) }, { icon: "target", label: "Last second", at: rel(14.2, 13.55) }], Y: 560, SCRIM: null } },
      // says: "وعشان الريل يعمل حاجة زي دي لازم يبتدي بـ hook وينتهي بـ call to action" (it must start with a hook and end with a call to action)
      { use: "lf-halves", id: "ends", start: 15.2, dur: r2(18.1 - 15.2), track: 5, fit: { scale: 0.95, x: -372, y: 265 }, set: {
        TITLE: null, AT: 0.05, ITEMS: [{ icon: "play", label: "Starts: a hook", at: rel(17.0, 15.2) }, { icon: "target", label: "Ends: a call to action", at: rel(17.7, 15.2) }] } },
      { use: "lf-keyline", id: "k-must", start: 15.25, dur: r2(18.05 - 15.25), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Every reel *must*", Y: 560, SCRIM: null } },
      // says: "والريل ذات نفسه جواه يبقى loop" (inside, the reel is a loop) → that word
      { use: "lf-word", id: "w-loop", start: 18.1, dur: r2(21.4 - 18.1), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "INSIDE THE REEL", FROM: null, BIG: "A loop", BIG_SCALE: 1.3, AT: rel(20.1, 18.1) } },
      // says: "بتثير فضول المشاهد وفي الاخر تدي له المعلومة اللي هو مستنيها" (you raise curiosity, then give the answer he waits for)
      { use: "lf-loop", id: "loop", start: 21.4, dur: r2(26.3 - 21.4), track: 5, fit: { scale: 0.71, x: -142, y: 322 }, set: {
        TITLE: "The *loop*", AT: 0.05, KEEP: true,
        STEPS: [{ icon: "eye", label: "Curiosity", at: rel(22.9, 21.4) }, { icon: "lightbulb", label: "The answer", at: rel(25.1, 21.4) }] } },
      // says: "فكل ما المقطع اللي هو قصه من الفيديو بيمشي مع الـ structure ده" (the closer a clip follows this structure) → the real scores
      { use: "lf-hbars", id: "bars", start: 26.3, dur: r2(29.9 - 26.3), track: 5, fit: R.stage(0.6, 130), set: {
        TITLE: "Each clip's *score*", AT: 0.05, MAX: 100,
        ROWS: [{ icon: "film", label: "Film yourself?", value: 83, at: 0.4 }, { icon: "film", label: "Copy any edit", value: 82, at: 0.7 },
          { icon: "film", label: "Send a reel link", value: 80, at: 1.0 }, { icon: "film", label: "Frame by frame", value: 77, at: 1.3 }] } },
      // says: "كل ما الـ score بتاعه بيبقى اعلى" (the higher its score) → the picks, box on the scores
      { use: "screen-panel", id: "screen-end", start: 29.9, dur: r2(D - 29.9), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(29.85),
        focus: [{ t: 0, x: 520, y: 300, w: 760 }], hl: [{ t: rel(31.1, 29.9), x: 536, y: 360, w: 50, h: 356 }] },
      { use: "lf-keyline", id: "k-higher", start: 29.95, dur: r2(D - 29.95), track: 6, fit: R.strip(235, 1.0), set: { TEXT: "Closer to it, *higher score*", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 30.53, dur: r2(D - 30.53), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "hook", color: "highlight" }, { p: "call to action", color: "highlight" }, { p: "loop", color: "highlight" }, { p: "structure", plain: true },
          { p: "score", plain: true }, { p: "retention", plain: true }],
        EMPHASIS: [{ p: "ثانية", t: 14.0 }, { p: "فضول", t: 22.9 }],
        HIDE: [{ from: 30.45, to: D }] },
        fixes: [['{ w: "سكور"', '{ w: "Score"'], ['{ w: "الريتنشن"', '{ w: "الـ", s: 7.99, e: 8.0 }, { w: "Retention"'], ['{ w: "النجح"', '{ w: "الناجح"'], ['{ w: "يجزب"', '{ w: "يجذب"'],
          ['{ w: "الاخر"', '{ w: "لآخر"'], ['{ w: "بتسير"', '{ w: "بتثير"'], ['{ w: "مكان"', '{ w: "ما"'], ['{ w: "كلما"', '{ w: "كل ما"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments: the clip's own stretch (Clips page), the long video's 'Why this moment' panel at 150 s and the c09 reel full-window at 432 s."],
  };
};
