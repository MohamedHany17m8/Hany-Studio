/* Long-form kit — motion. Inlined by reel:build (marker INLINE:library/longform/kit/motion.js).
   The long-form layer on top of the house motion standard (library/motion.js, .claude/skills/motion-standard): EVERY motion
   eases out (fast start, slow end), nothing pops on or off. Curves and durations measured frame by frame on references/longform-1
   (30 fps): words and notes focus in (blur clears while they rise), chips pop with a small overshoot then a light runs along their
   top edge, bars grow with expo.out, strokes draw themselves, scenes drift in very slowly, chips drop out one after another.
   Focus blur on a reveal is the reference's look (wanted); motion blur is never used.
   PACE (user note 2026-11-25, every part so far): our motions were faster than the reference and read as jumpy. The reference's
   elements take ~0.3 s to SETTLE (measured to the 98% point, not the 90% point we used before), with a long soft landing. So
   every duration in a component is multiplied by K.PACE (1.8) by the paced timeline (K.timeline), exits by K.EXIT (1.3), and
   the base curve is power3.out (fast start, long slow end). Clocks (typing, counting, the scene drift, the camera) keep their
   own measured speed (pace: false). Change the pace HERE, never per video.
   Every helper is seek-safe: the start state is set at t = 0 of the clip's timeline and tweens use fromTo with
   immediateRender: false, so preview, snapshot and render match. Times are seconds inside the clip.
   Correct a motion here (or in library/motion.js) and in the motion-standard skill, never inside one video. */
(function () {
  const K = (window.LFK = window.LFK || {});
  if (K.rise) return;
  const E = "power3.out", E3 = "power4.out";
  K.ease = { out: E, strong: E3, grow: "expo.out", pop: "back.out(1.7)", sweep: "power3.out" };
  K.PACE = 1.8;   // entrances, moves, highlights: x 1.8 of the reference's 90%-point durations = its real settle time
  K.EXIT = 1.3;   // leaving: a little slower too, but an overlay's clip must still hold it (the build checks until + 0.5 s)
  K.LEAD = 0.07;  // the slower curves arrive later: entrances start this much earlier so they land on the measured moment
  const lead = (at) => Math.max(0, at - K.LEAD);
  // the paced timeline every scene / overlay uses: to / fromTo / from durations x K.PACE (vars.pace: false = keep as is,
  // a number = that factor). tl.set stays instant.
  K.timeline = (o) => {
    const tl = gsap.timeline(Object.assign({ paused: true }, o)), orig = { to: tl.to, fromTo: tl.fromTo, from: tl.from };
    const paced = (fn, vi) => function () {
      const v = arguments[vi];
      if (v && typeof v === "object" && !Array.isArray(v) && "duration" in v || (v && typeof v === "object" && "pace" in v)) {
        const f = v.pace === false ? 1 : typeof v.pace === "number" ? v.pace : K.PACE;
        delete v.pace;
        if (typeof v.duration === "number") v.duration *= f;
      }
      return orig[fn].apply(tl, arguments);
    };
    tl.to = paced("to", 1); tl.fromTo = paced("fromTo", 2); tl.from = paced("from", 1);
    return tl;
  };
  K.hideAt0 = (tl, t, v) => { gsap.set(t, v); tl.set(t, v, 0); };
  const blur = (b) => "blur(" + b + "px)";
  // fade in while rising y px (o: { y, d, ease, stagger })
  K.rise = (tl, t, at, o) => { o = o || {}; const y = o.y == null ? 18 : o.y; K.hideAt0(tl, t, { opacity: 0, y }); tl.fromTo(t, { opacity: 0, y }, { opacity: 1, y: 0, duration: o.d || 0.4, ease: o.ease || E, immediateRender: false, stagger: o.stagger || 0 }, at); };
  // focus reveal (reference words, subtitles, notes): from a ghost (o.ghost opacity, blurred o.blur px, o.y px low) to sharp,
  // in place. Measured: 0.23 s, opacity power2.out, rise 17 px power3.out, blur 10 px -> 0. o.from0: the ghost itself fades in
  // from nothing at o.from0 (a line of ghost words shown before they are spoken).
  K.reveal = (tl, t, at, o) => {
    o = o || {};
    const y = o.y == null ? 17 : o.y, b = o.blur == null ? 10 : o.blur, g = o.ghost == null ? 0 : o.ghost, d = o.d || 0.23, st = o.stagger || 0;
    K.hideAt0(tl, t, { opacity: o.from0 != null ? 0 : g, y, filter: blur(b) });
    at = lead(at);
    if (o.from0 != null) tl.fromTo(t, { opacity: 0 }, { opacity: g, duration: 0.3, ease: E, immediateRender: false }, o.from0);
    tl.fromTo(t, { opacity: g }, { opacity: 1, duration: d, ease: E, immediateRender: false, stagger: st }, at);
    tl.fromTo(t, { y }, { y: 0, duration: d, ease: E3, immediateRender: false, stagger: st }, at);
    tl.fromTo(t, { filter: blur(b) }, { filter: blur(0), duration: d * 1.3, ease: "power2.out", immediateRender: false, stagger: st }, at);   // focus clears gradually (reference: ~0.27 s to sharp)
  };
  // pop-in (reference chips: "grows, then settles"): scale o.s -> 1 with an overshoot, fading in, blur o.blur -> 0. ~0.15 s.
  K.popIn = (tl, t, at, o) => {
    o = o || {};
    const s = o.s || 0.8, b = o.blur == null ? 12 : o.blur, d = o.d || 0.16;
    K.hideAt0(tl, t, { opacity: 0, scale: s, filter: blur(b) });
    at = lead(at);
    tl.fromTo(t, { opacity: 0 }, { opacity: 1, duration: d * 0.7, ease: E, immediateRender: false }, at);
    tl.fromTo(t, { scale: s }, { scale: 1, duration: d * 2.2, ease: o.ease || K.ease.pop, immediateRender: false }, at);
    tl.fromTo(t, { filter: blur(b) }, { filter: blur(0), duration: d * 1.3, ease: "power2.out", immediateRender: false }, at);   // focus clears gradually (reference chips: ~0.27 s)
  };
  // fade in while scaling up from o.s, with a small overshoot (no blur)
  K.pop = (tl, t, at, o) => { o = o || {}; const s = o.s || 0.92; K.hideAt0(tl, t, { opacity: 0, scale: s }); tl.fromTo(t, { opacity: 0, scale: s }, { opacity: 1, scale: 1, duration: o.d || 0.35, ease: o.ease || K.ease.pop, immediateRender: false }, at); };
  K.fade = (tl, t, at, d, from, to) => { const a = from == null ? 0 : from; K.hideAt0(tl, t, { opacity: a }); tl.fromTo(t, { opacity: a }, { opacity: to == null ? 1 : to, duration: d || 0.3, ease: E, immediateRender: false }, at); };
  K.out = (tl, t, at, d) => { tl.to(t, { opacity: 0, duration: d || 0.25, ease: E, pace: K.EXIT }, at); };   // leaving eases out too
  // exit by dropping out of the frame (reference chips at 28.3 s), one after another (o: { y, d, stagger })
  K.drop = (tl, t, at, o) => { o = o || {}; tl.to(t, { y: o.y || 90, opacity: 0, duration: o.d || 0.25, ease: E, pace: K.EXIT, stagger: o.stagger == null ? 0.05 : o.stagger }, at); };
  // border shine: a light streak runs once along the top edge of a pill / card, left -> right (reference chips: starts ~0.3 s
  // after the pop, 0.27 s). Adds a .shine track to el (styled in kit/base.css).
  K.shine = (tl, el, at, o) => {
    o = o || {};
    const s = document.createElement("div"); s.className = "shine"; s.innerHTML = "<i></i>"; el.appendChild(s);
    const i = s.firstChild, d = (o.d || 0.3) * K.PACE;
    K.hideAt0(tl, i, { xPercent: -100, opacity: 0 });
    tl.fromTo(i, { xPercent: -100 }, { xPercent: 265, duration: d, ease: "power1.out", immediateRender: false, pace: false }, at);   // gentle ease-out: the streak crosses the whole edge
    tl.fromTo(i, { opacity: 0 }, { opacity: 1, duration: 0.08, ease: E, immediateRender: false, pace: false }, at);
    tl.to(i, { opacity: 0, duration: 0.14, ease: E, pace: false }, at + d - 0.12);
  };
  // grow along one axis from 0 (progress lines, range bands): axis "x" | "y"; the element's transform-origin sets the base
  K.grow = (tl, t, at, axis, d, ease) => { const k = axis === "x" ? "scaleX" : "scaleY"; K.hideAt0(tl, t, { [k]: 0 }); tl.fromTo(t, { [k]: 0 }, { [k]: 1, duration: d || 0.7, ease: ease || E3, immediateRender: false }, at); };
  // grow a rounded box upward from its base WITHOUT stretching its corners (house rule: resized, not stretched): clip-path
  // inset from the top, radius kept. Reference bars: expo.out, 0.7 s.
  K.growUp = (tl, t, at, d, radius) => {
    const r = radius || "18px 18px 0px 0px", c = (p) => "inset(" + p + "% 0% 0% 0% round " + r + ")";
    K.hideAt0(tl, t, { clipPath: c(100) });
    tl.fromTo(t, { clipPath: c(100) }, { clipPath: c(0), duration: d || 0.7, ease: K.ease.grow, immediateRender: false }, at);
  };
  // grow a rounded bar to the right from its left end WITHOUT stretching its ends (range bands): clip-path inset from the right,
  // radius kept, and it brightens as it grows. Reference salary band: power2.out, 0.35 s.
  K.growRight = (tl, t, at, d, radius, ease) => {
    const r = radius || "999px", c = (p) => "inset(0% " + p + "% 0% 0% round " + r + ")";
    K.hideAt0(tl, t, { clipPath: c(100), opacity: 0 });
    tl.fromTo(t, { clipPath: c(100) }, { clipPath: c(0), duration: d || 0.35, ease: ease || "power2.out", immediateRender: false }, at);
    tl.fromTo(t, { opacity: 0 }, { opacity: 1, duration: Math.min(0.2, d || 0.35), ease: "power2.out", immediateRender: false }, at);
  };
  // draw an SVG stroke from its start (reference note arrows: 0.33 s, power2.out)
  K.draw = (tl, path, at, d) => {
    const L = path.getTotalLength ? path.getTotalLength() : 600;
    path.style.strokeDasharray = L + " " + L;
    // hidden until it starts: an undrawn stroke with round caps still paints a dot at its start
    K.hideAt0(tl, path, { strokeDashoffset: L, opacity: 0 });
    tl.fromTo(path, { opacity: 0 }, { opacity: 1, duration: 0.04, ease: E, immediateRender: false }, at);
    tl.fromTo(path, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: d || 0.33, ease: E, immediateRender: false }, at);
  };
  // the whole scene pushes in very slowly while it is on screen (reference: ~1.5% over a scene)
  K.drift = (tl, el, dur, o) => { o = o || {}; gsap.set(el, { transformOrigin: o.origin || "50% 55%" }); tl.fromTo(el, { scale: 1 }, { scale: 1 + (o.z == null ? 0.015 : o.z), duration: dur, ease: "power1.out", immediateRender: false, pace: false }, 0); };
  // the words (.w) of a text block focus in one after another (reference titles / subtitles)
  K.words = (tl, node, at, o) => { const ws = node.querySelectorAll(".w"); o = o || {}; if (!ws.length) return K.reveal(tl, node, at, o); K.reveal(tl, ws, at, { y: o.y || 12, blur: o.blur == null ? 8 : o.blur, d: o.d || 0.22, stagger: o.stagger == null ? 0.045 : o.stagger }); };
  // marker highlight (_text_): fill + underline sweep in from the left, one marked span after another
  K.marks = (tl, node, at) => { node.querySelectorAll(".mkw").forEach((m, i) => { const f = m.querySelector(".mkfill"), l = m.querySelector(".mkline"); K.hideAt0(tl, [f, l], { scaleX: 0 }); tl.fromTo([f, l], { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: K.ease.sweep, immediateRender: false }, at + i * 0.3); }); };   // reference: 0.27 s sweep
  // a number counting from -> to, written by onUpdate from the tween progress (o: { prefix, suffix, dec, d, ease })
  K.count = (tl, node, at, from, to, o) => { o = o || {}; const S = { v: from }; const fmt = (v) => (o.prefix || "") + (o.dec ? v.toFixed(o.dec) : Math.round(v).toLocaleString("en-US")) + (o.suffix || ""); node.textContent = fmt(from); tl.set(S, { v: from, onComplete: () => (node.textContent = fmt(from)) }, 0); tl.fromTo(S, { v: from }, { v: to, duration: o.d || 1, ease: o.ease || E3, immediateRender: false, pace: false, onUpdate: () => (node.textContent = fmt(S.v)) }, at); };
  // typing: text appears character by character at cps (characters per second), with a caret (o.caret false: none;
  // "under": an underscore caret shown only while the characters are coming, as on the reference's name tag)
  K.type = (tl, node, text, at, cps, o) => { const S = { n: 0 }, mode = o && o.caret, caret = mode !== false; const draw = () => { const k = Math.round(S.n), live = mode !== "under" || (S.n > 0 && k < text.length); node.innerHTML = K.esc(text.slice(0, k)) + (caret && live ? '<span class="caret' + (mode === "under" ? ' under' : '') + '"></span>' : ''); }; draw(); tl.set(S, { n: 0, onComplete: draw }, 0); tl.fromTo(S, { n: 0 }, { n: text.length, duration: text.length / (cps || 30), ease: "none", immediateRender: false, pace: false, onUpdate: draw }, at); };   // motion-ok: typing clock (characters at the reference's typing speed)
})();
