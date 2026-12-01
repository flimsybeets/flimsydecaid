// Seasonal screensaver art: where the Christmas screensaver's bulbs hang. Three
// strings of lights sag across the screen (back row small and high, front
// row big and low, like strings at different depths). Bulbs sit at even
// distances along each wire, hang under gravity with a little of the wire's
// slope and a small random twist, and each gets its own twinkle (pattern, speed, phase) and
// glint timing. Pure and deterministic (same screen size, same picture).

export interface XmasRow {
  /** Ends of the wire (fractions of the screen) and how far it sags in the middle. */
  y0: number;
  y1: number;
  sag: number;
  /** Bulb size against a 600px-tall screen (sprite units → px). */
  scale: number;
  /** First colour in the cycle, so the rows don't line up. */
  colourStart: number;
}

export const ROWS: XmasRow[] = [
  { y0: -0.03, y1: 0.04, sag: 0.15, scale: 0.25, colourStart: 0 },
  { y0: 0.29, y1: 0.24, sag: 0.17, scale: 0.31, colourStart: 2 },
  { y0: 0.56, y1: 0.61, sag: 0.17, scale: 0.37, colourStart: 4 },
];

/** Along the wire, in sprite units: one bulb every this many. */
export const SPACING = 235;

export interface Bulb {
  x: number;
  y: number;
  /** Degrees; 0 = hanging straight down. */
  rot: number;
  scale: number;
  colour: string;
  /** Seconds. */
  /** Which twinkle pattern (0 slow swell, 1 quick dip, 2 double blink). */
  twinkle: number;
  twDur: number;
  twDelay: number;
  glintDur: number;
  glintDelay: number;
}

export interface XmasString {
  /** SVG path of the wire, in px. */
  wire: string;
  /** Wire thickness in px. */
  width: number;
  bulbs: Bulb[];
}

/** 0..1 from an integer, the same every time. */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** A point on the wire: from (x0, y0) to (x1, y1), sagging by `sag` px in the middle. */
function at(t: number, x0: number, x1: number, y0: number, y1: number, sag: number): [number, number] {
  return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)];
}

export function layoutStrings(w: number, h: number, colours: readonly string[], rows: readonly XmasRow[] = ROWS): XmasString[] {
  const unit = h / 600;
  // The wire runs a little past both edges so its ends are never seen.
  const x0 = -0.04 * w, x1 = 1.04 * w;
  return rows.map((row, r) => {
    const y0 = row.y0 * h, y1 = row.y1 * h, sag = row.sag * h;
    const scale = row.scale * unit;
    // Sample the curve, then walk it by arc length.
    const N = 240;
    const pts: [number, number][] = [];
    const len: number[] = [0];
    for (let i = 0; i <= N; i++) {
      pts.push(at(i / N, x0, x1, y0, y1, sag));
      if (i) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
    }
    const total = len[N]!;
    const step = SPACING * scale;
    const bulbs: Bulb[] = [];
    let j = 0;
    for (let s = step * (0.5 + 0.3 * r); s < total; s += step, j++) {
      let i = 1;
      while (i < N && len[i]! < s) i++;
      const f = (s - len[i - 1]!) / (len[i]! - len[i - 1]! || 1);
      const a = pts[i - 1]!, b = pts[i]!;
      const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
      const slope = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      const k = r * 101 + j;
      bulbs.push({
        x, y,
        rot: slope * 0.35 + (hash(k) - 0.5) * 18,
        scale: scale * (0.96 + hash(k + 7) * 0.08),
        colour: colours[(row.colourStart + j) % colours.length]!,
        twinkle: Math.floor(hash(k + 11) * 3) % 3,
        twDur: 2.4 + hash(k + 13) * 4.6,
        twDelay: -hash(k + 17) * 8,
        glintDur: 5 + hash(k + 23) * 8,
        glintDelay: -hash(k + 29) * 13,
      });
    }
    const d = pts.filter((_, i) => i % 6 === 0 || i === N).map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    return { wire: d, width: Math.max(1.6, 13 * scale), bulbs };
  });
}
