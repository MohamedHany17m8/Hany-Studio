#!/usr/bin/env node
// reel:guard (media rules) then `hyperframes check`. Use this instead of plain check: check/snapshot cannot see nested-video timing bugs.
// Usage: npm run reel:check -- <slug>
const { spawnSync } = require("child_process");
const path = require("path");
const slug = process.argv[2];
if (!slug) { console.error("Usage: npm run reel:check -- <slug>"); process.exit(1); }
const root = path.join(__dirname, "..");
const g = spawnSync("node", [path.join(__dirname, "reel-guard.js"), slug], { cwd: root, stdio: "inherit" });
if (g.status !== 0) process.exit(g.status || 1);
// a long video (a 14-minute long-form has 100+ layers) needs more than the default 10 s to load before it is checked
const c = spawnSync("npx", ["hyperframes", "check", "video-projects/" + slug, "--timeout", "60000"], { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
process.exit(c.status || 0);
