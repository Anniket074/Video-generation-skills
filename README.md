# Video Generation Skills

A collection of agent skills for making videos as code. Each skill is a self-contained folder with a `SKILL.md`.

| Skill | What it makes |
|---|---|
| [`video-generation-skill-for-Ranking-videos/`](video-generation-skill-for-Ranking-videos/) | Ranked countdown / buyer's-guide videos ("Top 7 mobiles under ₹30,000") |
| [`ink-wash-style/`](ink-wash-style/) | Sumi-e ink-wash story explainers (Sekiro-style): rice paper, washes, vermilion seals, vertical kanji |

---

# Ranking videos

**An agent skill that turns a list of products into a ranked buyer's-guide video — as code.**

"Top 7 mobiles under ₹30,000": a countdown, real product cutouts, exact prices, three comparable spec chips, one honest verdict each.

[![License: MIT](https://img.shields.io/badge/license-MIT-97ca00)](LICENSE)
[![Agent skill](https://img.shields.io/badge/agent-skill-111111)](#install)
[![Remotion 4](https://img.shields.io/badge/Remotion-4-0b84f3)](https://www.remotion.dev)

![Card layout reference](docs/card-layout.png)

*Card layout reference at 1080×1920. The dashed box is where the transparent product cutout goes.*

---

## Why this exists

Prompt-to-video models are the wrong tool for a buying guide. They misspell prices, warp logos, change the phone between takes, and re-roll the whole clip when one word is wrong.

This skill builds the video the way a motion designer would: **the ranking is data, the layout is code**. Every frame is a pure function of time, so:

- `₹27,499` is typeset, never generated — it is always the exact figure in your JSON.
- Seven cards share one grid, so they read as one product.
- A price change is a one-line edit, not a re-render of the whole idea.
- The output is deterministic: the same input renders the same video.

## The look — three layers

| Layer | What it does | Where it shows |
|---|---|---|
| **Swiss numerals** | Instant rank recognition | Giant rank digit, one accent colour, tabular figures |
| **Data story** | Makes the ranking feel earned | 3 spec chips with normalized mini-bars, price as hero |
| **Dossier framing** | Credibility of a buyer's guide | Editorial grid, as-of date, source line |

No painted textures, no 3D scenes, no character art. Restraint is the brand.

## What you get

- **A fixed visual system** — exact tokens, type scale, grid and motion timings for 9:16 and 16:9.
- **A data contract** — one `products.json` drives the whole video; the validator refuses to render unsourced numbers.
- **Working Remotion components** — `TopN`, `ProductCard`, `Hook`, `Recap`, type-checked against Remotion 4 in strict mode.
- **A QA checklist** — stills per card, timing, loudness, file specs, and a `REPORT.md` template.
- **A validator** — `scripts/check_products.py` catches budget overruns, rank gaps, mismatched chips and missing sources before you render.

## Install

The skill is a folder with a `SKILL.md`. Any agent that can read files and run commands can use it — Claude Code, Codex, Cursor, opencode, Windsurf.

**Claude Code (project):**

```bash
git clone https://github.com/Anniket074/Video-generation-skills.git
mkdir -p .claude/skills
cp -r Video-generation-skills/video-generation-skill-for-Ranking-videos .claude/skills/
```

**Claude Code (global):**

```bash
cp -r Video-generation-skills/video-generation-skill-for-Ranking-videos ~/.claude/skills/
```

**Codex / Cursor / other agents:**

```bash
cp -r Video-generation-skills/video-generation-skill-for-Ranking-videos .agents/skills/
```

**Skills CLI:**

```bash
npx skills add Anniket074/Video-generation-skills
```

**Or just point your agent at it:**

> Read `video-generation-skill-for-Ranking-videos/SKILL.md` and follow it.

## Use it

1. **Make a project folder** and copy the sample data:

   ```bash
   mkdir top7-phones && cd top7-phones
   cp ../Video-generation-skills/video-generation-skill-for-Ranking-videos/assets/example-products.json products.json
   ```

2. **Add product images** — transparent PNGs, ≥1440 px wide, in `public/products/`.

3. **Ask the agent:**

   > Make the video from products.json — Top 7 mobiles under ₹30,000, 9:16, 45 seconds.

The agent fills in the spec, builds the Remotion composition, validates the data, renders stills, looks at them, fixes what's wrong, then renders `out/top7.mp4`.

## The data contract

One file drives everything:

```jsonc
{
  "category": "mobiles",
  "budget": 30000,
  "currency": "INR",
  "asOf": "2026-12-07",          // the date you checked the prices
  "region": "India",
  "angle": "value",              // value | camera | battery | performance
  "specLabels": ["Battery", "Display", "Charging"],
  "products": [
    {
      "rank": 1,
      "name": "Nova X7 Pro",
      "price": 27499,
      "image": "products/nova-x7-pro.png",
      "specs": [
        { "label": "Battery",  "value": "5500 mAh", "score": 67 },
        { "label": "Display",  "value": "120 Hz",   "score": 71 },
        { "label": "Charging", "value": "67 W",     "score": 79 }
      ],
      "verdict": "Best all-rounder at this budget",
      "sources": ["https://…", "https://…"]
    }
  ]
}
```

> The bundled `example-products.json` uses **fictional product names on purpose**. Copy the structure, never the numbers.

Validate before rendering:

```bash
python video-generation-skill-for-Ranking-videos/scripts/check_products.py products.json \
  --n 7 --budget 30000 --public public/
```

Exit 0 means safe to render. Anything else prints the failing field.

## Beat sheet

```
Hook → Rules → Countdown #7 → … → #1 → Reveal → Recap
```

| Total | Hook | Rules | Per card | Reveal | Recap |
|---|---|---|---|---|---|
| 30 s | 2.5 s | 1.5 s | 3.3 s | 3.5 s | 2.0 s |
| **45 s** | **3.0 s** | **2.0 s** | **5.0 s** | **5.0 s** | **4.0 s** |
| 60 s | 4.0 s | 3.0 s | 7.0 s | 6.0 s | 5.0 s |

`card = (total − hook − rules − reveal − recap) / (N − 1)`. The reveal **is** the #1 card, so it replaces a slot rather than adding one.

## What's inside

| File | Job |
|---|---|
| `video-generation-skill-for-Ranking-videos/SKILL.md` | Workflow, beat sheet, card anatomy, the hard rules |
| `references/design-system.md` | Tokens, type scale, grid, components, motion, sound |
| `references/data-contract.md` | JSON schema and the rules that make cards comparable |
| `references/remotion-recipe.md` | Component tree and working code |
| `references/qa-checks.md` | Delivery checklist + `REPORT.md` template |
| `references/audio-pipeline.md` | Voice-over, synthesized score, ducking, loudness |
| `references/3d-card-recipe.md` | 3D card scene: canvas textures, materials, mystery turn, pitfalls |
| `assets/example-products.json` | A complete 7-item set |
| `scripts/check_products.py` | Validator, stdlib only |

## Requirements

- Node.js 18+ and ffmpeg
- A Remotion 4 project (the skill builds one; the recipe needs `remotion` and `react`)
- Python 3 for the validator (no third-party packages)
- Optional, for the audio pipeline: Python 3 with `numpy` and `edge-tts`

## Design decisions worth knowing

- **Real product images only.** A code-rendered phone reads as fake; a generated one warps the logo.
- **No count-up on price.** Prices are facts, not stats — animating digits makes them unreadable in a 5-second card.
- **Exactly three spec chips, same labels for every product.** Comparability is the whole point.
- **The as-of date is mandatory.** A buyer's guide without a date is a liability.
- **Countdown, never count-up.** The ranking is the story; #1 is the payoff.

## License

MIT — see [LICENSE](LICENSE). Use it commercially, fork it, ship it.
