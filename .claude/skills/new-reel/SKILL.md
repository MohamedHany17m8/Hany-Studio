---
name: new-reel
description: Scaffold a new reel project (folder, brief, 8-beat beats.js skeleton, tokens) in the house style. Use when only the project setup is wanted; for a full reel from a recording use style-reel.
---

# New Reel (scaffold only)

The full workflow from a recording to a finished reel is the `style-reel` skill; this is its step 1.

1. Get a lowercase slug (e.g. `ai-editing-tips`) and the path of the user's finished, graded video.
2. From the repo root:
   ```sh
   npm run reel:new -- <slug> --video "<path to graded video>" --title "<Title>"
   ```
   It ingests the video to 1080x1920, copies `library/templates/reel-vertical` (brief, `beats.js` skeleton of the house
   8-beat structure, `index.html` in the house style) and `brand/tokens.css`. Never overwrite an existing folder.
3. Fill `REEL-BRIEF.md` (`reel-context` skill) and plan `beats.js` from `transcript.json`, copying layer settings from
   `video-projects/apinex-reel/beats.js`. Build with `npm run reel:build -- <slug>`; never hand-edit `compositions/` or the
   generated parts of `index.html`.
4. Continue with `style-reel` from step 2.
