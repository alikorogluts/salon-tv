![Salon TV](docs/cover.svg)

# Salon TV

[![Remote and launcher](https://github.com/alikorogluts/salon-tv/actions/workflows/ci.yml/badge.svg)](https://github.com/alikorogluts/salon-tv/actions/workflows/ci.yml)

A remote-friendly home screen for Samsung TVs and a local web remote that can be used from a phone or Mac on the same network. Both components operate independently. Salon is designed to make an older TV easier to navigate while preserving local control and the existing Smart Hub.

**Version 1.5.1** · Samsung UE49K6500 · Tizen 2.4 · Node.js 22.4+

[Installation](docs/kurulum.md) · [Certificate troubleshooting](docs/sertifika.md) · [Changelog](CHANGELOG.md)

## Application screenshots

Captures from the actual source running in a local browser. The remote is displayed without a physical TV connection, while the TV launcher is shown in its browser preview.

**Web remote**

[![Salon TV web remote](docs/screenshots/web-remote.jpg)](docs/screenshots/web-remote.jpg)

**TV home screen**

[![Salon TV launcher](docs/screenshots/tv-launcher.jpg)](docs/screenshots/tv-launcher.jpg)

## Quick start

```sh
git clone https://github.com/alikorogluts/salon-tv.git
cd salon-tv
npm start
```

On the Mac, [open the remote](http://127.0.0.1:8731/), check the TV's IP address in Settings, and press **Connect** (`Bağlan`). If the TV prompts you, allow the connection. To use your phone, join the same Wi-Fi network and scan the QR code in the **Open on phone** (`Telefonda aç`) section. Runtime npm package installation is not required.

The interface is currently Turkish; original control labels are provided alongside their English descriptions where useful.

| Component | How to use it |
| --- | --- |
| Web remote | Swipe, numeric, and media controls for phones; keyboard shortcuts and text entry for computers. |
| Salon TV | Twelve shortcuts, favorite pinning, restoration of the last selection, clock, and date. Only installed applications can be launched. |
| Remote QR | From the first row, press ↑ → → → OK to open the code. Scan it using the phone camera on the same Wi-Fi network and tap Connect. Press Back to close it. |
| Weather and system | From the first row, press ↑ → → OK to view the Akçaabat forecast and device specifications. Press Back to close it. |
| Mac application | A Swift launcher starts the local server. Experimental screen streaming with Chrome is silent and runs at approximately 5–7 frames per second. |
| Startup monitoring | While the Mac is on, detect network power-state changes and send a wake request to the TV. A network interruption can also be interpreted as a startup event. |

## Salon 1.5

For the **pocket version**, select Offline remote → Download single file (`Çevrimdışı kumanda → Tek dosya indir`) in the remote on your home network. Open `Salon-Cep.html` in a browser with local JavaScript and WebSocket support.

When the Mac is switched off, the file connects directly to the TV's IP address over the same Wi-Fi network. If the address changes, update it in Settings. If a file previewer restricts the page, use the PWA method below. If storage permission is unavailable, preferences are retained only for the current session.

## Salon 1.4

### Local installation on a phone

1. On the Mac, run `npm run phone` followed by `npm start`. On a phone using the same Wi-Fi network, download and extract the `Salon-Telefon.zip` package from the remote's **Offline remote** (`Çevrimdışı kumanda`) section.
2. Run `phone.py` in a Python 3 environment on the phone capable of running a local server. Keep the adjacent web directory. iPhone background restrictions may stop the server.
3. On the same phone, open http://127.0.0.1:8732/. In Safari use Share → Add to Home Screen, or on Android Chrome use Add to Home screen. Launch the icon for the first time while the helper is running. Confirm that the **Offline ready** (`Çevrimdışı hazır`) message appears.
4. Close the helper and test reopening the remote. If its cache is cleared, repeat from step 2. To update, run the new package at the same address, close the remote, and reopen it.

TV commands are sent directly over WebSocket within the local network. A browser may request local network permission or block unencrypted `ws` connections. An HTTP page on the home network alone does not provide offline installation. Alternatively, when the phone trusts a TLS certificate that matches the Mac address, set `SALON_TLS_DIR` to the directory containing `cert.pem` and `key.pem` and use port 8733. Keep the private key outside the project.

### TV and performance

- **Discover TV automatically** (`TV’yi otomatik bul`) searches for the UE49K6500 on the same subnet using SSDP. If a single match is found, the connection can be retried. The Mac server or the phone helper must be running. If multicast is blocked, enter the IP address manually.
- **Edit → Screensaver** (`Düzenle → Ekran koruyucu`) displays an animated clock after five minutes by default. The first key wakes the screen. The TV application pauses video and periodic work while in the background.
- **Weather and system** (`Hava ve sistem`) displays the approximate initial paint time and JavaScript memory when supported. Mac server readiness time, process memory, and average CPU usage are measured separately.
- The Mac remote checks stable `vX.Y.Z` tags in the configured private GitHub repository every six hours. Git access is required. A new release notification does not start installation automatically.
- On the UE49K6500, enable **System → Expert Settings → Autorun Last App** and switch off the TV while Salon is running. [Samsung startup setting](https://www.samsung.com/ae/support/tv-audio-video/how-to-activate-or-deactivate-the-smart-hub/) availability depends on the application and model. Check whether the [developer package](https://developer.samsung.com/smarttv/develop/faq/application-testing.html) persists after a power cycle. If necessary, run `TV-Acilis.command` on the Mac.

## Salon 1.3

- In **TV → Edit**, choose a sunset, automatic color tone, or silent fireplace loop. Use Left and Right to adjust the setting, and Back to exit. The clock, date, and weather can be hidden, and applications can be reordered. Reordering removes pinning.
- In **Weather and system → Right**, download approximately 2 MB through Cloudflare to measure speed and the first HTTP request duration. The result is approximate. Available storage and network information depend on Tizen support.
- In **Remote → Mouse** (`Kumanda → Fare`), use left-click to select, right-click to go back, and the wheel to navigate vertically. If cursor support is unavailable, switch to directional mode.
- In **TV → Modes** (`TV → Modlar`), reduce volume by five steps or open a selected application with a volume preference. The sleep timer sends a power-off command after 15, 30, or 60 minutes. The tab must remain open, the device must stay awake, and the TV must remain connected. The timer is cancelled if the connection is lost.
- In **Speak** (`Konuş`), use Turkish speech recognition, text entry, or keyboard dictation. The browser may transmit audio to its speech recognition provider. Direct microphone use on the phone may not be available over local HTTP.
- With **Media from Mac** (`Mac’ten medya`), share a JPEG, PNG, or MP4 file of up to 128 MB. The randomly generated session address is accessible only to the selected TV IP and the local computer. The in-memory share expires after 30 minutes. The TV browser must support the file format.

## Development

| Command | Output |
| --- | --- |
| `npm run preview` | Browser-ready `build/Salon-TV-Onizleme.html`. Navigate using arrow keys, Enter, and Esc. |
| `npm run build:mac` | Locally signed `build/Salon.app` using Xcode Command Line Tools. |
| `npm test` | Launcher, startup detection, QR, local network access, and screen streaming tests. Requires macOS, zsh, and an active private network. |
| `./TV-Kur.command` | Sign, install, and run using the Samsung TV profile. |
| `./TV-Acilis.command` | Monitor TV startup from the Mac. |

**Hardware status:** Browser and Mac tests were completed. Version 1.4.0 installation on the UE49K6500 was verified through SDB. The user confirmed that turning the TV off and back on with its remote restored Salon without Mac-based startup monitoring. Salon does not replace Smart Hub.

## Update with Git

```sh
git pull --ff-only
npm test
npm run build:mac
```

Reopen the Mac application. If you run the web remote from Terminal, restart the local server. When the TV code changes, run `./TV-Kur.command` with the same author certificate. Pulling Git updates does not automatically install the application on the television.

## Network and privacy

The remote uses the TV's WebSocket connection on port 8001. The local server serves HTTP on port 8731. Use Salon only on a trusted home network and do not forward its ports through the router. Avoid showing sensitive content during screen sharing. Back up Samsung certificates and private keys outside Git.

The Akçaabat forecast uses [Open-Meteo](https://open-meteo.com/). QR code generation is based on Kazuhiko Arase's [QRCode](QRCode/) implementation. To regenerate the background, use Python, Pillow, and NumPy and run `python3 scripts/landscape.py` from the project root.
