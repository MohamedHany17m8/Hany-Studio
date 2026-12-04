# The prompt that made the 3D character

This is the prompt given to **Claude Code** on 2026-11-24, word for word, together with two attachments: one sprite-sheet
image as the reference for the style, and photos of the person for the likeness. No image model was used. Claude Code wrote
the specification ([SPEC.md](../SPEC.md)) and the Python code in this folder, and the code renders every sprite.

- The character was **rejected** the same day: the shirt clung to the body and the face looked childish. The 2D hybrid
  character ([hybrid/PROMPTS.md](../hybrid/PROMPTS.md)) replaced it.
- The **studio** it made (`studio.py`) was approved and is still the room in every video.
- To make your own, change section 2 (the person) and section 3 (the room), attach your reference and your photos, and paste
  it into Claude Code in this folder.

---

# Project: Professional Pixel-Art AI Educator Character System

You are an expert pixel artist, Python developer, and technical art director.

Your task is to recreate and expand the supplied reference image into a complete, production-ready pixel-art character and environment asset system.

You MUST use the installed **Pixel Art Studio skill** as your primary pixel-art creation workflow. Use Python and Pillow for image manipulation, compositing, sprite-sheet assembly, and automated quality control.

Do not simply crop the supplied reference image into separate sprites. Reconstruct the artwork programmatically, preserving its visual identity and creating individually usable assets.

## 1. Reference Analysis

Analyze the supplied reference image carefully.

Extract and document:

- Character appearance, proportions, hairstyle, facial structure and clothing.
- Pixel-art rendering style and level of detail.
- Character color palette.
- Studio architecture and furniture.
- Lighting direction and color temperature.
- Desktop and laptop appearance.
- Camera framing and composition.
- Sprite-sheet organization and frame variations.

If original portrait photographs are also supplied, use them as the likeness reference. Preserve the recognizable facial characteristics while adapting them into the established pixel-art style.

First create a detailed character and environment specification before rendering the final assets.

## 2. Character Identity

Create a consistent young adult male AI educator character based on the supplied photographs.

Appearance:
- Attractive, well-defined facial proportions.
- Short, carefully styled dark curly hair.
- Defined jawline.
- Expressive brown eyes.
- Natural eyebrows.
- Clean facial appearance.
- Dark charcoal-grey polo shirt.
- White collar and white zipper details.
- Small green crocodile-style chest emblem.
- Small wireless microphone clipped near the collar.
- Dark trousers and clean casual footwear.

Maintain consistent proportions, hairstyle, facial features, clothing, and color palette across every frame.

Do not randomly redesign the face, hairstyle, or outfit between animations.

## 3. Professional Studio Environment

Recreate the studio as a premium, modern content-creation workspace.

### Lighting and color palette

Avoid:
- Purple neon lighting.
- Blue and purple gradients.
- RGB gaming-room aesthetics.
- Excessive glowing objects.
- Oversaturated colors.

Use:
- Warm neutral lighting.
- Soft white illumination.
- Warm beige and natural wood.
- Muted charcoal.
- Soft greys.
- Natural green plants.
- Warm ambient shelf lighting.

The environment should resemble a professional YouTube educator's studio, not a gaming room.

### Desk and equipment

Include:

1. Modern Apple iMac with a recognizable Apple logo.
2. MacBook Pro with a recognizable Apple logo.
3. Professional black desktop microphone and boom arm.
4. Minimal keyboard and mouse.
5. Modern adjustable office chair.
6. Professional wooden or neutral-colored desk.
7. Small plants and tasteful desk accessories.

### Desktop screens

The iMac must display a clean macOS-inspired desktop wallpaper.

Use a professional default-style macOS wallpaper featuring smooth abstract waves and natural colors.

Do not display YouTube logos or unrelated branding on computer screens.

### Background

Include:
- Modern bookshelves.
- A few books.
- Indoor plants.
- Subtle decorative objects.
- Warm linear shelf lighting.
- One professional creator award.

The creator award may contain a recognizable YouTube play symbol.

YouTube branding must only appear on this award. Do not put YouTube logos on mugs, walls, computers, furniture, or random decorations.

Do not include a YouTube-branded mug.

## 4. Character Sprite Collections

Generate an extensive collection of independently usable character assets.

### A. Head rotation

Create consistent head sprites for:

- Front (0°).
- Left 30°.
- Left 60°.
- Left profile (90°).
- Right 30°.
- Right 60°.
- Right profile (90°).
- Rear-left.
- Rear.
- Rear-right.

Both left-facing and right-facing versions must be properly illustrated.

Do not rely exclusively on horizontal mirroring. Facial anatomy, hair details, lighting, and perspective must remain believable.

### B. Facial expressions

Create these expressions:

1. Neutral.
2. Speaking.
3. Smiling.
4. Big smile.
5. Thinking.
6. Surprised.
7. Confident.
8. Serious.
9. Puzzled.
10. Excited.
11. Winking.
12. Laughing.
13. Concerned.
14. Focused.
15. Explaining.
16. Curious.

Generate these in front-facing, left three-quarter, and right three-quarter orientations.

### C. Hand gestures

Generate upper-body sprites featuring:

- Open-hand explanation.
- Pointing left.
- Pointing right.
- Pointing upward.
- Counting one.
- Counting two.
- Counting three.
- Presenting with palm up.
- Emphasizing with both hands.
- Comparing two options.
- Thinking with hand on chin.
- Waving.
- Thumbs up.
- Hands resting on desk.

Create both left-facing and right-facing variations wherever applicable.

### D. Animation frames

Create coherent multi-frame animations:

- Talking: 8 frames.
- Blinking: 4 frames.
- Nodding: 4 frames.
- Thinking: 6 frames.
- Head shaking: 6 frames.
- Looking left to right: 6 frames.
- Hand emphasis: 8 frames.
- Idle breathing: 6 frames.

Animations must loop smoothly where appropriate.

Avoid large jumps in facial position or character proportions between consecutive frames.

### E. Full-body poses

Include:

- Sitting idle.
- Sitting and explaining.
- Sitting and thinking.
- Leaning forward.
- Leaning backward.
- Typing on MacBook.
- Writing on a tablet.
- Presenting from the left.
- Presenting from the right.
- Standing and explaining.

## 5. Pixel-Art Technical Requirements

Use a consistent pixel grid and restricted color palette.

Recommended base resolutions:

- Head sprites: 64 × 64 or 96 × 96.
- Upper-body sprites: 128 × 128.
- Full-body sprites: 128 × 192.
- Studio background: 480 × 270 or 640 × 360.

These are starting dimensions. Adjust them when necessary to preserve sufficient character detail.

Requirements:

- Transparent backgrounds for individual character sprites.
- PNG output.
- Nearest-neighbor scaling.
- Consistent outlines.
- Consistent character proportions.
- No unwanted anti-aliasing.
- No blurred pixels.
- No unintended color variations.
- Consistent lighting and shading.

Maintain separate character and environment layers.

## 6. Asset Organization

Build the following project structure:

assets/
  references/
  character/
    heads/
      front/
      left/
      right/
      rear/
    expressions/
    gestures/
      facing-left/
      facing-right/
    animations/
      talking/
      blinking/
      nodding/
      thinking/
      head-shake/
      hand-emphasis/
      idle/
    full-body/
  backgrounds/
    studio/
    desktop-wallpapers/
  scenes/
    main-studio/
    explaining/
    coding/
    concept-explanation/
  sprite-sheets/
  previews/

output/
  individual-png/
  sprite-atlases/
  animation-previews/
  manifests/

## 7. Sprite Sheet Metadata

Every generated sprite must have a corresponding manifest.

Include:

- Asset filename.
- Frame number.
- Width and height.
- Direction.
- Expression.
- Gesture.
- Animation group.
- Frame duration.
- Transparent-background status.

Generate a JSON manifest containing all assets and their coordinates within their respective sprite atlases.

Do not depend on manually remembering sprite positions.

## 8. Automated Quality Control

Implement an iterative quality-control workflow.

After rendering:

1. Open and inspect the generated images.
2. Verify that the character remains recognizable.
3. Verify face and hairstyle consistency.
4. Compare left and right orientations.
5. Check that gestures are not cropped.
6. Verify transparent backgrounds.
7. Verify sprite alignment and dimensions.
8. Preview animations to detect discontinuities.
9. Correct defective frames.
10. Regenerate the final atlases.

Do not consider the project finished simply because the rendering scripts execute successfully.

Visual consistency is the primary acceptance criterion.

## 9. Final Deliverables

Produce:

1. Master character reference.
2. Professional studio background.
3. Complete multi-angle head atlas.
4. Facial expression sprite sheet.
5. Left-facing gesture sprite sheet.
6. Right-facing gesture sprite sheet.
7. Full-body turnaround sheet.
8. Animation sprite sheets.
9. Individual transparent PNG files.
10. GIF previews of animations.
11. JSON asset manifests.
12. A preview composition showing the character inside the finished studio.

## 10. Execution Instructions

Start by inspecting the current project and installed Pixel Art Studio skill documentation.

Follow its actual instructions and APIs. Do not invent commands or assume undocumented functionality.

Use the reference image as the primary visual guide.

Work incrementally:

Phase 1: Reference analysis and character specification.

Phase 2: Master character construction.

Phase 3: Studio environment.

Phase 4: Multi-angle character reconstruction.

Phase 5: Expressions and gestures.

Phase 6: Animation generation.

Phase 7: Sprite-sheet export and quality assurance.

Do not skip the master-character approval stage internally. Render the master character and a small multi-angle preview first, inspect them, and refine them before generating hundreds of frames.

The final result must be a reusable, programmable pixel-art character system suitable for AI tutorials, educational videos, coding demonstrations, technical explainers, and YouTube content.
