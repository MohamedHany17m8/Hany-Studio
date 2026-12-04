#!/usr/bin/env node
// Writes library/character/hybrid/PROMPTS.md from library/character/hybrid/sheets.json, the one place the image prompts live
// (Hany Studio's Character page reads the same file). Edit sheets.json, then run this.
// Usage: npm run character:prompts
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..", "library", "character", "hybrid");
const S = JSON.parse(fs.readFileSync(path.join(dir, "sheets.json"), "utf8")), st = S._style;
const wrap = (t) => { const out = []; let l = ""; for (const w of t.split(" ")) { if ((l + " " + w).length > 116) { out.push(l); l = w; } else l = l ? l + " " + w : w; } out.push(l); return out.map((x) => "> " + x).join("\n"); };
const block = (a, p) => [a, st.look, p, st.background].join(" ");
const sheets = Object.entries(S).filter(([k]) => !k.startsWith("_"));
const one = ([f, s], i) => `### ${i + 1}. \`${f}\`: ${s.title.toLowerCase()} (${s.size})\n${s.why}\n\n${wrap("[style block] " + s.prompt)}\n`;
const core = sheets.filter(([, s]) => s.need === "core"), extra = sheets.filter(([, s]) => s.need !== "core");
fs.writeFileSync(path.join(dir, "PROMPTS.md"), `# The prompts that made the 2D character (hybrid pipeline)

<!-- written by npm run character:prompts from sheets.json: edit sheets.json, not this file -->

An image model draws the sheets (ChatGPT, Codex, Gemini or any other that takes reference images), then
\`hybrid/importer.py\` turns them into clean sprites on one pixel grid and one palette. The easiest way to use these prompts is
Hany Studio, Character page, "Make the images": it joins each prompt with the style block and copies it whole.

For **every** prompt, attach the 3 images in \`library/character/hybrid/attach/\`:
${S._attach.map((a) => `- \`${a.file.replace("attach/", "")}\`: ${a.what.toLowerCase()}. Your own character: ${a.own}`).join("\n")}

Save each result into \`library/character/hybrid/inbox/\` with the **exact file name** given.

Rules the importer relies on (regenerate a sheet that breaks one):
- Background: one flat colour, pure magenta #FF00FF, everywhere. No floor, no shadow, no gradient.
- Grids: equal cells, one character per cell, centred, the **same size and position in every cell**, nothing touching a
  cell edge, no text, no labels, no borders.
- Same person, same outfit, same lighting in every image.

## The style block (goes before every prompt)

This project's character:

${wrap(block(st.same, st.person))}

Your own character, the first image (\`01-master.png\`):

${wrap(block(st.ownMaster, st.ownPerson))}

Your own character, every other image (image A is now your approved \`01-master.png\`):

${wrap(block(st.own, st.ownPerson))}

## Needed for a talking character (${core.length} images)

${core.map(one).join("\n")}
## Extra art (${extra.length} images, optional)

${extra.map(one).join("\n")}`);
console.log(`hybrid/PROMPTS.md written: ${core.length} needed + ${extra.length} extra sheets.`);
