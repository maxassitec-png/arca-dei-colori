/* Arca dei Colori — avvio, apertura dei lavori e salvataggio automatico */
(function () {
  'use strict';
  const ADC = window.ADC, { $ } = ADC, E = ADC.Engine;
  const App = (ADC.App = { current: null });
  let saveTimer = 0, saving = false, again = false, closing = false, askedKeep = false;

  /* tela più leggera sui dispositivi con poca memoria */
  function pickSize() {
    const mem = navigator.deviceMemory;
    return mem && mem <= 4 ? 1536 : 2048;
  }
  function loader(on, text) {
    $('#loader').hidden = !on;
    if (text) $('#loader-text').textContent = text;
  }
  function show(screen) {
    $('#home').hidden = screen !== 'home';
    $('#editor').hidden = screen !== 'editor';
  }
  /* lascia disegnare la schermata prima di un lavoro pesante (con riserva se la pagina è in secondo piano) */
  const nextFrame = () => new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 120); });
  const toPng = (canvas) => new Promise((r) => canvas.toBlob(r, 'image/png')).then((b) => b.arrayBuffer());

  async function lineFor(meta, data, size) {
    const dr = meta.drawingId ? ADC.drawing(meta.drawingId) : null;
    if (meta.drawingId && !(data && data.lineSrc)) {
      const svg = ADC.drawingSvg(meta.drawingId);
      if (!svg) return null;
      const img = await ADC.loadImage(ADC.svgUrl(svg.replace('width="1000" height="1000"', `width="${size}" height="${size}"`)));
      const { c, ctx } = ADC.canvas(size, size, true);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      return { canvas: c, opts: (dr && dr.opts) || null, fresh: true };
    }
    if (data && data.lineSrc) {
      const url = URL.createObjectURL(new Blob([data.lineSrc], { type: 'image/png' }));
      try {
        const img = await ADC.loadImage(url);
        const { c, ctx } = ADC.canvas(size, size, true);
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        /* un disegno del catalogo salvato con il lavoro usa le sue soglie; uno importato quelle per le foto */
        return { canvas: c, opts: data.lineKind === 'catalogo' ? ((dr && dr.opts) || null) : { lo: 46, hi: 200, thr: 112 } };
      } finally { URL.revokeObjectURL(url); }
    }
    return null;
  }

  App.open = async function (meta, data, isNew) {
    loader(true, 'Preparo il disegno…');
    show('editor');
    await nextFrame();
    try {
      const size = (data && data.size) || pickSize();
      const line = await lineFor(meta, data, size);
      await E.open({
        size, paper: data && data.paper, lineVisible: data ? data.lineVisible : true,
        line: line && line.canvas, lineOpts: line && line.opts, layers: data && data.layers, active: data && data.active
      });
      App.current = { meta, lineSrc: data && data.lineSrc, lineKind: data && data.lineKind, savedVer: E.docVer, force: false, isNew: !!isNew,
        /* il disegno del catalogo viene salvato insieme al lavoro: se un giorno il catalogo cambia, i tuoi colori restano al loro posto */
        lineCanvas: line && line.fresh ? line.canvas : null };
      pushEditorStep();
      ADC.UI.onOpen(meta);
      const dr = meta.drawingId ? ADC.drawing(meta.drawingId) : null;
      if (dr && dr.numbers) await ADC.Numeri.start(dr); else ADC.Numeri.stop();
      ADC.UI.setDocState(isNew ? '' : 'Salvato');
    } catch (e) {
      console.error(e);
      App.current = null;
      show('home');
      ADC.toast('Non riesco ad aprire questo disegno.');
    }
    loader(false);
  };

  /* chiede al dispositivo di non cancellare i lavori quando lo spazio scarseggia (una sola volta, dopo il primo salvataggio) */
  function keepStorage() {
    if (askedKeep || ADC.embedded || !navigator.storage || !navigator.storage.persist) return;
    askedKeep = true;
    try { navigator.storage.persist().catch(() => {}); } catch (e) { /* facoltativo */ }
  }

  /* tasto o gesto «indietro» del tablet: dall'editor si torna alla galleria, senza uscire dall'app */
  const canStep = !ADC.embedded && !!(window.history && history.pushState);
  const inEditorStep = () => { try { return canStep && !!history.state && history.state.adc === 'editor'; } catch (e) { return false; } };
  function pushEditorStep() {
    if (!canStep || inEditorStep()) return;
    try { history.pushState({ adc: 'editor' }, ''); } catch (e) { /* non indispensabile */ }
  }
  window.addEventListener('popstate', () => {
    if (!App.current) return;
    const dlg = $('#dialogs').lastElementChild;
    if (dlg) {
      /* con una finestra aperta, «indietro» chiude la finestra e si resta sul disegno */
      dlg.dispatchEvent(new Event('pointerdown'));
      pushEditorStep();
      return;
    }
    App.closeEditor(true);
  });

  async function saveNow() {
    const cur = App.current;
    if (!cur) return;
    if (saving) { again = true; return; }
    if (!cur.force && cur.savedVer === E.docVer) return;
    saving = true;
    ADC.UI.setDocState('Salvataggio…');
    try {
      const ver = E.docVer;
      const ser = await E.serialize();
      cur.meta.updated = Date.now();
      cur.meta.thumb = E.compose({ size: 360, forceLines: true }).toDataURL('image/jpeg', 0.84);
      const data = Object.assign({ id: cur.meta.id }, ser);
      if (cur.lineCanvas && !cur.lineSrc) { cur.lineSrc = await toPng(cur.lineCanvas); cur.lineKind = 'catalogo'; cur.lineCanvas = null; }
      if (cur.lineSrc) { data.lineSrc = cur.lineSrc; if (cur.lineKind) data.lineKind = cur.lineKind; }
      await ADC.db.save(cur.meta, data);
      cur.savedVer = ver; cur.force = false; cur.isNew = false;
      keepStorage();
      if (App.current === cur) ADC.UI.setDocState(ADC.db.persistent ? 'Salvato' : 'Salvato solo per questa sessione');
    } catch (e) {
      console.error(e);
      if (App.current === cur) ADC.UI.setDocState('Salvataggio non riuscito');
    }
    saving = false;
    if (again) { again = false; return saveNow(); }
  }
  function scheduleSave() {
    ADC.Numeri.changed();
    clearTimeout(saveTimer);
    ADC.UI.setDocState('');
    saveTimer = setTimeout(saveNow, 1400);
  }
  App.saveNow = saveNow;

  App.closeEditor = async function (fromBack) {
    if (closing || !App.current) return;
    closing = true;
    const cur = App.current;
    try {
      clearTimeout(saveTimer);
      E.cancelStroke();
      if (cur.force || cur.savedVer !== E.docVer) {
        loader(true, 'Salvo il tuo lavoro…');
        while (saving) await new Promise((r) => setTimeout(r, 60));
        await saveNow();
        loader(false);
      }
      App.current = null;
      ADC.Numeri.stop();
      E.close();
      show('home');
      if (!cur.isNew) ADC.Gallery.showTab('mine'); else ADC.Gallery.refreshMine();
    } finally {
      App.current = null;
      closing = false;
    }
    if (fromBack !== true && inEditorStep()) history.back();
  };

  const newMeta = (title, extra) => Object.assign({ id: ADC.uid(), title, created: Date.now(), updated: Date.now() }, extra);
  App.newFromDrawing = (d) => App.open(newMeta(d.title, { drawingId: d.id, kind: 'catalogo' }), null, true);
  App.newBlank = () => App.open(newMeta('Tela bianca', { kind: 'tela' }), null, true);
  App.newImport = async function (img, mode) {
    loader(true, 'Preparo il disegno…');
    await nextFrame();
    const size = pickSize();
    const { c, ctx } = ADC.canvas(size, size);
    if (mode === 'lines') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); }
    const k = Math.min(size / img.width, size / img.height), w = img.width * k, hh = img.height * k;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, (size - w) / 2, (size - hh) / 2, w, hh);
    const png = await toPng(c);
    const data = mode === 'lines'
      ? { size, lineSrc: png }
      : { size, layers: [{ name: 'Immagine', png }, { name: 'Colore' }], active: 1 };
    await App.open(newMeta(mode === 'lines' ? 'Disegno importato' : 'Foto importata', { kind: 'importato' }), data, true);
    if (App.current) { App.current.force = true; scheduleSave(); }
  };
  App.openSaved = async function (id) {
    loader(true, 'Apro il tuo lavoro…');
    try {
      const meta = await ADC.db.getMeta(id), data = await ADC.db.getData(id);
      if (!meta || !data) { loader(false); ADC.toast('Non trovo più questo lavoro.'); return; }
      await App.open(meta, data, false);
    } catch (e) { console.error(e); loader(false); ADC.toast('Non riesco ad aprire questo lavoro.'); }
  };
  App.duplicate = async function (id) {
    const meta = await ADC.db.getMeta(id), data = await ADC.db.getData(id);
    if (!meta || !data) return;
    const nid = ADC.uid();
    await ADC.db.save(Object.assign({}, meta, { id: nid, title: meta.title + ' (copia)', created: Date.now(), updated: Date.now() }), Object.assign({}, data, { id: nid }));
    ADC.toast('Copia creata.');
  };

  function start(d) {
    ADC.fillIcons();
    E.init($('#viewport'));
    ADC.UI.init();
    ADC.Gallery.init();
    ADC.Install.init();
    E.onChange = scheduleSave;
    document.addEventListener('visibilitychange', () => { if (document.hidden && App.current) { clearTimeout(saveTimer); saveNow(); } });
    window.addEventListener('pagehide', () => { if (App.current) saveNow(); });
    if (d && d.work) App.openSaved(d.work);
    /* fuori da Claude, su un indirizzo sicuro: mette da parte i file dell'app per l'uso senza internet */
    if ('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol) && !ADC.embedded) {
      navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => ADC.Install.offlineReady()).catch(() => {});
    }
  }

  /* se la pagina viene ricaricata da un aggiornamento, riapre il lavoro in corso */
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { try { hot.snapshot(() => ({ work: App.current && !App.current.isNew ? App.current.meta.id : null })); } catch (e) { /* facoltativo */ } }
  const boot = () => { if (hot && hot.ready) hot.ready((d) => start(d || {})); else start((hot && hot.data) || {}); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
