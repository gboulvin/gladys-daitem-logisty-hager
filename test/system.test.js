import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { AlarmSystem, TRIGGERS } from '../src/system.js';
import { createCloudClient, CloudProtocolError } from '../src/client.js';
import { buildDevices, panelFeatureIds } from '../src/devices.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { WIDGETS, ALARM_STATUS_WIDGET, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const makeSnapshot = (panel = {}) => ({
  panel: {
    id: 'P1',
    name: 'Alarm',
    mode: 'off',
    alarm: false,
    battery_low: false,
    online: true,
    ...panel,
  },
  sensors: [
    { id: 'S1', name: 'Door', kind: 'opening', active: false, battery_low: false },
    { id: 'S2', name: 'Hall', kind: 'motion', active: true, battery_low: true },
    { id: 'S3', name: 'Kitchen', kind: 'smoke', active: false, battery_low: false },
  ],
});

// A fake cloud: `cloud.snapshot` is what the next read returns.
function setup() {
  const gladys = createFakeGladys();
  const cloud = { snapshot: makeSnapshot(), modes: [] };
  const system = new AlarmSystem(gladys, () => ({
    fetchSystem: async () => structuredClone(cloud.snapshot),
    setMode: async (mode) => {
      cloud.modes.push(mode);
      cloud.snapshot.panel.mode = mode;
    },
  }));
  system.configure(normalizeConfig({ email: 'a@b.fr', password: 'secret' }));
  return { gladys, cloud, system };
}

test('Gladys accepts the discovery payload and every feature has its columns', async () => {
  const { gladys } = setup();
  const devices = buildDevices(gladys, makeSnapshot());
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(devices.length, 4);
  for (const device of devices) {
    for (const f of device.features) {
      assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('refresh publishes devices once and the states each time', async () => {
  const { gladys, system } = setup();
  await system.refresh();
  await system.refresh();
  assert.equal(gladys.fake.discoveredDevices.length, 4, 'devices are not re-published');
  const ids = panelFeatureIds(gladys, makeSnapshot().panel);
  assert.equal(gladys.fake.lastState(ids.armed), 0);
});

test('events fire on transitions only, never on the first read', async () => {
  const { gladys, cloud, system } = setup();
  await system.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await system.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no change, no event');

  cloud.snapshot.panel.mode = 'total';
  await system.refresh();
  cloud.snapshot.panel.alarm = true;
  await system.refresh();
  await system.refresh();
  cloud.snapshot.panel.online = false;
  await system.refresh();
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [TRIGGERS.MODE_CHANGED, TRIGGERS.ALARM, TRIGGERS.OFFLINE],
  );
  assert.equal(gladys.fake.sceneEvents[0].data.mode, 'total');
});

test('set_alarm_mode arms the panel and returns the declared outputs', async () => {
  const { gladys, cloud, system } = setup();
  await system.refresh();
  const out = await SCENE_ACTIONS.set_alarm_mode(gladys, { system, fields: { mode: 'partial' } });
  assert.deepEqual(out, { mode: 'partial' });
  assert.deepEqual(cloud.modes, ['partial']);
  await assert.rejects(
    SCENE_ACTIONS.set_alarm_mode(gladys, { system, fields: { mode: 'bogus' } }),
    /Unknown mode/,
  );
});

test('refresh_alarm reads the cloud', async () => {
  const { gladys, cloud, system } = setup();
  cloud.snapshot.panel.alarm = true;
  assert.deepEqual(await SCENE_ACTIONS.refresh_alarm(gladys, { system }), {
    alarm: true,
    mode: 'off',
  });
});

test('an unconfigured system refuses to read or command', async () => {
  const system = new AlarmSystem(createFakeGladys());
  system.configure(normalizeConfig());
  assert.equal(system.configured, false);
  await assert.rejects(system.refresh(), /Not configured/);
  await assert.rejects(system.setMode('total'), /Not configured/);
});

test('the cloud client does not guess an unverified protocol', async () => {
  const client = createCloudClient({ email: 'a', password: 'b' });
  await assert.rejects(client.fetchSystem(), CloudProtocolError);
});

test('widget content is valid, live tiles exist, buttons work', async () => {
  const { gladys, cloud, system } = setup();
  const widget = WIDGETS[ALARM_STATUS_WIDGET];
  const empty = await widget.get(gladys, { system });
  assert.deepEqual(validateWidgetContent(empty), []);

  await system.refresh();
  const content = await widget.get(gladys, { system });
  assert.deepEqual(validateWidgetContent(content), []);
  const featureIds = new Set(
    buildDevices(gladys, system.snapshot).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  for (const tile of content.components.filter((c) => c.device_feature)) {
    assert.ok(featureIds.has(tile.device_feature));
  }
  const buttons = content.components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 3);
  for (const { action } of buttons) {
    const toast = await widget.action(gladys, {
      actionKey: action.key,
      params: action.params,
      system,
    });
    assert.ok(toast.en);
  }
  assert.deepEqual(cloud.modes, ['off', 'partial', 'total']);
  await assert.rejects(widget.action(gladys, { actionKey: 'x', params: {}, system }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
