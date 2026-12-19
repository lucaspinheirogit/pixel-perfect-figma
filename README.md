<h1><img src="public/icon.svg" width="36" height="36" alt="" align="top"> Pixel Perfect Overlay</h1>

A Chrome extension for building pixel-perfect pages. Capture the page with the reference design, open the page you
are building, and lay the capture over it. Fade it in and out with the opacity slider, or switch to **Difference**
mode, where matching pixels turn black and every mismatch lights up.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/overlay.jpg" alt="Normal mode: the design laid over the build at 50% opacity. The headline, paragraph, buttons and illustration each show an offset second copy where the build drifts from the design."></td>
    <td width="50%"><img src="docs/screenshots/difference.jpg" alt="Difference mode at 100%: the page turns mostly black where it matches the design, while the shifted headline, buttons, illustration and section backgrounds glow in bright colours."></td>
  </tr>
  <tr>
    <td align="center"><b>Normal</b> at 50%: see both layers</td>
    <td align="center"><b>Difference</b> at 100%: only the drift lights up</td>
  </tr>
</table>

## Features

- **Full-page capture** of the whole document, not just what's on screen, whatever the scroll position.
- **Click-through overlay** anchored to the top of the page. It scrolls with the content and never blocks clicks.
- **Opacity** slider with 25 / 50 / 75 / 100 presets, applied live.
- **Difference blend mode** to spot 1px shifts, colour changes and spacing drift at a glance.
- **Keyboard shortcut**: <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> shows or hides the overlay without opening the
  popup. Change it at `chrome://extensions/shortcuts`.
- **Reusable reference**: kept until you delete it, so you can apply it to any page or tab.
- **Modern CSS**: renders `oklch()` and other recent colour functions, through
  [html2canvas-pro](https://github.com/yorickshan/html2canvas-pro).
- **Light and dark** popup, following your system theme.
- **No host permissions**: code runs on a page only when you use the extension (`activeTab`).
- **Fun mode** (off by default) adds the original meme reactions to status messages.

<table>
  <tr>
    <td><img src="docs/screenshots/popup-empty.jpg" width="240" alt="The popup before any capture: an empty Reference card with a Capture this page button, and a greyed-out Compare card."></td>
    <td><img src="docs/screenshots/popup.jpg" width="240" alt="The popup with a captured reference: thumbnail, page address, size and capture time, Recapture and Delete buttons, the Show overlay switch turned on, opacity at 50% and Normal blend mode."></td>
    <td><img src="docs/screenshots/popup-dark.jpg" width="240" alt="The same popup in dark mode, with opacity at 100% and Difference blend mode selected."></td>
    <td><img src="docs/screenshots/popup-fun.jpg" width="240" alt="Fun mode: an 'Overlay applied' status message with a meme of a man raising a glass in a toast."></td>
  </tr>
  <tr>
    <td align="center">First run</td>
    <td align="center">Comparing</td>
    <td align="center">Dark mode</td>
    <td align="center">Fun mode</td>
  </tr>
</table>

## Install (from source)

Requires Node.js 20.19+ and Chrome 116+.

```bash
npm install
npm run build
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick the `dist/` folder.
3. Pin **Pixel Perfect Overlay** to the toolbar.

## Use

1. **Reference**: open the design page (an HTML export, a prototype, the live site…), open the popup and click
   **Capture this page**.
2. **Compare**: go to the page you are building, open the popup and turn on **Show overlay on this page**.
3. Adjust the **Opacity**, or switch the **Blend mode** to **Difference**.
4. Press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> to flick the overlay on and off while you fix things.

**Recapture this page** replaces the reference. The trash button deletes it.

## Try it

`demo/landing/` holds a fictional product site in two versions. `design.html` is the reference. `build.html` has
deliberate drift: a smaller headline, a taller nav, tighter spacing and a different accent colour.

```bash
npm run demo
```

Open <http://localhost:5500/landing/design.html> and capture it. Then open
<http://localhost:5500/landing/build.html> and show the overlay.

**Without installing the extension**, run `npm run harness` and open <http://localhost:5502/dev/harness.html>. It
runs the built popup and background worker in a normal tab with fake Chrome APIs. See
[docs/development.md](docs/development.md#testing-without-installing-the-extension).

## Limitations

- Chrome blocks extensions on `chrome://` pages, the Chrome Web Store and other extensions' pages. The popup says so
  and disables capture there.
- On `file://` pages, turn on **Allow access to file URLs** for the extension, or serve the files over http.
- The capture re-renders the DOM rather than copying pixels, so some content may not appear: cross-origin images
  served without CORS, `<iframe>` content and some CSS filters.
- The overlay is removed when the page reloads or navigates. Show it again from the popup or with the shortcut.

## Develop

```bash
npm run dev        # rebuild dist/ on every change, then click ↻ on the extension card
npm run harness    # build and open the fake-Chrome test page
npm run typecheck
npm run lint
npm run format
```

- [docs/development.md](docs/development.md): setup, testing, debugging, scripts, project layout, screenshots,
  releasing.
- [docs/architecture.md](docs/architecture.md): how the popup, background worker and injected code fit together.
- [CHANGELOG.md](CHANGELOG.md)
