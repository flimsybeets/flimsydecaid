// Tank water level. Decaid streams `ws/v1/machine/waterLevels` as
// { currentLevel, refillLevel } in millimetres of water height, and
// POST /machine/waterLevels { refillLevel } sets the warning threshold
// (truncated to an integer by Decaid). Decaid gives no tank height, so the
// glyph scales against a nominal full tank. The number can be shown in mm or,
// through the DE1 app's own tank table, in ml (`tankMl`).

import type { WaterLevels } from '../api/types';

export type WaterState = 'unknown' | 'ok' | 'low' | 'empty';

/** Nominal full-tank height (mm) for the glyph's fill only. A guess: the DE1 tank reads in the 40s when full. */
export const WATER_FULL_MM = 50;
export const REFILL_MIN_MM = 0;
export const REFILL_MAX_MM = 40;

/** Machine state `needsWater` is red; at or below the refill level is amber. */
export function waterState(levels: WaterLevels | null, needsWater: boolean): WaterState {
  if (needsWater) return 'empty';
  if (!levels || !Number.isFinite(levels.currentLevel)) return 'unknown';
  if (Number.isFinite(levels.refillLevel) && levels.currentLevel <= levels.refillLevel) return 'low';
  return 'ok';
}

/** 0–1 fill for the tank glyph. */
export function waterFill(currentMm: number | undefined, fullMm = WATER_FULL_MM): number {
  if (currentMm === undefined || !Number.isFinite(currentMm)) return 0;
  return Math.min(1, Math.max(0, currentMm / fullMm));
}

export function clampRefill(mm: number): number {
  return Math.min(REFILL_MAX_MM, Math.max(REFILL_MIN_MM, Math.round(mm)));
}

/**
 * The refill warning the owner chose, kept in our KV store (KV `refillLevel`).
 * The DE1 itself falls back to its own default (5 mm) when it restarts, and
 * Decaid only puts a saved value back when it can identify the machine (and
 * only since v0.9.2), so the skin keeps its own copy and puts it back.
 */
export const REFILL_LEVEL_KEY = 'refillLevel';

/** Stored refill level → mm, or null when nothing (or junk) is stored. */
export function parseRefillLevel(raw: unknown): number | null {
  return typeof raw === 'number' && Number.isFinite(raw) ? clampRefill(raw) : null;
}

/**
 * What to send back to the machine when it reports a refill warning: the
 * saved level if the machine's differs from it by a whole millimetre or more
 * (the DE1 reports in 1/256 mm steps), else null (nothing to do).
 */
export function refillToRestore(saved: number | null, reported: number): number | null {
  if (saved === null || !Number.isFinite(reported)) return null;
  return Math.round(reported) === saved ? null : saved;
}

/** How the tank level is shown: height as the machine reports it, or the water that is in it. */
export type WaterUnit = 'mm' | 'ml';
export function parseWaterUnit(raw: unknown): WaterUnit {
  return raw === 'ml' ? 'ml' : 'mm';
}

/**
 * Millilitres in the DE1 tank at each whole millimetre of reported height
 * plus the sensor offset (from Decent's CAD, as the DE1 app uses it:
 * `water_tank_level_to_milliliters`, which adds `water_level_mm_correction`
 * = 5 mm because the sensor sits a little above the water uptake). Decaid
 * reports the raw height, so the offset is added here.
 */
const TANK_ML = [
  0, 16, 43, 70, 97, 124, 151, 179, 206, 233, 261, 288, 316, 343, 371, 398, 426, 453, 481, 509,
  537, 564, 592, 620, 648, 676, 704, 732, 760, 788, 816, 844, 872, 900, 929, 957, 985, 1013, 1042,
  1070, 1104, 1138, 1172, 1207, 1242, 1277, 1312, 1347, 1382, 1417, 1453, 1488, 1523, 1559, 1594,
  1630, 1665, 1701, 1736, 1772, 1808, 1843, 1879, 1915, 1951, 1986, 2022, 2058,
];
export const TANK_SENSOR_OFFSET_MM = 5;

/** Reported height (mm) → water in the tank (ml), interpolated between table rows, whole ml. */
export function tankMl(mm: number): number {
  if (!Number.isFinite(mm)) return 0;
  const x = Math.max(0, mm + TANK_SENSOR_OFFSET_MM);
  const i = Math.floor(x);
  const at = (n: number) => TANK_ML[Math.min(n, TANK_ML.length - 1)] ?? 0;
  if (i >= TANK_ML.length - 1) return at(i);
  return Math.round(at(i) + (at(i + 1) - at(i)) * (x - i));
}

/** Water (ml) → the nearest whole reported height (mm), e.g. for the refill warning. */
export function tankMm(ml: number): number {
  if (!Number.isFinite(ml)) return 0;
  let best = 0;
  for (let mm = 0; mm + TANK_SENSOR_OFFSET_MM < TANK_ML.length; mm++) {
    if (Math.abs(tankMl(mm) - ml) < Math.abs(tankMl(best) - ml)) best = mm;
  }
  return best;
}

/**
 * A refill warning typed or stepped in ml → whole mm. The nearest mm, except
 * that a change that would round back to the current mm moves one mm the way
 * it was meant, so the ml stepper's − and + never stick.
 */
export function refillFromMl(ml: number, currentMm: number): number {
  const target = clampRefill(tankMm(ml));
  const cur = clampRefill(currentMm);
  if (target !== cur) return target;
  const diff = ml - tankMl(cur);
  return diff === 0 ? cur : clampRefill(cur + Math.sign(diff));
}

/** The level as shown: number and unit. */
export function waterText(mm: number, unit: WaterUnit): { value: number; unit: WaterUnit } {
  return unit === 'ml' ? { value: tankMl(mm), unit } : { value: Math.round(mm), unit };
}
