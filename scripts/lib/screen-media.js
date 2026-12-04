// Screen media for screen-panel cards, placed on the MAIN timeline (never inside a sub-composition).
//
// Why: HyperFrames 0.7.x reads data-start of a <video> nested in a sub-composition differently in preview/snapshot
// (absolute, from the start of the reel) and in render (relative to the sub-composition). No value is right in both,
// so a nested video is always wrong somewhere: it rendered black or with 0 frames in apinex-reel. Top-level media use
// absolute times in both (verified with a time-stamped test clip, video-projects/_vtest, 2026-11-20).
//
// screenMedia(o) returns { html, js }:
//   html -> paste inside the main composition root, BEFORE the panel layers (it sits under the panel frame)
//   js   -> paste inside the main timeline script (uses `tl`)
// o = { id, start, dur, src, kind: "video"|"image", mediaStart, top, h, srcSize: { w, h }, focus: [{ t, x, y, w, dur, ease }],
//       entrance: "corner"|"bar"|"none", track, left, w, bar }   (times in focus are seconds inside the panel, like in screen-panel)
// The geometry and camera math are identical to library/components/screen-panel.html (card left 91, 898 wide, border 5, toolbar 67,
// measured on every browser card of references/short-1),
// so highlight boxes drawn by the panel line up with the media. A card can be narrower and drop its browser toolbar
// (left, w, bar: false): a vertical reel shown whole in a 9:16 window, never inside a wide card with black sides (the user,
// 2026-12-02; reel helper R.reelCard()).
const CARD = { left: 91, w: 898, border: 5, bar: 67 };
const geo = (o) => ({ left: o.left ?? CARD.left, w: o.w ?? CARD.w, border: CARD.border, bar: o.bar === false ? 0 : CARD.bar });

function camFor(o) {
  const G = geo(o);
  const viewW = G.w - 2 * G.border, viewH = o.h - 2 * G.border - G.bar, src = o.srcSize || { w: 1280, h: 944 };
  return function (f) {
    const s = viewW / f.w;
    return { scale: +s.toFixed(5), x: +(-f.x * s).toFixed(2), y: +(-Math.min(f.y, Math.max(0, src.h - viewH / s)) * s).toFixed(2) };
  };
}

function screenMedia(o) {
  const G = geo(o);
  const viewL = G.left + G.border, viewT = o.top + G.border + G.bar;
  const viewW = G.w - 2 * G.border, viewH = o.h - 2 * G.border - G.bar;
  const src = o.srcSize || { w: 1280, h: 944 };
  const id = "sm-" + o.id;
  const r2 = (n) => Math.round(n * 1000) / 1000;
  // entrance anchor = the card's anchor (top-left for corner, centre for bar) in the clip's own coordinates
  const origin = o.entrance === "bar" ? `${G.left + G.w / 2 - viewL}px ${o.top + o.h / 2 - viewT}px` : `${G.left - viewL}px ${o.top - viewT}px`;
  const media = o.kind === "image"
    ? `<img id="${id}-m" class="sm-media" src="${o.src}" />`
    : `<video id="${id}-m" class="sm-media" src="${o.src}" muted playsinline data-start="${o.start}" data-duration="${o.dur}" data-media-start="${o.mediaStart || 0}" data-track-index="${o.track || 4}"></video>`;
  const html =
    `      <div id="${id}" class="sm-clip" data-screen-media="${o.id}" data-rect="${viewL},${viewT},${viewW},${viewH}" ` +
    `style="position:absolute;left:${viewL}px;top:${viewT}px;width:${viewW}px;height:${viewH}px;overflow:hidden;background:#111;opacity:0;transform-origin:${origin};">` +
    `<div class="sm-stage" style="position:absolute;left:0;top:0;width:${src.w}px;height:${src.h}px;transform-origin:0 0;">` +
    media.replace('class="sm-media"', 'class="sm-media" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;"') +
    `</div></div>`;
  const cam = camFor(o);
  const q = (s) => JSON.stringify("#" + id + s);
  const lines = [];
  // on/off with opacity, not visibility: the HyperFrames preview runtime forces visibility:visible on these clips (they hold
  // timed media), so with visibility every recording stacked over the others in preview (black cards); the renderer and the
  // preview both honour opacity. Same cut as before (the card around it makes the entrance).
  lines.push(`tl.set(${q("")}, { opacity: 0 }, 0); tl.set(${q("")}, { opacity: 1 }, ${o.start}); tl.set(${q("")}, { opacity: 0 }, ${r2(o.start + o.dur)});`);
  // entrance: same tween as the panel card; origin = card top-left (corner) or card centre (bar), in the clip's own coordinates
  // (the anchor is set in CSS on the clip: a transformOrigin inside the tween was ignored in the snapshot test)
  if (o.entrance === "corner" || !o.entrance) {
    lines.push(`tl.fromTo(${q("")}, { scale: 0.62 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, ${o.start});`);
  } else if (o.entrance === "bar") {
    lines.push(`tl.fromTo(${q("")}, { scaleX: 0.08 }, { scaleX: 1, duration: 0.25, ease: "power3.out", immediateRender: false }, ${o.start});`);
  }
  const f0 = o.focus[0];
  lines.push(`tl.set(${q(" .sm-stage")}, ${JSON.stringify(cam(f0))}, ${o.start});`);
  // camera moves: the reference curve (HFMotion.camera, library/motion.js), no blur; f.ease only overrides the curve
  for (let i = 1; i < o.focus.length; i++) {
    const f = o.focus[i], at = r2(o.start + f.t);
    if (!f.dur) lines.push(`tl.set(${q(" .sm-stage")}, ${JSON.stringify(cam(f))}, ${at});`);
    else lines.push(`HFMotion.camera(tl, document.querySelector(${q(" .sm-stage")}), ${JSON.stringify(cam(o.focus[i - 1]))}, ${JSON.stringify(cam(f))}, ${f.dur}, ${at}` +
      `${f.ease ? ", { ease: " + JSON.stringify(f.ease) + " }" : ""});`);
  }
  return { html, js: lines.map((l) => "          " + l).join("\n") };
}

// A full-frame (or any rectangle) recording for long-form videos: the reference shows a web page filling the frame with the
// speaker's window over it (references/longform-1 216, 259, 261 s). o = { id, start, dur, src, mediaStart, frame: { x, y, w, h },
// srcSize: { w, h }, scroll: [{ t, y, dur }] (page px, seconds inside the clip), track }. It fades in and out (0.4 s, ease-out:
// the motion rule, never a pop) and is placed in index.html right above the long-form backdrop, under the character window.
// o.radius (px): rounded corners + a soft shadow; o.border: the accent hairline of the presenter windows; o.rise: it rises
// 24 px while it fades in (house rise-in). Used for a wall of reels (K.reels) in long-form videos (2026-12-02).
function fullMedia(o) {
  const f = o.frame || { x: 0, y: 0, w: 1920, h: 1080 }, src = o.srcSize || { w: 1280, h: 944 };
  const deco = (o.radius ? `border-radius:${o.radius}px;box-shadow:0 18px 50px rgba(0,0,0,.55);` : "");
  const s = Math.max(f.w / src.w, f.h / src.h), id = "sm-" + o.id, r2 = (n) => Math.round(n * 1000) / 1000, q = (x) => JSON.stringify("#" + id + x);
  const html =
    `      <div id="${id}" class="sm-clip" data-screen-media="${o.id}" data-rect="${f.x},${f.y},${f.w},${f.h}" ` +
    `style="position:absolute;left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;overflow:hidden;background:#111;opacity:0;${deco}">` +
    `<div class="sm-stage" style="position:absolute;left:0;top:0;width:${src.w}px;height:${src.h}px;transform-origin:0 0;transform:scale(${r2(s)});">` +
    `<video id="${id}-m" class="sm-media" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:fill;" src="${o.src}" muted playsinline data-start="${o.start}" data-duration="${o.dur}" data-media-start="${o.mediaStart || 0}" data-track-index="${o.track || 2}"></video>` +
    `</div>` + (o.border ? `<div style="position:absolute;inset:0;border:3px solid var(--lf-accent, #6b6bff);border-radius:inherit;pointer-events:none;"></div>` : "") + `</div>`;
  const end = r2(o.start + o.dur), fd = Math.min(0.4, o.dur / 3);
  const lines = [
    `tl.set(${q("")}, { opacity: 0 }, 0);`,   // opacity only: see screenMedia (the preview runtime forces visibility)
    `tl.fromTo(${q("")}, { opacity: 0 }, { opacity: 1, duration: ${r2(fd)}, ease: "power2.out", immediateRender: false }, ${o.start});`,
    `tl.to(${q("")}, { opacity: 0, duration: ${r2(fd)}, ease: "power2.out" }, ${r2(end - fd)});`,
  ];
  if (o.rise) lines.push(`tl.fromTo(${q("")}, { y: 24 }, { y: 0, duration: 0.5, ease: "power3.out", immediateRender: false }, ${o.start});`);
  for (const sc of o.scroll || []) lines.push(`tl.to(${q(" .sm-stage")}, { y: ${r2(-sc.y * s)}, duration: ${sc.dur || 0.8}, ease: "power3.out" }, ${r2(o.start + sc.t)});`);
  return { html, js: lines.map((l) => "          " + l).join("\n") };
}

// Write all blocks into index.html between the markers (added if missing). Returns the new html.
function writeScreenMedia(indexHtml, blocks) {
  let idx = indexHtml;
  const H0 = "<!-- SCREEN-MEDIA-START -->", H1 = "<!-- SCREEN-MEDIA-END -->", J0 = "// SCREEN-MEDIA-START", J1 = "// SCREEN-MEDIA-END";
  // Order matters: ABOVE the cover-panel (it paints the green background over the whole frame, media under it is invisible)
  // and BELOW the panel frames. The block is always re-placed right after the cover-panel layer (or at LAYERS-START).
  // Without a cover-panel the existing markers (template: after <!-- SOURCE-VIDEO -->) stay where they are.
  // long-form: right after the backdrop layer (under the character window and the scenes)
  const cp = idx.match(/<div id="cover-panel"[^>]*><\/div>/) || idx.match(/<div id="lf-backdrop"[^>]*><\/div>/);
  if (cp || !idx.includes(H0)) {
    idx = idx.replace(/\s*<!-- SCREEN-MEDIA-START -->[\s\S]*?<!-- SCREEN-MEDIA-END -->/, "");
    let at;
    const anchors = ["<!-- LAYERS-START -->", "<!-- SOURCE-VIDEO -->"];
    if (cp) at = idx.indexOf(cp[0]) + cp[0].length;
    else {
      const a = anchors.find((x) => idx.includes(x));
      if (!a) throw new Error("index.html has no cover-panel layer and no <!-- LAYERS-START --> / <!-- SOURCE-VIDEO --> marker");
      at = idx.indexOf(a) + a.length;
    }
    idx = idx.slice(0, at) + "\n\n      " + H0 + "\n      " + H1 + idx.slice(at);
  }
  if (!idx.includes(J0)) {
    const at = idx.indexOf("tl.set({}, {},");
    if (at < 0) throw new Error("main timeline end (tl.set({}, {}, D)) not found");
    idx = idx.slice(0, at) + J0 + "\n          " + J1 + "\n          " + idx.slice(at);
  }
  idx = idx.replace(/<!-- SCREEN-MEDIA-START -->[\s\S]*?<!-- SCREEN-MEDIA-END -->/, () => H0 + "\n" + blocks.map((b) => b.html).join("\n") + "\n      " + H1);
  idx = idx.replace(/\/\/ SCREEN-MEDIA-START[\s\S]*?\/\/ SCREEN-MEDIA-END/, () => J0 + "\n" + blocks.map((b) => b.js).join("\n") + "\n          " + J1);
  return idx;
}

module.exports = { screenMedia, fullMedia, writeScreenMedia, camFor, CARD };
