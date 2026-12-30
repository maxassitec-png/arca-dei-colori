/* Arca dei Colori — stile Botanica: le piante della Bibbia e del giardino, disegnate come le tavole di un erbario.
   In testa al file c'è il "kit delle piante" (A.piante): foglie, petali, fiori, gambi, frutti, farfalle.
   Lo usa anche js/stili/floreale.js: questo file va caricato PRIMA di quello. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI;
  const P = (A.piante = {});
  const rad = (d) => (d * PI) / 180;
  const pt = (p) => n(p[0]) + ' ' + n(p[1]);

  /* ================= 1. Riferimenti e curve ================= */
  /* Riferimento locale: origine in (x, y); il "su" locale (0, -1) guarda verso deg gradi
     (0 = in alto, 90 = a destra, 180 = in basso, -90 = a sinistra); s = scala; flip = specchiato. */
  const F = (P.F = function (x, y, deg, s, flip) {
    const c = Math.cos(rad(deg || 0)), sn = Math.sin(rad(deg || 0)), f = flip ? -1 : 1;
    s = s == null ? 1 : s;
    return [s * c * f, s * sn * f, -s * sn, s * c, x, y];
  });
  const mul = (P.mul = (m, k) => [m[0] * k[0] + m[2] * k[1], m[1] * k[0] + m[3] * k[1], m[0] * k[2] + m[2] * k[3], m[1] * k[2] + m[3] * k[3],
    m[0] * k[4] + m[2] * k[5] + m[4], m[1] * k[4] + m[3] * k[5] + m[5]]);
  const ap = (P.ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  P.sub = (m, x, y, deg, s, flip) => mul(m, F(x, y, deg, s, flip));
  /* schiaccia di k lungo la direzione deg: un fiore visto di scorcio */
  P.squash = (m, k, deg) => mul(m, mul(F(0, 0, deg || 0, 1), mul([1, 0, 0, k, 0, 0], F(0, 0, -(deg || 0), 1))));
  /* direzione (vettore) di un angolo */
  const dir = (P.dir = (deg) => [Math.sin(rad(deg)), -Math.cos(rad(deg))]);

  function world(pts, m) {
    if (!m) return pts;
    return pts.map((p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5], p[2]]);
  }
  /* Curva morbida per una fila di punti [x, y, spigolo?]: i punti con spigolo = 1 restano a punta. */
  function segments(q, closed) {
    const N = q.length, K = 0.36, out = [];
    const get = (i) => (closed ? q[((i % N) + N) % N] : q[Math.max(0, Math.min(N - 1, i))]);
    const tan = (i) => {
      const p = get(i);
      if (p[2]) return null;
      const a = get(i - 1), b = get(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [dx / l, dy / l];
    };
    for (let i = 0, S = closed ? N : N - 1; i < S; i++) {
      const p1 = get(i), p2 = get(i + 1), L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * K, t1 = tan(i), t2 = tan(i + 1);
      if (!t1 && !t2) { out.push([p1, null, null, p2]); continue; }
      const c1 = t1 ? [p1[0] + t1[0] * L, p1[1] + t1[1] * L] : null, c2 = t2 ? [p2[0] - t2[0] * L, p2[1] - t2[1] * L] : null;
      out.push([p1, c1 || [p1[0] + (c2[0] - p1[0]) * 0.4, p1[1] + (c2[1] - p1[1]) * 0.4], c2 || [p2[0] + (c1[0] - p2[0]) * 0.4, p2[1] + (c1[1] - p2[1]) * 0.4], p2]);
    }
    return out;
  }
  P.d = function (pts, closed, m) {
    const q = world(pts, m), S = segments(q, closed);
    let d = 'M' + pt(q[0]);
    for (const s of S) d += s[1] ? 'C' + pt(s[1]) + ' ' + pt(s[2]) + ' ' + pt(s[3]) : 'L' + pt(s[3]);
    return d + (closed ? 'Z' : '');
  };
  P.shape = (pts, m, extra) => A.path(P.d(pts, true, m), extra);
  P.line = (pts, m, extra) => A.open(P.d(pts, false, m), extra);
  /* la stessa curva, ma come fila fitta di punti */
  P.sample = function (pts, closed, step, m) {
    const q = world(pts, m), S = segments(q, closed), out = [[q[0][0], q[0][1]]];
    for (const s of S) {
      const k = Math.max(1, Math.ceil(Math.hypot(s[3][0] - s[0][0], s[3][1] - s[0][1]) / (step || 6)));
      for (let j = 1; j <= k; j++) {
        const t = j / k, u = 1 - t;
        if (!s[1]) out.push([s[0][0] + (s[3][0] - s[0][0]) * t, s[0][1] + (s[3][1] - s[0][1]) * t]);
        else out.push([u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0],
          u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1]]);
      }
    }
    if (closed) out.pop();
    return out;
  };
  /* cerchio/ellisse dentro un riferimento (resta giusto anche se il riferimento è schiacciato) */
  const circ = (P.circ = function (m, cx, cy, rx, ry, extra) {
    ry = ry == null ? rx : ry;
    const k = 0.5523, q = (x, y) => pt(ap(m, cx + x * rx, cy + y * ry));
    return A.path(`M${q(1, 0)}C${q(1, k)} ${q(k, 1)} ${q(0, 1)}C${q(-k, 1)} ${q(-1, k)} ${q(-1, 0)}C${q(-1, -k)} ${q(-k, -1)} ${q(0, -1)}C${q(k, -1)} ${q(1, -k)} ${q(1, 0)}Z`, extra);
  });
  /* tracciato scritto a mano (comandi assoluti M L C Q Z) portato in un riferimento */
  P.tf = function (d, m) {
    return d.replace(/([MLCQZ])([^MLCQZ]*)/g, (all, cmd, args) => {
      if (cmd === 'Z') return 'Z';
      const v = args.trim().split(/[\s,]+/).map(Number), out = [];
      for (let i = 0; i + 1 < v.length; i += 2) out.push(pt(ap(m, v[i], v[i + 1])));
      return cmd + out.join(' ');
    });
  };

  /* Piega una forma lunga 1 (dalla base in (0,0) alla punta in (0,-1)) lungo un arco che gira in tutto di `turn` gradi. */
  const bend = (P.bend = function (pts, turn) {
    const b = rad(turn || 0);
    if (Math.abs(b) < 1e-3) return pts;
    const R = 1 / b;
    return pts.map((p) => {
      const th = b * -p[1];
      return [R * (1 - Math.cos(th)) + p[0] * Math.cos(th), -R * Math.sin(th) + p[0] * Math.sin(th), p[2]];
    });
  });
  /* Punto lungo un arco che parte da (x, y) verso deg, lungo L, e gira in tutto di `turn` gradi: [x, y, direzione] */
  const arcAt = (P.arcAt = function (x, y, deg, L, turn, t) {
    const b = rad(turn || 0), a0 = rad(deg);
    if (Math.abs(b) < 1e-3) return [x + Math.sin(a0) * L * t, y - Math.cos(a0) * L * t, deg];
    const R = L / b, th = b * t, lx = R * (1 - Math.cos(th)), ly = -R * Math.sin(th), c = Math.cos(a0), s = Math.sin(a0);
    return [x + lx * c - ly * s, y + lx * s + ly * c, deg + (turn || 0) * t];
  });
  P.arc = function (x, y, deg, L, turn, k) {
    const out = [];
    k = k || 4;
    for (let i = 0; i <= k; i++) { const p = arcAt(x, y, deg, L, turn, i / k); out.push([p[0], p[1]]); }
    return out;
  };

  /* Nastro di larghezza variabile lungo una linea (rami, fili d'erba, tronchi).
     spine = punti; wf = mezza larghezza: numero, [inizio, fine] oppure funzione di t (0–1); o.cap = 'round' per la punta tonda */
  P.ribbonD = function (spine, wf, o) {
    o = o || {};
    const poly = P.sample(spine, false, 5), N = poly.length, cum = [0];
    for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    const total = cum[N - 1] || 1;
    const w = typeof wf === 'function' ? wf : Array.isArray(wf) ? (t) => wf[0] + (wf[1] - wf[0]) * t : () => wf;
    const stepN = Math.max(1, Math.round((o.node || 24) / 5)), idx = [];
    for (let i = 0; i < N - 1; i += stepN) idx.push(i);
    if (idx.length > 1 && N - 1 - idx[idx.length - 1] < stepN * 0.6) idx.pop();
    idx.push(N - 1);
    const Lp = [], Rp = [];
    let tx = 0, ty = -1;
    for (const i of idx) {
      const a = poly[Math.max(0, i - 1)], b = poly[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      tx = dx / l; ty = dy / l;
      const hw = w(cum[i] / total);
      Lp.push([poly[i][0] + ty * hw, poly[i][1] - tx * hw]);
      Rp.push([poly[i][0] - ty * hw, poly[i][1] + tx * hw]);
    }
    const pts = [], last = Lp.length - 1, w0 = w(0), w1 = w(1);
    if (w0 > 0.6) { Lp[0][2] = 1; Rp[0][2] = 1; }
    for (let i = 0; i <= last; i++) {
      if (i === 0 && w0 <= 0.6) { pts.push([poly[0][0], poly[0][1], 1]); continue; }
      if (i === last && w1 <= 0.6) { pts.push([poly[N - 1][0], poly[N - 1][1], o.cap === 'round' ? 0 : 1]); continue; }
      if (i === last && o.cap !== 'round') Lp[i][2] = 1;
      pts.push(Lp[i]);
    }
    if (w1 > 0.6 && o.cap === 'round') pts.push([poly[N - 1][0] + tx * w1 * 0.95, poly[N - 1][1] + ty * w1 * 0.95]);
    for (let i = last; i >= 0; i--) {
      if ((i === 0 && w0 <= 0.6) || (i === last && w1 <= 0.6)) continue;
      if (i === last && o.cap !== 'round') Rp[i][2] = 1;
      pts.push(Rp[i]);
    }
    return P.d(pts, true);
  };
  P.ribbon = (spine, wf, o) => A.path(P.ribbonD(spine, wf, o));
  /* gambo di larghezza costante, con il contorno */
  P.stem = (pts, w, sw) => A.band(P.d(pts, false), w, sw || 4.5);

  /* Dentini lungo un contorno chiuso (foglie seghettate). poly = fila fitta di punti che parte dalla base. */
  function serrate(poly, len, depth, sym) {
    const N = poly.length, cum = [0];
    let area = 0;
    for (let i = 0; i < N; i++) {
      const a = poly[i], b = poly[(i + 1) % N];
      area += a[0] * b[1] - b[0] * a[1];
      cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const T = cum[N], sg = area > 0 ? 1 : -1, k = Math.max(4, Math.round(T / len / 2) * 2), tl = T / k, out = [];
    let j = 0;
    const at = (s) => {
      while (j < N - 1 && cum[j + 1] < s) j++;
      const a = poly[j], b = poly[(j + 1) % N], l = cum[j + 1] - cum[j] || 1, u = (s - cum[j]) / l;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    for (let i = 0; i < k; i++) {
      const s0 = i * tl, v = at(s0);
      out.push([v[0], v[1], 1]);
      const st = s0 + tl * (sym ? 0.5 : i < k / 2 ? 0.7 : 0.3), q = at(st);
      const fade = Math.min(1, Math.min(st, T - st, sym ? T : Math.abs(st - T / 2) + tl * 0.4) / (tl * (sym ? 2.6 : 1.1)));
      out.push([q[0] + q[3] * sg * depth * fade, q[1] - q[2] * sg * depth * fade, 1]);
    }
    return out;
  }
  P.serrate = serrate;

  /* ================= 2. Foglie ================= */
  /* profili: [quanto in alto (0 base – 1 punta), mezza larghezza] rispetto alla lunghezza */
  const LEAF = (P.LEAF = {
    olivo: { p: [[0.1, 0.05], [0.3, 0.09], [0.55, 0.105], [0.8, 0.075], [0.94, 0.035]] },
    lancia: { p: [[0.08, 0.06], [0.25, 0.12], [0.45, 0.14], [0.7, 0.1], [0.9, 0.04]] },
    ovale: { p: [[0.07, 0.08], [0.22, 0.18], [0.42, 0.22], [0.65, 0.18], [0.86, 0.08]] },
    largo: { p: [[0.05, 0.11], [0.17, 0.25], [0.36, 0.32], [0.58, 0.28], [0.79, 0.16], [0.93, 0.05]] },
    tondo: { p: [[0.04, 0.15], [0.14, 0.31], [0.34, 0.41], [0.58, 0.39], [0.79, 0.26], [0.93, 0.1]] },
    cuore: { p: [[-0.07, 0.17], [-0.03, 0.34], [0.13, 0.45], [0.37, 0.42], [0.61, 0.28], [0.84, 0.11]] },
    spatola: { p: [[0.1, 0.1], [0.3, 0.2], [0.55, 0.27], [0.8, 0.26], [0.95, 0.15]], round: 1 },
    goccia: { p: [[0.05, 0.14], [0.16, 0.26], [0.34, 0.27], [0.58, 0.18], [0.82, 0.07]] }
  });
  /* Foglia semplice. o: w (più larga/stretta), bend (gradi di curva), rib (0 niente, 1 nervatura corta, 2 nervatura intera
     che divide la foglia in due zone), veins (coppie di nervature laterali), teeth (lunghezza dei dentini), flip */
  P.leaf = function (x, y, deg, L, kind, o) {
    o = o || {};
    const pr = LEAF[kind] || LEAF.ovale, W = o.w || 1, m = F(x, y, deg, L, o.flip), B = o.bend || 0, q = pr.p;
    const wAt = (t) => {
      let a = [0, 0], b = [1, 0];
      for (const e of q) { if (e[0] <= t) a = e; else { b = e; break; } }
      if (a === q[q.length - 1]) b = [1, 0];
      return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0] || 1);
    };
    let pts = [[0, 0, 1]];
    for (const e of q) pts.push([-e[1] * W, -e[0]]);
    pts.push([0, -1, pr.round ? 0 : 1]);
    for (let i = q.length - 1; i >= 0; i--) pts.push([q[i][1] * W, -q[i][0]]);
    pts = bend(pts, B);
    let t;
    if (o.teeth) {
      const z = serrate(P.sample(pts, true, 4, m), o.teeth, o.teeth * 0.36);
      t = A.path('M' + z.map(pt).join('L') + 'Z');
    } else t = P.shape(pts, m);
    const rib = o.rib == null ? (L > 64 ? 1 : 0) : o.rib, nv = o.veins == null ? (L > 150 ? 3 : L > 105 ? 2 : 0) : o.veins;
    let thin = '';
    if (rib) {
      const e = rib === 2 ? 1 : 0.82, rp = P.line(bend([[0, 0], [0, -e * 0.33], [0, -e * 0.66], [0, -e]], B), m);
      if (rib === 2) t += rp.replace('/>', ' stroke-width="4"/>'); else thin += rp;
    }
    for (let i = 0; i < nv; i++) {
      const t0 = 0.15 + (i * 0.6) / nv, t1 = t0 + 0.17, wv = wAt(t1) * W * 0.62;
      for (const g of [-1, 1]) thin += P.line(bend([[g * Math.min(wv * 0.3, 6 / L), -(t0 + 0.02)], [g * wv * 0.6, -(t0 + 0.1)], [g * wv, -t1]], B), m);
    }
    return t + (thin ? A.thin(thin, 3) : '');
  };
  /* Foglia a lobi che partono a ventaglio dal picciolo (vite, fico, edera, zucca).
     lobes = [[direzione, lunghezza, mezza larghezza, a punta?, dove è più larga]] per il lobo centrale e per quelli di destra
     (quelli di sinistra sono lo specchio). o: sinus (profondità delle insenature, 0–1), sharp, teeth, veins, flip */
  P.lobed = function (x, y, deg, L, lobes, o) {
    o = o || {};
    const all = lobes.slice(1).reverse().map((l) => [-l[0], l[1], l[2], l[3], l[4]]).concat(lobes);
    const m = F(x, y, deg, L, o.flip), sin = o.sinus == null ? 0.45 : o.sinus, pts = [[0, 0, 1]];
    let thin = '';
    all.forEach((l, i) => {
      const h = rad(l[0]), dx = Math.sin(h), dy = -Math.cos(h), lx = -Math.cos(h), ly = -Math.sin(h), wa = l[4] || 0.55, len = l[1];
      const gapL = i ? l[0] - all[i - 1][0] : 2 * (180 + l[0]), gapR = i < all.length - 1 ? all[i + 1][0] - l[0] : 2 * (180 - l[0]);
      const wL = Math.min(l[2], Math.tan(rad(Math.min(80, 0.4 * gapL))) * wa * len), wR = Math.min(l[2], Math.tan(rad(Math.min(80, 0.4 * gapR))) * wa * len), w = Math.min(wL, wR);
      const f1 = [dx * len * wa + lx * wL, dy * len * wa + ly * wL];
      if (i === 0 && f1[1] > 0.05) pts.push([Math.min(f1[0] * 0.8, -0.08), f1[1] * 0.38]);
      pts.push(f1);
      if (l[3]) pts.push([dx * len, dy * len, 1]);
      else pts.push([dx * len * 0.92 + lx * w * 0.55, dy * len * 0.92 + ly * w * 0.55], [dx * len, dy * len], [dx * len * 0.92 - lx * w * 0.55, dy * len * 0.92 - ly * w * 0.55]);
      const f2 = [dx * len * wa - lx * wR, dy * len * wa - ly * wR];
      pts.push(f2);
      if (i === all.length - 1 && f2[1] > 0.05) pts.push([Math.max(f2[0] * 0.8, 0.08), f2[1] * 0.38]);
      if (i < all.length - 1) {
        const nx = all[i + 1], hb = rad((l[0] + nx[0]) / 2), rs = sin * Math.min(len, nx[1]);
        pts.push([Math.sin(hb) * rs, -Math.cos(hb) * rs, o.sharp ? 1 : 0]);
      }
      if (o.veins !== 0) thin += P.line([[dx * len * 0.1, dy * len * 0.1], [dx * len * 0.4, dy * len * 0.4], [dx * len * 0.76, dy * len * 0.76]], m);
    });
    let t;
    if (o.teeth) {
      const z = serrate(P.sample(pts, true, 4, m), o.teeth, o.teeth * 0.36, true);
      t = A.path('M' + z.map(pt).join('L') + 'Z');
    } else t = P.shape(pts, m);
    return t + (thin ? A.thin(thin, 3) : '');
  };
  const LOBI = (P.LOBI = {
    vite: [[0, 1, 0.26, 1, 0.74], [56, 0.9, 0.26, 1, 0.74], [124, 0.68, 0.24, 1, 0.66]],
    fico: [[0, 1, 0.17, 0, 0.62], [52, 0.86, 0.16, 0, 0.62], [112, 0.56, 0.16, 0, 0.6]],
    edera: [[0, 1, 0.3, 1, 0.5], [64, 0.8, 0.26, 1, 0.52], [118, 0.52, 0.22, 1, 0.56]],
    zucca: [[0, 1, 0.12, 1, 0.88], [58, 0.92, 0.12, 1, 0.88], [116, 0.76, 0.12, 1, 0.86]],
    acero: [[0, 1, 0.2, 1, 0.5], [50, 0.9, 0.18, 1, 0.5], [100, 0.6, 0.15, 1, 0.5]]
  });
  P.vineLeaf = (x, y, deg, L, o) => P.lobed(x, y, deg, L, LOBI.vite, Object.assign({ sinus: 0.66, teeth: L > 110 ? 17 : 0 }, o));
  P.figLeaf = (x, y, deg, L, o) => P.lobed(x, y, deg, L, LOBI.fico, Object.assign({ sinus: 0.3 }, o));
  P.ivyLeaf = (x, y, deg, L, o) => P.lobed(x, y, deg, L, LOBI.edera, Object.assign({ sinus: 0.74 }, o));
  P.gourdLeaf = (x, y, deg, L, o) => P.lobed(x, y, deg, L, LOBI.zucca, Object.assign({ sinus: 0.78 }, o));

  /* Foglia a lobi lungo la nervatura (quercia; con sharp = 1 papavero, cardo, tarassaco).
     o: lobes (per lato), w, depth (0–1), sharp, bend, skew, rib */
  P.oak = function (x, y, deg, L, o) {
    o = o || {};
    const k = o.lobes || 4, W = o.w || 0.3, dp = o.depth == null ? 0.5 : o.depth, m = F(x, y, deg, L, o.flip);
    const env = (t) => W * Math.pow(Math.sin(PI * Math.pow(t, o.skew || 0.8)), 0.6), side = [];
    for (let i = 0; i < k; i++) {
      const ts = (i + 0.05) / (k + 0.5), tl = (i + 0.58) / (k + 0.5);
      if (i) side.push([env(ts) * (1 - dp) + 0.02, ts, 0]);
      side.push([env(tl), tl + (o.sharp ? 0.05 : 0), o.sharp ? 1 : 0]);
    }
    side.push([env((k + 0.05) / (k + 0.5)) * (1 - dp) + 0.03, (k + 0.05) / (k + 0.5), 0]);
    if (!o.sharp) side.push([W * 0.34, 0.96, 0]);
    let pts = [[0, 0, 1]];
    for (const e of side) pts.push([-e[0], -e[1], e[2]]);
    pts.push([0, -1.01, o.sharp ? 1 : 0]);
    for (let i = side.length - 1; i >= 0; i--) pts.push([side[i][0], -side[i][1], side[i][2]]);
    pts = bend(pts, o.bend || 0);
    let t = P.shape(pts, m), thin = '';
    const rib = o.rib == null ? 1 : o.rib;
    if (rib) {
      const e = rib === 2 ? 1 : 0.86, rp = P.line(bend([[0, 0], [0, -e * 0.33], [0, -e * 0.66], [0, -e]], o.bend || 0), m);
      if (rib === 2) t += rp.replace('/>', ' stroke-width="4"/>'); else thin += rp;
    }
    if (o.veins) for (let i = 0; i < k; i++) {
      const tl = (i + 0.58) / (k + 0.5), w = env(tl) * 0.6;
      for (const g of [-1, 1]) thin += P.line(bend([[g * Math.min(w * 0.3, 6 / L), -(tl - 0.11)], [g * w, -(tl + (o.sharp ? 0.03 : 0))]], o.bend || 0), m);
    }
    return t + (thin ? A.thin(thin, 3) : '');
  };
  /* Foglia composta: un asse con le foglioline ai lati (rosa, noce, carrubo, acacia, felce).
     o: pairs, kind, ll (lunghezza delle foglioline rispetto a L), ang, bend, w, end (fogliolina in punta), from, teeth, taper, rib,
     pet (piccioletto di ogni fogliolina: evita le fessure contro l'asse) */
  P.pinnate = function (x, y, deg, L, o) {
    o = o || {};
    const k = o.pairs || 4, B = o.bend || 0, ll = (o.ll || 0.3) * L, ang = o.ang || 58, from = o.from == null ? 0.26 : o.from;
    const tip = arcAt(x, y, deg, L * (o.end === false ? 1 : 0.88), B * (o.end === false ? 1 : 0.88), 1);
    let t = P.line(P.arc(x, y, deg, L * (o.end === false ? 1 : 0.88), B * (o.end === false ? 1 : 0.88), 5));
    const lo = { w: o.w, rib: o.rib == null ? 0 : o.rib, veins: 0, teeth: o.teeth };
    const to = o.to || (o.end === false ? 0.97 : 0.74);
    for (let i = 0; i < k; i++) {
      const u = k === 1 ? from : from + ((to - from) * i) / (k - 1), p = arcAt(x, y, deg, L, B, u);
      const sc = o.taper === false ? 1 : o.taper === 2 ? 1 - (1 - (o.tmin || 0.25)) * Math.pow(u, 1.5) : 1 - 0.3 * Math.abs(u - 0.5) * 2 * (u > 0.5 ? 1 : 0.5);
      for (const g of [-1, 1]) {
        const q = o.alt && g > 0 ? arcAt(x, y, deg, L, B, Math.min(0.98, u + (to - from) / (k - 1 || 1) / 2)) : p;
        const ha = q[2] + g * (ang - (o.close || 0) * u), pd = dir(ha), pet = o.pet == null ? 9 : o.pet;
        if (pet) t += A.open(`M${n(q[0])} ${n(q[1])}L${n(q[0] + pd[0] * pet)} ${n(q[1] + pd[1] * pet)}`);
        t += P.leaf(q[0] + pd[0] * pet, q[1] + pd[1] * pet, ha, ll * sc, o.kind || 'ovale', Object.assign({ bend: g * (o.lbend == null ? -12 : o.lbend) }, lo));
      }
    }
    if (o.end !== false) t += P.leaf(tip[0], tip[1], tip[2], ll * (o.endScale || 1), o.kind || 'ovale', lo);
    return t;
  };
  /* Filo d'erba / foglia a nastro (grano, giglio, iris, tulipano, cipolla). W = mezza larghezza massima */
  P.blade = function (x, y, deg, L, W, turn, o) {
    o = o || {};
    const wf = (t) => W * (t < 0.3 ? (o.base == null ? 0.62 : o.base) + (1 - (o.base == null ? 0.62 : o.base)) * (t / 0.3) : 1 - Math.pow((t - 0.3) / 0.7, o.pow || 2.6));
    let t = P.ribbon(P.arc(x, y, deg, L, turn, 6), wf, { node: Math.max(18, L / 9), cap: 'round' });
    if (o.rib !== 0) t += A.thin(P.line(P.arc(x, y, deg, L * 0.8, turn * 0.8, 5)), 3);
    return t;
  };
  /* Fronda di palma / piuma: nastro con il bordo a pettine. spine = punti; W = mezza larghezza; teeth = dentoni per lato */
  P.frond = function (spine, W, teeth, o) {
    o = o || {};
    const poly = P.sample(spine, false, 5), N = poly.length, cum = [0];
    for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    const T = cum[N - 1];
    let j = 0;
    const at = (s) => {
      s = Math.max(0, Math.min(T, s));
      if (s < cum[j]) j = 0;
      while (j < N - 2 && cum[j + 1] < s) j++;
      const a = poly[j], b = poly[j + 1], l = cum[j + 1] - cum[j] || 1, u = (s - cum[j]) / l;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const wf = o.wf || ((t) => Math.pow(Math.sin(PI * Math.pow(t, 0.7)), 0.5)), from = o.from == null ? 0.1 : o.from, lean = o.lean == null ? 0.6 : o.lean;
    const side = (g) => {
      const out = [];
      for (let i = 0; i < teeth; i++) {
        const u0 = from + ((1 - from) * i) / teeth, u1 = from + ((1 - from) * (i + 1)) / teeth, v = at(u0 * T), q = at((u0 + (u1 - u0) * (lean + 0.5)) * T);
        const wv = W * 0.3 * Math.min(1, wf(u0) + 0.3), wt = W * wf((u0 + u1) / 2);
        out.push([v[0] + g * v[3] * wv, v[1] - g * v[2] * wv, 1], [q[0] + g * q[3] * wt, q[1] - g * q[2] * wt, 1]);
      }
      return out;
    };
    const b = at(from * T * 0.7), e = at(T), l = side(1), r = side(-1).reverse();
    const pts = [[b[0], b[1], 1]].concat(l, [[e[0], e[1], 1]], r);
    return A.path('M' + pts.map(pt).join('L') + 'Z') + (o.rib === 0 ? '' : A.open(P.d(spine, false), o.rib === 1 ? 'stroke-width="3"' : 'stroke-width="4"'));
  };
  /* viticcio: una linea che finisce a ricciolo */
  P.tendril = function (x, y, deg, L, turns, o) {
    o = o || {};
    const pts = [], g = o.flip ? -1 : 1, K = 26, d0 = dir(deg), nx = -d0[1] * g, ny = d0[0] * g, r0 = L * 0.24;
    const ex = x + d0[0] * L * 0.62, ey = y + d0[1] * L * 0.62;
    pts.push([x, y], [x + d0[0] * L * 0.3 - nx * L * 0.07, y + d0[1] * L * 0.3 - ny * L * 0.07]);
    for (let i = 0; i <= K; i++) {
      const u = i / K, a = u * (turns || 1.6) * 2 * PI, r = r0 * (1 - 0.74 * u);
      pts.push([ex + nx * r0 - nx * Math.cos(a) * r + d0[0] * Math.sin(a) * r, ey + ny * r0 - ny * Math.cos(a) * r + d0[1] * Math.sin(a) * r]);
    }
    return A.open(P.d(pts, false), 'stroke-width="' + (o.sw || 4) + '"');
  };

  /* ================= 3. Petali e fiori visti di fronte ================= */
  /* petali stretti: base nell'origine, punta in (0,-1), mezza larghezza 1 */
  const PET = (P.PET = {
    ovale: [[0, 0, 1], [-0.55, -0.25], [-1, -0.6], [-0.62, -0.93], [0, -1], [0.62, -0.93], [1, -0.6], [0.55, -0.25]],
    punta: [[0, 0, 1], [-0.6, -0.22], [-1, -0.5], [-0.6, -0.82], [0, -1, 1], [0.6, -0.82], [1, -0.5], [0.6, -0.22]],
    lancia: [[0, 0, 1], [-0.7, -0.18], [-1, -0.4], [-0.66, -0.74], [0, -1, 1], [0.66, -0.74], [1, -0.4], [0.7, -0.18]],
    raggio: [[0, 0, 1], [-0.7, -0.3], [-0.96, -0.6], [-1, -0.82], [-0.7, -0.97], [0, -1.02], [0.7, -0.97], [1, -0.82], [0.96, -0.6], [0.7, -0.3]],
    goccia: [[0, 0, 1], [-0.34, -0.3], [-0.84, -0.66], [-0.86, -0.88], [-0.5, -1], [0, -0.97], [0.5, -1], [0.86, -0.88], [0.84, -0.66], [0.34, -0.3]]
  });
  /* petali larghi, a ventaglio: mezza apertura alpha (gradi). stile: tondo, cuore (con la tacca), rosa (con la punta), riccio (ondulato) */
  const FAN = { tondo: 1, cuore: 1, rosa: 1, riccio: 1 };
  P.fanPts = function (alpha, style, L) {
    const a = rad(alpha), q = (th, rho, c) => [Math.sin(th) * rho * L, -Math.cos(th) * rho * L, c || 0];
    const top = style === 'cuore' ? [q(-a * 0.42, 1.02), q(0, 0.87, 1), q(a * 0.42, 1.02)]
      : style === 'rosa' ? [q(-a * 0.4, 1), q(0, 1.06, 1), q(a * 0.4, 1)]
        : style === 'riccio' ? [q(-a * 0.5, 0.97), q(-a * 0.25, 1.03), q(0, 0.96), q(a * 0.25, 1.03), q(a * 0.5, 0.97)]
          : [q(-a * 0.38, 1), q(0, 1.01), q(a * 0.38, 1)];
    return [[0, 0, 1], q(-a * 0.9, 0.4), q(-a, 0.8), q(-a * 0.76, style === 'riccio' ? 1.01 : 0.96)].concat(top, [q(a * 0.76, style === 'riccio' ? 1.01 : 0.96), q(a, 0.8), q(a * 0.9, 0.4)]);
  };
  /* un petalo stretto: base a distanza r0 dal centro, lungo L verso l'alto, mezza larghezza W */
  P.petalPts = (kind, L, W, r0) => (PET[kind] || PET.ovale).map((p) => [p[0] * W, p[1] * L - (r0 || 0), p[2]]);
  P.petal = (m, kind, L, W, r0) => P.shape(P.petalPts(kind, L, W, r0), m);

  function centre(m, R, c) {
    if (!c) return '';
    if (typeof c === 'function') return c(m, R);
    const type = c[0], r = c[1] * R;
    let t = '', dots = '', thin = '';
    if (type === 'disco') {
      t += circ(m, 0, 0, r);
      if (c[2]) t += circ(m, 0, 0, r * c[2]);
    } else if (type === 'stami') {
      /* ['stami', r del bottone, quanti (o elenco di direzioni), r dove arrivano, primo angolo] */
      const hs = Array.isArray(c[2]) ? c[2] : [], r2 = (c[3] || c[1] * 2.2) * R;
      if (!Array.isArray(c[2])) for (let i = 0, k = c[2] || 10; i < k; i++) hs.push((c[4] || 0) + (i * 360) / k);
      for (let i = 0; i < hs.length; i++) {
        const d = dir(hs[i]), rr = r2 * (i % 2 ? 0.8 : 1), q = ap(m, d[0] * rr, d[1] * rr), o = ap(m, d[0] * r * 0.8, d[1] * r * 0.8);
        thin += A.open('M' + pt(o) + 'L' + pt(q));
        dots += A.dot(q[0], q[1], Math.max(2.6, R * 0.035));
      }
      t += A.thin(thin, 2.8) + dots + circ(m, 0, 0, r);
    } else if (type === 'semi') {
      /* girasole: due cerchi e una corona di puntini */
      t += circ(m, 0, 0, r) + circ(m, 0, 0, r * 0.56);
      const k = Math.max(8, Math.round(r / 5.5));
      for (let i = 0; i < k; i++) { const a = (i / k) * 2 * PI, q = ap(m, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); dots += A.dot(q[0], q[1], Math.max(2.4, r * 0.05)); }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI + 0.4, q = ap(m, Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26); dots += A.dot(q[0], q[1], Math.max(2.2, r * 0.045)); }
      t += dots;
    } else if (type === 'spira') {
      /* cuore della rosa: un bocciolo con una spirale */
      t += circ(m, 0, 0, r);
      const pts = [];
      for (let i = 0; i <= 12; i++) { const u = i / 12, a = u * 2.7 * PI - 1, rr = r * (0.6 - 0.48 * u); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      if (r >= 17) t += A.thin(P.line(pts, m), 3);
    } else if (type === 'punti') {
      t += circ(m, 0, 0, r);
      const k = c[2] || 6;
      for (let i = 0; i < k; i++) { const a = (i / k) * 2 * PI, q = ap(m, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5); dots += A.dot(q[0], q[1], Math.max(2.2, r * 0.09)); }
      t += dots;
    }
    return t;
  }
  P.centre = centre;
  /* Fiore visto di fronte. o: rot, tilt [k, deg], seed (piccole differenze fra i petali), crease (piega al centro dei petali),
     rings = giri di petali dal più esterno al più interno:
       [quanti, raggio (rispetto a R), tipo, larghezza (1 = i petali vicini si toccano), giro in gradi, raggio della base, 'alt']
       'alt' = prima i petali pari (dietro) poi i dispari (davanti): il fiore resta simmetrico
     c = centro: ['disco', r, r2] ['stami', r, quanti, r2] ['semi', r] ['spira', r] ['punti', r, quanti] oppure una funzione */
  P.bloom = function (x, y, R, o) {
    let m = F(x, y, o.rot || 0, 1);
    if (o.tilt) m = P.squash(m, o.tilt[0], o.tilt[1]);
    const rnd = o.seed ? A.rng(o.seed) : null;
    let t = '';
    for (const g of o.rings) {
      const cnt = g[0], rr = g[1] * R, r0 = (g[5] || 0) * R, wf = g[3] || 1.15, order = [];
      const Wp = (r0 + 0.55 * (rr - r0)) * Math.tan(PI / Math.max(cnt, 4)) * wf;
      if (g[6] === 'alt') { for (let i = 0; i < cnt; i += 2) order.push(i); for (let i = 1; i < cnt; i += 2) order.push(i); } else for (let i = 0; i < cnt; i++) order.push(i);
      let thin = '';
      for (const i of order) {
        const jl = rnd ? 1 + rnd.range(-0.04, 0.04) : 1, ja = 0;
        const pm = mul(m, F(0, 0, (g[4] || 0) + (i * 360) / cnt + ja, 1));
        t += FAN[g[2]] ? P.shape(P.fanPts((180 / cnt) * wf, g[2], rr * jl), pm) : P.petal(pm, g[2], (rr - r0) * jl, Wp, r0);
        if (o.crease) thin += A.open('M' + pt(ap(pm, 0, -(r0 + (rr - r0) * 0.42))) + 'L' + pt(ap(pm, 0, -(r0 + (rr - r0) * (o.crease === true ? 0.8 : o.crease)))));
      }
      if (thin) t += A.thin(thin, 3);
    }
    return t + centre(m, R, o.c);
  };

  /* I fiori pronti: tutti (x, y, raggio, giro in gradi, opzioni in più). */
  const FI = (P.fiori = {});
  const bloom = P.bloom, opt = (o, extra) => Object.assign(o, extra || {});
  /* giri di petali a ventaglio uno dentro l'altro: sceglie il giro di ogni anello in modo che i bordi dei petali
     non cadano mai vicino a quelli dell'anello prima (niente fessure). spec = [[quanti, raggio, stile, larghezza], ...] */
  function nest(spec) {
    const out = [];
    let prev = null;
    for (const g of spec) {
      const al = (180 / g[0]) * (g[3] || 1.3);
      let best = 0, bestD = -1;
      if (prev) for (let rot = 0; rot < 360 / g[0]; rot += 1) {
        let dmin = 999;
        for (let i = 0; i < g[0]; i++) for (const e of prev) { let d = Math.abs((((rot - al + (i * 360) / g[0] - e) % 360) + 540) % 360 - 180); if (d < dmin) dmin = d; }
        if (dmin > bestD) { bestD = dmin; best = rot; }
      }
      out.push([g[0], g[1], g[2], g[3] || 1.3, best]);
      prev = [];
      for (let i = 0; i < g[0]; i++) prev.push(best - al + (i * 360) / g[0]);
    }
    return out;
  }
  P.nest = nest;
  const ROSA = [nest([[5, 1, 'rosa', 1.32], [5, 0.76, 'rosa', 1.3], [4, 0.53, 'tondo', 1.3]]), nest([[5, 1, 'rosa', 1.32], [4, 0.66, 'tondo', 1.3]]), [[5, 1, 'tondo', 1.3]]];
  const PEONIA = [nest([[7, 1, 'riccio', 1.3], [6, 0.8, 'riccio', 1.3], [5, 0.6, 'riccio', 1.3], [4, 0.4, 'tondo', 1.3]]), nest([[6, 1, 'riccio', 1.3], [5, 0.7, 'riccio', 1.3], [4, 0.44, 'tondo', 1.3]]), nest([[6, 1, 'riccio', 1.3], [4, 0.6, 'tondo', 1.3]])];
  FI.rosa = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, seed: Math.round(x * 7 + y * 13 + R), rings: ROSA[R >= 78 ? 0 : R >= 50 ? 1 : 2], c: ['spira', R >= 78 ? 0.29 : R >= 50 ? 0.36 : 0.46] }, e));
  FI.peonia = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, seed: Math.round(x * 5 + y * 11 + R), rings: PEONIA[R >= 90 ? 0 : R >= 56 ? 1 : 2], c: ['spira', R >= 90 ? 0.2 : R >= 56 ? 0.24 : 0.32] }, e));
  FI.margherita = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[R >= 120 ? 16 : R >= 48 ? 12 : 8, 1, 'raggio', 1.22]], c: ['disco', R >= 48 ? 0.3 : 0.36, R >= 60 ? 0.56 : 0] }, e));
  FI.girasole = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[R >= 130 ? 24 : R >= 80 ? 20 : 14, 1, 'punta', 1.3, 0, 0.3, 'alt']], c: R >= 60 ? ['semi', 0.46] : ['disco', 0.46] }, e));
  FI.papavero = (x, y, R, rot, e) => R >= 56 ? bloom(x, y, R, opt({ rot, seed: Math.round(x * 3 + y * 7 + R), rings: [[4, 1, 'riccio', 1.34]], c: ['stami', 0.15, [-13, 13, 77, 103, 167, 193, 257, 283], 0.36] }, e))
    : bloom(x, y, R, opt({ rot, rings: [[4, 1, 'tondo', 1.25]], c: ['disco', 0.22] }, e));
  FI.anemone = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[R >= 55 ? 8 : 6, 1, 'tondo', 1.28, 0, 0, 'alt']], c: ['punti', 0.25, 7] }, e));
  FI.dalia = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot,
    rings: R >= 100 ? [[16, 1, 'punta', 1.3, 0, 0.45, 'alt'], [14, 0.76, 'punta', 1.3, 12, 0.3, 'alt'], [10, 0.53, 'punta', 1.3, 0, 0.15, 'alt'], [8, 0.32, 'punta', 1.25, 20, 0, 'alt']]
      : R >= 60 ? [[12, 1, 'punta', 1.3, 0, 0.4, 'alt'], [10, 0.7, 'punta', 1.3, 15, 0.2, 'alt'], [8, 0.43, 'punta', 1.25, 0, 0, 'alt']] : [[10, 1, 'punta', 1.3, 0, 0.3, 'alt'], [8, 0.62, 'punta', 1.3, 15, 0, 'alt']], c: ['disco', R >= 100 ? 0.13 : R >= 60 ? 0.17 : 0.24] }, e));
  FI.ciliegio = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[5, 1, 'cuore', 1.2]], c: R >= 80 ? ['stami', 0.13, [-12, 12, 60, 84, 132, 156, 204, 228, 276, 300], 0.42] : R >= 50 ? ['stami', 0.15, 5, 0.4, 0] : ['disco', 0.2] }, e));
  FI.cinque = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[5, 1, 'tondo', 1.2]], c: ['disco', 0.22] }, e));
  FI.viola = (x, y, R, rot, e) => {
    const m = F(x, y, rot || 0, 1), fan = (deg, al, L, st) => P.shape(P.fanPts(al, st, L * R), mul(m, F(0, 0, deg, 1)));
    let t = fan(-34, 48, 0.94, 'tondo') + fan(34, 48, 1, 'tondo') + fan(-96, 44, 0.82, 'tondo') + fan(96, 44, 0.82, 'tondo') + fan(180, 58, 0.98, 'cuore'), thin = '';
    if (R >= 56) for (const d of [-106, -86, 86, 106, 156, 180, 204]) thin += A.open('M' + pt(ap(m, dir(d)[0] * R * 0.3, dir(d)[1] * R * 0.3)) + 'L' + pt(ap(m, dir(d)[0] * R * 0.52, dir(d)[1] * R * 0.52)));
    return t + (thin ? A.thin(thin, 3) : '') + circ(m, 0, 0, R * 0.14);
  };
  FI.stella = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, crease: R >= 70 ? 0.82 : 0, rings: R >= 70 ? [[6, 1, 'lancia', 1.25, 30], [6, 0.8, 'lancia', 1.25], [6, 0.5, 'punta', 1.3, 15, 0, 'alt']] : [[6, 1, 'lancia', 1.25, 30], [6, 0.7, 'lancia', 1.25]], c: ['punti', R >= 70 ? 0.17 : 0.22, 5] }, e));
  FI.narciso = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[6, 1, 'punta', 1.08, 0, 0, 'alt']],
    c: (m) => P.shape(scallopPts(R * 0.4, 9), m) + circ(m, 0, 0, R * 0.2) + A.dot(ap(m, 0, 0)[0], ap(m, 0, 0)[1], Math.max(3, R * 0.05)) }, e));
  FI.giglio = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, crease: R >= 70 ? 0.86 : 0, rings: [[6, 1, 'punta', 0.85, 0, 0, 'alt']], c: R >= 56 ? ['stami', 0.14, [48, 72, 168, 192, 288, 312], 0.38] : ['disco', 0.16] }, e));
  FI.zinnia = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[R >= 60 ? 14 : 10, 1, 'raggio', 1.22]], c: R >= 60 ? ['semi', 0.38] : ['disco', 0.34] }, e));
  FI.quattro = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[4, 1, 'tondo', 1.2]], c: ['disco', 0.2] }, e));
  FI.sei = (x, y, R, rot, e) => bloom(x, y, R, opt({ rot, rings: [[6, 1, 'ovale', 1.3, 0, 0, 'alt']], c: ['disco', 0.2] }, e));
  /* contorno a onde (corona del narciso, bordi arricciati) */
  function scallopPts(r, k, depth) {
    const pts = [];
    for (let i = 0; i < k * 2; i++) { const a = (i / (k * 2)) * 2 * PI, rr = i % 2 ? r * (1 - (depth || 0.14)) : r; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    return pts;
  }
  P.scallopPts = scallopPts;

  /* ================= 4. Lungo i rami, fiori di profilo, frutti ================= */
  /* Ripete qualcosa lungo una linea: fn(x, y, direzione della linea, indice, posizione 0–1) */
  P.along = function (spine, k, fn, from, to) {
    const poly = P.sample(spine, false, 5), N = poly.length, cum = [0];
    for (let i = 1; i < N; i++) cum.push(cum[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    const T = cum[N - 1];
    from = from == null ? 0.1 : from; to = to == null ? 0.95 : to;
    let t = '', j = 0;
    for (let i = 0; i < k; i++) {
      const u = k === 1 ? from : from + ((to - from) * i) / (k - 1), s = u * T;
      while (j < N - 2 && cum[j + 1] < s) j++;
      const a = poly[j], b = poly[j + 1], l = cum[j + 1] - cum[j] || 1, q = (s - cum[j]) / l;
      t += fn(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / PI, i, u) || '';
    }
    return t;
  };
  /* punto e direzione alla fine di una linea */
  P.endOf = function (spine) {
    const poly = P.sample(spine, false, 5), a = poly[poly.length - 2], b = poly[poly.length - 1];
    return [b[0], b[1], (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / PI];
  };
  const U = (P.U = function (x, y, deg, H, flip) {
    const m = F(x, y, deg, H, flip);
    return { m, s: (pts, extra) => P.shape(pts, m, extra), l: (pts) => P.line(pts, m), c: (cx, cy, r, ry, extra) => circ(m, cx, cy, r, ry, extra) };
  });
  /* tulipano chiuso, visto di lato: base in (x, y), alto H */
  P.tulip = function (x, y, deg, H, o) {
    const u = U(x, y, deg, H), w = (o && o.w) || 1, sc = (pts) => pts.map((p) => [p[0] * w, p[1], p[2]]);
    let t = '';
    for (const g of [-1, 1]) t += u.s(sc([[0, 0], [g * 0.3, -0.06], [g * 0.48, -0.44], [g * 0.43, -0.8], [g * 0.36, -1, 1], [g * 0.2, -0.78], [g * 0.1, -0.5]]));
    return t + u.s(sc([[0, 0, 1], [-0.22, -0.26], [-0.25, -0.56], [-0.2, -0.8], [0, -0.97, 1], [0.2, -0.8], [0.25, -0.56], [0.22, -0.26]]));
  };
  /* calice di sei petali a punta (croco, tulipano selvatico, giglio di lato). o: spread (gradi), w, kind */
  P.goblet = function (x, y, deg, H, o) {
    o = o || {};
    const sp = o.spread || 22, W = H * (o.w || 0.2), kind = o.kind || 'punta';
    let t = '';
    for (const a of [-sp, sp, 0]) t += P.petal(F(x, y, deg + a, 1), kind, H * (a ? 0.96 : 1), W);
    for (const a of [-sp / 2, sp / 2]) t += P.petal(F(x, y, deg + a * (o.front || 1), 1), kind, H * 0.9, W * 1.05);
    if (o.cup) t += circ(F(x, y, deg, 1), 0, -o.cup * 0.5, o.cup * 0.9, o.cup);
    return t;
  };
  /* campanula: attacco in (x, y), la bocca guarda verso deg; alta H. o: w, cap (calice) */
  P.bell = function (x, y, deg, H, o) {
    o = o || {};
    const u = U(x, y, deg, H), w = o.w || 1;
    let t = u.s([[-0.1 * w, 0, 1], [-0.3 * w, -0.18], [-0.36 * w, -0.52], [-0.5 * w, -0.82], [-0.64 * w, -1, 1], [-0.32 * w, -0.86], [0, -1.04, 1], [0.32 * w, -0.86], [0.64 * w, -1, 1],
      [0.5 * w, -0.82], [0.36 * w, -0.52], [0.3 * w, -0.18], [0.1 * w, 0, 1]]);
    if (H >= 70) t += A.thin(u.l([[-0.3 * w, -0.8], [-0.2 * w, -0.42]]) + u.l([[0.3 * w, -0.8], [0.2 * w, -0.42]]), 3);
    if (o.cap !== 0 && H >= 112) t += u.s([[-0.16 * w, -0.06, 1], [-0.13 * w, 0.03], [0, 0.06], [0.13 * w, 0.03], [0.16 * w, -0.06, 1], [0, -0.01]]);
    return t;
  };
  /* bocciolo chiuso con i sepali */
  P.bud = function (x, y, deg, H, o) {
    o = o || {};
    const u = U(x, y, deg, H), w = o.w || 1;
    let t = u.s([[0, 0], [-0.3 * w, -0.14], [-0.36 * w, -0.5], [-0.17 * w, -0.86], [0, -1, 1], [0.17 * w, -0.86], [0.36 * w, -0.5], [0.3 * w, -0.14]]);
    if (H >= 60) t += A.thin(u.l([[-0.1 * w, -0.86], [0.1 * w, -0.6], [0.02 * w, -0.34]]), 3);
    if (o.sepals !== 0) for (const g of [-1, 1]) t += u.s([[g * 0.04 * w, 0.03, 1], [g * 0.38 * w, -0.16], [g * 0.46 * w, -0.62, 1], [g * 0.2 * w, -0.3]]);
    return t;
  };
  /* grappolo d'uva: (x, y) = attacco in alto; r = raggio degli acini; rows = acini per fila, dall'alto */
  P.grapes = function (x, y, r, rows, o) {
    o = o || {};
    const rnd = A.rng(o.seed || 7), dx = r * 1.62, dy = r * 1.42;
    let t = '', thin = '';
    let shift = 0, sgn = 1;
    rows.forEach((cnt, j) => {
      if (j && cnt === rows[j - 1]) { shift += (sgn * dx) / 2; sgn = -sgn; }
      for (let i = 0; i < cnt; i++) {
        const cx = x + shift + (i - (cnt - 1) / 2) * dx + (o.lean || 0) * j + rnd.range(-0.06, 0.06) * r, cy = y + r + j * dy + rnd.range(-0.06, 0.06) * r;
        t += A.circle(cx, cy, r);
        if (r >= 17 && o.shine !== 0) t += A.thin(A.open(`M${n(cx - r * 0.52)} ${n(cy - r * 0.12)}Q${n(cx - r * 0.46)} ${n(cy - r * 0.5)} ${n(cx - r * 0.1)} ${n(cy - r * 0.56)}`), 3);
      }
    });
    return t;
  };
  /* spiga di grano o d'orzo. o: rows (chicchi per lato), awn (lunghezza delle reste rispetto al chicco), open (apertura), bend,
     part: 'awns' solo le reste, 'grains' solo i chicchi (le reste vanno disegnate prima di tutto il resto) */
  P.ear = function (x, y, deg, L, o) {
    o = o || {};
    const k = o.rows || 7, st = o.step || 0.56, g = L / (k * st + 0.86), B = o.bend || 0, list = [];
    let awns = '';
    for (let i = 0; i <= k; i++) for (const s of i === k ? [0] : [-1, 1]) {
      const u = Math.min(0.99, (i * st * g + (s > 0 ? st * 0.5 * g : 0)) / L), p = arcAt(x, y, deg, L, B, u), h = p[2] + s * (o.open || 19), sd = dir(p[2] + 90), off = o.off == null ? 0.08 : o.off;
      const bx = p[0] + sd[0] * s * g * off, by = p[1] + sd[1] * s * g * off, d = dir(h), al = (o.awn == null ? 0.9 : o.awn) * g, da = dir(p[2] * 0.35 + (deg + B) * 0.65 + s * ((o.fan || 32) - 13 * u));
      list.push([u, P.petal(F(bx, by, h, 1), 'punta', g, g * (o.gw || 0.27))]);
      if (al) awns += A.open(`M${n(bx + d[0] * g * 0.9)} ${n(by + d[1] * g * 0.9)}L${n(bx + d[0] * g + da[0] * al)} ${n(by + d[1] * g + da[1] * al)}`);
    }
    list.sort((a, b) => b[0] - a[0]);
    return (awns && o.part !== 'grains' ? A.thin(awns, 3) : '') + (o.part === 'awns' ? '' : list.map((e) => e[1]).join(''));
  };

  /* ================= 5. Cornici, cartigli, bestioline ================= */
  /* Cornice della tavola: ritaglia content dentro e disegna i bordi.
     o.kind: 1 doppia · 2 doppia con i quadretti negli angoli · 3 ad arco · 4 ovale · 0 nessuna (solo il foglio) */
  P.plate = function (content, o) {
    o = o || {};
    const k = o.kind == null ? 1 : o.kind, a = 24, b = 50, c = 1000 - b;
    if (!k) return content;
    const rectD = `M${b} ${b}L${c} ${b}L${c} ${c}L${b} ${c}Z`;
    let inner = rectD, extra = '';
    if (k === 3) {
      inner = `M${b} ${c}L${b} 440A${500 - b} ${o.arch || 392} 0 0 1 ${c} 440L${c} ${c}Z`;
      extra = A.circle(b + 46, b + 46, 22) + A.circle(c - 46, b + 46, 22);
    } else if (k === 4) {
      inner = `M${b + 4} 500A${446} ${446} 0 0 1 ${c - 4} 500A${446} ${446} 0 0 1 ${b + 4} 500Z`;
      for (const [x, y, d] of [[b + 16, b + 16, 135], [c - 16, b + 16, -135], [c - 16, c - 16, -45], [b + 16, c - 16, 45]]) extra += P.leaf(x + dir(d - 52)[0] * 16, y + dir(d - 52)[1] * 16, d - 52, 74, 'ovale', { rib: 0, w: 0.85 }) + P.leaf(x + dir(d + 52)[0] * 16, y + dir(d + 52)[1] * 16, d + 52, 74, 'ovale', { rib: 0, w: 0.85 }) + A.circle(x + dir(d)[0] * 12, y + dir(d)[1] * 12, 21);
    }
    let t = A.rect(a, a, 1000 - 2 * a, 1000 - 2 * a) + A.path(rectD) + extra;
    if (k === 2) t += A.open(`M${a} ${b}L${b} ${b}L${b} ${a}M${c} ${a}L${c} ${b}L${1000 - a} ${b}M${1000 - a} ${c}L${c} ${c}L${c} ${1000 - a}M${b} ${1000 - a}L${b} ${c}L${a} ${c}`);
    t += A.path(inner) + A.clip(inner, content) + A.open(inner);
    return t + (o.over || '');
  };
  /* cartiglio vuoto per il nome della pianta */
  P.label = function (cx, cy, w, h) {
    w = w || 300; h = h || 62;
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, r = 14;
    return A.path(`M${x0 + r} ${y0}L${x1 - r} ${y0}Q${x1 - r} ${y0 + r} ${x1} ${y0 + r}L${x1} ${y1 - r}Q${x1 - r} ${y1 - r} ${x1 - r} ${y1}L${x0 + r} ${y1}Q${x0 + r} ${y1 - r} ${x0} ${y1 - r}L${x0} ${y0 + r}Q${x0 + r} ${y0 + r} ${x0 + r} ${y0}Z`);
  };
  /* medaglione rotondo con un particolare dentro */
  P.medal = function (cx, cy, r, content, ring) {
    const d = (rr) => `M${n(cx - rr)} ${n(cy)}A${n(rr)} ${n(rr)} 0 0 1 ${n(cx + rr)} ${n(cy)}A${n(rr)} ${n(rr)} 0 0 1 ${n(cx - rr)} ${n(cy)}Z`;
    const ri = ring === 0 ? r : r - (ring || 17);
    return (ring === 0 ? '' : A.path(d(r))) + A.path(d(ri)) + A.clip(d(ri), content) + A.open(d(ri));
  };
  /* terreno: una striscia ondulata in fondo, con qualche sasso */
  P.ground = function (y, seed, o) {
    o = o || {};
    const rnd = A.rng(seed || 3), pts = [];
    for (let x = -20; x <= 1020; x += 130) pts.push([x, y + rnd.range(-9, 9)]);
    let t = A.path(P.d(pts, false) + 'L1020 1020L-20 1020Z');
    for (let i = 0, k = o.stones == null ? 4 : o.stones; i < k; i++) {
      const x = 110 + ((780 * (i + rnd.range(0.15, 0.85))) / k), yy = y + rnd.range(34, 70), rx = rnd.range(22, 34), ry = rnd.range(12, 16), rot = rnd.range(-8, 8);
      if (!o.avoid || x + rx + 14 < o.avoid[0] || x - rx - 14 > o.avoid[1]) t += A.ellipse(x, yy, rx, ry, rot);
    }
    return t;
  };
  /* radici: fili che scendono a ventaglio da (x, y) */
  P.roots = function (x, y, k, L, seed, spread) {
    const rnd = A.rng(seed || 5);
    let t = '';
    for (let i = 0; i < k; i++) {
      const a = 180 + (k === 1 ? 0 : ((i / (k - 1)) - 0.5) * (spread || 110)) + rnd.range(-6, 6), l = L * rnd.range(0.7, 1.05);
      t += P.line(P.arc(x + (i - (k - 1) / 2) * 15, y - 4, a, l, (i - (k - 1) / 2) * 14, 4));
    }
    return t;
  };
  /* farfalla vista dall'alto: s = 1 → apertura d'ali circa 150 */
  P.butterfly = function (x, y, s, deg, o) {
    o = o || {};
    const m = F(x, y, deg || 0, s || 1), S = (pts) => P.shape(pts, m);
    let t = '', thin = '';
    for (const g of [-1, 1]) {
      t += S([[g * 4, 2, 1], [g * 36, 4], [g * 56, 26], [g * 48, 54], [g * 26, 60], [g * 10, 36]]);
      t += S([[g * 5, -6, 1], [g * 27, -40], [g * 60, -64], [g * 76, -40], [g * 66, -10], [g * 32, 4], [g * 6, 4, 1]]);
      if (o.spots !== 0 && (s || 1) >= 1) t += circ(m, g * 52, -36, 12) + circ(m, g * 34, 34, 10);
      thin += P.line([[g * 3, -42], [g * 8, -56], [g * 18, -68]], m);
      t += A.dot(ap(m, g * 18, -68)[0], ap(m, g * 18, -68)[1], 3 * (s || 1));
    }
    return t + A.thin(thin, 3) + S([[0, -30], [-7.5, -14], [-6.5, 22], [0, 40], [6.5, 22], [7.5, -14]]) + circ(m, 0, -36, 8);
  };
  /* ape: s = 1 → lunga circa 75; il corpo guarda verso deg */
  P.bee = function (x, y, s, deg) {
    const m = F(x, y, deg || 0, s || 1);
    let t = '';
    for (const g of [-1, 1]) t += P.shape([[g * 5, -6, 1], [g * 20, -26], [g * 46, -32], [g * 56, -14], [g * 36, 2]], m);
    const ab = P.d([[0, -2], [-15, 10], [-14, 36], [0, 54], [14, 36], [15, 10]], true, m);
    t += A.path(ab) + A.clip(ab, A.path(P.tf('M-30 14L30 14L30 25L-30 25Z', m), 'fill="#111" stroke="none"') + A.path(P.tf('M-30 39L30 39L30 60L-30 60Z', m), 'fill="#111" stroke="none"')) + A.open(ab);
    t += circ(m, 0, -10, 13) + circ(m, 0, -28, 9.5);
    t += A.thin(P.line([[-4, -36], [-9, -46], [-16, -50]], m) + P.line([[4, -36], [9, -46], [16, -50]], m), 3);
    return t;
  };
  /* uccellino posato, guarda a destra (flip = a sinistra): (x, y) = zampe; s = 1 → alto circa 95 */
  P.bird = function (x, y, s, flip, deg) {
    const m = F(x, y, deg || 0, s || 1, flip), S = (pts) => P.shape(pts, m);
    let t = A.open(P.tf('M-4 -18L-6 0M10 -18L10 0', m));
    t += S([[-34, -40, 1], [-74, -34], [-84, -20], [-74, -14], [-34, -24, 1]]);
    t += S([[46, -80, 1], [66, -72, 1], [47, -66, 1]]);
    t += S([[-40, -42], [-18, -62], [8, -80], [30, -92], [46, -84], [48, -68], [42, -42], [18, -18], [-18, -18], [-40, -26]]);
    t += S([[-10, -58, 1], [14, -50], [20, -36], [0, -26], [-36, -28, 1]]);
    return t + A.dot(ap(m, 35, -78)[0], ap(m, 35, -78)[1], 3.2 * (s || 1));
  };
  /* fiocco di nastro */
  P.bow = function (x, y, s, deg) {
    const m = F(x, y, deg || 0, s || 1), S = (pts) => P.shape(pts, m);
    let t = '';
    for (const g of [-1, 1]) t += S([[g * 4, 6, 1], [g * 26, 44], [g * 50, 96, 1], [g * 31, 85, 1], [g * 20, 106, 1], [g * -5, 44]]);
    for (const g of [-1, 1]) t += S([[g * 4, 0, 1], [g * 30, -30], [g * 74, -34], [g * 84, -6], [g * 66, 20], [g * 28, 12]]) + A.thin(P.line([[g * 12, -2], [g * 40, -10], [g * 62, -8]], m), 3);
    return t + S([[-13, -10], [-15, 4], [-11, 15], [11, 15], [15, 4], [13, -10], [0, -13]]);
  };

  /* ================= 6. Le tavole ================= */
  const SW = 4.5, LF = P.leaf;
  const tav = (content, o) => A.svg(P.plate(content, o), { sw: (o && o.sw) || SW });
  /* ramo legnoso che si assottiglia */
  const branch = (pts, w0, w1) => P.ribbon(pts, [w0, w1 == null ? w0 * 0.5 : w1], { cap: 'round' });
  const seg = (x0, y0, x1, y1) => A.open(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`);
  /* picciolo curvo da (x, y) nella direzione deg, lungo L: ritorna [tracciato, x finale, y finale, direzione finale] */
  const stalk = (x, y, deg, L, turn) => { const e = arcAt(x, y, deg, L, turn || 0, 1); return [P.line(P.arc(x, y, deg, L, turn || 0, 3)), e[0], e[1], e[2]]; };
  /* foglie lungo un ramo, alterne oppure a coppie (pair). o: ang, from, to, taper, lbend, leaf {opzioni della foglia}, stalk (lunghezza del picciolo),
     skip [indici da saltare], skipL / skipR (a coppie: salta solo la foglia di sinistra / di destra) */
  P.leaves = function (spine, k, L, kind, o) {
    o = o || {};
    return P.along(spine, k, (x, y, h, i, u) => {
      const sc = 1 - (o.taper || 0) * u;
      const one = (g) => {
        let px = x, py = y, t = '';
        if (o.stalk) { const s = stalk(x, y, h + g * (o.ang || 50), o.stalk * sc, -g * 10); t = s[0]; px = s[1]; py = s[2]; }
        const lo = Object.assign({ bend: -g * (o.lbend == null ? 14 : o.lbend) }, o.leaf);
        return t + (typeof kind === 'function' ? kind(px, py, h + g * (o.ang || 50), L * sc, lo, i) : LF(px, py, h + g * (o.ang || 50), L * sc, kind, lo));
      };
      if (o.skip && o.skip.includes(i)) return '';
      return o.pair ? (o.skipL && o.skipL.includes(i) ? '' : one(-1)) + (o.skipR && o.skipR.includes(i) ? '' : one(1)) : one((i % 2 ? 1 : -1) * (o.side || 1));
    }, o.from, o.to);
  };
  /* oliva, bacca ovale appesa */
  const olive = (x, y, deg, rx, ry) => { const d = dir(deg); return A.ellipse(x + d[0] * ry, y + d[1] * ry, rx, ry, deg) + A.thin(P.line([[-rx * 0.5, -ry * 0.5], [-rx * 0.56, -ry * 1.0], [-rx * 0.34, -ry * 1.45]], F(x, y, deg, 1)), 3); };

  function ulivo() {
    const sp = [[120, 900], [280, 750], [430, 560], [600, 390], [850, 150]], tw = [[362, 652], [510, 684], [660, 660], [830, 560]], t2 = [[505, 485], [462, 370], [478, 250], [548, 140]];
    const lo = { w: 1.3, rib: 1, veins: 0 }, oo = { pair: 1, ang: 58, taper: 0.25, leaf: lo, lbend: 16 };
    let t = P.leaves(tw, 5, 126, 'olivo', Object.assign({ from: 0.24, to: 0.97 }, oo)) + P.leaves(t2, 4, 118, 'olivo', Object.assign({ from: 0.3, to: 0.96 }, oo));
    t += P.leaves(sp, 9, 170, 'olivo', Object.assign({ from: 0.1, to: 0.96 }, oo));
    t += LF(850, 150, 46, 112, 'olivo', lo) + LF(830, 560, 58, 96, 'olivo', lo) + LF(548, 140, 30, 92, 'olivo', lo);
    t += branch(tw, 6.5, 4) + branch(t2, 6.5, 4) + branch(sp, 11, 5);
    const hang = (spine, k, from, to, a0) => P.along(spine, k, (x, y, h, i) => { const s1 = stalk(x, y, a0 + (i % 2 ? 26 : -8), i % 2 ? 46 : 60, i % 2 ? -14 : 12); return s1[0] + olive(s1[1], s1[2], s1[3], 20, 27); }, from, to);
    t += hang(sp, 6, 0.16, 0.9, 168) + hang(tw, 3, 0.33, 0.86, 180) + hang(t2, 2, 0.46, 0.8, 236);
    return tav(t + P.label(740, 884, 300, 62), { kind: 1 });
  }

  /* foglia di vite con il suo picciolo: dal tralcio (x, y) al punto (px, py) */
  const vleaf = (x, y, px, py, deg, L, o) => P.line([[x, y], [(x + px) / 2 + (py - y) * 0.12, (y + py) / 2], [px, py]]) + P.vineLeaf(px, py, deg, L, o);
  function vite() {
    const cane = [[150, 905], [172, 770], [124, 640], [166, 500], [142, 380], [190, 280], [330, 222], [520, 240], [700, 204], [880, 236], [1010, 222]];
    let t = P.ground(876, 11, { stones: 4, avoid: [480, 800] });
    t += vleaf(300, 232, 262, 300, 196, 178) + vleaf(560, 236, 574, 306, 172, 166) + vleaf(870, 236, 884, 300, 166, 170);
    t += vleaf(410, 226, 392, 178, -18, 112) + vleaf(770, 214, 786, 166, 16, 108);
    t += P.tendril(640, 214, 20, 120, 1.5) + P.tendril(486, 240, 150, 110, 1.4, { flip: 1 });
    t += P.ribbon(cane, (u) => (u < 0.42 ? 21 - 26 * u : 10 - 6 * (u - 0.42)), { node: 30 });
    t += A.thin(P.line([[150, 860], [160, 760], [128, 650]]) + P.line([[146, 600], [158, 500], [146, 410]]), 3);
    t += seg(430, 232, 432, 262) + P.grapes(432, 258, 25, [3, 4, 5, 6, 5, 5, 4, 3, 2, 1], { seed: 3 });
    t += seg(716, 208, 718, 240) + P.grapes(718, 236, 23, [3, 4, 5, 5, 4, 3, 2, 1], { seed: 9 });
    t += seg(905, 232, 906, 258) + P.grapes(906, 254, 21, [2, 3, 4, 3, 3, 2, 1], { seed: 5 });
    t += P.butterfly(820, 690, 0.95, -24);
    return tav(t + P.label(640, 914, 300, 54), { kind: 1 });
  }

  /* fico: appeso con il picciolo in (x, y), il frutto guarda verso deg */
  function figFruit(x, y, deg, H, cut) {
    const u = U(x, y, deg, H);
    const body = [[-0.07, 0, 1], [-0.1, -0.16], [-0.3, -0.42], [-0.4, -0.72], [-0.26, -0.95], [0, -1.02], [0.26, -0.95], [0.4, -0.72], [0.3, -0.42], [0.1, -0.16], [0.07, 0, 1]];
    let t = u.s(body);
    if (!cut) return t + A.thin(u.l([[-0.02, -0.14], [-0.14, -0.46], [-0.17, -0.8]]) + u.l([[0.03, -0.14], [0.13, -0.46], [0.15, -0.8]]), 3) + A.dot(ap(u.m, 0, -0.97)[0], ap(u.m, 0, -0.97)[1], Math.max(3, H * 0.03));
    t += u.s([[0, -0.2, 1], [-0.19, -0.46], [-0.27, -0.72], [-0.17, -0.88], [0, -0.92], [0.17, -0.88], [0.27, -0.72], [0.19, -0.46]]);
    t += u.s([[0, -0.5, 1], [-0.08, -0.66], [0, -0.8, 1], [0.08, -0.66]]);
    let dots = '';
    for (const [a, b] of [[-0.13, -0.56], [0.13, -0.56], [-0.17, -0.72], [0.17, -0.72], [-0.09, -0.84], [0.09, -0.84], [-0.07, -0.4], [0.07, -0.4]]) dots += A.dot(ap(u.m, a, b)[0], ap(u.m, a, b)[1], Math.max(2.6, H * 0.022));
    return t + dots;
  }
  function fico() {
    const sp = [[70, 850], [250, 760], [420, 620], [540, 450], [600, 270], [640, 100]];
    const fl = (x, y, deg, sl, L, turn) => { const s = stalk(x, y, deg, sl, turn); return s[0] + P.figLeaf(s[1], s[2], s[3], L); };
    let t = fl(250, 760, -50, 70, 176, -20) + fl(430, 610, 100, 60, 190, 24) + fl(540, 450, -62, 80, 196, -16) + fl(600, 280, 76, 66, 186, 20) + fl(636, 124, -20, 46, 140, -10);
    t += branch(sp, 14, 7);
    t += figFruit(330, 706, 150, 112) + figFruit(500, 520, -150, 104) + figFruit(590, 336, -128, 88);
    t += P.medal(800, 790, 118, figFruit(800, 700, 180, 176, 1));
    return tav(t + P.label(250, 900, 280, 58), { kind: 1 });
  }

  /* melagrana: centro (x, y), raggio R, la corona guarda verso deg */
  function pomegranate(x, y, R, deg, cut) {
    const m = F(x, y, deg, R), S = (pts) => P.shape(pts, m);
    let t = S([[-0.17, -0.9, 1], [-0.34, -1.36, 1], [-0.15, -1.16, 1], [0, -1.42, 1], [0.15, -1.16, 1], [0.34, -1.36, 1], [0.17, -0.9, 1]]);
    t += S([[0, -1], [-0.6, -0.86], [-0.98, -0.3], [-0.94, 0.4], [-0.5, 0.92], [0, 1.02], [0.5, 0.92], [0.94, 0.4], [0.98, -0.3], [0.6, -0.86]]);
    if (!cut) return t + A.thin(P.line([[-0.5, -0.5], [-0.72, -0.1], [-0.66, 0.4]], m) + P.line([[0.46, -0.6], [0.7, -0.2], [0.68, 0.3]], m), 3);
    t += S([[0, -0.84], [-0.5, -0.72], [-0.82, -0.26], [-0.79, 0.34], [-0.42, 0.78], [0, 0.86], [0.42, 0.78], [0.79, 0.34], [0.82, -0.26], [0.5, -0.72]]);
    t += A.open('M' + pt(ap(m, 0, -0.84)) + 'L' + pt(ap(m, 0, 0.86))) + A.open('M' + pt(ap(m, -0.8, 0.1)) + 'L' + pt(ap(m, 0.8, 0.1)));
    const ar = [[0.22, -0.56, 20], [0.5, -0.44, 50], [0.25, -0.24, 10], [0.57, -0.13, 70], [0.22, 0.38, 170], [0.52, 0.4, 130], [0.26, 0.64, 180]];
    for (const g of [-1, 1]) for (const [ax, ay, ad] of ar) t += P.shape([[0, 0.13, 1], [-0.115, -0.02], [-0.08, -0.13], [0.08, -0.13], [0.115, -0.02]], mul(m, F(g * ax, ay, g * ad, 1)));
    return t;
  }
  function melograno() {
    const sp = [[60, 300], [230, 250], [420, 300], [600, 240], [800, 160], [960, 170]], tw = [[420, 300], [470, 420], [450, 540]], tw2 = [[610, 238], [700, 330], [760, 450]];
    let t = P.leaves(sp, 9, 92, 'lancia', { pair: 1, ang: 52, from: 0.06, to: 0.94, leaf: { w: 1.25, rib: 1 } });
    t += P.leaves(tw, 3, 84, 'lancia', { pair: 1, ang: 56, from: 0.3, to: 0.82, leaf: { w: 1.25 } }) + P.leaves(tw2, 3, 84, 'lancia', { pair: 1, ang: 56, from: 0.3, to: 0.8, leaf: { w: 1.25 } });
    t += branch(tw, 6, 5) + branch(tw2, 6, 5) + branch(sp, 9, 6);
    /* fiore: calice a campana con i petali arricciati */
    t += branch([[236, 252], [200, 330], [160, 400]], 5, 4.5);
    const fm = F(160, 400, -152, 150);
    for (const a of [-36, 36, 0]) t += P.shape(P.fanPts(31, 'riccio', 0.6), mul(fm, F(0, -0.42, a, 1)));
    t += P.shape([[-0.1, 0, 1], [-0.19, -0.28], [-0.27, -0.52], [-0.4, -0.72, 1], [-0.19, -0.6], [0, -0.78, 1], [0.19, -0.6], [0.4, -0.72, 1], [0.27, -0.52], [0.19, -0.28], [0.1, 0, 1]], fm);
    t += P.bud(840, 168, 70, 90, { w: 1.1 });
    t += pomegranate(452, 668, 126, 176) + pomegranate(768, 590, 132, 12, 1);
    t += LF(300, 860, -70, 96, 'lancia', { w: 1.3 }) + LF(300, 860, -30, 80, 'lancia', { w: 1.3 }) + P.shape([[0, 0.13, 1], [-0.115, -0.02], [-0.08, -0.13], [0.08, -0.13], [0.115, -0.02]], F(640, 800, 40, 150)) + P.shape([[0, 0.13, 1], [-0.115, -0.02], [-0.08, -0.13], [0.08, -0.13], [0.115, -0.02]], F(700, 830, -30, 150));
    return tav(t + P.label(180, 900, 250, 56), { kind: 1 });
  }

  function palma() {
    let t = A.circle(180, 190, 76);
    t += A.path('M-20 790Q200 700 430 770T1020 740L1020 1020L-20 1020Z') + A.path('M-20 880Q260 810 520 870T1020 850L1020 1020L-20 1020Z');
    const top = [506, 440], trunk = [[472, 930], [490, 770], [478, 610], [506, 440]], tw = (u) => 31 - 8 * u;
    const fr = (a, L, turn, W) => P.frond(P.arc(top[0], top[1], a, L, turn, 6), W || 50, 7, { from: 0.26, lean: 0.25 });
    t += fr(-24, 310, -40, 46) + fr(26, 310, 42, 46);
    t += P.ribbon(trunk, tw);
    let rings = '';
    P.along(trunk, 11, (x, y, h, i, u) => { const m = F(x, y, h, 1), w = tw(u) + 4; rings += P.line([[-w, -6], [0, 8], [w, -6]], m); return ''; }, 0.08, 0.94);
    t += A.clip(P.ribbonD(trunk, tw), rings) + A.open(P.ribbonD(trunk, tw));
    for (const g of [-1, 1]) {
      const bx = top[0] + g * 16, by = top[1] + 34, s = stalk(bx, by, g * 150, 120, g * 30);
      t += s[0];
      for (const [k, l] of [[0.5, 18], [0.72, 40], [1, 60], [1, 22], [0.86, -4]]) { const p = arcAt(bx, by, g * 150, 120, g * 30, k); t += A.ellipse(p[0] + g * (l - 24), p[1] + 20 + l * 0.6, 14, 20, g * 12); }
    }
    t += fr(-88, 360, -84, 52) + fr(88, 360, 84, 52) + fr(-60, 370, -62, 52) + fr(62, 370, 64, 52) + fr(-120, 270, -58, 44) + fr(122, 270, 58, 44);
    t += A.circle(top[0], top[1] + 4, 36);
    t += P.blade(820, 892, -20, 120, 14, -34) + P.blade(206, 834, 18, 110, 14, 34);
    return tav(t, { kind: 1 });
  }

  /* palco di rami del cedro: una nuvola piatta e larga, con la punta esterna che scende */
  function cedarPad(cx, cy, w, h, seed, deg) {
    const rnd = A.rng(seed), k = Math.max(3, Math.round(w / 34)), pts = [[-w, rnd.range(-3, 3), 1]];
    for (let i = 0; i < k; i++) {
      const u = (i + 0.5) / k, yy = -h * (0.5 + 0.5 * Math.sin(PI * u)) * rnd.range(0.86, 1.1);
      pts.push([-w + 2 * w * u, yy]);
      if (i < k - 1) pts.push([-w + (2 * w * (i + 1)) / k, yy + h * 0.36, 1]);
    }
    pts.push([w, rnd.range(-3, 3), 1], [w * 0.4, h * 0.22], [-w * 0.4, h * 0.22]);
    return P.shape(pts, F(cx, cy, deg || 0, 1));
  }
  function cedro() {
    let t = A.path('M-20 700Q160 610 330 660T640 640T1020 690L1020 1020L-20 1020Z') + P.ground(872, 21, { stones: 4, avoid: [80, 400] });
    const cx = 500, tiers = [[262, 118], [350, 196], [442, 266], [536, 328], [632, 380], [728, 414]];
    tiers.forEach(([y, w], i) => {
      const h = 36 + i * 3;
      t += cedarPad(cx - w * 0.55, y + 6, w * 0.56, h, 40 + i, -5) + cedarPad(cx + w * 0.55, y + 6, w * 0.56, h, 60 + i, 5);
    });
    t += P.ribbon([[cx, 890], [cx - 4, 640], [cx + 2, 400], [cx, 196]], (u) => 36 - 26 * u);
    t += cedarPad(cx, 196, 78, 38, 77);
    /* pigna e ciuffo di aghi */
    const u = U(836, 880, 0, 124);
    t += u.s([[0, 0], [-0.2, -0.06], [-0.31, -0.4], [-0.25, -0.78], [0, -0.98], [0.25, -0.78], [0.31, -0.4], [0.2, -0.06]]);
    let th = '';
    for (const y of [-0.2, -0.38, -0.56, -0.74]) th += u.l([[-0.19, y + 0.04], [0, y - 0.05], [0.19, y + 0.04]]);
    t += A.thin(th, 3);
    return tav(t + P.label(236, 914, 270, 52), { kind: 3 });
  }

  function grano() {
    const stems = [[330, -20, 600, -16, 250], [430, -9, 660, -8, 262], [520, 2, 690, 4, 270], [612, 10, 650, 12, 258], [700, 20, 590, 20, 246]];
    const ear = ([x, a, L, b, el], part) => { const e = arcAt(x, 884, a, L * 0.62, b * 0.5, 1); return P.ear(e[0], e[1], e[2], el + 26, { rows: 8, bend: b * 0.5, awn: 0.8, part }); };
    let t = A.circle(830, 190, 70) + stems.map((s) => ear(s, 'awns')).join('');
    t += A.path('M-20 600Q260 540 520 590T1020 560L1020 1020L-20 1020Z') + P.ground(866, 5, { stones: 4, avoid: [340, 660] });
    for (const [x, a] of stems) { const g = a < 0 ? -1 : 1; t += P.blade(x + g * 6, 880, a * 1.6 + g * 16, 330, 15, g * 60, { rib: 0 }); }
    for (const [x, a, L, b] of stems) t += P.stem(P.arc(x, 884, a, L * 0.62, b * 0.5), 9);
    t += stems.map((s) => ear(s, 'grains')).join('');
    return tav(t + P.label(500, 918, 280, 50), { kind: 1 });
  }

  function orzo() {
    const st = [[400, 962, -9, 330, -8, 296], [500, 962, 0, 420, 2, 310], [600, 962, 9, 330, 8, 296]];
    const ear = ([x, y, a, L, b, el], part) => { const e = arcAt(x, y, a, L, b, 1); return P.ear(e[0], e[1], e[2], el, { rows: 5, bend: b, awn: 1.5, open: 16, gw: 0.27, part }); };
    let t = st.map((s) => ear(s, 'awns')).join('');
    t += P.blade(384, 955, -34, 400, 24, -62) + P.blade(616, 955, 36, 380, 22, 64);
    for (const [x, y, a, L, b] of st) t += P.stem(P.arc(x, y, a, L, b), 13);
    t += st.map((s) => ear(s, 'grains')).join('');
    return tav(t + P.label(500, 930, 300, 64), { kind: 1 });
  }

  /* capsula del lino: una pallina con i sepali a punta */
  function capsule(x, y, deg, r) {
    const m = F(x, y, deg, r / 27);
    return P.shape([[-20, 6, 1], [-34, -34], [-12, -22], [0, -52, 1], [12, -22], [34, -34], [20, 6, 1]], m) + circ(m, 0, -2, 27) + A.thin(P.line([[0, -24], [0, 14]], m) + P.line([[-15, -16], [-17, 10]], m) + P.line([[15, -16], [17, 10]], m), 3);
  }
  function lino() {
    let t = P.ground(872, 31, { stones: 4, avoid: [340, 660] });
    const st = [[430, -15, 640, -20], [480, -5, 740, -6], [530, 6, 690, 10], [580, 16, 620, 22]];
    let fl = '';
    st.forEach(([x, a, L, b], i) => {
      const sp = P.arc(x, 882, a, L, b, 6), e = arcAt(x, 882, a, L, b, 1);
      const side = arcAt(x, 882, a, L, b, 0.62), g = i % 2 ? 1 : -1, sd = P.arc(side[0], side[1], side[2] + g * 38, 190, -g * 26, 4), se = arcAt(side[0], side[1], side[2] + g * 38, 190, -g * 26, 1);
      t += P.leaves(sp, 8, 74, 'lancia', { ang: 36, from: 0.1, to: 0.86, leaf: { w: 1.3, rib: 0 }, lbend: 8 }) + P.stem(sd, 7) + P.stem(sp, 9);
      fl += i === 3 ? capsule(e[0], e[1], e[2], 30) : FI.cinque(e[0], e[1], 78, i * 24, { c: ['stami', 0.15, 5, 0.36, 0] });
      fl += i % 2 ? P.bud(se[0], se[1], se[2], 74, { w: 1.1 }) : capsule(se[0], se[1], se[2], 28);
    });
    t += fl + P.butterfly(170, 250, 1, 30);
    return tav(t + P.label(500, 916, 280, 50), { kind: 1 });
  }

  function mandorlo() {
    const sp = [[60, 760], [230, 690], [400, 560], [560, 470], [700, 330], [900, 200]], t1 = [[400, 560], [470, 420], [520, 250], [600, 120]], t2 = [[560, 470], [700, 520], [850, 500]];
    let t = branch(t1, 9, 5) + branch(t2, 8, 5) + branch(sp, 15, 6);
    const bl = [[250, 640, 74, 10], [420, 500, 70, 40], [520, 250, 76, 0], [610, 120, 60, 30], [640, 420, 72, 20], [770, 300, 70, 50], [880, 196, 62, 10], [850, 520, 66, 30], [150, 760, 60, 0], [330, 760, 62, 20], [700, 620, 60, 0], [420, 330, 58, 30]];
    for (const [x, y, r, rot] of bl) t += FI.ciliegio(x, y, r, rot);
    for (const [x, y, d, h] of [[330, 620, -30, 70], [470, 370, -60, 64], [700, 540, 160, 62], [560, 190, 60, 60], [800, 250, 150, 58]]) t += P.bud(x, y, d, h, { w: 1.15 });
    t += P.bee(240, 300, 1.5, 60);
    /* la mandorla nel medaglione */
    const mm = F(800, 800, 20, 1);
    t += P.medal(800, 790, 112, P.shape([[0, -86, 1], [-40, -50], [-54, 10], [-30, 66], [0, 82], [30, 66], [54, 10], [40, -50]], mm) + P.shape([[0, -58, 1], [-22, -30], [-30, 10], [-16, 46], [0, 56], [16, 46], [30, 10], [22, -30]], mm));
    return tav(t + P.label(260, 890, 280, 58), { kind: 1 });
  }

  function giglio() {
    let t = P.ground(872, 41, { stones: 4, avoid: [340, 660] });
    const sp = P.arc(500, 884, -3, 520, 6, 6), top = arcAt(500, 884, -3, 520, 6, 1);
    t += P.leaves(sp, 15, 112, 'lancia', { ang: 52, from: 0.05, to: 0.9, taper: 0.45, leaf: { w: 1.15, rib: 1 }, lbend: 16 });
    let st = '', bl = '';
    for (const [a, L, b, H] of [[-30, 150, -10, 118], [28, 160, 10, 112]]) { const s = stalk(top[0], top[1], a, L, b); st += P.stem(P.arc(top[0], top[1], a, L, b, 4), 8) + P.bud(s[1], s[2], s[3], H, { w: 0.72, sepals: 0 }); }
    for (const [a, L, b, R] of [[-66, 232, -14, 108], [66, 232, 14, 108], [2, 176, 0, 124]]) {
      const s = stalk(top[0], top[1], a, L, b);
      st += P.stem(P.arc(top[0], top[1], a, L, b, 4), 8);
      bl += FI.giglio(s[1], s[2], R, s[3] + 30, a === 2 ? {} : { tilt: [0.84, 0] });
    }
    t += st + P.stem(sp, 13) + bl + P.butterfly(830, 560, 1, -30);
    return tav(t + P.label(500, 916, 280, 50), { kind: 1 });
  }

  /* fiore grande a cinque petali con la colonna degli stami (ibisco, rosa di Saron) */
  function hibiscus(x, y, R, rot) {
    return P.bloom(x, y, R, { rot, rings: [[5, 1, 'riccio', 1.26]], crease: 0, c: (m) => {
      let th = '', dots = '';
      for (let i = 0; i < 5; i++) for (const a of [-13, 13]) { const d = dir(i * 72 + 4 + a); th += A.open('M' + pt(ap(m, d[0] * R * 0.24, d[1] * R * 0.24)) + 'L' + pt(ap(m, d[0] * R * 0.46, d[1] * R * 0.46))); }
      const col = mul(m, F(0, 0, 40, R));
      for (const [a, b] of [[-0.1, -0.36], [0.1, -0.36], [0, -0.52]]) dots += A.dot(ap(col, a, b)[0], ap(col, a, b)[1], Math.max(3, R * 0.03));
      return A.thin(th, 3) + P.shape([[0, 0.07], [-0.07, -0.02], [-0.045, -0.3], [0, -0.44], [0.045, -0.3], [0.07, -0.02]], col) + dots;
    } });
  }
  const leaf3 = (x, y, deg, L, o) => P.lobed(x, y, deg, L, [[0, 1, 0.3, 1, 0.5], [50, 0.68, 0.22, 1, 0.55]], Object.assign({ sinus: 0.6, teeth: L > 100 ? 15 : 0 }, o));
  function saron() {
    const sp = [[90, 950], [210, 790], [300, 600], [420, 430], [560, 300], [640, 190]], tw = [[300, 600], [470, 640], [640, 640]];
    let t = P.leaves(sp, 6, 128, leaf3, { ang: 64, stalk: 40, from: 0.1, to: 0.8 }) + P.leaves(tw, 2, 110, leaf3, { ang: 70, stalk: 34, from: 0.3, to: 0.62 });
    t += branch(tw, 8, 6) + branch(sp, 13, 7);
    t += P.bud(472, 400, 62, 110, { w: 1.05 }) + P.bud(250, 700, -70, 96, { w: 1.05 });
    t += hibiscus(650, 205, 138, 0) + hibiscus(712, 655, 126, 30);
    t += P.bee(240, 250, 1.4, 110);
    return tav(t + P.label(760, 900, 270, 56), { kind: 1 });
  }

  /* spiga di fiorellini a palchi (issopo, salvia, menta, lavanda) */
  function spikeFl(x, y, deg, L, k, o) {
    o = o || {};
    const step = L / (k + 0.7), list = [];
    for (let i = k - 1; i >= 0; i--) {
      const p = arcAt(x, y, deg, L, o.bend || 0, (i * step) / L), sc = 1 - (o.taper == null ? 0.07 : o.taper) * i, fl = o.kind || 'ovale';
      for (const g of [-1, 1]) list.push(P.petal(F(p[0], p[1], p[2] + g * (o.ang || 52), 1), fl, step * 1.05 * sc, step * 0.36 * sc));
      list.push(P.petal(F(p[0], p[1], p[2], 1), fl, step * 1.2 * sc, step * 0.36 * sc));
    }
    const e = arcAt(x, y, deg, L, o.bend || 0, (k * step) / L);
    return P.petal(F(e[0], e[1], e[2], 1), o.kind || 'ovale', step * 0.8, step * 0.3) + list.join('');
  }
  P.spikeFl = spikeFl;
  function issopo() {
    let t = P.ground(872, 51, { stones: 4, avoid: [340, 660] });
    const st = [[452, -26, 560, -16], [486, -8, 660, -6], [514, 8, 640, 8], [548, 26, 540, 18]];
    let top = '';
    for (const [x, a, L, b] of st) {
      const sp = P.arc(x, 884, a, L, b, 6), e = arcAt(x, 884, a, L, b, 1);
      t += P.leaves(sp, 5, 78, 'ovale', { pair: 1, ang: 58, from: 0.2, to: 0.9, taper: 0.2, leaf: { w: 1.05, rib: 1 }, lbend: 10 }) + P.stem(sp, 9);
      top += spikeFl(e[0], e[1], e[2], 200, 4);
    }
    t += top + P.bee(800, 300, 1.4, -50);
    return tav(t + P.label(500, 916, 280, 50), { kind: 3 });
  }

  /* siliqua: il baccello lungo e stretto della senape */
  const pod = (x, y, deg, L, w, turn) => P.ribbon(P.arc(x, y, deg, L, turn || 0, 4), (u) => (w || 9) * (u < 0.16 ? 0.5 + u * 3 : u > 0.7 ? Math.max(0, 1 - Math.pow((u - 0.7) / 0.3, 1.5)) : 1));
  function senape() {
    let t = P.ground(876, 61, { stones: 3, avoid: [560, 980] });
    const main = P.arc(400, 886, 2, 640, 8, 6);
    const br = [[0.3, 62, 300, -34], [0.46, -56, 290, 36], [0.62, 52, 260, -30], [0.78, -46, 220, 30], [1, 6, 110, 6]];
    let st = '', fl = '';
    br.forEach(([u, a, L, b], i) => {
      const p = arcAt(400, 886, 2, 640, 8, u), sp = P.arc(p[0], p[1], p[2] + a, L, b, 5), e = arcAt(p[0], p[1], p[2] + a, L, b, 1), g = a < 0 ? -1 : 1;
      st += P.stem(sp, 8);
      st += P.along(sp, 2, (x, y, h, k) => pod(x, y, h + (k % 2 ? 36 : -36) * g, 92, 9.5, (k % 2 ? -14 : 14) * g), 0.34, 0.64);
      const d = dir(e[2]), q = dir(e[2] + 90);
      fl += FI.quattro(e[0] - q[0] * 41 + d[0] * 4, e[1] - q[1] * 41 + d[1] * 4, 40, 10 + i * 13) + FI.quattro(e[0] + q[0] * 41 + d[0] * 4, e[1] + q[1] * 41 + d[1] * 4, 40, 40 + i * 9) + FI.quattro(e[0] + d[0] * 74, e[1] + d[1] * 74, 40, 25 + i * 17);
    });
    t += P.oak(392, 880, -64, 250, { lobes: 3, w: 0.3, depth: 0.5, skew: 1.1, veins: 1 }) + P.oak(410, 880, 62, 230, { lobes: 3, w: 0.3, depth: 0.5, skew: 1.1, veins: 1 }) + P.oak(396, 884, -22, 170, { lobes: 3, w: 0.3, depth: 0.5, skew: 1.1 });
    t += st + P.stem(main, 12) + fl;
    t += P.bird(640, 600, 1.15, true, 0) + P.bird(170, 470, 1.05, false, 0);
    let seeds = '';
    for (const [a, b] of [[-26, -18], [10, -28], [34, 4], [-8, 6], [-34, 22], [16, 32], [0, -4]]) seeds += A.circle(800 + a * 1.25, 770 + b * 1.25, 10);
    t += P.medal(800, 770, 86, seeds);
    return tav(t + P.label(780, 916, 250, 50), { kind: 1 });
  }

  /* bacca con la coroncina */
  const berry = (x, y, rx, ry, deg) => { const m = F(x, y, deg || 0, 1); return P.line([[-rx * 0.5, ry * 1.3], [-rx * 0.2, ry * 0.9], [0, ry * 1.34], [rx * 0.2, ry * 0.9], [rx * 0.5, ry * 1.3]].map((p) => [p[0], p[1], 1]), m) + circ(m, 0, 0, rx, ry); };
  function mirto() {
    const sp = [[70, 850], [240, 730], [420, 640], [600, 500], [740, 320], [800, 130]], tw = [[420, 640], [580, 700], [760, 690], [900, 620]];
    const lo = { pair: 1, ang: 56, taper: 0.2, leaf: { w: 0.95, rib: 1, veins: 0 }, lbend: 10 };
    let t = P.leaves(sp, 10, 112, 'ovale', Object.assign({ from: 0.08, to: 0.97, skipL: [3, 5, 7], skipR: [1, 4, 6, 8] }, lo)) + P.leaves(tw, 5, 100, 'ovale', Object.assign({ from: 0.2, to: 0.96, skipR: [1, 3], skipL: [2] }, lo));
    t += LF(800, 130, 8, 96, 'ovale', { w: 0.95 }) + LF(900, 620, 60, 88, 'ovale', { w: 0.95 });
    t += branch(tw, 7, 4.5) + branch(sp, 11, 5);
    const at = (spine, k, from, to, list) => P.along(spine, k, (x, y, h, i) => (list[i] ? list[i](x, y, h) : ''), from, to);
    const fl = (g, L, R, rot) => (x, y, h) => { const s = stalk(x, y, h + g * 62, L, -g * 14); return s[0] + FI.cinque(s[1], s[2], R, rot, { c: ['stami', 0.17, [-13, 13, 59, 85, 131, 157, 203, 229, 275, 301], 0.62] }); };
    const be = (g, L) => (x, y, h) => { const s = stalk(x, y, h + g * 100, L, g * 16); return s[0] + berry(s[1] + dir(s[3])[0] * 23, s[2] + dir(s[3])[1] * 23, 20, 24, s[3] + 180); };
    t += at(sp, 10, 0.08, 0.97, { 1: be(1, 70), 3: fl(-1, 110, 70, 0), 4: be(1, 76), 5: fl(-1, 118, 72, 20), 6: be(1, 70), 7: fl(-1, 112, 68, 40), 8: be(1, 64) });
    t += at(tw, 5, 0.2, 0.96, { 1: be(1, 66), 2: fl(-1, 90, 60, 10), 3: be(1, 60) });
    return tav(t + P.label(250, 896, 280, 58), { kind: 2 });
  }

  function alloro() {
    const L1 = P.arc(470, 872, -74, 940, 154, 10), L2 = P.arc(530, 872, 74, 940, -154, 10);
    const lo = { ang: 42, from: 0.08, to: 0.97, taper: 0.2, leaf: { w: 0.95, rib: 1, veins: 2 }, lbend: 10 };
    lo.skip = [3, 7];
    let t = P.leaves(L1, 14, 150, 'ovale', lo) + P.leaves(L2, 14, 150, 'ovale', Object.assign({ side: -1 }, lo));
    t += LF(L1[10][0], L1[10][1], 58, 96, 'ovale', { w: 0.95, veins: 0 }) + LF(L2[10][0], L2[10][1], -58, 96, 'ovale', { w: 0.95, veins: 0 });
    t += branch(L1, 8, 4) + branch(L2, 8, 4);
    for (const sp of [L1, L2]) t += P.along(sp, 14, (x, y, h, i) => { if (![3, 7].includes(i)) return ''; const g = sp === L1 ? 1 : -1, d = dir(h + g * 70), e = dir(h + g * 30); return seg(x, y, x + d[0] * 30, y + d[1] * 30) + seg(x, y, x + e[0] * 40, y + e[1] * 40) + A.circle(x + d[0] * 46, y + d[1] * 46, 18) + A.circle(x + e[0] * 62, y + e[1] * 62, 17); }, 0.08, 0.97);
    t += P.bow(500, 884, 1.3, 0);
    return tav(t + P.label(500, 500, 290, 70), { kind: 1 });
  }

  /* cipresso: una fiamma stretta fatta di ciuffi a punta che si coprono come squame; (x, y) = piede */
  function cypress(x, y, H, W, rows) {
    let t = A.rect(x - W * 0.1, y - H * 0.08, W * 0.2, H * 0.08 + 2);
    const env = (u) => W * (u < 0.25 ? 0.8 + 0.8 * u : Math.pow(1 - (u - 0.25) / 0.75, 0.75)), rh = (H * 0.92) / rows, B = W * 0.56;
    for (let j = rows - 1; j >= 0; j--) {
      const u = j / rows, yy = y - H * 0.06 - rh * j, w = env(u), k = w > W * 0.72 ? (j % 2 ? 2 : 3) : w > W * 0.42 ? (j % 2 ? 1 : 2) : 1, sp = Math.max(0, w - B * 0.5);
      for (let i = 0; i < k; i++) {
        const off = k === 1 ? 0 : k === 2 ? (i ? 1 : -1) * sp * 0.52 : (i - 1) * sp, bw = Math.max(B, (k === 1 ? 1.5 : 1.36) * sp);
        t += LF(x + off, yy, (off / W) * 16, rh * 2.2, 'goccia', { w: (bw / (rh * 2.2)) * 1.9, rib: 0, veins: 0 });
      }
    }
    return t;
  }
  function cipresso() {
    let t = A.circle(800, 190, 64) + A.path('M-20 640Q230 560 480 620T1020 600L1020 1020L-20 1020Z');
    t += A.path('M-20 760Q300 680 560 760T1020 740L1020 1020L-20 1020Z') + A.path('M560 1020Q640 860 590 760Q650 760 700 762Q760 880 760 1020Z');
    t += cypress(710, 668, 400, 62, 6) + cypress(410, 800, 720, 92, 9) + cypress(190, 760, 500, 72, 7);
    /* galbulo (la piccola pigna tonda) */
    const m = F(856, 836, 0, 1);
    let cone = circ(m, 0, 0, 56) + P.shape([[0, -20, 1], [19, -6, 1], [12, 16, 1], [-12, 16, 1], [-19, -6, 1]], m), th = '';
    for (const a of [0, 72, 144, 216, 288]) { const d = dir(a), e = dir(a + 36); th += seg(856 + d[0] * 20, 836 + d[1] * 20, 856 + d[0] * 56, 836 + d[1] * 56); }
    t += P.medal(856, 836, 84, cone + th);
    return tav(t, { kind: 1 });
  }

  /* ghianda: (x, y) = attacco del cappuccio, la punta guarda verso deg */
  function acorn(x, y, deg, H) {
    const u = U(x, y, deg, H);
    let t = u.s([[-0.27, -0.3], [-0.3, -0.6], [-0.17, -0.9], [0, -1, 1], [0.17, -0.9], [0.3, -0.6], [0.27, -0.3]]);
    t += u.s([[-0.35, -0.4, 1], [-0.37, -0.16], [-0.2, 0], [0, 0.04], [0.2, 0], [0.37, -0.16], [0.35, -0.4, 1], [0, -0.34]]);
    return t + A.thin(u.l([[-0.2, -0.08], [-0.06, -0.26]]) + u.l([[0.02, -0.04], [0.14, -0.22]]) + u.l([[-0.24, -0.24], [-0.17, -0.31]]) + u.l([[0.2, -0.1], [0.27, -0.24]]), 3);
  }
  function quercia() {
    const sp = [[60, 730], [240, 660], [420, 540], [590, 400], [790, 280], [950, 200]], t1 = [[420, 540], [450, 380], [520, 230]], t2 = [[590, 400], [720, 480], [870, 520]];
    const ok = (x, y, deg, L, o) => P.oak(x, y, deg, L, Object.assign({ lobes: 4, w: 0.29, depth: 0.52, rib: 2 }, o));
    let t = P.leaves(sp, 7, 190, ok, { ang: 56, stalk: 14, from: 0.1, to: 0.9, taper: 0.2, lbend: 12 }) + P.leaves(t1, 3, 160, ok, { ang: 58, stalk: 12, from: 0.3, to: 0.95, lbend: 12 }) + P.leaves(t2, 3, 160, ok, { ang: 58, stalk: 12, from: 0.3, to: 0.95, lbend: 12, side: -1 });
    t += ok(520, 230, 20, 150, {}) + ok(870, 520, 80, 150, {});
    t += branch(t1, 8, 5) + branch(t2, 8, 5) + branch(sp, 16, 7);
    const ac = (x, y, a, L, H) => { const s = stalk(x, y, a, L, 10); return s[0] + acorn(s[1], s[2], s[3], H); };
    t += ac(330, 600, 160, 36, 104) + ac(346, 596, 205, 30, 96) + ac(690, 340, 150, 40, 100) + ac(500, 300, 100, 30, 92) + ac(780, 500, 176, 34, 96);
    t += acorn(700, 872, 96, 104) + ok(420, 900, 76, 170, { bend: 10 });
    return tav(t + P.label(220, 890, 270, 58), { kind: 1 });
  }

  /* massa di foglie: una nuvola a festoni */
  const mass = (cx, cy, rx, ry, k, rot) => A.path(A.scallop(cx, cy, rx, ry, k || 9, 0.6, rot || 0));
  function sicomoro() {
    let t = A.path('M-20 700Q240 640 500 690T1020 670L1020 1020L-20 1020Z') + P.ground(880, 71, { stones: 3 });
    t += mass(500, 190, 170, 112, 10) + mass(250, 270, 170, 118, 10, 0.3) + mass(750, 270, 170, 118, 10, 0.6);
    t += P.ribbon([[440, 560], [360, 470], [280, 400]], [24, 11]) + P.ribbon([[560, 560], [650, 470], [730, 400]], [24, 11]) + P.ribbon([[500, 560], [506, 440], [500, 330]], [24, 12]);
    t += P.ribbon([[500, 905], [496, 780], [500, 640], [500, 540]], (u) => 62 - 24 * u + 30 * Math.pow(1 - u, 6));
    t += mass(170, 420, 132, 100, 9, 0.2) + mass(830, 420, 132, 100, 9, 0.5) + mass(380, 370, 130, 96, 9, 0.1) + mass(620, 370, 130, 96, 9, 0.4);
    for (const [x, y, d] of [[500, 200, 0], [250, 280, -30], [750, 280, 30], [170, 430, -50], [830, 430, 50], [380, 380, -14], [620, 380, 14]]) t += LF(x - 34, y + 30, d - 24, 84, 'cuore', { rib: 1, w: 0.9 }) + LF(x + 34, y + 34, d + 26, 80, 'cuore', { rib: 1, w: 0.9 });
    for (const [x, y] of [[452, 640], [540, 720], [470, 800]]) t += A.circle(x - 13, y - 10, 15) + A.circle(x + 14, y - 6, 15) + A.circle(x, y + 13, 15);
    return tav(t + P.label(230, 916, 260, 50), { kind: 1 });
  }

  function acacia() {
    const sp = [[60, 560], [250, 520], [450, 500], [650, 410], [850, 330], [960, 250]];
    const pin = (x, y, deg, L, b) => P.pinnate(x, y, deg, L, { pairs: 6, kind: 'spatola', ll: 0.19, ang: 82, bend: b, end: true, from: 0.13, to: 0.78, taper: false, w: 1, lbend: 0, pet: 7 });
    let t = '';
    const lv = [[150, 540, -24, 280, 14], [300, 514, 176, 300, 12], [430, 500, 14, 290, -12], [700, 392, 150, 300, -14], [690, 396, -2, 270, 12], [880, 318, 136, 270, -10]];
    for (const [x, y, d, L, b] of lv) t += pin(x, y, d, L, b);
    for (const [x, y, d] of [[250, 520, -20], [450, 500, 160], [650, 410, -30], [850, 330, 150]]) { const a = dir(d - 22), c = dir(d + 22); t += seg(x, y, x + a[0] * 46, y + a[1] * 46) + seg(x, y, x + c[0] * 46, y + c[1] * 46); }
    t += branch(sp, 10, 5);
    const pom = (x, y, a, L) => { const s = stalk(x, y, a, L, a < 0 ? -10 : 10), m = F(s[1] + dir(s[3])[0] * 30, s[2] + dir(s[3])[1] * 30, 0, 1); let dots = ''; for (const [a, b] of [[0, 0], [-13, -8], [12, -10], [-9, 13], [13, 10]]) dots += A.dot(m[4] + a, m[5] + b, 2.6); return s[0] + P.shape(P.scallopPts(33, 13, 0.09), m) + dots; };
    t += pom(120, 546, 150, 70) + pom(240, 520, -60, 60) + pom(540, 462, -34, 76) + pom(600, 436, 40, 60) + pom(790, 354, -70, 70) + pom(930, 280, 20, 60) + pom(400, 504, 130, 60);
    t += seg(560, 452, 556, 500) + P.ribbon(P.arc(556, 500, 190, 270, 70, 6), (u) => 17 * Math.sin(PI * Math.min(1, u * 1.15 + 0.06)), { node: 30 });
    return tav(t + P.label(250, 900, 270, 56), { kind: 2 });
  }

  /* ombrella del papiro: raggi sottili con una spighetta in punta; (x, y) = cima del fusto */
  function umbel(x, y, deg, R, k, spread) {
    let rays = '', tips = '', br = '';
    for (let i = 0; i < k; i++) {
      const f = i / (k - 1) - 0.5, a = deg + f * (spread || 220), L = R * (0.84 + 0.16 * Math.cos(f * 2.4)) * (i % 2 ? 0.88 : 1), e = arcAt(x, y, a, L, f * 50, 1), d = dir(e[2]);
      rays += P.line(P.arc(x, y, a, L, f * 50, 3));
      tips += A.ellipse(e[0] + d[0] * 13, e[1] + d[1] * 13, 9.5, 17, e[2]);
    }
    for (const a of [-74, 74, -30, 30]) br += LF(x, y + 6, deg + a, R * 0.4, 'lancia', { w: 1.25, rib: 0 });
    return A.open(P.d([[x, y]], false)) + `<g stroke-width="3.6">${rays}</g>` + tips + br;
  }
  function papiro() {
    let t = A.circle(810, 170, 66);
    const st = [[860, 12, 380, 10, 110, 10], [700, 6, 500, 8, 132, 13], [230, -8, 590, -6, 150, 14], [560, 4, 640, 4, 150, 14], [400, -2, 740, 0, 172, 16]];
    for (const [x, a, L, b, R, k] of st) { const e = arcAt(x, 900, a, L, b, 1); t += P.stem(P.arc(x, 900, a, L, b, 5), 15) + umbel(e[0], e[1], e[2], R, k); }
    t += P.blade(300, 880, -30, 300, 16, -50) + P.blade(640, 880, 34, 280, 16, 56) + P.blade(480, 880, 14, 240, 14, 30);
    t += A.waves(772, 12, 170, 1010);
    const m = F(820, 800, -4, 1);
    t += P.shape([[-40, -34, 1], [-30, -62], [0, -70], [34, -58], [50, -34, 1]], m) + circ(m, -14, -52, 15);
    t += P.shape([[-78, -34, 1], [-68, 8], [-34, 34], [34, 34], [68, 8], [78, -34, 1]], m) + A.thin(P.line([[-72, -10], [0, 0], [72, -10]], m) + P.line([[-58, 16], [0, 22], [58, 16]], m), 3);
    t += A.waves(846, 12, 170, 1010, 70);
    return tav(t, { kind: 1 });
  }

  /* libellula: s = 1 → lunga circa 130 */
  function dragonfly(x, y, s, deg) {
    const m = F(x, y, deg, s);
    let t = '';
    for (const g of [-1, 1]) t += P.shape([[g * 5, -30, 1], [g * 40, -52], [g * 86, -50], [g * 92, -36], [g * 44, -26]], m) + P.shape([[g * 5, -20, 1], [g * 44, -18], [g * 80, -6], [g * 76, 8], [g * 36, -4]], m);
    return t + P.shape([[0, -38], [-8, -24], [-6, 40], [0, 92], [6, 40], [8, -24]], m) + circ(m, 0, -44, 11) + A.thin(P.line([[-6, 6], [6, 6]], m) + P.line([[-5, 30], [5, 30]], m) + P.line([[-4, 54], [4, 54]], m), 3);
  }
  function canna() {
    let t = A.circle(190, 180, 60);
    const st = [[250, -7, 600, -6], [410, -2, 700, 2], [590, 4, 560, 6], [330, -4, 470, -4], [510, 2, 440, 4]];
    const head = (x, y, h, L) => { const m = F(x, y, h, 1); return P.line([[0, -L + 4], [0, -L - 62]], m) + P.shape([[-9, 0, 1], [-19, -14], [-20, -L + 16], [0, -L], [20, -L + 16], [19, -14], [9, 0, 1]], m); };
    t += P.blade(330, 900, -24, 640, 18, -34) + P.blade(500, 900, 20, 600, 18, 30) + P.blade(210, 900, -30, 420, 16, -46) + P.blade(680, 900, 30, 460, 17, 50) + P.blade(450, 900, -8, 520, 16, -14);
    for (const [x, a, L, b] of st) { const e = arcAt(x, 900, a, L, b, 1); t += P.stem(P.arc(x, 900, a, L, b, 5), 11) + head(e[0], e[1], e[2], 170); }
    /* la canna incrinata */
    t += P.stem(P.arc(760, 900, 6, 330, 4, 4), 11);
    const k = arcAt(760, 900, 6, 330, 4, 1);
    t += P.stem([[k[0], k[1]], [k[0] + 70, k[1] - 6], [k[0] + 150, k[1] + 60]], 11) + head(k[0] + 150, k[1] + 60, 128, 150);
    t += A.waves(800, 10, 180, 1010) + A.thin(A.open('M120 880Q200 868 280 880M520 900Q620 886 720 900M330 930Q400 920 470 930'), 3);
    t += dragonfly(770, 250, 1.25, -50);
    return tav(t + P.label(790, 914, 240, 50), { kind: 1 });
  }

  /* foglia di ninfea vista dall'alto: tonda, con la tacca verso deg */
  function pad(x, y, R, deg) {
    const pts = [[x, y, 1]];
    for (let i = 0; i <= 12; i++) { const d = dir(deg + 13 + (334 * i) / 12); pts.push([x + d[0] * R, y + d[1] * R, i === 0 || i === 12 ? 1 : 0]); }
    let th = '';
    for (let i = 1; i < 8; i++) { const d = dir(deg + i * 45); th += seg(x + d[0] * R * 0.2, y + d[1] * R * 0.2, x + d[0] * R * 0.74, y + d[1] * R * 0.74); }
    return P.shape(pts) + A.thin(th, 3);
  }
  function ninfea() {
    let t = A.thin(A.open('M150 480Q210 440 280 470M700 520Q780 500 850 540M330 880Q420 850 520 880M560 130Q640 110 720 140'), 3);
    t += pad(268, 300, 150, 120) + pad(770, 268, 132, 230) + pad(236, 650, 136, 60) + pad(742, 742, 150, 300) + pad(470, 850, 96, 0);
    t += P.bud(396, 156, -24, 124, { w: 1.1 });
    t += P.bloom(520, 492, 196, { rot: 8, rings: [[12, 1, 'punta', 1.3, 0, 0.3, 'alt'], [10, 0.72, 'punta', 1.3, 18, 0.2, 'alt'], [8, 0.46, 'punta', 1.25, 0, 0.08, 'alt']], c: ['punti', 0.17, 8] });
    t += dragonfly(830, 500, 0.9, -30);
    return tav(t, { kind: 4 });
  }

  const cutLeaf = (x, y, deg, L, o) => P.lobed(x, y, deg, L, [[0, 1, 0.13, 1, 0.56], [38, 0.92, 0.12, 1, 0.56], [80, 0.72, 0.11, 1, 0.56]], Object.assign({ sinus: 0.26 }, o));
  function anemone() {
    let t = P.ground(872, 81, { stones: 4, avoid: [340, 660] });
    const st = [[470, -24, 520, -22, 108, 10], [500, 0, 660, 4, 126, 0], [530, 24, 540, 24, 112, 30]];
    t += cutLeaf(430, 884, -64, 230) + cutLeaf(570, 884, 64, 230);
    let fl = '';
    for (const [x, a, L, b, R, rot] of st) {
      const e = arcAt(x, 884, a, L, b, 1), r = arcAt(x, 884, a, L, b, 0.7);
      t += P.stem(P.arc(x, 884, a, L, b, 5), 10);
      for (const d of [-66, 66]) t += LF(r[0], r[1], r[2] + d, 96, 'lancia', { w: 1.2, rib: 1 });
      fl += FI.anemone(e[0], e[1], R, rot);
    }
    t += fl + P.butterfly(180, 250, 0.95, 24);
    return tav(t + P.label(500, 916, 280, 50), { kind: 1 });
  }

  function narciso() {
    let t = P.ground(884, 91, { stones: 2, avoid: [300, 700] });
    t += P.blade(400, 890, -32, 500, 26, -34) + P.blade(600, 890, 34, 480, 26, 38) + P.blade(500, 890, 0, 400, 24, 4);
    const s1 = P.arc(470, 890, -14, 520, -14, 5), s2 = P.arc(530, 890, 12, 430, 20, 5), a = P.endOf(s1), b = P.endOf(s2);
    t += P.stem(s1, 12) + P.stem(s2, 12);
    t += FI.narciso(a[0] - 10, a[1] - 20, 160, 10) + FI.narciso(b[0] + 30, b[1] - 10, 144, 40);
    return tav(t + P.label(500, 922, 260, 48), { kind: 2 });
  }

  function tulipano() {
    let t = P.ground(876, 101, { stones: 3, avoid: [330, 670] });
    const st = [[440, -20, 440, -14, 200], [500, 0, 560, 2, 216], [560, 20, 420, 14, 190]];
    t += P.blade(410, 884, -52, 400, 44, -40, { base: 0.5 }) + P.blade(590, 884, 54, 380, 42, 42, { base: 0.5 });
    for (const [x, a, L, b, H] of st) { const e = arcAt(x, 884, a, L, b, 1); t += P.stem(P.arc(x, 884, a, L, b, 5), 13) + P.tulip(e[0], e[1] + 6, e[2], H, { w: 1.1 }); }
    t += P.blade(470, 884, -6, 250, 38, -14, { base: 0.5 }) + P.blade(530, 884, 8, 220, 36, 16, { base: 0.5 });
    t += P.bee(810, 330, 1.5, -40);
    return tav(t + P.label(500, 918, 270, 50), { kind: 1 });
  }

  /* capsula del papavero */
  function poppyPod(x, y, deg, H) {
    const u = U(x, y, deg, H);
    return u.s([[0, 0], [-0.3, -0.1], [-0.42, -0.48], [-0.3, -0.8], [0, -0.86], [0.3, -0.8], [0.42, -0.48], [0.3, -0.1]]) + u.s([[-0.46, -0.84, 1], [-0.3, -0.98], [0, -1.02], [0.3, -0.98], [0.46, -0.84, 1], [0, -0.78]]) +
      A.thin(u.l([[-0.16, -0.14], [-0.2, -0.46], [-0.14, -0.7]]) + u.l([[0.16, -0.14], [0.2, -0.46], [0.14, -0.7]]), 3);
  }
  function papavero() {
    let t = A.path('M-20 640Q250 590 520 640T1020 620L1020 1020L-20 1020Z') + P.ground(876, 111, { stones: 3, avoid: [330, 670] });
    const lf = (x, y, d, L, b) => P.oak(x, y, d, L, { sharp: 1, lobes: 4, depth: 0.6, w: 0.26, bend: b });
    t += lf(400, 884, -60, 250, -20) + lf(620, 884, 62, 240, 20);
    const s1 = P.arc(440, 884, -14, 560, -18, 5), s2 = P.arc(540, 884, 8, 470, 26, 5), s3 = P.arc(490, 884, -4, 380, 150, 8), s4 = P.arc(590, 884, 26, 330, 16, 5);
    t += P.stem(s1, 10) + P.stem(s2, 10) + P.stem(s3, 9) + P.stem(s4, 9);
    const a = P.endOf(s1), b = P.endOf(s2), c = P.endOf(s3), d = P.endOf(s4);
    t += P.bud(c[0], c[1], c[2], 104, { w: 1.2, sepals: 0 }) + poppyPod(d[0], d[1], d[2], 116);
    t += FI.papavero(a[0], a[1] - 10, 150, 10) + FI.papavero(b[0] + 20, b[1], 132, 60);
    t += P.butterfly(820, 220, 0.9, -20);
    return tav(t + P.label(500, 918, 270, 50), { kind: 1 });
  }

  function lavanda() {
    const hs = [-44, -22, 0, 22, 44], cx = 500, cy = 780;
    let t = '', top = '';
    hs.forEach((a, i) => {
      const L = 360 - Math.abs(a) * 1.2 + (i % 2) * 40, sp = P.arc(cx, cy, a, L, a * 0.25, 5), e = arcAt(cx, cy, a, L, a * 0.25, 1), lo = arcAt(cx, cy, 180 - a * 0.6, 150, 0, 1);
      t += seg(cx + (i - 2) * 9, cy + 26, lo[0], lo[1]) + P.stem(sp, 7);
      t += P.leaves(sp, 2, 100, 'olivo', { ang: 68, stalk: 16, from: 0.5, to: 0.78, leaf: { w: 1.4, rib: 0 }, lbend: 24 });
      top += spikeFl(e[0], e[1], e[2], 250, 5, { taper: 0.05 });
    });
    t += top + P.bow(cx, cy, 1.5, 0) + P.bee(170, 330, 1.35, 70) + P.bee(840, 420, 1.2, -60);
    return tav(t, { kind: 3 });
  }

  function rosmarino() {
    let t = P.ground(884, 121, { stones: 3, avoid: [330, 670] });
    const st = [[400, -20, 700, -16, [8, 10, 12]], [500, 0, 780, 5, [9, 11, 13]], [600, 20, 690, 18, [8, 10, 12]]];
    let fl = '';
    st.forEach(([x, a, L, b, nodes], q) => {
      const sp = P.arc(x, 890, a, L, b, 6), sl = nodes.filter((v, i) => i % 2 === 0), sr = nodes.filter((v, i) => i % 2 === 1);
      t += P.leaves(sp, 15, 84, 'olivo', { pair: 1, ang: 44, from: 0.07, to: 0.97, taper: 0.3, leaf: { w: 1.5, rib: 0 }, lbend: 6, skipL: sl, skipR: sr });
      t += P.stem(sp, 9);
      fl += P.along(sp, 15, (xx, yy, h, i) => { if (!nodes.includes(i)) return ''; const g = sl.includes(i) ? -1 : 1, d = dir(h + g * 70); return FI.cinque(xx + d[0] * 40, yy + d[1] * 40, 30, i * 30, { c: ['disco', 0.26] }); }, 0.07, 0.97);
      const e = P.endOf(sp);
      fl += LF(e[0], e[1], e[2], 60, 'olivo', { w: 1.5, rib: 0 });
    });
    t += fl + P.bee(170, 250, 1.3, 60);
    return tav(t + P.label(500, 924, 270, 46), { kind: 2 });
  }

  function salvia() {
    let t = P.ground(880, 131, { stones: 3, avoid: [330, 670] });
    const st = [[400, -17, 500, -12], [500, 0, 590, 3], [600, 17, 500, 12]];
    let top = '';
    for (const [x, a, L, b] of st) {
      const sp = P.arc(x, 888, a, L, b, 5), e = arcAt(x, 888, a, L, b, 1);
      t += P.leaves(sp, 3, 190, 'ovale', { pair: 1, ang: 62, stalk: 30, from: 0.16, to: 0.84, taper: 0.4, leaf: { w: 1.05, rib: 1, veins: 3, teeth: 13 }, lbend: 12 });
      t += P.stem(sp, 11);
      top += spikeFl(e[0], e[1], e[2], 250, 4);
    }
    t += top + P.bee(830, 250, 1.3, -50);
    return tav(t + P.label(500, 920, 270, 48), { kind: 1 });
  }

  function zafferano() {
    let t = A.path('M-20 652Q250 630 500 650T1020 640L1020 1020L-20 1020Z');
    const pl = [[270, 770, -5, 380, 0], [505, 790, 1, 470, 20], [740, 772, 6, 370, 40]];
    let top = '';
    for (const [x, y, a, L, rot] of pl) {
      t += P.roots(x, y + 40, 3, 104, x, 96);
      for (const [d, b] of [[-20, -12], [20, 12]]) t += P.blade(x + d * 1.4, y - 30, a + d, 210, 15, b, { rib: 0 });
      const sp = P.arc(x, y - 30, a, L * 0.62, a * 0.6, 4), e = P.endOf(sp);
      t += P.stem(sp, 11);
      let st = '';
      for (const d of [-13, 13]) { const s = stalk(e[0], e[1], e[2] + d, 236, d * 0.6); st += s[0] + A.dot(s[1], s[2], 7); }
      top += st + P.tulip(e[0], e[1], e[2], 196, { w: 0.84 }) + circ(F(e[0], e[1], e[2], 1), 0, -8, 20, 24);
      t += P.shape([[0, -52], [-50, -30], [-58, 10], [-30, 40], [0, 46], [30, 40], [58, 10], [50, -30]], F(x, y, 0, 1)) + A.thin(P.line([[-30, -30], [-36, 4], [-22, 34]], F(x, y, 0, 1)) + P.line([[30, -30], [36, 4], [22, 34]], F(x, y, 0, 1)) + P.line([[0, -40], [0, 36]], F(x, y, 0, 1)), 3);
    }
    return tav(t + top + P.label(500, 922, 260, 48), { kind: 1 });
  }

  function aloe() {
    let t = A.circle(190, 180, 62) + A.path('M-20 700Q240 640 500 690T1020 670L1020 1020L-20 1020Z') + P.ground(876, 141, { stones: 3, avoid: [330, 670] });
    const sp = P.arc(520, 870, 4, 640, 6, 5);
    t += P.stem(sp, 11);
    t += P.along(sp, 9, (x, y, h, i) => { const g = i % 2 ? 1 : -1, s = stalk(x, y, h + g * 96, 20, g * 40); return s[0] + P.petal(F(s[1], s[2], h + g * (150 - i * 5), 1), 'ovale', 74 - i * 2, 13); }, 0.62, 0.95);
    const e = P.endOf(sp);
    t += P.petal(F(e[0], e[1], e[2] - 16, 1), 'ovale', 54, 11) + P.petal(F(e[0], e[1], e[2] + 18, 1), 'ovale', 50, 11);
    const lv = [[-78, 330, -34], [80, 320, 36], [-56, 400, -30], [58, 390, 30], [-34, 440, -22], [36, 430, 22], [-12, 400, -10], [14, 380, 12]];
    for (const [a, L, b] of lv) {
      t += P.blade(500 + a * 0.5, 878, a, L, 37, b, { base: 0.92, pow: 1.5, rib: 0 });
      const m1 = arcAt(500 + a * 0.5, 878, a, L, b, 0.3), m2 = arcAt(500 + a * 0.5, 878, a, L, b, 0.52);
      t += A.thin(P.line([[-9, 0], [9, 0]], F(m1[0], m1[1], m1[2], 1)) + P.line([[-7, 0], [7, 0]], F(m2[0], m2[1], m2[2], 1)), 3);
    }
    return tav(t + P.label(500, 920, 260, 48), { kind: 1 });
  }

  /* capolino del cardo: una palla di brattee a punta con il ciuffo dei fiori; (x, y) = attacco */
  function thistleHead(x, y, deg, R) {
    const m = F(x, y, deg, R);
    let t = '';
    for (const a of [-58, 58, -44, 44, -30, 30, -15, 15, 0]) t += P.petal(mul(m, F(0, -1.2, a, 1)), 'lancia', 1.3 - Math.abs(a) / 240, 0.13);
    t += circ(m, 0, -0.86, 0.84, 0.88);
    for (const [yy, xs] of [[-1.34, [-0.3, 0.3]], [-1.02, [-0.56, 0, 0.56]], [-0.68, [-0.34, 0.34]], [-0.36, [-0.5, 0, 0.5]]]) for (const xx of xs) t += P.petal(mul(m, F(xx, yy + 0.2, xx * 46, 1)), 'punta', 0.56, 0.2);
    return t;
  }
  function cardo() {
    let t = P.ground(876, 151, { stones: 3, avoid: [330, 670] });
    const lf = (x, y, d, L, b) => P.oak(x, y, d, L, { sharp: 1, lobes: 5, depth: 0.62, w: 0.24, bend: b, veins: 0 });
    const main = P.arc(500, 884, -2, 560, 4, 5), s2 = P.arc(490, 640, -44, 330, 30, 5), s3 = P.arc(506, 560, 46, 300, -32, 5);
    t += lf(470, 884, -74, 250, -16) + lf(530, 884, 70, 240, 16);
    t += lf(506, 780, 62, 190, -10) + lf(506, 700, 60, 180, -10) + lf(500, 470, -62, 150, 10) + lf(arcAt(490, 640, -44, 330, 30, 0.55)[0], arcAt(490, 640, -44, 330, 30, 0.55)[1], -80, 130, 10) + lf(arcAt(506, 560, 46, 300, -32, 0.55)[0], arcAt(506, 560, 46, 300, -32, 0.55)[1], 84, 130, -10);
    const s4 = P.arc(498, 800, -62, 250, 40, 5), d4 = P.endOf(s4);
    t += P.stem(s4, 9) + P.stem(s2, 10) + P.stem(s3, 10) + P.stem(main, 13);
    const a = P.endOf(main), b = P.endOf(s2), c = P.endOf(s3);
    t += thistleHead(d4[0], d4[1], d4[2], 76) + thistleHead(b[0], b[1], b[2], 86) + thistleHead(c[0], c[1], c[2], 82) + thistleHead(a[0], a[1], a[2], 104);
    t += P.butterfly(830, 520, 0.9, -20) + P.bee(150, 200, 1.3, 120);
    return tav(t + P.label(500, 920, 260, 48), { kind: 1 });
  }

  function edera() {
    const rnd = A.rng(77);
    let t = '';
    for (let r = 0; r < 6; r++) { if (r) t += seg(50, 50 + r * 150, 950, 50 + r * 150); let x = 50 + (r % 2 ? 110 : 230) + rnd.range(-20, 20); while (x < 940) { t += seg(x, 50 + r * 150, x, 200 + r * 150); x += rnd.range(210, 260); } }
    const sp = [[150, 960], [210, 780], [340, 660], [300, 500], [420, 390], [600, 430], [700, 310], [650, 180], [790, 70]], tw = [[340, 660], [500, 700], [640, 640], [800, 700]];
    const ivy = (x, y, deg, L, o) => P.ivyLeaf(x, y, deg, L, o);
    t += P.leaves(sp, 9, 132, ivy, { ang: 84, stalk: 70, from: 0.06, to: 0.9, taper: 0.2, skip: [3] }) + P.leaves(tw, 3, 118, ivy, { ang: 84, stalk: 64, from: 0.34, to: 0.96, taper: 0.1, side: -1 });
    t += branch(tw, 6, 4) + branch(sp, 9, 4);
    const umb = (x, y, a) => { let u = '', b = ''; for (const d of [-44, 0, 44]) { const s = stalk(x, y, a + d, 66 - Math.abs(d) * 0.2, 0); u += s[0]; b += A.circle(s[1] + dir(s[3])[0] * 15, s[2] + dir(s[3])[1] * 15, 16); } return u + b; };
    t += umb(372, 432, -40) + umb(560, 676, 150);
    const t3 = [[700, 310], [800, 380], [900, 360]];
    t += P.leaves(t3, 2, 110, ivy, { ang: 84, stalk: 56, from: 0.5, to: 0.95 }) + branch(t3, 6, 4) + P.butterfly(200, 250, 1.1, 30);
    return tav(t, { kind: 1 });
  }

  function ginepro() {
    const sp = [[70, 850], [290, 700], [500, 570], [700, 410], [900, 260]];
    const nd = (spine, k) => P.leaves(spine, k, 84, 'goccia', { pair: 1, ang: 64, from: 0.16, to: 0.95, taper: 0.2, leaf: { w: 0.62, rib: 0 }, lbend: 0 });
    const sprays = [[0.12, -76, 330, 16], [0.3, 74, 300, -14], [0.47, -72, 330, 14], [0.64, 74, 290, -12], [0.82, -68, 260, 12]];
    let t = '', tw = '', be = '';
    sprays.forEach(([u, a, L, b], i) => {
      P.along(sp, 1, (x, y, h) => {
        const s = P.arc(x, y, h + a, L, b, 5), e = P.endOf(s);
        t += nd(s, 6) + LF(e[0], e[1], e[2], 70, 'goccia', { w: 0.62, rib: 0 });
        tw += P.stem(s, 9);
        be += P.along(s, 3, (xx, yy, hh, j) => { const g = (j + i) % 2 ? 1 : -1, d = dir(hh + g * 90), cx = xx + d[0] * 4, cy = yy + d[1] * 4; return A.circle(cx, cy, 22) + A.thin(seg(cx, cy - 9, cx, cy) + seg(cx, cy, cx - 8, cy + 6) + seg(cx, cy, cx + 8, cy + 6), 3); }, 0.26, 0.8);
        return '';
      }, u, u);
    });
    const e = P.endOf(sp);
    t += LF(e[0], e[1], e[2] - 34, 76, 'goccia', { w: 0.62, rib: 0 }) + LF(e[0], e[1], e[2] + 34, 76, 'goccia', { w: 0.62, rib: 0 }) + tw + branch(sp, 10, 6) + be;
    return tav(t + P.label(760, 890, 260, 56), { kind: 2 });
  }

  /* amento: una fila di palline che si coprono, sempre più piccole verso la punta */
  function catkin(x, y, deg, L, k, turn) {
    let t = '';
    for (let i = k - 1; i >= 0; i--) { const p = arcAt(x, y, deg, L, turn || 0, (i + 0.5) / k), r = (L / k) * (0.74 - 0.03 * i); t += A.ellipse(p[0], p[1], r * 0.86, r, p[2]); }
    return t;
  }
  function tamerice() {
    let t = A.path('M-20 760Q240 700 500 750T1020 730L1020 1020L-20 1020Z') + A.circle(820, 180, 60);
    const br = [[440, 900, -30, 760, -34], [500, 900, -6, 800, -10], [560, 900, 22, 760, 30], [470, 900, -54, 520, -30], [540, 900, 50, 520, 34]];
    let cat = '';
    br.forEach(([x, y, a, L, b], i) => {
      const sp = P.arc(x, y, a, L, b, 6);
      t += P.stem(sp, 8);
      cat += P.along(sp, i < 3 ? 6 : 4, (xx, yy, h, j) => { const g = (j % 2 ? 1 : -1) * (b < 0 ? -1 : 1), s = stalk(xx, yy, h + g * 50, 22, 0); return s[0] + catkin(s[1], s[2], s[3], 150 - j * 8, 5, -g * 26); }, 0.3, 0.9);
      const e = P.endOf(sp);
      cat += catkin(e[0], e[1], e[2], 130, 5, b * 0.2);
    });
    t += cat + P.ribbon([[505, 960], [500, 900], [498, 840]], [30, 16]);
    return tav(t + P.label(790, 900, 240, 52), { kind: 1 });
  }

  /* baccello della carruba: lungo, un po' storto, diviso dai semi */
  function carobPod(x, y, deg, L, turn, w) {
    const sp = P.arc(x, y, deg, L, turn, 6), wf = (u) => (w || 17) * (u < 0.1 ? 0.5 + 5 * u : u > 0.88 ? Math.max(0.1, 1 - Math.pow((u - 0.88) / 0.12, 2)) : 1), d = P.ribbonD(sp, wf, { cap: 'round', node: 26 });
    return A.path(d) + A.clip(d, P.along(sp, 5, (xx, yy, h) => P.line([[-30, 6], [0, -6], [30, 6]], F(xx, yy, h, 1)), 0.2, 0.84)) + A.open(d);
  }
  function carrubo() {
    const sp = [[60, 360], [260, 310], [470, 340], [680, 280], [960, 310]];
    const pin = (x, y, deg, L, b) => P.pinnate(x, y + 60, deg, L, { pairs: 4, kind: 'spatola', ll: 0.3, ang: 68, bend: b, end: false, from: 0.3, taper: false, w: 1.5, lbend: 0, pet: 10 });
    let t = pin(170, 270, -30, 230, 12) + pin(380, 262, 8, 220, -10) + pin(590, 248, -14, 230, 10) + pin(820, 232, 16, 210, -8);
    t += pin(236, 256, 164, 290, 14) + pin(770, 228, 194, 290, -12);
    t += branch(sp, 11, 7);
    t += carobPod(440, 344, 196, 400, 22) + carobPod(470, 346, 178, 440, -10) + carobPod(500, 344, 164, 400, -30) + carobPod(530, 340, 150, 330, -40);
    let seeds = '';
    for (const [a, b, r] of [[-30, -22, 20], [24, -30, -30], [34, 14, 40], [-18, 24, -10], [-44, 8, 70]]) seeds += A.ellipse(830 + a * 1.2, 790 + b * 1.2, 15, 11, r);
    t += P.medal(830, 790, 96, seeds);
    return tav(t + P.label(220, 900, 250, 54), { kind: 1 });
  }

  function noce() {
    const sp = [[60, 420], [260, 400], [470, 350], [700, 300], [960, 240]];
    const pin = (x, y, deg, L, b) => P.pinnate(x, y, deg, L, { pairs: 3, kind: 'ovale', ll: 0.38, ang: 62, bend: b, end: true, from: 0.16, to: 0.72, w: 1, lbend: -8, pet: 8, rib: 1, endScale: 1.15 });
    let t = pin(210, 404, -24, 330, 14) + pin(520, 340, 6, 310, -12) + pin(800, 280, -10, 280, 12) + pin(360, 378, 172, 360, 12) + pin(820, 276, 150, 330, -14);
    t += branch(sp, 13, 7);
    const nut = (x, y, a, L, R) => { const s = stalk(x, y, a, L, 8), cx = s[1] + dir(s[3])[0] * R, cy = s[2] + dir(s[3])[1] * R; return s[0] + A.circle(cx, cy, R) + A.thin(P.line([[0, -R * 0.8], [-R * 0.2, 0], [0, R * 0.8]], F(cx, cy, s[3], 1)), 3) + A.dot(cx + dir(s[3])[0] * R * 0.84, cy + dir(s[3])[1] * R * 0.84, 4); };
    t += nut(600, 322, 170, 30, 60) + nut(640, 314, 130, 34, 56) + nut(150, 412, 200, 26, 54);
    /* la noce aperta nel medaglione */
    const m = F(190, 790, 0, 1);
    let k = P.shape([[0, -70, 1], [-44, -56], [-66, -4], [-50, 52], [0, 76, 1], [50, 52], [66, -4], [44, -56]], m);
    for (const g of [-1, 1]) k += P.shape([[g * 7, -50], [g * 30, -44], [g * 46, -18], [g * 34, -2], [g * 48, 20], [g * 32, 46], [g * 7, 56]], m);
    t += P.medal(190, 790, 108, k);
    return tav(t + P.label(760, 900, 250, 54), { kind: 1 });
  }

  /* pigna: (x, y) = attacco, la punta guarda verso deg; squame a file sfalsate */
  function pineCone(x, y, deg, H, rows) {
    const m = F(x, y, deg, H), env = (u) => 0.34 * Math.pow(Math.sin(PI * Math.min(1, 0.12 + u * 0.86)), 0.7) * (u > 0.7 ? 1 - (u - 0.7) * 1.3 : 1), rh = 0.94 / rows;
    let t = P.shape([[0, 0.02], [-0.22, -0.04], [-0.36, -0.36], [-0.3, -0.72], [-0.12, -0.96], [0, -1.02], [0.12, -0.96], [0.3, -0.72], [0.36, -0.36], [0.22, -0.04]], m);
    for (let j = rows - 1; j >= 0; j--) {
      const u = (j + 0.2) / rows, w = env(u), k = Math.max(1, Math.round((2 * w) / (rh * 1.5)) + (j % 2)), dx = k > 1 ? (2 * w * 0.9) / k : 0;
      for (let i = 0; i < k; i++) t += P.shape(P.fanPts(56, 'rosa', rh * 1.75), mul(m, F((i - (k - 1) / 2) * dx, -u + rh * 0.4, (i - (k - 1) / 2) * 10, 1)));
    }
    return t;
  }
  /* ciuffo di aghi: un ventaglio chiuso con le righe degli aghi dentro */
  function needleTuft(x, y, deg, L, spread, k) {
    const pts = [[x, y, 1]];
    let th = '';
    for (let i = 0; i < k; i++) {
      const a = deg + (i / (k - 1) - 0.5) * spread, d = dir(a), l = L * (0.86 + 0.14 * Math.sin((i / (k - 1)) * PI));
      if (i === 0) { const e0 = dir(a - spread / (k - 1)); pts.push([x + e0[0] * l * 0.74, y + e0[1] * l * 0.74, 1]); }
      pts.push([x + d[0] * l, y + d[1] * l, 1]);
      if (i === k - 1) { const e1 = dir(a + spread / (k - 1)); pts.push([x + e1[0] * l * 0.74, y + e1[1] * l * 0.74, 1]); }
      if (i < k - 1) { const e = dir(a + spread / (k - 1) / 2); pts.push([x + e[0] * l * 0.78, y + e[1] * l * 0.78, 1]); th += seg(x + e[0] * l * 0.36, y + e[1] * l * 0.36, x + e[0] * l * 0.66, y + e[1] * l * 0.66); }
    }
    return P.shape(pts) + A.thin(th, 3);
  }
  P.needleTuft = needleTuft;
  function pino() {
    const sp = [[60, 420], [280, 370], [500, 350], [720, 290], [960, 270]];
    let t = P.along(sp, 5, (x, y, h, i) => needleTuft(x, y, h - 86 + i * 3, 260 - (i % 2) * 30, 48, 7), 0.08, 0.94);
    t += needleTuft(150, 400, 216, 240, 48, 7) + needleTuft(870, 278, 148, 240, 48, 7) + needleTuft(505, 350, 180, 180, 46, 6);
    t += branch(sp, 15, 8);
    t += P.stem([[318, 366], [316, 420]], 10) + P.stem([[690, 300], [694, 354]], 10) + pineCone(316, 404, 186, 350, 5) + pineCone(694, 340, 174, 320, 5);
    let nuts = '';
    for (const [a, b, r] of [[-28, -16, 30], [26, -22, -20], [0, 26, 80]]) nuts += P.petal(F(500 + a * 1.2, 830 + b * 1.2 + 26, r, 1), 'ovale', 56, 17);
    t += P.medal(500, 826, 90, nuts);
    return tav(t, { kind: 1 });
  }

  /* agrume: limone (a punta) o arancia (tonda) */
  function lemon(x, y, deg, H) {
    const u = U(x, y, deg, H);
    return u.s([[0, 0, 1], [-0.07, -0.05], [-0.26, -0.2], [-0.36, -0.52], [-0.24, -0.84], [-0.06, -0.95], [0, -1.04], [0.06, -0.95], [0.24, -0.84], [0.36, -0.52], [0.26, -0.2], [0.07, -0.05]]) +
      A.thin(u.l([[-0.2, -0.32], [-0.25, -0.54], [-0.18, -0.74]]), 3);
  }
  function citrusSlice(x, y, R, k) {
    let t = A.circle(x, y, R) + A.circle(x, y, R * 0.84);
    for (let i = 0; i < k; i++) t += P.shape(P.fanPts(180 / k - 4, 'tondo', R * 0.76), F(x, y, (i * 360) / k, 1)).replace('/>', ' stroke-width="3.6"/>');
    return t + A.circle(x, y, R * 0.2);
  }
  function limone() {
    const sp = [[60, 240], [280, 220], [500, 260], [720, 210], [960, 240]];
    const lo = { w: 0.95, rib: 1, veins: 3 };
    let t = P.leaves(sp, 5, 220, 'ovale', { ang: 58, stalk: 22, from: 0.1, to: 0.9, leaf: lo, lbend: 14, taper: 0.1 });
    t += branch(sp, 12, 7);
    const s1 = stalk(390, 244, 176, 60, 8), s2 = stalk(640, 236, 164, 70, -8);
    t += s1[0] + s2[0] + lemon(s1[1], s1[2], s1[3], 270) + lemon(s2[1], s2[2], s2[3], 250);
    t += FI.cinque(210, 400, 76, 10, { c: ['stami', 0.16, [-13, 13, 59, 85, 131, 157, 203, 229, 275, 301], 0.4] }) + seg(250, 226, 226, 330);
    t += citrusSlice(810, 740, 124, 6);
    return tav(t + P.label(240, 880, 260, 56), { kind: 1 });
  }

  /* frutto tondo appeso: arancia, mela; (x, y) = attacco del picciolo */
  function roundFruit(x, y, deg, R, kind) {
    const d = dir(deg), cx = x + d[0] * R, cy = y + d[1] * R, m = F(cx, cy, deg, R);
    if (kind === 'mela') return P.shape([[0, 0.86], [-0.5, 0.96], [-0.96, 0.4], [-0.9, -0.4], [-0.4, -0.94], [0, -0.8, 1], [0.4, -0.94], [0.9, -0.4], [0.96, 0.4], [0.5, 0.96]], m) + A.thin(P.line([[-0.58, 0.34], [-0.64, -0.1], [-0.44, -0.5]], m), 3) + A.thin(P.line([[-0.14, 0.86], [0, 0.94], [0.14, 0.86]], m), 3);
    let dots = '';
    for (const [a, b] of [[-0.4, -0.3], [-0.1, -0.5], [0.3, -0.36], [0.44, 0.04], [-0.5, 0.1]]) dots += A.dot(ap(m, a, b)[0], ap(m, a, b)[1], 2.6);
    return circ(m, 0, 0, 1) + dots + A.dot(ap(m, 0, 0.9)[0], ap(m, 0, 0.9)[1], 5);
  }
  function arancio() {
    const sp = [[60, 260], [270, 230], [500, 270], [730, 220], [960, 250]], tw = [[500, 270], [560, 420], [520, 560]];
    const lo = { w: 1, rib: 1, veins: 2 };
    let t = P.leaves(sp, 6, 190, 'ovale', { ang: 60, stalk: 20, from: 0.08, to: 0.94, leaf: lo, lbend: 14, skip: [3] }) + P.leaves(tw, 2, 170, 'ovale', { ang: 64, stalk: 18, from: 0.4, to: 0.9, leaf: lo, lbend: 12 });
    t += branch(tw, 8, 6) + branch(sp, 12, 7);
    const fr = (x, y, a, L, R) => { const s = stalk(x, y, a, L, 6); return s[0] + roundFruit(s[1], s[2], s[3], R); };
    t += fr(300, 236, 176, 40, 104) + fr(520, 560, 170, 30, 100) + fr(740, 224, 186, 50, 96);
    const bl = (x, y, R, rot) => FI.cinque(x, y, R, rot, { c: ['stami', 0.2, [0, 72, 144, 216, 288], 0.4] });
    t += seg(870, 240, 880, 330) + bl(884, 400, 70, 0) + seg(120, 250, 130, 330) + bl(134, 396, 66, 20);
    t += citrusSlice(210, 760, 118, 8);
    return tav(t + P.label(770, 890, 260, 56), { kind: 1 });
  }

  /* pera o mela cotogna: (x, y) = picciolo; fat = quanto è panciuta */
  function pear(x, y, deg, H, fat, cut) {
    const u = U(x, y, deg, H), f = fat || 1;
    let t = u.s([[0, 0], [-0.1 * f, -0.04], [-0.17 * f, -0.3], [-0.34 * f, -0.56], [-0.38 * f, -0.8], [-0.2 * f, -0.98], [0, -1], [0.2 * f, -0.98], [0.38 * f, -0.8], [0.34 * f, -0.56], [0.17 * f, -0.3], [0.1 * f, -0.04]]);
    if (!cut) return t + A.thin(u.l([[-0.2 * f, -0.56], [-0.26 * f, -0.76], [-0.16 * f, -0.9]]), 3) + u.s([[-0.07, -0.97, 1], [-0.03, -1.03], [0.04, -1.03], [0.07, -0.97, 1]]);
    t += u.s([[0, -0.52, 1], [-0.13 * f, -0.66], [-0.14 * f, -0.8], [0, -0.9, 1], [0.14 * f, -0.8], [0.13 * f, -0.66]]);
    for (const g of [-1, 1]) t += P.petal(mul(u.m, F(g * 0.055 * f, -0.84, g * 12, 1)), 'ovale', 0.2, 0.036 * f).replace('/>', ' fill="#111"/>');
    return t + A.thin(u.l([[0, -0.06], [0, -0.5]]), 3);
  }
  function cotogna() {
    const sp = [[60, 230], [280, 210], [500, 250], [720, 200], [960, 230]];
    let t = P.leaves(sp, 5, 180, 'tondo', { ang: 64, stalk: 50, from: 0.1, to: 0.9, leaf: { w: 0.92, rib: 1, veins: 3 }, lbend: 12, skip: [2] });
    t += branch(sp, 13, 8);
    const s1 = stalk(350, 222, 178, 34, 6), s2 = stalk(650, 216, 170, 40, -6);
    t += s1[0] + s2[0] + pear(s1[1], s1[2], s1[3], 330, 1.5) + pear(s2[1], s2[2], s2[3], 300, 1.5);
    t += FI.cinque(200, 740, 118, 10, { c: ['stami', 0.16, [-13, 13, 59, 85, 131, 157, 203, 229, 275, 301], 0.4] }) + LF(330, 800, 100, 150, 'tondo', { w: 0.92, veins: 2 }) + LF(110, 620, -30, 120, 'tondo', { w: 0.92, veins: 0 });
    return tav(t + P.label(760, 880, 260, 56), { kind: 1 });
  }

  function pero() {
    const sp = [[80, 950], [200, 760], [330, 560], [520, 380], [700, 220], [820, 80]];
    let t = P.leaves(sp, 6, 180, 'largo', { ang: 62, stalk: 26, from: 0.12, to: 0.92, leaf: { w: 0.85, rib: 1, veins: 2 }, lbend: 12, skip: [2] });
    t += LF(820, 80, 30, 120, 'largo', { w: 0.85 });
    t += branch(sp, 15, 7);
    const pr = (x, y, a, L, H) => { const s = stalk(x, y, a, L, 10); return s[0] + pear(s[1], s[2], 180, H, 1); };
    t += pr(330, 560, 150, 60, 250) + pr(520, 380, 120, 70, 270) + pr(700, 220, 110, 60, 240);
    t += P.bee(180, 300, 1.5, 40);
    return tav(t + P.label(760, 900, 260, 54), { kind: 2 });
  }

  function melo() {
    const sp = [[60, 330], [270, 290], [500, 320], [730, 260], [960, 280]], tw = [[270, 290], [300, 180], [380, 100]];
    const lo = { w: 0.9, rib: 1, veins: 2 };
    let t = P.leaves(sp, 6, 160, 'largo', { ang: 62, stalk: 44, from: 0.1, to: 0.94, leaf: lo, lbend: 12, skip: [1, 4] }) + P.leaves(tw, 2, 130, 'largo', { ang: 62, stalk: 36, from: 0.5, to: 0.95, leaf: lo, lbend: 10 });
    t += branch(tw, 8, 5) + branch(sp, 13, 7);
    const fr = (x, y, a, L, R) => { const s = stalk(x, y, a, L, 6); return s[0] + roundFruit(s[1], s[2], 180, R, 'mela'); };
    t += fr(430, 316, 176, 76, 104) + fr(650, 286, 190, 84, 98) + fr(200, 304, 186, 76, 90);
    t += FI.ciliegio(820, 190, 72, 0) + FI.ciliegio(700, 130, 62, 30) + FI.ciliegio(890, 310, 60, 50) + P.bud(600, 180, -30, 74, { w: 1.1 }) + seg(730, 260, 716, 180) + seg(800, 264, 816, 240);
    /* mela tagliata */
    const m = F(800, 764, 0, 84);
    let cut = P.shape([[0, 0.86], [-0.5, 0.96], [-0.96, 0.4], [-0.9, -0.4], [-0.4, -0.94], [0, -0.8, 1], [0.4, -0.94], [0.9, -0.4], [0.96, 0.4], [0.5, 0.96]], m);
    cut += P.shape([[0, 0.5, 1], [-0.36, 0.2], [-0.34, -0.26], [0, -0.44, 1], [0.34, -0.26], [0.36, 0.2]], m);
    for (const g of [-1, 1]) cut += P.petal(mul(m, F(g * 0.15, 0.2, g * 10, 1)), 'ovale', 0.36, 0.09).replace('/>', ' fill="#111"/>');
    t += P.medal(800, 760, 128, cut);
    return tav(t + P.label(240, 900, 260, 54), { kind: 1 });
  }

  function ciliegio() {
    const sp = [[60, 250], [280, 220], [500, 260], [720, 210], [960, 240]];
    const lo = { w: 0.86, rib: 1, veins: 3, teeth: 12 };
    let t = P.leaves(sp, 7, 170, 'largo', { ang: 62, stalk: 44, from: 0.06, to: 0.95, leaf: lo, lbend: 12, skip: [1, 3, 5] });
    t += branch(sp, 12, 7);
    const pair = (x, y, a, L1, L2) => {
      let r = '';
      for (const [d, L, b] of [[-17, L1, -16], [17, L2, 18]]) { const s = stalk(x, y, a + d, L, b), q = dir(180); r += s[0] + A.circle(s[1], s[2] + 40, 46) + A.thin(P.line([[-26, 6], [-28, -14], [-12, -28]], F(s[1], s[2] + 40, 0, 1)), 3); }
      return r;
    };
    t += pair(340, 230, 180, 230, 300) + pair(596, 250, 176, 320, 240) + pair(800, 216, 184, 220, 300) + pair(214, 236, 176, 260, 340);
    t += FI.ciliegio(880, 430, 70, 20) + seg(900, 236, 884, 362);
    const b2 = [[520, 850], [700, 822], [960, 760]];
    t += LF(600, 838, -40, 120, 'largo', lo) + LF(840, 792, 120, 130, 'largo', lo) + branch(b2, 9, 6) + P.bird(720, 812, 1.45, true, 0);
    return tav(t + P.label(250, 890, 260, 56), { kind: 1 });
  }

  /* baccello corto e piatto (lenticchia) */
  const lentilPod = (x, y, deg, L) => { const m = F(x, y, deg, L); return P.shape([[0, 0, 1], [-0.2, -0.2], [-0.24, -0.6], [0, -1, 1], [0.24, -0.6], [0.2, -0.2]], m) + A.thin(P.line([[-0.1, -0.34], [0, -0.42], [0.1, -0.34]], m) + P.line([[-0.1, -0.62], [0, -0.7], [0.1, -0.62]], m), 3); };
  function lenticchie() {
    let t = P.ground(876, 161, { stones: 3, avoid: [540, 990] });
    const st = [[380, -26, 640, -22], [460, -2, 740, -4], [540, 24, 620, 20]];
    const pin = (x, y, deg, L, b) => P.pinnate(x, y, deg, L, { pairs: 5, kind: 'spatola', ll: 0.2, ang: 76, bend: b, end: false, from: 0.2, to: 0.84, taper: false, w: 1.1, lbend: 0, pet: 7 }) + P.tendril(arcAt(x, y, deg, L, b, 1)[0], arcAt(x, y, deg, L, b, 1)[1], deg + b, 80, 1.3, { flip: b < 0, sw: 3.6 });
    let ex = '';
    st.forEach(([x, a, L, b], i) => {
      const sp = P.arc(x, 884, a, L, b, 5);
      t += P.along(sp, 3, (xx, yy, h, j) => { const g = (j + i) % 2 ? 1 : -1; return pin(xx, yy, h + g * 58, 250 - j * 24, -g * 14); }, 0.2, 0.84);
      ex += P.along(sp, 3, (xx, yy, h, j) => { const g = (j + i) % 2 ? -1 : 1, s = stalk(xx, yy, h + g * 64, 60, g * 30); return s[0] + (j === 2 ? FI.cinque(s[1], s[2], 36, 0, { c: ['disco', 0.28] }) : lentilPod(s[1], s[2], s[3] + g * 30, 92)); }, 0.2, 0.84);
      t += P.stem(sp, 8);
    });
    t += ex;
    let seeds = '';
    for (const [a, b] of [[-36, -26], [4, -40], [40, -16], [-14, -4], [26, 20], [-40, 14], [-6, 38]]) seeds += A.ellipse(820 + a * 1.25, 770 + b * 1.25, 19, 14, a);
    t += P.medal(820, 770, 100, seeds);
    return tav(t + P.label(790, 918, 240, 48), { kind: 1 });
  }

  function zucca() {
    let t = A.path('M-20 640Q250 590 520 640T1020 620L1020 1020L-20 1020Z') + P.ground(880, 171, { stones: 0 });
    const vine = [[60, 760], [220, 690], [400, 560], [560, 430], [740, 360], [960, 380]];
    const lf = (x, y, a, sl, L) => { const s = stalk(x, y, a, sl, 0); return s[0] + P.gourdLeaf(s[1], s[2], s[3], L, { teeth: 0 }); };
    t += lf(250, 676, -26, 90, 190, { veins: 0 }) + lf(590, 420, -14, 90, 200);
    t += P.stem(vine, 14);
    /* la zucca a spicchi */
    const cx = 560, cy = 720, R = 190;
    t += P.shape([[-16, -150, 1], [-30, -200], [-10, -240], [26, -246, 1], [20, -200], [22, -150, 1]], F(cx, cy, 0, 1));
    for (const [dx, rx] of [[-150, 60], [150, 60], [-96, 78], [96, 78], [-36, 86], [36, 86]]) t += A.ellipse(cx + dx, cy, rx, R * 0.82 - Math.abs(dx) * 0.16, 0);
    t += A.ellipse(cx, cy + 4, 62, R * 0.84, 0);
    /* fiore a stella */
    t += P.bloom(180, 420, 100, { rot: 0, rings: [[5, 1, 'punta', 1.7, 0, 0]], c: ['disco', 0.24] });
    return tav(t + P.label(240, 916, 250, 50), { kind: 1 });
  }

  function aglioCipolla() {
    let t = A.path('M-20 720L1020 720L1020 1020L-20 1020Z');
    /* cipolla */
    const o = F(300, 700, 0, 1);
    t += P.blade(280, 480, -10, 330, 20, -24, { rib: 0, base: 0.8 }) + P.blade(320, 480, 12, 300, 20, 30, { rib: 0, base: 0.8 }) + P.blade(300, 470, 2, 380, 20, 6, { rib: 0, base: 0.8 });
    t += P.roots(300, 716, 5, 70, 9, 110);
    t += P.shape([[0, -250, 1], [-36, -220], [-150, -150], [-170, -60], [-110, 10], [0, 26], [110, 10], [170, -60], [150, -150], [36, -220]], o);
    t += A.thin(P.line([[-20, -226], [-96, -140], [-104, -50], [-56, 10]], o) + P.line([[20, -226], [96, -140], [104, -50], [56, 10]], o) + P.line([[0, -230], [0, 14]], o), 3);
    /* aglio */
    const g = F(690, 706, 0, 1);
    t += P.roots(690, 722, 5, 60, 4, 110);
    t += P.shape([[0, -300, 1], [-18, -230], [-40, -200], [-130, -130], [-140, -40], [-70, 14], [0, 20], [70, 14], [140, -40], [130, -130], [40, -200], [18, -230]], g);
    t += P.shape([[0, -196, 1], [-52, -120], [-50, -30], [0, 16, 1], [50, -30], [52, -120]], g);
    t += A.open(P.d([[-40, -196], [-96, -110], [-92, -24], [-52, 10]], false, g)) + A.open(P.d([[40, -196], [96, -110], [92, -24], [52, 10]], false, g));
    /* spicchi sciolti e mezza cipolla */
    t += P.shape([[0, 0, 1], [-34, -30], [-30, -84], [0, -116, 1], [16, -80], [20, -30]], F(880, 860, 60, 1)) + P.shape([[0, 0, 1], [-34, -30], [-30, -84], [0, -116, 1], [16, -80], [20, -30]], F(560, 900, -70, 1));
    for (const r of [112, 84, 56, 28]) t += A.ellipse(200, 870, r, r * 0.86, 0);
    return tav(t, { kind: 2 });
  }

  function felce() {
    let t = P.ground(880, 181, { stones: 3, avoid: [340, 660] });
    const fr = (x, a, L, b) => P.pinnate(x, 886, a, L, { pairs: 9, kind: 'lancia', ll: 0.27, ang: 78, bend: b, end: true, from: 0.2, to: 0.8, taper: 2, tmin: 0.46, w: 0.76, lbend: -6, pet: 8, endScale: 0.7 });
    t += fr(460, -36, 640, -26) + fr(540, 36, 620, 26) + fr(500, 0, 780, 6);
    /* pastorali: le fronde giovani ancora arrotolate */
    for (const [x, a, L, fl] of [[476, -17, 330, 1], [524, 18, 300, 0]]) {
      const sp = P.arc(x, 886, a, L, 0, 3), e = P.endOf(sp), d = dir(e[2]), nrm = dir(e[2] + (fl ? -90 : 90)), pts = [];
      for (let i = 0; i <= 22; i++) { const u = i / 22, ang = u * 3.4 * PI, r = 44 * (1 - 0.7 * u); pts.push([e[0] + nrm[0] * 44 - nrm[0] * Math.cos(ang) * r + d[0] * Math.sin(ang) * r, e[1] + nrm[1] * 44 - nrm[1] * Math.cos(ang) * r + d[1] * Math.sin(ang) * r]); }
      t += P.stem(sp.concat(pts.slice(1)), 13);
    }
    t += P.butterfly(820, 300, 0.95, -24);
    return tav(t + P.label(500, 920, 270, 48), { kind: 3 });
  }

  function menta() {
    let t = P.ground(880, 191, { stones: 3, avoid: [340, 660] });
    const st = [[440, -26, 600, -10], [500, 0, 720, 3], [560, 26, 600, 10]];
    let top = '';
    for (const [x, a, L, b] of st) {
      const sp = P.arc(x, 888, a, L, b, 5), e = arcAt(x, 888, a, L, b, 1);
      t += P.leaves(sp, 3, 124, 'ovale', { pair: 1, ang: 66, stalk: 34, from: 0.2, to: 0.7, taper: 0.3, leaf: { w: 1.2, rib: 1, veins: 2, teeth: 13 }, lbend: 10 });
      t += P.stem(sp, 10);
      top += P.along(sp, 2, (xx, yy, h) => { let w = ''; for (const [dx, dy, r] of [[-25, 0, 18], [25, 0, 18], [0, 5, 15]]) { const p = ap(F(xx, yy, h, 1), dx, dy); w += A.circle(p[0], p[1], r); } return w; }, 0.82, 0.93);
      top += spikeFl(e[0], e[1], e[2], 120, 2);
    }
    t += top + P.bee(160, 260, 1.3, 70);
    return tav(t + P.label(500, 922, 270, 46), { kind: 1 });
  }

  /* ================= Disegni ================= */
  ADC.addDrawings('botanica', [
    { id: 'botanica-ulivo', title: 'Ramo d’ulivo', level: 2, ref: 'Genesi 8,11', text: 'La colomba tornò da Noè con un ramoscello d’ulivo nel becco: la terra era di nuovo asciutta.', make: ulivo },
    { id: 'botanica-vite', title: 'La vite e i grappoli', level: 3, ref: 'Giovanni 15,5', text: 'Gesù dice: io sono la vite, voi i tralci. Chi rimane in me porta molto frutto.', make: vite },
    { id: 'botanica-fico', title: 'Il fico', level: 1, ref: 'Luca 21,29-30', text: 'Quando il fico mette le foglie, sapete che l’estate è vicina.', make: fico },
    { id: 'botanica-melograno', title: 'Il melograno', level: 2, ref: 'Deuteronomio 8,8', text: 'La terra promessa è terra di frumento, di viti, di fichi e di melograni.', make: melograno },
    { id: 'botanica-palma', title: 'La palma da dattero', level: 2, ref: 'Giovanni 12,13', text: 'La folla prese dei rami di palma e andò incontro a Gesù gridando: Osanna!', make: palma },
    { id: 'botanica-cedro', title: 'Il cedro del Libano', level: 1, ref: 'Salmo 92,13', text: 'Il giusto fiorirà come palma, crescerà come cedro del Libano.', make: cedro },
    { id: 'botanica-grano', title: 'Spighe di grano', level: 3, ref: 'Giovanni 12,24', text: 'Se il chicco di grano caduto in terra muore, produce molto frutto.', make: grano },
    { id: 'botanica-orzo', title: 'Spighe d’orzo', level: 1, ref: 'Giovanni 6,9', text: 'Un ragazzo aveva cinque pani d’orzo e due pesci: Gesù sfamò tutta la folla.', make: orzo },
    { id: 'botanica-lino', title: 'Il lino', level: 2, ref: 'Proverbi 31,13', text: 'La donna saggia si procura lana e lino e li lavora volentieri con le sue mani.', make: lino },
    { id: 'botanica-mandorlo', title: 'Mandorlo in fiore', level: 3, ref: 'Geremia 1,11', text: 'Che cosa vedi, Geremia? Vedo un ramo di mandorlo: il primo albero a fiorire.', make: mandorlo },
    { id: 'botanica-giglio', title: 'Il giglio dei campi', level: 2, ref: 'Matteo 6,28', text: 'Guardate come crescono i gigli del campo: neanche Salomone vestiva come uno di loro.', make: giglio },
    { id: 'botanica-rosa-di-saron', title: 'La rosa di Saron', level: 2, ref: 'Cantico 2,1', text: 'Io sono un fiore della pianura di Saron, un giglio delle valli.', make: saron },
    { id: 'botanica-issopo', title: 'L’issopo', level: 3, ref: 'Salmo 51,9', text: 'Purificami con l’issopo e sarò puro; lavami e sarò più bianco della neve.', make: issopo },
    { id: 'botanica-senape', title: 'La pianta di senape', level: 3, ref: 'Matteo 13,31-32', text: 'Il granello di senape è il più piccolo dei semi, ma diventa un albero e gli uccelli vi fanno il nido.', make: senape },
    { id: 'botanica-mirto', title: 'Il mirto', level: 2, ref: 'Isaia 55,13', text: 'Invece di spine cresceranno cipressi, invece di ortiche cresceranno mirti.', make: mirto },
    { id: 'botanica-alloro', title: 'Corona d’alloro', level: 2, ref: '1 Corinzi 9,25', text: 'Gli atleti corrono per una corona che appassisce; noi per una che dura per sempre.', make: alloro },
    { id: 'botanica-cipresso', title: 'I cipressi', level: 2, ref: 'Isaia 60,13', text: 'Verranno il cipresso, l’olmo e l’abete, per abbellire il luogo del santuario.', make: cipresso },
    { id: 'botanica-quercia', title: 'Ramo di quercia', level: 2, ref: 'Genesi 18,1', text: 'Il Signore apparve ad Abramo alle querce di Mamre, nell’ora più calda del giorno.', make: quercia },
    { id: 'botanica-sicomoro', title: 'Il sicomoro', level: 2, ref: 'Luca 19,4', text: 'Zaccheo era piccolo di statura: per vedere Gesù salì su un sicomoro.', make: sicomoro },
    { id: 'botanica-acacia', title: 'L’acacia', level: 3, ref: 'Esodo 25,10', text: 'Con il legno di acacia fu costruita l’arca dell’alleanza.', make: acacia },
    { id: 'botanica-papiro', title: 'Il papiro del Nilo', level: 3, ref: 'Esodo 2,3', text: 'La mamma di Mosè lo mise in un cestello di papiro, fra i giunchi sulla riva del Nilo.', make: papiro },
    { id: 'botanica-canna', title: 'Le canne dello stagno', level: 2, ref: 'Matteo 12,20', text: 'Non spezzerà una canna incrinata e non spegnerà una fiamma debole.', make: canna },
    { id: 'botanica-ninfea', title: 'La ninfea', level: 2, text: 'Sull’acqua ferma dello stagno si apre un fiore bianco, pulito come il primo giorno.', make: ninfea },
    { id: 'botanica-anemone', title: 'Gli anemoni', level: 2, ref: 'Luca 12,27', text: 'Guardate i fiori del campo: non filano e non tessono, eppure il Padre li veste.', make: anemone },
    { id: 'botanica-narciso', title: 'Il narciso', level: 1, ref: 'Isaia 35,1', text: 'Si rallegri il deserto, fiorisca la steppa: come fiore di narciso fiorisca.', make: narciso },
    { id: 'botanica-tulipano', title: 'Tulipani selvatici', level: 1, ref: 'Cantico 2,12', text: 'I fiori sono apparsi nei campi, il tempo del canto è tornato.', make: tulipano },
    { id: 'botanica-papavero', title: 'Il papavero', level: 2, ref: 'Isaia 40,8', text: 'L’erba secca, il fiore appassisce, ma la parola del nostro Dio dura per sempre.', make: papavero },
    { id: 'botanica-lavanda', title: 'Mazzo di lavanda', level: 3, text: 'Un profumo che resta a lungo: come una preghiera che sale.', make: lavanda },
    { id: 'botanica-rosmarino', title: 'Il rosmarino', level: 3, text: 'Verde tutto l’anno, anche d’inverno: un piccolo segno di fedeltà.', make: rosmarino },
    { id: 'botanica-salvia', title: 'La salvia', level: 2, text: 'Foglie morbide e fiori a spiga: l’erba buona dell’orto.', make: salvia },
    { id: 'botanica-zafferano', title: 'Lo zafferano', level: 1, ref: 'Cantico 4,14', text: 'Nardo e zafferano, cannella e cinnamomo: il giardino profuma di ogni aroma.', make: zafferano },
    { id: 'botanica-aloe', title: 'L’aloe', level: 1, ref: 'Giovanni 19,39', text: 'Nicodemo portò una mistura di mirra e di aloe per la sepoltura di Gesù.', make: aloe },
    { id: 'botanica-cardo', title: 'Il cardo', level: 3, ref: 'Genesi 3,18', text: 'La terra produrrà spine e cardi; ma anche tra le spine sboccia un fiore.', make: cardo },
    { id: 'botanica-edera', title: 'L’edera sul muro', level: 3, text: 'Si arrampica piano, foglia dopo foglia, e resta verde tutto l’anno.', make: edera },
    { id: 'botanica-ginepro', title: 'Il ginepro', level: 3, ref: '1 Re 19,5', text: 'Elia, stanco, si addormentò sotto un arbusto del deserto; un angelo lo svegliò: àlzati e mangia.', make: ginepro },
    { id: 'botanica-tamerice', title: 'Il tamerice', level: 3, ref: 'Genesi 21,33', text: 'Abramo piantò un tamerice a Bersabea e lì invocò il nome del Signore.', make: tamerice },
    { id: 'botanica-carrubo', title: 'Il carrubo', level: 3, ref: 'Luca 15,16', text: 'Il figlio lontano da casa avrebbe voluto saziarsi con le carrube dei porci.', make: carrubo },
    { id: 'botanica-noce', title: 'Il noce', level: 2, ref: 'Cantico 6,11', text: 'Sono scesa nel giardino dei noci per vedere i germogli della valle.', make: noce },
    { id: 'botanica-pino', title: 'Ramo di pino con le pigne', level: 2, ref: 'Isaia 41,19', text: 'Dio promette di far crescere alberi sempreverdi anche nel deserto.', make: pino },
    { id: 'botanica-limone', title: 'Il limone', level: 1, text: 'Fiori bianchi e frutti gialli sullo stesso ramo: il profumo del giardino.', make: limone },
    { id: 'botanica-arancio', title: 'L’arancio', level: 2, text: 'Frutti come piccoli soli fra le foglie scure.', make: arancio },
    { id: 'botanica-cotogna', title: 'La mela cotogna', level: 1, text: 'Dura e profumata: cotta diventa dolce come il miele.', make: cotogna },
    { id: 'botanica-pero', title: 'Il pero', level: 1, text: 'Ogni albero buono dà frutti buoni.', ref: 'Matteo 7,17', make: pero },
    { id: 'botanica-melo', title: 'Il melo', level: 2, ref: 'Cantico 2,3', text: 'Come un melo tra gli alberi del bosco: alla sua ombra mi siedo, e il suo frutto è dolce.', make: melo },
    { id: 'botanica-ciliegio', title: 'Il ciliegio', level: 2, text: 'Prima i fiori bianchi, poi i frutti rossi a due a due.', make: ciliegio },
    { id: 'botanica-lenticchie', title: 'Le lenticchie', level: 3, ref: 'Genesi 25,34', text: 'Giacobbe diede a Esaù pane e minestra di lenticchie.', make: lenticchie },
    { id: 'botanica-zucca', title: 'La zucca', level: 1, ref: 'Giona 4,6', text: 'Il Signore fece crescere una pianta sopra Giona, per fargli ombra sulla testa.', make: zucca },
    { id: 'botanica-aglio-cipolla', title: 'Aglio e cipolla', level: 1, ref: 'Numeri 11,5', text: 'Nel deserto il popolo ricordava i porri, le cipolle e l’aglio dell’Egitto.', make: aglioCipolla },
    { id: 'botanica-felce', title: 'La felce', level: 3, text: 'Nell’ombra del bosco le fronde nuove si srotolano piano, come un pastorale.', make: felce },
    { id: 'botanica-menta', title: 'La menta', level: 2, ref: 'Matteo 23,23', text: 'Anche la menta, l’aneto e il cumino: ma le cose più importanti sono la giustizia e la misericordia.', make: menta },
    /*DISEGNI*/
  ]);
})();
