#!/usr/bin/env node
// Record a clean screen capture of a web page (with a visible cursor) for use as B-roll in a screen-panel.
// Usage: npm run capture -- <name> <url> [--actions "wait:1;scroll:900:3;click:text=Sign up;wait:1"] [--duration 6]
//                                         [--width 1280] [--height 944] [--dark] [--headed] [--fps 30]
//        npm run capture -- --login <url>      opens a visible browser with the saved profile; sign in yourself, then close it
// Actions (separated by ;):  wait:<sec>  scroll:<px>:<sec>  click:<css or text=...>  hover:<css or text=...>  goto:<url>
// Output: captures/<name>.mp4 (30 fps, h264), captures/<name>.png (first frame), captures/<name>.json (source note).
// Nothing is typed into pages and no passwords are entered. Login sessions live in .capture-profile/ (git-ignored) only if you sign in yourself.
// Requires: Google Chrome (used through Playwright) and ffmpeg.
require("./lib/tools");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const has = (n) => args.includes("--" + n);
const valueFlags = ["actions", "duration", "width", "height", "fps"];
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && valueFlags.includes(args[i - 1].replace(/^--/, ""))));

const profileDir = path.join(root, ".capture-profile");
const W = Number(flag("width", 1280)), H = Number(flag("height", 944)), FPS = Number(flag("fps", 30));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// scroll and cursor glides use the kit's camera curve (library/motion.js ease.camera = cubic-bezier(0.15, 0.1, 0.1, 1),
// measured on references/short-1): brisk start, long soft landing. No motion blur anywhere (user rejected it).
const bezier = (x1, y1, x2, y2) => (x) => {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let lo = 0, hi = 1, u = x;
  for (let k = 0; k < 30; k++) { u = (lo + hi) / 2; const bx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u; if (bx < x) lo = u; else hi = u; }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
};
const ease = bezier(0.15, 0.1, 0.1, 1);

const CURSOR_JS = `(() => {
  if (window.__cur) return;
  const mk = () => {
    const d = document.createElement('div');
    d.id = '__cur'; d.style.cssText = 'position:fixed;left:0;top:0;width:34px;height:40px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);filter:drop-shadow(0 3px 5px rgba(0,0,0,.4))';
    d.innerHTML = '<svg width="34" height="40" viewBox="0 0 54 64"><path d="M4 2 L4 50 L16 39 L25 60 L34 56 L25 36 L42 36 Z" fill="#fff" stroke="#0b0f19" stroke-width="4" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(d); window.__cur = d;
    window.addEventListener('mousemove', e => { d.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; }, true);
  };
  if (document.documentElement) mk(); else document.addEventListener('DOMContentLoaded', mk);
})();`;

async function glide(page, from, to, ms = 700) {
  const steps = Math.max(8, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const e = ease(i / steps);
    await page.mouse.move(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    await sleep(ms / steps);
  }
}
const loc = (page, s) => (s.startsWith("text=") ? page.getByText(s.slice(5), { exact: false }).first() : page.locator(s).first());

(async () => {
  // ---- login mode: visible browser, user signs in, closes the window ----
  if (has("login")) {
    const url = pos[0];
    if (!url) { console.error("Usage: npm run capture -- --login <url>"); process.exit(1); }
    const ctx = await chromium.launchPersistentContext(profileDir, { channel: "chrome", headless: false, viewport: null });
    const page = ctx.pages()[0] || (await ctx.newPage());
    await page.goto(url).catch(() => {});
    console.log("Sign in yourself in the opened window, then CLOSE the window. The session is saved in .capture-profile/ (local only).");
    await new Promise((r) => ctx.on("close", r));
    return;
  }

  const [name, url] = pos;
  if (!name || !url || !/^[a-z0-9][a-z0-9-]*$/.test(name) || !/^https?:\/\//i.test(url)) {
    console.error('Usage: npm run capture -- <name-lowercase-dashes> <https://url> [--actions "wait:1;scroll:900:3"] [--duration 6] [--dark] [--headed]');
    process.exit(1);
  }
  const outDir = path.join(root, "captures");
  const tmp = path.join(outDir, "_tmp-" + name);
  fs.mkdirSync(tmp, { recursive: true });

  const ctx = await chromium.launchPersistentContext(profileDir, {
    channel: "chrome", headless: !has("headed"), viewport: { width: W, height: H }, deviceScaleFactor: 1,
    colorScheme: has("dark") ? "dark" : "light",
  });
  await ctx.addInitScript(CURSOR_JS);
  const page = ctx.pages()[0] || (await ctx.newPage());
  const t0 = Date.now();
  const note = { name, requestedUrl: url, capturedAt: new Date().toISOString(), viewport: `${W}x${H}`, actions: flag("actions", ""), colorScheme: has("dark") ? "dark" : "light" };
  let status = null;
  try {
    const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    status = resp ? resp.status() : null;
  } catch (e) {
    console.error("Could not open the page: " + String(e.message).split("\n")[0]);
    await ctx.close(); fs.rmSync(tmp, { recursive: true, force: true });
    process.exit(1);
  }
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" }).catch(() => {});
  await sleep(600);
  note.httpStatus = status; note.finalUrl = page.url(); note.title = await page.title().catch(() => "");
  if (/login|signin|sign-in|auth/i.test(new URL(page.url()).pathname) && !/login|signin|sign-in|auth/i.test(new URL(url).pathname)) note.warning = "redirected to a login page: this page needs an account";
  await page.screenshot({ path: path.join(outDir, name + ".png") });

  // Record via Chrome screencast frames (no extra downloads); encoded with ffmpeg below. Recording starts now (page is ready).
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async (ev) => {
    const file = path.join(tmp, "f" + String(frames.length).padStart(5, "0") + ".jpg");
    fs.writeFileSync(file, Buffer.from(ev.data, "base64"));
    frames.push({ file, t: ev.metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId: ev.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  await sleep(250);
  let cur = { x: Math.round(W * 0.82), y: Math.round(H * 0.88) };
  await page.mouse.move(cur.x, cur.y);
  const actions = flag("actions", "wait:1").split(";").map((s) => s.trim()).filter(Boolean);
  const actStart = Date.now();
  for (const a of actions) {
    const [cmd, ...rest] = a.split(":");
    const arg = rest.join(":");
    try {
      if (cmd === "wait") await sleep(Number(arg) * 1000);
      else if (cmd === "scroll") {
        const [px, sec] = arg.split(":").map(Number);
        const steps = Math.max(10, Math.round(sec * 60));
        let done = 0;
        await page.mouse.move(Math.round(W / 2), Math.round(H / 2));
        for (let i = 1; i <= steps; i++) {
          const target = px * ease(i / steps);
          await page.mouse.wheel(0, target - done); done = target;
          await sleep((sec * 1000) / steps);
        }
      } else if (cmd === "click" || cmd === "hover") {
        const el = loc(page, arg);
        await el.scrollIntoViewIfNeeded({ timeout: 4000 });
        const box = await el.boundingBox();
        if (!box) throw new Error("element not visible");
        const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        await glide(page, cur, to); cur = to;
        if (cmd === "click") { await sleep(150); await page.mouse.down(); await sleep(70); await page.mouse.up(); await page.waitForLoadState("domcontentloaded").catch(() => {}); }
      } else if (cmd === "goto") await page.goto(arg, { waitUntil: "domcontentloaded" });
      else console.warn("Unknown action skipped: " + a);
    } catch (e) {
      console.warn(`Action "${a}" failed: ${String(e.message).split("\n")[0]}`);
    }
  }
  const minDur = Number(flag("duration", 0));
  const spent = (Date.now() - actStart) / 1000;
  if (spent < minDur) await sleep((minDur - spent) * 1000);
  note.durationSeconds = Math.round(Math.max(spent, minDur) * 10) / 10;

  await sleep(150);
  await cdp.send("Page.stopScreencast").catch(() => {});
  const endT = Date.now() / 1000;
  await ctx.close();
  if (!frames.length) { console.error("No frames were recorded."); process.exit(1); }
  // concat list with real frame durations (screencast only emits frames when the page changes)
  const lines = [];
  frames.forEach((f, i) => {
    const next = i + 1 < frames.length ? frames[i + 1].t : f.t + Math.max(0.05, endT - frames[frames.length - 1].t);
    lines.push("file '" + f.file.split(path.sep).join("/") + "'", "duration " + Math.max(0.001, next - f.t).toFixed(4));
  });
  lines.push("file '" + frames[frames.length - 1].file.split(path.sep).join("/") + "'");
  const listFile = path.join(tmp, "list.txt");
  fs.writeFileSync(listFile, lines.join(String.fromCharCode(10)));
  const mp4 = path.join(outDir, name + ".mp4");
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", listFile, "-vf", `fps=${FPS},scale=${W}:${H}:flags=lanczos`, "-c:v", "libx264", "-crf", "12", "-preset", "slow", "-pix_fmt", "yuv420p", "-an", mp4], { encoding: "utf8" });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status !== 0) { console.error("ffmpeg failed: " + r.stderr); process.exit(1); }
  fs.writeFileSync(path.join(outDir, name + ".json"), JSON.stringify(note, null, 2) + "\n");
  console.log(`Captured ${name}: ${note.durationSeconds}s, ${W}x${H}, HTTP ${status}${note.warning ? "  WARNING: " + note.warning : ""}`);
  console.log(`  ${mp4}`);
})().catch((e) => { console.error(e); process.exit(1); });
