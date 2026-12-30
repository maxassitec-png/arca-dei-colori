/* Arca dei Colori — catalogo dei disegni · parte 4: mandala.
   Un mandala si disegna dal bordo verso il centro: ogni giro copre la base di quello prima,
   così i petali sembrano spuntare uno dietro l'altro. Al centro c'è sempre un simbolo della fede. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, add = ADC.addDrawing, n = A.n, PI = Math.PI;
  ADC.categories.push({ id: 'mandala', name: 'Mandala' });

  /* ---------- Mattoncini del mandala ---------- */
  const M = (A.mandala = {});
  /* punto a distanza r dal centro, nella direzione a (radianti; -PI/2 = in alto) */
  const P = (cx, cy, r, a) => n(cx + Math.cos(a) * r) + ' ' + n(cy + Math.sin(a) * r);
  /* punto in un riferimento girato verso a: r = distanza dal centro, t = spostamento di lato */
  const frame = (cx, cy, a) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    return (r, t) => n(cx + ca * r - sa * t) + ' ' + n(cy + sa * r + ca * t);
  };
  /* ripete una forma tutt'intorno: fn(direzione, indice) */
  M.ring = function (count, rot, fn) {
    let t = '';
    for (let i = 0; i < count; i++) t += fn(rot + (i / count) * PI * 2, i);
    return t;
  };
  /* petalo a punta (loto): parte stretto dal cerchio r0, si allarga a metà e finisce a punta sul cerchio r1.
     w è mezzo spicchio: il petalo ne occupa al massimo l'86%, così fra un petalo e l'altro resta uno spazio netto. */
  M.lotus = function (cx, cy, a, r0, r1, w) {
    const L = r1 - r0, p = (k, f) => P(cx, cy, r0 + L * k, a + w * f);
    return A.path(`M${p(0, -0.5)}C${p(0.14, -0.76)} ${p(0.26, -0.86)} ${p(0.4, -0.86)}C${p(0.58, -0.86)} ${p(0.8, -0.2)} ${p(1, 0)}` +
      `C${p(0.8, 0.2)} ${p(0.58, 0.86)} ${p(0.4, 0.86)}C${p(0.26, 0.86)} ${p(0.14, 0.76)} ${p(0, 0.5)}Z`);
  };
  /* petalo tondo */
  M.round = function (cx, cy, a, r0, r1, w) {
    const L = r1 - r0;
    return A.path(`M${P(cx, cy, r0, a - w)}C${P(cx, cy, r0 + L * 0.72, a - w)} ${P(cx, cy, r1, a - w * 0.72)} ${P(cx, cy, r1, a)}` +
      `C${P(cx, cy, r1, a + w * 0.72)} ${P(cx, cy, r0 + L * 0.72, a + w)} ${P(cx, cy, r0, a + w)}Z`);
  };
  /* foglia: a punta da tutte e due le parti, larga al massimo 2·hw */
  M.leaf = function (cx, cy, a, ra, rb, hw) {
    const q = frame(cx, cy, a), L = rb - ra, h = hw * 1.33;
    return A.path(`M${q(ra, 0)}C${q(ra + L * 0.3, -h)} ${q(ra + L * 0.7, -h)} ${q(rb, 0)}C${q(ra + L * 0.7, h)} ${q(ra + L * 0.3, h)} ${q(ra, 0)}Z`);
  };
  /* goccia: tonda dalla parte di rRound, a punta dalla parte di rTip */
  M.drop = function (cx, cy, a, rRound, rTip, hw) {
    const q = frame(cx, cy, a), s = rTip > rRound ? 1 : -1, x0 = rRound + s * hw, xm = x0 + (rTip - x0) * 0.45;
    return A.path(`M${q(rTip, 0)}Q${q(xm, -hw)} ${q(x0, -hw)}A${n(hw)} ${n(hw)} 0 0 ${s > 0 ? 0 : 1} ${q(x0, hw)}Q${q(xm, hw)} ${q(rTip, 0)}Z`);
  };
  /* rombo: hr = mezza altezza verso l'esterno, hw = mezza larghezza */
  M.diamond = function (cx, cy, a, r, hr, hw) {
    const q = frame(cx, cy, a);
    return A.path(`M${q(r - hr, 0)}L${q(r, -hw)}L${q(r + hr, 0)}L${q(r, hw)}Z`);
  };
  /* perla */
  M.bead = (cx, cy, a, r, size) => A.circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, size);
  /* croce a bracci uguali */
  M.cross = function (cx, cy, len, beam) {
    const b = beam / 2;
    return A.poly([[cx - b, cy - len], [cx + b, cy - len], [cx + b, cy - b], [cx + len, cy - b], [cx + len, cy + b], [cx + b, cy + b],
      [cx + b, cy + len], [cx - b, cy + len], [cx - b, cy + b], [cx - len, cy + b], [cx - len, cy - b], [cx - b, cy - b]]);
  };
  /* ventaglio di petali per i quattro angoli del foglio */
  M.corners = function (r0, r1, count) {
    let t = '';
    for (const [x, y, a0] of [[0, 0, 0], [1000, 0, PI / 2], [1000, 1000, PI], [0, 1000, -PI / 2]]) {
      const w = PI / 4 / count;
      for (let i = 0; i < count; i++) t += M.lotus(x, y, a0 + (2 * i + 1) * w, r0, r1, w);
      t += A.circle(x, y, r0 + 6) + A.circle(x, y, r0 * 0.56);
    }
    return t;
  };

  /* ---------- Disegni ---------- */
  add({
    id: 'mandala-croce', title: 'Il mandala della croce', ref: 'Galati 6,14', cat: 'mandala', level: 3,
    text: 'La croce al centro, come un sole. Tutt’intorno dodici perle, come i dodici apostoli, e petali da colorare con calma.',
    make() {
      const c = 500, k = 12, w = PI / k, up = -PI / 2;
      let t = M.corners(88, 184, 3);
      /* giro esterno: dodici petali dietro e dodici davanti */
      t += M.ring(k, up + w, (a) => M.lotus(c, c, a, 314, 468, w * 0.62));
      t += M.ring(k, up, (a) => M.lotus(c, c, a, 314, 486, w) + M.leaf(c, c, a, 342, 440, 27));
      /* fascia delle dodici perle */
      t += A.circle(c, c, 318);
      t += M.ring(k, up + w, (a) => M.bead(c, c, a, 287, 20)) + M.ring(k, up, (a) => M.diamond(c, c, a, 287, 22, 16));
      /* giro dei petali tondi */
      t += A.circle(c, c, 256);
      t += M.ring(k, up, (a) => M.round(c, c, a, 178, 254, w) + M.bead(c, c, a, 222, 13));
      /* anello liscio, raggi e croce */
      t += A.circle(c, c, 180) + A.circle(c, c, 154);
      t += A.star(c, c, 152, 113, k, 0);
      t += A.circle(c, c, 100) + A.cross(c, 420, 104, 160, 104, 30);
      return A.svg(t, { sw: 4.5 });
    }
  });
})();
