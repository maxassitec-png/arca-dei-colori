/* Arca dei Colori — schermata iniziale: disegni, i miei lavori, cestino, importazione */
(function () {
  'use strict';
  const ADC = window.ADC, { h, $ } = ADC, I = ADC.icon;
  const G = (ADC.Gallery = {});
  let cat = 'tutti';
  const PETALS = ['#e63946', '#f3722c', '#f9c74f', '#43aa8b', '#2a9d8f', '#277da1', '#6a4c93', '#f15bb5'];
  ADC.emblemSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0e1830"/>' +
    '<circle cx="256" cy="256" r="200" fill="#17233f" stroke="#f3b93f" stroke-width="12"/><g stroke="#0e1830" stroke-width="8" stroke-linejoin="round">' +
    PETALS.map((c, i) => `<path d="M256 256Q204 150 256 70Q308 150 256 256Z" fill="${c}" transform="rotate(${i * 45} 256 256)"/>`).join('') +
    '</g><circle cx="256" cy="256" r="66" fill="#0e1830" stroke="#f3b93f" stroke-width="10"/><path d="M243 212h26v31h31v26h-31v31h-26v-31h-31v-26h31z" fill="#f3b93f"/></svg>';

  const fmtDate = (t) => new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
  const thumbOf = (id) => ADC.svgUrl(ADC.drawingSvg(id));

  function pane(art, title, ref, onClick, extra) {
    return h('div', { class: 'pane' },
      h('button', { class: 'pane', type: 'button', onclick: onClick }, art, h('span', { class: 'pane-title' }, title), ref ? h('span', { class: 'pane-ref' }, ref) : null),
      extra || null);
  }
  const artImg = (src, alt) => h('span', { class: 'pane-art' }, h('img', { src, alt: alt || '', loading: 'lazy', decoding: 'async', draggable: 'false' }));

  /* ---------- Disegni ---------- */
  async function startDrawing(d) {
    const mine = (await ADC.db.listMeta()).filter((m) => m.drawingId === d.id && !m.deleted);
    if (!mine.length) { ADC.App.newFromDrawing(d); return; }
    ADC.dialog({
      title: d.title,
      body: h('p', null, 'Hai già iniziato a colorare questo disegno. Vuoi continuare da dove eri rimasto o partire da un foglio nuovo?'),
      actions: [{ label: 'Foglio nuovo', onClick: () => { ADC.App.newFromDrawing(d); } }, { label: 'Continua', primary: true, onClick: () => { ADC.App.openSaved(mine[0].id); } }]
    });
  }
  function buildToday() {
    const list = ADC.catalog;
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    const d = list[day % list.length];
    $('#today').replaceChildren(h('div', { class: 'today' },
      h('img', { src: thumbOf(d.id), alt: d.title }),
      h('div', null,
        h('div', { class: 'eyebrow' }, 'Il disegno di oggi'),
        h('h2', null, d.title),
        h('p', null, h('span', { class: 'ref' }, d.ref), ' · ', d.text),
        h('button', { class: 'btn primary', type: 'button', onclick: () => startDrawing(d) }, 'Colora questo disegno'))));
  }
  function buildCats() {
    $('#cats').replaceChildren(...ADC.categories.map((c) =>
      h('button', { class: 'chip' + (c.id === cat ? ' on' : ''), type: 'button', 'aria-pressed': c.id === cat ? 'true' : 'false', onclick: () => { cat = c.id; buildCats(); buildLibrary(); } }, c.name)));
  }
  function buildLibrary() {
    const kids = [];
    if (cat === 'tutti') {
      kids.push(pane(h('span', { class: 'pane-art extra', html: I('plus') }), 'Tela bianca', 'Disegna quello che vuoi', () => ADC.App.newBlank()));
      kids.push(pane(h('span', { class: 'pane-art extra', html: I('image') }), 'Importa un disegno', 'Dalle tue foto o dai tuoi file', () => $('#file-import').click()));
    }
    for (const d of ADC.catalog) {
      if (cat !== 'tutti' && d.cat !== cat) continue;
      kids.push(pane(artImg(thumbOf(d.id), d.title), d.title, d.ref + ' · ' + ADC.levels[d.level], () => startDrawing(d)));
    }
    $('#lib-grid').replaceChildren(...kids);
  }

  /* ---------- I miei lavori ---------- */
  function workMenu(m) {
    ADC.dialog({
      title: m.title,
      body: h('p', null, 'Ultima modifica: ' + fmtDate(m.updated) + '.'),
      actions: [
        { label: 'Nel cestino', danger: true, onClick: () => { m.deleted = Date.now(); ADC.db.save(m).then(G.refreshMine); ADC.toast('Spostato nel cestino: puoi recuperarlo quando vuoi.'); } },
        { label: 'Duplica', icon: 'copy', onClick: () => { ADC.App.duplicate(m.id).then(G.refreshMine); } },
        { label: 'Apri', primary: true, onClick: () => { ADC.App.openSaved(m.id); } }
      ]
    });
  }
  G.refreshMine = async function () {
    let all = [];
    try { all = await ADC.db.listMeta(); } catch (e) { all = []; }
    const monthAgo = Date.now() - 30 * 86400000;
    for (const m of all.filter((x) => x.deleted && x.deleted < monthAgo)) ADC.db.remove(m.id);
    const live = all.filter((m) => !m.deleted), bin = all.filter((m) => m.deleted && m.deleted >= monthAgo);
    $('#mine-count').textContent = live.length ? '(' + live.length + ')' : '';
    $('#mine-note').textContent = !live.length
      ? 'Qui troverai i disegni che hai iniziato: si salvano da soli mentre colori.'
      : ADC.db.persistent
        ? 'I tuoi lavori sono salvati su questo dispositivo. Per conservarli altrove, aprili e scegli «Salva l’immagine».'
        : 'Su questo dispositivo non posso salvare in modo permanente: prima di chiudere, apri i lavori e scegli «Salva l’immagine».';
    $('#mine-grid').replaceChildren(...live.map((m) =>
      pane(artImg(m.thumb || '', m.title), m.title, fmtDate(m.updated), () => ADC.App.openSaved(m.id),
        h('button', { class: 'dots pane-more', type: 'button', 'aria-label': 'Altre azioni per ' + m.title, html: I('more'), onclick: () => workMenu(m) }))));
    const binEl = $('#bin');
    if (!bin.length) { binEl.replaceChildren(); return; }
    binEl.replaceChildren(h('details', { class: 'bin' },
      h('summary', null, h('span', { html: I('trash') }), 'Cestino (' + bin.length + ') · i lavori restano qui per 30 giorni'),
      h('div', { class: 'row', style: { margin: '8px 0' } }, h('button', { class: 'btn small danger', type: 'button', onclick: async () => {
        if (await ADC.confirm('Svuotare il cestino?', 'I lavori nel cestino verranno eliminati per sempre e non si potranno recuperare.', 'Elimina per sempre', true)) { await Promise.all(bin.map((m) => ADC.db.remove(m.id))); G.refreshMine(); }
      } }, 'Svuota il cestino')),
      h('div', { class: 'grid' }, bin.map((m) => h('div', { class: 'pane' }, artImg(m.thumb || '', m.title), h('span', { class: 'pane-title' }, m.title),
        h('div', { class: 'row' },
          h('button', { class: 'btn small', type: 'button', onclick: () => { delete m.deleted; ADC.db.save(m).then(G.refreshMine); } }, 'Ripristina'),
          h('button', { class: 'btn small', type: 'button', onclick: async () => {
            if (await ADC.confirm('Eliminare per sempre?', '«' + m.title + '» non si potrà più recuperare.', 'Elimina per sempre', true)) { await ADC.db.remove(m.id); G.refreshMine(); }
          } }, 'Elimina')))))));
  };

  function showTab(which) {
    $('#tab-lib').classList.toggle('on', which === 'lib');
    $('#tab-mine').classList.toggle('on', which === 'mine');
    $('#view-lib').hidden = which !== 'lib';
    $('#view-mine').hidden = which !== 'mine';
    if (which === 'mine') G.refreshMine();
  }
  G.showTab = showTab;

  /* ---------- Importazione ---------- */
  function importDialog(img) {
    ADC.dialog({
      title: 'Che cosa hai scelto?',
      body: h('div', { class: 'choice' },
        h('button', { type: 'button', onclick: (e) => { e.target.closest('.dlg-back').remove(); ADC.App.newImport(img, 'lines'); } },
          h('b', null, 'Un disegno da colorare'), h('span', null, 'Linee nere su fondo bianco: potrai riempire le zone e restare nei bordi.')),
        h('button', { type: 'button', onclick: (e) => { e.target.closest('.dlg-back').remove(); ADC.App.newImport(img, 'photo'); } },
          h('b', null, 'Una foto o un’immagine a colori'), h('span', null, 'La metto sul foglio: potrai dipingerci sopra o ricalcarla.'))),
      actions: [{ label: 'Annulla' }]
    });
  }

  G.init = function () {
    $('#emblem').innerHTML = ADC.emblemSvg;
    $('#tab-lib').addEventListener('click', () => showTab('lib'));
    $('#tab-mine').addEventListener('click', () => showTab('mine'));
    $('#file-import').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      const url = URL.createObjectURL(f);
      try { importDialog(await ADC.loadImage(url)); }
      catch (err) { ADC.toast('Non riesco a leggere questa immagine. Prova con un file JPG o PNG.'); }
    });
    buildToday(); buildCats(); buildLibrary();
    G.refreshMine();
  };
})();
