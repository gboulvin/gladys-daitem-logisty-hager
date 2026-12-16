// Dashboard widget: alarm status, live tiles and arm/disarm shortcuts.

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { MODES } from './client.js';
import { panelFeatureIds } from './devices.js';

export const ALARM_STATUS_WIDGET = 'alarm_status';

const MODE_LABEL = {
  off: { en: 'Disarmed', fr: 'Désactivée', de: 'Unscharf', es: 'Desactivada' },
  partial: { en: 'Partial', fr: 'Partielle', de: 'Teilweise', es: 'Parcial' },
  total: { en: 'Armed', fr: 'Activée', de: 'Scharf', es: 'Activada' },
};
const MODE_COLOR = {
  off: WIDGET_COLORS.SUCCESS,
  partial: WIDGET_COLORS.WARNING,
  total: WIDGET_COLORS.PRIMARY,
};
const BUTTONS = {
  off: { en: 'Disarm', fr: 'Désactiver', de: 'Entschärfen', es: 'Desactivar' },
  partial: { en: 'Partial arm', fr: 'Marche partielle', de: 'Teilscharf', es: 'Activar parcial' },
  total: { en: 'Arm', fr: 'Activer', de: 'Scharfschalten', es: 'Activar' },
};

export const WIDGETS = {
  [ALARM_STATUS_WIDGET]: {
    async get(gladys, { system }) {
      const snapshot = system.snapshot;
      if (!snapshot) {
        return {
          ttl_seconds: 30,
          components: [
            {
              type: 'text',
              text: {
                en: 'No data yet: check the account in the configuration.',
                fr: 'Pas encore de données : vérifiez le compte dans la configuration.',
                de: 'Noch keine Daten: Konto in der Konfiguration prüfen.',
                es: 'Aún sin datos: revise la cuenta en la configuración.',
              },
            },
          ],
        };
      }
      const { panel } = snapshot;
      const ids = panelFeatureIds(gladys, panel);
      const items = [
        {
          label: { en: 'Mode', fr: 'Mode', de: 'Modus', es: 'Modo' },
          icon: 'shield',
          value: MODE_LABEL[panel.mode],
          color: MODE_COLOR[panel.mode],
        },
        {
          label: { en: 'Alarm', fr: 'Alarme', de: 'Alarm', es: 'Alarma' },
          icon: 'bell',
          value: panel.alarm
            ? { en: 'Triggered', fr: 'Déclenchée', de: 'Ausgelöst', es: 'Activada' }
            : { en: 'Quiet', fr: 'Calme', de: 'Ruhig', es: 'Tranquila' },
          color: panel.alarm ? WIDGET_COLORS.DANGER : WIDGET_COLORS.SUCCESS,
        },
        {
          label: { en: 'Panel', fr: 'Centrale', de: 'Zentrale', es: 'Central' },
          icon: 'wifi',
          value: panel.online
            ? { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' }
            : { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' },
          color: panel.online ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.DANGER,
        },
      ];
      return {
        ttl_seconds: 60,
        components: [
          { type: 'status', items },
          {
            type: 'value',
            label: {
              en: 'Alarm armed',
              fr: 'Alarme activée',
              de: 'Alarm scharf',
              es: 'Alarma activa',
            },
            icon: 'shield',
            device_feature: ids.armed,
          },
          ...MODES.map((mode) => ({
            type: 'button',
            label: BUTTONS[mode],
            style: mode === 'off' ? 'secondary' : 'primary',
            action: { key: `set_mode_${mode}`, params: { mode } },
          })),
        ],
      };
    },

    async action(_gladys, { actionKey, params, system }) {
      if (!MODES.some((mode) => actionKey === `set_mode_${mode}`)) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await system.setMode(params.mode);
      return MODE_LABEL[params.mode];
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
