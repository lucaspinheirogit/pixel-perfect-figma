# 📸 Pic & Go

A Chrome extension for building **pixel-perfect** pages. Capture the page with the reference design, open
the page you are building, and lay the screenshot over it as a semi-transparent, click-through overlay.
Every misaligned pixel shows.

![The design overlaid at 50% on the demo page: the green box lines up, the red and blue ones are off](docs/overlay-example.jpg)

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
2. Open the popup and click **Take screenshot**. The whole page is captured, not just the visible part.
3. Go to the page you are building and click **Apply screenshot**.
4. Drag the **Opacity** slider to compare. The overlay never blocks clicks.
5. **Hide overlay** removes it from the current page. **Clear** deletes the stored screenshot.

The screenshot is kept until you clear it, so you can apply it to as many pages or tabs as you like.

### Try it with the demo pages

`demo/landing/` holds a fake product site in two versions: `design.html` (the reference) and `build.html` (the implementation).

```bash
npm run demo
```

Then open <http://localhost:5500/landing/design.html>, take a screenshot, open
<http://localhost:5500/landing/build.html> and apply it. The build page has deliberate differences (headline
size, nav height, spacing, accent colour). The simpler `right-page.html` and `wrong-page.html` pair is there too.

To try the popup without installing the extension, run `npm run harness`. See
[docs/development.md](docs/development.md#testing-without-installing-the-extension).

### Limitations

- Chrome blocks extensions on `chrome://` pages, the Chrome Web Store and other extensions' pages.
- On `file://` pages, turn on **Allow access to file URLs** for the extension, or serve the files over http.
- The capture is drawn by [html2canvas-pro](https://github.com/yorickshan/html2canvas-pro): it re-renders the DOM
  rather than taking a pixel copy, so some effects (cross-origin images without CORS, `<iframe>` content, some
  filters) may not appear.

## Develop

```bash
npm run dev        # rebuild dist/ on every change, then click ↻ on the extension card
npm run typecheck
npm run lint
npm run format
```

More in [docs/development.md](docs/development.md). How the pieces fit together is in
[docs/architecture.md](docs/architecture.md).
