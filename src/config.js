// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST match the manifest `default` values.

export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  // Seconds between two reads of the cloud. Gladys polls at most once a
  // minute, so the integration runs its own timer (see src/system.js).
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults and force the types.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const poll = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    // Never hammer the cloud: 15 s minimum, whatever the form sent.
    poll_frequency: Number.isFinite(poll) ? Math.max(15, poll) : DEFAULT_CONFIG.poll_frequency,
  };
}
