# Design System — Top-N Buyer's Guide

Exact numbers. Do not improvise a scale; the consistency is what makes seven cards feel like one product.

## Palette

Two variants. Pick one per video, never mix.

### `ink` (dark) — default for tech, YouTube, Shorts

| Token | Hex | Use |
|---|---|---|
| `bg` | `#0B0D11` | Background |
| `surface` | `#141821` | Chip fill, recap rows |
| `line` | `#232936` | Hairlines, bar track |
| `text` | `#E9EDF5` | Names, values |
| `muted` | `#8B95A8` | Labels, verdict, as-of |
| `accent` | `#FF5A1F` | Rank digit, price, winning chip |
| `accentSoft` | `rgba(255,90,31,.14)` | Rank numeral when used as a watermark |

### `paper` (light) — editorial, Instagram, print feel

| Token | Hex | Use |
|---|---|---|
| `bg` | `#F2EDE4` | Background |
| `surface` | `#E8E1D4` | Chip fill |
| `line` | `#D6CDBC` | Hairlines, bar track |
| `text` | `#16130F` | Names, values |
| `muted` | `#6E6558` | Labels, verdict |
| `accent` | `#D2451E` | Rank digit, price |
| `accentSoft` | `rgba(210,69,30,.12)` | Watermark |

Contrast: `text` on `bg` ≥ 12:1, `muted` on `bg` ≥ 5.5:1, `accent` on `bg` ≥ 4.5:1. Verify on the rendered PNG, not in the design file.

## Type

One grotesk for numerals, names and prices (Space Grotesk, Inter Tight, or Inter with `font-variant-numeric: tabular-nums`). One neutral for labels and verdict (Inter, system-ui). Two families maximum.

### 9:16 — 1080 × 1920

| Element | Size | Weight | Notes |
|---|---|---|---|
| Rank numeral | 420 px | 700 | Tabular, accent |
| Rank label ("RANK") | 24 px | 600 | Uppercase, 0.12em tracking, muted |
| Product name | 68 px | 600 | Max 2 lines, 1.05 line-height |
| Price | 104 px | 700 | Accent, tabular |
| Currency mark | 73 px | 700 | 70% of price, same baseline |
| Chip label | 24 px | 600 | Uppercase, 0.10em, muted |
| Chip value | 42 px | 600 | Text colour |
| Verdict | 36 px | 400 | Muted, max 1 line |
| As-of line | 24 px | 400 | Muted |
| Hook headline | 104 px | 700 | Max 3 lines |
| Recap rank | 72 px | 700 | Accent |
| Recap name | 54 px | 600 | Max 1 line, ellipsis |
| Recap price | 54 px | 700 | Accent, right aligned |

### 16:9 — 1920 × 1080

| Element | Size | Weight |
|---|---|---|
| Rank numeral | 300 px | 700 |
| Product name | 64 px | 600 |
| Price | 88 px | 700 |
| Chip label | 22 px | 600 |
| Chip value | 36 px | 600 |
| Verdict | 34 px | 400 |
| As-of line | 24 px | 400 |

## Grid

- **9:16:** margins 72 px left/right, safe top 160 px, safe bottom 1620 px (platform UI owns the rest). Content column 936 px.
- **16:9:** margins 96 px, safe top 72, safe bottom 1008.
- Chip row: 3 equal columns, 24 px gutter → each 296 px in 9:16.
- Baseline snap: all blocks snap to a 8 px grid.

### Vertical rhythm, 9:16

| Block | y (top) | Height |
|---|---|---|
| Rank label | 160 | 32 |
| Rank numeral | 176 | 420 |
| Product image | 600 | 500 (720 wide, centred) |
| Product name | 1112 | 150 (2 lines max) |
| Price | 1262 | 124 |
| Chips | 1392 | 126 |
| Verdict | 1520 | 48 |
| As-of line | 1580 | 28 |
| Reserved | 1620 | 300 |

## Components

### Rank numeral
Solid accent, sitting on the left margin and bleeding 40 px past the edge is allowed — it reads as a chapter number, not a badge. Optional `accentSoft` duplicate at 1.25× behind it for depth; never more than two copies.

### Price
`currency` at 70% of the price size, baseline-aligned, 6 px gap. Group digits by locale (`₹27,499`, `$1,299`). No decimals. Never abbreviate (`27.5k` is banned — it hides the exact figure).

### Spec chip
```
label  (26 px, uppercase, muted)
value  (46 px, semibold)
bar    (6 px track, radius 3, width = score%)
```
The bar is the only "chart" in the card. `score` is 0–100 normalized against the best product in the set for that spec — compute it once in data, never per render.

### Verdict
One clause. Present tense. Comparative but fair: "Longest battery here", "Best cameras under ₹25k", "Charges in 34 min". If it needs a comma and a clause, it is too long.

### Recap table
7 rows, 175 px pitch. Columns: rank (96 px) · name (flex) · price (right, 220 px). Behind each row, a 4 px battery-life bar in `line`/`accent`. Header row: "TOP 7 · UNDER ₹30,000".

## Motion

30 fps. Hard cuts between cards — no crossfades.

| Element | Animation | Frames |
|---|---|---|
| Rank numeral | scale 1.08 → 1, opacity 0 → 1, easeOutCubic | 0–12 |
| Product image | y +48 → 0, opacity 0 → 1, easeOutCubic | 4–18 |
| Name | y +16 → 0, opacity | 8–18 |
| Price | y +16 → 0, opacity | 10–20 |
| Chips | stagger 6 frames each | 12–30 |
| Verdict | opacity | 20–30 |
| Hold | static | last 36 frames (1.2 s) |

Card length at 45 s / N=7 = 5.0 s = 150 frames. Enter in 30, hold 36, the rest is dwell.

**Never** animate a price by counting digits. **Never** slide the whole card in from off-screen — it wastes the first 0.3 s of a 4-second beat.

## Sound

- Instrumental bed at −18 LUFS under the VO; duck 4 dB when speech is present.
- One short transient on each card cut; a riser (300 ms) into #1; a heavier hit on #1.
- Master: −14 LUFS integrated, true peak ≤ −1 dBTP.
- If there is no VO, the bed can sit at −14 LUFS; keep the transitions audible.

For the full voice-over + synthesized-score pipeline (edge-tts, ducking, measure-then-gain loudness), see `audio-pipeline.md`.
