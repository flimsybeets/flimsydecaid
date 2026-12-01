// Which edition of the skin this is. This is the public FlimsyDecent edition:
// the shared Guide me presets, the generic illustrations and the seasonal
// screensaver art (Halloween, Christmas). Everything else in the code is the
// same in every edition.

import type { SceneSet } from '../features/guide/scenes';
import { PRESETS, type WorkflowPreset } from '../lib/workflowPresets';
import { SEASONAL_ART, type ScreensaverArt } from '../features/screensaver/seasonalArt';

export interface Edition {
  id: 'personal' | 'public';
  /** The skin's name, as Decaid shows it (e.g. the back link from Decaid's settings). */
  name: string;
  /** The skin id in public/skin-manifest.json (install folder; used to look up the installed version). */
  skinId: string;
  /** Screensaver art that can replace the clock, picked in Settings → Look (theme.art = id); none = no choice shown. */
  screensaverExtras?: ScreensaverArt[];
  guide: {
    /** Ready-made Guide me workflows; the first is what a guide starts as. */
    presets: WorkflowPreset[];
    /** The edition's own illustrations (the shared generic ones fill the gaps). */
    scenes?: () => Promise<SceneSet>;
  };
}

export const EDITION: Edition = {
  id: 'public',
  name: 'FlimsyDecent',
  skinId: 'flimsydecent',
  screensaverExtras: SEASONAL_ART,
  guide: { presets: PRESETS },
};
