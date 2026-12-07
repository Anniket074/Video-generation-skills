# Remotion Recipe

Working code for Remotion 4. Type-checked with `tsc --strict` against Remotion 4.0.484 and React 18. Layout is driven entirely by a `Layout` object, so 9:16 and 16:9 are the same component with different numbers — no branching in the JSX.

## File tree

```
src/
  Root.tsx
  topn/
    types.ts
    theme.ts
    layout.ts
    TopN.tsx
    ProductCard.tsx
    Recap.tsx
    Hook.tsx
```

## `types.ts`

```ts
export type Spec = { label: string; value: string; score: number };

export type Product = {
  rank: number;
  name: string;
  price: number;
  image: string;
  specs: Spec[];
  verdict: string;
  sources: string[];
};

export type TopNData = {
  category: string;
  budget: number;
  currency: string;
  asOf: string;
  region: string;
  angle: string;
  specLabels: string[];
  products: Product[];
};

export type Timing = {
  hook: number; rules: number; card: number; reveal: number; recap: number;
};

export const TIMING: Record<"30" | "45" | "60", Timing> = {
  "30": { hook: 2.5, rules: 1.5, card: 3.3, reveal: 3.5, recap: 2.0 },
  "45": { hook: 3.0, rules: 2.0, card: 5.0, reveal: 5.0, recap: 4.0 },
  "60": { hook: 4.0, rules: 3.0, card: 7.0, reveal: 6.0, recap: 5.0 },
};
```

## `theme.ts`

```ts
export type ThemeName = "ink" | "paper";

export const THEMES = {
  ink: {
    bg: "#0B0D11", surface: "#141821", line: "#232936",
    text: "#E9EDF5", muted: "#8B95A8",
    accent: "#FF5A1F", accentSoft: "rgba(255,90,31,.14)",
  },
  paper: {
    bg: "#F2EDE4", surface: "#E8E1D4", line: "#D6CDBC",
    text: "#16130F", muted: "#6E6558",
    accent: "#D2451E", accentSoft: "rgba(210,69,30,.12)",
  },
} as const;

export const FONT = "'Space Grotesk', Inter, system-ui, sans-serif";

export const symbol = (currency: string) =>
  ({ INR: "₹", USD: "$", EUR: "€", GBP: "£" } as Record<string, string>)[currency] ?? "";

export const money = (n: number, currency: string) =>
  symbol(currency) + n.toLocaleString("en-IN");
```

## `layout.ts`

```ts
import type { CSSProperties } from "react";

type Box = { x: number; y: number; w: number; h: number };

export type Layout = {
  rankLabel: Box; rank: Box; image: Box; name: Box; price: Box;
  chips: Box; verdict: Box; asOf: Box;
  sizes: {
    rankLabel: number; rank: number; name: number; price: number;
    chipLabel: number; chipValue: number; verdict: number; asOf: number;
  };
  chipGap: number; barHeight: number;
};

export const TALL: Layout = {
  rankLabel: { x: 72, y: 160, w: 400, h: 32 },
  rank:      { x: 56, y: 176, w: 460, h: 420 },
  image:     { x: 180, y: 600, w: 720, h: 500 },
  name:      { x: 72, y: 1112, w: 936, h: 150 },
  price:     { x: 72, y: 1262, w: 936, h: 124 },
  chips:     { x: 72, y: 1392, w: 936, h: 126 },
  verdict:   { x: 72, y: 1520, w: 936, h: 48 },
  asOf:      { x: 72, y: 1580, w: 936, h: 28 },
  sizes: { rankLabel: 24, rank: 420, name: 68, price: 104, chipLabel: 24, chipValue: 42, verdict: 36, asOf: 24 },
  chipGap: 24,
  barHeight: 6,
};

export const WIDE: Layout = {
  rankLabel: { x: 96, y: 96, w: 400, h: 32 },
  rank:      { x: 84, y: 118, w: 420, h: 300 },
  image:     { x: 120, y: 420, w: 760, h: 500 },
  name:      { x: 980, y: 200, w: 844, h: 90 },
  price:     { x: 980, y: 296, w: 844, h: 112 },
  chips:     { x: 980, y: 440, w: 844, h: 130 },
  verdict:   { x: 980, y: 596, w: 844, h: 60 },
  asOf:      { x: 980, y: 672, w: 844, h: 30 },
  sizes: { rankLabel: 22, rank: 300, name: 64, price: 88, chipLabel: 22, chipValue: 36, verdict: 34, asOf: 24 },
  chipGap: 20,
  barHeight: 5,
};

export const boxStyle = (b: Box): CSSProperties => ({
  position: "absolute",
  left: b.x, top: b.y, width: b.w, height: b.h,
});
```

## `ProductCard.tsx`

```tsx
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import type { Product } from "./types";
import { THEMES, FONT, symbol } from "./theme";
import { boxStyle, type Layout } from "./layout";

const rise = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

export const ProductCard: React.FC<{
  product: Product;
  currency: string;
  theme: keyof typeof THEMES;
  layout: Layout;
  isReveal?: boolean;
}> = ({ product, currency, theme, layout, isReveal = false }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);

  const numIn = rise(frame, 0, f(0.4));
  const imgIn = rise(frame, f(0.13), f(0.6));
  const nameIn = rise(frame, f(0.27), f(0.6));
  const priceIn = rise(frame, f(0.33), f(0.66));

  const bestScore = Math.max(...product.specs.map((s) => s.score));

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, fontFamily: FONT }}>
      {/* rank */}
      <div style={{ ...boxStyle(layout.rankLabel), fontSize: layout.sizes.rankLabel, letterSpacing: "0.12em", color: t.muted, fontWeight: 600 }}>
        {isReveal ? "NUMBER ONE" : "RANK"}
      </div>
      <div
        style={{
          ...boxStyle(layout.rank),
          fontSize: layout.sizes.rank, fontWeight: 700, lineHeight: 0.86,
          color: t.accent, fontVariantNumeric: "tabular-nums",
          opacity: numIn,
          transform: `scale(${1.08 - 0.08 * numIn})`,
        }}
      >
        {product.rank}
      </div>

      {/* product */}
      <div style={{ ...boxStyle(layout.image), opacity: imgIn, transform: `translateY(${(1 - imgIn) * 48}px)` }}>
        <Img src={staticFile(product.image)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>

      {/* name */}
      <div style={{ ...boxStyle(layout.name), fontSize: layout.sizes.name, fontWeight: 600, lineHeight: 1.05, color: t.text, opacity: nameIn, transform: `translateY(${(1 - nameIn) * 16}px)` }}>
        {product.name}
      </div>

      {/* price */}
      <div style={{ ...boxStyle(layout.price), fontSize: layout.sizes.price, fontWeight: 700, color: t.accent, fontVariantNumeric: "tabular-nums", opacity: priceIn, transform: `translateY(${(1 - priceIn) * 16}px)` }}>
        <span style={{ fontSize: layout.sizes.price * 0.7, marginRight: 6 }}>{symbol(currency)}</span>
        {product.price.toLocaleString("en-IN")}
      </div>

      {/* chips */}
      <div style={{ ...boxStyle(layout.chips), display: "flex", gap: layout.chipGap }}>
        {product.specs.map((s, i) => {
          const inAt = f(0.4) + i * f(0.2);
          const p = rise(frame, inAt, inAt + f(0.35));
          const win = s.score === bestScore;
          const w = (layout.chips.w - layout.chipGap * 2) / 3;
          return (
            <div key={s.label} style={{ width: w, opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
              <div style={{ fontSize: layout.sizes.chipLabel, letterSpacing: "0.10em", color: t.muted, fontWeight: 600, textTransform: "uppercase" }}>
                {s.label}
              </div>
              <div style={{ fontSize: layout.sizes.chipValue, fontWeight: 600, color: win ? t.accent : t.text, marginTop: 6 }}>
                {s.value}
              </div>
              <div style={{ height: layout.barHeight, borderRadius: 3, background: t.line, marginTop: 10 }}>
                <div style={{ width: `${s.score}%`, height: "100%", borderRadius: 3, background: win ? t.accent : t.text, opacity: win ? 1 : 0.35 }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* verdict */}
      <div style={{ ...boxStyle(layout.verdict), fontSize: layout.sizes.verdict, color: t.muted, opacity: rise(frame, f(0.66), f(1.0)) }}>
        {product.verdict}
      </div>
    </AbsoluteFill>
  );
};
```

The as-of line is **not** part of the card — it repeats on every beat, so it lives once in `TopN.tsx` as a fixed overlay (shown below).

## `TopN.tsx`

```tsx
import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useVideoConfig } from "remotion";
import type { TopNData, Timing } from "./types";
import { THEMES } from "./theme";
import { TALL, WIDE } from "./layout";
import { ProductCard } from "./ProductCard";
import { Hook } from "./Hook";
import { Recap } from "./Recap";

export const TopN: React.FC<{
  data: TopNData;
  theme: keyof typeof THEMES;
  timing: Timing;
  aspect: "tall" | "wide";
}> = ({ data, theme, timing, aspect }) => {
  const t = THEMES[theme];
  const { fps, durationInFrames: total } = useVideoConfig();
  const s = (sec: number) => Math.round(sec * fps);
  const layout = aspect === "tall" ? TALL : WIDE;

  // countdown order: #N first, #1 last
  const cards = [...data.products].sort((a, b) => b.rank - a.rank);
  const countdown = cards.slice(0, -1);
  const winner = cards[cards.length - 1];

  const start = s(timing.hook + timing.rules);
  const revealAt = start + countdown.length * s(timing.card);
  const recapAt = revealAt + s(timing.reveal);

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg }}>
      <Sequence durationInFrames={start}>
        <Hook data={data} theme={theme} layout={layout} />
      </Sequence>

      {countdown.map((p, i) => (
        <Sequence key={p.rank} from={start + i * s(timing.card)} durationInFrames={s(timing.card)}>
          <ProductCard product={p} currency={data.currency} theme={theme} layout={layout} />
          <Audio src={staticFile("audio/hit.wav")} volume={0.45} />
        </Sequence>
      ))}

      <Sequence from={revealAt} durationInFrames={s(timing.reveal)}>
        <ProductCard product={winner} currency={data.currency} theme={theme} layout={layout} isReveal />
        <Audio src={staticFile("audio/hit.wav")} volume={0.8} />
      </Sequence>

      <Sequence from={recapAt} durationInFrames={s(timing.recap)}>
        <Recap data={data} theme={theme} layout={layout} />
      </Sequence>

      {/* fixed as-of line, on every card beat only */}
      <Sequence from={start} durationInFrames={total - start - s(timing.recap)}>
        <div style={{ position: "absolute", left: layout.asOf.x, top: layout.asOf.y, width: layout.asOf.w, fontSize: layout.sizes.asOf, color: t.muted, opacity: 0.75 }}>
          Prices as of {data.asOf} · {data.region}
        </div>
      </Sequence>

      <Audio src={staticFile("audio/music.mp3")} volume={0.55} />
    </AbsoluteFill>
  );
};

export const totalFrames = (data: TopNData, timing: Timing, fps: number) =>
  Math.round(
    (timing.hook + timing.rules + (data.products.length - 1) * timing.card + timing.reveal + timing.recap) * fps,
  );
```

## `Hook.tsx`

```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import type { TopNData } from "./types";
import { THEMES, FONT, symbol } from "./theme";

export const Hook: React.FC<{
  data: TopNData;
  theme: keyof typeof THEMES;
  layout: unknown;
}> = ({ data, theme }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = (d: number) =>
    interpolate(frame, [Math.round(d * fps), Math.round((d + 0.5) * fps)], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
    });

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, fontFamily: FONT, padding: "18% 8% 20%", justifyContent: "center" }}>
      <div style={{ fontSize: 30, letterSpacing: "0.14em", color: t.accent, fontWeight: 600, opacity: rise(0) }}>
        BUYER'S GUIDE
      </div>
      <div style={{ fontSize: 104, lineHeight: 1.02, fontWeight: 700, color: t.text, marginTop: 18, opacity: rise(0.15) }}>
        {data.products.length} {data.category} under{" "}
        {symbol(data.currency)}{data.budget.toLocaleString("en-IN")}
      </div>
      <div style={{ fontSize: 40, color: t.muted, marginTop: 28, opacity: rise(0.4) }}>
        Ranked on {data.angle} · prices checked {data.asOf}
      </div>
    </AbsoluteFill>
  );
};
```

## `Recap.tsx`

Percentage- and flex-based, so it fits both aspects without a second layout object.

```tsx
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import type { TopNData } from "./types";
import { THEMES, FONT, symbol } from "./theme";

export const Recap: React.FC<{ data: TopNData; theme: keyof typeof THEMES; layout: unknown }> = ({ data, theme }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [...data.products].sort((a, b) => a.rank - b.rank);

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, fontFamily: FONT, padding: "11% 7% 16%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "4%" }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: t.text }}>
          TOP {rows.length} · UNDER {symbol(data.currency)}{data.budget.toLocaleString("en-IN")}
        </div>
        <div style={{ fontSize: 26, color: t.muted }}>{data.region} · {data.asOf}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {rows.map((p, i) => {
          const at = Math.round((0.1 + i * 0.07) * fps);
          const o = interpolate(frame, [at, at + Math.round(fps * 0.3)], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          return (
            <div key={p.rank} style={{ flex: 1, display: "flex", alignItems: "center", gap: 20, borderTop: i ? `1px solid ${t.line}` : "none", opacity: o }}>
              <div style={{ width: 72, fontSize: 54, fontWeight: 700, color: t.accent, fontVariantNumeric: "tabular-nums" }}>{p.rank}</div>
              <div style={{ flex: 1, fontSize: 40, fontWeight: 600, color: t.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
              <div style={{ fontSize: 40, fontWeight: 700, color: t.accent, fontVariantNumeric: "tabular-nums" }}>
                {symbol(data.currency)}{p.price.toLocaleString("en-IN")}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ fontSize: 26, color: t.muted, marginTop: "3%" }}>
        Prices as of {data.asOf}. Check current prices before buying.
      </div>
    </AbsoluteFill>
  );
};
```

Both components accept `layout` only so the call site stays uniform; they ignore it.

## `Root.tsx` registration

```tsx
import React from "react";
import { Composition } from "remotion";
import { TopN, totalFrames } from "./topn/TopN";
import { TIMING } from "./topn/types";
import data from "../products.json";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="TopN"
    component={TopN}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ data, theme: "ink" as const, timing: TIMING["45"], aspect: "tall" as const }}
    calculateMetadata={({ props }) => ({
      durationInFrames: totalFrames(props.data, props.timing, 30),
    })}
  />
);
```

For 16:9, register a second composition with `width={1920} height={1080}` and `aspect: "wide"`.

## Render

```bash
npx remotion render TopN out/top7.mp4 --codec h264 --crf 18 --concurrency 2
```

Audio mux (if rendered separately):

```bash
ffmpeg -y -i out/top7.mp4 -i audio/mix.wav -c:v copy -c:a aac -b:a 256k -shortest out/top7-final.mp4
```

Loudness pass:

```bash
ffmpeg -y -i out/top7-final.mp4 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v copy out/top7-final-ln.mp4
```

## Stills before the full render

```bash
npx remotion still TopN out/still-07.png --frame=90
npx remotion still TopN out/still-01.png --frame=750
```

Render a still per card midpoint **before** committing to the full render. Seven cheap frames catch every layout mistake.
