// Ink-wash palette for the Sekiro story explainer
export const C = {
  paper: "#E9DFC6",
  paperHi: "#F4ECD8",
  paperLo: "#D9CBA8",
  ink: "#191511",
  inkSoft: "#3A3228",
  inkFaint: "#6E6353",
  seal: "#A33A28",
  sealDark: "#7C281B",
  red: "#B4482F",
};

export const SERIF = "'Shippori Mincho', 'Yu Mincho', 'MS Mincho', Georgia, serif";

export const withAlpha = (hex: string, alpha: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
};
