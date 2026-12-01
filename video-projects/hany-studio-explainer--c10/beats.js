// hany-studio-explainer--c10 — "A full video without recording anything" — clip c10 (clean cut, 1.25x, 21.3 s). THE SPLIT LAYOUT
// (brand/reel-direction.md §4): strip (y 180-350) | stage (y 365-925, never empty) | captions | the speaker window the whole reel.
// Screen: the clip's own recording — Hany Studio's Edit page with a finished reel; from the long video (parentScreen): the
// reference's analysis (800 s) and the pixel character playing on the Character page (960 s).
//
// Shot list — strip | stage — says → shows:
//   0.0  title, 1.0 "Recording" ✕     | a finished reel on the Edit page          "ممكن كمان ما تعملش Record"
//   2.0  Claude Code logo             | the reference's analysis                   "Claude Code يعمل Analysis للـ Reference"
//   4.4  chip "A ready script"         | the steps: script, AI voice, pixel you     "يديك الـ Script جاهز"
//   6.4  ElevenLabs logo              | ← "AI voice"                               "Generation الـ Audio على 11 Labs"
//   8.3  key line                     |                                            "وهو يقوم بكل حاجة"
//  10.6  chip "Your pixel twin"        | the pixel character, talking               "يعمل الـ Pixel Art الخاص بك"
//  14.6  "Filming" ✕, "Recording" ✕    | a real camera setup                        "لو أنت مش عايز … تتصور أو حتى تـ Record"
//  18.6  —                            | "From A to Z"                              "تقدر تعمله From A to Z بدون أي مجهود"
//  20.1  CTA "Full video: pinned comment" over the finished reel
module.exports = ({ r2, rel, rec, reel, lfFit, parentScreen, capCloseUp, speakerFraming }) => {
  const D = 21.28;
  const R = reel(D, [{ t: 0, s: "window" }], { dir: "rtl" });
  const ST = R.split.stage, SCR = { w: 1920, h: 1080 };
  // measured (1920x1080): Edit page — program reel x 785-990 y 255-622; analysis (800 s) — text x 560-1500 y 440-1010;
  // Character page (960 s) — the character video x 90-900 y 60-500 of the browser pane
  const ANALYSIS = parentScreen(800, 2.4), PIXEL = parentScreen(960, 4.0);
  return {
    duration: D, reference: "short-1", speaker: { cutout: "assets/speaker-cut.webm" }, sfxAuto: true,
    layers: [
      R.cover,
      // says: "ممكن كمان ما تعملش Record" (you can even skip recording) → the hook; a finished reel; recording struck
      { use: "title-typed", start: 0, dur: 1.0, track: 6, set: { LINE1: "A full video", LINE2: "without recording", TOP: R.split.titleTop } },
      { use: "screen-panel", id: "screen-reel", start: 0, dur: 2.0, track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 0 }),
        focus: [{ t: 0, x: 520, y: 235, w: 760 }], hl: [{ t: 0.4, x: 781, y: 251, w: 214, h: 375 }] },
      { use: "lf-chips", id: "c-rec", start: 1.0, dur: r2(2.0 - 1.0), track: 6, fit: R.strip(235, 1.15), set: { ITEMS: [{ icon: "mic", label: "Recording", at: 0.05, neg: true, strikeAt: 0.4 }], Y: 560, SCRIM: null } },
      // says: "Claude Code يعمل Analysis للـ Reference" (Claude Code analyses the reference) → the real analysis
      { use: "screen-panel", id: "screen-analysis", start: 2.0, dur: r2(4.4 - 2.0), track: 5, url: "localhost:4321/#/references", ...R.card(), src: SCR, media: ANALYSIS,
        focus: [{ t: 0, x: 545, y: 250, w: 1000 }] },
      R.logo("a-claude", 2.4, 4.4 - 2.4, "logo:claude", "Claude Code"),
      // says: "يديك الـ Script جاهز … Generation الـ Audio على 11 Labs … وهو يقوم بكل حاجة" (a ready script, the voice on ElevenLabs, it does everything)
      { use: "lf-loop", id: "steps", start: 4.4, dur: r2(10.6 - 4.4), track: 5, fit: { scale: 0.71, x: -142, y: 322 }, set: {
        TITLE: "No camera, *no mic*", AT: 0.05, KEEP: true,
        STEPS: [{ icon: "file-text", label: "Script", at: rel(4.9, 4.4) }, { icon: "logo:elevenlabs", label: "AI voice", at: rel(7.6, 4.4) }, { icon: "smile", label: "Pixel you", at: rel(10.3, 4.4) }] } },
      { use: "lf-chips", id: "c-script", start: 4.5, dur: r2(6.3 - 4.5), track: 6, fit: R.strip(235, 1.1), set: { ITEMS: [{ icon: "file-text", label: "A ready script", at: 0.05 }], Y: 560, SCRIM: null } },
      R.logo("a-eleven", 6.4, 8.2 - 6.4, "logo:elevenlabs", "ElevenLabs"),
      { use: "lf-keyline", id: "k-all", start: 8.3, dur: r2(10.5 - 8.3), track: 6, fit: R.strip(235, 1.05), set: { TEXT: "It does *everything*", Y: 560, SCRIM: null } },
      // says: "يعمل الـ Pixel Art الخاص بك" (it makes your pixel art) → the real character, talking
      { use: "screen-panel", id: "screen-pixel", start: 10.6, dur: r2(14.6 - 10.6), track: 5, url: "localhost:4321/#/character", ...R.card(), src: SCR, media: PIXEL,
        focus: [{ t: 0, x: 540, y: 160, w: 1060 }, { t: 0.8, x: 600, y: 180, w: 900, dur: 0.6 }] },
      { use: "lf-chips", id: "c-twin", start: 10.6, dur: r2(14.5 - 10.6), track: 6, fit: R.strip(235, 1.15), set: { ITEMS: [{ icon: "smile", label: "Your pixel twin", at: 0.05 }], Y: 560, SCRIM: null } },
      // says: "لو أنت مش عايز … تتصور أو أنت حتى تـ Record" (if you don't want to film yourself or even record) → a camera setup, both struck
      { use: "lf-photo", id: "ph-camera", start: 14.6, dur: r2(18.6 - 14.6), track: 5, fit: lfFit(0), set: {
        SRC: "assets/images/ring-light.jpg", X: 580, Y: ST.top + 40, W: 760, H: 440, CAPTION: "No *filming*", ICON: "video", TILT: -2, AT: 0.05 } },
      { use: "lf-chips", id: "c-none", start: 14.7, dur: r2(18.5 - 14.7), track: 6, fit: R.strip(235, 1.1), set: {
        ITEMS: [{ icon: "video", label: "Filming", at: rel(15.1, 14.7), neg: true, strikeAt: rel(15.6, 14.7) }, { icon: "mic", label: "Recording", at: rel(16.5, 14.7), neg: true, strikeAt: rel(17.0, 14.7) }], Y: 560, SCRIM: null } },
      // says: "تقدر تعمله From A to Z بدون أي مجهود" (you can do it from A to Z with no effort) → his words, then the finished reel
      { use: "lf-word", id: "w-az", start: 18.6, dur: r2(20.1 - 18.6), track: 5, fit: R.stage(1.0, 40), set: { KICKER: "WITH NO EFFORT", FROM: null, BIG: "From A to Z", BIG_SCALE: 1.1, AT: 0.6 } },
      { use: "screen-panel", id: "screen-done", start: 20.1, dur: r2(D - 20.1), track: 5, url: "localhost:4321/#/edit", ...R.card(), src: SCR, media: Object.assign(rec("screen.mp4"), { from: 19.9 }),
        focus: [{ t: 0, x: 520, y: 235, w: 760 }], hl: [{ t: 0.2, x: 781, y: 251, w: 214, h: 375 }] },
      { use: "cta-box", start: 20.1, dur: r2(D - 20.1), track: 8, set: { TEXT: "Full video: pinned comment", Y: 1040, SIZE: 54 } },
      R.captions({ set: {
        ACCENT: [{ p: "claude code", color: "highlight" }, { p: "eleven labs", color: "text" }, { p: "pixel art", color: "highlight" }, { p: "from a to z", color: "highlight" },
          { p: "record", plain: true }, { p: "script", plain: true }, { p: "audio", plain: true }, { p: "analysis", plain: true }, { p: "reference", plain: true }],
        HIDE: [{ from: 20.0, to: D }] },
        fixes: [['{ w: "Cloud"', '{ w: "Claude"'], ['{ w: "11"', '{ w: "Eleven"'], ['{ w: "device"', '{ w: ""'], ['{ w: "خلص"', '{ w: "خالص"']] }),
    ],
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [],
    framing: capCloseUp(speakerFraming([{ t: 0, scale: 0.93, x: 51, y: 792, origin: "0 0", dur: 0 }]), 1.5),
    notes: ["Screen moments from the long video (parentScreen): the reference analysis 800 s, the pixel character 960 s."],
  };
};
