// clipping-enhanced-studio--c06 — "Fix it once. Fixed in every reel." — clip c06 (clean cut, 1.25x, 30.3 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own stretch of the long video's screen recording is Hany Studio's Clips page with "Copy this clip for
// Claude" and the pasted clip line in Claude Code's prompt; the screenshot is a real frame of reel c09 at 0:03.77 (the moment
// pasted in the prompt), from its render (assets/images/c09-at-3.77.jpg, local). Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.9 chip "A mistake…" ✕      | Clips page: the reel's preview (box)       "كان فيه شوية اخطاء فيه الـ motion graphics"
//   3.3  "Copy this clip for Claude"          | push in on the button (box)                "كانت تقوم بعمل كوبي للثانية اللي حصل فيها الخطأ"
//   5.6  chip "A screenshot"                  | the real frame, as a screenshot            "وممكن تاخد سكرينشوت للخطأ"
//   8.5  Claude Code logo                     | Claude Code's prompt: the pasted clip line "وتقوله ان حصل كذا … وعايزك تعدله … هيعدله"
//  11.7  "This reel" + "Every other reel"     | the picks list: one, then all (box)        "ومش بس فيه الـ reel دي بل في كل الـ reels التانية"
//  15.0  chip, then "The same problem" ✕      | the clipping process, the fix added        "وهيحط الـ instruction دي في الـ process … الفيديوهات الجاية"
//  22.2  Claude Code logo                     | "Saved"                                    "اي instruction انا اديها لـ Claude Code دايما تتخزن"
//  25.0  —                                    | the loop: fix, saved, used every time      "ودايما يتعمل حسابها في اي process تانية"
//  28.8  key line                             | the reels again                            "بحيث انهم ميقعوش في نفس الخطأ تاني"
//  28.8  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, capCloseUp, speakerFraming }) => {
  const D = 30.27;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const ST = R.split.stage;
  // measured (1920x1080) — Clips page: Copy this clip for Claude x 1372-1607 y 253-295, picks list x 530-785 y 315-755 (first pick
  // x 535-768 y 350-422), live preview x 808-1022 y 345-745, render x 1035-1250; Claude Code's prompt with the pasted clip x 40-465 y 865-970
  const SCR = { w: 1920, h: 1080 }, own = (t) => Object.assign(rec("screen.mp4"), { from: t });
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "كان فيه شوية اخطاء فيه الـ motion graphics" (there were some mistakes in the motion graphics) → the reel on the Clips page
      { use: "title-typed", start: 0, dur: 1.9, track: 6, set: { LINE1: "Fix it once.", LINE2: "Fixed in every reel.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-preview", start: 0, dur: 3.3, track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(0),
        focus: [{ t: 0, x: 700, y: 300, w: 900 }], hl: [{ t: 1.0, x: 806, y: 343, w: 218, h: 404 }] },
      { use: "lf-chips", id: "c-mistake", start: 1.9, dur: r2(3.3 - 1.9), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "x", label: "A mistake in the motion graphics", at: 0.05, neg: true }], Y: 560, SCRIM: null } },
      // says: "وطبعا كانت تقوم بعمل كوبي للثانية اللي حصل فيها الخطأ ده" (you copy the second where the mistake happened) → the button
      { use: "screen-panel", id: "screen-copy", start: 3.3, dur: r2(5.6 - 3.3), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(3.3),
        focus: [{ t: 0, x: 1000, y: 240, w: 620 }], hl: [{ t: rel(3.5, 3.3), x: 1368, y: 249, w: 243, h: 50 }], entrance: "none" },
      { use: "lf-urlpill", id: "u-copy", start: 3.4, dur: r2(5.5 - 3.4), track: 6, fit: lfFit(-240), set: { URL: "Copy this clip for Claude", ICON: "copy", X: 640, Y: 470, AT: 0.05 } },
      // says: "وممكن تاخد سكرينشوت للخطأ اللي في الـ motion graphics" (you can take a screenshot of the mistake) → a real frame of the reel
      { use: "lf-photo", id: "ph-shot", start: 5.6, dur: r2(8.5 - 5.6), track: 5, fit: lfFit(0), set: {
        SRC: "assets/images/c09-at-3.77.jpg", X: 660, Y: ST.top + 30, W: 600, H: 478, CAPTION: "A screenshot of *the mistake*", ICON: "image", TILT: -2, AT: 0.05 } },
      { use: "lf-chips", id: "c-shot", start: 5.7, dur: r2(8.4 - 5.7), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "image", label: "The exact frame", at: rel(6.2, 5.7) }], Y: 560, SCRIM: null } },
      // says: "وتقوله ان حصل كذا كذا كذا وعايزك تعدله … هو بكل بساطة هيعدله" (tell it what happened, ask for the fix; it fixes it) → the prompt
      { use: "screen-panel", id: "screen-prompt", start: 8.5, dur: r2(11.7 - 8.5), track: 5, url: "Claude Code", ...R.card(), src: SCR, media: own(8.5),
        focus: [{ t: 0, x: 0, y: 715, w: 500 }], hl: [{ t: 0.4, x: 38, y: 862, w: 430, h: 112 }] },
      R.logo("a-claude", 8.6, 11.6 - 8.6, "logo:claude", "Claude Code"),
      // says: "ومش بس فيه الـ reel دي بل في كل الـ reels التانية اللي عمل لها clipping" (not only this reel, every other reel it clipped) → the list
      { use: "screen-panel", id: "screen-picks", start: 11.7, dur: r2(15.0 - 11.7), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(11.7),
        focus: [{ t: 0, x: 520, y: 300, w: 760 }], hl: [{ t: rel(12.5, 11.7), x: 533, y: 348, w: 238, h: 76, until: rel(13.4, 11.7) }, { t: rel(13.5, 11.7), x: 530, y: 318, w: 256, h: 437 }] },
      { use: "lf-chips", id: "c-reels", start: 11.8, dur: r2(14.9 - 11.8), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "film", label: "This reel", at: rel(12.5, 11.8) }, { icon: "layers", label: "Every other reel", at: rel(13.6, 11.8) }], Y: 560, SCRIM: null } },
      // says: "وهيحط الـ instruction دي في الـ process بتاعتي الـ clipping … بحيث ان الفيديوهات الجاية ما يحصلش فيها نفس المشكلة"
      // (it puts this instruction into the clipping process, so the next videos don't get the same problem) → the process, the fix added
      { use: "lf-doc", id: "doc-process", start: 15.0, dur: r2(22.2 - 15.0), track: 5, fit: R.stage(0.84, 20), set: {
        ICON: "scissors", KICKER: "The clipping process", SUB: "every clip follows it",
        LINES: [{ label: "Added", text: "your instruction", at: rel(16.3, 15.0) }, { label: "Applies to", text: "every clip", at: rel(18.6, 15.0) }, { label: "And to", text: "the next videos", at: rel(20.0, 15.0) }] } },
      { use: "lf-chips", id: "c-into", start: 15.1, dur: r2(19.5 - 15.1), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "square-pen", label: "Into the process", at: rel(17.3, 15.1) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-same", start: 19.6, dur: r2(22.1 - 19.6), track: 6, fit: R.strip(235, 1.1), set: {
        ITEMS: [{ icon: "x", label: "The same problem", at: rel(21.6, 19.6), neg: true, strikeAt: rel(21.9, 19.6) }], Y: 560, SCRIM: null } },
      // says: "اي instruction انا اديها لـ Claude Code دايما تتخزن" (every instruction I give Claude Code is always stored) → that word
      { use: "lf-word", id: "w-saved", start: 22.2, dur: r2(25.0 - 22.2), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "EVERY INSTRUCTION", FROM: null, BIG: "Saved", BIG_SCALE: 1.3, AT: rel(24.3, 22.2) } },
      R.logo("a-claude2", 22.3, 24.9 - 22.3, "logo:claude", "Claude Code"),
      // says: "ودايما يتعمل حسابها في كل … اي process تانية هتحصل شبهها" (and always taken into account in every similar process) → the loop
      { use: "lf-loop", id: "loop", start: 25.0, dur: r2(28.8 - 25.0), track: 5, fit: { scale: 0.71, x: -142, y: 322 }, set: {
        TITLE: "Fixed *once*", AT: 0.05, KEEP: true,
        STEPS: [{ icon: "square-pen", label: "You fix it", at: 0.2 }, { icon: "database", label: "Saved", at: rel(25.6, 25.0) }, { icon: "repeat", label: "Used every time", at: rel(26.8, 25.0) }] } },
      // says: "بحيث انهم ميقعوش في نفس الخطأ تاني" (so they never make the same mistake again) → the reels, and the point
      { use: "screen-panel", id: "screen-end", start: 28.8, dur: r2(D - 28.8), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(28.68),   // the recording ends 0.1 s before the reel
        focus: [{ t: 0, x: 525, y: 245, w: 1090 }] },
      { use: "lf-keyline", id: "k-never", start: 28.85, dur: r2(D - 28.85), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "The same mistake? *Never twice*", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 28.8, dur: r2(D - 28.8), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "motion graphics", plain: true }, { p: "claude code", color: "highlight" }, { p: "instruction", plain: true }, { p: "process", plain: true }, { p: "clipping", plain: true },
          { p: "screenshot", plain: true }, { p: "reels", plain: true }, { p: "reel", plain: true }],
        EMPHASIS: [{ p: "كل", t: 13.4 }, { p: "تتخزن", t: 24.4 }],
        HIDE: [{ from: 28.7, to: D }] },
        fixes: [['{ w: "كوبة"', '{ w: "كوبي"'], ['{ w: "سكرينشوت"', '{ w: "Screenshot"'], ['{ w: "وساطة"', '{ w: "بساطة"'], ['{ w: "real"', '{ w: "Reel"'], ['{ w: "reals"', '{ w: "Reels"'],
          ['{ w: "cloud"', '{ w: "Claude"'], ['{ w: "code"', '{ w: "Code"'], ['{ w: "شباهها"', '{ w: "شبهها"'], ['{ w: "يقعشف"', '{ w: "ميقعوش في"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["All screen moments are the clip's own stretch of the long video (Clips page, Claude Code's prompt); the screenshot is reel c09 at 0:03.77."],
  };
};
