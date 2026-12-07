# Ink-wash design system

Everything is measured for a **1080x1920** stage at 30 fps. A `Stage` wrapper scales the whole design by `width / 1080`, so the same numbers work at 1440x2560.

## Palette

| Token | Hex | Use |
|---|---|---|
| `paper` | `#E9DFC6` | Base rice paper |
| `paperHi` | `#F4ECD8` | Moon discs, highlights, carved gaps |
| `paperLo` | `#D9CBA8` | Vignette edge, aged corners |
| `ink` | `#191511` | Silhouettes, titles, seals' outline |
| `inkSoft` | `#3A3228` | Captions, washes at mid opacity |
| `inkFaint` | `#6E6353` | Kickers, footers, metadata |
| `seal` | `#A33A28` | The hanko, blood, the Mortal Blade |
| `sealDark` | `#7C281B` | Seal gradient bottom |
| `red` | `#B4482F` | Secondary red inside illustrations only |

Rules: no pure black, no pure white, no second accent hue. Ink is warm black; red is vermilion, never crimson.

## Paper

```tsx
<AbsoluteFill style={{ background: `radial-gradient(120% 85% at 28% 8%, #F4ECD8 0%, #E9DFC6 52%, #D9CBA8 100%)` }} />
{/* fibre noise, tiled */}
<AbsoluteFill style={{ backgroundImage: `url("data:image/svg+xml,${NOISE}")`, mixBlendMode: "multiply" }} />
{/* scroll folds */}
<AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(90,70,40,0.045) 0 1px, transparent 1px 430px, rgba(255,255,255,0.05) 431px 432px, transparent 432px 470px)", mixBlendMode: "multiply" }} />
{/* vignette */}
<AbsoluteFill style={{ background: "radial-gradient(90% 70% at 50% 42%, transparent 52%, rgba(116,92,56,0.18) 100%)" }} />
```

`NOISE` is a 220x220 `feTurbulence` SVG as a data URI - it rasterises once and tiles for free. Never put a full-screen live filter on the paper.

## Washes

A wash is an organic closed blob filled with ink at low opacity, displaced by turbulence and blurred:

```
<path d={blobPath(cx, cy, rx, ry, seed)} fill={ink} opacity={0.2}
      filter="url(#ink-wash)" style={{ mixBlendMode: "multiply" }} />
```

| Depth | Opacity | Example |
|---|---|---|
| Sky / mist | 0.06-0.12 | Cloud banks behind a dragon |
| Far ridge | 0.12-0.2 | Mountains, temple silhouette |
| Mid mass | 0.2-0.3 | Body of a figure, water |
| Near mass | 0.3-0.42 | Foreground mountain, ground shadow |
| Solid silhouette | 0.8-0.95 | The subject itself |

Layer back-to-front, each slightly darker. A deliberate light blob on top of a dark wash (paperHi fill, blurred) carves mist through a shape.

## Brush strokes

Two passes per stroke:

1. a wide pass at ~16% opacity (the wet edge),
2. a narrower solid pass.

Both use `pathLength={1}`, `strokeDasharray="1"`, `strokeDashoffset={1 - p}` so the stroke paints on. Round caps give tapered tips; for a real taper split the path into a thin tail and a thick body.

Widths at 1080 wide: 2-3 hairline, 4-6 standard, 7-12 bold gesture, 13+ the one big cut.

Apply `filter="url(#ink-rough)"` (small displacement) to every silhouette edge - perfectly smooth vector edges read as clip-art.

## Seals (hanko)

- Square, 64-104 px, radius ~9%, rotated -6..+6 deg.
- Gradient `seal -> sealDark`, inset shadow, an inner paper-coloured border at 8% inset.
- 1-2 characters, paper-coloured, vertical when two.
- Enters with `easeOutBack` scale 0.72 -> 1 over 10 frames, on a beat.
- Max one per story beat, two in the title card.
- Common marks: 忍 (shinobi), 死 (death), 影 (shadow), 剣 (sword), 竜 (dragon), 終 (end).

## Typography

One family: **Shippori Mincho** (400/700), which covers Latin and Japanese.

| Role | Size | Weight | Notes |
|---|---|---|---|
| Hero Latin (SEKIRO) | 168 | 700 | letter-spacing 0.06em |
| Hero kanji (vertical) | 148 | 700 | vertical-rl, 0.12em |
| Beat title | 100 (88 if > 14 chars, 78 if > 18) | 700 | ink |
| Caption | 38 | 400 | inkSoft, line-height 1.5, max 840 px |
| Kicker | 23 | 400 | uppercase, 0.3em tracking, inkSoft |
| Vertical kanji | 46 | 600 | vertical-rl, 0.22em |
| Footer | 20 | 400 | 0.32em, inkFaint |

Text gets a whisper of ink bleed: `filter: url(#ink-text)` (fine turbulence + 1.6 px displacement + 0.35 blur). Never apply it to captions below ~30 px or they lose legibility.

## Layout (1080x1920)

```
Beat frame
  kicker      left 88, top 128          ── dash + label
  kanji+seal  right 92, top 96          ── column, seal 24 px below
  illustration left 20, top 244, 1040x800   (viewBox 900x820)
  title block  left 88, right 88, top 1228
  footer       left 88 / right 88, bottom 64
Title frame
  enso        centre (540, 650), r 262
  隻狼        vertically centred in the enso
  SEKIRO      top 1010, centred, 168 px
  rule        top 1216
  subtitle    top 1272
Finale frame
  giant kanji right 118, top 320, 300 px vertical
  cut stroke  a tapered slash crossing it
  seal        right 236, top 930
  text block  left 88, top 1200
```

## Motion

| Element | Delay | Duration | Easing |
|---|---|---|---|
| Paper veil clears | 0 | 11 | easeOut |
| Wash mass | 2-5 | 20 | easeOut |
| Main strokes | 8-16 | 10-24 | linear |
| Silhouette | 20 | 20 | easeOut |
| Kanji column | 20 | 14 | easeOut |
| Kicker | 20 | 12 | easeOut |
| Title | 38 | 16 | easeOut |
| Brush rule | 50 | 12 | linear |
| Caption | 56 | 18 | easeOut |
| Seal | 62 | 10 | easeOutBack |
| Drift | 0 | whole beat | linear, 1 -> 1.035 |

Easings used: `easeOut = 1-(1-t)^3`, `easeInOut`, `easeOutBack` (seals only). Strokes draw linearly - a brush moves at a constant speed.

There are **no crossfades**. Each scene begins with an opaque paper veil that clears in 11 frames - a handscroll page turn.

## Signature details

- Enso circles are almost closed (300-318 deg sweep) with a gap; never a perfect ring.
- A splat of 10-30 droplets accompanies every impact (cut, stamp, footfall).
- Grass and reeds are one compound path of 20-40 curved blades, drawn in one long stroke.
- Moon = paperHi disc + a faint enso ring around it.
- Birds = three "m" strokes near the moon.
- Vertical kanji always sits top-right; the seal sits under it.
