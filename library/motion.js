/* HyperFrames motion standard for this kit — loaded by every reel (scripts/build-reel.js copies it to assets/motion.js and adds
   <script src="assets/motion.js"> right after GSAP). Components read window.HFMotion, so the same easing, durations and
   "open from the centre" behaviour apply in every reel without repeating them per video.
   Every number here was measured frame by frame on references/short-1 (30 fps); see brand/style.md "Motion standard". */
(function () {
  // cubic-bezier(x1, y1, x2, y2) as a GSAP ease function (same curve as CSS cubic-bezier)
  function bezier(x1, y1, x2, y2) {
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0, hi = 1, u = x;
      for (let k = 0; k < 30; k++) { u = (lo + hi) / 2; const bx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u; if (bx < x) lo = u; else hi = u; }
      return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
    };
  }

  const ease = {
    camera: bezier(0.25, 0.8, 0.25, 1),  // camera moves: fast start, long soft landing (the user's rule, 2026-11-25: no slow starts)
    grow: bezier(0.4, 0.5, 0.2, 1),      // speaker window dragged out of its corner (0.6 s)
    out: "power2.out",                   // entrances, boxes opening, highlight moving between rows
  };
  const dur = {
    open: 0.2,       // highlight box opens from its centre
    move: 0.2,       // highlight box glides to the next row
    select: 0.33,    // iOS-style selection box opens (blue CTA); the title selection uses 0.4
    rise: 0.15,      // rows / cards / list items rise into place
    word: 0.1,       // caption word rises in
    camera: 0.45,    // default camera move
  };
  const rise = { row: 10, card: 12, word: 9, title: 16 };   // px each kind of element rises while it fades in

  /* openX: a box opens horizontally from its centre the way the reference does it — it is RESIZED, not stretched:
     o.fill (scaled) holds background + top/bottom border, o.counter is counter-scaled (its content is clipped, not squeezed),
     o.left / o.right (side borders, handles) are moved so they keep their size. Returns the draw function. */
  function openX(tl, o) {
    const S = { s: o.from == null ? 0.1 : o.from };
    const draw = function () {
      const s = Math.max(S.s, 0.001), d = (1 - s) * o.width() / 2;
      if (o.fill) gsap.set(o.fill, { scaleX: s });
      if (o.counter) gsap.set(o.counter, { scaleX: 1 / s });
      if (o.left) gsap.set(o.left, { x: d });
      if (o.right) gsap.set(o.right, { x: -d });
    };
    draw();
    tl.set(S, { s: S.s, onComplete: draw }, 0);
    tl.fromTo(S, { s: S.s }, { s: 1, duration: o.dur || dur.open, ease: o.ease || ease.out, onUpdate: draw, immediateRender: false }, o.at);
    return draw;
  }

  /* riseIn: hidden until `at`, then fades in from `ghost` while rising `y` px (reference: rows, cards, words). */
  function riseIn(tl, el, at, o) {
    o = o || {};
    const y = o.y == null ? rise.row : o.y;
    gsap.set(el, { opacity: 0, y: y }); tl.set(el, { opacity: 0, y: y }, 0);
    tl.fromTo(el, { opacity: o.ghost == null ? 0.3 : o.ghost, y: y }, { opacity: 1, y: 0, duration: o.dur || dur.rise, ease: o.ease || ease.out, immediateRender: false }, at);
  }

  /* camera: move a stage from camera state a to b ({ x, y, scale }) with the reference curve. NO motion blur: the user tried it
     on apinex-reel and rejected it — keep the picture sharp, the curve alone carries the feel. o = { ease } */
  function camera(tl, el, a, b, d, at, o) {
    o = o || {};
    const E = typeof o.ease === "string" ? gsap.parseEase(o.ease) : (o.ease || ease.camera);
    tl.fromTo(el, a, Object.assign({ duration: d, ease: E, immediateRender: false }, b), at);
  }

  window.HFMotion = { bezier: bezier, ease: ease, dur: dur, rise: rise, openX: openX, riseIn: riseIn, camera: camera };
  if (window.gsap && gsap.registerEase) { gsap.registerEase("hf-camera", ease.camera); gsap.registerEase("hf-grow", ease.grow); }
})();
