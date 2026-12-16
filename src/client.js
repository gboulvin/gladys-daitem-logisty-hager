// -----------------------------------------------------------------------------
// Daitem / Logisty (Hager) cloud client.
//
// The rest of the integration only depends on this small contract, so the
// transport can be swapped without touching devices, scenes or widgets:
//
//   client.fetchSystem() -> Promise<Snapshot>
//   client.setMode(mode)  -> Promise<void>      mode: 'off' | 'partial' | 'total'
//
//   Snapshot = {
//     panel:   { id, name, mode, alarm, battery_low, online },
//     sensors: [{ id, name, kind: 'opening'|'motion'|'smoke', active,
//                 battery_low, tamper }]
//   }
//
// IMPORTANT: Hager does not publish its cloud API and the protocol used by the
// Home Assistant integration could not be verified when this was written (no
// network access to its source). The HTTP implementation below therefore
// refuses to guess endpoints and fails with a clear message; plug the real
// calls into `createCloudClient` (login with email + password, read the
// installation, send the arm/disarm command) and keep the contract above.
// Never log the password or the tokens.
// -----------------------------------------------------------------------------

export const MODES = ['off', 'partial', 'total'];

export class CloudProtocolError extends Error {
  constructor() {
    super('The Daitem / Logisty cloud protocol is not implemented in this version.');
    this.name = 'CloudProtocolError';
  }
}

/**
 * @param {{ email: string, password: string }} credentials
 */
export function createCloudClient(credentials) {
  void credentials;
  return {
    async fetchSystem() {
      throw new CloudProtocolError();
    },
    async setMode() {
      throw new CloudProtocolError();
    },
  };
}
