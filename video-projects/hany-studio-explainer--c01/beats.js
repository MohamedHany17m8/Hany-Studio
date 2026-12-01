// hany-studio-explainer--c01 — "Send a reel link. Get the edit." — clip c01 (clean cut, 1.25x, 33 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording is Hany Studio's Overview (latest renders); the repo moments come from the long video
// (parentScreen 1138 s: the GitHub page, 1156 s: its README). Checked with npm run reel:audit.
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.0 the reel's link      | Overview: the renders                     "تدي له لينك الفيديو معين او ريل معين"
//   3.1  Claude Code logo, 5.5 chip      | you ask Claude Code (typing)               "Claude Code يعمله … يبني الموجودة في الفيديو ده"
//   7.7  —                               | two cards: its components, your recording  "وبعد كده تدي له الخاص بك"
//  11.0  14.6 chip "Your new video"       | Overview again: push in, box on the render "يضيف الموجودة اللي بناها … في الفيديو الجديد"
//  15.3  Code ✕ Premiere ✕ DaVinci ✕      | a real editing timeline (photo)            "من غير ما تكتب سطر كود … برنامج منتاج"
//  19.2  22.8 key line                    | three steps lighting                       "تقول لـ Claude Code … تدي له الرفرنس وهو هيقوم بكل الشغل"
//  23.6  the tools' logos                 | the repo's README: the pipeline            "البروجيكت … وكل التولز اللي موجودة فيه"
//  27.3  "Open source" "Free"             | the GitHub page, box on "About … Free"     "مفتوحة المصدر ومجانية … على GitHub"
//  29.6  —                                | the repo card                              "اللينك … في الديسكريبشن"
//  31.0  CTA "Link in the pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 33.04;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const ST = R.split.stage;
  // measured (1920x1080): Overview — stats x 570-1120 y 370-460, latest renders x 570-1570 y 545-900 (the newest x 1076-1574);
  // GitHub (1140 s) — About x 1370-1710 y 400-640, file list x 190-1320 y 455-1020; README (1160 s) — pipeline x 232-1280 y 697-810
  const SCR = { w: 1920, h: 1080 }, GH = parentScreen(1138, 3.7), README = parentScreen(1156, 3.7);
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "تدي له لينك الفيديو معين او ريل معين" (give it the link of a video or reel) → the hook, the link; Hany Studio's renders behind
      { use: "title-typed", start: 0, dur: 1.0, track: 6, set: { LINE1: "Send a reel link.", LINE2: "Get the edit.", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-home", start: 0, dur: 3.1, track: 5, url: "localhost:4321", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 0 }),
        focus: [{ t: 0, x: 545, y: 300, w: 1060 }] },
      { use: "lf-urlpill", id: "u-link", start: 1.0, dur: r2(3.1 - 1.0), track: 6, fit: lfFit(-240), set: { URL: "youtube.com/shorts/…", ICON: "logo:youtube", X: 690, Y: 470, AT: 0.05 } },
      // says: "Claude Code يعمله بحيث انه يبني الموجودة في الفيديو ده" (Claude Code rebuilds what's in that video) → the request typing
      { use: "lf-prompt", id: "p-ask", start: 3.1, dur: r2(7.7 - 3.1), track: 5, fit: { scale: 0.66, x: -94, y: 287 }, set: {
        APP: "Claude Code", TITLE: "Make my video like this one", TEXT: "Here's a reel I love: youtube.com/shorts/… Rebuild every motion graphic in it as components.", AT: 0.2, CPS: 30 } },
      R.logo("a-claude", 3.1, 5.4 - 3.1, "logo:claude", "Claude Code"),
      { use: "lf-chips", id: "c-rebuild", start: 5.5, dur: r2(7.6 - 5.5), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "layers", label: "It rebuilds every graphic", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "في الفيديو ده … وبعد كده تدي له الخاص بك" (what's in that video… then you give it yours) → the two inputs
      { use: "lf-cards", id: "two-inputs", start: 7.7, dur: r2(11.0 - 7.7), track: 5, fit: { scale: 0.85, x: -276, y: 215 }, set: {
        TITLE: "Then *yours*", CARDS: [{ icon: "layers", label: "Its components", at: 0.15 }, { icon: "video", label: "Your recording", at: rel(9.6, 7.7) }] } },
      // says: "يضيف الموجودة اللي بناها … في الفيديو الجديد" (it adds what it built into the new video) → the real renders
      { use: "screen-panel", id: "screen-renders", start: 11.0, dur: r2(15.3 - 11.0), track: 5, url: "localhost:4321", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 11.0 }),
        focus: [{ t: 0, x: 545, y: 300, w: 1060 }, { t: rel(12.2, 11.0), x: 900, y: 470, w: 720, dur: 0.6 }],
        hl: [{ t: rel(14.0, 11.0), x: 1076, y: 540, w: 498, h: 366 }], entrance: "none" },
      { use: "lf-chips", id: "c-new", start: 14.0, dur: r2(15.2 - 14.0), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "film", label: "Your new video", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "من غير ما تكتب سطر كود واحد او تدخل على برنامج منتاج" (without one line of code or an editing app) → struck out, a real timeline
      { use: "lf-photo", id: "ph-timeline", start: 15.3, dur: r2(19.2 - 15.3), track: 5, fit: lfFit(0), set: {
        SRC: "assets/images/editor-timeline.jpg", X: 600, Y: ST.top + 30, W: 720, H: 440, CAPTION: "Hours on *a timeline*", ICON: "clock", TILT: -2, AT: 0.05 } },
      { use: "lf-chips", id: "c-none", start: 15.4, dur: r2(19.1 - 15.4), track: 6, fit: R.strip(235, 0.95), set: {
        ITEMS: [{ icon: "code", label: "Code", at: rel(17.1, 15.4), neg: true, strikeAt: rel(17.6, 15.4) }, { icon: "logo:premierepro", label: "Premiere", at: rel(18.4, 15.4), neg: true, strikeAt: rel(18.9, 15.4) },
          { icon: "logo:davinci", label: "DaVinci", at: rel(18.6, 15.4), neg: true, strikeAt: rel(19.0, 15.4) }], Y: 560, SCRIM: null } },
      // says: "تقول لـ Claude Code انت عايز ايه … تدي له الرفرنس وهو هيقوم بكل الشغل" (tell it, give it the reference, it does all the work)
      { use: "lf-loop", id: "steps", start: 19.2, dur: r2(23.6 - 19.2), track: 5, fit: { scale: 0.71, x: -142, y: 322 }, set: {
        TITLE: "All *you* do", AT: 0.05, KEEP: true,
        STEPS: [{ icon: "logo:claude", label: "Tell it", at: rel(20.4, 19.2) }, { icon: "link", label: "Give the reel", at: rel(21.6, 19.2) }, { icon: "wand-sparkles", label: "It edits", at: rel(22.7, 19.2) }] } },
      { use: "lf-keyline", id: "k-work", start: 22.7, dur: r2(23.6 - 22.7), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "It does *all the work*", Y: 560, SCRIM: null } },
      // says: "البروجيكت … وكل التولز اللي موجودة فيه" (the project and all the tools in it) → its README: the pipeline; the tools' logos
      { use: "screen-panel", id: "screen-readme", start: 23.6, dur: r2(27.3 - 23.6), track: 5, url: "github.com/…/Hany-Studio", ...R.card(), src: SCR, media: README,
        focus: [{ t: 0, x: 200, y: 340, w: 1120 }, { t: 1.0, x: 220, y: 600, w: 1080, dur: 0.6 }], hl: [{ t: 1.4, x: 236, y: 700, w: 1040, h: 108 }] },
      { use: "lf-chips", id: "c-tools", start: 23.7, dur: r2(25.8 - 23.7), track: 6, fit: R.strip(235, 0.95), set: {
        ITEMS: [{ icon: "logo:claude", label: "Claude Code", at: rel(24.5, 23.7) }, { icon: "logo:ffmpeg", label: "FFmpeg", at: rel(24.9, 23.7) }, { icon: "logo:openai", label: "Whisper", at: rel(25.2, 23.7) }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-tools2", start: 25.9, dur: r2(27.2 - 25.9), track: 6, fit: R.strip(235, 0.95), set: {
        ITEMS: [{ icon: "logo:playwright", label: "Playwright", at: 0.05 }, { icon: "logo:youtube", label: "yt-dlp", at: 0.2 }, { icon: "logo:html5", label: "HyperFrames", at: 0.35 }], Y: 560, SCRIM: null } },
      // says: "ادوات مفتوحة المصدر ومجانية بشكل كامل … على GitHub" (open source, completely free, on GitHub) → the real repo page
      { use: "screen-panel", id: "screen-github", start: 27.3, dur: r2(29.6 - 27.3), track: 5, url: "github.com/…/Hany-Studio", ...R.card(), src: SCR, media: GH,
        focus: [{ t: 0, x: 180, y: 290, w: 1560 }], hl: [{ t: rel(28.4, 27.3), x: 1362, y: 438, w: 356, h: 210 }] },
      { use: "lf-chips", id: "c-free", start: 27.4, dur: r2(29.5 - 27.4), track: 6, fit: R.strip(235, 1.1), set: {
        ITEMS: [{ icon: "code", label: "Open source", at: rel(28.4, 27.4) }, { icon: "heart", label: "Free", at: rel(29.1, 27.4) }], Y: 560, SCRIM: null } },
      { use: "lf-promo", id: "p-repo", start: 29.6, dur: r2(D - 29.6), track: 5, fit: { scale: 1.45, x: 90, y: 423 }, set: {
        X: 0, Y: 0, W: 620, LOGO: "logo:github", KICKER: "Open source, free", TITLE: "Hany Studio on GitHub", LINK: { text: "github.com/…/Hany-Studio", at: 0.6 }, SCRIM: null } },
      R.logo("a-github", 29.6, 31.0 - 29.6, "logo:github", "GitHub"),
      { use: "cta-box", start: 31.0, dur: r2(D - 31.0), track: 8, set: { TEXT: "Link in the pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "claude code", color: "highlight" }, { p: "claude", plain: true }, { p: "github", color: "highlight" }],
        EMPHASIS: [{ p: "مفتوحة المصدر", t: 28.4 }, { p: "ومجانية", t: 29.1 }, { p: "سطر كود واحد", t: 17.1 }],
        HIDE: [{ from: 30.9, to: D }] },
        fixes: [['{ w: "ويتجعلك"', '{ w: "Claude"'], ['{ w: "لود"', '{ w: "Claude"'], ['{ w: "ايبس"', '{ w: "ايه"'], ['{ w: "ويالبروجيكت"', '{ w: "والبروجيكت"'], ['{ w: "جيت"', '{ w: "Git"'], ['{ w: "هوب"', '{ w: "Hub"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments from the long video (parentScreen): GitHub page 1138 s, README 1156 s (crop below the browser's bookmarks bar)."],
  };
};
