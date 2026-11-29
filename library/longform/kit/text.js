/* Long-form kit — text markup. Inlined by reel:build (marker INLINE:library/longform/kit/text.js).
   Every text setting of every long-form component accepts the same markup:
     *mint accent*   ~red~   {dim}   _marker highlight (yellow fill + underline, swept in by LFK.marks)_
   LFK.esc(s)         HTML-escapes plain text.
   LFK.md(s, words)   markup -> HTML; words = true wraps every word in <span class="w"> for the word-by-word reveal.
   A literal tilde in a number ("~200") collides with ~red~: write "∼200" (U+223C). */
(function () {
  const K = (window.LFK = window.LFK || {});
  if (K.md) return;
  K.esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  K.md = function (s, words) {
    let out = "", cls = [], mark = false;
    for (const t of String(s).split(/(\*|~|\{|\}|_)/)) {
      if (t === "*") { cls = cls.includes("acc") ? cls.filter((c) => c !== "acc") : cls.concat("acc"); continue; }
      if (t === "~") { cls = cls.includes("red") ? cls.filter((c) => c !== "red") : cls.concat("red"); continue; }
      if (t === "{") { cls = cls.concat("dim"); continue; }
      if (t === "}") { cls = cls.filter((c) => c !== "dim"); continue; }
      if (t === "_") { out += mark ? `</span><span class="mkline"></span></span>` : `<span class="mkw"><span class="mkfill"></span><span class="mk">`; mark = !mark; continue; }
      if (!t) continue;
      for (const p of words ? t.split(/(\s+)/) : [t]) {
        if (!p) continue;
        if (/^\s+$/.test(p)) { out += p; continue; }
        out += `<span class="${words ? "w " : ""}${cls.join(" ")}">${K.esc(p)}</span>`;
      }
    }
    return out;
  };
})();
