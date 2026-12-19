# Architecture

Pixel Perfect Overlay is a Manifest V3 Chrome extension with three parts, built by Vite into `dist/`.

| Part              | Source                         | Built file                   | Runs in                                   |
| ----------------- | ------------------------------ | ---------------------------- | ----------------------------------------- |
| Popup             | `src/popup/`                   | `popup.html`, `popup.js`     | The toolbar popup (React 19 + Tailwind 4) |
| Background worker | `src/background/index.ts`      | `background.js`              | The extension service worker (ES module)  |
| Page functions    | `src/content/page.ts`          | inlined into `background.js` | The inspected page, injected on demand    |
| html2canvas-pro   | `node_modules/html2canvas-pro` | `vendor/html2canvas.js`      | The inspected page, injected on demand    |

There is no permanent content script. Code reaches a page only when you use the popup or the keyboard shortcut,
through `chrome.scripting.executeScript`. The `activeTab` permission covers both, so the extension needs no host
permissions.

## Flow

```text
Popup ── chrome.runtime.sendMessage(Command) ──▶ Background worker ◀── chrome.commands (Alt+Shift+O)
  ▲                                                 │
  │                                                 ├─ executeScript(files: vendor/html2canvas.js)
  │                                                 ├─ executeScript(func: capturePage | showOverlay | …)
  │                                                 │
  └──── chrome.storage.onChanged ◀── storage ◀──────┘
```

1. The popup sends a `Command` (`src/shared/types.ts`) to the background worker.
2. The worker finds the active tab and injects code into it:

   | Command          | Page function     | Does                                                                                                                                                                                                         |
   | ---------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
   | `page/state`     | `hasOverlay()`    | Sent when the popup opens. Answers whether the tab can be scripted and whether the overlay is on it.                                                                                                         |
   | `capture`        | `capturePage()`   | After injecting `vendor/html2canvas.js`: renders the whole document from its top-left corner, whatever the scroll position, without our own overlay. Returns a PNG data URL and the page size in CSS pixels. |
   | `overlay/show`   | `showOverlay()`   | Adds `<img id="pixel-perfect-overlay">` to `<html>`: absolute at `0,0`, at the captured CSS width, `pointer-events: none`, top z-index, with the given opacity and `mix-blend-mode`.                         |
   | `overlay/style`  | `styleOverlay()`  | Changes opacity and blend mode of an overlay that is already shown.                                                                                                                                          |
   | `overlay/remove` | `removeOverlay()` | Removes it.                                                                                                                                                                                                  |
   | `clear`          | `removeOverlay()` | Also deletes the stored screenshot. Works even on pages that can't be scripted.                                                                                                                              |

3. The worker writes results to storage and replies. The popup mirrors storage through `useExtensionState()`, so
   it shows the right state even if it was closed and reopened while a capture was running. It keeps the
   per-tab overlay state from `page/state` in `usePageState()`.

The keyboard shortcut (`toggle-overlay` in the manifest's `commands`) is handled by the worker alone. It removes
the overlay if it is there, otherwise shows it with the saved opacity and blend mode, and sets no status, since
there is no popup to show it in.

## Storage

| Area                     | Key          | Contents                                                                             |
| ------------------------ | ------------ | ------------------------------------------------------------------------------------ |
| `chrome.storage.local`   | `screenshot` | `Screenshot`: data URL, width, height, source URL, time                              |
| `chrome.storage.local`   | `opacity`    | Overlay opacity, 0–100 (default 50)                                                  |
| `chrome.storage.local`   | `mode`       | `BlendMode`: `normal` or `difference`                                                |
| `chrome.storage.local`   | `funMode`    | Show meme pictures in status messages (default off)                                  |
| `chrome.storage.session` | `status`     | `Status`: `idle`, `capturing`, `captured`, `applying`, `applied`, `cleared`, `error` |

Full-page PNGs can be larger than the 10 MB `storage.local` quota, so the extension asks for `unlimitedStorage`.
Deleting the reference keeps the opacity, blend mode and fun-mode settings.

## Popup

`src/popup/App.tsx` lays out two steps, **Reference** and **Compare**, and a footer. The building blocks are
`ui.tsx` (`Button`, `Card`, `Switch`, `Segmented`, `Logo`) and `StatusToast.tsx`. The toast floats over the bottom
of the popup, so status messages never change its height. Chrome caps popups at 600px tall, and this one stays
under about 560px.

The icon is `public/icon.svg`. `npm run icons` renders it to `public/icons/icon-{16,32,48,128}.png` with headless
Chrome, and the `Logo` component draws the same shape inline.

## Rules for page functions

Functions passed to `executeScript({ func })` are converted to a string and run in the page's isolated world.
Everything in `src/content/page.ts` must therefore:

- use no runtime imports and no variables from outside the function. Type-only imports are fine. Pass values in
  through `args`;
- take and return only JSON-serialisable values (a returned promise is awaited).

The build keeps them intact, but a closure over a module variable would break at run time, not at build time.
