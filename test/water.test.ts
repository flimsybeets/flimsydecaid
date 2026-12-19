import { describe, expect, it } from 'vitest';
import { clampRefill, parseRefillLevel, REFILL_MAX_MM, refillToRestore, waterFill, waterState } from '../src/lib/water';

describe('water level', () => {
  it('is unknown until Decaid reports', () => {
    expect(waterState(null, false)).toBe('unknown');
  });
  it('is ok above the refill level, low at or below it', () => {
    expect(waterState({ currentLevel: 30, refillLevel: 10 }, false)).toBe('ok');
    expect(waterState({ currentLevel: 10, refillLevel: 10 }, false)).toBe('low');
    expect(waterState({ currentLevel: 4, refillLevel: 10 }, false)).toBe('low');
  });
  it('is empty whenever the machine says it needs water', () => {
    expect(waterState({ currentLevel: 30, refillLevel: 10 }, true)).toBe('empty');
    expect(waterState(null, true)).toBe('empty');
  });
  it('fills the glyph between 0 and 1', () => {
    expect(waterFill(25, 50)).toBe(0.5);
    expect(waterFill(80, 50)).toBe(1);
    expect(waterFill(-3, 50)).toBe(0);
    expect(waterFill(undefined)).toBe(0);
  });
  it('clamps and rounds the refill level', () => {
    expect(clampRefill(12.6)).toBe(13);
    expect(clampRefill(-5)).toBe(0);
    expect(clampRefill(999)).toBe(REFILL_MAX_MM);
  });
});

describe('refill level kept by the skin', () => {
  it('parses a stored level, clamped, and ignores junk', () => {
    expect(parseRefillLevel(12)).toBe(12);
    expect(parseRefillLevel(12.6)).toBe(13);
    expect(parseRefillLevel(99)).toBe(40);
    expect(parseRefillLevel(null)).toBeNull();
    expect(parseRefillLevel('12')).toBeNull();
    expect(parseRefillLevel(Number.NaN)).toBeNull();
  });

  it('puts the saved level back only when the machine reports something else', () => {
    expect(refillToRestore(12, 5)).toBe(12);
    expect(refillToRestore(12, 12)).toBeNull();
    expect(refillToRestore(12, 11.99609375)).toBeNull();
    expect(refillToRestore(0, 5)).toBe(0);
    expect(refillToRestore(null, 5)).toBeNull();
    expect(refillToRestore(12, Number.NaN)).toBeNull();
  });
});
