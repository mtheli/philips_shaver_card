# Philips Shaver Card

[![GitHub Release](https://img.shields.io/github/v/release/mtheli/philips_shaver_card)](https://github.com/mtheli/philips_shaver_card/releases)
[![License: MIT](https://img.shields.io/github/license/mtheli/philips_shaver_card)](LICENSE)

Custom Lovelace card for the [Philips Shaver](https://github.com/mtheli/philips_shaver) Home Assistant integration.

> [!IMPORTANT]
> **The card now ships with the [Philips Shaver integration](https://github.com/mtheli/philips_shaver)** (v0.18.0 and newer) — no separate installation needed anymore. If you installed the card from this repository, please remove it: uninstall *Philips Shaver Card* in the Marketplace (in HACS before Home Assistant 2026.11; this also removes the dashboard resource), or delete the manually added resource. Your dashboards keep working unchanged — the card type stays `custom:philips-shaver-card`.
>
> This repository remains the home of the card's source code and issue tracker, but there will be no further standalone releases. Card updates ship with integration releases.

<a href="./screenshots/standby.png"><img src="./screenshots/standby.png" alt="Card while the shaver is not in use" width="500"></a>

## Features

- **Your shaver at a glance** — a drawing whose display fills with the battery level, and how many shaves the battery is good for
- **Last shave** — when it was, how long it took, and how the pressure (OneBlade: speed) went, as a colored band. The band needs the "Last Shave" sensor of the integration
- **Compact view** as an option, without the drawing
- **Pressure gauge** while shaving, with the limits of the selected shaving mode, and a hint on your motion
- **Shaving mode** as a chip while shaving — tap it to change the mode
- **OneBlade support** with a speed gauge
- **Battery, shaver head and cleanings left** always in view; they change color when they run low
- **Charging and cleaning** with their progress
- **Hints** — what the shaver reports (cleaning due, head replacement, motor blocked, …), each one dismissible, plus an active travel lock
- **Cleaning cartridge** — a hint when it is almost empty, with a button to reset the count once you have put in a new one
- **Connection badges** on the icon for the shaver and the ESP32 bridge
- **Clickable elements** — tap a chip, hint or gauge to open the entity's more-info dialog
- **Multi-language support** — English and German, auto-detected from your Home Assistant language setting

The card automatically switches between modes based on the shaver's activity state:

| Standby | Shaving | Charging | Cleaning |
| :---: | :---: | :---: | :---: |
| <a href="./screenshots/standby.png"><img src="./screenshots/standby.png" alt="Standby" width="199"></a> | <a href="./screenshots/shaving.png"><img src="./screenshots/shaving.png" alt="Shaving" width="199"></a> | <a href="./screenshots/charging.png"><img src="./screenshots/charging.png" alt="Charging" width="199"></a> | <a href="./screenshots/cleaning.png"><img src="./screenshots/cleaning.png" alt="Cleaning" width="199"></a> |

| Connecting | Warning | Too Much Pressure | Dark Theme |
| :---: | :---: | :---: | :---: |
| <a href="./screenshots/connecting.png"><img src="./screenshots/connecting.png" alt="Connecting" width="199"></a> | <a href="./screenshots/warning.png"><img src="./screenshots/warning.png" alt="Warning" width="199"></a> | <a href="./screenshots/pressure_high.png"><img src="./screenshots/pressure_high.png" alt="Pressure too high" width="199"></a> | <a href="./screenshots/dark.png"><img src="./screenshots/dark.png" alt="Dark theme" width="199"></a> |

| OneBlade | Compact |
| :---: | :---: |
| <a href="./screenshots/oneblade.png"><img src="./screenshots/oneblade.png" alt="OneBlade" width="270"></a> | <a href="./screenshots/compact.png"><img src="./screenshots/compact.png" alt="Compact view" width="270"></a> |

| Cartridge almost empty | After tapping the arrow |
| :---: | :---: |
| <a href="./screenshots/cartridge.png"><img src="./screenshots/cartridge.png" alt="Hint that the cleaning cartridge is almost empty, with an arrow to reset the counter" width="270"></a> | <a href="./screenshots/cartridge_confirm.png"><img src="./screenshots/cartridge_confirm.png" alt="The card asks whether the cartridge was replaced" width="270"></a> |

## Community

- [Smartes Badezimmer? So hilft dir ein Shelly Wall Display beim Zähneputzen & Rasieren!](https://www.youtube.com/watch?v=ROI91x2Swv8) — Video by [@smartmatic](https://github.com/smartmatic) showing the card on a Shelly Wall Display with XP9405 and ESP32 Bridge (German)
- [Philips Rasierer in Home Assistant integrieren und per Philips Shaver Karte ins Dashboard](https://www.youtube.com/shorts/ILX4mZ7Vg58) — YouTube Short by [@smartmatic](https://github.com/smartmatic) showing the setup and the card (German)

## Installation

The card is bundled with the [Philips Shaver integration](https://github.com/mtheli/philips_shaver) (v0.18.0+). Installing the integration — via the Marketplace or manually — is all you need; the card registers itself automatically, no dashboard resource setup required.

## Configuration

The card uses a visual editor — just add a card and select **Philips Shaver Card** from the list. Pick your shaver device and you're done.

### YAML

```yaml
type: custom:philips-shaver-card
device_id: <your-device-id>
title: My Shaver   # optional, defaults to the device's name
show_model: true   # optional, show model number as subtitle (default: true)
compact: false     # optional, hide the drawing of the device (default: false)
```

## Supported Languages

| Language | Code |
| --- | --- |
| English | `en` |
| German / Deutsch | `de` |

The card automatically uses your Home Assistant language setting. Unsupported languages fall back to English. Contributions for additional languages are welcome: copy `src/locales/en.json` to `src/locales/<code>.json`, translate the values, and register the new file in `src/translations.js` (add an `import` and an entry in `LOCALES`).

## Requirements

- [Philips Shaver](https://github.com/mtheli/philips_shaver) integration (v0.18.0+, which ships this card)
- Home Assistant 2024.11.0+

## Disclaimer

This is an independent community project and is not affiliated with, endorsed by, or sponsored by Philips. All product names, trademarks, and registered trademarks are property of their respective owners.

## License

[MIT](LICENSE)
