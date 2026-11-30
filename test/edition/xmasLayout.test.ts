import { describe, expect, it } from 'vitest';
import { layoutStrings, ROWS } from '../../src/edition/xmasLayout';

const COLOURS = ['red', 'green', 'blue', 'amber', 'yellow'];

describe('layoutStrings', () => {
  it('hangs three strings of bulbs across the screen', () => {
    const s = layoutStrings(1005, 600, COLOURS);
    expect(s).toHaveLength(ROWS.length);
    for (const str of s) {
      expect(str.bulbs.length).toBeGreaterThan(8);
      expect(str.wire.startsWith('M')).toBe(true);
      for (const b of str.bulbs) {
        expect(b.x).toBeGreaterThan(-0.05 * 1005);
        expect(b.x).toBeLessThan(1.05 * 1005);
        expect(Math.abs(b.rot)).toBeLessThan(20);
      }
    }
  });
  it('puts the front row lower and its bulbs bigger', () => {
    const [back, , front] = layoutStrings(1005, 600, COLOURS);
    const mid = (a: { y: number }[]) => a[Math.floor(a.length / 2)]!.y;
    expect(mid(front!.bulbs)).toBeGreaterThan(mid(back!.bulbs));
    expect(front!.bulbs[0]!.scale).toBeGreaterThan(back!.bulbs[0]!.scale);
  });
  it('cycles the colours in order along a string', () => {
    const [str] = layoutStrings(1005, 600, COLOURS);
    const names = str!.bulbs.slice(0, 6).map((b) => b.colour);
    expect(names).toEqual(['red', 'green', 'blue', 'amber', 'yellow', 'red']);
  });
  it('is the same every time', () => {
    expect(layoutStrings(1005, 600, COLOURS)).toEqual(layoutStrings(1005, 600, COLOURS));
  });
});
