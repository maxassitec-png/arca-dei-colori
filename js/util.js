/* Arca dei Colori — utilità comuni, stato e archivio locale */
(function () {
  'use strict';
  const ADC = (window.ADC = window.ADC || {});

  ADC.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  ADC.lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- DOM ---------- */
  ADC.h = function (tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'text') el.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  };
  ADC.$ = (sel, root) => (root || document).querySelector(sel);

  /* ---------- Colori ---------- */
  ADC.hexToRgb = function (hex) {
    let s = String(hex).replace('#', '');
    if (s.length === 3) s = s.split('').map((c) => c + c).join('');
    const n = parseInt(s, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  ADC.rgbToHex = (r, g, b) =>
    '#' + [r, g, b].map((v) => ADC.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  ADC.rgbToHsv = function (r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) {
      if (mx === r) h = ((g - b) / d) % 6;
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, mx ? d / mx : 0, mx];
  };
  ADC.hsvToRgb = function (h, s, v) {
    const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
  };
  ADC.mixHex = function (a, b, t) {
    const A = ADC.hexToRgb(a), B = ADC.hexToRgb(b);
    return ADC.rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  };
  ADC.luma = function (hex) {
    const [r, g, b] = ADC.hexToRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };

  /* ---------- Compressione semplice (RLE a 32 bit) per l'annulla ---------- */
  ADC.pack = function (img) {
    const src = new Uint32Array(img.data.buffer, img.data.byteOffset, img.data.length >> 2);
    const n = src.length;
    let cap = Math.min(n, 8192), out = new Uint32Array(cap), o = 0, i = 0;
    while (i < n) {
      const v = src[i];
      let j = i + 1;
      while (j < n && src[j] === v) j++;
      if (o + 2 > cap) {
        if (cap >= n) { const raw = new Uint8ClampedArray(img.data); return { raw, bytes: raw.byteLength }; }
        cap = Math.min(n, cap * 2);
        const bigger = new Uint32Array(cap); bigger.set(out); out = bigger;
        if (o + 2 > cap) { const raw = new Uint8ClampedArray(img.data); return { raw, bytes: raw.byteLength }; }
      }
      out[o++] = j - i; out[o++] = v; i = j;
    }
    const rle = out.slice(0, o);
    return { rle, bytes: rle.byteLength };
  };
  ADC.unpack = function (p, w, h) {
    const img = new ImageData(w, h);
    if (p.raw) { img.data.set(p.raw); return img; }
    const dst = new Uint32Array(img.data.buffer);
    const rle = p.rle;
    let k = 0;
    for (let i = 0; i < rle.length; i += 2) { const c = rle[i]; dst.fill(rle[i + 1], k, k + c); k += c; }
    return img;
  };

  /* ---------- Impostazioni (localStorage con riserva in memoria) ---------- */
  const memStore = {};
  ADC.store = {
    get(key, def) {
      try {
        const raw = localStorage.getItem('adc.' + key);
        return raw == null ? (key in memStore ? memStore[key] : def) : JSON.parse(raw);
      } catch (e) { return key in memStore ? memStore[key] : def; }
    },
    set(key, val) {
      memStore[key] = val;
      try { localStorage.setItem('adc.' + key, JSON.stringify(val)); } catch (e) { /* solo memoria */ }
    }
  };

  /* ---------- Archivio dei lavori (IndexedDB con riserva in memoria) ---------- */
  const DB = (ADC.db = { persistent: true });
  const mem = { meta: new Map(), data: new Map() };
  let dbPromise = null;
  function openDb() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve) => {
        let done = false;
        const fail = () => { if (!done) { done = true; DB.persistent = false; resolve(null); } };
        try {
          const rq = indexedDB.open('arca-dei-colori', 1);
          rq.onupgradeneeded = () => {
            const d = rq.result;
            if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'id' });
            if (!d.objectStoreNames.contains('data')) d.createObjectStore('data', { keyPath: 'id' });
          };
          rq.onsuccess = () => { if (!done) { done = true; resolve(rq.result); } };
          rq.onerror = fail; rq.onblocked = fail;
          setTimeout(fail, 4000);
        } catch (e) { fail(); }
      });
    }
    return dbPromise;
  }
  const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const txDone = (tx) => new Promise((res, rej) => { tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej(tx.error); });

  DB.listMeta = async function () {
    const db = await openDb();
    const all = db ? await req(db.transaction('meta').objectStore('meta').getAll()) : [...mem.meta.values()];
    return all.sort((a, b) => b.updated - a.updated);
  };
  DB.getMeta = async function (id) {
    const db = await openDb();
    return db ? req(db.transaction('meta').objectStore('meta').get(id)) : mem.meta.get(id);
  };
  DB.getData = async function (id) {
    const db = await openDb();
    return db ? req(db.transaction('data').objectStore('data').get(id)) : mem.data.get(id);
  };
  DB.save = async function (meta, data) {
    const db = await openDb();
    if (!db) { mem.meta.set(meta.id, meta); if (data) mem.data.set(meta.id, data); return; }
    const tx = db.transaction(['meta', 'data'], 'readwrite');
    tx.objectStore('meta').put(meta);
    if (data) tx.objectStore('data').put(data);
    return txDone(tx);
  };
  DB.remove = async function (id) {
    const db = await openDb();
    if (!db) { mem.meta.delete(id); mem.data.delete(id); return; }
    const tx = db.transaction(['meta', 'data'], 'readwrite');
    tx.objectStore('meta').delete(id); tx.objectStore('data').delete(id);
    return txDone(tx);
  };
  DB.ready = openDb;

  /* ---------- Avvisi brevi ---------- */
  let toastTimer = 0;
  ADC.toast = function (msg, ms) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms || 2400);
  };

  /* ---------- Immagini ---------- */
  ADC.loadImage = (src) => new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im); im.onerror = () => rej(new Error('immagine non leggibile'));
    im.src = src;
  });
  ADC.svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  ADC.canvas = function (w, h, readOften) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d', readOften ? { willReadFrequently: true } : undefined);
    return { c, ctx };
  };
  ADC.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- Tavolozze ---------- */
  ADC.palettes = [
    { name: 'Arcobaleno', colors: ['#e63946', '#f3722c', '#f8961e', '#f9c74f', '#90be6d', '#43aa8b', '#2a9d8f', '#277da1', '#3a5ba0', '#6a4c93', '#b5179e', '#f15bb5'] },
    { name: 'Colori forti', colors: ['#ff1e1e', '#ff7a00', '#ffd400', '#a6e800', '#00c853', '#00d5e0', '#0091ff', '#2f2bff', '#8f00ff', '#ff00c8', '#ff2e7e', '#00bfa5'] },
    { name: 'Colori chiari', colors: ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#fde2e4', '#e2ece9', '#dfe7fd', '#fff1e6'] },
    { name: 'Vetrata', colors: ['#9b1b30', '#d7263d', '#f46036', '#f2b134', '#f7d354', '#1b998b', '#0b6e4f', '#2e86ab', '#1d3f8a', '#3c1874', '#6f2dbd', '#111d4a'] },
    { name: 'Terra Santa', colors: ['#3e2c1c', '#6b4423', '#8d5b2e', '#b07d4f', '#c9a66b', '#e3c999', '#f1e3c0', '#a44a3f', '#7a8450', '#5a6e3a', '#8fa3ad', '#d9cbb0'] },
    { name: 'Carnagione e capelli', colors: ['#fff1e6', '#ffe0cc', '#fcd3b6', '#f2c29b', '#e8b088', '#d99a6c', '#c68642', '#a9713f', '#8d5524', '#6f4320', '#4a2c17', '#2e1a0e'] },
    { name: 'Cielo e mare', colors: ['#03045e', '#023e8a', '#0077b6', '#0096c7', '#00b4d8', '#48cae4', '#90e0ef', '#ade8f4', '#caf0f8', '#e0fbfc', '#5e60ce', '#7400b8'] },
    { name: 'Giardino', colors: ['#1b4332', '#2d6a4f', '#40916c', '#52b788', '#74c69d', '#95d5b2', '#b7e4c7', '#d8f3dc', '#a7c957', '#6a994e', '#386641', '#bc4749'] },
    { name: 'Oro e porpora', colors: ['#fff3b0', '#ffe066', '#f5cb5c', '#e9b23c', '#d4a017', '#b8860b', '#8a6508', '#5c0029', '#7b1e7a', '#9d4edd', '#c77dff', '#e0aaff'] },
    { name: 'Natale', colors: ['#7f1d1d', '#b91c1c', '#dc2626', '#f87171', '#14532d', '#166534', '#22c55e', '#fde68a', '#f59e0b', '#fef3c7', '#e5e7eb', '#1e3a8a'] },
    { name: 'Bianco e nero', colors: ['#ffffff', '#f1f3f5', '#dee2e6', '#ced4da', '#adb5bd', '#868e96', '#6c757d', '#495057', '#343a40', '#212529', '#111111', '#000000'] }
  ];

  /* ---------- Stato dell'editor ---------- */
  const saved = ADC.store.get('stato', {});
  ADC.state = Object.assign(
    {
      tool: 'fill',          // fill | brush | eraser | picker | pan
      brushId: 'marker',
      color: '#e63946',
      confine: 'auto',       // free (libero) | auto (resta nei bordi) | zones (zone scelte)
      dragFill: true,        // trascina per riempire più zone
      tapUndo: true,         // tocco a due dita = annulla
      symmetry: 'off',       // off | v | h | quad | mandala
      fillStyle: 'solid',    // solid | linear | radial
      penOnly: false,
      penSeen: false,
      pressure: true,
      streamline: 0.35,
      paletteIdx: 0,
      recent: [],
      custom: [],
      brushSet: {},
      rotate: true,          // due dita girano anche il foglio
      eraserSoft: false,
      favFills: [], recentFills: [], favBrushes: [], recentBrushes: [],
      userPalettes: [],      // le palette dell'utente: [{ name, colors }]
      colorTab: 'crea',
      toneBase: null, tone: 0
    },
    saved
  );
  /* i vecchi «miei colori» diventano la prima palette personale */
  if (!ADC.state.userPalettes.length) ADC.state.userPalettes = [{ name: 'I miei colori', colors: (ADC.state.custom || []).slice() }];
  ADC.saveState = function () {
    const s = ADC.state;
    ADC.store.set('stato', {
      tool: s.tool, brushId: s.brushId, color: s.color, confine: s.confine, dragFill: s.dragFill, tapUndo: s.tapUndo, fillStyle: s.fillStyle,
      penOnly: s.penOnly, penSeen: s.penSeen, pressure: s.pressure, streamline: s.streamline,
      paletteIdx: s.paletteIdx, recent: s.recent, custom: [], brushSet: s.brushSet,
      rotate: s.rotate, eraserSoft: s.eraserSoft, favFills: s.favFills, recentFills: s.recentFills, favBrushes: s.favBrushes, recentBrushes: s.recentBrushes,
      userPalettes: s.userPalettes, colorTab: s.colorTab
    });
  };
})();
