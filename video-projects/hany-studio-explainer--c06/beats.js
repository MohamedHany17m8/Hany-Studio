// hany-studio-explainer--c06 — "How AI sees motion in one image" — clip c06 (clean cut, 1.25x, 22.7 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording — Hany Studio's Edit page (the pixel character, the timeline y 790-1050); the sound
// moment comes from the long video (parentScreen 852 s: a reference's sound study, waveforms only).
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.0 FFmpeg logo         | meet FFmpeg                                 "FFmpeg وهذه الأداة مسؤولة"
//   2.0  chip "Cuts the recording"       | the Edit page's timeline: the cuts          "تقطع الـ Record الذي تبعثه"
//   5.5  chip "Handles the sound"        | waveforms                                   "وهي تتحكم في الصوت"
//   7.6  chip "Screenshots"              | the FFmpeg command; 10.3 the real sheet, push in    "تأخذ Screenshot لكل frame … وضعه في Sheet"
//  13.2  chip "One sheet"; 14.1 Claude   | the whole sheet                             "Claude Code عندما يرى هذا الشيط"
//  17.0  —                              | every frame → one image                     "مجموعة من الـ Screenshots compacted داخل صورة واحدة"
//  19.4  key line                       | the character moving on the Edit page       "Claude Code يقدر يشوف الموشن"
//  20.6  CTA "Full video: pinned comment"
module.exports = ({ r2, rel, rec, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 22.72;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const SCR = { w: 1920, h: 1080 }, SHEET = { w: 1642, h: 718 };   // assets/images/frame-sheet.jpg: every frame of apinex-reel in one picture
  const WAVES = parentScreen(852, 2.1);
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "FFmpeg وهذه الأداة مسؤولة" (FFmpeg, this tool is responsible…) → the hook, meet FFmpeg
      { use: "title-typed", start: 0, dur: 1.0, track: 6, set: { LINE1: "How AI sees motion", LINE2: "in one image", TOP: R.split.titleTop } },
      { use: "lf-titlecard", id: "tc-ffmpeg", start: 0.2, dur: r2(2.0 - 0.2), track: 5, fit: R.stage(0.74), set: {
        ICON: "logo:ffmpeg", KICKER: "The tool", TITLE: "FFmpeg", SUB: "cuts, *sound*, screenshots", AT: 0.05, LIT_AT: 0.3 } },
      R.logo("a-ffmpeg", 1.0, 2.0 - 1.0, "logo:ffmpeg", "FFmpeg"),
      // says: "تقطع الـ Record الذي تبعثه" (it cuts the recording you send) → the cuts on the timeline
      { use: "screen-panel", id: "screen-cuts", start: 2.0, dur: r2(5.5 - 2.0), track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 2.0 }),
        focus: [{ t: 0, x: 545, y: 160, w: 1060 }, { t: rel(3.0, 2.0), x: 545, y: 430, w: 1060, dur: 0.6 }], hl: [{ t: rel(3.4, 2.0), x: 548, y: 800, w: 1052, h: 200 }] },
      { use: "lf-chips", id: "c-cut", start: 2.1, dur: r2(5.4 - 2.1), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "scissors", label: "Cuts the recording", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "وهي تتحكم في الصوت" (it handles the sound) → waveforms
      { use: "screen-panel", id: "screen-sound", start: 5.5, dur: r2(7.6 - 5.5), track: 5, url: "localhost:4321/#/references", ...R.card(), src: SCR, media: WAVES,
        focus: [{ t: 0, x: 545, y: 380, w: 1060 }], entrance: "none" },
      { use: "lf-chips", id: "c-sound", start: 5.5, dur: r2(7.5 - 5.5), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "volume-2", label: "Handles the sound", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "تأخذ Screenshot لكل frame … وضعه في Sheet … Claude Code عندما يرى هذا الشيط" (a screenshot of every frame, in one sheet) → the real sheet
      { use: "lf-terminal", id: "t-ffmpeg", start: 7.6, dur: r2(10.3 - 7.6), track: 5, fit: R.stage(0.54), set: {
        CMD: "ffmpeg -i reel.mp4 -vf \"fps=30,tile=8x6\" sheet.jpg", LINES: [], HIGHLIGHT: null, OUTPUT: { text: "sheet.jpg: every frame, one image", at: rel(9.7, 7.6) }, ACCENT: "#8f8fff", AT: 0.05 } },
      { use: "screen-panel", id: "sheet", start: 10.3, dur: r2(17.0 - 10.3), track: 5, url: "frame-sheet.jpg", ...R.card(), src: SHEET,
        media: { src: "assets/images/frame-sheet.jpg", kind: "image" }, cursor: false, entrance: "none",
        focus: [{ t: 0, x: 0, y: 0, w: 1642 }, { t: rel(11.4, 10.3), x: 40, y: 40, w: 820, dur: 0.6 }, { t: rel(13.2, 10.3), x: 0, y: 0, w: 1642, dur: 0.6 }],
        hl: [{ t: rel(11.6, 10.3), x: 60, y: 60, w: 104, h: 300, until: rel(13.0, 10.3) }, { t: rel(13.4, 10.3), x: 8, y: 8, w: 1626, h: 702 }] },
      { use: "lf-chips", id: "c-shots", start: 7.6, dur: r2(13.1 - 7.6), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "image", label: "A screenshot of every frame", at: 0.05 }], Y: 560, SCRIM: null } },
      { use: "lf-chips", id: "c-sheet", start: 13.2, dur: r2(14.0 - 13.2), track: 6, fit: R.strip(235, 1.15), set: { ITEMS: [{ icon: "image", label: "One sheet", at: 0.05 }], Y: 560, SCRIM: null } },
      R.logo("a-claude", 14.1, 16.9 - 14.1, "logo:claude", "Claude Code"),
      // says: "مجموعة من الـ Screenshots compacted داخل صورة واحدة" (screenshots compacted in one image) → frames → one image
      { use: "lf-flow", id: "flow", start: 17.0, dur: r2(19.4 - 17.0), track: 5, fit: R.stage(0.62), set: {
        LEFT: { icon: "layers", label: "Every frame" }, RIGHT: { icon: "image", label: "One image" }, LINK: { icon: "minimize-2", label: "compacted", at: rel(17.8, 17.0), slide: true } } },
      // says: "Claude Code يقدر يشوف الموشن بتاعة الـ Component" (Claude Code can see the component's motion) → the character moving
      { use: "screen-panel", id: "screen-motion", start: 19.4, dur: r2(D - 19.4), track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 19.2 }),
        focus: [{ t: 0, x: 545, y: 230, w: 720 }], hl: [{ t: 0.5, x: 554, y: 248, w: 666, h: 382 }] },
      { use: "lf-keyline", id: "k-sees", start: 19.4, dur: r2(20.6 - 19.4), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "Claude Code *sees the motion*", Y: 560, SCRIM: null } },
      { use: "cta-box", start: 20.6, dur: r2(D - 20.6), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "claude code", color: "highlight" }, { p: "ffmpeg", color: "highlight" }, { p: "screenshot", plain: true }, { p: "screenshots", plain: true }, { p: "sheet", plain: true },
          { p: "reference", plain: true }, { p: "component", plain: true }, { p: "record", plain: true }, { p: "frame", plain: true }, { p: "compacted", plain: true }],
        EMPHASIS: [{ p: "صورة واحدة", t: 18.5 }],
        HIDE: [{ from: 20.5, to: D }] },
        fixes: [['{ w: "FFM"', '{ w: "FFmpeg"'], ['{ w: "Big"', '{ w: ""'], ['{ w: "الطول"', '{ w: "الأداة"'], ['{ w: "الشيط"', '{ w: "الـ Sheet"', "all"]] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moment from the long video (parentScreen): a reference's sound study at 852 s (waveforms, no frames of the creator)."],
  };
};
