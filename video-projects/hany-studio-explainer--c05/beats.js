// hany-studio-explainer--c05 — "No timeline. I just tell Claude." — clip c05 (clean cut, 1.25x, 32 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording — Claude Code Desktop with Hany Studio's Edit page in its browser pane (the chat on the left
// x 40-500, the program monitor x 560-1214 y 254-624, the timeline y 790-1050).
//
// Shot list — strip | stage — says → shows:
//   0.0  title                          | the Edit page                            "مشكلة البرفيو"
//   1.7  —                              | "HyperFrames' preview", the problem      "بتاعت HyperFrames انها متوجهة اكتر"
//   4.0  6.7 chip "Not for me"            | two ways: edit like an app / tell Claude "تعمل ادت كأنك في برنامج منتاج … انا ما حبيتش"
//   9.6  Claude Code logo               | ← "Tell Claude Code" lights              "انا بدي انستراكشنز لـ Claude Code وهو اللي يقوم بالمنتاج"
//  13.2  —                              | "I made the Edit page"                   "فانا عملت البيج بتاعت الادت"
//  15.6  the page's address; 19.3 ✕     | the Edit page: push in, the preview boxed "توريني البرفيو بتاع Claude Code من غير ايه ادوات للإدتنج"
//  21.6  Desktop ✓, Chrome ✕             | the whole app: Claude Code Desktop       "تفتحها داخل Claude Code Desktop … ما تضطرش تفتح Chrome"
//  26.6  chip "Chat on the left"          | push in on the chat, the cursor on it    "عندك هنا على الشمال … Claude Code"
//  29.4  key line                       | talk / send a recording / see the edits  "تكلموا … او تبعت له ريكورد وتشوف التعديلات"
//  30.7  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, capCloseUp, speakerFraming }) => {
  const D = 32.05;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const SCR = { w: 1920, h: 1080 };
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "مشكلة البرفيو بتاعت HyperFrames" (the problem with HyperFrames' preview) → the hook, the Edit page behind
      { use: "title-typed", start: 0, dur: 1.7, track: 6, set: { LINE1: "No timeline.", LINE2: "I just tell Claude.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-open", start: 0, dur: 1.7, track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 0 }),
        focus: [{ t: 0, x: 545, y: 160, w: 1060 }] },
      { use: "lf-word", id: "w-hf", start: 1.7, dur: r2(4.0 - 1.7), track: 5, fit: R.stage(0.9, 40), set: { KICKER: "THE PROBLEM", FROM: null, BIG: "HyperFrames' preview", BIG_SCALE: 0.8, AT: 0.4 } },
      // says: "تعمل ادت كأنك في برنامج منتاج … انا بدي انستراكشنز لـ Claude Code وهو اللي يقوم بالمنتاج" (edit like an app — vs — instruct Claude Code)
      { use: "lf-halves", id: "two-ways", start: 4.0, dur: r2(13.2 - 4.0), track: 5, fit: { scale: 0.95, x: -372, y: 265 }, set: {
        TITLE: "Two ways to *edit*", AT: 0.05,
        ITEMS: [{ icon: "film", label: "Edit it like an app", at: rel(4.8, 4.0) }, { icon: "logo:claude", label: "Tell Claude Code", at: rel(9.6, 4.0) }] } },
      { use: "lf-chips", id: "c-notme", start: 6.7, dur: r2(9.5 - 6.7), track: 6, fit: R.strip(235, 1.15), set: { ITEMS: [{ icon: "x", label: "Not for me", at: 0.05, neg: true }], Y: 560, SCRIM: null } },
      R.logo("a-claude", 9.6, 13.1 - 9.6, "logo:claude", "Claude Code"),
      // says: "فانا عملت البيج بتاعت الادت" (so I made the Edit page) → meet it
      { use: "lf-titlecard", id: "t-edit", start: 13.2, dur: r2(15.6 - 13.2), track: 5, fit: R.stage(0.74), set: {
        ICON: "scissors", KICKER: "Hany Studio", TITLE: "The Edit page", SUB: "*Claude Code's* preview, nothing else", AT: 0.05, LIT_AT: rel(13.9, 13.2) } },
      // says: "توريني البرفيو بتاع Claude Code من غير ايه ادوات للإدتنج" (only shows Claude Code's preview, no editing tools) → the real page
      { use: "screen-panel", id: "screen-edit", start: 15.6, dur: r2(21.6 - 15.6), track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 15.6 }),
        focus: [{ t: 0, x: 545, y: 160, w: 1060 }, { t: rel(16.1, 15.6), x: 540, y: 220, w: 720, dur: 0.6 }],
        hl: [{ t: rel(16.6, 15.6), x: 554, y: 248, w: 666, h: 382 }] },
      { use: "lf-urlpill", id: "u-edit", start: 15.7, dur: r2(19.2 - 15.7), track: 6, fit: lfFit(-240), set: { URL: "Hany Studio · Edit", ICON: "scissors", X: 720, Y: 470, AT: 0.05 } },
      { use: "lf-chips", id: "c-tools", start: 19.3, dur: r2(21.5 - 19.3), track: 6, fit: R.strip(235, 1.15), set: { ITEMS: [{ icon: "scissors", label: "Editing tools", at: 0.05, neg: true, strikeAt: 0.6 }], Y: 560, SCRIM: null } },
      // says: "تفتحها داخل Claude Code Desktop … ما تضطرش تفتح Chrome … عندك هنا على الشمال Claude Code" (inside Claude Code Desktop, no Chrome; Claude Code on the left)
      { use: "screen-panel", id: "screen-desktop", start: 21.6, dur: r2(29.4 - 21.6), track: 5, url: "Claude Code Desktop", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 21.6 }),
        focus: [{ t: 0, x: 0, y: 0, w: 1800 }, { t: rel(26.8, 21.6), x: 0, y: 220, w: 980, dur: 0.6 }],
        hl: [{ t: rel(27.0, 21.6), x: 40, y: 330, w: 450, h: 660 }] },
      { use: "lf-chips", id: "c-desktop", start: 21.7, dur: r2(26.5 - 21.7), track: 6, fit: R.strip(235, 0.95), set: {
        ITEMS: [{ icon: "logo:claude", label: "Inside Claude Code Desktop", at: rel(23.3, 21.7) }, { icon: "logo:chrome", label: "Chrome", at: rel(25.5, 21.7), neg: true, strikeAt: rel(26.0, 21.7) }], Y: 560, SCRIM: null } },
      { use: "cursor-click", id: "click-chat", start: 26.6, dur: 2.6, track: 6, set: { PATH: [{ t: 0, x: 760, y: 560 }, { t: 0.7, x: 300, y: 700 }], CLICKS: [0.9] } },
      { use: "lf-chips", id: "c-left", start: 26.6, dur: r2(29.3 - 26.6), track: 6, fit: R.strip(235, 1.0), set: { ITEMS: [{ icon: "message-square", label: "Chat on the left, preview beside it", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "تكلموا … او تبعت له ريكورد وتشوف التعديلات" (talk to it, or send it a recording, and see the edits) → the three
      { use: "lf-cards", id: "talk", start: 29.4, dur: r2(D - 29.4), track: 5, fit: { scale: 0.64, x: -74, y: 300 }, set: {
        TITLE: "Then *just talk*", CARDS: [{ icon: "mic", label: "Talk to it", at: rel(29.5, 29.4) }, { icon: "video", label: "Send a recording", at: rel(30.6, 29.4) }, { icon: "eye", label: "See the edits", at: rel(31.1, 29.4) }] } },
      { use: "lf-keyline", id: "k-talk", start: 29.4, dur: r2(30.7 - 29.4), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Talk to it, *see the edits*", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 30.7, dur: r2(D - 30.7), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "claude code", color: "highlight" }, { p: "claude", plain: true }, { p: "hyperframes", color: "highlight" }, { p: "chrome", plain: true }, { p: "desktop", plain: true }],
        EMPHASIS: [{ p: "ما حبيتش", t: 6.7 }],
        HIDE: [{ from: 30.6, to: D }] },
        fixes: [['{ w: "هايبر"', '{ w: "HyperFrames"'], ['{ w: "فريم"', '{ w: ""'], ['{ w: "لكلود"', '{ w: "Claude"'], ['{ w: "كود"', '{ w: "Code"', "all"], ['{ w: "الكلود"', '{ w: "Claude"'],
          ['{ w: "كلود"', '{ w: "Claude"', "all"], ['{ w: "ديسكتوب"', '{ w: "Desktop"'], ['{ w: "كوروم"', '{ w: "Chrome"'], ['{ w: "انستروجيشنز"', '{ w: "Instructions"'], ['{ w: "بده"', '{ w: "بدي"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
  };
};
