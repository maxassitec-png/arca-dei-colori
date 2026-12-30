/* Arca dei Colori — stile Scala di grigi: disegni con il chiaroscuro già fatto.
   Le ombre sono grigi chiari (mai più scuri di #b4b4b4): sotto il colore dell'utente danno volume alle forme.
   Usa i ferri di A.vero (curve, foglie, penne, V.tono per le sfumature): caricare prima js/stili/realistico.js. */

/* ================= La mela ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero;
  ADC.addDrawings('grigi', [
    { id: 'grigi-mela', title: 'La mela e la sua metà', level: 1, ref: 'Proverbi 25,11', text: 'Una parola detta al momento giusto è come una mela d’oro su un vassoio d’argento.',
      make() {
        const T = V.tono('me');
        let t = '';
        /* parete e tavolo */
        t += A.rect(-10, -10, 1020, 640, 0, T.linU(0, 0, 0, 630, [[0, 0.5], [1, 0.12]]));
        t += A.rect(-10, 630, 1020, 380, 0, T.linU(0, 630, 0, 1000, [[0, 0.45], [0.25, 0.1], [1, 0]]));
        /* tovaglia con le righe */
        const cloth = V.sm('-20,742! 250,716 620,724 1020,700! 1020,1020! -20,1020!', true);
        t += V.vol(cloth, T.linU(0, 700, 0, 1000, [[0, 0.04], [1, 0.34]]),
          T.ombra(520, 742, 260, 46, -2, 1, 0.5) + T.ombra(850, 812, 150, 30, -2, 1, 0.5));
        t += V.line('-20,880 300,852 640,862 1020,838') + V.line('-20,930 300,904 640,914 1020,890');
        /* mela intera */
        const apple = V.sm('336,318 386,340 424,358 468,338 520,318 592,372 626,500 600,640 520,722 424,734 330,722 252,640 222,500 256,372', true);
        t += V.vol(apple, T.palla(),
          T.ombra(430, 362, 96, 36, 0, 0.9) + T.luce(322, 440, 56, 80, 20, 0.95));
        t += A.thin(V.line('352,352 392,376 430,384 474,372 506,350'), 3);
        /* picciolo e foglia */
        t += A.path(V.tube('428,378 432,330 446,286', [13, 14, 19], { end: 'flat' }), T.cilV());
        t += V.leaf(438, 318, 210, 56, -28, { bend: 26, split: true, veins: 0, extra: T.lin(60, [[0, 0], [1, 0.75]]) });
        /* mezza mela: polpa chiara, torsolo e semi */
        const half = V.sm('706,520 744,534 772,546 804,532 842,520 892,560 912,650 890,744 834,800 772,808 712,800 656,744 636,650 656,560', true);
        t += V.vol(half, T.rad(0.45, 0.42, 0.7, [[0, 0], [0.7, 0.08], [1, 0.4]]));
        t += V.shape('772,590! 814,640 818,700 772,752! 728,700 732,640', T.rad(0.5, 0.5, 0.6, [[0, 0.5], [1, 0.12]]));
        t += V.shape('756,660! 766,690 756,712 746,690', 'fill="#111"') + V.shape('790,660! 800,690 790,712 780,690', 'fill="#111"');
        t += A.path(V.tube('772,548 774,516 782,492', [11, 12, 15], { end: 'flat' }), T.cilV());
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } }
  ]);
})();

/* ================= Frutta, pane, vasi, luci ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero, PI = Math.PI;

  /* ---------- mattoncini di questa parte ---------- */
  /* parete e piano: solo i riempimenti sfumati; le linee (blocchi, assi) vanno aggiunte DOPO le ombre portate */
  function stanza(T, y, o) {
    o = o || {};
    return A.rect(-10, -10, 1020, y + 10, 0, T.linU(0, 0, 0, y, [[0, o.w0 == null ? 0.62 : o.w0], [1, o.w1 == null ? 0.18 : o.w1]])) +
      A.rect(-10, y, 1020, 1012 - y, 0, T.linU(0, y, 0, 1000, [[0, o.t0 == null ? 0.6 : o.t0], [0.2, o.t1 == null ? 0.2 : o.t1], [1, o.t2 == null ? 0.03 : o.t2]]));
  }
  /* sagoma al tornio: pr = profilo del lato destro [[raggio, y], …] dall'orlo al piede.
     Con ry il bordo in alto è l'arco davanti della bocca (ellisse cx, y0, r0, ry), altrimenti è dritto. */
  function tornio(cx, pr, ry) {
    const R = pr.map((p) => [cx + p[0], p[1], p[2] || 0]), L = pr.slice().reverse().map((p) => [cx - p[0], p[1], p[2] || 0]), b = pr[pr.length - 1], r0 = pr[0][0], y0 = pr[0][1];
    R[0][2] = 1; L[L.length - 1][2] = 1; R[R.length - 1][2] = 1; L[0][2] = 1;
    const P = R.concat([[cx, b[1] + b[0] * 0.17, 0]], L);
    if (!ry) return V.sm(P, true);
    return `M${n(cx - r0)} ${n(y0)}A${n(r0)} ${n(ry)} 0 0 0 ${n(cx + r0)} ${n(y0)}` + V.sm(P, false).replace(/^M[^CL]*/, '') + 'Z';
  }
  /* righe che girano attorno a una forma tonda: [[y, raggio, freccia]]; ritagliate nella sagoma d, che poi viene ripassata */
  function giri(cx, d, list) {
    let t = '';
    for (const [y, r, sg] of list) {
      const sag = sg == null ? r * 0.17 : sg, rx = r * 1.12, k = Math.sqrt(1 - (r / rx) * (r / rx)), ry = sag / (1 - k), y0 = y - ry * k;
      t += A.open(`M${n(cx - rx)} ${n(y0)}A${n(rx)} ${n(ry)} 0 0 0 ${n(cx + rx)} ${n(y0)}`);
    }
    return A.clip(d, t) + A.open(d);
  }
  /* pezzo tornito pieno, con il suo chiaroscuro */
  const sez = (T, cx, pr, fill, over) => V.vol(tornio(cx, pr), fill || T.cilV(), over);
  /* ombra portata di un oggetto appoggiato: tocca la base e scappa verso destra */
  const posa = (T, cx, y, r, k) => T.ombra(cx + r * 0.5, y + r * 0.06, r * 1.7 * (k || 1), r * 0.3, 0, 1, 0.5);

  /* ciotola: bocca (ellisse con l'interno in ombra) e corpo davanti */
  function ciotola(T, cx, y, R, o) {
    o = o || {};
    const ry = R * 0.3, pr = [[R, y], [R, y + R * 0.07], [R * 0.975, y + R * 0.18], [R * 0.9, y + R * 0.32], [R * 0.74, y + R * 0.48], [R * 0.54, y + R * 0.61], [R * 0.43, y + R * 0.67], [R * 0.42, y + R * 0.74]];
    const d = tornio(cx, pr, ry);
    return {
      d, ry, bd: V.ell(cx, y, R, ry),
      bocca: A.ellipse(cx, y, R, ry, 0, T.lin(0, [[0, 1], [0.45, 0.62], [1, 0.1]])),
      corpo: V.vol(d, T.cilV(), T.ombra(cx + R * 0.12, y + R * 0.78, R * 0.95, R * 0.34, 0, 0.9)) + (o.riga === false ? '' : giri(cx, d, [[y + R * 0.22, R * 0.97, ry * 0.9]]))
    };
  }

  /* giara di pietra (le anfore di Cana): base in (x, y), scala s */
  function giara(T, x, y, s) {
    const pr = [[62, -340], [68, -328], [54, -312], [60, -292], [98, -250], [116, -175], [106, -90], [76, -26], [62, -8, 1], [66, 0]].map((p) => [p[0] * s, y + p[1] * s, p[2] || 0]);
    const d = tornio(x, pr, 15 * s);
    return A.ellipse(x, y - 340 * s, 62 * s, 15 * s, 0, T.lin(0, [[0, 0.8], [0.5, 0.15], [1, 0.45]])) +
      V.vol(d, T.cilV(), T.ombra(x, y - 304 * s, 84 * s, 16 * s, 0, 0.85) + T.luce(x - 62 * s, y - 176 * s, 15 * s, 84 * s, 4, 0.9) + T.ombra(x + 8 * s, y + 4 * s, 96 * s, 36 * s, 0, 0.9)) +
      giri(x, d, [[y - 268 * s, 86 * s, 15 * s], [y - 152 * s, 118 * s, 22 * s], [y - 112 * s, 114 * s, 22 * s]]);
  }
  /* vaso da fiori: bocca in (x, y), raggio R, altezza H; i pezzi vanno disegnati nell'ordine bocca, (contenuto), davanti */
  function vaso(T, x, y, R, H) {
    const c = H * 0.2, ry = R * 0.24;
    const col = tornio(x, [[R, y], [R * 0.985, y + c]], ry), body = tornio(x, [[R * 0.88, y + c - 2], [R * 0.62, y + H]]);
    return {
      bd: V.ell(x, y, R, ry),
      bocca: A.ellipse(x, y, R, ry, 0, T.lin(0, [[0, 1], [0.5, 0.75], [1, 0.3]])),
      davanti: V.vol(body, T.cilV(), T.ombra(x, y + c + 10, R * 0.95, 18, 0, 1, 0.5)) + V.vol(col, T.cilV(), T.luce(x - R * 0.56, y + c * 0.7, R * 0.12, c * 0.4, 0, 0.9))
    };
  }
  /* candela: cima in yT, base in yB, raggio r; colature = [[spostamento, lunghezza], …] */
  function candela(T, x, yT, yB, r, drips) {
    const ry = r * 0.28, d = tornio(x, [[r, yT], [r, yB]], ry);
    let dr = '';
    for (const [dx, len] of drips || []) { const a = x + dx, y1 = yT + len; dr += V.shape([[a - 12, yT - 20, 1], [a - 12, y1 - 16, 0], [a - 15, y1, 0], [a, y1 + 15, 0], [a + 15, y1, 0], [a + 12, y1 - 16, 0], [a + 12, yT - 20, 1]], T.lin(0, [[0, 0], [1, 0.5]])); }
    return A.ellipse(x, yT, r, ry, 0, T.rad(0.5, 0.5, 0.6, [[0, 0.5], [1, 0.05]])) +
      V.vol(d, T.cilV(0.9), T.luce(x, yT + 34, r * 0.9, 54, 0, 0.5)) + (dr ? A.clip(d, dr) + A.open(d) : '') +
      A.open(`M${n(x)} ${n(yT + 2)}Q${n(x - 2)} ${n(yT - 14)} ${n(x + 3)} ${n(yT - 26)}`, 'stroke-width="5.5"');
  }
  function fiamma(T, x, y) {
    const p = V.pen(x, y);
    return p.shape('0,0! -25,-36 -19,-82 6,-132! 23,-82 27,-36', T.rad(0.5, 0.75, 0.6, [[0, 0], [1, 0.3]])) + p.shape('1,-10! -12,-36 -8,-64 5,-92! 14,-62 15,-36', 'fill="#fff"');
  }
  /* campana: cima del corpo in (cx, y0), scala s */
  function campana(T, cx, y0, s) {
    const pr = [[44, 0], [72, 16], [84, 54], [90, 134], [104, 204], [136, 274], [158, 310], [160, 328]].map((p) => [p[0] * s, y0 + p[1] * s]);
    const d = tornio(cx, pr), yb = y0 + 328 * s;
    return A.rect(cx - 34 * s, y0 - 46 * s, 68 * s, 52 * s, 6 * s, T.cilV()) +
      V.vol(d, T.cilV(), T.luce(cx - 66 * s, y0 + 190 * s, 14 * s, 90 * s, -8, 0.95) + T.ombra(cx + 30 * s, y0 + 26 * s, 64 * s, 20 * s, 0, 0.5)) +
      giri(cx, d, [[y0 + 52 * s, 86 * s, 12 * s], [y0 + 82 * s, 88 * s, 13 * s], [y0 + 196 * s, 104 * s, 18 * s], [y0 + 236 * s, 120 * s, 20 * s], [y0 + 292 * s, 150 * s, 26 * s]]) +
      A.ellipse(cx, yb, 160 * s, 30 * s, 0, T.lin(0, [[0, 0.6], [0.5, 1], [1, 0.8]])) +
      A.open(`M${n(cx)} ${n(yb - 8 * s)}L${n(cx + 6 * s)} ${n(yb + 14 * s)}`, 'stroke-width="7"') + A.circle(cx + 6 * s, yb + 34 * s, 27 * s, T.palla());
  }
  const UOVO = '0,-70 34,-52 52,-10 48,32 26,58 0,66 -26,58 -48,32 -52,-10 -34,-52';

  /* superficie tonda vista di fronte (sfera, uovo): wOf(h) = mezza larghezza all'altezza h dal centro, k = quanto pende un parallelo.
     P(s, h) = punto della superficie: s va da −1 (bordo sinistro) a 1 (bordo destro). I motivi stanno fra due paralleli h0 e h1; m = caselle per metà.
     Zigzag e archi lasciano libere le due caselle sul bordo, dove le forme verrebbero troppo strette. */
  function tondo(cx, cy, wOf, k) {
    const P = (s, h) => { const w = wOf(h); return [cx + w * s, cy + h + k * w * Math.sqrt(Math.max(0, 1 - s * s))]; };
    const SS = [-1, -0.87, -0.7, -0.5, -0.26, 0, 0.26, 0.5, 0.7, 0.87, 1];
    const gr = (m) => { const o = []; for (let j = -m; j <= m; j++) o.push((Math.sign(j) * Math.sin(((Math.abs(j) / m) * PI) / 3)) / Math.sin(PI / 3)); return o; };
    const seg = (a, b) => `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
    const R = {
      P, gr,
      lat: (h) => V.line(SS.map((s) => P(s, h))),
      mer: (s, h0, h1) => V.line([0, 0.25, 0.5, 0.75, 1].map((u) => P(s, h0 + (h1 - h0) * u))),
      celle: (h0, h1, m) => gr(m).slice(1, -1).map((s) => R.mer(s, h0, h1)).join(''),
      zig(h0, h1, m) { const g = gr(m); let d = ''; for (let j = 1; j < g.length - 2; j++) { const b = P((g[j] + g[j + 1]) / 2, h1); d += seg(P(g[j], h0), b) + seg(b, P(g[j + 1], h0)); } return A.open(d); },
      rombi: (h0, h1, m) => R.zig(h0, h1, m) + R.zig(h1, h0, m),
      archi(h0, h1, m) { const g = gr(m); let d = ''; for (let j = 1; j < g.length - 2; j++) { const a = P(g[j], h0), b = P((g[j] + g[j + 1]) / 2, h0 + (h1 - h0) * 1.5), c = P(g[j + 1], h0); d += `M${n(a[0])} ${n(a[1])}Q${n(b[0])} ${n(b[1])} ${n(c[0])} ${n(c[1])}`; } return A.open(d); },
      perle: (h0, h1, m, rho, extra) => gr(m).slice(1, -1).map((s) => { const c = P(s, (h0 + h1) / 2); return A.ellipse(c[0], c[1], rho * (0.55 + 0.45 * Math.sqrt(1 - s * s)), rho, 0, extra); }).join('')
    };
    return R;
  }
  /* pallina di Natale appesa: motivi(S, r) restituisce le linee della decorazione */
  function pallina(T, cx, cy, r, motivi) {
    const S = tondo(cx, cy, (h) => Math.sqrt(Math.max(0, r * r - h * h)), 0.15), d = V.circ(cx, cy, r);
    return A.rect(cx - 20, cy - r - 30, 40, 38, 5, T.cilV()) + A.dot(cx, cy - r - 32, 6) +
      A.path(d, T.palla() + ' stroke="none"') + T.luce(cx - r * 0.42, cy - r * 0.46, r * 0.26, r * 0.17, -35, 0.95) + A.clip(d, motivi(S, r)) + A.open(d);
  }
  /* rametto d'abete: sagoma a denti (le punte degli aghi) con un tratto liscio all'attacco; aghi = rametto e aghi segnati dentro a tratto sottile */
  function fronda(x, y, len, rot, hw, fill, aghi) {
    const pen = V.pen(x, y, 1, rot), m = Math.max(3, Math.round(len / 21) - 1), q = m + 1.5, up = [], dn = [], w = (t) => hw * (0.5 + 0.5 * Math.sin(PI * Math.pow(t, 0.75)));
    let ag = '';
    for (let i = 0; i < m; i++) {
      const t0 = (i + 1.2) / q, t1 = (i + 2.02) / q, ts = (i + 1.47) / q;
      up.push([t0 * len, -w(t0) * 0.42, 1], [t1 * len, -w(t1), 1]);
      dn.push([t0 * len, w(t0) * 0.42, 1], [t1 * len, w(t1), 1]);
      if (aghi && i < m - 1) for (const g of [-1, 1]) ag += pen.line([[ts * len, 0], [(ts + (t1 - ts) * 0.6) * len, g * w(t1) * 0.6]]);
    }
    return A.path(pen.d([[0, -7, 1]].concat(up, [[len, 0, 1]], dn.reverse(), [[0, 7, 1]]), true), fill) + (aghi ? A.thin(pen.line([[len * 0.12, 0], [len * 0.84, 0]]) + ag, 2.6) : '');
  }
  /* fila di fili d'erba (attributo d): avvallamenti verso yv, punte fra yTop e yLow; la sagoma scende fino in fondo al foglio */
  function erba(yv, yTop, yLow, seed, step) {
    const r = A.rng(seed), P = [[-20, 1020, 1], [-20, yv, 1]];
    for (let x = -20; x < 1010; x += step) {
      const tx = x + step * r.range(0.3, 0.7), ty = r.range(yTop, yLow), vx = x + step, vy = yv + r.range(-6, 6), lean = r.range(-10, 10);
      P.push([x + (tx - x) * 0.45 - 5 + lean * 0.4, (P[P.length - 1][1] + ty) / 2, 0], [tx + lean, ty, 1], [tx + (vx - tx) * 0.55 + 5 + lean * 0.4, (vy + ty) / 2, 0], [vx, vy, 1]);
    }
    P.push([1020, 1020, 1]);
    return V.sm(P, true);
  }
  /* margherita */
  function margherita(T, x, y, r, np, rot) {
    let t = '';
    for (let i = 0; i < np; i++) t += A.path(V.petal(x, y, r, r * 0.19, (rot || 0) + (i * 360) / np, { tip: 'round', a: 0.66, b0: 0.5 }), T.lin(60, [[0, 0], [1, 0.5]]));
    return t + A.circle(x, y, r * 0.3, T.palla());
  }

  const PERA = '-28,-338 0,-348 28,-338 50,-298 66,-238 98,-168 140,-88 158,2 130,92 60,142 0,150 -60,142 -130,92 -158,2 -140,-88 -98,-168 -66,-238 -50,-298';

  ADC.addDrawings('grigi', [
    { id: 'grigi-pera', title: 'Due pere', level: 1,
      make() {
        const T = V.tono('pe');
        let t = stanza(T, 600);
        t += T.ombra(492, 792, 250, 40, 0, 1, 0.5) + T.ombra(800, 824, 230, 30, 0, 1, 0.5);
        t += V.wall(-10, -10, 1010, 600, { rows: 2, seed: 5, w: 560 }) + V.boards(-10, 600, 1010, 1010, { n: 3, seed: 3 });
        t += V.leaf(60, 936, 240, 56, -12, { bend: -26, split: true, veins: 0, extra: T.lin(70, [[0, 0.05], [1, 0.85]]) });
        /* pera in piedi */
        const d1 = V.pen(380, 640).d(PERA, true);
        t += A.path(V.tube('380,300 382,262 396,224', [12, 12, 18]), T.cilV());
        t += V.leaf(387, 252, 190, 50, -24, { bend: 24, split: true, veins: 0, extra: T.lin(60, [[0, 0], [1, 0.8]]) });
        t += V.vol(d1, T.palla(), T.luce(316, 566, 44, 84, 10, 0.9) + T.luce(356, 380, 18, 48, 6, 0.7));
        /* pera coricata */
        const p2 = V.pen(700, 722, 0.66, 80), d2 = p2.d(PERA, true);
        t += A.path(V.tube(p2.map('0,-340 4,-380 16,-414'), [9, 9, 13]), T.cilH());
        t += V.vol(d2, T.palla(), T.luce(664, 672, 40, 30, -10, 0.85) + T.luce(830, 668, 44, 14, -10, 0.6));
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-brocca', title: 'Brocca d’acqua', level: 1, ref: 'Giovanni 4,14', text: 'Chi beve dell’acqua che Gesù dona non avrà più sete.',
      make() {
        const T = V.tono('br');
        let t = stanza(T, 640);
        /* finestra ad arco */
        const fin = 'M690 480L690 262A115 115 0 0 1 920 262L920 480Z', vano = 'M718 480L718 264A87 87 0 0 1 892 264L892 480Z';
        t += A.path(fin, T.lin(0, [[0, 0], [1, 0.3]])) + A.path(vano, T.linU(0, 170, 0, 480, [[0, 0], [1, 0.3]]));
        t += A.clip(vano, V.shape('690,430 750,392 820,412 880,384 940,400 940,500 690,500', T.linU(0, 380, 0, 480, [[0, 0.35], [1, 0.8]]))) + A.open(vano);
        t += A.rect(668, 480, 274, 28, 0, T.lin(90, [[0, 0], [1, 0.7]]));
        /* ombre sul piano, poi la tovaglia */
        t += T.ombra(480, 842, 250, 36, 0, 1, 0.5) + T.ombra(850, 812, 120, 20, 0, 1, 0.5);
        const telo = V.sm('-20,766! 280,752 566,746! 600,880 664,1012! -20,1012!', true);
        t += V.vol(telo, T.linU(0, 750, 0, 1000, [[0, 0.1], [1, 0.4]]), T.ombra(480, 842, 250, 36, 0, 1, 0.5));
        t += A.clip(telo, V.line('516,730 550,880 612,1020')) + A.open(telo);
        /* manico (dietro al corpo) e corpo */
        t += A.path(V.tube('428,300 520,280 596,326 606,430 520,536', [30, 30, 32, 30, 28]), T.lin(20, [[0, 0.05], [0.5, 0.45], [1, 1]]));
        const cx = 380, d = tornio(cx, [[80, 236], [62, 290], [66, 350], [120, 430], [172, 540], [168, 640], [128, 742], [96, 800, 1], [102, 824]]);
        t += V.vol(d, T.cilV(), T.ombra(380, 372, 110, 30, 0, 0.8) + T.luce(292, 560, 34, 130, 4, 0.9) + T.ombra(400, 830, 150, 60, 0, 0.9));
        t += giri(cx, d, [[362, 70, 14], [498, 166, 30], [588, 176, 32]]);
        t += V.shape('290,220 330,212 380,208 430,214 462,236 430,258 380,264 332,258', T.lin(0, [[0, 1], [0.5, 0.7], [1, 0.2]]));
        /* bicchiere di coccio */
        t += A.ellipse(790, 600, 74, 20, 0, T.lin(0, [[0, 1], [1, 0.2]]));
        const b = tornio(790, [[74, 600], [70, 664], [58, 760], [54, 800]], 20);
        t += V.vol(b, T.cilV(), T.luce(742, 690, 12, 70, 3, 0.8)) + giri(790, b, [[644, 72, 19]]);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-ciotole', title: 'Ciotole', level: 1,
      make() {
        const T = V.tono('ci');
        let t = stanza(T, 520);
        t += posa(T, 330, 700, 200) + posa(T, 700, 760, 165) + T.ombra(300, 912, 250, 22, -6, 0.9, 0.5);
        t += V.wall(-10, -10, 1010, 520, { rows: 2, seed: 9, w: 520 }) + V.boards(-10, 520, 1010, 1010, { n: 3, seed: 6 });
        /* tre ciotole una dentro l'altra */
        const a = ciotola(T, 330, 560, 200, { riga: false }), b = ciotola(T, 330, 522, 178, { riga: false }), c = ciotola(T, 330, 486, 158);
        t += c.bocca + c.corpo + b.corpo + a.corpo;
        /* ciotola con le olive */
        const e = ciotola(T, 700, 650, 165);
        let ol = '';
        for (const [x, y] of [[632, 650], [700, 642], [768, 654], [666, 678], [736, 682]]) ol += A.ellipse(x, y, 40, 29, 0, T.palla());
        t += e.bocca + A.clip(e.bd, ol) + A.open(e.bd) + e.corpo;
        /* cucchiaio di legno */
        t += A.path(V.tube('90,930 250,902 400,880', [20, 17, 15], { start: 'round' }), T.cilH());
        t += V.vol(V.sm(V.pen(470, 868, 1, -9).map('-70,0 -40,-28 20,-32 66,-12 70,10 30,30 -30,28'), true), T.lin(60, [[0, 0.1], [1, 0.6]]), T.ombra(462, 862, 46, 18, -9, 0.9));
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-calice', title: 'Calice', level: 1, ref: 'Salmo 23,5', text: 'Davanti a me tu prepari una mensa: il mio calice trabocca.',
      make() {
        const T = V.tono('ca'), cx = 500;
        let t = stanza(T, 700, { t0: 0.5, t1: 0.12 });
        /* nicchia */
        const arco = 'M236 700L236 340A264 264 0 0 1 764 340L764 700Z', vano = 'M280 700L280 342A220 220 0 0 1 720 342L720 700Z';
        t += A.path(arco, T.lin(0, [[0, 0.02], [1, 0.35]])) + A.path(vano, T.linU(0, 120, 0, 700, [[0, 1], [1, 0.45]]));
        /* tovaglia: bordo davanti */
        t += posa(T, cx, 858, 178) + T.ombra(250, 930, 190, 22, 0, 0.9, 0.5);
        t += A.rect(-10, 950, 1020, 70, 0, T.linU(0, 950, 0, 1000, [[0, 0.5], [1, 0.25]])) + A.open('M-10 978L1010 978');
        /* calice: dal piede alla coppa */
        t += sez(T, cx, [[34, 728], [46, 762], [102, 802], [160, 826], [178, 838, 1], [178, 858]], null, T.luce(430, 812, 40, 14, 20, 0.9));
        t += sez(T, cx, [[26, 632], [24, 690], [34, 730]]);
        t += sez(T, cx, [[30, 548], [64, 564], [76, 590], [64, 616], [30, 634]], null, T.luce(462, 580, 14, 18, 0, 0.9));
        t += sez(T, cx, [[36, 498], [28, 522], [30, 550]]);
        const bd = V.ell(cx, 250, 150, 34);
        t += A.path(bd, T.lin(0, [[0, 1], [0.5, 0.75], [1, 0.25]]));
        t += A.clip(bd, A.ellipse(cx, 272, 128, 26, 0, T.lin(0, [[0, 0.75], [0.6, 0.3], [1, 0.05]]))) + A.open(bd);
        const coppa = tornio(cx, [[150, 250], [148, 330], [124, 420], [78, 478], [36, 500]], 34);
        t += V.vol(coppa, T.cilV(), T.luce(404, 350, 16, 90, 2, 0.95) + T.ombra(520, 500, 90, 26, 0, 0.8));
        t += giri(cx, coppa, [[296, 150, 33], [330, 148, 32]]);
        /* patena con il pane */
        t += A.ellipse(190, 902, 152, 36, 0, T.lin(0, [[0, 0.1], [0.5, 0], [1, 0.5]]));
        t += A.path('M100 876A90 24 0 0 0 280 876L280 894A90 24 0 0 1 100 894Z', T.lin(0, [[0, 0.3], [0.3, 0.1], [1, 0.9]]));
        t += A.ellipse(190, 876, 90, 24, 0, T.rad(0.4, 0.4, 0.7, [[0, 0], [1, 0.45]]));
        t += A.thin(A.open('M132 876L248 876M190 860L190 892'), 3);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-lampada', title: 'Lampada sul lucerniere', level: 1, ref: 'Matteo 5,15', text: 'Non si accende una lampada per nasconderla, ma per metterla in alto: così fa luce a tutta la casa.',
      make() {
        const T = V.tono('la'), cx = 500;
        let t = A.rect(-10, -10, 1020, 830, 0, T.radU(700, 230, 760, [[0, 0], [0.22, 0.12], [0.6, 0.62], [1, 0.9]]));
        t += A.rect(-10, 820, 1020, 200, 0, T.linU(0, 820, 0, 1000, [[0, 0.6], [0.3, 0.2], [1, 0.05]]));
        t += A.circle(700, 236, 150, 'fill="none"');
        /* finestrella */
        t += A.path('M70 400L70 245A95 95 0 0 1 260 245L260 400Z', T.lin(0, [[0, 0.15], [1, 0.45]])) + A.path('M98 400L98 247A67 67 0 0 1 232 247L232 400Z', T.linU(0, 178, 0, 400, [[0, 0.95], [1, 0.6]]));
        t += A.rect(52, 400, 226, 26, 0, T.lin(90, [[0, 0.05], [1, 0.7]]));
        t += posa(T, cx, 908, 170);
        /* lucerniere: base, fusto con due nodi, piatto */
        t += sez(T, cx, [[40, 800], [60, 826], [130, 862], [168, 880, 1], [170, 906]]);
        t += sez(T, cx, [[22, 664], [24, 740], [40, 802]]);
        t += sez(T, cx, [[24, 622], [46, 634], [46, 654], [24, 666]]);
        t += sez(T, cx, [[20, 494], [20, 560], [24, 624]]);
        t += sez(T, cx, [[22, 452], [46, 464], [46, 484], [22, 496]]);
        t += sez(T, cx, [[150, 414], [120, 430], [40, 442], [22, 454]]);
        t += A.ellipse(cx, 410, 172, 26, 0, T.lin(0, [[0, 0.3], [0.4, 0.05], [1, 0.7]]));
        t += T.ombra(520, 408, 120, 14, 0, 1, 0.5);
        /* lucerna di coccio: ansa, corpo con il beccuccio, disco e foro */
        t += A.ellipse(322, 326, 37, 33, 0, T.palla()) + A.ellipse(319, 326, 15, 12, 0, T.flat(0.8));
        const corpo = V.sm('350,324 384,286 480,270 580,282 632,294 676,282 706,286 716,304 702,322 652,342 602,368 552,392 480,402 410,392 364,362', true);
        t += V.vol(corpo, T.lin(70, [[0, 0], [0.45, 0.3], [1, 1]]), T.ombra(520, 398, 150, 26, 0, 0.9));
        t += A.ellipse(480, 326, 124, 32, 0, T.lin(20, [[0, 0], [1, 0.6]])) + A.ellipse(480, 326, 88, 20, 0, T.lin(20, [[0, 0.5], [1, 0.1]]));
        t += A.ellipse(480, 326, 36, 8, 0, 'fill="#111"');
        /* fiamma */
        t += V.shape('694,298! 664,262 672,214 704,160! 722,214 726,262', T.rad(0.5, 0.7, 0.6, [[0, 0], [1, 0.25]]));
        t += V.shape('694,288! 680,262 686,234 700,206! 711,236 711,262', 'fill="#fff"');
        t += A.ellipse(694, 301, 15, 7, 0, 'fill="#111"');
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },
    { id: 'grigi-arance', title: 'Arance e spicchi', level: 2,
      make() {
        const T = V.tono('ar'), rn = A.rng(23), lf = T.lin(60, [[0, 0.02], [1, 0.85]]);
        let t = stanza(T, 560);
        t += posa(T, 300, 690, 170) + posa(T, 860, 590, 120) + T.ombra(796, 718, 230, 30, 0, 1, 0.5);
        t += T.ombra(436, 814, 96, 14, 0, 0.9, 0.5) + T.ombra(606, 874, 96, 14, 0, 0.9, 0.5) + T.ombra(436, 944, 96, 14, 0, 0.9, 0.5) + T.ombra(170, 940, 130, 18, 0, 0.9, 0.5);
        t += V.wall(-10, -10, 1010, 560, { rows: 3, seed: 4 }) + V.boards(-10, 560, 1010, 1010, { n: 4, seed: 8 });
        /* arancia dietro */
        t += A.circle(860, 470, 120, T.palla()) + T.luce(818, 424, 34, 26, -30, 0.9) + A.dot(902, 418, 4.5);
        /* arancia intera con le foglie */
        t += A.circle(300, 520, 170, T.palla()) + T.luce(232, 448, 52, 40, -30, 0.95);
        for (let i = 0; i < 26; i++) { const a = rn.range(0, 6.28), q = rn.range(0.3, 0.86) * 170, x = 300 + Math.cos(a) * q, y = 520 + Math.sin(a) * q; if (x < 300 && y < 510) continue; t += A.dot(x, y, 2.2); }
        t += V.leaf(262, 380, 200, 50, -152, { bend: -22, split: true, veins: 0, extra: lf }) + V.leaf(268, 376, 190, 48, -60, { bend: 20, split: true, veins: 0, extra: lf });
        t += A.circle(266, 380, 15, T.flat(0.75));
        /* mezza arancia: buccia dietro, poi la faccia tagliata con gli spicchi */
        t += A.circle(704, 578, 150, T.palla());
        t += A.circle(680, 560, 150, T.radU(680, 560, 150, [[0, 0.32], [0.5, 0.12], [0.84, 0.42], [0.86, 0.02], [1, 0.12]]));
        let w = '', th = '';
        for (let i = 0; i < 10; i++) {
          const a = ((i * 36 + 12) * PI) / 180, b = a + (18 * PI) / 180;
          w += A.open(`M${n(680 + Math.cos(a) * 20)} ${n(560 + Math.sin(a) * 20)}L${n(680 + Math.cos(a) * 128)} ${n(560 + Math.sin(a) * 128)}`);
          th += A.open(`M${n(680 + Math.cos(b) * 64)} ${n(560 + Math.sin(b) * 64)}L${n(680 + Math.cos(b) * 104)} ${n(560 + Math.sin(b) * 104)}`);
        }
        t += A.circle(680, 560, 128, 'fill="none"') + w + A.thin(th, 2.8) + A.circle(680, 560, 20, T.flat(0.08));
        /* spicchi staccati */
        for (const [x, y, rot] of [[420, 790, -8], [590, 850, 10], [420, 920, 4]]) {
          const p = V.pen(x, y, 1, rot);
          t += p.shape('-80,0! -52,-36 0,-50 52,-36 80,0! 42,14 0,20 -42,14', T.lin(90, [[0, 0.02], [1, 0.85]])) + A.thin(p.line('-56,-6 0,-28 56,-6'), 2.8);
        }
        /* ricciolo di buccia */
        t += A.path(V.tube('62,884 118,838 196,846 236,898 204,942 156,930', [30, 40, 42, 40, 30, 14], { start: 'round', end: 'point' }), T.cilH());
        /* rametto con foglie e zagara */
        t += A.open(V.sm('610,972 700,944 820,908 916,880'), 'stroke-width="7"');
        t += V.leaf(676, 950, 122, 30, -78, { split: true, veins: 0, extra: lf }) + V.leaf(760, 926, 126, 31, 26, { split: true, veins: 0, extra: lf }) + V.leaf(826, 906, 116, 29, -82, { split: true, veins: 0, extra: lf });
        for (let i = 0; i < 5; i++) t += A.path(V.petal(918, 878, 48, 21, i * 72 - 90, { tip: 'round', a: 0.62 }), T.lin(40, [[0, 0], [1, 0.55]]));
        t += A.circle(918, 878, 13, T.flat(0.5));
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-uva', title: 'Grappolo d’uva', level: 2, ref: 'Giovanni 15,5', text: 'Io sono la vite, voi i tralci: chi rimane in me porta molto frutto.',
      make() {
        const T = V.tono('uv'), rn = A.rng(31), lf = T.lin(50, [[0, 0.04], [0.5, 0.4], [1, 0.95]]);
        let t = A.rect(-10, -10, 1020, 1020, 0, T.linU(0, 0, 0, 860, [[0, 0.6], [1, 0.05]]));
        t += V.shape('-20,790! 150,768 380,796 600,758 820,786 1020,760! 1020,1020! -20,1020!', T.linU(0, 760, 0, 1000, [[0, 0.3], [1, 0.55]]));
        const colle = V.sm('-20,884! 200,856 480,892 760,862 1020,890! 1020,1020! -20,1020!', true);
        t += A.path(colle, T.linU(0, 850, 0, 1000, [[0, 0.12], [1, 0.7]]));
        t += A.clip(colle, V.line('30,1010 160,840') + V.line('330,1010 364,850') + V.line('690,1010 646,850') + V.line('970,1010 876,850')) + A.open(colle);
        /* trave del pergolato e tralcio */
        t += A.rect(-10, 34, 1020, 62, 0, T.cilH()) + A.thin(V.line('60,56 300,50 620,60 940,52') + V.line('120,78 420,82 800,74'), 2.8);
        /* foglie, piccioli e raspo: poi il tralcio, che li copre dove si attaccano */
        t += V.vite(210, 218, 2.7, 205, { extra: lf }) + V.vite(800, 198, 2.5, 152, { extra: lf });
        t += A.open('M236 160L210 218', 'stroke-width="12"') + A.open('M778 146L800 198', 'stroke-width="12"') + A.dot(210, 218, 10) + A.dot(800, 198, 10);
        t += A.path(V.tube('500,166 496,214 500,284', [17, 14, 14]), T.cilV());
        t += A.path(V.tube('-20,184 180,158 420,178 640,148 840,168 1020,136', [34, 30, 32, 28, 30, 26]), T.cilH());
        const cxB = 500, R = 46, B = [];
        [4, 5, 6, 7, 6, 5, 4, 3, 2, 1].forEach((c, k) => { for (let j = 0; j < c; j++) B.push([cxB + (j - (c - 1) / 2) * 72 + rn.range(-2, 2), 300 + k * 64 + rn.range(-2, 2)]); });
        B.sort((a, b) => Math.abs(b[0] - cxB) - Math.abs(a[0] - cxB) || a[1] - b[1]);
        for (const [x, y] of B) t += A.circle(x, y, R, T.palla()) + T.luce(x - 16, y - 18, 11, 8, -35, 0.95);
        /* viticcio */
        t += A.open(V.sm('402,186 372,236 388,280 416,262 404,236'), 'stroke-width="6"');
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-melagrana', title: 'Melagrana', level: 2, ref: 'Deuteronomio 8,8', text: 'Una terra buona, di frumento e di orzo, di viti, di fichi e di melagrane.',
      make() {
        const T = V.tono('mg'), lf = T.lin(60, [[0, 0.02], [1, 0.85]]);
        let t = stanza(T, 600);
        t += posa(T, 320, 630, 180) + T.ombra(800, 806, 300, 40, 0, 1, 0.5);
        const semi = [[120, 770], [206, 836], [312, 800], [150, 906], [398, 880], [290, 930], [936, 884], [520, 916]];
        for (const [x, y] of semi) t += T.ombra(x + 10, y + 22, 32, 8, 0, 0.9, 0.5);
        t += V.wall(-10, -10, 1010, 600, { rows: 2, seed: 14, w: 520 }) + V.boards(-10, 600, 1010, 1010, { n: 3, seed: 2 });
        /* melagrana intera con la coroncina */
        t += V.shape('282,292! 274,238 250,188! 286,214 300,168! 320,210 342,168! 354,214 392,190! 366,238 358,292!', T.cilV());
        t += V.vol(V.sm('320,270 422,288 486,370 502,454 470,554 402,614 320,626 238,614 170,554 138,454 154,370 218,288', true), T.palla(), T.luce(244, 380, 56, 46, -30, 0.95));
        /* mezza melagrana: scorza, chicchi a spicchi, membrane */
        const cx = 680, cy = 600, Rin = 186, ra = 30, inD = V.circ(cx, cy, Rin);
        t += A.circle(708, 624, 210, T.palla());
        t += A.circle(cx, cy, 210, T.lin(45, [[0, 0], [1, 0.35]]));
        let ar = '';
        const mem = [V.circ(cx, cy, 30)];
        for (let c = 0; c < 5; c++) {
          const sp = ((-70 + c * 72) * PI) / 180, mid = -70 + c * 72 + 36;
          mem.push(V.tube([[cx + Math.cos(sp) * 16, cy + Math.sin(sp) * 16], [cx + Math.cos(sp) * (Rin + 12), cy + Math.sin(sp) * (Rin + 12)]], [15, 21]));
          for (let rho = 45; rho <= Rin - 9; rho += ra * 1.25) {
            const half = 36 - (Math.asin(9 / rho) * 180) / PI, del = ((ra * 0.45) / rho) * (180 / PI), span = 2 * (half - del), arc = (span * PI * rho) / 180;
            const m = arc < ra * 0.7 ? 1 : Math.ceil(arc / (ra * 1.3)) + 1;
            for (let i = 0; i < m; i++) { const an = ((m === 1 ? mid : mid - half + del + (span * i) / (m - 1)) * PI) / 180; ar += A.circle(cx + Math.cos(an) * rho, cy + Math.sin(an) * rho, ra, T.palla(0.9)); }
          }
        }
        t += A.clip(inD, A.path(inD, 'fill="#111"') + ar + V.union(mem, 4.5, T.flat(0.05))) + A.open(inD);
        /* chicchi sparsi e foglie */
        for (const [x, y] of semi) t += A.circle(x, y, 24, T.palla());
        t += V.leaf(40, 716, 176, 36, -24, { split: true, veins: 0, extra: lf }) + V.leaf(600, 958, 180, 34, -8, { split: true, veins: 0, extra: lf });
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-pane', title: 'Pane e focacce', level: 2, ref: 'Matteo 6,11', text: 'Dacci oggi il nostro pane quotidiano.',
      make() {
        const T = V.tono('pn');
        let t = stanza(T, 540);
        t += V.wall(-10, -10, 1010, 540, { rows: 3, seed: 12 }) + V.boards(-10, 540, 1010, 1010, { n: 3, seed: 5 });
        /* tovaglia con due righe */
        const telo = V.sm('130,650! 400,618 700,628 1020,604! 1020,1012! -20,1012! -20,790!', true);
        t += V.vol(telo, T.linU(0, 600, 0, 1000, [[0, 0.2], [0.4, 0.04], [1, 0]]),
          T.ombra(450, 702, 330, 44, 0, 1, 0.5) + T.ombra(830, 790, 250, 36, 0, 1, 0.5) + T.ombra(640, 968, 150, 14, -8, 0.8, 0.5) + T.ombra(250, 920, 130, 14, 16, 0.8, 0.5));
        t += A.clip(telo, V.line('-40,708 130,688 400,656 700,666 1030,642') + V.line('-40,734 130,714 400,682 700,692 1030,668')) + A.open(telo);
        /* pagnotta con i tagli */
        const pane = V.sm('140,640 150,560 210,480 300,436 380,426 470,440 550,490 590,570 592,640 560,690 380,704 180,690', true);
        t += V.vol(pane, T.rad(0.36, 0.26, 0.85, [[0, 0], [0.4, 0.2], [0.8, 0.95], [1, 0.7]]), T.luce(262, 486, 70, 34, -24, 0.9) + T.ombra(390, 708, 240, 40, 0, 0.9));
        const tg = T.lin(100, [[0, 0.95], [1, 0.3]]);
        t += A.path(V.petal(206, 584, 170, 17, -34, { a: 0.5, bend: -16 }), tg) + A.path(V.petal(308, 576, 190, 18, -31, { a: 0.5, bend: -16 }), tg) + A.path(V.petal(416, 578, 140, 16, -27, { a: 0.5, bend: -12 }), tg);
        /* tre focacce una sull'altra */
        const disco = (x, y, rx, ry, th) => A.path(`M${x - rx} ${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}L${x + rx} ${y + th}A${rx} ${ry} 0 0 1 ${x - rx} ${y + th}Z`, T.lin(0, [[0, 0.35], [0.25, 0.08], [1, 1]])) +
          A.ellipse(x, y, rx, ry, 0, T.rad(0.4, 0.4, 0.75, [[0, 0], [1, 0.5]]));
        t += disco(760, 728, 200, 50, 26) + disco(742, 690, 188, 47, 26) + disco(768, 654, 172, 43, 26);
        for (const [x, y, sd] of [[690, 648, 3], [772, 634, 5], [850, 652, 8], [736, 674, 9], [822, 676, 13]]) t += A.path(V.blob(x, y, 27, 12, sd, 8, 0.2), T.flat(0.7));
        /* spighe e chicchi */
        const gr = T.lin(70, [[0, 0], [1, 0.7]]);
        t += A.open('M500 968L270 1000', 'stroke-width="6"') + A.open('M360 930L440 953', 'stroke-width="6"');
        t += V.spiga(500, 968, 240, -8, { awn: 90, extra: gr }) + V.spiga(360, 930, 220, 196, { awn: 80, extra: gr });
        for (const [x, y, r] of [[590, 826, 20], [652, 862, -30], [905, 884, 40], [946, 842, -10]]) t += A.ellipse(x, y, 19, 12, r, T.palla());
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },
    { id: 'grigi-anfore', title: 'Le anfore di Cana', level: 2, ref: 'Giovanni 2,7', text: '«Riempite d’acqua le anfore», disse Gesù. E le riempirono fino all’orlo.',
      make() {
        const T = V.tono('an');
        let t = stanza(T, 560, { t0: 0.8, t1: 0.3, t2: 0.04 });
        const J = [[560, 640, 0.72], [330, 650, 0.74], [800, 670, 0.78], [120, 690, 0.8], [300, 905, 1], [690, 910, 1.05]];
        for (const [x, y, s] of J) t += posa(T, x, y, 70 * s, 1.5);
        let fl = '';
        for (let k = -3; k <= 3; k++) fl += A.open(`M500 420L${500 + k * 330} 1010`);
        t += A.clip('M-10 560H1010V1010H-10Z', fl) + A.open('M-10 610H1010M-10 742H1010M-10 952H1010');
        t += V.wall(-10, -10, 1010, 560, { rows: 3, seed: 21 });
        for (const [x, y, s] of J) t += giara(T, x, y, s);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-vasi', title: 'Vasi di terracotta', level: 2, ref: 'Geremia 18,6', text: 'Come l’argilla nelle mani del vasaio, così siamo noi nelle mani del Signore.',
      make() {
        const T = V.tono('va'), lf = T.lin(60, [[0, 0.02], [1, 0.9]]);
        let t = stanza(T, 600);
        t += posa(T, 300, 690, 110) + posa(T, 690, 696, 82) + posa(T, 880, 694, 50) + T.ombra(580, 946, 200, 22, 0, 1, 0.5) + T.ombra(230, 950, 150, 14, 0, 0.9, 0.5);
        t += V.wall(-10, -10, 1010, 600, { rows: 4, seed: 16, w: 400 }) + V.boards(-10, 600, 1010, 1010, { n: 3, seed: 14 });
        /* vaso grande con la pianta */
        const a = vaso(T, 300, 380, 150, 290);
        let pianta = A.ellipse(300, 392, 138, 26, 0, T.lin(0, [[0, 0.9], [1, 0.55]]));
        for (const [bx, len, hw, rot, bend, rib] of [[262, 196, 36, -140, -14, 0], [338, 196, 36, -40, 14, 0], [276, 226, 42, -122, -16, 0], [324, 226, 42, -58, 16, 0], [290, 242, 46, -101, -8, 1], [312, 244, 46, -80, 10, 1]]) pianta += V.leaf(bx, 442, len, hw, rot, { bend, veins: 0, rib: !!rib, extra: lf });
        t += a.bocca + pianta + a.davanti;
        /* vaso medio vuoto */
        const b = vaso(T, 690, 474, 112, 222);
        t += b.bocca + b.davanti;
        /* tre vasetti impilati */
        const c1 = vaso(T, 880, 556, 70, 136), c2 = vaso(T, 880, 536, 70, 136), c3 = vaso(T, 880, 516, 70, 136);
        t += c1.bocca + c2.bocca + c3.bocca + c3.davanti + c2.davanti + c1.davanti;
        /* vaso coricato */
        t += A.path('M432 758L478 764L480 778L660 798A20 54 0 0 1 660 906L474 924L472 938L424 942Z', T.cilH());
        t += A.open('M479 771A40 84 0 0 1 473 931');
        t += A.ellipse(430, 850, 44, 92, -2, T.lin(0, [[0, 0.55], [1, 1]]));
        /* paletta */
        const p = V.pen(150, 930, 1, -8);
        t += A.open(V.sm(p.map('0,0 -30,4'), false), 'stroke-width="9"') + A.path(V.tube(p.map('-28,4 -112,14'), [24, 30], { end: 'round' }), T.cilH());
        t += p.shape('0,0! 26,-34 104,-30 168,0! 104,30 26,34', T.lin(70, [[0, 0], [1, 0.75]])) + A.thin(p.line('24,0 118,0'), 2.8);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-candele', title: 'Candele accese', level: 2, ref: 'Giovanni 8,12', text: '«Io sono la luce del mondo», dice Gesù: chi lo segue non cammina nel buio.',
      make() {
        const T = V.tono('cd');
        let t = stanza(T, 700, { w0: 1, w1: 0.55, t0: 0.8, t1: 0.3 });
        t += posa(T, 220, 742, 132) + posa(T, 500, 778, 106) + posa(T, 730, 758, 122) + posa(T, 886, 760, 84);
        t += V.wall(-10, -10, 1010, 700, { rows: 4, seed: 26 }) + V.boards(-10, 700, 1010, 1010, { n: 3, seed: 17 });
        /* aloni */
        for (const [x, y] of [[224, 242], [504, 174], [734, 452], [890, 382]]) t += A.circle(x, y, 74, T.radU(x, y, 74, [[0, 0], [0.55, 0.1], [1, 0.5]]));
        /* cero sul piattino */
        t += A.ellipse(220, 730, 136, 30, 0, T.lin(0, [[0, 0.15], [0.4, 0], [1, 0.6]]));
        t += candela(T, 220, 330, 726, 56, [[-30, 90], [22, 150]]) + fiamma(T, 223, 310);
        /* candeliere */
        t += sez(T, 500, [[32, 698], [52, 718], [98, 744], [106, 756, 1], [106, 774]]);
        t += sez(T, 500, [[16, 616], [14, 660], [32, 700]]);
        t += sez(T, 500, [[18, 578], [42, 590], [42, 606], [18, 618]]);
        t += sez(T, 500, [[70, 552], [62, 562], [24, 572], [18, 580]]);
        t += A.ellipse(500, 552, 70, 15, 0, T.lin(0, [[0, 0.2], [0.4, 0], [1, 0.6]]));
        t += candela(T, 500, 262, 540, 24, [[5, 70]]) + fiamma(T, 503, 242);
        t += V.vol(tornio(500, [[27, 516], [31, 552]], 8), T.cilV());
        /* candela bassa sul piattino */
        t += A.ellipse(730, 748, 124, 27, 0, T.lin(0, [[0, 0.15], [0.4, 0], [1, 0.6]]));
        t += candela(T, 730, 540, 744, 62, [[-34, 70], [30, 112]]) + fiamma(T, 733, 520);
        /* bugia */
        t += A.ellipse(886, 752, 86, 20, 0, T.lin(0, [[0, 0.15], [0.4, 0], [1, 0.6]]));
        t += candela(T, 886, 470, 722, 22, []) + fiamma(T, 889, 450);
        t += V.vol(tornio(886, [[25, 700], [32, 748]], 7), T.cilV());
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-campane', title: 'Campane', level: 2, ref: 'Salmo 150,5', text: 'Lodate il Signore con suoni di festa: ogni vivente dia lode al Signore.',
      make() {
        const T = V.tono('cm');
        let t = A.rect(-10, -10, 1020, 1020, 0, T.linU(0, 100, 0, 900, [[0, 0.55], [1, 0.02]]));
        t += V.cloud(140, 440, 250, 90, 6, 4.5, T.linU(0, 350, 0, 440, [[0, 0], [1, 0.3]])) + V.cloud(600, 690, 250, 80, 3, 4.5, T.linU(0, 610, 0, 690, [[0, 0], [1, 0.3]]));
        t += V.shape('60,770 220,730 400,756 600,712 800,748 960,728 960,930 60,930', T.linU(0, 720, 0, 900, [[0, 0.25], [1, 0.5]]));
        t += V.shape('60,846 260,808 520,842 760,806 960,836 960,930 60,930', T.linU(0, 800, 0, 900, [[0, 0.1], [1, 0.7]]));
        /* trave e campane */
        t += A.rect(80, 150, 840, 58, 0, T.cilH()) + A.thin(V.line('300,170 440,166 600,174 700,168') + V.line('340,190 520,194 680,188'), 2.8);
        t += A.open('M406 636Q416 770 404 906', 'stroke-width="6"') + A.open('M654 520Q646 700 656 906', 'stroke-width="6"');
        t += campana(T, 400, 252, 1) + campana(T, 650, 252, 0.7);
        /* muro con l'arco di pietra */
        t += A.path('M-10 -10H1010V1010H-10ZM100 900V500A400 400 0 0 1 900 500V900Z', 'fill-rule="evenodd" ' + T.linU(0, 0, 1000, 0, [[0, 0.1], [0.5, 0.3], [1, 0.75]]));
        let gi = A.open('M-10 500L0 500A500 500 0 0 1 1000 500L1010 500');
        for (let i = 1; i <= 10; i++) { const a = PI + (i * PI) / 11; gi += A.open(`M${n(500 + Math.cos(a) * 400)} ${n(500 + Math.sin(a) * 400)}L${n(500 + Math.cos(a) * 500)} ${n(500 + Math.sin(a) * 500)}`); }
        gi += A.open('M0 500H100M900 500H1000M-10 633H100M-10 766H100M900 633H1010M900 766H1010M-10 900H100M900 900H1010M250 900V1010M520 900V1010M780 900V1010');
        return A.svg(t + gi, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-uova', title: 'Uova nel cesto', level: 2,
      make() {
        const T = V.tono('uo'), cx = 500;
        let t = stanza(T, 600);
        t += T.ombra(590, 856, 380, 44, 0, 1, 0.5) + T.ombra(160, 930, 90, 14, 0, 1, 0.5) + T.ombra(900, 944, 90, 14, 0, 1, 0.5);
        t += V.wall(-10, -10, 1010, 600, { rows: 2, seed: 8, w: 540 }) + V.boards(-10, 600, 1010, 1010, { n: 3, seed: 9 });
        /* manico con le legature */
        const mPts = '188,570 204,390 330,236 500,190 670,236 796,390 812,570', man = V.tube(mPts, 40);
        let leg = '';
        V.sample(mPts, false, 58).forEach(([x, y, a], i, arr) => { if (i === 0 || i === arr.length - 1) return; const c = Math.cos(a), sn = Math.sin(a); leg += A.open(`M${n(x - sn * 26 - c * 8)} ${n(y + c * 26 - sn * 8)}L${n(x + sn * 26 + c * 8)} ${n(y - c * 26 + sn * 8)}`); });
        t += V.vol(man, T.lin(20, [[0, 0.05], [0.5, 0.35], [1, 0.95]])) + A.clip(man, leg) + A.open(man);
        /* orlo dietro e interno */
        t += A.ellipse(cx, 560, 330, 95, 0, T.lin(0, [[0, 0.1], [1, 0.5]])) + A.ellipse(cx, 566, 292, 70, 0, T.lin(0, [[0, 1], [1, 0.6]]));
        /* uova */
        for (const [x, y, r] of [[350, 486, -12], [500, 462, 6], [650, 486, 14], [276, 542, -20], [424, 530, 10], [576, 528, -8], [724, 542, 22]]) t += A.path(V.pen(x, y, 1, r).d(UOVO, true), T.palla()) + T.luce(x - 18, y - 28, 15, 21, -20, 0.9);
        /* corpo intrecciato */
        const Pw = (s, v) => [cx + (330 - 70 * v * v) * s, 560 + 260 * v + (95 - 37 * v) * (1 - s * s)];
        const vs = [0.15, 0.3, 0.45, 0.6, 0.75, 0.9], lato = (g) => vs.map((v) => Pw(g, v));
        const corpo = 'M170 560A330 95 0 0 0 830 560' + V.sm([[830, 560, 1]].concat(lato(1), [[760, 820, 1]]), false).replace(/^M[^CL]*/, '') + 'A260 58 0 0 1 240 820' + V.sm([[240, 820, 1]].concat(lato(-1).reverse(), [[170, 560, 1]]), false).replace(/^M[^CL]*/, '') + 'Z';
        let wv = '', hl = '';
        for (let i = 0; i < 4; i++) {
          const v0 = i / 4, v1 = (i + 1) / 4, th = [-90];
          if (i) wv += V.line([-1, -0.94, -0.8, -0.55, -0.28, 0, 0.28, 0.55, 0.8, 0.94, 1].map((s) => Pw(s, v0)));
          for (let a = i % 2 ? -70 : -60; a <= 70; a += 20) { th.push(a); const s = Math.sin((a * PI) / 180), p = Pw(s, v0), q = Pw(s, v1); wv += A.open(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`); }
          th.push(90);
          for (let j = 0; j + 1 < th.length; j++) { const s0 = Math.sin((th[j] * PI) / 180), s1 = Math.sin((th[j + 1] * PI) / 180), c = Pw((s0 + s1) / 2, (v0 + v1) / 2); hl += T.luce(c[0], c[1], Math.max(8, (s1 - s0) * 110), 22, 0, 0.75); }
        }
        t += V.vol(corpo, T.lin(0, [[0, 0.55], [0.3, 0.35], [0.8, 1], [1, 0.8]]), hl) + A.clip(corpo, wv) + A.open(corpo);
        /* orlo davanti, a treccia */
        const orlo = 'M170 560A330 95 0 0 0 830 560L792 566A292 70 0 0 1 208 566Z';
        let tr = '';
        for (let a = 0.16; a < 3.05; a += 0.2) tr += A.open(`M${n(cx - 292 * Math.cos(a + 0.07))} ${n(566 + 70 * Math.sin(a + 0.07))}L${n(cx - 330 * Math.cos(a))} ${n(560 + 95 * Math.sin(a))}`);
        t += V.vol(orlo, T.lin(0, [[0, 0.1], [0.35, 0], [1, 0.65]])) + A.clip(orlo, tr) + A.open(orlo);
        /* due uova sul tavolo */
        t += A.path(V.pen(140, 884, 1, 76).d(UOVO, true), T.palla()) + T.luce(120, 862, 20, 14, 0, 0.9);
        t += A.path(V.pen(884, 898, 1, -62).d(UOVO, true), T.palla()) + T.luce(862, 876, 20, 14, 0, 0.9);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },
    { id: 'grigi-natale-sfere', title: 'Sfere di Natale', level: 3, ref: 'Luca 2,10', text: '«Vi annuncio una grande gioia», disse l’angelo ai pastori: è nato il Salvatore.',
      make() {
        const T = V.tono('ns'), rn = A.rng(77), ab = T.lin(80, [[0, 0.05], [1, 0.95]]);
        let t = A.rect(-10, -10, 1020, 1020, 0, T.linU(0, 0, 0, 1000, [[0, 0.8], [0.3, 0.4], [1, 0.12]]));
        const O = [[500, 610, 150], [170, 470, 105], [830, 520, 110], [350, 835, 85], [660, 850, 88]];
        for (const [x, y, r] of O) t += T.ombra(x + r * 0.3, y + r * 0.26, r * 1.04, r * 1.04, 0, 1, 0.62);
        /* assi della parete e fili */
        t += A.open('M-10 400H1010M-10 600H1010M-10 830H1010');
        for (const [x, y, r] of O) t += A.open(`M${x} ${y - r - 30}V110`, 'stroke-width="3.2"');
        /* palline */
        t += pallina(T, 500, 610, 150, (S, r) => [-0.68, -0.34, 0.34, 0.68].map((f) => S.lat(f * r)).join('') + S.zig(-0.34 * r, 0, 4) + S.zig(0.34 * r, 0, 4) + S.celle(-0.68 * r, -0.34 * r, 3) + S.celle(0.34 * r, 0.68 * r, 3));
        t += pallina(T, 170, 470, 105, (S, r) => [-0.62, -0.3, 0.3, 0.62].map((f) => S.lat(f * r)).join('') + S.zig(-0.3 * r, 0.3 * r, 3) + S.celle(-0.62 * r, -0.3 * r, 2) + S.celle(0.3 * r, 0.62 * r, 2));
        t += pallina(T, 830, 520, 110, (S, r) => [-0.66, -0.3, 0.3, 0.66].map((f) => S.lat(f * r)).join('') + S.perle(-0.3 * r, 0.3 * r, 2, 20, T.palla(0.7)) + S.celle(-0.66 * r, -0.3 * r, 2) + S.celle(0.3 * r, 0.66 * r, 2));
        t += pallina(T, 350, 835, 85, (S, r) => S.lat(-0.78 * r) + S.lat(0.74 * r) + S.celle(-0.78 * r, 0.74 * r, 3));
        t += pallina(T, 660, 850, 88, (S, r) => [-0.56, 0.08, 0.6].map((f) => S.lat(f * r)).join('') + S.archi(-0.56 * r, 0.08 * r, 3) + S.zig(0.6 * r, 0.08 * r, 3));
        /* ghirlanda d'abete: i rametti sui fili scendono dritti, così il filo esce dalla punta */
        let fr = '';
        for (const [x, len, hw, dr] of [[80, 168, 35, 5], [170, 214, 35, 0], [260, 158, 35, -4], [350, 220, 35, 0], [660, 216, 35, 0], [745, 160, 35, 4], [830, 210, 35, 0], [915, 170, 35, -5]]) fr += fronda(x, 118, len, 90 + dr, hw, ab, true);
        for (const x of [80, 200, 320, 680, 800, 920]) fr += fronda(x, 100, rn.range(62, 74), -90 + rn.range(-14, 14), 30, ab, false);
        t += fr + A.path(V.tube('-20,100 200,122 420,102 640,124 860,104 1020,120', 24), T.cilH());
        /* fiocco */
        const nastro = T.lin(70, [[0, 0], [1, 0.8]]);
        for (const f of [false, true]) {
          const p = V.pen(500, 122, 1, 0, f);
          t += p.shape('-6,8! -46,70 -56,150! -34,128 -14,156! -14,76 8,14!', nastro) + p.shape('0,0 -44,-56 -110,-52 -124,0 -76,34', nastro) + A.thin(p.line('-34,-12 -70,-22 -96,-10'), 2.8);
        }
        t += A.circle(500, 124, 21, T.palla());
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    { id: 'grigi-uovo-pasqua', title: 'Uovo di Pasqua decorato', level: 3, ref: '2 Corinzi 5,17', text: 'Chi è in Cristo è una creatura nuova: le cose vecchie sono passate, ne sono nate di nuove.',
      make() {
        const T = V.tono('up'), cx = 500, cy = 468, a = 360, Bw = 262, lf = T.lin(60, [[0, 0.02], [1, 0.85]]);
        const wOf = (h) => Bw * Math.sqrt(Math.max(0, 1 - (h / a) * (h / a))) * (1 + (0.15 * h) / a), S = tondo(cx, cy, wOf, 0.16), hs = [];
        for (let i = 0; i <= 24; i++) hs.push(-a * Math.cos((i / 24) * PI));
        const d = V.sm(hs.map((h) => [cx + wOf(h), cy + h, 0]).concat(hs.slice(1, -1).reverse().map((h) => [cx - wOf(h), cy + h, 0])), true);
        /* cielo, nuvole, collina, prato */
        let t = A.rect(-10, -10, 1020, 1020, 0, T.linU(0, 0, 0, 800, [[0, 0.5], [1, 0.03]]));
        t += V.cloud(40, 210, 230, 84, 4, 4, T.linU(0, 130, 0, 210, [[0, 0], [1, 0.3]])) + V.cloud(760, 170, 210, 78, 9, 4, T.linU(0, 90, 0, 170, [[0, 0], [1, 0.3]]));
        t += V.shape('-20,700! 140,668 330,690 520,660 720,694 880,664 1020,690! 1020,1020! -20,1020!', T.linU(0, 660, 0, 800, [[0, 0.2], [1, 0.45]]));
        t += V.shape('-20,800! 200,782 500,796 800,780 1020,798! 1020,1020! -20,1020!', T.linU(0, 780, 0, 1000, [[0, 0.3], [0.3, 0.1], [1, 0.02]]));
        t += T.ombra(620, 842, 290, 40, 0, 1, 0.5);
        /* margherite con stelo e foglie */
        for (const [x, y, r, rot] of [[128, 556, 74, 0], [220, 726, 60, 15], [872, 540, 74, 10], [790, 722, 60, 0]]) {
          t += A.open(`M${x} ${y}Q${x + (x < 500 ? 14 : -14)} ${(y + 930) / 2} ${x + (x < 500 ? -8 : 8)} 960`, 'stroke-width="7"');
          if (r > 70) t += V.leaf(x + (x < 500 ? -2 : 2), y + 176, 96, 24, x < 500 ? -146 : -34, { veins: 0, extra: lf });
          t += margherita(T, x, y, r, 12, rot);
        }
        /* uovo: chiaroscuro, poi le fasce */
        const L = [-0.8, -0.58, -0.36, -0.14, 0.14, 0.36, 0.58, 0.8].map((f) => f * a);
        const fasce = L.map((h) => S.lat(h)).join('') + S.celle(L[0], L[1], 3) + S.zig(L[1], L[2], 4) + S.perle(L[2], L[3], 3, 27, T.palla(0.6)) +
          S.rombi(L[3], L[4], 4) + S.archi(L[4], L[5], 4) + S.zig(L[6], L[5], 4) + S.celle(L[6], L[7], 3);
        t += A.path(d, T.palla() + ' stroke="none"') + T.luce(388, 300, 70, 96, 24, 0.95) + A.clip(d, fasce) + A.open(d);
        /* prato: due file di fili d'erba davanti all'uovo */
        t += A.path(erba(880, 800, 876, 5, 44), T.linU(0, 790, 0, 1000, [[0, 0.5], [1, 0.2]])) + A.path(erba(952, 892, 944, 8, 52), T.linU(0, 890, 0, 1000, [[0, 0.25], [1, 0]]));
        return A.svg(t, { sw: 4, defs: T.out() });
      } }
  ]);
})();

/* ================= Natura e paesaggi ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero, PI = Math.PI;
  const NS = 'stroke="none"';
  const pol = (cx, cy, r, deg) => [cx + Math.cos((deg * PI) / 180) * r, cy + Math.sin((deg * PI) / 180) * r];
  /* forma piena senza contorno (fondi, sfumature di base) */
  const fillOnly = (d, fill) => A.path(d, fill + ' ' + NS);
  const bgRect = (x, y, w, h, fill) => A.rect(x, y, w, h, 0, fill + ' ' + NS);
  /* chiude una linea ondulata fino in fondo al foglio: fascia di terreno, d'acqua, di collina */
  const band = (line, bottom) => { const P = V.pts(line).map((p) => p.slice()); P[0][2] = 1; P[P.length - 1][2] = 1; return V.sm(P.concat([[P[P.length - 1][0], bottom == null ? 1020 : bottom, 1], [P[0][0], bottom == null ? 1020 : bottom, 1]]), true); };

  /* ---------- pigna: squame a scudo sovrapposte, dalla punta verso il picciolo ---------- */
  function cone(T, x, y, len, wid, rot) {
    const pen = V.pen(x, y, 1, rot), prof = [[-0.02, 0], [0.05, 0.34], [0.3, 0.5], [0.56, 0.47], [0.82, 0.31], [0.97, 0.11], [1.02, 0]];
    const half = (yy) => { const u = yy / len; for (let i = 0; i + 1 < prof.length; i++) if (u >= prof[i][0] && u <= prof[i + 1][0]) return wid * (prof[i][1] + ((prof[i + 1][1] - prof[i][1]) * (u - prof[i][0])) / (prof[i + 1][0] - prof[i][0])); return -1; };
    const w = wid * 0.118, h = w * 1.75, dy = h * 0.58;
    let body = '', marks = '', row = 0;
    for (let sy = len - h * 0.8; sy > -h * 0.6; sy -= dy, row++) {
      for (let c = -6; c <= 6; c++) {
        const sx = (c + (row % 2 ? 0.5 : 0)) * w * 1.94;
        if (Math.abs(sx) > half(sy + h * 0.5) - w * 0.3) continue;
        const lv = Math.max(0, Math.min(4, Math.round((sx / wid + 0.5) * 4)));
        body += pen.shape([[sx - w, sy], [sx - w * 0.95, sy + h * 0.5], [sx - w * 0.5, sy + h * 0.88], [sx, sy + h], [sx + w * 0.5, sy + h * 0.88], [sx + w * 0.95, sy + h * 0.5], [sx + w, sy],
          [sx + w * 0.6, sy - h * 0.25], [sx, sy - h * 0.3], [sx - w * 0.6, sy - h * 0.25]], T.lin(90, [[0, 1], [0.3, 0.92], [0.56, 0.06 + lv * 0.1], [1, 0.4 + lv * 0.15]]));
        marks += pen.line([[sx - 8, sy + h * 0.63], [sx, sy + h * 0.72], [sx + 8, sy + h * 0.63]]);
      }
    }
    return body + A.thin(marks, 2.8);
  }
  /* rametto con gli aghi: prima gli aghi, poi il legno che ne copre l'attacco */
  function twig(T, pts, wid, nl, step) {
    const sp = V.sample(pts, false, step || 40), f = T.lin(45, [[0, 0.04], [1, 0.8]]);
    let nd = '';
    for (let i = 1; i < sp.length - 1; i++) {
      const [x, y, a] = sp[i], deg = (a * 180) / PI, L = nl * (0.8 + 0.2 * Math.sin((PI * i) / sp.length));
      for (const g of [-1, 1]) nd += A.path(V.petal(x, y, L, 8.5, deg + g * (50 - i * 0.6), { a: 0.5, tip: 'round' }), f);
    }
    const e = sp[sp.length - 1];
    nd += A.path(V.petal(e[0], e[1], nl * 0.9, 8.5, (e[2] * 180) / PI, { a: 0.5, tip: 'round' }), f);
    return nd + A.path(V.tube(pts, wid, { end: 'round' }), T.cilH());
  }

  /* ---------- foglia seghettata di rosa, con le nervature che la dividono in zone ---------- */
  function leaflet(T, x, y, len, hw, rot, nv) {
    const pen = V.pen(x, y, 1, rot), w = (u) => hw * Math.pow(Math.sin(PI * Math.pow(u, 0.82)), 0.85), up = [], dn = [], teeth = Math.max(7, Math.round(len / 13));
    for (let i = 1; i < teeth * 2; i++) { const u = i / (teeth * 2), tooth = i % 2 === 0, ww = w(u) + (tooth ? 2.4 : -1), xx = u * len + (tooth ? 3 : 0); up.push([xx, -ww, tooth ? 1 : 0]); dn.push([xx, ww, tooth ? 1 : 0]); }
    const d = pen.d([[0, 0, 1]].concat(up, [[len, 0, 1]], dn.reverse()), true), a = pen.P(len * 0.5, -hw), b = pen.P(len * 0.5, hw);
    let v = pen.line([[0, 0], [len, 0]]);
    for (let i = 0; i < nv; i++) { const u0 = 0.14 + i * (0.62 / nv), u1 = (2 * Math.round((u0 + 0.16) * teeth - 0.5) + 1) / (2 * teeth); for (const g of [-1, 1]) v += pen.line([[u0 * len, 0], [(u0 + 0.09) * len, g * w(u1) * 0.55], [u1 * len, g * (w(u1) + 2)]]); }
    return fillOnly(d, T.linU(a[0], a[1], b[0], b[1], [[0, 0.3], [0.46, 0.62], [0.5, 0.82], [0.54, 0.06], [1, 0.5]])) + A.clip(d, v) + A.open(d);
  }
  /* foglia composta: una fogliolina in punta e nPairs coppie lungo il picciolo */
  function roseLeaf(T, x, y, rot, s, nPairs, nv) {
    const pen = V.pen(x, y, 1, rot), L = (nPairs * 92 + 46) * s, e = pen.P(L, 0), b = pen.P(0, 0);
    let t = A.open(`M${n(b[0])} ${n(b[1])}L${n(e[0])} ${n(e[1])}`, 'stroke-width="6"');
    for (let i = 0; i < nPairs; i++) { const p = pen.P((46 + i * 92) * s, 0); for (const g of [-1, 1]) t += leaflet(T, p[0], p[1], 122 * s, 40 * s, rot + g * 56, nv); }
    return t + leaflet(T, e[0], e[1], 150 * s, 47 * s, rot, nv);
  }

  /* ---------- tulipano: tre petali davanti e due punte dietro; base in (x,y), il fiore sale verso rot ---------- */
  function tulip(T, x, y, s, rot) {
    const rr = (rot * PI) / 180, k = V.pen(x - Math.sin(rr) * 14 * s, y + Math.cos(rr) * 14 * s, s, rot), bf = T.flat(0.85), b = k.P(0, -14);
    let t = k.shape('-26,-70 -42,-140 -21,-224! -4,-170 0,-70', bf) + k.shape('26,-70 42,-140 23,-222! 4,-170 0,-70', bf);
    t += k.shape('-10,6! -46,-30 -70,-92 -62,-152 -38,-190! -20,-150 -12,-80 0,-20', T.lin(0, [[0, 0.3], [0.4, 0.02], [1, 0.55]]));
    t += k.shape('10,6! 46,-30 70,-92 62,-152 38,-190! 20,-150 12,-80 0,-20', T.lin(0, [[0, 0.5], [1, 1]]));
    t += V.vol(k.d('-10,6! -34,-34 -46,-98 -28,-160 0,-198! 28,-160 46,-98 34,-34 10,6!', true), T.lin(0, [[0, 0.34], [0.3, 0], [0.7, 0.42], [1, 0.9]]), T.ombra(b[0], b[1], 64 * s, 50 * s, rot, 0.9, 0.3));
    return t + A.thin(k.line('0,-46 -2,-100 0,-150'), 2.8);
  }
  /* foglia a nastro lungo una curva, divisa in due dalla nervatura */
  function blade(T, pts, widths, fill) {
    const sp = V.sample(pts, false, 12), m = sp.slice(1, Math.round(sp.length * 0.86)).map((q) => [q[0], q[1]]);
    return A.path(V.tube(pts, widths, { end: 'round' }), fill) + A.thin(V.line(m), 3);
  }

  /* ---------- giglio visto di fronte: sei tepali, gola, stami ---------- */
  function lily(T, x, y, s, rot) {
    let t = '', fil = '', ant = '';
    const tep = (ang, len, bend) => {
      const a = rot + ang, e = pol(x, y, len * s, a), pen = V.pen(x, y, s, a), p = pen.P(74, bend * 0.2);
      fil += pen.line([[0, 0], [40, 0], [74, bend * 0.2]]);
      ant += A.ellipse(p[0], p[1], 13 * s, 5.5 * s, a + 90, 'fill="#111"');
      return A.path(V.petal(x, y, len * s, 47 * s, a, { a: 0.46, bend: bend * s }), T.linU(x, y, e[0], e[1], [[0, 1], [0.3, 0.6], [0.62, 0.06], [1, 0.36]])) +
        A.thin(pen.line([[96, bend * 0.38], [len * 0.64, bend * 0.42], [len * 0.84, bend * 0.7]]), 2.8);
    };
    for (const [ang, b] of [[-90, 20], [30, -20], [150, 18]]) t += tep(ang, 152, b);
    for (const [ang, b] of [[-30, -18], [90, 18], [210, -18]]) t += tep(ang, 138, b);
    return t + A.thin(fil, 3) + ant + A.circle(x, y, 34 * s, T.rad(0.5, 0.5, 0.5, [[0, 1], [1, 0.5]])) + A.dot(x, y, 5 * s);
  }
  /* ciuffo d'erba: lame separate che partono dallo stesso punto */
  function grass(T, x, y, h, seed) {
    const r = A.rng(seed), f = T.lin(0, [[0, 0.05], [1, 0.8]]);
    let t = '';
    for (const a of [-58, 52, -30, 26, -2]) t += A.path(V.petal(x, y, h * r.range(0.7, 1), h * 0.1, -90 + a + r.range(-4, 4), { a: 0.45, bend: a * 0.25 }), f);
    return t + A.ellipse(x, y + 2, h * 0.3, h * 0.085, 0, T.lin(90, [[0, 0.3], [1, 0.8]]));
  }

  /* ---------- foglie secche ---------- */
  const dOf = (svg) => svg.match(/ d="([^"]+)"/)[1];
  /* foglia con volume: riempimento, poi (ritagliati dentro) ombre, nervature e bordi arricciati, poi il contorno.
     curls = [[sagoma d del lembo, ombra accanto al lembo (stringa)], …]; shadow = [dx, dy] dell'ombra portata */
  function dryLeaf(T, d, fill, veins, curls) {
    let inside = '';
    for (const c of curls || []) inside += c[1] || '';
    inside += veins || '';
    for (const c of curls || []) if (c[0]) inside += A.path(c[0], T.lin(60, [[0, 0], [1, 0.4]]));
    return fillOnly(d, fill) + A.clip(d, inside) + A.open(d);
  }
  const oakW = (t, hw, lobes) => Math.pow(Math.sin(PI * Math.pow(t, 0.8)), 0.7) * hw * (0.55 + 0.45 * t) * (0.74 + 0.26 * Math.cos(t * lobes * 2 * PI + PI));
  function palmate(T, kind, x, y, s, rot, tips) {
    const d = dOf(kind === 'vite' ? V.vite(x, y, s, rot) : V.fico(x, y, s, rot)), pen = V.pen(x, y, 1, rot), o = pen.P(0, 4 * s);
    let v = '';
    for (const [a, r] of tips) { const m = pen.P(Math.sin((a * 0.86 * PI) / 180) * r * 0.55 * s, -Math.cos((a * 0.86 * PI) / 180) * r * 0.55 * s), e = pen.P(Math.sin((a * PI) / 180) * (r + 3) * s, -Math.cos((a * PI) / 180) * (r + 3) * s); v += V.line([o, m, e]); }
    return { d, v, o };
  }
  /* palma del deserto: tronco ad anelli e fronde ricurve */
  function palm(T, x, y, h, lean, lit) {
    const top = [x + lean, y - h], path = [[x, y], [x + lean * 0.35, y - h * 0.5], top];
    let t = '', rings = '';
    const fr = T.lin(lit ? 0 : 180, [[0, 0.95], [1, 0.45]]);
    for (const [a, L, b] of [[196, 0.6, -40], [344, 0.6, 40], [232, 0.7, -50], [308, 0.7, 50], [270, 0.62, 12]]) t += A.path(V.petal(top[0], top[1], h * L, h * 0.08, a, { a: 0.45, bend: b * (h / 300) }), fr);
    t += A.path(V.tube(path, [h * 0.085, h * 0.06, h * 0.05]), T.lin(lit ? 180 : 0, [[0, 0.5], [1, 1]]));
    V.sample(path, false, h / 6).slice(1, -1).forEach(([px, py, a, q]) => { const w = (h * (0.085 - 0.035 * q)) / 2 - 4, nx = Math.sin(a), ny = -Math.cos(a); rings += V.line([[px + nx * w, py + ny * w], [px - Math.cos(a) * 4, py - Math.sin(a) * 4], [px - nx * w, py - ny * w]]); });
    return t + A.thin(rings, 2.6) + A.circle(top[0], top[1], h * 0.05, T.flat(0.9));
  }

  /* ---------- paesaggi ---------- */
  /* campi: la collina (sagoma hillD) divisa in pezze dalle linee divs; ogni pezza ha il suo tono */
  function fields(T, hillD, hillFill, divs, fills, inside) {
    let s = '';
    for (let j = 0; j + 1 < divs.length; j++) {
      const a = V.pts(divs[j]).map((q) => q.slice()), b = V.pts(divs[j + 1]).map((q) => q.slice()).reverse();
      a[0][2] = a[a.length - 1][2] = b[0][2] = b[b.length - 1][2] = 1;
      s += V.shape(a.concat(b), fills[j % fills.length]);
    }
    return fillOnly(hillD, hillFill) + A.clip(hillD, s + (inside || '')) + A.open(hillD);
  }
  /* cipresso: fiamma scura, più chiara dal lato del sole (lit = 1 luce da sinistra, -1 da destra) */
  const cyp = (T, x, y, h, lit) => A.open(`M${n(x)} ${n(y + 10)}L${n(x)} ${n(y - 6)}`, 'stroke-width="6"') + A.path(V.petal(x, y, h, h * 0.13, -90, { a: 0.4, base: 'round' }), T.lin(0, lit > 0 ? [[0, 0.25], [1, 1]] : [[0, 1], [1, 0.25]]));
  /* nuvola a cumulo su più piani: i piani davanti stanno più in basso e sono un po' più chiari */
  function cumulus(T, x, y, w, h, seed, sw, tiers) {
    const f = (k) => T.rad(0.36, 0.3, 0.78, [[0, 0], [0.5, 0.06 * k], [1, 0.62 * k]]);
    let t = V.cloud(x, y, w, h, seed, sw, f(1.1));
    if (tiers > 1) t += V.cloud(x + w * 0.2, y + h * 0.06, w * 0.66, h * 0.62, seed + 3, sw, f(1));
    if (tiers > 2) t += V.cloud(x - w * 0.02, y + h * 0.1, w * 0.46, h * 0.42, seed + 7, sw, f(0.85));
    return t;
  }
  /* montagna a facce: sil = profilo (spigoli), ridge = cresta dalla cima alla base (il 2° punto sta sul limite della neve),
     snowL / snowR = limite della neve a sinistra e a destra della cresta (partono/arrivano fuori dal profilo), facets = linee di faccia */
  function peak(T, sil, ridge, snowL, snowR, facets, k) {
    const c = (list) => list.map((q) => [q[0], q[1], 1]), d = V.sm(c(sil), true), R = 1100, top = -60, bot = 1100;
    k = k || 1;
    let s = V.shape(c(ridge.slice(1).concat([[R, bot], [R, snowR[snowR.length - 1][1]]], snowR.slice(1).reverse())), T.lin(90, [[0, 0.75 * k], [1, k]]));
    s += V.shape(c([ridge[0], ridge[1]].concat(snowL.slice().reverse(), [[-R, snowL[0][1]], [-R, top], [ridge[0][0], top]])), T.flat(0));
    s += V.shape(c([ridge[0], [ridge[0][0], top], [R, top], [R, snowR[snowR.length - 1][1]]].concat(snowR.slice().reverse())), T.flat(0.5 * k));
    for (const f of facets) s += A.open(`M${n(f[0][0])} ${n(f[0][1])}L${n(f[1][0])} ${n(f[1][1])}`);
    return fillOnly(d, T.lin(90, [[0, 0.16 * k], [1, 0.5 * k]])) + A.clip(d, s) + A.open(d);
  }
  /* abete a palchi */
  function pine(T, x, y, h, tiers) {
    const tH = (h * 0.9) / (tiers * 0.62 + 0.38), f = T.lin(0, [[0, 0.3], [1, 1]]);
    let t = A.rect(x - h * 0.03, y - h * 0.12, h * 0.06, h * 0.12, 0, T.flat(0.9));
    for (let i = 0; i < tiers; i++) {
      const yb = y - h * 0.1 - i * tH * 0.62, yt = yb - tH, w = h * 0.21 * (1 - (i * 0.7) / tiers);
      t += V.shape([[x, yt, 1], [x + w * 0.5, yt + tH * 0.55], [x + w * 0.96, yb - 12], [x + w, yb - 2], [x + w * 0.9, yb + 2], [x + w * 0.5, yb - 8], [x, yb + 4], [x - w * 0.5, yb - 8], [x - w * 0.9, yb + 2], [x - w, yb - 2], [x - w * 0.96, yb - 12], [x - w * 0.5, yt + tH * 0.55]], f);
    }
    return t;
  }

  /* punto dentro un poligono e distanza minima dai suoi vertici (poligono fitto, da V.sample) */
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }
    return c;
  }
  const edgeDist = (poly, x, y) => { let m = 1e9; for (const q of poly) m = Math.min(m, Math.hypot(q[0] - x, q[1] - y)); return m; };
  /* pinna a raggi: base[] e punte[] corrispondenti; ogni spazio fra due raggi è una zona */
  function fin(T, base, tips, fill) {
    let t = '';
    for (let i = 0; i + 1 < base.length; i++) {
      const m = [(tips[i][0] + tips[i + 1][0]) / 2 + (base[i][0] + base[i + 1][0] - tips[i][0] - tips[i + 1][0]) * 0.05, (tips[i][1] + tips[i + 1][1]) / 2 + (base[i][1] + base[i + 1][1] - tips[i][1] - tips[i + 1][1]) * 0.05];
      t += V.shape([[base[i][0], base[i][1], 1], [tips[i][0], tips[i][1], 1], m, [tips[i + 1][0], tips[i + 1][1], 1], [base[i + 1][0], base[i + 1][1], 1]], fill);
    }
    return t;
  }

  ADC.addDrawings('grigi', [
    { id: 'grigi-conchiglie', title: 'Conchiglie sulla sabbia', level: 2,
      make() {
        const T = V.tono('cg');
        let t = '';
        /* mare in alto, sabbia a onde */
        t += bgRect(-10, -10, 1020, 190, T.linU(0, 0, 0, 180, [[0, 0.85], [1, 0.4]]));
        t += bgRect(-10, 170, 1020, 860, T.linU(0, 170, 0, 260, [[0, 0.05], [1, 0.45]]));
        const rip = ['-20,250 180,236 420,258 700,234 1020,252', '-20,442 200,460 480,436 760,458 1020,438', '-20,632 240,614 520,638 800,616 1020,634', '-20,812 220,828 520,806 800,828 1020,810'];
        rip.forEach((s) => { const y = +s.split(' ')[0].split(',')[1]; t += fillOnly(band(s), T.linU(0, y - 16, 0, y + 190, [[0, 0], [0.3, 0.1], [1, 0.52]])); });
        /* ombre delle conchiglie sulla sabbia, prima delle linee */
        t += T.ombra(252, 366, 140, 132, 0, 1, 0.8) + T.ombra(580, 362, 132, 100, -12, 1, 0.75) + T.ombra(846, 508, 150, 252, -24, 1, 0.7) + T.ombra(416, 722, 252, 150, 0, 1, 0.8);
        t += T.ombra(806, 888, 176, 52, -22, 1, 0.7) + T.ombra(122, 654, 92, 92, 0, 1, 0.7) + T.ombra(650, 608, 40, 28, 0, 1, 0.6) + T.ombra(80, 890, 52, 34, 0, 1, 0.6) + T.ombra(68, 478, 32, 24, 0, 1, 0.6) + T.ombra(948, 298, 34, 26, 0, 1, 0.6);
        rip.forEach((s) => { t += V.line(s); });
        /* risacca */
        const foam = [[-20, 128, 1], [150, 112], [330, 134], [520, 110], [720, 132], [900, 112], [1020, 126, 1]];
        for (let x = 1020; x > -40; x -= 66) foam.push([x, 170, 1], [x - 33, 196]);
        foam.push([-20, 170, 1]);
        t += V.shape(foam, T.linU(0, 110, 0, 200, [[0, 0], [1, 0.22]]));
        t += A.thin(V.line('60,52 220,40 400,58 560,42') + V.line('520,84 700,70 860,88 990,74'), 3);
        /* nautilo: spirale e camere */
        {
          const cx = 230, cy = 340, r0 = 130, q = 0.56, ph = 24, rr = (th) => r0 * Math.pow(q, th / 360), sp = (th) => pol(cx, cy, rr(th), ph + th), out = [];
          for (let th = 0; th <= 360; th += 20) out.push([...sp(th), th === 0 || th === 360 ? 1 : 0]);
          t += fillOnly(V.sm(out, true), T.radU(cx - 44, cy - 54, r0 * 1.5, [[0, 0], [0.4, 0.18], [0.78, 0.7], [1, 1]])) + A.open(V.sm(out, true));
          const inner = [];
          for (let th = 360; th <= 830; th += 20) inner.push(sp(th));
          t += V.line(inner);
          for (let th = 70; th + 360 <= 832; th += 28) t += V.line([sp(th), pol(cx, cy, (rr(th) + rr(th + 360)) / 2, ph + th - 9), sp(th + 360)]);
        }
        /* vongola: fasce di crescita */
        {
          const k = V.pen(560, 340, 1.15, -12);
          t += k.shape('0,-72 40,-60 88,-20 100,30 70,66 0,80 -70,66 -100,30 -88,-20 -40,-60', T.rad(0.38, 0.3, 0.8, [[0, 0], [0.5, 0.25], [1, 0.95]]));
          t += k.line('-63,-41 -72,10 0,46 72,10 63,-41') + k.line('-37,-60 -44,-10 0,14 44,-10 37,-60') + k.line('-14,-70 -18,-36 0,-20 18,-36 14,-70');
        }
        /* buccino: spira a giri e apertura */
        {
          const k = V.pen(820, 480, 1.1, -24), ys = [-205, -162, -118, -64, 0], ws = [0, 27, 50, 76, 106], cyl = T.lin(0, [[0, 0.3], [0.25, 0.02], [0.6, 0.45], [1, 1]]);
          for (let i = 0; i < 4; i++) {
            const yA = ys[i], yB = ys[i + 1], wA = ws[i], wB = ws[i + 1], ym = (yA + yB) / 2, wm = (wA + wB) / 2 + 7;
            const top = i ? [[-wA, yA + 5, 1], [0, yA + 12], [wA, yA - 5, 1]] : [[0, yA, 1]];
            t += k.shape(top.concat([[wm * (i ? 1 : 0.7), ym - 3], [wB, yB - 5, 1], [0, yB + 12], [-wB, yB + 5, 1], [-wm * (i ? 1 : 0.7), ym + 3]]), cyl);
          }
          t += k.shape('-106,5! 0,12 106,-5! 120,34 117,88 86,150 42,198! 22,206! -8,198 -60,170 -110,122 -126,58', cyl);
          t += k.shape('106,-5! 120,34 117,88 86,150 42,198! 22,206! 8,150 16,92 40,40', T.lin(0, [[0, 1], [0.5, 0.72], [1, 0.2]]));
          t += A.thin(k.line('-104,66 -50,94 -8,100') + k.line('-90,120 -46,142 -8,148'), 3);
        }
        /* capasanta: coste a ventaglio */
        {
          const U = [390, 810], R = 245, k = 10, Rb = (j) => R * (0.84 + 0.16 * Math.sin((PI * j) / k)), ang = (j) => 200 + (140 * j) / k, pp = (r, a) => pol(U[0], U[1], r, a);
          t += V.shape([[U[0] - 86, U[1] - 34, 1], [U[0] - 96, U[1] + 12, 1], [U[0] + 96, U[1] + 12, 1], [U[0] + 86, U[1] - 34, 1]], T.lin(0, [[0, 0.1], [1, 0.85]]));
          let ring = '';
          for (let i = 0; i < k; i++) {
            const p = pp(Rb(i), ang(i)), q = pp(Rb(i + 1), ang(i + 1)), ch = Math.hypot(q[0] - p[0], q[1] - p[1]), g0 = pp(R * 0.7, ang(i)), g1 = pp(R * 0.7, ang(i + 1)), L = (0.22 * i) / (k - 1);
            t += A.path(`M${n(U[0])} ${n(U[1])}L${n(p[0])} ${n(p[1])}A${n(ch * 0.62)} ${n(ch * 0.62)} 0 0 1 ${n(q[0])} ${n(q[1])}Z`, T.linU(g0[0], g0[1], g1[0], g1[1], [[0, 0.22 + L], [0.3, L * 0.5], [0.72, 0.5 + L], [1, 0.85 + L]]));
            const a = pp(Rb(i) * 0.62, ang(i)), b = pp(Rb(i + 1) * 0.62, ang(i + 1)), c2 = Math.hypot(b[0] - a[0], b[1] - a[1]);
            ring += A.open(`M${n(a[0])} ${n(a[1])}A${n(c2 * 0.8)} ${n(c2 * 0.8)} 0 0 1 ${n(b[0])} ${n(b[1])}`);
          }
          const u0 = pp(72, 200), u1 = pp(72, 340);
          t += ring + A.path(`M${n(U[0])} ${n(U[1])}L${n(u0[0])} ${n(u0[1])}A72 72 0 0 1 ${n(u1[0])} ${n(u1[1])}Z`, T.rad(0.5, 0.95, 0.9, [[0, 0.05], [1, 0.7]]));
        }
        /* torricella */
        {
          const k = V.pen(640, 930, 1, -22), xs = [0, 50, 92, 140, 196, 262, 336], w = (x) => 5 + x * 0.145, cyl = T.lin(90, [[0, 0.2], [0.25, 0], [0.6, 0.42], [1, 1]]);
          for (let j = 0; j < 6; j++) {
            const xA = xs[j], xB = xs[j + 1], wA = w(xA), wB = w(xB), xm = (xA + xB) / 2, wm = w(xm) + 5;
            t += k.shape(j ? [[xA, -wA, 1], [xm, -wm], [xB, -wB, 1], [xB + 7, 0], [xB, wB, 1], [xm, wm], [xA, wA, 1], [xA + 7, 0]] : [[0, 0, 1], [xm, -wm * 0.8], [xB, -wB, 1], [xB + 7, 0], [xB, wB, 1], [xm, wm * 0.8]], cyl);
          }
        }
        /* stella marina e sassolini */
        {
          const P = [];
          let dots = A.dot(110, 640, 3.4);
          for (let i = 0; i < 5; i++) {
            const a = -82 + 72 * i;
            P.push(pol(110, 640, 36, a - 36), pol(110, 640, 66, a - 10), pol(110, 640, 90, a), pol(110, 640, 66, a + 10));
            for (const r of [22, 42, 60]) { const p = pol(110, 640, r, a); dots += A.dot(p[0], p[1], 3.2); }
          }
          t += V.shape(P, T.rad(0.42, 0.38, 0.62, [[0, 0.02], [1, 0.75]])) + dots;
        }
        t += A.path(V.blob(640, 598, 32, 23, 3), T.palla()) + A.path(V.blob(70, 878, 44, 30, 8), T.palla()) + A.path(V.blob(60, 470, 27, 20, 5), T.palla()) + A.path(V.blob(940, 290, 28, 21, 12), T.palla());
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-sassi', title: 'Sassi di fiume', level: 2, ref: 'Giosuè 4,7', text: 'Le pietre prese dal fiume restarono come ricordo per sempre.',
      make() {
        const T = V.tono('sa'), r = A.rng(41);
        let t = '';
        /* cielo, riva lontana, acqua */
        t += bgRect(-10, -10, 1020, 300, T.linU(0, 0, 0, 280, [[0, 0.45], [1, 0.05]]));
        t += V.cloud(90, 150, 300, 96, 6, 4.2, T.rad(0.38, 0.3, 0.8, [[0, 0], [0.6, 0.15], [1, 0.6]]));
        t += V.shape('-20,250! 90,206 220,226 330,190 470,222 600,196 730,228 860,200 1020,232! 1020,330! -20,330!', T.linU(0, 190, 0, 320, [[0, 0.55], [1, 0.95]]));
        t += V.shape('-20,286! 140,262 300,280 520,258 760,282 1020,262! 1020,340! -20,340!', T.linU(0, 258, 0, 330, [[0, 0.3], [1, 0.75]]));
        const water = ['-20,316 250,322 520,314 800,322 1020,316', '-20,366 220,360 500,370 780,360 1020,368', '-20,424 260,432 540,420 820,432 1020,424', '-20,494 240,486 520,498 800,486 1020,496'];
        water.forEach((s, i) => { const y = +s.split(' ')[0].split(',')[1]; t += fillOnly(band(s, 640), T.linU(0, y, 0, y + 46 + i * 14, [[0, 0.1], [0.5, 0.45], [1, 0.7]])); });
        water.forEach((s) => { t += V.line(s); });
        /* sassi che spuntano dall'acqua */
        for (const [x, y, rx, ry, sd] of [[170, 452, 54, 30, 4], [830, 398, 44, 24, 9], [715, 520, 60, 32, 14]]) {
          t += A.path(V.blob(x, y, rx, ry, sd, 9, 0.08), T.palla());
        }
        /* greto: file di sassi, i più vicini più grandi; in mezzo la torre di pietre */
        t += bgRect(-10, 560, 1020, 460, T.flat(0.95));
        const stone = (x, y, rx, ry, sd, k) => A.path(V.blob(x, y, rx, ry, sd, 10, 0.07), T.palla(k));
        const tower = () => {
          const S = [[500, 742, 150, 60, 21], [512, 652, 118, 48, 22], [494, 578, 92, 40, 23], [506, 514, 68, 32, 24], [498, 464, 46, 25, 25], [502, 426, 28, 19, 26]];
          let s = '';
          S.forEach((q, i) => {
            const d = V.blob(q[0], q[1], q[2], q[3], q[4], 11, 0.05), up = S[i + 1];
            s += V.vol(d, T.palla(), up ? T.ombra(up[0] + 14, q[1] - q[3] + 16, up[2] * 0.95, 20, 0, 1, 0.6) : '');
          });
          return s;
        };
        let y = 600, rx = 50, row = 0, done = false;
        while (y < 1060) {
          if (!done && y > 770) { t += tower(); done = true; }
          for (let x = -rx * (row % 2 ? 0.2 : 1); x < 1000 + rx; x += rx * 1.62) t += stone(x + r.range(-0.1, 0.1) * rx, y + r.range(-0.08, 0.08) * rx, rx * r.range(0.9, 1.1), rx * 0.66 * r.range(0.9, 1.08), r.int(1, 999), r.range(0.8, 1));
          y += rx * 0.7; rx *= 1.17; row++;
        }
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-pigne', title: 'Pigne sul ramo', level: 3,
      make() {
        const T = V.tono('pg');
        let t = bgRect(-10, -10, 1020, 1020, T.radU(420, 380, 820, [[0, 0.02], [0.6, 0.2], [1, 0.6]]));
        t += twig(T, '130,200 104,320 92,440 96,560', [18, 12, 8], 98) + twig(T, '884,328 916,440 934,560 936,680', [16, 11, 8], 94);
        t += twig(T, '-20,900 120,872 260,862 400,872', [20, 14, 9], 98) + twig(T, '1020,930 900,896 780,884 660,892', [20, 14, 9], 94);
        t += twig(T, '250,228 310,150 390,84 480,36', [16, 11, 8], 94) + twig(T, '640,300 712,226 800,166 900,124', [16, 11, 8], 94);
        /* ramo grosso con le crepe della corteccia */
        const br = '-20,150 200,205 420,262 640,300 820,318 1020,330';
        t += A.path(V.tube(br, [62, 54, 46, 40, 34, 28]), T.cilH());
        V.sample(br, false, 210).slice(1, -1).forEach(([x, y, a, s], i) => { const w = (62 - 34 * s) / 2, nx = Math.sin(a), ny = -Math.cos(a), g = i % 2 ? -1 : 1, cx = Math.cos(a) * 22 * g, cy = Math.sin(a) * 22 * g; t += V.line([[x + nx * w - cx, y + ny * w - cy], [x, y], [x - nx * w + cx, y - ny * w + cy]]); });
        t += A.thin(V.line('60,176 120,190 170,196') + V.line('300,236 350,252 400,256') + V.line('520,284 580,296 624,298') + V.line('700,308 760,318 800,318'), 2.8);
        /* pigne */
        t += cone(T, 440, 330, 470, 270, 4) + cone(T, 752, 360, 330, 196, -8);
        t += A.path(V.tube('428,262 436,300 442,352', [24, 22, 30], { end: 'round' }), T.cilV()) + A.path(V.tube('742,312 748,340 754,378', [20, 18, 24], { end: 'round' }), T.cilV());
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    { id: 'grigi-rosa', title: 'La rosa', level: 3, ref: 'Isaia 35,1', text: 'Il deserto fiorirà e sarà pieno di gioia.',
      make() {
        const T = V.tono('ro'), r = A.rng(17), cx = 500, cy = 352, sq = 0.84;
        const R = (rad, deg) => [cx + Math.cos((deg * PI) / 180) * rad, cy + Math.sin((deg * PI) / 180) * rad * sq];
        let t = bgRect(-10, -10, 1020, 1020, T.radU(500, 380, 780, [[0, 0], [0.5, 0.14], [1, 0.62]]));
        /* spine, foglie, bocciolo, gambo */
        t += V.shape('503,690! 536,706! 503,718!', T.flat(0.5)) + V.shape('486,820! 454,836! 486,848!', T.flat(0.3)) + V.shape('496,940! 528,956! 496,968!', T.flat(0.5));
        t += roseLeaf(T, 486, 770, 196, 1.16, 2, 3) + roseLeaf(T, 496, 872, 16, 1.06, 2, 3) + roseLeaf(T, 480, 930, 158, 0.8, 1, 2);
        t += A.path(V.tube('492,800 600,760 730,720 838,640', [16, 13, 12]), T.cilH());
        {
          const k = V.pen(844, 636, 1.05, 24);
          t += k.shape('0,-8 40,-34 46,-90 24,-136 2,-152 -22,-136 -44,-90 -38,-34', T.rad(0.36, 0.3, 0.8, [[0, 0], [0.5, 0.3], [1, 1]]));
          t += k.line('-8,-149 12,-104 14,-56 8,-10');
          const sf = T.lin(0, [[0, 0.1], [1, 0.8]]);
          t += A.path(V.petal(...k.P(-18, 0), 84, 13, 24 - 122, { a: 0.35 }), sf) + A.path(V.petal(...k.P(18, 0), 80, 13, 24 - 58, { a: 0.35 }), sf);
          t += k.ellipse(0, 8, 26, 18, 0, T.palla());
        }
        for (const a of [50, 130]) t += A.path(V.petal(500 + (a < 90 ? 26 : -26), 566, 150, 28, a, { a: 0.4 }), T.lin(90, [[0, 0.9], [1, 0.2]]));
        t += A.path(V.tube('500,590 494,790 478,1012', [22, 24, 27]), T.cilV());
        /* petali: dal giro più esterno al cuore; i due giri esterni hanno il bordo arricciato */
        const rings = [[5, 150, 286, -54, 1, 1.18], [6, 108, 228, -60, 1, 1.2], [5, 70, 168, -90, 0, 1.3], [4, 40, 114, -45, 0, 1.32], [3, 14, 72, -90, 0, 1.32]];
        for (const [np, ri, ro0, rot, lip, wk] of rings) {
          for (let i = 0; i < np; i++) {
            const a = rot + (i * 360) / np + r.range(-6, 6), w = (180 / np) * wk, ro = ro0 * r.range(0.95, 1.05), lv = (0.22 * (1 + Math.cos(((a - 50) * PI) / 180))) / 2;
            const g0 = R(ri, a), g1 = R(ro * 1.06, a), base = [R(ri * 0.8, a + w * 0.75), R(ri * 0.8, a - w * 0.75), R((ri + ro) / 2, a - w)];
            if (lip) {
              const d = Math.max(26, ro * 0.1), c0 = [...R(ro * 0.92, a - w * 0.8), 1], c1 = [...R(ro * 0.92, a + w * 0.8), 1], inner = [R(ro * 0.99 - d, a - w * 0.45), R(ro * 1.05 - d * 1.15, a), R(ro * 0.99 - d, a + w * 0.45)];
              t += V.shape(base.concat([c0], inner, [c1, R((ri + ro) / 2, a + w)]), T.linU(g0[0], g0[1], g1[0], g1[1], [[0, 1], [0.3, 0.55 + lv], [0.62, 0.15 + lv], [0.86, 0.6 + lv]]));
              t += V.shape([c0, R(ro * 0.99, a - w * 0.45), R(ro * 1.04, a - w * 0.12), [...R(ro * 1.08, a), 1], R(ro * 1.04, a + w * 0.12), R(ro * 0.99, a + w * 0.45), c1].concat(inner.reverse()), T.flat(0.02 + lv * 1.2));
            } else {
              t += V.shape(base.concat([R(ro * 0.93, a - w * 0.78), R(ro, a - w * 0.38), R(ro * 1.03, a), R(ro, a + w * 0.38), R(ro * 0.93, a + w * 0.78), R((ri + ro) / 2, a + w)]),
                T.linU(g0[0], g0[1], g1[0], g1[1], [[0, 1], [0.4, 0.6 + lv], [1, 0.06 + lv]]));
            }
          }
        }
        t += A.path(V.sm([R(26, 0), R(24, 60), R(28, 130), R(24, 200), R(27, 270), R(22, 320)], true), T.rad(0.4, 0.35, 0.7, [[0, 0.3], [1, 1]]));
        t += A.thin(V.line([R(12, 200), R(10, 300), R(11, 40), R(4, 130)]), 3);
        return A.svg(t, { sw: 4, defs: T.out() });
      } },
    { id: 'grigi-tulipani', title: 'Tulipani nel vaso', level: 2,
      make() {
        const T = V.tono('tu');
        /* parete e tavolo */
        let t = bgRect(-10, -10, 1020, 790, T.radU(380, 330, 760, [[0, 0], [0.5, 0.14], [1, 0.62]]));
        t += T.ombra(760, 470, 190, 300, 12, 0.5, 0.2);
        t += bgRect(-10, 770, 1020, 250, T.linU(0, 770, 0, 1000, [[0, 0.5], [0.3, 0.2], [1, 0.05]]));
        t += T.ombra(650, 908, 250, 34, 0, 1, 0.5);
        t += A.open('M-10 770L1010 770') + V.line('-20,836 300,828 700,838 1020,826') + V.line('-20,952 300,962 700,950 1020,964') + V.line('-20,984 300,994 700,982 1020,996');
        /* foglie e gambi */
        const lf = T.lin(0, [[0, 0.15], [0.5, 0.45], [1, 0.95]]), st = T.cilV();
        t += blade(T, '482,580 466,470 450,370 438,286', [16, 38, 36, 22, 8], lf) + blade(T, '520,580 540,470 558,370 570,290', [16, 40, 36, 22, 8], lf);
        t += A.path(V.tube('462,578 330,524 150,474', 15), st) + A.path(V.tube('540,578 690,540 850,458', 15), st);
        t += A.path(V.tube('482,578 420,436 302,276', 15), st) + A.path(V.tube('520,578 584,436 706,268', 15), st) + A.path(V.tube('500,578 498,410 500,254', 15), st);
        t += tulip(T, 150, 474, 0.9, -44) + tulip(T, 850, 458, 0.9, 42) + tulip(T, 302, 276, 0.96, -20) + tulip(T, 706, 268, 0.96, 18) + tulip(T, 500, 254, 1, 0);
        t += blade(T, '462,580 384,560 276,600 176,712', [16, 56, 62, 38, 9], lf) + blade(T, '540,580 622,552 742,584 846,694', [16, 56, 60, 36, 9], T.lin(0, [[0, 0.4], [1, 1]]));
        /* vaso panciuto con le fasce */
        const vase = V.sm('410,572! 428,612 380,684 348,780 380,868 420,904! 580,904! 620,868 652,780 620,684 572,612 590,572!', true);
        t += V.vol(vase, T.lin(0, [[0, 0.4], [0.22, 0.02], [0.52, 0.34], [0.84, 1], [1, 0.72]]),
          T.luce(430, 760, 26, 90, 8, 0.9) + V.line('300,640 500,664 700,640') + V.line('300,700 500,728 700,700') + V.line('300,764 500,794 700,764') + V.line('300,832 500,862 700,832'));
        t += A.rect(402, 556, 196, 30, 13, T.cilV());
        /* petali caduti */
        t += T.ombra(228, 884, 54, 16, -8, 1, 0.5) + A.path(V.petal(170, 884, 100, 30, -8, { a: 0.5, tip: 'round', base: 'round' }), T.lin(60, [[0, 0], [1, 0.7]]));
        t += T.ombra(842, 906, 48, 14, 10, 1, 0.5) + A.path(V.petal(790, 892, 92, 27, 12, { a: 0.5, tip: 'round', base: 'round' }), T.lin(60, [[0, 0.05], [1, 0.8]]));
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-gigli', title: 'I gigli del campo', level: 2, ref: 'Matteo 6,28', text: 'Guardate come crescono i gigli del campo: non faticano e non filano.',
      make() {
        const T = V.tono('gi');
        /* cielo, sole, colline, campo */
        let t = bgRect(-10, -10, 1020, 700, T.radU(130, 120, 900, [[0, 0], [0.4, 0.2], [1, 0.6]]));
        t += T.luce(130, 120, 190, 190, 0, 0.9) + A.circle(130, 120, 58, T.flat(0));
        t += A.path(band('-20,600 160,560 360,590 560,548 760,584 1020,556'), T.linU(0, 548, 0, 700, [[0, 0.3], [1, 0.62]]));
        t += A.path(band('-20,668 200,640 430,672 680,636 880,664 1020,644'), T.linU(0, 636, 0, 800, [[0, 0.12], [1, 0.5]]));
        t += A.path(band('-20,770 240,748 520,776 800,750 1020,772'), T.linU(0, 748, 0, 1000, [[0, 0.02], [0.5, 0.25], [1, 0.5]]));
        t += grass(T, 110, 900, 120, 3) + grass(T, 250, 1004, 130, 5) + grass(T, 770, 930, 130, 8) + grass(T, 900, 1006, 120, 12) + grass(T, 660, 1008, 100, 14);
        /* foglie lungo il gambo, boccioli, gambo */
        const lf = (x, y, len, rot, b) => V.leaf(x, y, len, 24, rot, { split: true, veins: 0, bend: b, a: 0.4, extra: T.lin(90, [[0, 0.1], [1, 0.75]]) });
        t += lf(486, 930, 230, 205, -30) + lf(488, 890, 220, -28, 30) + lf(490, 810, 210, 198, -26) + lf(492, 770, 190, -22, 24);
        const bud = (x, y, len, rot) => { const pen = V.pen(x, y, 1, rot); return A.path(V.petal(x, y, len, 27, rot, { a: 0.55, tip: 'round', base: 'round' }), T.lin(60, [[0, 0.05], [1, 0.85]])) + pen.line([[0, 0], [len * 0.5, -9], [len, 0]]) + pen.line([[0, 0], [len * 0.5, 9], [len, 0]]); };
        t += A.path(V.tube('494,690 460,676 424,664', 11), T.cilH()) + A.path(V.tube('498,660 540,676 574,684', 11), T.cilH());
        t += bud(424, 664, 150, 192) + bud(574, 684, 148, 8);
        t += A.path(V.tube('496,560 400,500 300,440', 12), T.cilH()) + A.path(V.tube('500,600 620,520 730,470', 12), T.cilH());
        t += A.path(V.tube('484,1012 492,700 500,420 514,260', [20, 17, 15, 13]), T.cilV());
        /* fiori */
        t += lily(T, 262, 400, 0.92, 12) + lily(T, 762, 436, 0.92, -16) + lily(T, 520, 204, 1.04, 0);
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    { id: 'grigi-foglie', title: 'Foglie arricciate', level: 2,
      make() {
        const T = V.tono('fo');
        let t = bgRect(-10, -10, 1020, 1020, T.linU(0, 0, 1000, 1000, [[0, 0.05], [1, 0.42]]));
        const L = [], sh = (d) => fillOnly(A.tf(d, 18, 22, 1), T.flat(1));
        /* quercia */
        {
          const x = 110, y = 400, len = 440, rot = 22, hw = 132, pen = V.pen(x, y, 1, rot), up = [], dn = [];
          for (let i = 1; i < 18; i++) { const u = i / 18, w = oakW(u, hw, 4); up.push([u * len, -w]); dn.push([u * len, w]); }
          const d = pen.d([[0, 0, 1]].concat(up, [[len, 0]], dn.reverse()), true), a = pen.P(len * 0.5, -hw * 0.8), b = pen.P(len * 0.5, hw * 0.8);
          let v = pen.line([[0, 0], [len * 0.5, 4], [len + 6, 0]]);
          for (const u of [1 / 8, 3 / 8, 5 / 8, 7 / 8]) for (const g of [-1, 1]) v += pen.line([[(u - 0.09) * len, 0], [(u - 0.03) * len, g * oakW(u, hw, 4) * 0.55], [u * len, g * (oakW(u, hw, 4) + 8)]]);
          const c = pen.P(len * 0.74, hw * 0.62);
          L.push([d, dryLeaf(T, d, T.linU(a[0], a[1], b[0], b[1], [[0, 0.12], [0.46, 0.55], [0.5, 0.8], [0.54, 0.1], [1, 0.6]]), v,
            [[V.blob(c[0] + 10, c[1] + 30, 92, 50, 4, 9, 0.08), T.ombra(c[0] - 6, c[1] + 4, 110, 54, rot, 1, 0.5)]]) + A.path(V.tube([pen.P(2, 0), pen.P(-50, 6), pen.P(-92, -4)], [10, 12]), T.cilH())]);
        }
        /* vite */
        {
          const x = 690, y = 330, s = 3.1, rot = 24, q = palmate(T, 'vite', x, y, s, rot, [[0, 70], [51, 65], [-51, 65], [111, 56], [-111, 56]]), pen = V.pen(x, y, 1, rot), c = pen.P(-40 * s, -44 * s);
          L.push([q.d, dryLeaf(T, q.d, T.radU(x, y, 78 * s, [[0, 0.85], [0.35, 0.4], [0.8, 0.04], [1, 0.35]]), q.v,
            [[null, T.ombra(c[0] + 14, c[1] + 12, 86, 66, 0, 0.9, 0.4)]]) + A.path(V.tube([pen.P(0, -9 * s), pen.P(2, 14 * s), pen.P(4, 32 * s), pen.P(-10, 54 * s)], [46, 34, 15, 13, 13], { start: 'round' }), T.cilV())]);
        }
        /* faggio seghettato */
        {
          const x = 70, y = 930, len = 400, hw = 112, rot = -24, pen = V.pen(x, y, 1, rot), w = (u) => hw * Math.pow(Math.sin(PI * Math.pow(u, 0.85)), 0.8), up = [], dn = [];
          for (let i = 1; i < 44; i++) { const u = i / 44, tooth = i % 2 === 0, ww = w(u) + (tooth ? 4 : -2), xx = u * len + (tooth ? 5 : 0); up.push([xx, -ww, tooth ? 1 : 0]); dn.push([xx, ww, tooth ? 1 : 0]); }
          const d = pen.d([[0, 0, 1]].concat(up, [[len, 0, 1]], dn.reverse()), true), a = pen.P(len * 0.5, -hw), b = pen.P(len * 0.5, hw);
          let v = pen.line([[0, 0], [len, 0]]);
          for (let i = 0; i < 5; i++) { const u0 = 0.1 + i * 0.15, u1 = (2 * Math.round((u0 + 0.13) * 22 - 0.5) + 1) / 44; for (const g of [-1, 1]) v += pen.line([[u0 * len, 0], [(u0 + 0.08) * len, g * w(u1) * 0.55], [u1 * len, g * (w(u1) + 2)]]); }
          const c = pen.P(len * 0.93, -6);
          L.push([d, dryLeaf(T, d, T.linU(a[0], a[1], b[0], b[1], [[0, 0.5], [0.46, 0.15], [0.5, 0.75], [0.54, 0.55], [1, 0.08]]), v,
            [[null, T.ombra(c[0] - 60, c[1] + 30, 150, 60, rot, 0.9, 0.3)]]) + A.path(V.tube([pen.P(2, 0), pen.P(-44, 4)], [11, 13]), T.cilH())]);
        }
        /* fico */
        {
          const x = 730, y = 800, s = 2.75, rot = -28, q = palmate(T, 'fico', x, y, s, rot, [[0, 84], [40, 77], [-40, 77], [96, 56], [-96, 56]]), pen = V.pen(x, y, 1, rot), c = pen.P(34 * s, -66 * s);
          L.push([q.d, dryLeaf(T, q.d, T.radU(x, y, 88 * s, [[0, 0.85], [0.35, 0.45], [0.8, 0.06], [1, 0.4]]), q.v,
            [[V.blob(c[0] + 12, c[1] - 18, 58, 48, 11, 9, 0.08), T.ombra(c[0] - 10, c[1] + 18, 72, 56, 0, 1, 0.5)]]) + A.path(V.tube([pen.P(0, -9 * s), pen.P(2, 14 * s), pen.P(4, 30 * s), pen.P(16, 50 * s)], [48, 36, 16, 14, 14], { start: 'round' }), T.cilV())]);
        }
        /* alloro lungo, con la punta girata */
        {
          const x = 70, y = 230, len = 330, rot = -24, pen = V.pen(x, y, 1, rot), d = V.petal(x, y, len, 48, rot, { a: 0.45, bend: 26 }), c = pen.P(len * 0.9, 16);
          L.push([d, dryLeaf(T, d, T.lin(70, [[0, 0.05], [0.5, 0.35], [1, 0.9]]), pen.line([[0, 0], [len * 0.5, 6.5], [len, 26]]),
            [[V.blob(c[0] + 12, c[1] + 2, 50, 40, 13, 8, 0.08), T.ombra(c[0] - 22, c[1] + 6, 56, 44, 0, 1, 0.5)]])]);
        }
        for (const q of L) t += sh(q[0]);
        t += T.ombra(566, 548, 60, 34, 0, 1, 0.5) + T.ombra(520, 938, 62, 34, 0, 1, 0.5);
        t += V.boards(-10, 0, 1010, 1000, { n: 5, pow: 1, seed: 5, joints: false, grain: false }) + A.open('M460 0L460 200M420 200L420 400M940 400L940 600M56 400L56 600') + A.thin(V.line('540,60 650,52 770,62') + V.line('880,650 930,644 990,652') + V.line('840,36 900,42 970,36'), 2.8);
        for (const q of L) t += q[1];
        /* ghiande */
        for (const [x, y, rot] of [[540, 520, 110], [494, 910, 70]]) {
          const k = V.pen(x, y, 1, rot);
          t += k.shape('0,-40 26,-28 34,10 20,48 0,62! -20,48 -34,10 -26,-28', T.palla()) + k.shape('-39,-20 -35,-46 0,-58 35,-46 39,-20 0,-10', T.rad(0.35, 0.3, 0.8, [[0, 0.3], [1, 1]]));
          t += A.thin(k.line('-22,-40 0,-32 22,-40') + k.line('-10,-52 0,-48 10,-52'), 2.8) + A.path(V.tube([k.P(0, -56), k.P(4, -76)], 9), T.flat(0.7));
        }
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-dune', title: 'Dune sotto la luna', level: 1, ref: 'Matteo 2,9', text: 'Nella notte del deserto una luce guida chi è in cammino.',
      make() {
        const T = V.tono('du');
        let t = bgRect(-10, -10, 1020, 700, T.linU(0, 0, 0, 640, [[0, 1], [1, 0.4]]));
        t += T.luce(740, 190, 260, 260, 0, 0.85);
        /* stelle */
        for (const [x, y, R] of [[120, 90, 22], [330, 190, 18], [500, 84, 20], [930, 96, 18], [900, 420, 18]]) t += A.star(x, y, R, R * 0.36, 4, 0).replace('<path ', '<path fill="#ffffff" ');
        /* luna con i suoi mari */
        t += V.vol(V.circ(740, 190, 88), T.rad(0.4, 0.38, 0.75, [[0, 0], [0.7, 0.08], [1, 0.3]]), T.ombra(712, 160, 26, 20, -20, 0.5, 0.3) + T.ombra(768, 196, 30, 22, 10, 0.55, 0.3) + T.ombra(730, 232, 20, 14, 0, 0.5, 0.3) + T.ombra(784, 150, 13, 10, 0, 0.5, 0.3));
        /* dune: ogni cresta divide il fianco in luce dal fianco in ombra */
        t += V.shape('-20,604! 150,566 330,594 520,552 700,588 860,558 1020,584! 1020,1020! -20,1020!', T.linU(0, 552, 0, 700, [[0, 0.45], [1, 0.85]]));
        t += palm(T, 170, 660, 320, 40, true);
        const d2 = V.sm('-20,704! 120,648 300,590 430,644 600,704 800,734 1020,722! 1020,1020! -20,1020!', true);
        t += fillOnly(d2, T.linU(300, 590, 700, 900, [[0, 0.05], [1, 0.5]])) + A.clip(d2, V.shape('300,560! 334,652 304,724 350,812 330,1040! -60,1040! -60,560!', T.linU(300, 600, 0, 900, [[0, 1], [1, 0.6]]))) + A.open(d2);
        const d3 = V.sm('-20,864! 200,824 420,792 600,722 760,652 900,702 1020,742! 1020,1020! -20,1020!', true);
        t += fillOnly(d3, T.linU(760, 652, 1000, 1000, [[0, 0.02], [1, 0.45]])) + A.clip(d3, V.shape('758,624! 600,696 440,774! 520,900 560,1040! 772,1040! 792,902 742,802 782,722', T.linU(760, 660, 480, 1000, [[0, 1], [1, 0.55]]))) + A.open(d3);
        t += V.shape('-20,908! 180,872 400,906 640,934 860,890 1020,906! 1020,1020! -20,1020!', T.linU(0, 872, 0, 1000, [[0, 0.3], [1, 0.8]]));
        t += A.thin(V.line('840,760 900,772 960,766') + V.line('850,812 910,826 980,818') + V.line('500,668 560,690 640,700') + V.line('80,950 200,934 320,956') + V.line('560,968 700,980 840,960'), 3);
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },
    { id: 'grigi-colline', title: 'Colline al tramonto', level: 2, ref: 'Salmo 113,3', text: 'Dal sorgere del sole al suo tramonto sia lodato il nome del Signore.',
      make() {
        const T = V.tono('co');
        let t = bgRect(-10, -10, 1020, 500, T.radU(500, 436, 720, [[0, 0], [0.25, 0.1], [1, 0.75]]));
        /* nuvole basse illuminate da sotto, sole, monti lontani */
        const cl = T.lin(90, [[0, 0.7], [1, 0.02]]);
        t += V.shape('90,150 230,128 400,140 500,160 390,180 220,182', cl) + V.shape('560,94 700,76 860,90 940,110 830,126 680,124', cl) + V.shape('620,236 760,220 900,232 980,250 880,266 730,264', cl) + V.shape('40,288 160,270 300,280 380,298 280,314 140,314', cl) + V.shape('300,56 400,44 500,54 540,68 460,80 360,78', cl);
        t += A.circle(500, 436, 92, T.flat(0));
        t += A.path(band('-20,440 150,418 330,442 500,424 700,444 880,422 1020,440'), T.linU(0, 418, 0, 520, [[0, 0.5], [1, 0.72]]));
        /* colline a campi, dalla più lontana alla più vicina */
        const h2 = band('-20,500 180,470 400,492 620,462 820,488 1020,470'), h3 = band('-20,585 220,560 470,592 700,556 1020,590'), h4 = band('-20,700 260,662 520,700 780,668 1020,704'), h5 = band('-20,840 300,808 600,846 860,812 1020,838');
        const tone = (a, b) => T.lin(90, [[0, a], [1, b]]);
        t += fields(T, h2, tone(0.3, 0.6), ['-60,440 -50,620', '150,440 130,520 110,620', '380,440 390,520 380,620', '600,440 620,520 650,620', '830,440 860,520 900,620', '1060,440 1070,620'], [tone(0.2, 0.45), tone(0.5, 0.78), tone(0.15, 0.42), tone(0.55, 0.82), tone(0.25, 0.5)]);
        t += cyp(T, 250, 478, 70, 1) + cyp(T, 284, 482, 56, 1) + cyp(T, 900, 480, 62, -1);
        t += fields(T, h3, tone(0.2, 0.6), ['-60,530 -40,720', '200,530 170,620 150,720', '470,530 450,620 460,720', '590,530 600,620 640,720', '840,530 880,620 930,720', '1060,530 1070,720'], [tone(0.5, 0.82), tone(0.06, 0.4), tone(0.58, 0.9), tone(0.1, 0.45), tone(0.5, 0.8)],
          A.thin(V.line('320,610 310,640 306,672') + V.line('360,612 352,642 350,674') + V.line('730,600 750,634 780,668') + V.line('680,604 696,638 720,672'), 2.8));
        /* casale e cipressi */
        t += V.shape('596,522! 692,522! 692,580! 596,580!', T.flat(0.8)) + V.shape('692,542! 744,542! 744,580! 692,580!', T.flat(0.62));
        t += V.shape('586,524! 702,524! 678,494! 610,494!', tone(0.1, 0.4)) + V.shape('688,544! 750,544! 738,526! 692,526!', tone(0.15, 0.45));
        t += A.rect(634, 548, 20, 32, 0, T.flat(1)) + A.rect(608, 540, 12, 14, 0, 'fill="#111"') + A.rect(668, 540, 12, 14, 0, 'fill="#111"') + A.rect(712, 554, 12, 12, 0, 'fill="#111"');
        t += cyp(T, 556, 582, 120, 1) + cyp(T, 520, 588, 92, 1) + cyp(T, 776, 574, 110, -1) + cyp(T, 812, 578, 84, -1) + cyp(T, 120, 578, 96, 1) + cyp(T, 84, 584, 70, 1);
        t += fields(T, h4, tone(0.15, 0.6), ['-60,640 -30,880', '230,640 200,760 180,880', '480,640 500,760 540,880', '760,640 800,760 860,880', '1060,640 1080,880'], [tone(0.04, 0.4), tone(0.5, 0.9), tone(0.02, 0.38), tone(0.48, 0.85)],
          A.thin(V.line('300,720 296,756 300,790') + V.line('380,724 384,760 396,794') + V.line('890,716 916,750 950,782'), 2.8));
        t += cyp(T, 330, 690, 150, 1) + cyp(T, 930, 700, 130, -1);
        t += fields(T, h5, tone(0.1, 0.7), ['-60,790 -40,1040', '330,790 300,900 280,1040', '660,790 700,900 760,1040', '1060,790 1080,1040'], [tone(0.55, 1), tone(0.04, 0.45), tone(0.5, 0.95)]);
        /* strada bianca che scende dal casale */
        t += A.path(V.tube('646,584 640,640 596,700 640,790 730,880 720,1016', [10, 16, 26, 44, 74, 120]), T.linU(0, 580, 0, 1000, [[0, 0.1], [1, 0]]));
        /* siepi scure in primo piano */
        const bush = T.rad(0.4, 0.3, 0.8, [[0, 0.45], [1, 1]]);
        t += A.circle(60, 960, 74, bush) + A.circle(170, 992, 62, bush) + A.circle(940, 950, 80, bush) + A.circle(840, 996, 58, bush) + A.circle(470, 1000, 50, bush);
        t += A.thin(V.line('130,220 146,210 160,222 174,210 190,220') + V.line('800,168 814,158 826,170 838,158 852,168'), 3);
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-nuvole', title: 'Nuvole', level: 1, ref: 'Salmo 19,2', text: 'I cieli narrano la gloria di Dio.',
      make() {
        const T = V.tono('nu');
        let t = bgRect(-10, -10, 1020, 1020, T.linU(0, 0, 0, 860, [[0, 0.7], [1, 0.12]]));
        t += T.luce(210, 190, 300, 300, 0, 0.9) + A.circle(210, 190, 70, T.flat(0));
        /* nuvolette lontane */
        const far = T.rad(0.36, 0.3, 0.78, [[0, 0.02], [1, 0.4]]);
        t += V.cloud(640, 150, 230, 62, 31, 4.5, far) + V.cloud(60, 520, 190, 54, 34, 4.5, far) + V.cloud(800, 560, 200, 56, 37, 4.5, far);
        /* cumuli */
        t += cumulus(T, 90, 420, 500, 250, 5, 4.5, 3) + cumulus(T, 520, 400, 470, 210, 12, 4.5, 2) + cumulus(T, 250, 730, 560, 240, 21, 4.5, 3);
        /* colline e alberi in basso */
        t += A.path(band('-20,860 200,832 430,858 680,826 880,850 1020,834'), T.linU(0, 826, 0, 960, [[0, 0.3], [1, 0.7]]));
        const tr = T.rad(0.38, 0.3, 0.8, [[0, 0.35], [1, 1]]);
        t += A.open('M150 880L150 846M720 866L720 832M790 870L790 842', 'stroke-width="6"') + A.circle(150, 826, 34, tr) + A.circle(720, 812, 36, tr) + A.circle(790, 826, 26, tr);
        t += A.path(band('-20,930 260,900 560,934 820,902 1020,922'), T.linU(0, 900, 0, 1000, [[0, 0.05], [1, 0.5]]));
        t += A.thin(V.line('640,300 656,288 670,302 684,288 700,300') + V.line('740,262 752,252 762,264 772,252 784,262') + V.line('60,640 74,630 86,642 98,630 112,640'), 3);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    { id: 'grigi-onde', title: 'Onde del mare', level: 2, ref: 'Salmo 93,4', text: 'Più potente delle onde del mare è il Signore.',
      make() {
        const T = V.tono('on');
        let t = bgRect(-10, -10, 1020, 330, T.linU(0, 0, 0, 320, [[0, 0.55], [1, 0.05]]));
        t += T.luce(850, 120, 190, 190, 0, 0.9) + A.circle(850, 120, 54, T.flat(0));
        t += cumulus(T, 60, 180, 330, 120, 4, 4.2, 2) + V.cloud(470, 110, 210, 60, 9, 4.2, T.rad(0.36, 0.3, 0.78, [[0, 0], [1, 0.45]]));
        /* mare lontano: fasce di onde lunghe con le creste di schiuma */
        const sea = ['-20,312 260,316 520,310 780,316 1020,312', '-20,366 240,358 500,370 760,358 1020,366', '-20,432 220,444 480,428 760,444 1020,430', '-20,512 200,500 420,516 640,500 1020,514'];
        sea.forEach((q, i) => { const y = +q.split(' ')[0].split(',')[1]; t += fillOnly(band(q), T.linU(0, y - 8, 0, y + 60 + i * 16, [[0, 0.12], [0.5, 0.5], [1, 0.8]])); });
        sea.forEach((q) => { t += V.line(q); });
        const cap = T.lin(90, [[0, 0], [1, 0.3]]);
        for (const [x, y, w] of [[120, 352, 120], [330, 346, 100], [520, 356, 150], [880, 350, 100], [60, 424, 130], [300, 420, 150], [900, 424, 110], [130, 492, 170], [900, 494, 110], [420, 488, 120], [660, 346, 90], [700, 492, 110]]) t += V.shape([[x, y, 1], [x + w * 0.25, y - 15], [x + w * 0.5, y - 9], [x + w * 0.75, y - 16], [x + w, y, 1], [x + w * 0.5, y + 7]], cap);
        t += V.shape('150,300! 214,300! 204,316! 160,316!', T.flat(0.8)) + V.shape('180,296! 182,236! 210,294!', T.lin(0, [[0, 0.05], [1, 0.5]]));
        /* la grande onda che si rovescia */
        const body = V.sm('-20,1020! -20,566! 140,504 300,404 450,322 590,284 690,294 770,344 812,414 806,484! 760,444 700,414 650,424 610,474 590,564 610,654 670,734 780,792 900,812 1020,816! 1020,1020!', true);
        t += V.vol(body, T.linU(60, 0, 900, 0, [[0, 0.1], [0.45, 0.3], [0.62, 0.6], [1, 0.4]]),
          T.ombra(680, 560, 150, 190, -14, 1, 0.5) + T.ombra(740, 430, 110, 46, 30, 1, 0.5) + T.luce(330, 470, 240, 70, -34, 0.9) + T.luce(860, 930, 220, 60, 0, 0.7) +
          V.line('100,1040 150,800 250,610 392,446 536,338 650,310') + V.line('320,1040 356,826 426,650 520,494 622,390 720,356') + V.line('560,1040 530,860 512,700 528,570 574,462 650,396 740,384') +
          V.line('800,1040 720,920 630,820 560,700') + V.line('1040,930 900,900 800,880 720,920') + V.line('-40,800 60,640 190,520 330,430'));
        /* schiuma sulla cresta, spruzzi, e il tonfo dove la cresta ricade */
        const fo = T.rad(0.36, 0.3, 0.78, [[0, 0], [0.6, 0.06], [1, 0.45]]);
        t += V.union([V.circ(450, 322, 22), V.circ(486, 300, 30), V.circ(532, 278, 38), V.circ(586, 256, 46), V.circ(646, 250, 50), V.circ(704, 268, 46)], 4.2, fo);
        t += V.union([V.circ(752, 306, 44), V.circ(790, 356, 40), V.circ(812, 410, 36), V.circ(816, 460, 32), V.circ(802, 504, 27)], 4.2, fo);
        t += V.union([V.circ(770, 620, 34), V.circ(820, 596, 44), V.circ(880, 606, 40), V.circ(930, 628, 32), V.circ(850, 640, 36)], 4.2, fo);
        for (const [x, y, r] of [[610, 176, 15], [680, 170, 12], [752, 214, 16], [826, 284, 13], [868, 368, 15], [866, 470, 12], [836, 540, 13], [946, 560, 14], [720, 580, 12], [556, 190, 13], [900, 300, 12]]) t += A.circle(x, y, r, fo);
        /* schiuma ai piedi dell'onda */
        const fb = T.rad(0.4, 0.3, 0.8, [[0, 0], [1, 0.35]]);
        t += A.path(V.blob(760, 850, 96, 26, 3, 10, 0.16), fb) + A.path(V.blob(930, 880, 70, 22, 7, 9, 0.16), fb) + A.path(V.blob(890, 960, 100, 26, 11, 10, 0.16), fb) + A.path(V.blob(680, 950, 70, 22, 14, 9, 0.16), fb) + A.path(V.blob(600, 880, 56, 18, 17, 9, 0.16), fb) + A.path(V.blob(960, 760, 60, 18, 19, 9, 0.16), fb);
        t += A.thin(V.line('180,90 196,78 210,92 224,78 240,90') + V.line('330,250 344,240 356,252 368,240 382,250'), 3);
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-montagne', title: 'Alzo gli occhi verso i monti', level: 2, ref: 'Salmo 121,1', text: 'Alzo gli occhi verso i monti: da dove mi verrà l’aiuto?',
      make() {
        const T = V.tono('mo');
        let t = bgRect(-10, -10, 1020, 700, T.radU(150, 110, 900, [[0, 0], [0.3, 0.15], [1, 0.6]]));
        t += T.luce(150, 110, 200, 200, 0, 0.9) + A.circle(150, 110, 56, T.flat(0));
        t += V.cloud(620, 120, 250, 70, 14, 4.2, T.rad(0.36, 0.3, 0.78, [[0, 0], [1, 0.45]])) + V.cloud(330, 70, 170, 46, 19, 4.2, T.rad(0.36, 0.3, 0.78, [[0, 0], [1, 0.4]]));
        /* tre cime */
        t += peak(T, [[600, 600], [650, 506], [700, 424], [742, 334], [800, 232], [852, 300], [902, 382], [962, 452], [1030, 520], [1030, 600]], [[800, 232], [786, 336], [826, 430], [798, 600]],
          [[690, 392], [726, 372], [752, 392], [786, 336]], [[786, 336], [822, 354], [846, 330], [884, 376], [940, 366]], [[[826, 430], [962, 452]], [[826, 430], [650, 506]]], 0.9);
        t += peak(T, [[-30, 600], [40, 474], [100, 402], [150, 332], [220, 262], [272, 330], [330, 420], [382, 502], [440, 600]], [[220, 262], [206, 360], [242, 446], [216, 600]],
          [[84, 430], [146, 376], [176, 398], [206, 360]], [[206, 360], [242, 378], [266, 352], [300, 394], [350, 384]], [[[242, 446], [382, 502]], [[242, 446], [40, 474]]], 0.9);
        t += peak(T, [[230, 600], [300, 504], [352, 454], [400, 374], [436, 332], [470, 252], [520, 150], [556, 216], [600, 264], [640, 342], [700, 402], [752, 490], [820, 600]], [[520, 150], [502, 302], [546, 392], [512, 484], [540, 600]],
          [[380, 356], [430, 332], [452, 354], [476, 320], [502, 302]], [[502, 302], [538, 318], [560, 294], [594, 336], [618, 310], [676, 352]], [[[546, 392], [700, 402]], [[512, 484], [752, 490]], [[546, 392], [400, 374]], [[512, 484], [300, 504]]], 1);
        /* boschi ai piedi dei monti */
        t += A.path(band('-20,590 120,566 260,592 400,570 560,596 720,568 880,594 1020,572'), T.linU(0, 566, 0, 700, [[0, 0.55], [1, 0.9]]));
        for (const [x, y, h] of [[210, 646, 84], [290, 650, 70], [370, 644, 92], [640, 648, 78], [720, 644, 96], [800, 650, 72]]) t += A.path(V.petal(x, y, h, h * 0.22, -90, { a: 0.3, base: 'round' }), T.lin(0, [[0, 0.4], [1, 1]]));
        t += A.path(band('-20,662 200,640 420,668 640,642 860,666 1020,648'), T.linU(0, 640, 0, 720, [[0, 0.35], [1, 0.8]]));
        /* lago: fasce d'acqua con il riflesso */
        const lake = ['-20,712 1020,712', '-20,760 260,766 520,756 800,766 1020,760', '-20,820 240,812 520,826 800,812 1020,822', '-20,892 260,902 540,888 820,902 1020,892'];
        lake.forEach((q, i) => { const y = +q.split(' ')[0].split(',')[1]; t += fillOnly(band(q), T.linU(0, y, 0, y + 50 + i * 14, [[0, 0.1], [0.5, 0.42], [1, 0.7]])); });
        t += T.luce(520, 800, 150, 110, 0, 0.8);
        lake.forEach((q) => { t += V.line(q); });
        /* riva con sassi e due abeti in primo piano */
        t += V.shape('-20,930! 120,900 260,922 360,960 420,1020! -20,1020!', T.lin(90, [[0, 0.15], [1, 0.6]])) + V.shape('1020,900! 900,884 780,912 700,964 660,1020! 1020,1020!', T.lin(90, [[0, 0.15], [1, 0.6]]));
        t += A.path(V.blob(300, 968, 52, 32, 3, 9, 0.1), T.palla()) + A.path(V.blob(390, 1000, 40, 26, 5, 9, 0.1), T.palla()) + A.path(V.blob(740, 986, 50, 30, 8, 9, 0.1), T.palla());
        t += pine(T, 110, 960, 420, 5) + pine(T, 900, 950, 360, 4);
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },
    { id: 'grigi-barca', title: 'La barca sul lago calmo', level: 2, ref: 'Marco 4,39', text: 'Il vento cessò e ci fu una grande bonaccia.',
      make() {
        const T = V.tono('ba');
        let t = bgRect(-10, -10, 1020, 500, T.radU(820, 130, 900, [[0, 0], [0.3, 0.14], [1, 0.62]]));
        t += T.luce(820, 130, 180, 180, 0, 0.9) + A.circle(820, 130, 52, T.flat(0));
        t += cumulus(T, 70, 170, 300, 104, 6, 4.2, 2) + V.cloud(560, 250, 200, 52, 15, 4.2, T.rad(0.36, 0.3, 0.78, [[0, 0], [1, 0.42]]));
        /* riva lontana */
        t += A.path(band('-20,420 140,386 300,410 470,380 640,412 820,384 1020,408', 480), T.linU(0, 380, 0, 480, [[0, 0.45], [1, 0.72]]));
        t += A.path(band('-20,452 200,436 420,456 660,438 860,456 1020,442', 480), T.linU(0, 436, 0, 480, [[0, 0.28], [1, 0.6]]));
        /* lago: fasce d'acqua, ombra e riflesso sotto la barca */
        const lake = ['-20,474 1020,474', '-20,540 250,546 520,538 800,546 1020,540', '-20,640 240,632 520,644 800,632 1020,640', '-20,760 260,770 540,756 820,770 1020,760', '-20,880 240,870 540,884 820,870 1020,880'];
        lake.forEach((q, i) => { const y = +q.split(' ')[0].split(',')[1]; t += fillOnly(band(q), T.linU(0, y, 0, y + 64 + i * 16, [[0, 0.06], [0.5, 0.36], [1, 0.62]])); });
        t += T.ombra(520, 716, 350, 46, 0, 1, 0.6) + T.luce(820, 600, 120, 100, 0, 0.75);
        lake.forEach((q) => { t += V.line(q); });
        t += A.thin(V.line('250,800 330,792 410,802') + V.line('560,812 650,804 740,814') + V.line('120,700 190,694 250,702') + V.line('800,712 870,706 940,714') + V.line('380,930 470,922 560,934'), 3);
        /* barchette lontane */
        for (const [x, y, k] of [[120, 500, 1], [930, 506, 0.8]]) t += V.shape([[x - 34 * k, y - 8 * k, 1], [x + 34 * k, y - 8 * k, 1], [x + 24 * k, y + 8 * k, 1], [x - 24 * k, y + 8 * k, 1]], T.flat(0.8)) + V.shape([[x - 4 * k, y - 12 * k, 1], [x - 2 * k, y - 78 * k, 1], [x + 30 * k, y - 14 * k, 1]], T.lin(0, [[0, 0.05], [1, 0.5]]));
        /* sartie, albero */
        t += A.open('M500 122L866 512M500 122L182 548') + A.path(V.tube('500,640 500,104', [18, 13], { end: 'round' }), T.cilV());
        /* vela quadra, appena gonfia */
        const sail = V.sm('310,206! 500,196 690,194! 716,340 700,500! 500,530 320,500! 298,350', true);
        t += V.vol(sail, T.lin(0, [[0, 0.32], [0.25, 0.02], [0.6, 0.3], [1, 0.9]]), T.ombra(404, 360, 22, 150, 2, 0.8, 0.3) + T.ombra(596, 360, 22, 150, -2, 0.9, 0.3) + T.ombra(500, 212, 200, 26, 0, 0.9, 0.3) +
          V.line('404,180 398,350 410,540') + V.line('500,180 500,350 500,550') + V.line('596,180 604,350 592,540'));
        t += A.path(V.tube('286,212 500,198 714,190', 15, { start: 'round', end: 'round' }), T.cilH());
        /* interno della barca e banchi */
        const inner = V.sm('180,548! 300,566 480,576 680,562 866,512! 680,596 480,612 300,596', true);
        t += V.vol(inner, T.lin(90, [[0, 1], [1, 0.6]]), V.shape('318,560! 354,562! 350,606! 314,604!', T.flat(0.35)) + V.shape('482,566! 520,566! 520,618! 482,618!', T.flat(0.35)) + V.shape('650,556! 686,552! 692,600! 656,604!', T.flat(0.35)));
        /* remo appoggiato */
        t += A.path(V.petal(262, 780, 120, 17, 131.5, { a: 0.6, tip: 'round', b0: 0.4 }), T.lin(0, [[0, 0.1], [1, 0.7]])) + A.open('M430 590L262 780', 'stroke-width="8"');
        /* scafo: fasciame, bordo, timone */
        const hull = V.sm('180,548! 300,596 480,612 680,596 866,512! 852,600 806,680! 640,694 460,688 300,694 234,680! 204,628', true);
        t += V.vol(hull, T.linU(0, 548, 0, 720, [[0, 0.08], [0.4, 0.42], [0.8, 0.95], [1, 0.7]]), T.luce(700, 600, 150, 40, -12, 0.6) +
          V.line('170,566 300,614 480,630 680,614 880,530') + V.line('170,600 300,640 480,654 690,640 880,566') + V.line('180,640 310,664 480,674 690,664 880,606'));
        /* canne in primo piano */
        const rd = T.lin(0, [[0, 0.1], [1, 0.85]]);
        for (const [x, y, L, a, b] of [[60, 1010, 250, -96, 20], [110, 1010, 210, -78, 24], [30, 1010, 190, -112, -20], [930, 1010, 230, -84, -22], [972, 1010, 200, -100, 18], [890, 1010, 170, -66, 20]]) t += A.path(V.petal(x, y, L, 17, a, { a: 0.4, bend: b }), rd);
        t += A.thin(V.line('300,150 314,140 326,152 338,140 352,150') + V.line('400,96 412,86 422,98 432,86 444,96'), 3);
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-colomba', title: 'La colomba sul ramo d’ulivo', level: 2, ref: 'Matteo 3,16', text: 'Lo Spirito scese come una colomba.',
      make() {
        const T = V.tono('cb');
        let t = bgRect(-10, -10, 1020, 1020, T.radU(160, 130, 1100, [[0, 0], [0.35, 0.16], [1, 0.62]]));
        t += T.luce(150, 130, 190, 190, 0, 0.9) + A.circle(150, 130, 54, T.flat(0));
        t += V.cloud(700, 150, 240, 66, 8, 4.2, T.rad(0.36, 0.3, 0.78, [[0, 0], [1, 0.42]]));
        t += A.path(band('-20,880 200,850 440,884 700,846 1020,876'), T.linU(0, 846, 0, 960, [[0, 0.3], [1, 0.62]])) + A.path(band('-20,946 260,922 560,950 820,924 1020,944'), T.linU(0, 922, 0, 1000, [[0, 0.1], [1, 0.45]]));
        /* rametti con foglie e olive */
        const lfA = T.lin(60, [[0, 0.02], [1, 0.55]]), lfB = T.lin(60, [[0, 0.4], [1, 1]]);
        const leaf = (x, y, len, rot, f) => A.path(V.petal(x, y, len, 17, rot, { a: 0.5 }), f);
        t += V.line('700,704 800,640 900,560 960,470') + V.line('220,744 150,810 96,900') + V.line('420,730 380,800 372,860');
        t += leaf(760, 668, 120, -86, lfA) + leaf(790, 648, 124, 14, lfB) + leaf(850, 602, 120, -100, lfB) + leaf(872, 584, 120, 4, lfA) + leaf(924, 524, 112, -118, lfA) + leaf(942, 498, 104, -8, lfB);
        t += leaf(196, 768, 116, 152, lfA) + leaf(172, 790, 112, 62, lfB) + leaf(134, 834, 108, 176, lfB) + leaf(116, 866, 100, 66, lfA);
        t += leaf(404, 760, 104, 28, lfB) + leaf(384, 794, 100, 158, lfA);
        t += A.path(V.tube('-20,762 250,742 560,718 820,692 1020,702', [48, 42, 36, 30, 26]), T.cilH());
        t += A.thin(V.line('60,756 130,752 190,746') + V.line('600,712 680,706 740,698') + V.line('860,694 920,694 970,698'), 2.8);
        for (const [x, y, a] of [[836, 690, -20], [716, 760, 10], [290, 800, 30], [470, 800, -10]]) t += A.open(`M${x} ${y - 30}L${x} ${y - 16}`) + V.vol(V.ell(x, y, 25, 31), T.palla(), T.luce(x - 8, y - 10, 9, 12, a, 0.9));
        /* coda, zampe, corpo */
        const fe = T.lin(150, [[0, 0.9], [0.45, 0.36], [1, 0.03]]);
        t += V.feathers('372,566 356,604 350,640', '138,640 150,700 210,744', 4, { a: 0.7, hw: 0.7, rachis: false, extra: fe });
        const foot = T.lin(90, [[0, 0.5], [1, 0.9]]);
        t += V.shape('500,640! 496,702 472,716 478,732 520,724 548,732 556,716 528,702 526,640!', foot) + V.shape('566,636! 562,696 542,708 548,724 584,716 610,724 616,708 592,696 590,636!', foot);
        const body = V.sm('640,205 692,232 708,262 700,300 692,336 716,420 704,520 640,612 540,660 430,650 340,628 300,566 400,446 500,352 575,272 592,226', true);
        t += V.vol(body, T.rad(0.6, 0.22, 0.9, [[0, 0], [0.42, 0.12], [0.75, 0.55], [1, 1]]), T.ombra(560, 640, 190, 50, -8, 1, 0.4) + T.luce(650, 250, 40, 34, 0, 0.8));
        t += A.thin(V.line('676,372 690,390 706,392') + V.line('664,440 680,460 698,462') + V.line('640,520 656,540 676,540') + V.line('596,580 612,598 632,596'), 3);
        /* ala chiusa: remiganti, copritrici, spalla */
        t += V.feathers('368,500 420,592', '250,590 222,656', 3, { a: 0.6, hw: 0.72, rachis: false, extra: fe });
        t += V.feathers('462,432 528,548', '300,556 340,628', 4, { a: 0.6, hw: 0.72, rachis: false, extra: fe });
        t += V.feathers('534,394 596,500', '402,474 462,580', 5, { a: 0.6, hw: 0.72, rachis: false, extra: fe });
        t += V.feathers('586,372 640,466', '488,420 552,532', 5, { a: 0.6, hw: 0.72, rachis: false, extra: fe });
        t += V.shape('606,322 540,352 462,404 382,470 312,536 350,592 426,534 506,468 572,440 624,476 660,470 676,420 660,356', T.lin(150, [[0, 0.02], [1, 0.62]]));
        t += A.thin(V.line('560,392 566,412 584,416') + V.line('500,430 506,452 526,456') + V.line('440,480 446,502 466,506') + V.line('384,526 390,548 410,552') + V.line('600,372 612,392 632,392'), 3);
        /* becco, occhio */
        t += V.shape('704,254! 736,266 756,284! 730,288 702,290!', T.lin(90, [[0, 0.3], [1, 0.9]])) + A.thin(V.line('708,274 728,276 744,281'), 2.8);
        t += A.dot(662, 262, 8.5);
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-agnello', title: 'L’agnello', level: 2, ref: 'Giovanni 1,29', text: 'Ecco l’agnello di Dio.',
      make() {
        const T = V.tono('ag'), r = A.rng(23);
        let t = bgRect(-10, -10, 1020, 760, T.radU(140, 120, 1000, [[0, 0], [0.35, 0.16], [1, 0.6]]));
        t += T.luce(140, 120, 190, 190, 0, 0.9) + A.circle(140, 120, 54, T.flat(0));
        t += cumulus(T, 600, 190, 330, 110, 9, 4.2, 2);
        t += A.path(band('-20,640 180,600 400,632 640,596 860,628 1020,606'), T.linU(0, 596, 0, 760, [[0, 0.3], [1, 0.6]]));
        t += fillOnly(band('-20,742 240,722 520,746 800,720 1020,740'), T.linU(0, 720, 0, 1000, [[0, 0.04], [0.5, 0.2], [1, 0.45]]));
        t += T.ombra(590, 804, 330, 34, 0, 1, 0.5) + V.line('-20,742 240,722 520,746 800,720 1020,740');
        t += grass(T, 90, 860, 110, 3) + grass(T, 240, 990, 120, 6) + grass(T, 900, 880, 110, 9) + grass(T, 960, 1004, 100, 11);
        /* zampe: prima le lontane, più scure */
        const leg = (pts, w, fill) => A.path(V.tube(pts, w, { end: 'flat' }), fill), far = T.lin(0, [[0, 0.42], [0.5, 0.7], [1, 1]]), near = T.lin(0, [[0, 0.1], [0.4, 0], [1, 0.75]]), hoof = T.flat(1);
        t += leg('408,560 398,660 404,740 398,776', [40, 27, 23, 25], far) + V.shape('384,772! 412,772! 416,796! 380,796!', hoof);
        t += leg('748,540 764,640 748,720 758,776', [58, 38, 25, 25], far) + V.shape('744,772! 772,772! 776,796! 740,796!', hoof);
        t += leg('456,560 448,660 454,740 448,780', [46, 31, 25, 27], near) + V.shape('432,776! 464,776! 468,802! 428,802!', hoof);
        t += leg('700,540 720,624 698,700 712,760 708,780', [74, 48, 30, 25, 27], near) + V.shape('692,776! 724,776! 728,802! 688,802!', hoof);
        /* orecchio lontano, muso */
        t += A.path(V.petal(322, 272, 70, 17, -152, { a: 0.5 }), T.flat(0.8));
        const head = V.sm('332,258 286,268 252,296 222,340 204,372 196,398 208,418 234,424 278,418 320,404 352,360 358,300', true);
        t += V.vol(head, T.rad(0.3, 0.3, 0.85, [[0, 0], [0.5, 0.18], [1, 0.85]]), T.ombra(300, 420, 80, 26, -8, 0.9, 0.4));
        t += A.dot(268, 318, 8.5) + A.thin(V.line('254,304 268,298 284,304') + V.line('200,388 208,396 218,390') + V.line('208,414 222,412 236,404'), 3);
        /* vello: ricci tondi, dal basso verso l'alto così ogni riccio mostra la sua cima in luce */
        const E = [[570, 470, 216, 126], [408, 436, 92, 112], [742, 452, 82, 112], [356, 386, 62, 84], [800, 470, 30, 70]];
        const inFleece = (x, y) => E.some((e) => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < 0.86);
        const curls = [];
        for (let j = 0, y = 600; y > 290; y -= 43, j++) for (let x = 290 + (j % 2 ? 26 : 0); x < 850; x += 52) if (inFleece(x, y)) curls.push([x + r.range(-6, 6), y + r.range(-5, 5), r.range(33, 39)]);
        curls.push([318, 258, 24], [348, 246, 26], [372, 268, 24]);
        for (const [x, y, rad] of curls) { const lv = Math.max(0, Math.min(3, Math.round(((y - 300) / 300) * 3))); t += A.circle(x, y, rad, T.rad(0.38, 0.3, 0.8, [[0, 0], [0.5, 0.06 + lv * 0.1], [1, 0.45 + lv * 0.18]])); }
        /* orecchio vicino */
        t += A.path(V.petal(336, 296, 88, 21, 14, { a: 0.5, bend: 14 }), T.lin(90, [[0, 0.1], [1, 0.7]]));
        return A.svg(t, { sw: 4.2, defs: T.out() });
      } },

    { id: 'grigi-pesce', title: 'Il pesce del lago', level: 3, ref: 'Giovanni 21,6', text: 'Gettate la rete dalla parte destra della barca e troverete.',
      make() {
        const T = V.tono('pe');
        let t = bgRect(-10, -10, 1020, 1020, T.linU(0, 0, 0, 1000, [[0, 0.08], [0.7, 0.5], [1, 0.75]]));
        t += T.luce(300, 60, 90, 420, 24, 0.5) + T.luce(620, 40, 70, 380, 20, 0.45) + T.luce(860, 80, 60, 340, 18, 0.4);
        /* fondo: sabbia, sassi, alghe */
        t += A.path(band('-20,884 220,860 480,890 760,862 1020,884'), T.linU(0, 860, 0, 1000, [[0, 0.1], [1, 0.5]]));
        const weed = (pts, w, f) => A.path(V.tube(pts, w, { end: 'round' }), f);
        const wa = T.lin(0, [[0, 0.15], [1, 0.8]]), wb = T.lin(0, [[0, 0.5], [1, 1]]);
        t += weed('70,900 40,780 86,660 50,540 80,450', [34, 30, 26, 18, 8], wa) + weed('150,910 170,800 130,700 160,620', [30, 26, 20, 8], wb) + weed('930,900 960,780 910,660 950,560 920,470', [34, 30, 26, 18, 8], wb) + weed('850,910 830,810 870,720 846,640', [30, 26, 20, 8], wa) + weed('510,910 530,830 500,770', [26, 22, 8], wa);
        for (const [x, y, rx, ry, sd] of [[250, 920, 60, 34, 3], [360, 950, 48, 28, 5], [600, 930, 64, 36, 8], [720, 960, 50, 28, 11], [460, 985, 54, 26, 13], [120, 975, 62, 30, 15], [900, 965, 66, 32, 17]]) t += A.path(V.blob(x, y, rx, ry, sd, 9, 0.1), T.palla());
        for (const [x, y, rad] of [[930, 300, 22], [900, 210, 16], [944, 130, 24], [120, 250, 20], [90, 150, 15], [160, 80, 22]]) t += V.vol(V.circ(x, y, rad), T.rad(0.5, 0.5, 0.5, [[0, 0], [0.7, 0.05], [1, 0.5]]), '');
        /* pinne dietro al corpo */
        const fn = T.lin(90, [[0, 0.05], [1, 0.75]]), fnD = T.lin(90, [[0, 0.8], [1, 0.1]]);
        const dB = [], dT = [];
        for (let i = 0; i <= 11; i++) { const u = i / 11, x = 700 - u * 380; dB.push([x, 330 + Math.abs(u - 0.42) * 46]); dT.push([x - 34 - u * 22, 226 + Math.abs(u - 0.5) * 60 + (i === 0 ? 40 : 0) + (i === 11 ? 50 : 0)]); }
        t += fin(T, dB, dT, fn);
        t += fin(T, [[232, 440], [226, 452], [222, 464], [222, 476], [226, 488], [232, 500]].map((q) => [q[0] + 6, q[1]]), [[84, 322], [96, 396], [124, 450], [124, 490], [96, 544], [84, 618]], T.lin(0, [[0, 0.1], [1, 0.8]]));
        t += fin(T, [[440, 606], [410, 600], [380, 590], [350, 576], [326, 562]], [[452, 706], [404, 716], [362, 690], [328, 650], [306, 606]], fnD);
        t += fin(T, [[630, 628], [606, 632], [584, 634], [566, 634]], [[640, 730], [596, 744], [560, 724], [544, 684]], fnD);
        /* corpo e squame */
        const bp = '884,476 850,420 800,372 700,326 560,304 420,322 310,372 240,416 212,440 212,500 240,524 320,572 440,624 580,648 700,632 800,588 860,534 884,500', body = V.sm(bp, true);
        t += fillOnly(body, T.linU(0, 304, 0, 648, [[0, 0.55], [0.3, 0.05], [0.7, 0.4], [1, 0.9]]));
        const zone = V.sample('716,336 700,400 690,470 700,550 728,612 580,640 440,616 320,564 244,518 222,470 244,424 310,380 420,330 560,312', true, 8), R = 23.5, a = R * 0.95, b = R * 1.86;
        let sc = '', c = 0;
        for (let x = 200; x < 740; x += a, c++) for (let y = 280 - (c % 2 ? b / 2 : 0); y < 670; y += b) {
          if (!inside(zone, x, y) || edgeDist(zone, x, y) < R + 3) continue;
          { const dx = x - 622, dy = y - 548, ca = Math.cos((158 * PI) / 180), sa = Math.sin((158 * PI) / 180), u = (dx * ca + dy * sa) / (82 + R), v = (-dx * sa + dy * ca) / (44 + R); if (u * u + v * v < 1) continue; }
          const lv = Math.max(0, Math.min(4, Math.round((Math.abs(y - 420) / 190) * 4)));
          sc += A.circle(x, y, R, T.rad(0.3, 0.38, 0.85, [[0, lv * 0.08], [0.6, 0.12 + lv * 0.13], [1, 0.5 + lv * 0.12]]));
        }
        t += sc;
        /* testa, opercolo, occhio, bocca */
        const hd = V.sm('884,476! 850,420 800,372 716,332! 700,400 690,470 700,550 730,616! 800,588 860,534 884,500!', true);
        t += V.vol(hd, T.rad(0.45, 0.25, 0.9, [[0, 0], [0.5, 0.25], [1, 0.95]]), T.ombra(712, 480, 30, 150, 4, 0.9, 0.3));
        t += A.open(body) + A.thin(V.line('752,372 738,440 744,520 768,574'), 3);
        t += A.circle(806, 440, 27, T.flat(0.05)) + A.dot(806, 440, 13) + V.line('884,488 860,492 844,500') + A.thin(V.line('856,452 862,458'), 3);
        /* pinna pettorale sopra al corpo */
        t += A.path(V.petal(692, 520, 150, 40, 158, { a: 0.6, tip: 'round', b0: 0.4 }), T.lin(0, [[0, 0.75], [1, 0.1]]));
        t += A.thin(V.line('676,526 620,548 574,566') + V.line('672,506 610,514 566,534') + V.line('680,544 634,574 596,592'), 2.8);
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    { id: 'grigi-cesto', title: 'Il cesto dei pani', level: 3, ref: 'Matteo 14,20', text: 'Tutti mangiarono e furono saziati; e portarono via dodici ceste piene.',
      make() {
        const T = V.tono('ce');
        /* parete, tavolo */
        let t = bgRect(-10, -10, 1020, 760, T.radU(300, 260, 900, [[0, 0], [0.4, 0.16], [1, 0.6]]));
        t += T.ombra(760, 420, 240, 330, 10, 0.5, 0.2);
        t += bgRect(-10, 740, 1020, 280, T.linU(0, 740, 0, 1000, [[0, 0.5], [0.3, 0.22], [1, 0.06]]));
        t += T.ombra(640, 902, 340, 46, 0, 1, 0.5) + T.ombra(250, 962, 150, 22, -6, 1, 0.4);
        t += A.open('M-10 740L1010 740') + V.boards(-10, 740, 1010, 1010, { n: 3, pow: 1.3, seed: 9 });
        /* spighe sul tavolo */
        const gr = T.lin(60, [[0, 0.02], [1, 0.7]]);
        t += A.open('M-20 984L70 972') + V.spiga(70, 972, 236, -6, { awn: 0, extra: gr }) + A.open('M1020 968L960 962') + V.spiga(960, 962, 220, 186, { awn: 0, extra: gr });
        const P = (j, th) => { const f = j / 9, rx = 320 - 85 * f, ry = 62 - 18 * f, q = (th * PI) / 180; return [500 + rx * Math.sin(q), 500 + 350 * f + ry * Math.cos(q)]; };
        /* manico */
        const hp = '186,486 204,300 330,152 500,106 670,152 796,300 814,486', hd = V.tube(hp, 36);
        let tw = '';
        V.sample(hp, false, 40).slice(1, -1).forEach(([x, y, q]) => { const nx = Math.sin(q), ny = -Math.cos(q), tx = Math.cos(q), ty = Math.sin(q); tw += A.open(`M${n(x + nx * 24 - tx * 12)} ${n(y + ny * 24 - ty * 12)}L${n(x - nx * 24 + tx * 12)} ${n(y - ny * 24 + ty * 12)}`); });
        t += V.vol(hd, T.linU(180, 0, 820, 0, [[0, 0.3], [0.2, 0.02], [0.6, 0.4], [1, 1]]), tw);
        /* bordo dietro, interno, pani */
        const back = [], front = [];
        for (let th = -90; th <= 90; th += 15) { const q = (th * PI) / 180; back.push([500 + 326 * Math.sin(q), 496 - 64 * Math.cos(q)]); front.push([500 + 326 * Math.sin(q), 496 + 64 * Math.cos(q)]); }
        t += A.path(V.tube(back, 26), T.lin(90, [[0, 0.2], [1, 0.8]])) + A.ellipse(500, 496, 312, 56, 0, T.lin(90, [[0, 1], [1, 0.6]]));
        const loaf = (x, y, rx, ry, sd, k) => { const d = V.blob(x, y, rx, ry, sd, 12, 0.04); return V.vol(d, T.rad(0.38, 0.28, 0.85, [[0, 0], [0.5, 0.2 * k], [1, k]]), V.line([[x - rx * 1.1, y - ry * 0.1], [x, y - ry * 0.36], [x + rx * 1.1, y - ry * 0.1]]) + V.line([[x - rx * 0.1, y - ry * 1.1], [x + rx * 0.06, y], [x - rx * 0.1, y + ry * 1.1]])); };
        t += loaf(506, 400, 112, 72, 4, 1) + loaf(392, 446, 122, 80, 7, 0.9) + loaf(618, 450, 126, 82, 11, 1);
        /* intreccio: mattoncini sfalsati che girano attorno al cesto */
        for (let j = 0; j < 9; j++) {
          const odd = j % 2, cuts = [-90];
          for (let th = odd ? -60 : -66; th <= (odd ? 60 : 66); th += 12) cuts.push(th);
          cuts.push(90);
          for (let i = 0; i + 1 < cuts.length; i++) {
            const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, lv = Math.max(0, Math.min(5, Math.round(((Math.sin((m * PI) / 180) + 1) / 2) * 5))), sh = j === 0 ? 0.25 : 0;
            t += V.shape([[...P(j, a), 1], P(j, m), [...P(j, b), 1], [...P(j + 1, b), 1], P(j + 1, m), [...P(j + 1, a), 1]], T.lin(90, [[0, 0.12 + lv * 0.07 + sh], [0.35, 0.02 + lv * 0.06 + sh], [1, 0.5 + lv * 0.1 + sh * 0.5]]));
          }
        }
        /* bordo davanti, ritorto */
        const fd = V.tube(front, 36);
        let ft = '';
        V.sample(front, false, 36).slice(1, -1).forEach(([x, y, q]) => { const nx = Math.sin(q), ny = -Math.cos(q), tx = Math.cos(q), ty = Math.sin(q); ft += A.open(`M${n(x + nx * 24 + tx * 12)} ${n(y + ny * 24 + ty * 12)}L${n(x - nx * 24 - tx * 12)} ${n(y - ny * 24 - ty * 12)}`); });
        t += V.vol(fd, T.lin(90, [[0, 0.3], [0.3, 0.02], [1, 0.9]]), ft);
        /* tovagliolo che pende dal bordo */
        const cloth = V.sm('214,474 300,462 384,470 440,492! 410,566 376,646 340,716! 302,664 262,604 230,544', true);
        t += V.vol(cloth, T.lin(0, [[0, 0.3], [0.3, 0], [0.7, 0.3], [1, 0.85]]), T.ombra(318, 590, 18, 110, 8, 0.8, 0.3) + T.ombra(386, 560, 14, 80, 16, 0.8, 0.3) + V.line('300,440 312,560 338,740') + V.line('380,440 376,540 366,680'));
        return A.svg(t, { sw: 4, defs: T.out() });
      } }
  ]);
})();

/* ================= Casa, pietra, fede ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero, PI = Math.PI;
  const NS = ' stroke="none"';
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const poly = (pts) => 'M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
  const q5 = (v) => Math.round(Math.max(0, Math.min(1, v)) * 20) / 20;
  /* punto dentro un quadrilatero [alto-sx, alto-dx, basso-dx, basso-sx]: u da sinistra a destra, v dall'alto in basso */
  const inQ = (q, u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v);
  /* pietra con il suo tono: un po' più chiara in alto, un po' più scura in basso */
  const stone = (T, v) => { v = q5(v); return T.lin(80, [[0, Math.max(0, v - 0.1)], [1, Math.min(1, v + 0.12)]]); };
  /* muro a blocchi dentro un quadrilatero: ogni pietra è una zona. tone(u, v) dà il tono di base (0–1) */
  function blocks(T, q, rows, cols, tone, o) {
    o = o || {};
    const r = A.rng(o.seed || 5), pw = o.pw || 1, U = (u) => Math.pow(u, pw), vr = o.vary == null ? 0.08 : o.vary;
    let t = '';
    for (let i = 0; i < rows; i++) {
      const v0 = i / rows, v1 = (i + 1) / rows, off = (i + (o.shift || 0)) % 2 ? 0.5 : 0, cuts = [0];
      for (let j = 1; j < cols + (off ? 1 : 0); j++) cuts.push(Math.min(1, Math.max(0, (j - off + (o.jit ? r.range(-o.jit, o.jit) : 0)) / cols)));
      cuts.push(1);
      for (let j = 0; j + 1 < cuts.length; j++) {
        const u0 = U(cuts[j]), u1 = U(cuts[j + 1]);
        if (u1 - u0 < 0.001) continue;
        t += A.path(poly([inQ(q, u0, v0), inQ(q, u1, v0), inQ(q, u1, v1), inQ(q, u0, v1)]), stone(T, tone((u0 + u1) / 2, (v0 + v1) / 2) + r.range(-vr, vr)));
      }
    }
    return t;
  }
  /* conci di un arco: k pietre a cuneo fra i raggi r0 e r1, dagli angoli a0 ad a1 (gradi; 180 = sinistra, 270 = in alto, 360 = destra) */
  function arch(T, cx, cy, r0, r1, a0, a1, k, tone, ky) {
    ky = ky || 1;
    let t = '';
    const p = (r, b) => n(cx + Math.cos(b) * r) + ' ' + n(cy + Math.sin(b) * r * ky);
    for (let i = 0; i < k; i++) {
      const b0 = ((a0 + ((a1 - a0) * i) / k) * PI) / 180, b1 = ((a0 + ((a1 - a0) * (i + 1)) / k) * PI) / 180;
      t += A.path(`M${p(r0, b0)}A${n(r0)} ${n(r0 * ky)} 0 0 1 ${p(r0, b1)}L${p(r1, b1)}A${n(r1)} ${n(r1 * ky)} 0 0 0 ${p(r1, b0)}Z`, stone(T, tone((i + 0.5) / k)));
    }
    return t;
  }
  /* mezzo arco pieno (attributo d): da sinistra a destra passando in alto, chiuso in basso */
  const archD = (cx, cy, r, ky) => `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r * (ky || 1))} 0 0 1 ${n(cx + r)} ${n(cy)}Z`;
  /* apertura ad arco con i piedritti: larga 2r, imposta in cy, base in yb */
  const doorD = (cx, cy, r, yb) => `M${n(cx - r)} ${n(yb)}L${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(cy)}L${n(cx + r)} ${n(yb)}Z`;

  /* libro sdraiato visto dal dorso: (x, yb) = angolo in basso a sinistra del dorso; D = spostamento verso il fondo */
  function book(T, x, yb, w, h, D, o) {
    o = o || {};
    const y0 = yb - h, c = 15, dx = D[0], dy = D[1], k = o.bands || 4;
    let t = '';
    /* taglio delle pagine, fra i due piatti */
    t += A.path(poly([[x + w, y0], [x + w + dx, y0 + dy], [x + w + dx, y0 + dy + c], [x + w, y0 + c]]), T.flat(0.9));
    t += A.path(poly([[x + w, yb - c], [x + w + dx, yb + dy - c], [x + w + dx, yb + dy], [x + w, yb]]), T.flat(1));
    t += A.path(poly([[x + w, y0 + c], [x + w + dx, y0 + dy + c], [x + w + dx, yb + dy - c], [x + w, yb - c]]), T.lin(0, [[0, 0.2], [1, 0.62]]));
    if (h - 2 * c >= 42) {
      let g = '';
      const m = Math.floor((h - 2 * c) / 16) - 1;
      for (let i = 1; i <= m; i++) { const yy = y0 + c + ((h - 2 * c) * i) / (m + 1); g += A.open(`M${n(x + w + 14)} ${n(yy + (dy * 14) / dx)}L${n(x + w + dx - 14)} ${n(yy + dy - (dy * 14) / dx)}`); }
      t += A.thin(g, 2.6);
    }
    /* piatto di sopra */
    t += A.path(poly([[x, y0], [x + w, y0], [x + w + dx, y0 + dy], [x + dx, y0 + dy]]), T.lin(70, [[0, 0.02], [1, 0.3 + (o.dark || 0)]]));
    /* dorso con i nervi */
    t += A.rect(x, y0, w, h, 9, T.lin(90, [[0, 0.2 + (o.dark || 0)], [0.16, 0.04 + (o.dark || 0)], [0.6, 0.42 + (o.dark || 0)], [1, 0.95]]));
    for (let i = 1; i <= k; i++) t += A.rect(x + (w * i) / (k + 1) - 9, y0, 18, h, 0, T.lin(90, [[0, 0.05], [0.5, 0.2], [1, 0.75]]));
    if (o.label != null) { const lx = x + (w * o.label) / (k + 1) + 22, lw = w / (k + 1) - 44; t += A.rect(lx, y0 + h * 0.24, lw, h * 0.52, 5, T.lin(90, [[0, 0], [1, 0.2]])); }
    return t;
  }

  /* trave di legno da (x1,y1) a (x2,y2), larga w: il lato verso la luce (in alto a sinistra) è chiaro */
  function beam(T, x1, y1, x2, y2, w, k, grain) {
    k = k || 1;
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    let nx = (-uy * w) / 2, ny = (ux * w) / 2;
    if (-nx - ny < 0) { nx = -nx; ny = -ny; }
    let t = A.path(poly([[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]]), T.linU(x1 + nx, y1 + ny, x1 - nx, y1 - ny, [[0, 0.08 * k], [0.45, 0.4 * k], [1, k]]));
    if (grain !== false && w >= 30) t += A.thin(A.open(`M${n(x1 + ux * L * 0.14)} ${n(y1 + uy * L * 0.14)}L${n(x1 + ux * L * 0.46)} ${n(y1 + uy * L * 0.46)}M${n(x1 + ux * L * 0.58)} ${n(y1 + uy * L * 0.58)}L${n(x1 + ux * L * 0.86)} ${n(y1 + uy * L * 0.86)}`), 2.8);
    return t;
  }
  /* ciuffo (attributo d) a lame larghe con la punta tonda, che non si incrociano mai: base in (x,y), alto h, girato di rot gradi */
  function tuft2(x, y, h, seed, k, rot) {
    k = k || 3;
    const r = A.rng(seed || 1), P = [], bw = h * 0.6, step = bw / k, tw = Math.max(5.5, step * 0.24);
    let last = -1e9;
    for (let i = 0; i < k; i++) {
      const f = k === 1 ? 0.5 : i / (k - 1), ang = ((-40 + f * 80 + r.range(-5, 5)) * PI) / 180, L = h * r.range(0.74, 1) * (1 - Math.abs(f - 0.5) * 0.36);
      const vx = -bw / 2 + i * step, vy = i === 0 ? 0 : -h * 0.16, nvx = vx + step, nvy = i === k - 1 ? 0 : -h * 0.16;
      const tx = Math.max(last + step * 1.1, vx + step / 2 + Math.sin(ang) * L), ty = -Math.cos(ang) * L, ca = Math.cos(ang), sa = Math.sin(ang);
      last = tx;
      const ax = tx - sa * tw * 1.5, ay = ty + ca * tw * 1.5;
      P.push([vx, vy, 1], [(vx + ax - ca * tw) / 2, (vy + ay - sa * tw) / 2, 0], [ax - ca * tw, ay - sa * tw, 0], [tx, ty, 0], [ax + ca * tw, ay + sa * tw, 0], [(nvx + ax + ca * tw) / 2, (nvy + ay + sa * tw) / 2, 0]);
    }
    P.push([bw / 2, 0, 1]);
    return V.pen(x, y, 1, rot || 0).d(P, true);
  }
  /* stella a punte smussate (attributo d): radii = raggi delle punte a giro, inner = raggio delle gole */
  function starD(cx, cy, radii, inner, rot) {
    const k = radii.length, P = [];
    for (let i = 0; i < k; i++) {
      const a = (rot || 0) + (i * 2 * PI) / k - PI / 2, b = a + PI / k, c = Math.cos(a), sn = Math.sin(a);
      P.push([cx + c * radii[i] + sn * 3.5, cy + sn * radii[i] - c * 3.5], [cx + c * radii[i] - sn * 3.5, cy + sn * radii[i] + c * 3.5], [cx + Math.cos(b) * inner, cy + Math.sin(b) * inner]);
    }
    return poly(P);
  }
  /* mucchietto di paglia per terra: una zona bassa e tonda con qualche filo sopra */
  function mucchio(T, x, y, w, seed) {
    const r = A.rng(seed), hh = w * 0.34;
    const d = V.sm([[x - w / 2, y, 1], [x - w * 0.42, y - hh * 0.6, 0], [x - w * 0.16, y - hh * r.range(0.9, 1.1), 0], [x + w * 0.14, y - hh * r.range(0.8, 1), 0], [x + w * 0.4, y - hh * 0.55, 0], [x + w / 2, y, 1]], true);
    return T.ombra(x + 10, y, w * 0.56, 9, 0, 1, 0.5) + A.path(d, T.lin(70, [[0, 0.02], [1, 0.7]])) + A.thin(V.line([[x - w * 0.24, y - hh * 0.3], [x - w * 0.1, y - hh * 0.62]]) + V.line([[x + w * 0.02, y - hh * 0.26], [x + w * 0.14, y - hh * 0.56]]) + V.line([[x + w * 0.26, y - hh * 0.2], [x + w * 0.3, y - hh * 0.4]]), 2.8);
  }
  /* fili d'erba o di paglia: solo tratti sottili, non fanno zone */
  function fili(x, y, h, seed, rot) {
    const r = A.rng(seed || 1), pen = V.pen(x, y, 1, rot || 0);
    let g = '';
    for (let i = 0; i < 4; i++) { const a = ((-48 + i * 32 + r.range(-6, 6)) * PI) / 180, L = h * r.range(0.6, 1), bx = (i - 1.5) * 13; g += pen.line([[bx, 0], [bx + Math.sin(a) * L * 0.5 + (i - 1.5) * 2, -Math.cos(a) * L * 0.55], [bx + Math.sin(a) * L, -Math.cos(a) * L]]); }
    return A.thin(g, 3);
  }
  const straw = (T, x, y, h, rot, seed, k) => A.path(tuft2(x, y, h, seed, k, rot), T.lin(90, [[0, 0.05], [1, 0.75]]));

  /* secchio di doghe: bocca larga w in (cx, y), alto h; ogni doga è divisa dai due cerchi */
  function secchio(T, cx, y, w, h, k) {
    const q = [[cx - w / 2, y], [cx + w / 2, y], [cx + w * 0.4, y + h], [cx - w * 0.4, y + h]];
    let t = A.path(V.ell(cx, y, w / 2, w * 0.12), T.lin(0, [[0, 1], [1, 0.6]]));
    for (let i = 0; i < k; i++) for (let j = 0; j < 3; j++) {
      const v0 = [0, 0.22, 0.78][j], v1 = [0.22, 0.78, 1][j];
      t += A.path(poly([inQ(q, i / k, v0), inQ(q, (i + 1) / k, v0), inQ(q, (i + 1) / k, v1), inQ(q, i / k, v1)]), j === 1 ? T.flat(q5(0.12 + (i / k) * 0.8)) : T.flat(q5(0.4 + (i / k) * 0.55)));
    }
    return t;
  }

  ADC.addDrawings('grigi', [
    /* ---------- 1 ---------- */
    { id: 'grigi-tenda', title: 'La tenda alla finestra', level: 2,
      make() {
        const T = V.tono('te');
        let t = A.rect(-10, -10, 1020, 1020, 0, T.linU(0, 0, 900, 900, [[0, 0.2], [1, 0.62]]) + NS);
        /* finestra: paesaggio, traverse, davanzale */
        const win = 'M300 200L910 200L910 730L300 730Z';
        let land = A.rect(290, 190, 630, 550, 0, T.linU(0, 200, 0, 640, [[0, 0.18], [1, 0]]) + NS);
        land += T.luce(505, 330, 150, 150, 0, 1) + A.circle(505, 330, 44, T.flat(0));
        land += V.shape('290,560! 380,520 470,548 560,512 660,540 760,500 920,540! 920,740! 290,740!', T.linU(0, 500, 0, 620, [[0, 0.3], [1, 0.5]]));
        land += V.shape('290,640! 400,600 520,628 640,596 760,640 920,612! 920,740! 290,740!', T.linU(0, 600, 0, 740, [[0, 0.5], [1, 0.8]]));
        land += V.shape('290,690! 420,664 560,690 700,668 920,694! 920,740! 290,740!', T.linU(0, 660, 0, 740, [[0, 0.75], [1, 1]]));
        t += A.rect(272, 172, 692, 586, 0, T.lin(45, [[0, 0.02], [1, 0.5]]));
        t += A.path(win, T.flat(0)) + A.clip(win, land);
        t += A.rect(536, 200, 22, 530, 0, T.lin(0, [[0, 0.1], [1, 0.7]])) + A.rect(300, 430, 610, 22, 0, T.lin(90, [[0, 0.1], [1, 0.7]]));
        t += A.open(win);
        t += A.path(poly([[262, 758], [962, 758], [978, 786], [242, 786]]), T.flat(0.03)) + A.rect(242, 786, 736, 26, 0, T.lin(90, [[0, 0.5], [1, 0.95]]));
        /* pavimento e zoccolo */
        t += A.rect(-10, 868, 1020, 34, 0, T.lin(90, [[0, 0.15], [1, 0.6]]));
        t += A.rect(-10, 902, 1020, 110, 0, T.linU(0, 902, 0, 1000, [[0, 0.55], [1, 0.15]]));
        for (const [a, b] of [[150, 104], [372, 350], [620, 642], [850, 896]]) t += A.open(`M${a} 902L${b} 1010`);
        /* bastone e pomelli */
        t += A.rect(58, 104, 884, 28, 14, T.cilH());
        t += A.circle(52, 118, 28, T.palla()) + A.circle(948, 118, 28, T.palla());
        /* telo: strisce di stoffa, una piega in luce e una in ombra */
        const ridge = T.lin(0, [[0, 0.6], [0.3, 0.02], [0.62, 0.42], [1, 1]]), valley = T.lin(0, [[0, 1], [0.4, 0.78], [1, 0.4]]);
        const ridge2 = T.lin(0, [[0, 0.4], [0.3, 0], [0.62, 0.3], [1, 0.8]]), valley2 = T.lin(0, [[0, 0.85], [0.4, 0.6], [1, 0.3]]);
        const panel = (k, side, yTop, yBot, hem) => {
          let s = '';
          for (let i = 0; i < k; i++) {
            const a = side(i), b = side(i + 1), la = a[a.length - 1], lb = b[b.length - 1], bulge = hem ? (i % 2 ? -8 : 16) : 0;
            const P = a.map((p, j) => [p[0], p[1], j === 0 || j === a.length - 1 ? 1 : 0]).concat(hem ? [[(la[0] + lb[0]) / 2, (la[1] + lb[1]) / 2 + bulge, 0]] : [], b.slice().reverse().map((p, j) => [p[0], p[1], j === 0 || j === b.length - 1 ? 1 : 0]));
            s += A.path(V.sm(P, true), i % 2 ? valley : ridge);
          }
          return s;
        };
        const head = (k, x0, x1) => {
          let s = '';
          for (let i = 0; i < k; i++) { const a = x0 + ((x1 - x0) * i) / k, b = x0 + ((x1 - x0) * (i + 1)) / k; s += V.shape([[a, 152, 1], [a, 86, 1], [(a + b) / 2, i % 2 ? 92 : 70, 0], [b, 86, 1], [b, 152, 1]], i % 2 ? valley2 : ridge2); }
          return s;
        };
        /* telo di sinistra, che cade dritto */
        t += panel(7, (j) => { const xt = 70 + (330 * j) / 7, xb = 54 + (380 * j) / 7; return [[xt, 152], [xt * 0.7 + xb * 0.3 + 5, 400], [xt * 0.3 + xb * 0.7 - 5, 650], [xb, 874]]; }, 152, 874, true);
        t += head(7, 70, 400);
        /* telo di destra, raccolto dal cordone */
        const inL = [[590, 152], [598, 330], [650, 480], [740, 606]], outL = [[930, 152], [930, 350], [912, 500], [872, 606]];
        t += panel(6, (j) => inL.map((p, i) => lerp(p, outL[i], j / 6)), 152, 606, false);
        t += panel(6, (j) => { const xt = 740 + 22 * j, xb = 686 + 41 * j; return [[xt, 606], [xt * 0.6 + xb * 0.4, 700], [xb, 874]]; }, 606, 874, true);
        t += head(6, 590, 930);
        t += V.shape('728,596 806,610 882,592 888,630 806,650 726,636', T.cilH());
        t += A.circle(894, 624, 17, T.palla()) + V.shape('880,640! 908,640! 922,730 866,730', T.cilV());
        t += A.thin(V.line('886,662 882,716') + V.line('902,662 906,716'), 2.8);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    /* ---------- 2 ---------- */
    { id: 'grigi-cuscini', title: 'I cuscini', level: 1,
      make() {
        const T = V.tono('cu');
        let t = A.rect(-10, -10, 1020, 720, 0, T.linU(0, 0, 0, 700, [[0, 0.5], [1, 0.15]]) + NS);
        t += A.open('M-10 250L1010 250');
        /* panca */
        t += A.rect(-10, 700, 1020, 320, 0, T.linU(0, 700, 0, 1000, [[0, 0.4], [0.3, 0.08], [1, 0.2]]));
        t += A.open('M-10 866L1010 866') + A.open('M-10 912L1010 912');
        /* ombre sul muro e sulla panca */
        t += T.ombra(470, 470, 300, 250, 0, 0.9, 0.5) + T.ombra(800, 560, 260, 180, 0, 0.9, 0.5) + T.ombra(560, 800, 440, 60, 0, 1, 0.5);
        /* cuscino quadrato */
        const pen = V.pen(350, 440, 1, -8);
        const sq = pen.d('-212,-208! -110,-186 0,-180 110,-186 212,-208! 190,-106 184,0 190,106 212,208! 110,188 0,182 -110,188 -212,208! -190,106 -184,0 -190,-106', true);
        t += V.vol(sq, T.rad(0.38, 0.36, 0.8, [[0, 0.05], [0.4, 0.3], [0.75, 0.8], [1, 1]]),
          T.ombra(...pen.P(160, 160), 100, 70, 30, 1) + T.ombra(...pen.P(-170, 170), 70, 50, -40, 0.9) + T.ombra(...pen.P(176, -160), 70, 46, -40, 0.9));
        const inner = pen.d('-150,-146! 0,-132 150,-146! 136,0 150,146! 0,132 -150,146! -136,0', true);
        t += V.vol(inner, T.rad(0.4, 0.38, 0.78, [[0, 0], [0.4, 0.1], [0.75, 0.6], [1, 1]]),
          T.ombra(...pen.P(0, 0), 86, 86, 0, 1, 0.25) + T.ombra(...pen.P(120, 116), 70, 50, 40, 0.9) + T.luce(...pen.P(-70, -74), 60, 40, -40, 0.9));
        t += pen.circle(0, 0, 22, T.palla());
        t += A.thin(pen.line('-36,-34 -80,-76 -112,-116') + pen.line('36,-34 80,-76 112,-116') + pen.line('-36,34 -80,76 -112,116') + pen.line('36,34 80,76 112,116'), 3);
        /* cuscino a righe */
        const p2 = V.pen(690, 520, 1, 10);
        const rc = p2.d('-206,-146! -100,-130 0,-126 100,-130 206,-146! 190,-70 186,0 190,70 206,146! 100,130 0,126 -100,130 -206,146! -190,70 -186,0 -190,-70', true);
        let st = '';
        for (const x of [-124, -62, 0, 62, 124]) st += p2.line([[x - 4, -160], [x, 0], [x - 4, 160]]);
        t += V.vol(rc, T.rad(0.38, 0.34, 0.85, [[0, 0], [0.4, 0.14], [0.75, 0.7], [1, 1]]), T.ombra(...p2.P(160, 106), 100, 60, 30, 1) + T.ombra(...p2.P(-176, 120), 60, 40, -30, 0.8) + T.ombra(...p2.P(-150, 0), 50, 130, 0, 0.7) + st);
        /* rullo davanti, con le nappe */
        t += T.ombra(470, 838, 300, 30, 0, 1, 0.6);
        t += A.path(V.sm('214,712 200,770 214,828 250,838! 250,702!', true), T.palla());
        t += A.rect(250, 700, 440, 140, 0, T.cilH());
        t += A.rect(250, 700, 46, 140, 0, T.cilH(0.8)) + A.rect(644, 700, 46, 140, 0, T.cilH(0.8));
        t += A.ellipse(690, 770, 34, 70, 0, T.lin(0, [[0, 0.5], [1, 1]]));
        t += A.circle(696, 770, 15, T.palla());
        t += A.thin(V.line('706,782 716,820 712,850'), 3) + A.circle(712, 862, 15, T.palla()) + V.shape('698,872! 726,872! 736,960 688,960', T.cilV());
        t += A.thin(V.line('704,900 700,944') + V.line('720,900 724,944'), 2.8);
        /* coperta piegata */
        t += V.shape('760,760 880,744 1020,756! 1020,880! 900,872 770,880 740,820', T.lin(60, [[0, 0.05], [1, 0.7]]));
        t += V.line('748,800 880,786 1020,798') + V.line('752,840 884,828 1020,838');
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    /* ---------- 3 ---------- */
    { id: 'grigi-libri', title: 'Libri impilati', level: 2,
      make() {
        const T = V.tono('li'), D = [128, -70];
        let t = A.rect(-10, -10, 1020, 600, 0, T.flat(0.3) + NS);
        t += blocks(T, [[-10, -10], [1010, -10], [1010, 590], [-10, 590]], 3, 3, (u, v) => 0.5 - v * 0.3 + u * 0.1, { seed: 4, vary: 0.05 });
        /* tavolo */
        t += A.rect(-10, 590, 1020, 430, 0, T.linU(0, 590, 0, 1000, [[0, 0.5], [0.25, 0.14], [1, 0.02]]));
        t += V.boards(-10, 590, 1010, 1010, { n: 4, seed: 8, pow: 1.6, joints: false });
        t += T.ombra(700, 842, 330, 60, -8, 1, 0.5);
        /* la pila, dal basso */
        t += book(T, 150, 850, 600, 104, D, { bands: 5, label: 2 });
        t += book(T, 200, 746, 520, 78, D, { bands: 4, dark: 0.15 });
        t += book(T, 170, 668, 560, 92, D, { bands: 5, label: 3 });
        t += book(T, 250, 576, 430, 66, D, { bands: 3, dark: 0.2 });
        t += book(T, 220, 510, 470, 84, D, { bands: 4, label: 1 });
        /* segnalibri */
        t += V.shape('560,668! 590,668! 596,790 576,772 556,792', T.lin(0, [[0, 0.1], [1, 0.6]]));
        t += V.shape('330,510! 358,510! 362,612 346,596 328,614', T.lin(0, [[0, 0.1], [1, 0.6]]));
        /* candela sul libro più alto */
        const cx = 520, cy = 388;
        t += T.ombra(cx + 60, cy + 12, 120, 22, -20, 0.9, 0.5);
        t += A.ellipse(cx, cy, 96, 27, 0, T.lin(0, [[0, 0.1], [0.4, 0], [1, 0.8]])) + A.ellipse(cx, cy - 5, 66, 17, 0, T.lin(0, [[0, 0.7], [1, 0.15]]));
        t += A.band(V.ell(cx + 116, cy - 2, 21, 17), 13, 4.5);
        t += A.path(`M${cx - 32} ${cy - 10}L${cx - 32} ${cy - 44}L${cx + 32} ${cy - 44}L${cx + 32} ${cy - 10}A32 9 0 0 1 ${cx - 32} ${cy - 10}Z`, T.cilV());
        t += A.path(`M${cx - 23} ${cy - 44}L${cx - 23} ${cy - 196}Q${cx - 6} ${cy - 206} ${cx + 23} ${cy - 192}L${cx + 23} ${cy - 44}A23 6 0 0 1 ${cx - 23} ${cy - 44}Z`, T.cilV(0.8));
        t += A.thin(A.open(`M${cx} ${cy - 200}L${cx + 2} ${cy - 222}`), 3);
        t += T.luce(cx + 2, cy - 262, 110, 110, 0, 0.9);
        t += V.shape(`${cx + 2},${cy - 322}! ${cx + 26},${cy - 262} ${cx + 22},${cy - 228} ${cx + 2},${cy - 214} ${cx - 18},${cy - 228} ${cx - 22},${cy - 262}`, T.flat(0.12));
        t += V.shape(`${cx + 2},${cy - 284}! ${cx + 12},${cy - 254} ${cx + 2},${cy - 232} ${cx - 8},${cy - 254}`, T.flat(0));
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },
    /* ---------- 4 ---------- */
    { id: 'grigi-colonne', title: 'Colonne e archi del chiostro', level: 3,
      make() {
        const T = V.tono('co'), SP = 345, R0 = 88, R1 = 120, VP = [500, 600], CX = [20, 260, 500, 740, 980];
        /* il giardino che si vede fra le colonne */
        const land = () => {
          let s = A.rect(-10, 140, 1020, 590, 0, T.linU(0, 150, 0, 640, [[0, 0.32], [1, 0]]) + NS);
          s += V.shape('-10,578! 120,540 260,564 420,530 560,556 700,524 860,552 1010,530! 1010,730! -10,730!', T.linU(0, 520, 0, 650, [[0, 0.22], [1, 0.45]]));
          for (const [x, h] of [[212, 196], [296, 150], [704, 168], [790, 204]]) s += A.path(V.petal(x, 654, h, 25, -90, { a: 0.36 }), T.lin(0, [[0, 0.3], [1, 1]]));
          s += V.shape('-10,652! 60,636 130,648 200,634 280,650 360,636 440,648 520,634 600,648 680,636 760,650 840,636 920,648 1010,638! 1010,730! -10,730!', T.linU(0, 630, 0, 710, [[0, 0.45], [1, 1]]));
          s += A.rect(487, 596, 26, 90, 0, T.cilV()) + V.shape('436,584! 564,584! 546,606 500,616 454,606', T.cilV()) + V.shape('416,664! 584,664! 572,700 428,700', T.cilV());
          return s;
        };
        let t = land();
        /* muro sopra gli archi, cornice e coppi */
        t += blocks(T, [[-10, 150], [1010, 150], [1010, SP], [-10, SP]], 3, 6, (u) => 0.28 + 0.25 * u, { seed: 9, shift: 1 });
        t += A.clip(`M-10 ${SP - 2.5}L1010 ${SP - 2.5}L1010 740L-10 740Z`, land());
        for (const cx of CX) {
          const bx = VP[0] + (cx - VP[0]) * 0.9, by = VP[1] + (SP - VP[1]) * 0.9, br = R0 * 0.9, front = archD(cx, SP, R0), back = archD(bx, by, br);
          const ex = Math.sqrt(br * br - (by - SP) * (by - SP));
          t += A.clip(front, A.rect(cx - 100, SP - 100, 200, 110, 0, T.linU(cx - R0, 0, cx + R0, 0, [[0, 0.7], [0.5, 0.95], [1, 1]]) + NS) + A.clip(back, land()) +
            A.open(`M${n(bx - br)} ${n(by)}A${n(br)} ${n(br)} 0 0 1 ${n(bx + br)} ${n(by)}`) + A.open(`M${n(cx - R0)} ${SP}L${n(bx - ex)} ${SP}M${n(bx + ex)} ${SP}L${n(cx + R0)} ${SP}`));
          t += arch(T, cx, SP, R0, R1, 180, 360, 11, (f) => 0.1 + 0.5 * f);
        }
        t += A.rect(-10, 126, 1020, 24, 0, T.lin(90, [[0, 0.5], [1, 0.95]])) + A.rect(-10, 98, 1020, 28, 0, T.lin(90, [[0, 0], [1, 0.3]]));
        for (let x = -51; x < 1010; x += 62) t += A.path(`M${x} 60L${x} 30A31 24 0 0 1 ${x + 62} 30L${x + 62} 60Z`, T.cilV(0.8));
        for (let x = -20; x < 1010; x += 62) t += A.path(`M${x} 98L${x} 52A31 24 0 0 1 ${x + 62} 52L${x + 62} 98Z`, T.cilV());
        /* parapetto */
        t += blocks(T, [[-10, 722], [1010, 722], [1010, 792], [-10, 792]], 1, 7, (u) => 0.4 + 0.2 * u, { seed: 3 });
        t += A.rect(-10, 700, 1020, 22, 0, T.lin(90, [[0, 0], [1, 0.25]]));
        /* pavimento a scacchi, in prospettiva */
        const rows = [792, 824, 868, 926, 1010];
        let fl = '', gl = '';
        for (let k = 0; k < 13; k++) {
          const xa = -250 + 125 * k, X = (x, y) => VP[0] + ((x - VP[0]) * (y - VP[1])) / (1000 - VP[1]);
          for (let i = 0; i < 4; i++) fl += A.path(poly([[X(xa, rows[i]), rows[i]], [X(xa + 125, rows[i]), rows[i]], [X(xa + 125, rows[i + 1]), rows[i + 1]], [X(xa, rows[i + 1]), rows[i + 1]]]), T.flat((k + i) % 2 ? 0.55 : 0.1) + NS);
          gl += A.open(`M${n(X(xa, 792))} 792L${n(X(xa, 1010))} 1010`);
        }
        for (let i = 1; i < 4; i++) gl += A.open(`M-10 ${rows[i]}L1010 ${rows[i]}`);
        t += fl + A.clip('M-10 792L1010 792L1010 1010L-10 1010Z', T.ombra(500, 792, 640, 40, 0, 1, 0.6)) + gl + A.open('M-10 792L1010 792');
        /* colonne */
        for (const cx of [140, 380, 620, 860]) {
          t += T.ombra(cx + 52, 704, 60, 12, 0, 1, 0.5);
          t += A.rect(cx - 46, 680, 92, 20, 0, T.cilV()) + A.rect(cx - 41, 660, 82, 20, 10, T.cilV());
          t += V.shape([[cx - 30, 662, 1], [cx - 29, 560, 0], [cx - 26, 412, 1], [cx + 26, 412, 1], [cx + 29, 560, 0], [cx + 30, 662, 1]], T.cilV());
          t += A.open(`M${cx - 28} 494Q${cx} 488 ${cx + 28} 494`) + A.open(`M${cx - 29.5} 578Q${cx} 575 ${cx + 29.5} 578`);
          t += V.shape([[cx - 28, 400, 1], [cx - 33, 384, 0], [cx - 46, 367, 1], [cx + 46, 367, 1], [cx + 33, 384, 0], [cx + 28, 400, 1]], T.cilV());
          t += A.thin(A.open(`M${cx - 12} 398Q${cx - 16} 382 ${cx - 24} 372M${cx + 12} 398Q${cx + 16} 382 ${cx + 24} 372`), 2.8);
          t += A.rect(cx - 31, 399, 62, 15, 7.5, T.cilV()) + A.rect(cx - 50, SP, 100, 22, 0, T.cilV(0.9));
        }
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    /* ---------- 5 ---------- */
    { id: 'grigi-scala', title: 'La scala di pietra', level: 2,
      make() {
        const T = V.tono('sc'), dx = -110, dy = -60, X0 = 330, Yb = 880, run = 84, rise = 62, K = 7;
        let t = '';
        /* muro di fondo */
        t += blocks(T, [[-10, -10], [1010, -10], [1010, 820], [-10, 820]], 6, 4, (u, v) => 0.22 + 0.16 * u + 0.12 * v, { seed: 6 });
        /* finestra */
        t += A.rect(128, 236, 164, 28, 0, T.lin(90, [[0, 0], [1, 0.3]])) + A.rect(144, 264, 132, 176, 0, T.lin(120, [[0, 1], [1, 0.6]]));
        t += A.open('M210 264L210 440M144 352L276 352');
        t += A.path(poly([[128, 440], [292, 440], [304, 462], [116, 462]]), T.flat(0.02)) + A.rect(116, 462, 188, 20, 0, T.lin(90, [[0, 0.5], [1, 0.9]]));
        /* porta in cima alla scala */
        const door = doorD(812, 250, 62, 386);
        t += A.rect(716, 250, 34, 136, 0, T.lin(0, [[0, 0.1], [1, 0.4]])) + A.rect(874, 250, 34, 136, 0, T.lin(0, [[0, 0.3], [1, 0.6]]));
        t += arch(T, 812, 250, 62, 96, 180, 360, 7, (f) => 0.12 + 0.4 * f);
        t += A.path(door, T.linU(750, 0, 874, 0, [[0, 0.95], [0.3, 0.6], [1, 0.9]])) + A.clip(door, A.open('M791 150L791 400M833 150L833 400')) + A.open(door);
        t += A.dot(856, 318, 8);
        /* terreno lastricato */
        const ground = poly([[-10, 820], [220, 820], [330, 880], [1010, 880], [1010, 1010], [-10, 1010]]);
        let pv = A.open('M-10 944L1010 944');
        for (let k = 0; k < 9; k++) pv += A.open(`M${180 * k - 60} 1010L${180 * k - 500} 770`);
        t += A.path(ground, T.linU(0, 820, 0, 1000, [[0, 0.3], [0.4, 0.1], [1, 0.02]]) + NS) + A.clip(ground, T.ombra(680, 884, 420, 26, 0, 1, 0.6) + pv) + A.open(ground);
        /* gradini: alzate verso la luce, pedate chiare */
        for (let i = 0; i < K; i++) {
          const x = X0 + run * i, yt = Yb - rise * (i + 1), yb = yt + rise, xb = i === K - 1 ? 1010 : x + run;
          t += A.path(poly([[x, yb], [x, yt], [x + dx, yt + dy], [x + dx, yb + dy]]), T.lin(90, [[0, 0.32], [1, 0.62]]));
          t += A.path(poly([[x, yt], [xb, yt], [xb + dx, yt + dy], [x + dx, yt + dy]]), T.lin(0, [[0, 0], [0.7, 0.06], [1, 0.3]]));
          /* fianco della scala: un filare di pietre per ogni gradino */
          t += blocks(T, [[x, yt], [1010, yt], [1010, yb], [x, yb]], 1, Math.max(1, Math.round((1010 - x) / 190)), (u) => 0.62 + 0.25 * u, { seed: 20 + i, shift: i, vary: 0.06 });
        }
        /* vaso con la pianta su un gradino */
        t += T.ombra(420, 742, 50, 12, -25, 1, 0.5);
        for (const [a, l, w] of [[-156, 92, 20], [-36, 80, 19], [-126, 118, 22], [-62, 112, 22], [-92, 136, 24]]) t += V.leaf(386, 676, l, w, a, { extra: T.lin(a < -90 ? 20 : 0, [[0, 0.1], [1, 0.8]]), bend: a < -90 ? -12 : 12 });
        t += V.shape('350,676! 422,676! 410,742 386,748 362,742', T.cilV()) + A.rect(344, 660, 84, 20, 6, T.cilV(0.8));
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    /* ---------- 6 ---------- */
    { id: 'grigi-sepolcro', title: 'Il sepolcro vuoto', level: 3, ref: 'Matteo 28,6', text: 'La pietra è rotolata via e dentro restano solo i teli piegati: «Non è qui, è risorto».',
      make() {
        const T = V.tono('se');
        /* cielo dell'alba: sole, raggi, nuvole */
        let t = A.rect(-10, -10, 1020, 500, 0, T.radU(170, 210, 760, [[0, 0], [0.4, 0.2], [1, 0.75]]) + NS);
        for (const a of [-76, -44, -14, 14, 44, 76, 150, 196, 240]) t += A.open(`M170 210L${n(170 + Math.cos((a * PI) / 180) * 1400)} ${n(210 + Math.sin((a * PI) / 180) * 1400)}`);
        t += A.circle(170, 210, 56, T.rad(0.5, 0.5, 0.5, [[0, 0], [1, 0.12]]));
        t += V.cloud(330, 150, 250, 84, 5, 4.5, T.linU(0, 70, 0, 150, [[0, 0], [1, 0.55]])) + V.cloud(700, 120, 230, 76, 8, 4.5, T.linU(0, 50, 0, 120, [[0, 0], [1, 0.55]]));
        /* il colle lontano con le tre croci */
        t += V.shape('500,430! 600,330 700,262 820,236 930,262 1010,300! 1010,480! 500,480!', T.linU(600, 240, 900, 470, [[0, 0.2], [1, 0.6]]));
        t += A.cross(760, 168, 60, 96, 60, 15) + A.cross(832, 130, 70, 116, 70, 16) + A.cross(906, 168, 60, 96, 60, 15);
        /* colline e terreno */
        t += V.shape('-10,470! 90,440 220,462 330,440 420,470! 420,820! -10,820!', T.linU(0, 440, 0, 760, [[0, 0.25], [1, 0.5]]));
        t += V.line('594,334 720,318 830,330 940,318 1010,330') + V.line('534,394 700,372 850,384 1010,372');
        /* muretto e ulivo a sinistra */
        t += blocks(T, [[-10, 700], [262, 700], [262, 772], [-10, 772]], 2, 3, (u, v) => 0.3 + 0.2 * v + 0.1 * u, { seed: 31, jit: 0.1 });
        t += A.path(V.tube('92,800 104,690 84,590 100,520', [72, 46, 40, 34]), T.cilV());
        t += A.thin(V.line('100,750 104,690 92,640'), 2.8);
        for (const [x, y, rx, ry, k] of [[50, 418, 92, 66, 10], [196, 440, 86, 62, 9], [120, 506, 98, 58, 10], [28, 524, 72, 56, 8], [146, 362, 88, 58, 9], [212, 530, 56, 44, 8]]) t += A.path(A.scallop(x, y, rx, ry, k, 0.6, k * 0.2), T.palla());
        /* la roccia */
        const rock = V.sm('250,790! 258,650 296,520 340,404 420,322 520,278 640,270 760,300 870,360 950,450 1010,520! 1010,790!', true);
        t += V.vol(rock, T.linU(300, 280, 900, 760, [[0, 0.05], [0.5, 0.4], [1, 0.9]]),
          T.luce(430, 370, 120, 60, -30, 0.8) + T.ombra(960, 640, 90, 170, 0, 0.9) + T.ombra(330, 720, 80, 70, 0, 0.6));
        let cr = V.line('338,404 420,412 500,400 600,412 700,396 800,410 874,364');
        cr += V.line('470,402 462,350 474,300') + V.line('600,412 606,340 592,273') + V.line('732,400 724,340 742,296');
        cr += V.line('296,520 350,512 400,500') + V.line('262,636 330,628 400,620') + V.line('350,512 344,570 330,628') + V.line('330,628 324,710 320,790');
        cr += V.line('520,402 524,440') + V.line('420,412 414,440') + V.line('606,340 664,330 724,340') + V.line('462,350 410,358 374,364') + V.line('724,340 790,328 836,336') + V.line('344,570 372,566 400,560') + V.line('330,690 366,684 400,680') + V.line('950,610 980,606 1010,612') + V.line('466,322 530,328 604,318') + V.line('350,512 370,450 378,408') + V.line('366,684 362,740 364,790') + V.line('882,486 930,500 960,530');
        cr += V.line('790,410 800,444') + V.line('912,548 960,530 1010,540') + V.line('900,676 950,690 1010,684') + V.line('960,530 950,610 950,690') + V.line('900,392 898,440 880,484');
        t += cr;
        /* la guida scavata per far rotolare la pietra */
        t += A.path(poly([[384, 730], [960, 730], [990, 772], [356, 772]]), T.lin(90, [[0, 1], [1, 0.5]]));
        /* l'ingresso: stipiti, architrave e l'interno pieno di luce */
        t += A.rect(400, 440, 220, 34, 0, T.lin(90, [[0, 0.02], [1, 0.35]])) + A.rect(400, 474, 34, 256, 0, T.lin(0, [[0, 0.05], [1, 0.4]])) + A.rect(586, 474, 34, 256, 0, T.lin(0, [[0, 0.3], [1, 0.7]]));
        t += A.open('M400 600L434 600M586 590L620 590');
        t += A.rect(434, 474, 152, 256, 0, T.radU(505, 580, 190, [[0, 0], [0.5, 0.1], [1, 0.85]]));
        t += A.path(poly([[434, 730], [586, 730], [586, 700], [434, 712]]), T.flat(0.35));
        t += A.path(poly([[474, 640], [586, 630], [586, 652], [474, 664]]), T.flat(0.02)) + A.path(poly([[474, 664], [586, 652], [586, 700], [474, 708]]), T.lin(90, [[0, 0.3], [1, 0.7]]));
        t += V.shape('486,632! 540,626 548,636 544,648 490,654 482,644', T.lin(90, [[0, 0], [1, 0.3]])) + A.ellipse(566, 630, 16, 12, 0, T.palla(0.6));
        /* la grande pietra rotolata di lato */
        t += T.ombra(820, 740, 170, 26, 0, 1, 0.5);
        t += A.circle(748, 594, 150, T.lin(0, [[0, 0], [0.3, 0.1], [1, 0.4]]));
        const disc = V.circ(772, 590, 150);
        t += V.vol(disc, T.lin(50, [[0, 0.1], [0.5, 0.4], [1, 1]]), T.luce(700, 510, 110, 80, -40, 0.7) + T.ombra(850, 690, 110, 70, -40, 0.7));
        t += A.thin(V.line('700,520 730,560 720,610') + V.line('820,640 850,660 880,650') + V.line('790,480 820,500'), 3);
        /* sentiero di lastre e aiuole */
        t += A.rect(-10, 772, 1020, 250, 0, T.linU(0, 772, 0, 1000, [[0, 0.5], [0.3, 0.2], [1, 0.05]]));
        t += blocks(T, [[440, 772], [590, 772], [760, 1010], [270, 1010]], 6, 3, (u, v) => 0.3 - 0.2 * v + 0.15 * u, { seed: 12, jit: 0.12, vary: 0.07 });
        for (const [x, y, rx, ry, sd] of [[384, 810, 30, 19, 3], [342, 868, 32, 20, 6], [646, 810, 30, 19, 4], [690, 868, 32, 20, 8], [760, 812, 36, 22, 5], [960, 800, 34, 22, 2]]) t += T.ombra(x + 16, y + ry - 4, rx, 10, 0, 1, 0.5) + A.path(V.blob(x, y, rx, ry, sd), T.palla());
        /* aloe in primo piano */
        for (const [a, l, w] of [[-160, 150, 26], [-20, 150, 26], [-140, 196, 29], [-40, 196, 29], [-118, 226, 32], [-64, 226, 32], [-90, 246, 34]])
          t += A.path(V.petal(150, 1030, l, w, a, { a: 0.3, b0: 0.6, bend: a < -90 ? -16 : 16 }), T.lin(a < -90 ? 200 : 20, [[0, 0.75], [1, 0.05]]));
        /* gigli */
        for (const [bx, fx, fy] of [[800, 796, 898], [906, 912, 884]]) {
          t += A.band(V.sm([[bx, 1010], [(bx + fx) / 2 + 3, (1010 + fy) / 2], [fx, fy]]), 9, 4);
          t += A.path(V.petal(fx, fy, 68, 20, -146, { a: 0.55, bend: -14 }), T.lin(180, [[0, 0.7], [1, 0.05]])) + A.path(V.petal(fx, fy, 68, 20, -34, { a: 0.55, bend: 14 }), T.lin(0, [[0, 0.3], [1, 0.9]]));
          t += A.path(V.petal(fx, fy, 84, 25, -90, { a: 0.5 }), T.lin(0, [[0, 0.02], [1, 0.5]])) + A.ellipse(fx, fy, 16, 13, 0, T.palla());
        }
        const lf = T.lin(0, [[0, 0.15], [1, 0.8]]);
        t += V.leaf(794, 962, 70, 19, -142, { extra: lf }) + V.leaf(804, 984, 72, 18, -22, { extra: lf }) + V.leaf(902, 944, 62, 18, -158, { extra: lf }) + V.leaf(912, 966, 64, 18, -34, { extra: lf });
        return A.svg(t, { sw: 4, defs: T.out() });
      } },
    /* ---------- 7 ---------- */
    { id: 'grigi-mangiatoia', title: 'La mangiatoia', level: 3, ref: 'Luca 2,12', text: 'Questo è il segno: un bambino avvolto in fasce, adagiato in una mangiatoia.',
      make() {
        const T = V.tono('ma');
        /* muro della stalla: pietre, e in mezzo l'intonaco dove arriva la luce della stella */
        let t = blocks(T, [[-10, -10], [1010, -10], [1010, 620], [-10, 620]], 5, 5, (u, v) => 0.6 + 0.25 * u + 0.1 * v, { seed: 14, vary: 0.06 });
        const patch = poly([[400, 60], [884, 60], [884, 524], [800, 514], [724, 530], [640, 518], [556, 532], [476, 520], [396, 532], [316, 518], [250, 530], [196, 512], [184, 458], [238, 436], [300, 444], [356, 430], [392, 404], [378, 344], [398, 284], [382, 222], [400, 160], [388, 104]]);
        t += V.vol(patch, T.linU(300, 150, 800, 520, [[0, 0.4], [1, 0.8]]), T.luce(440, 300, 150, 80, 42, 0.9) + T.luce(560, 420, 200, 90, 42, 0.8));
        t += A.thin(V.line('700,120 716,170 708,220 724,262') + V.line('470,150 462,196 476,236'), 2.8);
        /* finestra con la stella */
        const win = doorD(230, 220, 90, 356);
        t += A.rect(106, 220, 34, 136, 0, T.lin(0, [[0, 0.3], [1, 0.6]])) + A.rect(320, 220, 34, 136, 0, T.lin(0, [[0, 0.05], [1, 0.3]])) + A.open('M106 290L140 290M320 290L354 290');
        t += arch(T, 230, 220, 90, 124, 180, 360, 7, (f) => 0.55 - 0.4 * f);
        t += A.path(win, T.radU(230, 214, 170, [[0, 0], [0.3, 0.2], [1, 1]]));
        t += A.path(starD(230, 214, [80, 46, 70, 46, 86, 46, 70, 46], 21), T.flat(0));
        t += A.path(poly([[92, 356], [368, 356], [384, 380], [76, 380]]), T.flat(0.1)) + A.rect(76, 380, 308, 22, 0, T.lin(90, [[0, 0.5], [1, 1]]));
        /* travi e lanterna */
        t += beam(T, -10, 40, 1010, 40, 56, 1) + beam(T, 912, 68, 912, 640, 64, 1);
        t += A.open('M620 68L620 96') + T.luce(620, 176, 130, 130, 0, 0.7);
        t += A.path(poly([[594, 116], [646, 116], [636, 94], [604, 94]]), T.lin(0, [[0, 0.2], [1, 0.9]]));
        t += A.rect(578, 116, 84, 112, 4, T.rad(0.5, 0.55, 0.6, [[0, 0], [1, 0.4]]));
        t += V.shape('620,140! 636,184 630,206 620,212 610,206 604,184', T.flat(0));
        t += A.rect(570, 228, 100, 22, 4, T.lin(0, [[0, 0.2], [1, 0.9]]));
        /* pavimento di terra battuta */
        t += A.rect(-10, 620, 1020, 400, 0, T.linU(0, 620, 0, 1000, [[0, 0.95], [0.4, 0.55], [1, 0.3]]));
        t += T.ombra(560, 910, 380, 50, 0, 1, 0.5) + T.luce(330, 800, 240, 70, 0, 0.5);
        /* gambe a X in fondo */
        t += beam(T, 552, 400, 825, 810, 32, 1) + beam(T, 818, 400, 545, 810, 32, 1);
        /* cassa: fondo, fianco interno, fianco di destra a quattro assi */
        t += A.path(poly([[545, 390], [825, 390], [718, 550], [652, 550]]), T.lin(90, [[0, 0.5], [1, 1]]));
        t += A.path(poly([[215, 480], [545, 390], [652, 550], [322, 640]]), T.lin(90, [[0, 0.6], [1, 1]]));
        /* paglia: un solo mucchio dal bordo a ciuffi, e ciuffi più chiari sopra */
        const hs = [V.sm('226,470 290,404 396,352 520,318 640,314 764,330 826,376 800,430 660,480 500,510 380,510 258,500', true)];
        for (const [x, y, r, sd] of [[322, 440, -40, 1], [404, 398, -24, 2], [500, 370, -8, 3], [600, 358, 6, 5], [704, 368, 26, 7], [794, 410, 64, 8]]) hs.push(tuft2(x, y, 112, sd, 3, r));
        t += V.union(hs, 4, T.linU(300, 330, 720, 500, [[0, 0.05], [1, 0.7]]));
        t += T.luce(470, 410, 190, 70, -14, 1);
        for (const [x, y, r, sd] of [[566, 436, -4, 21], [650, 432, 12, 22]]) t += A.path(tuft2(x, y, 84, sd, 3, r), T.lin(90, [[0, 0], [1, 0.5]]));
        const side = [[495, 480], [825, 390], [718, 550], [388, 640]];
        for (let i = 0; i < 4; i++) t += A.path(poly([inQ(side, 0, i / 4), inQ(side, 1, i / 4), inQ(side, 1, (i + 1) / 4), inQ(side, 0, (i + 1) / 4)]), T.lin(90, [[0, 0.4 + i * 0.1], [1, 0.7 + i * 0.1]]));
        t += A.thin(V.line('610,452 618,492') + V.line('690,430 704,474') + V.line('560,466 562,500'), 2.8);
        /* testata davanti e gambe a X */
        const front = [[215, 480], [495, 480], [388, 640], [322, 640]];
        for (let i = 0; i < 4; i++) t += A.path(poly([inQ(front, 0, i / 4), inQ(front, 1, i / 4), inQ(front, 1, (i + 1) / 4), inQ(front, 0, (i + 1) / 4)]), T.lin(90, [[0, 0.08 + i * 0.08], [1, 0.3 + i * 0.1]]));
        t += beam(T, 188, 440, 495, 900, 36, 1) + beam(T, 522, 440, 215, 900, 36, 1);
        /* le fasce: un telo chiaro che scende dalla paglia */
        const cloth = V.sm('318,436 390,404 480,392 570,400 610,426 580,450 500,462 444,478 430,524 402,572 374,596 342,590 328,556 318,500 320,462', true);
        t += V.vol(cloth, T.lin(70, [[0, 0], [1, 0.5]]), T.ombra(390, 540, 26, 60, 16, 0.9) + T.ombra(500, 450, 90, 20, -6, 0.7));
        t += V.line('320,468 380,460 444,478') + V.line('374,596 384,536 388,464') + V.line('420,404 470,430 540,436 596,430');
        /* secchio di legno */
        t += T.ombra(860, 900, 120, 22, 0, 1, 0.5);
        const bk = [[756, 760], [924, 760], [906, 896], [774, 896]];
        t += A.path(V.ell(840, 760, 84, 20), T.lin(0, [[0, 1], [1, 0.6]]));
        for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
          const v0 = [0, 0.2, 0.8][j], v1 = [0.2, 0.8, 1][j];
          t += A.path(poly([inQ(bk, i / 5, v0), inQ(bk, (i + 1) / 5, v0), inQ(bk, (i + 1) / 5, v1), inQ(bk, i / 5, v1)]), j === 1 ? T.flat(q5(0.15 + i * 0.16)) : T.flat(q5(0.45 + i * 0.1)));
        }
        t += A.band('M758 762C770 660 910 660 922 762', 9, 4);
        /* brocca */
        t += T.ombra(196, 900, 110, 20, 0, 1, 0.5);
        t += A.band('M196 690C262 680 262 770 214 780', 13, 4);
        t += V.shape('112,690! 196,690! 204,712 244,780 236,860 196,896 112,896 72,860 64,780 104,712', T.palla());
        t += A.open('M70 800Q154 818 238 800') + A.open('M66 760Q154 778 242 760');
        t += A.rect(100, 668, 108, 24, 8, T.cilV());
        /* paglia sparsa per terra */
        t += mucchio(T, 70, 990, 150, 3) + mucchio(T, 350, 984, 170, 5) + mucchio(T, 640, 990, 180, 7) + mucchio(T, 700, 890, 120, 9) + mucchio(T, 960, 990, 130, 11) + mucchio(T, 520, 770, 110, 13) + mucchio(T, 965, 720, 110, 15) + mucchio(T, 836, 998, 110, 17) + mucchio(T, 110, 652, 120, 19) + mucchio(T, 492, 1002, 96, 21) + mucchio(T, 452, 716, 90, 23);
        for (const [x, y, h, sd] of [[200, 970, 40, 3], [490, 968, 44, 5], [800, 974, 40, 7], [430, 700, 36, 9], [640, 790, 36, 4], [300, 720, 34, 6]]) t += fili(x, y, h, sd);
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    /* ---------- 8 ---------- */
    { id: 'grigi-stella', title: 'La stella sopra Betlemme', level: 1, ref: 'Matteo 2,10', text: 'Al vedere la stella, i Magi provarono una gioia grandissima.',
      make() {
        const T = V.tono('st'), cx = 500, cy = 290;
        let t = A.rect(-10, -10, 1020, 1020, 0, T.radU(cx, cy, 780, [[0, 0], [0.3, 0.45], [1, 1]]) + NS);
        /* alone */
        t += A.circle(cx, cy, 262, T.radU(cx, cy, 262, [[0, 0], [0.5, 0.1], [1, 0.5]]));
        /* stelline */
        for (const [x, y, r] of [[120, 130, 28], [860, 110, 32], [200, 440, 24], [840, 410, 26]]) t += A.star(x, y, r, r * 0.36, 4, 0);
        /* la stella: otto punte, ogni raggio lungo ha una faccia in luce e una in ombra */
        const ray = (ang, len, hw, a, b) => {
          const r = (ang * PI) / 180, c = Math.cos(r), s = Math.sin(r), tip = [cx + c * len, cy + s * len], l = [cx - s * hw, cy + c * hw], rr = [cx + s * hw, cy - c * hw];
          return A.path(poly([[cx, cy], l, tip]), T.flat(a)) + A.path(poly([[cx, cy], tip, rr]), T.flat(b));
        };
        for (const a of [45, 135, 225, 315]) { const r = (a * PI) / 180, c = Math.cos(r), s = Math.sin(r); t += A.path(poly([[cx - s * 36, cy + c * 36], [cx + c * 96 - s * 5, cy + s * 96 + c * 5], [cx + c * 96 + s * 5, cy + s * 96 - c * 5], [cx + s * 36, cy - c * 36]]), T.flat(0.25)); }
        t += ray(-90, 190, 40, 0, 0.55) + ray(0, 170, 40, 0.75, 0.2) + ray(180, 170, 40, 0.1, 0.6) + ray(90, 300, 40, 0.7, 0.15);
        /* colline */
        t += V.shape('-10,650! 120,610 280,640 440,600 600,632 780,596 1010,640! 1010,1010! -10,1010!', T.linU(0, 590, 0, 800, [[0, 0.3], [1, 0.8]]));
        /* Betlemme */
        const house = (x, y, w, h, d, dome) => {
          let s = A.path(poly([[x + w, y], [x + w + d, y + d * 0.2], [x + w + d, y + h - d * 0.1], [x + w, y + h]]), T.flat(0.95));
          if (dome) s += A.path(`M${n(x + w * 0.18)} ${n(y)}A${n(w * 0.32)} ${n(w * 0.32)} 0 0 1 ${n(x + w * 0.82)} ${n(y)}Z`, T.palla());
          s += A.rect(x, y, w, h, 0, T.lin(0, [[0, 0.25], [1, 0.5]]));
          s += A.path(`M${n(x + w * 0.38)} ${n(y + h)}L${n(x + w * 0.38)} ${n(y + h * 0.5)}A${n(w * 0.12)} ${n(w * 0.12)} 0 0 1 ${n(x + w * 0.62)} ${n(y + h * 0.5)}L${n(x + w * 0.62)} ${n(y + h)}Z`, 'fill="#111"');
          return s;
        };
        t += house(560, 590, 90, 70, 34, true) + house(690, 566, 110, 96, 40, false) + house(820, 600, 84, 60, 30, true);
        t += house(470, 626, 100, 64, 36, false) + house(620, 636, 120, 74, 40, false) + house(770, 646, 100, 62, 34, true);
        t += V.shape('-10,740! 160,700 340,726 520,700 700,730 860,712 1010,736! 1010,1010! -10,1010!', T.linU(0, 700, 0, 900, [[0, 0.2], [1, 0.75]]));
        t += V.shape('-10,860! 200,820 420,850 640,830 840,862 1010,840! 1010,1010! -10,1010!', T.linU(0, 820, 0, 1000, [[0, 0.3], [1, 0.95]]));
        /* la strada che porta al paese */
        t += V.shape('560,728! 600,722! 560,790 470,850 400,920 380,1010! 250,1010! 290,920 380,840 490,780', T.linU(0, 720, 0, 1000, [[0, 0.02], [1, 0.3]]));
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },

    /* ---------- 9 ---------- */
    { id: 'grigi-croce', title: 'La croce di legno', level: 2, ref: 'Giovanni 3,16', text: 'Dio ha tanto amato il mondo da dare il suo Figlio.',
      make() {
        const T = V.tono('cr');
        let t = A.rect(-10, -10, 1020, 1020, 0, T.linU(0, 0, 0, 760, [[0, 0.55], [0.6, 0.15], [1, 0]]) + NS);
        t += A.open('M-10 250Q500 210 1010 250') + A.open('M-10 480Q500 450 1010 480');
        t += V.cloud(60, 190, 290, 100, 3, 4.5, T.linU(0, 100, 0, 190, [[0, 0], [1, 0.6]])) + V.cloud(690, 150, 260, 90, 7, 4.5, T.linU(0, 70, 0, 150, [[0, 0], [1, 0.6]])) + V.cloud(700, 420, 240, 80, 9, 4.5, T.linU(0, 350, 0, 420, [[0, 0], [1, 0.5]]));
        /* colline lontane */
        t += V.shape('-10,650! 140,600 300,628 470,590 640,622 800,584 1010,620! 1010,1010! -10,1010!', T.linU(0, 590, 0, 760, [[0, 0.2], [1, 0.45]]));
        t += V.shape('-10,720! 180,690 380,714 600,690 820,716 1010,696! 1010,1010! -10,1010!', T.linU(0, 690, 0, 860, [[0, 0.32], [1, 0.6]]));
        /* il poggio */
        t += V.shape('-10,930! 120,880 300,800 500,770 700,800 880,880 1010,930! 1010,1010! -10,1010!', T.linU(200, 760, 800, 1000, [[0, 0.08], [1, 0.55]]));
        t += T.ombra(730, 880, 250, 34, 14, 1, 0.5);
        /* palo: fianco in ombra, faccia davanti */
        const dx = 26, dy = -14;
        t += A.path(poly([[545, 120], [545 + dx, 120 + dy], [545 + dx, 820 + dy], [545, 820]]), T.flat(0.95));
        t += A.path(poly([[455, 120], [545, 120], [545 + dx, 120 + dy], [455 + dx, 120 + dy]]), T.flat(0.02));
        t += A.rect(455, 120, 90, 700, 0, T.lin(0, [[0, 0.2], [0.5, 0.36], [1, 0.6]]));
        t += A.thin(V.line('478,150 482,210 476,270') + V.line('520,160 516,220 522,280') + V.line('476,420 482,520 474,620 480,720') + V.line('500,400 506,480 498,560') + V.line('522,440 526,560 518,680 524,760'), 2.8);
        t += A.ellipse(500, 640, 17, 24, 0, T.rad(0.5, 0.5, 0.5, [[0, 0.9], [1, 0.4]]));
        /* braccio: testa, sopra, davanti */
        t += A.path(poly([[760, 300], [760 + dx, 300 + dy], [760 + dx, 380 + dy], [760, 380]]), T.rad(0.5, 0.5, 0.6, [[0, 0.6], [1, 1]]));
        t += A.path(poly([[240, 300], [760, 300], [760 + dx, 300 + dy], [240 + dx, 300 + dy]]), T.flat(0.03));
        t += A.rect(240, 300, 520, 80, 0, T.lin(90, [[0, 0.16], [0.5, 0.34], [1, 0.62]]));
        t += A.thin(V.line('262,322 330,318 400,324') + V.line('280,356 360,352 430,358') + V.line('580,322 650,326 730,320') + V.line('590,356 660,352 740,358'), 2.8);
        t += A.ellipse(640, 340, 22, 15, 0, T.rad(0.5, 0.5, 0.5, [[0, 0.9], [1, 0.4]]));
        /* corda che lega i due legni */
        t += A.clip('M400 300L600 300L600 380L400 380Z', A.band('M434 290L566 390', 17, 4) + A.band('M566 290L434 390', 17, 4));
        /* telo bianco sulle braccia */
        const lt = T.lin(0, [[0, 0.02], [0.5, 0.2], [1, 0.65]]);
        t += V.shape('284,286! 350,286! 352,400 338,520 318,496 296,526 286,410', lt) + V.line('318,290 320,400 318,496');
        t += V.shape('652,286! 718,286! 722,420 716,560 690,536 664,566 654,430', lt) + V.line('686,290 690,420 690,536');
        const swag = V.sm('350,300! 400,372 500,404 600,372 652,300! 654,372 596,452 500,486 404,452 350,372', true);
        t += V.vol(swag, T.linU(0, 300, 0, 490, [[0, 0], [0.5, 0.15], [1, 0.7]]), T.ombra(500, 420, 150, 16, 0, 0.8) + T.ombra(500, 456, 120, 12, 0, 0.6));
        t += V.line('350,336 402,412 500,446 598,412 654,336');
        /* sassi alla base */
        for (const [x, y, rx, ry, sd] of [[380, 800, 62, 40, 1], [620, 806, 64, 40, 2], [330, 858, 56, 34, 3], [676, 866, 60, 36, 4], [444, 822, 50, 36, 5], [560, 828, 52, 36, 6], [500, 866, 78, 44, 7], [398, 896, 60, 34, 8], [606, 900, 62, 34, 9], [258, 904, 46, 28, 10], [772, 916, 48, 28, 11]])
          t += A.path(V.blob(x, y, rx, ry, sd), T.palla());
        /* ciuffi d'erba */
        for (const [x, y, h, sd] of [[130, 986, 60, 2], [880, 988, 60, 4], [60, 990, 44, 8], [330, 990, 46, 9], [660, 992, 46, 5], [950, 992, 40, 6], [210, 960, 40, 3], [800, 966, 40, 7]]) t += fili(x, y, h, sd);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },
    /* ---------- 10 ---------- */
    { id: 'grigi-corona', title: 'La corona del re', level: 3, ref: 'Apocalisse 19,16', text: 'Re dei re e Signore dei signori.',
      make() {
        const T = V.tono('kr'), cx = 500, RX = 230, RY = 56;
        /* nicchia di pietra */
        let t = A.rect(-10, -10, 1020, 1020, 0, T.flat(0.5) + NS);
        t += A.circle(500, 600, 520, T.radU(500, 520, 540, [[0, 0.25], [0.6, 0.6], [1, 1]]));
        t += arch(T, 500, 600, 520, 584, 196, 344, 13, (f) => 0.15 + 0.5 * f);
        /* mensola con i dentelli */
        t += A.rect(-10, 800, 1020, 220, 0, T.linU(0, 880, 0, 1010, [[0, 0.75], [1, 0.4]]));
        for (let i = 0; i < 17; i++) t += A.rect(-22 + i * 62, 852, 40, 30, 0, T.lin(90, [[0, 0.05], [1, 0.4]]));
        t += A.rect(-10, 882, 1020, 14, 0, T.flat(0.3) + NS) + A.open('M-10 882L1010 882');
        t += A.rect(-10, 810, 1020, 42, 0, T.cilH()) + A.rect(-10, 752, 1020, 58, 0, T.linU(0, 752, 0, 810, [[0, 0.35], [1, 0]]));
        /* cuscino con le nappe */
        t += T.ombra(520, 806, 330, 22, 0, 1, 0.6);
        for (const g of [-1, 1]) {
          t += A.circle(cx + g * 304, 700, 17, T.palla()) + V.shape([[cx + g * 318, 706, 1], [cx + g * 366, 694, 0], [cx + g * 372, 742, 0], [cx + g * 322, 734, 1]], T.lin(90, [[0, 0.1], [1, 0.8]]));
        }
        const cu = V.sm('214,694! 300,672 500,664 700,672 786,694! 798,750 786,808! 700,822 500,830 300,822 214,808! 202,750', true);
        t += V.vol(cu, T.rad(0.4, 0.3, 0.85, [[0, 0.1], [0.5, 0.4], [1, 1]]), T.ombra(540, 716, 260, 40, 0, 1, 0.5));
        t += V.line('246,712 300,700 500,692 700,700 754,712 762,750 754,790 700,800 500,806 300,800 246,790 238,750 246,712');
        /* berretto di velluto dentro la corona */
        const dome = '272,556 284,440 356,340 436,292 500,280 564,292 644,340 716,440 728,556';
        t += A.path(V.sm(dome, false) + `A${RX} ${RY} 0 0 1 272 556Z`, T.radU(430, 380, 330, [[0, 0.3], [0.6, 0.8], [1, 1]]));
        /* fascia d'oro: campo, bordi, castoni e gemme */
        const gold = T.linU(270, 0, 730, 0, [[0, 0.75], [0.2, 0.12], [0.45, 0.4], [0.8, 1], [1, 0.75]]), gold2 = T.linU(270, 0, 730, 0, [[0, 0.5], [0.2, 0], [0.45, 0.2], [0.8, 0.8], [1, 0.55]]);
        const strip = (y0, y1) => `M270 ${y0}L270 ${y1}A${RX} ${RY} 0 0 0 730 ${y1}L730 ${y0}A${RX} ${RY} 0 0 1 270 ${y0}Z`;
        t += A.path(strip(556, 640), gold) + A.path(strip(556, 574), gold2) + A.path(strip(622, 640), gold2);
        const bp = (deg, y) => [cx + RX * Math.sin((deg * PI) / 180), y + RY * Math.cos((deg * PI) / 180)];
        for (const d of [-64, -39.5, -13.5, 13.5, 39.5, 64]) { const a = bp(d, 574), b = bp(d, 622); t += A.open(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`); }
        t += A.ellipse(...bp(0, 598), 34, 30, 0, T.palla()) + A.ellipse(bp(0, 598)[0] - 8, bp(0, 598)[1] - 8, 15, 11, 0, T.flat(0));
        for (const d of [-27, 27]) { const c = bp(d, 598); t += A.path(poly([[c[0], c[1] - 31], [c[0] + 22, c[1]], [c[0], c[1] + 31], [c[0] - 22, c[1]]]), T.lin(20, [[0, 0], [1, 0.9]])); }
        for (const d of [-52, 52]) { const c = bp(d, 598); t += A.ellipse(c[0], c[1], 16, 30, 0, T.palla()); }
        /* fioroni sul bordo */
        for (const d of [-42, -18, 18, 42]) {
          const b = bp(d, 558), hw = Math.max(21, 30 * Math.cos((d * PI) / 180));
          t += A.path(V.petal(b[0], b[1] + 4, 108, hw, -90, { a: 0.55, b0: 0.5 }), T.lin(0, [[0, 0.05], [1, 0.75]])) + A.circle(b[0], b[1] - 112, 14, T.palla());
        }
        /* archi di perle, globo e croce */
        const pearl = (list, r) => list.map((p) => A.circle(p[0], p[1], r, T.palla())).join('');
        t += pearl(V.spread('272,548 284,440 356,340 436,292 486,280', 12), 19) + pearl(V.spread('728,548 716,440 644,340 564,292 514,280', 12), 19);
        t += pearl([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [500, 300 + i * 41]), 20);
        t += A.ellipse(500, 272, 46, 15, 0, T.cilV()) + A.cross(500, 108, 64, 96, 64, 22);
        t += A.circle(500, 228, 42, T.palla()) + A.open('M459 220Q500 244 541 220');
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    /* ---------- 11 ---------- */
    { id: 'grigi-pozzo', title: 'Il pozzo', level: 3, ref: 'Giovanni 4,14', text: 'Chi beve dell’acqua che io gli darò non avrà più sete.',
      make() {
        const T = V.tono('po'), cx = 500;
        /* cielo, colline, case lontane */
        let t = A.rect(-10, -10, 1020, 560, 0, T.linU(0, 0, 0, 520, [[0, 0.5], [1, 0.05]]) + NS);
        t += V.cloud(40, 150, 240, 80, 4, 4, T.linU(0, 70, 0, 150, [[0, 0], [1, 0.5]])) + V.cloud(770, 110, 210, 70, 9, 4, T.linU(0, 40, 0, 110, [[0, 0], [1, 0.5]]));
        t += V.shape('-10,470! 140,430 300,452 470,420 640,448 820,416 1010,450! 1010,700! -10,700!', T.linU(0, 420, 0, 560, [[0, 0.2], [1, 0.45]]));
        t += A.path(poly([[830, 452], [862, 440], [862, 506], [830, 520]]), T.flat(0.9)) + A.rect(750, 452, 80, 68, 0, T.lin(0, [[0, 0.15], [1, 0.4]])) + A.rect(778, 480, 24, 40, 0, 'fill="#111"');
        t += A.path(poly([[944, 470], [974, 460], [974, 520], [944, 532]]), T.flat(0.9)) + A.rect(880, 470, 64, 62, 0, T.lin(0, [[0, 0.15], [1, 0.4]])) + A.rect(900, 494, 22, 38, 0, 'fill="#111"');
        t += V.shape('-10,560! 160,520 360,546 560,516 760,548 1010,522! 1010,720! -10,720!', T.linU(0, 520, 0, 700, [[0, 0.3], [1, 0.6]]));
        /* terreno e lastricato ad anello */
        t += A.rect(-10, 640, 1020, 380, 0, T.linU(0, 640, 0, 1000, [[0, 0.45], [0.4, 0.15], [1, 0.02]]));
        const E = (rx, ry, a) => [cx + rx * Math.cos((a * PI) / 180), 800 + ry * Math.sin((a * PI) / 180)];
        for (let i = 0; i < 16; i++) {
          const a0 = i * 22.5, a1 = a0 + 22.5, A0 = E(300, 86, a0), A1 = E(300, 86, a1), B1 = E(452, 130, a1), B0 = E(452, 130, a0);
          t += A.path(`M${n(A0[0])} ${n(A0[1])}A300 86 0 0 1 ${n(A1[0])} ${n(A1[1])}L${n(B1[0])} ${n(B1[1])}A452 130 0 0 0 ${n(B0[0])} ${n(B0[1])}Z`, stone(T, 0.12 + 0.3 * (0.5 + 0.5 * Math.cos(((a0 + 11) * PI) / 180)) + (i % 3) * 0.06));
        }
        t += T.ombra(760, 812, 230, 44, 4, 1, 0.5);
        /* palma */
        for (const [a, l, b] of [[-196, 190, -70], [14, 170, 66], [-170, 214, -60], [-12, 196, 56], [-144, 222, -44], [-38, 210, 40], [-116, 214, -22], [-64, 208, 22], [-90, 190, 0]])
          t += A.path(V.petal(118, 334, l, 22, a, { a: 0.4, bend: b }), T.lin(a < -90 ? 160 : 20, [[0, 0.7], [1, 0.1]]));
        t += A.path(V.tube('104,700 112,560 120,440 118,330', [50, 40, 34, 30]), T.cilV());
        for (const y of [390, 450, 510, 570, 632]) t += A.open(`M${n(100 + (y - 330) * -0.02)} ${y}Q${n(116 - (y - 330) * 0.03)} ${y + 12} ${n(134 - (y - 330) * 0.02)} ${y}`);
        /* pali ai lati del pozzo */
        t += beam(T, 302, 256, 302, 792, 36, 1) + beam(T, 698, 256, 698, 792, 36, 1);
        /* canna del pozzo: un cilindro di pietre */
        const wall = `M310 560L310 760A190 54 0 0 0 690 760L690 560A190 54 0 0 1 310 560Z`;
        let jn = '';
        for (let c = 1; c < 4; c++) jn += A.open(`M310 ${560 + c * 50}A190 54 0 0 0 690 ${560 + c * 50}`);
        for (let c = 0; c < 4; c++) for (let j = -2; j <= 2; j++) {
          const th = ((j * 30 + (c % 2 ? 15 : 0)) * PI) / 180, x = cx + 190 * Math.sin(th), y = 560 + c * 50 + 54 * Math.cos(th);
          jn += A.open(`M${n(x)} ${n(y)}L${n(x)} ${n(y + 50)}`);
        }
        t += V.vol(wall, T.linU(310, 0, 690, 0, [[0, 0.5], [0.24, 0.05], [0.55, 0.4], [0.85, 1], [1, 0.75]]), T.ombra(500, 620, 200, 22, 0, 0.7) + jn);
        /* bordo: corona di pietre e bocca scura */
        t += A.path(`M295 552L295 566A205 58 0 0 0 705 566L705 552Z`, T.linU(295, 0, 705, 0, [[0, 0.5], [0.3, 0.1], [0.8, 0.9], [1, 0.7]]));
        t += A.ellipse(cx, 552, 205, 58, 0, T.linU(295, 500, 705, 600, [[0, 0], [1, 0.35]]));
        for (let i = 0; i < 12; i++) { const a = ((i * 30 + 15) * PI) / 180, p = [cx + 205 * Math.cos(a), 552 + 58 * Math.sin(a)], q = [cx + 150 * Math.cos(a), 552 + 40 * Math.sin(a)]; t += A.open(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`); }
        t += A.ellipse(cx, 552, 150, 40, 0, T.lin(0, [[0, 1], [0.6, 0.85], [1, 0.5]]));
        /* pali, tettuccio di coppi, rullo con la corda */
        const roof = [[274, 150], [726, 150], [760, 256], [240, 256]];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
          const u0 = (c + (r % 2 ? 0.5 : 0)) / 9, u1 = Math.min(1, u0 + 1 / 9);
          if (r % 2 && c === 0) t += A.path(poly([inQ(roof, 0, r / 3), inQ(roof, 0.5 / 9, r / 3), inQ(roof, 0.5 / 9, (r + 1) / 3), inQ(roof, 0, (r + 1) / 3)]), T.lin(90, [[0, 0.05], [1, 0.6]]));
          t += A.path(poly([inQ(roof, u0, r / 3), inQ(roof, u1, r / 3), inQ(roof, u1, (r + 1) / 3), inQ(roof, u0, (r + 1) / 3)]), T.lin(90, [[0, 0.05 + c * 0.03], [1, 0.5 + c * 0.05]]));
        }
        t += A.rect(262, 134, 476, 18, 8, T.cilH()) + A.rect(240, 256, 520, 16, 0, T.lin(90, [[0, 0.5], [1, 1]]));
        t += A.rect(276, 386, 448, 30, 14, T.cilH());
        for (let i = 0; i < 5; i++) t += A.path(poly([[446 + i * 22, 384], [468 + i * 22, 384], [462 + i * 22, 418], [440 + i * 22, 418]]), T.cilH(0.7));
        t += A.band('M724 401L770 401L770 452', 13, 4) + A.circle(770, 462, 13, T.palla());
        t += A.band('M500 418L500 462', 13, 4);
        /* secchio appeso */
        t += A.band('M452 492C458 446 542 446 548 492', 9, 4) + secchio(T, 500, 492, 100, 76, 3);
        /* anfora accanto al pozzo */
        t += T.ombra(880, 934, 90, 18, 0, 1, 0.5);
        t += A.band('M826 742C790 738 786 790 818 800', 13, 4) + A.band('M878 742C914 738 918 790 886 800', 13, 4);
        t += V.shape('826,724! 878,724! 880,760 916,820 912,884 876,930 828,930 792,884 788,820 824,760', T.palla());
        t += A.open('M790 836Q852 852 914 836') + A.open('M800 880Q852 894 904 880') + A.rect(816, 704, 72, 22, 8, T.cilV());
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    /* ---------- 12 ---------- */
    { id: 'grigi-rotolo', title: 'Il rotolo e la lampada', level: 2, ref: 'Salmo 119,105', text: 'Lampada per i miei passi è la tua parola, luce sul mio cammino.',
      make() {
        const T = V.tono('ro');
        /* muro e tavolo */
        let t = blocks(T, [[-10, -10], [1010, -10], [1010, 236], [-10, 236]], 2, 4, (u, v) => 0.7 - 0.25 * v, { seed: 8, vary: 0.05 });
        t += A.rect(-10, 236, 1020, 790, 0, T.linU(0, 236, 0, 1000, [[0, 0.55], [0.2, 0.2], [1, 0.05]]));
        t += A.open('M-10 300L1010 300') + A.open('M-10 880L1010 880') + A.open('M610 236L610 300') + A.open('M90 880L60 1010') + A.open('M930 880L960 1010');
        t += T.ombra(540, 800, 400, 60, 0, 1, 0.6);
        /* calamaio e penna */
        t += T.ombra(196, 300, 80, 16, 0, 1, 0.5);
        const quill = V.pen(140, 232, 1, -24);
        t += quill.shape('0,0! -30,-60 -34,-140 -10,-220 0,-244! 4,-150 2,-70', T.lin(0, [[0, 0.5], [1, 0.05]])) + quill.shape('0,0! 2,-70 4,-150 0,-244! 22,-200 30,-130 24,-56', T.lin(0, [[0, 0.1], [1, 0.7]]));
        t += A.path('M92 232L92 286A54 15 0 0 0 200 286L200 232Z', T.cilV()) + A.ellipse(146, 232, 54, 15, 0, T.lin(0, [[0, 0.2], [1, 0.7]])) + A.ellipse(146, 233, 34, 9, 0, 'fill="#111"');
        t += A.open('M92 262A54 15 0 0 0 200 262');
        /* lampada a olio */
        const lx = 800, ly = 250;
        t += T.ombra(lx + 20, ly + 44, 130, 18, 0, 1, 0.5) + T.luce(lx - 132, ly - 60, 150, 150, 0, 0.9);
        t += A.band(`M${lx + 96} ${ly - 14}C${lx + 150} ${ly - 30} ${lx + 150} ${ly + 30} ${lx + 100} ${ly + 16}`, 13, 4);
        t += V.shape(`${lx - 148},${ly - 20}! ${lx - 100},${ly - 30} ${lx - 40},${ly - 44} ${lx + 40},${ly - 44} ${lx + 100},${ly - 20} ${lx + 108},${ly + 10} ${lx + 70},${ly + 36} ${lx - 30},${ly + 40} ${lx - 100},${ly + 20} ${lx - 150},${ly - 4}!`, T.rad(0.4, 0.3, 0.8, [[0, 0], [0.5, 0.3], [1, 1]]));
        t += A.ellipse(lx + 6, ly - 40, 44, 12, 0, T.lin(0, [[0, 0.8], [1, 0.3]])) + A.rect(lx - 56, ly + 34, 112, 16, 6, T.cilV());
        t += V.shape(`${lx - 146},${ly - 96}! ${lx - 128},${ly - 50} ${lx - 134},${ly - 24} ${lx - 148},${ly - 16} ${lx - 162},${ly - 24} ${lx - 166},${ly - 50}`, T.flat(0.1));
        t += V.shape(`${lx - 147},${ly - 62}! ${lx - 139},${ly - 40} ${lx - 147},${ly - 24} ${lx - 155},${ly - 40}`, T.flat(0));
        /* il rotolo: foglio e due rulli */
        const sheet = V.sm('214,352! 360,366 500,370 640,366 786,352! 800,540 818,760! 660,780 500,786 340,780 182,760! 200,540', true);
        t += V.vol(sheet, T.linU(190, 0, 810, 0, [[0, 0.75], [0.1, 0.2], [0.32, 0.02], [0.7, 0.06], [0.9, 0.35], [1, 0.8]]), T.ombra(500, 800, 300, 40, 0, 0.5));
        /* fregi: iniziali, tralcio, righe di scrittura */
        for (const x of [262, 532]) {
          t += A.rect(x, 404, 64, 64, 6, T.lin(45, [[0, 0], [1, 0.4]])) + V.shape(`${x + 32},${414}! ${x + 48},${440} ${x + 32},${458} ${x + 16},${440}`, T.flat(0.5));
          let w = '';
          for (let i = 0; i < 7; i++) { const yy = 420 + i * 46 + (i < 2 ? 0 : 0), x0 = i < 2 ? x + 84 : x, x1 = x + 200; w += V.line([[x0, yy + 30], [x0 + (x1 - x0) * 0.3, yy + 26], [x0 + (x1 - x0) * 0.62, yy + 33], [x1 - (i === 6 ? 60 : 0), yy + 29]]); }
          t += A.thin(w, 3);
        }
        t += V.line('500,400 494,480 506,560 494,640 502,740');
        for (const [y, g] of [[430, -1], [486, 1], [544, -1], [600, 1], [658, -1], [712, 1]]) t += V.leaf(500, y + 20, 40, 15, g < 0 ? -150 : -30, { rib: false, extra: T.lin(0, [[0, 0.1], [1, 0.6]]) });
        const roll = (xt, xb, g) => {
          let s = '';
          /* manici: gambo e pomolo, in alto e in basso */
          s += A.rect(xt - 9, 286, 18, 44, 0, T.cilV()) + A.circle(xt, 276, 19, T.palla());
          s += A.rect(xb - 11, 800, 22, 50, 0, T.cilV()) + A.circle(xb, 864, 24, T.palla());
          s += A.path(poly([[xt - 40, 330], [xt + 40, 330], [xb + 48, 790], [xb - 48, 790]]) , T.cilV());
          s += A.ellipse(xb, 790, 48, 15, 0, T.lin(0, [[0, 0.3], [1, 0.8]])) + A.thin(A.open(`M${xb - 30} 790A30 9 0 1 1 ${xb + 30} 791A20 6 0 1 1 ${xb - 12} 790`), 2.8);
          s += A.ellipse(xt, 330, 40, 11, 0, T.lin(0, [[0, 0.1], [1, 0.5]]));
          return s;
        };
        t += roll(214, 180, -1) + roll(786, 820, 1);
        return A.svg(t, { sw: 4.5, defs: T.out() });
      } },
    /* ---------- 13 ---------- */
    { id: 'grigi-chiesa', title: 'La chiesetta di pietra', level: 3, ref: 'Salmo 122,1', text: 'Quale gioia, quando mi dissero: andremo alla casa del Signore!',
      make() {
        const T = V.tono('ch');
        let t = A.rect(-10, -10, 1020, 760, 0, T.linU(0, 0, 0, 700, [[0, 0.5], [1, 0.05]]) + NS);
        t += V.cloud(560, 150, 260, 90, 3, 4, T.linU(0, 60, 0, 150, [[0, 0], [1, 0.5]])) + V.cloud(30, 110, 220, 76, 6, 4, T.linU(0, 34, 0, 110, [[0, 0], [1, 0.5]])) + V.cloud(800, 300, 190, 64, 8, 4, T.linU(0, 236, 0, 300, [[0, 0], [1, 0.5]]));
        t += V.shape('-10,640! 120,600 300,628 480,590 660,620 840,584 1010,612! 1010,800! -10,800!', T.linU(0, 590, 0, 720, [[0, 0.2], [1, 0.4]]));
        t += V.shape('-10,720! 200,690 420,712 640,690 860,714 1010,700! 1010,1020! -10,1020!', T.linU(0, 690, 0, 1000, [[0, 0.4], [0.4, 0.15], [1, 0.03]]));
        t += T.ombra(800, 840, 280, 50, -8, 1, 0.5);
        /* cipressi */
        t += A.rect(62, 780, 16, 40, 0, T.cilV()) + A.path(V.petal(70, 790, 350, 36, -90, { a: 0.36 }), T.lin(0, [[0, 0.2], [0.4, 0.5], [1, 1]]));
        t += A.rect(124, 790, 14, 34, 0, T.cilV()) + A.path(V.petal(131, 800, 250, 28, -90, { a: 0.36 }), T.lin(0, [[0, 0.2], [0.4, 0.5], [1, 1]]));
        /* fianco in ombra, con tre finestre */
        const sideQ = [[520, 440], [880, 513], [880, 754], [520, 820]];
        t += blocks(T, sideQ, 8, 5, (u, v) => 0.66 + 0.2 * u + 0.1 * v, { seed: 7, pw: 0.82, vary: 0.05 });
        for (const u of [0.2, 0.5, 0.78]) {
          const w = 0.07, P = [[u - w, 0.62, 1], [u - w, 0.36, 0], [u, 0.25, 0], [u + w, 0.36, 0], [u + w, 0.62, 1]].map((p) => { const q = inQ(sideQ, p[0], p[1]); return [q[0], q[1], p[2]]; });
          t += V.shape(P, T.lin(0, [[0, 1], [1, 0.7]]));
        }
        /* tetto di coppi */
        const roofQ = [[350, 270], [745, 397], [880, 513], [520, 440]];
        let tk = '';
        for (let r = 0; r < 4; r++) {
          t += A.path(poly([inQ(roofQ, 0, r / 4), inQ(roofQ, 1, r / 4), inQ(roofQ, 1, (r + 1) / 4), inQ(roofQ, 0, (r + 1) / 4)]), T.linU(350, 0, 880, 0, [[0, 0.12 + r * 0.05], [1, 0.6 + r * 0.08]]));
          for (let c = 1; c < 7; c++) { const u = Math.pow((c - (r % 2 ? 0.5 : 0)) / 6.6, 0.85), p0 = inQ(roofQ, u, r / 4 + 0.07), p1 = inQ(roofQ, u, (r + 1) / 4 - 0.07); tk += A.open(`M${n(p0[0])} ${n(p0[1])}L${n(p1[0])} ${n(p1[1])}`); }
        }
        t += A.thin(tk, 3);
        /* facciata: intonaco in alto, pietre in basso */
        const fac = poly([[180, 820], [180, 440], [306, 314], [306, 150], [394, 150], [394, 314], [520, 440], [520, 820]]);
        t += A.path(fac, T.linU(180, 150, 520, 500, [[0, 0.02], [1, 0.32]]) + NS);
        t += blocks(T, [[180, 440], [520, 440], [520, 820], [180, 820]], 8, 4, (u, v) => 0.12 + 0.16 * u + 0.1 * v, { seed: 11 });
        t += A.open(fac);
        /* campanile a vela */
        t += A.path(poly([[292, 152], [350, 100], [408, 152]]), T.lin(0, [[0, 0.1], [1, 0.7]])) + A.cross(350, 26, 46, 74, 46, 15);
        t += A.path(doorD(350, 206, 32, 274), T.lin(0, [[0, 1], [1, 0.75]]));
        t += V.shape('350,190 362,198 366,234 376,248 324,248 334,234 338,198', T.palla());
        /* rosone */
        const rp = (r, a) => n(350 + Math.cos(a) * r) + ' ' + n(392 + Math.sin(a) * r);
        t += A.circle(350, 392, 64, T.lin(45, [[0, 0], [1, 0.5]])) + A.circle(350, 392, 49, T.flat(0.9));
        for (let i = 0; i < 8; i++) { const a0 = (i * PI) / 4, a1 = ((i + 1) * PI) / 4; t += A.path(`M${rp(14, a0)}L${rp(49, a0)}A49 49 0 0 1 ${rp(49, a1)}L${rp(14, a1)}A14 14 0 0 0 ${rp(14, a0)}Z`, T.flat(i % 2 ? 0.95 : 0.6)); }
        t += A.circle(350, 392, 15, T.flat(0.3));
        /* portale */
        t += A.rect(260, 690, 32, 130, 0, T.lin(0, [[0, 0], [1, 0.3]])) + A.rect(408, 690, 32, 130, 0, T.lin(0, [[0, 0.1], [1, 0.4]])) + A.open('M260 756L292 756M408 756L440 756');
        t += arch(T, 350, 690, 58, 90, 180, 360, 9, (f) => 0.05 + 0.4 * f);
        const door = doorD(350, 690, 58, 820);
        t += A.path(door, T.linU(292, 0, 408, 0, [[0, 0.95], [0.45, 0.6], [0.5, 0.9], [1, 0.7]])) + A.open('M350 632L350 820');
        t += A.thin(A.open('M321 650L321 812M379 650L379 812'), 2.8) + A.dot(340, 740, 5) + A.dot(360, 740, 5);
        /* gradini e vialetto */
        t += A.path(poly([[252, 820], [448, 820], [458, 834], [242, 834]]), T.flat(0.02)) + A.rect(242, 834, 216, 20, 0, T.lin(90, [[0, 0.3], [1, 0.6]]));
        t += A.path(poly([[230, 854], [470, 854], [482, 870], [218, 870]]), T.flat(0.04)) + A.rect(218, 870, 264, 22, 0, T.lin(90, [[0, 0.3], [1, 0.6]]));
        t += blocks(T, [[250, 892], [450, 892], [580, 1010], [120, 1010]], 3, 2, (u, v) => 0.3 - 0.2 * v + 0.1 * u, { seed: 5, jit: 0.1 });
        /* cespugli */
        for (const [x, y, rx, ry, k] of [[900, 856, 70, 56, 9], [826, 900, 60, 46, 8], [916, 940, 56, 40, 8], [86, 904, 62, 44, 8]]) t += T.ombra(x + 20, y + ry - 6, rx, 12, 0, 1, 0.5) + A.path(A.scallop(x, y, rx, ry, k, 0.6, k * 0.3), T.palla());
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    /* ---------- 14 ---------- */
    { id: 'grigi-ponte', title: 'Il ponte romano', level: 3,
      make() {
        const T = V.tono('pn'), SP = 640, VP = [500, 600], ARC = [[190, 112, 11], [500, 132, 13], [810, 112, 11]];
        /* cielo, colline, pini */
        let t = A.rect(-10, -10, 1020, 420, 0, T.linU(0, 0, 0, 380, [[0, 0.5], [1, 0.05]]) + NS);
        t += V.cloud(120, 130, 250, 86, 4, 4, T.linU(0, 44, 0, 130, [[0, 0], [1, 0.5]])) + V.cloud(640, 100, 230, 78, 7, 4, T.linU(0, 22, 0, 100, [[0, 0], [1, 0.5]]));
        t += V.shape('-10,290! 150,240 330,270 520,226 700,262 880,230 1010,256! 1010,420! -10,420!', T.linU(0, 226, 0, 360, [[0, 0.22], [1, 0.45]]));
        for (const [x, y] of [[84, 300], [930, 290]]) {
          t += A.path(V.tube([[x, y + 90], [x + 6, y + 40], [x, y]], [20, 16, 14]), T.cilV());
          for (const [ox, oy, rx, ry, k] of [[-44, -6, 52, 30, 8], [40, -10, 56, 32, 8], [0, -36, 62, 34, 9]]) t += A.path(A.scallop(x + ox, y + oy, rx, ry, k, 0.6, k * 0.3), T.palla());
        }
        /* quello che si vede attraverso le arcate */
        const land = () => A.rect(-10, 380, 1020, 340, 0, T.linU(0, 400, 0, 700, [[0, 0.02], [0.5, 0.15], [1, 0.3]]) + NS) +
          V.shape('-10,560! 160,530 340,548 520,524 700,546 880,522 1010,540! 1010,640! -10,640!', T.linU(0, 524, 0, 620, [[0, 0.3], [1, 0.55]])) +
          V.shape('-10,622! 250,606 500,618 750,604 1010,620! 1010,720! -10,720!', T.linU(0, 606, 0, 700, [[0, 0.1], [1, 0.4]]));
        /* fronte del ponte: filari di pietre */
        t += blocks(T, [[-10, 366], [1010, 366], [1010, 700], [-10, 700]], 6, 6, (u, v) => 0.2 + 0.22 * u + 0.12 * v, { seed: 13 });
        /* parapetto leggermente a schiena d'asino */
        const yt = (x) => 322 + 34 * Math.pow((x - 500) / 510, 2), top = [-10, 245, 500, 755, 1010].map((x) => [x, yt(x), 0]), bot = top.slice().reverse().map((p) => [p[0], p[1] + 44, 0]);
        top[0][2] = top[4][2] = bot[0][2] = bot[4][2] = 1;
        const par = V.sm(top.concat(bot), true);
        let caps = '';
        for (let x = 60; x < 1000; x += 88) caps += A.open(`M${x} ${n(yt(x))}L${x} ${n(yt(x) + 44)}`);
        t += V.vol(par, T.linU(0, 322, 0, 400, [[0, 0], [1, 0.4]]), caps);
        /* arcate: intradosso in ombra, veduta, conci */
        for (const [cx, r, k] of ARC) {
          const front = doorD(cx, SP, r, 704), bx = VP[0] + (cx - VP[0]) * 0.93, by = VP[1] + (SP - VP[1]) * 0.93, br = r * 0.93, back = doorD(bx, by, br, 704);
          t += A.path(front, T.linU(cx - r, 0, cx + r, 0, [[0, 0.75], [0.5, 0.95], [1, 1]]) + NS) + A.clip(front, A.clip(back, land()) + A.open(back)) + A.open(`M${cx - r} 704L${cx - r} ${SP}A${r} ${r} 0 0 1 ${cx + r} ${SP}L${cx + r} 704`);
          t += arch(T, cx, SP, r, r + 34, 180, 360, k, (f) => 0.08 + 0.45 * f);
        }
        /* imposte e rostri delle pile */
        for (const [x0, x1] of [[-10, 78], [302, 368], [632, 698], [922, 1010]]) t += A.rect(x0 - 6, SP - 2, x1 - x0 + 12, 20, 0, T.lin(90, [[0, 0], [1, 0.4]]));
        for (const px of [335, 665]) {
          t += A.path(poly([[px - 33, 658], [px, 658], [px, 728], [px - 33, 704]]), T.lin(0, [[0, 0.05], [1, 0.3]])) + A.path(poly([[px, 658], [px + 33, 658], [px + 33, 704], [px, 728]]), T.lin(0, [[0, 0.7], [1, 1]]));
        }
        /* acqua: riflessi, increspature, sassi, canne */
        const water = 'M-10 704L1010 704L1010 1010L-10 1010Z';
        let wt = T.ombra(500, 716, 620, 50, 0, 0.9, 0.5);
        for (const [cx, r] of ARC) wt += A.path(`M${cx - r * 0.93} 704A${r * 0.93} ${n(r * 0.5)} 0 0 0 ${cx + r * 0.93} 704Z`, T.lin(90, [[0, 0.1], [1, 0.02]]));
        wt += V.line('-10,800 130,792 270,804 420,794 570,806 720,794 870,806 1010,796') + V.line('-10,868 150,876 310,864 470,876 630,866 790,878 1010,868') + V.line('-10,940 170,932 340,944 510,934 680,946 850,936 1010,944');
        t += A.path(water, T.linU(0, 704, 0, 1000, [[0, 0.6], [0.3, 0.3], [1, 0.08]]) + NS) + A.clip(water, wt) + A.open('M-10 704L1010 704');
        for (const [x, y, rx, ry, sd] of [[640, 906, 52, 26, 3], [860, 838, 44, 22, 5], [420, 974, 48, 22, 7]]) t += A.path(V.blob(x, y, rx, ry, sd), T.palla());
        for (const [x, top2, lean] of [[70, 742, -14], [122, 716, 6], [176, 760, 18], [228, 734, -4]]) {
          t += A.band(V.sm([[x, 1014], [x + lean * 0.4, (1014 + top2) / 2], [x + lean, top2 + 60]]), 9, 4) + A.ellipse(x + lean, top2 + 32, 12, 36, lean * 0.6, T.cilV());
        }
        t += A.path(V.petal(30, 1014, 200, 18, -112, { a: 0.4, bend: -30, b0: 0.6 }), T.lin(0, [[0, 0.6], [1, 0.1]])) + A.path(V.petal(276, 1014, 180, 18, -62, { a: 0.4, bend: 30, b0: 0.6 }), T.lin(0, [[0, 0.1], [1, 0.7]]));
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    /* ---------- 15 ---------- */
    { id: 'grigi-campanile', title: 'Il campanile', level: 3,
      make() {
        const T = V.tono('cm');
        let t = A.rect(-10, -10, 1020, 780, 0, T.linU(0, 0, 0, 720, [[0, 0.5], [1, 0.05]]) + NS);
        t += V.cloud(40, 190, 250, 86, 5, 4, T.linU(0, 104, 0, 190, [[0, 0], [1, 0.5]])) + V.cloud(690, 150, 260, 90, 2, 4, T.linU(0, 60, 0, 150, [[0, 0], [1, 0.5]])) + V.cloud(130, 420, 180, 60, 9, 4, T.linU(0, 360, 0, 420, [[0, 0], [1, 0.5]]));
        t += A.thin(V.line('610,330 626,318 640,332 654,318 670,330') + V.line('700,400 714,390 726,402 738,390 752,400') + V.line('250,300 264,290 276,302 288,290 302,300'), 3);
        t += V.shape('-10,660! 140,620 320,648 500,610 700,640 860,606 1010,636! 1010,820! -10,820!', T.linU(0, 606, 0, 740, [[0, 0.2], [1, 0.42]]));
        t += V.shape('-10,760! 220,730 440,752 660,730 860,754 1010,740! 1010,1020! -10,1020!', T.linU(0, 730, 0, 1000, [[0, 0.42], [0.4, 0.16], [1, 0.03]]));
        t += T.ombra(760, 934, 300, 40, 0, 1, 0.5);
        /* cipressi e muretto a sinistra */
        for (const [x, h, w] of [[92, 420, 38], [176, 320, 32], [252, 250, 28]]) t += A.rect(x - 8, 838, 16, 40, 0, T.cilV()) + A.path(V.petal(x, 850, h, w, -90, { a: 0.36 }), T.lin(0, [[0, 0.15], [0.4, 0.5], [1, 1]]));
        t += blocks(T, [[-10, 866], [340, 880], [340, 930], [-10, 930]], 2, 4, (u, v) => 0.2 + 0.2 * v + 0.1 * u, { seed: 3, jit: 0.1 });
        /* navata con il tetto di coppi, in ombra */
        const nave = [[590, 640], [1010, 668], [1010, 912], [590, 906]], nroof = [[560, 556], [1010, 584], [1010, 668], [590, 640]];
        t += blocks(T, nave, 5, 5, (u, v) => 0.62 + 0.2 * u + 0.1 * v, { seed: 21, vary: 0.05 });
        for (const u of [0.34, 0.7]) { const P = [[u - 0.06, 0.7, 1], [u - 0.06, 0.34, 0], [u, 0.2, 0], [u + 0.06, 0.34, 0], [u + 0.06, 0.7, 1]].map((p) => { const q = inQ(nave, p[0], p[1]); return [q[0], q[1], p[2]]; }); t += V.shape(P, T.lin(0, [[0, 1], [1, 0.7]])); }
        for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
          const u0 = Math.min(1, (c + (r % 2 ? 0.5 : 0)) / 8), u1 = Math.min(1, u0 + 1 / 8);
          if (r % 2 && c === 0) t += A.path(poly([inQ(nroof, 0, r / 3), inQ(nroof, 0.5 / 8, r / 3), inQ(nroof, 0.5 / 8, (r + 1) / 3), inQ(nroof, 0, (r + 1) / 3)]), T.lin(90, [[0, 0.2], [1, 0.6]]));
          if (u1 > u0) t += A.path(poly([inQ(nroof, u0, r / 3), inQ(nroof, u1, r / 3), inQ(nroof, u1, (r + 1) / 3), inQ(nroof, u0, (r + 1) / 3)]), T.lin(90, [[0, 0.2 + c * 0.03], [1, 0.6 + c * 0.04]]));
        }
        /* la torre: faccia in luce a sinistra, faccia in ombra a destra */
        const L = [[340, 250], [480, 230], [480, 920], [340, 902]], R = [[480, 230], [590, 246], [590, 906], [480, 920]];
        const lev = [0, 0.2, 0.22, 0.44, 0.46, 0.68, 0.7, 0.88, 1];
        for (let i = 0; i + 1 < lev.length; i++) {
          const a = lev[i], b = lev[i + 1], band = b - a < 0.05, ql = [inQ(L, 0, a), inQ(L, 1, a), inQ(L, 1, b), inQ(L, 0, b)], qr = [inQ(R, 0, a), inQ(R, 1, a), inQ(R, 1, b), inQ(R, 0, b)];
          if (band) t += A.path(poly(ql), T.lin(90, [[0, 0], [1, 0.3]])) + A.path(poly(qr), T.lin(90, [[0, 0.6], [1, 0.9]]));
          else { const rows = Math.max(2, Math.round((b - a) * 16)); t += blocks(T, ql, rows, 2, (u) => 0.1 + 0.2 * u, { seed: 30 + i, shift: i }) + blocks(T, qr, rows, 2, (u) => 0.7 + 0.2 * u, { seed: 50 + i, shift: i, vary: 0.05 }); }
        }
        /* cella campanaria: un'apertura per faccia, con la campana */
        const hole = (Q, f) => { const P = [[0.22, 0.175, 1], [0.22, 0.09, 0], [0.5, 0.04, 0], [0.78, 0.09, 0], [0.78, 0.175, 1]].map((p) => { const q = inQ(Q, p[0], p[1]); return [q[0], q[1], p[2]]; }); return V.shape(P, f); };
        t += hole(L, T.lin(0, [[0, 1], [1, 0.75]])) + hole(R, T.flat(1));
        const bell = (x, y, s2) => V.pen(x, y, s2).shape('0,-30 13,-22 17,8 28,22 -28,22 -17,8 -13,-22', T.palla());
        t += bell(410, 330, 1.05) + bell(535, 332, 0.85);
        /* orologio e feritoie */
        const cl = inQ(L, 0.5, 0.33);
        t += A.ellipse(cl[0], cl[1], 40, 46, 0, T.lin(45, [[0, 0], [1, 0.35]])) + A.open(`M${n(cl[0])} ${n(cl[1])}L${n(cl[0])} ${n(cl[1] - 30)}M${n(cl[0])} ${n(cl[1])}L${n(cl[0] + 20)} ${n(cl[1] + 6)}`);
        for (const [dx, dy] of [[0, -38], [33, -3], [0, 38], [-33, 3]]) t += A.dot(cl[0] + dx, cl[1] + dy, 4);
        for (const [Q, u, v, f] of [[L, 0.5, 0.52, 0.95], [L, 0.5, 0.74, 0.95], [R, 0.5, 0.52, 1], [R, 0.5, 0.74, 1]]) {
          const P = [[u - 0.09, v + 0.1, 1], [u - 0.09, v + 0.02, 0], [u, v, 0], [u + 0.09, v + 0.02, 0], [u + 0.09, v + 0.1, 1]].map((p) => { const q = inQ(Q, p[0], p[1]); return [q[0], q[1], p[2]]; });
          t += V.shape(P, T.flat(f));
        }
        /* cornicione, tetto a punta e croce */
        t += A.path(poly([[326, 228], [480, 204], [480, 230], [340, 250]]), T.lin(90, [[0, 0], [1, 0.3]])) + A.path(poly([[480, 204], [604, 224], [590, 246], [480, 230]]), T.lin(90, [[0, 0.6], [1, 0.9]]));
        const ap = [468, 92];
        for (let i = 0; i < 3; i++) {
          const a = i / 3, b = (i + 1) / 3;
          t += A.path(poly([lerp([326, 228], ap, 1 - a), lerp([480, 204], ap, 1 - a), lerp([480, 204], ap, 1 - b), lerp([326, 228], ap, 1 - b)].filter((p, j, arr) => j === 0 || Math.hypot(p[0] - arr[j - 1][0], p[1] - arr[j - 1][1]) > 1)), T.lin(90, [[0, 0.05], [1, 0.45]]));
          t += A.path(poly([lerp([480, 204], ap, 1 - a), lerp([604, 224], ap, 1 - a), lerp([604, 224], ap, 1 - b), lerp([480, 204], ap, 1 - b)].filter((p, j, arr) => j === 0 || Math.hypot(p[0] - arr[j - 1][0], p[1] - arr[j - 1][1]) > 1)), T.lin(90, [[0, 0.6], [1, 1]]));
        }
        t += A.cross(468, 22, 44, 74, 44, 15);
        /* porta ai piedi della torre e sentiero */
        t += A.path(doorD(410, 846, 30, 911), T.lin(0, [[0, 0.95], [1, 0.6]]));
        t += blocks(T, [[366, 918], [460, 922], [520, 1010], [300, 1010]], 2, 2, (u, v) => 0.3 - 0.2 * v + 0.1 * u, { seed: 5, jit: 0.1 });
        return A.svg(t, { sw: 4, defs: T.out() });
      } },

    /* ---------- 16 ---------- */
    { id: 'grigi-pani-pesci', title: 'Cinque pani e due pesci', level: 3, ref: 'Giovanni 6,9', text: 'C’è qui un ragazzo che ha cinque pani d’orzo e due pesci.',
      make() {
        const T = V.tono('pp'), cx = 500;
        /* lago, colline, cielo */
        let t = A.rect(-10, -10, 1020, 300, 0, T.linU(0, 0, 0, 240, [[0, 0.45], [1, 0.05]]) + NS);
        t += V.shape('-10,150! 160,110 340,136 520,100 720,132 880,104 1010,128! 1010,260! -10,260!', T.linU(0, 100, 0, 220, [[0, 0.25], [1, 0.5]]));
        t += A.rect(-10, 200, 1020, 120, 0, T.linU(0, 200, 0, 300, [[0, 0.1], [1, 0.4]])) + V.line('-10,228 200,222 420,232 640,222 860,232 1010,226') + V.line('-10,254 220,260 440,250 660,260 880,250 1010,256');
        /* erba e tovaglia */
        t += V.shape('-10,290! 200,270 420,284 640,268 860,284 1010,272! 1010,1020! -10,1020!', T.linU(0, 270, 0, 500, [[0, 0.5], [1, 0.25]]));
        const cloth = V.sm('60,560! 240,500 500,486 760,500 940,560! 990,820 1010,1020! -10,1020! 10,820', true);
        t += V.vol(cloth, T.linU(0, 500, 0, 1000, [[0, 0.1], [0.5, 0.03], [1, 0.25]]), T.ombra(560, 780, 380, 60, 0, 1, 0.55) + T.ombra(290, 930, 210, 26, 0, 0.9, 0.5) + T.ombra(710, 956, 210, 26, 0, 0.9, 0.5));
        t += V.line('60,560 110,700 80,860 96,1020') + V.line('940,560 890,700 920,860 904,1020');
        /* cesto: interno, intreccio a scacchi, bordo ritorto */
        const R0 = [440, 360, 130], R1 = [690, 290, 80], rowE = (k) => { const f = k / 6; return [R0[0] + (R1[0] - R0[0]) * f, R0[1] + (R1[1] - R0[1]) * f, R0[2] + (R1[2] - R0[2]) * f]; };
        const pt = (k, deg) => { const e = rowE(k), a = (deg * PI) / 180; return [cx + e[1] * Math.sin(a), e[0] + e[2] * Math.cos(a)]; };
        t += A.ellipse(cx, 440, 360, 130, 0, T.linU(140, 0, 860, 0, [[0, 1], [0.5, 0.8], [1, 0.55]]));
        const ang = [-90, -55, -44, -33, -22, -11, 0, 11, 22, 33, 44, 55, 90], NR = 6;
        for (let k = 0; k < NR; k++) for (let j = 0; j + 1 < ang.length; j++) {
          const m = (ang[j] + ang[j + 1]) / 2, base = 0.42 + 0.4 * Math.sin((m * PI) / 180) + (m < -40 ? (-m - 40) * 0.006 : 0);
          t += A.path(poly([pt(k, ang[j]), pt(k, ang[j + 1]), pt(k + 1, ang[j + 1]), pt(k + 1, ang[j])]), T.lin(90, [[0, q5(base + ((k + j) % 2 ? 0.14 : -0.16) - 0.1)], [1, q5(base + ((k + j) % 2 ? 0.14 : -0.16) + 0.14)]]));
        }
        const eo = (deg) => { const a = (deg * PI) / 180; return [cx + 380 * Math.cos(a), 436 + 146 * Math.sin(a)]; }, ei = (deg) => { const a = (deg * PI) / 180; return [cx + 340 * Math.cos(a), 436 + 116 * Math.sin(a)]; };
        const rim = `${V.ell(cx, 436, 380, 146)}${V.ell(cx, 436, 340, 116)}`;
        /* pani */
        let bread = '';
        for (const [x, y, rx, ry, rot] of [[330, 400, 124, 70, -8], [668, 400, 124, 70, 8], [500, 372, 128, 72, 0], [410, 452, 128, 72, -4], [596, 456, 128, 72, 6]]) {
          const pen = V.pen(x, y, 1, rot);
          bread += pen.ellipse(0, 0, rx, ry, 0, T.rad(0.38, 0.32, 0.8, [[0, 0], [0.45, 0.2], [0.8, 0.7], [1, 1]]));
          bread += pen.line([[-rx * 0.62, -ry * 0.2], [0, -ry * 0.05], [rx * 0.62, -ry * 0.2]]) + pen.line([[-rx * 0.1, -ry * 0.72], [0, 0], [-rx * 0.1, ry * 0.72]]);
        }
        /* bordo: la metà dietro sta sotto i pani, la metà davanti li copre */
        const ring = A.path(rim, T.linU(120, 0, 880, 0, [[0, 0.5], [0.3, 0.1], [0.7, 0.5], [1, 0.9]]) + ' fill-rule="evenodd" stroke="none"');
        let backTw = A.open(V.ell(cx, 436, 340, 116));
        for (let d = 198; d < 346; d += 12) { const a = eo(d), b = ei(d - 5); backTw += A.open(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`); }
        t += A.clip('M-10 442L1010 442L1010 -10L-10 -10Z', ring + backTw) + bread;
        t += A.clip('M-10 430L1010 430L1010 700L-10 700Z', ring);
        t += A.open(V.ell(cx, 436, 380, 146)) + A.clip('M-10 436L1010 436L1010 700L-10 700Z', A.open(V.ell(cx, 436, 340, 116)));
        for (let d = 6; d < 180; d += 12) { const a = eo(d), b = ei(d + 5); t += A.open(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`); }
        /* i due pesci sulla tovaglia */
        const fish = (x, y, s2, flip) => {
          const pen = V.pen(x, y, s2, 0, flip);
          let f = pen.shape('96,-44! 130,-78 190,-70 214,-30!', T.lin(90, [[0, 0.3], [1, 0.8]])) + pen.shape('120,38! 150,66 184,56 176,34!', T.lin(90, [[0, 0.2], [1, 0.7]]));
          f += pen.shape('252,-10! 294,-46 306,-38 288,0 306,38 294,46 252,10!', T.lin(0, [[0, 0.2], [1, 0.8]]));
          f += pen.shape('0,0! 30,-28 90,-46 160,-44 220,-24 252,-10! 252,10! 220,22 160,40 90,42 30,26', T.linU(0, y - 46 * s2, 0, y + 42 * s2, [[0, 0.85], [0.45, 0.35], [1, 0]]));
          f += pen.line('62,-39 72,-4 60,34') + pen.line('70,-14 150,-18 250,-5');
          f += pen.shape('94,14! 126,3 154,14 126,27', T.lin(90, [[0, 0.1], [1, 0.6]])) + pen.dot(32, -8, 6);
          return f;
        };
        t += fish(84, 874, 1.24, false) + fish(916, 900, 1.24, true);
        return A.svg(t, { sw: 4, defs: T.out() });
      } }
  ]);
})();
