# Audio Pipeline

Voice-over and score for a Top-N video, without licensed assets. Three scripts, run in order:

```
scripts/vo.py    voice clips + timing      -> public/audio/vo/*.wav, voTiming.ts, mix.json
scripts/bgm.py   score synthesized in code  -> public/audio/bgm.wav
scripts/mix.py   mix + mux onto the render  -> out/topN-final.mp4
```

## 1. Voice-over

Use **edge-tts** (free Microsoft neural voices, `pip install edge-tts`). One clip per beat.

| Setting | Default | Why |
|---|---|---|
| Voice | `en-US-GuyNeural` | neutral narrator; any listed voice works |
| Rate | `+15%` | the un-slowed rate otherwise runs ~25% longer than a card can hold |
| Format | 24 kHz mono MP3 → 44.1 kHz mono WAV | convert with ffmpeg before measuring |

```python
import asyncio, edge_tts
comm = edge_tts.Communicate(text, "en-US-GuyNeural", rate="+15%")
asyncio.run(comm.save("clip.mp3"))
```

**Write the lines to the beat, not the beat to the lines.** One sentence per card: rank, name, one concrete fact. The hook gets the method ("ranked by score, ties broken by popularity") because that is what a viewer cannot infer from the pictures.

## 2. Video timing from measured speech

Never hardcode card lengths once there is a voice-over. Measure each clip with `ffprobe`, then derive:

```
hook    = max(4.0, vo_hook    + 0.7)
card[i] = max(5.0, vo_card[i] + 1.0)     # i = 5..2, countdown order
reveal  = max(6.0, vo_1       + 1.6)     # #1 gets more air
recap   = max(4.0, vo_recap   + 0.7)
```

Write the numbers to a generated TS file (`voTiming.ts`) so the Remotion composition and the audio mix read the same values. A 5 s card that holds a 7 s sentence is the most common defect here.

Place the voice `0.25 s` after each beat start so it does not collide with the transition.

## 3. Score synthesized in code

No samples means no licences, and the file is a few hundred KB. A 4-bar loop in a minor key is enough:

```python
CHORDS = [  # Am - F - C - G, one bar each
  {"bass": 55.00, "notes": [220.00, 261.63, 329.63]},
  {"bass": 43.65, "notes": [174.61, 220.00, 261.63]},
  {"bass": 65.41, "notes": [261.63, 329.63, 392.00]},
  {"bass": 49.00, "notes": [196.00, 246.94, 293.66]},
]
```

Per bar at 120 BPM (2 s): pad = sine + 0.22×2nd + 0.08×3rd harmonic with a slow chorus LFO and a 0.45 s attack; bass = sine with `exp(-3.2t)` decay on each beat; kick on beats 1 and 3 (pitch sweep 82 → 42 Hz, `exp(-18t)`); hat on the off-beats (seeded noise, `exp(-90t)`). Fade in 0.6 s, fade out 2 s, normalize to peak 0.62.

Seeded noise matters: `np.random.default_rng(seed)` keeps the render reproducible.

## 4. Mix

Do the mix explicitly in numpy so every level is inspectable and adjustable:

```
bed  = bgm × BED_GAIN (0.13)
duck = 1 − DUCK_DEPTH (0.78) × smoothed_voice_activity   # 250 ms hann window
mix  = bed × duck + voice
```

The bed should sit **6–8 dB under the voice while speaking and ~4 dB below it between cards**. If a gap measures as loud as speech, the music is fighting the narration.

## 5. Loudness

`loudnorm` in its default dynamic mode **pumps the quiet bed up to speech level** and undoes the mix. Instead measure, apply one fixed gain, and re-measure:

```
measure ebur128 I on the raw mix
gain = -14.0 - I
apply volume=gain, then alimiter=limit=0.85:level=disabled
re-measure; repeat (max 3 passes) until within 0.4 LU of target
```

Target: **−14 LUFS integrated** (YouTube/most platforms), true peak ≤ −1 dBTP before AAC encoding.

## 6. Mux and verify

```bash
ffmpeg -i render.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -color_range tv \
  -c:a aac -b:a 192k -movflags +faststart -shortest out.mp4
```

Checks that have caught real defects here:

| Check | Command | Pass |
|---|---|---|
| Loudness | `ffmpeg -i out.mp4 -af ebur128 -f null -` | −14 LUFS ± 0.5 |
| True peak | `-af "ebur128=peak=true"` | ≤ −1 dB |
| Voice vs bed | `-af "atrim=7:8,volumedetect"` on a speech window and a gap | gap ≥ 4 dB quieter |
| Silent gaps | `-af "silencedetect=noise=-35dB:d=0.6"` | none |
| Black frames | `-vf "blackdetect=d=0.1:pix_th=0.10"` | none |
| Pix format | `ffprobe ... pix_fmt` | `yuv420p`, not `yuvj420p` |

Two traps: `-ss` before `-i` on a short window can report the wrong segment, prefer `atrim`; and a card that animates its background from opacity 0 reads as a **black frame** to `blackdetect` even though the design looks fine in a still. Start the first frame with something visible.
