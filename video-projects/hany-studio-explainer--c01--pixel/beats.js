// PIXEL VERSION of hany-studio-explainer--c01: the same edit, presented by the pixel character instead of the camera (npm run pixel:convert).
// The edit itself lives in video-projects/hany-studio-explainer--c01/beats.js: change it there, then run  npm run pixel:convert -- hany-studio-explainer--c01
// Own settings of this version: look (character), seed (other gesture choices), acts: [{ t, pose, dur }] (extra gestures).
module.exports = (h) => h.pixelVersion(require("../hany-studio-explainer--c01/beats.js")(h), { of: "hany-studio-explainer--c01" });
