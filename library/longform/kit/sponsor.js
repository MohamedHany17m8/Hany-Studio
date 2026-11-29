/* Long-form kit — sponsor theme building blocks (inlined by the lf-sp-* components after parts.js; styles: kit/sponsor.css).
   Measured on references/longform-1 188.5-266.5 s. A sponsor is a brand MARK (two overlapping discs with stripes by default,
   the reference's sponsor; logo:<name> for a kit logo), a two-line wordmark, a product name with a tag, an accent colour. */
(function () {
  const K = (window.LFK = window.LFK || {});
  if (K.spKick) return;
  const px = (n) => n + "px";
  // "• TODAY'S SPONSOR": mono, letter-spaced, a dot (accent: the dot and text in the brand colour)
  K.spKick = (R, tl, k, y) => { if (!k) return null; const e = K.el(R, "sp-kick" + (k.accent ? " acc" : ""), `<i></i>${K.esc(k.text)}`, { top: px(y) }); K.reveal(tl, e, k.at, { y: 10, blur: 6, d: 0.22 }); return e; };
  // the brand mark: two overlapping discs, the left one striped (reference sponsor), w x h px; or a kit logo
  K.spMark = (logo, w, h, color) => {
    if (logo && logo.startsWith("logo:")) return K.icon(logo, `width:${h}px;height:${h}px;color:${color || "#fff"}`);
    const r = h / 2, c = color || "var(--sp-accent)", stripes = [];
    for (let i = 0; i < 9; i++) stripes.push(`<rect x="0" y="${(i * h) / 9 + h / 30}" width="${w * 0.55}" height="${h / 18}" fill="${c}"/>`);
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><clipPath id="spm${w}"><circle cx="${w * 0.36}" cy="${r}" r="${r}"/></clipPath></defs>` +
      `<g clip-path="url(#spm${w})">${stripes.join("")}</g><circle cx="${w - r}" cy="${r}" r="${r}" fill="${c}"/><circle cx="${w * 0.36}" cy="${r}" r="${r}" fill="${c}" opacity=".35"/></svg>`;
  };
  // mark + two-line wordmark; size = mark height (reference: 130 big, 90 small)
  K.spBrand = (R, tl, b, x, y, size, at) => {
    const f = size * 0.33;
    const e = K.el(R, "sp-brand", K.spMark(b.logo, size * 1.85, size, b.color) + `<div class="bt" style="font-size:${f}px"><b>${K.esc(b.name || "")}</b>${b.sub ? `<span style="font-size:${f * 0.78}px">${K.esc(b.sub)}</span>` : ""}</div>`, { left: px(x), top: px(y) });
    K.reveal(tl, e, at, { y: 12, blur: 8, d: 0.25 });
    return e;
  };
  // "CompactifAI [API]" (o.pill: inside a rounded accent outline with a mono sub, reference 263.6 s)
  K.spProduct = (R, tl, p, x, y, size, at) => {
    const inner = `${K.esc(p.name)}${p.tag ? `<span class="sp-tag">${K.esc(p.tag)}</span>` : ""}${p.sub ? `<span class="sp-mono" style="font-size:${size * 0.55}px;letter-spacing:4px;color:#aab2c0;margin-left:22px;font-weight:600">${K.esc(p.sub)}</span>` : ""}`;
    const css = { position: "absolute", left: px(x), top: px(y), fontSize: px(size), fontWeight: 700, letterSpacing: "-0.5px", whiteSpace: "nowrap", color: "#fff", display: "flex", alignItems: "center" };
    if (p.pill) Object.assign(css, { padding: `${size * 0.42}px ${size * 0.5}px`, borderRadius: "999px", border: "2.5px solid rgba(238,19,56,.75)", background: "rgba(238,19,56,.06)", boxShadow: "0 0 30px rgba(238,19,56,.25)" });
    const e = K.el(R, "", inner, css);
    K.reveal(tl, e, at, { y: 12, blur: 8, d: 0.25 });
    return e;
  };
  // the red stripes under a lockup (reference: 4-5 lines of different lengths), drawn left -> right one after another
  K.spStripes = (R, tl, s, y) => {
    if (!s) return null;
    const lens = s.lens || [520, 470, 560, 300, 600];
    const e = K.el(R, "sp-stripes", lens.map((w) => `<i style="width:${w}px"></i>`).join(""), { top: px(y) });
    e.querySelectorAll("i").forEach((i, k) => K.grow(tl, i, s.at + k * 0.05, "x", 0.45, "power3.out"));
    return e;
  };
  // "⬇ LINK IN THE DESCRIPTION"
  K.spLink = (R, tl, l, y) => { if (!l) return null; const e = K.el(R, "sp-link", `<span class="li">${K.icon("arrow-down")}</span>${K.esc(l.text || "LINK IN THE DESCRIPTION")}`, { top: px(y) }); K.reveal(tl, e, l.at, { y: 10, blur: 6, d: 0.22 }); return e; };
  // markup: *bold accent* inside a light line
  K.spMd = (s) => K.esc(s).replace(/\*([^*]+)\*/g, "<b>$1</b>");
})();
