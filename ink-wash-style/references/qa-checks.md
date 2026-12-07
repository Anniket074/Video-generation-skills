# QA checks

Run these before delivering. Anything unchecked goes in `REPORT.md` as open.

## 1. Typecheck

```bash
npx tsc --noEmit -p tsconfig.json
```

Ignore errors in files you did not touch; never ship new ones.

## 2. Stills - one per scene, at its midpoint

Render every scene at `scene_start + 90` (text and seal landed):

```bash
node scripts/render_sekiro_stills.mjs 60 210 336 462 588 714 840 966 1092 1218 1344 1490
```

Then **look at each PNG**. If you (the model) cannot see images, check them numerically:

```python
from PIL import Image
im = Image.open(path).convert("L")
px = list(im.getdata())
print("mean", sum(px)/len(px), "min", min(px), "max", max(px))
```

Pass: mean roughly 180-230 (paper), min < 40 (ink present), max > 240 (highlights).
Fail: mean < 150 (too dark / overlay stuck), min > 120 (no ink - blank frame).

Also verify key regions are not empty: crop the top-right (kanji column), the centre (illustration) and the bottom third (title block) and confirm each has dark pixels.

## 3. No black frames

```bash
ffmpeg -i out/story.mp4 -vf blackdetect=d=0.05:pix_th=0.04 -f null -
```

Zero `black_start` lines. A black frame almost always means a scene that starts at opacity 0 (see Hard rules).

## 4. File specs

```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,color_space \
        -show_entries format=duration,size -of default=noprint_wrappers=1 out/story.mp4
```

- H.264, 1080x1920 (or 1440x2560), 30 fps
- `pix_fmt=yuv420p`, `color_space=bt709` (not `yuvj420p`)
- duration == `TOTAL_FRAMES / 30` (+-0.05 s)

## 5. Fonts

- [ ] The TTF is in `public/fonts/` and loaded with `FontFace` + `delayRender`.
- [ ] Kanji render as glyphs, not tofu boxes, in a still.
- [ ] English and kanji come from the same family (or a deliberate pair).

## 6. Language

- [ ] Every kanji word verified (dictionary / native check).
- [ ] No mixed-up characters (竜 vs 龍, 斬 vs 断) unless intentional.
- [ ] English captions are short, specific and spoiler-aware.

## 7. Art direction

- [ ] One seal-red accent per frame, no second hue.
- [ ] ~65-75% untouched paper.
- [ ] Every silhouette has a rough, dry edge (no clean vector shapes).
- [ ] No faces or detailed hands.
- [ ] The subject reads at phone size - squint at the still.
- [ ] Nothing important within 80 px of any edge.

## 8. Timing

- [ ] Every beat >= 3.5 s and its caption holds >= 1 s after appearing.
- [ ] The seal stamps after the title, not before.
- [ ] No two scenes cut while a stroke is still drawing.

## 9. Performance

Time a 120-frame range before the full render:

```bash
Measure-Command { npx remotion render src/index.ts InkStory out/test.mp4 --frames=0-119 --codec h264 --crf 20 }
```

At 1080x1920, < 60 s for 120 frames is comfortable. If it is far slower, the filters are too large or too many.

## 10. Full render

```bash
npx remotion render src/index.ts InkStory out/story.mp4 \
  --codec h264 --crf 18 --pixel-format yuv420p --color-space bt709
```

Re-run checks 3 and 4 on the final file.

## REPORT.md template

```md
# Ink-wash story short

- Subject: ...
- Duration: 51.5 s (1545 frames @ 30 fps)
- File: out/sekiro-ink.mp4 (1080x1920, h264, yuv420p, bt709)
- Kanji: 葦名, 狼, 神子 ... (verified)
- Stills checked: 12/12
- blackdetect: clean
- Audio: silent / -14 LUFS
- Open: anything not done
```
