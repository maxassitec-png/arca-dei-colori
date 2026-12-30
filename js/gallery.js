/* Arca dei Colori — schermata iniziale: barra degli stili, disegni, il mio diario, cestino, importazione */
(function () {
  'use strict';
  const ADC = window.ADC, { h, $ } = ADC, I = ADC.icon;
  const G = (ADC.Gallery = {});
  let cur = 'inizio', level = 0, io = null;
  const PETALS = ['#e63946', '#f3722c', '#f9c74f', '#43aa8b', '#2a9d8f', '#277da1', '#6a4c93', '#f15bb5'];
  ADC.emblemSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0e1830"/>' +
    '<circle cx="256" cy="256" r="200" fill="#17233f" stroke="#f3b93f" stroke-width="12"/><g stroke="#0e1830" stroke-width="8" stroke-linejoin="round">' +
    PETALS.map((c, i) => `<path d="M256 256Q204 150 256 70Q308 150 256 256Z" fill="${c}" transform="rotate(${i * 45} 256 256)"/>`).join('') +
    '</g><circle cx="256" cy="256" r="66" fill="#0e1830" stroke="#f3b93f" stroke-width="10"/><path d="M243 212h26v31h31v26h-31v31h-26v-31h-31v-26h31z" fill="#f3b93f"/></svg>';

  const fmtDate = (t) => new Date(t).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
  const fmtDay = (t) => { const s = new Date(t).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1); };
  const fmtTime = (t) => new Date(t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const thumbOf = (id) => ADC.svgUrl(ADC.drawingSvg(id));

  /* Le anteprime si costruiscono solo quando stanno per entrare nello schermo: con più di mille disegni è indispensabile. */
  function lazyImg(id, alt) {
    const img = h('img', { alt: alt || '', decoding: 'async', draggable: 'false', 'data-id': id });
    if (!('IntersectionObserver' in window)) { try { img.src = thumbOf(id); } catch (e) { /* disegno difettoso */ } return img; }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          io.unobserve(en.target);
          try { en.target.src = thumbOf(en.target.dataset.id); } catch (e) { /* disegno difettoso: resta vuoto */ }
        }
      }, { rootMargin: '500px' });
    }
    io.observe(img);
    return img;
  }
  function pane(art, title, ref, onClick, extra) {
    return h('div', { class: 'pane' },
      h('button', { class: 'pane', type: 'button', onclick: onClick }, art, h('span', { class: 'pane-title' }, title), ref ? h('span', { class: 'pane-ref' }, ref) : null),
      extra || null);
  }
  const artImg = (src, alt) => h('span', { class: 'pane-art' }, h('img', { src, alt: alt || '', loading: 'lazy', decoding: 'async', draggable: 'false' }));
  const artLazy = (id, alt) => h('span', { class: 'pane-art' }, lazyImg(id, alt));
  const stylesWithArt = () => ADC.styles.filter((s) => ADC.byStyle(s.id).length);
  /* il disegno che rappresenta uno stile: il primo non troppo fitto, così si legge anche da piccolo */
  function coverOf(styleId) {
    const list = ADC.byStyle(styleId);
    return (list.find((d) => d.level === 2) || list[0]).id;
  }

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

  /* Barra degli stili: si scorre col dito, un tocco apre lo stile */
  function buildBar() {
    const item = (id, name, art) => h('button', { class: 'style' + (cur === id ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': cur === id ? 'true' : 'false', 'data-style': id, onclick: () => openStyle(id) },
      h('span', { class: 'style-art' }, art), h('span', { class: 'style-name' }, name));
    $('#stylebar').replaceChildren(
      item('inizio', 'Inizio', h('span', { class: 'style-emblem', html: ADC.emblemSvg })),
      ...stylesWithArt().map((s) => item(s.id, s.name, lazyImg(coverOf(s.id), ''))));
  }
  function markBar(scroll) {
    for (const b of $('#stylebar').children) {
      const on = b.dataset.style === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && scroll) { try { b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) { /* browser vecchi */ } }
    }
  }
  function openStyle(id) {
    cur = id; level = 0;
    markBar(true);
    buildBody();
    $('.home-main').scrollTop = 0;
  }
  G.openStyle = openStyle;

  function buildToday() {
    const list = ADC.catalog;
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    const d = list[(day * 37) % list.length];
    const st = ADC.style(d.style);
    return h('div', { class: 'today' },
      h('img', { src: thumbOf(d.id), alt: d.title }),
      h('div', null,
        h('div', { class: 'eyebrow' }, 'Il disegno di oggi'),
        h('h2', null, d.title),
        h('p', null, d.ref ? h('span', { class: 'ref' }, d.ref) : null, d.ref && d.text ? ' · ' : '', d.text || (st ? st.text : '')),
        h('button', { class: 'btn primary', type: 'button', onclick: () => startDrawing(d) }, 'Colora questo disegno')));
  }
  function buildHome() {
    const styles = stylesWithArt();
    return [
      buildToday(),
      h('div', { class: 'grid tools' },
        pane(h('span', { class: 'pane-art extra', html: I('plus') }), 'Tela bianca', 'Disegna quello che vuoi', () => ADC.App.newBlank()),
        pane(h('span', { class: 'pane-art extra', html: I('image') }), 'Importa un disegno', 'Dalle tue foto o dai tuoi file', () => $('#file-import').click())),
      h('h2', { class: 'sect' }, 'Scegli uno stile'),
      h('p', { class: 'note' }, styles.length + ' stili e ' + ADC.catalog.length + ' disegni. Scorri la barra in alto con il dito, oppure tocca uno stile qui sotto.'),
      h('div', { class: 'grid' }, styles.map((s) => pane(artLazy(coverOf(s.id), s.name), s.name, ADC.byStyle(s.id).length + ' disegni', () => openStyle(s.id))))
    ];
  }
  function buildStyle(s) {
    const all = ADC.byStyle(s.id);
    const list = level ? all.filter((d) => d.level === level) : all;
    const chip = (n, label) => h('button', { class: 'chip' + (level === n ? ' on' : ''), type: 'button', 'aria-pressed': level === n ? 'true' : 'false', onclick: () => { level = n; buildBody(); } }, label);
    return [
      h('div', { class: 'style-head' }, h('h2', null, s.name), h('p', null, s.text, ' ', h('b', null, all.length + ' disegni.'))),
      h('div', { class: 'chips', role: 'group', 'aria-label': 'Difficoltà' }, chip(0, 'Tutti'), chip(1, 'Facili'), chip(2, 'Medi'), chip(3, 'Ricchi di dettagli')),
      list.length
        ? h('div', { class: 'grid' }, list.map((d) => pane(artLazy(d.id, d.title), d.title, (d.ref ? d.ref + ' · ' : '') + ADC.levels[d.level], () => startDrawing(d))))
        : h('p', { class: 'note' }, 'In questo stile non ci sono disegni di questa difficoltà.')
    ];
  }
  function buildBody() {
    const s = cur === 'inizio' ? null : ADC.style(cur);
    if (cur !== 'inizio' && (!s || !ADC.byStyle(cur).length)) cur = 'inizio';
    $('#lib-body').replaceChildren(...(cur === 'inizio' ? buildHome() : buildStyle(s)));
  }

  /* ---------- Il mio diario ---------- */
  const askText = (...args) => ADC.askText(...args);
  function workMenu(m) {
    ADC.dialog({
      title: m.title,
      body: [h('p', null, 'Ultima modifica: ' + fmtDate(m.updated) + ', ' + fmtTime(m.updated) + '.'), m.note ? h('p', { class: 'quote' }, '«' + m.note + '»') : null,
        h('div', { class: 'row' },
          h('button', { class: 'btn small', type: 'button', onclick: async (e) => {
            e.target.closest('.dlg-back').remove();
            const t = await askText('Un pensiero per questo disegno', 'Che cosa ti ha fatto pensare? Per chi l’hai colorato?', m.note, true);
            if (t != null) { m.note = t; await ADC.db.save(m); G.refreshMine(); }
          } }, m.note ? 'Cambia il pensiero' : 'Scrivi un pensiero'),
          h('button', { class: 'btn small', type: 'button', onclick: async (e) => {
            e.target.closest('.dlg-back').remove();
            const t = await askText('Titolo del disegno', 'Titolo', m.title, false);
            if (t) { m.title = t; await ADC.db.save(m); G.refreshMine(); }
          } }, 'Cambia il titolo'))],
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
    const live = all.filter((m) => !m.deleted).sort((a, b) => b.updated - a.updated), bin = all.filter((m) => m.deleted && m.deleted >= monthAgo);
    $('#mine-count').textContent = live.length ? '(' + live.length + ')' : '';
    $('#mine-note').textContent = !live.length
      ? 'Questo è il tuo diario: ogni disegno che colori resta qui, con la sua data. Si salva da solo mentre colori.'
      : ADC.db.persistent
        ? 'Il tuo diario è salvato su questo dispositivo, giorno per giorno. Per conservare un disegno altrove, aprilo e scegli «Salva l’immagine».'
        : 'Su questo dispositivo non posso salvare in modo permanente: prima di chiudere, apri i lavori e scegli «Salva l’immagine».';
    /* un gruppo per ogni giorno, dal più recente */
    const kids = [];
    let lastDay = '';
    let grid = null;
    for (const m of live) {
      const day = fmtDay(m.updated);
      if (day !== lastDay) { lastDay = day; grid = h('div', { class: 'grid' }); kids.push(h('h2', { class: 'day' }, day), grid); }
      grid.append(pane(artImg(m.thumb || '', m.title), m.title, m.note ? '«' + m.note + '»' : 'ore ' + fmtTime(m.updated), () => ADC.App.openSaved(m.id),
        h('button', { class: 'dots pane-more', type: 'button', 'aria-label': 'Altre azioni per ' + m.title, html: I('more'), onclick: () => workMenu(m) })));
    }
    $('#mine-grid').replaceChildren(...kids);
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
    $('#stylebar').hidden = which !== 'lib';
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
    buildBar(); buildBody();
    G.refreshMine();
  };
})();
