# Development

## Setup

```bash
npm install
npm run dev
```

`npm run dev` runs `vite build --watch --mode development`: it rebuilds `dist/` with inline source maps and no
minification on every save. Load `dist/` once with **Load unpacked** in `chrome://extensions`, then:

- **Popup changes**: close and reopen the popup.
- **Background or page-function changes**: click ↻ on the extension card.
- **manifest.json changes**: click ↻ on the extension card.

There is no dev server or hot reload: extension pages are loaded from disk.

## Testing without installing the extension

`npm run harness` builds `dist/` and serves the repo, then open <http://localhost:5502/dev/harness.html>.
The harness runs the real built popup and background worker in an ordinary tab with a small fake of the
`chrome.*` APIs (`dev/fake-chrome.js`). An iframe plays the active tab, and the fake `executeScript` re-creates
each injected function from its source inside that iframe, as Chrome does. The bar on the right switches the
"tab" between the fake design page, the fake build page and a blocked `chrome://` page. The message log shows
every command and injection.

It does not cover the real extension sandbox: manifest permissions, isolated worlds, service-worker restarts and
the popup closing when you click the page. Do a final check in Chrome with **Load unpacked**.

## Debugging

- **Popup**: right-click inside the popup, then **Inspect**.
- **Background worker**: `chrome://extensions`, then **Inspect views: service worker**. Failed commands are
  logged there as `[Pic & Go]`.
- **Injected code**: the inspected page's DevTools. Pick the _Pic & Go_ context in the console's context menu.

## Scripts

| Script                            | Does                                          |
| --------------------------------- | --------------------------------------------- |
| `npm run dev`                     | Watch build into `dist/`                      |
| `npm run build`                   | Typecheck, then production build into `dist/` |
| `npm run typecheck`               | `tsc -b` for the app and the config files     |
| `npm run lint`                    | ESLint (typescript-eslint, React Hooks rules) |
| `npm run format` / `format:check` | Prettier                                      |
| `npm run demo`                    | Serve `demo/` on <http://localhost:5500>      |

## Project layout

```text
popup.html              popup entry (Vite HTML entry)
public/manifest.json    extension manifest, copied as-is
public/*.png, *.ico     icons
src/popup/              React popup: App, StatusBanner, Button, useExtensionState, memes in assets/
src/background/         service worker: handles Commands, injects page functions
src/content/page.ts     functions injected into the page (must stay self-contained)
src/shared/             types and storage helpers shared by popup and worker
demo/                   pages to try the overlay on: landing/ (a fake product site, design vs. build)
                        and the original right/wrong pages
dev/                    fake-Chrome test harness (harness.html, fake-chrome.js)
vite.config.ts          build, including the plugin that copies html2canvas-pro into dist/vendor
```

## Releasing

1. Bump `version` in both `package.json` and `public/manifest.json`.
2. `npm run build`
3. Zip the contents of `dist/` (not the folder itself) and upload it to the Chrome Web Store dashboard:

   ```bash
   cd dist && zip -r ../pic-and-go.zip . && cd ..
   ```
