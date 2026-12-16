// -----------------------------------------------------------------------------
// Devices built from a cloud snapshot: one alarm panel and its sensors.
// External ids come from the platform ids (never labels): they are forever.
// -----------------------------------------------------------------------------

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

const SENSOR_CATEGORY = {
  opening: DEVICE_FEATURE_CATEGORIES.OPENING_SENSOR,
  motion: DEVICE_FEATURE_CATEGORIES.MOTION_SENSOR,
  smoke: DEVICE_FEATURE_CATEGORIES.SMOKE_SENSOR,
};

export const SENSOR_KINDS = Object.keys(SENSOR_CATEGORY);

export const PANEL = 'panel';
export const SENSOR = 'sensor';

// Every feature carries name, min, max, read_only and has_feedback.
function binary(name, externalId, category, type, { readOnly = true } = {}) {
  return {
    name,
    external_id: externalId,
    category,
    type,
    min: 0,
    max: 1,
    read_only: readOnly,
    has_feedback: !readOnly,
    keep_history: true,
  };
}

export function panelFeatureIds(gladys, panel) {
  const ids = gladys.externalIds(PANEL, panel.id);
  return {
    device: ids.device,
    armed: ids.feature('armed'),
    alarm: ids.feature('alarm'),
    battery: ids.feature('battery-low'),
  };
}

export function sensorFeatureIds(gladys, sensor) {
  const ids = gladys.externalIds(SENSOR, sensor.id);
  return { device: ids.device, state: ids.feature('state'), battery: ids.feature('battery-low') };
}

export function buildDevices(gladys, snapshot) {
  const { panel, sensors } = snapshot;
  const p = panelFeatureIds(gladys, panel);
  const devices = [
    {
      name: panel.name,
      external_id: p.device,
      features: [
        binary(
          'Alarm armed',
          p.armed,
          DEVICE_FEATURE_CATEGORIES.SWITCH,
          DEVICE_FEATURE_TYPES.SWITCH.BINARY,
          { readOnly: false },
        ),
        binary(
          'Alarm triggered',
          p.alarm,
          DEVICE_FEATURE_CATEGORIES.SIREN,
          DEVICE_FEATURE_TYPES.SIREN.BINARY,
        ),
        binary(
          'Battery low',
          p.battery,
          DEVICE_FEATURE_CATEGORIES.BATTERY_LOW,
          DEVICE_FEATURE_TYPES.BATTERY_LOW.BINARY,
        ),
      ],
    },
  ];
  for (const sensor of sensors) {
    const s = sensorFeatureIds(gladys, sensor);
    devices.push({
      name: sensor.name,
      external_id: s.device,
      features: [
        binary('State', s.state, SENSOR_CATEGORY[sensor.kind], DEVICE_FEATURE_TYPES.SENSOR.BINARY),
        binary(
          'Battery low',
          s.battery,
          DEVICE_FEATURE_CATEGORIES.BATTERY_LOW,
          DEVICE_FEATURE_TYPES.BATTERY_LOW.BINARY,
        ),
      ],
    });
  }
  return devices;
}
