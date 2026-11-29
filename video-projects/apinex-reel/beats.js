// apinex-reel beat plan. Build: npm run reel:build -- apinex-reel   (engine: scripts/build-reel.js)
// Look and timings follow references/short-1 (analysis.md), mapped beat by beat onto the user's take. Times = seconds in the finished video.
// beats: 1 hook | 2 solution | 3 number | 4 examples (recording, then list) | 5 steps (register, keys) | 6 docs | 7 who for | 8 CTA
module.exports = ({ r2, rel, logo: L, rec, randomKey, root, proj, ffmpeg, run, speakerFraming, hitLead }) => {
  const D = 35.0;   // source is 35.0507 s; its last frame does not decode (rendered black), so the reel stops on the last good frame
  const T = { cut1: 3.6, cut2: 8.9, cut3: 11.6, cut3b: 14.85, cut4: 20.12, keys: 20.94, cut5: 22.3, cut6: 26.88, cut7: 32.3 };
  const CUTS = [T.cut1, T.cut2, T.cut3, T.cut4, T.cut5, T.cut6, T.cut7];
  const COPY_AT = 21.84;
  const BADGE_AT = 7.48;
  const CTA_AT = 34.22;

  // keys page: user-supplied screenshot (needs a login, no recording exists) + a placeholder key row drawn over it
  const KEY = randomKey("sk-apx-");
  const keyRow =
    `<div style="position:absolute;left:44px;top:282px;width:1618px;height:188px;border-radius:22px;border:2px solid #2c2c33;background:#1b1b1f;"></div>` +
    `<div style="position:absolute;left:84px;top:306px;font:700 26px Inter,sans-serif;letter-spacing:3px;color:#8d8d96;">API KEY</div>` +
    `<div style="position:absolute;left:84px;top:350px;width:760px;height:84px;border-radius:14px;border:2px solid #2c2c33;background:#121215;display:flex;align-items:center;padding:0 26px;font:600 34px 'JetBrains Mono',monospace;color:#d98a66;white-space:nowrap;overflow:hidden;">${KEY}</div>` +
    `<div class="kb-copy" style="position:absolute;left:868px;top:356px;width:190px;height:72px;border-radius:14px;background:linear-gradient(180deg,#e9a07c,#c9754f);display:flex;align-items:center;justify-content:center;font:800 32px Inter,sans-serif;color:#1a1210;">Copy</div>` +
    `<div class="kb-copied" style="position:absolute;left:868px;top:356px;width:190px;height:72px;border-radius:14px;border:2px solid #555;background:#26262b;display:flex;align-items:center;justify-content:center;font:800 32px Inter,sans-serif;color:#fff;opacity:0;">Copied</div>`;
  // cursor onto Copy: canvas = view left 96 + (src x - 20) * s, view top 252 + 5 + 67 + (src y - 20) * s, s = 888 / 1100 (screen-panel geometry)
  const s5 = 888 / 1100, cx = Math.round(96 + (963 - 20) * s5), cy = Math.round(324 + (392 - 20) * s5);

  return {
    duration: D,
    reference: "short-1", // speaker size/position matched to it by npm run speaker:frame
    // speaker cut out of the background (npx hyperframes remove-background, u2net_human_seg): head pops out above the window
    speaker: { cutout: "assets/speaker-cut.webm" },
    media: [
      { in: "captures/apinex-home-sync.mp4", out: "home.mp4", from: 0.3 },   // cursor reaches title / $0 / chips on "APInex" / "free" / "15"
      { in: "captures/apinex-models.mp4", out: "models.mp4", from: 5.0 },    // tail of the scroll, then the still list for the highlight
      { in: "captures/apinex-register.mp4", out: "register.mp4", from: 1.0 }, // cursor moving onto "Continue with Google"
      { in: "captures/apinex-docs-sync.mp4", out: "docs.mp4" },              // still for both highlights, scroll from 3.0 s
    ],
    copy: [["captures/apinex-keys.png", "assets/broll/apinex-keys.png"]],
    // APInex logo: library/logos/apinex.svg (vector redraw of the site's icon, copied into assets/logos by the build)

    layers: [
      { use: "cover-panel", start: 0, dur: D, track: 2, set: {
        STATES: [
          { t: 0, s: "window", grow: true }, { t: T.cut1, s: "cover" }, { t: T.cut2, s: "window" }, { t: T.cut3, s: "cover" },
          { t: T.cut4, s: "window" }, { t: T.cut5, s: "cover" }, { t: T.cut6, s: "window" }, { t: T.cut7, s: "full" },
        ],
        TOTAL: D, WINDOW: { x: 108, y: 1344, w: 864 } } },

      // beat 1: price cards, word-synced: "hundreds" 1.02 -> roll up; "anymore" 3.06 -> $0
      { use: "price-cards", start: 0, dur: T.cut1, track: 5, set: {
        CARDS: [
          { name: "Claude", logo: L("claude"), color: "#c96442", key: "sk-ant-••••••", from: "$140" },
          { name: "ChatGPT", logo: L("openai"), color: "#6b5bd6", key: "sk-proj-••••••", from: "$100" },
          { name: "Gemini", logo: L("gemini"), color: "#3b82f6", key: "AIzaSy••••••", from: "$60" },
        ],
        UP_AT: 0.85, KEY_AT: 2.0, DOWN_AT: 3.0 } },

      // beat 2: home recording, header (logo + name typed), highlights on APInex / $0 / chips, pan to the chips, badge replaces header
      { use: "screen-panel", id: "screen-home", start: T.cut1, dur: r2(T.cut2 - T.cut1), track: 5,
        url: "apinex.bond", top: 446, h: 830, media: rec("home.mp4"),
        focus: [{ t: 0, x: 60, y: 150, w: 720 }, { t: rel(6.3, T.cut1), x: 600, y: 150, w: 620, dur: 0.45 }],
        hl: [
          { t: rel(4.34, T.cut1), x: 90, y: 238, w: 256, h: 88, until: rel(5.68, T.cut1) },
          { t: rel(5.68, T.cut1), x: 218, y: 444, w: 76, h: 64, until: rel(6.3, T.cut1) },
          { t: rel(7.48, T.cut1), x: 672, y: 190, w: 488, h: 96 },
        ],
        header: { logo: "assets/logos/apinex.svg", text: "APInex", at: 0.1, until: rel(BADGE_AT, T.cut1) } },

      // beat 3: number card (already there on the cut), roll synced to "3 million" (9.28)
      { use: "number-roll", start: T.cut2, dur: r2(T.cut3 - T.cut2), track: 5, set: {
        TAG: "tokens every day", SUB: "today's allowance",
        ROLL_START: r2(9.28 - T.cut2), TAG_AT: r2(9.28 - T.cut2 - 0.05), CHIP_START: r2(9.78 - T.cut2), REFILL_AT: r2(10.9 - T.cut2),
        CHIPS: [
          { logo: L("openai"), label: "GPT" }, { logo: L("claude"), label: "Claude" }, { logo: L("gemini"), label: "Gemini" },
          { logo: L("deepseek"), label: "DeepSeek" }, { logo: L("zhipu"), label: "GLM" }, { logo: L("kimi"), label: "Kimi" },
        ] } },

      // beat 4a: models recording from 5.0 s (end of its scroll), highlight on the Gpt 6 Luna row on "GPT-6 Luna"
      { use: "screen-panel", id: "screen-models", start: T.cut3, dur: r2(T.cut3b - T.cut3), track: 5,
        url: "apinex.bond/models", top: 252, h: 1028, media: rec("models.mp4"),
        focus: [{ t: 0, x: 40, y: 0, w: 820 }, { t: 0.5, x: 90, y: 90, w: 600, dur: 1.0 }],
        hl: [{ t: rel(13.64, T.cut3), x: 100, y: 350, w: 430, h: 62 }] },

      // beat 4b: list card, one row per spoken name, chip strip on "and way more"
      { use: "list-highlight", id: "list-models", start: T.cut3b, dur: r2(T.cut4 - T.cut3b), track: 5, set: {
        HEAD: "Free models", HEAD_SUB: "· 21 on APInex",
        ITEMS: [
          { name: "GPT-6 Luna", sub: "free/gpt-6-luna", tag: "FREE", logo: L("openai"), color: "#5b5bd6", at: 0.05 },
          { name: "DeepSeek V3", sub: "free/deepseek-v3", tag: "FREE", logo: L("deepseek"), color: "#4d6bfe", at: rel(14.92, T.cut3b) },
          { name: "GLM 5.3", sub: "free/glm-5.3", tag: "FREE", logo: L("zhipu"), color: "#5b5bd6", at: rel(16.24, T.cut3b) },
          { name: "Kimi K3", sub: "free/kimi-k3", tag: "FREE", logo: L("kimi"), color: "#5b5bd6", at: rel(18.12, T.cut3b) },
        ],
        MARQUEE: { at: rel(19.16, T.cut3b), items: [
          { logo: L("gemini"), name: "Gemini 3.8 Flash" }, { logo: L("claude"), name: "Claude Opus 4.6" }, { logo: L("zhipu"), name: "GLM 5.3 Flash" },
          { logo: L("qwen"), name: "Qwen 3.8 Max" }, { logo: L("grok"), name: "Grok 4.7" }, { logo: L("deepseek"), name: "DeepSeek V4 Flash" },
        ] },
        TOP: 254, H: 1022, ENTRANCE: "none" } },

      // beat 5: register (recording from 1.0 s: cursor moves onto the Google button), then the keys screenshot with the key row
      { use: "screen-panel", id: "screen-register", start: T.cut4, dur: r2(T.keys - T.cut4), track: 5,
        url: "apinex.bond/register", top: 252, h: 728, media: rec("register.mp4"),
        focus: [{ t: 0, x: 365, y: 262, w: 540 }] },
      { use: "screen-panel", id: "screen-keys", start: T.keys, dur: r2(T.cut5 - T.keys), track: 5,
        url: "apinex.bond/dashboard/keys", top: 252, h: 728,
        media: { src: "assets/broll/apinex-keys.png", kind: "image" }, // the only still: page behind the user's login (named in the brief)
        src: { w: 1716, h: 1264 }, focus: [{ t: 0, x: 20, y: 20, w: 1100 }], overlay: keyRow,
        swaps: [{ t: rel(COPY_AT + 0.1, T.keys), hide: ".kb-copy", show: ".kb-copied" }], entrance: "none", cursor: false },

      // beat 6: integrations recording (still until 3.0 s, then it scrolls), push in, highlight "Claude Code CLI" then "Codex CLI"
      { use: "screen-panel", id: "screen-docs", start: T.cut5, dur: r2(T.cut6 - T.cut5), track: 5,
        url: "apinex.bond/integrations", top: 252, h: 1028, media: rec("docs.mp4"),
        focus: [{ t: 0, x: 150, y: 120, w: 820 }, { t: rel(22.74, T.cut5), x: 170, y: 300, w: 560, dur: 0.5 }],
        hl: [
          { t: rel(23.92, T.cut5), x: 404, y: 566, w: 142, h: 36, until: rel(24.68, T.cut5) },
          { t: rel(24.68, T.cut5), x: 404, y: 888, w: 90, h: 36, until: 2.95 },
        ] },

      // beat 7: empty card dragged out, rows on their words, "Spent so far $0" on "spend"
      { use: "list-highlight", id: "list-uses", start: T.cut6, dur: r2(T.cut7 - T.cut6), track: 5, set: {
        HEAD: "",
        ITEMS: [
          { name: "AI agents", sub: "free/kimi-k3 · 1.2M tokens", tag: "FREE", logo: "⚙", color: "#7c4dff", at: rel(27.48, T.cut6) },
          { name: "Side projects", sub: "free/glm-5.3 · 640K tokens", tag: "FREE", logo: "▣", color: "#e0603a", at: rel(28.52, T.cut6) },
          { name: "Testing stuff", sub: "free/gpt-6-luna · 85K tokens", tag: "FREE", logo: "⚗", color: "#3b82f6", at: rel(29.78, T.cut6) },
        ],
        SUMMARY: { at: rel(31.42, T.cut6), label: "Spent so far", sub: "1.9M tokens · this month", value: "$0" },
        TOP: 254, H: 724 } },

      { use: "cursor-click", start: T.keys, dur: r2(T.cut5 - T.keys), track: 6, set: {
        PATH: [{ t: 0, x: 980, y: 1010 }, { t: 0.55, x: cx, y: cy }], CLICKS: [rel(COPY_AT, T.keys)] } },
      { use: "badge", start: BADGE_AT, dur: r2(T.cut2 - BADGE_AT), track: 6, set: { FIG: "15+", LINE1: "top AI models", LINE2: "for free", TOP: 330 } },
      { use: "title-typed", start: 0, dur: T.cut1, track: 6, set: { LINE1: "Stop Paying For", LINE2: "API Keys", TOP: 258 } },

      { use: "captions", start: 0, dur: D, track: 7, set: {
        CUTS,
        Y_STATES: [
          { t: 0, y: 0 }, { t: T.cut1, y: 363 }, { t: T.cut2, y: 0 }, { t: T.cut3, y: 363 },
          { t: T.cut4, y: 0 }, { t: T.cut5, y: 363 }, { t: T.cut6, y: 0 }, { t: T.cut7, y: 367 },
        ],
        ACCENT: [
          { p: "apinex", color: "highlight" }, { p: "gpt-6 luna", color: "highlight" }, { p: "deepseek v3", color: "text" },
          { p: "glm 5.3", color: "text" }, { p: "kimi k3", color: "text" }, { p: "check the", color: "text" },
          { p: "claude code", plain: true }, { p: "codex", plain: true },
        ],
        EMPHASIS: ["hundreds", { p: "free", t: 5.68 }, "15", "3 million", "money"],
        // no captions for the first second of the close-up (reference), and none under the blue box
        HIDE: [{ from: T.cut7, to: 33.6 }, { from: 34.2, to: D }] },
        fixes: [['{ w: "code,"', '{ w: "Code,"'], ['{ w: "codex,"', '{ w: "Codex,"']] },

      // beat 8: blue "Pinned Comment" box on "pinned"
      { use: "cta-box", start: CTA_AT, dur: r2(D - CTA_AT), track: 8, set: { TEXT: "“Pinned Comment”", Y: 1494 } },
    ],

    // sound standard (library/sound.js, brand/style.md "Sound"): cleaned voice + continuous ambient bed like the reference
    sound: { voice: true, bed: "soft-air-drift.mp3" },
    sfx: [
      // a low swell on every cut, peaking just before it (reference: 0.03-0.06 s); replaces the bright switch click
      ...CUTS.map((c) => ({ file: "swell", peakAt: r2(c - hitLead), track: 10, volume: 0.8 })),
      { file: "whoosh", at: 0.02, dur: 0.16, track: 11 },
      { file: "mouse-click", at: COPY_AT, dur: 0.4, track: 12, volume: 0.3 },
    ],

    // speaker framing measured against the reference (speaker-framing.json); the hand-set values below are only the fallback
    framing: speakerFraming([
      { t: 0, scale: 0.8, x: 108, y: 860, origin: "0 0", dur: 0 },
      { t: T.cut7, scale: 1.8, x: -297, y: -1122, origin: "0 0", dur: 0.3, ease: "power3.out" },
    ]),
    notes: ["Placeholder key shown on screen: " + KEY],
  };
};
