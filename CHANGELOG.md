# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-16

### Added

- Daitem / Logisty (Hager) integration: alarm panel (armed switch, triggered indicator, battery) and sensors (opening, motion, smoke), with account configuration, a connection test action, three scene triggers (mode changed, alarm triggered, panel offline), two scene actions (set the alarm mode, refresh) and an alarm status dashboard widget, in English, French, German and Spanish.

### Changed

- The Hager cloud calls themselves (`src/client.js`) are not implemented yet: the protocol could not be verified, so connecting reports an error until they are added.

### Removed

- The template demo devices, weather driver, scenes and widget.

[Unreleased]: https://github.com/gboulvin/gladys-daitem-logisty-hager/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-daitem-logisty-hager/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-daitem-logisty-hager/releases/tag/v1.1.0
