// The sound standard (window.HFMotion's counterpart for audio). Used by scripts/build-reel.js when a reel's beats.js has
// `sound: { voice: true, bed: "<file in library/music>" }`. Values measured against references/short-1
// (analysis.md -> "Sound measured", 2026-11-23) and described in brand/style.md -> "Sound".
// A correction to the sound goes here (and into style.md), never into one reel's beats.js.
module.exports = {
  voice: {
    // The user's take comes from two mics / a stereo mic: L and R are ~0.17 ms apart (correlation 0.76). Summing them
    // cuts notches at ~3 kHz and ~9 kHz (dull, hollow voice). When L/R correlation is below this, ONE channel is used.
    monoBelowCorrelation: 0.95,
    // EQ that brings the user's voice (one channel) onto the reference's spectrum within ~3 dB per band:
    // less box at 450 Hz, a little presence at 2.2 kHz, tame 4.5 kHz, air shelf from 7.5 kHz.
    eq: "highpass=f=75,equalizer=f=450:t=q:w=1.2:g=-6,equalizer=f=2200:t=q:w=1.2:g=2,equalizer=f=4500:t=q:w=1:g=-4,highshelf=f=7500:g=4",
    lufs: -15,      // integrated loudness of the voice (platforms play at ~-14; the reference master is -19)
    truePeak: -2,   // leaves room for the AAC encode (-1.5 came out at -0.5 dBTP)
  },
  bed: {
    // Continuous music bed, like the reference: same level under words and pauses (no ducking), ~20 LU under the voice.
    underVoiceLU: 20,
    fadeIn: 0.3,
    fadeOut: 1.2,
    track: 9,
  },
  // Cut sounds are swells that PEAK just before the cut (reference: 0.03-0.06 s). sfx entries with `peakAt` are placed so
  // the file's loudest 10 ms lands at peakAt; use peakAt: cut - hitLead.
  hitLead: 0.04,
  // The user's sound palette (2026-12-01, library/sfx/sfx-map.md): ONLY these eight, each for its context, varied.
  // `alt` is the sound a context takes when the same sound would play a third time in a row.
  palette: {
    whoosh: { volume: 0.7, alt: "whip" },  whip: { volume: 0.4, alt: "whoosh" },  swell: { volume: 0.8, alt: "whip" },
    riser: { volume: 0.35, alt: "swell" }, chime: { volume: 0.3, alt: "mouse-click" }, "shutter-modern": { volume: 0.35, alt: "whip" },
    "mouse-click": { volume: 0.3, alt: "switch" }, switch: { volume: 0.45, alt: "mouse-click" },
  },
  // context → sound (reels: scripts/lib/reel-sfx.js; long-form: h.longform sfxAuto, scripts/lib/longform.js autoSfx)
  context: { text: "whoosh", move: "whip", scene: "whip", cut: "swell", buildup: "riser", positive: "chime", image: "shutter-modern",
    ui: "mouse-click", item: "mouse-click", no: "switch", chapter: "whoosh", photo: "shutter-modern", zoom: "whip", window: "whoosh", overlay: "mouse-click" },
  // kept for old long-form beats (sfxAuto reads `context` + `palette` now)
  auto: { gap: 0.12, sameGap: 0.8 },
};
