# Airtel MiFi Fix & Modern UI

A lightweight, zero-dependency Manifest V3 browser extension for Brave and Chromium-based browsers that fixes a firmware JSON bug and modernizes the local admin panel (`http://192.168.0.1/`) of Airtel LTE MiFi routers (tested on `M022T_AirtelRDC_LB02H_V002` / `LB02H`).

## Why This Extension Exists

Some Airtel MiFi firmware builds return an unescaped GSM 7-bit control byte (`0x11`) inside the `network_name` field of `json_homepage_info`:

```text
"network_name":"airtel\x11drc"
```

Modern browsers strictly reject unescaped control characters (`0x00`-`0x1F`) in `JSON.parse()`, throwing a `SyntaxError` before the SMS inbox request is ever sent. As a result, the SMS pages (`Inbox`, `Outbox`, `Drafts`, `SIM Card`) stay completely empty even when messages are present on the router.

This extension fixes the JSON parser on `http://192.168.0.1/*` and upgrades the entire web interface into a modern dark admin console.

## Features

- **SMS JSON Bug Fix**: Sanitizes unescaped control characters (`0x00`-`0x1F`) before `JSON.parse()` so the SMS inbox and device status load reliably.
- **Modern Admin UI**: Dark obsidian glassmorphism theme, 3-column KPI dashboard grid (signal bars, battery, connected devices), tabular numbers for live uptime and speed, crisp SVG navigation icons, and smooth animations.
- **Bulk Mark as Read**: Select one or more SMS messages and mark them all as read in one click using the native router endpoint (`SET_MSG_READ`).
- **SMS Filters**: Filter messages by read status (`Tous`, `Non lus`, `Lus`) and by date, with a live visible counter and one-click reset.
- **USSD Keyboard Workflow**: Press `Enter` in USSD or recharge PIN inputs to submit immediately, with automatic focus restoration after sending and receiving responses.

## Installation (Brave / Chrome / Edge)

1. Download the latest `.zip` archive from the [GitHub Releases](https://github.com/jeremylanes/airtel-mifi-ui-fix/releases) page and unzip it (or clone this repository).
2. Open `brave://extensions` (or `chrome://extensions`).
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the extracted folder.
5. Open `http://192.168.0.1/` and log in to your router.

## Automated Release Pipeline

Pushing a semantic version tag matching `manifest.json` (for example `v2.2.1`) triggers [release.yml](.github/workflows/release.yml):

1. Validates `fix.js`, `ui.js`, and verifies `manifest.json` matches the tag version.
2. Packages `manifest.json`, `fix.js`, `ui.js`, `style.css`, and `LICENSE` into a clean `.zip` archive.
3. Publishes a GitHub Release with generated release notes and the `.zip` asset.
4. Optionally uploads and publishes the `.zip` to the Chrome Web Store when the repository secrets `CWS_EXTENSION_ID`, `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, and `CWS_REFRESH_TOKEN` are configured.

## Usage Examples

### 1. Filter and Mark Unread SMS as Read

1. Open `http://192.168.0.1/` and navigate to **SMS**.
2. Click **Non lus** in the filter bar (and optionally pick a date in the date selector).
3. Check the messages you want to clear (or use the header checkbox to select all visible rows).
4. Click **Marquer comme lu** to update their status on the router and refresh the table.

### 2. Fast USSD Navigation

1. Open **Balance Checker** (USSD).
2. Type a USSD code (for example `*425#`) and press `Enter`.
3. Wait for the response in the output area; focus stays in the input field so you can immediately type the next menu option (for example `1`) and press `Enter` again.

## Project Structure

```text
.
├── manifest.json  # MV3 extension manifest scoped strictly to http://192.168.0.1/*
├── fix.js         # Main-world JSON.parse sanitizer and native SET_MSG_READ bridge
├── ui.js          # SVG icon upgrades, SMS filters, bulk mark-as-read, USSD keyboard UX
├── style.css      # Modern dark glassmorphism theme and animations
└── README.md
```

## Privacy and Security

- **Zero permissions requested**: `manifest.json` declares no browser permissions.
- **Strictly scoped**: Only runs on `http://192.168.0.1/*` and never accesses any other website or tab.
- **Zero external requests**: No analytics, no CDNs, and no third-party dependencies.

## License

This project is licensed under the GNU General Public License v2.0 (GPL-2.0) — see the [LICENSE](LICENSE) file for details.
