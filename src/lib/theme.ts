// Theme options: small switches that change how the skin looks.
// Stored in Decaid's key-value store so they survive skin reloads.

import { parseTilePreview, type TilePreview } from './miniGraph';
import { DEFAULT_TONE, parseTone } from './background';
import { parseDateFormat, type DateFormat } from './dates';
import { parseWaterUnit, type WaterUnit } from './water';

export const THEME_KEY = 'theme';

/** The hue of the big glass sheets (brew panel, dialogs, graphs). */
export type PanelTint = 'dark' | 'teal' | 'coffee' | 'plum';
export const PANEL_TINTS: readonly PanelTint[] = ['dark', 'teal', 'coffee', 'plum'];
export function parsePanelTint(raw: unknown): PanelTint {
  return PANEL_TINTS.includes(raw as PanelTint) ? (raw as PanelTint) : 'dark';
}

export interface ThemeOptions {
  /** Which of the edition's screensaver art replaces the clock (EDITION.screensaverExtras id), or null. */
  art: string | null;
  /** The big clock on the screensaver (on unless turned off). */
  clock: boolean;
  /** Little graph on each profile tile on Home: none, the planned shape, or the last shot. */
  tilePreview: TilePreview;
  /** App background darkening, −100 (black) … 0 (as is); see lib/background. */
  bgTone: number;
  /** Sheet colour: neutral dark frosted glass unless a hue is picked. */
  panelTint: PanelTint;
  /** Act as if the machine had no group head controller: Start buttons on the tablet even on a GHC machine. */
  noGhc: boolean;
  /** Tank level in the bottom bar and the refill warning: mm of height or ml of water. */
  waterUnit: WaterUnit;
  /** The order dates are written in, everywhere. */
  dateFormat: DateFormat;
}

export const DEFAULT_THEME: ThemeOptions = { art: null, clock: true, tilePreview: 'shot', bgTone: DEFAULT_TONE, panelTint: 'dark', noGhc: false, waterUnit: 'mm', dateFormat: 'dmy' };

/**
 * The screensaver art: `art` is an id, or null for none; older versions only
 * stored `halloween: true` for the first (and then only) one.
 */
function parseArt(art: unknown, legacy: unknown): string | null {
  if (typeof art === 'string' && /^[a-z0-9-]{1,32}$/.test(art)) return art;
  if (art === null) return null;
  return legacy === true ? 'halloween' : null;
}

/** A stored value → options; a missing or odd value means the defaults (edition screensaver art off, clock on). */
export function parseTheme(raw: unknown): ThemeOptions {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return { ...DEFAULT_THEME };
  const r = raw as { art?: unknown; halloween?: unknown; clock?: unknown; tilePreview?: unknown; bgTone?: unknown; panelTint?: unknown; noGhc?: unknown; waterUnit?: unknown; dateFormat?: unknown };
  return { art: parseArt(r.art, r.halloween), clock: r.clock !== false, tilePreview: parseTilePreview(r.tilePreview), bgTone: parseTone(r.bgTone), panelTint: parsePanelTint(r.panelTint), noGhc: r.noGhc === true, waterUnit: parseWaterUnit(r.waterUnit), dateFormat: parseDateFormat(r.dateFormat) };
}
