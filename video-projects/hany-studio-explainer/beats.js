// Hany Studio — long-form horizontal video (1920x1080, 23.3 min). Build: npm run reel:build -- hany-studio-explainer
// Presenter: the user's OWN camera take (assets/broll/speaker.mp4) + the screen recording of the same take
// (assets/broll/screen.mp4), both in sync with the narration (scripts/lib/presenter-video.js). Edit plan:
// brand/longform-edit-plan.md + the user's review of 2026-11-29 (brand/longform.md "Camera + screen recording"):
//   - the screen recording is always shown WHOLE (no zoom, no pan, no callout boxes); the camera window sits on the left,
//     above Claude Code's prompt box, and is never resized: places change by fading;
//   - a full-screen graphic only where the screen is idle (measured: nothing moves on it); over an active screen, small
//     overlays beside the content;
//   - photos at most 3 s, never over the face; real full-colour logos; the Hany Studio palette and the Malinton font;
//   - a sound for everything that appears (sfxAuto, library/sound.js); no music bed;
//   - the end: a subscribe graphic over the camera, never a zoom-out.
// Times = seconds in the narration (transcript.json). P("word", after) = when that word is spoken.
module.exports = (h) => {
  const D = 1398.74;
  // the long-form kit (scripts/lib/reel-helpers.js lfKit): scenes, overlays, the screen recording, sounds
  const K = h.lfKit({ sx: 560, window: "Hany Studio · AI video editing with Claude Code", chapters: [{ icon: "lightbulb", label: "How it works" }, { icon: "layers", label: "What's inside" },
    { icon: "film", label: "References & the plan" }, { icon: "smile", label: "Pixel presenter & setup" }] });
  const { P, S, O, key, keyS, chips, chipsS, app, photo, stat, chapter, SCR, sfx, SX } = K;

  // =====================================================================================================================
  // 0 — HOOK (0-48): camera
  app("a-claude", 0.4, 4.4, "logo:claude", "Claude Code", { x: 1380, y: 260 });
  S("hook-prompt", 4.6, 13.6, "prompt", { app: "Claude Code", title: "Make my video like this one", text: "Here's a reel I love: youtube.com/shorts/… Rebuild every motion graphic in it as components, then edit MY recording the same way.", at: 5.0, cps: 22 });
  chips("c-hook", 14.0, 26.6, [{ icon: "video", label: "Your recording", at: P("الخاص", 14, 15.2) }, { icon: "layers", label: "Its components", at: P("الموجودة", 17, 18.4) }, { icon: "code", label: "Zero lines of code", at: P("سطر", 20, 25.86) - 0.3 }]);
  chips("c-noapps", 26.9, 31.4, [{ icon: "logo:premiere", label: "Premiere", at: 27.6, neg: true }, { icon: "logo:aftereffects", label: "After Effects", at: 27.9, neg: true }, { icon: "logo:davinci", label: "DaVinci", at: 28.2, neg: true }], { strikeAt: 28.6 });
  photo("ph-edit", 27.0, "editor-timeline.jpg", { caption: "Hours on a timeline", icon: "clock" });
  key("k-talk", 31.6, 37.0, "You *talk*. Claude Code does *the editing*.");
  O("p-repo", 37.2, 48.0, "promo", { logo: "logo:github", kicker: "Open source · 100% free", title: "Hany Studio on GitHub", link: { text: "Link in the description", at: P("جيت", 37, 44.8) }, at: 37.3, until: 47.6 });
  chips("c-free", 40.4, 47.6, [{ icon: "code", label: "Open source", at: P("مفتوحة", 37, 40.66) }, { icon: "heart", label: "Completely free", at: P("مجانية", 37, 41.52) }], { x: 120 });

  // 1 — HOW IT WORKS (48-250)
  chapter(0, 48.2);
  S("hf-title", 54.2, 62.0, "titlecard", { icon: "code", kicker: "The engine", title: "HyperFrames", sub: "Videos written in *HTML + GSAP*", at: 54.4, litAt: P("هايبر", 50, 54.7) });
  S("flow-ref", 62.2, 75.0, "flow", { left: { icon: "film", label: "The reference" }, right: { icon: "layers", label: "Your components", sub: "one HTML file each" },
    mid: { icon: "logo:claude", label: "Claude Code", at: 63.2 }, link: { icon: "image", label: "Frame by frame", at: P("سكرينشوت", 68, 72.28), slide: true } });
  SCR(75.0, 250.0);
  chipsS("c-kinds", 93.8, 99.8, [{ icon: "captions", label: "Captions", at: P("كابشنز", 90, 95.7) }, { icon: "layout-dashboard", label: "Cards", at: P("كاردز", 90, 97.08) }, { icon: "monitor", label: "Panels", at: P("بانيلز", 90, 98.02) }]);
  keyS("k-analysis", 100.4, 108.6, "It *analyses* the reference and *extracts* every component");
  app("a-opus", 110.8, 118.0, "logo:claude", "Opus 5.5", { x: 1300, y: 300 });
  keyS("k-longer", 118.6, 128.6, "Longer reference = *more screenshots* = more time");
  chipsS("c-fix", 132.6, 142.0, [{ icon: "mouse-pointer-click", label: "Point at the moment", at: P("بتحدد", 129, 134.42) }, { icon: "message-square", label: "Say what's wrong", at: 137.5 }, { icon: "wand-sparkles", label: "Claude fixes it", at: P("بالكلام", 140, 142.74) - 1.2 }]);
  keyS("k-curve", 150.6, 160.8, "Motion: *fast start*, slow finish");
  keyS("k-better", 168.2, 178.4, "Your ideas can make it *better than the reference*");
  keyS("k-lib", 186.0, 197.0, "Everything lands in *your library*");
  chipsS("c-formats", 198.0, 208.6, [{ icon: "smartphone", label: "Reels · vertical", at: P("الريلز", 200, 202.48) }, { icon: "monitor", label: "Long-form · horizontal", at: P("اللونج", 204, 207.24) }]);
  // the screen is busy here (the user clicks through the videos): small stat cards, not full-screen graphics
  stat("st-refs", 210.6, 218.4, "film", "Videos I gave Claude Code", 2, P("فيديوهين", 208, 211.62));
  stat("st-48", 218.6, 227.0, "layers", "Components it built", 48, P("48", 217, 219.7) - 0.2);
  chipsS("c-per", 227.6, 238.4, [{ icon: "smartphone", label: "18 in the reel", at: P("18", 226, 228.8) }, { icon: "monitor", label: "108 in the long video", at: P("108", 230, 237.06) - 0.2 }]);
  keyS("k-reuse", 239.0, 249.4, "Built once, *reused in every video*");

  // 2 — WHAT'S INSIDE (250-584)
  chapter(1, 250.2);
  key("k-know", 254.0, 266.0, "Know every tool, so you can *improve the project*");
  S("cards-brain", 276.8, 290.4, "cards", { title: "The *brain* that runs the tools", cards: [{ icon: "logo:claude", label: "Claude Code", at: P("العقل", 275, 277.9) }, { icon: "logo:codex", label: "Codex", at: P("كودكس", 281, 282.9) }, { icon: "logo:antigravity", label: "Antigravity", at: P("جوجل", 283, 287.82) }], h: 420 });
  app("a-opus2", 290.6, 297.6, "logo:claude", "Opus 5.5", { x: 1380, y: 260, at: P("أوبوس", 290, 294.04) - 0.3 });
  SCR(298.6, 342.6);
  keyS("k-skills", 300.4, 311.6, "Every skill is *explained in the UI*");
  chipsS("c-sfx", 313.2, 327.0, [{ icon: "volume-2", label: "add-motion-sfx", at: P("ساوند", 313, 313.6) }, { icon: "file-text", label: "Its instructions", at: 316.6 }]);
  keyS("k-folders", 331.2, 342.2, "No need to dig through *the folders*");
  S("halves-review", 343.2, 358.6, "halves", { title: "Two ways to *review* a video", items: [{ icon: "film", label: "HyperFrames: edit like an app", at: P("هايبر", 342, 343.56) + 0.4 }, { icon: "message-square", label: "Hany Studio: just tell Claude", at: 352.6 }] });
  SCR(358.8, 471.0);
  keyS("k-noedit", 362.6, 375.6, "I give *instructions*, Claude Code does the edit");
  keyS("k-preview", 377.0, 388.6, "The Edit page: *Claude Code's preview*, no editing tools");
  chipsS("c-desk", 389.6, 401.6, [{ icon: "logo:claude", label: "Inside Claude Code Desktop", at: P("ديسكتوب", 389, 391.66) - 0.2 }, { icon: "logo:chrome", label: "No Chrome needed", at: P("كوروم", 392, 393.88), neg: true }], { strikeAt: 394.4 });
  keyS("k-stop", 409.0, 419.6, "Stop on *any moment*");
  chipsS("c-copy", 431.6, 445.0, [{ icon: "mouse-pointer-click", label: "Copy the moment", at: P("Copy", 430, 433.88) - 0.3 }, { icon: "layers", label: "Copy the component", at: P("Copy", 438, 441.64) - 0.3 }]);
  sfx.push({ file: "mouse-click", at: 433.9, track: 11, volume: 0.35 });
  chipsS("c-change", 447.6, 457.0, [{ icon: "palette", label: "Colours", at: P("Colors", 446, 448.06) }, { icon: "type", label: "Text", at: P("Text", 448, 450.86) }, { icon: "gauge", label: "Motion", at: P("Motion", 450, 452.44) }]);
  O("p-updates", 463.4, 470.8, "promo", { logo: "logo:github", kicker: "Updates", title: "Pull new versions from GitHub", link: { text: "git pull", at: 468.2 }, x: SX, y: 140, at: 463.6, until: 470.4 });

  // tools: camera + logos (the screen does not change here)
  app("a-ffmpeg", 474.4, 489.6, "logo:ffmpeg", "FFmpeg", { x: 1380, y: 220, at: P("FFM", 475, 476.34) - 0.2 });
  chips("c-ffmpeg", 478.6, 490.0, [{ icon: "scissors", label: "Cuts the recording", at: P("تقطع", 478, 478.98) }, { icon: "volume-2", label: "Handles the sound", at: P("الصوت", 482, 484.36) - 0.3 }, { icon: "image", label: "Screenshots every frame", at: P("Screenshot", 484, 486.68) - 0.2 }]);
  photo("ph-sheet", 490.2, "frame-sheet.jpg", { w: 720, h: 315, y: 200, fit: "contain", tilt: -1.5, caption: "One sheet = *every frame*", icon: "image" });
  key("k-sheet", 493.6, 505.8, "Claude Code *sees the motion* in one picture");
  app("a-whisper", 506.2, 527.2, "logo:openai", "Whisper", { x: 1380, y: 220, at: P("Whisper", 506, 509.5) - 0.2 });
  chips("c-whisper", 512.6, 527.0, [{ icon: "code", label: "Open source", at: P("OpenAI", 510, 512.96) + 0.4 }, { icon: "captions", label: "Captions", at: P("Captions", 515, 517.58) }, { icon: "clock", label: "The time of every word", at: P("كلمة", 522, 524.36) - 0.5 }]);
  photo("ph-mic", 513.6, "studio-mic.jpg", { caption: "Voice → *timed text*", icon: "mic" });
  S("doc-words", 527.6, 538.0, "doc", { icon: "file-text", kicker: "transcript.json", sub: "so every graphic lands *on its word*", lines: [{ label: "0:08.4", text: "“…give it the link…”", at: 528.4 }, { label: "0:25.9", text: "“…not one line of code…”", at: 530.6 }, { label: "→", text: "a graphic lands exactly here", at: 533.4 }] });
  app("a-pw", 538.2, 551.0, "logo:playwright", "Playwright", { x: 1380, y: 220, at: P("PlayWrite", 538, 543.08) - 0.3 });
  chips("c-pw", 545.0, 551.0, [{ icon: "globe", label: "Opens any website", at: P("البراوزر", 545, 548.9) - 0.6 }, { icon: "video", label: "Screen-records it", at: 549.4 }]);
  app("a-ytdlp", 551.4, 566.0, "logo:youtube", "yt-dlp", { x: 1380, y: 220, at: P("YTDLB", 556, 561.12) - 0.3 });
  photo("ph-yt", 562.0, "youtube-phone.jpg", { caption: "Any YouTube video or reel", icon: "logo:youtube" });
  S("prompt-ref", 566.4, 584.0, "prompt", { app: "Claude Code", title: "Rebuild this reference", text: "Here's a reference: youtube.com/watch?v=… Download it, do a reverse-engineering analysis and build every component in it, so I can use them in my own recording.", at: 566.8, cps: 15 });

  // 3 — HANY STUDIO (584-700)
  S("hs-title", 584.2, 587.0, "titlecard", { icon: "layout-dashboard", kicker: "The interface", title: "Hany Studio", sub: "sees *every file* in the project", at: 584.3, litAt: P("Hany", 585, 587.5) - 0.6 });
  SCR(587.2, 700.0);
  keyS("k-react", 588.0, 597.0, "Built with React, it reads *the whole project*");
  keyS("k-brand", 600.4, 611.4, "The brand: *colours* from your references");
  keyS("k-style", 611.8, 624.0, "Your references' *style* becomes your style");
  chipsS("c-font", 630.0, 646.4, [{ icon: "download", label: "Download the font", at: P("تحمل", 631, 633.38) - 0.3 }, { icon: "message-square", label: "Tell Claude its name", at: 634.8 }, { icon: "mouse-pointer-click", label: "Say where to use it", at: 637.6 }]);
  keyS("k-profile", 647.4, 656.0, "Slow start, fast end, or *the other way round*");
  keyS("k-guides", 657.0, 669.6, "Every rule lives in *a style guide*");
  keyS("k-edit-brand", 671.0, 681.4, "Change a rule? *Just tell Claude Code*");
  app("a-pw2", 684.4, 692.0, "logo:playwright", "Captures by Playwright", { x: 1300, y: 300, at: P("Captures", 684, 684.88) });

  // 4 — REFERENCES & THE PLAN (700-933)
  chapter(2, 700.2);
  SCR(703.0, 757.2);
  chipsS("c-refs", 703.6, 712.0, [{ icon: "smartphone", label: "1 reel", at: 705.6 }, { icon: "monitor", label: "1 long-form video", at: 707.6 }]);
  keyS("k-sheets", 712.4, 730.6, "Every frame, *one contact sheet*");
  keyS("k-sound", 731.2, 738.0, "…and the *sound design*");
  keyS("k-plan", 738.6, 746.0, "Claude Code writes *an edit plan*");
  S("stat-7", 757.6, 768.4, "stat", { icon: "timer", count: [0, 7], suffix: " s", label: "the most a speaker talks *with nothing new on screen*", labelAt: P("السبع", 764, 765.58) - 1.2, source: "YouTube videos of 10-15 min" });
  SCR(768.6, 782.4);
  chipsS("c-when", 770.0, 782.0, [{ icon: "sparkles", label: "Motion graphic", at: 772.6 }, { icon: "image", label: "B-roll", at: P("B", 775, 776.92) }, { icon: "volume-2", label: "Sound effect", at: P("Sound", 778, 778.14) }, { icon: "zoom-in", label: "Zoom", at: P("Zoom", 780, 780.86) }]);
  S("title-director", 782.6, 795.0, "titlecard", { icon: "film", kicker: "The edit plan", title: "The director", sub: "knows *what to add, and when*", at: 782.8, litAt: P("المخرج", 786, 787.02) });
  SCR(795.2, 900.4);
  keyS("k-draft", 808.0, 822.6, "The first draft is *already acceptable*");
  keyS("k-recipe", 824.0, 834.6, "The *recipe* and the data serve the plan");
  keyS("k-reel", 845.0, 856.0, "The reel too: *sheets* and a *sound study*");
  keyS("k-sfxpage", 869.6, 877.6, "Every sound effect, *ready to play*");
  S("bars-lib", 878.4, 890.4, "bars", { title: "More references, *a bigger library*", max: 110, bars: [{ label: "1 reference", value: 18, text: "18", at: 879.4 }, { label: "2 references", value: 48, text: "48", at: P("Library", 880, 883.74) - 0.6 }, { label: "next…", value: 108, text: "∞", at: 886.6, hl: true }] });
  keyS("k-fav", 891.0, 900.2, "Pick your favourite motion graphics: *that's your style*");
  // camera: no pro tools needed
  key("k-copy", 901.0, 912.6, "Copy any style you like, *no experience needed*");
  chips("c-pro", 913.6, 927.0, [{ icon: "logo:premiere", label: "Premiere", at: P("Premiere", 915, 918.64), neg: true }, { icon: "logo:aftereffects", label: "After Effects", at: P("After", 916, 919.6), neg: true }, { icon: "logo:davinci", label: "DaVinci Resolve", at: P("DaVinci", 918, 920.5), neg: true }], { strikeAt: 921.6 });
  photo("ph-desk", 913.8, "editor-desk.jpg", { caption: "Years of editing skill?", icon: "film" });
  key("k-nopro", 927.4, 933.2, "No need to be *a pro video editor*");

  // 5 — THE PIXEL PRESENTER (933-1097)
  chapter(3, 933.6);
  key("k-nofilm", 937.0, 945.6, "Don't want to *film yourself*?");
  photo("ph-ring", 937.4, "ring-light.jpg", { caption: "Camera, lights, setup…", icon: "video" });
  chips("c-voice", 946.0, 960.0, [{ icon: "mic", label: "Record your voice", at: P("Voice", 949, 949.5) - 0.5 }, { icon: "logo:elevenlabs", label: "Or an ElevenLabs voice", at: P("11", 953, 954.1) }]);
  SCR(960.6, 1136.2);
  keyS("k-pixel", 961.4, 972.0, "A *pixel-art you* presents the video");
  keyS("k-frames", 973.0, 985.6, "Claude Code generates *every frame* it moves in");
  app("a-gpt", 986.6, 995.0, "logo:openai", "ChatGPT", { x: 1300, y: 300, at: P("شاتج", 988, 988.7) - 0.3 });
  keyS("k-sheet2", 1002.6, 1011.0, "Every expression in *one sheet*");
  keyS("k-addme", 1011.6, 1023.6, "Give it a recording, it *adds your character*");
  S("loop-pixel", 1036.0, 1048.6, "loop", { title: "Your pixel presenter in *3 steps*", steps: [{ icon: "image", label: "Generate the sheet", at: 1037.6 }, { icon: "user-round", label: "Add a normal photo of you", at: 1041.6 }, { icon: "wand-sparkles", label: "Claude builds the character", at: 1045.0 }], keep: true });
  keyS("k-lips", 1062.0, 1075.0, "Lip sync: the mouth follows *every word*");
  keyS("k-instr", 1078.6, 1090.0, "Its instructions live in *Markdown files*");
  keyS("k-logos", 1100.4, 1110.6, "Logos and images: *all in the library*");
  chipsS("c-assets", 1112.0, 1135.6, [{ icon: "copy", label: "Copy its name", at: P("كوبي", 1121, 1122.1) - 0.3 }, { icon: "message-square", label: "Paste it into the chat", at: 1128.6 }, { icon: "clock", label: "Say when it appears", at: 1134.0 }]);

  // 6 — GET IT FREE (1136-1193)
  S("get-title", 1136.4, 1139.0, "titlecard", { icon: "download", kicker: "Get it free", title: "Hany Studio on GitHub", sub: "*open source*, link in the description", at: 1136.5, litAt: 1137.4 });
  SCR(1139.2, 1256.0);
  O("p-repo2", 1139.6, 1150.0, "promo", { logo: "logo:github", kicker: "GitHub repository", title: "MohamedHany17m8 / Hany-Studio", link: { text: "Link in the description", at: 1142.0 }, x: SX, y: 140, at: 1139.8, until: 1149.6 });
  keyS("k-readme", 1150.4, 1156.8, "Everything is in *the README*");
  keyS("k-install", 1157.6, 1170.6, "Tell Claude Code: *install it and set everything up*");
  keyS("k-ready", 1171.6, 1183.0, "Set it up, give it *a reference link*: done");
  keyS("k-same", 1183.4, 1193.0, "It adds *the same components* to your video");
  keyS("k-hide", 1201.6, 1212.8, "Hide the reference, *watch only your video*");
  keyS("k-assets", 1214.0, 1233.6, "Every component in your video, *in one list*");
  keyS("k-plan2", 1241.6, 1255.6, "It copies the reference's *plan*, not only its components");
  S("loop-az", 1256.2, 1280.4, "loop", { title: "From A to Z, *without filming*", steps: [{ icon: "file-text", label: "Script", at: P("Script", 1258, 1260.14) }, { icon: "logo:elevenlabs", label: "AI voice", at: P("11", 1264, 1264.08) }, { icon: "smile", label: "Pixel you", at: P("Pixel", 1267, 1268.08) }, { icon: "film", label: "Final video", at: 1276.6 }], keep: true });

  // outro: camera
  key("k-az", 1280.6, 1288.0, "From A to Z, *with no effort*");
  photo("ph-code", 1281.0, "laptop-code.jpg", { caption: "All of it is *code*", icon: "code" });
  chips("c-next", 1289.4, 1305.6, [{ icon: "volume-2", label: "More sound design", at: 1293.4 }, { icon: "list-checks", label: "Step-by-step videos", at: 1298.4 }, { icon: "film", label: "A reference to a finished video", at: 1303.0 }]);
  key("k-intro", 1306.4, 1319.6, "Today: *the introduction*. Next: a full build, step by step");
  key("k-comment", 1320.6, 1333.6, "Want a change? *Tell me in the comments*");
  S("title-course", 1336.6, 1347.0, "titlecard", { icon: "graduation-cap", kicker: "Coming up", title: "A full course", sub: "*1-2 hours*: reels, long-form, motion & sound", at: 1336.8, litAt: P("كورس", 1338, 1340.88) });
  chips("c-ui", 1353.0, 1378.0, [{ icon: "wand-sparkles", label: "Design skills", at: P("Skills", 1355, 1360.8) - 0.4 }, { icon: "layout-dashboard", label: "Restyle the nav bar", at: P("Navigation", 1368, 1373.34) - 0.3 }, { icon: "sparkles", label: "A better Edit page", at: 1377.4 }], { until: 1384.0 });
  // the end: a subscribe graphic over the camera (no zoom-out, no end card)
  O("subscribe", 1385.0, D, "subscribe", { channel: "Mohamad Hany", line: "@Therealhany · 33 subscribers", avatar: "assets/images/channel-avatar.png", x: 120, y: 760, at: 1385.2, clickAt: 1386.8, likeAt: 1388.2 });
  sfx.push({ file: "mouse-click", at: 1386.8, track: 11, volume: 0.4 }, { file: "chime", at: 1387.0, track: 11, volume: 0.25 }, { file: "mouse-click", at: 1388.2, track: 11, volume: 0.4 });

  return K.done({ D,
    presenter: { speaker: { src: "assets/broll/speaker.mp4", face: { x: 1040, y: 360 }, crop: { x: 560, y: 60, w: 960, h: 540 } },
      screen: { src: "assets/broll/screen.mp4" } },
    sound: { voice: true },                                // no music bed (the user, 2026-11-29)
    theme: h.hanyTheme,                                   // the Hany Studio palette and the reels' font (Malinton)
    notes: ["Images: Unsplash License (sources in BRIEF.md). Logos: library/logos/README.md. Sounds: library/sfx/sfx-map.md."] });
};
