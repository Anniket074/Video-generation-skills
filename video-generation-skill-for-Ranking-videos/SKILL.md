---
name: video-generation-skill-for-Ranking-videos
description: Make ranked "Top N <product> under <budget>" videos — countdown listicles and buyer's guides — as code, in the Swiss-numeral + data-story + editorial-dossier look. Use when the user asks for a "top 7 phones under 30,000", "best 5 laptops under $1000", "top 10 … ranked", a ranked countdown, a comparison short, or a buyer's guide. Not for single-product reviews, unboxings, or pure entertainment rankings.
---

# Top-N Buyer's Guide

N products, one budget, a countdown, and one honest reason to pick each. Built as code so prices and specs never drift and text is always sharp.

## The look — three layers, one system

| Layer | Does | Where it shows |
|---|---|---|
| **Swiss numerals** | Instant rank recognition | Huge rank digit, one accent colour, tabular figures |
| **Data story** | Makes the ranking feel earned | 3 spec chips with normalized mini-bars, price as the hero number |
| **Dossier framing** | Credibility of a buyer's guide | Editorial grid, as-of date, source line, restrained palette |

Never mix in a fourth look (painted textures, 3D scenes, character art). Restraint is the brand.

## When to use

- "Top 7 mobiles under ₹30,000", "best 5 laptops under $1,000", "top 10 headphones ranked"
- Buyer's guide, countdown, listicle, comparison short
- Any video whose job is **helping someone choose between N options under a constraint**

**Do not use** for: a single-product review, an unboxing, a sponsored single-product promo, or a joke ranking where accuracy doesn't matter (use the `pop` style instead).

## Workflow

### 0. Intake — ask at most five questions

1. **Category + budget + currency** ("mobiles under ₹30,000")
2. **Region + date checked** (prices differ by market and week)
3. **What you're ranking on** (value? camera? battery? — pick the angle, not all three)
4. **Platform + aspect** (9:16 Shorts/Reels default; 16:9 for YouTube long)
5. **Tone** (neutral buyer's guide or opinionated)

Ask once, then build. Do not stall for a sixth question.

### 1. Data before design

Write `products.json` first, following `references/data-contract.md`.

- Exactly N products, ranks 1..N, no ties.
- Every price and spec line carries a `source` URL. **Unsourced ⇒ omit the field, never guess.**
- Three spec labels, identical for every product, so the chips are comparable.
- `asOf` date is required and appears on screen.

Validate before rendering:

```bash
python scripts/check_products.py products.json --n 7 --budget 30000 --public public/
```

### 2. Spec the video

- Duration from the beat sheet below (default 45 s for N=7).
- Palette: `ink` (dark, tech/YouTube) or `paper` (light, editorial/Instagram).
- Type: one grotesk for numerals and headings, one for body. Tabular figures on.
- Music: instrumental bed, cuts on the bar. Default 120 BPM → card = 2 bars = 4 s.

### 2.5 The metric hero

When the ranked things have no price (anime, games, films, restaurants), keep the layout and swap the hero number:

| Price video | Metric video |
|---|---|
| Product cutout (transparent PNG) | Poster / still in its own aspect ratio (2:3 for anime covers), rounded corners |
| Price, 104 px accent | **Score or rating**, 96 px accent, with a 420 px gauge bar under it |
| 3 spec chips | 3 metadata chips (episodes / year / studio) |
| as-of date on the cards | source + date on the hook and in the recap |

Use the subject's dominant colour (cover art has one) for a soft radial glow behind the poster. Keep the numeral, the grid and the countdown identical to the product version.

### 2.6 The 3D card variant

When the cards should feel like physical objects, render the card in WebGL with `@remotion/three` + `@react-three/fiber`: the face drawn to a canvas texture, a thin 3D box, the card spinning in from the dark showing its back before turning to face the viewer. Keep the HTML overlay (score, meta, verdict) in normal DOM above the canvas.

Read `references/3d-card-recipe.md` before building one. Two rules it inherits: reuse the flat cut's timing so the same audio can be muxed, and render 3D with `--concurrency 1 --timeout 150000` because WebGL shader compilation is flaky in headless Chrome.

### 3. Build

Default route: **Remotion** — see `references/remotion-recipe.md` for the component tree, layout constants and working code.

Alternative route: HTML/CSS/JS + headless Chrome + ffmpeg. Same layout numbers, same data contract; only the render harness changes.

Output layout:

```
top7-<category>/
  products.json
  public/products/<slug>.png     # transparent cutouts
  public/audio/music.mp3
  src/TopN.tsx, src/ProductCard.tsx, src/Recap.tsx, src/theme.ts
  out/top7.mp4
  REPORT.md
```

### 4. Check

Run `references/qa-checks.md`. Minimum bar:

- `check_products.py` passes.
- A still at each card's midpoint, looked at. Numeral, name, price, 3 chips, verdict all visible; nothing clipped; price readable at phone size.
- Every card on screen ≥ 3.0 s; the final 1.2 s of each card is static.
- Recap table has 7 rows, no overlap, includes the as-of date.
- File: 1080×1920 (or 1920×1080), 30 fps, H.264, yuv420p, −14 LUFS, true peak ≤ −1 dBTP.

### 5. Audio (optional, recommended)

With a voice-over, **the timing comes from the voice**, not from a fixed beat sheet. See `references/audio-pipeline.md`:

1. Generate one voice clip per beat (edge-tts), measure each with ffprobe.
2. Derive every card length from the measured speech, write it to a generated `voTiming.ts`.
3. Synthesize the score in code (no licensed music), duck it under the voice.
4. Mix by measure-then-gain, not dynamic `loudnorm`.
5. Verify loudness, peak, voice/bed ratio, silent gaps and black frames.

### 6. Deliver

Hand over the MP4, `REPORT.md` (what was checked and what is still open), and the source folder so an eighth product is a one-line data edit.

---

## Beat sheet

```
0.0  Hook          "7 phones under ₹30,000 — #1 is not what you think"
     Rules         1 line: cutoff, date checked, ranking angle
     Countdown      #7 → #1, one card each
     Reveal         #1 holds, bigger, beat drop
     Recap          7-row table + as-of date + CTA
```

| Total | Hook | Rules | Per card | Reveal | Recap |
|---|---|---|---|---|---|
| 30 s | 2.5 s | 1.5 s | 3.3 s | 3.5 s | 2.0 s |
| **45 s** | **3.0 s** | **2.0 s** | **5.0 s** | **5.0 s** | **4.0 s** |
| 60 s | 4.0 s | 3.0 s | 7.0 s | 6.0 s | 5.0 s |

Formula: `card = (total − hook − rules − reveal − recap) / (N − 1)`. The reveal *is* the #1 card, so it replaces one card slot rather than adding to it.

**Count down, never up.** #7 first, #1 last. The ranking is the story; the reveal is the payoff.

## Card anatomy (9:16, 1080×1920)

```
┌──────────────────────────────────┐  y=160  safe top
│  RANK                            │
│   7        (numeral, 420px)      │
│                                  │
│        [ product cutout ]        │  y=600–1100, 720×500
│                                  │
│  Nova X7 Pro                     │  y=1112, 68px, max 2 lines
│  ₹27,499                         │  y=1262, 104px, accent
│  ┌────────┬────────┬────────┐    │  y=1392
│  │BATTERY │DISPLAY │CHARGING│    │  chips, 3 across
│  │5500mAh │120Hz   │67W     │    │
│  └────────┴────────┴────────┘    │
│  Best battery life here.         │  y=1520, 36px, ≤ 60 chars
│  Prices as of 7 Dec 2026         │  y=1580, 24px, muted
└──────────────────────────────────┘  y=1620  safe bottom
```

- Margins 72 px. Right edge 1008 px.
- Rank numeral is the largest element — 420 px in 9:16, 300 px in 16:9.
- Price is the **second** largest. Never smaller than the product name.
- Exactly **3 chips**. Each = label (24 px, uppercase, muted) above value (42 px, semibold) over a 6 px bar normalized 0–100 against the best in the set.
- Verdict: one line, ≤ 60 characters, no unsupported superlatives ("great battery", not "best ever").
- 16:9: two columns — product left 45%, numeral + name + price + chips right; verdict along the bottom.

## Hard rules

1. **Real product images only.** Transparent PNG cutouts. Never render a phone from code, never generate it with an image model — shape drift and logo warping destroy trust.
2. **No invented numbers.** Every price and spec is sourced or omitted.
3. **One accent colour** across all seven cards. It marks rank and price, nothing else.
4. **Same three spec labels** for every product, or the chips aren't comparable.
5. **No count-up on price.** Prices are facts, not stats; a count-up makes them unreadable. Count-up is allowed only on a recap total ("you save ₹18,000").
6. **as-of date on screen.** Prices change; a buyer's guide without a date is a liability.
7. **Hold ≥ 1.2 s** of stillness at the end of every card, or viewers never read the price.
8. **#1 gets the reveal** — bigger frame, longer hold, the only card with a musical accent.
9. **Never open a card on an empty frame.** Starting the background, numeral or poster at opacity 0 looks fine in a still but registers as a black frame to `blackdetect` (and to a viewer). Start with something visible, then animate.
10. **Load fonts with `FontFace` + `delayRender`**, from `public/fonts/`. System font fallbacks make the render non-deterministic across machines.
11. **With a voice-over, derive the timing from the measured speech.** Never stretch a sentence to fit a card.
12. **In 3D, keep the shader stable.** Do not let a material gain or lose a texture mid-render (gate the mesh on the texture), and render with `--concurrency 1 --timeout 150000`.

## Do / Don't

| Do | Don't |
|---|---|
| Rank digit bleeding slightly off the margin | Numeral in a neat little circle |
| Flat or radial backdrop behind the cutout | Busy scene behind the product |
| Price with the currency mark at 70% size, same baseline | Currency mark at full size, floating |
| Three chips, one winner highlighted | Six chips of equal weight |
| Hard cuts on the beat | Crossfades between cards |
| Recap table as the last beat | "Thanks for watching" card |

## Why this beats the alternatives

- **vs 3D product render** — you rarely have accurate models; a generic 3D phone reads as fake.
- **vs AI image/video generation** — prices and model names get misspelled; every retry costs money and drifts.
- **vs painted/craft styles** — they fight the "which one should I buy" intent.

## Files

- `references/design-system.md` — tokens, type scale, grid, both aspects
- `references/data-contract.md` — JSON schema and validation rules
- `references/remotion-recipe.md` — component tree and working code
- `references/qa-checks.md` — the delivery checklist
- `references/audio-pipeline.md` — voice-over, synthesized score, ducking, loudness
- `references/3d-card-recipe.md` — 3D card scene: canvas textures, materials, mystery turn, pitfalls
- `assets/example-products.json` — a filled 7-item sample
- `scripts/check_products.py` — validator

## Install

Project-level (already done here): `.claude/skills/video-generation-skill-for-Ranking-videos/`

Global for Claude Code:

```bash
cp -r .claude/skills/video-generation-skill-for-Ranking-videos ~/.claude/skills/
```

Other agents: copy to `.agents/skills/` (Codex/Cursor) or point the agent at `SKILL.md` directly.
