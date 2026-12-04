// clipping-enhanced-studio--c01 — "Long video in. Edited reels out." — clip c01 (clean cut, 1.25x, 31 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own stretch of the long video's screen recording is Hany Studio's Clips page ("Why this moment", the cut's
// place in the long video, the picks); a finished reel playing full-window comes from the long video (parentScreen 432 s).
// Whisper missed three English names (checked with an English pass on the long video: Whisper 72.1 s, transcript 75.2 s,
// Claude Code 77.3 s): the captions get them back with `fixes`. Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title                                | YouTube videos · podcasts                  "ستقدر تضع فيديوهات اليوتيوب الطويلة أو البودكاست"
//   2.9  key line, then the four parts         | a real reel it made, playing               "يعمل منها فيديوهات Reels منتجها بالكامل … ساوند افكت"
//   8.0  key line "No experience needed"       | editing software ✕ · video editing ✕       "من غير ما يكون عنده خبرة في برامج المنتاج أو الـ Video Editing"
//  11.5  —                                     | "Step 1"                                    "ونبدأ ان احنا نعمله باستخدام موديل"
//  13.7  Whisper logo                          | Whisper, open source                        "زي Whisper وده موديل Open Source"
//  16.1  —                                     | Whisper → transcript → Claude Code          "وبندي الـ Transcript لـ Claude Code"
//  18.6  Claude Code logo, chips               | Clips page: "Why this moment" (box)         "ويبدأ يحلل ويشوف ايه الاماكن اللي اتقال فيها معلومة مفيدة"
//  23.0  "Where it starts" · "Where it ends"   | "cut from 15:41 in the long video" (box)    "اولها كان واخرها كان"
//  26.0  chip "Every part"                     | the picks (box)                             "ويبدأ انه ياخد كل الاجزاء دي"
//  28.2  —                                     | the path: found, cut, edited                "ويقطعها من الفيديو الاصلي ويبدأ يمنتجها"
//  29.5  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 30.96;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  // measured (1920x1080) — Clips page: "Why this moment" text x 1282-1604 y 448-653, "c09 · 26.5 s, cut from 15:41 in the long
  // video" x 1306-1608 y 769-805, picks list x 530-785 y 315-755; full-window reel (432-455 s) x 976-1450 y 170-1018
  const SCR = { w: 1920, h: 1080 }, REEL = parentScreen(432, 5.1), own = (t) => Object.assign(rec("screen.mp4"), { from: t });
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "ستقدر تضع فيديوهات اليوتيوب الطويلة أو البودكاست" (you can put in long YouTube videos or podcasts) → the two inputs
      { use: "title-typed", start: 0, dur: 1.9, track: 6, set: { LINE1: "Long video in.", LINE2: "Edited reels out.", TOP: R.split.titleTop } },
      { use: "lf-halves", id: "inputs", start: 0, dur: 2.9, track: 5, fit: { scale: 0.95, x: -372, y: 265 }, set: {
        TITLE: null, AT: 0.05, ITEMS: [{ icon: "logo:youtube", label: "Long YouTube videos", at: 1.3 }, { icon: "mic", label: "Podcasts", at: 2.2 }] } },
      // says: "وهو يعمل منها فيديوهات Reels منتجها بالكامل فيها موشن جرافيكس وانيميشن وكابشنز وفيها ساوند افكت" (it makes fully edited
      // reels from them: motion graphics, animation, captions, sound effects) → a real reel it made, playing; the parts on their words
      { use: "screen-panel", id: "screen-reel", start: 2.9, dur: r2(8.0 - 2.9), track: 5, url: "localhost:4321/#/clips", ...R.reelCard(), src: SCR, media: REEL,
        focus: [{ t: 0, x: 976, y: 170, w: 474 }] },
      { use: "lf-keyline", id: "k-edited", start: 2.95, dur: r2(4.85 - 2.95), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "*Fully edited* Reels", Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-parts1", start: 4.9, dur: r2(6.35 - 4.9), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "sparkles", label: "Motion graphics", at: rel(5.3, 4.9) }, { icon: "wand-sparkles", label: "Animation", at: rel(6.0, 4.9) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-parts2", start: 6.35, dur: r2(7.95 - 6.35), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "captions", label: "Captions", at: 0.1 }, { icon: "volume-2", label: "Sound effects", at: rel(7.4, 6.35) }], Y: 560, SCRIM: null } },
      // says: "من غير ما يكون عنده خبرة في برامج المنتاج أو الـ Video Editing بشكل عام" (no experience in editing apps or video editing)
      { use: "lf-cards", id: "no-exp", start: 8.0, dur: r2(11.4 - 8.0), track: 5, fit: { scale: 0.85, x: -276, y: 215 }, set: {
        TITLE: null, CARDS: [{ icon: "film", label: "Editing software", at: rel(9.3, 8.0), xAt: rel(10.0, 8.0) }, { icon: "scissors", label: "Video editing", at: rel(10.3, 8.0), xAt: rel(10.9, 8.0) }] } },
      { use: "lf-keyline", id: "k-noexp", start: 8.05, dur: r2(11.4 - 8.05), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "No *experience* needed", Y: 560, SCRIM: null } },
      // says: "ونبدأ ان احنا نعمله باستخدام موديل" (we start by using a model) → the first step
      { use: "lf-word", id: "w-step", start: 11.5, dur: r2(13.7 - 11.5), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "HOW IT WORKS", FROM: null, BIG: "Step 1", BIG_SCALE: 1.2, AT: 0.3 } },
      // says: "زي Whisper وده موديل Open Source" (a model like Whisper, an open-source model) → its card, lit on "open source"; its logo
      { use: "lf-titlecard", id: "t-whisper", start: 13.7, dur: r2(16.1 - 13.7), track: 5, fit: R.stage(0.74), set: {
        ICON: "logo:openai", KICKER: "A model like", TITLE: "Whisper", SUB: "*open source*", AT: 0.05, LIT_AT: rel(15.3, 13.7) } },
      R.logo("a-whisper", 13.9, 16.0 - 13.9, "logo:openai", "Whisper"),
      // says: "وبندي الـ Transcript لـ Claude Code" (we give the transcript to Claude Code) → the transcript going from Whisper to Claude Code
      { use: "lf-flow", id: "flow-tr", start: 16.1, dur: r2(18.6 - 16.1), track: 5, fit: R.stage(0.56), set: {
        LEFT: { icon: "logo:openai", label: "Whisper" }, RIGHT: { icon: "logo:claude", label: "Claude Code" }, LINK: { icon: "file-text", label: "Transcript", at: 0.3, slide: true } } },
      // says: "ويبدأ يحلل ويشوف ايه الاماكن اللي اتقال فيها معلومة مفيدة اولها كان واخرها كان … ويبدأ انه ياخد كل الاجزاء دي" (it analyses
      // where something useful was said, where it starts and ends, and takes all these parts) → the real Clips page: why this moment,
      // where the cut sits in the long video, the picks
      { use: "screen-panel", id: "screen-clips", start: 18.6, dur: r2(28.2 - 18.6), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(18.6),
        focus: [{ t: 0, x: 525, y: 245, w: 1090 }, { t: rel(19.9, 18.6), x: 1000, y: 300, w: 615, dur: 0.6 }, { t: rel(22.8, 18.6), x: 1000, y: 520, w: 615, dur: 0.6 },
          { t: rel(26.0, 18.6), x: 520, y: 300, w: 760, dur: 0.6 }],
        hl: [{ t: rel(20.4, 18.6), x: 1280, y: 446, w: 326, h: 209, until: rel(22.7, 18.6) }, { t: rel(23.4, 18.6), x: 1304, y: 767, w: 306, h: 40, until: rel(25.9, 18.6) },
          { t: rel(27.4, 18.6), x: 530, y: 318, w: 256, h: 437 }] },
      R.logo("a-claude", 18.65, 20.3 - 18.65, "logo:claude", "Claude Code"),
      { use: "lf-chips", id: "c-useful", start: 20.35, dur: r2(22.95 - 20.35), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "lightbulb", label: "Something useful", at: rel(22.3, 20.35) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-ends", start: 23.0, dur: r2(25.95 - 23.0), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "play", label: "Where it starts", at: 0.05 }, { icon: "target", label: "Where it ends", at: rel(23.6, 23.0) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-parts", start: 26.0, dur: r2(28.15 - 26.0), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "layers", label: "Every part", at: rel(27.4, 26.0) }], Y: 560, SCRIM: null } },
      // says: "ويقطعها من الفيديو الاصلي ويبدأ يمنتجها" (cuts them from the original video and edits them) → the path, each step on its word
      { use: "lf-roadmap", id: "path", start: 28.2, dur: r2(D - 28.2), track: 5, fit: R.stage(0.54), set: {
        TITLE: "From *the original video*", AT: 0.05, CURRENT: null, DONE: 1, LINE: true,
        STEPS: [{ icon: "logo:claude", label: "Finds the moments" }, { icon: "scissors", label: "Cuts them", at: 0.15 }, { icon: "wand-sparkles", label: "Edits them", at: rel(30.3, 28.2) }] } },
      { use: "cta-box", start: 29.46, dur: r2(D - 29.46), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "whisper", color: "highlight" }, { p: "claude code", color: "highlight" }, { p: "open source", plain: true }, { p: "transcript", plain: true },
          { p: "reels", plain: true }, { p: "motion graphics", plain: true }, { p: "sound effects", plain: true }, { p: "video editing", plain: true }],
        EMPHASIS: [{ p: "بالكامل", t: 4.5 }, { p: "خبرة", t: 8.9 }],
        HIDE: [{ from: 29.4, to: D }] },
        fixes: [['{ w: "موشن"', '{ w: "Motion"'], ['{ w: "جرافيكس"', '{ w: "Graphics"'], ['{ w: "ساوند"', '{ w: "Sound"'], ['{ w: "افك"', '{ w: "Effects"'],
          ['{ w: "برومنج"', '{ w: "برامج"'], ['{ w: "الفيديو"', '{ w: "Video"'], ['{ w: "إيدتينج"', '{ w: "Editing"'], ['{ w: "نعملو"', '{ w: "نعمله"'],
          ['{ w: "وده"', '{ w: "Whisper", s: 14.0, e: 14.18 }, { w: "وده"'], ['{ w: "ويبدأ", s: 16.395, e: 19.203 }', '{ w: "الـ", s: 16.4, e: 16.45 }, { w: "Transcript", s: 16.45, e: 17.2 }, { w: "لـ", s: 17.85, e: 18.05 }, { w: "Claude", s: 18.08, e: 18.4 }, { w: "Code", s: 18.4, e: 18.75 }, { w: "ويبدأ", s: 18.8, e: 19.203 }'],
          ['{ w: "وابنسورس"', '{ w: "و", s: 15.29, e: 15.3 }, { w: "Open", s: 15.3, e: 15.6 }, { w: "Source"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments: the clip's own stretch (Clips page) and the c09 reel playing full-window in the long video at 432 s."],
  };
};
