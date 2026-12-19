// VIEWING BACKDROP
const VIEW_BG = '#a7b1c2';

const canvas = document.getElementById('dollCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
canvas.style.backgroundColor = VIEW_BG;

// Derived structure
const ALL_SLOTS = CATALOG.flatMap((cat) =>
  cat.slots.map((slot) => ({ allowNone: true, crop: 'auto', ...slot, categoryId: cat.id }))
);
const SLOT_BY_ID = Object.fromEntries(ALL_SLOTS.map((s) => [s.id, s]));

ALL_SLOTS.forEach((slot) => {
  if (slot.type === 'color') return;
  if (!LAYER_ORDER.includes(slot.layer)) {
    console.warn(`Slot "${slot.id}" uses layer "${slot.layer}", which is missing from LAYER_ORDER.`);
  }
});

function buildDefaultLayers() {
  const layers = Object.fromEntries(LAYER_ORDER.map((l) => [l, '']));
  return { ...layers, ...DEFAULTS };
}

let activeLayers = buildDefaultLayers();
let activeBackground = '';
let activeSkin = 'sienna';
let activeEyeColor = '';
let currentCategoryId = CATALOG[0].id;
let currentSlotFilter = 'all';
let currentSubBySlot = {};

function isColorBg(value) {
  return typeof value === 'string' && value.startsWith('#');
}

// Image & palette caches
const imageCache = {};
const skinCache = {};
const recoloredEyeCache = {};
const autoCropCache = {};
const AUTO_CROP_MIN = 20;
const AUTO_CROP_PAD = 3;

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

const lumaOf = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

function getRecoloredEyeCanvas(baseImg, src, hexColor) {
  if (!hexColor) return baseImg;
  const cacheKey = `${src}::${hexColor.toLowerCase()}`;
  if (recoloredEyeCache[cacheKey]) return recoloredEyeCache[cacheKey];

  const w = baseImg.naturalWidth || baseImg.width;
  const h = baseImg.naturalHeight || baseImg.height;

  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;
  const oCtx = offscreen.getContext('2d');
  oCtx.imageSmoothingEnabled = false;
  oCtx.drawImage(baseImg, 0, 0);

  let imgData;
  try {
    imgData = oCtx.getImageData(0, 0, w, h);
  } catch (err) {
    return baseImg;
  }

  const { r: tr, g: tg, b: tb } = hexToRgb(hexColor);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const luma = lumaOf(data[i], data[i + 1], data[i + 2]);
    if (luma >= 55 && luma <= 150) {
      const shade = luma / 150;
      data[i] = Math.min(255, Math.max(0, Math.round(tr * shade)));
      data[i + 1] = Math.min(255, Math.max(0, Math.round(tg * shade)));
      data[i + 2] = Math.min(255, Math.max(0, Math.round(tb * shade)));
    }
  }

  oCtx.putImageData(imgData, 0, 0);
  recoloredEyeCache[cacheKey] = offscreen;
  return offscreen;
}

function getSkinCanvas(img, src, layer) {
  if (activeSkin === 'sienna' || !SKIN_LAYERS.includes(layer)) return img;

  const key = `${src}::${activeSkin}`;
  if (skinCache[key]) return skinCache[key];

  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);

  let imgData;
  try {
    imgData = g.getImageData(0, 0, c.width, c.height);
  } catch (err) {
    return img;
  }

  const rgb = (hex) => Object.values(hexToRgb(hex));
  const from = SKIN_TONES.sienna.ramp.map((hex) => lumaOf(...rgb(hex)));
  const to = SKIN_TONES[activeSkin].ramp.map(rgb);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const luma = lumaOf(d[i], d[i + 1], d[i + 2]);
    if (luma > SKIN_MAX_LUMA) continue;
    if (layer === 'hair') {
      const hex = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      if (!HAIRLINE_SHADES.includes(hex)) continue;
    }

    let hi = from.findIndex((l) => l >= luma);
    if (hi < 0) hi = from.length - 1;
    const lo = Math.max(0, hi - 1);
    const t = hi === lo ? 0 : Math.min(1, (luma - from[lo]) / (from[hi] - from[lo]));

    for (let k = 0; k < 3; k++) {
      d[i + k] = Math.round(to[lo][k] + (to[hi][k] - to[lo][k]) * t);
    }
  }

  g.putImageData(imgData, 0, 0);
  skinCache[key] = c;
  return c;
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    if (imageCache[src]) return resolve(imageCache[src]);

    const img = new Image();
    img.onload = () => {
      imageCache[src] = img;
      resolve(img);
    };
    img.onerror = () => {
      console.warn(`Could not load sprite: ${src}`);
      resolve(null);
    };
    img.src = src;
  });
}

let renderToken = 0;
async function renderDoll() {
  const token = ++renderToken;
  const bgSrc = activeBackground && !isColorBg(activeBackground) ? activeBackground : '';
  const [bgImg, ...images] = await Promise.all([
    loadImage(bgSrc),
    ...LAYER_ORDER.map((layer) => loadImage(activeLayers[layer]))
  ]);

  if (token !== renderToken) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, 128, 128);
  } else if (isColorBg(activeBackground)) {
    ctx.fillStyle = activeBackground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  images.forEach((img, idx) => {
    if (!img) return;
    const layerName = LAYER_ORDER[idx];
    const drawable =
      layerName === 'eyes' && activeEyeColor
        ? getRecoloredEyeCanvas(img, activeLayers.eyes, activeEyeColor)
        : getSkinCanvas(img, activeLayers[layerName], layerName);
    ctx.drawImage(drawable, 0, 0, 128, 128);
  });
}

function getAutoCrop(img, src) {
  if (autoCropCache[src] !== undefined) return autoCropCache[src];

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const scratch = document.createElement('canvas');
  scratch.width = w;
  scratch.height = h;
  const sCtx = scratch.getContext('2d');
  sCtx.drawImage(img, 0, 0);

  let data;
  try {
    data = sCtx.getImageData(0, 0, w, h).data;
  } catch (err) {
    autoCropCache[src] = null;
    return null;
  }

  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < 0) {
    autoCropCache[src] = null;
    return null;
  }

  const size = Math.min(
    Math.max(w, h),
    Math.max(AUTO_CROP_MIN, Math.max(maxX - minX + 1, maxY - minY + 1) + AUTO_CROP_PAD * 2)
  );
  const cx = (minX + maxX + 1) / 2;
  const cy = (minY + maxY + 1) / 2;
  const crop = {
    x: Math.round(Math.min(Math.max(cx - size / 2, 0), w - size)),
    y: Math.round(Math.min(Math.max(cy - size / 2, 0), h - size)),
    w: size,
    h: size
  };

  autoCropCache[src] = crop;
  return crop;
}

async function populateThumbnails() {
  const thumbCanvases = document.querySelectorAll('canvas.sprite-thumb');

  for (const tCanvas of thumbCanvases) {
    const src = tCanvas.dataset.src;
    const slot = SLOT_BY_ID[tCanvas.dataset.slot];
    const img = await loadImage(src);
    const tCtx = tCanvas.getContext('2d');
    tCtx.imageSmoothingEnabled = false;
    tCtx.clearRect(0, 0, tCanvas.width, tCanvas.height);

    if (!img) {
      tCtx.fillStyle = '#64748b';
      tCtx.font = 'bold 10px sans-serif';
      tCtx.textAlign = 'center';
      tCtx.fillText('PNG?', tCanvas.width / 2, tCanvas.height / 2 + 4);
      continue;
    }

    let crop = slot && slot.crop !== 'auto' ? slot.crop : getAutoCrop(img, src);
    if (!crop) crop = { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };

    const drawable =
      slot && slot.id === 'eyes' && activeEyeColor
        ? getRecoloredEyeCanvas(img, src, activeEyeColor)
        : getSkinCanvas(img, src, slot && slot.layer);
    tCtx.drawImage(drawable, crop.x, crop.y, crop.w, crop.h, 0, 0, tCanvas.width, tCanvas.height);
  }
}

// DOM elements
const railEl = document.getElementById('categoryRail');
const subTabsEl = document.getElementById('subCategoryTabs');
const badgeEl = document.getElementById('categoryBadge');
const itemsContainer = document.getElementById('itemsContainer');

function getSlotSubcategories(slot) {
  if (Array.isArray(slot.subcategories) && slot.subcategories.length) return slot.subcategories;
  if (typeof SLOT_SUBCATEGORIES !== 'undefined' && Array.isArray(SLOT_SUBCATEGORIES[slot.id])) {
    return SLOT_SUBCATEGORIES[slot.id];
  }
  return null;
}

function getItemSubCategory(slot, item) {
  if (item.sub) return item.sub;
  if (slot.id === 'bottoms' && typeof BOTTOM_ITEM_SUBCATEGORIES !== 'undefined') {
    return BOTTOM_ITEM_SUBCATEGORIES[item.src] || '';
  }
  return '';
}

function isSlotFilled(slot) {
  if (slot.type === 'color') return activeBackground !== '';
  return slot.allowNone && activeLayers[slot.layer] !== '';
}

function dotHtml(show) {
  return show
    ? '<span class="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-slate-900"></span>'
    : '';
}

function renderRail() {
  railEl.innerHTML = CATALOG.map((cat) => {
    const isSelected = cat.id === currentCategoryId;
    const hasFilled = ALL_SLOTS.some((s) => s.categoryId === cat.id && isSlotFilled(s));
    return `
      <button
        type="button"
        data-cat-id="${cat.id}"
        title="${cat.label}"
        aria-label="${cat.label}"
        aria-pressed="${isSelected}"
        class="cat-btn relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl flex items-center justify-center transition cursor-pointer ${
          isSelected
            ? 'bg-slate-700/20 text-indigo-300 border-2 border-indigo-500 shadow-sm ring-1 ring-indigo-500/30'
            : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-100'
        }"
      >
        <img src="${cat.icon.src}" class="w-6 h-6 sm:w-8 sm:h-8 shrink-0 pixelated" alt="${cat.label} icon" loading="lazy">
        ${dotHtml(hasFilled && !isSelected)}
      </button>
    `;
  }).join('');
}

function renderSubTabs(category) {
  if (category.slots.length === 1) {
    subTabsEl.innerHTML = `<span class="text-xs font-medium text-slate-300">${category.slots[0].label}</span>`;
    return;
  }

  const pills = [{ id: 'all', label: 'All' }, ...category.slots];

  subTabsEl.innerHTML = pills.map((pill) => {
    const isSelected = currentSlotFilter === pill.id;
    const slot = SLOT_BY_ID[pill.id];
    const filled = pill.id !== 'all' && slot && isSlotFilled(slot);
    return `
      <button
        type="button"
        data-sub-id="${pill.id}"
        aria-pressed="${isSelected}"
        class="sub-pill shrink-0 relative px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer border whitespace-nowrap flex items-center gap-1.5 ${
          isSelected
            ? 'bg-indigo-600/20 text-indigo-300 border-indigo-400'
            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
        }"
      >
        ${pill.label}
        ${filled ? '<span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>' : ''}
      </button>
    `;
  }).join('');
}

function slotSubCategoryBarHtml(slot) {
  const subs = getSlotSubcategories(slot);
  if (!subs) return '';
  const activeSub = currentSubBySlot[slot.id] || 'all';

  const pills = subs.map((sub) => {
    const isSelected = activeSub === sub.id;
    const count =
      sub.id === 'all'
        ? slot.items.length
        : slot.items.filter((item) => getItemSubCategory(slot, item) === sub.id).length;

    return `
      <button
        type="button"
        data-slot-sub="${sub.id}"
        data-slot-id="${slot.id}"
        aria-pressed="${isSelected}"
        class="slot-sub-pill shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer border whitespace-nowrap ${
          isSelected
            ? 'bg-indigo-500/25 text-indigo-200 border-indigo-400'
            : 'bg-slate-900/80 text-slate-400 border-slate-700/80 hover:text-slate-200'
        }"
      >
        ${sub.label}${sub.id === 'all' ? '' : ` <span class="text-slate-500">(${count})</span>`}
      </button>
    `;
  }).join('');

  return `
    <div class="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2.5 border-b border-slate-700/50">
      ${pills}
    </div>
  `;
}

function getBlockReason(slot, itemSrc) {
  if (!itemSrc) return '';

  if (slot.id === 'nipples' && DISALLOWED_NIPPLES_FOR_BREASTS[activeLayers.breasts]) {
    const breastItem = SLOT_BY_ID.breasts.items.find((i) => i.src === activeLayers.breasts);
    return `Not available with ${breastItem ? breastItem.name : 'this breast shape'}`;
  }

  if (BLOCKED_BY_DRESS.includes(slot.layer) && activeLayers.dresses) {
    const dress = SLOT_BY_ID.dresses.items.find((i) => i.src === activeLayers.dresses);
    return `Not available with ${dress ? dress.name : 'a dress'}`;
  }

  return '';
}

function tileClasses(isActive, isDisabled = false) {
  const state = isDisabled
    ? 'bg-slate-900/40 border-slate-800 cursor-not-allowed'
    : isActive
      ? 'bg-slate-700/90 border-indigo-400 shadow-lg ring-2 ring-indigo-400/30 cursor-pointer'
      : 'bg-slate-900/70 hover:bg-slate-800 border-slate-700/80 cursor-pointer';
  return `group relative aspect-square rounded-xl overflow-hidden flex items-center justify-center transition border-2 ${state}`;
}

function tileLabelHtml(label, isActive) {
  return `
    <span class="absolute bottom-1.5 inset-x-1.5 mx-auto w-fit max-w-[calc(100%-0.75rem)] px-2 py-0.5 rounded-md bg-slate-950/90 text-[10px] sm:text-[11px] font-medium truncate text-center border transition ${
      isActive
        ? 'border-indigo-400 text-indigo-200 shadow-sm'
        : 'border-slate-700/80 text-slate-200 group-hover:border-slate-500'
    }">
      ${label}
    </span>
  `;
}

function tileHtml({ slotId, src, label, isActive, isNone, disabledReason = '' }) {
  const isDisabled = Boolean(disabledReason);
  const tooltipText = isDisabled ? `${label} — ${disabledReason}` : label;

  const inner = isNone
    ? `<svg class="w-7 h-7 sm:w-8 sm:h-8 -mt-2 ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
         <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
       </svg>`
    : `<canvas
         width="64"
         height="64"
         data-src="${src}"
         data-slot="${slotId}"
         class="sprite-thumb w-4/5 h-4/5 -mt-2 object-contain pixelated pointer-events-none ${isDisabled ? 'opacity-40 grayscale' : ''}"
       ></canvas>`;

  const diagonalStrike = isDisabled
    ? `<svg class="pointer-events-none absolute inset-0 w-full h-full text-rose-400/80 z-10" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
         <line x1="12" y1="88" x2="88" y2="12" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
       </svg>`
    : '';

  return `
    <button
      type="button"
      data-slot="${slotId}"
      data-src="${src}"
      title="${tooltipText}"
      aria-label="${tooltipText}"
      aria-pressed="${isActive}"
      aria-disabled="${isDisabled}"
      class="item-btn ${tileClasses(isActive, isDisabled)}"
    >
      ${inner}
      ${diagonalStrike}
      ${tileLabelHtml(label, isActive)}
    </button>
  `;
}

function colorTileHtml({ slotId, color, label, isActive }) {
  return `
    <button
      type="button"
      data-slot="${slotId}"
      data-color="${color}"
      title="${label}"
      aria-pressed="${isActive}"
      class="item-btn ${tileClasses(isActive)}"
    >
      <span class="w-3/5 h-3/5 -mt-3 rounded-lg border border-slate-600 shadow-inner" style="background:${color}"></span>
      ${tileLabelHtml(label, isActive)}
    </button>
  `;
}

function customColorTileHtml(slot) {
  const isPreset = slot.items.some((i) => i.color === activeBackground);
  const isActive = isColorBg(activeBackground) && !isPreset;
  const swatch = isActive
    ? activeBackground
    : 'conic-gradient(#f87171,#fbbf24,#a3e635,#34d399,#38bdf8,#818cf8,#e879f9,#f87171)';
  const value = isColorBg(activeBackground) ? activeBackground : '#ffffff';
  return `
    <label title="Custom color" class="${tileClasses(isActive)}">
      <span class="w-3/5 h-3/5 -mt-3 rounded-full border border-slate-600" style="background:${swatch}"></span>
      ${tileLabelHtml('Custom', isActive)}
      <input id="customBgInput" type="color" value="${value}" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" aria-label="Custom background color" />
    </label>
  `;
}

function eyeColorPickerHtml() {
  const isCustom =
    activeEyeColor !== '' &&
    !EYE_PRESETS.some((p) => p.color.toLowerCase() === activeEyeColor.toLowerCase());

  const presetButtons = EYE_PRESETS.map((preset) => {
    const isSelected = preset.color.toLowerCase() === activeEyeColor.toLowerCase();
    const swatchStyle = preset.color
      ? `background:${preset.color}`
      : 'background:linear-gradient(135deg,#64748b 50%,#cbd5e1 50%)';

    return `
      <button
        type="button"
        data-eye-color="${preset.color}"
        title="${preset.name}"
        aria-pressed="${isSelected}"
        class="eye-color-btn w-7 h-7 rounded-full border-2 transition cursor-pointer ${
          isSelected ? 'border-indigo-400 scale-110 ring-2 ring-indigo-400/30' : 'border-slate-600 hover:border-slate-400'
        }"
        style="${swatchStyle}"
      ></button>
    `;
  }).join('');

  const customSwatch = isCustom
    ? activeEyeColor
    : 'conic-gradient(#f87171,#fbbf24,#a3e635,#34d399,#38bdf8,#818cf8,#e879f9,#f87171)';

  return `
    <div class="mt-3 pt-3 border-t border-slate-700/70 flex items-center justify-between gap-2 flex-wrap">
      <span class="text-[11px] font-medium text-slate-400">Eye Color</span>
      <div class="flex items-center gap-1.5 flex-wrap">
        ${presetButtons}
        <label
          title="Custom eye color"
          class="relative w-7 h-7 rounded-full border-2 overflow-hidden cursor-pointer flex items-center justify-center transition ${
            isCustom ? 'border-indigo-400 scale-110 ring-2 ring-indigo-400/30' : 'border-slate-600 hover:border-slate-400'
          }"
          style="background:${customSwatch}"
        >
          <input
            id="customEyeColorInput"
            type="color"
            value="${activeEyeColor || '#3b82f6'}"
            aria-label="Custom eye color"
            class="opacity-0 w-full h-full cursor-pointer"
          />
        </label>
      </div>
    </div>
  `;
}

function renderItems(category) {
  const visibleSlots =
    currentSlotFilter === 'all'
      ? ALL_SLOTS.filter((s) => s.categoryId === category.id)
      : ALL_SLOTS.filter((s) => s.id === currentSlotFilter);

  let html = visibleSlots.map((slot) => {
    let tiles = '';

    if (slot.type === 'color') {
      tiles += tileHtml({ slotId: slot.id, src: '', label: 'None', isActive: activeBackground === '', isNone: true });
      tiles += slot.items.map((item) =>
        item.src
          ? tileHtml({ slotId: slot.id, src: item.src, label: item.name, isActive: activeBackground === item.src })
          : colorTileHtml({ slotId: slot.id, color: item.color, label: item.name, isActive: activeBackground === item.color })
      ).join('');
      tiles += customColorTileHtml(slot);

      return `
        <section>
          <h2 class="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">${slot.label}</h2>
          <p class="text-[11px] text-slate-500 mb-2">None saves a transparent PNG. The gray behind the doll is only for viewing.</p>
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-2.5">${tiles}</div>
        </section>
      `;
    }

    if (slot.type === 'tone') {
      tiles = Object.entries(SKIN_TONES).map(([id, tone]) =>
        colorTileHtml({ slotId: slot.id, color: id, label: tone.name, isActive: activeSkin === id })
          .replace(`background:${id}`, `background:${tone.ramp[5]}`)
      ).join('');

      return `
        <section>
          <h2 class="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">${slot.label}</h2>
          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-2.5">${tiles}</div>
        </section>
      `;
    }

    const current = activeLayers[slot.layer];
    const hasSubs = Boolean(getSlotSubcategories(slot));
    const activeSub = currentSubBySlot[slot.id] || 'all';
    const filteredItems =
      hasSubs && activeSub !== 'all'
        ? slot.items.filter((item) => getItemSubCategory(slot, item) === activeSub)
        : slot.items;

    if (slot.allowNone) {
      tiles += tileHtml({ slotId: slot.id, src: '', label: 'None', isActive: current === '', isNone: true });
    }

    tiles += filteredItems.map((item) => {
      const disabledReason = getBlockReason(slot, item.src);
      return tileHtml({
        slotId: slot.id,
        src: item.src,
        label: item.name,
        isActive: current === item.src && !disabledReason,
        disabledReason
      });
    }).join('');

    const blockReason = getBlockReason(slot, filteredItems[0]?.src);
    const emptyNote =
      filteredItems.length === 0
        ? `<p class="text-[11px] text-slate-500 italic mb-2">Empty placeholder — no sprites in this subcategory yet.</p>`
        : '';

    return `
      <section>
        <h2 class="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">${slot.label}</h2>
        ${slotSubCategoryBarHtml(slot)}
        ${blockReason ? `<p class="text-[11px] text-rose-300 mb-2">${blockReason}</p>` : ''}
        ${emptyNote}
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-2.5">${tiles}</div>
      </section>
    `;
  }).join('');

  if (visibleSlots.some((s) => s.id === 'eyes')) {
    html += eyeColorPickerHtml();
  }

  itemsContainer.innerHTML = html;
}

function renderSidebar() {
  const category = CATALOG.find((c) => c.id === currentCategoryId) || CATALOG[0];
  badgeEl.textContent = category.label;

  renderRail();
  renderSubTabs(category);
  renderItems(category);
  populateThumbnails();
}

// Event Listeners
railEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.cat-btn');
  if (!btn) return;
  currentCategoryId = btn.dataset.catId;
  currentSlotFilter = 'all';
  currentSubBySlot = {};
  renderSidebar();
  itemsContainer.scrollTop = 0;
});

subTabsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.sub-pill');
  if (!btn) return;
  currentSlotFilter = btn.dataset.subId;
  currentSubBySlot = {};
  renderSidebar();
});

itemsContainer.addEventListener('click', (e) => {
  const subBtn = e.target.closest('.slot-sub-pill');
  if (subBtn) {
    currentSubBySlot[subBtn.dataset.slotId] = subBtn.dataset.slotSub || 'all';
    renderSidebar();
    return;
  }

  const eyeBtn = e.target.closest('.eye-color-btn');
  if (eyeBtn) {
    activeEyeColor = eyeBtn.dataset.eyeColor || '';
    renderSidebar();
    renderDoll();
    return;
  }

  const btn = e.target.closest('.item-btn');
  if (!btn) return;
  const slot = SLOT_BY_ID[btn.dataset.slot];
  if (!slot) return;
  if (btn.getAttribute('aria-disabled') === 'true') return;

  if (slot.type === 'color') {
    activeBackground = btn.dataset.color || btn.dataset.src || '';
  } else if (slot.type === 'tone') {
    activeSkin = btn.dataset.color;
  } else {
    activeLayers[slot.layer] = btn.dataset.src;
    if (slot.layer === 'dresses' && btn.dataset.src) {
      BLOCKED_BY_DRESS.forEach((l) => { activeLayers[l] = ''; });
    }
    if (slot.id === 'breasts' && DISALLOWED_NIPPLES_FOR_BREASTS[btn.dataset.src]) {
      activeLayers.nipples = '';
    }
  }
  renderSidebar();
  renderDoll();
});

itemsContainer.addEventListener('input', (e) => {
  if (e.target.id === 'customEyeColorInput') {
    activeEyeColor = e.target.value;
    renderDoll();
    return;
  }
  if (e.target.id !== 'customBgInput') return;
  activeBackground = e.target.value;
  renderDoll();
});

itemsContainer.addEventListener('change', (e) => {
  if (e.target.id === 'customEyeColorInput') {
    activeEyeColor = e.target.value;
    renderSidebar();
    renderDoll();
    return;
  }
  if (e.target.id !== 'customBgInput') return;
  activeBackground = e.target.value;
  renderSidebar();
  renderDoll();
});

// Modal & Export
const saveModal = document.getElementById('saveModal');
const modalPreviewImg = document.getElementById('modalPreviewImg');
const exportBgNote = document.getElementById('exportBgNote');

function describeBackground() {
  if (!activeBackground) return 'Transparent background';
  const preset = SLOT_BY_ID.bgColor.items.find((i) => (i.color || i.src) === activeBackground);
  return `Background: ${preset ? preset.name : activeBackground.toUpperCase()}`;
}

function openSaveModal() {
  modalPreviewImg.src = canvas.toDataURL('image/png');
  exportBgNote.textContent = describeBackground();
  saveModal.classList.remove('hidden');
  saveModal.classList.add('flex');
}

function closeSaveModal() {
  saveModal.classList.add('hidden');
  saveModal.classList.remove('flex');
}

document.getElementById('openSaveModalBtn').addEventListener('click', openSaveModal);
document.getElementById('closeSaveModalBtn').addEventListener('click', closeSaveModal);

saveModal.addEventListener('click', (e) => {
  if (e.target === saveModal) closeSaveModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !saveModal.classList.contains('hidden')) closeSaveModal();
});

document.getElementById('resetBtn').addEventListener('click', () => {
  activeLayers = buildDefaultLayers();
  activeBackground = '';
  activeEyeColor = '';
  activeSkin = 'sienna';
  renderSidebar();
  renderDoll();
});

function randomId(len = 8) {
  return Math.random().toString(36).slice(2, 2 + len);
}

document.getElementById('downloadBtn').addEventListener('click', () => {
  const scale = Number(document.getElementById('exportScale').value) || 4;

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = canvas.width * scale;
  exportCanvas.height = canvas.height * scale;

  const exportCtx = exportCanvas.getContext('2d');
  exportCtx.imageSmoothingEnabled = false;
  exportCtx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height);

  const link = document.createElement('a');
  link.download = `doll-${randomId()}-${exportCanvas.width}x${exportCanvas.height}.png`;
  link.href = exportCanvas.toDataURL('image/png');
  link.click();
});

// Initial boot
renderSidebar();
renderDoll();
