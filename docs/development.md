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
demo/                   two slightly different pages to try the overlay on
vite.config.ts          build, including the plugin that copies html2canvas-pro into dist/vendor
```

## Releasing

1. Bump `version` in both `package.json` and `public/manifest.json`.
2. `npm run build`
3. Zip the contents of `dist/` (not the folder itself) and upload it to the Chrome Web Store dashboard:

   ```bash
   cd dist && zip -r ../pic-and-go.zip . && cd ..
   ```
