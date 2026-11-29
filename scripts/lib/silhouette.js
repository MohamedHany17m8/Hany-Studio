// Speaker silhouette measurements from a background-removal alpha matte (hyperframes remove-background output).
// The matte is the person's outline, so it doubles as a head/shoulder detector without extra models.
const { spawnSync } = require("child_process");
require("./tools");

// Alpha plane of one frame of a transparent video (VP9 WebM with alpha) or a transparent PNG -> Buffer (W*H grey, 0-255)
function alphaFrame(file, t, W = 1080, H = 1920) {
  const isVideo = /\.(webm|mov)$/i.test(file);
  const args = ["-loglevel", "error"];
  if (/\.webm$/i.test(file)) args.push("-c:v", "libvpx-vp9"); // the native vp9 decoder drops the alpha plane
  if (isVideo) args.push("-ss", String(Math.max(0, t)));
  args.push("-i", file, "-frames:v", "1", "-vf", `format=rgba,alphaextract,scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "gray", "-");
  const r = spawnSync("ffmpeg", args, { maxBuffer: 1 << 26 });
  return r.stdout && r.stdout.length === W * H ? r.stdout : null;
}

// Measure the head in a matte. Units = pixels of that frame.
//   headTop   first row of the person (hair included)
//   headWidth widest row of the head, before the neck (width drops below 85% of the widest so far)
//   centerX   middle of that widest row
//   neckY     row where the neck was found
//   area      fraction of the frame covered by the person (0 = nobody)
function measure(mask, W = 1080, H = 1920) {
  if (!mask) return null;
  const rows = new Array(H);
  let cover = 0;
  for (let y = 0; y < H; y++) {
    let a = -1, b = -1;
    for (let x = 0; x < W; x++) if (mask[y * W + x] > 128) { if (a < 0) a = x; b = x; cover++; }
    rows[y] = a < 0 ? null : [a, b];
  }
  const area = cover / (W * H);
  const minW = W * 0.03;
  const top = rows.findIndex((r) => r && r[1] - r[0] > minW);
  if (top < 0 || area < 0.01) return { area, person: false };
  let hw = 0, hy = top, neckY = null;
  for (let y = top; y < H; y++) {
    const w = rows[y] ? rows[y][1] - rows[y][0] : 0;
    if (w > hw) { hw = w; hy = y; }
    else if (y > top + H * 0.02 && w < hw * 0.85) { neckY = y; break; }
  }
  const r = rows[hy];
  return { person: true, area: +area.toFixed(4), headTop: top, headWidth: hw, centerX: Math.round((r[0] + r[1]) / 2), widestY: hy, neckY };
}

const median = (a) => { const s = a.filter((x) => x != null && !isNaN(x)).sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };

module.exports = { alphaFrame, measure, median };
