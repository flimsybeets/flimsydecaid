import { describe, expect, it } from 'vitest';
import { parseTheme } from '../src/lib/theme';

describe('parseTheme', () => {
  it('treats a missing key as off', () => {
    expect(parseTheme(null)).toEqual({ art: null, clock: true, tilePreview: 'shot', bgTone: -45, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' });
    expect(parseTheme(undefined)).toEqual({ art: null, clock: true, tilePreview: 'shot', bgTone: -45, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' });
  });
  it('reads the old halloween flag only when exactly true', () => {
    expect(parseTheme({ halloween: true })).toEqual({ art: 'halloween', clock: true, tilePreview: 'shot', bgTone: -45, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' });
    expect(parseTheme({ halloween: 'yes' })).toEqual({ art: null, clock: true, tilePreview: 'shot', bgTone: -45, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' });
    expect(parseTheme({})).toEqual({ art: null, clock: true, tilePreview: 'shot', bgTone: -45, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' });
  });
  it('reads the art id, falling back to the old halloween flag', () => {
    expect(parseTheme({ art: 'christmas' }).art).toBe('christmas');
    expect(parseTheme({ art: 'christmas', halloween: true }).art).toBe('christmas');
    expect(parseTheme({ art: null, halloween: true }).art).toBe(null);
    expect(parseTheme({ halloween: true }).art).toBe('halloween');
    expect(parseTheme({ art: 'Not ok!' }).art).toBe(null);
    expect(parseTheme({ art: 7 }).art).toBe(null);
  });
  it('keeps the clock on unless it was turned off', () => {
    expect(parseTheme({ clock: false }).clock).toBe(false);
    expect(parseTheme({ clock: 'no' }).clock).toBe(true);
  });
  it('reads the panel tint, defaulting to dark', () => {
    expect(parseTheme({ panelTint: 'plum' }).panelTint).toBe('plum');
    expect(parseTheme({ noGhc: true }).noGhc).toBe(true);
    expect(parseTheme({ noGhc: 'yes' }).noGhc).toBe(false);
    expect(parseTheme({ panelTint: 'pink' }).panelTint).toBe('dark');
  });
  it('ignores non-objects', () => {
    expect(parseTheme(true)).toEqual({ art: null, clock: true, tilePreview: 'shot', bgTone: -45, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' });
    expect(parseTheme([true])).toEqual({ art: null, clock: true, tilePreview: 'shot', bgTone: -45, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' });
  });
});
