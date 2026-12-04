// clipping-enhanced-studio--c04 — "Why every reel plays at 1.25×" — clip c04 (clean cut, 1.25x, 30.9 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own stretch of the long video's screen recording is Hany Studio's Clips page (the reel's length, the speed
// buttons 1× 1.25× 1.5× 2×); a finished reel playing full-window comes from the long video (parentScreen 432 s); "I talk slowly
// in my long videos" shows the long video itself at its real speed (assets/broll/long-video-318.mp4, cut from its draft render,
// local). The phone photo is youtube-phone.jpg (Unsplash, Szabo Viktor), as in the long video. Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.95 chip "It cuts them"     | it cuts: speech mistakes · silences          "بيبدأ يقطع الاماكن اللي فيها اخطاء … سكوت"
//   5.2  key line                            | Clips page: the reel's length (box)          "بحيث ان هو يقلل المدة بتاع الـ Reel بقدر الامكان"
//   8.6  chip "A short attention span"       | a phone, scrolling (photo)                   "لان المشاهد اللي بيعمل Scrolling الـ Attention Span …"
//  12.2  —                                   | "Less chance"                                "فلازم نقلل الاحتمالية"
//  13.6  key line                            | a reel it made, playing                      "ان هو يسكرول الـ Reel بقدر الامكان"
//  17.0  chip "Then: faster"                 | the speed buttons, box on 1.25×              "بيعمل زيادة في سرعة الـ Reel بنسبة 1 وربع"
//  21.6  chip "A fast rhythm"                | 1.25×                                        "بحيث ان الايقاع بتاع الـ Reel برضو يبقى سريع"
//  24.6  "My long videos"                    | the long video, at its real speed            "لو انا مثلا بتكلم ببطء … في الفيديوهات الطويلة بتاعتي"
//  28.5  —                                   | 1× → 1.25×                                   "فالـ Reel انا خليت انه يزوده بنسبة 1 وربع"
//  29.35 CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 30.85;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const ST = R.split.stage;
  // measured (1920x1080) — Clips page: "c09 · 26.5 s, cut from 15:41 in the long video" x 1306-1608 y 769-805, speed buttons
  // 1× x 758-792, 1.25× x 802-854, 1.5× x 862-908, 2× x 914-948 (y 772-803); full-window reel (432-455 s) x 976-1450 y 170-1018
  const SCR = { w: 1920, h: 1080 }, REEL = parentScreen(432, 3.4), own = (t) => Object.assign(rec("screen.mp4"), { from: t });
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "بيبدأ يقطع الاماكن اللي فيها اخطاء في الكلام ويبدأ يقطع الاماكن اللي فيها سكوت" (it cuts the speech mistakes and the silences)
      { use: "title-typed", start: 0, dur: 1.9, track: 6, set: { LINE1: "Why my reels", LINE2: "play 1.25× faster", TOP: R.split.titleTop } },
      { use: "list-highlight", id: "cuts", start: 0, dur: 5.2, track: 5, fit: { scale: 0.85, x: 81, y: 450 }, set: {
        HEAD: "It cuts", HEAD_SUB: "", TOP: 0, H: 460,
        ITEMS: [{ name: "Speech mistakes", sub: "", tag: "CUT", logo: "✕", color: "#f0483e", at: 1.4 }, { name: "Silences", sub: "", tag: "CUT", logo: "✕", color: "#f0483e", at: 4.6 }] } },
      { use: "lf-chips", id: "c-cuts", start: 1.95, dur: r2(5.15 - 1.95), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "scissors", label: "It cuts them", at: rel(2.5, 1.95) }], Y: 560, SCRIM: null } },
      // says: "بحيث ان هو يقلل المدة بتاع الـ Reel بقدر الامكان" (so the reel is as short as possible) → its real length on the Clips page
      { use: "screen-panel", id: "screen-length", start: 5.2, dur: r2(8.6 - 5.2), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(5.2),
        focus: [{ t: 0, x: 1000, y: 520, w: 615 }], hl: [{ t: rel(6.3, 5.2), x: 1304, y: 767, w: 306, h: 40 }] },
      { use: "lf-keyline", id: "k-short", start: 5.25, dur: r2(8.55 - 5.25), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "As *short* as possible", Y: 560, SCRIM: null } },
      // says: "لان المشاهد اللي بيعمل Scrolling الـ Attention Span بتاعه بتبقى ضعيفة جدا" (a scrolling viewer's attention span is very weak)
      { use: "lf-photo", id: "ph-scroll", start: 8.6, dur: r2(12.2 - 8.6), track: 5, fit: lfFit(0), set: {
        SRC: "assets/images/youtube-phone.jpg", X: 640, Y: ST.top + 30, W: 640, H: 460, CAPTION: "Scrolling: *a short attention span*", ICON: "smartphone", TILT: -2, AT: 0.05 } },
      { use: "lf-chips", id: "c-weak", start: 8.65, dur: r2(12.15 - 8.65), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "eye", label: "Very weak", at: rel(11.6, 8.65), neg: true }], Y: 560, SCRIM: null } },
      // says: "فلازم نقلل الاحتمالية ان هو يسكرول الـ Reel" (so we lower the chance he scrolls past the reel) → that, then a reel it made
      { use: "lf-word", id: "w-less", start: 12.2, dur: r2(13.6 - 12.2), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "SO", FROM: null, BIG: "Less chance", BIG_SCALE: 1.2, AT: 0.2 } },
      { use: "screen-panel", id: "screen-reel", start: 13.6, dur: r2(17.0 - 13.6), track: 5, url: "localhost:4321/#/clips", ...R.reelCard(), src: SCR, media: REEL,
        focus: [{ t: 0, x: 976, y: 170, w: 474 }] },
      { use: "lf-keyline", id: "k-scroll", start: 13.65, dur: r2(16.95 - 13.65), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Less chance *they scroll*", Y: 560, SCRIM: null } },
      // says: "وبعد ما بيقص الاماكن دي بيعمل زيادة في سرعة الـ Reel بنسبة 1 وربع" (after cutting them, it speeds the reel up 1.25×) → the buttons
      { use: "screen-panel", id: "screen-speed", start: 17.0, dur: r2(21.6 - 17.0), track: 5, url: "localhost:4321/#/clips", ...R.card(), src: SCR, media: own(17.0),
        focus: [{ t: 0, x: 525, y: 520, w: 760 }], hl: [{ t: rel(20.0, 17.0), x: 798, y: 768, w: 60, h: 40 }] },
      { use: "lf-chips", id: "c-faster", start: 17.05, dur: r2(21.55 - 17.05), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "gauge", label: "Then: faster", at: rel(19.5, 17.05) }], Y: 560, SCRIM: null } },
      // says: "بحيث ان الايقاع بتاع الـ Reel برضو يبقى سريع" (so the reel's rhythm is fast too) → 1.25×
      { use: "lf-stat", id: "st-125", start: 21.6, dur: r2(24.6 - 21.6), track: 5, fit: R.stage(0.7), set: {
        ICON: "gauge", COUNT: null, VALUE: "1.25×", LABEL: "the reel's *speed*", LABEL_AT: 0.3, SOURCE: null } },
      { use: "lf-chips", id: "c-rhythm", start: 21.65, dur: r2(24.55 - 21.65), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "zap", label: "A fast rhythm", at: rel(24.0, 21.65) }], Y: 560, SCRIM: null } },
      // says: "لو انا مثلا بتكلم ببطء وانا بتكلم ببطء في الفيديوهات الطويلة بتاعتي" (I talk slowly in my long videos) → the long video, real speed
      { use: "screen-panel", id: "long-video", start: 24.6, dur: r2(28.5 - 24.6), track: 5, url: "My long video", ...R.card(), src: SCR, media: rec("long-video-318.mp4"),
        focus: [{ t: 0, x: 0, y: 0, w: 1920 }] },
      { use: "lf-urlpill", id: "u-long", start: 24.65, dur: r2(28.45 - 24.65), track: 6, fit: lfFit(-240), set: { URL: "My long videos · 1×", ICON: "logo:youtube", X: 700, Y: 470, AT: 0.05 } },
      // says: "فالـ Reel انا خليت انه يزوده بنسبة 1 وربع" (so I made the reel 1.25× faster) → the two speeds
      { use: "lf-pair", id: "pair", start: 28.5, dur: r2(D - 28.5), track: 5, fit: R.stage(0.56), set: {
        TITLE: "*Faster* in every reel", AT: 0.05, VS: "→", ITEMS: [{ value: "1×", label: "my long videos", at: 0.1 }, { value: "1.25×", label: "every reel", at: rel(29.75, 28.5) }] } },
      { use: "cta-box", start: 29.35, dur: r2(D - 29.35), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "reel", plain: true }, { p: "scrolling", plain: true }, { p: "attention span", color: "highlight" }],
        EMPHASIS: [{ p: "ضعيفة", t: 11.6 }, { p: "سريع", t: 24.2 }],
        HIDE: [{ from: 29.3, to: D }] },
        fixes: [['{ w: "real"', '{ w: "Reel"', "all"], ['{ w: "attention"', '{ w: "Attention"'], ['{ w: "span"', '{ w: "Span"'], ['{ w: "scrolling"', '{ w: "Scrolling"'],
          ['{ w: "ويبعد"', '{ w: "وبعد"'], ['{ w: "الاقاع"', '{ w: "الايقاع"'], ['{ w: "بكلم"', '{ w: "بتكلم"', "all"]] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments: the clip's own stretch (Clips page), the c09 reel full-window at 432 s, the long video's draft render at 318 s (real speed)."],
  };
};
