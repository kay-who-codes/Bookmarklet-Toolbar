# Bookmarklet Toolbar

A small Manifest V3 extension for Chrome and Microsoft Edge. It adds a popup toolbar with individually iconised page tools.

## Included tools

The 36 built-in tools are grouped by category, and each button is tinted to match. Hover over a button to see its category.

### Reading (blue)

| Tool | What it does | To undo or exit |
|---|---|---|
| 🌙 Dark mode | Inverts the page colours | Click again |
| 📖 Reader Focus | Shows the article in a narrow, dark column in Arial | Esc or Close |
| ⏱️ Reading Time | Shows word count and reading time at 180 wpm | Click the card, or wait 5 seconds |
| 🛝 Auto Scroll | Scrolls the page, with a speed slider | Stop, Esc or click again |
| 🗣️ Read Aloud | Speaks the selected text | Click again |
| 🅰️ Font-Select | Changes the page's text to a chosen font | Reset to original, or reload |
| 📚 Define | Looks up the highlighted word on The Free Dictionary | |
| 🔀 Synonym | Looks up the highlighted word on OneLook Thesaurus | |
| 🌍 Translate | Translates the selection, or the page, from English to Greek, Latin or Spanish | Close the new tab |

### Media (purple)

| Tool | What it does | To undo or exit |
|---|---|---|
| ⏩ Vid Speed | Prompts for a playback speed for the first video on the page | Enter `1` for normal speed |
| 📺 Picture in Picture | Floats the largest video in its own window | Click again |
| 📸 Frame Grab | Saves the current video frame as a PNG | |
| 🎵 Frequency-Switch | Plays audio and video at 432Hz pitch (about 1.8% slower) | Click again |
| 💾 Image Downloader | Lists page images in the popup; click one to save it | |
| 🔊 Volume Boost | Slider from 100% to 500% | Set to 100%; Close hides the slider |

### Editing (amber)

| Tool | What it does | To undo or exit |
|---|---|---|
| 🔠 Invert Case | Swaps the case of selected text (also Ctrl+Shift+F1 after first use) | Run again on the selection |
| 🖍️ Highlighter | Highlights the selected text in yellow | Click with nothing selected, or reload |
| ✏️ Edit Page | Makes page text editable | Click again (edits remain until reload) |
| 🔲 Uncheck All | Unticks ticked checkboxes | |
| ✂️ Remove Element | Removes the element you click | Esc before clicking; reload to restore |
| 🖼️ Remove Images | Removes images you click | Click anything else to exit; reload to restore |
| 📌 Kill Sticky | Hides fixed overlays and unsticks sticky elements | Click again |
| 🌫️ Blur | Blurs inside or outside rectangles you draw | Clear all, then Done |
| ✍️ Draw | Draws over the page | Close |

### Utilities (green)

| Tool | What it does | To undo or exit |
|---|---|---|
| 📋 CopyBank | Shows saved text snippets to copy | Cancel, or click outside |
| 📄 Article to PDF | Opens a dark, clean copy of the article and the print dialog | Close the new tab |
| 🎨 Color Picker | Copies the hex code of a chosen colour | |
| 🔤 Font Finder | Shows the font, size, weight and colour of clicked text | Esc |
| 📱 QR Code | Shows a QR code for the page address | |
| 📝 Scratchpad | Notes saved in this browser | |

### Privacy (red)

| Tool | What it does | To undo or exit |
|---|---|---|
| 👁️ Show Passwords | Reveals password fields | Click again |
| 🔓 Allow Copy/Paste | Gets around most copy, paste and right-click blocks | Reload |
| 🧽 Clear Site Data | Clears cache and local storage for the current site, then reloads (click twice) | Cannot be undone |
| 🍪 Clear Cookies | Removes this site's cookies and reloads (click twice) | Cannot be undone |
| 🕵️ Tracker List | Lists outside domains the page loads files from | |
| 🧼 Form Clear | Empties form fields | Cannot be undone |

You can also add your own **custom tools**, which appear last in grey.

The popup closes automatically after Vid Speed, CopyBank, Remove Element, Remove Images, Picture in Picture, Edit Page, Reader Focus, Auto Scroll, Font Finder, Article to PDF, Volume Boost, Blur and Draw.

## Install in Chrome or Edge

1. Unzip `bookmarklet-toolbar.zip`.
2. Check that the folder contains the current `popup.js`, and that `qrcode.js` is beside it.
3. Check that `manifest.json` includes these permissions, keeping any others already there:

   ```json
   "permissions": ["activeTab", "scripting", "storage", "clipboardWrite", "downloads", "browsingData"]
   ```

4. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
5. Turn on **Developer mode**.
6. Choose **Load unpacked** and select the `bookmarklet-toolbar` folder.
7. Pin **Bookmarklet Toolbar** from the browser's Extensions menu.

After changing any files, click **Reload** on the extensions page and refresh the web page.

## Add a custom tool

1. Open the popup and click the gear.
2. Enter a name and an emoji.
3. Paste the JavaScript into the JavaScript box.
4. Click **Add tool**.

A leading `javascript:` is stripped. URL encoding is **not** decoded, so replace codes such as `%20` and `%27` with the real characters before pasting.

## Editing CopyBank

Snippets are stored in the `s` array inside `copyBank` in `popup.js`. Edit the list, then reload the extension. Do not share the file if your snippets are private.

## Notes and limitations

- Font-Select uses installed fonts, except Roboto, Open Sans, Lato and Atkinson Hyperlegible, which load from Google Fonts and may be blocked by some sites.
- Frequency-Switch does not affect audio generated through Web Audio.
- Category colours need a recent version of Chrome or Edge.
- Targets Chromium browsers (Chrome and Edge) using Manifest V3.
- Page tools do not run on browser-internal pages such as `chrome://` and `edge://`.
- Page tools generally do not reach content inside embedded frames.
- Custom code runs in the page's MAIN JavaScript world. A page's Content Security Policy can block it.
- Only add scripts you trust. A custom tool can read or change the page you run it on.
- Dark mode, Reader Focus and Allow Copy/Paste may not work well on every site.
- The popup is limited by the browser to 800 × 600 pixels and scrolls beyond that.

## Third-party code

`qrcode.js` is [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4 by Kazuhiko Arase, under the MIT licence.
