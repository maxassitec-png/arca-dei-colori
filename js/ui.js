/* Arca dei Colori — interfaccia dell'editor: strumenti, opzioni, colori, livelli, menu, esportazione */
(function () {
  'use strict';
  const ADC = window.ADC, { h, $, clamp } = ADC, E = ADC.Engine, B = ADC.Brushes, st = ADC.state, I = ADC.icon;
  const UI = (ADC.UI = {});
  let lastPaint = st.tool === 'brush' ? 'brush' : 'fill';
  let panelKind = null, panelBuild = null;

  /* ============ Finestre di dialogo ============ */
  ADC.dialog = function (o) {
    let closed = false;
    const close = () => { if (closed) return; closed = true; back.remove(); if (o.onClose) o.onClose(); };
    const acts = (o.actions || []).map((a) =>
      h('button', { class: 'btn' + (a.primary ? ' primary' : '') + (a.danger ? ' danger' : ''), type: 'button', onclick: () => { if (a.onClick && a.onClick() === false) return; close(); } }, a.icon ? h('span', { html: I(a.icon) }) : null, a.label));
    const back = h('div', { class: 'dlg-back' },
      h('div', { class: 'dlg' + (o.wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true' },
        o.title ? h('h2', null, o.title) : null, h('div', { class: 'dlg-body' }, o.body), acts.length ? h('div', { class: 'dlg-actions' }, acts) : null));
    back.addEventListener('pointerdown', (e) => { if (e.target === back) close(); });
    $('#dialogs').append(back);
    return close;
  };
  ADC.confirm = (title, text, okLabel, danger) => new Promise((res) => {
    let answer = false;
    ADC.dialog({
      title, body: h('p', null, text), onClose: () => res(answer),
      actions: [{ label: 'Annulla' }, { label: okLabel, primary: !danger, danger, onClick: () => { answer = true; } }]
    });
  });

  /* Salvataggio di un file: nell'app pubblicata su Claude passa dal permesso "downloads", altrove scarica o condivide */
  ADC.embedded = !!(window.claude && window.claude.use);
  ADC.downloads = null;
  if (ADC.embedded) { try { window.claude.use('downloads').then((d) => { ADC.downloads = d; }).catch(() => {}); } catch (e) { /* non disponibile */ } }
  ADC.saveFile = async function (blob, filename) {
    if (ADC.downloads) {
      try { await ADC.downloads.save({ filename, data: blob }); return 'ok'; }
      catch (e) { return e && e.code === 'declined' ? 'no' : 'fail'; }
    }
    if (ADC.embedded) return 'fail';
    try {
      const url = URL.createObjectURL(blob);
      const a = h('a', { href: url, download: filename });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 8000);
      return 'ok';
    } catch (e) { return 'fail'; }
  };
  ADC.shareFile = async function (blob, filename, title) {
    try {
      const file = new File([blob], filename, { type: blob.type });
      if (!navigator.canShare || !navigator.canShare({ files: [file] })) return 'fail';
      await navigator.share({ files: [file], title });
      return 'ok';
    } catch (e) { return e && e.name === 'AbortError' ? 'no' : 'fail'; }
  };
  ADC.canShare = function () {
    try { return !ADC.embedded && !!navigator.canShare && navigator.canShare({ files: [new File([new Blob(['x'])], 'x.png', { type: 'image/png' })] }); }
    catch (e) { return false; }
  };

  /* ============ Pannelli a comparsa ============ */
  function openPanel(kind, side, build) {
    if (panelKind === kind) { closePanel(); return; }
    const p = $('#panel');
    panelKind = kind; panelBuild = build;
    p.className = 'panel ' + side; p.hidden = false;
    p.replaceChildren(); build(p);
    markTop();
  }
  function closePanel() {
    if (!panelKind) return;
    panelKind = null; panelBuild = null;
    const p = $('#panel'); p.hidden = true; p.replaceChildren();
    markTop();
  }
  function rebuildPanel(kind) {
    if (panelKind !== kind || !panelBuild) return;
    const p = $('#panel'), top = p.scrollTop;
    p.replaceChildren(); panelBuild(p); p.scrollTop = top;
  }
  function markTop() {
    $('#btn-layers').classList.toggle('on', panelKind === 'layers');
    $('#btn-menu').classList.toggle('on', panelKind === 'menu');
  }
  const head = (title) => h('h3', null, title, h('button', { class: 'x', type: 'button', 'aria-label': 'Chiudi', html: I('close'), onclick: closePanel }));
  UI.closePanel = closePanel;

  /* ============ Strumenti ============ */
  const TOOLS = [['fill', 'bucket', 'Riempi'], ['brush', 'brush', 'Pennelli'], ['eraser', 'eraser', 'Gomma'], ['picker', 'dropper', 'Contagocce'], ['pan', 'hand', 'Sposta']];
  function buildRail() {
    $('#rail').replaceChildren(...TOOLS.map(([id, ic, name]) =>
      h('button', { class: 'tool' + (st.tool === id ? ' on' : ''), type: 'button', 'data-tool': id, 'data-panel': id === 'brush' ? 'brush' : null, 'aria-pressed': st.tool === id ? 'true' : 'false', onclick: () => UI.setTool(id, true) },
        h('span', { html: I(ic) }), h('span', { class: 'lb' }, name))));
  }
  UI.setTool = function (id, fromClick) {
    if (fromClick && id === 'brush' && st.tool === 'brush') { openPanel('brush', 'left', buildBrushPanel); return; }
    st.tool = id;
    if (id === 'brush' || id === 'fill') lastPaint = id;
    closePanel(); buildRail(); buildOptions();
    E.showSelection(st.confine === 'zones' && (id === 'brush' || id === 'eraser'));
    ADC.saveState();
  };

  function seg(items, current, onPick, label) {
    return h('div', { class: 'seg', role: 'group', 'aria-label': label },
      items.map((it) => h('button', { type: 'button', class: it.id === current ? 'on' : '', 'aria-pressed': it.id === current ? 'true' : 'false', onclick: () => onPick(it.id) }, it.icon ? h('span', { html: I(it.icon) }) : null, it.label)));
  }
  function slider(label, v01, fmt, onInput, onDone) {
    const out = h('output', null, fmt(v01));
    const input = h('input', { type: 'range', min: 0, max: 1000, value: Math.round(v01 * 1000), 'aria-label': label });
    input.addEventListener('input', () => { const v = input.value / 1000; out.textContent = fmt(v); onInput(v); });
    input.addEventListener('change', () => { if (onDone) onDone(); ADC.saveState(); });
    return h('label', { class: 'slider' }, label, input, out);
  }
  const vToSize = (b, v) => Math.round(b.min + (b.max - b.min) * v * v);
  const sizeToV = (b, s) => Math.sqrt(clamp((s - b.min) / (b.max - b.min), 0, 1));
  const SYM = [['off', 'Simmetria: no'], ['v', 'Specchio ↔'], ['h', 'Specchio ↕'], ['quad', 'Quattro lati'], ['mandala', 'Mandala']];

  let chipCanvas = null;
  function refreshBrushChip() { if (chipCanvas) B.preview(B.byId(st.brushId), chipCanvas, st.color); }

  function buildOptions() {
    const box = $('#options'), kids = [], hasReg = !!E.regions, tool = st.tool;
    chipCanvas = null;
    if (tool === 'fill') {
      kids.push(seg([{ id: 'solid', label: 'Tinta unita' }, { id: 'linear', label: 'Sfumato' }, { id: 'radial', label: 'Raggiera' }], st.fillStyle, (v) => { st.fillStyle = v; ADC.saveState(); buildOptions(); }, 'Tipo di riempimento'));
      if (hasReg) kids.push(h('button', { class: 'chip' + (st.dragFill ? ' on' : ''), type: 'button', 'aria-pressed': st.dragFill ? 'true' : 'false', onclick: () => { st.dragFill = !st.dragFill; ADC.saveState(); buildOptions(); } }, 'Trascina per riempire'));
      kids.push(h('span', { class: 'hint' }, hasReg ? 'Tocca una zona per colorarla.' : 'Tocca un’area chiusa per riempirla.'));
    } else if (tool === 'brush' || tool === 'eraser') {
      const b = tool === 'eraser' ? B.eraser : B.byId(st.brushId), bs = B.settings(b);
      if (tool === 'brush') {
        chipCanvas = h('canvas', { width: 152, height: 72 });
        kids.push(h('button', { class: 'brush-chip', type: 'button', 'data-panel': 'brush', 'aria-label': 'Scegli il pennello', onclick: () => openPanel('brush', 'left', buildBrushPanel) }, chipCanvas, b.name));
        refreshBrushChip();
      }
      if (hasReg) {
        kids.push(seg([{ id: 'free', label: 'Libero', icon: 'free' }, { id: 'auto', label: 'Nei bordi', icon: 'inside' }, { id: 'zones', label: 'Zone scelte', icon: 'zones' }], st.confine, (v) => {
          st.confine = v; ADC.saveState(); E.showSelection(v === 'zones'); buildOptions();
          ADC.toast(v === 'auto' ? 'Il colore resta dentro la zona da cui parti, anche se esci dai bordi.' : v === 'zones' ? 'Tocca le zone da colorare, poi dipingi: il colore resta solo lì.' : 'Dipingi liberamente su tutto il foglio.', 3200);
        }, 'Dove può andare il colore'));
        if (st.confine === 'zones') kids.push(h('button', { class: 'chip', type: 'button', onclick: () => E.clearSelection() }, E.selection.size + (E.selection.size === 1 ? ' zona scelta' : ' zone scelte') + ' · Azzera'));
      }
      kids.push(slider('Dimensione', sizeToV(b, bs.size), (v) => vToSize(b, v) + ' px', (v) => { bs.size = vToSize(b, v); }));
      if (tool === 'brush') kids.push(slider('Opacità', (bs.opacity - 0.05) / 0.95, (v) => Math.round((0.05 + v * 0.95) * 100) + '%', (v) => { bs.opacity = 0.05 + v * 0.95; }));
      if (tool === 'brush') {
        const cur = SYM.find((s) => s[0] === st.symmetry) || SYM[0];
        kids.push(h('button', { class: 'chip' + (st.symmetry !== 'off' ? ' on' : ''), type: 'button', onclick: () => {
          st.symmetry = SYM[(SYM.indexOf(cur) + 1) % SYM.length][0]; E.setGuides(st.symmetry); buildOptions();
        } }, h('span', { html: I('sym') }), cur[1]));
      }
    } else if (tool === 'picker') {
      kids.push(h('span', { class: 'hint' }, 'Tocca il disegno per prendere un colore già usato. Con il dito puoi anche tenere premuto in qualsiasi momento.'));
    } else {
      kids.push(h('button', { class: 'chip', type: 'button', onclick: () => E.zoomBy(1.4) }, h('span', { html: I('plus') }), 'Ingrandisci'));
      kids.push(h('button', { class: 'chip', type: 'button', onclick: () => E.zoomBy(1 / 1.4) }, h('span', { html: I('minus') }), 'Riduci'));
      kids.push(h('button', { class: 'chip', type: 'button', onclick: () => E.fit() }, h('span', { html: I('fit') }), 'Tutto il foglio'));
      kids.push(h('span', { class: 'hint' }, 'Trascina per spostare il foglio.'));
    }
    box.replaceChildren(...kids);
  }
  UI.refreshOptions = buildOptions;

  /* ============ Colori ============ */
  function palettes() {
    const list = ADC.palettes.slice();
    if (st.custom.length) list.push({ name: 'I miei colori', colors: st.custom });
    return list;
  }
  const swatch = (c, onPick) => h('button', { class: 'sw' + (c === st.color ? ' on' : ''), type: 'button', style: { background: c }, 'aria-label': 'Colore ' + c, onclick: () => onPick(c) });

  UI.setColor = function (hex, o) {
    o = o || {};
    st.color = String(hex).toLowerCase();
    if (o.light) { const now = $('#colorbar .now'); if (now) now.style.background = st.color; return; }
    if (!o.noRecent) st.recent = [st.color, ...st.recent.filter((c) => c !== st.color)].slice(0, 12);
    if (st.tool !== 'brush' && st.tool !== 'fill') { st.tool = lastPaint; buildRail(); buildOptions(); }
    buildColorbar(); refreshBrushChip();
    ADC.saveState();
  };

  function buildColorbar() {
    const bar = $('#colorbar'), pals = palettes();
    st.paletteIdx = clamp(st.paletteIdx | 0, 0, pals.length - 1);
    const pal = pals[st.paletteIdx];
    const step = (d) => { st.paletteIdx = (st.paletteIdx + d + pals.length) % pals.length; ADC.saveState(); buildColorbar(); };
    const pick = (c) => { UI.setColor(c); if (panelKind === 'color') rebuildPanel('color'); };
    const kids = [
      h('button', { class: 'now', type: 'button', 'data-panel': 'color', 'aria-label': 'Apri la scelta del colore', style: { background: st.color }, onclick: () => openPanel('color', 'left', buildColorPanel) }),
      h('div', { class: 'pal-nav' },
        h('button', { type: 'button', 'aria-label': 'Tavolozza precedente', html: I('back'), onclick: () => step(-1) }),
        h('div', { class: 'pal-name' }, pal.name),
        h('button', { type: 'button', 'aria-label': 'Tavolozza successiva', html: I('fwd'), onclick: () => step(1) })),
      h('div', { class: 'swatches' }, pal.colors.map((c) => swatch(c, pick)))
    ];
    if (st.recent.length) kids.push(h('div', { class: 'sep' }), h('div', { class: 'swatches', 'aria-label': 'Usati di recente' }, st.recent.slice(0, 8).map((c) => swatch(c, pick))));
    bar.replaceChildren(...kids);
  }

  function buildColorPanel(p) {
    let [hh, ss, vv] = ADC.rgbToHsv(...ADC.hexToRgb(st.color));
    const cv = h('canvas', { width: 300, height: 170 }), mark = h('i');
    const sv = h('div', { class: 'sv' }, cv, mark);
    const hue = h('input', { type: 'range', class: 'hue', min: 0, max: 359, value: Math.round(hh), 'aria-label': 'Tinta' });
    const sw = h('span', { class: 'sw' });
    const hex = h('input', { type: 'text', id: 'hex-input', maxlength: 7, value: st.color, 'aria-label': 'Codice del colore', autocomplete: 'off', spellcheck: 'false' });
    const tones = h('div', { class: 'swrow tones' });
    const drawSV = () => {
      const g = cv.getContext('2d'), W = cv.width, H = cv.height;
      g.fillStyle = `hsl(${hh},100%,50%)`; g.fillRect(0, 0, W, H);
      let gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    };
    const cur = () => ADC.rgbToHex(...ADC.hsvToRgb(hh, ss, vv));
    const paint = (keepHex) => {
      const c = cur();
      mark.style.left = ss * 100 + '%'; mark.style.top = (1 - vv) * 100 + '%';
      sw.style.background = c;
      if (!keepHex) hex.value = c;
      tones.replaceChildren(...[0.8, 0.6, 0.4, 0.2].map((t) => ADC.mixHex(c, '#ffffff', t)).concat([c], [0.2, 0.4, 0.6, 0.8].map((t) => ADC.mixHex(c, '#000000', t)))
        .map((tc) => h('button', { class: 'sw', type: 'button', style: { background: tc }, 'aria-label': 'Tonalità ' + tc, onclick: () => fromHex(tc, true) })));
    };
    const fromHex = (c, commit) => {
      [hh, ss, vv] = ADC.rgbToHsv(...ADC.hexToRgb(c));
      hue.value = Math.round(hh); drawSV(); paint();
      if (commit) UI.setColor(c); else UI.setColor(c, { light: true });
    };
    const drag = (e) => {
      const r = sv.getBoundingClientRect();
      ss = clamp((e.clientX - r.left) / r.width, 0, 1); vv = clamp(1 - (e.clientY - r.top) / r.height, 0, 1);
      paint(); UI.setColor(cur(), { light: true });
    };
    sv.addEventListener('pointerdown', (e) => { sv.setPointerCapture(e.pointerId); drag(e); });
    sv.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType !== 'mouse') { if (sv.hasPointerCapture(e.pointerId)) drag(e); } });
    sv.addEventListener('pointerup', () => UI.setColor(cur()));
    hue.addEventListener('input', () => { hh = +hue.value; drawSV(); paint(); UI.setColor(cur(), { light: true }); });
    hue.addEventListener('change', () => UI.setColor(cur()));
    hex.addEventListener('input', () => {
      const m = /^#?([0-9a-f]{6})$/i.exec(hex.value.trim());
      if (m) { const c = '#' + m[1].toLowerCase(); [hh, ss, vv] = ADC.rgbToHsv(...ADC.hexToRgb(c)); hue.value = Math.round(hh); drawSV(); paint(true); UI.setColor(c); }
    });
    const inCustom = st.custom.includes(st.color);
    const pick = (c) => fromHex(c, true);
    p.append(
      head('Colore'), sv, hue,
      h('div', { class: 'hexrow' }, sw, hex,
        h('button', { class: 'btn small', type: 'button', onclick: () => {
          const c = cur();
          if (st.custom.includes(c)) st.custom = st.custom.filter((x) => x !== c);
          else st.custom = [c, ...st.custom].slice(0, 24);
          UI.setColor(c); rebuildPanel('color');
        } }, inCustom ? 'Togli dai miei' : 'Aggiungi ai miei')),
      h('h4', null, 'Più chiaro · più scuro'), tones
    );
    if (st.custom.length) p.append(h('h4', null, 'I miei colori'), h('div', { class: 'swrow' }, st.custom.map((c) => swatch(c, pick))));
    if (st.recent.length) p.append(h('h4', null, 'Usati di recente'), h('div', { class: 'swrow' }, st.recent.map((c) => swatch(c, pick))));
    p.append(h('h4', null, 'Tavolozze'), h('div', { class: 'pal-list' }, ADC.palettes.map((pal, i) =>
      h('div', { class: 'pal' + (i === st.paletteIdx ? ' on' : '') }, h('span', null, pal.name), h('div', { class: 'swrow' }, pal.colors.map((c) => swatch(c, (cc) => { st.paletteIdx = i; pick(cc); rebuildPanel('color'); })))))));
    drawSV(); paint();
  }

  /* ============ Pennelli ============ */
  function buildBrushPanel(p) {
    p.append(head('Pennelli'), h('div', { class: 'brushes' }, B.list.map((b) => {
      const cv = h('canvas', { width: 300, height: 108 });
      B.preview(b, cv, st.color);
      return h('button', { class: 'brush-card' + (b.id === st.brushId ? ' on' : ''), type: 'button', onclick: () => { st.brushId = b.id; st.tool = 'brush'; lastPaint = 'brush'; closePanel(); buildRail(); buildOptions(); ADC.saveState(); } },
        cv, h('b', null, b.name), h('small', null, b.hint));
    })));
  }

  /* ============ Livelli ============ */
  const PAPERS = [['#ffffff', 'Bianco'], ['#fbf4e2', 'Avorio'], ['#e6ebf2', 'Grigio chiaro'], ['#f8e1e4', 'Rosa'], ['#1c1c22', 'Nero']];
  function buildLayersPanel(p) {
    const rows = E.layers.slice().reverse().map((l) => {
      const idx = E.layers.indexOf(l), on = l === E.active;
      const op = h('input', { type: 'range', min: 5, max: 100, value: Math.round(l.opacity * 100), 'aria-label': 'Opacità del livello ' + l.name });
      const pct = h('span', null, Math.round(l.opacity * 100) + '%');
      op.addEventListener('input', () => { E.setLayerProp(l, 'opacity', op.value / 100); pct.textContent = op.value + '%'; });
      return h('div', { class: 'layer-row' + (on ? ' on' : '') },
        h('button', { class: 'mini', type: 'button', 'aria-label': l.visible ? 'Nascondi il livello' : 'Mostra il livello', html: I(l.visible ? 'eye' : 'eyeoff'), onclick: () => { E.setLayerProp(l, 'visible', !l.visible); rebuildPanel('layers'); } }),
        h('button', { class: 'name', type: 'button', onclick: () => E.setActive(l) }, l.name),
        h('div', { class: 'acts' },
          h('button', { class: 'mini', type: 'button', 'aria-label': 'Porta sopra', html: I('up'), disabled: idx === E.layers.length - 1, onclick: () => E.moveLayer(l, 1) }),
          h('button', { class: 'mini', type: 'button', 'aria-label': 'Porta sotto', html: I('down'), disabled: idx === 0, onclick: () => E.moveLayer(l, -1) }),
          h('button', { class: 'mini', type: 'button', 'aria-label': 'Unisci al livello sotto', html: I('merge'), disabled: idx === 0, onclick: () => E.mergeDown(l) }),
          h('button', { class: 'mini', type: 'button', 'aria-label': 'Elimina il livello', html: I('trash'), disabled: E.layers.length < 2, onclick: () => E.removeLayer(l) })),
        on ? h('div', { class: 'op' }, 'Opacità', op, pct) : null);
    });
    p.append(
      head('Livelli'),
      h('p', { class: 'hint', style: { margin: '0 0 8px' } }, 'Il livello evidenziato è quello su cui dipingi. Le linee del disegno restano sempre sopra.'),
      ...rows,
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn small', type: 'button', onclick: () => E.addLayer() }, h('span', { html: I('plus') }), 'Nuovo livello'),
        h('button', { class: 'btn small', type: 'button', onclick: () => E.clearLayer(E.active) }, 'Svuota questo livello')),
      h('h4', null, 'Colore del foglio'),
      h('div', { class: 'papers' }, PAPERS.map(([c, name]) => h('button', { class: 'sw' + (E.paper === c ? ' on' : ''), type: 'button', style: { background: c }, 'aria-label': 'Foglio ' + name, onclick: () => { E.setPaper(c); rebuildPanel('layers'); } })))
    );
    if (E.hasLines) p.append(toggle('Mostra le linee del disegno', 'pen', E.lineVisible, (v) => E.setLineVisible(v)));
  }

  function toggle(label, icon, value, onChange) {
    const b = h('button', { class: 'menu-item', type: 'button', role: 'switch', 'aria-checked': value ? 'true' : 'false' }, h('span', { html: I(icon) }), label, h('span', { class: 'switch' }));
    b.addEventListener('click', () => { value = !value; b.setAttribute('aria-checked', value ? 'true' : 'false'); onChange(value); });
    return b;
  }
  const item = (label, icon, onClick) => h('button', { class: 'menu-item', type: 'button', onclick: () => { closePanel(); onClick(); } }, h('span', { html: I(icon) }), label);

  /* ============ Menu ============ */
  function buildMenuPanel(p) {
    p.append(head('Menu'), item('Salva l’immagine…', 'download', UI.exportDialog));
    if (!ADC.embedded) p.append(item('Stampa…', 'print', UI.printDialog));
    p.append(
      item('Aggiungi una foto come livello…', 'image', () => $('#file-layer').click()),
      item('Ricomincia da capo…', 'restore', async () => {
        if (await ADC.confirm('Ricominciare da capo?', 'Tutti i colori di questo disegno verranno cancellati. Se cambi idea puoi usare Annulla.', 'Cancella i colori', true)) E.clearAll();
      }),
      item('Guida ai gesti', 'help', UI.help),
      h('div', { class: 'hr' }),
      toggle('Disegna solo con la penna', 'pen', st.penOnly, (v) => { st.penOnly = v; st.penSeen = true; ADC.saveState(); ADC.toast(v ? 'Solo la penna disegna. Due dita spostano e ingrandiscono.' : 'Ora puoi disegnare anche con il dito.'); }),
      toggle('Pressione della penna', 'sliders', st.pressure, (v) => { st.pressure = v; ADC.saveState(); }),
      toggle('Annulla con un tocco a due dita', 'undo', st.tapUndo, (v) => { st.tapUndo = v; ADC.saveState(); }),
      h('div', { style: { padding: '6px 8px' } }, slider('Tratto stabile', st.streamline / 0.8, (v) => Math.round(v * 100) + '%', (v) => { st.streamline = v * 0.8; }))
    );
  }

  UI.help = function () {
    ADC.dialog({
      title: 'Come si usa', wide: true,
      body: h('dl', { class: 'gest' },
        h('dt', null, 'Riempi'), h('dd', null, 'Tocca una zona del disegno: si colora tutta, fin sotto le linee, senza aloni bianchi.'),
        h('dt', null, 'Nei bordi'), h('dd', null, 'Con i pennelli il colore resta nella zona da cui parti, anche se la mano esce dalle righe.'),
        h('dt', null, 'Zone scelte'), h('dd', null, 'Tocca più zone per sceglierle, poi dipingi: il colore va solo lì.'),
        h('dt', null, 'Due dita'), h('dd', null, 'Pizzica per ingrandire, trascina per spostare il foglio. Un tocco veloce con due dita annulla, con tre ripete.'),
        h('dt', null, 'Tieni premuto'), h('dd', null, 'Con il dito fermo sul disegno prendi il colore che c’è in quel punto.'),
        h('dt', null, 'Penna'), h('dd', null, 'Appena usi la penna, l’app disegna solo con quella e ignora il palmo. Si cambia dal menu.'),
        h('dt', null, 'Salvataggio'), h('dd', null, 'Il lavoro si salva da solo mentre colori. Lo ritrovi in «I miei lavori».')),
      actions: [{ label: 'Ho capito', primary: true }]
    });
  };

  /* ============ Esportazione e stampa ============ */
  const slug = (s) => String(s || 'disegno').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'disegno';
  UI.exportDialog = function () {
    let url = null, blob = null;
    const title = (ADC.App.current && ADC.App.current.meta.title) || 'disegno';
    const name = 'arca-dei-colori-' + slug(title) + '.png';
    const img = h('img', { class: 'preview', alt: 'Anteprima del tuo disegno' });
    const cLines = h('input', { type: 'checkbox', id: 'ex-lines', checked: true });
    const cClear = h('input', { type: 'checkbox', id: 'ex-clear' });
    const note = h('p', { style: { marginTop: '12px' } }, ADC.embedded && !ADC.downloads
      ? 'Per salvare, tieni premuta l’immagine e scegli «Salva immagine».'
      : 'Su tablet puoi anche tenere premuta l’immagine e scegliere «Salva immagine».');
    const render = async () => {
      const c = E.compose({ lines: cLines.checked, forceLines: cLines.checked, paper: !cClear.checked });
      blob = await new Promise((r) => c.toBlob(r, 'image/png'));
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob); img.src = url;
    };
    cLines.addEventListener('change', render); cClear.addEventListener('change', render);
    const actions = [{ label: 'Chiudi' }];
    if (ADC.canShare()) actions.push({ label: 'Condividi', icon: 'share', onClick: () => { if (blob) ADC.shareFile(blob, name, title); return false; } });
    if (!ADC.embedded || ADC.downloads) actions.push({
      label: 'Salva sul dispositivo', icon: 'download', primary: true, onClick: () => {
        if (blob) ADC.saveFile(blob, name).then((r) => ADC.toast(r === 'ok' ? 'Immagine salvata.' : r === 'no' ? 'Salvataggio annullato.' : 'Non riesco a salvare da qui: tieni premuta l’immagine.'));
        return false;
      }
    });
    ADC.dialog({
      title: 'Salva l’immagine', wide: true,
      body: [img, h('div', { class: 'checks' },
        E.hasLines ? h('label', { for: 'ex-lines' }, cLines, 'Con le linee del disegno') : null,
        h('label', { for: 'ex-clear' }, cClear, 'Sfondo trasparente')), note],
      actions, onClose: () => { if (url) setTimeout(() => URL.revokeObjectURL(url), 500); }
    });
    render();
  };
  UI.printDialog = function () {
    const go = (linesOnly) => {
      const c = E.compose(linesOnly ? { colors: false, forceLines: true, paper: false } : { forceLines: true });
      const im = new Image();
      im.onload = () => { $('#print-area').replaceChildren(im); setTimeout(() => { try { window.print(); } catch (e) { ADC.toast('La stampa non è disponibile qui.'); } }, 80); };
      im.src = c.toDataURL('image/png');
    };
    ADC.dialog({
      title: 'Stampa',
      body: h('div', { class: 'choice' },
        h('button', { type: 'button', onclick: () => go(false) }, h('b', null, 'Il disegno colorato'), h('span', null, 'Stampa il tuo lavoro così com’è.')),
        E.hasLines ? h('button', { type: 'button', onclick: () => go(true) }, h('b', null, 'Solo le linee'), h('span', null, 'Un foglio in bianco e nero da colorare a mano.')) : null),
      actions: [{ label: 'Chiudi' }]
    });
  };

  /* ============ Avvio e collegamenti ============ */
  UI.init = function () {
    $('#btn-undo').addEventListener('click', () => E.undo());
    $('#btn-redo').addEventListener('click', () => E.redo());
    $('#btn-fit').addEventListener('click', () => E.fit());
    $('#btn-layers').setAttribute('data-panel', 'layers');
    $('#btn-layers').addEventListener('click', () => openPanel('layers', 'right', buildLayersPanel));
    $('#btn-menu').setAttribute('data-panel', 'menu');
    $('#btn-menu').addEventListener('click', () => openPanel('menu', 'right', buildMenuPanel));
    $('#btn-export').addEventListener('click', () => { closePanel(); UI.exportDialog(); });
    $('#btn-back').addEventListener('click', () => ADC.App.closeEditor());
    $('#file-layer').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      const url = URL.createObjectURL(f);
      try { E.addImageLayer(await ADC.loadImage(url)); ADC.toast('Immagine aggiunta come nuovo livello.'); }
      catch (err) { ADC.toast('Non riesco a leggere questa immagine.'); }
      URL.revokeObjectURL(url);
    });

    /* un tocco fuori dal pannello lo chiude (senza lasciare segni sul foglio) */
    document.addEventListener('pointerdown', (e) => {
      if (!panelKind) return;
      const t = e.target;
      if ($('#panel').contains(t) || (t.closest && t.closest('[data-panel]'))) return;
      const inView = $('#viewport').contains(t);
      closePanel();
      if (inView) { e.stopPropagation(); e.preventDefault(); }
    }, true);

    E.onHistory = (u, r) => { $('#btn-undo').disabled = !u; $('#btn-redo').disabled = !r; };
    E.onView = (z) => { $('#zoom-label').textContent = Math.round(z * 100) + '%'; };
    E.onLayers = () => rebuildPanel('layers');
    E.onSelection = () => buildOptions();
    E.onPick = (c) => {
      UI.setColor(c);
      if (panelKind === 'color') rebuildPanel('color');
      ADC.toast('Colore preso dal disegno.', 1300);
    };
    E.onPen = () => {
      if (st.penSeen) return;
      st.penSeen = true; st.penOnly = true; ADC.saveState();
      ADC.toast('Penna riconosciuta: ora disegna solo la penna, le dita spostano e ingrandiscono. Puoi cambiarlo dal menu.', 6000);
    };

    window.addEventListener('keydown', (e) => {
      if ($('#editor').hidden || /input|textarea/i.test(e.target.tagName) && e.target.type !== 'range') return;
      const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) E.redo(); else E.undo(); }
      else if (mod && k === 'y') { e.preventDefault(); E.redo(); }
      else if (mod) return;
      else if (k === ' ') { E.spaceDown = true; e.preventDefault(); }
      else if (k === 'b') UI.setTool('brush');
      else if (k === 'e') UI.setTool('eraser');
      else if (k === 'g') UI.setTool('fill');
      else if (k === 'i') UI.setTool('picker');
      else if (k === 'h') UI.setTool('pan');
      else if (k === '0') E.fit();
      else if (k === '[' || k === ']') {
        const b = st.tool === 'eraser' ? B.eraser : B.byId(st.brushId), bs = B.settings(b);
        bs.size = clamp(Math.round(bs.size * (k === ']' ? 1.2 : 1 / 1.2)), b.min, b.max);
        buildOptions(); ADC.saveState();
      } else if (k === 'escape') closePanel();
    });
    window.addEventListener('keyup', (e) => { if (e.key === ' ') E.spaceDown = false; });
  };

  /* chiamata quando un lavoro è stato aperto */
  UI.onOpen = function (meta) {
    $('#doc-title').textContent = meta.title;
    closePanel();
    if (!E.regions && st.tool === 'fill' && !E.hasLines) { /* tela bianca: si parte dal pennello */ st.tool = 'brush'; lastPaint = 'brush'; }
    buildRail(); buildOptions(); buildColorbar();
    E.setGuides(st.symmetry);
    if (!ADC.store.get('guida', false)) { ADC.store.set('guida', true); UI.help(); }
  };
  UI.setDocState = (t) => { $('#doc-state').textContent = t || ''; };
})();
