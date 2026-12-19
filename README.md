# 📸 Pic & Go

A Chrome extension for building **pixel-perfect** pages. Capture the page with the reference design, open the page
you are building, and lay the screenshot over it as a semi-transparent, click-through overlay. Every misaligned pixel
shows.

![The design captured from one page and laid over its implementation at 50% opacity. The headline, paragraph, buttons and illustration all show a second, offset copy where the build drifts from the design.](docs/screenshots/overlay.jpg)

<table>
  <tr>
    <td><img src="docs/screenshots/popup.jpg" width="320" alt="The popup with Take screenshot and Apply screenshot buttons, an opacity slider at 50%, Hide overlay and Clear buttons, and a preview of the captured page."></td>
    <td><img src="docs/screenshots/popup-applied.jpg" width="320" alt="The popup right after applying, with a green 'Screenshot applied!' banner and a celebratory toast meme."></td>
  </tr>
  <tr>
    <td align="center">The popup</td>
    <td align="center">Right after <b>Apply screenshot</b></td>
  </tr>
</table>

## Features

- **Full-page capture**: the whole document, not just the visible part, whatever the scroll position.
- **Click-through overlay** anchored to the top of the page, so it scrolls with the content and never blocks clicks.
- **Opacity slider** that updates the overlay live.
- **Reusable capture**: the screenshot is kept until you clear it, so you can apply it to any page or tab.
- **Modern CSS**: renders `oklch()` and other recent colour functions (via
  [html2canvas-pro](https://github.com/yorickshan/html2canvas-pro)).
- **No host permissions**: code runs on a page only when you click a button (`activeTab`).

## Install (from source)

Requires Node.js 20.19+ and Chrome 116+.

```bash
npm install
npm run build
```

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick the `dist/` folder.
3. Pin **Pic & Go** to the toolbar.

## Use

1. Open the reference page (a design export, a Figma prototype in the browser, the live site…).
2. Open the popup and click **Take screenshot**.
3. Go to the page you are building and click **Apply screenshot**.
4. Drag the **Opacity** slider to compare.
5. **Hide overlay** removes it from the current page. **Clear** deletes the stored screenshot.

## Try it

`demo/landing/` holds a fictional product site in two versions. `design.html` is the reference. `build.html` has
deliberate drift: a smaller headline, a taller nav, tighter spacing and a different accent colour.

```bash
npm run demo
```

Open <http://localhost:5500/landing/design.html>, take a screenshot, then open
<http://localhost:5500/landing/build.html> and apply it. The simpler `right-page.html` / `wrong-page.html` pair
is there too.

**Without installing the extension**, run `npm run harness` and open <http://localhost:5502/dev/harness.html>. It
runs the built popup and background worker in a normal tab with fake Chrome APIs. See
[docs/development.md](docs/development.md#testing-without-installing-the-extension).

## Limitations

- Chrome blocks extensions on `chrome://` pages, the Chrome Web Store and other extensions' pages. The popup shows
  an error there.
- On `file://` pages, turn on **Allow access to file URLs** for the extension, or serve the files over http.
- The capture re-renders the DOM rather than copying pixels, so some content may not appear: cross-origin images
  served without CORS, `<iframe>` content and some CSS filters.

## Develop

```bash
npm run dev        # rebuild dist/ on every change, then click ↻ on the extension card
npm run harness    # build and open the fake-Chrome test page
npm run typecheck
npm run lint
npm run format
```

- [docs/development.md](docs/development.md): setup, testing, debugging, scripts, project layout, releasing.
- [docs/architecture.md](docs/architecture.md): how the popup, background worker and injected code fit together.
- [CHANGELOG.md](CHANGELOG.md)
