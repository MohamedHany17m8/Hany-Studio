// Clipping Enhanced Studio — long-form horizontal video (1920x1080, 13.8 min). Build: npm run reel:build -- clipping-enhanced-studio
// Presenter: the user's OWN camera take (assets/broll/speaker.mp4) + the screen recording of the same take
// (assets/broll/screen.mp4), both already cut (silences, mistakes): nothing is cut here. Edit plan: brand/longform-edit-plan.md,
// brand/longform.md "Presenter: the user's own camera", the Hany Studio video (video-projects/hany-studio-explainer) as the style.
// NEW (the user, 2026-12-02): the SIDE layout instead of the camera overlay over the screen — the screen recording scaled to
// 78 % on the right (rounded card), the camera as a vertical 9:16 window on the left (like a reel), both on the moving
// cutting mat (lf-backdrop theme "mat": the reels' background made for 16:9). lfKit({ screenMode: "side" }).
//   - the screen recording is shown WHOLE (no zoom, no pan, no callout boxes); windows are never resized: places change by fading;
//   - full-screen graphics only where the screen is idle (measured: scratch activity map); over an active screen, overlays inside
//     the card's bottom (keyS / chipsS);
//   - photos at most 3 s, never over the face; real full-colour logos; the Hany Studio palette and the Malinton font;
//   - a sound for everything that appears (sfxAuto); no music;
//   - the end: the subscribe card over the camera with the REAL channel.
// Times = seconds in the narration (transcript.json; Whisper wrote some English names in Arabic letters, checked with an English
// pass: Whisper 72.1, transcript 75.2, Claude Code 77.3, "not clipping" 799.1).
module.exports = (h) => {
  const D = 830.61;
  const K = h.lfKit({ screenMode: "side", window: "Hany Studio · Clipping: long videos → edited reels",
    chapters: [{ icon: "scissors", label: "The new feature" }, { icon: "search", label: "Picking the moments" },
      { icon: "film", label: "Editing & your review" }, { icon: "wand-sparkles", label: "Direction & sharing" }] });
  const { S, O, key, keyS, chips, chipsS, photo, stat, chapter, SCR, sfx, SX, reels } = K;
  const HS = "hany-studio-explainer--c";                 // the 10 reels this feature clipped from the Hany Studio video

  // =====================================================================================================================
  // 0 — HOOK (0-18.8): camera
  // says: "فيديوهات اليوتيوب الطويلة أو البودكاست" → shows: the two inputs (lf-chips)
  chips("c-in", 0.5, 4.7, [{ icon: "logo:youtube", label: "Long YouTube videos", at: 2.3 }, { icon: "mic", label: "Podcasts", at: 3.4 }]);
  // says: "يعمل منها فيديوهات Reels منتجها بالكامل" → shows: three of the real reels it made (K.reels)
  reels("w-hook", 4.9, 11.3, [{ project: HS + "04", file: "c04-split-v1.mp4", at: 1 }, { project: HS + "07", file: "c07-split-v1.mp4", at: 1 }, { project: HS + "01", file: "c01-split-v1.mp4", at: 1 }]);
  // says: "موشن جرافيكس وانيميشن وكابشنز وفيها ساوند افك" → shows: what is in them, on its words (lf-chips)
  chips("c-what", 6.9, 11.3, [{ icon: "sparkles", label: "Motion graphics", at: 7.2 }, { icon: "wand-sparkles", label: "Animation", at: 8.4 }, { icon: "captions", label: "Captions", at: 9.0 }, { icon: "volume-2", label: "Sound effects", at: 10.7 }]);
  // says: "من غير ما يكون عنده خبرة في برومنج المنتاج" → shows: an editing timeline (lf-photo, 3 s, left of the face)
  photo("ph-edit", 11.6, "editor-timeline.jpg", { caption: "No editing *experience*", icon: "film" });
  // says: "برومنج المنتاج أو الفيديو إيدتينج" → shows: what you no longer need, struck (lf-chips negative)
  chips("c-noexp", 12.4, 15.6, [{ icon: "film", label: "Editing software", at: 13.3, neg: true, strikeAt: 14.4 }, { icon: "scissors", label: "Video editing skills", at: 14.7, neg: true, strikeAt: 15.0 }]);
  // says: "الفيديو اللي فات اتكلمت عن مشروع هاني ستوديو" → shows: the previous video's name (lf-promo, no link: none was said)
  O("p-prev", 15.8, 18.9, "promo", { logo: "layout-dashboard", kicker: "Previous video", title: "Hany Studio", link: null, at: 15.9, until: 18.6 });

  // RECAP (18.8-57.4)
  SCR(18.8, 25.4);
  // says: "برنامج منتاج إنتيجريتد جوه كلود كود ديسكتوب" → shows: the studio inside Claude Code Desktop (screen) + keyline
  keyS("k-desk", 19.2, 25.2, "An editing app *inside Claude Code Desktop*");
  // says: "ريفرنس عبارة عن Reel أو فيديو يوتيوب طويل" → shows: the two kinds of reference (lf-halves)
  S("halves-ref", 25.4, 33.4, "halves", { title: "You give it *a reference*", sub: "edited in *a certain way*", items: [{ icon: "smartphone", label: "A Reel", at: 27.4 }, { icon: "logo:youtube", label: "A long YouTube video", at: 29.6 }] });
  // says: "بيحلل ... يعرف الكمبوننس ... ويبدأ يعمل استخراج" → shows: reference → analysis → its components (lf-flow)
  S("flow-ref", 33.6, 46.2, "flow", { left: { icon: "film", label: "The reference" }, right: { icon: "layers", label: "Its components" },
    mid: { icon: "search", label: "Analysis", at: 36.9 }, link: { icon: "download", label: "Extract", at: 45.4, slide: true },
    chips: { items: [{ icon: "sparkles", label: "Motion graphics" }, { icon: "wand-sparkles", label: "Animation" }, { icon: "volume-2", label: "Sound effects" }], at: 41.2 } });
  // says: "ويخزنها في المشروع" → shows: keyline (lf-keyline)
  key("k-stored", 46.4, 51.8, "Every component, *stored in the project*");
  // says: "فيديوهات اليوتيوب ... او Reels او اي فيديو" → shows: where you can use them (lf-chips)
  chips("c-use", 52.0, 57.3, [{ icon: "logo:youtube", label: "Your YouTube videos", at: 52.9 }, { icon: "smartphone", label: "Reels", at: 54.8 }, { icon: "film", label: "Any video", at: 55.9 }]);

  // =====================================================================================================================
  // 1 — THE NEW FEATURE (57.4-179.8)
  chapter(0, 57.6);
  // says: "ميزة جديدة ... بناخد فيديو يوتيوب طويل او بودكاست" → shows: the feature's name (lf-titlecard)
  S("title-clip", 60.6, 67.6, "titlecard", { icon: "scissors", kicker: "New feature", title: "Clipping", sub: "a *long video* or *podcast* → edited Reels", at: 60.7, litAt: 65.6 });
  // says: "باستخدام موديل زي Whisper ... وبندي ... Claude Code" → shows: video → Whisper → transcript → Claude Code (lf-flow)
  S("flow-whisper", 68.8, 80.0, "flow", { left: { icon: "film", label: "Long video" }, right: { icon: "logo:claude", label: "Claude Code", sub: "finds the useful moments" },
    mid: { icon: "logo:whisper", label: "Whisper", at: 72.1 }, link: { icon: "file-text", label: "Transcript", at: 75.2, slide: true } });
  // says: "ويشوف ايه الاماكن اللي اتقال فيها معلومة مفيدة" → shows: keyline
  key("k-useful", 80.2, 84.0, "It finds where *something useful* was said");
  // says: "اولها كان واخرها كان معلومة مفيدة فعلا" → shows: start, end, useful (lf-chips)
  chips("c-span", 84.1, 89.8, [{ icon: "play", label: "Its start", at: 84.2 }, { icon: "check", label: "Its end", at: 84.9 }, { icon: "lightbulb", label: "Really useful", at: 87.2 }]);
  // says: "ياخد كل الاجزاء ... ويقطعها ... يمنتجها ... في قالب شبيه بالرفرنس" → shows: the steps for every moment (lf-loop)
  S("loop-moment", 90.0, 100.6, "loop", { title: "Then, *for every moment*", steps: [{ icon: "layers", label: "Take every part", at: 90.3 }, { icon: "scissors", label: "Cut it out", at: 91.8 },
    { icon: "wand-sparkles", label: "Edit it", at: 94.5 }, { icon: "film", label: "Like the reference", at: 98.4 }], keep: true });
  // says: "مشاريع ... بتقص الجزء المهم ... وممكن فوقه يبقى سكرين ريكورد" → shows: what other clipping tools do (lf-sidecard)
  O("sc-others", 100.9, 113.6, "sidecard", { kicker: "Other clipping tools", icon: "scissors", items: [{ text: "Cut the important part", icon: "scissors", at: 104.1 }, { text: "Maybe a screen recording on top", icon: "monitor", at: 109.8 }], x: 1240, y: 220, w: 600, at: 101.0, until: 113.3 });
  // says: "ريل بتمنتج بالكامل ... البي رول والموشن جرافيك والانيميشن والساوند افك" → shows: the four parts (lf-cards)
  S("cards-full", 116.0, 125.0, "cards", { title: "A *fully edited* reel", cards: [{ icon: "video", label: "B-roll", at: 120.6 }, { icon: "sparkles", label: "Motion graphics", at: 121.7 },
    { icon: "wand-sparkles", label: "Animation", at: 122.8 }, { icon: "volume-2", label: "Sound effects", at: 123.4 }], h: 420 });
  // says: "بناء على الرفرنس ... عملنا الالاليسز وخزننا الكمونيس" → shows: what it builds on (lf-chips)
  chips("c-based", 125.3, 131.8, [{ icon: "film", label: "The reference", at: 125.5 }, { icon: "search", label: "Its analysis", at: 129.2 }, { icon: "layers", label: "Its components", at: 130.7 }]);
  // says: "منتج بالكامل للريل مش مجرد قص وكابشن" → shows: keyline
  key("k-notjust", 132.2, 137.6, "A *fully edited* reel, not just *a cut and captions*");
  // says: "جربت ... على فيديو اليوتيوب اللي فات" → shows: keyline
  key("k-tested", 137.8, 143.2, "Tested on *my last YouTube video*");
  // says: "يقدر يختار عشرة ريلز ومنتجهم بالكامل" → shows: the number (lf-stat)
  S("stat-10", 143.3, 150.0, "stat", { icon: "film", count: [0, 10], suffix: "", label: "reels it *picked and fully edited*", labelAt: 145.2, source: "from my last YouTube video" });
  // says: "ممكن تبص على الشورتس ... هم عشرة بالظبط" → shows: five of those reels (K.reels) + where they are (lf-chips)
  reels("w-ten", 150.2, 158.2, [{ project: HS + "02", file: "c02-split-v1.mp4", at: 2 }, { project: HS + "03", file: "c03-split-v1.mp4", at: 2 }, { project: HS + "05", file: "c05-split-v1.mp4", at: 2 },
    { project: HS + "08", file: "c08-split-v3.mp4", at: 2 }, { project: HS + "10", file: "c10-split-v1.mp4", at: 2 }], { h: 600, gap: 30, y: 70 });
  chips("c-shorts", 150.6, 158.0, [{ icon: "logo:youtube", label: "On my YouTube Shorts", at: 151.6 }, { icon: "scissors", label: "All 10 clipped by the project", at: 156.8 }]);
  // says: "هشرح البروجيك بالكامل ... بحيث انك تقدر تطور المشروع بنفسك" → shows: keyline
  key("k-how", 158.4, 165.4, "How it works, so you can *build on it yourself*");
  // says: "افكار تقدر تضيفها ... عارف ... بتمشي ازاي ... تعملها بشكل احسن" → shows: three reasons (lf-chips)
  chips("c-why", 166.0, 176.8, [{ icon: "lightbulb", label: "Your own ideas", at: 166.6 }, { icon: "search", label: "Know how it works", at: 168.9 }, { icon: "trending-up", label: "Make it better", at: 174.9 }]);

  // =====================================================================================================================
  // 2 — PICKING THE MOMENTS (179.8-294)
  chapter(1, 179.9);
  // says: "بيعمله تكوين النص اللي بيتقال في الفيديو" → shows: the transcript with this video's real words (lf-doc)
  S("doc-transcript", 182.8, 190.8, "doc", { icon: "file-text", kicker: "The transcript", sub: "every word *said in the video*", lines: [{ label: "0:02", text: "“…long YouTube videos or podcasts…”", at: 183.6 },
    { label: "0:05", text: "“…fully edited Reels…”", at: 185.4 }, { label: "0:11", text: "“…without editing experience…”", at: 188.1 }] });
  SCR(190.9, 236.0);                                     // the Clips page: every moment, its score and "why this moment"
  // says: "ويبدأ يحلل النص ده" → shows: the Clips page + keyline
  keyS("k-reads", 191.2, 195.6, "It analyses *the text*");
  // says: "اولها ... وفي خلال المقطع ... معلومة بتجاوب على الهوك" → shows: keyline
  keyS("k-hook", 195.8, 200.2, "It opens with *a hook*");
  // says: "معلومة بتجاوب على الهوك ده ... تشبع فضول المشاهد" → shows: keyline
  keyS("k-answer", 200.4, 205.0, "…then *answers it*: curiosity satisfied");
  // says: "فهو هنا كمثال في المشروع" → shows: keyline over the example on screen
  keyS("k-example", 205.2, 208.2, "Here, *in the project*");
  // says: "اختار عشر مقاطع ... ويختار ستة ... ويتجاهل تلاتة" → shows: the counts on the page (lf-chips, the screen is busy here)
  chipsS("c-picks", 208.4, 221.8, [{ icon: "circle-check", label: "10 picked", at: 209.1 }, { icon: "thumbs-up", label: "6 maybes", at: 215.4 }, { icon: "x", label: "3 ignored", at: 220.4, neg: true }]);
  // says: "بناء على سكور هو بيديه لكل مقطع" → shows: keyline
  keyS("k-score", 222.0, 228.4, "Every moment gets *a score*");
  // says: "بيمشي بـ structure الريل اللي بيحافظ على الريتنشن" → shows: keyline
  keyS("k-struct", 228.6, 235.8, "Does it follow *the reel structure*?");
  // says: "يجذب انتباه المشاهد من اول ثانية لاخر ثانية" → shows: keyline (camera)
  key("k-attention", 236.3, 241.2, "Holds attention from *the first second to the last*");
  // says: "يبتدي بـ hook وينتهي بـ call to action ... جواه يبقى loop" → shows: the structure, lit on its words (lf-loop)
  S("loop-struct", 241.4, 250.4, "loop", { title: "The *reel structure*", steps: [{ icon: "zap", label: "Hook", at: 243.7 }, { icon: "repeat", label: "Loop", at: 247.7 }, { icon: "mouse-pointer-click", label: "Call to action", at: 244.6 }], keep: true });
  // says: "بتثير فضول المشاهد ... تديله المعلومة ... تتكرر كذا مرة" → shows: how the loop works (lf-chips)
  chips("c-loop", 250.6, 258.4, [{ icon: "message-circle", label: "Build curiosity", at: 251.3 }, { icon: "lightbulb", label: "Then give the answer", at: 254.5 }, { icon: "repeat", label: "Again and again", at: 257.5 }]);
  // says: "ده بيبقى الـ body ... واوله hook وفي النهاية call to action" → shows: keyline
  key("k-body", 258.6, 264.6, "Hook → *the body* → call to action");
  // says: "كلما ماشي مع الـ structure ده الـ score بتاعه بيبقى اعلى" → shows: keyline
  key("k-higher", 264.8, 272.2, "The closer to this structure, *the higher the score*");
  SCR(272.4, 294.2);
  // says: "بياخد بالظبط احسن عشرة" → shows: the picks on screen + keyline
  keyS("k-best", 273.0, 279.2, "It takes *the best 10*");
  // says: "اختار اول عشرة" → shows: (lf-chips)
  chipsS("c-first", 279.4, 286.6, [{ icon: "list-checks", label: "Its first 10 picks", at: 280.8 }]);
  // says: "score كحد ادنى سبعين في المية" → shows: the threshold (lf-statchip at the card's top)
  stat("st-70", 282.6, 287.4, "gauge", "Minimum score", 70, 283.8, { suffix: "%" });
  // says: "يعمل لهم منتاج ورندر وانت تبدأ تشوف" → shows: what happens next (lf-chips)
  chipsS("c-next", 286.8, 293.6, [{ icon: "film", label: "Edited", at: 287.2 }, { icon: "download", label: "Rendered", at: 288.1 }, { icon: "eye", label: "Your review", at: 289.5 }]);

  // =====================================================================================================================
  // 3 — EDITING & YOUR REVIEW (294-503)
  chapter(2, 294.3);
  // says: "يقطع الاماكن اللي فيها اخطاء ... واللي فيها سكوت" → shows: what is cut, struck on its word (lf-chips negative)
  chips("c-cuts", 297.4, 306.8, [{ icon: "x", label: "Mistakes", at: 300.1, neg: true, strikeAt: 301.2 }, { icon: "clock", label: "Silences", at: 305.0, neg: true, strikeAt: 305.8 }]);
  // says: "يقلل المدة ... بقدر الامكان" → shows: keyline
  key("k-short", 307.0, 310.8, "As *short* as possible");
  // says: "اللي بيعمل scrolling الـ attention span بتاعه ضعيف" → shows: a phone scrolling (lf-photo, 3 s)
  photo("ph-scroll", 311.0, "youtube-phone.jpg", { caption: "Scrolling: *short attention span*", icon: "smartphone" });
  // says: "نقلل الاحتمالية انه يسكرول" → shows: keyline
  key("k-scroll", 315.4, 321.4, "Less chance *they scroll away*");
  // says: "زيادة في سرعة الـ real بنسبة 1 وربع ... بكلم ببطء في الفيديوهات الطويلة" → shows: the two speeds (lf-pair)
  S("pair-speed", 323.0, 335.4, "pair", { title: "A *faster* reel", items: [{ value: "1.25×", label: "the reel", at: 328.0 }, { value: "1×", label: "my long videos: *I talk slowly*", at: 333.0 }], vs: "vs" });
  // says: "بناء على الـ style اللي انت اخترته ... style reference معين" → shows: (lf-chips)
  chips("c-style", 339.6, 347.6, [{ icon: "film", label: "It edits every clip", at: 340.3 }, { icon: "palette", label: "In the style you chose", at: 343.9 }, { icon: "film", label: "A style reference", at: 346.4 }]);
  // says: "عملت له analysis وطلعت كل الـ components" → shows: reference → analysis → components (lf-flow)
  S("flow-style", 347.8, 353.2, "flow", { left: { icon: "film", label: "Style reference" }, right: { icon: "layers", label: "All its components" },
    mid: { icon: "search", label: "Analysis", at: 349.0 }, link: { icon: "download", label: "Extract", at: 350.5, slide: true } });
  SCR(353.2, 460.0);                                     // the Clips page, then reel D full screen
  // says: "عدلت عليها ... تاخد الـ colors و styles بتاعتي" → shows: the studio's own look + keyline
  keyS("k-mine", 353.6, 359.4, "Edited to *my colours and style*");
  // says: "الالوان اللي موجودة داخل الـ project اللي انتوا شايفينه" → shows: keyline over the project on screen
  keyS("k-these", 359.6, 366.0, "The colours of *the project you're seeing*");
  // says: "مختلفة شوية عن الـ reference" → shows: keyline
  keyS("k-diff", 366.2, 371.4, "A little *different from the reference*");
  // says: "بيجي دورك انت ... تراجع المنتاج" → shows: keyline
  keyS("k-turn", 371.6, 376.6, "Your turn: *review the edit*");
  // says: "بتتفرج على الـ real بتلاقي نقطة ... حصل فيها خطأ" → shows: the review steps (lf-chips)
  chipsS("c-watch", 376.8, 388.2, [{ icon: "refresh-cw", label: "Like the long videos", at: 377.9 }, { icon: "play", label: "Watch the reel", at: 380.0 }, { icon: "eye", label: "Spot the mistake", at: 386.6 }]);
  // says: "copy this clip for Claude" → shows: the button's name + a click (lf-chips + mouse-click)
  chipsS("c-copy", 388.4, 394.6, [{ icon: "mouse-pointer-click", label: "Copy this clip for Claude", at: 389.5 }]);
  sfx.push({ file: "mouse-click", at: 391.6, track: 11, volume: 0.35 });
  // says: "بالثانية ... مكان الـ real بالاسم" → shows: what the copied line holds (lf-chips)
  chipsS("c-holds", 394.8, 401.0, [{ icon: "clock", label: "The exact second", at: 397.0 }, { icon: "film", label: "The reel's name", at: 399.0 }]);
  // says: "يبقى عارف ... مكان بالضبط" → shows: keyline
  keyS("k-where", 401.2, 405.4, "So it knows *exactly where*");
  // says: "توصف له التعديل اللي انت عايزه" → shows: keyline
  keyS("k-fix", 405.6, 411.2, "Then just *describe the fix*");
  // says: "رندرت كل الفيديوهات ... ورفعتها على قناة اليوتيوب" → shows: (lf-chips)
  chipsS("c-up", 411.4, 418.6, [{ icon: "download", label: "All rendered", at: 411.6 }, { icon: "logo:youtube", label: "Uploaded to YouTube", at: 416.8 }]);
  // says: "تقدر تعمل full screen ... تشوف الفيديو بعد ما يترندر" → shows: keyline
  keyS("k-full", 418.8, 426.2, "The render, *full screen*");
  // says: "فكمثال ممكن نشوف الـ real D" → shows: keyline
  keyS("k-reelD", 426.4, 429.1, "For example: *reel D*");
  // says: (reel D plays: its own words "لو انت مش عايز تصور فيديو ...") → shows: reel D big, in sync with its sound (measured:
  // the render's second 0 = 429.31 s here) + what it says (lf-sidecard beside it)
  const wD = reels("w-reelD", 429.31, 455.7, [{ project: HS + "09", file: "c09-split-v1.mp4", at: 0 }], { h: 900, y: 90, x: 330 });
  O("sc-reelD", 429.6, 455.7, "sidecard", { kicker: "Reel D: no camera needed", icon: "smartphone", items: [{ text: "Record your voice", icon: "mic", at: 435.0 },
    { text: "Or an ElevenLabs voice", icon: "logo:elevenlabs", at: 439.2 }, { text: "A pixel-art character", icon: "smile", at: 444.5 }, { text: "Claude Code helps you", icon: "logo:claude", at: 452.4 }],
    x: wD.right + 110, y: 250, w: 720, at: 429.7, until: 455.4, scrim: null });
  // says: "كان منتج كويس جدا ... كنت راضي عنه" → shows: keyline
  keyS("k-happy", 456.0, 459.8, "A good edit: *I was happy with it*");
  // says: "ما طلعش ... من اول محاولة" → shows: keyline (camera)
  key("k-first", 460.2, 465.0, "Not perfect on *the first try*");
  // says: "عملتله system يمشي عليه لكل الـ reals" → shows: keyline
  key("k-system", 465.2, 472.6, "A *system* for every reel");
  // says: "تحت ... انا بشرح / في النص ... الـ caption / فوق ... logos وايكونات / وتحتها motion graphic او B-roll" → shows: a real
  // reel with its layers named on their words (K.reels + lf-sidecard)
  const w1 = reels("w-layout", 473.0, 502.8, [{ project: HS + "01", file: "c01-split-v1.mp4", at: 2 }], { h: 900, y: 90, x: 330 });
  O("sc-layout", 473.4, 502.8, "sidecard", { kicker: "The layout of every reel", icon: "layout-dashboard", items: [{ text: "Bottom: me explaining", icon: "user-round", at: 478.2 },
    { text: "Middle: the captions", icon: "captions", at: 482.9 }, { text: "Top: logos & icons", icon: "logo:claude", at: 488.6 }, { text: "Under them: motion graphics", icon: "sparkles", at: 491.1 },
    { text: "…or B-roll & photos", icon: "image", at: 494.4 }], x: w1.right + 110, y: 220, w: 720, at: 473.5, until: 502.4, scrim: null });

  // =====================================================================================================================
  // 4 — DIRECTION & SHARING (503-830)
  chapter(3, 503.0);
  // says: "كان عنده قصور ... كنت بركز على الـ functionality" → shows: keyline
  key("k-weak", 506.0, 513.2, "A weak spot: I focused on *functionality*");
  // says: "يعمل components لأي فيديو ... يعدل على الفيديوهات زي ما انا عايز" → shows: (lf-chips)
  chips("c-func", 513.6, 523.8, [{ icon: "layers", label: "Components for any video", at: 516.5 }, { icon: "square-pen", label: "Edits the way I want", at: 521.1 }]);
  // says: "كنت مضطر ادخل على الـ library" → shows: keyline
  key("k-pick", 524.0, 528.4, "But I had to *pick them myself*");
  // says: "الـ library ... الـ sound effects ... عند الثانية المعينة" → shows: what had to be picked by hand (lf-chips)
  chips("c-hand", 528.6, 539.0, [{ icon: "folder", label: "From the library", at: 528.8 }, { icon: "volume-2", label: "Every sound effect", at: 534.2 }, { icon: "clock", label: "At the exact second", at: 537.8 }]);
  // says: "مشكلة لها علاقة بالـ direction او الاخراج او الـ planning بتاع المونتاج" → shows: the problem's name (lf-titlecard)
  S("title-dir", 539.4, 546.6, "titlecard", { icon: "film", kicker: "The problem", title: "Direction", sub: "the *planning* of the edit", at: 539.5, litAt: 541.2 });
  // says: "حلتها بنسبة 80 %" → shows: 80 % (lf-ring)
  S("ring-80", 546.8, 552.4, "ring", { value: 80, label: "of it *solved*", at: 548.6 });
  // says: "ادي context او meaning لكل components" → shows: keyline
  key("k-meaning", 552.6, 558.8, "Context: the *meaning* of every component");
  // says: "بستخدمه امتى ... مستخدمهش امتى ... بيمثل ايه بالظبط" → shows: a component's meaning card (lf-doc; the real file
  // is library/GRAPHICS-GUIDE.md)
  S("doc-meaning", 559.0, 570.0, "doc", { icon: "file-text", kicker: "Every component's meaning", sub: "library/GRAPHICS-GUIDE.md", lines: [{ label: "Use", text: "when to use it", at: 563.0 },
    { label: "Not", text: "when not to", at: 565.2 }, { label: "Means", text: "what it stands for on screen", at: 566.5 }] });
  // says: "والـ sound effects كذلك" → shows: the sound tile (lf-appicon, right of the face)
  K.app("a-sfx", 570.2, 575.6, "volume-2", "Sound effects", { x: 1380, y: 260, at: 571.3 });
  // says: "sound effects ما تنفعش انها تتكرر مع كل الاشكال" → shows: keyline
  key("k-repeat", 573.2, 580.9, "Some sounds *can't repeat* with every element");
  // says: "اديت context لكل sound effects وادة رول ... لكل component" → shows: (lf-chips)
  chips("c-role", 581.2, 591.0, [{ icon: "volume-2", label: "Context for every sound", at: 583.4 }, { icon: "target", label: "A role for each", at: 586.6 }, { icon: "layers", label: "A use for every component", at: 589.8 }]);
  // says: "طيب هو بيعرف ... هيستخدمها في الفيديو ازاي" → shows: keyline (a question)
  key("k-choose", 591.2, 596.0, "So how does it *choose*?");
  // says: "بيدي context لكل جزء في الفيديو ... ايه الـ components اللي تنفع مع الـ context" → shows: part ↔ library (lf-flow)
  S("flow-match", 596.2, 608.4, "flow", { left: { icon: "film", label: "Each part of the video", sub: "its context" }, right: { icon: "layers", label: "The library", sub: "each component's meaning" },
    mid: { icon: "search", label: "What fits?", at: 602.3 }, link: { icon: "check", label: "The best fit", at: 604.4, slide: true } });
  // says: "يختار مجموعة الـ motion graphics اللي تنفع ... او يحط الاحسن منهم" → shows: (lf-chips)
  chips("c-fit", 608.6, 617.2, [{ icon: "sparkles", label: "The graphics that fit", at: 610.8 }, { icon: "star", label: "The best of them", at: 615.7 }]);
  // says: "بتوفر عليك الجزء اليدوي" → shows: keyline
  key("k-manual", 617.4, 623.4, "It saves you *the manual part*");
  SCR(623.6, 636.4);
  // says: "هيقدر يعمل planning و direction للفيديو كله لوحده" → shows: keyline over the studio
  keyS("k-plans", 624.0, 630.0, "It plans and directs *the whole video*");
  // says: "المعنى بتاع الفيديو بالتناسب مع المعنى بتاع components" → shows: keyline
  keyS("k-match", 630.2, 636.2, "Video meaning ↔ *component meaning*");
  // says: "الـ real لازم تبقى crowded او مزدحمة دايما" → shows: keyline (camera)
  key("k-crowded", 637.0, 643.8, "A reel must always be *crowded*");
  // says: "تجذب الانتباه او الـ retention" → shows: (lf-chips)
  chips("c-ret", 644.0, 649.4, [{ icon: "eye", label: "Grabs attention", at: 644.8 }, { icon: "trending-up", label: "Retention", at: 647.7 }]);
  // says: "بعض الثواني ... بتبقى شبه فاضية" → shows: keyline
  key("k-empty", 649.6, 656.8, "Some seconds were *almost empty*");
  // says: "اضفت ... ازاي يقدر يقسم الـ real لكذا جزء" → shows: keyline
  key("k-parts", 657.0, 662.2, "So it learned to *split the reel into parts*");
  // says: "كل جزء ... بيرول او صورة او لوجو او caption" → shows: the four, on their words (lf-cards)
  S("cards-part", 662.4, 672.4, "cards", { title: "Every part of the reel *has something*", cards: [{ icon: "video", label: "B-roll", at: 667.0 }, { icon: "image", label: "A photo", at: 667.8 },
    { icon: "logo:claude", label: "A logo", at: 668.7 }, { icon: "captions", label: "A caption", at: 669.7 }], h: 420 });
  SCR(675.6, 692.8);
  // says: "كان فيه شوية اخطاء في الـ motion graphics" → shows: keyline over the studio
  keyS("k-mist", 676.0, 680.2, "Mistakes in *the motion graphics*");
  // says: "كوبي للثانية ... سكرينشوت للخطأ ... وتقوله" → shows: how to report it (lf-chips)
  chipsS("c-report", 680.4, 692.6, [{ icon: "copy", label: "Copy the second", at: 680.5 }, { icon: "image", label: "Screenshot it", at: 683.9 }, { icon: "message-square", label: "Describe the fix", at: 687.6 }]);
  // says: "مش بس في الـ real دي بل في كل الـ reals التانية ... وفي الـ process بتاعة الـ clipping" → shows: (lf-cards)
  S("cards-every", 693.0, 704.6, "cards", { title: "One fix, *everywhere*", cards: [{ icon: "smartphone", label: "This reel", at: 694.4 }, { icon: "layers", label: "Every other reel", at: 695.9 },
    { icon: "settings", label: "The clipping process", at: 701.4 }], h: 420 });
  // says: "الفيديوهات الجاية ما يحصلش فيها نفس المشكلة" → shows: keyline
  key("k-next", 704.8, 709.6, "Next videos: *not the same problem*");
  // says: "اي instruction اديها لـ Claude Code دايما تتخزن" → shows: keyline
  key("k-saved", 709.8, 716.4, "Every instruction to Claude Code is *saved*");
  // says: "يتعمل حسابها في اي process تانية ... ما يقعوش في نفس الخطأ تاني" → shows: (lf-chips, the last struck)
  chips("c-never", 716.6, 722.4, [{ icon: "refresh-cw", label: "Applied to every process", at: 717.6 }, { icon: "x", label: "The same mistake twice", at: 721.2, neg: true, strikeAt: 721.9 }]);
  SCR(722.4, 785.0);                                     // YouTube Studio, then the studio's Videos / Shorts / Overview pages
  // says: "لو دخلنا هنا في فيديو هنلاقي كل الـ reals موجودة هنا" → shows: keyline over the page
  keyS("k-yt", 723.0, 731.4, "All the reels, *right here*");
  // says: "يعمل لي title و description مناسب لليوتيوب shorts" → shows: (lf-chips)
  chipsS("c-post", 731.6, 740.4, [{ icon: "type", label: "A title", at: 734.9 }, { icon: "file-text", label: "A description", at: 736.4 }, { icon: "logo:youtube", label: "For YouTube Shorts", at: 738.8 }]);
  // says: "لو هتنزلها على انستجرام او تيك توك" → shows: keyline (no Instagram / TikTok logo in the library yet: words, no stand-in)
  keyS("k-other", 740.6, 747.6, "Posting on *Instagram or TikTok*?");
  // says: "title و description مناسب للمنصة" → shows: keyline
  keyS("k-plat", 747.8, 753.8, "A title and description *for each platform*");
  // says: "جنب كل video composition ... تعمل لها copy ... واعادة استخدام في اي reals" → shows: (lf-chips)
  chipsS("c-reuse", 754.0, 764.0, [{ icon: "layers", label: "Every composition", at: 755.3 }, { icon: "copy", label: "Copy it", at: 759.3 }, { icon: "repeat", label: "Reuse it in any reel", at: 760.9 }]);
  // says: "رفعت كل الاضافات دي ... على GitHub ... اعمل له pull" → shows: (lf-promo with the real command)
  O("p-pull", 764.2, 772.6, "promo", { logo: "logo:github", kicker: "Now on GitHub", title: "Hany Studio", link: { text: "git pull", at: 770.1 }, x: SX, y: 150, at: 764.4, until: 772.2 });
  // says: "هتلاقي الـ process بتاعت الـ clipping موجودة" → shows: keyline
  keyS("k-ready", 772.8, 777.8, "The clipping process is *ready for you*");
  // says: "لو اديته اي reference video ... او اي فيديو تاني ... هيعمل نفس الـ process" → shows: keyline
  keyS("k-any", 778.0, 784.8, "Any video you give it: *the same process*");
  // says: "تدي له reference ... analysis ... استخراج components ... الـ styles والالوان ... يطبقها على كل الـ reals" → shows: (lf-loop)
  S("loop-recipe", 785.0, 797.4, "loop", { title: "Give it *a reference*", steps: [{ icon: "film", label: "Reference", at: 785.4 }, { icon: "layers", label: "Components", at: 787.7 },
    { icon: "palette", label: "Your style", at: 792.3 }, { icon: "smartphone", label: "Every clip", at: 795.1 }], keep: true });
  // says: "not clipping, but video editing or reel editing in a complete way" → shows: keyline (camera)
  key("k-full-edit", 797.6, 804.6, "Not just clipping: *full video editing*");
  // says: "مش مجرد captions ... ميزة كويسة ... هعتمد عليه في الـ reals اللي هعملها على اليوتيوب" → shows: (lf-chips)
  chips("c-rely", 804.8, 814.2, [{ icon: "captions", label: "Just captions", at: 805.4, neg: true, strikeAt: 806.2 }, { icon: "thumbs-up", label: "A good feature", at: 807.6 }, { icon: "logo:youtube", label: "My next YouTube reels", at: 812.9 }]);
  // says: "اي تعديلات او تحسينات ... هعمل عليها فيديو" → shows: keyline
  key("k-update", 814.4, 820.6, "Every update gets *its own video*");
  // says: "وهشرح تعمل ايه بالظبط وازاي تقدر تعدل عليها" → shows: (lf-chips)
  chips("c-explain", 820.8, 824.8, [{ icon: "list-checks", label: "What it does", at: 822.0 }, { icon: "square-pen", label: "How to change it", at: 823.2 }]);
  // says: "لو عندك افكار ... تكتبها في الـ comments" → shows: keyline
  key("k-comments", 825.0, 827.8, "Ideas for the project? *Write them in the comments*");
  // says: "اشتركوا" (829.5) → shows: the subscribe card over the camera, the REAL channel, the click on the word
  O("subscribe", 827.9, D, "subscribe", { channel: "Mohamad Hany", line: "@Therealhany", avatar: "assets/images/channel-avatar.png", x: 120, y: 760, at: 828.0, clickAt: 829.5, likeAt: 830.1 });
  sfx.push({ file: "mouse-click", at: 829.5, track: 11, volume: 0.4 }, { file: "mouse-click", at: 830.1, track: 11, volume: 0.4 });

  return K.done({ D,
    presenter: { speaker: { src: "assets/broll/speaker.mp4", face: { x: 965, y: 360 } }, screen: { src: "assets/broll/screen.mp4" } },
    sound: { voice: true },                                // no music bed (the user, 2026-11-29 and 2026-12-02)
    theme: h.hanyTheme,                                   // the Hany Studio palette and the reels' font (Malinton)
    notes: ["Images: Unsplash License (sources in BRIEF.md). Logos: library/logos/README.md. Sounds: library/sfx/sfx-map.md.",
      "Reels shown: renders of video-projects/hany-studio-explainer--c01…c10 (this feature's own output)."] });
};
