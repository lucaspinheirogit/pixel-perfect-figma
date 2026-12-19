# Changelog

## 1.2.0

### Changed

- Renamed from **Pic & Go** to **Pixel Perfect Overlay**, including the repository (`pixel-perfect-overlay`), the
  package, the manifest, the popup and the docs.
- Redesigned the popup:
  - two clear steps, **Reference** and **Compare**, with a thumbnail, page address, size and capture time;
  - a **Show overlay on this page** switch that reflects whether the overlay is on the current tab;
  - opacity presets;
  - status messages as a compact toast instead of large banners;
  - light and dark themes;
  - fits Chrome's 600px popup height.
- The meme pictures are now optional (**Fun mode**, off by default).
- New icon (`public/icon.svg`, rendered with `npm run icons`), replacing the camera emoji.
- Deleting the reference keeps your opacity and blend-mode settings.

### Added

- **Difference** blend mode: matching pixels turn black and mismatches light up.
- <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>O</kbd> keyboard shortcut to show or hide the overlay.
- The popup warns on pages Chrome doesn't let extensions run on, and disables capture there.
- The harness reopens the popup after each navigation, sizes it like Chrome does, and can simulate the shortcut.
- New screenshots: Normal and Difference modes, plus the popup when empty, comparing, in dark mode and in fun mode.
- `demo/landing/`: a fake product landing page in design and build versions with deliberate differences, using `oklch()` colours.
- `npm run harness`: runs the built extension in a normal tab with fake `chrome.*` APIs (`dev/`).
- Built asset URLs are now relative (`base: './'`), so `dist/` can be served from a sub-path.
- Screenshots in the README and `docs/development.md` (`docs/screenshots/`), a feature list, and notes on updating
  the screenshots.

### Fixed

- The landing demo's hero and pricing sections lost their side padding and touched the page edges.

## 1.1.0

### Changed

- Moved from Create React App (deprecated) to **Vite 8**. Upgraded to React 19, TypeScript 6 and Tailwind CSS 4,
  and switched from Yarn 1 to npm.
- The background worker is now TypeScript, bundled with the popup, and shares typed messages and storage helpers.
- Replaced the unmaintained `html2canvas` 1.4.1 (a 426 KB copy committed to the repo) with **html2canvas-pro**
  from npm. It renders modern CSS colours such as `oklch()`, which Tailwind 4 sites use and which made
  html2canvas throw.
- The popup mirrors extension storage, so it shows the right state after being closed and reopened.
- Added ESLint (flat config), Prettier scripts, and docs.

### Fixed

- Removed the hard-coded 5-second waits after taking, applying and clearing a screenshot.
- The popup no longer gets stuck on "Taking screenshot…" when a page cannot be scripted (`chrome://`, the Web
  Store, `file://`). It shows an error instead.
- Captures now cover the whole document from its top-left corner, and the overlay is drawn at the captured CSS
  width and anchored to `<html>`. Before, it was stretched to `width: 100%` of `<body>`, so it drifted when page
  widths or body margins differed.
- Taking a screenshot on a page that already showed the overlay captured the overlay too.
- Moving the opacity slider re-applied the overlay on pages where you had not applied it.
- Replaced the inject-and-retry timeout race used to load the capture script with awaited `executeScript` calls.
- Added `unlimitedStorage` so large full-page screenshots fit in storage.
- The popup's message listener was added on every mount and never removed.
- Removed the unused `lodash` dependency and the CRA web-app `manifest`/`robots.txt` leftovers.

### Added

- **Hide overlay** button, the source URL under the preview, and accessible status announcements.
