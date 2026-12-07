---
name: ink-wash-style
description: Make sumi-e ink-wash videos as code: rice paper, soft ink washes, brush-drawn strokes, vermilion hanko seals, enso circles and vertical kanji. Use when the user asks for an ink wash / sumi-e / Japanese handscroll look, a poetic story explainer (Sekiro, Ghost of Tsushima, a legend, a historical tale), or a "painted in ink" short. Not for flat vector explainers, data listicles or product UIs.
---

# Ink Wash

*One breath, one stroke.* A sumi-e system for story explainers built as code. The style is suggestion: the paper is the subject, and ink is what you choose to leave out.

## The look - five materials

| Material | Does | Where it shows |
|---|---|---|
| **Paper** | Sets the whole tone | Warm rice paper with fibre grain, faint scroll folds, darker edges |
| **Wash** | Builds depth without lines | Mountain ridges, mist, clouds, shadows - soft grey dilutions, multiplied |
| **Stroke** | Carries the gesture | Tapered dark lines with dry-brush edges: branches, blades, ground, folds |
| **Seal** | Punctuates the frame | One vermilion hanko per scene, stamped on a beat |
| **Kanji** | Marks the chapter | A vertical column top-right, with the seal beneath it |

## Principles

1. **Suggest, don't depict.** A mountain is a wash edge. A shinobi is a scarf, a stance and a blade. Never add a face.
2. **Negative space is a character.** Aim for ~65-75% untouched paper per frame.
3. **One red per frame.** The seal (or a blood drop, or a red blade) is the only colour. Never two competing reds.
4. **Everything paints on.** Washes fade in, strokes draw with `strokeDashoffset`, seals stamp with an overshoot. Nothing just "appears" except text.
5. **Chapter marks, not subtitles.** The kanji column is part of the art; English lives below the illustration.
6. **Drift, never cut.** A slow 3.5% scale drift across each beat keeps a still composition alive.

## When to use

- "Sekiro story explained", "the legend of ...", "make it look like a Japanese ink painting"
- Sumi-e / ink wash / handscroll requests, haiku or poem videos, historical or folk tales
- A poetic recap or lore explainer where mood matters more than data

**Do not use** for buyer's guides, dashboards, product promos, fast comedy or anything that needs exact numbers on screen - that is the `video-generation-skill-for-Ranking-videos` look.

## Workflow

### 0. Intake - ask at most five questions

1. **Subject and spoiler level** (a story explainer usually spoils - confirm)
2. **Aspect + length** (9:16 short default, 1080x1920, 45-60 s)
3. **Language of the kanji** (Japanese chapter marks? keep them? which words?)
4. **Tone** (reverent explainer, mythic trailer, playful)
5. **Voice-over or silent** (if VO: language, voice, pace)

Then build. Do not stall for a sixth question.

### 1. Beat sheet before pixels

One beat = one scene = one idea. For each beat write:

```
kanji:   不死斬       (chapter mark, 2-4 characters, real Japanese)
kicker:  THE HUNT     (small caps label, 2-3 words)
title:   The Mortal Blade   (the line that must land, <= 22 chars)
caption: The only edge that can kill a god.   (<= 60 chars)
seal:    斬           (one character, matches the beat)
```

10 beats + title + finale is a comfortable 50 s short. Put the beats in a data file, not in JSX, so the script can be edited without touching layout.

### 2. Tokens

Copy `assets/theme.ts`. Warm paper, near-black ink, one seal red. No second accent, no pure white, no pure black.

### 3. Primitives

Start from `assets/ink-primitives.tsx` and `assets/math.ts`. They give you: paper, grain, veil, `Draw` (brush stroke that paints on), `Wash` (organic ink blob), `Splat`, `Seal`, `Enso`, `VKanji`, `InkText`, `BrushRule`, `Petals`, and the `useP` timing helper.

### 4. Compose scenes

Each beat is a full-frame SVG illustration (viewBox `0 0 900 820`) plus the typographic frame. See `references/illustration-guide.md` for the composition rules and scene recipes (castle, figure, dragon, blade, duel...).

### 5. Choreograph

Every beat follows the same timeline so the video feels authored, not random. See the table below and `references/design-system.md`.

### 6. Render stills and actually look at them

```bash
node scripts/render_stills.mjs 60 210 336 462 588 714 840 966 1092 1218 1344 1490
```

Then read the PNGs. If your model cannot see images, verify with a pixel check (mean luma, min/max, ink coverage per band) and an ASCII downsample - never ship on faith.

### 7. Full render + QA

Run `references/qa-checks.md`. Minimum bar: typecheck clean, no black frames, yuv420p/bt709, correct duration, every kanji verified.

## Beat timeline (126 frames @ 30 fps = 4.2 s)

| Element | Delay | Duration | Easing |
|---|---|---|---|
| Paper veil clears | 0 | 11 | easeOut |
| Wash mass | 2-5 | 20 | easeOut |
| Main strokes draw | 8-16 | 10-24 | linear |
| Silhouette / figure | 20 | 20 | easeOut |
| Kanji column | 20 | 14 | easeOut |
| Kicker | 20 | 12 | easeOut |
| Title | 38 | 16 | easeOut |
| Brush rule | 50 | 12 | linear |
| Caption | 56 | 18 | easeOut |
| Seal stamps | 62 | 10 | easeOutBack |
| Illustration drift | 0 | 126 | linear, scale 1 -> 1.035 |

Title scene 120 frames, finale 165 frames. `TOTAL = 120 + N*126 + 165`.

## Hard rules

1. **SVG primitives must live inside an `<svg>`.** A `<g>`/`<path>` component placed directly in a `<div>` is dropped by the browser - your enso silently disappears. Wrap any raw SVG in `<svg viewBox="0 0 1080 1920">`.
2. **Load fonts with `FontFace` + `delayRender`.** Use a CJK serif that also covers Latin (Shippori Mincho). Never rely on system fallbacks - kanji become tofu on other machines.
3. **Kanji must be real and correct.** Look every word up. Wrong kanji ruins the credibility faster than bad art. When unsure, use fewer characters.
4. **One seal red.** `#A33A28` and its darker shade only. Red marks the seal, a blood drop, or the Mortal Blade - nothing else.
5. **Keep filters local.** `feTurbulence` + `feDisplacementMap` is the ink texture; applied full-screen on every element it will crawl. Filter washes and strokes, not the whole frame. Time a 120-frame range render before committing.
6. **Never open a frame on emptiness.** Start every scene with a paper veil that clears, or a visible wash. Opacity-0-first animations register as black frames to `blackdetect` and to the eye.
7. **Render yuv420p / bt709.** `yuvj420p` is rejected by some platforms.
8. **Vertical kanji** needs `writing-mode: vertical-rl` and `letter-spacing`; it reads right-to-left, one column per word.
9. **No faces, no hands with five fingers, no western perspective.** Silhouette, gesture, suggestion.
10. **Hold the last 1 s of every beat still.** Let the seal and caption land before the page turns.

## Do / Don't

| Do | Don't |
|---|---|
| Big empty paper around a small subject | Fill the frame edge to edge |
| Wash behind, stroke in front | Flat grey shapes |
| One enso, one seal, one line of red | Red in the title, the seal and the art |
| Silhouettes with a clear prop (blade, spear, scarf) | Detailed character art |
| Kanji as a vertical chapter mark | Kanji as decoration sprinkled everywhere |
| Paper page-turn between beats | Crossfade or zoom transitions |
| Serif type with slight ink bleed | Clean geometric sans headlines |

## Files

- `references/design-system.md` - palette, materials, type scale, layout constants, motion
- `references/remotion-recipe.md` - component tree and working code
- `references/illustration-guide.md` - sumi-e composition rules and scene recipes
- `references/qa-checks.md` - delivery checklist
- `assets/ink-primitives.tsx` - the full primitive set
- `assets/math.ts` - seeded blob/splatter helpers
- `assets/theme.ts` - palette + font stack
- `assets/Fonts.tsx` - Shippori Mincho loader
- `assets/example-story-beats.ts` - a complete Sekiro beat sheet

## Install

Project-level: `.claude/skills/ink-wash-style/`

Global for Claude Code:

```bash
cp -r .claude/skills/ink-wash-style ~/.claude/skills/
```

Other agents: copy to `.agents/skills/` or point the agent at `SKILL.md` directly.
