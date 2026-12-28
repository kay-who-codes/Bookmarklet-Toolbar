// Each `run` function is injected into the active page, so it must be self-contained.
const PAGE_TOOLS = {
  vidSpeed: () => {
    let v = document.querySelector('video');
    if (!v) return;
    // Delayed so the popup can close before the prompt opens.
    setTimeout(() => {
      let s = prompt('Set YouTube speed (2.5, 3, 3.5, 4):', v.playbackRate);
      if (s) v.playbackRate = +s;
    }, 150);
  },

  uncheckAll: () => {
    document.querySelectorAll('input[type="checkbox"]').forEach(c => {
      if (c.checked) {
        c.click();
      } else {
        c.checked = false;
        c.dispatchEvent(new Event('input', { bubbles: true }));
        c.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  },

  copyBank: () => {
    var s = ["(styling omitted from this message for brevity. DO NOT introduce any styling.)"];
    var o = document.createElement('div');
    o.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:2147483647;display:flex;align-items:center;justify-content:center;font-family:sans-serif;';
    var b = document.createElement('div');
    b.style.cssText = 'background:#fff;border-radius:12px;padding:20px 24px;max-width:480px;width:90%;max-height:80vh;overflow-y:auto;box-shadow:0 8px 40px rgba(0,0,0,0.2);';
    b.innerHTML = '<p style="margin:0 0 14px;font-size:15px;font-weight:600;color:#111;">Copy a snippet</p>';
    s.forEach(function (t) {
      var btn = document.createElement('button');
      btn.textContent = t;
      btn.style.cssText = 'display:block;width:100%;text-align:left;padding:10px 14px;margin-bottom:8px;border:1px solid #e0e0e0;border-radius:8px;background:#f9f9f9;font-size:13px;cursor:pointer;color:#222;';
      btn.onmouseover = function () { this.style.background = '#eef2ff'; this.style.borderColor = '#6366f1'; };
      btn.onmouseout = function () { this.style.background = '#f9f9f9'; this.style.borderColor = '#e0e0e0'; };
      btn.onclick = function () {
        navigator.clipboard.writeText(t).then(function () {
          btn.textContent = '✓ Copied!';
          btn.style.background = '#f0fdf4';
          btn.style.borderColor = '#22c55e';
          btn.style.color = '#15803d';
          setTimeout(function () { o.remove(); }, 600);
        });
      };
      b.appendChild(btn);
    });
    var cl = document.createElement('button');
    cl.textContent = 'Cancel';
    cl.style.cssText = 'display:block;width:100%;padding:9px;border:none;background:none;color:#888;font-size:13px;cursor:pointer;margin-top:4px;border-radius:8px;';
    cl.onclick = function () { o.remove(); };
    b.appendChild(cl);
    o.appendChild(b);
    o.onclick = function (e) { if (e.target === o) o.remove(); };
    document.body.appendChild(o);
  },

  invertCase: () => {
    const flip = text => Array.from(text, ch =>
      ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()).join('');

    const invert = () => {
      let el = document.activeElement;
      while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;

      // Text boxes keep their own selection, separate from window.getSelection().
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') &&
          typeof el.selectionStart === 'number' && el.selectionStart !== el.selectionEnd) {
        const start = el.selectionStart, end = el.selectionEnd;
        el.setRangeText(flip(el.value.slice(start, end)), start, end, 'select');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      }

      const selection = window.getSelection();
      if (!selection.rangeCount || selection.isCollapsed) return false;

      // Rich text editors: insert as typed text so the editor registers it.
      if (el && el.isContentEditable) {
        return document.execCommand('insertText', false, flip(selection.toString()));
      }

      // Normal page text: change each text node in place to keep the formatting.
      const range = selection.getRangeAt(0);
      const root = range.commonAncestorContainer;
      const nodes = [];
      if (root.nodeType === Node.TEXT_NODE) {
        nodes.push(root);
      } else {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          if (range.intersectsNode(walker.currentNode)) nodes.push(walker.currentNode);
        }
      }
      const { startContainer, startOffset, endContainer, endOffset } = range;
      for (const node of nodes) {
        const from = node === startContainer ? startOffset : 0;
        const to = node === endContainer ? endOffset : node.length;
        node.replaceData(from, to - from, flip(node.data.slice(from, to)));
      }
      const restored = document.createRange();
      restored.setStart(startContainer, startOffset);
      restored.setEnd(endContainer, endOffset);
      selection.removeAllRanges();
      selection.addRange(restored);
      return true;
    };

    // Keep the Ctrl+Shift+F1 shortcut, installed once per page.
    if (!window.__invertCaseShortcut) {
      window.__invertCaseShortcut = true;
      document.addEventListener('keydown', e => {
        if (e.ctrlKey && e.shiftKey && e.key === 'F1') {
          e.preventDefault();
          invert();
        }
      });
    }
    return invert();
  },

  elementRemover: () => {
    if (document.getElementById('__el_remover_active')) return;
    var banner = document.createElement('div');
    banner.id = '__el_remover_active';
    banner.style.cssText = 'position:fixed;top:0;left:0;width:100%;z-index:2147483647;background:#b91c1c;color:#fff;font:13px/1 sans-serif;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;box-sizing:border-box;';
    banner.innerHTML = '<span>Pick mode — hover an element and click to remove it</span><button id="__el_remover_exit" style="background:rgba(255,255,255,0.2);border:none;color:#fff;font-size:12px;padding:4px 10px;border-radius:4px;cursor:pointer;">Exit (Esc)</button>';
    document.body.appendChild(banner);
    var last = null;
    var outline = '3px solid #ef4444';
    function over(e) {
      e.stopPropagation();
      if (last && last !== banner) last.style.outline = '';
      last = e.target;
      if (last !== banner && !banner.contains(last)) last.style.outline = outline;
    }
    function out() {
      if (last && last !== banner) last.style.outline = '';
    }
    function click(e) {
      e.preventDefault();
      e.stopPropagation();
      var t = e.target;
      if (t.id === '__el_remover_exit') return exit();
      if (t === banner || banner.contains(t)) return;
      t.style.outline = '';
      t.remove();
      exit();
    }
    function exit() {
      document.removeEventListener('mouseover', over, true);
      document.removeEventListener('mouseout', out, true);
      document.removeEventListener('click', click, true);
      document.removeEventListener('keydown', esc, true);
      if (last && last.style) last.style.outline = '';
      banner.remove();
    }
    function esc(e) {
      if (e.key === 'Escape') exit();
    }
    document.addEventListener('mouseover', over, true);
    document.addEventListener('mouseout', out, true);
    document.addEventListener('click', click, true);
    document.addEventListener('keydown', esc, true);
  },

  readingTime: () => {
    var b = document.body, t = b ? b.innerText : '';
    var w = t.trim().split(/\s+/).filter(function (x) { return x.length > 0; }).length;
    var m = w / 180;
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;top:16px;right:16px;z-index:2147483647;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;display:flex;align-items:center;gap:14px;font-family:sans-serif;box-shadow:0 4px 24px rgba(0,0,0,0.10);';
    var ic = document.createElement('div');
    ic.style.cssText = 'width:36px;height:36px;border-radius:50%;background:#E6F1FB;display:flex;align-items:center;justify-content:center;flex-shrink:0;';
    ic.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#185FA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
    var tx = document.createElement('div');
    var mins = Math.floor(m);
    var secs = Math.round((m - mins) * 60);
    var tstr = m < 1 ? (secs + ' sec read') : (mins + ' min' + (secs > 0 ? ' ' + secs + 's' : '') + ' read');
    tx.innerHTML = '<p style="margin:0 0 2px;font-size:15px;font-weight:600;color:#111;">' + tstr + '</p><p style="margin:0;font-size:13px;color:#666;">' + w.toLocaleString() + ' words \u00b7 180 wpm</p>';
    d.appendChild(ic);
    d.appendChild(tx);
    document.body.appendChild(d);
    setTimeout(function () {
      d.style.transition = 'opacity 0.4s';
      d.style.opacity = '0';
      setTimeout(function () { d.remove(); }, 400);
    }, 5000);
    d.addEventListener('click', function () { d.remove(); });
  },

  showPasswords: () => {
    const mark = 'data-toolbar-password';
    const shown = document.querySelectorAll('input[' + mark + ']');
    if (shown.length) {
      shown.forEach(i => { i.type = 'password'; i.removeAttribute(mark); });
      return { message: 'Passwords hidden.' };
    }
    const fields = document.querySelectorAll('input[type="password"]');
    fields.forEach(i => { i.type = 'text'; i.setAttribute(mark, ''); });
    return { message: fields.length ? 'Passwords shown.' : 'No password fields found.' };
  },

  allowCopyPaste: () => {
    if (!window.__allowCopyPaste) {
      window.__allowCopyPaste = true;
      // Stop these events before the page's blocking handlers see them.
      ['copy', 'cut', 'paste', 'contextmenu', 'selectstart', 'dragstart'].forEach(type =>
        window.addEventListener(type, e => e.stopImmediatePropagation(), true));
      const style = document.createElement('style');
      style.textContent = '* { user-select: text !important; -webkit-user-select: text !important; }';
      document.documentElement.appendChild(style);
    }
    return { message: 'Copy and paste allowed until you reload.' };
  },

  pictureInPicture: async () => {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
      return { message: 'Picture in Picture closed.' };
    }
    // Pick the largest loaded video, so tiny ad or preview players are skipped.
    const video = Array.from(document.querySelectorAll('video'))
      .filter(v => v.readyState > 0)
      .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (!video) return { error: 'No playing video found.' };
    try {
      video.removeAttribute('disablepictureinpicture');
      await video.requestPictureInPicture();
      return { message: 'Picture in Picture opened.' };
    } catch (e) {
      return { error: 'Picture in Picture failed: ' + e.message };
    }
  },

  editPage: () => {
    const on = document.designMode !== 'on';
    document.designMode = on ? 'on' : 'off';
    return { message: on ? 'Page is editable.' : 'Editing off.' };
  },

  killSticky: () => {
    // A second click puts everything back.
    if (window.__stickyRestore) {
      window.__stickyRestore.forEach(undo => undo());
      window.__stickyRestore = null;
      return { message: 'Overlays restored.' };
    }
    const undo = [];
    const set = (el, prop, value) => {
      const old = el.style.getPropertyValue(prop);
      const priority = el.style.getPropertyPriority(prop);
      el.style.setProperty(prop, value, 'important');
      undo.push(() => el.style.setProperty(prop, old, priority));
    };
    document.querySelectorAll('body *').forEach(el => {
      const position = getComputedStyle(el).position;
      if (position === 'fixed') set(el, 'display', 'none');
      // Sticky elements are often real content, so unstick rather than hide.
      else if (position === 'sticky') set(el, 'position', 'static');
    });
    // Cookie popups often lock scrolling as well.
    [document.documentElement, document.body].forEach(el => {
      if (getComputedStyle(el).overflowY === 'hidden') set(el, 'overflow', 'auto');
    });
    window.__stickyRestore = undo;
    return { message: 'Sticky elements cleared. Click again to restore.' };
  },

  readerFocus: () => {
    const open = document.getElementById('__reader_focus');
    if (open) { open.remove(); return { message: 'Reader closed.' }; }
    // Score containers by the amount of paragraph text they hold directly.
    const scores = new Map();
    document.querySelectorAll('p').forEach(p => {
      scores.set(p.parentElement, (scores.get(p.parentElement) || 0) + p.innerText.length);
    });
    const best = [...scores].sort((a, b) => b[1] - a[1])[0];
    const source = document.querySelector('article') || (best && best[0]);
    if (!source) return { error: 'No article found on this page.' };

    const box = document.createElement('div');
    box.id = '__reader_focus';
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#faf9f6;';
    const column = document.createElement('div');
    column.style.cssText = 'max-width:680px;margin:0 auto;padding:40px 24px;font:19px/1.7 Georgia,serif;color:#222;';
    const close = document.createElement('button');
    close.textContent = 'Close (Esc)';
    const title = document.createElement('h1');
    title.textContent = document.title;
    title.style.cssText = 'color:#111;font-size:30px;line-height:1.3;';
    column.append(close, title);
    source.querySelectorAll('h2,h3,p,li,blockquote,pre,img').forEach(node => {
      if (node.closest('nav,aside,footer') || node.parentElement.closest('li,blockquote,pre')) return;
      if (node.tagName === 'IMG' && node.naturalWidth < 200) return;
      let copy;
      if (node.tagName === 'IMG') {
        copy = document.createElement('img');
        copy.src = node.currentSrc || node.src;
        copy.style.cssText = 'max-width:100%;height:auto;';
      } else {
        copy = document.createElement(node.tagName === 'LI' ? 'p' : node.tagName);
        copy.textContent = (node.tagName === 'LI' ? '• ' : '') + node.innerText;
        copy.style.cssText = 'color:#222;' + (node.tagName === 'PRE' ? 'white-space:pre-wrap;' : '');
      }
      column.appendChild(copy);
    });
    const exit = () => { box.remove(); document.removeEventListener('keydown', esc, true); };
    const esc = e => { if (e.key === 'Escape') exit(); };
    close.onclick = exit;
    document.addEventListener('keydown', esc, true);
    box.appendChild(column);
    document.body.appendChild(box);
    return { message: 'Reader opened.' };
  },

  autoScroll: () => {
    if (window.__autoScroll) {
      clearInterval(window.__autoScroll);
      window.__autoScroll = null;
      return { message: 'Auto scroll stopped.' };
    }
    window.__autoScroll = setInterval(() => window.scrollBy({ top: 1, behavior: 'instant' }), 30);
    return { message: 'Auto scroll started.' };
  },

  fontFinder: () => {
    if (window.__fontFinder) return { message: 'Font Finder is already on.' };
    window.__fontFinder = true;
    const tip = document.createElement('div');
    tip.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:2147483647;background:#111;color:#fff;font:13px/1.6 sans-serif;padding:10px 14px;border-radius:8px;white-space:pre;';
    tip.textContent = 'Click any text. Esc to exit.';
    document.body.appendChild(tip);
    const click = e => {
      e.preventDefault();
      e.stopPropagation();
      const c = getComputedStyle(e.target);
      tip.textContent = 'Font: ' + c.fontFamily + '\nSize: ' + c.fontSize + '  Weight: ' + c.fontWeight + '\nColour: ' + c.color + '\nEsc to exit';
    };
    const esc = e => {
      if (e.key !== 'Escape') return;
      document.removeEventListener('click', click, true);
      document.removeEventListener('keydown', esc, true);
      tip.remove();
      window.__fontFinder = false;
    };
    document.addEventListener('click', click, true);
    document.addEventListener('keydown', esc, true);
    return { message: 'Font Finder on.' };
  },

  imageRemover: () => {
    document.body.style.cursor = 'crosshair';
    document.querySelectorAll('img').forEach(img => {
      img.style.outline = '3px solid red';
      img.style.cursor = 'pointer';
      img.onclick = function (e) { e.stopPropagation(); this.remove(); };
    });
    document.onclick = function (e) {
      if (e.target.tagName !== 'IMG') {
        document.body.style.cursor = '';
        document.querySelectorAll('img').forEach(img => {
          img.style.outline = '';
          img.style.cursor = '';
          img.onclick = null;
        });
        document.onclick = null;
        alert('Image deletion mode exited.');
      }
    };
  }
};

const DEFAULT_TOOLS = [
  { id: "dark-mode", name: "Dark mode", icon: "🌙", builtin: "darkMode" },
  { id: "vid-speed", name: "Vid Speed", icon: "⏩", run: PAGE_TOOLS.vidSpeed },
  { id: "uncheck-all", name: "Uncheck All", icon: "🔲", run: PAGE_TOOLS.uncheckAll },
  { id: "copy-bank", name: "CopyBank", icon: "📋", run: PAGE_TOOLS.copyBank },
  { id: "invert-case", name: "Invert Case", icon: "🔠", run: PAGE_TOOLS.invertCase },
  { id: "element-remover", name: "Remove Element", icon: "✂️", run: PAGE_TOOLS.elementRemover },
  { id: "color-picker", name: "Color Picker", icon: "🎨", builtin: "colorPicker" },
  { id: "reading-time", name: "Reading Time", icon: "⏱️", run: PAGE_TOOLS.readingTime },
  { id: "image-remover", name: "Remove Images", icon: "🖼️", run: PAGE_TOOLS.imageRemover },
  { id: "show-passwords", name: "Show Passwords", icon: "👁️", run: PAGE_TOOLS.showPasswords },
  { id: "allow-copy-paste", name: "Allow Copy/Paste", icon: "🔓", run: PAGE_TOOLS.allowCopyPaste },
  { id: "picture-in-picture", name: "Picture in Picture", icon: "📺", run: PAGE_TOOLS.pictureInPicture },
  { id: "edit-page", name: "Edit Page", icon: "✏️", run: PAGE_TOOLS.editPage },
  { id: "kill-sticky", name: "Kill Sticky", icon: "📌", run: PAGE_TOOLS.killSticky },
  { id: "reader-focus", name: "Reader Focus", icon: "📖", run: PAGE_TOOLS.readerFocus },
  { id: "auto-scroll", name: "Auto Scroll", icon: "🛝", run: PAGE_TOOLS.autoScroll },
  { id: "image-downloader", name: "Image Downloader", icon: "💾", builtin: "images" },
  { id: "font-finder", name: "Font Finder", icon: "🔤", run: PAGE_TOOLS.fontFinder },
  { id: "qr-code", name: "QR Code", icon: "📱", builtin: "qrCode" },
  { id: "scratchpad", name: "Scratchpad", icon: "📝", builtin: "scratchpad" }
];

// Tools that need the page to have focus once they start.
const CLOSE_AFTER = new Set(["vid-speed", "copy-bank", "element-remover", "image-remover", "picture-in-picture", "edit-page",
  "reader-focus", "auto-scroll", "font-finder"]);

const $ = (id) => document.getElementById(id);
const status = $("status");
let customTools = [];

function setStatus(message, kind = "") {
  status.textContent = message;
  status.className = `status ${kind}`;
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error("No active tab found.");
  if (!/^https?:/i.test(tab.url || "")) {
    throw new Error("This tool cannot run on browser-internal pages. Open a normal website first.");
  }
  return tab;
}

// Runs in the popup, because a colour dialog needs a direct user click.
function pickColor() {
  const c = document.createElement("input");
  c.type = "color";
  c.onchange = async () => {
    const value = c.value.toUpperCase();
    await navigator.clipboard.writeText(value);
    setStatus(`Copied ${value}.`, "success");
  };
  c.click();
}

// A panel under the tool grid, created here so popup.html needs no changes.
function openPanel() {
  let panel = $("toolPanel");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "toolPanel";
    panel.style.cssText = "margin:10px 0;max-height:300px;overflow-y:auto;";
    $("toolGrid").after(panel);
  }
  panel.replaceChildren();
  return panel;
}

async function showScratchpad() {
  const { scratchpad = "" } = await chrome.storage.local.get("scratchpad");
  const area = document.createElement("textarea");
  area.value = scratchpad;
  area.placeholder = "Notes save as you type";
  area.style.cssText = "width:100%;height:140px;box-sizing:border-box;";
  area.addEventListener("input", () => chrome.storage.local.set({ scratchpad: area.value }));
  openPanel().appendChild(area);
  area.focus();
}

async function showQrCode(tab) {
  if (!window.qrcode) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "qrcode.js";
      script.onload = resolve;
      script.onerror = () => reject(new Error("qrcode.js is missing from the extension folder."));
      document.head.appendChild(script);
    });
  }
  const qr = window.qrcode(0, "M");
  qr.addData(encodeURI(decodeURI(tab.url)));
  qr.make();
  const img = document.createElement("img");
  img.src = qr.createDataURL(4, 16);
  img.alt = "QR code for this page";
  img.style.cssText = "display:block;max-width:100%;margin:0 auto;";
  openPanel().appendChild(img);
}

async function showImages(tab) {
  const [outcome] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => [...new Set(Array.from(document.images, i => i.currentSrc || i.src))]
      .filter(src => /^(https?:|data:image)/.test(src))
  });
  const sources = outcome?.result || [];
  if (!sources.length) throw new Error("No images found.");
  const grid = document.createElement("div");
  grid.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:6px;";
  for (const src of sources) {
    const button = document.createElement("button");
    button.type = "button";
    button.title = "Save image";
    button.style.cssText = "padding:2px;cursor:pointer;";
    const img = document.createElement("img");
    img.src = src;
    img.loading = "lazy";
    img.style.cssText = "width:100%;height:80px;object-fit:contain;";
    button.appendChild(img);
    button.addEventListener("click", async () => {
      try {
        await chrome.downloads.download({ url: src });
        setStatus("Download started.", "success");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
    grid.appendChild(button);
  }
  openPanel().appendChild(grid);
  return `${sources.length} images found. Click one to save it.`;
}

async function runBuiltin(tool, tab) {
  if (tool.builtin === "qrCode") {
    await showQrCode(tab);
    return "Scan the code with your phone.";
  }
  if (tool.builtin === "images") return showImages(tab);

  if (tool.builtin === "darkMode") {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const id = "__bookmarklet_toolbar_dark_mode__";
        const existing = document.getElementById(id);
        if (existing) {
          existing.remove();
          return;
        }
        const style = document.createElement("style");
        style.id = id;
        style.textContent = `
          html {
            filter: invert(1) hue-rotate(180deg) !important;
            background: #fff !important;
          }
          img, video, iframe, picture, canvas, svg {
            filter: invert(1) hue-rotate(180deg) !important;
          }
        `;
        (document.head || document.documentElement).appendChild(style);
      }
    });
    // Determine state after toggling.
    const check = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => Boolean(document.getElementById("__bookmarklet_toolbar_dark_mode__"))
    });
    return check?.[0]?.result ? "Dark mode enabled." : "Dark mode disabled.";
  }

  throw new Error("Unknown built-in tool.");
}

async function runCustom(tool, tab) {
  // MAIN world lets custom scripts access the page's own JavaScript globals.
  // The code is user-supplied and is only run after the user clicks its tool.
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    world: "MAIN",
    func: (source) => {
      // Support pasted bookmarklet bodies as well as full javascript: URLs.
      const cleaned = source.trim().replace(/^javascript:/i, "");
      (new Function(cleaned))();
    },
    args: [tool.code]
  });
  return `${tool.name} executed.`;
}

async function runPageTool(tool, tab) {
  const [outcome] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: tool.run
  });
  if (tool.id === "invert-case" && !outcome?.result) {
    return "Select some text, then click Invert Case again.";
  }
  if (outcome?.result?.error) throw new Error(outcome.result.error);
  return outcome?.result?.message || `${tool.name} executed.`;
}

function renderTools() {
  const grid = $("toolGrid");
  grid.replaceChildren();
  const allTools = [...DEFAULT_TOOLS, ...customTools];
  for (const tool of allTools) {
    const button = document.createElement("button");
    button.className = "tool";
    button.type = "button";
    button.innerHTML = `<span class="tool-icon"></span><span class="tool-name"></span>`;
    button.querySelector(".tool-icon").textContent = tool.icon || "✨";
    button.querySelector(".tool-name").textContent = tool.name;
    button.addEventListener("click", async () => {
      if (tool.builtin === "colorPicker") {
        pickColor(); // must run before any await
        return;
      }
      if (tool.builtin === "scratchpad") {
        await showScratchpad();
        return;
      }
      for (const b of grid.querySelectorAll("button")) b.disabled = true;
      setStatus(`Running ${tool.name}…`);
      try {
        const tab = await getActiveTab();
        let message;
        if (tool.builtin) message = await runBuiltin(tool, tab);
        else if (tool.run) message = await runPageTool(tool, tab);
        else message = await runCustom(tool, tab);
        setStatus(message, "success");
        if (CLOSE_AFTER.has(tool.id)) window.close();
      } catch (error) {
        setStatus(error?.message || "Something went wrong.", "error");
      } finally {
        for (const b of grid.querySelectorAll("button")) b.disabled = false;
      }
    });
    grid.appendChild(button);
  }
}

function renderCustomList() {
  const list = $("customList");
  list.replaceChildren();
  if (!customTools.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No custom tools yet.";
    list.appendChild(empty);
    return;
  }
  for (const tool of customTools) {
    const row = document.createElement("div");
    row.className = "custom-row";
    const label = document.createElement("span");
    label.textContent = `${tool.icon || "✨"}  ${tool.name}`;
    const del = document.createElement("button");
    del.className = "delete";
    del.type = "button";
    del.title = `Delete ${tool.name}`;
    del.textContent = "×";
    del.addEventListener("click", async () => {
      customTools = customTools.filter(item => item.id !== tool.id);
      await chrome.storage.local.set({ customTools });
      renderCustomList();
      renderTools();
      setStatus(`Deleted ${tool.name}.`);
    });
    row.append(label, del);
    list.appendChild(row);
  }
}

$("settingsToggle").addEventListener("click", () => $("manager").classList.toggle("hidden"));
$("closeManager").addEventListener("click", () => $("manager").classList.add("hidden"));

$("addTool").addEventListener("click", async () => {
  const name = $("toolName").value.trim();
  const icon = $("toolIcon").value.trim() || "✨";
  const code = $("toolCode").value.trim();
  if (!name || !code) {
    setStatus("Enter a name and JavaScript code first.", "error");
    return;
  }
  if (/^javascript:\s*$/i.test(code)) {
    setStatus("Paste JavaScript after the javascript: prefix.", "error");
    return;
  }
  const tool = {
    id: crypto.randomUUID(),
    name,
    icon,
    code: code.replace(/^javascript:/i, "").trim()
  };
  customTools.push(tool);
  await chrome.storage.local.set({ customTools });
  $("toolName").value = "";
  $("toolIcon").value = "✨";
  $("toolCode").value = "";
  renderCustomList();
  renderTools();
  setStatus(`Added ${name}.`, "success");
});

(async function init() {
  const stored = await chrome.storage.local.get("customTools");
  customTools = Array.isArray(stored.customTools) ? stored.customTools : [];
  renderTools();
  renderCustomList();
})();