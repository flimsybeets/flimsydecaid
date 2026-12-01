// Seasonal screensaver art that can replace the clock, picked in Settings →
// Look → Screensaver art (theme.art = id). Each one is a lazy chunk, loaded
// only while the screensaver shows it. Both editions offer these.

import type { Component } from 'svelte';

export interface ScreensaverArt {
  id: string;
  label: string;
  note: string;
  load: () => Promise<{ default: Component }>;
}

export const SEASONAL_ART: ScreensaverArt[] = [
  { id: 'halloween', label: 'Halloween', note: 'Ghosts drift over your screensaver photo instead of the clock.', load: () => import('./Ghosts.svelte') },
  { id: 'christmas', label: 'Christmas', note: 'Three strings of glowing Christmas lights hang across your screensaver photo instead of the clock.', load: () => import('./ChristmasLights.svelte') },
];
