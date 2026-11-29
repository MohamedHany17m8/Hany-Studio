---
name: remake-video
description: Help someone make their own version of a video that is already in this repo (video-projects/<slug>) — give them the recording script with timings and what appears on screen, then, once they have recorded their take, build it with the same compositions, effects and sounds. Use when the user asks for the script of a video, wants to "make one like apinex-reel", or has just cloned the repo and wants to try it.
---

# Remake a video from this repo

The repo has no videos in it (too big, and the recordings are personal): each `video-projects/<slug>/` keeps only the
plan (`beats.js`), the brief, the generated compositions and `transcript.json`. That is enough to make the same video
with a new recording.

## 1. Give the script
1. `npm run video:script -- <slug>` writes `video-projects/<slug>/SCRIPT.md`: every sentence with its start time, the
   pace (words per second) and the graphics that appear while it is said. If `plan.json` is missing, run
   `npm run reel:build -- <slug>` first only if its media exists; otherwise read the layer list from `beats.js`.
2. Show the user the table, then rewrite it for **their** product or topic if they say what it is: keep the same number
   of sentences, the same order of ideas (hook → solution → number → examples → steps → who it is for → call to action
   for a reel) and about the same length per sentence, so every graphic still has a sentence to land on.
3. Tell them how to record: one continuous take, at about the same pace, phone vertical for a reel (1080×1920),
   horizontal for long-form; remove pauses and mistakes in their editor; export one MP4.

## 2. Build their version
When they give the recording, use **`style-reel`** (or `style-longform` for a horizontal video) with these differences:
- Scaffold a new slug; start from the original's `beats.js` (copy it), not from the template, so every layer, setting,
  sound and camera move is kept. Then move each layer to the matching words of the new transcript and replace the text,
  names and numbers in the layer settings with theirs.
- Screen recordings are not in the repo: record new ones of **their** pages with `npm run capture` (public pages only,
  never type credentials), timed to their sentences.
- Missing licensed files (music bed, swell sound, Malinton font) are skipped by the build with a warning; tell the user
  which ones and where they download them (`npm run setup` lists them).
- All the usual checks still apply: `reel:check`, review against the original, render, `reel:verify`.
