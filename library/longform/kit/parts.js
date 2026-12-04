/* Long-form kit — building blocks shared by the components (cards, icon tiles, chips, titles, notes, step cards).
   Inlined by reel:build (marker INLINE:library/longform/kit/parts.js) after icons.js, text.js and motion.js.
   Every block takes the timeline (tl) so its motion follows kit/motion.js; positions are px on the 1920x1080 frame. */
(function () {
  const K = (window.LFK = window.LFK || {});
  if (K.card) return;
  const px = (n) => n + "px";
  K.px = px;
  // a div with classes, inner HTML and inline style, appended to parent
  K.el = (parent, cls, html, css) => { const d = document.createElement("div"); d.className = cls; if (html != null) d.innerHTML = html; if (css) Object.assign(d.style, css); parent.appendChild(d); return d; };

  // card with a lit layer (hidden until K.light); o.plain = no lit layer
  K.card = (parent, x, y, w, h, o) => { const c = K.el(parent, "card", null, { left: px(x), top: px(y), width: px(w), height: px(h) }); c._lit = o && o.plain ? null : K.el(c, "lit", null, { opacity: 0 }); return c; };
  // icon tile: grey "off" tile with a teal "on" tile on top (hidden until K.light); { off, on }
  // a brand logo (kit isLogo) sits on a white plate with a light frame, an app-tile logo (isTileLogo) fills the plate; off = greyed
  K.tile = (parent, icon, x, y, s) => { const box = { left: px(x), top: px(y), width: px(s), height: px(s) }; const lg = K.isLogo && K.isLogo(icon) ? " logo" + (K.isTileLogo(icon) ? " full" : "") : ""; const off = K.el(parent, "tile off" + lg, K.icon(icon), box); const on = K.el(parent, "tile on" + lg, K.icon(icon), Object.assign({ opacity: 0 }, box)); return { off, on }; };
  // a tile that is lit from the start (teal), no off state
  K.tileOn = (parent, icon, x, y, s) => { const t = K.tile(parent, icon, x, y, s); t.off.style.opacity = 0; t.on.style.opacity = 1; return t; };
  // light a card + tile + labels at `at`: the lit layer fades in, the teal tile pops in, labels brighten from 0.35 to 1
  K.light = (tl, c, t, at, labels) => {
    if (c && c._lit) K.fade(tl, c._lit, at, 0.3);
    if (t) { K.hideAt0(tl, t.on, { opacity: 0, scale: 0.85 }); tl.fromTo(t.on, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false }, at); }
    (labels || []).forEach((l) => { K.hideAt0(tl, l, { opacity: 0.35 }); tl.fromTo(l, { opacity: 0.35 }, { opacity: 1, duration: 0.3, ease: K.ease.out, immediateRender: false }, at); });
  };
  K.dim = (tl, c, t, at, labels) => { if (c && c._lit) tl.to(c._lit, { opacity: 0, duration: 0.3 }, at); if (t) tl.to(t.on, { opacity: 0, duration: 0.3 }, at); (labels || []).forEach((l) => tl.to(l, { opacity: 0.35, duration: 0.3 }, at)); };

  // centred title (+ optional subtitle); words rise in from `at`. Returns the y below the block.
  K.titleBlock = (root, tl, title, sub, at, y) => {
    if (!title) return y;
    const t = K.el(root, "title", K.md(title, true), { top: px(y) }); K.words(tl, t, at);
    if (!sub) return y + 84;
    const s = K.el(root, "sub", K.md(sub), { top: px(y + 102) }); K.words(tl, s, at + 0.12, { y: 8, blur: 7 });   // reference: the source line focuses in word by word
    return y + 140;
  };
  // handwritten note (gold serif italic, reference "10x+" at 9.6 s) with a curved arrow that draws itself from the note to a
  // target point (tx, ty): the note focuses in, the stroke draws (0.33 s, ease-out), the arrow head snaps on as it lands.
  // n: { text, at, size, color ('white' | css colour; default gold), write (written on left to right) }. A target above-left: the stroke leaves the top of the note
  // and arrives horizontally; a target below: it leaves the note's left side and comes down onto the target.
  K.note = (root, tl, n, x, y, tx, ty) => {
    if (!n) return;
    const col = n.color === "white" ? "var(--lf-text)" : n.color || "var(--lf-note)";
    const d = K.el(root, "note", K.esc(n.text), { left: px(x), top: px(y), fontSize: px(n.size || 62), color: col });
    if (tx == null) { tx = x - 110; ty = y - 120; }
    let sx, sy, c1x, c1y, c2x, c2y;
    const nw = String(n.text).length * (n.size || 62) * 0.4;   // about the note's width (serif italic)
    if (ty > y + 20 && tx > x + nw * 0.6) {   // target below-right (reference "Monday to Friday" -> card 3): leave the right end, come down
      sx = x + nw + 12; sy = y + (n.size || 62) * 0.62;
      c1x = sx + (tx - sx) * 0.85; c1y = sy; c2x = tx; c2y = sy + (ty - sy) * 0.4;
    } else if (ty > y + 20) { // target below (reference "what it is" -> a card): leave the note's left side going left, come down onto it
      sx = x - 10; sy = y + (n.size || 62) * 0.62;
      c1x = sx - (sx - tx) * 0.85; c1y = sy; c2x = tx; c2y = sy + (ty - sy) * 0.4;
    } else {                  // target above-left (reference "10x+" -> a bar): leave the top going up, arrive horizontally
      sx = x + (n.sx == null ? 42 : n.sx); sy = y + 4;
      c1x = sx; c1y = sy - (sy - ty) * 0.85; c2x = tx + (sx - tx) * 0.55; c2y = ty;
    }
    const ang = Math.atan2(ty - c2y, tx - c2x), hl = 24, sp = 0.6;
    const h1 = [tx - hl * Math.cos(ang - sp), ty - hl * Math.sin(ang - sp)], h2 = [tx - hl * Math.cos(ang + sp), ty - hl * Math.sin(ang + sp)];
    const st = `style="stroke:${col};stroke-width:4.5;fill:none;stroke-linecap:round;stroke-linejoin:round"`;
    const svg = K.el(root, "", `<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0;overflow:visible"><path class="nl" ${st} d="M${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}"/><path class="nh" ${st} d="M${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L${tx} ${ty} L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}"/></svg>`, { position: "absolute", left: 0, top: 0, width: "1920px", height: "1080px" });
    // n.write: the words are written on left to right (reference "what it is", 0.2 s); otherwise they focus in ("10x+")
    if (n.write) { K.hideAt0(tl, d, { clipPath: "inset(-20% 100% -20% -5%)" }); tl.fromTo(d, { clipPath: "inset(-20% 100% -20% -5%)" }, { clipPath: "inset(-20% -5% -20% -5%)", duration: 0.2, ease: "power1.out", immediateRender: false }, n.at); }
    else K.reveal(tl, d, n.at, { y: 6, blur: 8, d: 0.12 });
    const dl = (n.write ? 0.2 : 0.04) * K.PACE;
    K.draw(tl, svg.querySelector(".nl"), n.at + dl, 0.33);
    const head = svg.querySelector(".nh");
    K.hideAt0(tl, head, { opacity: 0, scale: 0.6, svgOrigin: tx + " " + ty });   // svgOrigin: scale about the tip in the SVG's own space
    tl.fromTo(head, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.1, ease: "back.out(2)", immediateRender: false }, n.at + dl + 0.32 * K.PACE);
  };
  // pill chip HTML: icon in a round badge + label; o: { neg, plain, tag, strike }
  // a brand logo gets a white rounded-square plate with a frame (the user, 2026-12-01: "a square logo inside a round circle
  // looks bad"), never the round icon badge
  K.chipHTML = (icon, label, o) => { o = o || {}; const lg = K.isLogo && K.isLogo(icon); return `<span class="ci${lg ? " logo" + (K.isTileLogo && K.isTileLogo(icon) ? " full" : "") : o.plain ? " plain" : ""}${o.neg && !lg ? " neg" : ""}">${K.icon(icon || "sparkle")}</span>` + (o.strike ? `<span style="text-decoration:line-through;text-decoration-color:var(--lf-red);text-decoration-thickness:3px;color:var(--lf-dim)">${K.md(label)}</span>` : K.md(label)) + (o.tag ? `<span style="margin-left:10px;padding:4px 12px;border-radius:8px;font-size:18px;letter-spacing:2px;background:color-mix(in srgb, var(--lf-accent) 12%, transparent);color:var(--lf-accent)">${K.esc(o.tag)}</span>` : ""); };
  // the dark gradient the reference lays under an overlay so it reads over the speaker (measured 2026-11-25 on 89.5-91.4,
  // 109.9-111.4 and 78.4-79.8 s by dividing a frame with the overlay by the frame before it):
  //   "bottom" (chips, key lines): black 0 at y 600 -> 62% at the bottom edge, nearly linear;
  //   "left" / "right" (name tags, side cards): 50% at the frame edge -> 0 about 880 px in, full height;
  // it starts 0.2 s before the overlay's first element and fades in over 0.45 s (power2.out, measured: not paced), and fades
  // out with the overlay (until). Every overlay component lays one under itself by default (setting SCRIM); app icons: none.
  // side may also be a box { side: "bottom", left, right, bottom, radius } (px from the frame edges): the gradient stays inside
  // it (the side layout's screen card, 2026-12-02: never over the camera window or the mat)
  K.scrim = (root, tl, side, at, until) => {
    if (!side) return null;
    const box = typeof side === "object" ? side : null;
    if (box) side = box.side || "bottom";
    const css = side === "bottom"
      ? { left: 0, right: 0, bottom: 0, height: "480px", background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,.06) 8%, rgba(0,0,0,.11) 17%, rgba(0,0,0,.18) 25%, rgba(0,0,0,.24) 33%, rgba(0,0,0,.30) 42%, rgba(0,0,0,.36) 50%, rgba(0,0,0,.40) 58%, rgba(0,0,0,.48) 75%, rgba(0,0,0,.52) 83%, rgba(0,0,0,.59) 92%, rgba(0,0,0,.62) 100%)" }
      : Object.assign({ top: 0, bottom: 0, width: "900px", background: `linear-gradient(${side === "left" ? 90 : 270}deg, rgba(0,0,0,.5) 0%, rgba(0,0,0,.45) 18%, rgba(0,0,0,.44) 27%, rgba(0,0,0,.42) 36%, rgba(0,0,0,.38) 44%, rgba(0,0,0,.30) 53%, rgba(0,0,0,.24) 62%, rgba(0,0,0,.16) 71%, rgba(0,0,0,.09) 80%, rgba(0,0,0,.03) 89%, rgba(0,0,0,0) 98%)` }, side === "left" ? { left: 0 } : { right: 0 });
    if (box) { ["left", "right", "top", "bottom"].forEach((k) => { if (box[k] != null) css[k] = box[k] + "px"; }); if (box.radius) css.borderRadius = side === "bottom" ? `0 0 ${box.radius}px ${box.radius}px` : box.radius + "px"; }
    const s = K.el(root, "scrim", null, Object.assign({ position: "absolute", pointerEvents: "none" }, css));
    root.insertBefore(s, root.firstChild);                         // under everything the overlay draws
    K.hideAt0(tl, s, { opacity: 0 });
    tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out", immediateRender: false, pace: false }, Math.max(0, at - 0.2));
    if (until != null) tl.to(s, { opacity: 0, duration: 0.35, ease: "power2.out", pace: false }, until);
    return s;
  };
  // strike a chip / pill through (reference "Software", "Someone's time" at 91.35 / 93.0 s): a red line sweeps across the
  // label left -> right; the label stays readable
  K.strike = (tl, el, at, o) => {
    o = o || {};
    const ln = K.el(el, "strike-line", null, o.css || null);
    K.hideAt0(tl, ln, { scaleX: 0 });
    tl.fromTo(ln, { scaleX: 0 }, { scaleX: 1, duration: 0.2, ease: "power3.out", immediateRender: false }, at);
    return ln;
  };
  // shrink one line of text until it fits maxW px (the user, 2026-11-29: "everything sized perfectly inside its card"). Runs
  // now and again once the fonts are loaded (widths change when the real font arrives).
  K.fit = (el, maxW, minPx) => {
    if (!el) return;
    const go = () => { let fs = parseFloat(getComputedStyle(el).fontSize) || 30, n = 0; while (el.scrollWidth > maxW && fs > (minPx || 16) && n++ < 80) { fs -= 1; el.style.fontSize = fs + "px"; } };
    go(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  };
  K.chip = (parent, icon, label, css, o) => K.el(parent, "chip" + (o && o.neg ? " neg" : ""), K.chipHTML(icon, label, o), css);
  // macOS-style window dots (+ optional text after them)
  K.windowDots = (parent, css, text) => K.el(parent, "dots", `<i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i>${text || ""}`, Object.assign({ position: "absolute" }, css));
  // red round badge with an icon (✕) or a character ("?")
  K.badge = (parent, x, y, content, s) => { s = s || 64; const b = K.el(parent, "", content.length > 2 ? content : K.esc(content), { position: "absolute", left: px(x), top: px(y), width: px(s), height: px(s), borderRadius: "50%", background: "var(--lf-red)", color: "#fff", fontSize: px(s * 0.62), fontWeight: 800, textAlign: "center", lineHeight: px(s), display: "flex", alignItems: "center", justifyContent: "center" }); const sv = b.querySelector("svg"); if (sv) sv.setAttribute("style", `width:${s * 0.6}px;height:${s * 0.6}px;stroke:#fff;stroke-width:3;fill:none;stroke-linecap:round`); return b; };

  // numbered step card (roadmap, chapter window): big italic number, icon tile, label; returns { c, t, num, l }
  K.stepCard = (root, tl, x, y, w, h, i, step, enterAt) => {
    const c = K.card(root, x, y, w, h); K.rise(tl, c, enterAt, { y: 16 });
    const num = K.el(c, "", String(i + 1), { position: "absolute", left: "26px", top: "18px", fontSize: "64px", fontWeight: 800, fontStyle: "italic", color: "#fff", opacity: 0.25 });
    const t = K.tile(c, step.icon, w / 2 - 52, 70, 104);
    const l = K.el(c, "lbl", K.md(step.label), { top: "196px", fontSize: "32px", lineHeight: "1.25", padding: "0 18px", opacity: 0.25 });
    return { c, t, num, l };
  };
})();
