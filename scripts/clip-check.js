// npm run clip:check -- <slug>   (skill clip-reels, step 2; rubric in .claude/skills/clip-reels/references/rubric.md)
// Validates video-projects/<slug>/clips/picks.json (written by the agent) against clips/sentences.json (clip:mine)
// and writes clips/picks.checked.json: every pick with its real times, cut on word edges. Exit 1 on any error.
//
// picks.json:
// { "slug": "...", "rubric": "1.0", "picks": [ {
//     "id": "c01", "status": "pick" | "maybe" | "drop",
//     "segments": [[120, 131]]            sentence ranges (ids from transcript.md), in order; >1 = tightened clip.
//                                          [120, 131, { "dropStart": 3, "dropEnd": 2 }] leaves out words at the edges
//                                          (sentences are pause units: a break can fall mid-sentence)
//     "coldOpen": [140, 140]               optional: a sentence range played FIRST as the hook, then segments
//     "scores": { "hook": 0-25, "standalone": 0-20, "payoff": 0-20, "emotion": 0-15, "specifics": 0-10, "lastLine": 0-10 },
//     "penalties": [{ "type": "buried_lead" | "dangling_question" | "rambling_middle" | "context_dependent" | "flat_delivery", "pts": 5-15 }],
//     "score": 0-100                      = sum(scores) - sum(penalties)
//     "spikes": ["big_number", ...], "angle": "how-to" | "contrarian" | "reveal" | "story" | "list" | "demo",
//     "hookLine": "3-8 English words", "title": "<= 60 chars", "reason": "why it stands on its own",
//     "beats": [{ "beat": "hook", "at": 120 }, ...]   reel beats (brand/style.md), "at" = sentence id
//     "visuals": ["what the reel can show, from the sources"], "recipe": "short-1" } ] }
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const slug = process.argv[2];
if (!slug) { console.error("usage: npm run clip:check -- <slug>"); process.exit(1); }
const dir = path.join(root, "video-projects", slug, "clips");
const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
for (const f of ["sentences.json", "picks.json"]) if (!fs.existsSync(path.join(dir, f))) { console.error(`missing clips/${f} (${f === "sentences.json" ? "run npm run clip:mine -- " + slug : "the agent writes it"})`); process.exit(1); }
const S = J("sentences.json");
const words = JSON.parse(fs.readFileSync(path.join(root, "video-projects", slug, "transcript.json"), "utf8")).words;
const data = J("picks.json");
const history = fs.existsSync(path.join(dir, "history.json")) ? J("history.json") : [];

const MAXS = { hook: 25, standalone: 20, payoff: 20, emotion: 15, specifics: 10, lastLine: 10 };
const PEN = ["buried_lead", "dangling_question", "rambling_middle", "context_dependent", "flat_delivery"];
const BEATS = ["hook", "solution", "number", "examples", "steps", "where", "who", "cta"];
const LEAD = 0.08, TAIL = 0.15;
const errors = [], warns = [];
const E = (id, m) => errors.push(`${id}: ${m}`), W = (id, m) => warns.push(`${id}: ${m}`);

// a sentence range → a cut on word edges (a little air, never into the neighbouring words)
function cut(a, b, o = {}) {
  const w0 = S[a].w0 + (o.dropStart || 0), w1 = S[b].w1 - (o.dropEnd || 0);
  const prev = words[w0 - 1], next = words[w1 + 1];
  const from = Math.max(prev ? prev.e + 0.02 : 0, words[w0].s - LEAD);
  const to = Math.min(next ? next.s - 0.02 : words[w1].e + TAIL, words[w1].e + TAIL);
  return { from: +from.toFixed(2), to: +to.toFixed(2), sentences: [a, b], words: [w0, w1],
    text: words.slice(w0, w1 + 1).map((w) => w.w).join(" ") };
}

const seen = new Set(), out = [];
for (const p of data.picks || []) {
  const id = p.id || "?";
  if (seen.has(id)) E(id, "duplicate id"); seen.add(id);
  if (!["pick", "maybe", "drop"].includes(p.status)) E(id, "status must be pick | maybe | drop");
  const ranges = (p.coldOpen ? [p.coldOpen] : []).concat(p.segments || []);
  if (!(p.segments || []).length) { E(id, "no segments"); continue; }
  let bad = false;
  for (const r of ranges) {
    const o = r && r[2] || {};
    if (!Array.isArray(r) || r.length < 2 || r.length > 3 || !S[r[0]] || !S[r[1]] || r[0] > r[1]) { E(id, `bad sentence range ${JSON.stringify(r)} (ids 0-${S.length - 1})`); bad = true; }
    else if (S[r[0]].w0 + (o.dropStart || 0) > S[r[1]].w1 - (o.dropEnd || 0)) { E(id, `range ${JSON.stringify(r)} drops every word`); bad = true; }
    else if ((o.dropStart || 0) >= S[r[0]].w1 - S[r[0]].w0 + 1 || (o.dropEnd || 0) >= S[r[1]].w1 - S[r[1]].w0 + 1) { E(id, `range ${JSON.stringify(r)}: drop more than one sentence? start/end at the next sentence instead`); bad = true; }
  }
  if (bad) continue;
  for (let k = 1; k < p.segments.length; k++) if (p.segments[k][0] <= p.segments[k - 1][1]) E(id, "segments must be in order and not overlap");
  if (p.coldOpen && !(p.coldOpen[1] < p.segments[0][0] || p.coldOpen[0] > p.segments[p.segments.length - 1][1]) && !(p.coldOpen[0] > p.segments[0][1]))
    W(id, "coldOpen repeats sentences that are also in the segments");
  const cuts = ranges.map((r) => cut(r[0], r[1], r[2]));
  const dur = +cuts.reduce((n, c) => n + c.to - c.from, 0).toFixed(1);

  // score
  const sc = p.scores || {};
  let sum = 0;
  for (const [k, m] of Object.entries(MAXS)) { const v = sc[k]; if (typeof v !== "number" || v < 0 || v > m) E(id, `scores.${k} must be 0-${m}`); else sum += v; }
  for (const x of p.penalties || []) { if (!PEN.includes(x.type)) E(id, `unknown penalty ${x.type}`); if (!(x.pts >= 5 && x.pts <= 15)) E(id, `penalty ${x.type}: pts 5-15`); sum -= x.pts || 0; }
  if (p.score !== sum) E(id, `score ${p.score} != scores - penalties = ${sum}`);
  const want = sum >= 70 ? "pick" : sum >= 55 ? "maybe" : "drop";
  if (p.status !== want && !(p.status === "drop" && want !== "drop" && p.dropReason)) E(id, `score ${sum} means status "${want}" (or "drop" with a dropReason)`);

  // length (reel standard 25-40 s; 45 s max; 60 s only for a story >= 85)
  if (p.status !== "drop") {
    if (dur < 20) E(id, `${dur} s is too short (min 20 s, aim 25-40 s)`);
    else if (dur < 25) W(id, `${dur} s: short (aim 25-40 s)`);
    if (dur > 60) E(id, `${dur} s is too long (60 s max)`);
    else if (dur > 45 && !(sum >= 85 && p.angle === "story")) E(id, `${dur} s: over 45 s only for a story scoring 85+`);
  }

  // text
  const hw = String(p.hookLine || "").trim().split(/\s+/).filter(Boolean).length;
  if (hw < 3 || hw > 8) E(id, `hookLine has ${hw} words (3-8)`);
  if (!p.title || p.title.length > 60) E(id, "title missing or over 60 chars");
  if (!p.reason) E(id, "reason missing");

  // beats: first beat is the hook on the first sentence played, all inside the clip, in order
  const played = ranges.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
  if (!(p.beats || []).length) { if (p.status !== "drop") W(id, "no beat map (needed to build the reel)"); }
  else {
    if (p.beats[0].beat !== "hook" || p.beats[0].at !== played[0]) E(id, `the first beat must be "hook" at s${played[0]} (the first sentence played)`);
    let last = -1;
    for (const b of p.beats) {
      if (!BEATS.includes(b.beat)) E(id, `unknown beat "${b.beat}" (${BEATS.join(", ")})`);
      const pos = played.indexOf(b.at);
      if (pos < 0) E(id, `beat ${b.beat} at s${b.at} is not in the clip`); else if (pos < last) E(id, `beat ${b.beat} out of order`); else last = pos;
    }
  }
  if (p.coldOpen) W(id, "cold open: check that it reads naturally");
  const chs = new Set(played.map((i) => S[i].chapter));
  if (chs.size > 1) W(id, "crosses a chapter boundary");

  out.push(Object.assign({}, p, { cuts, duration: dur, start: cuts[p.coldOpen ? 1 : 0].from, end: cuts[cuts.length - 1].to,
    text: cuts.map((c) => c.text).join(" … ") }));
}

// duplicates: overlap >= 25 % of the shorter clip, between live picks and against published moments
const span = (c) => c.cuts.slice(c.coldOpen ? 1 : 0);
const ov = (A, B) => { let o = 0; for (const a of A) for (const b of B) o += Math.max(0, Math.min(a.to, b.to) - Math.max(a.from, b.from)); return o; };
const len = (A) => A.reduce((n, c) => n + c.to - c.from, 0);
const live = out.filter((p) => p.status !== "drop");
for (let i = 0; i < live.length; i++) {
  for (let j = i + 1; j < live.length; j++) {
    const o = ov(span(live[i]), span(live[j]));
    if (o >= 0.25 * Math.min(len(span(live[i])), len(span(live[j])))) E(live[i].id, `overlaps ${live[j].id} by ${o.toFixed(1)} s: keep the stronger one, drop the other`);
  }
  for (const h of history) {
    const o = ov(span(live[i]), [{ from: h.start, to: h.end }]);
    if (o >= 0.25 * Math.min(len(span(live[i])), h.end - h.start)) E(live[i].id, `overlaps the published clip ${h.id} (${h.posted || "published"})`);
  }
}

fs.writeFileSync(path.join(dir, "picks.checked.json"), JSON.stringify({ slug, checkedAt: new Date().toISOString(), ok: !errors.length, errors, warnings: warns, picks: out }, null, 1));
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
console.log("id   status score  time         dur   hook line");
for (const p of [...out].sort((a, b) => b.score - a.score))
  console.log(`${p.id.padEnd(4)} ${p.status.padEnd(6)} ${String(p.score).padStart(5)}  ${mmss(p.start)}-${mmss(p.end)}  ${String(p.duration).padStart(5)}s  ${p.hookLine}`);
for (const w of warns) console.log("warn  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `${errors.length} error(s): fix clips/picks.json and run again` : `ok: ${live.length} live picks, clips/picks.checked.json written`);
process.exit(errors.length ? 1 : 0);
