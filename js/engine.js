/* Arca dei Colori — motore: tela, livelli, tratti, riempimento, annulla, zoom e gesti */
(function () {
  'use strict';
  const ADC = window.ADC;
  const { clamp, hexToRgb, rgbToHex } = ADC;
  const TILE = 256, MAX_LAYERS = 6, MAX_BYTES = 160 * 1024 * 1024, MAX_STEPS = 120;

  const E = (ADC.Engine = {
    N: 2048, layers: [], active: null, regions: null, hasLines: false,
    paper: '#ffffff', lineVisible: true, selection: new Set(), docVer: 0, spaceDown: false,
    view: { s: 1, tx: 0, ty: 0, fit: 1, r: 0 },
    history: { undo: [], redo: [], bytes: 0 },
    onChange: null, onHistory: null, onLayers: null, onView: null, onPick: null, onPen: null, onSelection: null
  });

  let vp, stage, paperEl, layersEl, lineCanvas, hintCanvas, guidesEl, cursorEl, selCanvas = null, selCtx = null;
  let loupe = null, loupeCtx = null, pickS = null;
  let raw, rawCtx, strokeC, strokeCtx, base, baseCtx, maskC, maskCtx;
  let maskRect = null, maskKey = '';
  let S = null, rafId = 0, layerSeq = 1, tilesN = 8, vpRect = null, atFit = true, group = null;

  /* ============ Avvio ============ */
  E.init = function (viewport) {
    vp = viewport;
    stage = ADC.h('div', { class: 'stage' });
    paperEl = ADC.h('div', { class: 'paper' });
    layersEl = ADC.h('div', { class: 'layers' });
    lineCanvas = ADC.h('canvas', { class: 'lineart' });
    hintCanvas = ADC.h('canvas', { class: 'hints' });      // numeri del «colora con i numeri»
    guidesEl = ADC.h('div', { class: 'guides' });
    stage.append(paperEl, layersEl, hintCanvas, lineCanvas, guidesEl);
    cursorEl = ADC.h('div', { class: 'brush-cursor' });
    vp.append(stage, cursorEl);
    vp.addEventListener('pointerdown', onDown);
    vp.addEventListener('pointermove', onMove);
    vp.addEventListener('pointerup', onUp);
    vp.addEventListener('pointercancel', onCancel);
    vp.addEventListener('pointerleave', () => { cursorEl.style.display = 'none'; });
    vp.addEventListener('wheel', onWheel, { passive: false });
    vp.addEventListener('contextmenu', (e) => e.preventDefault());
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((t) => vp.addEventListener(t, (e) => e.preventDefault()));
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(vp);
    else window.addEventListener('resize', onResize);
  };

  async function decode(buf) {
    const blob = new Blob([buf], { type: 'image/png' });
    if (window.createImageBitmap) { try { return await createImageBitmap(blob); } catch (e) { /* riprova sotto */ } }
    const url = URL.createObjectURL(blob);
    try { return await ADC.loadImage(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
  }

  /* Apre un lavoro: o = { size, paper, lineVisible, line (canvas col disegno su bianco), lineOpts, layers:[{name,visible,opacity,png}], active } */
  E.open = async function (o) {
    cancelStroke();
    const N = (E.N = o.size);
    tilesN = Math.ceil(N / TILE);
    stage.style.width = stage.style.height = N + 'px';
    ({ c: raw, ctx: rawCtx } = ADC.canvas(N, N, true));
    ({ c: strokeC, ctx: strokeCtx } = ADC.canvas(N, N, true));
    ({ c: base, ctx: baseCtx } = ADC.canvas(N, N, true));
    ({ c: maskC, ctx: maskCtx } = ADC.canvas(N, N, true));
    maskRect = null; maskKey = '';
    E.paper = o.paper || '#ffffff';
    paperEl.style.background = E.paper;
    E.lineVisible = o.lineVisible !== false;
    lineCanvas.width = lineCanvas.height = N;
    hintCanvas.width = hintCanvas.height = N;
    E.hints = { canvas: hintCanvas, ctx: hintCanvas.getContext('2d') };
    const lctx = lineCanvas.getContext('2d');
    lctx.clearRect(0, 0, N, N);
    E.regions = null; E.hasLines = false;
    E.selection = new Set();
    if (selCanvas) { selCanvas.remove(); selCanvas = null; selCtx = null; }
    if (o.line) {
      const reg = ADC.Regions.build(o.line, o.lineOpts);
      lctx.drawImage(reg.line, 0, 0);
      reg.line = null;
      E.hasLines = true;
      if (reg.count > 1) E.regions = reg;
    }
    lineCanvas.style.display = E.lineVisible ? '' : 'none';
    E.layers = [];
    const src = o.layers && o.layers.length ? o.layers : [{ name: 'Colore' }];
    for (const ld of src) {
      const l = makeLayer(ld.name || 'Livello');
      l.visible = ld.visible !== false;
      l.opacity = ld.opacity == null ? 1 : ld.opacity;
      if (ld.png) {
        try {
          const bmp = await decode(ld.png);
          l.ctx.drawImage(bmp, 0, 0, N, N);
          l.png = ld.png; l.pngVer = l.ver;
        } catch (e) { /* livello illeggibile: resta vuoto */ }
      }
      E.layers.push(l);
    }
    E.active = E.layers[clamp(o.active || 0, 0, E.layers.length - 1)];
    syncLayerDom();
    E.history = { undo: [], redo: [], bytes: 0 };
    group = null;
    E.setGuides(ADC.state.symmetry);
    E.fit();
    notifyHistory();
  };

  E.close = function () {
    cancelStroke();
    E.layers = []; E.active = null; E.regions = null;
    if (layersEl) layersEl.replaceChildren();
    E.history = { undo: [], redo: [], bytes: 0 };
  };

  /* ============ Livelli ============ */
  function makeLayer(name) {
    const { c, ctx } = ADC.canvas(E.N, E.N, true);
    c.className = 'layer';
    return { id: layerSeq++, name, canvas: c, ctx, visible: true, opacity: 1, ver: 1, png: null, pngVer: 0 };
  }
  function syncLayerDom() {
    layersEl.replaceChildren(...E.layers.map((l) => l.canvas));
    for (const l of E.layers) { l.canvas.style.opacity = l.opacity; l.canvas.style.display = l.visible ? '' : 'none'; }
    if (E.onLayers) E.onLayers();
  }
  function changed() { E.docVer++; if (E.onChange) E.onChange(); }
  const fullRect = () => ({ x: 0, y: 0, w: E.N, h: E.N });

  E.setActive = function (l) { E.active = l; if (E.onLayers) E.onLayers(); };
  E.addLayer = function () {
    if (E.layers.length >= MAX_LAYERS) { ADC.toast('Puoi avere al massimo ' + MAX_LAYERS + ' livelli.'); return; }
    let num = E.layers.length + 1;
    while (E.layers.some((x) => x.name === 'Livello ' + num)) num++;
    const l = makeLayer('Livello ' + num);
    const idx = E.layers.indexOf(E.active) + 1;
    const prev = E.active;
    E.layers.splice(idx, 0, l); E.active = l; syncLayerDom();
    pushHistory({
      bytes: 0,
      undo() { E.layers.splice(E.layers.indexOf(l), 1); E.active = E.layers.includes(prev) ? prev : E.layers[0]; syncLayerDom(); },
      redo() { E.layers.splice(Math.min(idx, E.layers.length), 0, l); E.active = l; syncLayerDom(); }
    });
    changed();
  };
  E.removeLayer = function (l) {
    if (E.layers.length <= 1) { ADC.toast('Serve almeno un livello.'); return; }
    const idx = E.layers.indexOf(l);
    const drop = () => { const i = E.layers.indexOf(l); E.layers.splice(i, 1); if (E.active === l) E.active = E.layers[Math.max(0, i - 1)]; syncLayerDom(); };
    drop();
    pushHistory({ bytes: E.N * E.N * 4, undo() { E.layers.splice(Math.min(idx, E.layers.length), 0, l); E.active = l; syncLayerDom(); }, redo: drop });
    changed();
  };
  E.moveLayer = function (l, dir) {
    const i = E.layers.indexOf(l), j = i + dir;
    if (j < 0 || j >= E.layers.length) return;
    const swap = () => { const a = E.layers.indexOf(l), b = a + dir; [E.layers[a], E.layers[b]] = [E.layers[b], E.layers[a]]; syncLayerDom(); };
    const back = () => { const a = E.layers.indexOf(l), b = a - dir; [E.layers[a], E.layers[b]] = [E.layers[b], E.layers[a]]; syncLayerDom(); };
    swap();
    pushHistory({ bytes: 0, undo: back, redo: swap });
    changed();
  };
  E.mergeDown = function (l) {
    const i = E.layers.indexOf(l);
    if (i <= 0) return;
    const below = E.layers[i - 1], N = E.N;
    const before = ADC.pack(below.ctx.getImageData(0, 0, N, N));
    const pe = pixelEntry(below, fullRect(), before);
    below.ctx.globalAlpha = l.opacity; below.ctx.drawImage(l.canvas, 0, 0); below.ctx.globalAlpha = 1;
    below.ver++;
    E.layers.splice(i, 1); E.active = below; syncLayerDom();
    pushHistory({
      bytes: pe.bytes + N * N * 4,
      undo() { pe.undo(); E.layers.splice(Math.min(i, E.layers.length), 0, l); E.active = l; syncLayerDom(); },
      redo() { pe.redo(); E.layers.splice(E.layers.indexOf(l), 1); E.active = below; syncLayerDom(); }
    });
    changed();
  };
  E.clearLayer = function (l) {
    const N = E.N;
    const before = ADC.pack(l.ctx.getImageData(0, 0, N, N));
    l.ctx.clearRect(0, 0, N, N); l.ver++;
    pushHistory(pixelEntry(l, fullRect(), before));
    changed();
  };
  E.clearAll = function () {
    beginGroup();
    for (const l of E.layers) E.clearLayer(l);
    endGroup();
  };
  E.setLayerProp = function (l, key, val) {
    l[key] = val;
    l.canvas.style.opacity = l.opacity; l.canvas.style.display = l.visible ? '' : 'none';
    changed();
  };
  E.addImageLayer = function (img) {
    if (E.layers.length >= MAX_LAYERS) { ADC.toast('Puoi avere al massimo ' + MAX_LAYERS + ' livelli.'); return; }
    E.addLayer();
    const l = E.active, N = E.N;
    const k = Math.min(N / img.width, N / img.height);
    const w = img.width * k, h = img.height * k;
    l.ctx.drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
    l.name = 'Immagine'; l.ver++;
    if (E.onLayers) E.onLayers();
    changed();
  };
  E.setPaper = function (c) { E.paper = c; paperEl.style.background = c; changed(); };
  E.setLineVisible = function (v) { E.lineVisible = v; lineCanvas.style.display = v ? '' : 'none'; changed(); };

  /* ============ Cronologia (annulla / ripeti) ============ */
  function notifyHistory() { if (E.onHistory) E.onHistory(E.history.undo.length, E.history.redo.length); }
  function pushHistory(en) {
    if (group) { group.push(en); return; }
    const H = E.history;
    H.undo.push(en); H.bytes += en.bytes || 0;
    for (const r of H.redo) H.bytes -= r.bytes || 0;
    H.redo.length = 0;
    while ((H.bytes > MAX_BYTES || H.undo.length > MAX_STEPS) && H.undo.length > 1) H.bytes -= H.undo.shift().bytes || 0;
    notifyHistory();
  }
  function beginGroup() { if (!group) group = []; }
  function endGroup() {
    const g = group; group = null;
    if (!g || !g.length) return;
    if (g.length === 1) { pushHistory(g[0]); return; }
    pushHistory({
      bytes: g.reduce((a, en) => a + (en.bytes || 0), 0),
      undo() { for (let i = g.length - 1; i >= 0; i--) g[i].undo(); },
      redo() { for (const en of g) en.redo(); }
    });
  }
  function pixelEntry(layer, r, packed) {
    const en = { bytes: packed.bytes, data: packed };
    en.undo = en.redo = function () {
      const cur = ADC.pack(layer.ctx.getImageData(r.x, r.y, r.w, r.h));
      layer.ctx.putImageData(ADC.unpack(en.data, r.w, r.h), r.x, r.y);
      E.history.bytes += cur.bytes - en.bytes;
      en.data = cur; en.bytes = cur.bytes; layer.ver++;
    };
    return en;
  }
  E.undo = function () {
    if (S) return false;
    const H = E.history, en = H.undo.pop();
    if (!en) return false;
    en.undo(); H.redo.push(en);
    changed(); notifyHistory();
    return true;
  };
  E.redo = function () {
    if (S) return false;
    const H = E.history, en = H.redo.pop();
    if (!en) return false;
    en.redo(); H.undo.push(en);
    changed(); notifyHistory();
    return true;
  };
  function discardLast() {
    if (E.undo()) { const en = E.history.redo.pop(); if (en) E.history.bytes -= en.bytes || 0; notifyHistory(); }
  }

  /* ============ Vista: zoom e spostamento ============ */
  function measure() { vpRect = vp.getBoundingClientRect(); }
  function computeFit() { E.view.fit = Math.max(0.02, (Math.min(vpRect.width, vpRect.height) * 0.95) / E.N); }
  const PI2 = Math.PI * 2;
  const normAngle = (a) => { a = a % PI2; if (a > Math.PI) a -= PI2; else if (a <= -Math.PI) a += PI2; return a; };
  function applyView() {
    const v = E.view;
    stage.style.transform = `translate(${v.tx}px,${v.ty}px) rotate(${v.r}rad) scale(${v.s})`;
    if (E.onView) E.onView(v.s / v.fit, v.r);
  }
  /* posizione sullo schermo del centro del foglio (tiene conto della rotazione) */
  function artCenter() {
    const v = E.view, c = E.N / 2, cs = Math.cos(v.r), sn = Math.sin(v.r);
    return [v.tx + v.s * (c * cs - c * sn), v.ty + v.s * (c * sn + c * cs)];
  }
  function setCenter(cx, cy) {
    const v = E.view, c = E.N / 2, cs = Math.cos(v.r), sn = Math.sin(v.r);
    v.tx = cx - v.s * (c * cs - c * sn); v.ty = cy - v.s * (c * sn + c * cs);
  }
  function clampPan() {
    const v = E.view, half = (E.N * v.s) / 2, m = 90;
    const [cx, cy] = artCenter();
    setCenter(clamp(cx, m - half, vpRect.width - m + half), clamp(cy, m - half, vpRect.height - m + half));
  }
  /* tutto il foglio nello schermo; raddrizza anche il foglio, a meno che keepRot sia true */
  E.fit = function (keepRot) {
    measure();
    if (!vpRect.width || !vpRect.height) return;
    computeFit();
    const v = E.view;
    if (keepRot !== true) v.r = 0;
    v.s = v.fit;
    setCenter(vpRect.width / 2, vpRect.height / 2);
    atFit = true; applyView();
  };
  function zoomAt(cx, cy, f) {
    const v = E.view;
    const ns = clamp(v.s * f, v.fit * 0.5, v.fit * 24), k = ns / v.s;
    v.tx = cx - (cx - v.tx) * k; v.ty = cy - (cy - v.ty) * k; v.s = ns;
    atFit = false; clampPan(); applyView();
  }
  E.zoomBy = function (f) { measure(); zoomAt(vpRect.width / 2, vpRect.height / 2, f); };
  /* gira il foglio attorno a un punto dello schermo */
  function rotateAt(cx, cy, d) {
    const v = E.view, cs = Math.cos(d), sn = Math.sin(d), dx = v.tx - cx, dy = v.ty - cy;
    v.tx = cx + dx * cs - dy * sn; v.ty = cy + dx * sn + dy * cs; v.r = normAngle(v.r + d);
    atFit = false; clampPan(); applyView();
  }
  E.rotateBy = function (deg) { measure(); rotateAt(vpRect.width / 2, vpRect.height / 2, (deg * Math.PI) / 180); };
  E.straighten = function () { measure(); rotateAt(vpRect.width / 2, vpRect.height / 2, -E.view.r); };
  /* a fine gesto, se il foglio è quasi dritto (o quasi a 90°) si mette dritto da solo */
  function snapRotation(cx, cy) {
    const q = Math.PI / 2, near = Math.round(E.view.r / q) * q, d = near - E.view.r;
    if (d !== 0 && Math.abs(d) < 0.1) rotateAt(cx, cy, d);
  }
  function onResize() {
    if (!E.active) return;
    measure();
    if (!vpRect.width || !vpRect.height) return;
    if (atFit) E.fit(true); else { computeFit(); clampPan(); applyView(); }
  }
  function onWheel(e) {
    e.preventDefault();
    if (!E.active) return;
    measure();
    zoomAt(e.clientX - vpRect.left, e.clientY - vpRect.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0018)));
  }
  function toArtXY(cx, cy) {
    const v = E.view, dx = cx - vpRect.left - v.tx, dy = cy - vpRect.top - v.ty, cs = Math.cos(v.r), sn = Math.sin(v.r);
    return { x: (dx * cs + dy * sn) / v.s, y: (-dx * sn + dy * cs) / v.s };
  }
  function regionAt(x, y) {
    const N = E.N;
    x |= 0; y |= 0;
    if (!E.regions || x < 0 || y < 0 || x >= N || y >= N) return 0;
    return E.regions.labels[y * N + x];
  }

  /* Guide di simmetria */
  E.setGuides = function (mode) {
    if (!guidesEl) return;
    const N = E.N, c = N / 2;
    let lines = '';
    const ln = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    if (mode === 'v' || mode === 'quad') lines += ln(c, 0, c, N);
    if (mode === 'h' || mode === 'quad') lines += ln(0, c, N, c);
    if (mode === 'mandala') for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 8, dx = Math.cos(a) * N, dy = Math.sin(a) * N; lines += ln(c - dx, c - dy, c + dx, c + dy); }
    guidesEl.innerHTML = lines
      ? `<svg viewBox="0 0 ${N} ${N}" width="${N}" height="${N}"><g stroke="#2f6fed" stroke-width="${N / 600}" stroke-dasharray="${N / 90} ${N / 90}" opacity=".75">${lines}</g></svg>`
      : '';
  };
  function symTransforms(mode) {
    const c = E.N / 2, id = (x, y) => [x, y];
    if (mode === 'v') return [id, (x, y) => [2 * c - x, y]];
    if (mode === 'h') return [id, (x, y) => [x, 2 * c - y]];
    if (mode === 'quad') return [id, (x, y) => [2 * c - x, y], (x, y) => [x, 2 * c - y], (x, y) => [2 * c - x, 2 * c - y]];
    if (mode === 'mandala') {
      const out = [];
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4, cs = Math.cos(a), sn = Math.sin(a);
        out.push((x, y) => { const dx = x - c, dy = y - c; return [c + dx * cs - dy * sn, c + dx * sn + dy * cs]; });
        out.push((x, y) => { const dx = c - x, dy = y - c; return [c + dx * cs - dy * sn, c + dx * sn + dy * cs]; });
      }
      return out;
    }
    return [id];
  }

  /* ============ Zone scelte ============ */
  function ensureSel() {
    if (selCanvas) return;
    const o = ADC.canvas(E.N, E.N, true);
    selCanvas = o.c; selCtx = o.ctx; selCanvas.className = 'selection';
    stage.insertBefore(selCanvas, lineCanvas);
  }
  let stripe = null;
  function drawSelection() {
    if (!E.selection.size) { if (selCanvas) selCanvas.style.display = 'none'; return; }
    ensureSel();
    const N = E.N;
    selCanvas.style.display = '';
    selCtx.clearRect(0, 0, N, N);
    const r = ADC.Regions.fillMask(E.regions, [...E.selection], selCtx);
    if (!r) return;
    if (!stripe) {
      const t = ADC.canvas(24, 24);
      t.ctx.fillStyle = 'rgba(47,111,237,0.20)'; t.ctx.fillRect(0, 0, 24, 24);
      t.ctx.strokeStyle = 'rgba(47,111,237,0.65)'; t.ctx.lineWidth = 4;
      t.ctx.beginPath(); t.ctx.moveTo(-6, 18); t.ctx.lineTo(18, -6); t.ctx.moveTo(6, 30); t.ctx.lineTo(30, 6); t.ctx.stroke();
      stripe = t.c;
    }
    selCtx.save();
    selCtx.beginPath(); selCtx.rect(r.x, r.y, r.w, r.h); selCtx.clip();
    selCtx.globalCompositeOperation = 'source-in';
    selCtx.fillStyle = selCtx.createPattern(stripe, 'repeat');
    selCtx.fillRect(r.x, r.y, r.w, r.h);
    selCtx.restore();
  }
  E.toggleSelect = function (ax, ay) {
    const id = regionAt(ax, ay);
    if (!id) return;
    if (E.selection.has(id)) E.selection.delete(id); else E.selection.add(id);
    drawSelection();
    if (E.onSelection) E.onSelection(E.selection.size);
  };
  E.clearSelection = function () {
    E.selection.clear(); drawSelection();
    if (E.onSelection) E.onSelection(0);
  };
  E.showSelection = function (on) { if (selCanvas) selCanvas.style.display = on && E.selection.size ? '' : 'none'; };

  /* ============ Riempimento ============ */
  function shader(color, style, bx, by, bw, bh, tx, ty) {
    const [r, g, b] = hexToRgb(color);
    const u32 = (R, G, B) => ((255 << 24) | (B << 16) | (G << 8) | R) >>> 0;
    if (ADC.Fills && ADC.Fills.has(style)) return ADC.Fills.shader(style, color, E.N);
    if (style !== 'linear' && style !== 'radial') { const v = u32(r, g, b); return () => v; }
    let c1, c2;                                       // c1 = punto di luce, c2 = colore pieno
    if (ADC.luma(color) > 0.88) { c1 = [r, g, b]; c2 = hexToRgb(ADC.mixHex(color, '#8d99ae', 0.4)); }
    else { c1 = hexToRgb(ADC.mixHex(color, '#ffffff', 0.62)); c2 = [r, g, b]; }
    const mix = (t) => u32((c1[0] + (c2[0] - c1[0]) * t) | 0, (c1[1] + (c2[1] - c1[1]) * t) | 0, (c1[2] + (c2[2] - c1[2]) * t) | 0);
    if (style === 'linear') { const den = Math.max(1, bh - 1); return (x, y) => mix((y - by) / den); }
    const md = Math.max(Math.hypot(tx - bx, ty - by), Math.hypot(tx - bx - bw, ty - by), Math.hypot(tx - bx, ty - by - bh), Math.hypot(tx - bx - bw, ty - by - bh), 1);
    return (x, y) => { const t = Math.hypot(x - tx, y - ty) / md; return mix(t > 1 ? 1 : t); };
  }

  E.fillAt = function (ax, ay, color, style) {
    const layer = E.active, N = E.N;
    if (!layer) return false;
    if (!layer.visible) { ADC.toast('Questo livello è nascosto: rendilo visibile per colorare.'); return false; }
    const x = Math.floor(ax), y = Math.floor(ay);
    if (x < 0 || y < 0 || x >= N || y >= N) return false;
    if (E.regions) {
      const reg = E.regions, id = reg.labels[y * N + x];
      if (!id) return false;
      const x0 = reg.bbox[id * 4], y0 = reg.bbox[id * 4 + 1], w = reg.bbox[id * 4 + 2] - x0 + 1, h = reg.bbox[id * 4 + 3] - y0 + 1;
      const img = layer.ctx.getImageData(x0, y0, w, h);
      const before = ADC.pack(img);
      const px = new Uint32Array(img.data.buffer);
      const sh = shader(color, style, x0, y0, w, h, x, y), labels = reg.labels;
      for (let yy = 0; yy < h; yy++) {
        let i = (y0 + yy) * N + x0, j = yy * w;
        for (let xx = 0; xx < w; xx++, i++, j++) if (labels[i] === id) px[j] = sh(x0 + xx, y0 + yy);
      }
      layer.ctx.putImageData(img, x0, y0);
      layer.ver++;
      pushHistory(pixelEntry(layer, { x: x0, y: y0, w, h }, before));
      changed();
      return true;
    }
    return floodFill(layer, x, y, color, style);
  };

  /* Secchiello classico per la tela libera: si ferma dove cambia il colore */
  function floodFill(layer, sx, sy, color, style) {
    const N = E.N, n = N * N;
    const comp = E.compose({ lines: true });
    const px = new Uint32Array(comp.getContext('2d').getImageData(0, 0, N, N).data.buffer);
    const seed = px[sy * N + sx], sr = seed & 255, sg = (seed >> 8) & 255, sb = (seed >> 16) & 255, tol = 42;
    const match = (i) => {
      const v = px[i];
      return Math.abs((v & 255) - sr) <= tol && Math.abs(((v >> 8) & 255) - sg) <= tol && Math.abs(((v >> 16) & 255) - sb) <= tol;
    };
    const mask = new Uint8Array(n), stack = new Int32Array(n);
    let sp = 0, x0 = sx, x1 = sx, y0 = sy, y1 = sy;
    const start = sy * N + sx;
    mask[start] = 1; stack[sp++] = start;
    while (sp) {
      const i = stack[--sp], x = i % N, y = (i / N) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && !mask[i - 1] && match(i - 1)) { mask[i - 1] = 1; stack[sp++] = i - 1; }
      if (x < N - 1 && !mask[i + 1] && match(i + 1)) { mask[i + 1] = 1; stack[sp++] = i + 1; }
      if (y > 0 && !mask[i - N] && match(i - N)) { mask[i - N] = 1; stack[sp++] = i - N; }
      if (y < N - 1 && !mask[i + N] && match(i + N)) { mask[i + N] = 1; stack[sp++] = i + N; }
    }
    /* due pixel in più sotto i bordi, per non lasciare aloni */
    for (let pass = 1; pass <= 2; pass++) {
      x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(N - 1, x1 + 1); y1 = Math.min(N - 1, y1 + 1);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          if (mask[i]) continue;
          if ((x > 0 && mask[i - 1] === pass) || (x < N - 1 && mask[i + 1] === pass) || (y > 0 && mask[i - N] === pass) || (y < N - 1 && mask[i + N] === pass)) mask[i] = pass + 1;
        }
      }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const img = layer.ctx.getImageData(x0, y0, w, h);
    const before = ADC.pack(img);
    const out = new Uint32Array(img.data.buffer);
    const sh = shader(color, style, x0, y0, w, h, sx, sy);
    for (let yy = 0; yy < h; yy++) {
      let i = (y0 + yy) * N + x0, j = yy * w;
      for (let xx = 0; xx < w; xx++, i++, j++) if (mask[i]) out[j] = sh(x0 + xx, y0 + yy);
    }
    layer.ctx.putImageData(img, x0, y0);
    layer.ver++;
    pushHistory(pixelEntry(layer, { x: x0, y: y0, w, h }, before));
    changed();
    return true;
  }

  /* Contagocce: colore visibile nel punto (senza le linee nere) */
  E.pickAt = function (ax, ay) {
    const x = Math.floor(ax), y = Math.floor(ay), N = E.N;
    if (x < 0 || y < 0 || x >= N || y >= N) return null;
    let [r, g, b] = hexToRgb(E.paper);
    for (const l of E.layers) {
      if (!l.visible) continue;
      const d = l.ctx.getImageData(x, y, 1, 1).data, a = (d[3] / 255) * l.opacity;
      r = d[0] * a + r * (1 - a); g = d[1] * a + g * (1 - a); b = d[2] * a + b * (1 - a);
    }
    return rgbToHex(r, g, b);
  };

  /* Quanto colore c'è già in un punto (0 = niente, 1 = coperto) */
  E.coverAt = function (ax, ay) {
    const x = Math.floor(ax), y = Math.floor(ay), N = E.N;
    if (x < 0 || y < 0 || x >= N || y >= N) return 0;
    let free = 1;
    for (const l of E.layers) { if (!l.visible) continue; free *= 1 - (l.ctx.getImageData(x, y, 1, 1).data[3] / 255) * l.opacity; }
    return 1 - free;
  };
  E.regionAt = (ax, ay) => regionAt(ax, ay);

  /* Immagine finale */
  E.compose = function (o) {
    o = o || {};
    const n = o.size || E.N;
    const { c, ctx } = ADC.canvas(n, n);
    ctx.imageSmoothingQuality = 'high';
    if (o.paper !== false) { ctx.fillStyle = E.paper; ctx.fillRect(0, 0, n, n); }
    if (o.colors !== false) {
      for (const l of E.layers) {
        if (!l.visible) continue;
        ctx.globalAlpha = l.opacity; ctx.drawImage(l.canvas, 0, 0, n, n);
      }
    }
    ctx.globalAlpha = 1;
    if (o.lines !== false && E.hasLines && (E.lineVisible || o.forceLines)) ctx.drawImage(lineCanvas, 0, 0, n, n);
    return c;
  };

  E.serialize = async function () {
    const out = [];
    for (const l of E.layers) {
      if (!l.png || l.pngVer !== l.ver) {
        const ver = l.ver;
        const blob = await new Promise((r) => l.canvas.toBlob(r, 'image/png'));
        l.png = await blob.arrayBuffer(); l.pngVer = ver;
      }
      out.push({ name: l.name, visible: l.visible, opacity: l.opacity, png: l.png });
    }
    return { size: E.N, paper: E.paper, lineVisible: E.lineVisible, active: Math.max(0, E.layers.indexOf(E.active)), layers: out };
  };

  /* ============ Tratti ============ */
  function pressureOf(e) {
    if (e.pointerType === 'pen' && ADC.state.pressure) {
      const p = e.pressure;
      return p > 0 ? clamp(Math.pow(p, 0.7) * 1.25, 0.04, 1) : 0.5;
    }
    return 1;
  }
  function setMask(ids) {
    const key = ids.slice().sort((a, b) => a - b).join(',');
    if (key === maskKey) return;
    if (maskRect) maskCtx.clearRect(maskRect.x, maskRect.y, maskRect.w, maskRect.h);
    maskRect = ADC.Regions.fillMask(E.regions, ids, maskCtx);
    maskKey = key;
  }

  function beginStroke(e, tool, isTouch) {
    if (S) cancelStroke();
    const st = ADC.state, layer = E.active;
    if (!layer) return;
    if (!layer.visible) { ADC.toast('Questo livello è nascosto: rendilo visibile per disegnare.'); return; }
    const erase = tool === 'eraser';
    const brush = erase ? ADC.Brushes.currentEraser() : ADC.Brushes.byId(st.brushId);
    const bs = ADC.Brushes.settings(brush);
    const a = toArtXY(e.clientX, e.clientY);
    const smudging = brush.special === 'smudge';
    S = {
      id: e.pointerId, isTouch, erase, brush, layer,
      size: bs.size * (E.N / 2048), opacity: erase ? 1 : bs.opacity, color: st.color,
      pen: e.pointerType === 'pen', sym: smudging ? symTransforms('off') : symTransforms(st.symmetry), mask: false,
      tips: brush.special && !smudging ? null : ADC.Brushes.tips(brush, erase || smudging ? '#000000' : st.color),
      grain: ADC.Brushes.grain(brush, strokeCtx),
      stream: clamp(st.streamline * (brush.special ? 0.5 : 1), 0, 0.85),
      pts: [], dirty: null, bbox: null, tiles: new Uint8Array(tilesN * tilesN),
      gap: 0, cx: 0, cy: 0, cp: 1, dist: 0, fx: 0, fy: 0, fp: 1, ang: 0, smx: null, smy: null,
      sx: e.clientX, sy: e.clientY, t0: performance.now(), moved: false, zonesTap: false
    };
    if (E.regions && st.confine === 'auto') {
      const ids = new Set();
      for (const T of S.sym) { const p = T(a.x, a.y), id = regionAt(p[0], p[1]); if (id) ids.add(id); }
      if (ids.size) { setMask([...ids]); S.mask = true; }
    } else if (E.regions && st.confine === 'zones' && E.selection.size) {
      setMask([...E.selection]); S.mask = true; S.zonesTap = true;
    }
    rawCtx.globalCompositeOperation = 'source-over';
    addPoint(a.x, a.y, pressureOf(e), true);
    requestFlush();
  }

  function diam(p) {
    const b = S.brush;
    let d = S.size * (1 - b.pSize * (1 - p));
    if (b.taper && !S.pen) d *= 0.4 + 0.6 * clamp(S.dist / (S.size * 1.4), 0, 1);
    return Math.max(0.7, d);
  }
  function grow(x, y, r) {
    const d = S.dirty;
    if (!d) S.dirty = { x0: x - r, y0: y - r, x1: x + r, y1: y + r };
    else { if (x - r < d.x0) d.x0 = x - r; if (y - r < d.y0) d.y0 = y - r; if (x + r > d.x1) d.x1 = x + r; if (y + r > d.y1) d.y1 = y + r; }
  }
  /* Sfumino: prende il colore che c'è un passo indietro e lo trascina in avanti */
  let smC = null, smCtx = null;
  function smudge(x, y, d) {
    const r = d / 2;
    if (S.smx == null) { S.smx = x; S.smy = y; return; }
    flush();                                             // il livello deve mostrare ciò che è già stato trascinato
    const D = Math.ceil(d) + 2;
    if (!smC || smC.width < D) { const o = ADC.canvas(Math.ceil(D * 1.5), Math.ceil(D * 1.5)); smC = o.c; smCtx = o.ctx; }
    const g = smCtx;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, D, D);
    g.drawImage(S.layer.canvas, S.smx - r, S.smy - r, d, d, 0, 0, d, d);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(S.tips.get(d), 0, 0, d, d);
    g.globalCompositeOperation = 'source-over';
    /* sotto la punta il colore trascinato prende il posto di quello di prima (non si somma), così la scia si spegne da sola */
    rawCtx.globalAlpha = 1;
    rawCtx.globalCompositeOperation = 'destination-out';
    rawCtx.drawImage(S.tips.get(d), x - r, y - r, d, d);
    rawCtx.globalCompositeOperation = 'source-over';
    rawCtx.drawImage(smC, 0, 0, d, d, x - r, y - r, d, d);
    grow(x, y, r + 2);
    S.smx = x; S.smy = y;
  }
  function stamp(x, y, p) {
    const b = S.brush, d = diam(p), half = d / 2;
    if (b.special === 'smudge') { smudge(x, y, d); return; }
    const alpha = clamp(b.flow * (1 - (b.pFlow || 0) * (1 - p)), 0.01, 1);
    for (const T of S.sym) {
      const q = T(x, y), X = q[0], Y = q[1];
      if (b.special === 'glitter') ADC.Brushes.glitter(rawCtx, X, Y, d, S.color);
      else if (b.special === 'spray') ADC.Brushes.spray(rawCtx, X, Y, d, S.color, alpha);
      else {
        const tip = S.tips.get(d);
        rawCtx.globalAlpha = alpha;
        if (b.rotate || b.follow) {
          /* rotate: punta girata a caso (pastelli, carboncino); follow: punta piatta che segue la direzione del tratto */
          const an = b.rotate ? Math.random() * 6.283 : S.ang, cs = Math.cos(an), sn = Math.sin(an);
          rawCtx.setTransform(cs, sn, -sn, cs, X, Y); rawCtx.drawImage(tip, -half, -half, d, d); rawCtx.setTransform(1, 0, 0, 1, 0, 0);
        } else rawCtx.drawImage(tip, X - half, Y - half, d, d);
      }
      grow(X, Y, half + 2);
    }
    rawCtx.globalAlpha = 1;
  }
  function lineTo(x1, y1, p1) {
    const dx = x1 - S.cx, dy = y1 - S.cy, dist = Math.hypot(dx, dy);
    if (dist > 0) {
      if (dist > 0.4) S.ang = Math.atan2(dy, dx);
      let pos = 0, remain = dist;
      while (remain >= S.gap) {
        pos += S.gap; remain -= S.gap;
        const f = pos / dist, p = S.cp + (p1 - S.cp) * f;
        S.dist += S.gap;
        stamp(S.cx + dx * f, S.cy + dy * f, p);
        S.gap = Math.max(0.5, S.brush.spacing * diam(p));
      }
      S.gap -= remain; S.dist += remain;
    }
    S.cx = x1; S.cy = y1; S.cp = p1;
  }
  function curveTo(c, e) {
    const ax = S.cx, ay = S.cy, ap = S.cp;
    const len = Math.hypot(c.x - ax, c.y - ay) + Math.hypot(e.x - c.x, e.y - c.y);
    const steps = clamp(Math.ceil(len / 3), 1, 80);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      lineTo(u * u * ax + 2 * u * t * c.x + t * t * e.x, u * u * ay + 2 * u * t * c.y + t * t * e.y, u * u * ap + 2 * u * t * c.p + t * t * e.p);
    }
  }
  function addPoint(x, y, p, first) {
    if (first) {
      S.fx = x; S.fy = y; S.fp = p;
      S.pts.push({ x, y, p });
      S.cx = x; S.cy = y; S.cp = p;
      stamp(x, y, p);
      S.gap = Math.max(0.5, S.brush.spacing * diam(p));
      return;
    }
    const k = 1 - S.stream;
    S.fx += (x - S.fx) * k; S.fy += (y - S.fy) * k; S.fp += (p - S.fp) * 0.6;
    const pts = S.pts, last = pts[pts.length - 1];
    if (Math.hypot(S.fx - last.x, S.fy - last.y) < 0.6) return;
    const P = { x: S.fx, y: S.fy, p: S.fp };
    pts.push(P);
    const n = pts.length;
    if (n === 2) lineTo((pts[0].x + P.x) / 2, (pts[0].y + P.y) / 2, (pts[0].p + P.p) / 2);
    else {
      const b = pts[n - 2];
      curveTo(b, { x: (b.x + P.x) / 2, y: (b.y + P.y) / 2, p: (b.p + P.p) / 2 });
      if (n > 3) pts.shift();
    }
  }
  function requestFlush() {
    if (!rafId) rafId = requestAnimationFrame(() => { rafId = 0; flush(); });
  }
  function flush() {
    if (!S || !S.dirty) return;
    const N = E.N, d = S.dirty;
    S.dirty = null;
    const x0 = clamp(Math.floor(d.x0) - 1, 0, N), y0 = clamp(Math.floor(d.y0) - 1, 0, N);
    const x1 = clamp(Math.ceil(d.x1) + 1, 0, N), y1 = clamp(Math.ceil(d.y1) + 1, 0, N);
    if (x1 <= x0 || y1 <= y0) return;
    const w = x1 - x0, h = y1 - y0;
    const b = S.bbox;
    if (!b) S.bbox = { x0, y0, x1, y1 };
    else { b.x0 = Math.min(b.x0, x0); b.y0 = Math.min(b.y0, y0); b.x1 = Math.max(b.x1, x1); b.y1 = Math.max(b.y1, y1); }
    /* copia di sicurezza (solo dei riquadri toccati) per annullare e per comporre il tratto */
    const tx1 = ((x1 - 1) / TILE) | 0, ty1 = ((y1 - 1) / TILE) | 0;
    for (let ty = (y0 / TILE) | 0; ty <= ty1; ty++) {
      for (let tx = (x0 / TILE) | 0; tx <= tx1; tx++) {
        const k = ty * tilesN + tx;
        if (S.tiles[k]) continue;
        S.tiles[k] = 1;
        const X = tx * TILE, Y = ty * TILE, W = Math.min(TILE, N - X), H = Math.min(TILE, N - Y);
        baseCtx.clearRect(X, Y, W, H);
        baseCtx.drawImage(S.layer.canvas, X, Y, W, H, X, Y, W, H);
      }
    }
    const sc = strokeCtx;
    sc.save();
    sc.beginPath(); sc.rect(x0, y0, w, h); sc.clip();
    sc.globalCompositeOperation = 'source-over'; sc.globalAlpha = 1;
    sc.clearRect(x0, y0, w, h);
    sc.drawImage(raw, x0, y0, w, h, x0, y0, w, h);
    if (S.grain) { sc.globalCompositeOperation = 'destination-in'; sc.fillStyle = S.grain; sc.fillRect(x0, y0, w, h); }
    if (S.mask) { sc.globalCompositeOperation = 'destination-in'; sc.drawImage(maskC, x0, y0, w, h, x0, y0, w, h); }
    sc.restore();
    const L = S.layer.ctx;
    L.save();
    L.beginPath(); L.rect(x0, y0, w, h); L.clip();
    L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1;
    L.clearRect(x0, y0, w, h);
    L.drawImage(base, x0, y0, w, h, x0, y0, w, h);
    L.globalAlpha = S.opacity;
    L.globalCompositeOperation = S.erase ? 'destination-out' : S.brush.blend || 'source-over';
    L.drawImage(strokeC, x0, y0, w, h, x0, y0, w, h);
    L.restore();
  }
  function clearScratch() {
    const N = E.N, b = S.bbox, d = S.dirty;
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    if (b) { x0 = b.x0; y0 = b.y0; x1 = b.x1; y1 = b.y1; }
    if (d) { x0 = Math.min(x0, Math.floor(d.x0) - 2); y0 = Math.min(y0, Math.floor(d.y0) - 2); x1 = Math.max(x1, Math.ceil(d.x1) + 2); y1 = Math.max(y1, Math.ceil(d.y1) + 2); }
    if (x1 > x0 && y1 > y0) {
      rawCtx.setTransform(1, 0, 0, 1, 0, 0);
      rawCtx.clearRect(x0, y0, x1 - x0, y1 - y0);
      strokeCtx.clearRect(x0, y0, x1 - x0, y1 - y0);
    }
  }
  function endStroke(e) {
    if (!S) return;
    if (S.zonesTap && !S.moved && performance.now() - S.t0 < 320) {
      const a = toArtXY(S.sx, S.sy);
      cancelStroke();
      E.toggleSelect(a.x, a.y);
      return;
    }
    if (e && S.pts.length > 1) {
      const a = toArtXY(e.clientX, e.clientY);
      S.stream = 0;
      addPoint(a.x, a.y, S.fp);
    }
    const last = S.pts[S.pts.length - 1];
    if (S.pts.length > 1) lineTo(last.x, last.y, last.p);
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    flush();
    const b = S.bbox;
    if (b) {
      const r = { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 };
      const before = ADC.pack(baseCtx.getImageData(r.x, r.y, r.w, r.h));
      S.layer.ver++;
      pushHistory(pixelEntry(S.layer, r, before));
    }
    clearScratch();
    S = null;
    if (b) changed();
  }
  function cancelStroke() {
    if (!S) return;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    const N = E.N, L = S.layer.ctx;
    for (let k = 0; k < S.tiles.length; k++) {
      if (!S.tiles[k]) continue;
      const X = (k % tilesN) * TILE, Y = ((k / tilesN) | 0) * TILE, W = Math.min(TILE, N - X), H = Math.min(TILE, N - Y);
      L.clearRect(X, Y, W, H);
      L.drawImage(base, X, Y, W, H, X, Y, W, H);
    }
    clearScratch();
    S = null;
  }
  E.cancelStroke = cancelStroke;

  /* ============ Puntatori: penna, dito, mouse ============ */
  const touches = new Map();
  let gesture = null, tapInfo = null, pending = null, holdTimer = 0;

  function showCursor(e) {
    const st = ADC.state;
    if ((st.tool !== 'brush' && st.tool !== 'eraser') || e.pointerType === 'touch' || !vpRect) { cursorEl.style.display = 'none'; return; }
    const b = st.tool === 'eraser' ? ADC.Brushes.currentEraser() : ADC.Brushes.byId(st.brushId);
    const d = Math.max(6, ADC.Brushes.settings(b).size * (E.N / 2048) * E.view.s);
    cursorEl.style.display = 'block';
    cursorEl.style.width = cursorEl.style.height = d + 'px';
    cursorEl.style.transform = `translate(${e.clientX - vpRect.left - d / 2}px,${e.clientY - vpRect.top - d / 2}px)`;
  }
  function startPan(e) {
    const v = E.view;
    gesture = { type: 'pan', id: e.pointerId, x0: e.clientX, y0: e.clientY, tx0: v.tx, ty0: v.ty };
  }
  function updatePan(e) {
    const v = E.view, g = gesture;
    v.tx = g.tx0 + (e.clientX - g.x0); v.ty = g.ty0 + (e.clientY - g.y0);
    atFit = false; clampPan(); applyView();
  }
  function startPinch() {
    const [a, b] = [...touches.values()], v = E.view;
    gesture = {
      type: 'pinch', d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), a0: Math.atan2(b.y - a.y, b.x - a.x), rot: false,
      cx0: (a.x + b.x) / 2 - vpRect.left, cy0: (a.y + b.y) / 2 - vpRect.top, s0: v.s, r0: v.r, tx0: v.tx, ty0: v.ty
    };
  }
  function updatePinch() {
    const pts = [...touches.values()];
    if (pts.length < 2) return;
    const [a, b] = pts, g = gesture, v = E.view;
    const cx = (a.x + b.x) / 2 - vpRect.left, cy = (a.y + b.y) / 2 - vpRect.top;
    const s = clamp((g.s0 * Math.hypot(a.x - b.x, a.y - b.y)) / g.d0, v.fit * 0.5, v.fit * 24), k = s / g.s0;
    let da = 0;
    if (ADC.state.rotate !== false) {
      /* sotto gli 8 gradi è solo uno zoom: così il foglio non gira per sbaglio */
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      let d = normAngle(ang - g.a0);
      if (!g.rot && Math.abs(d) > 0.14) { g.rot = true; g.a0 = normAngle(g.a0 + (d > 0 ? 0.14 : -0.14)); d = normAngle(ang - g.a0); }
      if (g.rot) da = d;
    }
    if (tapInfo && (g.rot || Math.abs(k - 1) > 0.05 || Math.hypot(cx - g.cx0, cy - g.cy0) > 14)) tapInfo.moved = true;
    if (tapInfo && !tapInfo.moved) return;             // finché sembra un tocco a due dita, la tela resta ferma
    const cs = Math.cos(da), sn = Math.sin(da), dx = g.tx0 - g.cx0, dy = g.ty0 - g.cy0;
    v.s = s; v.r = normAngle(g.r0 + da);
    v.tx = cx + k * (dx * cs - dy * sn); v.ty = cy + k * (dx * sn + dy * cs);
    g.lx = cx; g.ly = cy;
    atFit = false; clampPan(); applyView();
  }

  /* ============ Contagocce con lente ============ */
  function startPick(id, cx, cy) {
    if (!loupe) {
      const o = ADC.canvas(132, 132);
      loupeCtx = o.ctx;
      loupe = ADC.h('div', { class: 'loupe' }, o.c, ADC.h('i'));
      vp.append(loupe);
    }
    pickS = { id, color: null };
    movePick(cx, cy);
  }
  function movePick(cx, cy) {
    if (!pickS) return;
    const a = toArtXY(cx, cy), v = E.view, D = 132, g = loupeCtx;
    pickS.color = E.pickAt(a.x, a.y);
    const z = Math.max(v.s * 3.2, 0.9), span = D / z + 4, sx = a.x - span / 2, sy = a.y - span / 2;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0a1124'; g.fillRect(0, 0, D, D);
    g.imageSmoothingEnabled = z < 3;
    g.translate(D / 2, D / 2); g.rotate(v.r); g.scale(z, z); g.translate(-a.x, -a.y);
    g.fillStyle = E.paper; g.fillRect(0, 0, E.N, E.N);
    for (const l of E.layers) { if (!l.visible) continue; g.globalAlpha = l.opacity; g.drawImage(l.canvas, sx, sy, span, span, sx, sy, span, span); }
    g.globalAlpha = 1;
    if (E.hasLines && E.lineVisible) g.drawImage(lineCanvas, sx, sy, span, span, sx, sy, span, span);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const x = cx - vpRect.left, y = cy - vpRect.top, up = y > 190;
    loupe.style.display = 'block';
    loupe.style.borderColor = pickS.color || '#ffffff';
    loupe.style.transform = `translate(${clamp(x - 76, 4, vpRect.width - 156)}px,${up ? y - 176 : y + 44}px)`;
  }
  function endPick(take) {
    if (!pickS) return;
    const col = pickS.color;
    pickS = null;
    if (loupe) loupe.style.display = 'none';
    if (take && col && E.onPick) E.onPick(col);
  }
  function armHold(id) {
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      const t = touches.get(id);
      if (!t || touches.size !== 1 || Math.hypot(t.x - t.x0, t.y - t.y0) > 10) return;
      if (pending && pending.id === id) { if (pending.group) return; pending.held = true; }
      if (S && S.id === id) { if (S.moved) return; cancelStroke(); }
      startPick(id, t.x, t.y);                         // tenendo premuto: lente del contagocce, si rilascia per prendere il colore
    }, 650);
  }
  function startTool(e, isTouch) {
    const st = ADC.state;
    let tool = st.tool;
    if (e.pointerType === 'pen' && (e.button === 5 || (e.buttons & 32))) tool = 'eraser';
    if (tool === 'brush' || tool === 'eraser') {
      if (E.regions && st.confine === 'zones' && !E.selection.size) pending = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tool: 'select', moved: false };
      else beginStroke(e, tool, isTouch);
    } else if (tool === 'fill') {
      pending = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tool, moved: false, last: 0, group: false };
    } else if (tool === 'picker') { startPick(e.pointerId, e.clientX, e.clientY); return; }
    if (isTouch) armHold(e.pointerId);
  }
  function dragFill(cx, cy, p) {
    const a = toArtXY(cx, cy), id = regionAt(a.x, a.y);
    if (!id || id === p.last) return;
    p.last = id;
    E.fillAt(a.x, a.y, ADC.state.color, ADC.state.fillStyle);
  }
  function dropPending(undoIt) {
    if (!pending) return;
    if (pending.group) { endGroup(); if (undoIt) discardLast(); }
    pending = null;
  }

  function onDown(e) {
    if (!E.active) return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;
    e.preventDefault();
    measure();
    try { vp.setPointerCapture(e.pointerId); } catch (err) { /* non indispensabile */ }
    const st = ADC.state;
    if (e.pointerType === 'touch') {
      if (S && !S.isTouch) return;                     // è il palmo: la penna sta già disegnando
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
      if (touches.size === 1) {
        tapInfo = { n: 1, t0: performance.now(), moved: false };
        if (st.tool === 'pan') startPan(e);
        else if (!st.penOnly) startTool(e, true);
      } else {
        if (tapInfo) tapInfo.n = Math.max(tapInfo.n, touches.size);
        clearTimeout(holdTimer);
        cancelStroke(); dropPending(true); endPick(false);
        if (touches.size === 2) startPinch();
      }
      return;
    }
    if (e.pointerType === 'pen' && E.onPen) E.onPen();
    if ((e.pointerType === 'mouse' && (e.button === 1 || E.spaceDown)) || st.tool === 'pan') { startPan(e); return; }
    startTool(e, false);
  }
  function strokeMove(ce) {
    if (!S.moved && Math.hypot(ce.clientX - S.sx, ce.clientY - S.sy) > 8) S.moved = true;
    const a = toArtXY(ce.clientX, ce.clientY);
    addPoint(a.x, a.y, pressureOf(ce));
  }
  function onMove(e) {
    if (e.pointerType === 'touch') {
      const t = touches.get(e.pointerId);
      if (!t) return;
      t.x = e.clientX; t.y = e.clientY;
      if (tapInfo && Math.hypot(t.x - t.x0, t.y - t.y0) > 16) tapInfo.moved = true;
      if (gesture) {
        if (gesture.type === 'pinch') updatePinch();
        else if (gesture.type === 'pan' && gesture.id === e.pointerId) updatePan(e);
        return;
      }
    } else {
      if (gesture && gesture.type === 'pan' && gesture.id === e.pointerId) { updatePan(e); return; }
      showCursor(e);
    }
    if (pickS && pickS.id === e.pointerId) { movePick(e.clientX, e.clientY); return; }
    if (S && S.id === e.pointerId) {
      const list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (list && list.length) for (const ce of list) strokeMove(ce); else strokeMove(e);
      requestFlush();
      return;
    }
    if (pending && pending.id === e.pointerId) {
      const p = pending;
      if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 14) {
        p.moved = true;
        if (p.tool === 'fill' && ADC.state.dragFill && E.regions) { p.group = true; beginGroup(); dragFill(p.x0, p.y0, p); }
      }
      if (p.group) dragFill(e.clientX, e.clientY, p);
    }
  }
  function onUp(e) {
    if (e.pointerType === 'touch') {
      touches.delete(e.pointerId);
      clearTimeout(holdTimer);
      if (gesture && gesture.type === 'pinch' && touches.size < 2) {
        if (gesture.rot && gesture.lx != null) snapRotation(gesture.lx, gesture.ly);
        gesture = touches.size ? { type: 'wait' } : null;
      }
      else if (gesture && gesture.type === 'pan' && gesture.id === e.pointerId) gesture = null;
      if (touches.size === 0) {
        if (gesture && gesture.type === 'wait') gesture = null;
        if (tapInfo && tapInfo.n >= 2 && !tapInfo.moved && performance.now() - tapInfo.t0 < 420 && ADC.state.tapUndo !== false) {
          if (tapInfo.n === 2) { if (E.undo()) ADC.toast('Annullato', 900); }
          else if (tapInfo.n === 3) { if (E.redo()) ADC.toast('Ripetuto', 900); }
        }
        tapInfo = null;
      }
    } else if (gesture && gesture.id === e.pointerId) gesture = null;
    if (pickS && pickS.id === e.pointerId) endPick(true);
    if (S && S.id === e.pointerId) endStroke(e);
    if (pending && pending.id === e.pointerId) {
      const p = pending;
      pending = null;
      if (p.group) endGroup();
      else if (!p.moved && !p.held) {
        const a = toArtXY(e.clientX, e.clientY), st = ADC.state;
        if (p.tool === 'fill') E.fillAt(a.x, a.y, st.color, st.fillStyle);
        else if (p.tool === 'select') E.toggleSelect(a.x, a.y);
      } else if (p.tool === 'select' && p.moved) ADC.toast('Tocca prima le zone da colorare, poi dipingi.');
    }
    try { vp.releasePointerCapture(e.pointerId); } catch (err) { /* già rilasciato */ }
  }
  function onCancel(e) {
    if (e.pointerType === 'touch') {
      touches.delete(e.pointerId);
      clearTimeout(holdTimer);
      if (touches.size === 0) { gesture = null; tapInfo = null; }
    } else if (gesture && gesture.id === e.pointerId) gesture = null;
    if (pickS && pickS.id === e.pointerId) endPick(false);
    if (S && S.id === e.pointerId) cancelStroke();
    if (pending && pending.id === e.pointerId) dropPending(true);
  }
})();
