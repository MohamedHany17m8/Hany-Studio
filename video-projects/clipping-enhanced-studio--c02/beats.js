// clipping-enhanced-studio--c02 — "Not just a cut and captions" — clip c02 (clean cut, 1.25x, 32.8 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the long video's screen recording is Hany Studio's Clips page almost the whole time; the clip's own stretch shows it
// (Reels from Hany Studio, its 10 picks). The other moments come from the long video (parentScreen): a finished reel playing
// full-window (432 s) and the YouTube Shorts post page (736 s). Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 2.3 chip "Other clipping tools" | long video → a short clip (cut)          "مشاريع كل اللي هي بتعمله انها بتقص الجزء المهم"
//   4.8  key line, 8.0 chip "If someone explains" | what they add: captions, screen recording "وتحط عليه … سكرين ريكورد لو حد بشرح حاجة"
//  10.1  —                                     | "Clipping: a fully edited reel"            "بس المشروع ده … يعمل ريل بتمنتج بالكامل"
//  12.9  key line, then B-roll · Motion graphics · Animation · Sound effects on their words
//                                              | a finished reel playing (the real one)     "في كل المكونات الاساسية للريل زي البي رول …"
//  18.6  key line "Not just a cut"             | fully edited vs cut + captions             "خليته يعمل منتج بالكامل للريل مش مجرد قص وكابشن"
//  22.6  "Last video · Hany Studio"            | Clips page: Reels from Hany Studio         "جربت الفيتشر دي على فيديو اليوتيوب اللي فات"
//  27.3  stat 10                               | its 10 picks                               "يقدر يختار عشرة ريلز ومنتجهم بالكامل"
//  30.7  YouTube logo                          | the YouTube Shorts post page               "وانا رفعتهم على قناة اليوتيوب هنا"
//  31.3  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 32.77;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  // measured (1920x1080) — Clips page: header "Reels from Hany Studio" x 527-975 y 256-292, Copy this clip x 1372-1607 y 253-295,
  // picks list x 530-785 y 315-755, live preview x 808-1022 y 345-745; full-window reel (432-455 s) x 976-1450 y 170-1018;
  // YouTube Shorts post (734-756 s): title box x 907-1548 y 600-647, description x 907-1548 y 705-940
  const SCR = { w: 1920, h: 1080 }, REEL = parentScreen(432, 5.7), POST = parentScreen(736, 2.2);
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "في طبعا مشاريع كل اللي هي بتعمله انها بتقص الجزء المهم من الفيديو الطويل" (other projects only cut the important part) → that
      { use: "title-typed", start: 0, dur: 2.2, track: 6, set: { LINE1: "Not just a cut", LINE2: "and captions.", TOP: R.split.titleTop } },
      { use: "lf-flow", id: "flow-cut", start: 0, dur: 4.7, track: 5, fit: R.stage(0.56), set: {
        LEFT: { icon: "film", label: "Long video" }, RIGHT: { icon: "smartphone", label: "A short clip" }, LINK: { icon: "scissors", label: "Cut", at: 2.4, slide: true } } },
      { use: "lf-chips", id: "c-others", start: 2.3, dur: r2(4.7 - 2.3), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "scissors", label: "Other clipping tools", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "وتحط عليه وممكن فوقه يبقى سكرين ريكورد لو حد بشرح حاجة" (they add captions, maybe a screen recording if someone explains) → those two
      { use: "lf-cards", id: "they-add", start: 4.8, dur: r2(10.0 - 4.8), track: 5, fit: { scale: 0.85, x: -276, y: 215 }, set: {
        TITLE: null, CARDS: [{ icon: "captions", label: "Captions", at: 0.3 }, { icon: "monitor", label: "Screen recording", at: rel(6.9, 4.8) }] } },
      { use: "lf-keyline", id: "k-add", start: 4.9, dur: r2(7.9 - 4.9), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "What *they* add", Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-explain", start: 8.0, dur: r2(10.0 - 8.0), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "message-square", label: "If someone explains something", at: 0.2 }], Y: 560, SCRIM: null } },
      // says: "بس المشروع ده بما انه هو يقدر يعمل ريل بتمنتج بالكامل" (but this project makes a fully edited reel) → its name, lit on "edited"
      { use: "lf-titlecard", id: "t-clip", start: 10.1, dur: r2(12.9 - 10.1), track: 5, fit: R.stage(0.74), set: {
        ICON: "scissors", KICKER: "This project", TITLE: "Clipping", SUB: "a *fully edited* reel", AT: 0.05, LIT_AT: rel(12.4, 10.1) } },
      // says: "في كل المكونات الاساسية للريل زي البي رول والموشن جرافيك والانيميشن والساوند افك" (every part of a reel: B-roll, motion
      // graphics, animation, sound effects) → a real reel it made, playing; the parts named on their words
      { use: "screen-panel", id: "screen-reel", start: 12.9, dur: r2(18.5 - 12.9), track: 5, url: "localhost:4321/#/clips", ...R.reelCard(), src: SCR, media: REEL,
        focus: [{ t: 0, x: 976, y: 170, w: 474 }] },
      { use: "lf-keyline", id: "k-parts", start: 12.9, dur: r2(15.2 - 12.9), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Every part *of a reel*", Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-parts1", start: 15.2, dur: r2(17.1 - 15.2), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "film", label: "B-roll", at: rel(15.4, 15.2) }, { icon: "sparkles", label: "Motion graphics", at: rel(16.3, 15.2) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-parts2", start: 17.1, dur: r2(18.5 - 17.1), track: 6, fit: R.strip(235, 1.0), set: {
        ITEMS: [{ icon: "wand-sparkles", label: "Animation", at: 0.1 }, { icon: "volume-2", label: "Sound effects", at: rel(17.7, 17.1) }], Y: 560, SCRIM: null } },
      // says: "فانا خليته يعمل منتج بالكامل للريل مش مجرد قص وكابشن" (I made it fully edit the reel, not just a cut and captions) → the two
      { use: "lf-halves", id: "vs", start: 18.6, dur: r2(22.5 - 18.6), track: 5, fit: { scale: 0.95, x: -372, y: 265 }, set: {
        TITLE: null, AT: 0.05,
        ITEMS: [{ icon: "wand-sparkles", label: "Fully edited", at: rel(19.6, 18.6) }, { icon: "scissors", label: "Cut + captions", at: rel(21.7, 18.6) }] } },
      { use: "lf-keyline", id: "k-whole", start: 18.7, dur: r2(22.4 - 18.7), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Not *just a cut*", Y: 560, SCRIM: null } },
      // says: "فانا جربت الفيتشر دي على فيديو اليوتيوب اللي فات اللي اتكلمت فيه عن البروجيكت" (tested on my last YouTube video, about the
      // project) → the real Clips page: "Reels from Hany Studio"; then "يقدر يختار عشرة ريلز ومنتجهم بالكامل" (it picked ten) → its 10 picks
      { use: "screen-panel", id: "screen-clips", start: 22.6, dur: r2(30.6 - 22.6), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 22.6 }),
        focus: [{ t: 0, x: 525, y: 245, w: 1090 }, { t: rel(27.3, 22.6), x: 520, y: 300, w: 760, dur: 0.6 }],
        hl: [{ t: rel(24.0, 22.6), x: 523, y: 254, w: 456, h: 40, until: rel(27.1, 22.6) }, { t: rel(28.0, 22.6), x: 530, y: 318, w: 256, h: 437 }] },
      { use: "lf-urlpill", id: "u-last", start: 22.7, dur: r2(27.2 - 22.7), track: 6, fit: lfFit(-240), set: { URL: "Last video · Hany Studio", ICON: "logo:youtube", X: 640, Y: 470, AT: 0.05 } },
      { use: "lf-statchip", id: "st-10", start: 27.3, dur: r2(30.6 - 27.3), track: 6, fit: R.strip(235, 1.0), set: {
        ICON: "film", KICKER: "Reels it picked and edited", VALUE: 10, SUFFIX: "", X: 650, Y: 505, W: 620, AT: rel(28.0, 27.3), SCRIM: null } },
      // says: "وانا رفعتهم على قناة اليوتيوب هنا" (I uploaded them to the YouTube channel) → the real post page: title, description
      { use: "screen-panel", id: "screen-post", start: 30.7, dur: r2(D - 30.7), track: 5, url: "localhost:4321/#/projects", ...R.card(), src: SCR, media: POST,
        focus: [{ t: 0, x: 545, y: 420, w: 1020 }], hl: [{ t: 0.3, x: 905, y: 597, w: 646, h: 53 }] },
      R.logo("a-yt", 30.7, D - 30.7, "logo:youtube", "YouTube"),
      { use: "cta-box", start: 31.3, dur: r2(D - 31.3), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "screen record", color: "highlight" }, { p: "b-roll", color: "highlight" }, { p: "motion graphics", plain: true }, { p: "sound effects", plain: true }, { p: "reels", plain: true }],
        EMPHASIS: [{ p: "بالكامل", t: 13.0 }, { p: "عشرة", t: 28.0 }],
        HIDE: [{ from: 31.2, to: D }] },
        fixes: [['{ w: "طبيع"', '{ w: "طبعا"'], ['{ w: "سكرين"', '{ w: "Screen"'], ['{ w: "ريكورد"', '{ w: "Record"'], ['{ w: "البي"', '{ w: "الـ"'], ['{ w: "رول"', '{ w: "B-roll"'],
          ['{ w: "والموشن"', '{ w: "والـ", s: 16.33, e: 16.34 }, { w: "Motion"'], ['{ w: "جرافيك"', '{ w: "Graphics"'], ['{ w: "والساوند"', '{ w: "والـ", s: 17.71, e: 17.72 }, { w: "Sound"'], ['{ w: "افك"', '{ w: "Effects"'],
          ['{ w: "اس"', '{ w: "قص"'], ['{ w: "البروجيك"', '{ w: "البروجيكت"'], ['{ w: "ريلز"', '{ w: "Reels"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments from the long video (parentScreen): the c09 reel playing full-window 432 s, the YouTube Shorts post page 736 s."],
  };
};
