// Character Test — long-form horizontal video (1920x1080). Build: npm run reel:build -- character-test   (engine: scripts/build-reel.js)
// Standard: brand/longform.md. The presenter is the pixel character (library/longform/components/stage/pixel-character.html) speaking
// the narration (assets/narration.wav) with lip sync from transcript.json. Times = seconds in the narration.
module.exports = (h) => {
  const D = 35;
  return {
    format: "horizontal",
    duration: D,
    audio: "assets/narration.wav",
    layers: [
      { use: "pixel-character", start: 0, dur: D, track: 3, set: {
        ART: h.look(),
        MOUTH: h.lipsync(), NODS: h.autoNods(),
        // automatic gestures from the words; add your own on top: { t, pose, dur }. Poses: rest talk explain open point pointL one shrug think wave welcome
        ACTS: [...h.autoActs({ seed: 3 }), { t: 5.2, pose: "one", dur: 1.4 }, { t: 12.2, pose: "open", dur: 1.6 }, { t: 24.5, pose: "point", dur: 1.8 }],
        // camera: wide | medium | close | board  (dur = move time with the house curve; 0 = cut)
        SHOTS: [{ t: 0, shot: "wide" }, { t: 9, shot: "close", dur: 0.6 }, { t: 15, shot: "wide", dur: 0.6 }, { t: 20.5, shot: "medium", dur: 0.6 }, { t: 27, shot: "board", dur: 0.6 }, { t: 31, shot: "wide", dur: 0.6 }],
        SEED: 7, DURATION: D } },
    ],
  };
};
