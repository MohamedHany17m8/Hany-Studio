// The context catalogue: every component in both libraries, described so a planner (and Claude) can choose it BY DEFAULT
// from what a sentence says — the user, 2026-12-01: "you must be able to choose the proper components that suit the context
// of the clip or the reel or the video; I don't have to tell you which one". Human-readable meanings and rules:
// library/GRAPHICS-GUIDE.md. Used by scripts/reel-plan.js (proposals per 2 s) and scripts/reel-audit.js (coverage).
//
// Fields: means (what it tells a muted viewer) · contexts (tags below) · triggers.en / triggers.ar (regexes on the words
// spoken; Arabic as whisper writes it) · slot: where it lives in a vertical reel (stage = the top area y 220-1000, strip = a
// row above or below the stage, face = only on the speaker, full = the whole frame, struct = structure) · role: stage (fills
// the top area), overlay (rides on the strip), text · needs: the data it must be given · reel: how to place a long-form
// component in the reel stage (fit) · weight: how strongly to prefer it when its context matches (1-3).
//
// Context tags: brand (a product / tool / company named) · number · percent · money · time · compare2 (two options) ·
// list (2-4 things named) · many (a long list, "and more") · steps (an ordered process) · flow (A becomes B through C) ·
// structure ("in this video", chapters) · term (a named concept) · takeaway (the point, a rule) · quote · document · prompt
// (what you type to the AI) · search · code · workflow · person · physical (a real-world object / place) · schedule ·
// link (a site, a URL, "link in the description") · click (an action on a page) · cta · negation (no, without, not needed) ·
// screen (the recording shows the thing: "here", "you see", a page being used) · motion (how something moves) · hook.
const STAGE_FIT = { scale: 0.62, x: -55, y: 330 };   // a 1920x1080 scene in the reel stage (y 330-1000)

module.exports = {
  stage: { top: 220, bottom: 1000 },   // the reel's stage (graphics / screen) above the captions (1037) and the speaker (1112+)
  brands: {   // spoken name (lowercase, Arabic as whisper writes it) → logo:<name>
    claude: ["claude", "كلود", "الكلود", "لود كود", "تجعلك", "cloud code"], codex: ["codex", "كودكس"], openai: ["openai", "chatgpt", "شاتج", "whisper", "ويسبر"],
    elevenlabs: ["eleven labs", "elevenlabs", "11 labs"], premierepro: ["premiere", "بريمير"], aftereffects: ["after effects"], davinci: ["davinci", "دافنشي"],
    ffmpeg: ["ffmpeg", "ffm big", "ffm"], youtube: ["youtube", "يوتيوب", "اليوتيوب", "ytdlb", "yt-dlp"], github: ["github", "جيت هوب", "جيتهاب"], playwright: ["playwright", "playwrite", "بلايرايت"],
    chrome: ["chrome", "كوروم", "كروم"], figma: ["figma"], react: ["react"], python: ["python"], nodejs: ["node"], antigravity: ["antigravity", "انتجرافيت"],
  },
  components: {
    // ---------------- reel components (library/components, 1080x1920) ----------------
    "title-typed": { means: "the claim of the video", contexts: ["hook"], slot: "strip", role: "text", weight: 3, needs: "≤ 6 words, line 2 = the key phrase", triggers: { en: [], ar: [] } },
    "screen-panel": { means: "look, here is the real thing on the screen", contexts: ["screen", "click", "link", "brand"], slot: "stage", role: "stage", weight: 3,
      needs: "the screen recording of the moment (assets/broll/screen.mp4) or an image; focus on the content; highlight boxes measured on a frame",
      triggers: { en: ["\\bhere\\b", "\\bpage\\b", "\\bopen\\b", "\\bclick\\b", "\\bsee\\b", "\\bui\\b", "\\bedit page\\b"], ar: ["هنا", "شايف", "شايفين", "البيج", "الصفحة", "تدخل", "ادخل", "تفتح", "خانة", "الـ ?ui", "واجهة", "الوجهة"] } },
    "list-highlight": { means: "these are the items, one by one", contexts: ["list", "many", "steps"], slot: "stage", role: "stage", weight: 2, needs: "2-6 named items, each on its word", triggers: { en: [], ar: [] } },
    "number-roll": { means: "this many", contexts: ["number"], slot: "stage", role: "stage", weight: 2, needs: "one quantity he says + its unit", triggers: { en: ["\\b\\d{2,}\\b", "million", "thousand"], ar: ["[0-9٠-٩]{2,}", "مليون", "الف", "ألف"] } },
    "price-cards": { means: "you pay this much — now you don't", contexts: ["money", "negation"], slot: "stage", role: "stage", weight: 2, needs: "real products and prices he says", triggers: { en: ["\\$", "price", "pay", "dollar"], ar: ["دولار", "تدفع", "فلوس", "سعر"] } },
    "badge": { means: "the headline fact about what is on screen", contexts: ["number"], slot: "strip", role: "overlay", weight: 1, needs: "a number + 2 words he says", triggers: { en: [], ar: [] } },
    "cursor-click": { means: "you do this action here", contexts: ["click"], slot: "stage", role: "overlay", weight: 2, needs: "a screen-panel under it", triggers: { en: ["click", "press", "copy", "sign in"], ar: ["تدوس", "اضغط", "كوبي", "تكوبي", "Copy"] } },
    "cta-box": { means: "the action to take now", contexts: ["cta"], slot: "strip", role: "text", weight: 3, needs: "the closing call (every clip ends on it)", triggers: { en: ["pinned", "comment", "description", "subscribe"], ar: ["الديسكريبشن", "كومنت", "اللينك"] } },
    "motion-curve": { means: "this is how the motion moves", contexts: ["motion"], slot: "stage", role: "stage", weight: 3, needs: "the motion's character he describes", triggers: { en: ["ease", "curve", "slower", "faster"], ar: ["كيرفت", "ابطأ", "أبطأ", "اسرع", "أسرع", "سريعة", "الموشن"] } },
    "captions": { means: "(structure)", contexts: [], slot: "struct", role: "struct", weight: 0, triggers: { en: [], ar: [] } },
    "cover-panel": { means: "(structure)", contexts: [], slot: "struct", role: "struct", weight: 0, triggers: { en: [], ar: [] } },
    // ---------------- long-form overlays (library/longform/components/overlays, 1920x1080) ----------------
    "lf-appicon": { means: "this tool", contexts: ["brand"], slot: "strip", role: "overlay", weight: 3, needs: "a brand logo (logo:<name>) and its name, on the word", triggers: { en: [], ar: [] } },
    "lf-chips": { means: "these few things (struck out when he rejects them)", contexts: ["list", "negation", "brand"], slot: "strip", role: "overlay", weight: 2, needs: "1-3 short labels (≤ 3 words), each on its word",
      triggers: { en: ["without", "\\bno\\b", "not", "\\bor\\b"], ar: ["من غير", "بدون", "مش لازم", "مش محتاج", "ما تضطرش", " او ", " أو ", "سواء", "Motion Graphics", "المونتاج", "خبرة"] } },
    "lf-keyline": { means: "the point", contexts: ["takeaway"], slot: "strip", role: "text", weight: 2, needs: "his punchline in ≤ 8 words", triggers: { en: ["the point", "the idea", "simply"], ar: ["الفكرة", "ببساطة", "كل اللي عليك", "يعني", "خلاص"] } },
    "lf-statchip": { means: "an aside number", contexts: ["number", "percent"], slot: "strip", role: "overlay", weight: 1, needs: "a value + a kicker", triggers: { en: [], ar: [] } },
    "lf-sidecard": { means: "the facts of this story", contexts: ["list"], slot: "stage", role: "stage", weight: 1, needs: "2-4 facts", reel: STAGE_FIT, triggers: { en: [], ar: [] } },
    "lf-photo": { means: "the real-world thing", contexts: ["physical"], slot: "stage", role: "stage", weight: 2, needs: "a real photo (assets/images), never over the screen card or the face",
      triggers: { en: ["camera", "light", "mic", "studio", "desk", "phone", "laptop"], ar: ["الكاميرا", "كاميرا", "اضاءة", "إضاءة", "مايك", "Setup", "الستاب", "تصور", "تتصور", "استوديو", "موبايل", "لابتوب"] } },
    "lf-callout": { means: "this part of the screen", contexts: ["screen", "click"], slot: "stage", role: "overlay", weight: 1, needs: "a full-frame recording", triggers: { en: [], ar: [] } },
    "lf-urlpill": { means: "this site / this link", contexts: ["link"], slot: "strip", role: "overlay", weight: 2, needs: "the address", triggers: { en: ["link", "http", "\\.com", "url", "site"], ar: ["لينك", "اللينك", "الرابط", "موقع", "ويب سايت", "ويبسايت", "Reference", "الرفرنس", "ريفرنس"] } },
    "lf-promo": { means: "the creator's own product / repo", contexts: ["link", "cta"], slot: "stage", role: "stage", weight: 2, needs: "logo, title, link", triggers: { en: ["github", "repo", "free", "open source"], ar: ["الربوزتري", "مفتوحة المصدر", "مجاني", "مجانية", "جيت هوب"] } },
    "lf-nametag": { means: "a person", contexts: ["person"], slot: "strip", role: "overlay", weight: 1, needs: "name, role, org", triggers: { en: [], ar: [] } },
    "lf-subscribe": { means: "subscribe (end)", contexts: ["cta"], slot: "stage", role: "stage", weight: 1, needs: "channel", triggers: { en: ["subscribe"], ar: ["اشترك", "اشتراك"] } },
    "lf-endbar": { means: "the end card", contexts: ["cta"], slot: "struct", role: "stage", weight: 0, triggers: { en: [], ar: [] } },
    // ---------------- long-form scenes (library/longform/components/scenes, 1920x1080) ----------------
    "lf-word": { means: "the name of the thing", contexts: ["term"], slot: "stage", role: "stage", weight: 2, needs: "the term", reel: STAGE_FIT, triggers: { en: ["called", "means"], ar: ["اسمه", "اسمها", "يعني ايه"] } },
    "lf-titlecard": { means: "meet X", contexts: ["term", "brand"], slot: "stage", role: "stage", weight: 2, needs: "kicker, title, one line", reel: STAGE_FIT, triggers: { en: [], ar: ["عندنا", "الأداة", "الاداة", "التول"] } },
    "lf-stat": { means: "this number matters", contexts: ["number", "percent", "time"], slot: "stage", role: "stage", weight: 3, needs: "the number + its label", reel: { scale: 0.8, x: -228, y: 300 },
      triggers: { en: ["\\b\\d+\\b", "seconds", "minutes", "percent", "%"], ar: ["[0-9٠-٩]+", "ثواني", "ثانية", "دقايق", "دقيقة", "ساعة", "السبع", "العشر", "الربع"] } },
    "lf-ring": { means: "a share of a whole", contexts: ["percent"], slot: "stage", role: "stage", weight: 2, needs: "the %", reel: STAGE_FIT, triggers: { en: ["%", "percent"], ar: ["%", "في المية", "نسبة"] } },
    "lf-pair": { means: "two numbers side by side", contexts: ["number", "compare2"], slot: "stage", role: "stage", weight: 2, needs: "two values", reel: STAGE_FIT, triggers: { en: ["\\bvs\\b", "versus"], ar: ["مقابل", "بدل"] } },
    "lf-bars": { means: "a few values / before-after", contexts: ["number", "compare2"], slot: "stage", role: "stage", weight: 2, needs: "2-4 values", reel: { scale: 0.75, x: -180, y: 300 }, triggers: { en: [], ar: [] } },
    "lf-hbars": { means: "a ranking", contexts: ["number", "list"], slot: "stage", role: "stage", weight: 1, needs: "ranked values", reel: STAGE_FIT, triggers: { en: ["top", "most", "rank"], ar: ["الأكتر", "اكتر", "ترتيب"] } },
    "lf-range": { means: "a band low → high", contexts: ["number", "money"], slot: "stage", role: "stage", weight: 1, needs: "low, high", reel: STAGE_FIT, triggers: { en: ["between", "from .* to"], ar: ["من .* ل", "ما بين"] } },
    "lf-cards": { means: "these options / members", contexts: ["list", "brand", "compare2"], slot: "stage", role: "stage", weight: 2, needs: "2-4 named options, each on its word", reel: { scale: 0.95, x: -370, y: 150 }, triggers: { en: [], ar: [] } },
    "lf-halves": { means: "one way or the other", contexts: ["compare2"], slot: "stage", role: "stage", weight: 3, needs: "two options", reel: { scale: 0.95, x: -368, y: 200 }, triggers: { en: ["\\bor\\b", "instead", "either"], ar: [" او ", " أو ", "ولا", "بدل", "يا اما", "إما"] } },
    "lf-venn": { means: "where two meet", contexts: ["compare2"], slot: "stage", role: "stage", weight: 1, needs: "two sets + the overlap", reel: STAGE_FIT, triggers: { en: ["both", "together"], ar: ["الاتنين", "مع بعض"] } },
    "lf-flow": { means: "A turns into B through C", contexts: ["flow", "steps"], slot: "stage", role: "stage", weight: 2, needs: "two actors and what passes", reel: { scale: 0.56, x: 0, y: 380 }, triggers: { en: ["turns into", "becomes", "builds"], ar: ["يبني", "بيبني", "يحول", "بيحول", "يطلع", "تدي له", "تديله"] } },
    "lf-loop": { means: "the process, step by step", contexts: ["steps"], slot: "stage", role: "stage", weight: 3, needs: "2-4 steps of ≤ 2 words", reel: { scale: 1.0, x: -420, y: 260 },
      triggers: { en: ["then", "first", "step", "after that"], ar: ["بعد كده", "وبعدين", "الأول", "اول حاجة", "الخطوة", "تبدأ", "بتبدأ"] } },
    "lf-roadmap": { means: "where we are on the path", contexts: ["steps", "structure"], slot: "stage", role: "stage", weight: 1, needs: "steps + the current one", reel: STAGE_FIT, triggers: { en: ["roadmap", "path"], ar: ["الطريق", "رود ماب"] } },
    "lf-list": { means: "what's coming", contexts: ["structure"], slot: "stage", role: "stage", weight: 1, needs: "items", reel: STAGE_FIT, triggers: { en: ["in this video"], ar: ["في الفيديو ده"] } },
    "lf-chapters": { means: "a new chapter", contexts: ["structure"], slot: "stage", role: "stage", weight: 0, needs: "chapters", reel: STAGE_FIT, triggers: { en: [], ar: [] } },
    "lf-doc": { means: "this file says", contexts: ["document"], slot: "stage", role: "stage", weight: 2, needs: "a file name + 2-3 labelled lines", reel: STAGE_FIT, triggers: { en: ["file", "json", "markdown", "readme", "script"], ar: ["ملف", "الملفات", "Script", "سكريبت", "readme"] } },
    "lf-quote": { means: "someone said / wrote this", contexts: ["quote"], slot: "stage", role: "stage", weight: 2, needs: "the words + source", reel: STAGE_FIT, triggers: { en: ["said", "says"], ar: ["قال", "بيقول"] } },
    "lf-prompt": { means: "you just ask the AI", contexts: ["prompt"], slot: "stage", role: "stage", weight: 3, needs: "the request in his words", reel: { scale: 0.74, x: -170, y: 330 },
      triggers: { en: ["tell it", "ask", "prompt", "type"], ar: ["تقول له", "تقوله", "تقول لـ", "تكلمه", "تكلموا", "تتكلم", "اكتب", "تكتب", "انستراكشن", "Instructions"] } },
    "lf-search": { means: "searching for", contexts: ["search"], slot: "stage", role: "stage", weight: 1, needs: "query + results", reel: STAGE_FIT, triggers: { en: ["search", "google"], ar: ["تدور", "بحث"] } },
    "lf-terminal": { means: "a command / code", contexts: ["code"], slot: "stage", role: "stage", weight: 2, needs: "command + code", reel: STAGE_FIT, triggers: { en: ["code", "command", "terminal", "html", "npm", "git pull"], ar: ["كود", "سطر كود", "تيرمينال", "html"] } },
    "lf-workflow": { means: "an automation", contexts: ["workflow"], slot: "stage", role: "stage", weight: 1, needs: "nodes", reel: STAGE_FIT, triggers: { en: ["automation", "workflow", "agent"], ar: ["اتوميشن", "أوتوميشن"] } },
    "lf-week": { means: "a schedule", contexts: ["schedule"], slot: "stage", role: "stage", weight: 1, needs: "days", reel: STAGE_FIT, triggers: { en: ["monday", "week", "day"], ar: ["الأسبوع", "يوم"] } },
    "lf-sp-headline": { means: "(sponsor only)", contexts: [], slot: "struct", role: "stage", weight: 0, triggers: { en: [], ar: [] } },
    "lf-sp-lockup": { means: "(sponsor only)", contexts: [], slot: "struct", role: "stage", weight: 0, triggers: { en: [], ar: [] } },
    "lf-sp-price": { means: "(sponsor only)", contexts: [], slot: "struct", role: "stage", weight: 0, triggers: { en: [], ar: [] } },
    "lf-sp-bars": { means: "(sponsor only)", contexts: [], slot: "struct", role: "stage", weight: 0, triggers: { en: [], ar: [] } },
    "lf-backdrop": { means: "(structure)", contexts: [], slot: "struct", role: "struct", weight: 0, triggers: { en: [], ar: [] } },
    "pixel-character": { means: "the pixel presenter", contexts: [], slot: "struct", role: "struct", weight: 0, triggers: { en: [], ar: [] } },
  },
};
