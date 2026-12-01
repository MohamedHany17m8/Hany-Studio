// hany-studio-explainer--c03 — "Fix any edit just by talking" — clip c03 (clean cut, 1.25x, 28.8 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording — the Compositions tab of a reel in Hany Studio (the cta-box card x 1080-1314 y 400-820).
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 0.9 chip "Result not right?" | the reel's components                    "لما بتلاقي نتيجة مش كويسة"
//   1.7  chip "Point at the exact spot"      | push in, the cursor clicks one, boxed      "بتحدد المكان المعين … الكمبوزيشن ده والكمبوننت ده"
//   4.9  Claude Code logo                    | the steps: ask it, match the ref, talk     "وتخلي Claude Code يحاكي الرفرنس … بالكلام"
//   8.9  "Typing" ✕                          |                                            "حتى مش محتاج تكتب"
//  10.0  —                                   | what you say, as a quote                    "مثلا الموشن محتاجة تبقى ابطأ … كيرفت شوية"
//  13.4  —                                   | the curve: fast start, slow end             "في البداية سريعة … في نهاية الموشن ابطأ"
//  17.7  chip "It learns the component"       | the components again, one boxed             "بتبدأ تفهمه الكمبوزيشن"
//  20.6  key line "It adjusts"                |                                            "حتى لو مش بالمثل زي الرفرنس يبدأ يعدل عليه"
//  23.0  —                                   | the reference vs yours, better              "عندك افكار اكتر … احسن من الرفرنس"
//  26.7  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, capCloseUp, speakerFraming }) => {
  const D = 28.83;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const SCR = { w: 1920, h: 1080 };
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "لما بتلاقي نتيجة مش كويسة" (when a result isn't good) → the hook
      { use: "title-typed", start: 0, dur: 0.9, track: 6, set: { LINE1: "Fix any edit", LINE2: "just by talking", TOP: R.split.titleTop } },
      { use: "lf-chips", id: "c-bad", start: 0.9, dur: r2(1.6 - 0.9), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "x", label: "Result not right?", at: 0.05, neg: true }], Y: 560, SCRIM: null } },
      // says: "بتحدد المكان المعين اللي فيه الكمبوزيشن ده والكمبوننت ده" (you point at the exact component) → the real page, clicked, boxed
      { use: "screen-panel", id: "screen-comp", start: 0, dur: 6.2, track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 0 }),
        focus: [{ t: 0, x: 545, y: 250, w: 1060 }, { t: 3.3, x: 900, y: 330, w: 600, dur: 0.6 }],
        hl: [{ t: 4.0, x: 1076, y: 396, w: 242, h: 430 }] },
      { use: "cursor-click", id: "click-comp", start: 3.0, dur: 2.5, track: 6, set: { PATH: [{ t: 0, x: 860, y: 520 }, { t: 0.7, x: 560, y: 760 }], CLICKS: [0.85] } },
      { use: "lf-chips", id: "c-point", start: 1.7, dur: r2(4.8 - 1.7), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "mouse-pointer-click", label: "Point at the exact spot", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "وتخلي Claude Code يحاول يحاكي الرفرنس … وانت بتوضح له بالكلام بس حتى مش محتاج تكتب" (ask it to match the reference, by talking, no typing)
      R.logo("a-claude", 4.9, 7.6 - 4.9, "logo:claude", "Claude Code"),
      { use: "lf-loop", id: "steps", start: 6.2, dur: r2(10.0 - 6.2), track: 5, fit: { scale: 0.71, x: -142, y: 322 }, set: {
        TITLE: "Then *just talk*", AT: 0.05, KEEP: true,
        STEPS: [{ icon: "logo:claude", label: "Ask it", at: 0.05 }, { icon: "film", label: "Match the ref", at: 0.3 }, { icon: "message-square", label: "By talking", at: rel(7.8, 6.2) }] } },
      { use: "lf-chips", id: "c-notype", start: 8.9, dur: r2(9.9 - 8.9), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "type", label: "Typing", at: 0.05, neg: true, strikeAt: rel(9.6, 8.9) }], Y: 560, SCRIM: null } },
      // says: "مثلا الموشن محتاجة تبقى ابطأ، محتاجة تبقى كيرفت شوية" (e.g. the motion should be slower, a bit curved) → what you say to it
      { use: "lf-quote", id: "q-say", start: 10.0, dur: r2(13.4 - 10.0), track: 5, fit: R.stage(0.64), set: {
        ICON: "mic", KICKER: "What you tell it", SOURCE: "you, out loud", LINES: ["The motion should be _slower_", "and a bit _curved_."], MARK_AT: rel(12.3, 10.0) } },
      // says: "في البداية تبقى سريعة في نهاية الموشن تبقى ابطأ" (fast at the start, slower at the end) → the curve
      { use: "motion-curve", start: 13.4, dur: r2(17.7 - 13.4), track: 5, fit: { scale: 0.68, x: 173, y: 365 }, set: {
        TITLE: "Fast start, slow end", CURVE: [0.15, 0.1, 0.1, 1], TOP: 0, AT: 0.05, DRAW: 0.8, RUN_AT: 0.9, RUN: 1.6,
        START: { text: "Fast", at: rel(15.5, 13.4) }, END: { text: "Slower", at: rel(17.4, 13.4) } } },
      // says: "بتبدأ تفهمه الكمبوزيشن حتى لو مش بالمثل زي الرفرنس يبدأ يعدل عليه" (it learns the component; not like the reference yet, it adjusts)
      { use: "screen-panel", id: "screen-learn", start: 17.7, dur: r2(23.4 - 17.7), track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 17.7 }),
        focus: [{ t: 0, x: 900, y: 330, w: 600 }], hl: [{ t: 0.6, x: 1076, y: 396, w: 242, h: 430 }] },
      { use: "lf-chips", id: "c-learn", start: 17.8, dur: r2(20.5 - 17.8), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "layers", label: "It learns the component", at: rel(18.3, 17.8) }], Y: 560, SCRIM: null } },
      { use: "lf-keyline", id: "k-adjust", start: 20.6, dur: r2(23.0 - 20.6), track: 6, fit: R.strip(235, 0.95), set: { TEXT: "Not like the reference yet? *It adjusts.*", Y: 560, SCRIM: null } },
      // says: "عندك افكار اكتر … تخلي الكمبوننت يبقى احسن من الرفرنس" (more ideas: make the component better than the reference)
      { use: "lf-halves", id: "better", start: 23.4, dur: r2(D - 23.4), track: 5, fit: { scale: 0.95, x: -372, y: 265 }, set: {
        TITLE: "Your *ideas*", AT: 0.05,
        ITEMS: [{ icon: "film", label: "The reference", at: 0.2 }, { icon: "sparkles", label: "Yours, better", at: rel(26.3, 23.4) }] } },
      { use: "cta-box", start: 26.7, dur: r2(D - 26.7), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "claude code", color: "highlight" }, { p: "claude", plain: true }],
        EMPHASIS: [{ p: "بالكلام", t: 7.8 }, { p: "سريعة", t: 15.5 }, { p: "ابطأ", t: 17.4 }],
        HIDE: [{ from: 26.6, to: D }] },
        fixes: [['{ w: "كلود"', '{ w: "Claude"'], ['{ w: "كود"', '{ w: "Code"'], ['{ w: "بالمال"', '{ w: "بالمثل"'], ['{ w: "لوه"', '{ w: "لو"'], ['{ w: "كيرفت"', '{ w: "Curved"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
  };
};
