let settings = {
  bgColor: '#15171c',
  bgBlur: 25,
  bgOpacity: 80,
  spotlightBlur: 50,
  spotlightOpacity: 95,
  overallSize: 50,
  textSize: 50,
  openInNewTab: true,
  posX: 50,
  posY: 50,
  keywords: [],
  bookmarks: []
};

let activeKeyword = null;
let overlay, box, input, bookmarkStrip;

async function init() {
  try {
    const result = await chrome.storage.sync.get(['settings']);
    if (result.settings) {
      settings = { ...settings, ...result.settings };
    }
  } catch (e) {
    console.error('Helium: Failed to load settings', e);
  }
  createOverlay();
  setupListeners();
}

function createOverlay() {
  if (document.getElementById('helium-overlay')) return;

  overlay = document.createElement('div');
  overlay.id = 'helium-overlay';
  
  // Click outside to close
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      toggleOverlay(false);
    }
  });
  
  box = document.createElement('div');
  box.id = 'helium-box';
  
  const inputWrapper = document.createElement('div');
  inputWrapper.id = 'helium-input-wrapper';
  
  const iconSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  iconSvg.id = 'helium-icon';
  iconSvg.setAttribute('viewBox', '0 0 24 24');
  iconSvg.innerHTML = '<path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  
  input = document.createElement('input');
  input.id = 'helium-input';
  input.type = 'text';
  input.placeholder = 'Search or type a URL...';
  input.autocomplete = 'off';
  
  bookmarkStrip = document.createElement('div');
  bookmarkStrip.id = 'helium-bookmarks';
  
  inputWrapper.appendChild(iconSvg);
  inputWrapper.appendChild(input);
  box.appendChild(inputWrapper);
  box.appendChild(bookmarkStrip);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  
  applySettings();
}

function applySettings() {
  if (!box || !overlay) return;

  const overlayOpacity = Math.max(0, Math.min(0.8, settings.bgOpacity / 100));
  overlay.style.background = `rgba(0, 0, 0, ${overlayOpacity})`;
  overlay.style.backdropFilter = `blur(${mapRange(settings.bgBlur, 1, 100, 0, 40)}px)`;

  box.style.backgroundColor = settings.bgColor;
  box.style.boxShadow = `0 10px 40px rgba(0, 0, 0, ${settings.spotlightOpacity / 100})`;
  box.style.backdropFilter = `blur(${mapRange(settings.spotlightBlur, 1, 100, 4, 60)}px)`;
  
  const width = mapRange(settings.overallSize, 1, 100, 400, 820);
  box.style.width = `${width}px`;
  
  input.style.fontSize = `${mapRange(settings.textSize, 1, 100, 12, 22)}px`;
  
  renderBookmarks();
}

function mapRange(value, inMin, inMax, outMin, outMax) {
  return Math.round(((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin);
}

function renderBookmarks() {
  bookmarkStrip.innerHTML = '';
  if (!settings.bookmarks || settings.bookmarks.length === 0) {
    bookmarkStrip.style.display = 'none';
    return;
  }
  
  bookmarkStrip.style.display = 'flex';
  settings.bookmarks.slice(0, 5).forEach(bm => {
    const item = document.createElement('a');
    item.className = 'helium-bookmark-item';
    item.href = '#';
    
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${bm.url}&sz=32`;
    
    item.innerHTML = `
      <img src="${faviconUrl}" class="helium-bookmark-favicon" alt="">
      <span>${bm.name}</span>
    `;
    
    item.addEventListener('click', (e) => {
      e.preventDefault();
      if (settings.openInNewTab) {
        window.open(bm.url, '_blank');
      } else {
        window.location.href = bm.url;
      }
    });
    
    bookmarkStrip.appendChild(item);
  });
}

function toggleOverlay(show) {
  if (!overlay) return;
  
  if (show) {
    overlay.classList.add('active');
    requestAnimationFrame(() => {
        input.focus();
        input.select();
    });
  } else {
    overlay.classList.remove('active');
    setTimeout(() => {
      input.value = '';
      activeKeyword = null;
    }, 250);
  }
}

function handleSearch(query) {
  if (!query.trim()) return;
  
  let urlToOpen = null;
  
  if (activeKeyword) {
    const template = activeKeyword.url.replace('{query}', encodeURIComponent(query));
    urlToOpen = template;
  } else {
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    if (urlPattern.test(query) && query.includes('.')) {
      urlToOpen = query.startsWith('http') ? query : `https://${query}`;
    } else {
      urlToOpen = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    }
  }
  
  if (urlToOpen) {
    if (settings.openInNewTab) {
      window.open(urlToOpen, '_blank');
    } else {
      window.location.href = urlToOpen;
    }
    toggleOverlay(false);
  }
}

function setupListeners() {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.code === 'Space') {
      e.preventDefault();
      toggleOverlay(true);
    }
    
    if (e.key === 'Escape' && overlay && overlay.classList.contains('active')) {
      e.preventDefault();
      toggleOverlay(false);
    }
  });
  
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        toggleOverlay(false);
      } else if (e.key === 'Enter') {
        handleSearch(input.value);
      } else if (e.key === 'Backspace' && input.value === '' && activeKeyword) {
        activeKeyword = null;
        input.placeholder = 'Search or type a URL...';
        input.style.color = '#e2e8f0';
      }
    });
    
    input.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (!activeKeyword && val.includes(' ')) {
        const parts = val.split(' ');
        const prefix = parts[0].toLowerCase();
        const match = settings.keywords.find(k => k.key.toLowerCase() === prefix);
        
        if (match) {
          activeKeyword = match;
          const remaining = parts.slice(1).join(' ');
          input.value = remaining;
          input.placeholder = `Searching ${match.name}...`;
          return;
        }
      }
    });
  }
  
  chrome.storage.onChanged((changes, namespace) => {
    if (namespace === 'sync' && changes.settings) {
      settings = { ...settings, ...changes.settings.newValue };
      applySettings();
    }
  });
  
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(applySettings, 100);
  });
}

init();
