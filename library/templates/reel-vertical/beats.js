// __SLUG__ beat plan — house style (brand/style.md). Build: npm run reel:build -- __SLUG__ (engine: scripts/build-reel.js).
// Edit this file, never compositions/ (rebuilt from library/components on every build).
// The finished reference implementation of every layer below is video-projects/apinex-reel/beats.js: copy its settings,
// change times (from transcript.json: a graphic lands on the word that names it), text, logos, recordings and highlights.
// Beat times start as the reference's proportions; replace them with the real cut times from the transcript.
module.exports = ({ r2, rel, logo: L, rec, randomKey, speakerFraming, hitLead }) => {
  const D = __DURATION__;
  const p = (f) => r2(D * f);   // placeholder cut at a fraction of the reel (reference proportions) until the transcript is read
  // beats: 1 hook (window) | 2 solution (graphic) | 3 number (window) | 4 examples (graphic) | 5 steps (window) | 6 where (graphic) | 7 who for (window) | 8 CTA (close-up)
  const T = { cut1: p(0.103), cut2: p(0.254), cut3: p(0.331), cut4: p(0.575), cut5: p(0.637), cut6: p(0.763), cut7: p(0.923) };
  const CUTS = [T.cut1, T.cut2, T.cut3, T.cut4, T.cut5, T.cut6, T.cut7];
  const CTA_AT = r2(D - 0.8);

  return {
    duration: D,
    reference: "short-1",                          // speaker size/position measured against it: npm run speaker:frame -- __SLUG__
    speaker: { cutout: "assets/speaker-cut.webm" }, // npx hyperframes remove-background (see the style-reel skill)
    // screen recordings: npm run capture (synced with --actions), listed here so reel:build prepares them (30 fps, keyframe/s)
    media: [
      // { in: "captures/<site>-home.mp4", out: "home.mp4", from: 0.3 },
    ],
    copy: [],

    // tracks: 2 cover-panel, (3 speaker cut-out, 4 screen media: automatic), 5 cards/panels/lists, 6 title/cursor/badge, 7 captions, 8 CTA
    layers: [
      { use: "cover-panel", start: 0, dur: D, track: 2, set: {
        STATES: [
          { t: 0, s: "window", grow: true }, { t: T.cut1, s: "cover" }, { t: T.cut2, s: "window" }, { t: T.cut3, s: "cover" },
          { t: T.cut4, s: "window" }, { t: T.cut5, s: "cover" }, { t: T.cut6, s: "window" }, { t: T.cut7, s: "full" },
        ],
        TOTAL: D, WINDOW: { x: 108, y: 1344, w: 864 } } },

      // 1 hook: price cards (the cost the viewer pays today) rolling up, then flipping to $0 on "anymore"
      { use: "price-cards", start: 0, dur: T.cut1, track: 5, set: {
        CARDS: [
          { name: "Claude", logo: L("claude"), color: "#c96442", key: "sk-ant-••••••", from: "$140" },
          { name: "ChatGPT", logo: L("openai"), color: "#6b5bd6", key: "sk-proj-••••••", from: "$100" },
          { name: "Gemini", logo: L("gemini"), color: "#3b82f6", key: "AIzaSy••••••", from: "$60" },
        ],
        UP_AT: 0.85, KEY_AT: 2.0, DOWN_AT: 3.0 } },
      { use: "title-typed", start: 0, dur: T.cut1, track: 6, set: { LINE1: "Stop Paying For", LINE2: "API Keys", TOP: 258 } },

      // 2 solution: { use: "screen-panel", id: "screen-home", start: T.cut1, dur: r2(T.cut2 - T.cut1), track: 5, url: "<site>", top: 446, h: 830,
      //   media: rec("home.mp4"), focus: [...], hl: [...], header: { logo: "assets/logos/<product>.svg", text: "<Product>", at: 0.1 } },
      //   + { use: "badge", ... } on the headline claim
      // 3 number: { use: "number-roll", start: T.cut2, dur: r2(T.cut3 - T.cut2), track: 5, set: { TAG, SUB, ROLL_START, CHIPS } },
      // 4 examples: screen-panel of the list page, then { use: "list-highlight", id: "list-models", ..., set: { HEAD, ITEMS, MARQUEE, TOP: 254, H: 1022, ENTRANCE: "none" } }
      // 5 steps: screen-panel (sign-up), screen-panel (key page) + { use: "cursor-click", ... } on the click
      // 6 where: screen-panel of the docs page with highlights on the spoken names
      // 7 who for: { use: "list-highlight", id: "list-uses", ..., set: { HEAD: "", ITEMS, SUMMARY, TOP: 254, H: 724 } }

      { use: "captions", start: 0, dur: D, track: 7, set: {
        CUTS,
        Y_STATES: [
          { t: 0, y: 0 }, { t: T.cut1, y: 363 }, { t: T.cut2, y: 0 }, { t: T.cut3, y: 363 },
          { t: T.cut4, y: 0 }, { t: T.cut5, y: 363 }, { t: T.cut6, y: 0 }, { t: T.cut7, y: 367 },
        ],
        ACCENT: [], EMPHASIS: [], HIDE: [{ from: CTA_AT, to: D }] }, fixes: [] },

      // 8 CTA: blue iOS selection on the call to action word ("pinned")
      { use: "cta-box", start: CTA_AT, dur: r2(D - CTA_AT), track: 8, set: { TEXT: "“Pinned Comment”", Y: 1494 } },
    ],

    // sound standard (library/sound.js, brand/style.md "Sound"): cleaned voice + continuous ambient bed (library/music)
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [
      ...CUTS.map((c) => ({ file: "swell", peakAt: r2(c - hitLead), track: 10, volume: 0.8 })),  // low swell peaking just before each cut
      { file: "whoosh", at: 0.02, dur: 0.16, track: 11 },
      // { file: "mouse-click", at: <click time>, dur: 0.4, track: 12, volume: 0.3 },
    ],

    // speaker framing measured against the reference (speaker-framing.json); the values below are only the fallback
    framing: speakerFraming([
      { t: 0, scale: 0.8, x: 108, y: 860, origin: "0 0", dur: 0 },
      { t: T.cut7, scale: 1.8, x: -297, y: -1122, origin: "0 0", dur: 0.3, ease: "power3.out" },
    ]),
    notes: [],
  };
};
