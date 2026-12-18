# Architecture

Pic & Go is a Manifest V3 Chrome extension with three parts, built by Vite into `dist/`.

| Part              | Source                         | Built file                   | Runs in                                   |
| ----------------- | ------------------------------ | ---------------------------- | ----------------------------------------- |
| Popup             | `src/popup/`                   | `popup.html`, `popup.js`     | The toolbar popup (React 19 + Tailwind 4) |
| Background worker | `src/background/index.ts`      | `background.js`              | The extension service worker (ES module)  |
| Page functions    | `src/content/page.ts`          | inlined into `background.js` | The inspected page, injected on demand    |
| html2canvas-pro   | `node_modules/html2canvas-pro` | `vendor/html2canvas.js`      | The inspected page, injected on demand    |

There is no permanent content script. Code reaches a page only when you click a button, through
`chrome.scripting.executeScript`. The `activeTab` permission covers that, so the extension needs no host
permissions.

## Flow

```text
Popup ── chrome.runtime.sendMessage(Command) ──▶ Background worker
  ▲                                                 │
  │                                                 ├─ executeScript(files: vendor/html2canvas.js)
  │                                                 ├─ executeScript(func: capturePage | showOverlay | …)
  │                                                 │
  └──── chrome.storage.onChanged ◀── storage ◀──────┘
```

1. The popup sends a `Command` (`src/shared/types.ts`) to the background worker.
2. The worker finds the active tab and injects code into it:
   - **capture**: injects `vendor/html2canvas.js`, then `capturePage()`, which renders the whole document
     from its top-left corner (whatever the scroll position, leaving out our own overlay) and returns a PNG
     data URL plus the page size in CSS pixels.
   - **overlay/show**: `showOverlay()` adds an `<img id="pic-and-go-overlay">` to `<html>`, absolutely
     positioned at `0,0`, at the captured CSS width, with `pointer-events: none` and the highest z-index.
   - **overlay/opacity**, **overlay/remove**, **clear**: update or remove that element.
3. The worker writes the results to storage. The popup does not wait for replies to render: it mirrors
   storage through `useExtensionState()`, so it shows the right state even if it was closed and reopened
   while a capture was running.

## Storage

| Area                     | Key          | Contents                                                                             |
| ------------------------ | ------------ | ------------------------------------------------------------------------------------ |
| `chrome.storage.local`   | `screenshot` | `Screenshot`: data URL, width, height, source URL, time                              |
| `chrome.storage.local`   | `opacity`    | Overlay opacity, 0–100                                                               |
| `chrome.storage.session` | `status`     | `Status`: `idle`, `capturing`, `captured`, `applying`, `applied`, `cleared`, `error` |

Full-page PNGs can be larger than the 10 MB `storage.local` quota, so the extension asks for
`unlimitedStorage`.

## Rules for page functions

Functions passed to `executeScript({ func })` are converted to a string and run in the page's isolated world.
Everything in `src/content/page.ts` must therefore:

- use no imports and no variables from outside the function. Pass values in through `args`;
- take and return only JSON-serialisable values (a returned promise is awaited).

The build keeps them intact, but a closure over a module variable would break at run time, not at build time.
