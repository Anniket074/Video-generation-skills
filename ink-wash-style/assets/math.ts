// Deterministic helpers shared by the ink-wash scenes.

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Organic closed blob, smoothed with Catmull-Rom -> cubic Bezier. */
export function blobPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  n = 11,
  wobble = 0.24
): string {
  const rand = mulberry32(seed);
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rand() - 0.5) * 2 * wobble;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + " Z";
}

export type Dot = { x: number; y: number; r: number; o: number };

/** Ink-spray droplets clustered around a point. */
export function splatter(x: number, y: number, seed: number, count = 20, radius = 100): Dot[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const a = rand() * Math.PI * 2;
    const rr = Math.pow(rand(), 0.55) * radius;
    return {
      x: x + Math.cos(a) * rr,
      y: y + Math.sin(a) * rr * 0.72,
      r: 0.8 + rand() * 5 * (1 - rr / radius) + 0.4,
      o: 0.25 + rand() * 0.6,
    };
  });
}
