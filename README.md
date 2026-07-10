# Chrome Tab Search

[![Firefox Add-ons](https://img.shields.io/badge/Firefox%20Add--ons-open-FF7139?logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/chrome-tab-search/)
[![Firefox Add-ons Version](https://img.shields.io/amo/v/chrome-tab-search?logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/chrome-tab-search/)
[![Firefox Add-ons Users](https://img.shields.io/amo/users/chrome-tab-search?logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/chrome-tab-search/)
[![Firefox Extension](https://img.shields.io/github/actions/workflow/status/wilmtang/chrome-tab-search/firefox-extension.yml?branch=main&label=firefox%20extension)](https://github.com/wilmtang/chrome-tab-search/actions/workflows/firefox-extension.yml)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A Firefox extension that recreates Chrome's Tab Search popup for Firefox: search open tabs, jump to a result, spot tabs playing audio, close tabs from the list, restore recently closed tabs or windows, and see tab group indicators.

## Why

Chrome Tab Search is for users who like Firefox but want the exact same feel and workflow of Chrome's built-in Tab Search. If your muscle memory expects one compact popup where you can type part of a tab title, jump straight to it, find the tab that is playing audio, close noisy tabs, or bring back something you just closed, this extension is meant to make Firefox feel familiar again.

The goal is intentionally narrow: make tab search behave like the Chrome feature people already know, while using the Firefox WebExtension APIs available today.

## Screenshots

These store screenshots are generated from [`store-screenshots/scene.html`](store-screenshots/scene.html).

| Search open tabs | Close and restore tabs |
| --- | --- |
| ![Search open tabs](store-screenshots/01-search-tabs.png) | ![Close and restore tabs](store-screenshots/02-close-restore-tabs.png) |

| Customize shortcut and size | Find tabs playing audio |
| --- | --- |
| ![Customize shortcut and size](store-screenshots/03-customize-shortcut-size.png) | ![Find tabs playing audio](store-screenshots/04-audio-video-tabs.png) |

## Highlights

- Chrome-style popup with dark-mode support.
- Chrome-matched MRU ordering, with the current focused-window tab moved to the bottom so Enter quickly switches to another tab.
- Chrome-style ranked search across tab title, hostname, and visible tab group name, with bold hit highlighting.
- Audio & Video section for audible or muted tabs when not searching, including speaker and muted indicators.
- Recently Closed parity with flattened closed windows, duplicate filtering, and the same compact display limit Chrome uses.
- Switch to tabs across normal Firefox windows.
- Close open tabs from the right-side close button.
- Restore recently closed tabs through Firefox session restore.
- Show tab group indicators using Firefox's `tabGroups` API when available.
- Customizable shortcut from the options page. Default is `Cmd + Ctrl + A` on macOS and `Ctrl + Alt + A` on Windows/Linux.

## Shortcut

The shortcut opens the same popup as the toolbar button. Change it from the extension options page or Firefox's built-in extension shortcut manager.

Firefox does not let extensions override reserved browser shortcuts. In particular, `Cmd + Shift + A` is already owned by Firefox on macOS, so this extension cannot claim it. The default shortcut is `Cmd + Ctrl + A` on macOS and `Ctrl + Alt + A` on Windows/Linux.

On Chrome the suggested default is `Alt + Shift + A` (Chrome forbids `Ctrl + Alt` combinations, and `Ctrl/Cmd + Shift + A` is taken by Chrome's own Tab Search). Chrome applies the suggested key only at install time and only if it is free; after that, shortcuts can be changed exclusively at `chrome://extensions/shortcuts` — Chrome has no `commands.update()` API, so the in-options shortcut editor is Firefox-only and the options page shows a link to Chrome's shortcut settings instead.

## Build Targets

One shared codebase (`popup.*`, `options.*`, `icons/`) produces two separate extension packages. Only the manifest differs per browser; everything browser-specific in the code is detected at runtime.

| | Firefox | Chrome |
| --- | --- | --- |
| Manifest | [`manifest.json`](manifest.json) (MV2) | [`manifest.chrome.json`](manifest.chrome.json) (MV3) |
| Toolbar button | `browser_action` | `action` |
| Popup-open command | `_execute_browser_action` | `_execute_action` |
| Default shortcut | `Cmd + Ctrl + A` / `Ctrl + Alt + A` | `Alt + Shift + A` |
| Build command | `npm run build` | `npm run build:chrome` |
| Output | `web-ext-artifacts/*.zip` (AMO package) | `dist/chrome/` (unpacked) + `web-ext-artifacts/*-chrome.zip` (Web Store package) |

The Firefox target stays on Manifest V2 deliberately: Mozilla still fully supports MV2, and moving to MV3 would rename the shortcut command, wiping existing users' customized shortcuts. Chrome no longer loads MV2 at all, so its target is MV3.

How the builds are produced:

- **Firefox** — `npm run build` runs `web-ext build` against the repository root, packaging `manifest.json` with the shared sources. `web-ext-config.mjs` excludes everything Chrome-specific (`manifest.chrome.json`, `dist/`) from the package, so the AMO artifact is unaffected by the Chrome target.
- **Chrome** — `npm run build:chrome` runs [`scripts/build-chrome.js`](scripts/build-chrome.js), which copies the shared sources into `dist/chrome/`, renames `manifest.chrome.json` to `manifest.json` there, and zips the result into `web-ext-artifacts/`.

How the shared code adapts at runtime (no build-time branching):

- `popup.js` uses the `browser.*` API when it exists (Firefox) and falls back to `chrome.*` (promise-based in MV3) otherwise.
- Both pages look the popup-open command up under either of its two names, since MV2 and MV3 name it differently.
- `options.js` checks for `browser.commands.update`: present on Firefox, so the inline shortcut recorder is shown; absent on Chrome, so the recorder becomes read-only and the page links to `chrome://extensions/shortcuts` instead.

When bumping the extension version, update it in **both** manifests.

## Local Testing

### Firefox

1. Open Firefox and go to `about:debugging`.
2. Select **This Firefox**.
3. Choose **Load Temporary Add-on...**.
4. Select this repository's `manifest.json`.
5. Click the toolbar button or press the configured shortcut.

Temporary add-ons are removed when Firefox restarts.

### Chrome

1. Run `npm run build:chrome`.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Choose **Load unpacked** and select `dist/chrome`.
4. Click the toolbar button or press `Alt + Shift + A`.

Rerun `npm run build:chrome` and click the extension's reload button after changing sources. Note that current Chrome ignores the `--load-extension` command-line flag, so loading unpacked through the UI is the only way to test locally.

## Limitations

- Firefox controls extension popup sizing, so the popup cannot be made as large or as flexible as Chrome's built-in Tab Search UI.
- Firefox does not let extensions override existing reserved browser shortcuts such as `Cmd + Shift + A`.

These are browser limitations rather than extension bugs, so they cannot be fixed from this plugin.

## Publishing

Firefox publication is handled by `.github/workflows/firefox-extension.yml`. The workflow validates every relevant pull request and push. When a push to `main` changes `manifest.json`'s version, the workflow automatically creates a matching `firefox-extension-v*` tag. Firefox Add-ons upload runs when either:

- a `firefox-extension-v*` tag is pushed, for example `firefox-extension-v1.0.0`, and the tag version matches `manifest.json`;
- the workflow is run manually with `publish=true`.

Add `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` to the `firefox-addons` GitHub Actions environment. The workflow passes them to `web-ext` as `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET`.

Listed AMO uploads use `--approval-timeout=0`, so CI submits the version and exits without waiting for Mozilla approval or downloading the signed `.xpi`. After approval, the signed file is available from the version page in Firefox Add-ons Developer Hub.

Chrome has no CI pipeline yet: run `npm run build:chrome` and upload `web-ext-artifacts/chrome_tab_search-<version>-chrome.zip` to the Chrome Web Store Developer Dashboard manually. (Note: Web Store branding policy generally disallows "Chrome" in extension names, so the Chrome listing may need a different display name.)

Local release checks:

```bash
npm run lint
npm run build
npm run build:chrome
```

## Notes

Chrome's desktop help documents Tab Search as a tab-strip button and shortcut that lets users find open tabs, open a selected result, and close tabs from the result list. Firefox exposes the matching extension capabilities through the `tabs`, `sessions`, `commands`, and `tabGroups` WebExtension APIs.
