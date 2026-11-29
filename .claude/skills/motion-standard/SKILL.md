---
name: motion-standard
description: The user's motion rule for every video (reels and long-form): every element that appears, moves, changes or leaves animates on an ease-out curve, fast start and slow end. Nothing pops on or off in one frame, nothing linear, no ease-in. Use whenever you build or edit a component, scene, overlay, caption, transition, camera move or beats.js timing, and before every render.
---

# Motion standard

The user, 2026-11-25: "each motion, each appearing element ... curved, starting fast, ending slow ... Don't just appear
it on the screen ... I want it everywhere. I don't want to tell you anymore." Apply it without being asked, in every
video, every component, every fix.

## The rule
1. **Everything that appears** animates in: opacity, scale, position and/or focus (blur clears), with an **ease-out**
   curve (fast start, slow end). Never `tl.set` it visible.
2. **Everything that moves or changes** (camera, zooms, windows, bars, highlights, colour changes, letters flying)
   moves on an ease-out curve. Never a cut, never `ease: "none"`, never `*.in` or `*.inOut`.
3. **Everything that leaves** animates out (fade, drop, shrink), also ease-out. Never `tl.set` it hidden.
4. Character sprite swaps are pixel-art animation frames (allowed). Clocks that drive a canvas or counter, typing at the
   reference's speed and ambient loops (backdrop glow, mat texture, marquee) are the only `ease: "none"` / in-out uses, and
   each carries `// motion-ok: <reason>` on its line.
5. **Focus blur is wanted, motion blur is not.** A reveal that sharpens from a blur (the reference's words, chips, notes)
   is the house look. A smear while something moves was rejected (2026-11-23) and is never added.

## The curves (measured frame by frame on the references, 30 fps)
| motion | curve | numbers |
|---|---|---|
| bar / line grows from its base | `expo.out` | 0.7 s; 71% of the height in the first 0.09 s |
| word reveal (ghost -> sharp) | `power2.out` opacity + `power3.out` rise | 0.23 s, rises 17 px, blur 10 px -> 0, ghost at 20% |
| chip / pill pop-in | `back.out(1.4)` scale 0.82 -> 1, opacity, blur 12 -> 0 | 0.15 s ("grows, then settles") |
| border shine after a pill lands | `power2.out` | starts 0.23 s after landing, runs left -> right along the top edge in 0.27 s |
| handwritten note + arrow | note focus-in 0.07 s, then the stroke draws `power2.out` | stroke 0.33 s, the head snaps on as it lands |
| camera punch-in on a key word | `power2.out` | +12%, 0.85 s, starts 0.15 s before the word, then holds |
| camera zoom-out back to base | `power2.out` | 0.9 s |
| slow drift while talking | `power1.out` | +2.4% over ~5 s |
| speaker window shrink / grow | `power2.out` | 0.45 s |
| letters flying into an acronym | `power3.out` | 0.4 s, scaling 1.9x on the way |
| exits (chips drop, cards leave) | `power2.out` | 0.15-0.25 s, staggered 0.06 s |
House eases live in `library/motion.js` (`HFMotion.ease`) and `library/longform/kit/motion.js` (`LFK.ease`); use the
helpers there (`HFMotion.riseIn / openX / camera`, `LFK.rise / pop / grow / words / reveal / shine / out`), never a
hand-written `tl.set` show/hide.

## Pace (user note 2026-11-25: "all the animations are faster than the reference, not smooth")
Durations measured at the 90% point understate how long the reference's motions take: measure to the **98% point** (the
settle). Long-form: every scene / overlay runs on the kit's paced timeline (`K.timeline()`): durations x `K.PACE` (1.8),
exits x `K.EXIT` (1.3), base curve power3.out (rise power4.out): fast start, long soft landing. Clocks (typing, counting,
scene drift, camera) keep their measured speed (`pace: false`). Change the pace in `library/longform/kit/motion.js` only.

## Check before every render
- `npm run motion:lint`: the whole library. `reel:build` runs it on every component a video uses and **stops the build**
  on a violation (ease-in, linear, pop-on, pop-off, zero-length).
- Frame sheets at 30 fps of each entrance, compared side by side with the reference (`npm run ref:sheet`); an element
  that is fully there in its first frame is a bug.

## Corrections
A motion correction goes into `library/motion.js`, the kit, the component, this skill and `brand/style.md` /
`brand/longform.md`, never into one video's beats.js.
