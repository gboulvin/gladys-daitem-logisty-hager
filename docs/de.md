# Daitem / Logisty (Hager)

Daitem e-Nova- und Logisty-Alarmanlagen: Alarmstatus, Scharfschalten und Sensoren über die Hager-Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Daitem / Logisty (Hager)** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Geben Sie E-Mail und Passwort Ihres Kontos der Daitem-/Logisty-App ein und nutzen Sie dann **Verbindung testen**. Das Aktualisierungsintervall beträgt standardmäßig 60 s (mindestens 15 s). Die Integration nutzt nur die Cloud: eine Internetverbindung ist nötig.

## Nutzung

Die Integration legt die Zentrale an (Schalter _Alarm scharf_, Anzeige _Alarm ausgelöst_, Batterie) sowie ein Gerät pro Sensor (Öffnung, Bewegung, Rauch, Batterie). Unter **Erkennung** fügen Sie sie zu Gladys hinzu.

## Szenen und Dashboards

**Auslöser**: Alarmmodus geändert (Filter nach neuem Modus), Alarm ausgelöst, Zentrale offline. **Aktionen**: Alarmmodus setzen (unscharf, teilweise, scharf) und Status aktualisieren. **Widget** _Alarmstatus_: Modus, Alarm und Zentralenverbindung mit Schaltflächen zum Scharf-, Teilscharf- und Unscharfschalten.

## Status

Das Protokoll der Hager-Cloud ist nicht öffentlich. Diese Version enthält die komplette Gladys-Seite (Geräte, Szenen, Widget), die Cloud-Aufrufe sind aber noch nicht implementiert: die Verbindung zeigt einen Fehler, bis sie in `src/client.js` ergänzt werden.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-daitem-logisty-hager/issues).
