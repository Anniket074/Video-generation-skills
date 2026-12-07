# QA Checks

A render that finished is not a video that is right. Run these in order; stop at the first failure.

## 1. Data

```bash
python scripts/check_products.py products.json --n 7 --budget 30000 --public public/
```

Fails on: wrong count, rank gaps or duplicates, price over budget, wrong number of specs, mismatched spec labels, verdict over 60 characters, missing sources, missing image file, missing `asOf`.

**A failure here is not a rendering problem.** Fix the data, not the video.

## 2. Stills — one per card

Render one still at each card's midpoint **before** the full render:

```bash
npx remotion still TopN out/stills/card-07.png --frame=$((start + 63))
```

For each still, confirm:

- [ ] Rank digit is the largest element and fully readable.
- [ ] Price is larger than the product name and readable at phone size (squint test: shrink to 25% and it should still parse).
- [ ] Product cutout has no white box, no clipped edge, no baked shadow.
- [ ] Exactly three chips, all values on one line, bars visible.
- [ ] Verdict fits on one or two lines, does not collide with the as-of line.
- [ ] Nothing crosses the safe top (160 px) or safe bottom (1620 px).
- [ ] Name does not wrap into the price.

## 3. Transitions

Render the first two frames of every card change:

```bash
npx remotion still TopN out/stills/cut-01.png --frame=$((start - 1))
npx remotion still TopN out/stills/cut-02.png --frame=$((start + 1))
```

- [ ] No frame where two cards overlap.
- [ ] No blank or black frame.
- [ ] The numeral does not appear before the previous card is gone.

## 4. Timing

- [ ] Card duration ≥ 3.0 s (5.0 s at the 45 s default).
- [ ] Final 1.2 s of each card is fully static.
- [ ] #1 is on screen ≥ 3.5 s.
- [ ] Recap holds ≥ 2.0 s after the last row appears.
- [ ] Total matches the planned duration ±1 frame.

## 5. File

```bash
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,pix_fmt -of default=nw=1 out/top7-final.mp4
```

- [ ] 1080×1920 (or 1920×1080), 30 fps, `h264`, `yuv420p` (not `yuvj420p`).
- [ ] Duration within 0.1 s of plan.
- [ ] No black frames at the start, end, or on any cut:

```bash
ffmpeg -i out/top7-final.mp4 -vf "blackdetect=d=0.1:pix_th=0.10" -an -f null -
```

A frame that fades in from nothing is reported here even when the still looks correct.

## 6. Loudness

```bash
ffmpeg -hide_banner -i out/top7-final.mp4 -af ebur128 -f null - 2>&1 | Select-String "I:|Peak:"
```

- [ ] Integrated loudness between −15 and −13 LUFS.
- [ ] True peak ≤ −1.0 dBTP.
- [ ] No silence longer than 0.5 s outside the hook.
- [ ] With a voice-over: the music gap is ≥ 4 dB quieter than a speech window, and no sentence is cut off by a card change (see `audio-pipeline.md`).

## 7. Sync and content

- [ ] The card cut lands on the musical bar (or the hit lands on the cut).
- [ ] Every price on screen matches `products.json` exactly.
- [ ] Every product image matches its name.
- [ ] The as-of date is on the card beat **and** in the recap.
- [ ] Ranks run #N → #1, no repeats, no gaps.

## 8. Report

Write `REPORT.md` next to the MP4:

```markdown
# Top {N} {category} under {budget} — delivery report

- File: out/top7-final.mp4 · 1080×1920 · 30 fps · H.264 · {duration}s
- Loudness: {I} LUFS · true peak {TP} dBTP
- Data: products.json · {N} products · prices as of {asOf}
- Angle: {angle}

## Checks
| Check | Result | Evidence |
|---|---|---|
| Data validator | PASS | exit 0 |
| 7 card stills reviewed | PASS | out/stills/ |
| Transitions clean | PASS | out/stills/cut-* |
| Card ≥ 3.0 s | PASS | 4.2 s each |
| Loudness | PASS | −14.1 LUFS / −1.3 dBTP |
| Prices match JSON | PASS | spot-checked all 7 |

## Open
- Image licences: {list source per image}
- Prices change: re-run the data step before republishing.
```

## What these checks cannot tell you

They confirm the file plays, the layout is clean and the numbers match the JSON. They do **not** confirm the product is a good recommendation. That judgement lives in the `verdict` line and the ranking angle — read them once as a human before publishing.
