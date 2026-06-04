// ─── Defaults ────────────────────────────────────────────────────────────────
const DEFAULTS = {
  defaultEngine: 'Google',
  customEngineUrl: '',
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
    { keyword: 'yt',  label: 'YouTube',       url: 'https://www.youtube.com/results?search_query=',  icon: 'https://www.youtube.com/favicon.ico' },
    { keyword: 'r',   label: 'Reddit',         url: 'https://www.reddit.com/search/?q=',              icon: 'https://www.reddit.com/favicon.ico' },
    { keyword: 'gh',  label: 'GitHub',         url: 'https://github.com/search?q=',                  icon: 'https://github.com/favicon.ico' },
    { keyword: 'w',   label: 'Wikipedia',      url: 'https://en.wikipedia.org/w/index.php?search=',   icon: 'https://en.wikipedia.org/favicon.ico' },
    { keyword: 'img', label: 'Google Images',  url: 'https://www.google.com/search?tbm=isch&q=',     icon: 'https://www.google.com/favicon.ico' },
  ],
};

let settings = {};
let keywords = [];
let bookmarks = [];

// ─── Tab switching ────────────────────────────────────────────────────────────
document.querySelectorAll('.hs-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.hs-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.hs-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// ─── Slider binding ───────────────────────────────────────────────────────────
function bindSlider(id, valId, suffix) {
  const slider = document.getElementById(id);
  const valEl  = document.getElementById(valId);
  slider.addEventListener('input', () => {
    valEl.textContent = slider.value + suffix;
  });
}
bindSlider('bgBlur',          'bgBlurVal',          'px');
bindSlider('bgOpacity',       'bgOpacityVal',       '%');
bindSlider('spotlightBlur',   'spotlightBlurVal',   'px');
bindSlider('spotlightOpacity','spotlightOpacityVal','%');
bindSlider('spotlightWidth',  'spotlightWidthVal',  'px');
bindSlider('textSize',        'textSizeVal',        'px');

// ─── Custom engine toggle ─────────────────────────────────────────────────────
document.getElementById('defaultEngine').addEventListener('change', function () {
  const isCustom = this.value === 'Custom';
  document.getElementById('customHint').classList.toggle('show', isCustom);
  document.getElementById('customUrlRow').classList.toggle('show', isCustom);
});

// ─── Load settings ────────────────────────────────────────────────────────────
chrome.storage.sync.get(null, (data) => {
  settings = { ...DEFAULTS, ...data };
  keywords  = settings.keywords  || DEFAULTS.keywords;
  bookmarks = settings.bookmarks || [];
  populateForm();
  renderKeywords();
  renderBookmarks();
});

function populateForm() {
  const s = settings;
  const set = (id, val) => { if (document.getElementById(id)) document.getElementById(id).value = val; };
  const setAndFire = (id, val, suffix, valId) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = val;
    document.getElementById(valId).textContent = val + suffix;
  };

  set('defaultEngine', s.defaultEngine);
  set('customEngineUrl', s.customEngineUrl || '');
  if (s.defaultEngine === 'Custom') {
    document.getElementById('customHint').classList.add('show');
    document.getElementById('customUrlRow').classList.add('show');
  }
  setAndFire('bgBlur',           s.bgBlur,           'px', 'bgBlurVal');
  set('bgColor',    s.bgColor);
  setAndFire('bgOpacity',        s.bgOpacity,        '%',  'bgOpacityVal');
  setAndFire('spotlightBlur',    s.spotlightBlur,    'px', 'spotlightBlurVal');
  set('spotlightColor', s.spotlightColor);
  setAndFire('spotlightOpacity', s.spotlightOpacity, '%',  'spotlightOpacityVal');
  setAndFire('spotlightWidth',   s.spotlightWidth,   'px', 'spotlightWidthVal');
  set('textColor',  s.textColor);
  setAndFire('textSize',         s.textSize,         'px', 'textSizeVal');
}

// ─── Keywords ─────────────────────────────────────────────────────────────────
function renderKeywords() {
  const list = document.getElementById('kwList');
  list.innerHTML = '';
  keywords.forEach((kw, i) => {
    const row = document.createElement('div');
    row.className = 'hs-kw-item';
    const icon = kw.icon ? `<img src="${kw.icon}" style="width:14px;height:14px;border-radius:3px;object-fit:contain;flex-shrink:0;" onerror="this.style.display='none'" alt="" />` : '';
    row.innerHTML = `
      ${icon}
      <span class="hs-kw-badge">${kw.keyword}</span>
      <span class="hs-kw-label">${kw.label}</span>
      <span style="font-size:11px;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:120px;flex-shrink:0">${kw.url}</span>
      <button class="hs-del-btn" data-i="${i}" title="Remove">×</button>
    `;
    list.appendChild(row);
  });
  list.querySelectorAll('.hs-del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      keywords.splice(parseInt(btn.dataset.i), 1);
      renderKeywords();
    });
  });
}

document.getElementById('addKwBtn').addEventListener('click', () => {
  const kw    = document.getElementById('newKwKeyword').value.trim().toLowerCase().replace(/\s+/g, '');
  const label = document.getElementById('newKwLabel').value.trim();
  const url   = document.getElementById('newKwUrl').value.trim();
  if (!kw || !label || !url) return;
  // auto-derive icon from URL if it looks like a domain
  let icon = '';
  try { icon = new URL(url).origin + '/favicon.ico'; } catch (e) {}
  keywords.push({ keyword: kw, label, url, icon });
  renderKeywords();
  ['newKwKeyword','newKwLabel','newKwUrl'].forEach(id => document.getElementById(id).value = '');
});

// ─── Bookmarks ────────────────────────────────────────────────────────────────
function renderBookmarks() {
  const list = document.getElementById('bmList');
  list.innerHTML = '';
  bookmarks.forEach((bm, i) => {
    const item = document.createElement('div');
    item.className = 'hs-bm-item';
    item.innerHTML = `
      <img class="hs-bm-icon-preview" src="${bm.icon || ''}" onerror="this.style.opacity=0" alt="" />
      <div class="hs-bm-fields">
        <input type="text" data-bm="${i}" data-field="title" value="${escHtml(bm.title)}" placeholder="Title" />
        <input type="url"  data-bm="${i}" data-field="url"   value="${escHtml(bm.url)}"   placeholder="https://…" />
        <input type="url"  data-bm="${i}" data-field="icon"  value="${escHtml(bm.icon||'')}" placeholder="Icon URL" />
      </div>
      <button class="hs-del-btn" data-i="${i}" title="Remove">×</button>
    `;
    item.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => {
        bookmarks[inp.dataset.bm][inp.dataset.field] = inp.value;
        if (inp.dataset.field === 'icon') {
          item.querySelector('.hs-bm-icon-preview').src = inp.value;
        }
      });
    });
    item.querySelector('.hs-del-btn').addEventListener('click', () => {
      bookmarks.splice(parseInt(item.querySelector('.hs-del-btn').dataset.i), 1);
      renderBookmarks();
    });
    list.appendChild(item);
  });
  // Hide add form if at 5
  document.getElementById('bmAddSection').style.display = bookmarks.length >= 5 ? 'none' : '';
}

document.getElementById('autofetchBtn').addEventListener('click', () => {
  const urlInput = document.getElementById('newBmUrl').value.trim();
  if (!urlInput) return;
  try {
    const origin = new URL(urlInput.startsWith('http') ? urlInput : 'https://' + urlInput).origin;
    document.getElementById('newBmIcon').value = origin + '/favicon.ico';
  } catch (e) {}
});

document.getElementById('addBmBtn').addEventListener('click', () => {
  if (bookmarks.length >= 5) return;
  const title = document.getElementById('newBmTitle').value.trim();
  let   url   = document.getElementById('newBmUrl').value.trim();
  const icon  = document.getElementById('newBmIcon').value.trim();
  if (!title || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  bookmarks.push({ title, url, icon });
  renderBookmarks();
  ['newBmTitle','newBmUrl','newBmIcon'].forEach(id => document.getElementById(id).value = '');
});

// ─── Save ─────────────────────────────────────────────────────────────────────
document.getElementById('saveBtn').addEventListener('click', () => {
  const get = (id) => document.getElementById(id)?.value;
  const toNum = (id) => parseInt(get(id)) || 0;

  const data = {
    defaultEngine:    get('defaultEngine'),
    customEngineUrl:  get('customEngineUrl') || '',
    bgBlur:           toNum('bgBlur'),
    bgColor:          get('bgColor'),
    bgOpacity:        toNum('bgOpacity'),
    spotlightBlur:    toNum('spotlightBlur'),
    spotlightColor:   get('spotlightColor'),
    spotlightOpacity: toNum('spotlightOpacity'),
    spotlightWidth:   toNum('spotlightWidth'),
    textColor:        get('textColor'),
    textSize:         toNum('textSize'),
    keywords:         keywords,
    bookmarks:        bookmarks,
  };

  chrome.storage.sync.set(data, () => {
    const btn = document.getElementById('saveBtn');
    btn.textContent = '✓ Saved';
    btn.classList.add('saved');
    setTimeout(() => {
      btn.textContent = 'Save';
      btn.classList.remove('saved');
    }, 1800);
  });
});

// ─── Util ─────────────────────────────────────────────────────────────────────
function escHtml(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
