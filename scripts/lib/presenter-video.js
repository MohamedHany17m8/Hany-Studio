// Long-form with a CAMERA presenter (the user's own talking-head recording) instead of the pixel character, plus an optional
// full-frame screen recording of the same take (both recorded in one continuous take, in sync). Used by h.longform when
// beats.js passes `presenter: { speaker, screen }` (scripts/lib/longform.js).
//
// Both videos go on the MAIN timeline (never inside a component: nested video renders black, CLAUDE.md), so this writes the
// same { html, js } blocks as scripts/lib/screen-media.js.
//
// The user's rules (2026-11-29, hany-studio-explainer review):
//   - the camera window is NEVER resized or zoomed as a transition: a change of place (full <-> window) fades the window
//     out, moves it while it is invisible and fades it back in; a full-screen graphic just fades over (both videos fade
//     under it, nothing scales);
//   - the screen recording is shown WHOLE (the Claude Code app on the left included): no zoom, no pan;
//   - the camera window sits on the LEFT, above Claude Code's prompt box (the right side holds Hany Studio's navigation);
//   - camera punch-ins (full mode only) are soft: +8 % over 1.2 s, ease-out, no slow creep;
//   - no zoom-out to a small centred window at the end.
// The side layout (the user, 2026-12-02, clipping-enhanced-studio: "I don't want it to be an overlay"): the screen recording,
// whole, scaled down into a rounded card on the right (78 % of the width), and the camera as a tall 9:16 window in the free
// space on the left, "like a vertical reel", over the moving cutting mat (lf-backdrop THEMES "mat", added by h.longform).
// Nothing covers the screen card. The window and the card fade in rising (house rise-in, ease-out); nothing scales.
//
// presenterBlocks(p) -> [{ html, js }]
//   p.speaker = { src, mediaStart, face: { x, y } (source px: punch-ins zoom about it), crop: { x, y, w, h } (source px shown
//               in the window; 16:9 like the window), crops: { side: { x, y, w, h } } (the tall window's crop; default: the
//               whole height, 9:16, centred on face.x) }
//   p.screen  = { src, mediaStart }  the screen recording, full frame
//   p.frames  = [{ t, mode }]  full (camera fills the frame) | pip (screen + camera window) | side (screen card + tall camera
//               window beside it) | screen (screen only) | hide
//               (a full-screen scene: both fade out, nothing moves)
//   p.shots   = [{ t, zoom, dur, ease }]  punch-ins on the camera (1 = base)
//   p.D       = clip length (s)
const W = 1920, H = 1080;
// where the camera sits. pip: above Claude Code's prompt box (screen recording 2026-11-29: box x 40-480, y 862-970)
// side: a 9:16 window (320x570) centred in the free column left of the screen card (36 px margins, 30 px gap)
const RECT = { full: { x: 0, y: 0, w: W, h: H, r: 0, b: 0 }, pip: { x: 40, y: 604, w: 440, h: 248, r: 18, b: 1 }, side: { x: 36, y: 255, w: 320, h: 570, r: 22, b: 1 } };
// where the screen recording sits: the whole frame, or (side) the whole recording scaled into a card: 1498x842 at x 386 y 119
const SRECT = { full: { x: 0, y: 0, s: 1, r: 0, b: 0 }, side: { x: 386, y: 119, s: 0.78, r: 18, b: 1 } };
const SHOW = { full: { cam: 1, scr: 0, rect: "full" }, pip: { cam: 1, scr: 1, rect: "pip", srect: "full" }, side: { cam: 1, scr: 1, rect: "side", srect: "side" },
  screen: { cam: 0, scr: 1, rect: "pip", srect: "full" }, hide: { cam: 0, scr: 0, rect: null } };
const RISE = 24;   // side: the window and the card rise this many px while they fade in (0.5 s, power3.out)
const FADE_OUT = 0.25, FADE_IN = 0.35;
const r3 = (n) => Math.round(n * 1000) / 1000;

function presenterBlocks(p) {
  const sp = p.speaker, sc = p.screen, D = p.D;
  const crop = sp.crop || { x: 560, y: 70, w: 960, h: 540 };
  const face = sp.face || { x: 960, y: 330 };
  // the tall window's crop: the camera's whole height, 9:16, centred on the face (or the measured crops.side)
  const tall = (() => { const R = RECT.side, w = Math.round(H * R.w / R.h); return { x: Math.round(Math.min(W - w, Math.max(0, face.x - w / 2))), y: 0, w, h: H }; })();
  const cropFor = (rect) => (sp.crops && sp.crops[rect]) || (rect === "side" ? tall : crop);
  const frames = (p.frames && p.frames.length ? p.frames : [{ t: 0, mode: "full" }]).map((f) => (SHOW[f.mode] ? f : Object.assign({}, f, { mode: "full" })));
  const blocks = [];
  if (sc) {
    blocks.push({
      html: `      <div id="pv-screen" data-screen-media="pv-screen" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;background:#0b0d12;opacity:0;transform-origin:0 0;box-shadow:0 18px 50px rgba(0,0,0,.55);">` +
        `<video id="pv-screen-m" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;" src="${sc.src}" muted playsinline data-start="0" data-duration="${D}" data-media-start="${sc.mediaStart || 0}" data-track-index="2"></video>` +
        `<div id="pv-screen-b" style="position:absolute;inset:0;border:3px solid var(--lf-accent, #6b6bff);border-radius:inherit;opacity:0;pointer-events:none;"></div>` +
        `</div>`,
      js: "",
    });
  }
  // the window: a box at a fixed place (set while invisible), the camera picture cropped into it, the punch-in layer inside
  const geo = (rect) => {
    const R = RECT[rect], full = rect === "full", crop = cropFor(rect);
    const s = full ? 1 : Math.max(R.w / crop.w, R.h / crop.h);
    const x = full ? 0 : -(crop.x + crop.w / 2) * s + R.w / 2, y = full ? 0 : -(crop.y + crop.h / 2) * s + R.h / 2;
    return { win: { left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.r }, crop: { x: r3(x), y: r3(y), scale: r3(s) }, border: R.b };
  };
  const g0 = geo(SHOW[frames[0].mode].rect || "full");
  blocks.push({
    html: `      <div id="pv-win" style="position:absolute;left:${g0.win.left}px;top:${g0.win.top}px;width:${g0.win.width}px;height:${g0.win.height}px;border-radius:${g0.win.borderRadius}px;overflow:hidden;opacity:0;box-shadow:0 14px 40px rgba(0,0,0,.55);">` +
      `<div id="pv-crop" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;">` +
      `<div id="pv-zoom" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:${face.x}px ${face.y}px;will-change:transform;backface-visibility:hidden;">` +
      `<video id="pv-speaker-m" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;" src="${sp.src}" muted playsinline data-start="0" data-duration="${D}" data-media-start="${sp.mediaStart || 0}" data-track-index="3"></video>` +
      `</div></div><div id="pv-border" style="position:absolute;inset:0;border:3px solid var(--lf-accent, #6b6bff);border-radius:inherit;opacity:${g0.border};pointer-events:none;"></div></div>`,
    js: "",
  });
  // ---------- the state changes as explicit tweens (computed here, so the page only plays them) ----------
  const L = [];
  const q = (s) => JSON.stringify(s);
  const setAt = (sel, v, t) => L.push(`tl.set(${q(sel)}, ${q(v)}, ${r3(t)});   // motion-ok: changed while invisible`);
  const fade = (sel, a, b, d, t) => L.push(`tl.fromTo(${q(sel)}, { opacity: ${a} }, { opacity: ${b}, duration: ${d}, ease: "power2.out", immediateRender: false }, ${r3(t)});`);
  const rise = (sel, y, t) => L.push(`tl.fromTo(${q(sel)}, { y: ${y + RISE} }, { y: ${y}, duration: 0.5, ease: "power3.out", immediateRender: false }, ${r3(t)});`);
  let cam = 0, scr = 0, rect = SHOW[frames[0].mode].rect || "full", srect = SHOW[frames[0].mode].srect || "full";
  const place = (t, r) => { const g = geo(r); setAt("#pv-win", g.win, t); setAt("#pv-crop", g.crop, t); setAt("#pv-border", { opacity: g.border }, t); rect = r; };
  // the screen card: the whole recording at one scale (never zoomed or panned), set while it is invisible
  const placeScr = (t, r) => { if (!sc) return; const G = SRECT[r]; setAt("#pv-screen", { x: G.x, y: G.y, scale: G.s, borderRadius: r3(G.r / G.s) + "px" }, t); setAt("#pv-screen-b", { opacity: G.b, borderWidth: r3(3 / G.s) + "px" }, t); srect = r; };
  setAt("#pv-win", { opacity: 0 }, 0); setAt("#pv-screen", { opacity: 0 }, 0);
  place(0, rect); placeScr(0, srect);
  frames.forEach((f, i) => {
    const S = SHOW[f.mode], t = f.t;
    if (i === 0) {
      if (S.cam) { setAt("#pv-win", { opacity: 1 }, 0); cam = 1; }
      if (S.scr) { setAt("#pv-screen", { opacity: 1 }, 0); scr = 1; }
      return;
    }
    const R = S.rect || rect, SR = S.srect || srect;   // a scene (hide) keeps the window and the card where they are
    let camIn = t, scrIn = t;
    if (R !== rect) {                                // a new place: out, move while invisible, in
      if (cam) { fade("#pv-win", 1, 0, FADE_OUT, t); cam = 0; place(t + FADE_OUT, R); camIn = t + FADE_OUT; }
      else place(t, R);
    }
    if (SR !== srect) {                              // the card changes place the same way
      if (scr) { fade("#pv-screen", 1, 0, FADE_OUT, t); scr = 0; placeScr(t + FADE_OUT, SR); scrIn = t + FADE_OUT; }
      else placeScr(t, SR);
    }
    if (S.cam && !cam) { fade("#pv-win", 0, 1, FADE_IN, camIn); if (R === "side") rise("#pv-win", 0, camIn); cam = 1; }
    else if (!S.cam && cam) { fade("#pv-win", 1, 0, FADE_OUT, t); cam = 0; }
    if (S.scr && !scr) { fade("#pv-screen", 0, 1, FADE_IN, scrIn); if (SR === "side") rise("#pv-screen", SRECT.side.y, scrIn); scr = 1; }
    else if (!S.scr && scr) { const ft = f.mode === "full" ? camIn + FADE_IN : t; fade("#pv-screen", 1, 0, FADE_OUT, ft); scr = 0; }
  });
  // for reel:verify: where each video is on screen
  L.push(`window.__pv = ${q({ frames, rect: RECT, srect: SRECT, show: SHOW, D })};`);
  // punch-ins (eased, about the face); a move that starts while the last one runs picks up from where it is
  const shots = [{ t: 0, zoom: 1, dur: 0.01 }].concat(p.shots || []);
  // the zoom layer stays on the GPU with sub-pixel positions (will-change + force3D). Without it the live preview snapped the
  // scaled camera to whole pixels each frame and the picture stepped back and forth during a zoom (measured 2026-11-29 in a
  // recording of the Studio preview; the render was smooth either way).
  // + a 0.01 deg rotation (invisible): an axis-aligned layer is still rounded to whole pixels while the zoom's slow end moves
  // less than a pixel per frame (the picture stepped back and forth); a rotated layer is not rounded. Measured in recordings
  // of the Studio preview: 2 backward steps per zoom without it, 0 with it.
  L.push(`gsap.set("#pv-zoom", { scale: 1, rotation: 0.01, force3D: true });`);
  let prev = { a: 1, b: 1, t: 0, d: 0.01, e: "power2.out" };
  for (let i = 1; i < shots.length; i++) {
    const r = shots[i], d = r.dur || 1.2, E = r.ease || "power2.out";
    const k = Math.min(1, Math.max(0, (r.t - prev.t) / prev.d));
    // where the last move is at r.t (power2.out: 1 - (1-k)^2); exact enough for the start value of the next move
    const at = prev.a + (prev.b - prev.a) * (1 - Math.pow(1 - k, 2));
    L.push(`tl.fromTo("#pv-zoom", { scale: ${r3(at)} }, { scale: ${r.zoom || 1}, duration: ${d}, ease: ${q(E)}, force3D: true, immediateRender: false }, ${r3(r.t)});`);
    prev = { a: at, b: r.zoom || 1, t: r.t, d, e: E };
  }
  blocks.push({ html: "", js: L.map((l) => "          " + l).join("\n") });
  return blocks;
}

// Rows for a part build: rows before `from` collapse into one row at t = 0 (the state at the window start), the rest shift.
function shiftRows(rows, from, keepFirst = true) {
  if (!rows) return rows;
  const before = rows.filter((r) => r.t <= from), after = rows.filter((r) => r.t > from);
  const out = [];
  if (keepFirst && before.length) out.push(Object.assign({}, before[before.length - 1], { t: 0, dur: 0.01 }));
  for (const r of after) out.push(Object.assign({}, r, { t: r3(r.t - from) }));
  return out;
}

module.exports = { presenterBlocks, shiftRows, RECT, SRECT };
