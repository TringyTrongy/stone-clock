---
name: Stone clock
description: The great sundial of Jaipur telling the time next to an Indian phone.
colors:
  sky: "#12407a"
  deep: "#0b2a54"
  pale: "#bcd6f2"
  white: "#ffffff"
  vermilion: "#ff5a36"
  vermilion-string: "#ff3d14"
  ink: "#1c1512"
  ink-on-vermilion: "#1c0a04"
  marble: "#e9e5da"
  marble-mark: "#2a2320"
typography:
  display:
    fontFamily: "Rhod, serif"
    fontSize: "clamp(2.5rem, 6.4vw, 6.25rem)"
    fontWeight: 400
    lineHeight: 1
  headline:
    fontFamily: "Rhod, serif"
    fontSize: "clamp(2rem, 4.4vw, 4rem)"
    fontWeight: 400
    lineHeight: 1.08
  title:
    fontFamily: "Rhod, serif"
    fontSize: "clamp(1.75rem, 3vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.1
  body:
    fontFamily: "Yant, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Yant, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1
rounded:
  none: "0"
spacing:
  pad: "clamp(16px, 4vw, 60px)"
  section: "clamp(56px, 8vw, 110px)"
components:
  button:
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 18px"
    height: "48px"
  button-go:
    backgroundColor: "{colors.white}"
    textColor: "{colors.sky}"
  button-hover:
    backgroundColor: "{colors.pale}"
    textColor: "{colors.deep}"
  slider-thumb:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.none}"
    width: "14px"
    height: "36px"
  hour-label:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "4px 6px 2px"
  hour-label-reading:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.ink-on-vermilion}"
---

# Design System: Stone clock

## Overview

**Creative North Star: "The instrument under its own sky"**

A courtyard in Jaipur under a hard sun. The computed building fills the first screen, and the interface sits directly on its sky: two large clocks, stone and phone, then one dark bar of controls. Further down, the page stays on the same sky blue and brings the marble to reading distance.

**Key Characteristics:**
- Sky blue ground with white type. No cream page.
- Flat, square-cornered controls.
- Vermilion marks a reading of the time.
- Text is plain, first person and short (see PRODUCT.md).

## Colors

A blue sky carries the page; ochre plaster and marble supply the warmth inside the pictures.

### Primary
- **Sky** (`sky`): page background, text on white buttons, browser theme colour.
- **Deep sky** (`deep`): control bar, the fallback note, the scrim and glow behind text over the scene.

### Secondary
- **Vermilion** (`vermilion`): the current hour label on the scale.
- **String vermilion** (`vermilion-string`): the string you slide on the marble strip.

### Neutral
- **White** (`white`): text, focus rings, primary buttons, slider thumbs, hour labels.
- **Pale sky** (`pale`): button borders, slider tracks, hover fill, scrollbar thumb.
- **Ink** (`ink`, `ink-on-vermilion`): text on hour labels.
- **Marble** (`marble`, `marble-mark`): the flat ground and graduations of the reading strip.

The 3D scene's plaster, marble, ground and sky colours are computed in the shader in `src/view.js`, lit by the sun's position. They are scene materials, not interface tokens.

### Named Rules
**The One Reading Rule.** Vermilion points at a time being read: the current hour, the string on the marble, its slider thumb, the mark on the scale. It is not a button or link colour.

## Typography

**Display:** Rhodium Libre (declared as `Rhod`, fallback serif), wide and cut. Used for the name, the clocks, headings and the times lettered on the marble.
**Body and Label:** Yantramanav 400 and 700 (declared as `Yant`, fallback sans-serif).

Both are self-hosted from `fonts/` with `font-display: swap`.

### Hierarchy
- **Display:** the two clocks. Each character sits in a fixed box (`.64em`, colon `.3em`) so digits do not shift.
- **Headline:** section headings, balanced wrapping, 24px below.
- **Title:** the page name and the closing section's heading (max 22ch).
- **Body:** running text. The live sentence under the clocks is 1.1875rem / 1.4; the reading result is 1.25rem.
- **Label:** buttons and hour labels. Clock captions use the same size at weight 400.

## Layout

- **Stage:** the first screen is `100svh` (min 580px), a flex column with the view filling it and the control bar below.
- **Gutter:** `pad` on both sides. Sections use `section` above and below; consecutive sections drop the top padding.
- **Text columns:** two equal columns, gap `22px 56px`, max 1120px.
- **Measures:** 52ch for the intro and result, 46ch for the live sentence and note, 60ch for the reading instructions.
- **Marble strip:** full width, `clamp(170px, 30vw, 300px)` tall.
- **Max width 860px:** one text column, clocks spread edge to edge, time slider takes its own full row above the buttons.
- **Landscape, max height 540px:** the stage loses its minimum height, text keeps to the left 60%, the control bar stays on one line.

## Elevation & Depth

The interface has no box shadows. Depth comes from the rendered building and its sun shadows.

- **Sky scrim:** a downward gradient of `deep` behind the top text, at 0.42 opacity, rising to full when the camera is close (0.6s fade).
- **Text glow:** `text-shadow: 0 0 12px var(--deep)` on the live sentence.
- **Flat bar:** the controls sit on solid `deep`.

## Shapes

Every control, label and thumb is square-cornered. Borders are 2px, slider tracks 3px. Arches and the dome belong to the building in the scene, not to the interface.

## Components

### Buttons
Plain square plates, at least 48px tall. Default is transparent with a 2px `pale` border. `.go` (Now, Read it) is solid white with sky text. Hover, on hover-capable devices, fills with `pale`. Disabled or `aria-disabled` drops to 0.55 opacity.

### Sliders
A 3px `pale` track with a tall square white thumb in a 48px hit area (44px for time and day on narrow screens). The guess slider's thumb is `vermilion`.

### Clocks
A small caption over a display-size time, two side by side: "The stone says" and "Indian phones say". When the stone cannot read, it shows `--:--:--`.

### Hour labels
White tags placed over the 3D scale; the current reading is vermilion and drawn on top. Labels that would collide or leave the view are hidden. They are hidden from assistive tech; the times are also given as text.

### The yard (signature)
The full-bleed WebGL view. Drag or arrow keys walk around it. "Go closer" moves the camera to the scale over 1.6s with an eased path; with reduced motion it jumps. Without WebGL 2, or if the context is lost, a still picture replaces it with a written note.

### The marble strip (signature)
A canvas piece of the scale: a mark every 2 seconds, longer ones on each minute, a soft shadow edge computed from the sun's disc, and a vermilion string. After "Read it", a white string shows the true edge and a white bar spans the error.

### Focus and links
Focus is a 3px white outline, offset 3px (inset on canvases). Links inherit colour with a 2px underline and invert to sky on white on hover.

## Do's and Don'ts

### Do:
- **Do** set text directly on the sky, using the scrim or glow where the scene is behind it.
- **Do** give every picture-borne time a text equivalent.
- **Do** keep controls square, flat and at least 44px tall.
- **Do** say what was computed and what was shaped by eye.

### Don't:
- **Don't** use a cream or paper page background.
- **Don't** use vermilion for decoration or general actions.
- **Don't** add rounded corners or box shadows to the interface.
- **Don't** move the camera unless the visitor asks, and honour reduced motion.
