// Ink-wash primitives: paper, washes, brush strokes, seals, enso.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF } from "./theme";
import { blobPath, clamp01, easeOut, easeOutBack, mulberry32, splatter } from "./math";

const NOISE = encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.62' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='linear' slope='0.06'/></feComponentTransfer></filter><rect width='220' height='220' filter='url(#n)'/></svg>`
);

export const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <defs>
      <filter id="ink-wash" x="-25%" y="-25%" width="150%" height="150%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.028" numOctaves="3" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id="ink-rough" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="ink-edge" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="3" seed="9" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="ink-text" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation="0.35" />
      </filter>
    </defs>
  </svg>
);

/** Progress of one animated element inside the current Sequence. */
export const useP = (delay: number, dur: number, ease = easeOut) => {
  const frame = useCurrentFrame();
  return ease(clamp01((frame - delay) / Math.max(dur, 1)));
};

export const Paper: React.FC<{ tint?: number }> = ({ tint = 0 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 85% at 28% 8%, ${C.paperHi} 0%, ${C.paper} 52%, ${C.paperLo} 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage: `url("data:image/svg+xml,${NOISE}")`,
        mixBlendMode: "multiply",
      }}
    />
    {/* faint vertical folds, like a handscroll */}
    <AbsoluteFill
      style={{
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(90,70,40,0.045) 0 1px, transparent 1px 430px, rgba(255,255,255,0.05) 431px 432px, transparent 432px 470px)",
        mixBlendMode: "multiply",
      }}
    />
    <AbsoluteFill
      style={{
        background: "radial-gradient(90% 70% at 50% 42%, transparent 52%, rgba(116,92,56,0.18) 100%)",
      }}
    />
    {tint > 0 && <AbsoluteFill style={{ background: `rgba(120,90,50,${tint})`, mixBlendMode: "multiply" }} />}
  </AbsoluteFill>
);

/** Fine paper grain over everything, sold as one overlay. */
export const Grain: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundImage: `url("data:image/svg+xml,${NOISE}")`,
        opacity: 0.55,
        mixBlendMode: "multiply",
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(100% 100% at 50% 50%, transparent 62%, rgba(60,44,26,0.22) 100%)" }} />
  </AbsoluteFill>
);

/** Page-turn veil: opaque paper that clears at the start of each scene. */
export const Veil: React.FC = () => {
  const p = useP(0, 11, easeOut);
  if (p >= 1) return null;
  return <AbsoluteFill style={{ background: C.paper, opacity: 1 - p }} />;
};

export const Draw: React.FC<{
  d: string;
  w?: number;
  color?: string;
  delay?: number;
  dur?: number;
  opacity?: number;
  taper?: boolean;
  filter?: string;
  cap?: "round" | "butt";
}> = ({ d, w = 6, color = C.ink, delay = 0, dur = 18, opacity = 1, taper = true, filter, cap = "round" }) => {
  const p = useP(delay, dur, (t) => t);
  if (p <= 0) return null;
  return (
    <g opacity={opacity} filter={filter}>
      {taper && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={w * 1.9}
          strokeLinecap={cap}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - p}
          opacity={0.16}
        />
      )}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap={cap}
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - p}
      />
    </g>
  );
};

export const Wash: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  seed?: number;
  n?: number;
  wobble?: number;
  color?: string;
  opacity?: number;
  delay?: number;
  dur?: number;
  filter?: string;
}> = ({
  cx,
  cy,
  rx,
  ry,
  seed = 1,
  n = 11,
  wobble = 0.24,
  color = C.ink,
  opacity = 0.3,
  delay = 0,
  dur = 20,
  filter = "url(#ink-wash)",
}) => {
  const p = useP(delay, dur);
  const d = React.useMemo(() => blobPath(cx, cy, rx, ry, seed, n, wobble), [cx, cy, rx, ry, seed, n, wobble]);
  return <path d={d} fill={color} opacity={opacity * p} filter={filter} style={{ mixBlendMode: "multiply" }} />;
};

export const Splat: React.FC<{
  x: number;
  y: number;
  seed?: number;
  count?: number;
  radius?: number;
  color?: string;
  delay?: number;
}> = ({ x, y, seed = 1, count = 20, radius = 100, color = C.ink, delay = 0 }) => {
  const dots = React.useMemo(() => splatter(x, y, seed, count, radius), [x, y, seed, count, radius]);
  const p = useP(delay, 10);
  if (p <= 0) return null;
  return (
    <g>
      {dots.map((dot, i) => (
        <circle key={i} cx={dot.x} cy={dot.y} r={dot.r * (0.5 + 0.5 * p)} fill={color} opacity={dot.o * p} />
      ))}
    </g>
  );
};

export const Seal: React.FC<{
  text: string;
  size?: number;
  delay?: number;
  rot?: number;
  round?: boolean;
}> = ({ text, size = 92, delay = 0, rot = -3, round }) => {
  const p = useP(delay, 10, easeOutBack);
  const o = useP(delay, 6);
  if (o <= 0) return null;
  const two = [...text].length > 1;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: round ? 999 : size * 0.09,
        background: `linear-gradient(135deg, ${C.seal} 0%, ${C.sealDark} 78%)`,
        display: "grid",
        placeItems: "center",
        transform: `rotate(${rot}deg) scale(${0.72 + 0.28 * p})`,
        opacity: o,
        boxShadow: `inset 0 0 ${size * 0.12}px rgba(40,8,2,0.55)`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: size * 0.08,
          border: `2px solid rgba(245,230,205,0.5)`,
          borderRadius: round ? 999 : size * 0.05,
        }}
      />
      <span
        style={{
          color: "#F2E6CB",
          fontFamily: SERIF,
          fontWeight: 700,
          lineHeight: 1,
          fontSize: size * (two ? 0.34 : 0.46),
          writingMode: two ? "vertical-rl" : "horizontal-tb",
          letterSpacing: two ? 2 : 0,
          opacity: 0.92,
        }}
      >
        {text}
      </span>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,${NOISE}")`,
          mixBlendMode: "multiply",
          opacity: 0.9,
        }}
      />
    </div>
  );
};

export const Enso: React.FC<{
  cx: number;
  cy: number;
  r: number;
  w?: number;
  delay?: number;
  dur?: number;
  opacity?: number;
  color?: string;
  from?: number;
  sweep?: number;
}> = ({ cx, cy, r, w = 26, delay = 0, dur = 30, opacity = 0.85, color = C.ink, from = -70, sweep = 305 }) => {
  const p = useP(delay, dur, (t) => t);
  const a0 = (from * Math.PI) / 180;
  const a1 = ((from + sweep) * Math.PI) / 180;
  const x0 = cx + Math.cos(a0) * r;
  const y0 = cy + Math.sin(a0) * r;
  const x1 = cx + Math.cos(a1) * r;
  const y1 = cy + Math.sin(a1) * r;
  const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  if (p <= 0) return null;
  return (
    <g opacity={opacity} filter="url(#ink-rough)">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={w * 1.35}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - p}
        opacity={0.18}
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - p}
      />
    </g>
  );
};

export const VKanji: React.FC<{
  text: string;
  size?: number;
  color?: string;
  opacity?: number;
  delay?: number;
  offset?: string;
}> = ({ text, size = 44, color = C.ink, opacity = 1, delay = 0, offset = "0.22em" }) => {
  const p = useP(delay, 14);
  return (
    <div
      style={{
        writingMode: "vertical-rl",
        fontFamily: SERIF,
        fontSize: size,
        color,
        opacity: opacity * p,
        letterSpacing: offset,
        fontWeight: 600,
        filter: "url(#ink-text)",
        lineHeight: 1,
      }}
    >
      {text}
    </div>
  );
};

export const InkText: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  weight?: number;
  opacity?: number;
  delay?: number;
  dur?: number;
  style?: React.CSSProperties;
  rough?: boolean;
}> = ({ children, size, color = C.ink, weight = 400, opacity = 1, delay = 0, dur = 16, style, rough = true }) => {
  const p = useP(delay, dur);
  return (
    <div
      style={{
        fontFamily: SERIF,
        fontSize: size,
        lineHeight: 1.16,
        color,
        fontWeight: weight,
        opacity: opacity * p,
        transform: `translateY(${(1 - p) * 16}px)`,
        filter: rough ? "url(#ink-text)" : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const InkDash: React.FC<{ delay?: number; width?: number }> = ({ delay = 0, width = 74 }) => (
  <svg width={width} height={10} style={{ display: "block", overflow: "visible" }}>
    <Draw d={`M 2 6 Q ${width * 0.4} 3 ${width - 4} 5`} w={4} delay={delay} dur={10} />
  </svg>
);

export const BrushRule: React.FC<{ width: number; delay?: number; color?: string }> = ({ width, delay = 0, color = C.ink }) => (
  <svg width={width} height={16} style={{ display: "block", overflow: "visible", marginTop: 14 }}>
    <Draw
      d={`M 4 10 Q ${width * 0.28} 5 ${width * 0.52} 9 T ${width - 6} 7`}
      w={5}
      color={color}
      delay={delay}
      dur={12}
    />
  </svg>
);

/** Drifting sakura petals (used at the Divine Dragon). */
export const Petals: React.FC<{ count?: number; seed?: number; color?: string; area?: number }> = ({
  count = 14,
  seed = 5,
  color = C.seal,
  area = 900,
}) => {
  const frame = useCurrentFrame();
  const rand = React.useMemo(() => mulberry32(seed), [seed]);
  const petals = React.useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: rand() * area,
        y0: rand() * 820,
        s: 6 + rand() * 8,
        sp: 0.35 + rand() * 0.5,
        ph: rand() * Math.PI * 2,
        rot: rand() * 360,
      })),
    [count, rand, area]
  );
  return (
    <g>
      {petals.map((pt, i) => {
        const y = (pt.y0 + frame * pt.sp) % 900;
        const x = pt.x + Math.sin(frame * 0.04 + pt.ph) * 26;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={pt.s}
            ry={pt.s * 0.42}
            fill={color}
            opacity={0.5}
            transform={`rotate(${pt.rot + frame * 0.6} ${x} ${y})`}
          />
        );
      })}
    </g>
  );
};
