// Scene actions, keyed by the manifest `scene_actions` keys. Triggers are
// fired by src/system.js. Throwing fails THIS action only.

import { MODES } from './client.js';

export const SCENE_ACTIONS = {
  async set_alarm_mode(_gladys, { system, fields }) {
    if (!MODES.includes(fields.mode)) {
      throw new Error(`Unknown mode "${fields.mode}"`);
    }
    await system.setMode(fields.mode);
    return { mode: system.snapshot.panel.mode };
  },

  async refresh_alarm(_gladys, { system }) {
    const { panel } = await system.refresh();
    return { alarm: panel.alarm, mode: panel.mode };
  },
};
