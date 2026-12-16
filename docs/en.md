# Daitem / Logisty (Hager)

Daitem e-Nova and Logisty alarms: alarm state, arming and sensors, read from the Hager cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Daitem / Logisty (Hager)** and click **Install**.
3. Wait for the container to start.

## Configuration

Enter the e-mail and password of your Daitem / Logisty app account, then use **Test the connection**. The refresh interval is 60 s by default (15 s minimum). The integration only uses the cloud: it needs an internet connection.

## Usage

The integration creates the alarm panel (an _Alarm armed_ switch, an _Alarm triggered_ indicator, battery) and one device per sensor (door/window opening, motion, smoke, battery). Open **Discovery** to add them to Gladys.

## Scenes and dashboards

**Triggers**: alarm mode changed (filter on the new mode), alarm triggered, panel offline. **Actions**: set the alarm mode (disarmed, partial, armed) and refresh the status. **Widget** _Alarm status_: mode, alarm and panel connection, with arm / partial / disarm buttons.

## Status

The Hager cloud protocol is not public. This version contains the complete Gladys side (devices, scenes, widget) but the cloud calls themselves are not implemented yet: connecting shows an error until they are added in `src/client.js`.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-daitem-logisty-hager/issues).
