# Bookmarklet Toolbar

A small Manifest V3 extension for Chrome and Microsoft Edge. It adds a popup toolbar with individually iconised page tools.

## Included tools

- **Dark mode** — toggles an invert/hue-rotate dark-mode filter on the current page.
- **Copy URL** — copies the active tab's URL.
- **Page info** — copies the page title, URL and document dimensions.
- **Custom tools** — add your own JavaScript snippets and choose an emoji icon.

## Install in Chrome or Edge

1. Unzip `bookmarklet-toolbar.zip`.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Choose **Load unpacked**.
5. Select the unzipped `bookmarklet-toolbar` folder.
6. Pin **Bookmarklet Toolbar** from the browser's Extensions menu.

Click its toolbar icon to open the tools.

## Add a bookmarklet

1. Open the extension popup and click the gear.
2. Enter a name and an emoji.
3. Paste the JavaScript body into the JavaScript box.
4. Click **Add tool**.

You can paste either a normal JavaScript snippet or a bookmarklet beginning with `javascript:`. The extension strips the prefix.

## Notes and limitations

- This starter targets Chromium browsers (Chrome and Edge) using Manifest V3.
- Browser-internal pages such as `chrome://` and `edge://` are not accessible.
- Custom code runs in the active page's MAIN JavaScript world after you click its button. Page Content Security Policy or browser restrictions can still prevent some scripts from working.
- Only add scripts you trust. A custom tool can read or change the page you run it on.
- The dark-mode filter is intentionally simple; some sites may need per-site adjustments.
