// PIXEL VERSION of clipping-enhanced-studio: the same edit, presented by the pixel character instead of the camera (npm run pixel:convert).
// The edit itself lives in video-projects/clipping-enhanced-studio/beats.js: change it there, then run  npm run pixel:convert -- clipping-enhanced-studio
// Own settings of this version: look (character), seed (other gesture choices), acts: [{ t, pose, dur }] (extra gestures).
module.exports = (h) => h.pixelVersion(require("../clipping-enhanced-studio/beats.js")(h), { of: "clipping-enhanced-studio" });
