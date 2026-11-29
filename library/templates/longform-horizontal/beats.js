// __TITLE__ — long-form horizontal video (1920x1080). Build: npm run reel:build -- __SLUG__   (engine: scripts/build-reel.js)
// Look: brand/longform.md. EDIT: brand/longform-edit-plan.md (which visual each kind of sentence gets, the rhythm, the camera,
// the icons, measured on the reference): plan the video with it before filling this file.
// The presenter is the pixel character (library/longform/components/stage/pixel-character.html) speaking the narration
// (assets/narration.wav) with lip sync from transcript.json. Times = seconds in the narration.
// P("phrase", after) = the moment that phrase is spoken (transcript.json): put every element on its word.
module.exports = (h) => {
  const D = __DURATION__;
  const MISS = [];
  const P = (q, after = 0, which) => { try { return h.at(q, after, which); } catch (e) { MISS.push(q + " @" + after); return after + 1; } };

  // ---------- full-screen scenes (track 5): S(id, from, to, type, data, mode) ----------
  // type -> library/longform/components/scenes/lf-<type> (steps -> lf-<data.style>: chapters | roadmap | loop).
  // mode = where the character goes: hide (default) | left (window left, list right) | pip (small, bottom right) | end
  const scenes = [];
  const S = (id, from, to, type, data, mode = "hide") => scenes.push({ id, from, to, type, data, mode });
  // examples (delete): S("hook", 0, 6, "stat", { icon: "trending-up", value: "10x", label: "postings grew *10x*", labelAt: P("10x") });
  //                    S("ch-1", 30, 32, "steps", { style: "chapters", current: 0, at: 30.5, steps: [{ icon: "briefcase", label: "What it is" }, { icon: "route", label: "The roadmap" }] });

  // ---------- overlays over the speaker (tracks 6-8): O(id, from, to, type, data), chips(id, from, to, items) ----------
  // chips / keyline / nametag / sidecard / appicon. Each lays its dark gradient under itself (SCRIM, on by default).
  // A named company gets its logo: icon: "logo:openai" | "logo:anthropic" | "logo:claude" | "logo:palantir".
  const ov = [];
  const O = (id, from, to, type, data) => ov.push({ id, from, to, type, data });
  const chips = (id, from, to, items, extra = {}) => O(id, from, to, "chips", Object.assign({ items, until: to - 0.25 }, extra));
  // example (delete): chips("c-who", 19.3, 28.5, [{ icon: "code", label: "Software engineers", at: P("software engineers") }]);

  // ---------- camera: leave empty; h.longform gives every talking stretch the reference's camera language ----------
  const shots = [];

  if (MISS.length) throw new Error("phrases not found in transcript.json: " + MISS.join(" | "));
  return h.longform({ D, scenes, overlays: ov, shots, notes: [] });
};
