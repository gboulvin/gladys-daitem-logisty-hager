// Entry point: SDK wiring only. Handlers are registered BEFORE connect().

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { AlarmSystem } from './src/system.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';
import { panelFeatureIds } from './src/devices.js';

const gladys = new GladysIntegration();
const system = new AlarmSystem(gladys);
system.refreshWidgets = () => refreshWidgets(gladys);

// Discovery: read the cloud, which publishes the devices.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> reading the Daitem cloud');
  await system.refresh();
});

// Command: the user arms (1) or disarms (0) from the "Alarm armed" switch.
gladys.onSetValue(async (_device, feature, value) => {
  const armedId = system.snapshot && panelFeatureIds(gladys, system.snapshot.panel).armed;
  if (feature.external_id !== armedId) {
    throw new Error(`No command handler for ${feature.external_id}`);
  }
  await system.setMode(value === 1 ? 'total' : 'off');
});

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(gladys, { fields, system }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) => widget.get(gladys, { ...request, system }));
  gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, system }),
  );
}

// Manifest action: "Test the connection" button of the Configuration screen.
gladys.onAction('test_connection', async () => {
  if (!system.configured) {
    return {
      en: 'Enter the e-mail and password first.',
      fr: "Saisissez d'abord l'e-mail et le mot de passe.",
      de: 'Geben Sie zuerst E-Mail und Passwort ein.',
      es: 'Introduzca primero el correo y la contraseña.',
    };
  }
  const { panel, sensors } = await system.refresh();
  return {
    en: `Connected: ${panel.name}, ${sensors.length} sensor(s).`,
    fr: `Connecté : ${panel.name}, ${sensors.length} capteur(s).`,
    de: `Verbunden: ${panel.name}, ${sensors.length} Sensor(en).`,
    es: `Conectado: ${panel.name}, ${sensors.length} sensor(es).`,
  };
});

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  system.configure(normalizeConfig(newConfig));
  system.start();
});

gladys.on('connected', async () => {
  try {
    system.configure(normalizeConfig(await gladys.getConfig()));
    if (!system.configured) {
      await gladys.setConnectionStatus(false, {
        en: 'Enter the Daitem account in the configuration.',
        fr: 'Renseignez le compte Daitem dans la configuration.',
        de: 'Geben Sie das Daitem-Konto in der Konfiguration ein.',
        es: 'Introduzca la cuenta Daitem en la configuración.',
      });
      return;
    }
    system.start();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.on('disconnected', () => system.stop());
gladys.handleShutdown(() => system.stop());

logger.info('Starting the Daitem / Logisty (Hager) integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
