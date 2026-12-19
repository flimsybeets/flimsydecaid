import { describe, expect, it } from 'vitest';
import { clampRefill, parseRefillLevel, parseWaterUnit, REFILL_MAX_MM, refillFromMl, refillToRestore, tankMl, tankMm, waterFill, waterState, waterText } from '../src/lib/water';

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

describe('tank level in ml', () => {
  it('follows the DE1 app table with its 5 mm sensor offset', () => {
    expect(tankMl(0)).toBe(124);
    expect(tankMl(10)).toBe(398);
    expect(tankMl(10.5)).toBe(412);
    expect(tankMl(62)).toBe(2058);
    expect(tankMl(90)).toBe(2058);
    expect(tankMl(-20)).toBe(0);
    expect(tankMl(NaN)).toBe(0);
  });
  it('converts back to the nearest whole mm', () => {
    expect(tankMm(398)).toBe(10);
    expect(tankMm(405)).toBe(10);
    expect(tankMm(420)).toBe(11);
  });
  it('steps the refill warning by at least one mm', () => {
    expect(refillFromMl(tankMl(10) + 25, 10)).toBe(11);
    expect(refillFromMl(tankMl(10) - 25, 10)).toBe(9);
    expect(refillFromMl(tankMl(10), 10)).toBe(10);
    expect(refillFromMl(1000, 10)).toBe(32);
    expect(refillFromMl(5000, 10)).toBe(REFILL_MAX_MM);
  });
  it('shows mm rounded or ml', () => {
    expect(waterText(10.4, 'mm')).toEqual({ value: 10, unit: 'mm' });
    expect(waterText(10, 'ml')).toEqual({ value: 398, unit: 'ml' });
    expect(parseWaterUnit('ml')).toBe('ml');
    expect(parseWaterUnit('x')).toBe('mm');
  });
});
