/* Arca dei Colori — stile Mandala.
   Ogni mandala si disegna dal bordo verso il centro: ogni giro copre la base di quello prima.
   Al centro c'è sempre un simbolo della fede o del creato. I mattoncini di base (A.mandala) stanno in drawings-4.js;
   qui ci sono i giri in più (fiamme, archi, conchiglie, onde, spighe, grappoli…) e i simboli del centro. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, M = A.mandala;
  const PI = Math.PI, C = 500, UP = -PI / 2;

  /* ---------- geometria ---------- */
  /* punto a distanza r dal centro (cx, cy) nella direzione a */
  const Pc = (cx, cy) => (r, a) => n(cx + Math.cos(a) * r) + ' ' + n(cy + Math.sin(a) * r);
  const P = Pc(C, C);
  /* "petalo polare": k va da 0 (cerchio r0) a 1 (cerchio r1), f da -1 a 1 (mezzo spicchio w) */
  const pp = (a, r0, r1, w, cx, cy) => { const q = cx == null ? P : Pc(cx, cy); return (k, f) => q(r0 + (r1 - r0) * k, a + w * f); };
  const rot0 = (k, off) => UP + ((off || 0) * PI) / k;
  /* ripete tutt'intorno; off = 1 gira di mezzo passo */
  const ring = (k, off, fn) => M.ring(k, rot0(k, off), fn);
  const disc = (r) => A.circle(C, C, r);

  /* forme dei petali (tracciati) */
  const SH = {
    lotus: (p) => `M${p(0, -0.5)}C${p(0.14, -0.76)} ${p(0.26, -0.86)} ${p(0.4, -0.86)}C${p(0.58, -0.86)} ${p(0.8, -0.2)} ${p(1, 0)}C${p(0.8, 0.2)} ${p(0.58, 0.86)} ${p(0.4, 0.86)}C${p(0.26, 0.86)} ${p(0.14, 0.76)} ${p(0, 0.5)}Z`,
    round: (p) => `M${p(0, -0.42)}C${p(0.28, -0.62)} ${p(0.42, -0.8)} ${p(0.62, -0.8)}C${p(0.86, -0.8)} ${p(1, -0.45)} ${p(1, 0)}C${p(1, 0.45)} ${p(0.86, 0.8)} ${p(0.62, 0.8)}C${p(0.42, 0.8)} ${p(0.28, 0.62)} ${p(0, 0.42)}Z`,
    ogee: (p) => `M${p(0, -0.4)}C${p(0.1, -0.95)} ${p(0.5, -1)} ${p(0.6, -0.55)}C${p(0.68, -0.2)} ${p(0.86, -0.12)} ${p(1, 0)}C${p(0.86, 0.12)} ${p(0.68, 0.2)} ${p(0.6, 0.55)}C${p(0.5, 1)} ${p(0.1, 0.95)} ${p(0, 0.4)}Z`,
    arch: (p) => `M${p(0, -0.8)}L${p(0.5, -0.8)}C${p(0.7, -0.8)} ${p(0.84, -0.25)} ${p(1, 0)}C${p(0.84, 0.25)} ${p(0.7, 0.8)} ${p(0.5, 0.8)}L${p(0, 0.8)}Z`,
    flame: (p) => `M${p(0, -0.5)}C${p(0.2, -1)} ${p(0.55, -0.9)} ${p(0.68, -0.4)}C${p(0.76, -0.1)} ${p(0.86, 0.2)} ${p(1, 0.35)}C${p(0.84, 0.7)} ${p(0.5, 1)} ${p(0.3, 0.9)}C${p(0.16, 0.84)} ${p(0.06, 0.7)} ${p(0, 0.5)}Z`,
    tulip: (p) => `M${p(0, -0.45)}C${p(0.2, -0.95)} ${p(0.55, -0.95)} ${p(0.92, -0.86)}C${p(0.84, -0.6)} ${p(0.76, -0.45)} ${p(0.7, -0.32)}C${p(0.8, -0.24)} ${p(0.92, -0.12)} ${p(1, 0)}C${p(0.92, 0.12)} ${p(0.8, 0.24)} ${p(0.7, 0.32)}C${p(0.76, 0.45)} ${p(0.84, 0.6)} ${p(0.92, 0.86)}C${p(0.55, 0.95)} ${p(0.2, 0.95)} ${p(0, 0.45)}Z`,
    tri: (p) => `M${p(0, -1)}L${p(1, 0)}L${p(0, 1)}Z`,
    heart: (p) => `M${p(0, 0)}C${p(0.25, -0.25)} ${p(0.42, -1)} ${p(0.74, -1)}C${p(1.02, -1)} ${p(1.04, -0.3)} ${p(0.82, 0)}C${p(1.04, 0.3)} ${p(1.02, 1)} ${p(0.74, 1)}C${p(0.42, 1)} ${p(0.25, 0.25)} ${p(0, 0)}Z`,
    leaf: (p) => `M${p(0, 0)}C${p(0.3, -1.33)} ${p(0.7, -1.33)} ${p(1, 0)}C${p(0.7, 1.33)} ${p(0.3, 1.33)} ${p(0, 0)}Z`,
    shell: (p) => `M${p(0, -0.3)}L${p(0.74, -0.95)}Q${p(1, -0.8)} ${p(0.87, -0.32)}Q${p(1.13, 0)} ${p(0.87, 0.32)}Q${p(1, 0.8)} ${p(0.74, 0.95)}L${p(0, 0.3)}Z`
  };
  /* giro di petali: wf = larghezza rispetto al mezzo spicchio (1 = tutto lo spicchio) */
  const pet = (name, k, r0, r1, wf, off) => ring(k, off, (a) => A.path(SH[name](pp(a, r0, r1, (PI / k) * (wf || 1)))));
  /* nervature sottili lungo l'asse dei petali (non toccano il contorno) */
  const vein = (k, r0, r1, off) => A.thin(A.open(ring(k, off, (a) => `M${P(r0, a)}L${P(r1, a)}`)), 3);
  /* costole delle conchiglie: sottili e corte (solo decoro) oppure piene (dividono la conchiglia in tre spicchi) */
  const ribs = (k, r0, r1, wf, off, full) => {
    const d = ring(k, off, (a) => { const p = pp(a, r0, r1, (PI / k) * wf); return full ? `M${p(0, -0.1)}L${p(0.87, -0.32)}M${p(0, 0.1)}L${p(0.87, 0.32)}` : `M${p(0.22, -0.15)}L${p(0.72, -0.28)}M${p(0.22, 0.15)}L${p(0.72, 0.28)}`; });
    return full ? A.open(d) : A.thin(A.open(d), 3);
  };
  const beads = (k, r, size, off) => ring(k, off, (a) => M.bead(C, C, a, r, size));
  const dias = (k, r, hr, hw, off) => ring(k, off, (a) => M.diamond(C, C, a, r, hr, hw));
  const leaves = (k, r0, r1, hw, off) => ring(k, off, (a) => M.leaf(C, C, a, r0, r1, hw));
  /* goccia: tonda verso rRound, a punta verso rTip */
  const drops = (k, rRound, rTip, hw, off) => ring(k, off, (a) => M.drop(C, C, a, rRound, rTip, hw));
  /* raggi che dividono una fascia in caselle */
  const spokes = (k, r0, r1, off) => A.open(ring(k, off, (a) => `M${P(r0, a)}L${P(r1, a)}`));
  /* stella a k punte (le punte toccano il cerchio R) */
  const star = (k, R, r, off) => A.star(C, C, R, r, k, off ? PI / k : 0);
  /* bordo a smerli: le gobbe stanno sugli assi, le cuspidi sul cerchio rv, la cima a rTop */
  function scal(k, rv, rTop, off) {
    const c = 2 * rv * Math.sin(PI / k), h = Math.max(4, rTop - rv * Math.cos(PI / k)), rho = (h * h + (c * c) / 4) / (2 * h);
    return A.path(A.scallop(C, C, rv, rv, k, Math.max(0.5, rho / c), rot0(k, off ? 0 : 1)));
  }
  /* anello ondulato: creste (rB) sugli assi, gole (rA) in mezzo */
  function wave(k, rA, rB, off) {
    const st = PI / k, a0 = rot0(k, off);
    let d = 'M' + P(rB, a0);
    for (let i = 0; i < 2 * k; i++) {
      const a = a0 + i * st, r0 = i % 2 ? rA : rB, r1 = i % 2 ? rB : rA;
      d += `C${P(r0, a + st * 0.45)} ${P(r1, a + st * 0.55)} ${P(r1, a + st)}`;
    }
    return A.path(d + 'Z');
  }
  /* foglia libera da un punto a un altro */
  function leafD(x0, y0, x1, y1, hw) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = (-dy / L) * hw * 1.33, ny = (dx / L) * hw * 1.33;
    return `M${n(x0)} ${n(y0)}C${n(x0 + dx * 0.3 + nx)} ${n(y0 + dy * 0.3 + ny)} ${n(x0 + dx * 0.7 + nx)} ${n(y0 + dy * 0.7 + ny)} ${n(x1)} ${n(y1)}` +
      `C${n(x0 + dx * 0.7 - nx)} ${n(y0 + dy * 0.7 - ny)} ${n(x0 + dx * 0.3 - nx)} ${n(y0 + dy * 0.3 - ny)} ${n(x0)} ${n(y0)}Z`;
  }
  /* corona di foglie coricate lungo il cerchio r: una verso fuori e una verso dentro per ogni passo */
  function wreath(k, r, dr, hw, off) {
    const st = (2 * PI) / k, q = (rr, a) => [C + Math.cos(a) * rr, C + Math.sin(a) * rr];
    return ring(k, off, (a) => {
      const b = q(r + 12, a), c = q(r - 12, a), o = q(r + dr, a + st * 0.8), i = q(r - dr, a + st * 0.8);
      return A.path(leafD(b[0], b[1], o[0], o[1], hw)) + A.path(leafD(c[0], c[1], i[0], i[1], hw));
    });
  }
  /* ghirlanda a una fila: foglie larghe coricate lungo il cerchio, una dopo l'altra */
  function garland(k, r, d, hw, off) {
    const st = (2 * PI) / k, q = (rr, a) => [C + Math.cos(a) * rr, C + Math.sin(a) * rr];
    return ring(k, off, (a) => { const b = q(r - d, a + st * 0.06), e = q(r + d, a + st * 0.94); return A.path(leafD(b[0], b[1], e[0], e[1], hw)); });
  }
  /* due foglie che partono dal punto (r, a) e si aprono a V (rami del fiocco di neve) */
  const twig = (a, r, len, hw) => [-1, 1].map((g) => {
    const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, b = a + g * 0.96;
    return A.path(leafD(x, y, x + Math.cos(b) * len, y + Math.sin(b) * len, hw));
  }).join('');

  /* ---------- penna con rotazione, per i simboli ---------- */
  function tr(d, x, y, s, rot, flip) {
    const f = flip ? -1 : 1, ca = Math.cos(rot) * s, sa = Math.sin(rot) * s, deg = (rot * 180) / PI;
    const X = (px, py) => n(x + f * px * ca - py * sa), Y = (px, py) => n(y + f * px * sa + py * ca);
    return d.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (m, cmd, args) => {
      if (cmd === 'Z') return 'Z';
      const v = args.trim().split(/[\s,]+/).map(Number), out = [];
      if (cmd === 'A') for (let i = 0; i + 6 < v.length; i += 7) out.push(n(v[i] * s), n(v[i + 1] * s), n(v[i + 2] * f + deg), v[i + 3], flip ? 1 - v[i + 4] : v[i + 4], X(v[i + 5], v[i + 6]), Y(v[i + 5], v[i + 6]));
      else for (let i = 0; i + 1 < v.length; i += 2) out.push(X(v[i], v[i + 1]), Y(v[i], v[i + 1]));
      return cmd + out.join(' ');
    });
  }
  function pen(x, y, s, rot, flip) {
    s = s || 1; rot = rot || 0;
    const f = flip ? -1 : 1, ca = Math.cos(rot) * s, sa = Math.sin(rot) * s;
    const T = (d) => tr(d, x, y, s, rot, flip), at = (lx, ly) => [x + f * lx * ca - ly * sa, y + f * lx * sa + ly * ca];
    return {
      s, T, at,
      p: (d) => A.path(T(d)),
      o: (d) => A.open(T(d)),
      t: (d, w) => A.open(T(d), `stroke-width="${w || 3}"`),
      k: (d) => A.path(T(d), 'fill="#111"'),
      /* puntino nero (occhi): non scende mai sotto i 2,2 di raggio */
      dot: (lx, ly, r) => { const q = at(lx, ly); return A.dot(q[0], q[1], Math.max(2.2, r * s)); },
      clip: (shape, body) => A.clip(T(shape), body),
      /* penna figlia: posizione, scala e rotazione nel riferimento di questa */
      sub: (lx, ly, ls, lrot) => { const q = at(lx, ly); return pen(q[0], q[1], s * (ls || 1), rot + f * (lrot || 0), flip); }
    };
  }
  const circ = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 0 ${n(cx + r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 0 ${n(cx - r)} ${n(cy)}Z`;
  /* onda orizzontale larga quanto un tondo (riquadro ±100) */
  const WAVE = (y) => `M-110 ${y}Q-92 ${y - 12} -74 ${y}Q-56 ${y + 12} -37 ${y}Q-18 ${y - 12} 0 ${y}Q18 ${y + 12} 37 ${y}Q56 ${y - 12} 74 ${y}Q92 ${y + 12} 110 ${y}`;
  /* scena ritagliata dentro un tondo di raggio R: fn riceve una penna con il riquadro ±100 */
  const tondo = (x, y, R, fn) => { const g = pen(x, y, R / 100), D = circ(0, 0, 100); return g.p(D) + g.clip(D, fn(g)) + g.o(D); };

  /* ---------- simboli (disegnati in un riquadro di circa ±100, con l'alto verso -y) ---------- */
  const SY = {};
  const HEART = 'M0 90C-90 28 -114 -32 -76 -70C-46 -98 -10 -84 0 -52C10 -84 46 -98 76 -70C114 -32 90 28 0 90Z';
  const LUNA = 'M12.1 -38.3A50 50 0 1 0 12.1 38.3A40 40 0 0 1 12.1 -38.3Z';
  SY.croce = (x, y, s, rot) => pen(x, y, s, rot).p('M-15 -94L15 -94L15 -46L60 -46L60 -16L15 -16L15 94L-15 94L-15 -16L-60 -16L-60 -46L-15 -46Z');
  SY.croceGreca = (x, y, s, rot, dot) => {
    const g = pen(x, y, s, rot);
    return g.p('M-11 -11Q-15 -52 -36 -92L36 -92Q15 -52 11 -11Q52 -15 92 -36L92 36Q52 15 11 11Q15 52 36 92L-36 92Q-15 52 -11 11Q-52 15 -92 36L-92 -36Q-52 -15 -11 -11Z') + (dot ? g.p(circ(0, 0, 18)) : '');
  };
  SY.croceFiorita = (x, y, s, rot, dot) => {
    const g = pen(x, y, s, rot);
    let t = '';
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) t += g.p(circ(60 * dx - 21 * dy, 60 * dy + 21 * dx, 17)) + g.p(circ(60 * dx + 21 * dy, 60 * dy - 21 * dx, 17)) + g.p(circ(80 * dx, 80 * dy, 18));
    return t + g.p('M-13 -68L13 -68L13 -13L68 -13L68 13L13 13L13 68L-13 68L-13 13L-68 13L-68 -13L-13 -13Z') + (dot ? g.p(circ(0, 0, 15)) : '');
  };
  SY.croceS = (x, y, s, rot) => pen(x, y, s, rot).p('M-11 -36L11 -36L11 -11L36 -11L36 11L11 11L11 36L-11 36L-11 11L-36 11L-36 -11L-11 -11Z');
  /* colomba di profilo, con o senza il ramo d'ulivo (solo dritta) */
  SY.colomba = (x, y, s, branch) => {
    let t = A.dove(x + (branch ? -4 : 30) * s, y + 44 * s, s);
    if (branch) {
      const g = pen(x - 4 * s, y + 44 * s, s);
      t += g.o('M110 -25C128 -30 146 -38 170 -36') + g.p(leafD(126, -31, 144, -74, 10)) + g.p(leafD(148, -38, 190, -58, 10)) + g.p(leafD(140, -34, 172, -4, 10));
    }
    return t;
  };
  /* colomba che scende ad ali aperte (lo Spirito Santo) */
  SY.spirito = (x, y, s, rot) => {
    const g = pen(x, y, s, rot), h = pen(x, y, s, rot, true), w = 'M8 -30C40 -64 72 -68 98 -52Q95 -36 80 -32Q84 -18 68 -14Q70 0 52 2Q52 14 34 14Q28 24 10 18Z', f = 'M24 -22C44 -42 62 -48 80 -44';
    return g.p('M-16 -40L-34 -86Q-22 -98 -11 -86Q0 -98 11 -86Q22 -98 34 -86L16 -40Z') + g.t('M-10 -74L-7 -58M10 -74L7 -58') + g.p(w) + h.p(w) + g.t(f) + h.t(f) +
      g.p('M0 -52C18 -46 24 -8 18 22C16 34 8 40 0 40C-8 40 -16 34 -18 22C-24 -8 -18 -46 0 -52Z') + g.p(circ(0, 50, 17)) + g.k('M-6 65L0 80L6 65Z') + g.dot(-7, 48, 2.4) + g.dot(7, 48, 2.4);
  };
  /* colomba piccola in volo, per i giri */
  SY.colombina = (x, y, s, rot, flip) => {
    const g = pen(x, y, s, rot, flip);
    return g.p('M-30 0L-82 -18L-66 4L-84 26L-34 18Z') + g.p('M-40 6C-20 -14 20 -22 44 -14C56 -24 74 -16 71 -2L86 3L70 7C62 22 30 30 0 26C-18 24 -32 18 -40 6Z') +
      g.p('M-10 -6C-14 -40 2 -64 30 -72C27 -54 34 -42 42 -36C30 -30 26 -18 20 -4Z') + (g.s >= 0.65 ? g.dot(59, -5, 2.6) : '');
  };
  /* gabbiano in volo: una sola sagoma */
  SY.uccello = (x, y, s, rot) => pen(x, y, s, rot).p('M-56 -6C-40 -30 -16 -30 0 -8C16 -30 40 -30 56 -6C36 -14 16 -8 0 20C-16 -8 -36 -14 -56 -6Z');
  /* pesce: simple = 1 senza pinna sotto né squame, 2 solo corpo e coda */
  SY.pesce = (x, y, s, rot, simple, flip) => {
    const g = pen(x, y, s, rot, flip);
    return g.p('M-50 0C-66 -14 -84 -40 -100 -40C-88 -20 -88 20 -100 40C-84 40 -66 14 -50 0Z') + (simple === 2 ? '' : g.p('M-28 -24C-16 -58 10 -72 30 -62C26 -52 30 -42 38 -30Z')) + (simple ? '' : g.p('M-12 30Q6 62 30 34Z')) +
      g.p('M-60 0C-30 -44 44 -50 94 0C44 50 -30 44 -60 0Z') + (simple === 2 ? '' : g.o('M46 -29Q32 0 46 29')) +
      (simple ? '' : g.t('M12 -21Q2 0 12 21M-14 -17Q-23 0 -14 17')) + g.dot(62, -7, 4);
  };
  SY.duePesci = (x, y, s) => SY.pesce(x - 4 * s, y - 34 * s, 0.78 * s, 0, 1) + SY.pesce(x + 4 * s, y + 34 * s, 0.78 * s, PI, 1);
  SY.cuore = (x, y, s, rot) => { const g = pen(x, y, s, rot); return g.p(HEART) + g.p('M-9 -38L9 -38L9 -14L34 -14L34 4L9 4L9 52L-9 52L-9 4L-34 4L-34 -14L-9 -14Z'); };
  SY.cuoricino = (x, y, s, rot) => pen(x, y, s, rot).p(HEART);
  /* stella: mode 0 liscia, 1 a spicchi, 2 a facce doppie; pts punte; inner raggio interno (su 98) */
  SY.stella = (x, y, s, rot, mode, pts, inner) => {
    pts = pts || 8;
    const R = 98 * s, r = (inner || 44) * s, v = [];
    for (let i = 0; i < pts * 2; i++) { const a = (rot || 0) - PI / 2 + (i * PI) / pts, q = i % 2 ? r : R; v.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    let t = A.poly(v);
    if (mode) {
      let d = '';
      v.forEach((p, i) => { if (mode > 1 || i % 2) d += `M${n(x)} ${n(y)}L${n(p[0])} ${n(p[1])}`; });
      t += A.open(d) + A.circle(x, y, (mode > 1 ? 30 : 22) * s);
    }
    return t;
  };
  const star5 = (x, y, s, rot) => SY.stella(x, y, s, rot, 0, 5, 48);
  const star4 = (x, y, s) => SY.stella(x, y, s, PI / 4, 0, 4, 38);
  SY.corona = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    let t = g.p('M-72 46L-86 -28L-60 4L-44 -46L-22 2L0 -64L22 2L44 -46L60 4L86 -28L72 46Z');
    for (const [bx, by] of [[-86, -34], [-44, -52], [0, -72], [44, -52], [86, -34]]) t += g.p(circ(bx, by, 10.5));
    return t + g.p('M-76 44Q0 56 76 44L76 72Q0 86 -76 72Z');
  };
  SY.calice = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    return g.p(circ(0, -60, 30)) + g.t('M0 -84L0 -60M-10 -74L10 -74') + g.p('M-9 46L9 46C10 64 30 74 54 92L-54 92C-30 74 -10 64 -9 46Z') +
      g.p('M-52 -46L52 -46C52 2 32 26 0 26C-32 26 -52 2 -52 -46Z') + g.o('M-50 -24Q0 -14 50 -24') + g.p(circ(0, 38, 14));
  };
  /* agnello con l'aureola (solo dritto) */
  SY.agnello = (x, y, s) => A.circle(x + 52 * s, y - 24 * s, 37 * s) + A.sheep(x - 6 * s, y + 56 * s, s);
  SY.giglio = (x, y, s, rot) => {
    const g = pen(x, y, s, rot), h = pen(x, y, s, rot, true);
    const side = 'M10 20C14 -20 30 -62 62 -62C92 -62 102 -26 84 -6C74 4 60 0 60 -14C60 -26 50 -30 44 -22C34 -8 34 8 30 20Z', foot = 'M12 36L32 36C40 52 54 54 64 44C62 70 36 78 22 60C16 52 13 44 12 36Z';
    return g.p(side) + h.p(side) + g.p('M0 -98C28 -62 34 -12 14 22L-14 22C-34 -12 -28 -62 0 -98Z') + g.p(foot) + h.p(foot) +
      g.p('M-11 36L11 36C13 58 8 78 0 94C-8 78 -13 58 -11 36Z') + g.p('M-38 18L38 18L38 40L-38 40Z');
  };
  SY.fiamma = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    return g.p('M0 -100C36 -56 70 -24 62 30C56 70 28 92 0 92C-28 92 -60 72 -62 30C-64 0 -44 -14 -34 -40C-24 -26 -20 -14 -16 -6C-16 -40 -10 -70 0 -100Z') +
      g.p('M4 -38C28 -8 42 16 38 44C34 68 16 78 0 78C-18 78 -36 66 -36 44C-36 26 -26 16 -20 2C-14 12 -10 18 -6 24C-8 2 -2 -18 4 -38Z') +
      g.p('M2 14C14 28 20 40 16 50C13 60 7 62 0 62C-8 62 -15 58 -15 50C-15 38 -6 28 2 14Z');
  };
  /* scena nel tondo: l'arca sull'acqua sotto l'arcobaleno */
  SY.arca = (x, y, s) => tondo(x, y, 100 * s, (g) =>
    g.p(circ(0, 0, 87.5)) + g.p(circ(0, 0, 75)) + g.p(circ(0, 0, 62.5)) +
    g.p('M-46 14L46 14C42 38 32 50 20 52L-20 52C-32 50 -42 38 -46 14Z') + g.o('M-44 28L44 28') +
    g.p('M-28 14L-28 -6L28 -6L28 14Z') + g.dot(-14, 4, 3.6) + g.dot(0, 4, 3.6) + g.dot(14, 4, 3.6) + g.p('M-37 -6L0 -31L37 -6Z') +
    g.p(WAVE(42) + 'L110 110L-110 110Z') + g.o(WAVE(70)));
  /* scena nel tondo: la barca sul lago */
  SY.barca = (x, y, s) => tondo(x, y, 100 * s, (g) =>
    g.p('M3 -84L3 12L66 12C62 -24 40 -62 3 -84Z') + g.p('M-3 -60L-3 12L-50 12C-44 -14 -28 -42 -3 -60Z') + g.t('M0 -92L0 18', 10) + g.t('M28 -38L28 -6M15 -24L41 -24', 4) +
    g.p('M-80 18L80 18C72 46 54 58 36 60L-36 60C-54 58 -72 46 -80 18Z') + g.p(WAVE(46) + 'L110 110L-110 110Z') + g.o(WAVE(72)));
  const KEY = (g) => g.p('M8 50L46 50L46 64L32 64L32 76L46 76L46 92L8 92Z') + g.p('M-8 -32L8 -32L8 94L-8 94Z') + g.p(circ(0, -62, 32)) + g.p(circ(0, -62, 13)) + g.p('M-18 -34L18 -34L18 -18L-18 -18Z');
  SY.chiavi = (x, y, s) => KEY(pen(x, y, s, PI + 0.62)) + KEY(pen(x, y, s, PI - 0.62, true));
  SY.ancora = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    return g.p('M0 96C-40 92 -70 66 -78 30L-94 40L-80 -6L-44 22L-60 26C-54 48 -32 64 -9 68L9 68C32 64 54 48 60 26L44 22L80 -6L94 40L78 30C70 66 40 92 0 96Z') +
      g.p('M-9 -56L9 -56L9 76L-9 76Z') + g.p('M-46 -60L46 -60L46 -42L-46 -42Z') + g.p(circ(0, -78, 20)) + g.p(circ(0, -78, 8.5));
  };
  SY.lampada = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    return g.p(circ(-76, 4, 24)) + g.p(circ(-76, 4, 10)) + g.p('M-40 38L24 38L34 60L-50 60Z') +
      g.p('M-66 8C-66 -22 -30 -30 6 -28C36 -27 58 -14 88 -22C98 -12 94 2 80 8C60 16 48 38 8 42C-36 44 -66 34 -66 8Z') + g.t('M-40 -4C-20 -14 20 -14 44 -4') +
      g.p('M88 -90C106 -64 110 -46 102 -34C96 -24 80 -24 74 -34C66 -46 70 -64 88 -90Z');
  };
  SY.pane = (x, y, s, rot) => { const g = pen(x, y, s, rot); return g.p(circ(0, 0, 100)) + g.t('M-58 0L58 0M0 -58L0 58'); };
  SY.albero = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    let t = g.p('M-12 22C-10 46 -14 64 -42 88L42 88C14 64 10 46 12 22Z') + g.p(A.scallop(0, -30, 84, 64, 10));
    for (const [fx, fy] of [[-46, -34], [-18, -62], [18, -60], [46, -32], [-24, -8], [4, -32], [28, -6]]) t += g.p(circ(fx, fy, 11));
    return t;
  };
  SY.conchiglia = (x, y, s, rot, lobes) => {
    lobes = lobes || 5;
    const g = pen(x, y - 6 * s, 0.9 * s, rot), Rf = 128, sp = (52 * PI) / 180, B = [];
    for (let i = 0; i <= lobes; i++) { const a = UP - sp + (i * 2 * sp) / lobes; B.push([n(Math.cos(a) * Rf), n(62 + Math.sin(a) * Rf)]); }
    const rho = n(Math.hypot(B[1][0] - B[0][0], B[1][1] - B[0][1]) * 0.58);
    let d = `M-14 62L${B[0][0]} ${B[0][1]}`, rb = '';
    for (let i = 1; i <= lobes; i++) { d += `A${rho} ${rho} 0 0 1 ${B[i][0]} ${B[i][1]}`; if (i < lobes) rb += `M0 62L${B[i][0]} ${B[i][1]}`; }
    return g.p(d + 'L14 62Z') + g.o(rb) + g.p('M-36 62C-36 16 36 16 36 62L26 90L-26 90Z');
  };
  SY.alfaOmega = (x, y, s) => {
    const a = pen(x - 50 * s, y, 0.82 * s), o = pen(x + 52 * s, y, 0.82 * s);
    return a.p('M-16 -60L16 -60L56 60L26 60L18 34L-18 34L-26 60L-56 60Z') + a.p('M0 -28L-12 12L12 12Z') +
      o.p('M-50 60L-50 38L-30 38C-46 26 -54 8 -54 -10C-54 -40 -30 -62 0 -62C30 -62 54 -40 54 -10C54 8 46 26 30 38L50 38L50 60L8 60L8 38C22 30 30 12 30 -8C30 -28 18 -40 0 -40C-18 -40 -30 -28 -30 -8C-30 12 -22 30 -8 38L-8 60Z');
  };
  SY.chiRho = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    return g.p('M-67 -44L-54 -57L67 64L54 77Z') + g.p('M67 -44L54 -57L-67 64L-54 77Z') + g.p('M-9 -94L9 -94L9 94L-9 94Z') + g.p('M9 -94C64 -94 64 -28 9 -28L9 -46C36 -46 36 -76 9 -76Z');
  };
  /* farfalla; mini = senza macchie e con il corpo pieno, per i giri */
  SY.farfalla = (x, y, s, rot, mini) => {
    const g = pen(x, y, s, rot), h = pen(x, y, s, rot, true);
    const up = 'M4 -8C18 -58 58 -92 88 -80C106 -72 102 -30 84 -8C68 8 38 12 4 6Z', lo = 'M4 0C38 2 70 20 76 52C80 76 60 92 42 84C22 76 10 48 4 14Z';
    let t = '';
    for (const q of [g, h]) t += q.p(lo) + q.p(up) + (mini ? '' : q.p(circ(64, -46, 14)) + q.p(circ(50, 52, 12)));
    const body = 'M0 -42C11 -34 13 30 0 62C-13 30 -11 -34 0 -42Z';
    return t + (mini ? g.k(body) + g.k(circ(0, -50, 9)) : g.p(body) + g.p(circ(0, -50, 11))) + g.t('M-5 -59C-10 -80 -22 -90 -34 -92M5 -59C10 -80 22 -90 34 -92');
  };
  /* campana; mini = senza anello, con il battaglio pieno */
  SY.campana = (x, y, s, rot, mini) => {
    const g = pen(x, y, s, rot);
    return (mini ? g.k(circ(0, 84, 9)) : g.p(circ(0, 84, 17)) + g.p(circ(0, -82, 14))) + g.p('M0 -74C-34 -74 -44 -34 -48 6C-50 30 -62 44 -78 54L78 54C62 44 50 30 48 6C44 -34 34 -74 0 -74Z') +
      (mini ? '' : g.t('M-32 22Q0 30 32 22')) + g.p('M-82 52Q0 64 82 52L82 72Q0 84 -82 72Z');
  };
  SY.libro = (x, y, s, rot) => {
    const g = pen(x, y, s, rot), h = pen(x, y, s, rot, true), pg = 'M0 -38C28 -56 62 -56 92 -44L92 50C62 38 28 38 0 56Z';
    return g.p('M-11 50L-11 98L0 87L11 98L11 50Z') + g.p(pg) + h.p(pg) +
      g.t('M16 -28C36 -40 60 -40 78 -32M16 -8C36 -20 60 -20 78 -12M16 12C36 0 60 0 78 8M16 32C36 20 60 20 78 28') + g.t('M-46 -34L-46 26M-66 -14L-26 -14', 5);
  };
  SY.candela = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    return g.p('M-64 62L64 62C64 82 34 92 0 92C-34 92 -64 82 -64 62Z') + g.p('M-24 -24L24 -24L24 66L-24 66Z') +
      g.p('M-24 -24L24 -24L24 -2Q16 12 9 -4Q1 16 -8 0Q-16 14 -24 -6Z') + g.o('M0 -24L0 -36') +
      g.p('M0 -100C20 -72 26 -54 18 -40C12 -30 -12 -30 -18 -40C-26 -54 -20 -72 0 -100Z');
  };
  /* spiga: l'origine è alla base, la punta in alto; pairs = coppie di chicchi (uno sopra l'altro, come una treccia), stem = gambo sotto */
  const ell = (cx, cy, rx, ry, deg) => { const c = Math.cos((deg * PI) / 180) * rx, q = Math.sin((deg * PI) / 180) * rx; return `M${n(cx - c)} ${n(cy - q)}A${rx} ${ry} ${deg} 1 0 ${n(cx + c)} ${n(cy + q)}A${rx} ${ry} ${deg} 1 0 ${n(cx - c)} ${n(cy - q)}Z`; };
  SY.spiga = (x, y, s, rot, pairs, stem) => {
    const g = pen(x, y, s, rot);
    pairs = pairs || 3;
    let t = (stem ? g.t(`M0 ${stem}L0 0`, 6) : '') + g.p(`M0 ${-pairs * 30 + 4}C-19 ${-pairs * 30 - 8} -19 ${-pairs * 30 - 34} 0 ${-pairs * 30 - 50}C19 ${-pairs * 30 - 34} 19 ${-pairs * 30 - 8} 0 ${-pairs * 30 + 4}Z`);
    for (let i = pairs - 1; i >= 0; i--) t += g.p(ell(-11, -16 - i * 30, 26, 18, 65)) + g.p(ell(11, -16 - i * 30, 26, 18, -65));
    return t;
  };
  /* grappolo d'uva con la foglia */
  SY.uva = (x, y, s, rot) => {
    const g = pen(x, y, s, rot);
    let t = g.p('M0 -22C-18 -26 -42 -36 -46 -62C-32 -60 -26 -66 -24 -78C-12 -72 -3 -66 0 -56C3 -66 12 -72 24 -78C26 -66 32 -60 46 -62C42 -36 18 -26 0 -22Z') + g.t('M0 -58L0 -92', 6);
    for (const [gx, gy] of [[-26, -22], [0, -22], [26, -22], [-13, 0], [13, 0], [0, 22]]) t += g.p(circ(gx, gy, 16));
    return t;
  };

  /* simboli fatti di giri (solo al centro): R = raggio che occupano */
  const giglioFiore = (R) => pet('lotus', 3, R * 0.1, R * 0.92, 1.3 / 2, 1) + pet('lotus', 3, R * 0.1, R, 1.3 / 2) + vein(3, R * 0.3, R * 0.72) +
    A.thin(A.open(ring(6, 0.5, (a) => `M${P(R * 0.1, a)}L${P(R * 0.4, a)}`)), 3) + ring(6, 0.5, (a) => A.dot(C + Math.cos(a) * R * 0.42, C + Math.sin(a) * R * 0.42, R * 0.035)) + disc(R * 0.15);
  const rosa = (R) => pet('lotus', 5, R * 0.4, R, 0.5, 1) + pet('round', 5, R * 0.3, R * 0.93, 1.12) + disc(R * 0.44) + disc(R * 0.22) + ring(5, 1, (a) => A.dot(C + Math.cos(a) * R * 0.11, C + Math.sin(a) * R * 0.11, 3.5));
  const sole = (R, k) => pet('tri', k, R * 0.5, R * 0.8, 1, 1) + pet('tri', k, R * 0.5, R, 1.15) + disc(R * 0.56) + disc(R * 0.36);
  const margherita = (R) => pet('round', 12, R * 0.26, R, 1.1) + disc(R * 0.3) + ring(6, 0, (a) => A.dot(C + Math.cos(a) * R * 0.15, C + Math.sin(a) * R * 0.15, 3.5)) + A.dot(C, C, 3.5);
  /* rosetta piena attorno a un punto qualsiasi */
  const rosetta = (cx, cy, R, k) => { let t = ''; for (let i = 0; i < k; i++) t += A.path(SH.lotus(pp(((i * 2 + 1) * PI) / k, R * 0.42, R, PI / k, cx, cy))); return t + A.circle(cx, cy, R * 0.46) + A.circle(cx, cy, R * 0.22); };

  /* ---------- angoli e cornici ---------- */
  const CORN = [[0, 0, PI / 4], [1000, 0, (3 * PI) / 4], [1000, 1000, (-3 * PI) / 4], [0, 1000, -PI / 4]];
  /* quarti di cerchio negli angoli del foglio */
  const cornArcs = (...rs) => CORN.map(([x, y]) => rs.map((r) => A.circle(x, y, r)).join('')).join('');
  /* ventaglio di petali in ogni angolo */
  const cornFan = (name, count, r0, r1, wf) => CORN.map(([x, y, a]) => {
    const w = PI / 4 / count;
    let t = '';
    for (let i = 0; i < count; i++) t += A.path(SH[name](pp(a + (2 * i + 1 - count) * w, r0, r1, w * (wf || 1), x, y)));
    return t;
  }).join('');
  /* un simbolo in ogni angolo, a distanza d dall'angolo lungo la diagonale */
  const cornSym = (fn, d, s, extra) => CORN.map(([x, y, a]) => fn(x + Math.cos(a) * d, y + Math.sin(a) * d, s, 0, extra)).join('');
  /* giro di simboli: l'alto del simbolo guarda fuori; turn = rotazione in più */
  const syms = (fn, k, r, s, off, turn, extra) => ring(k, off, (a) => fn(C + Math.cos(a) * r, C + Math.sin(a) * r, s, a + PI / 2 + (turn || 0), extra));
  /* cornice quadrata che esce dal foglio: una fascia larga w lungo il bordo */
  const frameSq = (w, sw) => { const m = w / 2 - 10; return A.band(`M${m} ${m}L${1000 - m} ${m}L${1000 - m} ${1000 - m}L${m} ${1000 - m}Z`, w + 20, sw); };
  const ngon = (k, R, rot) => { const v = []; for (let i = 0; i < k; i++) { const a = rot + (i * 2 * PI) / k; v.push([C + Math.cos(a) * R, C + Math.sin(a) * R]); } return A.poly(v); };
  const page = () => A.rect(-10, -10, 1020, 1020);

  /* ---------- i mandala ---------- */
  const list = [];
  const mk = (slug, title, level, ref, text, sw, fn) => {
    const d = { id: 'mandala-' + slug, title, level, make() { return A.svg(fn(), { sw }); } };
    if (ref) d.ref = ref;
    if (text) d.text = text;
    list.push(d);
  };

  /* ===== facili: pochi giri, forme grandi ===== */
  mk('colomba', 'Il mandala della colomba', 1, 'Genesi 8,11', 'La colomba torna all’arca con un ramo d’ulivo: la tempesta è finita.', 6, () =>
    cornArcs(150, 92) + pet('round', 8, 262, 474, 1) + pet('round', 8, 306, 444, 0.5) + disc(272) + disc(244) + SY.colomba(C, C, 1.26, true));

  mk('pesce', 'Il mandala del pesce', 1, 'Matteo 4,19', 'Il pesce è uno dei segni più antichi dei cristiani.', 6, () =>
    CORN.map(([x, y, a]) => A.circle(x + Math.cos(a) * 92, y + Math.sin(a) * 92, 42)).join('') + disc(478) + disc(448) + wave(6, 322, 426) +
    drops(6, 372, 222, 46) + beads(6, 362, 20) + beads(6, 286, 24, 1) + disc(228) + disc(200) + SY.pesce(C + 4, C + 6, 1.72));

  mk('cuore', 'Il mandala del cuore', 1, '1 Giovanni 4,16', 'Dio è amore: otto cuori fanno festa attorno al suo.', 6, () =>
    cornSym(SY.cuoricino, 105, 0.5) + pet('heart', 8, 246, 462, 0.92) + pet('heart', 8, 300, 432, 0.46) + disc(272) + beads(8, 240, 17, 1) + disc(208) + SY.cuore(C, C + 6, 1.72));

  mk('stella', 'La stella di Betlemme', 1, 'Matteo 2,10', 'I Magi rividero la stella e furono pieni di gioia.', 6, () =>
    cornSym(star4, 118, 0.6) + star(8, 440, 296, 1) + star(8, 482, 300) + spokes(8, 290, 482) + disc(292) + disc(256) + SY.stella(C, C, 2.56, 0, 1));

  mk('giglio-del-campo', 'Il giglio del campo', 1, 'Matteo 6,28', 'I gigli del campo non lavorano e non filano, eppure Dio li veste di bellezza.', 6, () =>
    cornFan('leaf', 1, 40, 190, 0.42) + cornArcs(70) + pet('lotus', 6, 220, 436, 0.7, 1) + pet('lotus', 6, 250, 480, 1) + leaves(6, 296, 436, 40) +
    disc(258) + disc(228) + giglioFiore(206));

  mk('arca', 'L’arca e l’arcobaleno', 1, 'Genesi 9,13', 'L’arcobaleno è il segno dell’amicizia fra Dio e la terra.', 6, () =>
    cornArcs(120) + scal(16, 436, 480) + spokes(16, 420, 436, 1) + disc(424) + drops(8, 300, 404, 40) + disc(262) + SY.arca(C, C, 2.36));

  mk('rosone-della-croce', 'Il rosone della croce', 1, 'Galati 6,14', 'Una croce al centro e otto archi tutt’intorno, come in una finestra di chiesa.', 6, () =>
    page() + cornArcs(190) + frameSq(40, 6) + disc(440) + pet('arch', 8, 250, 439, 1.25) + beads(8, 318, 36) + disc(258) + disc(226) + SY.croceGreca(C, C, 2.2, 0, true));

  mk('ancora', 'L’àncora della speranza', 1, 'Ebrei 6,19', 'La speranza è come un’àncora: tiene ferma la barca anche nella tempesta.', 6, () =>
    cornArcs(140) + leaves(6, 186, 430, 36, 1) + pet('ogee', 6, 216, 480, 1) + pet('ogee', 6, 284, 440, 0.48) + disc(264) + wave(12, 218, 244) + disc(198) + SY.ancora(C, C, 1.86));

  mk('corona', 'La corona del Re', 1, 'Apocalisse 19,16', 'Gesù è il Re dei re: la sua corona non passa mai.', 6, () =>
    cornArcs(130) + pet('lotus', 8, 250, 446, 0.56, 1) + pet('arch', 8, 252, 480, 1) + dias(8, 362, 56, 30) + disc(262) + disc(230) + SY.corona(C, C, 2.2));

  mk('fiamma', 'La fiamma dello Spirito', 1, 'Atti 2,3', 'A Pentecoste lo Spirito Santo scese come lingue di fuoco.', 6, () =>
    cornArcs(140, 84) + pet('flame', 6, 240, 446, 0.8, 1) + pet('flame', 6, 240, 480, 1.05) + pet('flame', 6, 290, 418, 0.42) + disc(256) + disc(222) + SY.fiamma(C, C - 2, 1.94));

  mk('conchiglia', 'La conchiglia del battesimo', 1, 'Marco 1,9', 'Con una conchiglia si versa l’acqua del battesimo.', 6, () =>
    cornArcs(140, 84) + pet('shell', 8, 250, 452, 0.88) + ribs(8, 250, 452, 0.88) + disc(262) + beads(8, 232, 17, 1) + disc(204) + SY.conchiglia(C, C, 1.86));

  mk('farfalla', 'La farfalla', 1, '2 Corinzi 5,17', 'Dal bruco alla farfalla: chi è con Gesù diventa una creatura nuova.', 6, () =>
    cornArcs(130) + leaves(6, 300, 456, 16, 1) + pet('round', 6, 256, 474, 1) + beads(6, 384, 36) + disc(268) + disc(238) + SY.farfalla(C, C + 4, 1.9));

  /* ===== medi ===== */
  mk('sole', 'Il mandala del sole', 2, 'Salmo 113,3', 'Dall’alba al tramonto, tutto il giorno è buono per lodare il Signore.', 5.5, () =>
    A.rays(C, C, 8, 22.5) + pet('tri', 8, 296, 410, 1, 1) + pet('tri', 8, 296, 480, 1.15) + disc(304) + disc(268) + pet('flame', 8, 150, 252, 0.9) + disc(158) + sole(134, 8));

  mk('calice', 'Il calice e il pane', 2, 'Luca 22,19', 'Il grano diventa pane e l’uva diventa vino: Gesù li dona ai suoi amici.', 5, () =>
    cornSym(SY.croceS, 96, 1.05) + disc(478) + disc(456) + syms(SY.spiga, 4, 262, 1.22) + syms(SY.uva, 4, 326, 1.25, 1) +
    disc(264) + pet('lotus', 8, 184, 263, 1) + disc(192) + SY.calice(C, C, 1.76));

  mk('agnello', 'L’agnello di Dio', 2, 'Giovanni 1,29', 'Giovanni Battista vide Gesù e disse: ecco l’agnello di Dio.', 5, () =>
    cornFan('lotus', 2, 76, 176) + cornArcs(82, 44) + scal(20, 440, 478) + spokes(20, 380, 440, 1) + disc(386) +
    pet('round', 10, 268, 370, 1) + beads(10, 334, 17) + beads(10, 356, 13, 1) + disc(276) + dias(10, 245, 18, 14) + beads(10, 245, 14, 1) + disc(214) + disc(190) + SY.agnello(C, C, 1.72));

  mk('giglio-bianco', 'Il giglio bianco', 2, 'Osea 14,6', 'Chi si fida di Dio fiorisce come un giglio.', 5, () =>
    cornFan('leaf', 3, 46, 170, 0.62) + cornArcs(52) + pet('tulip', 12, 330, 478, 0.92) + disc(338) + star(24, 337, 284) + disc(292) +
    pet('lotus', 12, 190, 291, 1) + vein(12, 222, 262) + disc(198) + disc(170) + SY.giglio(C, C, 1.58));

  mk('chiavi', 'Le chiavi del Regno', 2, 'Matteo 16,19', 'Gesù affidò a Pietro le chiavi del regno dei cieli.', 5, () =>
    cornArcs(128) + ngon(8, 517, PI / 8) + ngon(8, 486, PI / 8) + star(8, 440, 322, 1) + pet('lotus', 8, 250, 424, 1) + drops(8, 300, 384, 24) +
    disc(260) + dias(8, 231, 16, 14) + beads(8, 231, 15, 1) + disc(202) + SY.chiavi(C, C, 1.72));

  mk('lampada', 'La lampada sui miei passi', 2, 'Salmo 119,105', 'La parola di Dio è una lampada che fa luce sul cammino.', 5, () =>
    A.rays(C, C, 20, 9) + disc(472) + disc(444) + pet('ogee', 10, 300, 430, 0.95) + beads(10, 408, 15, 1) + disc(330) + wave(10, 292, 314) + disc(276) +
    pet('round', 10, 196, 262, 1) + disc(204) + disc(180) + SY.lampada(C - 6, C + 22, 1.5));

  mk('pani-e-pesci', 'I cinque pani e i due pesci', 2, 'Giovanni 6,9', 'Un ragazzo offrì cinque pani e due pesci, e Gesù sfamò una folla.', 5, () =>
    cornSym(SY.pane, 92, 0.46) + disc(478) + disc(450) + syms(SY.pesce, 10, 392, 0.6, 0, 0, 1) + beads(10, 392, 15, 1) +
    disc(338) + scal(20, 292, 322) + scal(20, 266, 295, 1) + disc(270) + syms(SY.pane, 5, 224, 0.33) + dias(5, 224, 26, 17, 1) + disc(178) + SY.duePesci(C, C, 1.7));

  mk('rosa', 'La rosa del giardino', 2, 'Isaia 35,1', 'Dio fa fiorire anche il deserto.', 5, () =>
    cornFan('leaf', 2, 50, 186, 0.5) + cornArcs(58) + pet('leaf', 10, 276, 478, 0.6, 1) + pet('round', 10, 336, 472, 1.12) +
    disc(344) + beads(20, 314, 16) + disc(284) + pet('round', 5, 150, 266, 1.1, 1) + pet('round', 5, 150, 270, 1.1) + disc(158) + rosa(144));

  mk('albero-della-vita', 'L’albero della vita', 2, 'Apocalisse 22,2', 'Un albero che dà frutti in ogni stagione, e le sue foglie guariscono.', 5, () =>
    page() + cornArcs(200) + frameSq(38, 5) + disc(448) + pet('leaf', 12, 236, 432, 0.62, 1) + pet('leaf', 12, 236, 447, 0.62) + vein(12, 336, 420) +
    disc(308) + beads(12, 279, 16) + dias(12, 279, 17, 12, 1) + disc(250) + disc(222) + SY.albero(C, C + 6, 1.95));

  mk('alfa-e-omega', 'L’Alfa e l’Omega', 2, 'Apocalisse 22,13', 'Alfa e Omega sono la prima e l’ultima lettera: Gesù è il principio e la fine.', 5, () =>
    cornFan('lotus', 3, 92, 250) + cornArcs(98, 52) + ngon(4, 480, UP) + ngon(4, 444, UP) + pet('lotus', 4, 214, 430, 0.5) + leaves(4, 290, 400, 26) +
    pet('lotus', 4, 214, 313, 0.8, 1) + vein(4, 274, 298, 1) + disc(258) + disc(210) + SY.alfaOmega(C, C, 1.68));

  mk('spighe', 'Le spighe di grano', 2, 'Giovanni 12,24', 'Il chicco di grano caduto in terra porta molto frutto.', 5, () =>
    cornArcs(150, 94) + pet('lotus', 8, 258, 420, 0.5, 1) + leaves(8, 292, 392, 17, 1) + syms(SY.spiga, 8, 266, 1.1) +
    disc(270) + beads(16, 238, 16) + disc(206) + SY.spiga(C, C + 112, 1.65, 0, 3, 42));

  mk('vite', 'La vite e i tralci', 2, 'Giovanni 15,5', 'Gesù è la vite e noi i tralci: uniti a lui portiamo frutto.', 5, () =>
    cornFan('leaf', 3, 30, 168, 0.66) + cornArcs(42) + disc(478) + garland(16, 436, 9, 17) + disc(392) +
    pet('lotus', 6, 240, 374, 0.42, 1) + syms(SY.uva, 6, 296, 0.95) + disc(250) + disc(224) + SY.uva(C, C + 78, 2.9));

  mk('pesca-miracolosa', 'La pesca miracolosa', 2, 'Luca 5,6', 'Sulla parola di Gesù gettarono le reti e presero una quantità enorme di pesci.', 5, () =>
    [70, 200, 330, 460, 590, 720, 850].map((y, i) => A.waves(y, 22, 180, 1010, i % 2 ? 90 : 0)).join('') + disc(472) + disc(444) +
    syms(SY.pesce, 8, 378, 0.78, 0, 0, 1) + beads(8, 380, 16, 1) + disc(326) + wave(16, 288, 312) + disc(272) +
    pet('round', 16, 204, 258, 1) + disc(210) + SY.barca(C, C, 2.1));

  mk('colombe', 'Il volo delle colombe', 2, 'Salmo 55,7', 'Il salmista sogna ali di colomba per volare fino a Dio e trovare riposo.', 5, () =>
    cornFan('leaf', 2, 44, 184, 0.5) + cornArcs(52) + wave(12, 432, 478) + syms(SY.colombina, 6, 372, 0.92) +
    ring(6, 1, (a) => M.leaf(C, C, a - 0.13, 326, 418, 14) + M.leaf(C, C, a + 0.13, 326, 418, 14)) + disc(318) + beads(12, 292, 14) + disc(266) +
    pet('lotus', 12, 172, 265, 1) + vein(12, 202, 240) + disc(180) + SY.croceGreca(C, C, 1.55, 0, true));

  mk('dodici-stelle', 'Rosone delle dodici stelle', 2, 'Apocalisse 12,1', 'Una corona di dodici stelle brilla nel cielo.', 5, () =>
    cornSym(star5, 100, 0.52) + scal(24, 448, 480) + disc(452) + syms(star5, 12, 396, 0.44) + dias(12, 396, 28, 14, 1) + disc(340) +
    pet('arch', 12, 232, 339, 1.25) + drops(12, 262, 312, 15) + disc(240) + disc(212) + SY.corona(C, C - 4, 1.9));

  mk('croce-fiorita', 'La croce fiorita', 2, '', 'Dalla croce di Gesù nasce la vita nuova: per questo la disegniamo in fiore.', 5, () =>
    cornArcs(138, 80) + pet('ogee', 8, 268, 446, 0.9, 1) + pet('tulip', 8, 296, 478, 0.9) + pet('lotus', 8, 326, 420, 0.38) +
    disc(304) + scal(16, 262, 286) + spokes(16, 250, 262, 1) + disc(252) + disc(224) + SY.croceFiorita(C, C, 2.1, 0, true));

  mk('monogramma', 'Il monogramma di Cristo', 2, '1 Corinzi 15,57', 'Le lettere greche X e P sono le iniziali di Cristo, dentro una corona di vittoria.', 5, () =>
    A.rays(C, C, 12, 15) + disc(470) + wreath(16, 420, 27, 14) + disc(372) +
    pet('lotus', 12, 262, 371, 1) + leaves(12, 294, 346, 13) + disc(270) + dias(12, 244, 14, 13) + disc(218) + SY.chiRho(C, C - 4, 1.85));

  mk('campane', 'Le campane di festa', 2, 'Salmo 150,6', 'Tutto ciò che respira dia lode al Signore: anche le campane.', 5, () =>
    cornSym(SY.campana, 106, 0.56, true) + scal(16, 420, 478) + spokes(16, 336, 420, 1) + beads(16, 404, 26) + disc(342) +
    syms(SY.cuoricino, 8, 304, 0.25) + beads(8, 304, 15, 1) + disc(266) + disc(238) + SY.campana(C, C - 2, 2.2));

  mk('parola', 'La Parola di Dio', 2, 'Matteo 4,4', 'Non basta il pane: ci nutre ogni parola che viene da Dio.', 5, () =>
    disc(640) + disc(566) + beads(4, 603, 24, 1) + pet('lotus', 12, 468, 552, 0.5, 1) + disc(476) + disc(446) + spokes(20, 364, 446, 1) + beads(20, 405, 22) + disc(370) +
    pet('lotus', 10, 222, 356, 0.62, 1) + pet('lotus', 10, 250, 369, 1) + leaves(10, 284, 342, 15) + disc(258) + disc(230) + SY.libro(C, C - 6, 2.1));

  mk('luce-del-mondo', 'La luce del mondo', 2, 'Giovanni 8,12', 'Gesù è la luce del mondo: chi lo segue non cammina nel buio.', 5, () =>
    cornArcs(128) + drops(12, 332, 474, 34) + drops(12, 356, 436, 15) + beads(12, 352, 17, 1) + disc(316) + star(12, 315, 254) + disc(262) +
    pet('round', 12, 178, 248, 1) + disc(186) + disc(160) + SY.candela(C, C + 2, 1.45));

  mk('fiocco-di-neve', 'Il fiocco di neve', 2, 'Salmo 147,16', 'Dio fa scendere la neve come lana: ogni fiocco è diverso dall’altro.', 5, () =>
    cornSym((x, y, s) => SY.stella(x, y, s, 0, 0, 6, 50), 104, 0.5) +
    ring(6, 0, (a) => M.diamond(C, C, a, 440, 36, 22) + twig(a, 384, 72, 14) + M.diamond(C, C, a, 340, 64, 28) + twig(a, 268, 104, 17) + M.diamond(C, C, a, 214, 62, 32)) +
    ring(6, 1, (a) => M.diamond(C, C, a, 452, 26, 15) + M.bead(C, C, a, 398, 21) + M.diamond(C, C, a, 318, 28, 15) + M.bead(C, C, a, 262, 16) + M.diamond(C, C, a, 198, 44, 22)) + disc(160) + SY.stella(C, C, 1.45, 0, 1, 6, 52));

  /* ===== ricchi di dettagli ===== */
  mk('rosone-della-cattedrale', 'Il rosone della cattedrale', 3, 'Salmo 84,2', 'Com’è bella la casa del Signore, piena di luce e di colori!', 4.5, () =>
    cornFan('lotus', 3, 60, 196) + cornArcs(66, 34) + disc(480) + disc(456) + beads(12, 414, 30) + beads(12, 414, 12) + dias(12, 414, 28, 20, 1) + disc(372) +
    pet('arch', 12, 240, 371, 1.25) + pet('arch', 24, 240, 324, 1.25, 1) + beads(12, 343, 12) + disc(248) + spokes(24, 196, 248) + disc(196) +
    pet('round', 12, 122, 182, 1) + disc(128) + SY.croceGreca(C, C, 1.12, 0, true));

  mk('sette-doni', 'I sette doni dello Spirito', 3, 'Isaia 11,2', 'Sette fiamme attorno alla colomba: sono i doni dello Spirito Santo.', 4.5, () =>
    A.rays(C, C, 28, 0) + pet('lotus', 14, 320, 462, 0.62, 1) + pet('lotus', 14, 350, 480, 1) + leaves(14, 380, 450, 15) + disc(356) + beads(28, 328, 15) + disc(300) +
    pet('flame', 7, 184, 288, 0.52) + pet('flame', 7, 214, 268, 0.22) + dias(7, 252, 28, 17, 1) + disc(192) + disc(166) + SY.spirito(C, C, 1.48));

  mk('sole-di-giustizia', 'Il sole di giustizia', 3, 'Malachia 3,20', 'Per chi ama Dio sorgerà il sole di giustizia, con raggi che guariscono.', 4.5, () =>
    cornArcs(172, 122, 72) + pet('tri', 16, 340, 440, 0.95, 1) + pet('tri', 16, 340, 482, 1.15) + dias(16, 392, 30, 13) + disc(348) + star(32, 347, 288) + disc(296) +
    pet('flame', 16, 206, 284, 0.85) + disc(214) + spokes(16, 170, 214, 1) + disc(170) + sole(152, 8));

  mk('giardino', 'Il giardino dell’Eden', 3, 'Genesi 2,9', 'Dio piantò un giardino con ogni sorta di alberi belli da vedere.', 4.5, () =>
    cornFan('lotus', 3, 70, 190) + cornArcs(76, 40) + leaves(12, 372, 470, 18, 1) + ring(12, 0, (a) => A.flower(C + Math.cos(a) * 424, C + Math.sin(a) * 424, 48)) +
    disc(358) + beads(24, 330, 16) + disc(302) + pet('lotus', 12, 172, 288, 0.6, 1) + pet('lotus', 12, 198, 301, 1) + leaves(12, 226, 280, 13) +
    disc(206) + disc(178) + SY.albero(C, C + 5, 1.6));

  mk('cuore-fiorito', 'Il cuore fiorito', 3, 'Ezechiele 36,26', 'Dio promette un cuore nuovo, capace di amare.', 4.5, () =>
    cornSym(SY.cuoricino, 98, 0.44) + scal(32, 452, 480) + disc(456) + syms(SY.cuoricino, 16, 414, 0.27) + beads(16, 414, 14, 1) + disc(372) +
    pet('lotus', 16, 236, 358, 0.6, 1) + pet('lotus', 16, 264, 371, 1) + leaves(16, 292, 348, 14) + disc(272) + star(16, 271, 206) + disc(214) +
    pet('round', 8, 150, 200, 1) + disc(156) + SY.cuore(C, C + 4, 1.28));

  mk('stella-del-mattino', 'La stella del mattino', 3, 'Apocalisse 22,16', 'Gesù è la stella radiosa del mattino.', 4.5, () =>
    cornSym(star4, 92, 0.52) + ngon(8, 517, PI / 8) + ngon(8, 488, PI / 8) + star(16, 451, 366) + spokes(16, 366, 451) +
    disc(376) + beads(16, 348, 16) + dias(16, 348, 18, 12, 1) + disc(320) + star(8, 319, 226, 1) + star(8, 319, 226) + disc(236) + star(16, 235, 182) + disc(190) +
    SY.stella(C, C, 1.92, 0, 1, 8, 50) + SY.stella(C, C, 0.84, PI / 8, 0, 8, 56) + A.circle(C, C, 30));

  mk('pace', 'La colomba della pace', 3, 'Giovanni 14,27', 'Gesù lascia ai suoi amici la pace: la sua, non quella del mondo.', 4.5, () =>
    [[118, 118], [882, 118], [882, 882], [118, 882]].map(([x, y]) => rosetta(x, y, 96, 8)).join('') + disc(470) + wreath(20, 428, 24, 12) + disc(386) +
    pet('round', 16, 292, 372, 1) + beads(16, 344, 16) + disc(300) + pet('lotus', 16, 214, 299, 1) + leaves(16, 240, 282, 11) + disc(222) + SY.colomba(C, C, 1.08, true));

  mk('mare', 'Il mare di Galilea', 3, 'Salmo 104,25', 'Il mare è grande e spazioso, pieno di creature che nessuno riesce a contare.', 4.5, () =>
    cornFan('shell', 1, 30, 196, 0.72) + cornArcs(48) + pet('shell', 12, 372, 474, 0.9) + ribs(12, 372, 474, 0.9, 0, true) + disc(382) + wave(12, 346, 366) + disc(332) +
    syms(SY.pesce, 12, 286, 0.52, 0, 0, 1) + disc(248) + scal(16, 206, 233) + scal(16, 184, 209, 1) + disc(188) + SY.conchiglia(C, C, 1.7, 0, 7));

  const MINI = [
    (x, y) => pen(x, y, 0.62).p('M-62 44L-74 -34L-36 4L0 -52L36 4L74 -34L62 44Z'),
    (x, y) => SY.cuoricino(x, y, 0.46),
    (x, y) => SY.colombina(x - 2, y + 12, 0.56),
    (x, y) => SY.pane(x, y, 0.4),
    (x, y) => pen(x, y, 0.9).p('M0 -52C22 -18 36 4 36 20C36 40 20 52 0 52C-20 52 -36 40 -36 20C-36 4 -22 -18 0 -52Z'),
    (x, y) => SY.stella(x, y, 0.5, 0, 0, 8, 46),
    (x, y) => SY.pesce(x + 2, y + 6, 0.5, 0, 1),
    (x, y) => SY.croceS(x, y, 1.15)
  ];
  mk('beatitudini', 'Le otto beatitudini', 3, 'Matteo 5,3', 'Otto volte Gesù dice «beati»: otto tondi con otto piccoli segni.', 4.5, () =>
    cornFan('lotus', 3, 70, 196) + cornArcs(76, 40) + pet('lotus', 8, 300, 478, 0.4, 1) + leaves(8, 344, 442, 17, 1) +
    ring(8, 0, (a, i) => { const x = C + Math.cos(a) * 390, y = C + Math.sin(a) * 390; return A.circle(x, y, 70) + MINI[i](x, y); }) +
    disc(308) + star(16, 307, 246) + disc(254) + pet('lotus', 16, 174, 253, 1) + disc(182) + disc(156) + SY.croce(C, C, 1.4));

  const GIORNI = [
    (g) => g.o('M0 34L-110 -24M0 34L-64 -96M0 34L0 -110M0 34L64 -96M0 34L110 -24') + g.p(circ(0, 34, 44)) + g.p('M-110 38Q0 22 110 38L110 110L-110 110Z'),
    (g) => g.p('M-58 -18C-64 -44 -34 -56 -22 -42C-12 -70 32 -68 36 -40C60 -46 70 -18 52 -10L-50 -10C-56 -10 -58 -14 -58 -18Z') + g.p(WAVE(24) + 'L110 110L-110 110Z') + g.p(WAVE(60) + 'L110 110L-110 110Z'),
    (g) => g.p('M-110 44Q0 20 110 44L110 110L-110 110Z') + g.p(leafD(-8, 40, -66, -34, 17)) + g.p(leafD(8, 40, 66, -34, 17)) + g.p(leafD(0, 44, 0, -78, 21)),
    (g) => g.sub(-12, 6, 1.3, 0.3).p(LUNA) + star5(...g.at(50, -40), 0.3 * g.s, 0) + star5(...g.at(44, 44), 0.24 * g.s, 0.5),
    (g) => SY.uccello(...g.at(0, -40), 0.8 * g.s, 0) + g.p(WAVE(10) + 'L110 110L-110 110Z') + SY.pesce(...g.at(4, 52), 0.56 * g.s, 0, 2),
    (g) => g.p('M-110 40Q0 18 110 40L110 110L-110 110Z') + g.t('M-24 24L-24 46M14 24L14 46', 7) + g.p(A.scallop(-6, 6, 44, 30, 9)) +
      g.p('M30 -24C44 -28 56 -16 54 0C52 12 44 18 36 16C28 14 22 4 24 -10C25 -18 26 -22 30 -24Z') + g.dot(44, -6, 2.6)
  ];
  mk('creazione', 'I giorni della creazione', 3, 'Genesi 1,31', 'Luce, cielo e mare, piante, astri, pesci e uccelli, animali: e Dio vide che era cosa molto buona.', 4.5, () =>
    cornArcs(150, 100, 50) + pet('lotus', 6, 250, 478, 0.4, 1) + leaves(6, 300, 440, 24, 1) +
    ring(6, 0, (a, i) => tondo(C + Math.cos(a) * 358, C + Math.sin(a) * 358, 92, GIORNI[i])) +
    disc(252) + star(24, 251, 196) + disc(204) + pet('tri', 12, 154, 203, 0.8) + disc(160) + SY.spirito(C, C, 1.42));

  mk('gerusalemme', 'La città dalle dodici porte', 3, 'Apocalisse 21,12', 'La città santa ha dodici porte, tre per lato, e l’Agnello è la sua lampada.', 4.5, () => {
    let t = page() + frameSq(34, 4.5), gates = '', walls = '';
    for (const [x, y] of [[36, 36], [850, 36], [850, 850], [36, 850]]) t += A.rect(x, y, 114, 114) + A.circle(x + 57, y + 57, 34);
    for (let side = 0; side < 4; side++) {
      for (const u of [300, 500, 700]) {
        const pos = [[u, 150], [850, u], [1000 - u, 850], [150, 1000 - u]][side], g = pen(pos[0], pos[1], 1, (side * PI) / 2);
        gates += g.p('M-42 0L-42 -50A42 42 0 0 1 42 -50L42 0Z') + g.p('M-22 0L-22 -44A22 22 0 0 1 22 -44L22 0Z');
      }
      for (const u of [400, 600]) walls += [`M${u} 36L${u} 150`, `M964 ${u}L850 ${u}`, `M${u} 964L${u} 850`, `M36 ${u}L150 ${u}`][side];
    }
    t += A.open(walls) + A.rect(150, 150, 700, 700) + gates;
    for (const [x, y] of [[214, 214], [786, 214], [786, 786], [214, 786]]) t += A.circle(x, y, 50) + star4(x, y, 0.33);
    return t + disc(340) + pet('lotus', 12, 210, 326, 0.6, 1) + pet('lotus', 12, 236, 339, 1) + leaves(12, 264, 318, 14) + disc(244) + beads(12, 220, 14) + disc(196) + disc(170) + SY.agnello(C, C, 1.52);
  });

  mk('girasole', 'Il girasole', 3, 'Salmo 34,6', 'Il girasole cerca sempre la luce: guardate a Dio e sarete raggianti.', 4.5, () =>
    cornFan('leaf', 3, 40, 180, 0.62) + cornArcs(46) + pet('lotus', 16, 200, 446, 0.7, 1) + pet('lotus', 16, 250, 480, 1) + vein(16, 300, 430) +
    disc(258) + spokes(32, 208, 258) + disc(208) + spokes(24, 160, 208, 1) + disc(160) + spokes(16, 114, 160) + disc(114) + spokes(12, 70, 114, 1) + disc(70) + spokes(8, 28, 70) + disc(30));

  mk('luna-e-stelle', 'La luna e le stelle', 3, 'Salmo 8,4', 'Guardando la luna e le stelle si capisce quanto è grande chi le ha fatte.', 4.5, () =>
    cornSym(star5, 100, 0.5) + disc(478) + disc(452) + syms(star5, 12, 402, 0.38) + beads(12, 402, 14, 1) + disc(352) + star(24, 351, 294) + disc(302) +
    pet('lotus', 12, 174, 288, 0.6, 1) + pet('lotus', 12, 200, 301, 1) + drops(12, 228, 276, 13) + disc(208) + disc(180) +
    pen(C + 32, C, 2.6).p(LUNA) + star5(C + 62, C - 8, 0.5, 0));

  mk('trinita', 'Il mandala della Trinità', 3, 'Matteo 28,19', 'Tre cerchi intrecciati: Padre, Figlio e Spirito Santo, un solo Dio.', 4.5, () =>
    A.rays(C, C, 12, 15) + pet('ogee', 12, 314, 462, 0.9, 1) + pet('ogee', 12, 314, 480, 0.9) + drops(12, 372, 440, 16) + disc(348) + star(24, 347, 286) + disc(292) +
    pet('arch', 6, 184, 291, 1.25) + beads(6, 258, 15) + ring(6, 0, (a) => M.bead(C, C, a - 0.17, 224, 15) + M.bead(C, C, a + 0.17, 224, 15)) + disc(192) + disc(164) +
    [0, 1, 2].map((i) => A.circle(C + Math.cos(UP + (i * 2 * PI) / 3) * 50, C + Math.sin(UP + (i * 2 * PI) / 3) * 50, 78, 'fill="none"')).join(''));

  mk('farfalle-e-fiori', 'Farfalle e fiori', 3, 'Cantico 2,12', 'L’inverno è passato: tornano i fiori, le farfalle e il tempo di cantare.', 4.5, () =>
    cornFan('leaf', 2, 44, 180, 0.5) + cornArcs(52) + ring(12, 1, (a) => M.leaf(C, C, a, 336, 468, 16)) + syms(SY.farfalla, 6, 394, 0.62, 0, 0, true) +
    ring(6, 1, (a) => A.flower(C + Math.cos(a) * 398, C + Math.sin(a) * 398, 50)) + disc(322) + wave(12, 278, 306) + disc(262) +
    pet('lotus', 12, 172, 250, 1) + leaves(12, 198, 234, 11) + disc(180) + disc(154) + margherita(140));

  mk('dopo-il-diluvio', 'Dopo il diluvio', 3, 'Genesi 8,22', 'Dio promette che semina e raccolto, estate e inverno torneranno sempre.', 4.5, () =>
    CORN.map(([x, y]) => A.path(A.scallop(x, y, 176, 176, 12)) + A.path(A.scallop(x, y, 104, 104, 8))).join('') +
    disc(478) + spokes(24, 452, 478) + disc(452) + spokes(24, 426, 452, 1) + disc(426) + spokes(24, 400, 426) + disc(400) +
    syms(SY.colombina, 6, 338, 0.7) + drops(6, 320, 380, 20, 1) + disc(296) + wave(12, 262, 282) + disc(248) + pet('round', 12, 182, 236, 1) + disc(190) + SY.arca(C, C, 1.66));

  ADC.addDrawings('mandala', list);
})();
