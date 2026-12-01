// hany-studio-explainer--c08 — "Copy any edit. Zero editing skills." — clip c08 (clean cut, 1.25x, 22 s). THE SPLIT LAYOUT
// (brand/reel-direction.md): the speaker in the window at the bottom the whole reel, captions in the middle, the stage on top
// (y 365-925: the screen recording or one stage graphic, never empty), the strip row above it (y 180-350: logos, chips, key
// lines, the address — never on the screen card). Picked with npm run reel:plan, checked with npm run reel:audit.
// The clip's own stretch of the screen recording shows the Sound page (unrelated), so the screen moments come from the long
// video (parentScreen): the Edit page with the finished APInex reel (1214 s) and the reference's analysis page (704.6 s).
// Never a frame with the reference creator's face (his content is not ours to publish).
//
// Shot list — strip | stage — says → shows:
//   0.0  title                          | the Edit page: a finished reel; push in on it       "أنت في أي وقت تقدر تكوبي حاجة معينة"
//   2.0  chip "Copy any edit you like"   |                                                      anytime, you can copy anything
//   3.2  "Motion graphics" ✕, "Editing" ✕| push down to its timeline: every layer, done for you "من غير … خبرة في Motion Graphics والمونتاج"
//   7.5  —                              | Premiere, After Effects, DaVinci — each on its word, ✕ "والبرامج الإحترافية زي Premiere …"
//  10.4  the reference's address        | the reference's analysis page; box on its cuts       "هتدي الـ Reference أنت حبيت الـ Edit بتاعه"
//  12.5  chip "An edit you liked"        |
//  14.0  Claude Code logo               | you ask, in plain words                              "وتبدأ تتكلم … تقوله بالضبط أنت عايز إيه هو هيفهم"
//  17.5  chip "It understands"           |
//  19.3  key line "No need to be a pro"  | the finished reel again                              "مش لازم أن أنت تكون Video Editor محترف"
//  20.8  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 22.0;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const SCR = { w: 1920, h: 1080 };
  // measured on the frames (1920x1080): Edit page (1216 s): program reel x 785-990 y 255-622, timeline rows x 545-1600 y 790-1000
  // (Titles 881, Cards 909, Screens 936, Speaker 964, Cover 991); references page (707 s): tabs y 385-430, shot strip x 907-1570 y 495-565
  const EDIT = parentScreen(1214, 7.5), EDIT2 = parentScreen(1226, 2.8), REF = parentScreen(704.6, 3.5);
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "أنت في أي وقت تقدر تكوبي حاجة معينة" (anytime, you can copy anything) → the hook + a finished reel on the Edit page
      { use: "title-typed", start: 0, dur: 2.0, track: 6, set: { LINE1: "Copy any edit.", LINE2: "Zero editing skills.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "edit-page", start: 0, dur: 7.5, track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: EDIT,
        focus: [{ t: 0, x: 540, y: 170, w: 1080 }, { t: 0.9, x: 520, y: 235, w: 760, dur: 0.6 }, { t: 3.4, x: 545, y: 430, w: 1060, dur: 0.6 }],
        hl: [{ t: 1.3, x: 781, y: 251, w: 214, h: 375, until: 3.2 }, { t: rel(4.7, 0), x: 545, y: 868, w: 1055, h: 82, until: rel(7.3, 0) }] },
      { use: "lf-chips", id: "c-copy", start: 2.0, dur: r2(3.2 - 2.0), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "copy", label: "Copy any edit you like", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "من غير ما يبقى عندك خبرة في Motion Graphics والمونتاج" (no experience in motion graphics or editing) → its timeline, both struck
      { use: "lf-chips", id: "c-skills", start: 3.3, dur: r2(7.4 - 3.3), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "sparkles", label: "Motion graphics", at: rel(4.74, 3.3), neg: true, strikeAt: rel(6.0, 3.3) }, { icon: "scissors", label: "Editing", at: rel(5.54, 3.3), neg: true, strikeAt: rel(6.3, 3.3) }], Y: 560, SCRIM: null } },
      // says: "والبرامج الإحترافية زي Premiere أو After Effects أو DaVinci Resolve" (pro apps like…) → the three, each on its name, then ✕
      { use: "lf-cards", id: "pro-apps", start: 7.5, dur: r2(10.4 - 7.5), track: 5, fit: { scale: 0.68, x: -113, y: 259 }, set: {
        TITLE: "No *pro apps*", AT: 0.05, H: 420,
        CARDS: [{ icon: "logo:premierepro", label: "Premiere", at: rel(7.95, 7.5), xAt: rel(9.9, 7.5) }, { icon: "logo:aftereffects", label: "After Effects", at: rel(8.72, 7.5), xAt: rel(10.0, 7.5) },
          { icon: "logo:davinci", label: "DaVinci", at: rel(9.44, 7.5), xAt: rel(10.1, 7.5) }] } },
      // says: "هتدي الـ Reference أنت حبيت الـ Edit بتاعه" (you give it the reference whose edit you liked) → the reference, analysed
      { use: "screen-panel", id: "ref-page", start: 10.4, dur: r2(14.0 - 10.4), track: 5, url: "localhost:4321/#/references", ...R.card(), src: SCR, media: REF,
        focus: [{ t: 0, x: 545, y: 170, w: 1060 }], hl: [{ t: rel(12.56, 10.4), x: 900, y: 488, w: 676, h: 82 }] },
      { use: "lf-urlpill", id: "u-ref", start: 10.5, dur: r2(12.4 - 10.5), track: 6, fit: lfFit(-240), set: { URL: "Reference · a reel you like", ICON: "film", X: 640, Y: 470, AT: 0.05 } },
      { use: "lf-chips", id: "c-liked", start: 12.5, dur: r2(14.0 - 12.5), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "heart", label: "An edit you liked", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "وتبدأ تتكلم … تقوله بالضبط أنت عايز إيه هو هيفهم" (you talk, tell it exactly what you want, it understands) → you asking
      { use: "lf-prompt", id: "p-ask", start: 14.0, dur: r2(19.3 - 14.0), track: 5, fit: { scale: 0.66, x: -94, y: 287 }, set: {
        APP: "Claude Code", TITLE: "Edit it like this one", TEXT: "I love the edit of this reel. Edit my recording the same way.", AT: 0.15, CPS: 24 } },
      R.logo("a-claude", 14.0, 17.4 - 14.0, "logo:claude", "Claude Code"),
      { use: "lf-chips", id: "c-gets", start: 17.5, dur: r2(19.2 - 17.5), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "check", label: "It understands", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "مش لازم أن أنت تكون Video Editor محترف" (you don't need to be a pro video editor) → the finished reel again + his point
      { use: "screen-panel", id: "edit-again", start: 19.3, dur: r2(D - 19.3), track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: EDIT2,
        focus: [{ t: 0, x: 520, y: 235, w: 760 }], hl: [{ t: 0.4, x: 781, y: 251, w: 214, h: 375 }] },
      { use: "lf-keyline", id: "k-nopro", start: 19.4, dur: r2(20.8 - 19.4), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "No need to be *a pro editor*", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 20.8, dur: r2(D - 20.8), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "premiere", color: "highlight" }, { p: "after effects", color: "highlight" }, { p: "davinci resolve", color: "highlight" }, { p: "motion graphics", plain: true },
          { p: "reference", plain: true }, { p: "edit", plain: true }, { p: "video editor", plain: true }],
        EMPHASIS: [{ p: "خبرة", t: 4.1 }],
        HIDE: [{ from: 20.7, to: D }] },
        fixes: [['{ w: "إبعى"', '{ w: "يبقى"'], ['{ w: "محترق"', '{ w: "محترف"'], ['{ w: "كله"', '{ w: "معاه"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments from the long video (parentScreen): Edit page 1214 s and 1226 s, the short-1 analysis page 704.6 s."],
  };
};
