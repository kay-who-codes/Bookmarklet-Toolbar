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
    var s = ["halerd@hotmail.co.uk", "colacoka@hotmail.co.uk", "(styling omitted from this message for brevity. DO NOT introduce any styling.)"];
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
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#121212;color-scheme:dark;';
    const column = document.createElement('div');
    column.style.cssText = 'max-width:680px;margin:0 auto;padding:40px 24px;font:19px/1.7 Arial,sans-serif;color:#e8e8e8;';
    const close = document.createElement('button');
    close.textContent = 'Close (Esc)';
    const title = document.createElement('h1');
    title.textContent = document.title;
    title.style.cssText = 'font-family:Arial,sans-serif;color:#fff;font-size:30px;line-height:1.3;';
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
        copy.style.cssText = 'font-family:' + (node.tagName === 'PRE' ? 'monospace' : 'Arial,sans-serif') + ';color:#e8e8e8;' + (node.tagName === 'PRE' ? 'white-space:pre-wrap;' : '');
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
    if (window.__autoScrollStop) {
      window.__autoScrollStop();
      return { message: 'Auto scroll stopped.' };
    }
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483647;background:#111827;color:#f9fafb;font:13px sans-serif;padding:10px 14px;border-radius:10px;display:flex;align-items:center;gap:10px;';
    const label = document.createElement('span');
    label.style.cssText = 'min-width:62px;';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '5';
    slider.max = '300';
    slider.step = '5';
    slider.value = '35';
    const stop = document.createElement('button');
    stop.textContent = 'Stop';
    const show = () => { label.textContent = slider.value + ' px/s'; };
    slider.oninput = show;
    show();
    bar.append(label, slider, stop);
    document.body.appendChild(bar);

    let frame, last, pending = 0;
    const tick = now => {
      // Carry fractions of a pixel over, so slow speeds still move.
      if (last) pending += Number(slider.value) * Math.min(now - last, 100) / 1000;
      last = now;
      const whole = Math.floor(pending);
      if (whole) {
        window.scrollBy({ top: whole, behavior: 'instant' });
        pending -= whole;
      }
      frame = requestAnimationFrame(tick);
    };
    const esc = e => { if (e.key === 'Escape') end(); };
    const end = () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', esc, true);
      bar.remove();
      window.__autoScrollStop = null;
    };
    stop.onclick = end;
    document.addEventListener('keydown', esc, true);
    window.__autoScrollStop = end;
    frame = requestAnimationFrame(tick);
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

  articlePdf: () => {
    const SKIP = /modal|overlay|paywall|signup|subscribe|newsletter|popup|dialog|drawer|cookie|gdpr|consent|sidebar|side-bar|toc|table-of-contents|widget|related|aside|promo/i;
    function isVisible(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.getAttribute('aria-hidden') === 'true') return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      if (SKIP.test((el.className || '') + ' ' + (el.id || ''))) return false;
      return el.tagName !== 'ASIDE' && el.tagName !== 'NAV';
    }
    function findArticleRoot() {
      const articles = Array.from(document.querySelectorAll('article')).filter(isVisible);
      if (articles.length) {
        return articles.sort((a, b) => (b.innerText || '').length - (a.innerText || '').length)[0];
      }
      let best = null, bestScore = 0;
      document.querySelectorAll('[role="main"], main, .post-content, .article-content, .entry-content, #content, div, section').forEach(el => {
        if (!isVisible(el)) return;
        const cls = (el.className || '') + ' ' + (el.id || '');
        if (/nav|sidebar|footer|comment|menu|ad-|advert|related|share|social|toc|widget/i.test(cls)) return;
        const count = el.querySelectorAll(':scope p').length;
        if (count < 2) return;
        const score = (el.innerText || '').length + count * 80;
        if (score > bestScore) { bestScore = score; best = el; }
      });
      return best || document.body;
    }

    const root = findArticleRoot();
    const title = document.title || 'Article';
    const meta = document.querySelector('meta[name="author"]');
    const author = meta ? meta.content : '';
    const time = document.querySelector('time');
    const date = time ? (time.getAttribute('datetime') || time.innerText) : '';
    const allowed = new Set(['H1', 'H2', 'H3', 'H4', 'P', 'LI', 'BLOCKQUOTE', 'IMG', 'FIGURE', 'FIGCAPTION', 'PRE', 'UL', 'OL']);
    const out = [];
    const seen = new Set();
    const escapeHtml = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const absUrl = src => { try { return new URL(src, location.href).href; } catch (e) { return src; } };

    function cleanInline(el) {
      const clone = el.cloneNode(true);
      clone.querySelectorAll('script,style,noscript,button,svg,iframe,form,input,aside,nav').forEach(n => n.remove());
      clone.querySelectorAll('a[href]').forEach(a => {
        a.setAttribute('href', absUrl(a.getAttribute('href')));
        a.setAttribute('target', '_blank');
      });
      [clone, ...clone.querySelectorAll('*')].forEach(n =>
        ['style', 'class', 'id', 'width', 'height', 'align'].forEach(name => n.removeAttribute(name)));
      return clone.innerHTML;
    }
    function walk(node) {
      node.childNodes.forEach(child => {
        if (child.nodeType !== 1 || !isVisible(child)) return;
        const tag = child.tagName;
        if (tag === 'IMG') {
          const src = child.getAttribute('src') || child.getAttribute('data-src');
          if (!src) return;
          const full = absUrl(src);
          if (seen.has(full) || child.naturalWidth === 1) return;
          const width = child.naturalWidth || parseInt(child.getAttribute('width'), 10) || 0;
          if (width === 0 || width > 100) {
            seen.add(full);
            out.push({ type: 'img', src: full, alt: child.getAttribute('alt') || '' });
          }
          return;
        }
        if (!allowed.has(tag) || tag === 'FIGURE') return walk(child);
        if (tag === 'UL' || tag === 'OL') {
          const items = Array.from(child.querySelectorAll(':scope > li')).filter(isVisible).map(cleanInline);
          if (items.length) out.push({ type: tag.toLowerCase(), items });
          return;
        }
        const html = cleanInline(child);
        if (html.replace(/<[^>]+>/g, '').trim()) out.push({ type: tag.toLowerCase(), html });
      });
    }
    walk(root);
    if (!out.length) return { error: 'No readable article found on this page.' };

    const body = out.map(item => {
      if (item.type === 'img') {
        return '<figure><img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.alt) + '"/>' +
          (item.alt ? '<figcaption>' + escapeHtml(item.alt) + '</figcaption>' : '') + '</figure>';
      }
      if (item.items) return '<' + item.type + '>' + item.items.map(i => '<li>' + i + '</li>').join('') + '</' + item.type + '>';
      if (item.type === 'li' || item.type === 'figcaption') return '';
      return '<' + item.type + '>' + item.html + '</' + item.type + '>';
    }).join('\n');

    const sans = '-apple-system,"Segoe UI",Helvetica,Arial,sans-serif';
    const css = '@page{margin:28mm 24mm;}' +
      'html,body{background:#121212;color:#f2f2f2;margin:0;padding:0;}' +
      'body{font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif;line-height:1.65;font-size:12.5pt;max-width:760px;margin:0 auto;padding:56px 40px 90px;}' +
      '*{float:none !important;position:static !important;}' +
      'h1.title{font-family:' + sans + ';font-size:28pt;font-weight:700;line-height:1.25;margin:0 0 8px;color:#fff;}' +
      '.meta{font-family:' + sans + ';color:#b3b3b3;font-size:10.5pt;margin:0 0 36px;padding-bottom:20px;border-bottom:1px solid #333;}' +
      'h1,h2,h3,h4{font-family:' + sans + ';color:#fff;line-height:1.3;margin:32px 0 12px;}' +
      'h2{font-size:19pt;}h3{font-size:15pt;}h4{font-size:13pt;}' +
      'p{margin:0 0 18px;color:#e8e8e8;}' +
      'a{color:#ff6a00;text-decoration:none;border-bottom:1px solid rgba(255,106,0,.45);}' +
      'blockquote{margin:24px 0;padding:4px 20px;border-left:3px solid #ff6a00;color:#cfcfcf;font-style:italic;}' +
      'pre{background:#1c1c1c;border:1px solid #333;border-radius:6px;padding:14px;overflow-x:auto;font-family:"SF Mono",Menlo,Consolas,monospace;font-size:10pt;color:#e8e8e8;white-space:pre-wrap;}' +
      'ul,ol{margin:0 0 18px;padding-left:26px;color:#e8e8e8;}li{margin-bottom:8px;}' +
      'figure{margin:28px 0;text-align:center;}img{max-width:100%;height:auto;border-radius:6px;display:block;margin:0 auto;}' +
      'figcaption{font-family:' + sans + ';font-size:9.5pt;color:#999;margin-top:8px;}' +
      '.src{font-family:' + sans + ';font-size:9pt;color:#777;margin-top:56px;padding-top:16px;border-top:1px solid #333;word-break:break-all;}' +
      '@media print{html,body{background:#121212 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;}}';
    const byline = [author, date].filter(Boolean).map(escapeHtml).join(' &middot; ');
    const doc = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + escapeHtml(title) + '</title><style>' + css + '</style></head><body>' +
      '<h1 class="title">' + escapeHtml(title) + '</h1>' + (byline ? '<div class="meta">' + byline + '</div>' : '') + body +
      '<div class="src">Source: ' + escapeHtml(location.href) + '</div></body></html>';

    const w = window.open('', '_blank');
    if (!w) return { error: 'Please allow pop-ups for this site, then try again.' };
    w.document.open();
    w.document.write(doc);
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 600);
    return { message: 'Article opened for printing.' };
  },

  readAloud: () => {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      return { message: 'Stopped reading.' };
    }
    const text = window.getSelection().toString().trim();
    if (!text) return { error: 'Select some text first.' };
    // Queue short pieces, as some voices cut off long passages.
    (text.match(/[^.!?\n]{1,200}[.!?]*|[.!?]+/g) || [text]).forEach(part => {
      if (part.trim()) speechSynthesis.speak(new SpeechSynthesisUtterance(part.trim()));
    });
    return { message: 'Reading. Click again to stop.' };
  },

  highlighter: () => {
    const mark = 'data-toolbar-highlight';
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) {
      const marks = document.querySelectorAll('mark[' + mark + ']');
      marks.forEach(m => { const parent = m.parentNode; m.replaceWith(...m.childNodes); parent.normalize(); });
      return { message: marks.length ? 'Highlights removed.' : 'Select some text first.' };
    }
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
    nodes.forEach(node => {
      const from = node === startContainer ? startOffset : 0;
      const to = node === endContainer ? endOffset : node.length;
      if (to <= from || !node.data.slice(from, to).trim()) return;
      if (node.parentElement.closest('script,style,textarea')) return;
      const part = from ? node.splitText(from) : node;
      if (to - from < part.length) part.splitText(to - from);
      const wrap = document.createElement('mark');
      wrap.setAttribute(mark, '');
      wrap.style.cssText = 'background:#fde047;color:#000;';
      part.replaceWith(wrap);
      wrap.appendChild(part);
    });
    selection.removeAllRanges();
    return { message: 'Highlighted. Click with nothing selected to clear.' };
  },

  frameGrab: () => {
    const video = Array.from(document.querySelectorAll('video'))
      .filter(v => v.readyState >= 2 && v.videoWidth)
      .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (!video) return { error: 'No loaded video found.' };
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    try {
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'frame-' + Math.floor(video.currentTime) + 's.png';
      link.click();
      return { message: 'Frame saved.' };
    } catch (e) {
      return { error: 'This site does not allow frames to be saved.' };
    }
  },

  frequencySwitch: () => {
    const w = window, R = 432 / 440;
    if (!w.__t432) {
      const t = w.__t432 = { on: false, s: new Set() };
      t.set = m => {
        t.s.add(m);
        if (t.on) {
          m.preservesPitch = false;
          if (m._r === undefined || Math.abs(m.playbackRate - m._r) > 0.0001) {
            m._b = m.playbackRate;
            m._r = m._b * R;
            m.playbackRate = m._r;
          }
        } else if (m._r !== undefined) {
          if (Math.abs(m.playbackRate - m._r) < 0.0001) m.playbackRate = m._b;
          m.preservesPitch = true;
          delete m._r;
        }
      };
      const P = HTMLMediaElement.prototype, play = P.play;
      P.play = function () { t.set(this); return play.apply(this, arguments); };
      ['play', 'ratechange'].forEach(e => document.addEventListener(e, x => t.on && t.set(x.target), true));
    }
    const t = w.__t432;
    t.on = !t.on;
    document.querySelectorAll('video,audio').forEach(t.set);
    t.s.forEach(t.set);
    const d = document.createElement('div');
    d.textContent = t.on ? '432Hz' : '440Hz';
    d.style.cssText = 'position:fixed;top:20px;right:20px;z-index:2147483647;background:#111;color:#fff;padding:10px 16px;border-radius:8px;font:16px sans-serif';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 1500);
    return { message: t.on ? 'Switched to 432Hz.' : 'Switched to 440Hz.' };
  },

  volumeBoost: () => {
    if (window.__boostClose) { window.__boostClose(); return { message: 'Volume slider closed.' }; }
    const state = window.__boost || (window.__boost = { ctx: null, gains: new Map(), level: 100 });
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:2147483647;background:#111827;color:#f9fafb;font:13px sans-serif;padding:10px 14px;border-radius:10px;display:flex;align-items:center;gap:10px;';
    const label = document.createElement('span');
    const slider = Object.assign(document.createElement('input'), { type: 'range', min: '100', max: '500', step: '10' });
    slider.value = state.level;
    const close = Object.assign(document.createElement('button'), { textContent: 'Close' });
    label.textContent = 'Volume ' + state.level + '%';
    slider.oninput = async () => {
      state.level = Number(slider.value);
      state.ctx = state.ctx || new AudioContext();
      await state.ctx.resume();
      let blocked = 0;
      document.querySelectorAll('video,audio').forEach(media => {
        if (!state.gains.has(media)) {
          // Routing cross-origin media through Web Audio would silence it.
          const src = media.currentSrc;
          if (!src) return;
          const safe = /^(blob:|data:)/.test(src) || new URL(src).origin === location.origin || media.crossOrigin !== null;
          if (!safe) { blocked++; return; }
          try {
            const gain = state.ctx.createGain();
            state.ctx.createMediaElementSource(media).connect(gain).connect(state.ctx.destination);
            state.gains.set(media, gain);
          } catch (e) { blocked++; return; }
        }
        state.gains.get(media).gain.value = state.level / 100;
      });
      label.textContent = state.gains.size ? 'Volume ' + state.level + '%' : blocked ? 'Blocked by this site' : 'No media playing';
    };
    // Closing hides the slider but keeps the chosen volume.
    window.__boostClose = () => { bar.remove(); window.__boostClose = null; };
    close.onclick = () => window.__boostClose();
    bar.append(label, slider, close);
    document.body.appendChild(bar);
    return { message: 'Volume slider opened.' };
  },

  blur: () => {
    if (window.__blur) { window.__blur.open(); return { message: 'Blur tools opened.' }; }
    const rects = [];
    let outside = false, start = null, preview = null;
    const make = css => { const el = document.createElement('div'); el.style.cssText = css; return el; };
    const layers = make('position:fixed;inset:0;z-index:2147483644;pointer-events:none;');
    const capture = make('position:fixed;inset:0;z-index:2147483645;cursor:crosshair;touch-action:none;');
    const bar = make('position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#111827;padding:8px;border-radius:10px;display:flex;gap:8px;font:13px sans-serif;white-space:nowrap;');
    const blurCss = 'position:fixed;backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);';

    // Rectangles are stored in page coordinates, so they follow scrolling.
    const render = () => {
      layers.replaceChildren();
      if (!rects.length) return;
      const view = rects.map(r => ({ x: r.x - scrollX, y: r.y - scrollY, w: r.w, h: r.h }));
      if (!outside) {
        view.forEach(r => layers.appendChild(make(blurCss + 'left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.w + 'px;height:' + r.h + 'px;')));
        return;
      }
      const holes = view.map(r => '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" fill="black"/>').join('');
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + innerWidth + '" height="' + innerHeight + '"><mask id="m"><rect width="100%" height="100%" fill="white"/>' + holes + '</mask><rect width="100%" height="100%" mask="url(#m)"/></svg>';
      const sheet = make(blurCss + 'inset:0;');
      sheet.style.maskImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
      layers.appendChild(sheet);
    };
    const box = e => ({
      x: Math.min(start.x, e.clientX + scrollX), y: Math.min(start.y, e.clientY + scrollY),
      w: Math.abs(e.clientX + scrollX - start.x), h: Math.abs(e.clientY + scrollY - start.y)
    });
    capture.onpointerdown = e => {
      capture.setPointerCapture(e.pointerId);
      start = { x: e.clientX + scrollX, y: e.clientY + scrollY };
      preview = make('position:fixed;border:2px dashed #ef4444;box-sizing:border-box;');
      capture.appendChild(preview);
    };
    capture.onpointermove = e => {
      if (!start) return;
      const r = box(e);
      Object.assign(preview.style, { left: r.x - scrollX + 'px', top: r.y - scrollY + 'px', width: r.w + 'px', height: r.h + 'px' });
    };
    capture.onpointerup = e => {
      if (!start) return;
      const r = box(e);
      if (r.w > 4 && r.h > 4) rects.push(r);
      preview.remove();
      start = null;
      render();
    };
    const button = (text, action) => {
      const b = Object.assign(document.createElement('button'), { textContent: text });
      b.onclick = () => action(b);
      bar.appendChild(b);
    };
    button('Blur: inside', b => { outside = !outside; b.textContent = outside ? 'Blur: outside' : 'Blur: inside'; render(); });
    button('Clear all', () => { rects.length = 0; render(); });
    button('Done', () => { capture.remove(); bar.remove(); });
    addEventListener('scroll', render, true);
    addEventListener('resize', render);
    document.body.appendChild(layers);
    window.__blur = { open: () => document.body.append(capture, bar) };
    window.__blur.open();
    return { message: 'Drag to draw a rectangle.' };
  },

  draw: () => {
    if (window.__draw) { window.__draw(); return { message: 'Drawing closed.' }; }
    const NS = 'http://www.w3.org/2000/svg';
    const root = document.documentElement;
    const svg = document.createElementNS(NS, 'svg');
    svg.style.cssText = 'position:absolute;top:0;left:0;z-index:2147483646;cursor:crosshair;touch-action:none;';
    svg.setAttribute('width', root.scrollWidth);
    svg.setAttribute('height', root.scrollHeight);
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#111827;color:#f9fafb;padding:8px;border-radius:10px;display:flex;align-items:center;gap:8px;font:13px sans-serif;white-space:nowrap;';
    const colour = Object.assign(document.createElement('input'), { type: 'color', value: '#ef4444' });
    const size = Object.assign(document.createElement('input'), { type: 'range', min: '2', max: '30', value: '5' });
    let line = null;
    // pageX is relative to the document, matching the SVG.
    const point = e => e.pageX + ',' + e.pageY;
    svg.onpointerdown = e => {
      svg.setPointerCapture(e.pointerId);
      line = document.createElementNS(NS, 'polyline');
      Object.entries({ fill: 'none', stroke: colour.value, 'stroke-width': size.value, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', points: point(e) + ' ' + point(e) })
        .forEach(([k, v]) => line.setAttribute(k, v));
      svg.appendChild(line);
    };
    svg.onpointermove = e => { if (line) line.setAttribute('points', line.getAttribute('points') + ' ' + point(e)); };
    svg.onpointerup = svg.onpointercancel = () => { line = null; };
    const button = (text, action) => {
      const b = Object.assign(document.createElement('button'), { textContent: text });
      b.onclick = () => action(b);
      bar.appendChild(b);
    };
    bar.append(colour, size);
    button('Undo', () => svg.lastElementChild && svg.lastElementChild.remove());
    button('Clear', () => svg.replaceChildren());
    button('Pause', b => {
      const paused = svg.style.pointerEvents !== 'none';
      svg.style.pointerEvents = paused ? 'none' : 'auto';
      b.textContent = paused ? 'Resume' : 'Pause';
    });
    window.__draw = () => { svg.remove(); bar.remove(); window.__draw = null; };
    button('Close', () => window.__draw());
    document.body.append(bar);
    root.appendChild(svg);
    return { message: 'Drawing on.' };
  },

  formClear: () => {
    let count = 0;
    document.querySelectorAll('input, textarea, select').forEach(field => {
      if (field.disabled || field.readOnly || /^(hidden|submit|button|reset|image)$/.test(field.type)) return;
      if (field.type === 'checkbox' || field.type === 'radio') {
        if (!field.checked) return;
        field.checked = false;
      } else if (field.tagName === 'SELECT') {
        field.selectedIndex = -1;
      } else {
        if (!field.value) return;
        field.value = '';
      }
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
      count++;
    });
    return { message: 'Cleared ' + count + ' fields.' };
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
  { id: "scratchpad", name: "Scratchpad", icon: "📝", builtin: "scratchpad" },
  { id: "article-pdf", name: "Article to PDF", icon: "📄", run: PAGE_TOOLS.articlePdf },
  { id: "read-aloud", name: "Read Aloud", icon: "🗣️", run: PAGE_TOOLS.readAloud },
  { id: "highlighter", name: "Highlighter", icon: "🖍️", run: PAGE_TOOLS.highlighter },
  { id: "frame-grab", name: "Frame Grab", icon: "📸", run: PAGE_TOOLS.frameGrab },
  { id: "define", name: "Define", icon: "📚", builtin: "lookup", url: "https://www.thefreedictionary.com/" },
  { id: "synonym", name: "Synonym", icon: "🔀", builtin: "lookup", url: "https://www.onelook.com/thesaurus/?s=" },
  { id: "font-select", name: "Font-Select", icon: "🅰️", builtin: "fontSelect" },
  { id: "frequency-switch", name: "Frequency-Switch", icon: "🎵", run: PAGE_TOOLS.frequencySwitch, world: "MAIN" },
  { id: "translate", name: "Translate", icon: "🌍", builtin: "translate" },
  { id: "volume-boost", name: "Volume Boost", icon: "🔊", run: PAGE_TOOLS.volumeBoost },
  { id: "blur", name: "Blur", icon: "🌫️", run: PAGE_TOOLS.blur },
  { id: "draw", name: "Draw", icon: "✍️", run: PAGE_TOOLS.draw },
  { id: "tracker-list", name: "Tracker List", icon: "🕵️", builtin: "trackers" },
  { id: "clear-cookies", name: "Clear Cookies", icon: "🍪", builtin: "clearCookies" },
  { id: "form-clear", name: "Form Clear", icon: "🧼", run: PAGE_TOOLS.formClear },
  { id: "clear-site-data", name: "Clear Site Data", icon: "🧽", builtin: "clearSiteData" }
];

// Tools that need the page to have focus once they start.
const CLOSE_AFTER = new Set(["vid-speed", "copy-bank", "element-remover", "image-remover", "picture-in-picture", "edit-page",
  "reader-focus", "auto-scroll", "font-finder", "article-pdf",
  "volume-boost", "blur", "draw"]);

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
  setTimeout(() => panel.scrollIntoView({ block: "nearest" }), 50);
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
    func: () => {
      const found = new Set();
      const add = url => {
        if (!url) return;
        try {
          const full = new URL(url, location.href).href;
          if (/^(https?:|data:image)/.test(full)) found.add(full);
        } catch (e) { /* ignore malformed addresses */ }
      };
      document.querySelectorAll("img").forEach(i => {
        add(i.currentSrc || i.getAttribute("src"));
        add(i.getAttribute("data-src"));
      });
      document.querySelectorAll("body *").forEach(el => {
        const match = getComputedStyle(el).backgroundImage.match(/url\("(.+?)"\)/);
        if (match) add(match[1]);
      });
      return [...found];
    }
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
        if (!chrome.downloads) {
          await chrome.tabs.create({ url: src, active: false });
          setStatus('Opened in a new tab. Add "downloads" to manifest.json permissions to save directly.', "error");
          return;
        }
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

// First click arms the tool; a second click within 5 seconds runs it.
let clearArmed = null;

async function clearSiteData(tab) {
  const origin = new URL(tab.url).origin;
  if (clearArmed?.origin !== origin || Date.now() - clearArmed.time > 5000) {
    clearArmed = { origin, time: Date.now() };
    return `Click again within 5 seconds to clear cache and local storage for ${origin}.`;
  }
  clearArmed = null;
  // Always pass origins: without it, every site's data would be removed.
  await chrome.browsingData.remove(
    { origins: [origin] },
    { cache: true, cacheStorage: true, localStorage: true }
  );
  await chrome.tabs.reload(tab.id, { bypassCache: true });
  return `Cleared data for ${origin} and reloaded the page.`;
}

async function lookUp(tool, tab) {
  const [outcome] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => window.getSelection().toString().trim()
  });
  const word = outcome?.result;
  if (!word) throw new Error("Highlight a word first.");
  await chrome.tabs.create({ url: tool.url + encodeURIComponent(word) });
  return `Looking up ${word}.`;
}

// "web" marks fonts loaded from Google Fonts; the rest must be installed.
const FONTS = [
  { name: "Arial" },
  { name: "Roboto", web: true },
  { name: "Century Gothic" },
  { name: "Verdana" },
  { name: "Georgia" },
  { name: "Times New Roman" },
  { name: "Trebuchet MS" },
  { name: "Courier New" },
  { name: "Comic Sans MS" },
  { name: "Open Sans", web: true },
  { name: "Lato", web: true },
  { name: "Atkinson Hyperlegible", web: true }
];

const googleFontUrl = (name) =>
  `https://fonts.googleapis.com/css2?family=${name.replace(/ /g, "+")}:wght@400;700&display=swap`;

async function applyFont(tab, name, href) {
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    args: [name, href],
    func: (name, href) => {
      document.querySelectorAll("[data-toolbar-font]").forEach(el => el.remove());
      if (!name) return;
      const add = (tag, props) => {
        const el = Object.assign(document.createElement(tag), props);
        el.setAttribute("data-toolbar-font", "");
        document.head.appendChild(el);
      };
      if (href) add("link", { rel: "stylesheet", href });
      // Skip common icon fonts, or their symbols turn into letters.
      add("style", {
        textContent: `body, body *:not([class*="icon"]):not([class*="fa-"]):not([class*="material-"]):not(i) { font-family: "${name}", sans-serif !important; }`
      });
    }
  });
}

function showFonts(tab) {
  const panel = openPanel();
  const choices = [...FONTS, { name: "", label: "Reset to original" }];
  for (const font of choices) {
    if (font.web) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = googleFontUrl(font.name);
      document.head.appendChild(link);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = font.label || font.name;
    button.style.cssText = "display:block;width:100%;margin-bottom:5px;padding:8px;cursor:pointer;font-size:14px;text-align:left;";
    if (font.name) button.style.fontFamily = `"${font.name}", sans-serif`;
    button.addEventListener("click", async () => {
      try {
        await applyFont(tab, font.name, font.web ? googleFontUrl(font.name) : "");
        setStatus(font.name ? `Font changed to ${font.name}.` : "Original fonts restored.", "success");
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
    panel.appendChild(button);
  }
  return "Choose a font.";
}

function showTranslate(tab) {
  const panel = openPanel();
  for (const [name, code] of [["Greek", "el"], ["Latin", "la"], ["Spanish", "es"]]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `English to ${name}`;
    button.style.cssText = "display:block;width:100%;margin-bottom:5px;padding:8px;cursor:pointer;";
    button.addEventListener("click", async () => {
      try {
        // Translate the selection if there is one, otherwise the whole page.
        const [outcome] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => window.getSelection().toString().trim()
        });
        const text = outcome?.result;
        const url = text
          ? `https://translate.google.com/?sl=en&tl=${code}&op=translate&text=${encodeURIComponent(text)}`
          : `https://translate.google.com/translate?sl=en&tl=${code}&u=${encodeURIComponent(tab.url)}`;
        await chrome.tabs.create({ url });
      } catch (error) {
        setStatus(error.message, "error");
      }
    });
    panel.appendChild(button);
  }
  return "Choose a language.";
}

async function showTrackers(tab) {
  const [outcome] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const urls = performance.getEntriesByType("resource").map(e => e.name);
      document.querySelectorAll("script[src],img[src],iframe[src],link[href][rel=stylesheet]")
        .forEach(el => urls.push(el.src || el.href));
      const own = location.hostname.replace(/^www\./, "");
      const counts = {};
      new Set(urls).forEach(address => {
        try {
          const url = new URL(address);
          if (!/^https?:$/.test(url.protocol)) return;
          const host = url.hostname;
          if (host === own || host.endsWith("." + own)) return;
          counts[host] = (counts[host] || 0) + 1;
        } catch (e) { /* ignore malformed addresses */ }
      });
      return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    }
  });
  const domains = outcome?.result || [];
  if (!domains.length) return "No outside domains found.";
  const panel = openPanel();
  const copy = document.createElement("button");
  copy.type = "button";
  copy.textContent = "Copy list";
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(domains.map(([host]) => host).join("\n"));
    setStatus("List copied.", "success");
  });
  const list = document.createElement("ul");
  list.style.cssText = "font-size:11px;padding-left:18px;overflow-wrap:anywhere;";
  for (const [host, count] of domains) {
    const item = document.createElement("li");
    item.textContent = `${host} (${count})`;
    list.appendChild(item);
  }
  panel.append(copy, list);
  return `${domains.length} outside domains.`;
}

let cookiesArmed = null;

async function clearCookies(tab) {
  const origin = new URL(tab.url).origin;
  if (cookiesArmed?.origin !== origin || Date.now() - cookiesArmed.time > 5000) {
    cookiesArmed = { origin, time: Date.now() };
    return `Click again within 5 seconds to sign out and clear cookies for ${origin}.`;
  }
  cookiesArmed = null;
  // Always pass origins: without it, every site's cookies would be removed.
  await chrome.browsingData.remove({ origins: [origin] }, { cookies: true });
  await chrome.tabs.reload(tab.id);
  return "Cookies cleared and page reloaded.";
}

async function runBuiltin(tool, tab) {
  if (tool.builtin === "translate") return showTranslate(tab);
  if (tool.builtin === "trackers") return showTrackers(tab);
  if (tool.builtin === "clearCookies") return clearCookies(tab);
  if (tool.builtin === "fontSelect") return showFonts(tab);
  if (tool.builtin === "lookup") return lookUp(tool, tab);
  if (tool.builtin === "clearSiteData") return clearSiteData(tab);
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
    func: tool.run,
    // Tools that patch the page's own objects need its MAIN world.
    world: tool.world || "ISOLATED"
  });
  if (tool.id === "invert-case" && !outcome?.result) {
    return "Select some text, then click Invert Case again.";
  }
  if (outcome?.result?.error) throw new Error(outcome.result.error);
  return outcome?.result?.message || `${tool.name} executed.`;
}

// Button order follows the order of these categories.
const CATEGORIES = [
  { name: "Reading", colour: "#60a5fa", ids: ["dark-mode", "reader-focus", "reading-time", "auto-scroll", "read-aloud", "font-select", "define", "synonym", "translate"] },
  { name: "Media", colour: "#c084fc", ids: ["vid-speed", "picture-in-picture", "frame-grab", "frequency-switch", "volume-boost", "image-downloader"] },
  { name: "Editing", colour: "#fbbf24", ids: ["invert-case", "highlighter", "edit-page", "uncheck-all", "element-remover", "image-remover", "kill-sticky", "blur", "draw"] },
  { name: "Utilities", colour: "#34d399", ids: ["copy-bank", "article-pdf", "color-picker", "font-finder", "qr-code", "scratchpad"] },
  { name: "Privacy", colour: "#f87171", ids: ["show-passwords", "allow-copy-paste", "clear-site-data", "clear-cookies", "tracker-list", "form-clear"] },
  { name: "Custom", colour: "#9ca3af", ids: [] }
];
const CUSTOM = CATEGORIES[CATEGORIES.length - 1];
const categoryOf = (tool) => CATEGORIES.find(c => c.ids.includes(tool.id)) || CUSTOM;

// Added here so popup.css needs no changes.
function addCategoryStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .tool[data-category] { background: color-mix(in srgb, var(--category) 14%, #1f2937); border-color: color-mix(in srgb, var(--category) 40%, #374151); }
    .tool[data-category]:hover { background: color-mix(in srgb, var(--category) 26%, #1f2937); border-color: var(--category); }
    .legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 3px 10px; margin-bottom: 8px; font-size: 10px; color: #9ca3af; }
    .legend span::before { content: ""; display: inline-block; width: 7px; height: 7px; margin-right: 4px; border-radius: 50%; background: var(--category); }
  `;
  document.head.appendChild(style);
}

function renderLegend(tools) {
  $("toolLegend")?.remove();
  const legend = document.createElement("div");
  legend.id = "toolLegend";
  legend.className = "legend";
  for (const category of CATEGORIES) {
    if (!tools.some(tool => categoryOf(tool) === category)) continue;
    const item = document.createElement("span");
    item.textContent = category.name;
    item.style.setProperty("--category", category.colour);
    legend.appendChild(item);
  }
  $("toolGrid").before(legend);
}

function renderTools() {
  const grid = $("toolGrid");
  grid.replaceChildren();
  const allTools = [...DEFAULT_TOOLS, ...customTools].sort((a, b) => {
    const first = categoryOf(a), second = categoryOf(b);
    return CATEGORIES.indexOf(first) - CATEGORIES.indexOf(second) ||
      first.ids.indexOf(a.id) - second.ids.indexOf(b.id);
  });
  renderLegend(allTools);
  for (const tool of allTools) {
    const button = document.createElement("button");
    button.className = "tool";
    button.type = "button";
    const category = categoryOf(tool);
    button.dataset.category = category.name;
    button.style.setProperty("--category", category.colour);
    button.title = `${tool.name} (${category.name})`;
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
  addCategoryStyles();
  renderTools();
  renderCustomList();
})();
