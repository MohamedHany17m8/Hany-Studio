// clipping-enhanced-studio--c05 — "Fix any reel by pointing at the mistake" — clip c05 (clean cut, 1.25x, 29.5 s). THE SPLIT
// LAYOUT (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window.
// Screen: the clip's own stretch of the long video's screen recording shows every step for real on Hany Studio's Clips page:
// the reel plays in the live preview (8-10 s), the pointer goes to "Copy this clip for Claude" (14-15 s) and the clip line lands
// in Claude Code's prompt (17.5 s): "Clip c09 of hany-studio-explainer ("Don't want to film yourself?") at 0:03.77:".
// Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.95 chip "Your turn"          | Clips page: Approve · Maybe · Reject (box)    "بيجي دورك انت … تعمل preview او … تراجع المنتاج"
//   3.8  —                                      | long videos · reels: the same process          "ونفس الـ process بتعدل في الفيديوهات الطويلة"
//   6.1  chip "A mistake here" ✕                | the reel playing in the live preview (box)     "انت بتتفرج على الـ Reel بتلاقي نقطة معينة حصل فيها خطأ"
//  10.9  "Copy this clip for Claude"            | push in on the button (box)                    "كل اللي عليك ان انت تروح على Copy this clip for Claude هنا"
//  14.7  chip "Where you stopped"               | the line lands in Claude Code's prompt (box)   "بيعمل نسخ للمنطقة اللي انت وقفت عندها"
//  17.4  "The exact second" · "The reel's name" | box on "0:03.77", then on "c09 …"             "وبيحدد المكان بالضبط بالثانية وبيحدد مكان الـ Reel بالاسم"
//  20.7  Claude Code logo                       | the line → Claude Code                         "بحيث انه يبقى عارف دلوقتي احنا بنتكلم عن"
//  22.6  —                                      | "The exact spot"                               "انه مكان بالضبط فيه الـ Reel"
//  24.5  key line "Describe the fix"            | you describe the fix                           "تبدأ تكلمه توصف له التعديل اللي انت عايزه … يبدأ يعدله"
//  28.0  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, capCloseUp, speakerFraming }) => {
  const D = 29.47;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  // measured (1920x1080) — Clips page: Approve · Maybe · Reject x 1284-1599 y 381-423, Copy this clip for Claude x 1372-1607 y 253-295,
  // live preview x 808-1022 y 345-745; Claude Code's prompt with the pasted line x 40-465 y 865-970 ("at 0:03.77" x 180-276 y 930-956,
  // "Clip c09 of hany-studio-explainer" x 92-345 y 878-930)
  const SCR = { w: 1920, h: 1080 }, own = (t) => Object.assign(rec("screen.mp4"), { from: t });
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "بيجي دورك انت ان انت تبدأ تعمل preview او ان انت تراجع المنتاج اللي هو عمله" (your turn: preview, review the edit it made)
      { use: "title-typed", start: 0, dur: 1.9, track: 6, set: { LINE1: "Found a mistake?", LINE2: "Just point at it.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-review", start: 0, dur: 3.8, track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(0),
        focus: [{ t: 0, x: 525, y: 245, w: 1090 }], hl: [{ t: 2.5, x: 1282, y: 379, w: 320, h: 46 }] },
      { use: "lf-chips", id: "c-turn", start: 1.95, dur: r2(3.75 - 1.95), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "eye", label: "Your turn: review", at: 0.1 }], Y: 560, SCRIM: null } },
      // says: "ونفس الـ process بتعدل في الفيديوهات الطويلة" (the same process you use to edit long videos) → both, the same way
      { use: "lf-halves", id: "same", start: 3.8, dur: r2(6.1 - 3.8), track: 5, fit: { scale: 0.95, x: -372, y: 265 }, set: {
        TITLE: "The same *process*", AT: 0.05, ITEMS: [{ icon: "logo:youtube", label: "Long videos", at: rel(5.6, 3.8) }, { icon: "smartphone", label: "Reels", at: 0.3 }] } },
      // says: "انت بتتفرج على الـ Reel بتلاقي نقطة معينة حصل فيها خطأ … كل اللي عليك ان انت تروح على Copy this clip for Claude هنا … بيعمل نسخ
      // للمنطقة اللي انت وقفت عندها وبيحدد المكان بالضبط بالثانية وبيحدد مكان الـ Reel بالاسم" → the real steps on the page, one after another
      { use: "screen-panel", id: "screen-steps", start: 6.1, dur: r2(20.7 - 6.1), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(6.1),
        focus: [{ t: 0, x: 700, y: 300, w: 900 }, { t: rel(10.9, 6.1), x: 1000, y: 240, w: 620, dur: 0.6 }, { t: rel(16.6, 6.1), x: 0, y: 715, w: 500, dur: 0.6 }],
        hl: [{ t: rel(7.6, 6.1), x: 806, y: 343, w: 218, h: 404, until: rel(10.8, 6.1) }, { t: rel(13.0, 6.1), x: 1368, y: 249, w: 243, h: 50, until: rel(16.5, 6.1) },
          { t: rel(17.6, 6.1), x: 38, y: 862, w: 430, h: 112, until: rel(18.3, 6.1) }, { t: rel(18.5, 6.1), x: 176, y: 926, w: 104, h: 34, until: rel(19.9, 6.1) },
          { t: rel(20.0, 6.1), x: 88, y: 874, w: 262, h: 58 }] },
      { use: "lf-chips", id: "c-here", start: 6.15, dur: r2(10.85 - 6.15), track: 6, fit: R.strip(235, 1.0), set: { ITEMS: [{ icon: "play", label: "You watch the reel", at: 0.25 }, { icon: "x", label: "A mistake here", at: rel(9.3, 6.15), neg: true }], Y: 560, SCRIM: null } },
      { use: "lf-urlpill", id: "u-copy", start: 10.9, dur: r2(14.65 - 10.9), track: 6, fit: lfFit(-240), set: { URL: "Copy this clip for Claude", ICON: "copy", X: 640, Y: 470, AT: rel(12.9, 10.9) } },
      { use: "lf-chips", id: "c-stopped", start: 14.7, dur: r2(17.35 - 14.7), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "copy", label: "Where you stopped", at: rel(15.3, 14.7) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-where", start: 17.4, dur: r2(20.65 - 17.4), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "timer", label: "The exact second", at: rel(18.5, 17.4) }, { icon: "film", label: "The reel's name", at: rel(20.1, 17.4) }], Y: 560, SCRIM: null } },
      // says: "بحيث انه يبقى عارف دلوقتي احنا بنتكلم عن انه مكان بالضبط فيه الـ Reel" (so it knows exactly which spot in which reel)
      { use: "lf-flow", id: "flow-line", start: 20.7, dur: r2(22.6 - 20.7), track: 5, fit: R.stage(0.56), set: {
        LEFT: { icon: "copy", label: "The clip line" }, RIGHT: { icon: "logo:claude", label: "Claude Code" }, LINK: { icon: "target", label: "c09 · 0:03.77", at: 0.2, slide: true } } },
      R.logo("a-claude", 20.75, 22.55 - 20.75, "logo:claude", "Claude Code"),
      { use: "lf-word", id: "w-spot", start: 22.6, dur: r2(24.5 - 22.6), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "IT KNOWS", FROM: null, BIG: "The exact spot", BIG_SCALE: 1.0, AT: rel(23.4, 22.6) } },
      // says: "وانت هنا بقى تبدأ تكلمه توصف له التعديل اللي انت عايزه او الخطأ اللي حصل بحيث انه يبدأ يعدله" (then you talk to it, describe the
      // fix or the mistake, and it fixes it) → you describing it after the pasted line
      { use: "lf-prompt", id: "p-fix", start: 24.5, dur: r2(D - 24.5), track: 5, fit: { scale: 0.66, x: -94, y: 287 }, set: {
        APP: "Claude Code", TITLE: "Describe the fix", TEXT: "Clip c09 of hany-studio-explainer at 0:03.77: this card should come in slower.", AT: 0.15, CPS: 30 } },
      { use: "lf-keyline", id: "k-describe", start: 24.55, dur: r2(D - 24.55), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "You describe, *it fixes*", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 27.97, dur: r2(D - 27.97), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "copy this clip for claude", color: "highlight" }, { p: "preview", plain: true }, { p: "process", plain: true }, { p: "reel", plain: true }],
        EMPHASIS: [{ p: "بالضبط", t: 18.2 }, { p: "بالثانية", t: 18.5 }, { p: "بالاسم", t: 20.1 }],
        HIDE: [{ from: 27.9, to: D }] },
        fixes: [['{ w: "real"', '{ w: "Reel"', "all"], ['{ w: "copy"', '{ w: "Copy"'], ['{ w: "clode"', '{ w: "Claude"'], ['{ w: "ولي"', '{ w: "كل"'], ['{ w: "تروحان"', '{ w: "تروح"'],
          ['{ w: "يعده"', '{ w: "يعدله"'],
          ['{ w: "على", s: 12.688', '{ w: "على,", s: 12.688']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["All screen moments are the clip's own stretch of the long video (Clips page, Copy this clip for Claude, Claude Code's prompt)."],
  };
};
