/**
 * Pure geometry helpers shared by the tasting-wheel, radar and fingerprint-card
 * SVGs. Kept framework-free so they are trivial to unit test and reuse.
 *
 * Colours in the components are expressed as CSS custom properties
 * (`var(--fam-fruity)`, `color-mix(...)`) so they follow the light/dark theme
 * live, without re-reading computed styles in JS.
 */

/** Annular-sector path centred on the origin, angles measured clockwise from 12 o'clock. */
export function arcPath(r0: number, r1: number, a0: number, a1: number): string {
  const pad = 0.014;
  a0 += pad / 2;
  a1 -= pad / 2;
  if (a1 <= a0) a1 = a0 + 0.001;
  const p = (r: number, a: number): [number, number] => [r * Math.sin(a), -r * Math.cos(a)];
  const [x0, y0] = p(r1, a0);
  const [x1, y1] = p(r1, a1);
  const [x2, y2] = p(r0, a1);
  const [x3, y3] = p(r0, a0);
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return (
    `M${x0.toFixed(2)},${y0.toFixed(2)} A${r1},${r1} 0 ${big} 1 ${x1.toFixed(2)},${y1.toFixed(2)} ` +
    `L${x2.toFixed(2)},${y2.toFixed(2)} A${r0},${r0} 0 ${big} 0 ${x3.toFixed(2)},${y3.toFixed(2)} Z`
  );
}

/** Same as {@link arcPath} but centred on an arbitrary point (used by the card). */
export function arcPathAt(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  const p = (r: number, a: number): [number, number] => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const pad = 0.02;
  a0 += pad;
  a1 -= pad;
  if (a1 <= a0) a1 = a0 + 0.001;
  const [x0, y0] = p(r1, a0);
  const [x1, y1] = p(r1, a1);
  const [x2, y2] = p(r0, a1);
  const [x3, y3] = p(r0, a0);
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return (
    `M${x0.toFixed(1)},${y0.toFixed(1)} A${r1},${r1} 0 ${big} 1 ${x1.toFixed(1)},${y1.toFixed(1)} ` +
    `L${x2.toFixed(1)},${y2.toFixed(1)} A${r0},${r0} 0 ${big} 0 ${x3.toFixed(1)},${y3.toFixed(1)} Z`
  );
}

/** A point on a radar/polar chart, angle 0 at 12 o'clock. */
export function radarPoint(cx: number, cy: number, r: number, i: number, n: number): [number, number] {
  const a = (i / n) * 2 * Math.PI - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

export interface Petal {
  path: string;
  tip: [number, number];
}

/** Teardrop petal from centre out to `len` at angle `a` (radians, clockwise from 12). */
export function petalPath(cx: number, cy: number, a: number, len: number): Petal {
  const tip: [number, number] = [cx + len * Math.sin(a), cy - len * Math.cos(a)];
  const w = 0.1;
  const p1 = [cx + len * 0.45 * Math.sin(a - w), cy - len * 0.45 * Math.cos(a - w)];
  const p2 = [cx + len * 0.45 * Math.sin(a + w), cy - len * 0.45 * Math.cos(a + w)];
  return {
    path:
      `M${cx},${cy} Q${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)} ` +
      `Q${p2[0].toFixed(1)},${p2[1].toFixed(1)} ${cx},${cy} Z`,
    tip,
  };
}

/** CSS colour token for a family key — resolves live against the active theme. */
export const familyColor = (key: string): string => `var(--fam-${key})`;

/** Family colour blended toward the page background by `t` (0 = pure, 1 = bg). */
export const familyTint = (key: string, t: number): string =>
  `color-mix(in srgb, var(--fam-${key}), var(--bg) ${Math.round(t * 100)}%)`;

/** Plain-word summary of a CVA intensity value against its axis anchors. */
export function axisWord(lo: string, hi: string, v: number): string {
  const t = v / 15;
  if (t <= 0.2) return lo;
  if (t < 0.42) return `on the ${lo} side`;
  if (t < 0.62) return "balanced";
  if (t < 0.85) return hi;
  return `very ${hi}`;
}
