# Remotion recipe

## Project

```
package: remotion @^4, react 18, react-dom 18, @remotion/cli
entry:   src/index.ts  ->  registerRoot(Root)
```

```tsx
// src/Root.tsx
import { Composition } from "remotion";
import { InkStory, TOTAL_FRAMES } from "./videos/inkstory/InkStory";

export const Root = () => (
  <>
    <Composition id="InkStory" component={InkStory} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="InkStory2K" component={InkStory} durationInFrames={TOTAL_FRAMES} fps={30} width={1440} height={2560} />
  </>
);
```

## Component tree

```
InkStory
└── Stage (scales the 1080x1920 design to any composition size)
    ├── Fonts            (FontFace + delayRender)
    ├── InkDefs          (SVG <filter> definitions, mounted once)
    ├── Sequence title   -> TitleScene
    ├── Sequence beat i  -> BeatScene (Paper, Ill, kanji column, text block, Footer, Veil)
    ├── Sequence finale  -> FinaleScene
    └── Grain            (fine paper grain + vignette over everything)
```

Each scene is one `Sequence`; Remotion unmounts it outside its range, so every SVG filter id must live in `InkDefs` at the root, not inside a scene.

## Stage

```tsx
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width } = useVideoConfig();
  const s = width / 1080;
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920,
                    transform: `scale(${s})`, transformOrigin: "top left", overflow: "hidden" }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};
```

## Timing helper

```tsx
export const useP = (delay: number, dur: number, ease = easeOut) => {
  const frame = useCurrentFrame();
  return ease(clamp01((frame - delay) / Math.max(dur, 1)));
};
```

Every primitive calls `useP` - so primitives must render unconditionally (never inside an `if`).

## Draw (paints a stroke on)

```tsx
export const Draw: React.FC<{ d: string; w?: number; color?: string; delay?: number; dur?: number; opacity?: number; taper?: boolean; filter?: string }>
  = ({ d, w = 6, color = C.ink, delay = 0, dur = 18, opacity = 1, taper = true, filter }) => {
  const p = useP(delay, dur, (t) => t);
  if (p <= 0) return null;
  return (
    <g opacity={opacity} filter={filter}>
      {taper && <path d={d} fill="none" stroke={color} strokeWidth={w * 1.9} strokeLinecap="round"
                       pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.16} />}
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </g>
  );
};
```

## Wash

```tsx
export const Wash: React.FC<{ cx: number; cy: number; rx: number; ry: number; seed?: number; opacity?: number; delay?: number; color?: string }>
  = ({ cx, cy, rx, ry, seed = 1, opacity = 0.3, delay = 0, color = C.ink }) => {
  const p = useP(delay, 20);
  const d = React.useMemo(() => blobPath(cx, cy, rx, ry, seed), [cx, cy, rx, ry, seed]);
  return <path d={d} fill={color} opacity={opacity * p} filter="url(#ink-wash)"
               style={{ mixBlendMode: "multiply" }} />;
};
```

`blobPath` samples 11 points around an ellipse with seeded radial jitter and joins them with Catmull-Rom -> cubic Bezier. Same seed, same shape, every frame.

## Enso

```tsx
// sweep of ~305 deg leaves the traditional gap
const d = `M ${x0} ${y0} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x1} ${y1}`;
<g opacity={0.85} filter="url(#ink-rough)">
  <path d={d} fill="none" stroke={ink} strokeWidth={w * 1.35} strokeLinecap="round"
        pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.18} />
  <path d={d} fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round"
        pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
</g>
```

## Seal

```tsx
<div style={{ width: size, height: size, borderRadius: size * 0.09,
  background: `linear-gradient(135deg, ${C.seal} 0%, ${C.sealDark} 78%)`,
  display: "grid", placeItems: "center", opacity: o,
  transform: `rotate(${rot}deg) scale(${0.72 + 0.28 * p})`, position: "relative", overflow: "hidden" }}>
  <div style={{ position: "absolute", inset: size * 0.08, border: "2px solid rgba(245,230,205,0.5)" }} />
  <span style={{ color: "#F2E6CB", fontFamily: SERIF, fontWeight: 700, lineHeight: 1,
    fontSize: size * (two ? 0.34 : 0.46), writingMode: two ? "vertical-rl" : "horizontal-tb" }}>
    {text}
  </span>
</div>
```

## Scene skeleton

```tsx
export const BeatScene: React.FC<{ beat: Beat; index: number; total: number }> = ({ beat, index, total }) => {
  const frame = useCurrentFrame();
  const drift = 1 + 0.035 * Math.min(1, frame / BEAT_FRAMES);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", top: 244, left: 20, width: 1040, height: 800,
                    transform: `scale(${drift})`, transformOrigin: "center 58%" }}>
        <Ill name={beat.key} />
      </div>
      <div style={{ position: "absolute", top: 96, right: 92, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <VKanji text={beat.kanji} size={46} delay={20} />
        <Seal text={beat.seal} size={78} delay={62} rot={-4} />
      </div>
      {/* kicker, title, rule, caption */}
      <Veil />
    </AbsoluteFill>
  );
};
```

## Composition with sequences

```tsx
export const InkStory = () => {
  const finaleAt = TITLE_FRAMES + BEATS.length * BEAT_FRAMES;
  return (
    <Stage>
      <Fonts />
      <InkDefs />
      <Sequence durationInFrames={TITLE_FRAMES}><TitleScene /></Sequence>
      {BEATS.map((b, i) => (
        <Sequence key={b.key} from={TITLE_FRAMES + i * BEAT_FRAMES} durationInFrames={BEAT_FRAMES}>
          <BeatScene beat={b} index={i} total={BEATS.length} />
        </Sequence>
      ))}
      <Sequence from={finaleAt} durationInFrames={FINALE_FRAMES}><FinaleScene /></Sequence>
      <Grain />
    </Stage>
  );
};
```

## Pitfalls found the hard way

| Symptom | Cause | Fix |
|---|---|---|
| Enso / `<g>` invisible | SVG element rendered in a `<div>` | Wrap in `<svg viewBox=...>` |
| Kanji shows as boxes | System font lacks CJK | FontFace a CJK serif via `delayRender` |
| First frame black in `blackdetect` | Scene starts at opacity 0 | Paper veil that fades out |
| Render crawls | Full-screen turbulence filters | Filter local shapes only; time a 120-frame render |
| `yuvj420p` rejected by platform | Remotion default full-range | `--pixel-color yuv420p --color-space bt709` |
| Fonts differ between machines | System fallback | Always bundle the TTF in `public/fonts` |
| Text filter unreadable | `ink-text` on small type | Only on >= 30 px headings |
