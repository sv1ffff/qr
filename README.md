# qr

A QR code generator that runs entirely in the browser. Links, plain text and Wi-Fi networks in, PNG or SVG out. Nothing is uploaded and nothing is stored.

Live: https://qr.saiff.cyou

## What it does

- **Link or text**: anything you type becomes a code, updating as you type.
- **Wi-Fi**: network name, password and security type, in the standard `WIFI:` payload phones understand, so a guest can scan and join.
- Size from 256 to 1024 px, adjustable quiet zone, and four error-correction levels.
- Three colour presets, all dark-on-light or light-on-dark so the code still scans in dark mode.
- Download a PNG at the size you picked, or a vector SVG for print.
- English by default with a full Arabic RTL interface, light and dark themes, installable PWA that works offline.

The code is drawn locally with [node-qrcode](https://github.com/soldair/node-qrcode), so a password you put in a Wi-Fi code never leaves the device.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![English, light](docs/qr-desktop-en.png) | ![English, dark](docs/qr-mobile-en.png) |
| ![Arabic, dark](docs/qr-desktop-ar.png) | ![Arabic, light](docs/qr-mobile-ar.png) |

## Stack

Vite, React, TypeScript and Tailwind CSS, deployed as static files to Cloudflare Pages. No backend.

Type: Instrument Serif, Inter Tight and IBM Plex Sans Arabic, all self-hosted, all under the SIL Open Font License.

## Run it

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

Deploy (Cloudflare Pages project `qr`):

```bash
npx wrangler pages deploy dist --project-name=qr
```
