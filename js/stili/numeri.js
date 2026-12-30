/* Arca dei Colori — stile «Con i numeri»
   Ogni disegno nasce GIÀ COLORATO: ogni forma chiusa porta il suo colore pieno (fill="#rrggbb").
   L'app trasforma i colori in bianco per avere il disegno al tratto, mette un numero in ogni zona e
   offre la tavolozza numerata. Per questo le zone sono grandi (ci deve stare un numero), i colori sono
   pochi per pagina (da 5 a 12) e ogni pagina è una piccola scena completa, con il suo sfondo.
   Le cose troppo piccole per un numero (occhi, becchi, steli, zampe) sono nere o sono semplici linee.
   Serve js/soggetti.js caricato prima. In cima i mattoncini, sotto le cinquanta scene. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, S = ADC.Soggetti, n = A.n;
  const P = (x, y) => n(x) + ' ' + n(y);
  const F = (c) => `fill="${c}"`;

  /* ---------- i colori (sempre gli stessi nomi: lo stesso colore ha sempre lo stesso numero nella pagina) ---------- */
  const C = {
    cielo: '#8ecae6', cielo2: '#bde0f0', azzurro: '#5fa8dc', notte: '#263c73', notte2: '#3f5ba6', sera: '#6d5aa8',
    alba: '#ffd3a8', pesca: '#f9a56b', arancio: '#f47c2a', rosa: '#f4a3b5', fucsia: '#d9518c',
    sole: '#ffd23f', oro: '#e3a81e', luce: '#fff0b0',
    sabbia: '#ecd09a', duna: '#d9a760', terra: '#b97f4c', legno: '#8b5a34', bruno: '#5e3d24',
    prato: '#9bd36c', verde: '#4fa64d', bosco: '#2c6e3f', oliva: '#93a548',
    mare: '#3c8dd0', mare2: '#74bbe8', fondo: '#1f5ea4',
    rosso: '#e0483a', vino: '#a8283c', viola: '#8a5ab4', lilla: '#c9aee6',
    bianco: '#f3efe4', neve: '#e4edf5', grigio: '#a7adb8', pietra: '#7c8494'
  };

  /* ---------- forme di base, tutte con il loro colore ---------- */
  const disco = (x, y, r, c) => A.circle(x, y, r, F(c));
  const ell = (x, y, rx, ry, c, rot) => A.ellipse(x, y, rx, ry, rot, F(c));
  const rett = (x, y, w, h, c, r) => A.rect(x, y, w, h, r, F(c));
  const poli = (pts, c) => A.poly(pts, F(c));
  const forma = (d, c) => A.path(d, F(c));
  const nero = (d) => A.path(d, 'fill="#111"');
  const riga = (d, w) => A.open(d, w ? `stroke-width="${n(w)}"` : '');
  const rd = (x, y, w, h) => `M${P(x, y)}L${P(x + w, y)}L${P(x + w, y + h)}L${P(x, y + h)}Z`;
  /* curva morbida che passa per i punti */
  function seg(pts, closed) {
    const N = pts.length, g = (i) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
    let d = P(pts[0][0], pts[0][1]);
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += 'C' + P(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6) + ' ' + P(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6) + ' ' + P(p2[0], p2[1]);
    }
    return d;
  }
  const blob = (pts, c) => forma('M' + seg(pts, true) + 'Z', c);
  /* strato: un piano della scena (cielo, colline, mare, pavimento). ys = altezze del profilo da sinistra a destra; scende fino in fondo */
  const strato = (ys, c, x0, x1) => {
    const a = x0 == null ? -20 : x0, b = x1 == null ? 1020 : x1, N = ys.length;
    return forma('M' + seg(ys.map((y, i) => [a + ((b - a) * i) / (N - 1), y])) + `L${b} 1020L${a} 1020Z`, c);
  };
  /* cielo a fasce morbide, dall'alto fino a y1 */
  function cielo(cols, y1, bend) {
    const h = y1 / cols.length, b = bend == null ? 14 : bend;
    let t = rett(-10, -10, 1020, 1020, cols[0]);
    for (let i = 1; i < cols.length; i++) t += strato([i * h + b, i * h - b, i * h + b * 0.5, i * h - b * 0.6], cols[i]);
    return t;
  }
  /* mare: una fascia con il bordo a onde, fino in fondo */
  const onde = (y, amp, len, c, sh) => {
    let d = `M${n(-len + (sh || 0))} ${n(y)}`;
    for (let x = -len + (sh || 0); x < 1000 + len; x += len) d += `q${n(len / 4)} ${n(-amp)} ${n(len / 2)} 0t${n(len / 2)} 0`;
    return forma(d + 'L1100 1020L-100 1020Z', c);
  };
  /* raggi a spicchi colorati attorno a (x, y): da a0 ad a1 gradi, k spicchi lunghi R, colori a giro */
  function spicchi(x, y, R, a0, a1, k, cols) {
    let t = '';
    for (let i = 0; i < k; i++) t += poli([[x, y], A.pol(x, y, R, a0 + ((a1 - a0) * i) / k), A.pol(x, y, R, a0 + ((a1 - a0) * (i + 1)) / k)], cols[i % cols.length]);
    return t;
  }
  /* arcobaleno: fasce larghe w dal raggio R in giù; inner = colore del cielo sotto l'arco */
  const arcobaleno = (cx, cy, R, w, cols, inner) => cols.map((c, i) => disco(cx, cy, R - i * w, c)).join('') + disco(cx, cy, R - cols.length * w, inner);
  const nuvola = (x, y, w, c) => {
    const h = w * 0.36;
    return forma(`M${n(x)} ${n(y)}a${n(h * 0.55)} ${n(h * 0.55)} 0 0 1 ${n(w * 0.12)} ${n(-h * 0.75)}a${n(w * 0.2)} ${n(w * 0.2)} 0 0 1 ${n(w * 0.36)} ${n(-h * 0.35)}a${n(w * 0.17)} ${n(w * 0.17)} 0 0 1 ${n(w * 0.3)} ${n(h * 0.2)}a${n(h * 0.62)} ${n(h * 0.62)} 0 0 1 ${n(w * 0.22)} ${n(h * 0.9)}Z`, c);
  };
  const stella = (x, y, R, c, k, rr, rot) => {
    const pts = [];
    k = k || 5;
    for (let i = 0; i < k * 2; i++) pts.push(A.pol(x, y, i % 2 ? R * (rr || 0.44) : R, (rot || 0) + (i * 180) / k - 90));
    return poli(pts, c);
  };
  const croce = (cx, top, w, h, b, c) => {
    const ay = top + h * 0.3, hw = w / 2, q = b / 2;
    return poli([[cx - q, top], [cx + q, top], [cx + q, ay - q], [cx + hw, ay - q], [cx + hw, ay + q], [cx + q, ay + q], [cx + q, top + h], [cx - q, top + h], [cx - q, ay + q], [cx - hw, ay + q], [cx - hw, ay - q], [cx - q, ay - q]], c);
  };
  /* mezzo anello (manico, arco): centro (cx, cy), raggio esterno R, spessore t */
  const arco = (cx, cy, R, t, c) => forma(`M${n(cx - R)} ${n(cy)}A${n(R)} ${n(R)} 0 0 1 ${n(cx + R)} ${n(cy)}L${n(cx + R - t)} ${n(cy)}A${n(R - t)} ${n(R - t)} 0 0 0 ${n(cx - R + t)} ${n(cy)}Z`, c);
  const fiamma = (x, y, w, h, c1, c2) => {
    const f = (ww, hh) => `M${n(x)} ${n(y)}C${n(x - ww * 0.66)} ${n(y - hh * 0.1)} ${n(x - ww * 0.5)} ${n(y - hh * 0.55)} ${n(x)} ${n(y - hh)}C${n(x + ww * 0.5)} ${n(y - hh * 0.55)} ${n(x + ww * 0.66)} ${n(y - hh * 0.1)} ${n(x)} ${n(y)}Z`;
    return forma(f(w, h), c1) + (c2 ? forma(f(w * 0.5, h * 0.56), c2) : '');
  };

  /* ---------- piante ---------- */
  const albero = (x, y, s, cc, ct) =>
    forma(`M${n(x - 24 * s)} ${n(y)}Q${n(x - 13 * s)} ${n(y - 50 * s)} ${n(x - 17 * s)} ${n(y - 100 * s)}L${n(x + 17 * s)} ${n(y - 100 * s)}Q${n(x + 13 * s)} ${n(y - 50 * s)} ${n(x + 24 * s)} ${n(y)}Z`, ct) +
    forma(A.scallop(x, y - 150 * s, 80 * s, 70 * s, 9), cc);
  const pino = (x, y, s, c1, c2, ct) => rett(x - 16 * s, y - 56 * s, 32 * s, 58 * s, ct) +
    poli([[x - 84 * s, y - 50 * s], [x, y - 176 * s], [x + 84 * s, y - 50 * s]], c1) + poli([[x - 64 * s, y - 122 * s], [x, y - 236 * s], [x + 64 * s, y - 122 * s]], c2);
  const cipresso = (x, y, w, h, c) => forma(`M${n(x - w / 2)} ${n(y)}C${n(x - w / 2)} ${n(y - h * 0.6)} ${n(x - w * 0.2)} ${n(y - h)} ${n(x)} ${n(y - h)}C${n(x + w * 0.2)} ${n(y - h)} ${n(x + w / 2)} ${n(y - h * 0.6)} ${n(x + w / 2)} ${n(y)}Z`, c);
  const cespuglio = (x, y, rx, ry, c) => forma(A.scallop(x, y, rx, ry, 8), c);
  /* palma: tronco curvo, cinque fronde larghe e un ciuffo tondo che copre l'attacco */
  function palma(x, y, s, lean, cf, ct) {
    lean = lean || 0;
    const tx = x + lean * s, ty = y - 240 * s;
    let t = forma(`M${n(x - 19 * s)} ${n(y)}Q${n(x - 15 * s + lean * s * 0.35)} ${n(y - 125 * s)} ${n(tx - 14 * s)} ${n(ty)}L${n(tx + 14 * s)} ${n(ty)}Q${n(x + 21 * s + lean * s * 0.35)} ${n(y - 125 * s)} ${n(x + 19 * s)} ${n(y)}Z`, ct);
    for (const deg of [198, 342, 234, 306, 270]) {
      const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), g = dx >= 0 ? -1 : 1, Ln = 170 * s, w = 36 * s, drop = (1 - Math.abs(dy)) * 80 * s + 8 * s;
      const q = (f, k, dr) => P(tx + dx * Ln * f - dy * g * w * k, ty + dy * Ln * f + dx * g * w * k + drop * dr);
      t += forma(`M${P(tx, ty)}C${q(0.22, 1.1, 0)} ${q(0.7, 1.05, 0.45)} ${q(1, 0, 1)}C${q(0.72, -0.7, 0.8)} ${q(0.3, -0.75, 0.2)} ${P(tx, ty)}Z`, cf);
    }
    return t + disco(tx, ty, 27 * s, ct);
  }
  /* fiore tondo: corolla a smerli e bottone */
  const fiore = (x, y, r, cp, cc) => forma(A.scallop(x, y, r, r, 7), cp) + disco(x, y, r * 0.4, cc);
  /* tulipano: (x, y) = piede dello stelo */
  function tulipano(x, y, s, cp, cl) {
    const k = A.at(x, y, s);
    return k.open('M0 0L0 -150', `stroke-width="${n(7 * s)}"`) +
      k.path('M-4 -6C-50 -26 -70 -76 -62 -118C-32 -96 -10 -56 -4 -6Z', F(cl)) + k.path('M4 -6C50 -26 70 -76 62 -118C32 -96 10 -56 4 -6Z', F(cl)) +
      k.path('M-44 -150C-56 -192 -46 -224 -36 -242L-15 -210L0 -250L15 -210L36 -242C46 -224 56 -192 44 -150C22 -132 -22 -132 -44 -150Z', F(cp));
  }
  /* girasole: (x, y) = centro del fiore, len = lunghezza dello stelo */
  function girasole(x, y, r, len, cp, cc, cl) {
    let t = riga(`M${n(x)} ${n(y)}L${n(x)} ${n(y + len)}`, Math.max(7, r * 0.09));
    if (cl) t += ell(x - r * 0.62, y + r * 1.75, r * 0.52, r * 0.24, cl, 28) + ell(x + r * 0.62, y + r * 2.2, r * 0.52, r * 0.24, cl, -28);
    return t + forma(A.scallop(x, y, r, r, 12), cp) + disco(x, y, r * 0.52, cc);
  }

  /* ---------- case e cose ---------- */
  /* casa: (x, y) = centro della base. o: { tetto: 'cupola' | 'punta' | 'piatto', fin: [[dx, dy, tonda]] (finestre: dx in larghezze dal centro, dy in altezze dall'alto), cf, dx (porta spostata), dw, dh } */
  function casa(x, y, w, h, cw, cr, cd, o) {
    o = o || {};
    const Lx = x - w / 2, T = y - h;
    let t = '';
    if (o.tetto === 'cupola') t += forma(`M${n(Lx + w * 0.12)} ${n(T + 3)}A${n(w * 0.38)} ${n(w * 0.34)} 0 0 1 ${n(Lx + w * 0.88)} ${n(T + 3)}Z`, cr);
    else if (o.tetto === 'punta') t += poli([[Lx - w * 0.1, T + 3], [x, T - w * 0.44], [Lx + w * 1.1, T + 3]], cr);
    t += rett(Lx, T, w, h, cw);
    if (o.tetto === 'piatto') t += rett(Lx - w * 0.06, T - 36, w * 1.12, 38, cr);
    const dw = o.dw || Math.max(38, w * 0.26), dh = o.dh || Math.min(h * 0.58, dw * 1.9), dx = x + (o.dx || 0) * w;
    if (cd) t += forma(`M${n(dx - dw / 2)} ${n(y)}L${n(dx - dw / 2)} ${n(y - dh + dw / 2)}A${n(dw / 2)} ${n(dw / 2)} 0 0 1 ${n(dx + dw / 2)} ${n(y - dh + dw / 2)}L${n(dx + dw / 2)} ${n(y)}Z`, cd);
    for (const f of o.fin || []) t += rett(x + f[0] * w - 20, T + f[1] * h - 20, 40, 40, o.cf || cd, f[2] ? 20 : 4);
    return t;
  }
  /* uovo a tre fasce */
  function uovo(x, y, rx, ry, cols) {
    const d = `M${n(x - rx)} ${n(y + ry * 0.12)}C${n(x - rx)} ${n(y - ry * 0.6)} ${n(x - rx * 0.6)} ${n(y - ry)} ${n(x)} ${n(y - ry)}C${n(x + rx * 0.6)} ${n(y - ry)} ${n(x + rx)} ${n(y - ry * 0.6)} ${n(x + rx)} ${n(y + ry * 0.12)}C${n(x + rx)} ${n(y + ry * 0.7)} ${n(x + rx * 0.55)} ${n(y + ry)} ${n(x)} ${n(y + ry)}C${n(x - rx * 0.55)} ${n(y + ry)} ${n(x - rx)} ${n(y + ry * 0.7)} ${n(x - rx)} ${n(y + ry * 0.12)}Z`;
    return forma(d, cols[0]) + A.clip(d, rett(x - rx - 8, y - ry * 0.34, rx * 2 + 16, ry * 0.62, cols[1]) + rett(x - rx - 8, y + ry * 0.28, rx * 2 + 16, ry, cols[2] || cols[0])) + A.open(d);
  }
  /* cesto: (x, y) = centro del bordo, w = larghezza in alto, h = altezza. Tre fasce e un bordo */
  function cesto(x, y, w, h, c1, c2) {
    const d = `M${n(x - w / 2)} ${n(y)}L${n(x + w / 2)} ${n(y)}L${n(x + w * 0.39)} ${n(y + h - 20)}Q${n(x + w * 0.38)} ${n(y + h)} ${n(x + w * 0.34)} ${n(y + h)}L${n(x - w * 0.34)} ${n(y + h)}Q${n(x - w * 0.38)} ${n(y + h)} ${n(x - w * 0.39)} ${n(y + h - 20)}Z`;
    return forma(d, c1) + A.clip(d, rett(x - w, y + h * 0.36, w * 2, h * 0.3, c2)) + A.open(d) + rett(x - w / 2 - 16, y - 20, w + 32, 44, c2, 20);
  }
  const pane = (x, y, w, h, c) => forma(`M${n(x - w / 2)} ${n(y)}C${n(x - w / 2)} ${n(y - h * 1.25)} ${n(x + w / 2)} ${n(y - h * 1.25)} ${n(x + w / 2)} ${n(y)}C${n(x + w * 0.46)} ${n(y + h * 0.3)} ${n(x - w * 0.46)} ${n(y + h * 0.3)} ${n(x - w / 2)} ${n(y)}Z`, c) +
    A.thin(riga(`M${n(x - w * 0.2)} ${n(y - h * 0.72)}L${n(x - w * 0.12)} ${n(y - h * 0.3)}M${n(x)} ${n(y - h * 0.8)}L${n(x + w * 0.08)} ${n(y - h * 0.36)}M${n(x + w * 0.2)} ${n(y - h * 0.72)}L${n(x + w * 0.28)} ${n(y - h * 0.3)}`), 3.2);
  /* pacco regalo: (x, y) = centro della base */
  function regalo(x, y, w, h, cb, cn) {
    const rw = Math.max(34, w * 0.2);
    return ell(x - 30, y - h - 56, 38, 26, cn, 24) + ell(x + 30, y - h - 56, 38, 26, cn, -24) + rett(x - w / 2, y - h, w, h, cb) + rett(x - w / 2 - 12, y - h - 40, w + 24, 42, cb) +
      rett(x - rw / 2, y - h - 40, rw, h + 40, cn) + A.circle(x, y - h - 44, 13, 'fill="#111"');
  }
  /* muro di mattoni o pietre: righe sfalsate, colori a giro */
  function mattoni(x, y, w, h, rows, per, cols) {
    const bh = h / rows, bw = w / per;
    let t = '';
    for (let j = 0; j < rows; j++) for (let i = -1; i <= per; i++) t += rett(x + i * bw + (j % 2 ? bw / 2 : 0), y + j * bh, bw, bh, cols[(i + j * 2 + 9) % cols.length]);
    return A.clip(rd(x, y, w, h), t) + A.open(rd(x, y, w, h));
  }
  /* pavimento a scacchi */
  function scacchi(x, y, w, h, nx, ny, c1, c2) {
    let t = '';
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) t += rett(x + (i * w) / nx, y + (j * h) / ny, w / nx, h / ny, (i + j) % 2 ? c2 : c1);
    return t;
  }

  /* ---------- animali semplici (corpo grande, il resto nero o a linee) ---------- */
  function pecora(x, y, s, fl, cl, cm) {
    const k = A.at(x, y, s, fl);
    let t = '';
    for (const lx of [-32, -14, 16, 34]) t += k.open(`M${lx} -30L${lx} 0`, `stroke-width="${n(7 * s)}"`);
    return t + k.path(A.scallop(0, -58, 62, 38, 11), F(cl)) + k.path('M46 -106C70 -112 86 -92 84 -72C82 -52 66 -44 54 -48C40 -52 34 -68 36 -84C37 -96 41 -104 46 -106Z', F(cm)) + k.dot(66, -80, 3.2);
  }
  function pesce(x, y, s, fl, cb, cf) {
    const k = A.at(x, y, s, fl);
    return k.path('M-40 0L-88 -36L-74 0L-88 36Z', F(cf)) + k.path('M-52 0C-24 -42 34 -42 64 0C34 42 -24 42 -52 0Z', F(cb)) + k.dot(38, -8, 4);
  }
  function uccello(x, y, s, fl, cb, ca) {
    const k = A.at(x, y, s, fl);
    return k.path('M-46 4L-108 -14L-100 26Z', F(ca)) + k.path('M-62 8C-44 -34 18 -50 50 -24C62 -14 64 2 54 14C28 38 -24 36 -62 8Z', F(cb)) +
      k.path('M-30 -4C-12 -36 26 -32 32 -8C14 10 -12 12 -30 -4Z', F(ca)) + k.path('M56 -14L86 -4L58 6Z', 'fill="#111"') + k.dot(40, -16, 3.6);
  }
  function farfalla(x, y, s, c1, c2) {
    const k = A.at(x, y, s);
    return k.ellipse(-30, 30, 36, 28, -24, F(c2)) + k.ellipse(30, 30, 36, 28, 24, F(c2)) + k.ellipse(-40, -24, 48, 34, 28, F(c1)) + k.ellipse(40, -24, 48, 34, -28, F(c1)) +
      k.ellipse(0, 0, 12, 48, 0, 'fill="#111"') + A.thin(k.open('M-4 -44Q-16 -70 -28 -74M4 -44Q16 -70 28 -74'), 3.2);
  }

  /* ---------- sagome della libreria, colorate ----------
     base = colore della sagoma; map = colori dei dettagli chiusi, nell'ordine della libreria (null = dettaglio saltato);
     o: { flip, hole (colore dei buchi), lines: true (anche le linee sottili), dots: false }.
     Le linee sottili sono spente di solito: se passano nel mezzo di una zona possono nascondere il suo numero. */
  function sog(id, x, y, s, base, map, o) {
    o = o || {};
    const e = S.get(id), fl = !!o.flip, f = fl ? -1 : 1;
    let t = forma(A.tf(e.d, x, y, s, fl), base), ci = 0, thin = '';
    const flush = () => { if (thin) { t += A.thin(thin, 3); thin = ''; } };
    for (const k of e.details) {
      const d = A.tf(k.d, x, y, s, fl);
      if (!k.closed) { if (o.lines) thin += A.open(d); continue; }
      if (k.hole) { if (o.hole) { flush(); t += forma(d, o.hole); } continue; }
      const c = map ? map[ci] : null;
      ci++;
      if (c) { flush(); t += forma(d, c); }
    }
    flush();
    if (o.dots !== false) for (const q of e.dots) t += A.dot(x + f * q[0] * s, y + q[1] * s, Math.max(4, q[2] * s));
    return t;
  }

  /* ================= Le scene ================= */
  const L = [];
  const add = (id, title, level, make, ref, text) =>
    L.push(Object.assign({ id: 'numeri-' + id, title, level, numbers: true, make: () => A.svg(make(), { sw: 5 }) }, ref ? { ref } : {}, text ? { text } : {}));

  /* ---------- scene facili ---------- */
  add('arca', 'L’arca sotto l’arcobaleno', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(130, 130, 72, C.sole);
    t += arcobaleno(500, 700, 472, 44, [C.rosso, C.arancio, C.sole, C.verde, C.mare, C.viola], C.cielo);
    t += nuvola(30, 330, 250, C.bianco) + nuvola(730, 250, 240, C.bianco);
    t += onde(700, 26, 250, C.mare2) + sog('arca', 500, 640, 3.1, C.legno, [C.rosso, C.sabbia, C.terra, C.sole, C.sole, C.terra]);
    return t + onde(805, 24, 220, C.mare, 70) + onde(905, 24, 260, C.mare2, 20);
  }, 'Genesi 9,13', 'Dopo il diluvio Dio mise il suo arco nel cielo: un segno di pace.');

  add('barca-tramonto', 'La barca al tramonto', 1, () => {
    let t = cielo([C.viola, C.rosa, C.pesca, C.alba], 580) + disco(700, 580, 120, C.sole) + nuvola(40, 120, 240, C.bianco) + nuvola(730, 250, 220, C.bianco);
    t += strato([530, 470, 540, 500, 560], C.viola) + strato([575, 540, 590, 555, 598], C.sera) + onde(600, 16, 260, C.mare2);
    t += ell(700, 660, 120, 19, C.sole) + ell(700, 722, 84, 18, C.sole) + onde(770, 20, 250, C.mare, 40);
    t += sog('barca', 380, 560, 3.1, C.legno, [C.bianco, C.alba, C.sole, C.rosso]);
    return t + onde(880, 22, 240, C.mare2, 60) + onde(950, 20, 280, C.mare, 10);
  }, 'Marco 4,35', 'Venuta la sera, Gesù disse: «Passiamo all’altra riva».');

  add('gregge', 'Il prato delle pecore', 1, () => {
    let t = cielo([C.cielo, C.cielo2], 520) + disco(810, 135, 82, C.sole) + nuvola(70, 230, 270, C.bianco) + nuvola(470, 150, 220, C.bianco);
    t += strato([470, 420, 485, 440, 500], C.bosco) + strato([565, 605, 545, 595, 565], C.verde);
    t += albero(860, 640, 1.5, C.bosco, C.legno) + albero(105, 610, 1.15, C.bosco, C.legno);
    t += pecora(300, 700, 1.3, false, C.bianco, C.duna) + pecora(600, 690, 1.15, true, C.bianco, C.duna);
    t += strato([770, 735, 790, 750, 775], C.prato);
    t += pecora(700, 900, 1.6, false, C.bianco, C.duna) + pecora(330, 930, 1.45, true, C.bianco, C.duna);
    return t + fiore(80, 905, 52, C.rosso, C.sole) + fiore(930, 915, 50, C.rosso, C.sole) + fiore(505, 945, 46, C.rosso, C.sole);
  }, 'Salmo 23,1', 'Il Signore è il mio pastore: non manco di nulla.');

  add('pani-pesci', 'Cinque pani e due pesci', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(860, 110, 70, C.sole) + nuvola(60, 160, 250, C.bianco) + nuvola(480, 110, 210, C.bianco);
    t += strato([300, 250, 310, 265, 300], C.verde) + strato([430, 450, 420, 440, 430], C.prato) + fiore(90, 500, 50, C.lilla, C.oro) + fiore(915, 505, 50, C.lilla, C.oro);
    t += forma('M-10 590Q500 520 1010 590L1010 1010L-10 1010Z', C.lilla) + forma('M-10 640Q500 570 1010 640L1010 1010L-10 1010Z', C.bianco);
    for (const x of [315, 500, 685]) t += pane(x, 470, 200, 100, C.duna);
    for (const x of [408, 592]) t += pane(x, 505, 200, 100, C.oro);
    t += cesto(500, 520, 580, 300, C.terra, C.legno);
    return t + pesce(280, 915, 1.7, false, C.mare2, C.mare) + pesce(735, 925, 1.7, true, C.mare2, C.mare);
  }, 'Giovanni 6,9', 'Un ragazzo offrì cinque pani e due pesci, e Gesù sfamò tutti.');

  add('stella-betlemme', 'La stella su Betlemme', 1, () => {
    let t = cielo([C.notte, C.notte2, C.sera], 640) + disco(500, 195, 160, C.luce) + stella(500, 195, 128, C.sole, 8, 0.45);
    t += stella(150, 140, 46, C.luce) + stella(850, 120, 46, C.luce) + stella(250, 360, 42, C.luce) + stella(770, 370, 42, C.luce);
    t += strato([640, 600, 650, 610, 640], C.oliva);
    t += casa(130, 790, 190, 170, C.sabbia, C.terra, C.terra, { tetto: 'cupola', fin: [[0.27, 0.3]], cf: C.sole, dx: -0.15 });
    t += casa(870, 800, 200, 190, C.sabbia, C.terra, C.terra, { tetto: 'piatto', fin: [[-0.25, 0.3]], cf: C.sole, dx: 0.15 });
    t += casa(330, 770, 200, 230, C.bianco, C.duna, C.terra, { tetto: 'piatto', fin: [[-0.25, 0.25], [0.25, 0.25]], cf: C.sole });
    t += casa(690, 770, 190, 210, C.bianco, C.duna, C.terra, { tetto: 'cupola', fin: [[0.26, 0.28]], cf: C.sole, dx: -0.12 });
    t += casa(510, 810, 210, 180, C.duna, C.terra, C.terra, { tetto: 'cupola', fin: [[-0.28, 0.3], [0.28, 0.3]], cf: C.sole });
    return t + strato([820, 850, 815, 845, 825], C.oliva) + strato([915, 895, 925, 900, 915], C.duna);
  }, 'Matteo 2,9', 'La stella si fermò sopra il luogo dove si trovava il bambino.');

  add('chiesa-alberi', 'La chiesa tra gli alberi', 1, () => {
    let t = cielo([C.cielo, C.cielo2], 600) + disco(150, 140, 78, C.sole) + nuvola(620, 190, 270, C.bianco) + nuvola(250, 290, 200, C.bianco);
    t += strato([600, 560, 610, 570, 600], C.verde) + cipresso(255, 800, 84, 300, C.bosco) + cipresso(745, 800, 84, 300, C.bosco);
    t += strato([790, 800, 785, 800, 790], C.prato) + forma('M452 836L548 836L680 1010L320 1010Z', C.sabbia);
    t += sog('chiesa', 500, 525, 3.3, C.bianco, [C.sole, C.sabbia, C.mare, C.rosso, C.mare, C.legno, C.mare, C.mare]);
    return t + albero(110, 890, 1.55, C.verde, C.legno) + albero(890, 900, 1.6, C.verde, C.legno);
  }, 'Salmo 84,2', 'Quanto sono amabili le tue dimore, Signore.');

  add('giardino-farfalle', 'Il giardino delle farfalle', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(860, 130, 80, C.sole) + nuvola(90, 200, 260, C.bianco) + nuvola(520, 480, 220, C.bianco);
    t += strato([640, 600, 650, 610, 640], C.verde) + strato([790, 770, 800, 775, 790], C.prato);
    t += farfalla(280, 330, 1.6, C.arancio, C.sole) + farfalla(700, 300, 1.45, C.viola, C.rosa);
    const cs = [C.rosso, C.sole, C.rosa, C.viola, C.arancio];
    [110, 305, 500, 695, 890].forEach((x, i) => { t += tulipano(x, 1000, i % 2 ? 1.25 : 1.45, cs[i], C.bosco); });
    return t;
  }, 'Cantico 2,12', 'I fiori sono apparsi nei campi: è tornata la primavera.');

  add('colomba-acque', 'La colomba sulle acque', 1, () => {
    let t = cielo([C.azzurro, C.cielo, C.cielo2], 600) + disco(790, 190, 150, C.luce) + disco(790, 190, 92, C.sole);
    t += nuvola(40, 170, 250, C.neve) + nuvola(420, 110, 200, C.neve) + poli([[-20, 640], [120, 470], [210, 560], [300, 500], [420, 640]], C.grigio);
    t += onde(620, 20, 240, C.mare2);
    t += riga('M770 428Q830 440 880 480', 6) + ell(842, 418, 38, 17, C.verde, -30) + ell(900, 452, 38, 17, C.verde, 8) + ell(872, 508, 38, 17, C.verde, 64);
    t += sog('colomba', 440, 400, 3.6, C.bianco, [C.neve, C.neve, C.neve], { lines: true });
    return t + onde(740, 24, 260, C.mare, 80) + onde(870, 24, 220, C.fondo, 30);
  }, 'Genesi 8,11', 'La colomba tornò da Noè con un ramoscello d’ulivo nel becco.');

  add('balena', 'La balena e i pesciolini', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(150, 110, 70, C.sole) + onde(270, 22, 250, C.mare2);
    t += sog('balena', 490, 410, 3.5, C.pietra, [C.bianco, C.grigio, C.bianco, C.grigio]);
    t += strato([640, 660, 630, 655, 640], C.mare) + strato([930, 950, 920, 945, 930], C.sabbia);
    t += blob([[120, 960], [100, 860], [140, 790], [118, 730], [160, 700], [190, 780], [165, 850], [200, 960]], C.verde);
    t += blob([[850, 960], [830, 880], [870, 820], [850, 760], [895, 740], [920, 810], [895, 880], [930, 960]], C.verde);
    t += pesce(300, 790, 1.25, false, C.arancio, C.rosso) + pesce(560, 860, 1.15, true, C.rosso, C.arancio) + pesce(740, 740, 1.3, true, C.arancio, C.rosso);
    t += pesce(170, 560, 1.1, false, C.rosso, C.arancio);
    return t + disco(905, 580, 26, C.cielo) + disco(850, 668, 22, C.cielo) + disco(90, 690, 24, C.cielo) + disco(420, 730, 22, C.cielo);
  }, 'Giona 2,1', 'Il Signore mandò un grande pesce, e Giona fu salvo.');

  add('frutta', 'La ciotola di frutta', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.alba) + rett(-10, 560, 1020, 70, C.lilla) + strato([760, 760], C.legno) + strato([930, 930], C.bruno);
    t += disco(120, 800, 72, C.rosso) + ell(150, 722, 40, 18, C.verde, -24) + ell(905, 820, 78, 52, C.sole, -12);
    t += forma('M250 560C300 380 480 300 640 330C520 360 400 450 330 590Z', C.sole);
    t += disco(380, 520, 104, C.rosso) + disco(560, 470, 108, C.arancio) + blob([[700, 560], [650, 480], [690, 400], [730, 360], [765, 400], [800, 480], [770, 570]], C.prato);
    t += ell(600, 372, 44, 20, C.verde, -30) + ell(420, 418, 40, 18, C.verde, 20);
    const bowl = 'M170 590L830 590C830 760 690 860 500 860C310 860 170 760 170 590Z';
    t += forma(bowl, C.bianco) + A.clip(bowl, rett(100, 668, 800, 66, C.lilla)) + A.open(bowl) + rett(390, 856, 220, 46, C.bianco, 10);
    for (const p of [[764, 566], [820, 566], [876, 566], [792, 614], [848, 614], [820, 662]]) t += disco(p[0], p[1], 34, C.viola);
    return t;
  });

  add('candela-bibbia', 'La candela e la Bibbia', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.sera) + rett(560, 60, 390, 400, C.legno, 8) + rett(596, 96, 143, 146, C.notte) + rett(771, 96, 143, 146, C.notte) + rett(596, 278, 143, 146, C.notte) + rett(771, 278, 143, 146, C.notte);
    t += disco(842, 168, 50, C.luce) + stella(668, 350, 44, C.luce) + croce(130, 90, 120, 190, 36, C.oro);
    t += disco(300, 372, 150, C.luce) + strato([690, 690], C.legno) + strato([940, 940], C.bruno);
    t += sog('candela', 300, 560, 2.7, C.oro, [C.sole, C.arancio, C.bianco, C.alba]);
    return t + sog('bibbia', 655, 730, 2.9, C.vino, [C.bianco, C.bianco, C.rosso]);
  }, 'Salmo 119,105', 'La tua parola è una lampada per i miei passi.');

  add('tenda-deserto', 'La tenda nel deserto', 1, () => {
    let t = cielo([C.cielo, C.alba], 520) + disco(170, 160, 92, C.sole);
    t += strato([520, 470, 545, 490, 530], C.duna) + strato([640, 685, 620, 670, 650], C.sabbia);
    t += palma(140, 800, 1.45, 30, C.verde, C.legno) + sog('tenda', 560, 640, 3.5, C.rosso, [C.vino, C.bruno, C.sole, C.sole]);
    t += palma(900, 790, 1.25, -30, C.verde, C.legno);
    return t + strato([875, 850, 890, 860, 880], C.duna) + blob([[300, 930], [330, 880], [400, 870], [440, 910], [420, 950], [330, 960]], C.grigio) + blob([[640, 950], [660, 905], [720, 895], [760, 930], [740, 965], [670, 972]], C.grigio);
  }, 'Genesi 18,1', 'Abramo sedeva all’ingresso della tenda nell’ora più calda del giorno.');

  add('tre-croci', 'Le tre croci all’alba', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.alba) + spicchi(500, 690, 1100, 172.5, 367.5, 13, [C.alba, C.pesca]) + disco(500, 690, 170, C.luce) + disco(500, 690, 112, C.sole);
    t += nuvola(60, 250, 250, C.rosa) + nuvola(700, 190, 240, C.rosa);
    t += strato([760, 700, 600, 700, 760], C.terra);
    t += croce(255, 395, 150, 330, 38, C.bruno) + croce(745, 395, 150, 330, 38, C.bruno) + croce(500, 250, 200, 440, 46, C.bruno);
    return t + strato([870, 840, 880, 850, 875], C.legno);
  }, 'Luca 23,33', 'Sul colle tre croci: da lì è venuta la nostra salvezza.');

  add('tomba-vuota', 'Il giardino della tomba vuota', 1, () => {
    let t = cielo([C.cielo, C.alba], 460) + disco(820, 250, 150, C.luce) + disco(820, 250, 90, C.sole);
    t += cipresso(90, 760, 90, 360, C.bosco) + cipresso(935, 780, 84, 300, C.bosco);
    t += blob([[150, 790], [170, 520], [300, 360], [500, 300], [700, 360], [830, 520], [850, 790]], C.grigio) + blob([[260, 790], [270, 620], [350, 500], [500, 450], [650, 500], [730, 620], [740, 790]], C.pietra);
    t += forma('M400 790L400 620A100 100 0 0 1 600 620L600 790Z', C.luce) + strato([775, 760, 785, 765, 778], C.prato);
    t += forma('M410 780L590 780L720 1010L280 1010Z', C.sabbia) + disco(735, 690, 112, C.sabbia) + disco(735, 690, 56, C.duna);
    return t + fiore(110, 900, 56, C.rosso, C.sole) + fiore(205, 945, 46, C.bianco, C.sole) + fiore(900, 910, 56, C.rosso, C.sole) + fiore(790, 950, 46, C.bianco, C.sole);
  }, 'Matteo 28,6', 'Non è qui: è risorto, come aveva detto.');

  add('albero-natale', 'L’albero di Natale e i regali', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.alba) + strato([800, 800], C.legno) + ell(430, 915, 380, 70, C.rosso);
    t += rett(408, 730, 44, 80, C.bruno) + rett(372, 800, 116, 86, C.oro, 8);
    t += poli([[150, 760], [430, 430], [710, 760]], C.bosco) + poli([[215, 560], [430, 275], [645, 560]], C.verde) + poli([[280, 385], [430, 150], [580, 385]], C.bosco) + stella(430, 128, 66, C.sole);
    for (const b of [[320, 690, C.rosso], [545, 690, C.azzurro], [432, 640, C.sole], [362, 490, C.azzurro], [500, 480, C.rosso], [430, 320, C.sole]]) t += disco(b[0], b[1], 27, b[2]);
    return t + regalo(125, 960, 170, 120, C.viola, C.sole) + regalo(700, 960, 190, 150, C.azzurro, C.bianco) + regalo(900, 960, 150, 110, C.rosso, C.sole);
  }, 'Isaia 9,5', 'Un bambino è nato per noi: il dono più grande.');

  add('uova-cestino', 'Le uova di Pasqua nel cestino', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(130, 130, 74, C.sole) + strato([560, 520, 575, 530, 560], C.verde) + strato([760, 745, 770, 750, 762], C.prato);
    t += arco(500, 575, 262, 36, C.legno);
    t += uovo(335, 500, 74, 98, [C.rosa, C.sole, C.rosa]) + uovo(665, 500, 74, 98, [C.viola, C.lilla, C.viola]) + uovo(500, 470, 78, 104, [C.azzurro, C.bianco, C.azzurro]);
    t += uovo(418, 545, 70, 92, [C.sole, C.azzurro, C.sole]) + uovo(582, 545, 70, 92, [C.lilla, C.rosa, C.lilla]);
    t += cesto(500, 580, 560, 300, C.terra, C.duna);
    return t + fiore(105, 900, 54, C.bianco, C.sole) + fiore(895, 905, 54, C.rosa, C.sole);
  }, 'Marco 16,6', 'La vita nuova della Pasqua: Gesù è risorto.');

  add('girasoli', 'Il campo di girasoli', 1, () => {
    let t = cielo([C.azzurro, C.cielo], 420) + nuvola(60, 200, 270, C.bianco) + nuvola(650, 150, 250, C.bianco);
    t += strato([455, 420, 465, 430, 455], C.verde) + strato([560, 575, 550, 570, 560], C.oliva);
    t += girasole(345, 450, 74, 260, C.sole, C.bruno) + girasole(655, 440, 74, 260, C.sole, C.bruno);
    t += strato([720, 700, 730, 705, 720], C.prato);
    return t + girasole(190, 590, 124, 420, C.sole, C.bruno, C.bosco) + girasole(810, 600, 124, 420, C.sole, C.bruno, C.bosco) + girasole(500, 500, 140, 520, C.sole, C.bruno, C.bosco);
  }, 'Salmo 113,3', 'Dal sorgere del sole al suo tramonto sia lodato il nome del Signore.');

  add('gallo-alba', 'Il gallo sullo steccato', 1, () => {
    let t = cielo([C.rosa, C.pesca, C.alba], 500) + disco(770, 500, 135, C.sole) + strato([505, 470, 515, 480, 500], C.bosco) + strato([682, 682], C.prato);
    t += rett(-10, 660, 1020, 46, C.terra) + rett(-10, 810, 1020, 46, C.terra);
    for (const x of [105, 370, 635, 900]) t += poli([[x - 30, 1010], [x - 30, 596], [x, 558], [x + 30, 596], [x + 30, 1010]], C.legno);
    return t + sog('gallo', 400, 420, 2.7, C.bianco, [C.vino, C.arancio, C.rosso, C.rosso, C.sole, C.sole, C.sole, C.arancio]);
  }, 'Marco 13,35', 'Vegliate: non sapete se il padrone tornerà al canto del gallo o al mattino.');

  add('tartaruga-spiaggia', 'La tartaruga sulla spiaggia', 1, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(160, 130, 80, C.sole) + nuvola(520, 170, 260, C.bianco) + onde(330, 20, 250, C.mare2) + onde(440, 22, 230, C.mare, 60);
    t += strato([570, 550, 580, 555, 570], C.sabbia) + palma(885, 640, 1.5, -40, C.verde, C.legno);
    t += sog('tartaruga', 450, 730, 3.5, C.prato, [C.terra, C.oliva, C.oliva, C.oliva]);
    return t + stella(140, 900, 62, C.arancio) + stella(830, 915, 54, C.arancio, 5, 0.44, 20);
  }, 'Salmo 104,25', 'Ecco il mare, grande e spazioso, pieno di creature piccole e grandi.');

  add('corona-cuscino', 'La corona sul cuscino', 1, () => {
    let t = spicchi(500, 430, 1000, 0, 360, 12, [C.notte, C.notte2]) + strato([790, 790], C.viola);
    t += blob([[150, 760], [170, 640], [500, 600], [830, 640], [850, 760], [800, 860], [500, 885], [200, 860]], C.vino);
    t += disco(150, 760, 30, C.oro) + disco(850, 760, 30, C.oro);
    return t + sog('corona', 500, 440, 3.2, C.sole, [C.oro, C.rosso, C.azzurro, C.azzurro, C.azzurro, C.rosso, C.rosso]);
  }, 'Apocalisse 2,10', 'Sii fedele fino alla fine, e ti darò la corona della vita.');

  /* ---------- altri mattoncini per le scene più ricche ---------- */
  const arcoD = (x, y, w, h) => `M${P(x, y + h)}L${P(x, y + w / 2)}A${n(w / 2)} ${n(w / 2)} 0 0 1 ${P(x + w, y + w / 2)}L${P(x + w, y + h)}Z`;
  /* finestra ad arco: cornice spessa k e, dentro, un pezzo di scena (body deve riempire tutto il vano) */
  const finestra = (x, y, w, h, cf, body, k) => {
    const d = arcoD(x + (k || 32), y + (k || 32), w - 2 * (k || 32), h - (k || 32));
    return forma(arcoD(x, y, w, h), cf) + A.clip(d, body) + A.open(d);
  };
  /* vaso: (x, y) = centro della base; c2 = fascia */
  function vaso(x, y, w, h, c, c2) {
    const d = `M${P(x - w * 0.28, y)}C${P(x - w * 0.64, y - h * 0.3)} ${P(x - w * 0.58, y - h * 0.72)} ${P(x - w * 0.2, y - h * 0.84)}L${P(x - w * 0.27, y - h)}L${P(x + w * 0.27, y - h)}L${P(x + w * 0.2, y - h * 0.84)}C${P(x + w * 0.58, y - h * 0.72)} ${P(x + w * 0.64, y - h * 0.3)} ${P(x + w * 0.28, y)}Z`;
    return forma(d, c) + (c2 ? A.clip(d, rett(x - w, y - h * 0.62, w * 2, h * 0.26, c2)) + A.open(d) : '');
  }
  /* giglio: (x, y) = centro del fiore; cinque petali a punta, bottone, stelo e due foglie */
  function giglio(x, y, s, c1, c2, cc, cl, len) {
    let t = riga(`M${n(x)} ${n(y)}L${n(x)} ${n(y + len)}`, 8);
    for (const g of [-1, 1]) t += forma(`M${P(x, y + len * 0.96)}C${P(x + g * 70 * s, y + len * 0.74)} ${P(x + g * 96 * s, y + len * 0.5)} ${P(x + g * 88 * s, y + len * 0.3)}C${P(x + g * 48 * s, y + len * 0.5)} ${P(x + g * 12 * s, y + len * 0.72)} ${P(x, y + len * 0.96)}Z`, cl);
    const pet = (deg, c) => {
      const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), Ln = 156 * s, w = 36 * s, q = (f, k) => P(x + dx * Ln * f - dy * w * k, y + dy * Ln * f + dx * w * k);
      return forma(`M${P(x, y)}C${q(0.3, -1)} ${q(0.75, -1)} ${q(1, 0)}C${q(0.75, 1)} ${q(0.3, 1)} ${P(x, y)}Z`, c);
    };
    t += pet(-162, c1) + pet(-18, c1) + pet(-126, c2) + pet(-54, c2) + pet(-90, c1);
    return t + disco(x, y, 25 * s, cc);
  }
  /* barca a vela: (x, y) = centro della chiglia. Scafo, bordo, due vele con una fascia */
  function barca(x, y, s, ch, cr, c1, c2, fl) {
    const k = A.at(x, y, s, fl), s1 = k.d('M12 -262L160 -42L12 -42Z'), s2 = k.d('M-12 -226L-12 -42L-136 -42Z');
    return k.open('M0 -276L0 -30', `stroke-width="${n(8 * s)}"`) +
      forma(s1, c1) + A.clip(s1, k.path('M-20 -160L220 -160L220 -100L-20 -100Z', F(c2))) + A.open(s1) + forma(s2, c2) +
      k.path('M-176 -30L176 -30C156 44 112 62 62 62L-62 62C-112 62 -156 44 -176 -30Z', F(ch)) + k.path('M-190 -50L190 -50L176 -10L-176 -10Z', F(cr));
  }
  const nota = (x, y, s, c) => ell(x, y, 33 * s, 24 * s, c, -20) + riga(`M${n(x + 30 * s)} ${n(y - 8 * s)}L${n(x + 30 * s)} ${n(y - 120 * s)}L${n(x + 62 * s)} ${n(y - 96 * s)}`, 7);
  /* spiga: (x, y) = punta; sette chicchi e lo stelo fino in fondo al foglio */
  function spiga(x, y, s, c1, c2) {
    let t = riga(`M${n(x)} ${n(y + 40 * s)}L${n(x)} 1010`, 7);
    for (let j = 3; j >= 1; j--) t += ell(x - 27 * s, y + j * 54 * s, 21 * s, 38 * s, j % 2 ? c1 : c2, -24) + ell(x + 27 * s, y + j * 54 * s, 21 * s, 38 * s, j % 2 ? c2 : c1, 24);
    return t + ell(x, y, 21 * s, 40 * s, c1);
  }
  /* grappolo: righe di acini che si accavallano un poco; rows = [4, 3, 2, 1] */
  function grappolo(x, y, r, c, rows) {
    let t = '';
    (rows || [3, 2, 1]).forEach((k, j) => { for (let i = 0; i < k; i++) t += disco(x + (i - (k - 1) / 2) * r * 1.72, y + j * r * 1.5, r, c); });
    return t;
  }
  const foglia5 = (x, y, r, c, rot) => forma(A.scallop(x, y, r, r * 0.86, 5, 0.62, rot || 0), c);
  const coccinella = (x, y, r) => A.circle(x, y - r * 0.82, r * 0.52, 'fill="#111"') + disco(x, y, r, C.rosso) + A.thin(riga(`M${n(x)} ${n(y - r * 0.5)}L${n(x)} ${n(y + r * 0.5)}`), 3.2);

  /* ---------- scene medie ---------- */
  add('arpa', 'L’arpa di Davide', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.alba) + rett(-10, 640, 1020, 120, C.pesca) + scacchi(0, 760, 1000, 240, 6, 3, C.terra, C.sabbia) + riga('M0 760L1000 760');
    t += finestra(40, 190, 290, 450, C.legno, rett(0, 0, 400, 700, C.cielo) + disco(230, 330, 46, C.sole) + strato([520, 480, 540], C.verde, 40, 330));
    t += nota(110, 120, 1, C.viola) + nota(300, 90, 1, C.vino) + nota(455, 150, 1, C.viola) + nota(120, 705, 0.95, C.vino) + nota(290, 715, 0.95, C.viola);
    return t + ell(650, 890, 300, 64, C.vino) + sog('arpa', 650, 480, 3.3, C.oro, [C.vino], { hole: C.luce, lines: true });
  }, 'Salmo 33,2', 'Lodate il Signore con la cetra, con l’arpa a dieci corde.');

  add('ancora-riva', 'L’àncora sulla riva', 2, () => {
    let t = cielo([C.cielo, C.cielo2], 420) + disco(830, 120, 76, C.sole) + nuvola(380, 150, 240, C.bianco) + nuvola(560, 300, 200, C.bianco);
    t += onde(430, 16, 220, C.mare2) + poli([[640, 470], [640, 380], [730, 470]], C.bianco) + forma('M560 478L760 478C745 520 700 530 660 530C620 530 575 520 560 478Z', C.rosso);
    t += onde(530, 18, 250, C.mare, 60) + blob([[-30, 640], [-20, 470], [90, 430], [230, 450], [320, 560], [300, 660]], C.grigio);
    t += sog('torre', 140, 300, 1.9, C.bianco, [C.rosso, C.pietra, C.legno]) + onde(625, 18, 230, C.mare2, 20);
    t += strato([700, 680, 715, 690, 705], C.sabbia) + rett(96, 700, 64, 200, C.legno) + rett(84, 672, 88, 40, C.legno, 8);
    t += riga('M128 720C240 800 330 700 498 512', 7) + sog('ancora', 600, 740, 2.8, C.pietra, [C.legno, C.grigio, C.grigio], { hole: C.sabbia });
    t += stella(905, 915, 58, C.arancio) + stella(300, 940, 50, C.arancio, 5, 0.44, 24);
    for (const p of [[230, 850, 30], [870, 760, 34], [420, 960, 24], [960, 840, 26]]) t += blob([[p[0] - p[2] * 1.5, p[1] + p[2]], [p[0] - p[2] * 1.2, p[1] - p[2] * 0.5], [p[0], p[1] - p[2]], [p[0] + p[2] * 1.3, p[1] - p[2] * 0.4], [p[0] + p[2] * 1.5, p[1] + p[2]]], C.grigio);
    return t;
  }, 'Ebrei 6,19', 'La speranza è come un’àncora, sicura e salda.');

  add('chiave-porta', 'La chiave e la porta aperta', 2, () => {
    let t = mattoni(0, 0, 1000, 770, 7, 4, [C.duna, C.sabbia, C.terra]) + rett(-10, 770, 1020, 250, C.grigio) + rett(230, 770, 540, 56, C.pietra);
    const vano = rett(0, 0, 1000, 1000, C.cielo) + disco(500, 330, 150, C.luce) + disco(500, 330, 88, C.sole) + strato([560, 520, 570], C.verde, 280, 720) + forma('M440 770L560 770L530 560L470 560Z', C.sabbia);
    t += finestra(280, 110, 440, 660, C.legno, vano, 40);
    t += poli([[720, 150], [900, 230], [900, 850], [720, 770]], C.legno) + poli([[752, 230], [868, 280], [868, 480], [752, 450]], C.bruno) + poli([[752, 510], [868, 540], [868, 780], [752, 720]], C.bruno);
    return t + sog('chiave', 430, 905, 2.5, C.oro, [C.sole, C.sole], { hole: C.grigio });
  }, 'Apocalisse 3,8', 'Ho aperto davanti a te una porta che nessuno può chiudere.');

  add('arcobaleno-monti', 'L’arcobaleno sui monti', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(110, 110, 70, C.sole) + arcobaleno(520, 640, 520, 40, [C.rosso, C.arancio, C.sole, C.verde, C.mare, C.viola], C.cielo);
    t += nuvola(700, 130, 250, C.bianco) + nuvola(200, 250, 200, C.bianco);
    const monte = (x, top, w, base) => poli([[x - w, base], [x, top], [x + w, base]], C.grigio) + poli([[x - w * 0.24, top + (base - top) * 0.24], [x, top], [x + w * 0.24, top + (base - top) * 0.24], [x + w * 0.1, top + (base - top) * 0.19], [x, top + (base - top) * 0.3], [x - w * 0.1, top + (base - top) * 0.19]], C.bianco);
    t += monte(190, 330, 250, 720) + monte(840, 360, 230, 720) + monte(520, 250, 300, 720);
    t += strato([700, 660, 715, 670, 700], C.verde) + ell(500, 800, 300, 62, C.mare) + strato([850, 870, 840, 868, 850], C.prato);
    t += pino(90, 850, 1.15, C.bosco, C.verde, C.legno) + pino(905, 860, 1.2, C.bosco, C.verde, C.legno) + pino(250, 960, 1.25, C.verde, C.bosco, C.legno) + pino(760, 975, 1.3, C.verde, C.bosco, C.legno);
    return t + fiore(440, 935, 48, C.rosso, C.sole) + fiore(580, 945, 46, C.viola, C.sole);
  }, 'Genesi 9,16', 'Guarderò l’arcobaleno e ricorderò la mia alleanza con la terra.');

  add('ghirlanda', 'La ghirlanda di benvenuto', 2, () => {
    let t = '';
    for (let i = 0; i < 5; i++) t += rett(i * 200, -10, 200, 1020, i % 2 ? C.terra : C.legno);
    t += rett(-10, -10, 1020, 130, C.bruno) + rett(150, 26, 200, 70, C.cielo, 8) + rett(400, 26, 200, 70, C.cielo, 8) + rett(650, 26, 200, 70, C.cielo, 8) + disco(900, 560, 36, C.oro);
    t += rett(240, 905, 520, 80, C.vino, 10);
    for (let i = 0; i < 16; i++) { const a = i * 22.5 + 11, p = A.pol(500, 500, 300, a); t += ell(p[0], p[1], 84, 40, i % 2 ? C.bosco : C.verde, a + 90 + (i % 2 ? 24 : -24)); }
    for (let i = 0; i < 8; i++) { const p = A.pol(500, 500, 300, i * 45 + 33); if (i !== 1) t += disco(p[0], p[1], 26, C.rosso); }
    t += sog('campana', 500, 480, 1.7, C.oro, [C.sole, C.sole, C.sole, C.rosso]);
    t += poli([[470, 800], [420, 930], [470, 910], [500, 950], [506, 800]], C.vino) + poli([[530, 800], [580, 930], [530, 910], [500, 950], [494, 800]], C.vino);
    return t + ell(410, 790, 92, 52, C.rosso, 14) + ell(590, 790, 92, 52, C.rosso, -14) + disco(500, 794, 40, C.vino);
  }, 'Salmo 100,4', 'Entrate dalle sue porte con canti di lode.');

  add('villaggio', 'Il villaggio sul colle', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(140, 120, 76, C.sole) + nuvola(380, 160, 250, C.bianco) + nuvola(720, 110, 220, C.bianco);
    t += strato([470, 380, 330, 390, 480], C.verde);
    const h = (x, y, w, hh, cw, cr, fin, dx) => casa(x, y, w, hh, cw, cr, C.legno, { tetto: 'punta', fin, cf: C.mare2, dx });
    t += h(330, 520, 170, 130, C.sabbia, C.rosso, [[0.27, 0.34]], -0.15) + h(520, 480, 180, 150, C.bianco, C.arancio, [[-0.27, 0.32]], 0.15) + h(700, 530, 170, 130, C.alba, C.rosso, [[0.27, 0.34]], -0.15);
    t += strato([560, 540, 520, 545, 570], C.prato) + albero(130, 700, 1.25, C.bosco, C.legno) + albero(880, 700, 1.3, C.bosco, C.legno);
    t += h(250, 740, 210, 170, C.bianco, C.arancio, [[-0.28, 0.3], [0.28, 0.3]]) + h(500, 720, 220, 190, C.alba, C.rosso, [[-0.28, 0.28], [0.28, 0.28]]) + h(755, 745, 210, 170, C.sabbia, C.arancio, [[-0.28, 0.3], [0.28, 0.3]]);
    t += strato([760, 745, 770, 750, 762], C.verde) + forma('M440 752C470 840 380 900 300 1010L640 1010C640 900 560 840 560 752Z', C.sabbia);
    return t + h(130, 980, 210, 160, C.alba, C.rosso, [[0.26, 0.3]], -0.16) + h(865, 985, 220, 160, C.bianco, C.rosso, [[-0.26, 0.3]], 0.16);
  }, 'Matteo 5,14', 'Non può restare nascosta una città che sta sopra un monte.');

  add('vigna', 'La vigna', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(840, 150, 80, C.sole) + strato([470, 430, 480, 440, 470], C.oliva) + strato([590, 610, 580, 605, 590], C.verde);
    t += casa(500, 600, 190, 130, C.duna, C.vino, C.legno, { tetto: 'punta', fin: [[0.27, 0.34]], cf: C.bruno, dx: -0.15 }) + strato([740, 725, 750, 730, 742], C.prato);
    t += rett(110, 250, 56, 770, C.legno) + rett(834, 250, 56, 770, C.legno) + rett(-10, 200, 1020, 60, C.bruno);
    [[250, 330], [500, 330], [750, 330]].forEach((p) => { t += grappolo(p[0], p[1], 34, C.viola, [3, 2, 1]); });
    [[375, 300], [625, 300]].forEach((p) => { t += grappolo(p[0], p[1], 30, C.vino, [2, 1]); });
    [[190, 180, 0], [310, 215, 0.6], [440, 185, 0.2], [565, 215, 0.9], [690, 185, 0.4], [815, 212, 0.1]].forEach((p, i) => { t += foglia5(p[0], p[1], 66, i % 2 ? C.bosco : C.verde, p[2]); });
    t += cesto(500, 800, 330, 180, C.terra, C.duna);
    return t + grappolo(500, 716, 30, C.viola, [4, 3]) + cesto(500, 800, 330, 180, C.terra, C.duna);
  }, 'Giovanni 15,5', 'Io sono la vite, voi i tralci: chi rimane in me porta molto frutto.');

  add('campo-grano', 'Il campo di grano', 2, () => {
    let t = cielo([C.azzurro, C.cielo], 400) + disco(160, 130, 80, C.sole) + nuvola(420, 150, 250, C.bianco) + nuvola(730, 250, 210, C.bianco);
    t += strato([430, 390, 440, 400, 430], C.verde) + casa(770, 500, 190, 120, C.bianco, C.rosso, C.legno, { tetto: 'punta' }) + albero(930, 520, 1.1, C.verde, C.legno);
    t += strato([500, 520, 490, 515, 500], C.duna) + strato([640, 620, 650, 625, 640], C.sabbia) + strato([800, 815, 790, 812, 800], C.duna);
    t += spiga(150, 470, 1.25, C.sole, C.oro) + spiga(390, 400, 1.35, C.oro, C.sole) + spiga(630, 480, 1.25, C.sole, C.oro) + spiga(860, 610, 1.2, C.oro, C.sole);
    return t + fiore(265, 900, 52, C.rosso, C.legno) + fiore(510, 925, 50, C.rosso, C.legno) + fiore(745, 915, 52, C.rosso, C.legno);
  }, 'Matteo 13,8', 'Il seme caduto nella terra buona diede frutto: cento, sessanta, trenta volte tanto.');

  add('lampada', 'La lampada sul lucerniere', 2, () => {
    let t = spicchi(660, 320, 1200, 0, 360, 18, [C.sera, C.viola]) + disco(660, 320, 230, C.pesca) + disco(660, 320, 150, C.luce);
    t += rett(30, 430, 330, 40, C.legno) + vaso(110, 430, 130, 190, C.terra, C.duna) + vaso(265, 430, 120, 160, C.vino, C.duna);
    t += strato([850, 850], C.legno) + rett(-10, 905, 1020, 50, C.vino) + rett(470, 540, 60, 290, C.oro) + poli([[380, 850], [420, 800], [580, 800], [620, 850]], C.oro) + rett(390, 500, 220, 46, C.oro, 12);
    return t + vaso(880, 850, 150, 230, C.terra, C.vino) + sog('lampada', 500, 420, 2, C.terra, [C.sole, C.duna]);
  }, 'Matteo 5,15', 'Non si accende una lampada per nasconderla, ma perché faccia luce a tutta la casa.');

  add('notte-pastori', 'La notte dei pastori', 2, () => {
    let t = cielo([C.notte, C.notte2, C.sera], 540) + spicchi(500, -60, 760, 58, 122, 5, [C.notte2, C.sera]) + disco(500, 70, 120, C.luce);
    for (const p of [[110, 110, 44], [270, 250, 40], [890, 120, 46], [740, 270, 40], [150, 400, 38], [860, 420, 38]]) t += stella(p[0], p[1], p[2], C.luce);
    t += strato([540, 500, 555, 510, 545], C.bosco) + poli([[60, 700], [190, 480], [320, 700]], C.duna) + poli([[150, 700], [190, 600], [230, 700]], C.legno);
    t += strato([690, 670, 700, 675, 692], C.verde) + pecora(480, 690, 1.05, false, C.bianco, C.duna) + pecora(700, 700, 1.1, true, C.bianco, C.duna) + pecora(900, 740, 1.2, true, C.bianco, C.duna);
    t += strato([800, 815, 795, 812, 800], C.prato) + pecora(190, 930, 1.5, false, C.bianco, C.duna) + pecora(820, 950, 1.45, true, C.bianco, C.duna);
    t += poli([[400, 930], [420, 890], [620, 950], [600, 990]], C.legno) + poli([[600, 930], [580, 890], [380, 950], [400, 990]], C.legno);
    return t + fiamma(440, 930, 100, 150, C.arancio) + fiamma(565, 930, 100, 150, C.arancio) + fiamma(500, 935, 150, 250, C.arancio, C.sole);
  }, 'Luca 2,8', 'C’erano dei pastori che vegliavano di notte il loro gregge.');

  add('mangiatoia', 'La mangiatoia sotto la stella', 2, () => {
    let t = spicchi(500, 140, 1200, 0, 360, 14, [C.notte, C.notte2]) + disco(500, 140, 150, C.luce) + stella(500, 140, 118, C.sole, 8, 0.45);
    for (const p of [[110, 110], [880, 100], [200, 290], [800, 300]]) t += stella(p[0], p[1], 42, C.luce);
    t += strato([850, 850], C.duna);
    for (let i = 0; i < 7; i++) t += rett(220 + i * 80, 470, 80, 390, i % 2 ? C.duna : C.terra);
    t += rett(180, 450, 56, 420, C.bruno) + rett(764, 450, 56, 420, C.bruno) + poli([[110, 480], [500, 300], [500, 480]], C.legno) + poli([[890, 480], [500, 300], [500, 480]], C.bruno);
    t += riga('M410 760L590 850M590 760L410 850', 9) + disco(590, 640, 56, C.luce) + forma(A.scallop(500, 720, 180, 56, 12), C.oro);
    t += ell(480, 672, 120, 44, C.bianco, -6) + disco(590, 640, 34, C.alba) + poli([[340, 740], [660, 740], [620, 820], [380, 820]], C.legno);
    t += rett(40, 800, 150, 100, C.oro, 6) + rett(40, 835, 150, 30, C.legno) + rett(835, 790, 140, 110, C.oro, 6) + rett(835, 830, 140, 30, C.legno);
    return t + pecora(230, 985, 1.3, false, C.bianco, C.alba) + pecora(770, 985, 1.3, true, C.bianco, C.alba);
  }, 'Luca 2,7', 'Maria avvolse il bambino in fasce e lo depose in una mangiatoia.');

  add('doni-magi', 'I doni dei Magi', 2, () => {
    let t = '';
    for (let i = 0; i < 8; i++) t += rett(i * 125, -10, 125, 660, i % 2 ? C.notte2 : C.notte);
    t += disco(500, 150, 128, C.luce) + stella(500, 150, 98, C.sole, 8, 0.45) + strato([640, 640], C.vino) + strato([900, 900], C.oro);
    for (let i = 0; i < 5; i++) t += poli([[100 + i * 200, 918], [150 + i * 200, 960], [100 + i * 200, 1002], [50 + i * 200, 960]], i % 2 ? C.viola : C.vino);
    t += forma('M350 520A150 110 0 0 1 650 520Z', C.sole) + rett(350, 520, 300, 190, C.oro, 6) + rett(410, 420, 40, 290, C.legno) + rett(550, 420, 40, 290, C.legno) + disco(500, 540, 30, C.legno);
    t += disco(380, 780, 34, C.sole) + disco(470, 800, 34, C.sole) + disco(560, 790, 34, C.sole) + disco(650, 800, 34, C.sole);
    t += vaso(175, 760, 190, 300, C.mare2, C.bianco) + ell(175, 450, 60, 28, C.bianco) + blob([[150, 420], [120, 350], [170, 290], [140, 230], [200, 240], [225, 300], [190, 360], [215, 420]], C.bianco);
    return t + vaso(835, 760, 170, 330, C.verde, C.viola) + ell(835, 418, 52, 26, C.viola) + disco(835, 380, 28, C.sole);
  }, 'Matteo 2,11', 'Aprirono i loro scrigni e gli offrirono oro, incenso e mirra.');

  add('mare-rosso', 'Il passaggio del mare', 2, () => {
    let t = cielo([C.sera, C.rosa, C.alba], 300) + disco(500, 300, 96, C.sole) + nuvola(60, 140, 240, C.bianco) + nuvola(700, 110, 230, C.bianco);
    t += onde(300, 16, 200, C.mare2) + onde(470, 20, 240, C.mare, 50) + onde(640, 22, 220, C.fondo, 20) + onde(820, 22, 260, C.mare, 90);
    t += pesce(140, 420, 1.15, false, C.arancio, C.sole) + pesce(880, 430, 1.15, true, C.sole, C.arancio) + pesce(120, 760, 1.3, false, C.sole, C.arancio) + pesce(890, 770, 1.3, true, C.arancio, C.sole);
    const via = 'M440 318L560 318L900 1010L100 1010Z';
    t += forma(via, C.sabbia) + A.clip(via, rett(0, 520, 1000, 150, C.duna) + rett(0, 830, 1000, 200, C.duna)) + A.open(via);
    for (let i = 0; i < 6; i++) { const y = 370 + i * 118, dx = 62 + (y - 318) * 0.49; t += disco(500 - dx, y, 26 + i * 4, C.bianco) + disco(500 + dx, y, 26 + i * 4, C.bianco); }
    return t + arco(545, 640, 62, 34, C.legno) + rett(573, 640, 34, 330, C.legno);
  }, 'Esodo 14,22', 'Le acque si divisero e il popolo passò all’asciutto.');

  add('torre', 'La torre di guardia', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(150, 130, 78, C.sole) + nuvola(660, 170, 260, C.bianco) + nuvola(240, 300, 200, C.bianco);
    t += strato([760, 640, 560, 650, 770], C.verde) + cipresso(230, 720, 84, 270, C.bosco) + cipresso(770, 720, 84, 270, C.bosco);
    t += riga('M500 60L500 20', 7) + poli([[504, 16], [600, 46], [504, 78]], C.rosso) + sog('torre', 500, 400, 3.5, C.sabbia, [C.duna, C.duna, C.legno, C.legno]);
    t += forma('M452 732L548 732L600 800L400 800Z', C.duna) + mattoni(0, 790, 1000, 120, 2, 5, [C.grigio, C.pietra]) + strato([905, 905], C.prato);
    t += albero(90, 800, 1.15, C.bosco, C.legno) + albero(915, 800, 1.2, C.bosco, C.legno);
    return t + fiore(170, 955, 46, C.rosso, C.sole) + fiore(500, 962, 44, C.rosso, C.sole) + fiore(830, 955, 46, C.rosso, C.sole);
  }, 'Proverbi 18,10', 'Il nome del Signore è una torre fortissima: il giusto vi corre ed è al sicuro.');

  add('pesca', 'La pesca miracolosa', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(150, 120, 74, C.sole) + nuvola(620, 130, 250, C.bianco) + strato([330, 290, 340, 300, 330], C.verde);
    t += onde(350, 14, 220, C.mare2) + onde(470, 18, 240, C.mare, 40) + barca(390, 520, 1.45, C.legno, C.terra, C.bianco, C.sabbia) + onde(590, 20, 230, C.mare2, 80);
    t += riga('M600 500C680 560 700 600 700 640', 6) + blob([[520, 700], [560, 620], [700, 600], [860, 640], [930, 760], [900, 900], [760, 960], [600, 930], [520, 820]], C.sabbia);
    t += onde(760, 20, 250, C.mare, 20) + onde(900, 20, 220, C.fondo, 70);
    t += pesce(650, 700, 0.95, false, C.arancio, C.sole) + pesce(810, 720, 0.95, true, C.sole, C.arancio) + pesce(690, 800, 1, true, C.sole, C.arancio) + pesce(830, 830, 0.95, false, C.arancio, C.sole) + pesce(700, 890, 0.9, false, C.arancio, C.sole);
    return t + pesce(200, 830, 1.2, false, C.sole, C.arancio) + pesce(330, 940, 1.1, true, C.arancio, C.sole);
  }, 'Luca 5,6', 'Presero una quantità enorme di pesci, e le reti quasi si rompevano.');

  add('pozzo', 'Il pozzo di Giacobbe', 2, () => {
    let t = cielo([C.cielo, C.alba], 440) + disco(840, 130, 80, C.sole) + strato([470, 430, 480, 440, 470], C.duna);
    t += casa(110, 520, 150, 120, C.bianco, C.terra, C.legno, { tetto: 'cupola' }) + casa(250, 540, 140, 150, C.bianco, C.terra, C.legno, { tetto: 'piatto' });
    t += strato([560, 580, 550, 575, 560], C.sabbia) + palma(170, 860, 1.35, 30, C.verde, C.legno) + palma(860, 840, 1.45, -30, C.verde, C.legno);
    t += rett(346, 300, 44, 320, C.legno) + rett(610, 300, 44, 320, C.legno) + rett(310, 262, 380, 50, C.terra, 8) + riga('M500 312L500 470', 6) + poli([[452, 470], [548, 470], [536, 560], [464, 560]], C.terra);
    t += mattoni(320, 610, 360, 210, 3, 3, [C.grigio, C.pietra]) + ell(500, 610, 196, 46, C.pietra) + ell(500, 610, 140, 27, C.mare);
    return t + strato([850, 870, 840, 866, 850], C.duna) + vaso(245, 960, 130, 180, C.terra, C.sabbia) + vaso(760, 965, 150, 200, C.terra, C.sabbia);
  }, 'Giovanni 4,14', 'Chi berrà dell’acqua che io gli darò non avrà più sete.');

  add('creazione', 'Il sole, la luna e le stelle', 2, () => {
    let t = spicchi(250, 290, 1200, 0, 360, 12, [C.cielo, C.cielo2]) + disco(250, 290, 176, C.luce) + disco(250, 290, 116, C.sole);
    t += nuvola(60, 560, 220, C.bianco) + forma('M560 -10C470 200 620 420 520 680L1010 680L1010 -10Z', C.notte) + forma('M800 -10C720 220 860 430 770 680L1010 680L1010 -10Z', C.notte2);
    t += disco(700, 170, 84, C.luce) + disco(738, 146, 70, C.notte);
    for (const p of [[620, 380, 42], [890, 110, 42], [900, 330, 46], [760, 520, 40], [640, 560, 36], [930, 540, 38]]) t += stella(p[0], p[1], p[2], C.luce);
    t += strato([690, 650, 700, 660, 690], C.verde) + albero(150, 790, 1.2, C.bosco, C.legno) + albero(350, 760, 1, C.bosco, C.legno) + cipresso(680, 800, 80, 250, C.bosco) + cipresso(860, 790, 80, 230, C.bosco);
    t += strato([800, 815, 790, 812, 800], C.prato);
    return t + fiore(100, 925, 50, C.rosso, C.sole) + fiore(330, 945, 46, C.rosso, C.sole) + fiore(620, 935, 48, C.bianco, C.sole) + fiore(880, 925, 50, C.bianco, C.sole);
  }, 'Genesi 1,16', 'Dio fece il sole per il giorno, la luna e le stelle per la notte.');

  add('pesci-mare', 'I pesci del mare', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.mare2) + strato([330, 345, 320, 340, 330], C.mare) + strato([660, 645, 670, 650, 660], C.fondo) + strato([905, 885, 915, 890, 905], C.sabbia);
    for (const p of [[90, 0], [230, 30], [880, 10]]) t += blob([[p[0] - 40, 960], [p[0] - 56, 850 - p[1]], [p[0] - 20, 780 - p[1]], [p[0] - 44, 700 - p[1]], [p[0], 660 - p[1]], [p[0] + 30, 740 - p[1]], [p[0] + 6, 830 - p[1]], [p[0] + 40, 960]], C.verde);
    t += blob([[560, 960], [530, 880], [470, 850], [490, 800], [550, 820], [560, 760], [610, 770], [620, 830], [690, 810], [700, 860], [650, 890], [640, 960]], C.rosa);
    t += sog('pesciolino', 340, 330, 2.5, C.arancio, [C.rosso, C.rosso, C.rosso, C.sole, C.rosso]) + sog('pesciolino', 670, 590, 2.1, C.viola, [C.lilla, C.lilla, C.lilla, C.rosa, C.lilla], { flip: true });
    t += pesce(780, 180, 1.3, true, C.sole, C.arancio) + pesce(160, 600, 1.2, false, C.rosa, C.viola) + pesce(390, 760, 1.1, false, C.sole, C.rosso) + pesce(820, 820, 1.15, true, C.arancio, C.rosso);
    for (const p of [[620, 120, 28], [560, 210, 22], [930, 420, 26], [60, 330, 24], [110, 180, 30], [940, 620, 22]]) t += disco(p[0], p[1], p[2], C.bianco);
    return t + stella(340, 950, 46, C.arancio) + stella(790, 955, 42, C.rosso, 5, 0.44, 20);
  }, 'Genesi 1,21', 'Dio creò tutti gli esseri viventi che guizzano nelle acque.');

  add('uccelli', 'Gli uccelli del cielo', 2, () => {
    let t = cielo([C.azzurro, C.cielo], 520) + disco(850, 130, 80, C.sole) + nuvola(80, 160, 250, C.bianco) + nuvola(430, 330, 210, C.bianco);
    t += forma('M-20 800C200 760 480 700 1020 520L1020 590C520 760 240 830 -20 880Z', C.legno) + forma('M520 690C560 520 640 380 760 250L812 284C700 410 630 540 590 700Z', C.legno);
    t += forma('M150 800C170 660 130 560 60 470L110 440C190 540 230 660 212 800Z', C.legno);
    const fg = [[330, 690, -20], [450, 780, 30], [660, 560, -50], [900, 500, -30], [960, 640, 20], [600, 300, 40], [820, 190, -30], [700, 440, 10], [40, 400, 50], [170, 400, -40], [250, 560, 30], [60, 700, -20]];
    fg.forEach((p, i) => { t += ell(p[0], p[1], 50, 23, i % 2 ? C.bosco : C.verde, p[2]); });
    t += uccello(330, 620, 1.45, false, C.rosso, C.arancio) + uccello(760, 480, 1.4, true, C.mare, C.sole) + uccello(160, 300, 1.3, false, C.sole, C.arancio) + uccello(560, 150, 1.3, true, C.viola, C.sole);
    t += ell(455, 640, 30, 38, C.bianco) + ell(515, 630, 30, 38, C.bianco) + ell(575, 640, 30, 38, C.bianco);
    return t + forma('M400 650C420 740 610 740 630 650C580 672 450 672 400 650Z', C.duna);
  }, 'Matteo 6,26', 'Guardate gli uccelli del cielo: il Padre vostro celeste li nutre.');

  add('gigli', 'I gigli del campo', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(860, 130, 78, C.sole) + nuvola(70, 150, 240, C.neve) + strato([560, 520, 570, 530, 560], C.verde) + strato([760, 745, 770, 750, 762], C.prato);
    t += farfalla(170, 330, 1.35, C.arancio, C.sole) + farfalla(620, 170, 1.2, C.viola, C.rosa);
    t += giglio(250, 560, 1.15, C.bianco, C.neve, C.sole, C.bosco, 440) + giglio(750, 540, 1.15, C.bianco, C.neve, C.sole, C.bosco, 460) + giglio(500, 420, 1.35, C.bianco, C.neve, C.sole, C.bosco, 590);
    return t + fiore(90, 930, 46, C.rosa, C.sole) + fiore(910, 935, 46, C.rosa, C.sole);
  }, 'Matteo 6,28', 'Osservate come crescono i gigli del campo: nemmeno Salomone vestiva come uno di loro.');

  add('pane-vino', 'Il pane e il vino', 2, () => {
    let t = mattoni(0, 0, 1000, 800, 5, 4, [C.sabbia, C.duna]) + forma(arcoD(190, 90, 620, 720), C.luce) + croce(500, 150, 150, 230, 38, C.legno);
    t += strato([790, 790], C.bianco) + strato([930, 930], C.oro);
    t += foglia5(800, 395, 62, C.verde, 0.3) + grappolo(800, 470, 34, C.viola, [3, 2, 1]);
    return t + sog('calice', 330, 520, 2.9, C.oro, [C.vino, C.rosso, C.sole, C.sole]) + sog('pagnotta', 690, 720, 2.1, C.duna, [C.terra, C.terra, C.terra]);
  }, 'Luca 22,19', 'Gesù prese il pane e il calice e disse: «Fate questo in memoria di me».');

  add('palme', 'Le palme di Gerusalemme', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(500, 120, 76, C.sole);
    for (let i = 0; i < 6; i++) t += rett(215 + i * 100, 330, 70, 60, i % 2 ? C.duna : C.sabbia);
    t += mattoni(190, 385, 620, 300, 4, 4, [C.sabbia, C.duna]) + forma(arcoD(410, 450, 180, 235), C.legno) + strato([680, 680], C.prato);
    t += casa(95, 685, 200, 440, C.bianco, C.duna, null, { tetto: 'piatto', fin: [[0, 0.2], [0, 0.55]], cf: C.legno }) + casa(905, 685, 200, 440, C.bianco, C.duna, null, { tetto: 'piatto', fin: [[0, 0.2], [0, 0.55]], cf: C.legno });
    t += forma('M410 685L590 685L800 1010L200 1010Z', C.duna) + blob([[330, 880], [400, 800], [520, 830], [500, 900], [400, 930]], C.rosso) + blob([[520, 950], [560, 880], [680, 900], [700, 970], [600, 1000]], C.viola);
    t += ell(470, 760, 74, 26, C.verde, 20) + ell(600, 800, 74, 26, C.verde, -24);
    return t + palma(110, 1010, 1.85, 24, C.verde, C.legno) + palma(890, 1010, 1.85, -24, C.verde, C.legno);
  }, 'Giovanni 12,13', 'Presero rami di palma e gli andarono incontro gridando: «Osanna!».');

  add('pentecoste', 'Le fiamme di Pentecoste', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.alba) + spicchi(500, 250, 1200, 0, 360, 14, [C.alba, C.luce]) + disco(500, 250, 215, C.sabbia);
    t += sog('colomba', 500, 250, 2.1, C.bianco, [C.neve, C.neve, C.neve]) + scacchi(0, 840, 1000, 160, 5, 2, C.terra, C.sabbia) + riga('M0 840L1000 840');
    for (let i = 0; i < 7; i++) { const a = 205 + i * 21.7, p = A.pol(500, 250, 480, -a + 360); t += fiamma(p[0], p[1] + 110, 112, 200, i % 2 ? C.rosso : C.arancio, C.sole); }
    return t;
  }, 'Atti 2,3', 'Apparvero loro lingue come di fuoco, e tutti furono colmati di Spirito Santo.');

  add('ovile', 'L’ovile', 2, () => {
    let t = cielo([C.sera, C.rosa, C.alba], 430) + disco(210, 430, 100, C.sole) + strato([440, 400, 450, 410, 440], C.bosco) + strato([540, 555, 530, 550, 540], C.verde);
    t += albero(900, 620, 1.3, C.bosco, C.legno) + pecora(190, 640, 1.4, false, C.bianco, C.terra) + pecora(740, 640, 1.4, true, C.bianco, C.terra);
    t += mattoni(0, 600, 1000, 250, 3, 5, [C.grigio, C.pietra]);
    for (let i = 0; i < 5; i++) t += rett(390 + i * 44, 560, 44, 290, i % 2 ? C.terra : C.legno);
    t += strato([850, 850], C.prato);
    return t + pecora(210, 990, 1.5, false, C.bianco, C.terra) + pecora(520, 1000, 1.35, true, C.bianco, C.terra) + pecora(810, 985, 1.5, true, C.bianco, C.terra);
  }, 'Giovanni 10,9', 'Io sono la porta: chi entra attraverso di me sarà salvo.');

  add('eden', 'Il giardino dell’Eden', 2, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(840, 140, 140, C.luce) + disco(840, 140, 84, C.sole) + strato([470, 430, 480, 440, 470], C.verde) + strato([600, 620, 590, 615, 600], C.prato);
    t += forma('M560 600C640 700 420 760 470 860C500 930 620 960 640 1010L360 1010C340 950 260 900 270 830C290 720 470 700 440 600Z', C.mare2);
    const fr = (x, y, s, c, cf) => albero(x, y, s, c, C.legno) + disco(x - 34 * s, y - 165 * s, 24, cf) + disco(x + 30 * s, y - 180 * s, 24, cf) + disco(x + 4 * s, y - 120 * s, 24, cf);
    t += fr(170, 700, 1.6, C.bosco, C.rosso) + fr(820, 720, 1.7, C.bosco, C.arancio) + fr(500, 560, 1.25, C.verde, C.rosso);
    t += uccello(640, 590, 1.1, true, C.rosso, C.arancio) + farfalla(330, 360, 1.2, C.viola, C.rosa) + farfalla(660, 300, 1.1, C.arancio, C.sole);
    return t + fiore(80, 900, 50, C.rosa, C.sole) + fiore(210, 955, 46, C.viola, C.sole) + fiore(760, 930, 50, C.rosso, C.sole) + fiore(915, 890, 50, C.rosa, C.sole);
  }, 'Genesi 2,9', 'Il Signore fece germogliare ogni sorta di alberi belli da vedere e buoni da mangiare.');

  /* ---------- scene ricche ---------- */
  add('gerusalemme', 'Gerusalemme, città sul monte', 3, () => {
    let t = spicchi(500, 150, 1200, 0, 360, 12, [C.cielo, C.cielo2]) + disco(500, 150, 96, C.sole) + strato([420, 330, 290, 340, 430], C.verde);
    const r = A.rng(7), cw = [C.bianco, C.sabbia, C.duna], tt = ['cupola', 'piatto', 'punta'];
    const fila = (y, k, w, h, x0, x1) => { for (let i = 0; i < k; i++) { const x = x0 + ((x1 - x0) * i) / (k - 1), hh = h + r.int(-1, 2) * 16; t += casa(x, y - (i % 2) * 14, w, hh, cw[(i + k) % 3], tt[(i * 2 + k) % 3] === 'punta' ? C.terra : cw[(i + k + 1) % 3], C.legno, { tetto: tt[(i * 2 + k) % 3], fin: i % 2 ? [[0.27, 0.3]] : [[-0.27, 0.3]], cf: C.legno, dx: i % 2 ? -0.14 : 0.14 }); } };
    fila(480, 4, 170, 130, 240, 760);
    t += rett(390, 250, 220, 220, C.bianco) + rett(370, 216, 260, 44, C.oro) + poli([[390, 216], [500, 150], [610, 216]], C.oro);
    for (const x of [404, 468, 532, 574]) t += rett(x, 280, 36, 190, C.oro);
    t += strato([520, 500, 480, 505, 525], C.verde);
    fila(650, 5, 180, 140, 110, 890);
    t += cipresso(50, 700, 70, 220, C.bosco) + cipresso(950, 700, 70, 220, C.bosco) + strato([690, 675, 665, 678, 692], C.oliva);
    fila(840, 5, 190, 150, 120, 880);
    t += mattoni(0, 850, 1000, 150, 2, 5, [C.grigio, C.sabbia]) + forma(arcoD(425, 870, 150, 140), C.legno);
    return t;
  }, 'Salmo 122,2', 'I nostri piedi si fermano alle tue porte, Gerusalemme.');

  add('notte-natale', 'La notte di Natale a Betlemme', 3, () => {
    let t = spicchi(500, 170, 1200, 0, 360, 16, [C.notte, C.notte2]) + disco(500, 170, 150, C.luce) + stella(500, 170, 118, C.sole, 8, 0.45);
    for (const p of [[90, 90], [250, 200], [910, 110], [760, 230], [120, 330], [880, 340]]) t += stella(p[0], p[1], 40, C.luce);
    t += strato([470, 430, 400, 435, 475], C.oliva);
    const h = (x, y, w, hh, cw, tetto, f) => casa(x, y, w, hh, cw, tetto === 'punta' ? C.terra : C.duna, C.legno, { tetto, fin: f, cf: C.sole, dx: f.length === 1 ? -f[0][0] * 0.55 : 0 });
    t += h(140, 540, 170, 140, C.sabbia, 'cupola', [[0.27, 0.3]]) + h(330, 520, 180, 160, C.bianco, 'piatto', [[-0.27, 0.3]]) + h(680, 520, 180, 160, C.bianco, 'cupola', [[0.27, 0.3]]) + h(870, 545, 170, 140, C.sabbia, 'piatto', [[-0.27, 0.3]]);
    t += strato([560, 540, 525, 545, 562], C.verde) + palma(60, 760, 1.2, 20, C.verde, C.legno) + palma(945, 760, 1.2, -20, C.verde, C.legno);
    t += h(210, 740, 200, 170, C.bianco, 'piatto', [[-0.28, 0.3], [0.28, 0.3]]) + h(790, 740, 200, 170, C.sabbia, 'cupola', [[-0.28, 0.3], [0.28, 0.3]]);
    t += rett(380, 560, 240, 190, C.luce) + rett(352, 540, 44, 220, C.legno) + rett(604, 540, 44, 220, C.legno) + poli([[320, 560], [500, 440], [680, 560]], C.terra);
    t += forma(A.scallop(500, 712, 96, 34, 9), C.sole) + ell(492, 676, 64, 28, C.bianco, -6) + disco(548, 660, 26, C.sabbia) + poli([[410, 722], [590, 722], [566, 768], [434, 768]], C.legno);
    t += strato([760, 745, 772, 750, 762], C.oliva);
    t += pecora(330, 900, 1.3, false, C.bianco, C.sabbia) + pecora(640, 910, 1.3, true, C.bianco, C.sabbia) + pecora(130, 985, 1.25, false, C.bianco, C.sabbia) + pecora(870, 985, 1.25, true, C.bianco, C.sabbia);
    return t + fiamma(500, 985, 90, 130, C.terra, C.sole);
  }, 'Luca 2,11', 'Oggi, nella città di Davide, è nato per voi un Salvatore.');

  add('creato', 'Il creato in festa', 3, () => {
    let t = spicchi(150, 140, 1300, 0, 360, 14, [C.cielo, C.cielo2]) + disco(150, 140, 92, C.sole) + arcobaleno(760, 520, 330, 34, [C.rosso, C.arancio, C.sole, C.verde, C.mare], C.cielo2);
    t += nuvola(360, 130, 220, C.bianco) + nuvola(560, 560, 200, C.bianco) + nuvola(880, 540, 200, C.bianco);
    const monte = (x, top, w, base) => poli([[x - w, base], [x, top], [x + w, base]], C.grigio) + poli([[x - w * 0.26, top + (base - top) * 0.26], [x, top], [x + w * 0.26, top + (base - top) * 0.26], [x + w * 0.1, top + (base - top) * 0.2], [x, top + (base - top) * 0.32], [x - w * 0.1, top + (base - top) * 0.2]], C.bianco);
    t += monte(150, 330, 210, 600) + monte(430, 360, 190, 600) + strato([590, 560, 600, 565, 590], C.bosco);
    t += pino(60, 660, 0.95, C.verde, C.bosco, C.legno) + pino(905, 650, 1, C.verde, C.bosco, C.legno) + albero(250, 690, 1.05, C.verde, C.legno) + albero(720, 680, 1.05, C.verde, C.legno);
    t += strato([680, 700, 670, 695, 680], C.prato) + ell(500, 770, 230, 56, C.mare) + pesce(450, 762, 0.8, false, C.arancio, C.rosso) + pesce(585, 778, 0.75, true, C.rosso, C.arancio);
    t += pecora(140, 790, 1, false, C.bianco, C.grigio) + pecora(880, 800, 1, true, C.bianco, C.grigio) + uccello(330, 520, 0.95, false, C.rosso, C.arancio) + uccello(610, 300, 0.95, true, C.arancio, C.sole);
    t += strato([850, 835, 860, 840, 852], C.verde) + farfalla(290, 880, 1, C.arancio, C.sole) + farfalla(720, 885, 1, C.rosso, C.sole);
    [[70, C.rosso], [190, C.bianco], [410, C.arancio], [520, C.rosso], [620, C.bianco], [840, C.arancio], [945, C.rosso]].forEach((p, i) => { t += fiore(p[0], 945 - (i % 2) * 22, 44, p[1], C.sole); });
    return t;
  }, 'Salmo 104,24', 'Quante sono le tue opere, Signore! La terra è piena delle tue creature.');

  add('barche-lago', 'Le barche sul lago di Galilea', 3, () => {
    let t = spicchi(820, 150, 1300, 0, 360, 14, [C.cielo, C.cielo2]) + disco(820, 150, 90, C.sole) + nuvola(90, 150, 240, C.bianco) + nuvola(420, 90, 200, C.bianco);
    t += strato([330, 280, 250, 300, 340], C.verde);
    const h = (x, y, w, hh, tetto, f) => casa(x, y, w, hh, C.bianco, C.terra, C.legno, { tetto, fin: [[f, 0.3]], cf: C.legno, dx: -f * 0.55 });
    t += h(110, 380, 150, 110, 'cupola', 0.27) + h(270, 360, 150, 120, 'piatto', -0.27) + h(430, 350, 150, 120, 'cupola', 0.27) + h(590, 365, 150, 110, 'piatto', -0.27);
    t += palma(720, 390, 0.95, -16, C.verde, C.legno) + palma(930, 400, 0.95, 16, C.verde, C.legno) + onde(390, 14, 200, C.mare2);
    t += barca(250, 500, 0.95, C.legno, C.terra, C.bianco, C.rosso) + barca(700, 505, 0.95, C.legno, C.terra, C.bianco, C.arancio, true) + onde(520, 16, 230, C.mare, 60);
    t += onde(640, 18, 250, C.mare2, 20) + barca(480, 730, 1.3, C.terra, C.legno, C.bianco, C.rosso) + onde(760, 20, 240, C.mare, 90);
    t += barca(160, 900, 1.2, C.legno, C.terra, C.bianco, C.arancio, true) + barca(840, 905, 1.2, C.legno, C.terra, C.bianco, C.rosso) + onde(900, 20, 260, C.fondo, 40);
    for (const p of [[350, 600], [600, 610], [880, 620], [60, 640]]) t += disco(p[0], p[1], 22, C.rosso);
    return t + pesce(330, 950, 0.95, false, C.arancio, C.rosso) + pesce(520, 965, 0.9, true, C.arancio, C.rosso) + pesce(660, 945, 0.95, false, C.arancio, C.rosso);
  }, 'Luca 5,3', 'Gesù salì su una barca e, seduto, insegnava alle folle dalla riva.');

  add('prato-fiorito', 'Il prato fiorito', 3, () => {
    let t = rett(-10, -10, 1020, 1020, C.cielo) + disco(130, 120, 76, C.sole) + nuvola(330, 150, 250, C.bianco) + nuvola(700, 110, 230, C.bianco) + strato([400, 360, 410, 370, 400], C.verde);
    t += rett(-10, 430, 1020, 44, C.terra) + rett(-10, 540, 1020, 44, C.terra);
    for (let i = 0; i < 7; i++) { const x = 70 + i * 143; t += poli([[x - 28, 640], [x - 28, 380], [x, 344], [x + 28, 380], [x + 28, 640]], i % 2 ? C.terra : C.legno); }
    t += strato([625, 625], C.prato) + farfalla(210, 250, 1.1, C.arancio, C.sole) + farfalla(560, 290, 1.05, C.viola, C.rosa) + farfalla(850, 250, 1.1, C.rosso, C.sole);
    t += girasole(120, 600, 78, 420, C.sole, C.legno, C.bosco) + girasole(500, 580, 84, 440, C.sole, C.legno, C.bosco) + girasole(880, 600, 78, 420, C.sole, C.legno, C.bosco);
    t += fiore(300, 640, 56, C.rosa, C.sole) + fiore(700, 640, 56, C.rosso, C.sole);
    const cs = [C.rosso, C.viola, C.arancio, C.rosa];
    [210, 400, 600, 790].forEach((x, i) => { t += tulipano(x, 1010, 1.2, cs[i], C.bosco); });
    t += fiore(70, 920, 48, C.viola, C.sole) + fiore(305, 935, 44, C.bianco, C.sole) + fiore(500, 925, 48, C.rosa, C.sole) + fiore(695, 935, 44, C.bianco, C.sole) + fiore(930, 920, 48, C.arancio, C.sole);
    return t + coccinella(410, 700, 26) + coccinella(610, 715, 26);
  }, 'Salmo 65,14', 'I prati si coprono di fiori: tutto canta e grida di gioia.');

  ADC.addDrawings('numeri', L);
})();
