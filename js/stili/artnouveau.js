/* Arca dei Colori — stile Art Nouveau (Liberty)
   Pannelli come nei manifesti e nelle vetrate di inizio Novecento: steli a colpo di frusta, fiori stilizzati,
   cornici ad arco e a cerchio, bordure di piastrelle. Steli e nastri sono fasce chiuse, così si possono colorare. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n;
  const PI = Math.PI, cos = Math.cos, sin = Math.sin, RAD = PI / 180;
  const P2 = (p) => n(p[0]) + ' ' + n(p[1]);
  const CMD = /([MLCQAZ])([^MLCQAZ]*)/g;
  const nums = (s) => s.trim().split(/[\s,]+/).map(Number);

  /* ---------- Geometria ---------- */
  /* specchia un tracciato locale rispetto all'asse verticale (x → -x) */
  const mx = (str) => str.replace(CMD, (m, cmd, args) => {
    if (cmd === 'Z') return 'Z';
    const v = nums(args);
    if (cmd === 'A') for (let i = 0; i + 6 < v.length; i += 7) { v[i + 2] = -v[i + 2]; v[i + 4] = 1 - v[i + 4]; v[i + 5] = -v[i + 5]; }
    else for (let i = 0; i < v.length; i += 2) v[i] = -v[i];
    return cmd + v.join(' ');
  });
  /* curva morbida che passa per i punti (Catmull-Rom → Bézier); continua dal primo punto */
  function cr(p) {
    let d = '';
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
    }
    return d;
  }
  /* campioni lungo una spina: 'M x y C… Q… L…' (assoluti) oppure elenco di punti → [{p, t, u}] */
  function samples(sp, per) {
    let pts = [];
    if (typeof sp === 'string') {
      let m, cur = null;
      const re = /([MLCQ])([^MLCQ]*)/g;
      while ((m = re.exec(sp))) {
        const v = nums(m[2]);
        if (m[1] === 'M') { cur = [v[0], v[1]]; pts.push(cur); }
        else if (m[1] === 'L') for (let i = 0; i + 1 < v.length; i += 2) {
          const e = [v[i], v[i + 1]];
          for (let j = 1; j <= per; j++) pts.push([cur[0] + (e[0] - cur[0]) * j / per, cur[1] + (e[1] - cur[1]) * j / per]);
          cur = e;
        } else if (m[1] === 'C') for (let i = 0; i + 5 < v.length; i += 6) {
          const a = cur, b = [v[i], v[i + 1]], c = [v[i + 2], v[i + 3]], e = [v[i + 4], v[i + 5]];
          for (let j = 1; j <= per; j++) { const t = j / per, s = 1 - t; pts.push([s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * e[0], s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * e[1]]); }
          cur = e;
        } else for (let i = 0; i + 3 < v.length; i += 4) {
          const a = cur, b = [v[i], v[i + 1]], e = [v[i + 2], v[i + 3]];
          for (let j = 1; j <= per; j++) { const t = j / per, s = 1 - t; pts.push([s * s * a[0] + 2 * s * t * b[0] + t * t * e[0], s * s * a[1] + 2 * s * t * b[1] + t * t * e[1]]); }
          cur = e;
        }
      }
    } else pts = sp;
    const out = [], m = pts.length - 1;
    let len = 0;
    const cum = [0];
    for (let i = 1; i <= m; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(len); }
    for (let i = 0; i <= m; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      out.push({ p: pts[i], t: [(b[0] - a[0]) / h, (b[1] - a[1]) / h], u: cum[i] / (len || 1) });
    }
    return out;
  }
  /* lama: forma chiusa lungo una spina, con mezza larghezza wf(u). Serve per steli, foglie, petali, nastri.
     o.tip / o.base: 'point' (predefinito se la larghezza è zero), 'round', 'flat' */
  function blade(sp, wf, o) {
    o = o || {};
    const S = samples(sp, o.per || 8), Lp = [], Rp = [];
    for (const q of S) { const w = wf(q.u); Lp.push([q.p[0] + q.t[1] * w, q.p[1] - q.t[0] * w]); Rp.push([q.p[0] - q.t[1] * w, q.p[1] + q.t[0] * w]); }
    const w0 = wf(0), w1 = wf(1), back = Rp.slice().reverse();
    let d = 'M' + P2(Lp[0]);
    if (w1 < 0.3 && o.tip === 'round') d += cr(Lp.concat(back.slice(1)));
    else {
      d += cr(Lp);
      if (w1 >= 0.3) d += o.tip === 'round' ? `A${n(w1)} ${n(w1)} 0 0 1 ${P2(back[0])}` : 'L' + P2(back[0]);
      d += cr(back);
    }
    if (w0 >= 0.3 && o.base === 'round') d += `A${n(w0)} ${n(w0)} 0 0 1 ${P2(Lp[0])}`;
    return d + 'Z';
  }
  /* nervatura: tratto lungo la spina fra u = a e u = b */
  function vein(sp, a, b, per) {
    const S = samples(sp, per || 8).filter((q) => q.u >= (a || 0.12) - 1e-6 && q.u <= (b || 0.84) + 1e-6).map((q) => q.p);
    return 'M' + P2(S[0]) + cr(S);
  }
  /* profili di larghezza (larghezza intera W) */
  const taper = (a, b) => (u) => (a + (b - a) * u) / 2;
  const leafW = (W, pk) => { const e = Math.log(0.5) / Math.log(pk || 0.42); return (u) => (W / 2) * Math.pow(Math.max(0, sin(PI * Math.pow(u, e))), 0.9); };
  const petalW = (W, base, pk) => (u) => {
    pk = pk || 0.62;
    if (u < pk) { const k = u / pk; return (base + (W - base) * k * k * (3 - 2 * k)) / 2; }
    const k = (u - pk) / (1 - pk);
    return (W / 2) * Math.sqrt(Math.max(0, 1 - k * k));
  };
  /* colpo di frusta: curva la cui curvatura cresce (o cambia segno) lungo il percorso.
     dir = direzione di partenza in gradi (0 = destra, -90 = su), k0/k1 = gradi di curva per unità all'inizio e alla fine */
  function whip(x, y, dir, L, k0, k1, steps) {
    steps = steps || Math.max(10, Math.round(L / 22));
    const pts = [[x, y]], h = L / steps;
    let th = dir;
    for (let i = 0; i < steps; i++) {
      const kk = k0 + (k1 - k0) * ((i + 0.5) / steps), mid = (th + kk * h / 2) * RAD;
      x += cos(mid) * h; y += sin(mid) * h; th += kk * h;
      pts.push([x, y]);
    }
    return { pts, end: [x, y], dir: th };
  }
  const spiral = (cx, cy, r0, r1, a0, a1, steps) => {
    const p = [];
    for (let i = 0; i <= steps; i++) { const u = i / steps, a = (a0 + (a1 - a0) * u) * RAD, r = r0 + (r1 - r0) * u; p.push([cx + cos(a) * r, cy + sin(a) * r]); }
    return p;
  };

  /* penna locale: sposta, scala, ruota (gradi, senso orario) e specchia */
  function K(x, y, s, rot, flip) {
    s = s || 1; rot = rot || 0;
    const c = cos(rot * RAD), sn = sin(rot * RAD), f = flip ? -1 : 1;
    const pt = (u, v) => [x + (f * u * c - v * sn) * s, y + (f * u * sn + v * c) * s];
    const d = (str) => str.replace(CMD, (m, cmd, args) => {
      if (cmd === 'Z') return 'Z';
      const v = nums(args), out = [];
      if (cmd === 'A') for (let i = 0; i + 6 < v.length; i += 7) { const q = pt(v[i + 5], v[i + 6]); out.push(n(v[i] * s), n(v[i + 1] * s), n(f * v[i + 2] + rot), v[i + 3], flip ? 1 - v[i + 4] : v[i + 4], n(q[0]), n(q[1])); }
      else for (let i = 0; i + 1 < v.length; i += 2) { const q = pt(v[i], v[i + 1]); out.push(n(q[0]), n(q[1])); }
      return cmd + out.join(' ');
    });
    const k = {
      x, y, s, rot, pt, d,
      path: (str, ex) => A.path(d(str), ex),
      open: (str, ex) => A.open(d(str), ex),
      pair: (str) => A.path(d(str)) + A.path(d(mx(str))),
      opair: (str) => A.open(d(str)) + A.open(d(mx(str))),
      circle: (cx, cy, r) => { const q = pt(cx, cy); return A.circle(q[0], q[1], r * s); },
      ellipse: (cx, cy, rx, ry, r2) => { const q = pt(cx, cy); return A.ellipse(q[0], q[1], rx * s, ry * s, f * (r2 || 0) + rot); },
      dot: (cx, cy, r) => { const q = pt(cx, cy); return A.dot(q[0], q[1], r * s); },
      blade: (sp, wf, o) => A.path(blade(d(sp), (u) => wf(u) * s, o)),
      bpair: (sp, wf, o) => k.blade(sp, wf, o) + k.blade(mx(sp), wf, o),
      vein: (sp, a, b) => A.open(vein(d(sp), a, b)),
      band: (sp, w, sw) => A.band(d(sp), w * s, sw),
      sub: (u, v, s2, r2, fl2) => { const q = pt(u, v); return K(q[0], q[1], s * (s2 || 1), f * (r2 || 0) + rot, fl2 ? !flip : !!flip); }
    };
    return k;
  }
  const thin = (body, w) => A.thin(body, w || 3);
  const rectD = (x0, y0, x1, y1) => `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y0)}L${n(x1)} ${n(y1)}L${n(x0)} ${n(y1)}Z`;
  const circD = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 1 ${n(cx + r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 1 ${n(cx - r)} ${n(cy)}Z`;
  const ellD = (cx, cy, rx, ry) => `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 1 ${n(cx - rx)} ${n(cy)}Z`;
  /* arco: lati dritti e cima ellittica alta ry */
  const archD = (x0, top, x1, bot, ry) => `M${n(x0)} ${n(bot)}L${n(x0)} ${n(top + ry)}A${n((x1 - x0) / 2)} ${n(ry)} 0 0 1 ${n(x1)} ${n(top + ry)}L${n(x1)} ${n(bot)}Z`;

  /* ---------- Fiori (origine alla base del fiore, il fiore guarda in su) ---------- */
  function lily(k) {
    let t = thin(k.opair('M-4 -70C-8 -110 -14 -136 -22 -160') + k.open('M0 -70L0 -174'));
    t += k.dot(-22, -163, 5.5) + k.dot(22, -163, 5.5) + k.dot(0, -178, 5.5);
    t += k.bpair('M0 -6C-6 -50 -22 -98 -46 -138', leafW(36, 0.5));
    t += k.bpair('M-2 -4C-12 -50 -34 -88 -78 -108C-98 -116 -116 -106 -120 -88', leafW(42, 0.52));
    t += k.blade('M0 0L0 -134', leafW(52, 0.5)) + thin(k.open('M0 -24L0 -104'));
    t += k.path('M-14 6C-14 -12 14 -12 14 6C10 18 -10 18 -14 6Z');
    return t;
  }
  function iris(k) {
    let t = k.bpair('M-4 -20C-36 -44 -50 -96 -22 -140', leafW(40, 0.5));
    t += k.blade('M0 -20L0 -158', leafW(56, 0.5));
    t += k.bpair('M-4 -24C-40 -50 -88 -46 -106 -12C-116 8 -112 34 -100 50', petalW(52, 0, 0.62), { tip: 'round' });
    t += k.blade('M0 -28L0 66', petalW(54, 22, 0.6), { tip: 'round' }) + thin(k.open('M0 4L0 36')) + k.ellipse(0, -27, 27, 19);
    return t;
  }
  function tulip(k) {
    let t = k.bpair('M0 0C-28 -30 -34 -70 -40 -116', leafW(50, 0.4));
    t += k.blade('M0 2L0 -124', leafW(60, 0.42));
    return t + k.ellipse(0, 3, 14, 9);
  }
  function bell(k) { /* campanula: origine in alto, la campana pende */
    return k.path('M-8 0C-28 6 -34 40 -46 72C-36 70 -28 76 -23 88C-15 79 -7 81 0 92C7 81 15 79 23 88C28 76 36 70 46 72C34 40 28 6 8 0Z') +
      thin(k.open('M0 26L0 70')) + k.dot(0, 76, 5);
  }
  function poppy(k) { /* visto di fronte, raggio circa 120 */
    const pet = 'M0 0C-64 -14 -92 -66 -64 -104C-46 -124 -22 -108 0 -120C22 -108 46 -124 64 -104C92 -66 64 -14 0 0Z';
    let t = '';
    for (const a of [90, -90, 180, 0]) t += k.sub(0, 0, 1, a).path(pet);
    t += k.circle(0, 0, 30) + thin(k.open('M0 -9L0 -20M0 9L0 20M-9 0L-20 0M9 0L20 0M-6.4 -6.4L-14 -14M6.4 6.4L14 14M-6.4 6.4L-14 14M6.4 -6.4L14 -14')) + k.dot(0, 0, 4.5);
    for (let i = 0; i < 12; i++) { const q = A.pol(0, 0, 46, i * 30 + 15); t += k.dot(q[0], q[1], 4); }
    return t;
  }
  function wisteria(k, rows, r) { /* grappolo che pende dall'origine */
    rows = rows || [2, 3, 2, 3, 2, 1]; r = r || 20;
    const fl = `M0 ${-r}C${r * 1.15} ${-r} ${r * 1.15} ${r * 0.5} 0 ${r * 1.35}C${-r * 1.15} ${r * 0.5} ${-r * 1.15} ${-r} 0 ${-r}Z`;
    let t = '';
    for (let j = rows.length - 1; j >= 0; j--) for (let i = 0; i < rows[j]; i++) t += k.sub((i - (rows[j] - 1) / 2) * r * 1.5, r + j * r * 1.25).path(fl);
    return t;
  }
  function waterlily(k) { /* origine al centro della base, larga circa 250 */
    let t = '';
    for (const a of [-70, -35, 0, 35, 70]) t += k.sub(0, -4, 1, a).blade('M0 0L0 -122', leafW(48, 0.45));
    for (const a of [-52, -18, 18, 52]) t += k.sub(0, 0, 1, a).blade('M0 0L0 -94', leafW(46, 0.45));
    t += k.bpair('M0 2C-40 -2 -86 -8 -128 -30', leafW(42, 0.42));
    t += k.blade('M0 8L0 -66', leafW(50, 0.5));
    return t;
  }
  function rose(k, R) { /* rosa "di Glasgow": un cerchio di petali che si accavallano */
    const c = circD(0, 0, R);
    let b = '';
    const small = R * k.s < 70, pd = small ? 0.8 : 0.5, pr = small ? 0.6 : 0.7;
    for (let i = 0; i < 5; i++) { const q = A.pol(0, 0, R * pd, -126 + i * 72); b += k.circle(q[0], q[1], R * pr); }
    b += k.circle(0, 0, R * 0.4);
    if (R * k.s >= 70) b += thin(A.open('M' + P2(k.pt(R * 0.24, 0)) + cr(spiral(0, 0, R * 0.24, R * 0.06, 0, 400, 12).map((p) => k.pt(p[0], p[1])))));
    return k.path(c) + A.clip(k.d(c), b) + k.open(c);
  }
  /* foglia di vite: origine al picciolo, punta in su, alta circa 124 */
  function vineLeaf(k) {
    return k.path('M0 0C-14 -6 -34 6 -52 16C-48 -4 -58 -18 -76 -26C-60 -36 -54 -52 -56 -72C-40 -64 -28 -70 -20 -86C-12 -100 -4 -112 0 -126C4 -112 12 -100 20 -86C28 -70 40 -64 56 -72C54 -52 60 -36 76 -26C58 -18 48 -4 52 16C34 6 14 -6 0 0Z') +
      thin(k.open('M0 -6L0 -100M0 -22L-40 -6M0 -22L40 -6M0 -40L-50 -34M0 -40L50 -34M0 -60L-32 -62M0 -60L32 -62'));
  }
  function ginkgo(k) {
    return k.path('M0 0C-10 -30 -50 -58 -80 -66C-78 -98 -42 -122 -10 -114C-5 -106 -2 -98 0 -90C2 -98 5 -106 10 -114C42 -122 78 -98 80 -66C50 -58 10 -30 0 0Z') +
      thin(k.open('M0 -42L0 -80M-17 -46L-46 -88M17 -46L46 -88'));
  }
  function grapes(k, rows, r) { /* grappolo: origine in alto al centro */
    rows = rows || [3, 4, 3, 2, 1]; r = r || 19;
    let t = '';
    rows.forEach((c, j) => { for (let i = 0; i < c; i++) t += k.circle((i - (c - 1) / 2) * r * 1.62, r + j * r * 1.42, r); });
    return t;
  }
  /* occhio della piuma di pavone: origine al centro, punta in su */
  function eye(k) {
    return k.path('M0 46C-36 42 -48 6 -40 -22C-32 -52 -10 -68 0 -82C10 -68 32 -52 40 -22C48 6 36 42 0 46Z') +
      k.path('M0 29C-20 27 -27 6 -22 -10C-17 -28 -6 -38 0 -46C6 -38 17 -28 22 -10C27 6 20 27 0 29Z') + k.dot(0, 4, 8);
  }
  function butterfly(k, rich) { /* origine al centro del corpo, apertura circa 260 */
    const up = 'M6 -14C28 -74 82 -112 132 -100C146 -70 132 -28 100 -6C70 10 30 6 6 -2Z', lo = 'M6 -22C40 -22 86 -12 98 30C108 70 80 104 54 94C30 84 14 46 6 12Z';
    let t = k.pair(lo);
    if (rich) {
      for (const f of [0, 1]) {
        const kk = f ? k.sub(0, 0, 1, 0, true) : k;
        t += A.clip(kk.d(lo), kk.open('M8 0C40 20 68 50 84 110')) + kk.open(lo) + kk.circle(72, 44, 13) + (k.s >= 1.1 ? kk.circle(40, 62, 9) : '');
        t += kk.path(up) + A.clip(kk.d(up), kk.open('M8 -8C50 -34 100 -44 150 -46')) + kk.open(up) + kk.circle(98, -68, 13) + (k.s >= 1.1 ? kk.circle(92, -22, 9) : '');
      }
    } else {
      t += k.pair(up);
      t += k.pair('M44 -34C56 -62 86 -82 114 -80C118 -58 104 -34 82 -24C66 -18 52 -24 44 -34Z') + k.circle(62, 50, 17) + k.circle(-62, 50, 17);
    }
    t += thin(k.opair('M4 -44C10 -66 22 -80 36 -84')) + k.dot(38, -85, 5) + k.dot(-38, -85, 5);
    t += k.ellipse(0, 6, 10, 46) + k.circle(0, -44, 11);
    return t;
  }
  function dragonfly(k, rich) { /* origine al torace, testa in su */
    const w1 = 'M2 -2C60 -40 124 -58 176 -50', w2 = 'M2 2C58 12 112 22 152 44';
    let t = k.bpair(w1, petalW(rich ? 50 : 44, 12, 0.72), { tip: 'round' });
    t += k.bpair(w2, petalW(rich ? 46 : 38, 12, 0.72), { tip: 'round' });
    t += rich ? k.opair(w1) + k.opair(w2) : thin(k.opair('M30 -18C70 -40 110 -50 150 -48') + k.opair('M30 12C66 16 100 24 130 36'));
    t += k.blade('M0 14L0 200', taper(26, 14), { tip: 'round' }) + k.open('M-11 62L11 62M-10 104L10 104M-9 146L9 146');
    t += k.ellipse(0, 0, 15, 24) + k.circle(0, -32, 13) + k.dot(-6, -36, 3.4) + k.dot(6, -36, 3.4);
    return t;
  }

  /* ---------- Bordure ---------- */
  /* motivi: k = penna al centro della cella (u lungo la fascia, +v verso l'interno), len = lunghezza, bw = larghezza */
  const TILE = {
    bead: (k, len, bw) => k.circle(0, 0, Math.min(len, bw) * 0.22),
    gem: (k, len, bw) => k.path(`M${n(-len * 0.27)} 0L0 ${n(-bw * 0.26)}L${n(len * 0.27)} 0L0 ${n(bw * 0.26)}Z`),
    lens: (k, len, bw) => { const a = n(Math.min(len * 0.36, bw * 0.46)); return k.path(`M0 ${n(-bw / 2)}C${a} ${n(-bw * 0.2)} ${a} ${n(bw * 0.2)} 0 ${n(bw / 2)}C${-a} ${n(bw * 0.2)} ${-a} ${n(-bw * 0.2)} 0 ${n(-bw / 2)}Z`); },
    scale: (k, len, bw) => k.open(`M${n(-len / 2)} ${n(bw / 2)}C${n(-len / 2)} ${n(-bw * 0.36)} ${n(len / 2)} ${n(-bw * 0.36)} ${n(len / 2)} ${n(bw / 2)}`),
    zig: (k, len, bw) => k.open(`M${n(-len / 2)} ${n(bw / 2)}L0 ${n(-bw / 2)}L${n(len / 2)} ${n(bw / 2)}`),
    leaf: (k, len, bw, i) => k.sub(0, 0, 1, i % 2 ? 62 : 118).blade(`M0 ${n(bw * 0.4)}L0 ${n(-bw * 0.4)}`, leafW(bw * 0.34, 0.5), { per: 6 }),
    bud: (k, len, bw) => k.path(`M0 ${n(bw * 0.3)}C${n(-len * 0.3)} ${n(bw * 0.2)} ${n(-len * 0.24)} ${n(-bw * 0.1)} 0 ${n(-bw * 0.3)}C${n(len * 0.24)} ${n(-bw * 0.1)} ${n(len * 0.3)} ${n(bw * 0.2)} 0 ${n(bw * 0.3)}Z`),
    heart: (k, len, bw) => { const a = Math.min(len, bw) * 0.3; return k.path(`M0 ${n(a)}C${n(-a * 1.5)} ${n(-a * 0.1)} ${n(-a * 0.7)} ${n(-a * 1.1)} 0 ${n(-a * 0.4)}C${n(a * 0.7)} ${n(-a * 1.1)} ${n(a * 1.5)} ${n(-a * 0.1)} 0 ${n(a)}Z`); },
    none: () => ''
  };
  const divLine = (k, len, bw, kind) => kind === 's'
    ? k.open(`M${n(-len / 2 - bw * 0.16)} ${n(-bw / 2)}C${n(-len / 2 + bw * 0.34)} ${n(-bw * 0.16)} ${n(-len / 2 - bw * 0.34)} ${n(bw * 0.16)} ${n(-len / 2 + bw * 0.16)} ${n(bw / 2)}`)
    : k.open(`M${n(-len / 2)} ${n(-bw / 2)}L${n(-len / 2)} ${n(bw / 2)}`);
  /* fascia dritta da (x0,y0) a (x1,y1): solo i motivi e i divisori (i bordi li disegna chi la usa) */
  function run(x0, y0, x1, y1, bw, cnt, tile, o) {
    o = o || {};
    const L = Math.hypot(x1 - x0, y1 - y0), len = L / cnt, rot = Math.atan2(y1 - y0, x1 - x0) / RAD, k0 = K(x0, y0, 1, rot);
    let t = '';
    for (let i = 0; i < cnt; i++) {
      const k = k0.sub((i + 0.5) * len, 0);
      if (o.div !== false && (i > 0 || o.first)) t += divLine(k, len, bw, o.div);
      t += tile(k, len, bw, i);
    }
    return t;
  }
  /* cornice rettangolare con piastrelle; alla fine disegna il rettangolo interno (bianco) pronto per il contenuto */
  function border(x0, y0, x1, y1, bw, nx, ny, tile, o) {
    o = o || {};
    let t = A.rect(x0, y0, x1 - x0, y1 - y0);
    const h = bw / 2;
    t += run(x0 + bw, y0 + h, x1 - bw, y0 + h, bw, nx, tile, o) + run(x1 - h, y0 + bw, x1 - h, y1 - bw, bw, ny, tile, o) +
      run(x1 - bw, y1 - h, x0 + bw, y1 - h, bw, nx, tile, o) + run(x0 + h, y1 - bw, x0 + h, y0 + bw, bw, ny, tile, o);
    for (const [cx, cy] of [[x0, y0], [x1 - bw, y0], [x1 - bw, y1 - bw], [x0, y1 - bw]])
      t += A.rect(cx, cy, bw, bw) + (o.corner ? o.corner(K(cx + h, cy + h), bw) : A.circle(cx + h, cy + h, bw * 0.24));
    return t + A.rect(x0 + bw, y0 + bw, x1 - x0 - 2 * bw, y1 - y0 - 2 * bw);
  }
  /* anello di piastrelle fra i raggi r0 e r1 (da a0 ad a1 gradi; giro completo se non indicati) */
  function ringBand(cx, cy, r0, r1, cnt, tile, o) {
    o = o || {};
    const a0 = o.a0 == null ? -90 : o.a0, full = o.a1 == null, a1 = full ? a0 + 360 : o.a1, rm = (r0 + r1) / 2, bw = r1 - r0, step = (a1 - a0) / cnt, len = rm * step * RAD;
    let t = '';
    for (let i = 0; i < cnt; i++) {
      const a = a0 + (i + 0.5) * step, q = A.pol(cx, cy, rm, a), k = K(q[0], q[1], 1, a + 90);
      if (o.div !== false && (i > 0 || full || o.first)) { const b = a0 + i * step; t += A.open(`M${P2(A.pol(cx, cy, r0, b))}L${P2(A.pol(cx, cy, r1, b))}`); }
      t += tile(k, len, bw, i);
    }
    return t;
  }
  /* i quattro angoli di un rettangolo, in simmetria a specchio: fn(k) disegna l'angolo in alto a sinistra (u a destra, v in giù) */
  const corners4 = (x0, y0, x1, y1, fn) => fn(K(x0, y0, 1, 0, false)) + fn(K(x1, y0, 1, 0, true)) + fn(K(x0, y1, 1, 180, true)) + fn(K(x1, y1, 1, 180, false));
  /* le due metà a specchio attorno all'asse x = cx */
  const both = (fn, cx) => fn(K(cx == null ? 500 : cx, 0, 1, 0, false), false) + fn(K(cx == null ? 500 : cx, 0, 1, 0, true), true);

  /* ---------- Impaginazione ---------- */
  const FA = 26, FB = 974, FW = FB - FA;
  const stem = (sp, w0, w1, o) => A.path(blade(sp, taper(w0, w1 == null ? w0 : w1), o));
  /* spicchio di ventaglio con la cima tonda, centrato sulla direzione a (gradi dalla verticale), semiapertura half:
     gli spicchi vicini hanno il bordo in comune, quindi non lasciano fessure */
  function fanD(cx, cy, a, half, L, r0, e) {
    e = e || 0.84;
    const p = (r, d) => P2([cx + sin((a + d) * RAD) * r, cy - cos((a + d) * RAD) * r]), rc = L * (1 - 0.25 * e * cos(half * RAD)) / (0.75 * cos(half * 0.6 * RAD));
    return (r0 ? `M${p(r0, -half)}` : `M${n(cx)} ${n(cy)}`) + `L${p(L * e, -half)}C${p(rc, -half * 0.6)} ${p(rc, half * 0.6)} ${p(L * e, half)}` + (r0 ? `L${p(r0, half)}Z` : 'Z');
  }
  /* fiore a spicchi (petali con il bordo in comune) e bottone al centro */
  function rosette(cx, cy, R, np, rot, e, c0) {
    let t = '';
    for (let i = 0; i < np; i++) t += A.path(fanD(cx, cy, (rot || 0) + i * 360 / np, 180 / np, R, 0, e || 0.62));
    return t + A.circle(cx, cy, R * (c0 || 0.26));
  }
  const leafB = (sp, W, pk, o) => A.path(blade(sp, leafW(W, pk), o)) + thin(A.open(vein(sp, 0.12, 0.8)));
  const halo = (cx, cy, r, w) => A.circle(cx, cy, r) + A.circle(cx, cy, r - (w || 34));
  /* cornice semplice (due rettangoli) con il contenuto ritagliato dentro */
  function plain(bw, body) {
    const d = rectD(FA + bw, FA + bw, FB - bw, FB - bw);
    return A.rect(FA, FA, FW, FW) + A.path(d) + A.clip(d, body) + A.open(d);
  }
  /* cornice con piastrelle */
  function tiled(bw, cnt, tile, o, body) {
    const d = rectD(FA + bw, FA + bw, FB - bw, FB - bw);
    return border(FA, FA, FB, FB, bw, cnt, cnt, tile, o) + A.clip(d, body) + A.open(d);
  }
  /* arco a tutto sesto con fascia (eventualmente a piastrelle): restituisce { t, d } con d = sagoma interna */
  function arch(cx, top, r1, bw, bot, ns, na, tile, o) {
    const cy = top + r1, r0 = r1 - bw, rm = r1 - bw / 2;
    const dd = (r) => `M${n(cx - r)} ${n(bot)}L${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(cy)}L${n(cx + r)} ${n(bot)}Z`;
    let t = A.path(dd(r1));
    if (tile) {
      t += run(cx - rm, bot, cx - rm, cy, bw, ns, tile, o) + ringBand(cx, cy, r0, r1, na, tile, Object.assign({ a0: 180, a1: 360, first: true }, o)) +
        run(cx + rm, cy, cx + rm, bot, bw, ns, tile, Object.assign({ first: true }, o));
    }
    return { t: t + A.path(dd(r0)), d: dd(r0) };
  }
  /* stella a quattro punte con i lati incavati */
  const spark = (k, R, a) => { a = a == null ? R * 0.2 : a; return k.path(`M0 ${-R}Q${a} ${-a} ${R} 0Q${a} ${a} 0 ${R}Q${-a} ${a} ${-R} 0Q${-a} ${-a} 0 ${-R}Z`); };
  const crescent = (k) => k.path('M63.5 -77.2A100 100 0 1 0 63.5 77.2A82 82 0 1 1 63.5 -77.2Z');
  /* piuma di pavone lungo una spina di punti */
  function feather(pts, W, es) {
    const S = samples(pts, 1), wf = petalW(W, 8, 0.8);
    let t = A.path(blade(pts, wf, { tip: 'round' })) + A.open(vein(pts, 0.03, 0.8)), bar = '', ei = 0;
    for (let i = 2; i < S.length; i++) {
      const q = S[i];
      if (q.u <= 0.8) ei = i;
      if (q.u > 0.62 || i % 2) continue;
      const w = wf(q.u) * 0.7;
      if (w < 13) continue;
      for (const sd of [-1, 1]) {
        const nx = q.t[1] * sd, ny = -q.t[0] * sd;
        bar += `M${P2([q.p[0] + nx * 5, q.p[1] + ny * 5])}Q${P2([q.p[0] + nx * w * 0.5 + q.t[0] * w * 0.2, q.p[1] + ny * w * 0.5 + q.t[1] * w * 0.2])} ${P2([q.p[0] + nx * w + q.t[0] * w * 0.8, q.p[1] + ny * w + q.t[1] * w * 0.8])}`;
      }
    }
    const e = S[ei];
    return t + thin(A.open(bar)) + eye(K(e.p[0], e.p[1], es, Math.atan2(e.t[1], e.t[0]) / RAD + 90));
  }
  function chalice(k) { /* origine al nodo */
    return k.path('M-84 150L84 150L84 174L-84 174Z') + k.path('M-72 150C-72 120 -22 110 -15 60L-15 24L15 24L15 60C22 110 72 120 72 150Z') +
      k.circle(0, 8, 27) + k.path('M-96 -170C-96 -80 -56 -20 0 -20C56 -20 96 -80 96 -170Z') + k.open('M-90 -118C-40 -98 40 -98 90 -118') +
      k.ellipse(0, -170, 96, 20);
  }
  const crossD = (len, beam) => { const b = beam / 2; return `M${-b} ${-len}L${b} ${-len}L${b} ${-b}L${len} ${-b}L${len} ${b}L${b} ${b}L${b} ${len}L${-b} ${len}L${-b} ${b}L${-len} ${b}L${-len} ${-b}L${-b} ${-b}Z`; };

  /* ---------- Disegni ---------- */
  const D = [];

  D.push({ id: 'artnouveau-gigli', title: 'Pannello con gigli', level: 2, ref: 'Matteo 6,28',
    text: 'Guardate i gigli del campo: non lavorano e non filano, eppure sono vestiti a festa.',
    make() {
      let b = halo(500, 340, 268, 38);
      b += both((k) => leafB(k.d('M-70 880C-100 800 -200 756 -310 790'), 50, 0.45) + k.blade('M-6 656C-40 636 -74 596 -84 540', leafW(38, 0.45)) +
        k.blade('M-24 880C-32 724 -124 660 -204 578', taper(20, 13)) + lily(k.sub(-206, 580, 1.15, -45)));
      b += stem('M500 880L500 430', 22, 15) + lily(K(500, 434, 1.5));
      b += A.rect(40, 866, 920, 100) + run(60, 903, 940, 903, 74, 8, TILE.lens, { div: false });
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-iris-arco', title: 'Iris nell’arco', level: 2,
    make() {
      let t = A.rect(FA, FA, FW, FW);
      t += corners4(FA, FA, FB, FB, (k) => (k.rot ? '' : rose(k.sub(84, 84), 56) + k.blade('M146 70C180 54 216 48 250 52', leafW(30, 0.45)) + k.blade('M70 146C54 180 48 216 52 250', leafW(30, 0.45))));
      const ar = arch(500, 58, 432, 44, 940);
      let b = A.circle(500, 430, 262);
      b += both((k) => leafB(k.d('M-330 850C-340 760 -356 690 -384 630'), 44, 0.36) + leafB(k.d('M-140 850C-150 740 -150 640 -120 540'), 46, 0.36) +
        k.blade('M-236 850C-240 760 -246 690 -250 620', taper(18, 13)) + iris(k.sub(-250, 640, 1.1, -10)));
      b += stem('M500 850L500 430', 22, 15) + iris(K(500, 420, 1.75));
      b += A.waves(828, 16, 150, 1010) + A.waves(888, 16, 150, 1010, 75);
      return A.svg(t + ar.t + A.clip(ar.d, b) + A.open(ar.d), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-tulipano', title: 'Il tulipano', level: 1,
    make() {
      let t = A.rect(FA, FA, FW, FW) + A.circle(104, 104, 36) + A.circle(896, 104, 36);
      const ar = arch(500, 62, 438, 42, 940);
      const sp = 'M0 850C-60 780 -150 664 -176 500';
      let b = A.circle(500, 420, 246);
      b += both((k) => k.blade(sp, leafW(88, 0.42)) + thin(k.vein(sp, 0.2, 0.8)));
      b += stem('M500 850L500 470', 26, 22) + tulip(K(500, 478, 2.3));
      b += A.path('M40 812C300 762 700 762 960 812L960 980L40 980Z');
      return A.svg(t + ar.t + A.clip(ar.d, b) + A.open(ar.d), { sw: 5.5 });
    } });

  D.push({ id: 'artnouveau-farfalla', title: 'La farfalla', level: 1,
    make() {
      let b = halo(500, 500, 418, 40);
      b += corners4(60, 60, 940, 940, (k) => k.circle(64, 64, 30));
      b += butterfly(K(500, 520, 2.75), true);
      return A.svg(plain(34, b), { sw: 5.5 });
    } });

  D.push({ id: 'artnouveau-ninfea', title: 'La ninfea', level: 1,
    make() {
      let t = A.rect(FA, FA, FW, FW) + A.circle(500, 500, 446) + A.circle(500, 500, 404);
      let b = A.circle(500, 400, 218);
      b += A.waves(640, 18, 220, 1010) + A.waves(752, 16, 220, 1010, 110) + A.waves(836, 18, 220, 1010);
      b += A.ellipse(500, 660, 300, 54) + thin(A.open('M500 660L250 644M500 660L750 644M500 660L330 694M500 660L670 694'));
      b += waterlily(K(500, 640, 2));
      return A.svg(t + A.clip(circD(500, 500, 404), b) + A.open(circD(500, 500, 404)), { sw: 5.5 });
    } });

  D.push({ id: 'artnouveau-giglio-stella', title: 'Giglio e stella', level: 1, ref: 'Matteo 2,10',
    text: 'Una stella nel cielo e un giglio sulla terra: tutto il creato fa festa.',
    make() {
      let b = halo(500, 262, 226, 30) + A.star(500, 262, 176, 74, 8, 0);
      b += both((k) => leafB(k.d('M-10 900C-70 850 -190 800 -300 690'), 64, 0.5));
      b += stem('M500 900L500 640', 22, 16) + lily(K(500, 646, 1.85));
      b += A.path('M40 880C300 840 700 840 960 880L960 980L40 980Z');
      return A.svg(plain(34, b), { sw: 5.5 });
    } });

  D.push({ id: 'artnouveau-luna-stelle', title: 'Luna e stelle', level: 1, ref: 'Salmo 8,4',
    text: 'Guardo il cielo, la luna e le stelle che tu hai fissato.',
    make() {
      let t = A.rect(FA, FA, FW, FW) + corners4(FA, FA, FB, FB, (k) => spark(k.sub(80, 80), 42));
      t += A.circle(500, 500, 446) + A.circle(500, 500, 404);
      let b = crescent(K(450, 450, 2.8));
      b += spark(K(600, 440), 78) + spark(K(770, 330), 40) + spark(K(740, 560), 46) + spark(K(726, 214), 34) + spark(K(840, 450), 30);
      b += A.waves(760, 30, 240, 1010) + A.waves(836, 30, 240, 1010, 120);
      return A.svg(t + A.clip(circD(500, 500, 404), b) + A.open(circD(500, 500, 404)), { sw: 5.5 });
    } });

  D.push({ id: 'artnouveau-rosa', title: 'La rosa', level: 1,
    make() {
      let b = A.open('M146 40L146 960M854 40L854 960');
      for (const y of [150, 480, 810]) b += A.rect(82, y, 40, 40) + A.rect(878, y, 40, 40);
      b += both((k) => k.blade('M0 930C-70 900 -196 836 -232 700', taper(16, 11)) + rose(k.sub(-236, 640), 86) + leafB(k.d('M-8 800C-56 772 -108 724 -122 660'), 54, 0.45));
      b += stem('M500 950L500 560', 22, 18) + rose(K(500, 400), 222);
      return A.svg(plain(30, b), { sw: 5.5 });
    } });

  D.push({ id: 'artnouveau-piuma', title: 'Piume di pavone', level: 2,
    make() {
      let b = A.circle(560, 400, 310) + ringBand(560, 400, 250, 310, 18, TILE.gem) + A.circle(560, 400, 250);
      const f = [whip(330, 960, -104, 800, 0.0, 0.1), whip(420, 960, -92, 700, 0.02, 0.16), whip(520, 960, -78, 560, 0.04, 0.3)];
      b += feather(f[0].pts, 156, 1.25) + feather(f[2].pts, 130, 1.0) + feather(f[1].pts, 146, 1.15);
      b += A.rect(40, 880, 920, 100) + run(60, 910, 940, 910, 60, 11, TILE.bead);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-calice', title: 'Il calice tra i gigli', level: 2, ref: 'Luca 22,20',
    text: 'Il calice della nuova alleanza: Gesù dona tutto se stesso.',
    make() {
      const hx = 500, hy = 214;
      let b = A.circle(hx, hy, 300) + A.clip(circD(hx, hy, 300), A.rays(hx, hy, 16, 11.25)) + A.open(circD(hx, hy, 300));
      b += both((k) => leafB(k.d('M-190 840C-170 760 -150 700 -110 650'), 40, 0.4) + leafB(k.d('M-260 840C-290 770 -340 720 -400 700'), 44, 0.45) +
        k.blade('M-226 840C-232 730 -248 650 -272 580', taper(18, 12)) + lily(k.sub(-274, 586, 1.05, -20)));
      b += A.circle(hx, hy, 92) + A.path(K(hx, hy).d(crossD(46, 24)));
      b += chalice(K(500, 560, 1.5));
      b += A.rect(40, 820, 920, 160) + A.open('M40 860L960 860') + run(60, 900, 940, 900, 80, 7, TILE.lens, { div: false });
      return A.svg(plain(34, b), { sw: 5 });
    } });

  /* ---------- Altri mattoncini ---------- */
  /* penna lungo una curva di punti: -v guarda nel verso di marcia, +u è il lato destro */
  const along = (pts, u) => { const S = samples(pts, 1); let q = S[0]; for (const s of S) if (s.u <= u + 1e-6) q = s; return K(q.p[0], q.p[1], 1, Math.atan2(q.t[1], q.t[0]) / RAD + 90); };
  /* fogliolina con nervatura che parte dalla penna (in su), lunga L e larga W; bend la incurva */
  const sprig = (k, L, W, bend) => { const c = n((bend || 0) * L), sp = `M0 0C${c} ${n(-L * 0.33)} ${c} ${n(-L * 0.67)} 0 ${n(-L)}`; return k.blade(sp, leafW(W, 0.45)) + thin(k.vein(sp, 0.15, 0.78)); };
  /* colpo di frusta nelle coordinate di una penna (così si specchia da solo) */
  const kwhip = (k, u, v, dir, L, k0, k1) => { const w = whip(u, v, dir, L, k0, k1); return { pts: w.pts.map((p) => k.pt(p[0], p[1])), endK: k.sub(w.end[0], w.end[1], 1, w.dir + 90) }; };
  const tendril = (pts, w0, w1) => A.path(blade(pts, taper(w0, w1 == null ? w0 * 0.5 : w1), { tip: 'round' }));
  function swan(k) { /* guarda a destra; origine al centro, sul pelo dell'acqua */
    const wing = 'M-140 -38C-124 -104 -52 -130 14 -112C38 -104 54 -90 58 -72C24 -46 -40 -24 -140 -38Z';
    let t = k.blade('M60 -34C104 -56 122 -104 100 -146C84 -176 92 -204 122 -208', taper(40, 26));
    t += k.path('M146 -220L190 -202L150 -194Z') + k.ellipse(132, -210, 28, 19, 8) + k.dot(140, -214, 4.5);
    t += k.path('M-150 0C-166 -14 -176 -34 -190 -58C-150 -64 -128 -96 -70 -106C-10 -114 50 -92 84 -50C98 -30 96 -8 84 0Z');
    t += k.path(wing) + A.clip(k.d(wing), k.open('M70 -94C10 -110 -50 -102 -126 -88M70 -72C10 -82 -60 -66 -136 -54')) + k.open(wing);
    return t;
  }
  function doveDown(k) { /* colomba che scende: origine al centro del corpo, testa in giù */
    const wing = 'M14 -30C70 -98 160 -138 262 -132C246 -110 238 -94 216 -84C224 -66 208 -50 184 -48C188 -32 170 -20 146 -20C146 -6 126 4 102 2C94 16 60 24 20 16Z';
    let t = '';
    for (const a of [-36, -18, 0, 18, 36]) { const q = k.pt(0, -10); t += A.path(fanD(q[0], q[1], a + k.rot, 9, 172 * k.s)); }
    for (const f of [false, true]) {
      const w = k.sub(0, 0, 1, 0, f);
      t += w.path(wing) + A.clip(w.d(wing), w.open('M216 -84L146 -102M184 -48L124 -84M146 -20L92 -62M102 2L56 -44') +
        w.path('M0 -90L196 -210L186 -144C156 -96 112 -60 62 -40C46 -30 34 -14 26 12L0 24Z')) + w.open(wing);
    }
    t += k.path('M0 -66C-42 -52 -50 20 -30 68C-18 92 18 92 30 68C50 20 42 -52 0 -66Z');
    t += k.path('M-12 118L0 150L12 118Z') + k.circle(0, 98, 29) + k.dot(-11, 100, 4.5) + k.dot(11, 100, 4.5);
    return t;
  }
  const cattail = (x, y0, h, lean) => {
    const tx = x + lean, ty = y0 - h, f = 0.8;
    return A.band(`M${x} ${y0}L${n(tx)} ${n(ty)}`, 9, 4.5) + A.ellipse(x + lean * f, y0 - h * f, 18, 62, Math.atan2(lean, h) / RAD);
  };
  const cypress = (x, y, h, w) => A.rect(x - 9, y - 30, 18, 60) +
    A.path(`M${x} ${y}C${n(x - w * 0.75)} ${n(y - h * 0.2)} ${n(x - w * 0.5)} ${n(y - h * 0.7)} ${x} ${n(y - h)}C${n(x + w * 0.5)} ${n(y - h * 0.7)} ${n(x + w * 0.75)} ${n(y - h * 0.2)} ${x} ${y}Z`) +
    thin(A.open(`M${x} ${n(y - h * 0.12)}C${n(x - w * 0.2)} ${n(y - h * 0.4)} ${n(x + w * 0.16)} ${n(y - h * 0.6)} ${x} ${n(y - h * 0.86)}`));

  D.push({ id: 'artnouveau-pavone', title: 'Il pavone', level: 3,
    make() {
      const cx = 500, cy = 690, c2 = (a) => cos(a * RAD) * cos(a * RAD);
      const arcs = A.circle(cx, cy, 150, 'fill="none"') + A.circle(cx, cy, 226, 'fill="none"');
      const fth = (a) => {
        const k = K(cx, cy, 1, a), L = 395 + 165 * c2(a), es = Math.min(1.1, (2 * 0.7 * L * Math.tan(10 * RAD) - 34) / 80);
        const d = fanD(cx, cy, a, 10, L);
        return A.path(d) + A.clip(d, arcs) + A.open(d) + k.open(`M0 -40L0 ${n(-L * 0.7)}`) + eye(k.sub(0, -L * 0.7, es));
      };
      let b = '';
      for (const a of [80, -80, 60, -60, 40, -40, 20, -20, 0]) b += fth(a);
      const body = K(cx, cy).d('M0 170C-76 170 -98 84 -76 6C-60 -52 -32 -100 -28 -160L28 -160C32 -100 60 -52 76 6C98 84 76 170 0 170Z');
      let sc = '';
      for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) { const x = cx + i * 76 + (j % 2 ? 0 : 38), y = cy - 96 + j * 54; sc += A.open(`M${x - 38} ${y}A38 38 0 0 0 ${x + 38} ${y}`); }
      b += A.path(body) + A.clip(body, sc) + A.open(body);
      const h = K(cx, cy - 196);
      b += thin(h.open('M-28 -26L-54 -84M-14 -34L-28 -96M0 -36L0 -102M14 -34L28 -96M28 -26L54 -84'));
      for (const [x, y] of [[-54, -84], [-28, -96], [0, -102], [28, -96], [54, -84]]) b += h.dot(x, y, 7);
      b += h.path('M-34 -12L-78 6L-34 14Z') + h.ellipse(0, 0, 42, 38) + h.dot(-14, -8, 5.5);
      b += A.rect(40, 850, 920, 130) + run(82, 884, 918, 884, 68, 9, TILE.lens, { div: false });
      return A.svg(tiled(56, 9, TILE.bead, null, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-libellule', title: 'Libellule sullo stagno', level: 3,
    make() {
      let b = halo(500, 360, 240, 34);
      b += cattail(130, 760, 380, -14) + cattail(200, 760, 300, 36) + cattail(872, 760, 400, 12) + cattail(800, 760, 310, -44);
      b += leafB('M164 760C150 640 190 540 262 470', 32, 0.35) + leafB('M840 760C846 690 812 630 756 596', 32, 0.35);
      b += dragonfly(K(340, 290, 1.3, -35), true) + dragonfly(K(690, 330, 1.2, 20), true);
      b += A.waves(716, 14, 170, 1010) + A.waves(790, 14, 170, 1010, 85) + A.waves(862, 14, 170, 1010);
      b += A.ellipse(310, 770, 120, 26) + waterlily(K(310, 764, 0.7));
      b += A.ellipse(700, 850, 150, 30) + waterlily(K(700, 842, 0.9));
      b += A.ellipse(540, 742, 70, 16) + A.ellipse(180, 870, 80, 18);
      return A.svg(tiled(56, 9, TILE.scale, null, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-cigni', title: 'Cigni e ninfee', level: 3,
    make() {
      let t = A.rect(FA, FA, FW, FW) + corners4(FA, FA, FB, FB, (k) => (k.rot ? '' : spark(k.sub(74, 74), 40)));
      const ar = arch(500, 56, 440, 54, 944, 4, 14, TILE.bead);
      let b = halo(500, 470, 168, 30);
      for (const [x, y, r] of [[236, 150, 17], [764, 150, 17], [368, 104, 16], [632, 104, 16], [500, 88, 15]]) b += wisteria(K(x, y), [2, 3, 2, 3, 2, 3, 2, 1], r);
      b += both((k) => swan(k.sub(-210, 678, 0.98)));
      b += A.waves(668, 10, 120, 1010) + A.waves(742, 14, 180, 1010, 60) + A.waves(812, 14, 180, 1010) + A.waves(880, 14, 180, 1010, 90);
      b += A.ellipse(500, 852, 170, 32) + waterlily(K(500, 842, 0.95));
      b += A.ellipse(226, 790, 90, 18) + A.ellipse(774, 790, 90, 18);
      return A.svg(t + ar.t + A.clip(ar.d, b) + A.open(ar.d), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-colomba', title: 'La colomba nel cerchio fiorito', level: 3, ref: 'Matteo 3,16',
    text: 'Lo Spirito di Dio scende come una colomba, leggero e pieno di pace.',
    make() {
      const c = 500;
      let b = corners4(60, 60, 940, 940, (k) => ginkgo(k.sub(34, 34, 0.9, 135)));
      b += A.circle(c, c, 418);
      b += ringBand(c, c, 300, 418, 16, (k, len, bw, i) => (i % 2 ? rose(k, 42) : sprig(k.sub(-52, 0, 1, 90), 104, 40, 0)), { div: false });
      b += A.circle(c, c, 300) + ringBand(c, c, 254, 300, 24, TILE.bead) + A.circle(c, c, 254);
      b += A.clip(circD(c, c, 254), A.rays(c, c, 16, 11.25)) + A.open(circD(c, c, 254));
      b += doveDown(K(c, c - 24, 0.88));
      return A.svg(plain(34, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-croce-vite', title: 'La croce e la vite', level: 3, ref: 'Giovanni 15,5',
    text: 'Io sono la vite, voi i tralci: chi rimane in me porta molto frutto.',
    make() {
      const cross = (g) => `M${440 + g} ${110 + g}L${560 - g} ${110 + g}L${560 - g} ${290 + g}L${790 - g} ${290 + g}L${790 - g} ${410 - g}L${560 - g} ${410 - g}L${560 - g} 980L${440 + g} 980L${440 + g} ${410 - g}L${210 + g} ${410 - g}L${210 + g} ${290 + g}L${440 + g} ${290 + g}Z`;
      let b = halo(500, 350, 156, 34);
      b += both((k) => {
        const td = kwhip(k, -232, 446, -110, 150, 0.5, 3.4), t2 = kwhip(k, -236, 170, 200, 130, 0.6, 3.6);
        return tendril(td.pts, 10, 6) + tendril(t2.pts, 10, 6) +
          k.blade('M-150 870C-270 800 -340 700 -252 600C-200 540 -180 500 -232 440', taper(20, 11)) +
          k.blade('M-50 196C-120 176 -170 150 -240 172', taper(15, 10)) +
          vineLeaf(k.sub(-306, 742, 0.82, -78)) + vineLeaf(k.sub(-202, 590, 0.78, 66)) + vineLeaf(k.sub(-150, 160, 0.78, -20)) + vineLeaf(k.sub(-300, 250, 0.7, -150)) +
          grapes(k.sub(-140, 664), [3, 4, 3, 2, 1], 16) + grapes(k.sub(-346, 470), [3, 3, 2, 1], 15);
      });
      b += A.path(cross(0)) + A.path(cross(26));
      b += A.rect(40, 850, 920, 130) + run(82, 884, 918, 884, 68, 11, TILE.zig, { div: false });
      return A.svg(tiled(56, 8, TILE.lens, { div: false }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-agnello', title: 'L’agnello nel medaglione', level: 2, ref: 'Giovanni 1,29',
    text: 'Ecco l’agnello di Dio, che porta via il peccato del mondo.',
    make() {
      const c = 500, cd = circD(c, c, 372);
      let t = A.rect(FA, FA, FW, FW) + corners4(FA, FA, FB, FB, (k) => spark(k.sub(88, 88), 44));
      t += A.circle(c, c, 440) + ringBand(c, c, 372, 440, 16, TILE.lens, { div: false }) + A.circle(c, c, 372);
      let b = A.rays(500, 440, 10, 0);
      b += A.band('M560 760L414 250', 12, 5) + A.cross(404, 150, 76, 116, 76, 22);
      b += A.path('M420 270L590 256C578 286 580 312 598 340L444 350Z') + A.open('M432 310L588 298');
      b += A.circle(620, 532, 82);
      b += A.path('M60 734C300 690 700 690 940 734L940 960L60 960Z');
      b += A.sheep(470, 736, 2.5, false);
      b += A.flower(372, 790, 27, 0) + A.flower(640, 794, 27, 0);
      return A.svg(t + A.clip(cd, b) + A.open(cd), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-angelo', title: 'L’angelo', level: 3, ref: 'Salmo 91,11',
    text: 'Egli darà ordine ai suoi angeli di custodirti in tutti i tuoi passi.',
    make() {
      let t = A.rect(FA, FA, FW, FW) + corners4(FA, FA, FB, FB, (k) => (k.rot ? '' : spark(k.sub(74, 74), 40)));
      const ar = arch(500, 56, 440, 54, 944, 4, 16, TILE.gem);
      const arm = 'M36 366C50 290 86 222 132 206C174 194 204 220 214 264';
      const wing = arm + 'C256 380 306 560 320 706C304 680 290 642 284 600C282 622 276 642 268 654C256 632 244 596 238 560C236 582 230 598 222 606C210 586 200 552 196 520C194 540 188 556 180 562C170 544 160 512 156 484C154 500 148 516 140 522C128 502 116 474 110 450L40 420Z';
      let b = both((k) => k.path(wing) + A.clip(k.d(wing), k.open('M284 600C262 480 232 360 196 250M238 560C222 450 200 340 168 236M196 520C184 420 164 320 136 230M156 484C148 400 132 320 104 250M110 450C106 390 96 330 76 290')) +
        k.open(wing) + k.blade(arm, taper(64, 44), { tip: 'round' }));
      b += halo(500, 246, 116, 28);
      b += A.path('M432 240C424 320 420 380 430 410L570 410C580 380 576 320 568 240Z');
      b += A.path('M484 280L516 280L520 340L480 340Z');
      const robe = 'M450 336C436 420 390 700 350 890L650 890C610 700 564 420 550 336C530 322 470 322 450 336Z';
      b += A.path(robe) + A.clip(robe, A.path('M420 464C470 478 530 478 580 464L584 496C530 512 470 512 416 496Z') +
        A.open('M470 506C462 640 440 780 420 900M530 506C538 640 560 780 580 900M500 510L500 900M340 770C440 790 560 790 660 770M340 826C440 846 560 846 660 826') +
        A.circle(408, 810, 15) + A.circle(470, 816, 15) + A.circle(530, 816, 15) + A.circle(592, 810, 15)) + A.open(robe);
      b += both((k) => k.path('M34 334C72 334 102 400 98 470C78 502 44 480 16 448L8 416C22 400 30 364 34 334Z'));
      b += A.path(blade('M500 456L500 372', leafW(36, 0.5))) + thin(A.open('M500 440L500 392'));
      b += A.circle(500, 250, 46);
      b += A.path('M434 262C426 180 470 168 500 174C530 168 574 180 566 262C552 236 540 222 500 218C460 222 448 236 434 262Z');
      b += thin(A.open('M476 256Q484 263 492 256M508 256Q516 263 524 256M493 277Q500 282 507 277'));
      b += both((k) => sprig(k.sub(-268, 792, 1, 62), 96, 36, 0.1) + sprig(k.sub(-316, 792, 1, -62), 80, 36, -0.1) + rose(k.sub(-292, 788), 48));
      b += A.rect(40, 850, 920, 130) + run(114, 884, 886, 884, 68, 8, TILE.lens, { div: false });
      return A.svg(t + ar.t + A.clip(ar.d, b) + A.open(ar.d), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-alba', title: 'Alba', level: 2, ref: 'Lamentazioni 3,23',
    text: 'Ogni mattina la bontà del Signore è nuova, come il sole che sorge.',
    make() {
      const sx = 500, sy = 610;
      let b = A.rays(sx, sy, 24, 7.5) + A.circle(sx, sy, 256) + A.circle(sx, sy, 204) + A.circle(sx, sy, 150);
      b += A.path('M40 606C200 548 330 566 462 626C600 566 800 548 960 616L960 980L40 980Z');
      b += cypress(170, 690, 330, 84) + cypress(262, 706, 240, 70) + cypress(838, 700, 300, 80);
      b += A.path('M40 706C220 646 420 686 560 746C700 696 860 686 960 726L960 980L40 980Z');
      b += A.path('M40 826C260 766 520 806 700 856C820 826 900 826 960 836L960 980L40 980Z');
      b += A.path(blade('M520 640C610 700 420 770 500 840C560 890 520 950 470 990', taper(14, 110)));
      b += poppy(K(176, 848, 0.6)) + poppy(K(836, 852, 0.56));
      b += A.rect(40, 40, 920, 86) + run(60, 93, 940, 93, 66, 10, TILE.scale, { div: false });
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-tramonto', title: 'Tramonto sul mare', level: 2, ref: 'Salmo 113,3',
    text: 'Dal sorgere del sole al suo tramonto sia lodato il nome del Signore.',
    make() {
      const sx = 500, sy = 560;
      let b = '';
      for (const r of [430, 346, 262, 184]) b += A.circle(sx, sy, r);
      b += A.circle(sx, sy, 112);
      b += A.cloud(90, 300, 260) + A.cloud(640, 220, 240);
      for (const [x, y, s] of [[340, 170, 1.5], [470, 262, 1.2]]) b += K(x, y, s).path('M-50 -8C-30 -28 -10 -22 0 -2C10 -22 30 -28 50 -8C30 -8 14 2 0 26C-14 2 -30 -8 -50 -8Z');
      b += A.rect(40, 560, 920, 440);
      b += A.path('M690 556L690 430C740 470 770 510 780 548ZM676 548L676 450C650 480 630 516 622 548Z') + A.path('M610 560L800 560C792 584 776 596 760 596L650 596C632 596 618 584 610 560Z');
      b += A.waves(650, 12, 150, 1010) + A.waves(736, 16, 190, 1010, 60) + A.waves(830, 20, 230, 1010, 20);
      b += A.ellipse(500, 606, 96, 17) + A.ellipse(500, 694, 76, 17) + A.ellipse(500, 786, 58, 17) + A.ellipse(500, 890, 44, 17);
      b += leafB('M250 990C240 870 262 770 320 700', 40, 0.36) + leafB('M130 990C124 880 110 800 92 730', 36, 0.36) + stem('M196 990C196 900 192 830 190 760', 18, 13) + iris(K(190, 770, 1.05, -4));
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-cornice', title: 'Cornice per una dedica', level: 2,
    make() {
      const sp = 'M-10 902C-200 902 -356 820 -364 600C-370 430 -336 270 -252 206C-200 168 -146 196 -164 250';
      let b = both((k) => {
        let t = sprig(k.sub(-356, 700, 1, -100), 60, 30, -0.12) + sprig(k.sub(-150, 902, 1, -104), 58, 30, -0.1) + sprig(k.sub(-250, 878, 1, -34), 70, 32, 0.1) +
          sprig(k.sub(-360, 560, 1, 66), 70, 32, 0.12) + sprig(k.sub(-350, 400, 1, -90), 60, 30, -0.12) + sprig(k.sub(-292, 244, 1, -24), 76, 34, 0.1);
        t += k.blade(sp, taper(22, 9), { tip: 'round', per: 10 });
        t += thin(k.open('M-164 250C-162 268 -146 276 -128 280M-226 190C-210 150 -166 132 -116 142')) + bell(k.sub(-124, 280, 0.86)) + bell(k.sub(-112, 142, 0.86));
        return t + spark(k.sub(-380, 880), 32) + spark(k.sub(-380, 120), 32);
      });
      b += rose(K(500, 150), 62) + rose(K(500, 900), 50);
      b += A.ellipse(500, 584, 276, 214) + A.ellipse(500, 584, 242, 180);
      return A.svg(tiled(40, 6, TILE.bead, null, b), { sw: 5 });
    } });

  /* ---------- Mattoncini per le stagioni e gli oggetti ---------- */
  const swallow = (k) => k.pair('M0 0C30 -50 80 -70 130 -60C90 -40 60 -20 40 10Z') + k.path('M0 -18C16 -12 20 14 10 34L24 80L0 52L-24 80L-10 34C-20 14 -16 -12 0 -18Z');
  /* spiga: origine alla base, punta in su; rows coppie di chicchi */
  function wheat(k, rows) {
    let t = '';
    for (let j = 0; j < rows; j++) t += k.sub(0, -j * 40, 1, -36).blade('M0 0L0 -50', leafW(22, 0.5), { per: 6 }) + k.sub(0, -j * 40, 1, 36).blade('M0 0L0 -50', leafW(22, 0.5), { per: 6 });
    return t + k.blade(`M0 ${-rows * 40 + 6}L0 ${-rows * 40 - 50}`, leafW(22, 0.5), { per: 6 });
  }
  const pumpkin = (k) => k.ellipse(-70, 6, 34, 50) + k.ellipse(70, 6, 34, 50) + k.ellipse(-36, 2, 36, 58) + k.ellipse(36, 2, 36, 58) + k.ellipse(0, 0, 30, 62) +
    k.path('M-10 -58C-8 -76 -4 -88 8 -98L22 -90C14 -80 12 -70 12 -58Z');
  const apple = (k, bare) => (bare ? '' : k.sub(4, -40, 1, 62).blade('M0 0L0 -56', leafW(30, 0.45), { per: 6 })) + thin(k.open('M0 -26C0 -42 4 -52 12 -60'), 4) +
    k.path('M0 -30C-24 -48 -52 -30 -50 4C-48 36 -24 52 0 44C24 52 48 36 50 4C52 -30 24 -48 0 -30Z');
  function fir(k) { /* origine alla base del tronco */
    return k.path('M-12 0L-12 -30L12 -30L12 0Z') + k.path('M-90 -26C-50 -50 -20 -90 0 -130C20 -90 50 -50 90 -26C60 -18 30 -24 0 -16C-30 -24 -60 -18 -90 -26Z') +
      k.path('M-70 -100C-40 -120 -16 -150 0 -186C16 -150 40 -120 70 -100C46 -92 22 -98 0 -90C-22 -98 -46 -92 -70 -100Z') +
      k.path('M-48 -166C-28 -184 -12 -206 0 -236C12 -206 28 -184 48 -166C32 -160 16 -164 0 -158C-16 -164 -32 -160 -48 -166Z');
  }
  const poppyBud = (k) => { const d = 'M0 0C-26 8 -32 52 0 74C32 52 26 8 0 0Z'; return k.path(d) + thin(k.open('M0 14L0 56')); };
  const poppyPod = (k) => k.path('M-24 0C-34 -32 -22 -60 0 -64C22 -60 34 -32 24 0C10 10 -10 10 -24 0Z') + k.ellipse(0, -66, 28, 11);

  D.push({ id: 'artnouveau-primavera', title: 'Primavera', level: 3, ref: 'Cantico 2,12',
    text: 'I fiori sono apparsi nei campi, il tempo del canto è tornato.',
    make() {
      let b = halo(190, 190, 96, 26);
      for (const [x, y, r, w] of [[250, 322, -30, 1], [392, 318, 30, 1], [470, 150, -60, 1], [760, 300, 150, 1], [690, 440, 110, 1], [140, 560, -20, 1], [600, 250, -40, 1], [840, 130, 20, 1]]) b += sprig(K(x, y, w, r), 74, 32, 0.12);
      b += stem('M430 500C400 430 380 340 322 256', 20, 11, { tip: 'round' }) + stem('M650 304C640 236 600 176 542 136', 18, 10, { tip: 'round' }) + stem('M584 372C664 420 724 470 800 482', 18, 10, { tip: 'round' });
      b += stem('M40 648C260 566 420 524 560 384C660 284 780 224 960 186', 36, 18);
      for (const [x, y, R, r] of [[318, 244, 62, 0], [536, 128, 56, 20], [806, 486, 58, 40], [884, 212, 54, 10], [196, 596, 58, 30], [486, 448, 52, 50], [700, 250, 50, 60]]) b += rosette(x, y, R, 5, r);
      b += swallow(K(250, 440, 0.8, -60)) + swallow(K(700, 640, 0.9, 50));
      b += both((k) => leafB(k.d('M-300 940C-330 870 -360 820 -396 790'), 34, 0.4) + leafB(k.d('M-270 940C-250 870 -230 830 -196 800'), 34, 0.4) + k.blade('M-286 940L-286 800', taper(16, 12)) + tulip(k.sub(-286, 806, 0.9)));
      b += leafB('M486 940C470 880 450 850 420 830', 30, 0.4) + leafB('M514 940C530 880 550 850 580 830', 30, 0.4) + stem('M500 940L500 830', 16, 12) + tulip(K(500, 836, 0.9));
      b += A.path('M40 900C200 880 340 890 500 904C660 890 800 880 960 900L960 980L40 980Z');
      return A.svg(tiled(56, 9, TILE.bud, null, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-estate', title: 'Estate', level: 3, ref: 'Genesi 8,22',
    text: 'Finché durerà la terra, semina e raccolto, estate e inverno non finiranno.',
    make() {
      const sx = 500, sy = 290;
      let b = '';
      for (let i = 0; i < 16; i++) {
        const k = K(sx, sy, 1, i * 22.5);
        b += i % 2 ? k.blade('M0 -120C-16 -150 16 -180 0 -214', taper(32, 9), { tip: 'round' }) : k.blade('M0 -110L0 -252', (u) => 27 * (1 - Math.pow(u, 1.6)));
      }
      b += A.circle(sx, sy, 132) + A.circle(sx, sy, 96);
      b += both((k) => k.blade('M-366 950C-368 800 -372 680 -374 560', taper(10, 8)) + wheat(k.sub(-374, 566, 1, -3), 5));
      b += both((k) => leafB(k.d('M-250 940C-300 900 -350 860 -404 850'), 46, 0.45) + leafB(k.d('M-240 900C-200 860 -170 840 -130 836'), 40, 0.45) + k.blade('M-250 950L-250 700', taper(20, 16)));
      const sf = (x, y, R) => rosette(x, y, R, 14, 0, 0.74, 0.44) + A.circle(x, y, R * 0.26);
      b += sf(250, 664, 132) + sf(750, 664, 132);
      b += stem('M500 950L500 830', 20, 16) + sf(500, 806, 112);
      return A.svg(tiled(56, 9, TILE.gem, null, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-autunno', title: 'Autunno', level: 3,
    make() {
      let b = '';
      b += stem('M40 500C240 420 420 580 620 480C740 420 850 430 884 500C904 550 860 590 826 556', 22, 12, { tip: 'round', per: 10 });
      b += stem('M960 650C780 730 600 610 420 690C300 740 196 710 150 656C118 612 150 566 192 590', 22, 12, { tip: 'round', per: 10 });
      b += ginkgo(K(250, 380, 0.8, 40)) + ginkgo(K(700, 590, 0.8, -150)) + vineLeaf(K(470, 620, 0.7, 120)) + ginkgo(K(400, 400, 0.7, 200)) + vineLeaf(K(600, 380, 0.66, -40));
      b += vineLeaf(K(160, 190, 0.8, 200)) + vineLeaf(K(380, 196, 0.76, 150)) + vineLeaf(K(630, 196, 0.76, 210)) + vineLeaf(K(850, 190, 0.8, 160));
      b += grapes(K(270, 176), [3, 4, 3, 2, 1], 17) + grapes(K(500, 176), [3, 4, 3, 2, 1], 18) + grapes(K(736, 176), [3, 4, 3, 2, 1], 17);
      b += A.rect(40, 112, 920, 44);
      b += A.path('M40 850C240 820 420 836 560 850C700 830 840 824 960 846L960 980L40 980Z');
      b += pumpkin(K(250, 800, 1.25)) + pumpkin(K(742, 812, 1.05)) + apple(K(470, 846, 0.9)) + apple(K(566, 862, 0.8)) + apple(K(890, 860, 0.8));
      return A.svg(tiled(56, 9, TILE.leaf, { div: 's' }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-inverno', title: 'Inverno', level: 3, ref: 'Isaia 1,18',
    text: 'Anche i peccati più rossi diventeranno bianchi come la neve.',
    make() {
      let b = crescent(K(740, 230, 1.15));
      for (const [x, y, r] of [[200, 170, 34], [420, 130, 26], [560, 250, 30], [880, 420, 28], [130, 380, 28], [330, 300, 24], [620, 110, 22]]) b += A.star(x, y, r, r * 0.45, 6, 0);
      b += A.path('M40 640C200 580 360 600 500 650C640 600 800 590 960 640L960 980L40 980Z');
      b += fir(K(170, 660, 1.0)) + fir(K(830, 668, 1.1));
      b += A.path('M600 640L600 560L660 510L720 560L720 640Z') + A.path('M586 566L660 500L734 566L718 580L660 530L602 580Z') + A.rect(644, 590, 32, 50) + A.rect(676, 512, 16, 30);
      b += both((k) => tendril(kwhip(k, 6, 600, -44, 300, 0.12, 1.3).pts, 20, 9) + tendril(kwhip(k, 4, 480, -52, 230, 0.2, 1.7).pts, 16, 8) + tendril(kwhip(k, 0, 370, -70, 170, 0.3, 2.3).pts, 13, 7), 430);
      b += A.path('M396 800C420 700 424 520 424 350L436 350C436 520 440 700 464 800Z');
      b += A.path('M40 780C240 730 420 760 540 800C680 760 820 750 960 776L960 980L40 980Z');
      b += A.path('M40 880C200 850 400 870 600 900C760 880 860 880 960 890L960 980L40 980Z');
      return A.svg(tiled(56, 9, TILE.zig, { div: false }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-quattro-stagioni', title: 'Le quattro stagioni', level: 3, ref: 'Qoelet 3,1',
    text: 'Per ogni cosa c’è il suo tempo sotto il cielo.',
    make() {
      let b = '';
      const pane = (i, fn) => { const x0 = 60 + i * 220, d = archD(x0, 96, x0 + 220, 880, 110), cx = x0 + 110; return A.path(d) + A.clip(d, fn(cx)) + A.open(d); };
      const ground = (cx, y) => A.open(`M${cx - 130} 356C${cx - 60} 330 ${cx + 60} 330 ${cx + 130} 356`) + A.path(`M${cx - 130} ${y}C${cx - 60} ${y - 26} ${cx + 60} ${y - 26} ${cx + 130} ${y}L${cx + 130} 900L${cx - 130} 900Z`);
      b += pane(0, (cx) => { let t = halo(cx, 230, 56, 20) + stem(`M${cx} 800L${cx} 500`, 26, 20) + ground(cx, 790);
        for (const [dx, dy] of [[0, -150], [-54, -76], [54, -76], [-36, 6], [36, 6]]) t += rosette(cx + dx, 500 + dy, 44, 5, dx);
        return t + sprig(K(cx - 62, 830, 1, -24), 60, 28, 0) + sprig(K(cx + 62, 830, 1, 24), 60, 28, 0); });
      b += pane(1, (cx) => { let t = A.star(cx, 214, 56, 30, 8, 0) + A.circle(cx, 214, 17) + stem(`M${cx} 800L${cx} 520`, 26, 20) + ground(cx, 790) + rosette(cx, 440, 100, 9, 0, 0.72, 0.3);
        return t + sprig(K(cx - 62, 836, 1, -30), 70, 30, 0) + sprig(K(cx + 62, 836, 1, 30), 70, 30, 0); });
      b += pane(2, (cx) => { let t = stem(`M${cx} 800L${cx} 500`, 26, 20);
        for (const a of [-78, -52, -26, 0, 26, 52, 78]) t += sprig(K(cx, 520, 1, a), 150 - Math.abs(a) * 0.5, 40, 0);
        t += A.circle(cx, 520, 20) + ground(cx, 790) + sprig(K(cx - 70, 640, 1, 130), 60, 30, 0.1) + sprig(K(cx + 64, 700, 1, -140), 60, 30, 0.1) + apple(K(cx - 50, 846, 0.62), 1) + apple(K(cx + 54, 850, 0.62), 1);
        return t + A.circle(cx, 200, 30); });
      b += pane(3, (cx) => { const tr = (x, y, d, L, k0, k1) => tendril(whip(x, y, d, L, k0, k1).pts, 14, 7);
        let t = crescent(K(cx + 6, 214, 0.44)) + tr(cx, 600, -40, 150, 0.3, 2.4) + tr(cx, 600, -140, 150, -0.3, -2.4) + tr(cx, 500, -50, 120, 0.4, 3.0) + tr(cx, 500, -130, 120, -0.4, -3.0);
        t += stem(`M${cx} 800L${cx} 430`, 26, 14, { tip: 'round' }) + ground(cx, 790);
        for (const [dx, y] of [[-66, 330], [60, 300], [-56, 660], [64, 640]]) t += A.star(cx + dx, y, 24, 11, 6, 0);
        return t; });
      for (const x of [280, 500, 720]) b += A.circle(x, 206, 24);
      b += A.rect(40, 880, 920, 100) + run(60, 910, 940, 910, 60, 12, TILE.lens, { div: false });
      return A.svg(plain(34, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-vetrata-rose', title: 'Vetrata con rose', level: 3,
    make() {
      let b = '';
      for (let i = 1; i < 6; i++) b += A.open(`M${92 + i * 136} 92L${92 + i * 136} 908`);
      for (let j = 1; j < 7; j++) b += A.open(`M92 ${92 + j * 116.6}L908 ${92 + j * 116.6}`);
      b += both((k) => leafB(k.d('M-214 760C-270 730 -320 680 -330 610'), 60, 0.5) + leafB(k.d('M-206 800C-150 770 -110 720 -104 650'), 54, 0.5) + k.band('M-210 908L-210 560', 14, 6) + rose(k.sub(-210, 480), 104));
      b += leafB('M494 700C440 670 400 620 392 550', 54, 0.5) + leafB('M506 760C560 730 600 680 608 610', 54, 0.5) + A.band('M500 908L500 430', 16, 6) + rose(K(500, 300), 140);
      for (const [x, y] of [[160, 150.3], [840, 150.3], [160, 849.9], [840, 849.9], [296, 150.3], [704, 150.3]]) b += A.rect(x - 22, y - 22, 44, 44);
      let t = A.rect(FA, FA, FW, FW);
      for (let i = 0; i < 6; i++) { const a = 92 + i * 136; t += A.open(`M${a} 26L${a} 92M${a} 908L${a} 974M26 ${a}L92 ${a}M908 ${a}L974 ${a}`); }
      t += A.open('M908 92L908 26M908 908L908 974M92 908L26 908M908 908L974 908');
      const d = rectD(92, 92, 908, 908);
      return A.svg(t + A.path(d) + A.clip(d, b) + A.open(d), { sw: 6 });
    } });

  D.push({ id: 'artnouveau-ventaglio', title: 'Il ventaglio', level: 2,
    make() {
      const cx = 500, cy = 884, arcs = A.circle(cx, cy, 360, 'fill="none"') + A.circle(cx, cy, 566, 'fill="none"');
      let b = A.rect(40, 40, 920, 86) + run(60, 93, 940, 93, 66, 10, TILE.scale, { div: false });
      b += both((k) => rose(k.sub(-370, 800), 54) + sprig(k.sub(-330, 760, 1, 30), 80, 34, 0.1) + sprig(k.sub(-400, 752, 1, -16), 80, 34, -0.1));
      for (let i = 0; i < 9; i++) {
        const a = -32 + i * 8, d = fanD(cx, cy, a, 4, 700, 0), k = K(cx, cy, 1, a);
        b += A.path(d) + A.clip(d, arcs + A.circle(cx, cy, 250, 'fill="none"')) + A.open(d);
        b += i % 2 ? k.circle(0, -462, 22) : spark(k.sub(0, -462), 30);
      }
      b += tendril(whip(cx, cy, 130, 220, 0.4, 1.9).pts, 14, 8) + tendril(whip(cx, cy, 50, 220, -0.4, -1.9).pts, 14, 8);
      b += A.circle(cx, cy, 56) + A.circle(cx, cy, 26) + A.dot(cx, cy, 7);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-specchio', title: 'Lo specchio', level: 2, ref: '1 Corinzi 13,12',
    text: 'Ora vediamo come in uno specchio; un giorno vedremo faccia a faccia.',
    make() {
      let b = '';
      for (let i = 1; i < 8; i++) b += A.open(`M${60 + i * 110} 40L${60 + i * 110} 960`);
      b += both((k) => sprig(k.sub(-300, 640, 1, -70), 96, 40, -0.1) + sprig(k.sub(-306, 470, 1, -100), 96, 40, -0.1) + sprig(k.sub(-280, 300, 1, -130), 90, 38, -0.1) + sprig(k.sub(-190, 760, 1, -150), 80, 36, -0.1) +
        k.blade('M-20 772C-190 790 -310 660 -306 460C-304 320 -250 210 -164 176C-120 160 -90 190 -108 220', taper(24, 10), { tip: 'round', per: 10 }));
      b += A.path(blade('M500 720L500 934', taper(46, 30), { tip: 'round' })) + A.circle(500, 902, 15) + A.ellipse(500, 740, 64, 24);
      b += A.ellipse(500, 460, 226, 280) + A.ellipse(500, 460, 190, 244);
      b += A.path(blade('M400 340C380 420 380 500 400 580', leafW(30, 0.5))) + A.path(blade('M452 290C430 370 428 440 440 510', leafW(24, 0.5)));
      b += lily(K(500, 206, 0.72));
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-lampada', title: 'La lampada', level: 2, ref: 'Salmo 119,105',
    text: 'La tua parola è lampada ai miei passi e luce sul mio cammino.',
    make() {
      const k = K(500, 470);
      let sh = 'M300 0';
      for (let i = 0; i < 7; i++) { const x1 = 300 - (i + 1) * 600 / 7, xm = 300 - (i + 0.5) * 600 / 7; sh += `Q${n(xm)} 44 ${n(x1)} 0`; }
      sh += 'C-300 -160 -170 -250 0 -250C170 -250 300 -160 300 0Z';
      let gl = '';
      for (let i = 1; i < 7; i++) { const x = -300 + i * 600 / 7; gl += `M0 -250C${n(x * 0.5)} -236 ${n(x)} -130 ${n(x)} 0`; }
      gl += 'M-300 -70C-190 -40 190 -40 300 -70M-270 -150C-170 -124 170 -124 270 -150';
      let b = A.circle(500, 400, 400) + A.circle(500, 400, 330);
      b += A.path(blade('M500 480C486 580 520 660 500 780', taper(24, 30)));
      b += A.ellipse(500, 800, 150, 34) + A.ellipse(500, 786, 84, 20);
      b += k.path(sh) + A.clip(k.d(sh), k.open(gl)) + k.open(sh);
      for (let i = 0; i < 7; i++) b += k.circle((-300 + (i + 0.5) * 600 / 7) * 0.93, -52, 17);
      b += k.ellipse(0, -246, 54, 20) + k.circle(0, -278, 17);
      b += A.rect(40, 830, 920, 150) + A.open('M40 866L960 866') + run(60, 903, 940, 903, 74, 8, TILE.bud);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-vaso-papaveri', title: 'Vaso con papaveri', level: 2,
    make() {
      const vd = K(500, 890).d('M-66 0C-140 -44 -160 -160 -96 -260C-74 -296 -56 -320 -62 -360L62 -360C56 -320 74 -296 96 -260C160 -160 140 -44 66 0Z');
      let b = halo(500, 380, 330, 40);
      b += leafB('M470 560C420 520 360 500 290 520', 44, 0.45) + leafB('M530 580C590 540 650 530 720 552', 44, 0.45);
      b += stem('M500 560C498 470 500 380 500 300', 14, 11) + stem('M480 560C440 470 380 420 300 380', 14, 11) + stem('M520 560C560 470 620 430 706 396', 14, 11);
      b += stem('M490 560C470 500 420 470 372 490C350 500 344 520 352 540', 10, 9) + poppyBud(K(352, 538, 0.9, 10));
      b += stem('M512 560C540 480 600 300 640 230', 10, 8) + poppyPod(K(642, 232, 0.9, 30));
      b += poppy(K(500, 250, 1.0)) + poppy(K(286, 384, 0.84, -20)) + poppy(K(716, 404, 0.84, 20));
      b += A.rect(40, 880, 920, 100);
      b += A.path(vd) + A.clip(vd, A.open('M300 640L700 640M300 700L700 700M300 800L700 800') + A.circle(410, 750, 20) + A.circle(470, 750, 20) + A.circle(530, 750, 20) + A.circle(590, 750, 20)) + A.open(vd);
      b += A.ellipse(500, 530, 70, 15);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  /* pesce: guarda a destra, origine al centro del corpo */
  function koi(k) {
    const body = 'M-110 0C-70 -46 30 -58 104 -22C124 -12 136 2 132 12C100 44 -30 50 -110 0Z';
    return k.path('M-40 -40C-20 -84 30 -94 62 -72C52 -58 48 -48 46 -40Z') + k.path('M32 20C22 54 -10 76 -42 70C-22 54 -6 38 -2 24Z') +
      k.path('M-98 0C-140 -30 -180 -72 -208 -66C-192 -30 -182 -10 -178 0C-182 14 -192 42 -208 72C-178 76 -138 34 -98 0Z') +
      k.path(body) + A.clip(k.d(body), k.open('M72 -44C58 -14 60 16 78 44M22 -56C8 -20 10 16 28 50M-32 -48C-46 -14 -44 16 -28 40')) + k.open(body) + k.dot(102, -6, 5);
  }

  D.push({ id: 'artnouveau-portale', title: 'Il portale di ferro battuto', level: 3, ref: 'Giovanni 10,9',
    text: 'Io sono la porta: chi entra attraverso di me sarà salvo.',
    make() {
      let t = A.rect(FA, FA, FW, FW) + corners4(FA, FA, FB, FB, (k) => (k.rot ? '' : rose(k.sub(84, 84), 54)));
      const ar = arch(500, 56, 440, 54, 944, 5, 15, TILE.none), cx = 500, cy = 496;
      let b = A.circle(500, 330, 150) + A.path('M40 700C240 640 420 680 560 720C700 680 860 660 960 690L960 980L40 980Z') +
        A.path(blade('M500 700C560 760 440 840 500 980', taper(40, 150)));
      for (const a of [-150, -120, -90, -60, -30]) b += A.band(`M${P2(A.pol(cx, cy, 170, a))}L${P2(A.pol(cx, cy, 420, a))}`, 12, 5);
      for (const a of [-165, -135, -105, -75, -45, -15]) { const q = A.pol(cx, cy, 290, a); b += A.circle(q[0], q[1], 30); }
      const fan = `M${cx - 180} ${cy}A180 180 0 0 1 ${cx + 180} ${cy}Z`;
      let fs = '';
      for (const a of [-75, -45, -15, 15, 45, 75]) fs += A.path(fanD(cx, cy, a, 15, 150, 0, 0.7));
      b += A.path(fan) + A.clip(fan, fs) + A.band(`M${cx - 180} ${cy}A180 180 0 0 1 ${cx + 180} ${cy}`, 12, 5);
      for (const x of [210, 306, 402, 598, 694, 790]) b += A.band(`M${x} ${cy}L${x} 960`, 12, 5);
      for (const x of [162, 258, 354, 450, 550, 646, 742, 838]) b += A.circle(x, 612, 25) + A.path(K(x, 820).d('M0 -64C26 -30 26 30 0 64C-26 30 -26 -30 0 -64Z'));
      b += A.band('M500 496L500 960', 26, 5);
      b += A.band('M100 496L900 496', 14, 5) + A.band('M100 716L900 716', 14, 5) + A.band('M100 924L900 924', 14, 5);
      b += A.circle(500, 716, 30);
      return A.svg(t + ar.t + A.clip(ar.d, b) + A.open(ar.d), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-finestra-ovale', title: 'La finestra ovale', level: 2,
    make() {
      const d = ellD(500, 500, 372, 412);
      let t = A.rect(FA, FA, FW, FW) + corners4(FA, FA, FB, FB, (k) => ginkgo(k.sub(30, 30, 0.95, 135)));
      t += A.ellipse(500, 500, 420, 460) + A.ellipse(500, 500, 372, 412);
      let b = A.circle(640, 300, 150) + A.circle(640, 300, 104) + A.circle(640, 300, 60);
      b += A.path('M60 560L250 330L360 470L470 380L640 560Z') + A.path('M420 560L620 400L720 470L800 420L960 560Z');
      b += A.path('M40 540C240 500 420 520 600 546C760 520 880 520 960 536L960 980L40 980Z');
      b += A.waves(640, 12, 150, 1010) + A.waves(716, 14, 190, 1010, 70) + A.waves(794, 16, 230, 1010, 20) + A.waves(868, 16, 230, 1010, 120);
      b += A.path('M300 600L300 520C340 546 366 570 376 596ZM288 596L288 536C268 556 254 576 248 596Z') + A.path('M236 606L390 606C384 626 370 636 356 636L270 636C254 636 242 626 236 606Z');
      b += stem('M100 240C220 200 330 220 430 160', 18, 9, { tip: 'round' }) + sprig(K(200, 216, 1, 150), 96, 40, 0.1) + sprig(K(300, 212, 1, 30), 90, 38, 0.1) + sprig(K(380, 190, 1, 160), 90, 38, -0.1) + sprig(K(430, 160, 1, 60), 86, 36, 0.1);
      b += A.band('M500 60L500 940', 16, 5) + A.band('M100 500L900 500', 16, 5);
      return A.svg(t + A.clip(d, b) + A.open(d), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-fregi', title: 'Fregi e bordure', level: 3,
    make() {
      const y0 = 60, h = 880 / 6;
      let b = '';
      for (let j = 1; j < 6; j++) b += A.open(`M60 ${n(y0 + j * h)}L940 ${n(y0 + j * h)}`);
      const row = (j, cnt, fn) => { let t = ''; for (let i = 0; i < cnt; i++) t += fn(K(60 + (i + 0.5) * 880 / cnt, y0 + (j + 0.5) * h), i, 880 / cnt); return t; };
      b += row(0, 6, (k, i, w) => k.open(`M${-w / 2} ${-h / 2}L${-w / 2} ${h / 2}`) + (i % 2 ? tulip(k.sub(0, 56, 0.86)) : rose(k, 50)));
      b += run(60, y0 + 1.5 * h, 940, y0 + 1.5 * h, h, 8, TILE.scale, { div: false }) + row(1, 8, (k) => k.circle(0, 34, 22));
      b += row(2, 5, (k, i, w) => eye(k.sub(0, i % 2 ? -8 : 8, 0.96, i % 2 ? 180 : 0)) + (i ? k.open(`M${-w / 2 - 16} ${-h / 2}C${-w / 2 + 40} -30 ${-w / 2 - 40} 30 ${-w / 2 + 16} ${h / 2}`) : ''));
      b += run(60, y0 + 3.5 * h, 940, y0 + 3.5 * h, h, 9, TILE.lens, { div: false }) + row(3, 9, (k, i, w) => (i ? k.circle(-w / 2, 0, 20) : ''));
      b += row(4, 7, (k, i, w) => rosette(k.x, k.y, 56, 8, 0, 0.66, 0.3) + (i ? k.open(`M${-w / 2} ${-h / 2}L${-w / 2} ${h / 2}`) : ''));
      b += run(60, y0 + 5.5 * h, 940, y0 + 5.5 * h, h, 6, TILE.zig, { div: false }) + row(5, 6, (k, i, w) => spark(k.sub(0, 30), 30) + (i ? spark(k.sub(-w / 2, -34), 26) : ''));
      return A.svg(plain(34, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-nodo', title: 'Il nodo ornamentale', level: 2,
    make() {
      const c = 500, loop = 'M0 0C-170 -120 -150 -350 0 -350C150 -350 170 -120 0 0Z';
      let b = corners4(60, 60, 940, 940, (k) => spark(k.sub(70, 70), 40));
      b += A.circle(c, c, 424);
      for (const a of [0, 90, 180, 270]) b += A.band(K(c, c, 1, a).d(loop), 30, 5);
      for (const a of [45, 135, 225, 315]) b += A.band(K(c, c, 0.72, a).d(loop), 26, 5);
      b += A.band(circD(c, c, 196), 30, 5);
      b += A.circle(c, c, 120) + rosette(c, c, 106, 8, 22.5, 0.66, 0.3);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-farfalle', title: 'Le farfalle', level: 3,
    make() {
      let b = '';
      for (const [x, R, r] of [[156, 58, 0], [328, 52, 20], [500, 60, 10], [672, 52, 30], [844, 58, 0]]) {
        b += sprig(K(x - 8, 900, 1, -56), 76, 32, -0.1) + sprig(K(x + 8, 900, 1, 56), 76, 32, 0.1) + stem(`M${x} 940L${x} 830`, 14, 11) + rosette(x, 800 - (R - 52), R, 6, r);
      }
      b += A.path('M40 912C200 896 340 902 500 910C660 902 800 896 960 912L960 980L40 980Z');
      b += butterfly(K(292, 246, 1.2, -15), true) + butterfly(K(716, 232, 1.05, 20), true) + butterfly(K(520, 548, 1.25, 4), true) +
        butterfly(K(212, 600, 0.8, 25), true) + butterfly(K(812, 596, 0.76, -25), true);
      return A.svg(tiled(56, 9, TILE.heart, { div: 's' }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-cipressi', title: 'I cipressi', level: 2,
    make() {
      const h1 = 'M40 560C200 500 360 520 520 570C680 520 820 510 960 550L960 980L40 980Z', h2 = 'M40 680C220 610 420 650 580 700C720 660 860 650 960 680L960 980L40 980Z', h3 = 'M40 800C240 740 460 770 640 820C780 790 880 790 960 800L960 980L40 980Z';
      let b = A.rays(690, 250, 16, 11.25) + halo(690, 250, 130, 36);
      b += A.cloud(90, 250, 300) + A.cloud(540, 446, 250);
      b += A.path(h1) + A.clip(h1, A.open('M40 610C200 550 360 570 520 620C680 570 820 560 960 600M40 650C200 596 360 612 520 664')) + A.open(h1);
      b += A.path('M690 524L690 452L730 420L770 452L770 524Z') + A.path(K(730, 388).d(crossD(30, 16))) + A.rect(716, 474, 28, 50);
      b += A.path(h2) + A.clip(h2, A.open('M40 730C220 664 420 700 580 750C720 710 860 700 960 730')) + A.open(h2);
      b += cypress(250, 720, 520, 120) + cypress(390, 730, 400, 100) + cypress(140, 740, 330, 90);
      b += A.path(h3) + A.clip(h3, A.open('M40 850C240 790 460 820 640 870C780 840 880 840 960 850')) + A.open(h3);
      b += A.path(blade('M700 690C790 740 600 800 660 870C700 920 640 960 600 990', taper(16, 120)));
      b += rosette(150, 880, 50, 6, 0) + rosette(290, 900, 44, 6, 30) + rosette(860, 890, 48, 6, 10);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-salice', title: 'Il salice', level: 2, ref: 'Salmo 1,3',
    text: 'Sarà come un albero piantato lungo corsi d’acqua.',
    make() {
      const cx = 400;
      let dome = `M${cx} 130C${cx - 190} 130 ${cx - 320} 260 ${cx - 330} 480L${cx - 322} 700`, lines = '';
      const N = 11, W = 644 / N, tips = [740, 690, 730, 640, 520, 470, 520, 640, 730, 690, 740];
      for (let i = 0; i < N; i++) {
        const x0 = cx - 322 + i * W, x1 = x0 + W, xm = x0 + W / 2, yt = tips[i], yn = i < N - 1 ? Math.min(yt, tips[i + 1]) - 96 : 0;
        dome += (i ? `C${n(x0 + W * 0.2)} ${yt - 50} ${n(xm - W * 0.16)} ${yt - 26} ${n(xm)} ${yt}` : `L${n(xm)} ${yt}`);
        if (i < N - 1) { dome += `C${n(xm + W * 0.16)} ${yt - 26} ${n(x1 - W * 0.2)} ${yn + 50} ${n(x1)} ${yn}`; lines += `M${n(x1)} ${yn}C${n(x1)} ${yn - 150} ${n(cx + (x1 - cx) * 0.7)} 380 ${n(cx + (x1 - cx) * 0.3)} 240`; }
      }
      dome += `L${cx + 322} 700L${cx + 330} 480C${cx + 320} 260 ${cx + 190} 130 ${cx} 130Z`;
      let b = halo(790, 220, 110, 32);
      b += K(690, 400, 1).path('M-50 -8C-30 -28 -10 -22 0 -2C10 -22 30 -28 50 -8C30 -8 14 2 0 26C-14 2 -30 -8 -50 -8Z') + K(820, 460, 0.8).path('M-50 -8C-30 -28 -10 -22 0 -2C10 -22 30 -28 50 -8C30 -8 14 2 0 26C-14 2 -30 -8 -50 -8Z');
      b += A.path('M40 620C240 590 420 600 600 616C760 600 880 600 960 610L960 980L40 980Z');
      b += A.waves(690, 12, 160, 1010) + A.waves(760, 14, 200, 1010, 60) + A.waves(838, 16, 240, 1010);
      b += cattail(816, 800, 250, 20) + cattail(884, 800, 200, -10);
      b += A.ellipse(760, 880, 110, 24) + A.ellipse(900, 830, 70, 16);
      b += A.path(`M${cx - 34} 380C${cx - 30} 600 ${cx - 46} 700 ${cx - 100} 790L${cx + 100} 790C${cx + 46} 700 ${cx + 30} 600 ${cx + 34} 380Z`);
      b += A.path(`M40 800C160 760 ${cx - 60} 770 ${cx} 776C${cx + 80} 770 600 780 650 826C500 866 200 880 40 860Z`);
      b += A.path(dome) + A.clip(dome, A.open(lines + `M${cx - 250} 300C${cx - 120} 200 ${cx + 120} 200 ${cx + 250} 300`)) + A.open(dome);
      b += A.rect(40, 900, 920, 80) + run(60, 920, 940, 920, 40, 11, TILE.bead);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-onde-pesci', title: 'Onde e pesci', level: 3, ref: 'Luca 5,6',
    text: 'Gettarono le reti e presero una quantità enorme di pesci.',
    make() {
      let b = A.clip(rectD(40, 40, 960, 420), A.rays(500, 250, 20, 9)) + A.circle(500, 250, 130) + A.circle(500, 250, 88);
      const r = 124;
      for (let j = 0; j < 6; j++) for (let i = -1; i < 5; i++) {
        const x = 82 + i * 2 * r + (j % 2 ? r : 0) + 24, y = 470 + j * r * 0.5 + r;
        b += A.circle(x, y, r) + A.circle(x, y, r * 0.68) + A.circle(x, y, r * 0.36);
      }
      b += koi(K(300, 400, 1.1, -30)) + koi(K(690, 470, 1.0, 200)) + koi(K(520, 800, 1.2, 8));
      for (const [x, y, rr] of [[430, 320, 18], [462, 270, 13], [820, 330, 17], [850, 280, 12], [180, 520, 16]]) b += A.circle(x, y, rr);
      return A.svg(tiled(56, 9, TILE.scale, { div: false }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-sole', title: 'Il sole raggiante', level: 3, ref: 'Malachia 3,20',
    text: 'Per voi sorgerà il sole di giustizia, con raggi che portano guarigione.',
    make() {
      const c = 500;
      let b = corners4(60, 60, 940, 940, (k) => k.circle(64, 64, 34) + k.circle(64, 64, 14));
      b += A.circle(c, c, 430) + ringBand(c, c, 372, 430, 24, TILE.lens, { div: false }) + A.circle(c, c, 372);
      for (let i = 0; i < 24; i++) {
        const k = K(c, c, 1, i * 15);
        b += i % 2 ? k.blade('M0 -150C-20 -200 20 -250 0 -312', taper(40, 12), { tip: 'round' }) : k.blade('M0 -150L0 -360', (u) => 30 * (1 - Math.pow(u, 1.6)));
      }
      b += A.circle(c, c, 196) + ringBand(c, c, 140, 196, 16, TILE.bead) + A.circle(c, c, 140) + rosette(c, c, 126, 12, 0, 0.7, 0.36) + A.circle(c, c, 22);
      return A.svg(plain(34, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-fontana', title: 'La fontana', level: 3, ref: 'Giovanni 4,14',
    text: 'L’acqua che io darò diventerà una sorgente che zampilla per la vita eterna.',
    make() {
      const lb = 'M250 600C270 684 400 706 500 706C600 706 730 684 750 600Z', ub = 'M370 392C384 444 450 456 500 456C550 456 616 444 630 392Z';
      let b = halo(500, 330, 262, 36);
      b += cypress(170, 800, 520, 110) + cypress(830, 800, 520, 110);
      b += A.path('M40 780C240 740 420 750 500 756C580 750 760 740 960 780L960 980L40 980Z');
      b += both((k) => k.band('M0 300C-70 150 -196 260 -200 590', 16, 4.5) + k.band('M-116 400C-110 470 -104 540 -100 596', 14, 4.5) + k.band('M-236 610C-270 680 -280 760 -276 846', 16, 4.5));
      b += A.ellipse(500, 852, 384, 60) + A.ellipse(500, 846, 340, 42) + A.ellipse(500, 846, 220, 22);
      b += A.path('M436 852L452 690L548 690L564 852Z') + A.open('M444 780L556 780');
      b += A.path(lb) + A.clip(lb, A.open('M320 560L350 740M400 560L414 740M500 560L500 740M600 560L586 740M680 560L650 740')) + A.open(lb) + A.ellipse(500, 600, 250, 30);
      b += A.path('M474 600L480 440L520 440L526 600Z');
      b += A.path(ub) + A.clip(ub, A.open('M430 380L444 470M500 380L500 470M570 380L556 470')) + A.open(ub) + A.ellipse(500, 392, 130, 18);
      b += A.path('M486 392L492 312L508 312L514 392Z') + A.circle(500, 296, 22);
      return A.svg(tiled(56, 8, TILE.lens, { div: false }, b), { sw: 4.5 });
    } });

  /* fiocco di nastro: origine al nodo */
  const bow = (k, s) => k.band('M0 0C-40 -56 -120 -56 -120 -12C-120 28 -50 24 0 0', 18, s) + k.band('M0 0C40 -56 120 -56 120 -12C120 28 50 24 0 0', 18, s) +
    k.band('M-6 6C-30 50 -40 86 -76 116', 18, s) + k.band('M6 6C30 50 40 86 76 116', 18, s) + k.circle(0, 0, 22);
  /* melagrana: origine al centro, la coroncina guarda in su */
  const pome = (k, R) => k.path(`M-26 ${-R + 10}L-36 ${-R - 34}L-15 ${-R - 16}L0 ${-R - 42}L15 ${-R - 16}L36 ${-R - 34}L26 ${-R + 10}Z`) + k.circle(0, 0, R);

  D.push({ id: 'artnouveau-uva', title: 'Uva e foglie', level: 3, ref: 'Numeri 13,23',
    text: 'Tagliarono un tralcio con un grappolo d’uva così grande da portarlo in due.',
    make() {
      let b = halo(500, 520, 380, 40);
      b += both((k) => tendril(kwhip(k, -250, 190, 160, 200, 0.4, 2.6).pts, 12, 7) + tendril(kwhip(k, -120, 190, 100, 170, -0.5, -2.8).pts, 12, 7));
      b += vineLeaf(K(292, 300, 1.3, -124)) + vineLeaf(K(708, 300, 1.3, 124)) + vineLeaf(K(250, 560, 1.2, -76)) + vineLeaf(K(750, 560, 1.2, 76));
      b += stem('M40 170C240 130 420 220 500 190C580 220 760 130 960 170', 34, 34);
      b += grapes(K(236, 690), [3, 4, 3, 2, 1], 22) + grapes(K(764, 690), [3, 4, 3, 2, 1], 22);
      b += stem('M500 196L500 290', 16, 12) + grapes(K(500, 262), [4, 5, 6, 5, 4, 3, 2, 1], 31);
      return A.svg(tiled(56, 9, TILE.bead, { div: 's' }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-melagrane', title: 'Le melagrane', level: 2, ref: 'Cantico 4,13',
    text: 'I tuoi germogli sono un giardino di melagrane, con i frutti più squisiti.',
    make() {
      let b = halo(500, 480, 372, 40) + corners4(60, 60, 940, 940, (k) => (k.pt(1, 0)[0] > k.pt(0, 0)[0] && k.rot ? '' : k.path('M24 24L104 24L104 104L24 104Z')));
      for (const [x, y, r, bd] of [[300, 250, -40, -0.1], [430, 150, 20, 0.1], [650, 330, 70, 0.1], [760, 470, 130, 0.1], [230, 520, -120, -0.1], [350, 800, 200, 0.1], [600, 190, -30, 0.1], [190, 380, -80, 0.1]]) b += sprig(K(x, y, 1, r), 120, 40, bd);
      b += stem('M40 990C200 760 300 560 380 420C440 320 560 240 760 210', 34, 14, { tip: 'round', per: 10 });
      b += stem('M300 560C380 590 470 640 540 700', 18, 12) + stem('M430 350C520 380 610 440 660 520', 18, 12);
      b += pome(K(330, 420, 1, -30), 104) + pome(K(668, 578, 1, 24), 110);
      const k = K(520, 760, 1, -12), cut = circD(520, 760, 96);
      b += pome(k, 126) + A.path(cut) + rosette(520, 760, 76, 6, 18, 0.66, 0.3);
      for (let i = 0; i < 6; i++) for (const [r, d] of [[38, -10], [38, 10], [57, 0]]) { const q = A.pol(520, 760, r, i * 60 - 72 + d); b += A.dot(q[0], q[1], 5); }
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-spighe', title: 'Le spighe', level: 2, ref: 'Giovanni 12,24',
    text: 'Se il chicco di grano caduto in terra muore, porta molto frutto.',
    make() {
      const cx = 500, cy = 770;
      const base = K(cx, cy).d('M-30 10L-74 150L74 150L30 10Z');
      let b = corners4(60, 60, 940, 940, (k) => (k.rot ? '' : spark(k.sub(74, 74), 44))) + halo(500, 700, 196, 34);
      b += A.path('M40 880C240 850 420 860 500 866C580 860 760 850 960 880L960 980L40 980Z');
      b += A.path(base) + A.clip(base, A.open(`M${cx - 10} ${cy}L${cx - 26} ${cy + 160}M${cx + 10} ${cy}L${cx + 26} ${cy + 160}`)) + A.open(base);
      for (const a of [-44, 44, -22, 22, 0]) {
        const k = K(cx, cy, 1, a);
        b += k.blade('M0 0L0 -240', taper(11, 9)) + wheat(k.sub(0, -236, 1.2), 4);
      }
      b += both((k) => leafB(k.d('M-14 770C-60 700 -130 660 -220 670'), 30, 0.45) + leafB(k.d('M-30 800C-110 790 -180 820 -230 880'), 30, 0.45));
      b += bow(K(cx, cy), 5);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-alloro', title: 'La corona di alloro', level: 2, ref: '1 Corinzi 9,25',
    text: 'Gli atleti corrono per una corona che appassisce; noi per una che dura per sempre.',
    make() {
      const cx = 500, cy = 470, R = 310;
      let b = corners4(60, 60, 940, 940, (k) => spark(k.sub(70, 70), 40));
      b += A.circle(cx, cy, 196) + A.clip(circD(cx, cy, 196), A.rays(cx, cy, 12, 15)) + A.open(circD(cx, cy, 196));
      b += A.path(K(cx, cy + 16).d(crossD(132, 58))) + A.path(K(cx, cy + 16).d(crossD(106, 20)));
      b += both((k) => {
        let t = '';
        for (let i = 0; i < 7; i++) {
          const a1 = 116 + i * 19.6, a2 = a1 + 9.8, p1 = A.pol(0, cy, R + 4, a1), p2 = A.pol(0, cy, R - 4, a2);
          t += sprig(k.sub(p1[0], p1[1], 1, a1 + 180 + 40), 100, 42, 0.08) + sprig(k.sub(p2[0], p2[1], 1, a2 + 180 - 40), 100, 42, -0.08);
        }
        return t;
      });
      b += A.band(circD(cx, cy, R), 10, 5);
      b += bow(K(cx, cy + R + 4), 5);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-arpa', title: 'L’arpa', level: 2, ref: 'Salmo 33,2',
    text: 'Lodate il Signore con la cetra, cantate a lui con l’arpa a dieci corde.',
    make() {
      const inside = 'M300 214C400 150 520 330 620 262C660 234 700 242 724 292C730 520 640 740 360 850L300 850Z';
      let b = A.circle(500, 480, 400) + A.circle(500, 480, 356);
      b += both((k) => sprig(k.sub(-330, 820, 1, -50), 110, 40, -0.1) + sprig(k.sub(-300, 870, 1, -84), 110, 40, -0.1) + spark(k.sub(-330, 200), 36));
      let st = '';
      for (let i = 0; i < 10; i++) st += `M${342 + i * 37} 120L${342 + i * 37} 900`;
      b += A.path(inside) + A.clip(inside, A.open(st)) + A.open(inside);
      b += A.band('M724 292C730 520 640 740 360 850', 50, 5) + A.band('M300 214C400 150 520 330 620 262C660 234 700 242 724 292', 36, 5) + A.band('M300 214L300 850', 40, 5);
      b += A.path('M246 850L700 850L724 904L222 904Z') + rose(K(300, 196), 58) + A.circle(726, 290, 34);
      b += A.rect(40, 904, 920, 76) + run(60, 922, 940, 922, 36, 12, TILE.gem);
      return A.svg(plain(34, b), { sw: 5 });
    } });

  D.push({ id: 'artnouveau-glicine', title: 'Il glicine', level: 3,
    make() {
      let b = '';
      const long = [2, 3, 2, 3, 2, 3, 2, 3, 2, 1], short = [2, 3, 2, 3, 2, 3, 2, 1];
      [150, 290, 430, 570, 710, 850].forEach((x, i) => {
        b += wisteria(K(x, 158), i === 2 || i === 3 ? short : long, 23);
      });
      b += A.rect(40, 96, 920, 60) + A.rect(40, 156, 920, 30);
      b += both((k) => leafB(k.d('M-286 930C-296 820 -316 740 -350 670'), 42, 0.36) + leafB(k.d('M-214 930C-204 820 -180 750 -140 700'), 42, 0.36) + k.blade('M-250 930C-252 840 -252 760 -250 690', taper(18, 13)) + iris(k.sub(-250, 700, 1.0)));
      b += leafB('M464 930C456 830 440 760 410 700', 42, 0.36) + leafB('M536 930C544 830 560 760 590 700', 42, 0.36) + stem('M500 930L500 640', 20, 14) + iris(K(500, 650, 1.15));
      b += A.path('M40 900C240 880 420 890 500 894C580 890 760 880 960 900L960 980L40 980Z');
      return A.svg(tiled(56, 10, TILE.bead, { div: false }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-papaveri', title: 'Campo di papaveri', level: 3, ref: 'Matteo 6,29',
    text: 'Nemmeno Salomone, con tutta la sua gloria, vestiva come uno di loro.',
    make() {
      let b = A.rays(840, 180, 16, 0) + A.circle(840, 180, 78);
      b += A.path('M40 660C240 610 420 640 560 680C700 640 860 630 960 660L960 980L40 980Z') + A.path('M40 790C240 750 460 770 640 800C780 780 880 780 960 790L960 980L40 980Z');
      for (const [x, y, r] of [[240, 760, -50], [476, 700, 60], [610, 800, -60], [760, 740, 50], [170, 850, 40], [860, 830, -40], [380, 850, 50]]) b += sprig(K(x, y, 1, r), 96, 36, 0.12);
      b += stem('M214 950C200 760 190 560 200 330', 14, 10) + stem('M446 950C440 700 436 480 440 240', 14, 10) + stem('M716 950C736 760 724 520 700 300', 14, 10) +
        stem('M340 950C344 820 336 680 330 540', 14, 10) + stem('M590 950C600 800 596 640 590 480', 14, 10) + stem('M810 950C826 820 824 680 820 540', 14, 10);
      b += stem('M520 950C530 860 520 800 490 770C470 754 450 770 452 792', 10, 9) + poppyBud(K(452, 790, 0.9, 6));
      b += stem('M660 950C660 880 650 800 640 720', 10, 8) + poppyPod(K(640, 722, 0.9));
      b += stem('M140 950C136 880 128 820 120 760', 10, 8) + poppyPod(K(120, 762, 0.9, -8));
      for (const [x, y, r] of [[200, 330, 10], [440, 240, -8], [700, 300, 14], [330, 540, -14], [590, 480, 6], [820, 540, 20]]) b += poppy(K(x, y, 0.8, r));
      b += A.path('M40 920C240 900 420 910 500 914C580 910 760 900 960 920L960 980L40 980Z');
      return A.svg(tiled(56, 9, TILE.bud, { div: 's' }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-girasole', title: 'Il girasole', level: 3,
    make() {
      const cx = 500, cy = 420;
      let b = A.rays(cx, cy, 16, 11.25);
      b += both((k) => leafB(k.d('M-20 900C-120 880 -260 800 -330 660'), 130, 0.5) + leafB(k.d('M-30 940C-140 950 -250 930 -340 880'), 70, 0.5));
      b += stem('M500 960L500 700', 40, 32);
      for (let i = 0; i < 16; i++) b += A.path(fanD(cx, cy, i * 22.5 + 11.25, 11.25, 336, 0, 0.7));
      for (let i = 0; i < 16; i++) b += A.path(fanD(cx, cy, i * 22.5, 11.25, 300, 0, 0.66));
      b += A.circle(cx, cy, 170) + ringBand(cx, cy, 116, 170, 16, TILE.bead) + A.circle(cx, cy, 116) + rosette(cx, cy, 104, 8, 0, 0.7, 0.34);
      return A.svg(tiled(56, 9, TILE.gem, { div: false }, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-rosone', title: 'Il rosone', level: 3, ref: 'Salmo 27,4',
    text: 'Una cosa ho chiesto al Signore: abitare nella sua casa e gustare la sua bellezza.',
    make() {
      const c = 500;
      let b = corners4(60, 60, 940, 940, (k) => ginkgo(k.sub(30, 30, 0.9, 135)));
      b += A.circle(c, c, 430) + ringBand(c, c, 376, 430, 24, TILE.lens, { div: false }) + A.circle(c, c, 376);
      for (let i = 0; i < 8; i++) {
        const a = i * 45, k = K(c, c, 1, a);
        b += A.path(fanD(c, c, a, 22.5, 368, 0, 0.74));
        b += i % 2 ? sprig(k.sub(-30, -150, 1, -24), 70, 30, 0) + sprig(k.sub(30, -150, 1, 24), 70, 30, 0) + k.blade('M0 -130L0 -236', taper(12, 10)) + tulip(k.sub(0, -230, 0.78))
          : k.blade('M0 -130L0 -210', taper(12, 10)) + rosette(k.pt(0, -250)[0], k.pt(0, -250)[1], 56, 6, a);
      }
      b += A.circle(c, c, 134) + rose(K(c, c), 112);
      return A.svg(plain(34, b), { sw: 4.5 });
    } });

  D.push({ id: 'artnouveau-albero-vita', title: 'L’albero della vita', level: 3, ref: 'Apocalisse 22,2',
    text: 'L’albero della vita dà dodici raccolti, e le sue foglie guariscono le nazioni.',
    make() {
      let b = A.path('M40 850C240 820 420 830 500 836C580 830 760 820 960 850L960 980L40 980Z');
      b += both((k) => {
        const flip = k.pt(1, 0)[0] < k.pt(0, 0)[0];
        let t = '';
        for (const [u, v, d, L, k0, k1, w] of [[-24, 770, -174, 800, 0.032, 0.8, 28], [-18, 600, -160, 700, 0.048, 0.96, 25], [-12, 430, -140, 500, 0.08, 1.12, 22]]) {
          const wp = kwhip(k, u, v, d, L, k0, k1), sd = flip ? 1 : -1, e = wp.pts[wp.pts.length - 1], f = along(wp.pts, 0.24).sub(0, 0, 1, -sd * 90).pt(0, -52);
          t += sprig(along(wp.pts, 0.12).sub(0, 0, 1, sd * 64), 70, 30, 0) + sprig(along(wp.pts, 0.34).sub(0, 0, 1, sd * 64), 70, 30, 0) + sprig(along(wp.pts, 0.5).sub(0, 0, 1, -sd * 64), 60, 28, 0);
          t += tendril(wp.pts, w, 9) + A.circle(e[0], e[1], 25) + (L > 320 ? A.circle(f[0], f[1], 24) : '');
        }
        return t;
      });
      b += A.path('M436 860C470 760 480 560 482 240L518 240C520 560 530 760 564 860Z');
      b += rosette(500, 176, 92, 8, 0, 0.66, 0.34);
      b += rosette(170, 880, 44, 6, 0) + rosette(830, 880, 44, 6, 20) + rosette(320, 900, 38, 6, 10) + rosette(680, 900, 38, 6, 40);
      return A.svg(tiled(56, 9, TILE.lens, null, b), { sw: 4.5 });
    } });

  ADC.addDrawings('artnouveau', D);
})();
