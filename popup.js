const DEF = {
  bgColor: '#15171c', bgBlur: 25, bgOpacity: 80, spotBlur: 50, spotOp: 95,
  overallSize: 50, textSize: 50, openInNewTab: true, posX: 50, posY: 50,
  keywords: [], bookmarks: []
};

let s = { ...DEF };

const $ = id => document.getElementById(id);

const inputs = {
  bgColor: $('bgColor'), bgOpacity: $('bgOpacity'), bgBlur: $('bgBlur'),
  spotBlur: $('spotBlur'), overallSize: $('overallSize'), textSize: $('textSize'),
  openInNewTab: $('openInNewTab'), posX: $('posX'), posY: $('posY')
};

const vals = {
  op: $('v-op'), blur: $('v-blur'), sblur: $('v-sblur'),
  size: $('v-size'), text: $('v-text'), x: $('v-x'), y: $('v-y')
};

async function init() {
  try {
    const res = await chrome.storage.sync.get(['settings']);
    if (res.settings) s = { ...DEF, ...res.settings };
  } catch(e) {}
  loadUI();
  setup();
}

function loadUI() {
  inputs.bgColor.value = s.bgColor;
  inputs.bgOpacity.value = s.bgOpacity;
  inputs.bgBlur.value = s.bgBlur;
  inputs.spotBlur.value = s.spotBlur;
  inputs.overallSize.value = s.overallSize;
  inputs.textSize.value = s.textSize;
  inputs.openInNewTab.checked = !!s.openInNewTab;
  inputs.posX.value = s.posX;
  inputs.posY.value = s.posY;
  updateVals();
  renderLists();
}

function updateVals() {
  vals.op.textContent = inputs.bgOpacity.value + '%';
  vals.size.textContent = inputs.overallSize.value + '%';
  vals.x.textContent = inputs.posX.value + '%';
  vals.y.textContent = inputs.posY.value + '%';
  
  const bgBlurPx = Math.round((inputs.bgBlur.value / 100) * 40);
  vals.blur.textContent = bgBlurPx + 'px';
  
  const sbMin = 4, sbMax = 60;
  const sbPx = Math.round(sbMin + (inputs.spotBlur.value / 100) * (sbMax - sbMin));
  vals.sblur.textContent = sbPx + 'px';
  
  const tMin = 12, tMax = 22;
  const tPx = Math.round(tMin + (inputs.textSize.value / 100) * (tMax - tMin));
  vals.text.textContent = tPx + 'px';
}

function renderLists() {
  const kList = $('keyList');
  kList.innerHTML = '';
  s.keywords.forEach((k, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span><b>${k.key}</b> → ${k.name}</span><button class="del" data-t="k" data-i="${i}">×</button>`;
    kList.appendChild(li);
  });

  const bList = $('bkList');
  bList.innerHTML = '';
  s.bookmarks.forEach((b, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${b.name}</span><button class="del" data-t="b" data-i="${i}">×</button>`;
    bList.appendChild(li);
  });
}

function save() {
  const data = {
    bgColor: inputs.bgColor.value,
    bgOpacity: parseInt(inputs.bgOpacity.value),
    bgBlur: parseInt(inputs.bgBlur.value),
    spotBlur: parseInt(inputs.spotBlur.value),
    overallSize: parseInt(inputs.overallSize.value),
    textSize: parseInt(inputs.textSize.value),
    openInNewTab: inputs.openInNewTab.checked,
    posX: parseInt(inputs.posX.value),
    posY: parseInt(inputs.posY.value),
    keywords: s.keywords,
    bookmarks: s.bookmarks
  };
  chrome.storage.sync.set({ settings: data });
}

function setup() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      $(btn.dataset.tab).classList.add('active');
    });
  });

  Object.values(inputs).forEach(inp => {
    inp.addEventListener('input', () => { updateVals(); save(); });
  });

  $('addKey').addEventListener('click', () => {
    const key = $('kKey').value.trim();
    const name = $('kName').value.trim();
    const url = $('kUrl').value.trim();
    if (key && name && url) {
      s.keywords.push({ key, name, url });
      save(); renderLists();
      $('kKey').value = ''; $('kName').value = ''; $('kUrl').value = '';
    }
  });

  $('addBk').addEventListener('click', () => {
    const name = $('bName').value.trim();
    const url = $('bUrl').value.trim();
    if (name && url) {
      s.bookmarks.push({ name, url });
      save(); renderLists();
      $('bName').value = ''; $('bUrl').value = '';
    }
  });

  document.addEventListener('click', e => {
    if (e.target.classList.contains('del')) {
      const type = e.target.dataset.t;
      const idx = parseInt(e.target.dataset.i);
      if (type === 'k') s.keywords.splice(idx, 1);
      else if (type === 'b') s.bookmarks.splice(idx, 1);
      save(); renderLists();
    }
  });
}

init();
