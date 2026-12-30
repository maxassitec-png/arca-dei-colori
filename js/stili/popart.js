/* Arca dei Colori — stile Pop Art
   Forme grandi, contorni molto forti e fondi "da fumetto": puntini, righe, raggi, zigzag, scacchi, cerchi,
   scoppi, ombre spostate, riquadri ripetuti. Le sagome vengono da js/soggetti.js (da caricare prima).
   In cima i mattoncini (fondi, sagome con ombra o bordo da adesivo, riquadri); sotto le cinquanta pagine. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, S = ADC.Soggetti, n = A.n, PI = Math.PI, TAU = PI * 2;
  const rad = (d) => (d * PI) / 180;
  const P = (x, y) => n(x) + ' ' + n(y);
  /* W: cambia lo spessore delle linee di un pezzo */
  const W = (body, w) => `<g stroke-width="${w}">${body}</g>`;
  const PG = [0, 0, 1000, 1000];
  /* un riquadro è [x, y, larghezza, altezza] */
  const boxD = (b) => `M${P(b[0], b[1])}L${P(b[0] + b[2], b[1])}L${P(b[0] + b[2], b[1] + b[3])}L${P(b[0], b[1] + b[3])}Z`;
  const polyD = (pts) => 'M' + pts.map((p) => P(p[0], p[1])).join('L') + 'Z';
  const inBox = (b, body) => A.clip(boxD(b), body);
  const mid = (b) => [b[0] + b[2] / 2, b[1] + b[3] / 2];
  const page = (t, sw) => A.svg(t, { sw: sw || 6 });

  /* ================= Ostacoli per i puntini =================
     I puntini sono zone da colorare: devono restare interi e staccati dai contorni. Un "ostacolo" è una funzione
     (x, y, r) che dice se un cerchio di raggio r messo lì toccherebbe la forma. */
  function flat(d) {
    const pts = [];
    let cx = 0, cy = 0;
    d.replace(/([MLCQZ])([^MLCQZ]*)/g, (m, c, a) => {
      const v = a.trim().split(/[\s,]+/).map(Number);
      if (c === 'M' || c === 'L') for (let i = 0; i + 1 < v.length; i += 2) { cx = v[i]; cy = v[i + 1]; pts.push([cx, cy]); }
      else if (c === 'C') for (let i = 0; i + 5 < v.length; i += 6) {
        for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; pts.push([u * u * u * cx + 3 * u * u * t * v[i] + 3 * u * t * t * v[i + 2] + t * t * t * v[i + 4], u * u * u * cy + 3 * u * u * t * v[i + 1] + 3 * u * t * t * v[i + 3] + t * t * t * v[i + 5]]); }
        cx = v[i + 4]; cy = v[i + 5];
      } else if (c === 'Q') for (let i = 0; i + 3 < v.length; i += 4) {
        for (let k = 1; k <= 5; k++) { const t = k / 5, u = 1 - t; pts.push([u * u * cx + 2 * u * t * v[i] + t * t * v[i + 2], u * u * cy + 2 * u * t * v[i + 1] + t * t * v[i + 3]]); }
        cx = v[i + 2]; cy = v[i + 3];
      }
      return '';
    });
    return pts;
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function near(p, x, y, r) {
    const r2 = r * r;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
      let t = L ? ((x - a[0]) * dx + (y - a[1]) * dy) / L : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = a[0] + dx * t - x, ey = a[1] + dy * t - y;
      if (ex * ex + ey * ey < r2) return true;
    }
    return false;
  }
  const polys = {};
  const polyOf = (id) => polys[id] || (polys[id] = flat(S.get(id).d));
  /* una sagoma della libreria messa in (x, y) con scala s; gap = spazio in più (ombra, bordo da adesivo) */
  const hitSub = (id, x, y, s, flip, gap) => {
    const p = polyOf(id), f = flip ? -1 : 1;
    return (px, py, r) => { const lx = (px - x) / (s * f), ly = (py - y) / s; return inside(p, lx, ly) || near(p, lx, ly, (r + (gap || 0)) / s); };
  };
  const hitPath = (d, gap) => { const p = flat(d); return (px, py, r) => inside(p, px, py) || near(p, px, py, r + (gap || 0)); };
  /* il contrario: il cerchio deve stare tutto DENTRO la forma */
  const outPath = (d, gap) => { const p = flat(d); return (px, py, r) => !inside(p, px, py) || near(p, px, py, r + (gap || 0)); };
  const hitCircle = (cx, cy, R) => (px, py, r) => Math.hypot(px - cx, py - cy) < R + r;
  const hitEll = (cx, cy, rx, ry) => (px, py, r) => ((px - cx) / (rx + r)) ** 2 + ((py - cy) / (ry + r)) ** 2 < 1;
  const hitBox = (b) => (px, py, r) => px + r > b[0] && px - r < b[0] + b[2] && py + r > b[1] && py - r < b[1] + b[3];
  /* tiene solo i cerchi che stanno tutti dalla parte "alta" della linea che va da 1 a 2 (a sinistra di chi la percorre) */
  const hitSide = (x1, y1, x2, y2) => {
    const L = Math.hypot(x2 - x1, y2 - y1);
    return (px, py, r) => ((x2 - x1) * (py - y1) - (y2 - y1) * (px - x1)) / L > -r;
  };

  /* ================= Fondi ================= */
  /* puntini (mezzitoni): griglia dritta o sfalsata dentro il riquadro. o: { r, pitch, stagger, hits, gap, m, rf(x, y) } */
  function dots(b, o) {
    const r = o.r, p = o.pitch, m = o.m == null ? 16 : o.m, py = o.stagger ? p * 0.866 : p, gap = o.gap == null ? 20 : o.gap;
    const nx = Math.floor((b[2] - 2 * (m + r)) / p), ny = Math.floor((b[3] - 2 * (m + r)) / py);
    const x0 = b[0] + (b[2] - nx * p) / 2, y0 = b[1] + (b[3] - ny * py) / 2;
    let t = '';
    for (let j = 0; j <= ny; j++) {
      const odd = o.stagger && j % 2 ? 1 : 0;
      for (let i = 0; i <= nx - odd; i++) {
        const x = x0 + i * p + (odd ? p / 2 : 0), y = y0 + j * py, rr = o.rf ? o.rf(x, y) : r;
        if (rr < 14) continue;
        if (o.hits && o.hits.some((h) => h(x, y, rr + gap))) continue;
        t += A.circle(x, y, rr);
      }
    }
    return t;
  }
  /* righe parallele larghe w, inclinate di deg gradi (0 = orizzontali) */
  function stripes(b, w, deg, ph) {
    const a = rad(deg), [cx, cy] = mid(b), L = Math.hypot(b[2], b[3]) / 2 + 20;
    const ux = Math.cos(a), uy = Math.sin(a), k0 = Math.ceil(L / w);
    let d = '';
    for (let k = -k0; k <= k0; k++) {
      const o = k * w + (ph || 0), mx = cx - uy * o, my = cy + ux * o;
      d += `M${P(mx - ux * L, my - uy * L)}L${P(mx + ux * L, my + uy * L)}`;
    }
    return A.open(d);
  }
  /* fasce a zigzag e a onde */
  function zig(b, gap, amp, len, ph) {
    let d = '';
    for (let y = b[1] + (ph == null ? gap / 2 : ph); y < b[1] + b[3] - amp / 2 - 18; y += gap) {
      let x = b[0] - len / 2;
      d += `M${P(x, y + amp / 2)}`;
      for (let i = 0; x < b[0] + b[2] + len / 2; i++) { x += len / 2; d += `L${P(x, y + (i % 2 ? amp / 2 : -amp / 2))}`; }
    }
    return A.open(d);
  }
  function wav(b, gap, amp, len, ph) {
    let d = '';
    for (let y = b[1] + (ph == null ? gap / 2 : ph); y < b[1] + b[3] - amp / 2 - 18; y += gap) {
      let x = b[0] - len / 2;
      d += `M${P(x, y)}`;
      for (let i = 0; x < b[0] + b[2] + len / 2; i++) { d += `Q${P(x + len / 4, y + (i % 2 ? amp : -amp))} ${P(x + len / 2, y)}`; x += len / 2; }
    }
    return A.open(d);
  }
  /* scacchi: nx × ny caselle */
  function checks(b, nx, ny) {
    let d = '';
    for (let i = 1; i < nx; i++) { const x = b[0] + (b[2] * i) / nx; d += `M${P(x, b[1])}L${P(x, b[1] + b[3])}`; }
    for (let j = 1; j < ny; j++) { const y = b[1] + (b[3] * j) / ny; d += `M${P(b[0], y)}L${P(b[0] + b[2], y)}`; }
    return A.open(d);
  }
  /* cerchi uno dentro l'altro, dal più grande al più piccolo */
  function rings(cx, cy, r0, step, count) {
    let t = '';
    for (let i = count - 1; i >= 0; i--) t += A.circle(cx, cy, r0 + i * step);
    return t;
  }
  /* scoppio da fumetto: stella a tante punte, un po' irregolare se c'è il seme */
  function burstD(cx, cy, rx, ry, pts, depth, seed, rot) {
    const r = seed ? A.rng(seed) : null;
    let d = '';
    for (let i = 0; i < pts * 2; i++) {
      const a = rad(rot || 0) + (i / (pts * 2)) * TAU - PI / 2;
      const k = i % 2 ? depth * (r ? r.range(0.95, 1.04) : 1) : r ? r.range(0.88, 1.06) : 1;
      d += (i ? 'L' : 'M') + P(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
    }
    return d + 'Z';
  }
  /* fumetto ovale con la codina che punta a (tx, ty) */
  function balloonD(cx, cy, rx, ry, tx, ty, half) {
    const a = Math.atan2((ty - cy) / ry, (tx - cx) / rx), h = rad(half || 11);
    return `M${P(cx + Math.cos(a + h) * rx, cy + Math.sin(a + h) * ry)}A${n(rx)} ${n(ry)} 0 1 1 ${P(cx + Math.cos(a - h) * rx, cy + Math.sin(a - h) * ry)}L${P(tx, ty)}Z`;
  }
  /* cornice spessa con i quadrati negli angoli; k = caselle per lato */
  function cornice(m, w, k) {
    const a = m, b = m + w, c = 1000 - m - w, e = 1000 - m;
    let d = `M${b} ${a}L${b} ${e}M${c} ${a}L${c} ${e}M${a} ${b}L${e} ${b}M${a} ${c}L${e} ${c}`;
    for (let i = 1; i < (k || 1); i++) {
      const p = n(b + ((c - b) * i) / k);
      d += `M${p} ${a}L${p} ${b}M${p} ${c}L${p} ${e}M${a} ${p}L${b} ${p}M${c} ${p}L${e} ${p}`;
    }
    return W(A.path(boxD([a, a, e - a, e - a])) + A.open(d), 8);
  }
  /* fondi pronti per un riquadro: k = nome, q = passo del motivo (per i raggi: quanti), hits = ostacoli per i puntini */
  function fondo(k, b, q, hits) {
    const [cx, cy] = mid(b);
    switch (k) {
      case 'pois': return dots(b, { r: q * 0.28, pitch: q, hits });
      case 'pois2': return dots(b, { r: q * 0.28, pitch: q, stagger: true, hits });
      case 'righe': return stripes(b, q, 0, q / 2);
      case 'pali': return stripes(b, q, 90, q / 2);
      case 'diag': return stripes(b, q, 45, q / 2);
      case 'diag2': return stripes(b, q, -45, q / 2);
      case 'raggi': return A.rays(cx, cy, q, 180 / q);
      case 'zig': return zig(b, q, q * 0.4, q * 1.5);
      case 'onde': return wav(b, q, q * 0.32, q * 2.2);
      case 'scacchi': return checks(b, Math.round(b[2] / q), Math.round(b[3] / q));
      case 'cerchi': return rings(cx, cy, q, q, Math.ceil(Math.hypot(b[2], b[3]) / 2 / q));
      default: return '';
    }
  }

  /* ================= Sagome =================
     sub: una sagoma della libreria con il contorno forte. o: { flip, ow (contorno), dw (dettagli chiusi), tw (linee sottili),
     det: false (solo la sagoma), min (i dettagli chiusi più piccoli di così vengono saltati), shadow: [dx, dy], halo: larghezza del bordo da adesivo } */
  const sizeCache = {};
  function sizes(id) {
    if (sizeCache[id]) return sizeCache[id];
    return (sizeCache[id] = S.get(id).details.map((k) => {
      const v = k.d.replace(/[MLCZ]/g, ' ').trim().split(/[\s,]+/).map(Number);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i + 1 < v.length; i += 2) { x0 = Math.min(x0, v[i]); x1 = Math.max(x1, v[i]); y0 = Math.min(y0, v[i + 1]); y1 = Math.max(y1, v[i + 1]); }
      return [x1 - x0, y1 - y0];
    }));
  }
  function sub(id, x, y, s, o) {
    o = o || {};
    const e = S.get(id), fl = !!o.flip, f = fl ? -1 : 1, ow = o.ow || 9, dw = o.dw || 6, min = o.min == null ? 30 : o.min;
    const d = A.tf(e.d, x, y, s, fl);
    let t = '';
    if (o.shadow) t += W(A.path(A.tf(e.d, x + o.shadow[0], y + o.shadow[1], s, fl)), ow);
    if (o.halo) t += A.open(d, `stroke-width="${n(ow + 2 * o.halo + 12)}"`) + A.open(d, `stroke="#fff" stroke-width="${n(ow + 2 * o.halo)}"`);
    t += W(A.path(d), ow);
    if (o.det === false) return t;
    const bb = sizes(id);
    let run = '', kind = 0;
    const flush = () => { if (run) t += W(run, kind === 1 ? dw : o.tw || 3.6); run = ''; };
    e.details.forEach((k, i) => {
      if (k.closed) {
        if (Math.min(bb[i][0], bb[i][1]) * s < min) return;
        if (kind !== 1) { flush(); kind = 1; }
        run += A.path(A.tf(k.d, x, y, s, fl));
      } else {
        if (s < 1.8 || o.lines === false) return;
        if (kind !== 2) { flush(); kind = 2; }
        run += A.open(A.tf(k.d, x, y, s, fl));
      }
    });
    flush();
    /* i puntini fitti (il cuore della stella di Natale) si disegnano solo quando la sagoma è grande */
    if (e.dots.length <= 2 || s >= 2.2) for (const q of e.dots) t += A.dot(x + f * q[0] * s, y + q[1] * s, Math.max(4.5, q[2] * s));
    return t;
  }
  /* sagome che si accavallano: ogni incrocio diventa una zona a sé */
  const overlap = (ds, w) => W(ds.map((d) => A.path(d)).join('') + ds.map((d) => A.open(d)).join(''), w || 9);

  /* ================= Riquadri ================= */
  function grid(cols, rows, m, g) {
    m = m || 0; g = g || 0;
    const w = (1000 - 2 * m - g * (cols - 1)) / cols, h = (1000 - 2 * m - g * (rows - 1)) / rows, out = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push([m + i * (w + g), m + j * (h + g), w, h]);
    return out;
  }
  const panel = (b, body) => inBox(b, body) + W(A.open(boxD(b)), 8);
  /* riquadri con una sagoma al centro e un fondo diverso ciascuno.
     ids: sagome (a giro), ks: fondi [nome, passo] (a giro), o: { f (quanto riquadro occupa la sagoma), sub (opzioni di sub), flip(i),
     per: { id: opzioni di sub solo per quella sagoma }, at: { posto: { f, dy } } } */
  function pannelli(g, ids, ks, o) {
    o = o || {};
    return g.map((b, i) => {
      const id = ids[i % ids.length], k = ks[i % ks.length], at = (o.at && o.at[i]) || {}, f = at.f || o.f || 0.72;
      const x = b[0] + b[2] / 2, y = b[1] + b[3] / 2 + (at.dy || 0), s = S.fit(id, b[2] * f, b[3] * f);
      const fl = o.flip ? o.flip(i) : false, so = Object.assign({ flip: fl, ow: 8, dw: 5.5 }, o.sub, o.per && o.per[id]);
      if (s < 1.15 && so.det == null) so.det = false;
      return panel(b, fondo(k[0], b, k[1], [hitSub(id, x, y, s, fl, so.halo ? so.halo + 10 : 0)]) + sub(id, x, y, s, so));
    }).join('');
  }

  /* ================= Le pagine ================= */
  const L = [];
  const add = (id, title, level, make, ref, text) => L.push(Object.assign({ id: 'popart-' + id, title, level, make }, ref ? { ref } : {}, text ? { text } : {}));

  /* ---------- una sagoma grande ---------- */
  add('cuore-raggi', 'Il cuore tra i raggi', 1, () => page(A.rays(500, 500, 14, 13) + sub('cuore', 482, 484, 3.7, { shadow: [42, 42] })),
    '1 Giovanni 4,8', 'Dio è amore: un cuore grande che illumina tutto.');

  add('campana-righe', 'La campana a righe', 1, () => page(stripes(PG, 124, -45, 62) + sub('campana', 486, 490, 4, { shadow: [34, 30] })),
    'Salmo 150,5', 'Suonate a festa: lodate il Signore.');

  add('pesce-zigzag', 'Il pesce a zigzag', 1, () => page(zig(PG, 140, 46, 200) + W(A.circle(800, 140, 50) + A.circle(905, 250, 30) + A.circle(690, 70, 28), 8) +
    sub('pesce', 492, 476, 4.6, { shadow: [14, 36] })), 'Matteo 4,19');

  add('mela-gigante', 'La mela gigante', 1, () => page(stripes(PG, 100, 90, 50) + sub('mela', 500, 645, 6.5, { ow: 10, dw: 7, tw: 5 })));

  add('sole-sorge', 'Il sole che sorge', 1, () => page(stripes(PG, 126, 0, 63) + sub('sole', 500, 1000, 7.6, { ow: 10, dw: 8 })),
    'Malachia 3,20', 'Per voi sorgerà il sole di giustizia.');

  add('ancora-onde', 'L’àncora tra le onde', 1, () => page(wav(PG, 125, 34, 250, 62) + sub('ancora', 500, 500, 4.2, { halo: 18 })),
    'Ebrei 6,19', 'La speranza è un’àncora sicura per la vita.');

  add('fiamma-scoppio', 'La fiamma che scoppia', 1, () => page(A.rays(500, 500, 14, 0) +
    W(A.path(burstD(500, 500, 455, 455, 14, 0.74, 5)) + A.path(burstD(500, 505, 345, 345, 11, 0.78, 9, 10)), 8) + sub('fiamma', 500, 500, 2.6)),
    'Atti 2,3', 'Lingue come di fuoco si posarono su ciascuno di loro.');

  add('conchiglia-ventaglio', 'La conchiglia a ventaglio', 1, () => page(A.rays(500, 846, 18, 10) + sub('conchiglia', 500, 600, 4.5, { ow: 10 })));

  add('due-pesci', 'Due pesci incrociati', 1, () => {
    const s = 4.3, a = S.outline('pesce', 475, 405, s), b = S.outline('pesce', 525, 595, s, true);
    return page(stripes(PG, 125, 0, 62) + overlap([a, b], 9) + A.dot(475 + 79 * s, 405 - 5 * s, 13) + A.dot(525 - 79 * s, 595 - 5 * s, 13));
  }, 'Matteo 14,17', 'Cinque pani e due pesci bastarono per tutti.');

  add('tre-cuori', 'Tre cuori intrecciati', 1, () => page(rings(500, 505, 420, 125, 3) +
    overlap([[335, 395], [665, 395], [500, 650]].map((p) => S.outline('cuore', p[0], p[1], 2.5)), 9)),
    '1 Corinzi 13,13', 'Fede, speranza e carità: tre cuori uniti.');

  add('uccellino-canta', 'L’uccellino che canta', 1, () => page(stripes(PG, 125, 90, 62) + W(A.path(balloonD(690, 240, 250, 170, 660, 505, 11)), 8) +
    sub('cuore', 690, 240, 1.15, { det: false, ow: 8 }) + sub('uccellino', 390, 700, 3.5)), 'Salmo 104,12', 'Gli uccelli del cielo cantano tra i rami.');

  add('chiave-pois', 'La chiave e i pois', 1, () => {
    const s = 4.6, hit = [hitSub('chiave', 500, 500, s), hitSub('chiave', 530, 532, s), hitSide(0, 900, 1000, 100)];
    return page(dots(PG, { r: 34, pitch: 140, hits: hit }) + A.clip(polyD([[0, 900], [1000, 100], [1000, 1000], [0, 1000]]), stripes(PG, 124, 51.34, 62)) +
      A.open('M0 900L1000 100') + sub('chiave', 500, 500, s, { shadow: [30, 32] }));
  }, 'Matteo 16,19');

  add('barca-strisce', 'La barca a strisce', 1, () => {
    const sky = [0, 0, 1000, 650], sea = [0, 650, 1000, 350];
    return page(inBox(sky, stripes(sky, 108, 0, 54)) + W(A.circle(815, 175, 132) + A.circle(815, 175, 86), 8) + A.rect(-10, 650, 1020, 360) + inBox(sea, wav(sea, 116, 30, 230)) + sub('barca', 480, 470, 4.2));
  }, 'Marco 4,39', 'Gesù disse al mare: «Taci, calmati!».');

  add('arcobaleno-gigante', 'L’arcobaleno gigante', 1, () => page(
    dots(PG, { r: 30, pitch: 112, stagger: true, hits: [hitCircle(500, 1010, 852)], gap: 26 }) + rings(500, 1010, 300, 92, 7) +
    W(A.path(A.scallop(150, 965, 190, 120, 11)) + A.path(A.scallop(850, 965, 190, 120, 11)), 8) + sub('cuore', 500, 868, 1.2, { det: false })),
    'Genesi 9,13', 'L’arco nel cielo: Dio mantiene le sue promesse.');

  add('luna-stelle', 'La luna e le stelle', 1, () => page(rings(330, 500, 560, 200, 3) + sub('luna', 330, 500, 5.3, { ow: 10 }) +
    W(A.star(585, 500, 150, 62, 5) + A.star(872, 125, 86, 36, 5, 0.3) + A.star(872, 875, 86, 36, 5, -0.2), 8)), 'Salmo 8,4', 'La luna e le stelle che tu hai fissato.');

  add('regalo-sorpresa', 'Il regalo a sorpresa', 1, () => page(A.rays(500, 510, 12, 15) + W(A.path(burstD(500, 510, 468, 468, 12, 0.76, 11)), 8) + sub('regalo', 500, 505, 2.8)));

  add('nuvola-pioggia', 'La nuvola e la pioggia', 1, () => {
    let t = stripes(PG, 250, 60, 125) + sub('nuvola', 500, 285, 3.9, { ow: 10 });
    for (const p of [[150, 690], [325, 690], [500, 690], [675, 690], [850, 690], [237, 880], [412, 880], [587, 880], [762, 880]]) t += sub('goccia', p[0], p[1], 0.82, { ow: 8, det: false });
    return page(t);
  }, 'Isaia 55,10', 'Come la pioggia scende dal cielo e fa germogliare la terra.');

  add('candela-accesa', 'La candela accesa', 1, () => page(rings(500, 205, 240, 150, 6) + sub('candela', 500, 525, 4.6, { ow: 10 })),
    'Matteo 5,16', 'Fate brillare la vostra luce.');

  add('corno-suono', 'Il corno che suona', 1, () => page(rings(705, 395, 190, 170, 3) + A.rays(705, 395, 10, 9) + sub('corno', 420, 630, 4)),
    'Salmo 98,6', 'Con il suono del corno acclamate davanti al re, il Signore.');

  add('pagnotta-cornice', 'La pagnotta in cornice', 1, () => {
    const inn = [112, 112, 776, 776];
    return page(cornice(26, 86, 1) + inBox(inn, stripes(inn, 130, 0, 65)) + W(A.open(boxD(inn)), 8) + sub('pagnotta', 490, 500, 3.5, { shadow: [28, 30] }));
  }, 'Giovanni 6,35', 'Io sono il pane della vita.');

  /* ---------- pagine medie ---------- */
  add('colomba-pois', 'La colomba a pois', 2, () => {
    const s = 4.5;
    return page(dots(PG, { r: 21, pitch: 86, stagger: true, hits: [hitSub('colomba', 500, 500, s, false, 30)] }) + sub('colomba', 500, 500, s, { halo: 18 }));
  }, 'Matteo 3,16', 'Lo Spirito di Dio scese come una colomba.');

  add('quattro-cuori', 'Quattro cuori', 2, () => page(pannelli(grid(2, 2), ['cuore'], [['pois2', 64], ['diag', 60], ['raggi', 14], ['zig', 62]], { f: 0.74, sub: { ow: 9 } })));

  add('nove-uova', 'Nove uova', 2, () => page(pannelli(grid(3, 3), ['uovo'],
    [['diag', 74], ['pois', 74], ['raggi', 8], ['zig', 78], ['scacchi', 111], ['righe', 74], ['cerchi', 70], ['diag2', 74], ['onde', 78]], { f: 0.76 })));

  add('tre-tulipani', 'Tre tulipani', 2, () => page(pannelli(grid(3, 1), ['tulipano'], [['righe', 84], ['pois', 82], ['zig', 84]], { f: 0.9, sub: { ow: 9 } })));

  add('farfalla-specchio', 'La farfalla a specchio', 2, () => {
    const s = 4.7, lf = [0, 0, 500, 1000], rt = [500, 0, 500, 1000];
    return page(dots(lf, { r: 18, pitch: 64, stagger: true, hits: [hitSub('farfalla', 500, 500, s)] }) + inBox(rt, stripes(rt, 62, 0, 31)) + A.open('M500 0L500 190M500 880L500 1000') + sub('farfalla', 500, 500, s));
  });

  add('calice-diviso', 'Il calice a metà', 2, () => {
    const s = 4.5;
    return page(dots(PG, { r: 20, pitch: 78, stagger: true, hits: [hitSub('calice', 500, 500, s), hitSide(0, 1000, 1000, 0)] }) +
      A.clip(polyD([[0, 1000], [1000, 0], [1000, 1000]]), zig(PG, 66, 26, 104)) + A.open('M0 1000L1000 0') + sub('calice', 500, 500, s));
  }, 'Salmo 116,13', 'Alzerò il calice della salvezza.');

  add('stella-cerchi', 'La stella nei cerchi', 2, () => {
    let t = rings(500, 500, 330, 120, 3);
    for (let i = 0; i < 8; i++) { const p = A.pol(500, 500, 390, i * 45 + 22.5), q = A.pol(500, 500, 640, i * 45 + 22.5); t += A.circle(p[0], p[1], 30) + A.circle(q[0], q[1], 34); }
    for (let i = 0; i < 16; i++) { const p = A.pol(500, 500, 510, i * 22.5 + 11.25); t += A.circle(p[0], p[1], 24); }
    return page(t + sub('stella8', 500, 500, 4.5));
  }, 'Matteo 2,2', 'Abbiamo visto spuntare la sua stella.');

  add('corona-splende', 'La corona che splende', 2, () => {
    const b = burstD(500, 505, 470, 450, 16, 0.8, 21);
    return page(dots(PG, { r: 19, pitch: 76, stagger: true, hits: [hitPath(b)] }) + W(A.path(b), 9) + sub('corona', 500, 515, 3.2));
  }, 'Apocalisse 2,10', 'Sii fedele, e ti darò la corona della vita.');

  add('uva-pallini', 'L’uva a pallini', 2, () => {
    const s = 4.5;
    return page(dots(PG, { r: 27, pitch: 106, hits: [hitSub('uva', 500, 500, s, false, 28)] }) + sub('uva', 500, 500, s, { halo: 16 }));
  }, 'Giovanni 15,5', 'Io sono la vite, voi i tralci.');

  add('tartaruga-scacchi', 'La tartaruga a scacchi', 2, () => page(checks(PG, 7, 7) + sub('tartaruga', 500, 515, 4.7, { ow: 10 })));

  add('gallo-canta', 'Il gallo che canta', 2, () => {
    return page(A.rays(655, 425, 18, 4) + A.rect(-10, 772, 1020, 240) + A.open('M0 886L1000 886M110 772L110 886M300 772L300 886M620 772L620 886M810 772L810 886M205 886L205 1000M660 886L660 1000M850 886L850 1000') +
      W(A.path(balloonD(700, 150, 262, 112, 758, 396, 9)), 8) + sub('gallo', 385, 610, 3.7));
  }, 'Marco 14,72', 'Il gallo cantò, e Pietro si ricordò delle parole di Gesù.');

  add('girasole-gigante', 'Il girasole gigante', 2, () => page(A.rays(500, 430, 28, 360 / 56) + sub('girasole', 507, 707, 7.5, { ow: 10, dw: 7, tw: 5 })));

  add('melagrana-pop', 'La melagrana pop', 2, () => page(rings(500, 520, 440, 160, 2) + A.rays(500, 520, 24, 7.5) + sub('melagrana', 500, 520, 4.2)),
    'Cantico 4,13');

  add('chiesa-raggi', 'La chiesa tra i raggi', 2, () => {
    const hill = 'M-10 880Q500 790 1010 880L1010 1010L-10 1010Z';
    return page(A.rays(500, 330, 24, 7.5) + W(A.path(A.scallop(140, 560, 120, 70, 9)) + A.path(A.scallop(860, 560, 120, 70, 9)), 8) +
      A.path(hill) + A.clip(hill, stripes([0, 780, 1000, 220], 72, 90, 36)) + sub('chiesa', 500, 505, 4.2));
  }, 'Salmo 122,1', 'Quale gioia quando mi dissero: andremo alla casa del Signore.');

  add('quattro-case', 'Quattro case', 2, () => page(pannelli(grid(2, 2), ['casa'], [['raggi', 16], ['righe', 56], ['pois', 62], ['scacchi', 84]], { f: 0.74 })),
    'Giosuè 24,15', 'Io e la mia casa serviremo il Signore.');

  add('arca-arcobaleno', 'L’arca sotto l’arcobaleno', 2, () => {
    const sea = [0, 770, 1000, 230];
    return page(dots(PG, { r: 18, pitch: 70, stagger: true, hits: [hitCircle(500, 770, 652), hitBox([0, 760, 1000, 240])] }) + rings(500, 770, 327, 65, 6) +
      A.rect(-10, 770, 1020, 240) + inBox(sea, wav(sea, 58, 20, 150, 46)) + sub('arca', 500, 690, 2.9));
  }, 'Genesi 9,16', 'Guarderò l’arcobaleno e ricorderò l’alleanza.');

  add('balena-spruzzo', 'La balena e lo spruzzo', 2, () => {
    const s = 4.3, sea = [0, 610, 1000, 390];
    return page(dots([0, 0, 1000, 610], { r: 18, pitch: 70, stagger: true, hits: [hitEll(715, 225, 215, 140), hitSub('balena', 500, 640, s)] }) +
      A.rect(-10, 610, 1020, 400) + inBox(sea, wav(sea, 78, 24, 190)) + W(A.path(A.scallop(715, 225, 205, 128, 12)), 8) + sub('balena', 500, 640, s));
  }, 'Giona 2,1', 'Il Signore mandò un grande pesce che salvò Giona.');

  add('rosa-cornice', 'La rosa in cornice', 2, () => {
    const inn = [116, 116, 768, 768];
    return page(cornice(26, 90, 6) + inBox(inn, stripes(inn, 96, 45, 15)) + W(A.open(boxD(inn)), 8) + sub('rosa', 500, 505, 3.8));
  }, 'Cantico 2,1');

  add('pesciolino-bolle', 'Il pesciolino e le bolle', 2, () => {
    let t = wav(PG, 66, 22, 180, 36), b = '';
    for (const c of [[905, 425, 24], [850, 335, 32], [915, 240, 40], [835, 145, 48], [935, 80, 30], [715, 85, 28], [620, 170, 22], [110, 905, 44], [215, 845, 26], [70, 780, 30], [300, 935, 30], [160, 720, 20]]) b += A.circle(c[0], c[1], c[2]);
    return page(t + W(b, 8) + sub('pesciolino', 455, 570, 4.3));
  });

  add('pecora-sogna', 'La pecora che sogna', 2, () => {
    const gr = [0, 890, 1000, 110];
    return page(stripes(PG, 110, 90, 20) + A.rect(-10, 890, 1020, 120) + inBox(gr, zig(gr, 60, 30, 90, 40)) +
      W(A.circle(165, 170, 122) + A.circle(165, 170, 76) + A.path(A.scallop(690, 235, 255, 180, 13)) + A.circle(585, 455, 30) + A.circle(540, 525, 20), 8) + sub('tulipano', 690, 240, 1.5, { ow: 8 }) + sub('pecora', 395, 700, 3.7));
  }, 'Salmo 23,2', 'Su pascoli erbosi mi fa riposare.');

  add('cometa-pop', 'La cometa pop', 3, () => {
    const s = 4.7;
    return page(dots(PG, { r: 16, pitch: 60, stagger: true, m: 8, hits: [hitSub('cometa', 500, 510, s, false, 28)] }) + sub('cometa', 500, 510, s, { halo: 16 }));
  }, 'Matteo 2,9', 'La stella li precedeva, finché si fermò sopra il luogo dove si trovava il bambino.');

  add('albero-natale-pop', 'L’albero di Natale pop', 2, () => {
    const s = 4.5, rf = (x, y) => (Math.round(y / 10) % 2 ? 22 : 16);
    return page(dots(PG, { r: 22, pitch: 84, stagger: true, rf, hits: [hitSub('alberonatale', 500, 520, s)] }) + sub('alberonatale', 500, 520, s));
  });

  /* ---------- pagine ricche ---------- */
  add('nove-stelle', 'Nove stelle', 3, () => {
    const ks = [['pois', 56], ['diag', 44], ['raggi', 20], ['zig', 46], ['scacchi', 56], ['cerchi', 44], ['onde', 46], ['diag2', 44], ['pois2', 56]];
    const starD = (x, y, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const p = A.pol(x, y, i % 2 ? r : R, i * 36 - 90); d += (i ? 'L' : 'M') + P(p[0], p[1]); } return d + 'Z'; };
    return page(grid(3, 3).map((b, i) => {
      const [x, y] = mid(b), R = 112, d = starD(x, y + 8, R, R * 0.46), halo = /pois|raggi/.test(ks[i][0]) ? '' : A.open(d, 'stroke-width="44"') + A.open(d, 'stroke="#fff" stroke-width="32"');
      return panel(b, fondo(ks[i][0], b, ks[i][1], [hitCircle(x, y + 6, R)]) + halo + W(A.path(d) + A.path(starD(x, y + 8, R * 0.56, R * 0.25)), 8));
    }).join(''));
  }, 'Genesi 15,5', 'Guarda il cielo e conta le stelle, se riesci a contarle.');

  add('sedici-pesci', 'Sedici pesci', 3, () => page(pannelli(grid(4, 4), ['pesce'], [['pali', 50], ['pois', 52]], { f: 0.84, sub: { det: null, min: 40 }, flip: (i) => ((i >> 2) + i) % 2 === 1 })),
    'Giovanni 21,11', 'La rete era piena di grossi pesci.');

  add('angelo-puntini', 'L’angelo tra i puntini', 2, () => {
    const s = 4.5, rf = (x, y) => 14 + 10 * Math.min(1, Math.hypot(x - 500, y - 500) / 620);
    return page(dots(PG, { r: 20, pitch: 60, stagger: true, rf, m: 8, hits: [hitSub('angelo', 500, 505, s, false, 26)] }) + sub('angelo', 500, 505, s, { halo: 14 }));
  }, 'Luca 2,10', 'Non temete: vi annuncio una grande gioia.');

  add('cuore-puntini', 'Il cuore pieno di puntini', 3, () => {
    const s = 4.7, d = S.outline('cuore', 500, 505, s);
    return page(A.rays(500, 505, 16, 11) + W(A.path(d), 10) + dots([40, 60, 920, 900], { r: 16, pitch: 60, stagger: true, hits: [outPath(d)], gap: 22 }));
  }, 'Salmo 9,2', 'Ti loderò, Signore, con tutto il cuore.');

  add('muro-pop', 'Il muro pop', 3, () => page(pannelli(grid(4, 4), ['cuore', 'croce', 'colomba', 'pesce', 'croce', 'cuore', 'pesce', 'colomba', 'colomba', 'pesce', 'cuore', 'croce', 'pesce', 'colomba', 'croce', 'cuore'],
    [['raggi', 8], ['diag', 50], ['pois', 54], ['pali', 50], ['pois', 54], ['zig', 50], ['diag2', 50], ['raggi', 8], ['diag', 50], ['pois', 54], ['cerchi', 44], ['raggi', 8], ['pois', 54], ['righe', 50], ['diag2', 50], ['raggi', 8]],
    { f: 0.7, sub: { det: false } })));

  add('natale-pop', 'Natale pop', 3, () => page(pannelli(grid(3, 3), ['alberonatale', 'regalo', 'campana', 'candela', 'stella8', 'cometa', 'cuore', 'stellanatale', 'angelo'],
    [['pois', 58], ['diag', 46], ['zig', 48], ['raggi', 16], ['cerchi', 38], ['pois2', 58], ['scacchi', 66], ['raggi', 12], ['righe', 47.6]],
    { f: 0.7, sub: { halo: 14 }, per: { stella8: { det: false, halo: 14 }, alberonatale: { halo: 0 }, cometa: { halo: 0 }, candela: { halo: 0 } } })),
    'Luca 2,11', 'Oggi è nato per voi un Salvatore.');

  add('pasqua-pop', 'Pasqua pop', 3, () => page(pannelli(grid(3, 3), ['uovo', 'colomba', 'crocefiorita', 'farfalla', 'sole', 'giglio', 'cestino', 'calice', 'pecora'],
    [['zig', 48], ['pois2', 58], ['pois', 56], ['diag2', 46], ['raggi', 12], ['pali', 47.6], ['righe', 47.6], ['diag', 46], ['onde', 48]],
    { f: 0.7, sub: { halo: 14 }, per: { colomba: { halo: 0 }, crocefiorita: { halo: 0 } }, at: { 8: { f: 1, dy: 118 } } })),
    'Luca 24,6', 'Non è qui, è risorto.');

  add('croce-puntini', 'La croce tra i puntini', 3, () => {
    const s = 4.3, b = burstD(500, 500, 425, 475, 18, 0.8, 33);
    return page(dots(PG, { r: 15, pitch: 56, stagger: true, m: 8, hits: [hitPath(b)] }) + W(A.path(b), 9) + sub('croce', 500, 500, s, { shadow: [24, 24] }));
  }, 'Galati 6,14', 'La croce di Gesù è il nostro vanto.');

  ADC.addDrawings('popart', L);
})();
