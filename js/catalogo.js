/* Arca dei Colori — catalogo: stili (i "formati" della galleria) e disegni.
   Ogni file di disegni registra il suo stile con ADC.addStyle e i suoi disegni con ADC.addDrawings.
   I disegni si costruiscono solo quando servono (anteprima o apertura), così la galleria resta leggera. */
(function () {
  'use strict';
  const ADC = window.ADC;
  const byId = new Map(), svgCache = new Map(), MAX_CACHE = 160;

  ADC.styles = [];
  ADC.catalog = [];
  ADC.levels = ['', 'Facile', 'Medio', 'Ricco di dettagli'];
  /* le vecchie categorie dei primi disegni confluiscono negli stili */
  const OLD = { simboli: 'bibbia', antico: 'bibbia', gesu: 'bibbia', vetrate: 'vetrate', mandala: 'mandala' };

  /* s: { id, name, text (una riga che descrive lo stile), order } */
  ADC.addStyle = function (s) {
    const had = ADC.styles.find((x) => x.id === s.id);
    if (had) { Object.assign(had, s); return had; }
    ADC.styles.push(s);
    ADC.styles.sort((a, b) => (a.order || 99) - (b.order || 99));
    return s;
  };
  ADC.style = (id) => ADC.styles.find((s) => s.id === id);

  /* d: { id, title, style, level (1-3), ref, text, make(), numbers (colora con i numeri), opts (soglie per le linee) } */
  ADC.addDrawing = function (d) {
    if (!d.style) d.style = OLD[d.cat] || d.cat || 'bibbia';
    if (byId.has(d.id)) return;
    byId.set(d.id, d);
    ADC.catalog.push(d);
  };
  ADC.addDrawings = function (styleId, list) { for (const d of list) { d.style = styleId; ADC.addDrawing(d); } };
  ADC.drawing = (id) => byId.get(id);
  ADC.byStyle = (styleId) => ADC.catalog.filter((d) => d.style === styleId);

  /* Dai disegni "con i numeri" (forme già colorate) ricava il disegno al tratto: tutti i colori tornano bianchi. */
  ADC.lineSvg = (svg) => svg.replace(/fill="#(?:[0-9a-fA-F]{6})"/g, 'fill="#fff"');

  function build(id) {
    if (svgCache.has(id)) { const v = svgCache.get(id); svgCache.delete(id); svgCache.set(id, v); return v; }
    const d = byId.get(id);
    let v = null;
    if (d) {
      const raw = d.make();
      v = d.numbers ? { line: ADC.lineSvg(raw), key: raw } : { line: raw, key: null };
    }
    svgCache.set(id, v);
    if (svgCache.size > MAX_CACHE) svgCache.delete(svgCache.keys().next().value);
    return v;
  }
  /* disegno al tratto (SVG) */
  ADC.drawingSvg = function (id) { const v = build(id); return v ? v.line : null; };
  /* versione colorata di un disegno "con i numeri", da cui si leggono i colori di ogni zona */
  ADC.drawingKey = function (id) { const v = build(id); return v ? v.key : null; };
})();
