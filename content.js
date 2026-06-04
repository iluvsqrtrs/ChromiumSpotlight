(function () {
  if (document.getElementById('hs-overlay')) return;

  // ─── Default settings ──────────────────────────────────────────────────────
  const DEFAULTS = {
    defaultEngine: 'Google',
    bgBlur: 12,
    bgColor: '#080a0e',
    bgOpacity: 50,
    spotlightBlur: 28,
    spotlightColor: '#161a22',
    spotlightOpacity: 72,
    spotlightWidth: 620,
    textColor: '#f0f0f0',
    textSize: 16,
    bookmarks: [],
    keywords: [
      { keyword: 'yt', label: 'YouTube', url: 'https://www.youtube.com/results?search_query=', icon: 'https://www.youtube.com/favicon.ico' },
      { keyword: 'r', label: 'Reddit', url: 'https://www.reddit.com/search/?q=', icon: 'https://www.reddit.com/favicon.ico' },
      { keyword: 'gh', label: 'GitHub', url: 'https://github.com/search?q=', icon: 'https://github.com/favicon.ico' },
      { keyword: 'w', label: 'Wikipedia', url: 'https://en.wikipedia.org/w/index.php?search=', icon: 'https://en.wikipedia.org/favicon.ico' },
      { keyword: 'img', label: 'Google Images', url: 'https://www.google.com/search?tbm=isch&q=', icon: 'https://www.google.com/favicon.ico' },
    ],
  };

  const ENGINES = {
    Google: 'https://www.google.com/search?q=',
    Brave: 'https://search.brave.com/search?q=',
    DuckDuckGo: 'https://duckduckgo.com/?q=',
    Kagi: 'https://kagi.com/search?q=',
  };

  let settings = { ...DEFAULTS };
  let visible = false;
  let activeKeyword = null;
  let selectedSug = -1;

  // ─── Build DOM ─────────────────────────────────────────────────────────────
  const overlay = document.createElement('div');
  overlay.id = 'hs-overlay';
  overlay.innerHTML = `
    <div id="hs-box">
      <div id="hs-input-row">
        <svg id="hs-search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7"/>
          <line x1="16.5" y1="16.5" x2="22" y2="22"/>
        </svg>
        <div id="hs-keyword-badge"></div>
        <input id="hs-input" type="text" autocomplete="off" spellcheck="false" placeholder="Search or enter URL…" />
        <span id="hs-hint">Esc to close</span>
      </div>
      <div id="hs-suggestions"></div>
      <div id="hs-bookmarks"></div>
    </div>
  `;
  document.documentElement.appendChild(overlay);

  const inputEl    = document.getElementById('hs-input');
  const badge      = document.getElementById('hs-keyword-badge');
  const sugBox     = document.getElementById('hs-suggestions');
  const bookmarks  = document.getElementById('hs-bookmarks');
  const box        = document.getElementById('hs-box');

  // ─── Apply settings to DOM ─────────────────────────────────────────────────
  function applySettings() {
    const bg = hexToRgb(settings.bgColor) || { r: 8, g: 10, b: 14 };
    const sp = hexToRgb(settings.spotlightColor) || { r: 22, g: 26, b: 34 };
    overlay.style.background = `rgba(${bg.r},${bg.g},${bg.b},${settings.bgOpacity / 100})`;
    overlay.style.backdropFilter = `blur(${settings.bgBlur}px)`;
    overlay.style.webkitBackdropFilter = `blur(${settings.bgBlur}px)`;
    box.style.background = `rgba(${sp.r},${sp.g},${sp.b},${settings.spotlightOpacity / 100})`;
    box.style.backdropFilter = `blur(${settings.spotlightBlur}px)`;
    box.style.webkitBackdropFilter = `blur(${settings.spotlightBlur}px)`;
    box.style.width = Math.min(Math.max(settings.spotlightWidth, 400), 820) + 'px';
    inputEl.style.color = settings.textColor;
    inputEl.style.fontSize = settings.textSize + 'px';
  }

  function hexToRgb(hex) {
    const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return r ? { r: parseInt(r[1], 16), g: parseInt(r[2], 16), b: parseInt(r[3], 16) } : null;
  }

  // ─── Load settings ─────────────────────────────────────────────────────────
  function loadSettings(cb) {
    chrome.storage.sync.get(null, (data) => {
      settings = { ...DEFAULTS, ...data };
      if (!settings.keywords) settings.keywords = DEFAULTS.keywords;
      if (!settings.bookmarks) settings.bookmarks = [];
      applySettings();
      renderBookmarks();
      cb && cb();
    });
  }

  loadSettings();

  // ─── Bookmarks ─────────────────────────────────────────────────────────────
  function renderBookmarks() {
    bookmarks.innerHTML = '';
    const bms = (settings.bookmarks || []).slice(0, 5);
    if (!bms.length) {
      bookmarks.style.display = 'none';
      return;
    }
    bookmarks.style.display = 'flex';
    bms.forEach(bm => {
      const a = document.createElement('a');
      a.className = 'hs-bookmark';
      a.href = bm.url;
      a.target = '_self';
      a.title = bm.title;
      if (bm.icon) {
        const img = document.createElement('img');
        img.src = bm.icon;
        img.onerror = () => img.remove();
        a.appendChild(img);
      }
      const s = document.createElement('span');
      s.textContent = bm.title;
      a.appendChild(s);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        hide();
        window.location.href = bm.url;
      });
      bookmarks.appendChild(a);
    });
  }

  // ─── Keyword suggestions ───────────────────────────────────────────────────
  function getSuggestions(query) {
    if (!query) return [];
    const q = query.toLowerCase();
    return (settings.keywords || []).filter(k =>
      k.keyword.startsWith(q) || k.label.toLowerCase().startsWith(q)
    ).slice(0, 5);
  }

  function renderSuggestions(items) {
    sugBox.innerHTML = '';
    if (!items.length) { sugBox.classList.remove('hs-show'); return; }
    sugBox.classList.add('hs-show');
    selectedSug = -1;
    items.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'hs-suggestion-item';
      const iconHtml = item.icon
        ? `<img src="${item.icon}" alt="" />`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="22" y2="22"/></svg>`;
      row.innerHTML = `${iconHtml}<span class="hs-sug-label">${item.label}</span><span class="hs-sug-keyword">${item.keyword}</span>`;
      row.addEventListener('mousedown', (e) => {
        e.preventDefault();
        activateKeyword(item);
      });
      sugBox.appendChild(row);
    });
  }

  function activateKeyword(item) {
    activeKeyword = item;
    badge.innerHTML = item.icon ? `<img src="${item.icon}" alt="" />${item.label}` : item.label;
    badge.classList.add('hs-show');
    inputEl.value = '';
    inputEl.placeholder = `Search ${item.label}…`;
    sugBox.classList.remove('hs-show');
    inputEl.focus();
  }

  function clearKeyword() {
    activeKeyword = null;
    badge.classList.remove('hs-show');
    badge.innerHTML = '';
    inputEl.placeholder = 'Search or enter URL…';
    sugBox.classList.remove('hs-show');
  }

  // ─── Input handling ────────────────────────────────────────────────────────
  inputEl.addEventListener('input', () => {
    const val = inputEl.value;
    if (activeKeyword) { sugBox.classList.remove('hs-show'); return; }
    // Check for "keyword " trigger (keyword followed by space)
    const spaceIdx = val.indexOf(' ');
    if (spaceIdx > 0) {
      const kw = val.slice(0, spaceIdx).toLowerCase();
      const match = (settings.keywords || []).find(k => k.keyword === kw);
      if (match) {
        activateKeyword(match);
        return;
      }
    }
    renderSuggestions(getSuggestions(val));
  });

  // ─── Navigate ──────────────────────────────────────────────────────────────
  function navigate(query) {
    const q = query.trim();
    if (!q) return hide();
    if (activeKeyword) {
      window.location.href = activeKeyword.url + encodeURIComponent(q);
      return;
    }
    const isUrl = /^(https?:\/\/)/.test(q) || (/^[\w-]+\.[a-z]{2,}(\/|$)/i.test(q));
    if (isUrl) {
      window.location.href = q.startsWith('http') ? q : 'https://' + q;
    } else {
      const engine = ENGINES[settings.defaultEngine] || ENGINES.Google;
      if (settings.customEngineUrl && settings.defaultEngine === 'Custom') {
        window.location.href = settings.customEngineUrl + encodeURIComponent(q);
      } else {
        window.location.href = engine + encodeURIComponent(q);
      }
    }
  }

  // ─── Show / Hide ───────────────────────────────────────────────────────────
  function show() {
    loadSettings(() => {
      visible = true;
      overlay.classList.add('hs-visible');
      inputEl.value = '';
      clearKeyword();
      selectedSug = -1;
      setTimeout(() => inputEl.focus(), 40);
    });
  }

  function hide() {
    visible = false;
    overlay.classList.remove('hs-visible');
    inputEl.blur();
    sugBox.classList.remove('hs-show');
    clearKeyword();
  }

  // ─── Keyboard ──────────────────────────────────────────────────────────────
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      e.stopPropagation();
      visible ? hide() : show();
      return;
    }
    if (!visible) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (activeKeyword) { clearKeyword(); inputEl.value = ''; }
      else hide();
      return;
    }
    if (e.key === 'Backspace' && inputEl.value === '' && activeKeyword) {
      clearKeyword();
      return;
    }
    const items = sugBox.querySelectorAll('.hs-suggestion-item');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedSug = Math.min(selectedSug + 1, items.length - 1);
      items.forEach((el, i) => el.classList.toggle('hs-active', i === selectedSug));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedSug = Math.max(selectedSug - 1, -1);
      items.forEach((el, i) => el.classList.toggle('hs-active', i === selectedSug));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSug >= 0 && items[selectedSug]) {
        items[selectedSug].dispatchEvent(new MouseEvent('mousedown'));
      } else {
        navigate(inputEl.value);
        hide();
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (items.length > 0) {
        const next = (selectedSug + 1) % items.length;
        selectedSug = next;
        items.forEach((el, i) => el.classList.toggle('hs-active', i === selectedSug));
      }
    }
  }, true);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) hide();
  });
})();
