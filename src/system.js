// -----------------------------------------------------------------------------
// Runtime state of the integration: the latest cloud snapshot, the refresh
// loop, the states published to Gladys and the scene events fired on changes.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { MODES, createCloudClient } from './client.js';
import { buildDevices, panelFeatureIds, sensorFeatureIds } from './devices.js';

const logger = createLogger({ name: 'system' });

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const TRIGGERS = {
  MODE_CHANGED: 'alarm_mode_changed',
  ALARM: 'alarm_triggered',
  OFFLINE: 'panel_offline',
};

export const SCENE_TRIGGER_KEYS = Object.values(TRIGGERS);

export class AlarmSystem {
  /**
   * @param {object} gladys SDK instance
   * @param {(credentials) => object} [clientFactory] swapped by the tests
   */
  constructor(gladys, clientFactory = createCloudClient) {
    this.gladys = gladys;
    this.clientFactory = clientFactory;
    this.config = null;
    this.client = null;
    this.snapshot = null;
    this.lastError = null;
    this.timer = null;
    this.deviceKeys = '';
  }

  configure(config) {
    this.config = config;
    this.client = config.email && config.password ? this.clientFactory(config) : null;
  }

  get configured() {
    return this.client !== null;
  }

  /**
   * Read the cloud once, publish devices (when the installation changed) and
   * states, fire the scene events for what changed. Resolves the snapshot.
   */
  async refresh() {
    if (!this.client) {
      throw new Error('Not configured: enter the e-mail and password of the Daitem account.');
    }
    let next;
    try {
      next = await this.client.fetchSystem();
    } catch (err) {
      this.lastError = err;
      throw err;
    }
    this.lastError = null;
    const previous = this.snapshot;
    this.snapshot = next;
    await this.publish(previous);
    return next;
  }

  async publish(previous) {
    const { gladys, snapshot } = this;
    const devices = buildDevices(gladys, snapshot);
    const keys = devices.map((d) => d.external_id).join('|');
    if (keys !== this.deviceKeys) {
      await gladys.publishDiscoveredDevices(devices);
      this.deviceKeys = keys;
    }
    const { panel, sensors } = snapshot;
    const p = panelFeatureIds(gladys, panel);
    await gladys.publishState(p.armed, panel.mode === 'off' ? 0 : 1);
    await gladys.publishState(p.alarm, panel.alarm ? 1 : 0);
    await gladys.publishState(p.battery, panel.battery_low ? 1 : 0);
    for (const sensor of sensors) {
      const s = sensorFeatureIds(gladys, sensor);
      await gladys.publishState(s.state, sensor.active ? 1 : 0);
      await gladys.publishState(s.battery, sensor.battery_low ? 1 : 0);
    }
    // Events fire on TRANSITIONS only, never on the first read nor per poll:
    // the core admits 300 events a minute.
    if (!previous) {
      return;
    }
    const old = previous.panel;
    const base = { device: p.device, name: panel.name };
    if (old.mode !== panel.mode) {
      await gladys.publishSceneEvent(TRIGGERS.MODE_CHANGED, { ...base, mode: panel.mode });
    }
    if (!old.alarm && panel.alarm) {
      await gladys.publishSceneEvent(TRIGGERS.ALARM, base);
    }
    if (old.online && !panel.online) {
      await gladys.publishSceneEvent(TRIGGERS.OFFLINE, base);
    }
  }

  /** Arm or disarm the panel, then re-read to publish the new state. */
  async setMode(mode) {
    if (!MODES.includes(mode)) {
      throw new Error(`Unknown mode "${mode}"`);
    }
    if (!this.client) {
      throw new Error('Not configured: enter the e-mail and password of the Daitem account.');
    }
    await this.client.setMode(mode);
    await this.refresh();
  }

  start() {
    this.stop();
    if (!this.configured) {
      return;
    }
    const tick = () =>
      this.refresh()
        .then(() => this.gladys.setConnectionStatus(true))
        .catch((err) => {
          logger.error('Refresh failed', err.message);
          return this.gladys
            .setConnectionStatus(false, {
              en: 'Cannot reach the Daitem cloud, check the account and the logs.',
              fr: 'Le cloud Daitem est injoignable, vérifiez le compte et les journaux.',
              de: 'Die Daitem-Cloud ist nicht erreichbar, prüfen Sie Konto und Protokolle.',
              es: 'No se puede acceder a la nube de Daitem, revise la cuenta y los registros.',
            })
            .catch(() => {});
        })
        .then(() => {
          this.refreshWidgets?.();
        });
    tick();
    this.timer = setInterval(tick, this.config.poll_frequency * 1000);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }
}
