// PIXEL VERSION of apinex-reel: the same edit, presented by the pixel character instead of the camera (npm run pixel:convert).
// The edit itself lives in video-projects/apinex-reel/beats.js: change it there, then run  npm run pixel:convert -- apinex-reel
// Own settings of this version: look (character), seed (other gesture choices), acts: [{ t, pose, dur }] (extra gestures).
module.exports = (h) => h.pixelVersion(require("../apinex-reel/beats.js")(h), { of: "apinex-reel" });
