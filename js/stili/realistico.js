/* Arca dei Colori — stile Realistico: soggetti disegnati dal vero.
   Prima parte: i "ferri del mestiere" (A.vero), usati anche da grigi.js, che va caricato dopo questo file.
   Poi i disegni, a gruppi: nature morte, animali, natura, luoghi. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI;
  const V = (A.vero = {});
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

  /* ---------- Punti e curve morbide ----------
     Una sagoma si scrive come elenco di punti da toccare: 'x,y x,y x,y! …' (oppure [[x,y],[x,y,1],…]).
     Il punto esclamativo (o il terzo valore 1) segna uno spigolo; gli altri punti sono raccordati in curva. */
  V.pts = function (s) {
    if (typeof s !== 'string') return s;
    return s.trim().split(/\s+/).map((t) => {
      const c = t.charAt(t.length - 1) === '!';
      const v = (c ? t.slice(0, -1) : t).split(',');
      return [+v[0], +v[1], c ? 1 : 0];
    });
  };
  function segs(pts, closed, k) {
    pts = V.pts(pts);
    k = k == null ? 1 : k;
    const N = pts.length, out = [];
    if (N < 2) return out;
    const at = (i) => (closed ? pts[((i % N) + N) % N] : pts[i < 0 ? 0 : i > N - 1 ? N - 1 : i]);
    const tan = (i) => {
      if (at(i)[2] || (!closed && (i <= 0 || i >= N - 1))) return null;
      const a = at(i - 1), b = at(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      return [dx / L, dy / L];
    };
    const m = closed ? N : N - 1;
    for (let i = 0; i < m; i++) {
      const p = at(i), q = at(i + 1), L = (Math.hypot(q[0] - p[0], q[1] - p[1]) / 3) * k, t0 = tan(i), t1 = tan(i + 1);
      let c1 = t0 ? [p[0] + t0[0] * L, p[1] + t0[1] * L] : null, c2 = t1 ? [q[0] - t1[0] * L, q[1] - t1[1] * L] : null;
      if (!c1 && c2) c1 = mid(p, c2); else if (c1 && !c2) c2 = mid(q, c1);
      out.push([p, c1, c2, q]);
    }
    return out;
  }
  /* tracciato (attributo d) che passa per i punti */
  V.sm = function (pts, closed, k) {
    const S = segs(pts, closed, k);
    if (!S.length) return '';
    let d = 'M' + n(S[0][0][0]) + ' ' + n(S[0][0][1]);
    for (const [, c1, c2, q] of S) {
      d += c1 ? 'C' + n(c1[0]) + ' ' + n(c1[1]) + ' ' + n(c2[0]) + ' ' + n(c2[1]) + ' ' + n(q[0]) + ' ' + n(q[1]) : 'L' + n(q[0]) + ' ' + n(q[1]);
    }
    return d + (closed ? 'Z' : '');
  };
  /* punti a passo regolare lungo la curva: [x, y, direzione in radianti, posizione da 0 a 1] */
  V.sample = function (pts, closed, step) {
    const S = segs(pts, closed), f = [];
    for (const [p, c1, c2, q] of S) {
      const a = c1 || [p[0] + (q[0] - p[0]) / 3, p[1] + (q[1] - p[1]) / 3], b = c2 || [p[0] + ((q[0] - p[0]) * 2) / 3, p[1] + ((q[1] - p[1]) * 2) / 3];
      for (let j = f.length ? 1 : 0; j <= 10; j++) {
        const t = j / 10, u = 1 - t;
        f.push([u * u * u * p[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * q[0], u * u * u * p[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * q[1]]);
      }
    }
    if (f.length < 2) return [];
    const cum = [0];
    for (let i = 1; i < f.length; i++) cum.push(cum[i - 1] + Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1]));
    const tot = cum[cum.length - 1] || 1, cnt = Math.max(1, Math.round(tot / (step || 20))), out = [];
    let j = 1;
    for (let i = 0; i <= cnt; i++) {
      const target = (i / cnt) * tot;
      while (j < f.length - 1 && cum[j] < target) j++;
      const u = (target - cum[j - 1]) / (cum[j] - cum[j - 1] || 1);
      const a0 = f[Math.max(0, j - 2)], a1 = f[Math.min(f.length - 1, j + 1)];
      out.push([f[j - 1][0] + (f[j][0] - f[j - 1][0]) * u, f[j - 1][1] + (f[j][1] - f[j - 1][1]) * u, Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), i / cnt]);
    }
    return out;
  };
  /* "Penna" con spostamento, scala, rotazione (gradi) e specchio: si disegna in coordinate proprie */
  V.pen = function (x, y, s, rot, flip) {
    s = s || 1;
    const r = ((rot || 0) * PI) / 180, c = Math.cos(r), sn = Math.sin(r), f = flip ? -1 : 1;
    const P = (px, py) => [x + (px * f * c - py * sn) * s, y + (px * f * sn + py * c) * s];
    const map = (pts) => V.pts(pts).map((p) => { const q = P(p[0], p[1]); return [q[0], q[1], p[2]]; });
    return {
      P, map, s,
      d: (pts, closed, k) => V.sm(map(pts), closed, k),
      shape: (pts, extra, k) => A.path(V.sm(map(pts), true, k), extra),
      line: (pts, extra, k) => A.open(V.sm(map(pts), false, k), extra),
      circle: (cx, cy, rr, extra) => { const q = P(cx, cy); return A.circle(q[0], q[1], rr * s, extra); },
      ellipse: (cx, cy, rx, ry, er, extra) => { const q = P(cx, cy); return A.ellipse(q[0], q[1], rx * s, ry * s, (rot || 0) + f * (er || 0), extra); },
      dot: (cx, cy, rr) => { const q = P(cx, cy); return A.dot(q[0], q[1], rr * s); }
    };
  };
  V.shape = (pts, extra, k) => A.path(V.sm(pts, true, k), extra);
  V.line = (pts, extra, k) => A.open(V.sm(pts, false, k), extra);
  V.circ = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 0 ${n(cx + r)} ${n(cy)}A${n(r)} ${n(r)} 0 1 0 ${n(cx - r)} ${n(cy)}Z`;
  V.ell = (cx, cy, rx, ry) => `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(cx - rx)} ${n(cy)}Z`;

  /* ---------- Forme che si assottigliano: rami, zampe, corna, colli, code ----------
     pts = linea di mezzo; widths = larghezze lungo la linea (numero oppure elenco, distribuito in modo regolare).
     o.start / o.end: 'flat' (taglio netto), 'round' (tondo), 'point' (a punta). */
  function tubePts(pts, widths, o, openStart) {
    const sp = V.sample(pts, false, o.step || 16), W = Array.isArray(widths) ? widths : [widths, widths], M = sp.length - 1;
    const wAt = (s) => { const f = s * (W.length - 1), i = Math.min(W.length - 2, Math.floor(f)), u = f - i; return W[i] + (W[i + 1] - W[i]) * u; };
    const L = [], R = [];
    for (const [x, y, a, s] of sp) { const w = wAt(s) / 2, nx = Math.sin(a), ny = -Math.cos(a); L.push([x + nx * w, y + ny * w, 0]); R.push([x - nx * w, y - ny * w, 0]); }
    const cap = (i, g) => { const [x, y, a] = sp[i], w = (wAt(i ? 1 : 0) / 2) * (o.bulge || 1); return [x + g * Math.cos(a) * w, y + g * Math.sin(a) * w, 0]; };
    const end = o.end || 'flat', start = o.start || 'flat';
    let out = L.map((p) => p.slice());
    const back = R.slice().reverse().map((p) => p.slice());
    if (end === 'flat') { out[M][2] = 1; back[0][2] = 1; }
    else if (end === 'round') out.push(cap(M, 1));
    else { out.pop(); back.shift(); out.push([sp[M][0], sp[M][1], 1]); }
    out = out.concat(back);
    if (openStart || start === 'flat') { out[0][2] = 1; out[out.length - 1][2] = 1; }
    else if (start === 'round') out.push(cap(0, -1));
    else { out.shift(); out.pop(); out.push([sp[0][0], sp[0][1], 1]); }
    return out;
  }
  /* sagoma chiusa (attributo d) */
  V.tube = (pts, widths, o) => V.sm(tubePts(pts, widths, o || {}, false), true);
  /* arto: come tube, ma senza la linea all'inizio, così si fonde con il corpo già disegnato sotto */
  V.limb = function (pts, widths, o, extra) {
    const P = tubePts(pts, widths, o || {}, true);
    return A.path(V.sm(P, true), (extra ? extra + ' ' : '') + 'stroke="none"') + A.open(V.sm(P, false));
  };

  /* ---------- Petali, foglie, penne, ciocche ----------
     Parte da (x,y) e arriva a len nella direzione rot (gradi); hw = mezza larghezza massima.
     o.a = dove sta la larghezza massima (0–1), o.tip 'round' | punta, o.bend = curvatura verso un lato, o.base 'round',
     o.b0 = base tronca, larga b0 volte la larghezza massima (per penne e petali che partono da sotto un'altra forma). */
  function prof(hw, o) {
    const a = o.a || 0.42, round = o.tip === 'round', p0 = o.p0 || 0.85, p1 = o.p1 || (round ? 0.5 : 1.2);
    return (t) => hw * (t < a ? Math.pow(Math.sin((PI / 2) * (t / a)), p0) : Math.pow(Math.max(0, Math.cos((PI / 2) * ((t - a) / (1 - a)))), p1));
  }
  V.petal = function (x, y, len, hw, rot, o) {
    o = o || {};
    const w0 = prof(hw, o), b0 = (o.b0 || 0) * hw, a = o.a || 0.42, w = (t) => (t < a ? Math.max(b0, w0(t)) : w0(t)), bend = o.bend || 0, m = (t) => bend * t * t, up = [], dn = [];
    for (const t of [0.07, 0.18, 0.31, 0.45, 0.6, 0.74, 0.87, 0.96]) { up.push([t * len, m(t) - w(t), 0]); dn.push([t * len, m(t) + w(t), 0]); }
    const base = b0 ? [[0, b0, 1], [0, -b0, 1]] : [[0, 0, o.base === 'round' ? 0 : 1]];
    const P = base.concat(up, [[len, m(1), o.tip === 'round' ? 0 : 1]], dn.reverse());
    return V.pen(x, y, 1, rot).d(P, true);
  };
  /* foglia con nervatura centrale e nervature laterali sottili; o.split = la nervatura divide la foglia in due zone;
     o.veins = nervature per lato (0 = nessuna); o.extra = attributi della sagoma (per grigi) */
  V.leaf = function (x, y, len, hw, rot, o) {
    o = o || {};
    const pen = V.pen(x, y, 1, rot), w = prof(hw, o), bend = o.bend || 0, m = (t) => bend * t * t;
    let e = 1;
    if (!o.split) { e = 0.86; while (e > 0.4 && w(e) < 13) e -= 0.02; }
    const ribOn = o.split || (o.rib !== false && hw >= 18);
    const rib = ribOn ? pen.line([[0, 0], [len * e * 0.33, m(e * 0.33)], [len * e * 0.66, m(e * 0.66)], [len * e, m(e)]]) : '';
    const nv = !ribOn ? 0 : o.veins == null ? Math.max(0, Math.min(6, Math.floor(len / 36))) : o.veins;
    let v = '';
    for (let i = 0; i < nv; i++) {
      const t0 = 0.12 + (i / nv) * 0.6, t1 = Math.min(0.9, t0 + 0.15);
      if (w(t1) < 22) continue;
      for (const g of [-1, 1]) v += pen.line([[t0 * len, m(t0)], [(t0 * 0.45 + t1 * 0.55) * len, m(t1) + g * 0.36 * w(t1)], [t1 * len, m(t1) + g * (w(t1) - Math.max(12, w(t1) * 0.3))]]);
    }
    return A.path(V.petal(x, y, len, hw, rot, o), o.extra) + (o.split ? rib : '') + A.thin((o.split ? '' : rib) + v, o.tw || 2.8);
  };
  /* k punti a distanza regolare lungo una curva */
  V.spread = function (pts, k) {
    const fine = V.sample(pts, false, 4), out = [];
    for (let i = 0; i < k; i++) out.push(fine[Math.round((i / Math.max(1, k - 1)) * (fine.length - 1))]);
    return out;
  };
  /* fila di penne (o di petali, di ciocche): k penne che vanno dalla curva root alla curva tip.
     o.f0, o.f1 = tratto usato del percorso radice→punta (per le copritrici: f1 = 0.4); o.hw = larghezza rispetto al passo;
     o.rev = ordine di sovrapposizione al contrario; o.rachis = false per togliere la linea di mezzo (o.r0 = da dove parte, 0–1);
     o.tip 'round' | punta; o.b0 = larghezza della base tronca (0.5) */
  V.feathers = function (root, tip, k, o) {
    o = o || {};
    const R = V.spread(root, k), T = V.spread(tip, k), f0 = o.f0 || 0, f1 = o.f1 == null ? 1 : o.f1, F = [];
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), at = (g, u) => [g.p[0] + (g.q[0] - g.p[0]) * u, g.p[1] + (g.q[1] - g.p[1]) * u];
    for (let i = 0; i < k; i++) F.push({ p: [R[i][0] + (T[i][0] - R[i][0]) * f0, R[i][1] + (T[i][1] - R[i][1]) * f0], q: [R[i][0] + (T[i][0] - R[i][0]) * f1, R[i][1] + (T[i][1] - R[i][1]) * f1] });
    F.forEach((f, i) => {
      const a = F[Math.max(0, i - 1)], b = F[Math.min(k - 1, i + 1)], div = i === 0 || i === k - 1 ? 1 : 2;
      f.len = dist(f.p, f.q);
      f.rot = (Math.atan2(f.q[1] - f.p[1], f.q[0] - f.p[0]) * 180) / PI;
      f.hw = Math.max(o.min || 9, (dist(a.q, b.q) / div) * (o.hw || 0.62));
      f.b0 = Math.min(1, Math.max(o.b0 == null ? 0.5 : o.b0, ((dist(a.p, b.p) / div) * 0.62) / f.hw));
      f.o = { tip: o.tip || 'round', a: o.a || 0.6, p1: o.p1, b0: f.b0, bend: o.bend ? o.bend * f.len : 0 };
      const w0 = prof(f.hw, f.o);
      f.w = (u) => Math.max(u < f.o.a ? f.b0 * f.hw : 0, w0(u));
    });
    const order = F.map((_, i) => i);
    if (o.rev) order.reverse();
    let t = '';
    for (let j = 0; j < k; j++) {
      const f = F[order[j]], nx = j < k - 1 ? F[order[j + 1]] : null;
      t += A.path(V.petal(f.p[0], f.p[1], f.len, f.hw, f.rot, f.o), o.extra);
      if (o.rachis === false || f.hw < 16) continue;
      const clear = (u) => !nx || dist(at(f, u), at(nx, u)) - nx.w(u) >= 14;
      let u0 = 0.86;
      if (!clear(u0)) continue;
      while (u0 - 0.04 >= (o.r0 == null ? 0.5 : o.r0) && clear(u0 - 0.04)) u0 -= 0.04;
      if ((0.86 - u0) * f.len < 36) continue;
      const c = at(f, u0), e = at(f, 0.86);
      t += A.thin(A.open(`M${n(c[0])} ${n(c[1])}L${n(e[0])} ${n(e[1])}`), o.tw || 2.8);
    }
    return t;
  };

  /* ---------- Unione di sagome: un solo contorno attorno a più forme sovrapposte (nuvole, chiome, lana, foglie lobate) ---------- */
  V.union = function (ds, sw, extra) {
    const body = ds.map((d) => `<path d="${d}"/>`).join('');
    return `<g fill="none" stroke-width="${n(2 * (sw || 5))}">${body}</g><g stroke="none"${extra ? ' ' + extra : ''}>${body}</g>`;
  };
  /* sasso / macchia irregolare (attributo d) */
  V.blob = function (cx, cy, rx, ry, seed, k, jit) {
    const r = A.rng(seed || 3), P = [];
    k = k || 9; jit = jit == null ? 0.13 : jit;
    for (let i = 0; i < k; i++) { const a = (i / k) * PI * 2 + r.range(-0.12, 0.12), q = 1 + r.range(-jit, jit); P.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, 0]); }
    return V.sm(P, true);
  };
  /* nuvola a cumulo, con la base piatta in y: unione di sbuffi */
  V.cloud = function (x, y, w, h, seed, sw, extra) {
    const r = A.rng(seed || 5), ds = [V.ell(x + w / 2, y - h * 0.16, w * 0.5, h * 0.17)], k = Math.max(4, Math.round(w / (h * 0.42)));
    for (let i = 0; i < k; i++) {
      const f = (i + 0.5) / k, bell = Math.sin(PI * f), rr = h * (0.2 + 0.26 * bell) * r.range(0.85, 1.12);
      ds.push(V.circ(x + w * (0.1 + 0.8 * f), y - h * 0.2 - rr * 0.55 - h * 0.26 * bell * r.range(0.6, 1), rr));
    }
    return V.union(ds, sw, extra);
  };
  /* ciuffo d'erba (attributo d): base in (x,y), altezza h */
  V.tuft = function (x, y, h, seed, k) {
    const r = A.rng(seed || 1), P = [];
    k = k || 5;
    const bw = h * 0.62, step = bw / k;
    for (let i = 0; i < k; i++) {
      const f = k === 1 ? 0.5 : i / (k - 1), ang = ((-46 + f * 92 + r.range(-7, 7)) * PI) / 180, L = h * r.range(0.66, 1) * (1 - Math.abs(f - 0.5) * 0.45);
      const bx = x - bw / 2 + i * step, by = i === 0 ? y : y - h * 0.2, tx = bx + step / 2 + Math.sin(ang) * L, ty = y - Math.cos(ang) * L;
      P.push([bx, by, 1], [bx + (tx - bx) * 0.45 - step * 0.12, by + (ty - by) * 0.5, 0], [tx, ty, 1], [bx + step + (tx - bx - step) * 0.45 + step * 0.12, y - h * 0.2 + (ty - y + h * 0.2) * 0.5, 0]);
    }
    P.push([x + bw / 2, y, 1]);
    return V.sm(P, true);
  };
  /* muro di pietre: filari appena ondulati e giunti sfalsati (solo le linee interne; il bordo lo disegna chi chiama) */
  V.wall = function (x0, y0, x1, y1, o) {
    o = o || {};
    const r = A.rng(o.seed || 7), rows = o.rows || 5, H = (y1 - y0) / rows, w = o.w || H * 1.9, j = o.j == null ? 3 : o.j, ph = [];
    for (let i = 0; i <= rows; i++) ph.push(r.range(0, 6.28));
    const yc = (i, x) => y0 + i * H + (i === 0 || i === rows ? 0 : j * Math.sin(x * 0.013 + ph[i]));
    let t = '';
    for (let i = 1; i < rows; i++) { const P = []; for (let s = 0; s <= 8; s++) { const x = x0 + ((x1 - x0) * s) / 8; P.push([x, yc(i, x), 0]); } t += V.line(P); }
    for (let i = 0; i < rows; i++) {
      let x = x0 + w * (i % 2 ? 0.5 : 1) * r.range(0.85, 1.15);
      while (x < x1 - w * 0.42) { const xa = x + r.range(-j, j), xb = x + r.range(-j, j); t += A.open(`M${n(xa)} ${n(yc(i, xa))}L${n(xb)} ${n(yc(i + 1, xb))}`); x += w * r.range(0.82, 1.22); }
    }
    return t;
  };
  /* assi di legno orizzontali (tavolo visto un po' dall'alto): le assi si allargano verso chi guarda; venature sottili */
  V.boards = function (x0, y0, x1, y1, o) {
    o = o || {};
    const r = A.rng(o.seed || 11), k = o.n || 4, ys = [];
    let t = '', g = '';
    for (let i = 0; i <= k; i++) ys.push(y0 + (y1 - y0) * Math.pow(i / k, o.pow || 1.5));
    for (let i = 0; i < k; i++) {
      const ya = ys[i], yb = ys[i + 1], hh = yb - ya;
      if (i > 0) t += A.open(`M${n(x0)} ${n(ya)}L${n(x1)} ${n(ya)}`);
      if (o.joints !== false) { const jx = x0 + (x1 - x0) * r.range(0.18, 0.82); t += A.open(`M${n(jx)} ${n(ya)}L${n(jx)} ${n(yb)}`); }
      if (o.grain !== false && hh >= 44) {
        const lines = hh > 90 ? 2 : 1;
        for (let q = 0; q < lines; q++) {
          const gy = ya + (hh * (q + 1)) / (lines + 1), xa = x0 + (x1 - x0) * r.range(0.04, 0.3), xb = x0 + (x1 - x0) * r.range(0.6, 0.96), am = Math.min(7, hh * 0.1);
          g += V.line([[xa, gy], [xa + (xb - xa) * 0.3, gy - am], [xa + (xb - xa) * 0.62, gy + am], [xb, gy]]);
        }
      }
    }
    return t + A.thin(g, 2.8);
  };
  /* squame: cerchi sfalsati ritagliati nella sagoma; o.dir = verso del bordo libero ('l' sinistra, 'r' destra, 'd' giù, 'u' su) */
  V.scales = function (clipD, x0, y0, x1, y1, r, o) {
    o = o || {};
    const dir = o.dir || 'l', a = r * (o.dx || 0.95), b = r * (o.dy || 1.86), horiz = dir === 'l' || dir === 'r';
    let t = '', c = 0;
    if (horiz) {
      const cols = Math.ceil((x1 - x0) / a) + 1;
      for (let i = 0; i <= cols; i++, c++) { const x = dir === 'l' ? x0 + i * a : x1 - i * a; for (let y = y0 - (c % 2 ? b / 2 : 0); y <= y1 + b; y += b) t += A.circle(x, y, r, o.extra); }
    } else {
      const rows = Math.ceil((y1 - y0) / a) + 1;
      for (let i = 0; i <= rows; i++, c++) { const y = dir === 'u' ? y0 + i * a : y1 - i * a; for (let x = x0 - (c % 2 ? b / 2 : 0); x <= x1 + b; x += b) t += A.circle(x, y, r, o.extra); }
    }
    return A.clip(clipD, t) + A.open(clipD);
  };

  /* ---------- Foglie dal vero ---------- */
  function polar(list, s, pen) { return pen.map(list.map((p) => [Math.sin((p[0] * PI) / 180) * p[1] * s, -Math.cos((p[0] * PI) / 180) * p[1] * s, p[2] || 0])); }
  function mirror(half) { return half.concat(half.slice(1, -1).reverse().map((p) => [-p[0], p[1], p[2]])); }
  const VITE = mirror([[0, 70, 1], [7, 60], [11, 62, 1], [15, 52], [20, 54, 1], [23, 44], [27, 36], [31, 44], [34, 47, 1], [37, 48], [41, 57, 1], [45, 57], [51, 65, 1],
    [57, 57], [61, 59, 1], [66, 50], [71, 52, 1], [75, 43], [81, 35], [87, 41], [91, 48, 1], [95, 47], [101, 53, 1], [105, 51], [111, 56, 1], [119, 50], [125, 52, 1],
    [133, 45], [141, 47, 1], [150, 40], [159, 39, 1], [167, 29], [174, 15], [180, 4, 1]]);
  const FICO = mirror([[0, 84], [6, 82], [12, 74], [16, 62], [17, 50], [18, 38], [21, 28], [24, 38], [25, 50], [27, 62], [32, 72], [40, 77], [48, 74], [54, 64], [58, 52],
    [62, 40], [68, 28], [74, 36], [78, 46], [86, 54], [96, 56], [106, 50], [116, 42], [130, 38], [148, 34], [164, 24], [175, 11], [180, 4, 1]]);
  /* foglia di vite: picciolo in (x,y), grande circa 150·s; rot in gradi (0 = punta in alto) */
  V.vite = function (x, y, s, rot, o) {
    o = o || {};
    const pen = V.pen(x, y, 1, rot);
    let v = '';
    for (const [a, r] of [[0, 62], [50, 55], [-50, 55], [110, 44], [-110, 44]]) { const q = polar([[a * 0.5, r * 0.5], [a, r]], s, pen); v += V.line([pen.P(0, 0), q[0], q[1]]); }
    return A.path(V.sm(polar(VITE, s, pen), true), o.extra) + A.thin(v, o.tw || 2.8);
  };
  /* foglia di fico: lobi larghi e tondi */
  V.fico = function (x, y, s, rot, o) {
    o = o || {};
    const pen = V.pen(x, y, 1, rot);
    let v = '';
    for (const [a, r] of [[0, 68], [42, 60], [-42, 60], [95, 40], [-95, 40]]) { const q = polar([[a * 0.5, r * 0.5], [a, r]], s, pen); v += V.line([pen.P(0, 0), q[0], q[1]]); }
    return A.path(V.sm(polar(FICO, s, pen), true), o.extra) + A.thin(v, o.tw || 2.8);
  };
  /* foglia di quercia: margine a lobi tondi; base in (x,y), lunga len */
  V.quercia = function (x, y, len, rot, o) {
    o = o || {};
    const pen = V.pen(x, y, 1, rot), lobes = o.lobes || 4, hw = o.hw || len * 0.3, up = [], dn = [];
    for (let i = 1; i < lobes * 4 + 2; i++) {
      const t = i / (lobes * 4 + 2), base = Math.pow(Math.sin(PI * Math.pow(t, 0.8)), 0.7) * hw * (0.55 + 0.45 * t), w = base * (0.74 + 0.26 * Math.cos(t * lobes * 2 * PI + PI));
      up.push([t * len, -w, 0]); dn.push([t * len, w, 0]);
    }
    const P = [[0, 0, 1]].concat(up, [[len, 0, 0]], dn.reverse());
    return A.path(pen.d(P, true), o.extra) + A.thin(pen.line([[0, 0], [len * 0.5, 0], [len * 0.88, 0]]), o.tw || 2.8);
  };
  /* spiga di grano: base in (x,y), lunga len nella direzione rot; o.awn = lunghezza delle reste (0 = senza) */
  V.spiga = function (x, y, len, rot, o) {
    o = o || {};
    const pen = V.pen(x, y, 1, rot), k = o.k || Math.max(4, Math.round(len / 40)), gl = (len / k) * 1.75, awn = o.awn == null ? len * 0.55 : o.awn;
    let aw = '', t = '';
    const pos = [];
    for (let i = 0; i < k; i++) for (const g of [-1, 1]) pos.push([(i + (g > 0 ? 0.5 : 0)) * (len / (k + 0.6)), g]);
    pos.sort((p, q) => q[0] - p[0]);
    const tipP = pen.P(len - gl * 0.72, 0), tipA = (rot || 0);
    if (awn) aw += V.line([pen.P(len, 0), pen.P(len + awn * 0.9, 0)]);
    t += A.path(V.petal(tipP[0], tipP[1], gl * 0.8, gl * 0.22, tipA, { a: 0.4, extra: o.extra }), o.extra);
    for (const [px, g] of pos) {
      const b = pen.P(px, g * 2), ang = (rot || 0) + g * 24;
      if (awn) { const e0 = pen.P(px + gl * 0.86, g * gl * 0.42), e1 = pen.P(px + gl * 0.9 + awn * 0.5, g * (gl * 0.5 + awn * 0.16)), e2 = pen.P(px + gl * 0.9 + awn, g * (gl * 0.5 + awn * 0.42)); aw += V.line([e0, e1, e2]); }
      t += A.path(V.petal(b[0], b[1], gl, gl * 0.25, ang, { a: 0.42 }), o.extra);
    }
    return A.thin(aw, o.tw || 2.8) + t;
  };

  /* ---------- Chiaroscuro (solo per lo stile "grigi") ----------
     T = V.tono('ab') prepara le sfumature di un disegno ('ab' = sigla del disegno, per avere nomi unici).
     I toni vanno da 0 (bianco) a 1 (ombra più scura ammessa, #b4b4b4): non si può scendere sotto.
     T.lin / T.rad restituiscono l'attributo fill da passare come "extra"; T.out() va in A.svg(..., { defs }). */
  V.tono = function (code) {
    let i = 0, defs = '';
    const seen = {};
    const col = (v) => { const c = Math.round(255 - 75 * Math.max(0, Math.min(1, v))).toString(16); return '#' + c + c + c; };
    const stops = (list) => list.map((s) => `<stop offset="${s[0]}" stop-color="${col(s[1])}"${s[2] != null ? ` stop-opacity="${s[2]}"` : ''}/>`).join('');
    const reg = (key, make) => { if (!seen[key]) { seen[key] = code + ++i; defs += make(seen[key]); } return `fill="url(#${seen[key]})"`; };
    const T = {
      col,
      flat: (v) => `fill="${col(v)}"`,
      /* lineare nel riquadro della forma; ang = verso in cui corre (0 = da sinistra a destra, 90 = dall'alto in basso); list = [[posizione, tono], …] */
      lin(ang, list) {
        const a = (ang * PI) / 180, dx = Math.cos(a) / 2, dy = Math.sin(a) / 2;
        return reg('l' + ang + JSON.stringify(list), (id) => `<linearGradient id="${id}" x1="${n(0.5 - dx)}" y1="${n(0.5 - dy)}" x2="${n(0.5 + dx)}" y2="${n(0.5 + dy)}">${stops(list)}</linearGradient>`);
      },
      /* lineare in coordinate del foglio */
      linU(x1, y1, x2, y2, list) {
        return reg('L' + [x1, y1, x2, y2] + JSON.stringify(list), (id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}">${stops(list)}</linearGradient>`);
      },
      /* radiale nel riquadro della forma: centro (cx,cy) e raggio r in frazioni (0–1) */
      rad(cx, cy, r, list) {
        return reg('r' + [cx, cy, r] + JSON.stringify(list), (id) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`);
      },
      /* radiale in coordinate del foglio */
      radU(cx, cy, r, list) {
        return reg('R' + [cx, cy, r] + JSON.stringify(list), (id) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}">${stops(list)}</radialGradient>`);
      },
      /* forme pronte, con la luce che viene da sinistra in alto */
      palla: (k) => T.rad(0.36, 0.32, 0.78, [[0, 0], [0.24, 0.08 * (k || 1)], [0.56, 0.52 * (k || 1)], [0.82, (k || 1)], [1, 0.74 * (k || 1)]]),
      cilV: (k) => T.lin(0, [[0, 0.3 * (k || 1)], [0.22, 0], [0.52, 0.34 * (k || 1)], [0.84, (k || 1)], [1, 0.68 * (k || 1)]]),
      cilH: (k) => T.lin(90, [[0, 0.25 * (k || 1)], [0.2, 0], [0.5, 0.34 * (k || 1)], [0.84, (k || 1)], [1, 0.68 * (k || 1)]]),
      piano: (v0, v1, ang) => T.lin(ang == null ? 45 : ang, [[0, v0], [1, v1]]),
      /* macchia d'ombra morbida, senza contorno: sfuma fino a sparire (per ombre portate e pieghe) */
      ombra(cx, cy, rx, ry, rot, v, core) {
        const f = reg('o' + (v == null ? 1 : v) + '_' + (core || 0), (id) => `<radialGradient id="${id}">${stops([[0, v == null ? 1 : v, 1], [core || 0.35, v == null ? 1 : v, 0.85], [1, v == null ? 1 : v, 0]])}</radialGradient>`);
        return A.ellipse(cx, cy, rx, ry, rot, f + ' stroke="none"');
      },
      /* colpo di luce morbido */
      luce(cx, cy, rx, ry, rot, a) {
        const f = reg('h' + (a == null ? 1 : a), (id) => `<radialGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity="${a == null ? 1 : a}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`);
        return A.ellipse(cx, cy, rx, ry, rot, f + ' stroke="none"');
      },
      out: () => defs
    };
    return T;
  };
  /* volume: sagoma d con il suo riempimento, ombre e luci ritagliate dentro, poi il contorno sopra */
  V.vol = (d, fill, inside) => A.path(d, (fill ? fill + ' ' : '') + 'stroke="none"') + (inside ? A.clip(d, inside) : '') + A.open(d);
})();

/* ================= Nature morte ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero, PI = Math.PI;

  /* --- ambiente: muro di pietre, tavolo di assi, finestra ad arco --- */
  const muro = (y1, rows, seed, w) => A.rect(-10, -10, 1020, y1 + 10) + V.wall(-10, -10, 1010, y1, { rows, seed, w });
  const assi = (y0, k, seed, o) => A.rect(-10, y0, 1020, 1014 - y0) + V.boards(-10, y0, 1010, 1004, Object.assign({ n: k, seed }, o));
  function finestra(x, y, w, h, scene, o) {
    o = o || {};
    const r = w / 2, fr = o.fr || 36, cx = x + r, cy = y + r, m = o.m || 7;
    const inner = `M${n(x)} ${n(y + h)}L${n(x)} ${n(cy)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(cy)}L${n(x + w)} ${n(y + h)}Z`;
    let t = A.path(`M${n(x - fr)} ${n(y + h)}L${n(x - fr)} ${n(cy)}A${n(r + fr)} ${n(r + fr)} 0 0 1 ${n(x + w + fr)} ${n(cy)}L${n(x + w + fr)} ${n(y + h)}Z`);
    for (let i = 0; i <= m; i++) { const a = PI + (i / m) * PI; t += A.open(`M${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}L${n(cx + Math.cos(a) * (r + fr))} ${n(cy + Math.sin(a) * (r + fr))}`); }
    const jn = o.jambs == null ? 2 : o.jambs;
    for (let i = 1; i <= jn; i++) { const yy = cy + ((y + h - cy) * i) / (jn + 1); t += A.open(`M${n(x - fr)} ${n(yy)}L${n(x)} ${n(yy)}`) + A.open(`M${n(x + w)} ${n(yy)}L${n(x + w + fr)} ${n(yy)}`); }
    t += A.path(inner) + A.clip(inner, scene) + A.open(inner);
    return t + A.rect(x - fr - 16, y + h, w + 2 * fr + 32, o.sill || 30);
  }
  /* --- campo di squame o chicchi dentro una sagoma, senza tagliarli sul bordo --- */
  const poly = (pts, step) => V.sample(pts, true, step || 8).map((p) => [p[0], p[1]]);
  function inPoly(P, x, y) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }
    return c;
  }
  function dPoly(P, x, y) {
    let m = 1e9;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[i], b = P[j], dx = b[0] - a[0], dy = b[1] - a[1];
      let u = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      m = Math.min(m, Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u));
    }
    return m;
  }
  function campo(pts, r, o) {
    o = o || {};
    const P = poly(pts, 8), dir = o.dir || 'l', a = r * (o.dx || 0.95), b = r * (o.dy || 1.86), mg = r + (o.margin == null ? 14 : o.margin);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of P) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    const cols = Math.ceil((x1 - x0) / a) + 1, C = [];
    for (let i = 0; i <= cols; i++) {
      const x = dir === 'l' ? x0 + i * a : x1 - i * a;
      for (let y = y0 - (i % 2 ? b / 2 : 0); y <= y1 + b; y += b) if (inPoly(P, x, y) && dPoly(P, x, y) >= mg && (!o.keep || o.keep(x, y))) C.push([x, y]);
    }
    const lim = Math.max(b, Math.hypot(a, b / 2)) * 1.05;
    return C.filter((c) => C.filter((d) => d !== c && Math.hypot(d[0] - c[0], d[1] - c[1]) <= lim).length >= (o.near || 2)).map((c) => A.circle(c[0], c[1], r)).join('');
  }
  /* lente: taglio a due punte da (x0,y0) a (x1,y1) */
  const lente = (x0, y0, x1, y1, hw) => V.petal(x0, y0, Math.hypot(x1 - x0, y1 - y0), hw, (Math.atan2(y1 - y0, x1 - x0) * 180) / PI, { a: 0.5, p0: 1, p1: 1 });
  /* arco orizzontale appena cadente (cerchi visti un po' dall'alto) */
  const arco = (cx, y, half, sag) => `M${n(cx - half)} ${n(y)}Q${n(cx)} ${n(y + 2 * sag)} ${n(cx + half)} ${n(y)}`;


  /* corda / vimini ritorti: nastro con tacche oblique */
  function ritorto(pts, w, step, o) {
    const sp = V.sample(pts, false, step), L = [], R = [];
    for (const [x, y, a] of sp) { const nx = (Math.sin(a) * w) / 2, ny = (-Math.cos(a) * w) / 2; L.push([x + nx, y + ny]); R.push([x - nx, y - ny]); }
    let t = A.path(V.tube(pts, w, o || { start: 'round', end: 'round' }));
    for (let i = 1; i < sp.length - 1; i++) t += A.open(`M${n(L[i][0])} ${n(L[i][1])}L${n(R[i + 1][0])} ${n(R[i + 1][1])}`);
    return t;
  }
  /* grappolo: file di acini sfalsate, quelle in basso davanti (le file vicine devono avere numeri pari/dispari alternati) */
  function grappolo(x, y, rows, r, seed) {
    const g = A.rng(seed);
    let t = '';
    rows.forEach((c, j) => {
      const yy = y + j * r * 1.22, sway = Math.sin(j * 0.7 + seed) * r * 0.22;
      for (let i = 0; i < c; i++) t += A.circle(x + sway + (i - (c - 1) / 2) * r * 1.56 + g.range(-0.08, 0.08) * r, yy + g.range(-0.08, 0.08) * r, r * g.range(0.94, 1.05));
    });
    return t;
  }
  /* frutti, disegnati con una penna p (V.pen) */
  const gambo = (p, pts, w0, w1) => A.path(V.tube(p.map(pts), [w0 * p.s, w1 * p.s], {}));
  const mela = (p) => p.shape('-40,-94 -12,-84 0,-78 12,-84 40,-94 84,-66 100,-6 86,56 46,96 0,102 -46,96 -86,56 -100,-6 -84,-66') +
    A.thin(p.line('-36,-70 -14,-58 12,-58 36,-70'), 3) + gambo(p, '0,-64 4,-100 16,-130', 14, 17);
  const pera = (p) => p.shape('0,-150 26,-140 38,-104 44,-60 70,-14 92,40 88,96 56,134 0,146 -56,134 -88,96 -92,40 -70,-14 -44,-60 -38,-104 -26,-140') +
    A.thin(p.line('-58,50 -46,96 -14,122'), 3) + gambo(p, '0,-142 6,-176 20,-200', 14, 17);
  const FICO_F = '0,-120 16,-108 26,-80 48,-40 78,10 84,56 60,96 0,112 -60,96 -84,56 -78,10 -48,-40 -26,-80 -16,-108';
  const ficoF = (p) => gambo(p, '0,-104 2,-134 10,-156', 17, 21) + p.shape(FICO_F) +
    A.thin(p.line('-8,-84 -34,-20 -40,44') + p.line('2,-84 4,-6 0,66') + p.line('12,-84 40,-20 46,44'), 3) + p.dot(0, 96, 5);
  const scala = (pts, k, oy) => V.pts(pts).map((q) => [q[0] * k, (q[1] - oy) * k + oy, q[2]]);
  const ficoMezzo = (p) => {
    let s = gambo(p, '0,-104 2,-134 10,-156', 17, 21) + p.shape(FICO_F) + p.shape(scala(FICO_F, 0.8, 14)) + p.shape(scala(FICO_F, 0.5, 30));
    for (const [x, y] of [[-14, 10], [12, 4], [-2, 34], [20, 40], [-22, 48], [4, 64], [-8, -12], [14, 74]]) s += p.dot(x, y, 3.4);
    return s;
  };
  const CORONA = '-30,-88! -42,-128 -56,-164! -32,-142 -20,-172! -4,-144 8,-174! 20,-144 38,-166! 36,-128 30,-88!';
  const melag = (p) => p.shape(CORONA) + p.shape('-30,-96 30,-96 86,-56 104,6 78,74 20,104 -20,104 -78,74 -104,6 -86,-56') +
    A.thin(p.line('-34,-74 -58,-30 -64,24') + p.line('34,-74 58,-30 64,24'), 3);
  /* foglie di vite e di fico divise in zone dalle nervature principali; con il picciolo fino a (qx,qy) */
  function fogliaZ(kind, x, y, s, rot, qx, qy) {
    const pen = V.pen(x, y, 1, rot), tips = kind === 'vite' ? [[0, 70], [51, 65], [-51, 65]] : [[0, 84], [40, 77], [-40, 77]];
    let t = qx == null ? '' : A.path(V.tube([[qx, qy], [(qx + x) / 2 + (qy - y) * 0.12, (qy + y) / 2 - (qx - x) * 0.12], [x, y]], [15, 13], {}));
    t += kind === 'vite' ? V.vite(x, y, s, rot, { tw: 0.01 }) : V.fico(x, y, s, rot, { tw: 0.01 });
    for (const [a, r] of tips) { const q = pen.P(Math.sin((a * PI) / 180) * r * s, -Math.cos((a * PI) / 180) * r * s), m = pen.P(Math.sin((a * 0.6 * PI) / 180) * r * s * 0.5, -Math.cos((a * 0.6 * PI) / 180) * r * s * 0.5); t += V.line([[x, y], m, q]); }
    return t;
  }


  /* foglia di fico dal vero: lobi larghi, seni a metà */
  const FICO2 = (() => { const h = [[0, 86], [7, 84], [13, 76], [17, 64], [19, 52], [22, 43], [26, 52], [28, 62], [32, 72], [39, 78], [47, 76], [53, 67], [57, 56], [61, 47], [67, 40], [73, 46], [78, 54], [86, 60], [95, 60], [104, 54], [112, 46], [122, 42], [136, 40], [150, 34], [163, 25], [173, 13], [180, 5, 1]]; return h.concat(h.slice(1, -1).reverse().map((q) => [-q[0], q[1], q[2]])); })();
  function fogliaFico(x, y, s, rot) {
    const pen = V.pen(x, y, 1, rot), pp = (a, r) => pen.P(Math.sin((a * PI) / 180) * r * s, -Math.cos((a * PI) / 180) * r * s);
    let v = '';
    for (const [a, r] of [[0, 68], [43, 60], [-43, 60], [95, 44], [-95, 44]]) v += V.line([[x, y], pp(a * 0.55, r * 0.5), pp(a, r)]);
    for (const [a0, r0, a1, r1] of [[0, 34, 9, 56], [0, 34, -9, 56], [38, 34, 50, 50], [-38, 34, -50, 50], [34, 30, 30, 52], [-34, 30, -30, 52]]) v += V.line([pp(a0, r0), pp(a1, r1)]);
    return A.path(V.sm(FICO2.map((q) => { const c = pp(q[0], q[1]); return [c[0], c[1], q[2] || 0]; }), true)) + A.thin(v, 2.8);
  }
  /* pavimento a lastre in prospettiva: file di lastre che si allargano verso chi guarda */
  function lastre(ys, w0, seed) {
    const g = A.rng(seed), vx = 500, vy = ys[0] - 320;
    let t = A.rect(-10, ys[0], 1020, 1014 - ys[0]);
    for (let i = 0; i < ys.length - 1; i++) {
      if (i) t += A.open(`M-10 ${n(ys[i])}L1010 ${n(ys[i])}`);
      const w = w0 * (1 + i * 0.55);
      for (let x = -200 + (i % 2) * w * 0.5 + g.range(0, w * 0.2); x < 1200; x += w * g.range(0.9, 1.15)) { const x2 = vx + ((x - vx) * (ys[i + 1] - vy)) / (ys[i] - vy); t += A.open(`M${n(x)} ${n(ys[i])}L${n(x2)} ${n(ys[i + 1])}`); }
    }
    return t;
  }

  ADC.addDrawings('realistico', [
    /* 1 */
    { id: 'realistico-pane-spighe', title: 'Pane e spighe', level: 3, ref: 'Giovanni 6,35', text: 'Gesù disse: «Io sono il pane della vita». Dal grano dei campi nasce il pane di ogni giorno.',
      make() {
        let t = muro(440, 4, 21, 215);
        t += A.rect(-10, 440, 1020, 600) + V.boards(-10, 440, 1010, 630, { n: 2, pow: 1, seed: 5 });
        /* tovaglia con due righe sul bordo lontano */
        t += V.shape('-20,612! 300,578 640,568 905,588! 968,700 990,860 1020,965! 1020,1020! -20,1020!');
        t += V.line('-20,636 300,602 640,592 919,612') + V.line('-20,664 300,630 640,620 934,640');
        /* filone con i tagli */
        const f = V.pen(290, 560, 1, -10);
        t += f.shape('-215,8 -196,-40 -124,-68 0,-78 124,-68 196,-40 215,8 196,50 124,70 0,78 -124,70 -196,50');
        for (const x of [-142, -48, 46, 140]) { const a = f.P(x - 26, -56), b = f.P(x + 30, 42); t += A.path(lente(a[0], a[1], b[0], b[1], 15)); }
        /* pagnotta con il taglio a croce */
        t += V.shape('420,540 434,440 500,368 590,330 670,322 750,334 836,372 896,444 906,540 870,612 780,656 660,672 540,658 450,612');
        t += V.shape('442,500 470,420 550,362 660,346 770,360 850,416 886,498 840,556 750,588 660,596 560,588 480,556');
        t += V.union([lente(436, 492, 892, 482, 22), lente(652, 338, 670, 604, 20)], 5);
        /* due fette */
        const fetta = (x, y, s, rot) => {
          const p = V.pen(x, y, s, rot), q = V.pen(x - 24 * s, y - 7 * s, s, rot), cr = '-70,62! -80,0 -62,-52 0,-76 62,-52 80,0 70,62!';
          return q.shape(cr) + p.shape(cr) + p.shape('-54,47! -63,0 -48,-39 0,-59 48,-39 63,0 54,47!') + p.ellipse(-22, -18, 13, 9, 20) + p.ellipse(18, 6, 15, 10, -15) + p.ellipse(-10, 26, 12, 8, 0);
        };
        t += fetta(735, 800, 1.15, -6) + fetta(868, 832, 1.1, 9);
        /* mazzetto di spighe legato */
        const T = [540, 760];
        let st = '', ears = '';
        for (const a of [190, 176, 162]) {
          const c = Math.cos((a * PI) / 180), s = Math.sin((a * PI) / 180), b = [T[0] + c * 200, T[1] + s * 200], e = [T[0] - c * 72, T[1] - s * 72];
          st += A.path(V.tube([e, T, b], [12, 12, 11], {}));
          ears += V.spiga(b[0], b[1], 196, a, { awn: 0, k: 8 });
        }
        t += st + ears;
        const k = V.pen(T[0], T[1], 1, -4);
        t += k.shape('-15,-27 15,-27 17,0 15,27 -15,27 -17,0') + A.thin(k.line('-2,-24 2,0 -2,24'), 3);
        /* una spiga con le reste e qualche chicco */
        t += A.path(V.tube('660,952 540,940 436,938', [12, 12, 12], {})) + V.spiga(438, 938, 196, 181, { awn: 70, k: 8 });
        for (const [x, y, r] of [[470, 700, 20], [600, 690, -40], [690, 930, 70], [770, 940, 10], [905, 928, -20], [60, 900, 30], [90, 700, -60], [560, 860, 100]]) t += A.path(V.petal(x, y, 42, 12, r, { a: 0.45 }));
        return A.svg(t, { sw: 5 });
      } },

    /* 2 */
    { id: 'realistico-brocca-bicchiere', title: 'Brocca e bicchiere', level: 2, ref: 'Matteo 10,42', text: 'Anche un solo bicchiere d’acqua fresca, dato con amore, non sarà dimenticato.',
      make() {
        let t = muro(600, 4, 8, 250);
        const sc = A.circle(830, 170, 30) + V.shape('640,330 720,296 800,312 880,286 960,310 960,460 640,460') + V.shape('640,372 730,350 830,366 960,340 960,460 640,460') +
          A.path(V.petal(742, 368, 120, 15, -90, { a: 0.4, base: 'round' })) + A.path(V.petal(786, 376, 86, 13, -90, { a: 0.4, base: 'round' }));
        t += finestra(690, 70, 220, 350, sc);
        t += assi(600, 3, 14);
        /* brocca: manico, corpo con le fasce, orlo con il beccuccio */
        const cx = 322;
        t += A.path(V.tube([[cx + 86, 384], [cx + 172, 372], [cx + 252, 432], [cx + 254, 532], [cx + 186, 612]], [30, 34, 36, 32], {}));
        const body = V.sm([[cx - 118, 340], [cx - 88, 392], [cx - 94, 430], [cx - 136, 470], [cx - 178, 540], [cx - 194, 620], [cx - 182, 700], [cx - 148, 772], [cx - 104, 824], [cx - 92, 842], [cx - 98, 858, 1],
          [cx - 60, 870], [cx, 874], [cx + 60, 870], [cx + 98, 858, 1], [cx + 92, 842], [cx + 104, 824], [cx + 148, 772], [cx + 182, 700], [cx + 194, 620], [cx + 178, 540], [cx + 136, 470], [cx + 94, 430], [cx + 88, 392], [cx + 118, 340]], true);
        t += A.path(body);
        const ay = (y0, x, half, sag) => y0 + sag * (1 - Math.pow((x - cx) / half, 2));
        let zz = '';
        const xs = [-190, -164.5, -111.7, -39.5, 39.5, 111.7, 164.5, 190];
        xs.forEach((dx, i) => { zz += (i ? 'L' : 'M') + n(cx + dx) + ' ' + n(i % 2 ? ay(566, cx + dx, 200, 14) : ay(686, cx + dx, 200, 14)); });
        t += A.clip(body, A.open(arco(cx, 470, 160, 12)) + A.open(arco(cx, 502, 180, 13)) + A.open(arco(cx, 566, 200, 14)) + A.open(arco(cx, 686, 200, 14)) + A.open(zz) + A.open(arco(cx, 760, 170, 12)) + A.open(arco(cx, 840, 110, 9)));
        t += A.open(body);
        t += V.shape([[cx - 160, 316, 1], [cx - 100, 304], [cx, 298], [cx + 100, 306], [cx + 124, 330], [cx + 92, 352], [cx, 362], [cx - 90, 354], [cx - 130, 340]]);
        t += V.shape([[cx - 128, 322], [cx - 60, 315], [cx, 314], [cx + 70, 318], [cx + 100, 330], [cx + 62, 342], [cx, 346], [cx - 70, 342]]);
        /* bicchiere con l'acqua */
        const bx = 720;
        t += V.shape([[bx - 96, 660, 1], [bx - 88, 760], [bx - 70, 868, 1], [bx - 36, 884], [bx, 888], [bx + 36, 884], [bx + 70, 868, 1], [bx + 88, 760], [bx + 96, 660, 1]]);
        const cup = V.sm([[bx - 96, 660, 1], [bx - 88, 760], [bx - 70, 868, 1], [bx - 36, 884], [bx, 888], [bx + 36, 884], [bx + 70, 868, 1], [bx + 88, 760], [bx + 96, 660, 1]], true);
        t += A.clip(cup, A.open(arco(bx, 724, 100, 12)) + A.open(arco(bx, 754, 100, 12))) + A.open(cup);
        t += A.ellipse(bx, 660, 96, 30) + A.clip(V.ell(bx, 660, 96, 30), A.open(arco(bx, 650, 100, 8))) + A.ellipse(bx, 660, 96, 30, 0, 'fill="none"');
        /* piattino con le olive */
        t += A.ellipse(520, 944, 128, 36) + A.ellipse(520, 938, 100, 22);
        for (const [x, y, r] of [[476, 928, -20], [520, 936, 10], [566, 926, 30], [500, 908, 15], [544, 906, -15]]) t += A.ellipse(x, y, 25, 18, r);
        return A.svg(t, { sw: 5 });
      } },

    /* 9 */
    { id: 'realistico-lampada', title: 'Lampada a olio', level: 1, ref: 'Salmo 119,105', text: 'La tua parola è lampada per i miei passi, luce sul mio cammino.',
      make() {
        let t = A.rect(-10, -10, 1020, 780) + V.wall(-10, -10, 1010, 770, { rows: 3, seed: 31, w: 380 });
        /* mensola di pietra */
        t += V.shape('-20,770! 1020,770! 1020,862! -20,862!') + A.rect(-10, 862, 1020, 150) + A.open('M330 862L330 1010') + A.open('M720 862L720 1010');
        const p = V.pen(545, 640, 1.05), fb = p.P(-362, -30);
        /* alone e fiamma */
        t += A.circle(fb[0] - 6, fb[1] - 78, 190) + A.circle(fb[0] - 6, fb[1] - 78, 112);
        t += A.path(V.petal(fb[0], fb[1] + 6, 168, 36, -94, { a: 0.36, base: 'round' })) + A.path(V.petal(fb[0] - 1, fb[1] - 16, 84, 16, -93, { a: 0.4, base: 'round' }));
        /* manico ad anello, piede, beccuccio, corpo */
        t += A.path(V.tube([p.P(150, -70), p.P(250, -112), p.P(304, -50), p.P(272, 22), p.P(186, 44)], [30, 32, 32, 30], {}));
        t += p.shape('-112,96 0,114 112,96 102,128 0,142 -102,128');
        t += p.shape('-180,-34 -270,-52 -350,-58 -402,-42 -414,-10 -394,24 -330,42 -240,52 -176,52');
        t += p.ellipse(-362, -22, 27, 13, 6, 'fill="#111"');
        t += p.shape('-220,10 -200,-50 -120,-92 0,-104 120,-92 196,-50 216,10 180,72 100,104 0,112 -100,104 -180,72');
        /* disco con la decorazione a raggi e foro dell'olio */
        t += p.ellipse(0, -36, 152, 52) + p.ellipse(0, -36, 104, 32);
        for (let i = 0; i < 8; i++) { const a = ((22.5 + i * 45) * PI) / 180, q = p.P(Math.cos(a) * 104, -36 + Math.sin(a) * 32), w = p.P(Math.cos(a) * 152, -36 + Math.sin(a) * 52); t += A.open(`M${n(q[0])} ${n(q[1])}L${n(w[0])} ${n(w[1])}`); }
        t += p.ellipse(0, -36, 36, 12, 0, 'fill="#111"');
        t += A.thin(p.line('-196,34 -150,74 -60,96 40,100 130,86'), 3);
        return A.svg(t, { sw: 5 });
      } },

    /* 13 */
    { id: 'realistico-chiavi', title: 'Chiavi antiche', level: 1, ref: 'Matteo 16,19', text: 'Gesù disse a Pietro: «A te darò le chiavi del regno dei cieli».',
      make() {
        let t = A.rect(-10, -10, 1020, 1020) + V.boards(-10, -10, 1010, 1010, { n: 3, pow: 1, seed: 9, joints: false });
        const chiave = (p) => {
          let s = A.path(p.d('-124,0 -104,-50 -40,-70 26,-50 46,0 26,50 -40,70 -104,50', true) + p.d('-88,0 -74,-30 -38,-42 -2,-30 12,0 -2,30 -38,42 -74,30', true), 'fill-rule="evenodd"');
          s += p.shape('70,-16! 566,-16! 588,0 566,16! 70,16!');
          s += p.shape('476,16! 560,16! 560,118! 534,118! 534,84! 516,84! 516,118! 476,118! 476,76! 498,76! 498,48! 476,48!');
          s += p.shape('40,-30 76,-30 80,0 76,30 40,30 36,0') + p.shape('90,-23 112,-23 115,0 112,23 90,23 87,0');
          s += p.shape('444,-23 468,-23 471,0 468,23 444,23 441,0');
          return s;
        };
        /* cordino: passa sotto gli anelli, si vede nei fori e torna sopra dal lato interno */
        const cord = '70,930 140,884 218,836 300,860 390,924 500,956 610,924 700,860 782,836 860,884 930,930', w = 18;
        t += A.path(V.tube(cord, w, { start: 'round', end: 'round' }));
        t += chiave(V.pen(250, 800, 1.25, -48.5)) + chiave(V.pen(750, 800, 1.25, 48.5, true));
        const sp = V.sample(cord, false, 5);
        for (const [hx, hy, g] of [[218, 836, 1], [782, 836, -1]]) {
          const L = [], R = [];
          for (const [x, y, a] of sp) {
            const d = Math.hypot(x - hx, y - hy);
            if ((x - hx) * g > 0 && d > 16 && d < 124) { const nx = (Math.sin(a) * w) / 2, ny = (-Math.cos(a) * w) / 2; L.push([x + nx, y + ny]); R.push([x - nx, y - ny]); }
          }
          t += A.path(V.sm(L.concat(R.slice().reverse()), true), 'stroke="none"') + V.line(L) + V.line(R);
        }
        return A.svg(t, { sw: 5 });
      } },

    /* 3 */
    { id: 'realistico-cesto-frutta', title: 'Cesto di frutta', level: 3, ref: 'Deuteronomio 26,2', text: 'Le primizie della terra, raccolte in un cesto e portate in dono con gratitudine.',
      make() {
        let t = muro(640, 4, 12, 240) + assi(640, 3, 4);
        const cx = 500;
        const yE = (u) => 600 + 64 * Math.sqrt(Math.max(0, 1 - u * u)), yT = (u) => 600 + 64 * (1 - u * u), yB = (u) => 880 + 30 * (1 - u * u);
        const hw = (v) => 330 - 90 * v + 14 * Math.sin(PI * v), pt = (u, v) => [cx + hw(v) * u, yT(u) + (yB(u) - yT(u)) * v];
        /* manico e orlo dietro */
        t += ritorto('172,612 186,420 300,226 500,150 700,226 814,420 828,612', 36, 40);
        t += A.ellipse(cx, 600, 330, 64);
        /* frutti, da dietro in avanti */
        t += melag(V.pen(392, 440, 0.98, -6)) + pera(V.pen(590, 410, 0.92, 8)) + mela(V.pen(726, 500, 0.9, 12));
        t += mela(V.pen(286, 548, 0.92, -10)) + mela(V.pen(500, 540, 1.02, 4));
        t += ficoF(V.pen(392, 596, 0.66, -26));
        /* parete intrecciata */
        const B = [];
        for (const v of [0, 0.25, 0.5, 0.75, 1]) B.push([pt(-1, v)[0], pt(-1, v)[1], v === 0 || v === 1 ? 1 : 0]);
        for (const u of [-0.75, -0.4, 0, 0.4, 0.75]) B.push(pt(u, 1));
        for (const v of [1, 0.75, 0.5, 0.25, 0]) B.push([pt(1, v)[0], pt(1, v)[1], v === 0 || v === 1 ? 1 : 0]);
        for (const u of [0.8, 0.5, 0, -0.5, -0.8]) B.push(pt(u, 0));
        const body = V.sm(B, true);
        let w = '';
        for (let j = 1; j < 6; j++) { const P = []; for (let u = -1; u <= 1.001; u += 0.125) P.push(pt(u, j / 6)); w += V.line(P); }
        for (let j = 0; j < 6; j++) for (let a = j % 2 ? -64 : -56; a <= 66; a += 16) { const u = Math.sin((a * PI) / 180), p0 = pt(u, j / 6), p1 = pt(u, (j + 1) / 6); w += A.open(`M${n(p0[0])} ${n(p0[1])}L${n(p1[0])} ${n(p1[1])}`); }
        t += A.path(body) + A.clip(body, w) + A.open(body);
        /* orlo davanti, grappolo e foglia che ricadono */
        const rim = [];
        for (const u of [-1, -0.92, -0.72, -0.4, 0, 0.4, 0.72, 0.92, 1]) rim.push([cx + 336 * u, yE(u) - 10]);
        t += ritorto(rim, 38, 40);
        t += V.vite(806, 560, 2, 150) + grappolo(716, 584, [3, 4, 5, 4, 3, 2, 1], 27, 4);
        return A.svg(t, { sw: 5 });
      } },

    /* 4 */
    { id: 'realistico-uva', title: 'Grappoli d’uva', level: 3, ref: 'Giovanni 15,5', text: 'Gesù disse: «Io sono la vite, voi i tralci. Chi rimane in me porta molto frutto».',
      make() {
        let t = '';
        /* sole dietro le colline, filari */
        t += A.circle(846, 800, 62) + V.cloud(236, 760, 210, 76, 8, 5) + V.cloud(846, 640, 130, 54, 11, 5);
        t += V.shape('-20,812! 180,782 420,800 640,772 860,794 1020,778! 1020,1020! -20,1020!');
        const campoD = V.sm('-20,884! 200,860 480,876 760,852 1020,866! 1020,1020! -20,1020!', true);
        let fil = '';
        for (const [xa, xb] of [[110, -200], [230, 40], [370, 260], [500, 500], [630, 740], [770, 960], [890, 1200]]) fil += V.line([[xa, 830], [xa * 0.6 + xb * 0.4, 930], [xb, 1030]]);
        t += A.path(campoD) + A.clip(campoD, fil) + A.open(campoD);
        /* trave della pergola */
        t += A.rect(-10, 30, 1020, 72) + A.thin(V.line('60,54 300,48 520,58 700,50') + V.line('380,80 620,84 800,76 960,82'), 3);
        /* raspi e tralcio */
        t += A.path(V.tube('398,196 404,250 400,300', [16, 14], {})) + A.path(V.tube('742,186 748,250 745,310', [16, 14], {})) + A.path(V.tube('112,190 104,330 116,470', [15, 14], {}));
        t += A.path(V.tube('-20,206 150,176 330,196 520,166 700,186 880,156 1020,176', [32, 30, 28, 26, 24], {}));
        t += A.thin(V.line('40,196 150,170 250,180') + V.line('420,178 520,160 620,170') + V.line('790,166 880,150 960,158'), 3);
        /* grappoli */
        t += grappolo(400, 304, [4, 5, 6, 5, 6, 5, 4, 3, 2, 1], 33, 3) + grappolo(745, 314, [3, 4, 5, 4, 5, 4, 3, 2, 1], 33, 5) + grappolo(118, 478, [2, 3, 4, 3, 2, 1], 27, 9);
        /* foglie davanti e un viticcio */
        t += fogliaZ('vite', 215, 240, 2.9, 195, 205, 186) + fogliaZ('vite', 808, 228, 2.9, 165, 818, 168) + fogliaZ('vite', 572, 226, 2.1, 181, 570, 172);
        t += V.line('580,384 600,440 588,486 562,474 568,450');
        return A.svg(t, { sw: 5 });
      } },

    /* 5 */
    { id: 'realistico-melagrane', title: 'Melagrane aperte', level: 3, ref: 'Deuteronomio 8,8', text: 'Una terra di frumento, di viti, di fichi e di melograni: la terra buona promessa da Dio.',
      make() {
        let t = muro(520, 3, 17, 280) + assi(520, 3, 6);
        t += melag(V.pen(292, 440, 1.5, -8));
        /* piatto */
        t += A.ellipse(540, 800, 440, 170) + A.ellipse(540, 792, 372, 132);
        /* metà aperta: buccia, parte bianca, chicchi a spicchi */
        const C = [650, 596], pol = (r, a) => [C[0] + Math.cos((a * PI) / 180) * r, C[1] + Math.sin((a * PI) / 180) * r * 0.97];
        const k = V.pen(690, 492, 1.15, 20);
        t += k.shape(CORONA);
        t += A.path(V.blob(C[0], C[1], 215, 208, 5, 14, 0.03)) + A.path(V.blob(C[0], C[1], 194, 188, 5, 14, 0.03));
        for (let i = 0; i < 6; i++) {
          const f = -60 + i * 60;
          t += campo([pol(36, f - 20), pol(110, f - 26), pol(182, f - 27), pol(187, f - 13), pol(188, f), pol(187, f + 13), pol(182, f + 27), pol(110, f + 26), pol(36, f + 20), pol(30, f)], 16, { dx: 1.455, dy: 1.68, margin: 3 });
        }
        /* metà più piccola, coricata */
        t += A.path(V.blob(292, 846, 150, 100, 9, 12, 0.04)) + A.path(V.blob(292, 846, 131, 82, 9, 12, 0.04));
        t += campo(poly(V.pts('168,846 186,800 240,772 300,768 356,780 404,812 420,850 398,892 344,920 280,926 220,912 182,884')), 17, { dx: 1.455, dy: 1.68, margin: 2 });
        /* chicchi sparsi e rametto */
        for (const [x, y, r] of [[470, 900, 20], [520, 936, -60], [600, 884, 100], [690, 900, 40], [790, 846, -30], [848, 800, 80], [120, 760, 10]]) t += A.path(V.petal(x, y, 40, 14, r, { tip: 'round', a: 0.6 }));
        t += V.line('742,926 830,902 930,892');
        t += V.leaf(770, 918, 92, 19, -74) + V.leaf(806, 908, 84, 19, 36) + V.leaf(852, 898, 90, 19, -60) + V.leaf(930, 892, 72, 18, -26);
        return A.svg(t, { sw: 5 });
      } },

    /* 6 */
    { id: 'realistico-fichi', title: 'Fichi maturi', level: 2, ref: 'Michea 4,4', text: 'Ognuno siederà sotto la sua vite e sotto il suo fico, e nessuno gli farà paura.',
      make() {
        let t = muro(560, 4, 23, 250) + assi(560, 3, 8);
        const px = 500, py = 800;
        t += A.ellipse(px, py, 440, 166);
        t += A.ellipse(px, py - 6, 356, 122);
        t += fogliaFico(318, 716, 3.4, -50) + fogliaFico(700, 706, 3.1, 54);
        t += ficoF(V.pen(410, 650, 1.1, -12)) + ficoF(V.pen(572, 660, 1.15, 10)) + ficoF(V.pen(716, 752, 1, 62));
        t += ficoMezzo(V.pen(372, 860, 0.92, 76)) + ficoMezzo(V.pen(590, 888, 0.9, 104));
        return A.svg(t, { sw: 5 });
      } },

    /* 7 */
    { id: 'realistico-olive', title: 'Ramo d’olivo con le olive', level: 2, ref: 'Salmo 52,10', text: 'Io sono come un olivo verdeggiante nella casa di Dio: confido nel suo amore per sempre.',
      make() {
        let t = '', ol = '';
        /* cielo, colline, uliveto lontano */
        t += A.circle(108, 118, 62) + V.cloud(600, 766, 250, 84, 6, 5);
        t += V.shape('-20,838! 200,802 420,826 660,792 860,812 1020,794! 1020,1020! -20,1020!');
        for (const [x, y, r] of [[250, 800, 30], [742, 786, 34], [900, 790, 30]]) t += V.union([V.circ(x - r * 0.7, y + 4, r * 0.8), V.circ(x, y - r * 0.5, r), V.circ(x + r * 0.8, y + 2, r * 0.82)], 5);
        t += V.shape('-20,916! 240,890 520,910 800,884 1020,896! 1020,1020! -20,1020!');
        /* ramo e rametti */
        const tw = [['-20,596 150,584 340,512 540,428 740,302 950,200', [34, 30, 24, 18, 14], 0.82, 0], ['200,570 214,462 250,362 272,264', [16, 14], 0, 0.3], ['336,514 384,606 404,712 440,800', [16, 14], 0, 0.5],
          ['560,420 560,312 590,208 622,112', [16, 14], 0, 0.25], ['722,316 790,418 812,528 802,620', [16, 14], 0, 0.5], ['118,586 132,680 112,768', [16, 14], 0, 0.5]];
        /* foglie a coppie; al posto di qualche foglia, due olive */
        const g = A.rng(41);
        for (const [pts, , from, pOl] of tw) {
          const sp = V.sample(pts, false, 70);
          sp.forEach(([x, y, a, s], i) => {
            if (i === 0 || s < from) return;
            const deg = (a * 180) / PI;
            if (i === sp.length - 1) { t += V.leaf(x - Math.cos(a) * 8, y - Math.sin(a) * 8, 128, 16, deg + g.range(-6, 6), { p1: 0.8 }); return; }
            for (const k of [-1, 1]) {
              const dir = deg + k * g.range(48, 53), c = Math.cos((dir * PI) / 180), sn = Math.sin((dir * PI) / 180);
              if (g.chance(pOl)) ol += A.ellipse(x + c * 72, y + sn * 72, 25, 18, dir) + A.ellipse(x + c * 26, y + sn * 26, 25, 18, dir);
              else t += V.leaf(x, y, g.range(118, 136), 15.5, dir, { p1: 0.8 });
            }
          });
        }
        t += ol;
        for (let i = 1; i < tw.length; i++) t += A.path(V.tube(tw[i][0], tw[i][1], { end: 'round' }));
        t += A.path(V.tube(tw[0][0], tw[0][1], { end: 'round' }));
        t += A.thin(V.line('40,588 150,578 260,540') + V.line('380,492 480,452 560,414'), 3);
        return A.svg(t, { sw: 5 });
      } },

    /* 8 */
    { id: 'realistico-pesci-piatto', title: 'Pesci su un piatto', level: 3, ref: 'Giovanni 21,9', text: 'Sulla riva del lago c’era un fuoco di brace con del pesce sopra, e del pane: Gesù li aspettava.',
      make() {
        let t = A.rect(-10, -10, 1020, 1020) + V.boards(-10, -10, 1010, 1010, { n: 5, pow: 1, seed: 15 });
        /* piatto ovale con il bordo a spicchi */
        const px = 490, py = 520;
        t += A.ellipse(px, py, 462, 336);
        for (let i = 0; i < 22; i++) { const a = ((i * 360) / 22 * PI) / 180; t += A.open(`M${n(px + Math.cos(a) * 380)} ${n(py + Math.sin(a) * 262)}L${n(px + Math.cos(a) * 462)} ${n(py + Math.sin(a) * 336)}`); }
        t += A.ellipse(px, py, 392, 274);
        const BODY = '-290,6 -272,-30 -224,-70 -144,-100 -44,-112 60,-104 150,-80 220,-46 264,-22 264,24 220,48 150,78 60,100 -44,108 -144,96 -224,64 -270,30';
        const pesce = (x0, y0, rot, flip) => {
          const p = V.pen(x0, y0, 1, rot, flip), r = (rot * PI) / 180, c = Math.cos(r), sn = Math.sin(r), f = flip ? -1 : 1;
          const loc = (x, y) => [((x - x0) * c + (y - y0) * sn) * f, -(x - x0) * sn + (y - y0) * c];
          let s = '';
          /* pinne */
          s += p.shape('262,-22! 318,-62 376,-94 368,-44 356,0 368,46 376,96 318,64 262,24!');
          s += p.shape('-150,-92! -146,-150 -112,-136 -100,-166 -66,-146 -52,-176 -20,-152 -4,-178 30,-154 46,-172 80,-150 100,-160 140,-136 176,-128 204,-96 216,-50!');
          s += p.shape('64,96! 78,150 110,156 150,140 196,100 214,52!') + p.shape('-130,94! -120,150 -92,162 -62,150 -48,104!');
          s += A.thin(p.line('286,-14 350,-62') + p.line('290,0 346,0') + p.line('286,14 350,64') + p.line('-120,-110 -122,-136') + p.line('-76,-122 -80,-140') + p.line('-30,-126 -32,-146') + p.line('20,-124 22,-146') + p.line('70,-116 76,-140') + p.line('120,-104 132,-126') +
            p.line('96,112 104,138') + p.line('140,104 154,126') + p.line('-104,112 -98,144') + p.line('-76,112 -70,140'), 3);
          /* corpo, squame, testa */
          const bd = p.d(BODY, true);
          s += A.path(bd);
          s += campo(p.map(BODY), 21, { dir: flip ? 'l' : 'r', margin: 5, near: 3, keep: (x, y) => { const q = loc(x, y); return q[0] > -134 - 38 * Math.pow(q[1] / 84, 2) + 2 && q[0] < 240 && Math.pow((q[0] + 70) / 80, 2) + Math.pow((q[1] - 34) / 46, 2) > 1; } });
          s += A.clip(bd, p.shape('-176,-140! -150,-50 -140,0 -152,44 -180,120! -340,120! -340,-140!')) + A.open(bd);
          s += p.circle(-222, -22, 21) + p.dot(-222, -22, 9) + p.line('-289,8 -270,16 -254,20');
          s += A.thin(p.line('-196,-52 -180,-8 -190,34'), 3);
          s += p.shape('-128,22 -96,8 -52,14 -18,36 -34,58 -84,60 -120,46');
          return s;
        };
        t += pesce(480, 396, -7, false) + pesce(520, 656, 6, true);
        /* rametto d'olivo sul piatto */
        t += V.line('846,452 830,520 838,590') + V.leaf(842, 470, 84, 18, 150) + V.leaf(832, 512, 80, 18, 30) + V.leaf(832, 548, 80, 18, 160) + A.ellipse(852, 606, 20, 26, -10);
        return A.svg(t, { sw: 5 });
      } },

    /* 10 */
    { id: 'realistico-anfora', title: 'Anfora e ciotole', level: 2, ref: 'Giovanni 2,7', text: 'A Cana Gesù disse ai servitori: «Riempite d’acqua le anfore». E le riempirono fino all’orlo.',
      make() {
        let t = muro(600, 4, 29, 240) + lastre([600, 672, 790, 1010], 150, 5);
        const cx = 330, H = [[150, 62], [176, 52], [204, 44], [300, 50], [340, 90], [400, 142], [470, 160], [560, 150], [660, 112], [750, 66], [808, 40], [830, 46], [850, 58]];
        /* manici, corpo, fasce */
        for (const g of [-1, 1]) t += A.path(V.tube([[cx + g * 44, 214], [cx + g * 120, 200], [cx + g * 170, 270], [cx + g * 152, 350], [cx + g * 112, 384]], [26, 30, 30, 26], {}));
        const P = H.map(([y, w], i) => [cx - w, y, i === 0 || i === H.length - 1 ? 1 : 0]).concat([[cx - 30, 862], [cx, 864], [cx + 30, 862]], H.slice().reverse().map(([y, w], i) => [cx + w, y, i === 0 || i === H.length - 1 ? 1 : 0]));
        const body = V.sm(P, true);
        t += A.path(body);
        const ay = (y0, x, half, sag) => y0 + sag * (1 - Math.pow((x - cx) / half, 2));
        let zz = '';
        [-166, -143, -97, -34, 34, 97, 143, 166].forEach((dx, i) => { zz += (i ? 'L' : 'M') + n(cx + dx) + ' ' + n(i % 2 ? ay(452, cx + dx, 170, 12) : ay(548, cx + dx, 170, 12)); });
        t += A.clip(body, A.open(arco(cx, 322, 90, 7)) + A.open(arco(cx, 420, 160, 11)) + A.open(arco(cx, 452, 170, 12)) + A.open(arco(cx, 548, 170, 12)) + A.open(zz) + A.open(arco(cx, 580, 160, 11)) + A.open(arco(cx, 700, 110, 9)) + A.open(arco(cx, 810, 60, 5)) + A.open(arco(cx, 180, 70, 5)));
        t += A.open(body) + A.ellipse(cx, 150, 62, 15);
        /* ciotola grande con le olive */
        const bx = 706;
        t += V.shape([[bx - 172, 694, 1], [bx - 160, 748], [bx - 118, 808], [bx - 62, 842], [bx - 64, 858, 1], [bx + 64, 858, 1], [bx + 62, 842], [bx + 118, 808], [bx + 160, 748], [bx + 172, 694, 1]]);
        const bowl = V.sm([[bx - 172, 694, 1], [bx - 160, 748], [bx - 118, 808], [bx - 62, 842], [bx - 64, 858, 1], [bx + 64, 858, 1], [bx + 62, 842], [bx + 118, 808], [bx + 160, 748], [bx + 172, 694, 1]], true);
        t += A.clip(bowl, A.open(arco(bx, 742, 180, 16)) + A.open(arco(bx, 838, 90, 6))) + A.open(bowl);
        t += A.ellipse(bx, 694, 172, 42);
        const ol = [[-96, 688, -10], [-48, 700, 12], [4, 704, -6], [56, 700, 10], [100, 688, -12], [-70, 664, 14], [-18, 672, -8], [34, 672, 6], [78, 662, -14], [-40, 644, 8], [14, 646, -10], [56, 640, 12]];
        for (const [dx, y, r] of ol) t += A.ellipse(bx + dx, y, 29, 21, r);
        t += A.open(`M${n(bx - 172)} 694A172 42 0 0 0 ${n(bx + 172)} 694`);
        /* ciotola piccola vuota */
        const sx = 520;
        t += V.shape([[sx - 112, 902, 1], [sx - 100, 936], [sx - 60, 966], [sx - 40, 972], [sx - 42, 982, 1], [sx + 42, 982, 1], [sx + 40, 972], [sx + 60, 966], [sx + 100, 936], [sx + 112, 902, 1]]);
        t += A.ellipse(sx, 902, 112, 27) + A.clip(V.ell(sx, 902, 112, 27), A.open(arco(sx, 896, 120, 10))) + A.ellipse(sx, 902, 112, 27, 0, 'fill="none"');
        return A.svg(t, { sw: 5 });
      } },

    /* 11 */
    { id: 'realistico-candela-libro', title: 'Candela e libro', level: 2, ref: 'Salmo 119,130', text: 'La tua parola, quando si apre, illumina: dona saggezza ai semplici.',
      make() {
        let t = muro(540, 4, 37, 250);
        /* finestra di notte: falce di luna, stelle, collina */
        const sc = A.path('M236 132A44 44 0 1 0 236 220A58 58 0 0 1 236 132Z') + A.star(150, 150, 18, 7, 4) + A.star(286, 250, 16, 6, 4) + A.star(170, 290, 15, 6, 4) + V.shape('60,372 150,340 250,356 360,330 360,440 60,440');
        t += finestra(96, 70, 230, 330, sc);
        t += assi(540, 3, 19);
        /* candeliere a piattino con il manico ad anello */
        const kx = 812;
        t += A.circle(kx + 2, 258, 118);
        t += A.path(V.tube([[kx + 108, 642], [kx + 156, 616], [kx + 188, 646], [kx + 158, 680], [kx + 112, 668]], [22, 24, 24, 22], {}));
        t += A.ellipse(kx, 664, 132, 36) + A.ellipse(kx, 646, 132, 36) + A.ellipse(kx, 644, 100, 23);
        t += V.shape([[kx - 44, 596, 1], [kx - 46, 632], [kx, 644], [kx + 46, 632], [kx + 44, 596, 1]]) + A.ellipse(kx, 596, 44, 11);
        /* candela con la colata di cera, stoppino, fiamma */
        t += V.shape([[kx - 30, 336, 1], [kx - 30, 590], [kx, 598], [kx + 30, 590], [kx + 30, 336, 1]]);
        t += V.shape([[kx - 30, 336, 1], [kx - 30, 420], [kx - 24, 440], [kx - 10, 430], [kx - 8, 384], [kx, 356], [kx + 4, 336, 1]]);
        t += A.ellipse(kx, 336, 30, 8);
        t += A.open(`M${kx} 334Q${kx + 4} 326 ${kx + 2} 318`, 'stroke-width="6"');
        t += A.path(V.petal(kx + 2, 312, 118, 27, -91, { a: 0.36, base: 'round' })) + A.path(V.petal(kx + 2, 290, 56, 12, -91, { a: 0.4, base: 'round' }));
        /* libro aperto */
        const topL = '380,644 300,620 190,632 66,676', botL = '400,892 290,868 170,882 36,916', topR = '380,644 462,620 572,628 694,666', botR = '400,892 502,868 602,878 734,904';
        t += V.shape('380,630 300,606 190,618 52,664! 20,948! 170,914 290,900 400,928 502,900 602,910 752,938! 710,654! 572,614 462,606');
        const page = (top, bot, dy) => { const a = V.pts(top), b = V.pts(bot).slice().reverse(); a[0][2] = 1; a[a.length - 1][2] = 1; b[0][2] = 1; b[b.length - 1][2] = 1; return V.shape(a.concat(b.map((q) => [q[0], q[1] + dy, q[2]]))); };
        t += page(topL, botL, 22) + page(topR, botR, 22) + page(topL, botL, 0) + page(topR, botR, 0);
        const rows = (top, bot, list, u0, u1) => {
          const a = V.spread(top, 21), b = V.spread(bot, 21);
          let s = '';
          for (const v of list) { const P = []; for (let i = Math.round(u0 * 20); i <= Math.round(u1 * 20); i += 2) P.push([a[i][0] + (b[i][0] - a[i][0]) * v, a[i][1] + (b[i][1] - a[i][1]) * v]); s += V.line(P); }
          return s;
        };
        const cell = (top, bot, u0, u1, v0, v1) => { const a = V.spread(top, 21), b = V.spread(bot, 21), q = (u, v) => { const i = Math.round(u * 20); return [a[i][0] + (b[i][0] - a[i][0]) * v, a[i][1] + (b[i][1] - a[i][1]) * v, 1]; }; return V.shape([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)]); };
        t += cell(topL, botL, 0.6, 0.85, 0.12, 0.34);
        t += A.thin(rows(topL, botL, [0.16, 0.25, 0.34], 0.15, 0.5) + rows(topL, botL, [0.44, 0.53, 0.62, 0.71, 0.8, 0.89], 0.15, 0.85) + rows(topR, botR, [0.13, 0.22, 0.31, 0.4, 0.49, 0.62, 0.71, 0.8, 0.89], 0.15, 0.85), 3);
        /* segnalibro */
        t += V.shape('388,886! 412,886! 420,966! 404,950 390,972!');
        return A.svg(t, { sw: 5 });
      } },

    /* 12 */
    { id: 'realistico-rotolo', title: 'Rotolo e calamaio', level: 2, ref: 'Luca 4,17', text: 'A Gesù fu dato il rotolo del profeta Isaia; lo aprì e trovò il passo che parlava di lui.',
      make() {
        let t = muro(340, 3, 43, 230) + assi(340, 3, 27);
        /* due rotoli chiusi, legati */
        const chiuso = (x, y, w, h) => A.rect(x, y, w, h, 6) + A.ellipse(x, y + h / 2, h * 0.28, h / 2) + A.thin(A.ellipse(x, y + h / 2, h * 0.12, h * 0.24), 3) + A.rect(x + w * 0.5, y - 3, 30, h + 6, 4);
        t += chiuso(150, 300, 250, 58) + chiuso(118, 356, 290, 62);
        /* candela corta */
        t += A.ellipse(580, 430, 78, 21) + A.ellipse(580, 420, 78, 21) + V.shape('552,318! 552,412 580,420 608,412 608,318!') + A.ellipse(580, 318, 28, 8);
        t += A.open('M580 316Q584 308 582 302', 'stroke-width="6"') + A.path(V.petal(582, 300, 100, 24, -91, { a: 0.36, base: 'round' })) + A.path(V.petal(582, 280, 50, 12, -91, { a: 0.4, base: 'round' }));
        /* calamaio e penna d'oca */
        t += V.line('884,334 890,296 898,268');
        t += V.leaf(898, 266, 232, 34, -77, { bend: 26, veins: 5 });
        t += V.shape('826,378! 824,420 842,446 884,452 926,446 944,420 942,378! 920,362 912,340! 856,340! 848,362') + A.clip(V.sm('826,378! 824,420 842,446 884,452 926,446 944,420 942,378! 920,362 912,340! 856,340! 848,362', true), A.open(arco(884, 370, 70, 6)));
        t += A.ellipse(884, 338, 34, 10, 0, 'fill="#111"');
        /* foglio srotolato */
        t += V.shape('200,500! 487,516 774,500! 774,846! 487,862 200,846!');
        t += V.shape('310,530! 487,540 664,530! 664,566! 487,576 310,566!');
        let tx = '';
        for (let i = 0; i < 9; i++) { const y = 610 + i * 25; tx += V.line([[250, y + 3], [350, y + 8], [456, y + 12]]) + V.line([[518, y + 12], [624, y + 8], [724, y + 3]]); }
        t += A.thin(tx, 3);
        /* bastoni con i pomelli e parte arrotolata */
        for (const x of [168, 806]) {
          t += A.rect(x - 10, 868, 20, 44) + A.circle(x, 922, 19) + A.rect(x - 10, 440, 20, 50) + A.circle(x, 430, 19);
          t += V.shape([[x - 36, 490, 1], [x - 36, 862], [x - 20, 876], [x, 880], [x + 20, 876], [x + 36, 862], [x + 36, 490, 1]]) + A.ellipse(x, 490, 36, 12);
          t += A.thin(A.open(`M${x + 18} 512L${x + 18} 858`), 3);
        }
        return A.svg(t, { sw: 5 });
      } },
  ]);
})();

/* ================= Animali · la colomba ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero;
  ADC.addDrawings('realistico', [
    { id: 'realistico-colomba', title: 'Colomba in volo', level: 2, ref: 'Genesi 8,11', text: 'La colomba tornò da Noè con un ramoscello d’ulivo nel becco: la terra era di nuovo asciutta.',
      make() {
        let t = '';
        /* cielo: nuvole e colline lontane */
        t += V.cloud(40, 250, 300, 120, 4, 5) + V.cloud(700, 170, 270, 100, 9, 5);
        t += V.shape('-20,880! 120,848 300,860 470,888 640,862 820,836 1020,860! 1020,1020! -20,1020!');
        t += V.shape('-20,930! 160,905 380,925 600,948 800,915 1020,900! 1020,1020! -20,1020!');
        t += V.cloud(620, 830, 330, 100, 12, 5);
        /* ala lontana */
        const root2 = '752,262 740,350 716,430 692,496', tip2 = '706,50 644,78 602,130 580,192 572,258 568,322 560,384 580,440 606,486';
        t += V.feathers(root2, tip2, 9, { rev: true, r0: 0.62 });
        t += V.feathers('752,262 740,350 716,430 692,496', '690,150 640,200 628,262 624,322 622,384 640,440 660,486', 6, { rev: true, rachis: false, hw: 0.7 });
        t += V.shape('744,226 768,250 774,310 762,384 738,452 708,512 676,498 704,430 722,350 730,284');
        /* coda a ventaglio */
        t += V.feathers('430,636 422,660 416,684 414,706', '196,556 160,618 150,692 166,762 214,818', 6, { a: 0.7, hw: 0.7 });
        /* corpo */
        const body = V.sm('768,420 806,438 818,462 808,490 794,524 772,584 716,660 612,708 500,722 424,712 372,698 340,676 376,646 440,604 560,548 690,472 728,434', true);
        t += A.path(body);
        t += A.thin(V.line('700,560 716,580 738,584') + V.line('660,612 678,634 702,636') + V.line('600,652 620,672 644,672') + V.line('742,516 754,536 772,536') + V.line('520,676 542,690 566,686') + V.line('440,662 458,678 482,676'), 3);
        /* becco e occhio */
        t += V.shape('812,452! 846,460 868,480! 838,484 808,488!');
        t += A.thin(V.line('816,470 838,472 858,478'), 3);
        t += A.dot(782, 458, 8);
        /* ala vicina: remiganti, copritrici, braccio */
        const root = '488,232 520,300 560,385 600,470 622,552', tip = '378,66 300,95 245,150 205,215 180,285 170,355 175,420 195,475 230,520 275,555 325,580 380,598 440,606';
        t += V.feathers(root, tip, 14, { a: 0.62 });
        t += V.feathers(root, tip, 10, { f1: 0.46, rachis: false, a: 0.6, hw: 0.66 });
        t += V.feathers(root, tip, 7, { f1: 0.24, rachis: false, a: 0.6, hw: 0.7 });
        t += V.shape('466,214 498,206 548,262 600,346 646,430 678,506 694,572! 640,600 604,536 566,456 528,368 492,286');
        t += A.thin(V.line('560,330 566,352 584,358') + V.line('596,410 600,432 620,440') + V.line('628,480 632,504 652,512') + V.line('520,268 524,286 540,292'), 3);
        /* ramoscello d'ulivo */
        t += V.line('864,480 900,498 944,540');
        t += V.leaf(882, 488, 72, 14, -64) + V.leaf(900, 498, 70, 14, 46) + V.leaf(920, 514, 68, 14, -40) + V.leaf(944, 540, 60, 13, 24) + V.leaf(932, 528, 62, 13, 88);
        return A.svg(t, { sw: 5 });
      } }
  ]);
})();

/* ================= Animali ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero, PI = Math.PI;
  const S = V.shape, L = V.line, thin = (b, w) => A.thin(b, w || 3);

  /* fiore a cinque petali (mandorlo, melo) */
  function fiore(x, y, r, rot) {
    let t = '';
    for (let i = 0; i < 5; i++) t += A.path(V.petal(x, y, r, r * 0.4, (rot || 0) + i * 72, { tip: 'round', a: 0.62, b0: 0.3 }));
    return t + A.circle(x, y, r * 0.26);
  }
  /* ciuffo d'erba: fili a punta uniti in un solo contorno; liste di [x, y, altezza, seme, numero di fili] */
  function erba(x, y, h, seed, k) {
    const r = A.rng(seed || 1), ds = [];
    k = k || 5;
    for (let i = 0; i < k; i++) {
      const f = k === 1 ? 0.5 : i / (k - 1), ang = -90 + (f - 0.5) * 104 + r.range(-3, 3), len = h * r.range(0.72, 1) * (1 - Math.abs(f - 0.5) * 0.5);
      ds.push(V.petal(x + (f - 0.5) * h * 0.36, y, len, Math.max(7, h * 0.085), ang, { a: 0.3, bend: (f - 0.5) * len * 0.34, b0: 0.6 }));
    }
    return V.union(ds, 5);
  }
  const ciuffi = (list) => list.map((c) => erba(c[0], c[1], c[2], c[3] || 1, c[4] || 5)).join('');
  const sassi = (list) => list.map((c) => A.path(V.blob(c[0], c[1], c[2], c[3] || c[2] * 0.6, c[4] || 3))).join('');

  /* linee che dividono una sagoma: ritagliate dentro, così arrivano esatte al contorno */
  const taglia = (d, lines, extra) => A.clip(d, lines) + A.open(d, extra);
  /* zoccolo: sopra largo quanto la zampa (da x0 a x1, in y), punta dalla parte dir (+1 destra, -1 sinistra) */
  function zoccolo(x0, x1, y, h, dir) {
    const f = dir > 0 ? [x0 - 3, x1 + 9] : [x0 - 9, x1 + 3];
    return S([[x0 - 1, y, 1], [x1 + 1, y, 1], [f[1], y + h, 1], [f[0], y + h, 1]]);
  }
  /* fiorellino di campo su uno stelo */
  function margherita(x, y, r, h, seed) {
    const rr = A.rng(seed || 2), lean = rr.range(-14, 14);
    let t = L([[x, y], [x + lean * 0.5, y - h * 0.5], [x + lean, y - h]]);
    for (let i = 0; i < 6; i++) t += A.path(V.petal(x + lean, y - h, r, r * 0.36, i * 60 + rr.range(-8, 8), { tip: 'round', a: 0.62, b0: 0.3 }));
    return t + A.circle(x + lean, y - h, r * 0.3);
  }

  /* vello a riccioli: tante ciocche ovali, dal basso verso l'alto, dove dentro(x, y) è vero */
  function vello(dentro, x0, y0, x1, y1, seed, o) {
    o = o || {};
    const r = A.rng(seed || 5), dx = o.dx || 50, dy = o.dy || 42;
    let t = '', m = '', row = 0;
    for (let y = y1; y >= y0; y -= dy, row++) {
      for (let x = x0 + (row % 2 ? dx / 2 : 0); x <= x1; x += dx) {
        if (!dentro(x, y)) continue;
        const cx = x + r.range(-8, 8), cy = y + r.range(-6, 6), rx = r.range(34, 42), ry = r.range(28, 34), rot = r.range(-28, 28);
        t += A.ellipse(cx, cy, rx, ry, rot);
        if (o.marks !== false && r.chance(0.3)) m += L([[cx - 9, cy + ry * 0.26], [cx - 2, cy + ry * 0.48], [cx + 9, cy + ry * 0.38]]);
      }
    }
    return [t, m];
  }
  const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) * ((x - cx) / rx) + ((y - cy) / ry) * ((y - cy) / ry) <= 1;
  /* pecora lontana, piccola */
  function pecorella(x, y, s, flip) {
    const k = V.pen(x, y, s, 0, flip), ds = [];
    let t = '';
    for (const lx of [-40, -22, 24, 42]) t += A.path(k.d([[lx - 6, -34, 1], [lx - 5, 0, 1], [lx + 5, 0, 1], [lx + 6, -34, 1]], true), 'fill="#111"');
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, q = k.P(Math.cos(a) * 52, -62 + Math.sin(a) * 26); ds.push(V.circ(q[0], q[1], 17 * s)); }
    const c = k.P(0, -62);
    ds.push(V.ell(c[0], c[1], 54 * s, 28 * s));
    t += V.union(ds, 5);
    t += k.shape('50,-94 80,-100 100,-80 104,-60 90,-50 64,-58 52,-74');
    return t;
  }
  /* albero: tronco e chioma a masse di foglie */
  function albero(x, y, s, seed) {
    const r = A.rng(seed || 4);
    let t = A.path(V.tube([[x, y], [x - 4 * s, y - 70 * s], [x + 6 * s, y - 150 * s]], [44 * s, 30 * s, 22 * s]));
    for (const c of [[-70, -170, 62], [70, -180, 60], [0, -150, 66], [-36, -236, 64], [44, -246, 60], [4, -200, 58]]) t += A.path(V.blob(x + c[0] * s, y + c[1] * s, c[2] * s, c[2] * s * 0.82, r.int(1, 99), 9, 0.1));
    return t;
  }

  /* palma da datteri: tronco e fronde ricurve */
  function palma(x, y, h, s) {
    const tx = x + 18 * s, ty = y - h;
    let t = A.path(V.tube([[x, y], [x + 10 * s, y - h * 0.5], [tx, ty]], [46 * s, 36 * s, 30 * s]));
    let rings = '';
    for (let i = 1; i < 6; i++) { const yy = y - (h * i) / 6.4, xx = x + ((tx - x) * i) / 6.4; rings += L([[xx - 9 * s, yy - 2], [xx, yy + 5 * s], [xx + 9 * s, yy - 2]]); }
    t += thin(rings);
    for (const [ang, len, bend] of [[-186, 150, -80], [6, 150, 80], [-168, 180, -70], [-12, 180, 70], [-146, 196, -56], [-34, 196, 56], [-122, 200, -34], [-58, 200, 34], [-98, 190, -12], [-80, 186, 14]]) {
      t += A.path(V.petal(tx, ty, len * s, 19 * s, ang, { a: 0.42, bend: bend * s, b0: 0.5 }));
    }
    return t + A.circle(tx - 14 * s, ty + 8 * s, 13 * s) + A.circle(tx + 14 * s, ty + 10 * s, 13 * s);
  }

  /* specchia una sagoma rispetto all'asse verticale del foglio */
  const mir = (pts) => V.pts(pts).map((q) => [1000 - q[0], q[1], q[2]]);

  /* ciuffo di pelo che esce da una sagoma: punta con il contorno, base aperta che si fonde con ciò che sta sotto */
  function ciuffo(x, y, len, hw, rot, bend) {
    const d = V.petal(x, y, len, hw, rot, { a: 0.3, b0: 0.8, bend: bend || 0, p1: 1.5 });
    return A.path(d, 'stroke="none"') + A.open(d.replace(/^M[^L]*L/, 'M').slice(0, -1));
  }
  /* penna con la base aperta: si fonde con la sagoma su cui poggia */
  function pennaAperta(x, y, len, hw, rot, o) {
    const d = V.petal(x, y, len, hw, rot, Object.assign({ tip: 'round', a: 0.6, b0: 0.8 }, o));
    return A.path(d, 'stroke="none"') + A.open(d.replace(/^M[^L]*L/, 'M').slice(0, -1));
  }
  /* squame o piume a file sfalsate dentro una sagoma, senza frammenti lungo il bordo:
     una fascia bianca cancella i pezzetti troppo vicini al contorno, che così si fondono con la sagoma */
  function squame(clipD, x0, y0, x1, y1, rr, dir, sw) {
    const a = rr * 0.95, b = rr * 1.86;
    let t = '', c = 0;
    if (dir === 'l') { for (let x = x0; x <= x1 + a; x += a, c++) for (let y = y0 - (c % 2 ? b / 2 : 0); y <= y1 + b; y += b) t += A.circle(x, y, rr); }
    else for (let y = y1; y >= y0 - a; y -= a, c++) for (let x = x0 - (c % 2 ? b / 2 : 0); x <= x1 + b; x += b) t += A.circle(x, y, rr);
    return A.clip(clipD, t + `<path d="${clipD}" fill="none" stroke="#fff" stroke-width="${sw || 24}"/>`) + A.open(clipD);
  }
  /* felce: uno stelo ricurvo con le foglioline a coppie, sempre più piccole */
  function felce(x, y, len, rot, bend, k) {
    const pen = V.pen(x, y, 1, rot), m = (u) => (bend || 0) * u * u, ds = [];
    k = k || 5;
    for (let i = 0; i < k; i++) {
      const u = 0.2 + (i / k) * 0.66, q = pen.P(u * len, m(u)), l = len * 0.36 * (1 - u * 0.5), dir = rot + (Math.atan2(2 * (bend || 0) * u, len) * 180) / PI;
      ds.push(V.petal(q[0], q[1], l, Math.max(11, l * 0.28), dir - 58, { a: 0.4 }), V.petal(q[0], q[1], l, Math.max(11, l * 0.28), dir + 58, { a: 0.4 }));
    }
    const tip = pen.P(len * 0.86, m(0.86));
    ds.push(V.petal(tip[0], tip[1], len * 0.24, 12, rot + (Math.atan2(2 * (bend || 0), len) * 180) / PI, { a: 0.4 }));
    ds.push(V.tube([pen.P(0, 0), pen.P(len * 0.3, m(0.3)), pen.P(len * 0.6, m(0.6)), pen.P(len * 0.9, m(0.9))], [10, 8, 6]));
    return V.union(ds, 4.5);
  }
  /* sagoma simmetrica: metà sinistra dall'alto al basso lungo l'asse, poi la sua immagine a destra */
  const sym = (half) => { const P = V.pts(half); return P.concat(P.slice(1, -1).reverse().map((q) => [1000 - q[0], q[1], q[2]])); };

  ADC.addDrawings('realistico', [
    { id: 'realistico-passero', title: 'Passero sul ramo', level: 2, ref: 'Matteo 10,29', text: 'Nemmeno un passero cade a terra senza che il Padre lo sappia: tu vali molto di più.',
      make() {
        let t = '';
        /* cielo */
        t += V.cloud(40, 210, 290, 110, 6, 5) + V.cloud(640, 150, 300, 100, 14, 5);
        /* ramo con rametti, foglie e fiori */
        t += L('312,872 344,872') + L('800,640 846,640');
        t += A.path(V.tube('-30,812 200,796 420,776 640,754 860,724 1030,690', [60, 56, 50, 44, 38, 32]));
        t += V.limb('800,726 850,640 930,560', [26, 20, 14], { end: 'round' }) + V.limb('104,798 78,700 70,600', [28, 20, 14], { end: 'round' });
        t += V.limb('300,806 340,880 420,940', [26, 20, 14], { end: 'round' }) + V.limb('905,726 950,800 968,880', [22, 16, 12], { end: 'round' });
        t += V.limb('650,770 676,810 690,836', [20, 15, 12], { end: 'round' });
        t += thin(L('150,806 250,800') + L('560,770 640,762') + L('930,716 990,704'));
        t += V.leaf(930, 560, 132, 38, -76, { bend: 12 }) + V.leaf(874, 610, 100, 30, -2, { split: true, veins: 0 });
        t += fiore(768, 628, 42, 20);
        t += V.leaf(70, 600, 140, 38, -72, { bend: 14, split: true, veins: 0 }) + V.leaf(88, 690, 100, 30, -32, { veins: 0, rib: false });
        t += V.leaf(420, 940, 96, 30, 26, { bend: 8 }) + V.leaf(346, 886, 108, 32, 122, { split: true, veins: 0 });
        t += fiore(262, 878, 50, 10);
        t += V.leaf(968, 880, 96, 30, 108, { veins: 0, rib: false }) + V.leaf(942, 800, 110, 32, 166, { split: true, veins: 0 });
        t += fiore(702, 884, 60, 30);
        /* coda */
        t += V.feathers('342,574 370,648', '150,748 178,790 216,814 262,820', 4, { a: 0.7, hw: 0.66 });
        /* corpo */
        t += S('716,322 704,286 664,256 612,254 566,276 530,320 480,384 420,452 366,524 340,580 356,632 410,668 480,688 560,690 640,664 700,600 732,510 734,430 722,384');
        /* disegno del capo: calotta, guancia, pettorina */
        t += L('722,328 684,294 632,296 582,312 542,306');
        t += L('724,372 690,398 646,418 608,402 592,362 584,312');
        t += L('692,397 672,440 660,500 680,548 724,550');
        t += thin(L('604,600 618,620 640,620') + L('440,628 456,646 478,644') + L('690,596 676,618 656,624') + L('530,650 546,664 568,662'));
        t += thin(L('520,352 500,384') + L('472,410 452,440') + L('552,330 536,356'));
        /* becco e occhio */
        t += S('712,320! 752,330 788,356! 714,356!') + S('714,356! 788,356! 752,374 718,388!');
        t += A.dot(668, 334, 9);
        /* ala ripiegata: remiganti, terziarie, copritrici grandi e medie, spalla */
        t += V.feathers('600,478 606,520', '322,640 304,676 334,692 392,682 452,664', 5, { a: 0.62, rachis: false });
        t += V.feathers('592,452 600,490', '384,556 352,606 344,652', 3, { a: 0.6, hw: 0.7 });
        t += V.feathers('592,420 612,490', '500,452 478,490 470,530 478,566 500,598 534,622', 6, { rachis: false, hw: 0.64 });
        t += V.feathers('598,412 620,480', '552,424 540,458 540,492 550,524 568,552', 5, { rachis: false, hw: 0.66 });
        t += S('578,394 622,386 652,418 656,464 634,504 600,512 580,472 570,430');
        t += thin(L('596,420 602,438 620,440') + L('606,460 612,478 630,478'));
        /* zampe e dita sul ramo */
        for (const [x, y, by] of [[534, 682, 738], [608, 672, 730]]) {
          t += V.union([V.tube([[x - 8, by], [x + 16, by + 4], [x + 38, by + 20]], [14, 13, 10], { end: 'round', start: 'round' }),
            V.tube([[x - 8, by], [x - 28, by + 6], [x - 40, by + 22]], [14, 13, 10], { end: 'round', start: 'round' })], 5);
          t += A.path(V.tube([[x, y], [x - 6, by - 24], [x - 8, by + 4]], 15, { end: 'round' }));
        }
        return A.svg(t, { sw: 5 });
      } }
    ,{ id: 'realistico-agnello', title: 'Agnello', level: 1, ref: 'Giovanni 1,29', text: 'Giovanni vide Gesù venire verso di lui e disse: «Ecco l’agnello di Dio».',
      make() {
        let t = '';
        /* cielo, sole e colline */
        t += A.circle(150, 160, 76) + V.cloud(520, 200, 340, 120, 21, 5);
        t += S('-20,600! 140,560 330,580 520,612 720,584 880,556 1020,580! 1020,1020! -20,1020!');
        t += S('-20,912! 200,896 470,914 720,902 1020,880! 1020,1020! -20,1020!');
        /* zampe: davanti e dietro, disegnate una volta e riusate per quelle lontane */
        const FL = '676,590 664,640 655,700 657,742 647,800 651,828 653,856! 615,856! 613,828 621,798 621,748 613,680 606,640';
        const HL = '372,622 360,652 342,700 324,742 319,790 327,824 332,856! 294,856! 289,824 293,790 289,762 276,738 284,700 280,650 262,590 256,530';
        t += A.path(V.pen(-50, -8).d(FL + ' 600,560! 690,560!', true)) + zoccolo(565, 603, 846, 24, 1);
        t += A.path(V.pen(58, -8).d(HL + ' 300,520! 400,560!', true)) + zoccolo(352, 390, 846, 24, 1);
        /* coda */
        t += A.path(V.tube('290,470 256,540 248,640', [34, 32, 24], { end: 'round' }));
        /* corpo, collo e testa in un solo contorno */
        t += S('690,330 722,318 756,330 790,366 812,400 822,426 816,446 792,452 760,444 735,430 716,452 700,490 688,540 ' + FL + ' 560,650 480,654 410,644 ' + HL + ' 256,490 268,462 320,440 420,446 520,446 590,436 640,400 668,360');
        t += zoccolo(615, 653, 854, 24, 1) + zoccolo(294, 332, 854, 24, 1);
        /* vello: un contorno a riccioli che copre il tronco e lascia liberi muso e zampe */
        const ds = [V.ell(470, 545, 196, 96), V.ell(640, 520, 56, 96), V.ell(320, 540, 60, 80), V.ell(668, 440, 40, 60)];
        for (const c of [[604, 456], [550, 464], [494, 466], [438, 466], [382, 464], [328, 460], [286, 482], [274, 530], [278, 580], [296, 626], [344, 640], [404, 626], [462, 634], [522, 632], [582, 626], [640, 612],
          [672, 566], [680, 514], [694, 470], [712, 432], [636, 420], [664, 386], [692, 356]]) ds.push(V.circ(c[0], c[1], 34));
        t += V.union(ds, 5);
        t += thin(L('380,500 392,520 414,518') + L('470,490 484,510 506,506') + L('520,566 534,584 556,580') + L('340,566 354,584 376,580') + L('590,510 602,528 624,524') + L('420,580 434,596 456,592') + L('640,450 650,468 670,466'));
        /* orecchie, occhio, muso */
        t += A.path(V.petal(708, 330, 84, 22, -140, { a: 0.5 }));
        t += A.path(V.petal(716, 352, 104, 25, 166, { a: 0.5, bend: 12 }));
        t += A.dot(760, 368, 8);
        t += S('806,412! 824,420 818,434!', 'fill="#111"');
        /* prato: ciuffi e fiori */
        t += ciuffi([[120, 790, 90, 3], [480, 820, 70, 5], [880, 760, 90, 8]]);
        t += margherita(150, 980, 40, 96, 4) + margherita(830, 980, 42, 110, 9);
        return A.svg(t, { sw: 5 });
      } }
    ,{ id: 'realistico-pecora', title: 'Pecora al pascolo', level: 3, ref: 'Salmo 23,2', text: 'Su pascoli erbosi il Signore mi fa riposare, ad acque tranquille mi conduce.',
      make() {
        let t = '';
        /* cielo e colline, con alberi e pecore lontane */
        t += A.circle(860, 110, 62) + V.cloud(190, 150, 300, 100, 31, 5) + V.cloud(540, 210, 240, 80, 17, 5);
        t += S('-20,350! 150,316 340,330 520,352 700,322 860,300 1020,326! 1020,1020! -20,1020!');
        t += albero(96, 338, 0.78, 12) + albero(950, 320, 0.66, 5);
        t += pecorella(300, 352, 0.8, true) + pecorella(530, 366, 0.66, false);
        t += S('-20,560! 200,540 420,566 640,548 840,526 1020,548! 1020,1020! -20,1020!');
        /* zampe lontane */
        const FL = '740,580 730,640 722,700 724,742 712,792 716,822 718,848! 672,848! 670,822 680,792 678,746 672,700 664,640';
        const HL = '342,636 336,676 322,716 304,748 296,792 304,824 308,848! 264,848! 260,824 264,792 258,766 240,742 246,706 240,650 228,590';
        t += A.path(V.pen(-58, -8).d(FL + ' 660,560! 750,560!', true)) + zoccolo(614, 660, 838, 26, 1);
        t += A.path(V.pen(62, -8).d(HL + ' 240,540! 360,560!', true)) + zoccolo(326, 370, 838, 26, 1);
        /* corpo (senza contorno), poi i tratti di testa e zampe; il vello copre le giunzioni */
        t += S('760,318 792,306 826,322 862,366 888,412 896,440 886,462 858,466 824,452 796,430 770,450 750,520 ' + FL + ' 600,660 480,668 380,656 ' + HL + ' 218,520 224,450 280,400 400,392 540,392 650,384 706,356 740,330', 'stroke="none"');
        t += L('690,360 740,330 760,318 792,306 826,322 862,366 888,412 896,440 886,462 858,466 824,452 796,430 770,450 750,520') + L(FL + ' 620,640') + L('400,640 ' + HL);
        t += zoccolo(672, 718, 846, 26, 1) + zoccolo(264, 308, 846, 26, 1);
        t += A.ellipse(204, 520, 28, 52, 10);
        const dentro = (x, y) => inEll(x, y, 450, 535, 240, 138) || inEll(x, y, 694, 520, 70, 150) || inEll(x, y, 268, 540, 64, 150) || inEll(x, y, 726, 402, 30, 56);
        const [ric, segni] = vello(dentro, 200, 380, 780, 690, 9);
        t += ric + A.ellipse(744, 330, 36, 30, -20) + A.ellipse(776, 312, 34, 28, 10) + thin(segni);
        /* orecchie, occhio, muso */
        t += A.path(V.petal(790, 314, 70, 20, -146, { a: 0.5 }));
        t += A.path(V.petal(782, 346, 100, 25, 164, { a: 0.5, bend: 12 }));
        t += A.dot(826, 356, 8) + thin(L('808,340 826,334 844,342'));
        t += S('876,420! 894,428 888,442!', 'fill="#111"');
        /* prato */
        t += S('-20,900! 160,884 420,902 700,890 1020,872! 1020,1020! -20,1020!');
        t += ciuffi([[90, 760, 90, 3], [480, 800, 70, 5], [900, 740, 90, 8], [560, 880, 60, 12], [130, 870, 60, 15]]);
        t += sassi([[790, 800, 36, 20, 4], [420, 866, 30, 16, 9], [960, 852, 30, 16, 2]]);
        t += margherita(250, 990, 40, 96, 4) + margherita(840, 990, 42, 100, 9) + margherita(640, 1000, 36, 80, 7) + margherita(60, 1000, 36, 70, 13);
        return A.svg(t, { sw: 4.5 });
      } }
    ,{ id: 'realistico-asino', title: 'Asino', level: 2, ref: 'Matteo 21,5', text: 'Ecco, il tuo re viene a te, mite, seduto su un’asina e su un puledro.',
      make() {
        let t = '';
        /* cielo, colline, casa del villaggio, palma e muretto */
        t += A.circle(900, 120, 64) + V.cloud(470, 160, 300, 100, 23, 5);
        t += S('-20,430! 200,400 420,430 640,410 820,380 1020,410! 1020,1020! -20,1020!');
        t += A.rect(220, 300, 120, 160) + A.rect(330, 236, 220, 224) + A.path('M370 236A70 60 0 0 1 510 236Z') + A.rect(330, 236, 220, 26);
        t += A.path('M412 460L412 372A30 30 0 0 1 472 372L472 460Z') + A.rect(250, 340, 44, 54) + A.rect(496, 300, 34, 44);
        t += A.rect(-10, 480, 1020, 100) + V.wall(-10, 480, 1010, 580, { rows: 2, w: 120, seed: 4 });
        t += palma(108, 640, 400, 1);
        t += S('-20,912! 220,900 520,916 800,902 1020,884! 1020,1020! -20,1020!');
        /* zampe lontane, orecchio lontano, criniera */
        const FL = '726,610 716,664 712,740 702,792 706,828 710,860! 668,860! 664,828 674,792 672,744 660,700 640,640';
        const HL = '380,600 376,650 350,700 322,738 312,790 318,830 322,860! 282,860! 276,830 284,792 266,738 280,690 276,640 258,560 254,500';
        t += A.path(V.pen(-54, -8).d(FL + ' 650,560! 740,560!', true)) + zoccolo(614, 656, 850, 26, 1);
        t += A.path(V.pen(54, -8).d(HL + ' 290,480! 400,540!', true)) + zoccolo(336, 376, 850, 26, 1);
        t += A.path(V.petal(726, 304, 138, 24, -78, { a: 0.5 }));
        t += S('722,290! 706,268! 700,290 684,286! 680,308 662,304! 660,328 642,326! 642,350 624,350! 624,372 606,374! 608,394 590,398! 600,416! 640,380 680,336');
        /* corpo */
        const body = V.sm('716,298 750,296 790,322 832,372 862,422 882,452 888,478 876,498 854,504 828,486 800,454 778,426 768,410 756,446 744,486 742,524 738,566 ' + FL +
          ' 600,636 540,648 470,652 410,640 ' + HL + ' 260,462 280,428 332,406 420,416 500,424 560,420 604,408 636,380 668,344 700,312', true);
        t += A.path(body);
        t += taglia(body, A.open('M850 372C832 410 824 450 816 500') + L('660,596 600,610 520,618 440,612 370,590'));
        t += zoccolo(668, 710, 858, 26, 1) + zoccolo(282, 322, 858, 26, 1);
        /* coperta a righe */
        const cop = V.sm('388,406! 480,414 572,410! 578,470 584,560! 546,570 510,560 474,570 438,560 402,570 382,558! 382,480', true);
        t += A.path(cop) + taglia(cop, A.open('M426 400L420 590M464 400L460 590M502 400L500 590M540 400L542 590M370 530L600 532'));
        /* coda con il ciuffo */
        t += V.limb('274,444 250,520 246,600', [24, 20, 17]);
        t += A.path(V.petal(250, 584, 150, 20, 108, { a: 0.5, bend: -14, b0: 0.5 })) + A.path(V.petal(244, 584, 170, 20, 92, { a: 0.5, b0: 0.5 })) + A.path(V.petal(240, 584, 150, 20, 76, { a: 0.5, bend: 14, b0: 0.5 }));
        /* orecchio vicino, occhio, narice, bocca */
        t += A.path(V.petal(704, 308, 150, 27, -106, { a: 0.5 })) + thin(L('694,272 671,193'));
        t += A.dot(772, 334, 9) + thin(L('754,320 772,312 790,320'));
        t += A.ellipse(866, 458, 7, 5, -40, 'fill="#111"') + thin(L('878,486 862,490 846,484'));
        /* terra: sassi e ciuffi */
        t += sassi([[130, 800, 40, 22, 3], [470, 880, 34, 18, 7], [860, 800, 44, 24, 5], [940, 950, 36, 18, 9], [300, 960, 40, 20, 11]]);
        t += ciuffi([[560, 760, 70, 4], [80, 930, 70, 6], [760, 960, 70, 8], [930, 720, 70, 10]]);
        return A.svg(t, { sw: 5 });
      } }
    ,{ id: 'realistico-carpa', title: 'Pesce del lago', level: 3, ref: 'Luca 5,6', text: 'Gettarono le reti e presero una quantità enorme di pesci, tanto che le reti quasi si rompevano.',
      make() {
        let t = '';
        /* raggi di una pinna: da un punto verso il bordo */
        const raggi = (d, ox, oy, ends) => taglia(d, ends.map((e) => A.open(`M${ox} ${oy}L${e[0]} ${e[1]}`)).join(''));
        /* fondo del lago: sabbia, sassi, piante */
        t += thin(L('-10,90 120,70 260,92 400,72 540,92') + L('620,60 760,82 900,60 1010,78') + L('180,150 300,134 420,152'), 3.2);
        t += S('-20,800! 150,780 340,800 540,820 760,792 900,776 1020,790! 1020,1020! -20,1020!');
        t += S('-20,900! 200,884 460,906 700,890 1020,872! 1020,1020! -20,1020!');
        for (const [x, y, len, hw, rot, bend] of [[-4, 836, 520, 30, -86, 24], [38, 832, 300, 28, -88, 16], [150, 838, 190, 26, -68, -20], [100, 840, 150, 24, -98, 10],
          [966, 812, 420, 26, -90, -20], [1004, 816, 330, 26, -92, 10], [906, 824, 230, 24, -110, -24]]) {
          t += A.path(V.petal(x, y, len, hw, rot, { a: 0.5, bend, b0: 0.5 }));
        }
        t += sassi([[260, 846, 46, 26, 3], [360, 870, 34, 20, 5], [470, 852, 40, 24, 8], [600, 850, 46, 22, 11], [720, 846, 36, 22, 14], [800, 866, 30, 18, 17], [60, 880, 40, 22, 19], [960, 864, 40, 22, 23],
          [180, 950, 50, 26, 2], [420, 960, 44, 22, 6], [660, 956, 52, 26, 9], [880, 950, 44, 24, 13]]);
        /* pesciolini lontani */
        for (const [x, y, s, f] of [[300, 250, 1, false], [520, 170, 0.8, false]]) {
          const k = V.pen(x, y, s, 0, f);
          t += k.shape('-60,0! -100,-30 -92,0 -100,30') + k.shape('-66,0 -30,-26 20,-30 60,-12 74,2 56,16 20,26 -30,22') + k.dot(48, -4, 4 / s) + thin(k.line('24,-22 14,0 22,18'));
        }
        /* bolle */
        t += A.circle(884, 410, 18) + A.circle(906, 340, 14) + A.circle(876, 276, 20) + A.circle(902, 212, 13);
        /* pinne dietro il corpo */
        const coda = V.sm('280,452 200,416 104,366! 148,438 176,500 148,562 104,634! 200,586 280,548', true);
        t += A.path(coda) + taglia(coda, A.open('M290 468L126 400M290 484L152 442M290 500L172 500M290 516L152 558M290 532L126 600'));
        const dors = V.sm('664,384! 634,286 596,292 540,312 480,336 424,364 396,420!', true);
        t += A.path(dors) + raggi(dors, 560, 520, [[606, 250], [566, 250], [526, 260], [488, 280], [452, 300], [420, 330]]);
        const anale = V.sm('410,580! 396,668 346,650 322,560!', true);
        t += A.path(anale) + raggi(anale, 380, 520, [[384, 700], [352, 700]]);
        const ventr = V.sm('584,612! 566,700 510,688 512,616!', true);
        t += A.path(ventr) + raggi(ventr, 556, 540, [[552, 740], [526, 740]]);
        /* corpo e squame */
        const body = V.sm('866,512 850,486 800,440 720,392 620,366 500,372 380,410 268,458 268,544 380,596 500,628 620,630 720,604 800,566 846,540', true);
        t += A.path(body);
        const dorso = V.sm('712,396 620,366 500,372 380,410 268,458 268,544 380,596 500,628 620,630 722,602 698,500', true);
        t += V.scales(dorso, 268, 360, 730, 640, 27, { dir: 'l' });
        t += A.open(body);
        /* testa: opercolo, occhio, bocca, barbiglio */
        t += L('742,420 722,470 728,530 752,580');
        t += A.circle(796, 470, 28) + A.dot(798, 470, 12);
        t += A.path(V.petal(840, 532, 46, 7, 104, { a: 0.4, b0: 0.6, bend: -8 }));
        t += thin(L('862,516 846,522 832,518') + L('836,462 846,470') + L('770,520 780,548 800,560'));
        /* pinna pettorale, sopra le squame */
        t += S('716,548! 664,560 604,598 596,628 650,622 704,592!') + thin(L('694,572 640,598') + L('690,586 650,606'));
        return A.svg(t, { sw: 4.5 });
      } }
    ,{ id: 'realistico-gufo', title: 'Gufo', level: 3, ref: 'Salmo 102,7', text: 'Anche il gufo, che veglia nella notte, è una creatura di Dio.',
      make() {
        let t = '';
        /* notte: luna e stelle */
        t += A.circle(800, 190, 130) + A.circle(840, 150, 26) + A.circle(770, 240, 20);
        for (const [x, y, r] of [[120, 110, 30], [260, 220, 24], [80, 330, 24], [930, 420, 26], [180, 470, 22], [900, 560, 22], [620, 70, 24]]) t += A.star(x, y, r, r * 0.42, 4, 0);
        /* coda, ramo e foglie di quercia */
        t += V.feathers('450,770 550,770', '420,930 460,952 500,960 540,952 580,930', 5, { a: 0.7, hw: 0.66 });
        t += A.path(V.tube('-30,838 200,822 500,812 800,826 1030,806', [58, 54, 50, 46, 40]));
        t += V.limb('170,800 130,720 120,640', [26, 20, 14], { end: 'round' }) + V.limb('840,800 880,730 900,650', [26, 20, 14], { end: 'round' }) + V.limb('250,844 280,900 270,960', [22, 18, 14], { end: 'round' }) + V.limb('760,846 740,900 760,960', [22, 18, 14], { end: 'round' });
        t += V.quercia(120, 640, 150, -100) + V.quercia(132, 716, 130, -170) + V.quercia(150, 750, 120, -40);
        t += V.quercia(900, 650, 150, -80) + V.quercia(884, 726, 130, -8) + V.quercia(868, 760, 120, -150);
        t += V.quercia(270, 958, 120, 150) + V.quercia(276, 900, 110, 10) + V.quercia(760, 958, 120, 30) + V.quercia(744, 900, 110, 170);
        t += thin(L('40,838 150,832') + L('560,820 680,822') + L('900,820 980,812'));
        /* corpo con le piume del petto */
        const body = V.sm('500,400 640,450 692,560 684,690 624,782 500,812 376,782 316,690 308,560 360,450', true);
        t += A.path(body) + V.scales(body, 300, 480, 700, 830, 30, { dir: 'd' });
        /* ali ripiegate */
        const ala = (m) => {
          const f = (r, q, k, o) => V.feathers(m(r), m(q), k, o);
          return f('296,610 372,630', '286,760 306,812 336,842 362,832 380,800', 5, { a: 0.66, hw: 0.7, rachis: false }) +
            f('286,520 372,540', '268,650 292,696 328,708 364,690', 4, { a: 0.62, hw: 0.72, rachis: false }) +
            f('292,452 372,470', '268,548 296,582 332,588 366,566', 4, { a: 0.62, hw: 0.72, rachis: false }) +
            S(m('346,420 300,446 280,496 300,520 340,524 372,504 380,456'));
        };
        t += ala(V.pts) + ala(mir);
        /* zampe: tre dita e artigli su ogni lato */
        for (const x of [440, 560]) for (const dx of [-32, 0, 32]) {
          t += A.path(V.tube([[x + dx * 0.8, 786], [x + dx, 812], [x + dx * 1.05, 832]], [25, 25, 21], { end: 'round' }));
          t += A.path(V.petal(x + dx * 1.05, 838, 30, 7, 90 - dx * 0.3, { a: 0.3, b0: 0.9, bend: -dx * 0.2 }), 'fill="#111"');
        }
        /* ciuffi delle orecchie: tre penne a punta per lato */
        for (const g of [1, -1]) for (const [da, len, hw] of [[-134, 96, 15], [-104, 108, 15], [-119, 132, 18]]) {
          t += A.path(V.petal(500 - g * 126, 200, len, hw, g > 0 ? da : -180 - da, { a: 0.4, b0: 0.7 }));
        }
        /* testa larga, dischi facciali, occhi, becco */
        t += S('500,170 590,176 660,214 694,290 690,370 650,440 580,476 500,486 420,476 350,440 310,370 306,290 340,214 410,176');
        for (const m of [V.pts, mir]) {
          const c = m('416,338')[0];
          let dash = '';
          for (let i = 0; i < 10; i++) {
            const a = ((18 + i * 36) * PI) / 180;
            if (Math.sin(a) < -0.5) continue;
            dash += A.open(`M${n(c[0] + Math.cos(a) * 52)} ${n(338 + Math.sin(a) * 52)}L${n(c[0] + Math.cos(a) * 66)} ${n(338 + Math.sin(a) * 66)}`);
          }
          t += S(m('500,306 468,264 418,240 366,250 332,294 326,352 350,408 402,434 456,422 490,384 500,344')) + thin(dash);
          t += thin(L(m('372,312 394,292 420,286 446,294 462,312')));
          t += A.circle(c[0], 338, 38) + A.dot(c[0], 338, 19);
        }
        t += S('500,322! 521,358 513,404 500,426! 487,404 479,358');
        t += thin(L('466,200 478,222 500,228') + L('534,200 522,222 500,228') + L('428,208 440,224 458,222') + L('572,208 560,224 542,222'));
        return A.svg(t, { sw: 4.5 });
      } }
    ,{ id: 'realistico-leone', title: 'Leone', level: 3, ref: 'Apocalisse 5,5', text: 'Non piangere: ha vinto il leone della tribù di Giuda.',
      make() {
        let t = '';
        /* savana lontana: sole, orizzonte, acacia */
        t += A.circle(900, 100, 60);
        t += S('-20,330! 120,318 300,326 500,330 700,322 880,314 1020,326! 1020,1020! -20,1020!');
        t += A.path(V.tube('80,326 84,270 92,216', [22, 16, 12])) + A.path(V.blob(92, 196, 86, 32, 8, 10, 0.12));
        /* criniera: giri di ciocche a punta che si coprono come tegole, da fuori verso dentro;
           la stessa "piega" (verso il basso) vale per tutti i giri, così le ciocche combaciano */
        const r = A.rng(41), K = 26, step = (2 * PI) / K, TW = 0.24;
        const M = (th, rho) => {
          const tw = th + TW * (rho - 1) * Math.sin(th), sn = Math.sin(tw), c = Math.cos(tw);
          return [500 + sn * (205 + (rho - 1) * 200), 470 - c * (c > 0 ? 284 + (rho - 1) * 112 : 310 + (rho - 1) * 300) + 60 * (rho - 1) * (rho - 1) * sn * sn];
        };
        [[2.36, 1.9], [2.12, 1.68], [1.88, 1.44], [1.62, 1.2], [1.36, 0.9]].forEach(([T, Vv], j) => {
          const P = [];
          for (let i = 0; i < K; i++) {
            const th = -PI + (i + (j % 2 ? 0.5 : 0)) * step, tip = T * r.range(0.985, 1.02), mid = Vv + (tip - Vv) * 0.5;
            P.push([...M(th - step / 2, Vv), 1], [...M(th - step * 0.33, mid), 0], [...M(th, tip), 1], [...M(th + step * 0.33, mid), 0]);
          }
          t += A.path(V.sm(P, true));
        });
        /* orecchie */
        for (const m of [V.pts, mir]) t += S(m('276,258 284,204 322,176 366,186 390,222 384,266 330,284')) + S(m('304,246 310,216 330,202 354,210 362,234 340,252'));
        /* muso: fronte larga, guance, muso squadrato */
        const face = V.sm(sym('500,186 440,190 384,208 344,250 316,312 300,380 296,450 310,516 334,572 352,624 366,684 398,738 448,772 500,780'), true);
        t += A.path(face);
        let cut = L('456,378 478,366 500,362 522,366 544,378');
        for (const m of [V.pts, mir]) {
          cut += L(m('456,376 452,440 446,500 440,566')) + L(m('352,390 322,372 290,364')) + L(m('426,410 440,430 452,446'));
          cut += L(m('500,660 476,684 438,692 402,676 384,646 380,610 396,582 436,566'));
          cut += L(m('404,678 410,716 430,760'));
        }
        t += taglia(face, cut + A.open('M500 620L500 662'));
        /* ciuffi di pelo che rompono il bordo delle guance */
        for (const g of [1, -1]) for (const [x, y, len, rot, bend] of [[320, 340, 58, 150, -12], [312, 440, 60, 138, -14], [330, 540, 60, 124, -14], [360, 650, 58, 112, -12]]) {
          t += ciuffo(g > 0 ? x : 1000 - x, y, len, 22, g > 0 ? rot : 180 - rot, g > 0 ? bend : -bend);
        }
        for (const m of [V.pts, mir]) {
          t += S(m('426,410! 408,392 384,384 352,390! 372,410 400,418'));
          const c = m('390,400')[0];
          t += A.dot(c[0], c[1], 9);
          t += S(m('456,580 470,574 478,586 468,596 456,592'), 'fill="#111"');
          for (const d of ['412,612', '432,626', '412,640', '434,654', '452,606']) { const q = m(d)[0]; t += A.dot(q[0], q[1], 3.6); }
          t += thin(L(m('384,606 352,596')) + L(m('380,630 348,632')) + L(m('388,654 358,668')) + L(m('352,366 380,352 414,354 438,364')) + L(m('452,236 458,270')) + L(m('372,452 398,462 428,456')));
        }
        t += S('434,564! 468,556 500,562 532,556 566,564! 560,590 536,612 500,624 464,612 440,590');
        for (const m of [V.pts, mir]) t += S(m('456,580 470,574 478,586 468,596 456,592'), 'fill="#111"');
        t += thin(L('486,290 500,314 514,290') + L('500,226 500,258'));
        return A.svg(t, { sw: 4.5 });
      } }
    ,{ id: 'realistico-aquila', title: 'Aquila', level: 3, ref: 'Isaia 40,31', text: 'Quanti sperano nel Signore riacquistano forza, mettono ali come aquile.',
      make() {
        let t = '';
        /* cielo: sole e nuvole */
        t += A.circle(130, 120, 62) + V.cloud(520, 120, 280, 90, 6, 4.5) + V.cloud(700, 620, 260, 80, 19, 4.5) + V.cloud(60, 640, 220, 70, 3, 4.5);
        /* montagne con la neve, colline e abeti */
        t += S('-20,760! 70,700 150,640! 220,700 300,680 390,610! 470,690 540,670 630,596! 720,690 800,660 890,620! 960,690 1020,670! 1020,1020! -20,1020!');
        t += S('150,640! 172,668 160,684 142,676 126,690 112,672!') + S('390,610! 416,646 400,660 384,650 364,664 352,646!') + S('630,596! 660,636 642,650 626,640 604,656 592,636!') + S('890,620! 916,652 900,664 884,656 866,668 858,650!');
        t += S('-20,850! 120,810 280,832 440,800 620,826 780,790 900,812 1020,796! 1020,1020! -20,1020!');
        for (const [x, y, s] of [[70, 866, 1], [196, 906, 1.2], [336, 872, 0.9], [540, 886, 1.1], [700, 858, 0.9], [860, 886, 1.2], [962, 856, 0.9]]) {
          t += A.rect(x - 8 * s, y - 24 * s, 16 * s, 34 * s);
          const half = [[0, -160, 1], [14, -128, 0], [27, -100, 1], [11, -104, 1], [26, -82, 0], [39, -60, 1], [17, -64, 1], [36, -40, 0], [52, -18, 1], [26, -24, 0], [0, -18, 0]];
          const P = half.concat(half.slice(1, -1).reverse().map((q) => [-q[0], q[1], q[2]]));
          t += S(P.map((q) => [x + q[0] * s, y + q[1] * s, q[2]]));
        }
        t += S('-20,940! 200,920 460,944 720,926 1020,904! 1020,1020! -20,1020!');
        /* aquila: si disegna in coordinate proprie, poi si inclina */
        const ala = (flip) => {
          const k = V.pen(500, 420, 0.88, -9, flip), f = (a, b, c, o) => V.feathers(k.map(a), k.map(b), c, o);
          const root = '300,-66 215,-50 150,-26 60,8', tip = '500,-175 528,-105 526,-35 505,30 468,85 420,125 372,150 330,165 280,172 230,176 180,178 130,176 85,168';
          return f('215,-44 150,-24 60,8', '330,165 280,172 230,176 180,178 130,176 85,168', 9, { a: 0.62, rev: true }) +
            f('304,-66 220,-48', '500,-175 528,-105 526,-35 505,30 468,85 420,125 372,150', 7, { a: 0.55, hw: 0.4, min: 16 }) +
            f(root, tip, 12, { f1: 0.44, rachis: false, hw: 0.66 }) + f(root, tip, 9, { f1: 0.24, rachis: false, hw: 0.7 }) +
            k.shape('14,-52 80,-80 150,-94 215,-100 272,-98 316,-86 322,-66 300,-50 215,-30 150,-6 70,26 14,34') +
            A.thin(k.line('90,-52 104,-36 126,-38') + k.line('170,-70 184,-54 206,-56') + k.line('250,-78 262,-64 284,-66'), 3);
        };
        const k = V.pen(500, 420, 0.88, -9), f = (a, b, c, o) => V.feathers(k.map(a), k.map(b), c, o);
        t += f('-36,98 36,98', '-126,220 -78,252 -26,266 26,266 78,252 126,220', 8, { a: 0.72, hw: 0.62 });
        t += ala(true) + ala(false);
        const body = k.d('-44,-104 44,-104 70,-60 76,0 66,60 44,108 0,122 -44,108 -66,60 -76,0 -70,-60', true);
        const bb = k.map('-84,-116 84,-116 84,134 -84,134');
        t += A.path(body) + V.scales(body, Math.min(...bb.map((q) => q[0])), Math.min(...bb.map((q) => q[1])), Math.max(...bb.map((q) => q[0])), Math.max(...bb.map((q) => q[1])), 24, { dir: 'd' });
        /* collare di penne, testa di profilo, becco a uncino */
        t += f('-38,-116 38,-116', '-58,-64 -20,-48 20,-48 58,-64', 4, { a: 0.5, hw: 0.56, tip: 'point', rachis: false });
        t += k.shape('-40,-116 -36,-158 -8,-184 30,-182 54,-158 52,-128 32,-106 -10,-98');
        t += k.shape('48,-168! 82,-162 100,-140 94,-112! 80,-130 54,-134!') + k.shape('54,-134! 80,-130 74,-114 56,-118!');
        t += k.dot(30, -154, 7) + A.thin(k.line('8,-168 28,-170 48,-162'), 3);
        return A.svg(t, { sw: 4.5 });
      } }
    ,{ id: 'realistico-gallo', title: 'Gallo', level: 3, ref: 'Matteo 26,75', text: 'Il gallo cantò, e Pietro si ricordò delle parole di Gesù.',
      make() {
        let t = '';
        /* alba: sole che sorge dietro le colline, steccato */
        t += A.circle(860, 500, 96);
        for (let i = 0; i < 7; i++) { const a = ((-170 + i * 26.6) * PI) / 180; t += A.path(V.petal(860 + Math.cos(a) * 118, 500 + Math.sin(a) * 118, 70, 13, (a * 180) / PI, { a: 0.4, b0: 0.7 })); }
        t += V.cloud(40, 170, 260, 90, 12, 4.5) + V.cloud(420, 110, 220, 70, 5, 4.5);
        t += S('-20,540! 140,500 320,520 500,548 700,510 860,490 1020,520! 1020,1020! -20,1020!');
        for (const x of [40, 230, 880]) t += S([[x - 20, 700, 1], [x - 20, 440, 1], [x, 410, 1], [x + 20, 440, 1], [x + 20, 700, 1]]);
        t += A.rect(-10, 480, 1020, 34) + A.rect(-10, 590, 1020, 34);
        for (const x of [40, 230, 880]) t += S([[x - 20, 700, 1], [x - 20, 440, 1], [x, 410, 1], [x + 20, 440, 1], [x + 20, 700, 1]]) + A.dot(x, 497, 4) + A.dot(x, 607, 4);
        t += S('-20,700! 200,688 480,704 760,692 1020,676! 1020,1020! -20,1020!');
        /* zampa lontana */
        const zampa = (x, y) => {
          const fy = 846;
          let z = V.union([V.tube([[x - 6, fy], [x + 40, fy + 4], [x + 88, fy + 14]], [22, 19, 7], { end: 'point', start: 'round' }),
            V.tube([[x - 6, fy], [x + 24, fy + 20], [x + 50, fy + 44]], [22, 19, 7], { end: 'point', start: 'round' }),
            V.tube([[x - 2, fy], [x - 32, fy + 8], [x - 58, fy + 16]], [20, 17, 7], { end: 'point', start: 'round' })], 4.5);
          z += A.path(V.petal(x - 10, fy - 56, 44, 9, 200, { a: 0.3, b0: 0.8 }));
          z += A.path(V.tube([[x - 2, y], [x - 6, y + (fy - y) * 0.5], [x - 2, fy + 4]], 26, { end: 'round' }));
          return z;
        };
        t += zampa(486, 690);
        /* falciformi della coda: strette alla base, larghe a metà, a punta */
        for (const c of ['398,440 350,296 292,170 218,110 146,120 94,180 64,270', '381,462 318,328 250,222 176,174 116,204 84,284 74,384',
          '364,485 296,364 220,276 156,256 114,296 104,376 114,456', '347,507 284,408 208,346 156,346 134,396 144,466 164,526',
          '330,530 286,464 236,436 194,454 184,504 200,554']) t += A.path(V.tube(c, [12, 20, 28, 28, 20, 8], { end: 'point' }));
        /* corpo e piume del petto */
        const body = V.sm('742,236 728,214 700,200 668,214 650,250 620,330 560,420 460,456 372,466 332,500 322,560 350,622 430,682 520,702 600,692 700,622 760,522 776,430 760,350 748,300 744,268', true);
        t += A.path(body) + squame(body, 628, 404, 800, 700, 27, 'd');
        /* coscia e zampa vicina */
        t += zampa(580, 730);
        t += V.limb('556,640 576,700 582,752', [116, 74, 36]);
        /* piume della sella che ricadono, ala */
        t += pennaAperta(420, 474, 140, 26, 110, { bend: 12 }) + pennaAperta(452, 470, 136, 26, 98, { bend: 10 }) + pennaAperta(484, 464, 120, 24, 88, { bend: 8 });
        t += V.feathers('604,486 624,548', '404,566 396,596 436,618 506,618 566,602', 5, { a: 0.62 });
        t += V.feathers('606,464 634,526', '502,502 482,534 502,566 544,582 594,582', 5, { rachis: false, hw: 0.66 });
        t += S('594,440 636,454 654,508 636,552 608,534 590,484');
        /* mantellina del collo: due file di piume a punta */
        t += V.feathers('690,272 706,280 724,288 740,298', '500,458 556,492 616,508 670,506 716,486 748,452', 7, { a: 0.6, hw: 0.6, tip: 'point', rachis: false });
        t += V.feathers('684,268 704,278 724,288 740,298', '584,400 620,430 664,440 706,430 740,404', 6, { a: 0.6, hw: 0.62, tip: 'point', rachis: false });
        /* testa: cresta, faccia, bargiglio, orecchione, becco aperto */
        t += S('746,238! 756,204 772,190! 754,172 764,138! 738,146 736,104! 714,132 700,98! 690,134 666,118! 672,156 650,170! 666,194 670,216!');
        t += S('742,236 728,214 700,200 666,212 644,246 648,296 690,322 738,312 752,284 746,258');
        t += S('742,268 760,284 768,326 754,362 734,356 726,314 730,282');
        t += A.ellipse(690, 272, 14, 20, 10);
        t += S('738,232! 780,236 808,254! 780,256 742,254!') + S('742,258! 794,272! 770,282 744,278!');
        t += A.dot(718, 232, 7);
        /* aia: sassi, chicchi, erba */
        t += sassi([[120, 780, 40, 22, 3], [300, 900, 36, 20, 7], [820, 800, 40, 22, 5], [900, 940, 44, 22, 9], [440, 950, 36, 18, 11], [700, 930, 30, 16, 13]]);
        t += ciuffi([[200, 826, 70, 4], [80, 946, 70, 6], [760, 890, 60, 8], [930, 810, 70, 10], [580, 984, 56, 14]]);
        for (const [x, y] of [[660, 820], [700, 848], [730, 812], [400, 820], [360, 850], [250, 960], [520, 900]]) t += A.dot(x, y, 4);
        return A.svg(t, { sw: 4.5 });
      } }
    ,{ id: 'realistico-cavallo', title: 'Cavallo', level: 2, ref: 'Giobbe 39,19', text: 'Sei tu che dai al cavallo la sua forza e gli rivesti il collo di criniera?',
      make() {
        let t = '';
        /* cielo, colline, alberi, steccato */
        t += A.circle(120, 120, 60) + V.cloud(330, 150, 280, 90, 9, 5) + V.cloud(700, 110, 240, 80, 22, 5);
        t += S('-20,470! 160,430 360,452 560,470 760,436 900,420 1020,440! 1020,1020! -20,1020!');
        t += albero(96, 452, 0.8, 21) + albero(946, 432, 0.66, 8);
        t += S('-20,560! 220,540 480,560 740,546 1020,560! 1020,1020! -20,1020!');
        for (const x of [60, 196, 930]) t += A.rect(x - 15, 500, 30, 150);
        t += A.rect(-10, 530, 1020, 26) + A.rect(-10, 596, 1020, 26);
        for (const x of [60, 196, 930]) t += A.rect(x - 15, 500, 30, 150);
        /* zampe lontane, orecchio lontano */
        const FL = '734,580 722,620 712,680 708,730 702,752 698,800 704,836 712,856 718,866! 676,866! 666,838 672,800 674,750 670,724 662,670 656,620';
        const HL = '396,580 390,620 364,680 336,730 326,760 320,800 328,838 338,858 344,866! 300,866! 290,838 296,800 292,768 276,736 288,700 290,650 270,590 262,540';
        t += A.path(V.pen(-58, -8).d(FL + ' 650,560! 750,560!', true)) + zoccolo(618, 660, 856, 28, 1);
        t += A.path(V.pen(60, -8).d(HL + ' 300,500! 420,540!', true)) + zoccolo(360, 404, 856, 28, 1);
        t += A.path(V.petal(758, 216, 64, 15, -76, { a: 0.5 }));
        /* corpo: testa a cuneo con la guancia tonda, collo robusto */
        const body = V.sm('748,214 776,216 802,246 826,296 846,346 858,384 866,408 858,428 840,436 824,426 806,400 790,370 768,348 744,338 730,322 732,372 730,430 736,490 744,540 ' + FL +
          ' 600,612 520,616 440,602 ' + HL + ' 268,480 286,430 310,402 370,392 460,414 540,412 606,396 634,352 664,300 698,252 728,222', true);
        t += A.path(body);
        t += taglia(body, L('650,792 730,796') + L('270,786 350,790'));
        t += zoccolo(676, 718, 864, 28, 1) + zoccolo(300, 344, 864, 28, 1);
        /* coda */
        const coda = V.sm('296,424 268,432 240,480 216,560 204,660 210,760 232,830 262,790 280,700 288,600 298,520 306,468', true);
        t += A.path(coda) + taglia(coda, L('286,430 250,520 232,640 232,840') + L('300,450 272,560 256,680 250,840'));
        /* criniera: ciocche che ricadono dal collo; ciuffo sulla fronte; orecchio */
        [[608, 394, 80], [622, 372, 84], [638, 348, 88], [654, 322, 90], [672, 296, 90], [690, 270, 86], [708, 246, 80], [726, 228, 70]].forEach(([x, y, len], i) => {
          t += A.path(V.petal(x, y - 6, len, 19, 104 + (i % 2 ? 8 : -4), { a: 0.34, bend: i % 2 ? 10 : -8, p1: 1.4 }));
        });
        t += A.path(V.petal(752, 210, 60, 15, 62, { a: 0.4, bend: 8 }));
        t += A.path(V.petal(740, 220, 68, 16, -100, { a: 0.5 }));
        /* stella sulla fronte, occhio, narice, bocca, guancia */
        t += S('790,250! 804,266 798,290! 784,272');
        t += A.dot(786, 240, 8) + thin(L('770,228 786,222 802,230') + L('858,422 846,424 834,418') + L('770,280 758,308 768,336'));
        t += A.ellipse(852, 398, 7, 5, -50, 'fill="#111"');
        /* prato */
        t += S('-20,920! 240,906 520,924 800,908 1020,892! 1020,1020! -20,1020!');
        t += ciuffi([[120, 780, 80, 3], [520, 800, 70, 5], [900, 770, 80, 8], [440, 990, 56, 12]]);
        t += sassi([[820, 880, 36, 18, 4], [200, 880, 30, 16, 9]]);
        t += margherita(110, 990, 40, 90, 4) + margherita(600, 1000, 40, 84, 9) + margherita(900, 996, 36, 80, 7);
        return A.svg(t, { sw: 5 });
      } }
    ,{ id: 'realistico-cervo', title: 'Cervo alla sorgente', level: 3, ref: 'Salmo 42,2', text: 'Come la cerva anela ai corsi d’acqua, così l’anima mia anela a te, o Dio.',
      make() {
        let t = '';
        /* bosco: cielo fra gli alberi, tronchi e chiome */
        t += V.cloud(250, 150, 240, 80, 14, 4.5) + V.cloud(560, 230, 200, 70, 4, 4.5);
        t += S('-20,470! 180,440 400,456 620,440 820,452 1020,436! 1020,1020! -20,1020!');
        t += A.path(V.tube('110,620 120,400 104,180 116,-20', [86, 70, 60, 54])) + A.path(V.tube('938,600 930,380 944,160 934,-20', [70, 58, 50, 46])) + A.path(V.tube('470,520 476,300 468,-20', [50, 42, 38]));
        t += thin(L('96,560 100,480') + L('130,420 126,340') + L('104,280 108,200') + L('944,520 940,440') + L('924,330 928,250') + L('474,400 476,330'));
        const rr = A.rng(31);
        for (const [x, y, r1] of [[30, 60, 80], [190, 40, 86], [330, 70, 78], [470, 30, 84], [610, 64, 80], [750, 36, 86], [880, 70, 78], [990, 30, 70], [260, 150, 60], [690, 150, 62]]) t += A.path(V.blob(x, y, r1, r1 * 0.8, rr.int(1, 99), 9, 0.1));
        t += V.limb('150,330 220,300 300,296', [22, 16, 12], { end: 'round' });
        t += V.quercia(300, 296, 120, -10) + V.quercia(250, 296, 100, -70) + V.quercia(236, 304, 100, 50) + V.quercia(190, 312, 90, -110) + V.quercia(186, 322, 90, 80);
        for (const [x, y, r1] of [[120, 170, 56], [400, 160, 54], [840, 160, 56]]) t += A.path(V.blob(x, y, r1, r1 * 0.8, rr.int(1, 99), 9, 0.1));
        /* rocce e sorgente a destra */
        t += S('872,640 906,640 918,760 926,850 934,900 846,900 856,850 864,760');
        t += thin(L('886,720 890,790 884,860') + L('904,760 908,820'));
        t += A.path(V.blob(900, 630, 96, 66, 5, 8, 0.12)) + A.path(V.blob(968, 770, 62, 84, 3, 8, 0.12)) + A.path(V.blob(806, 776, 64, 66, 9, 8, 0.12));
        /* terra e pozza d'acqua */
        t += S('-20,850! 200,838 420,852 640,842 800,856 1020,846! 1020,1020! -20,1020!');
        t += S('420,1020! 470,940 560,900 700,888 840,884 960,900 1020,920! 1020,1020!');
        for (const [x, y, w] of [[620, 950, 70], [800, 936, 60], [900, 980, 56], [700, 1000, 60], [960, 940, 40], [540, 1000, 50]]) t += A.path(V.ell(x, y, w, 14));
        /* zampe lontane, palchi e orecchio lontano */
        const FL = '730,570 720,620 712,676 706,730 700,790 704,822 708,838! 678,838! 676,822 682,790 682,738 674,690 668,640';
        const HL = '404,606 400,640 378,690 350,730 342,770 338,800 344,824 348,838! 318,838! 314,822 320,794 316,766 300,734 312,700 312,650 296,600 290,580';
        t += A.path(V.pen(-52, -6).d(FL + ' 660,560! 740,560!', true)) + zoccolo(626, 656, 830, 22, 1);
        t += A.path(V.pen(54, -6).d(HL + ' 320,540! 430,570!', true)) + zoccolo(372, 402, 830, 22, 1);
        const palco = (dx, dy, rami) => V.union(['716,322 700,236 672,164 664,92', '712,286 748,250 778,228', '700,230 734,198 758,160', '680,168 708,136 724,96', '668,122 644,86 632,52'].slice(0, rami).map((c, i) =>
          V.tube(V.pts(c).map((q) => [q[0] + dx, q[1] + dy, 0]), i ? [14, 12, 5] : [18, 16, 14, 6], { end: 'point' })), 4.5);
        t += palco(46, -8, 3) + A.path(V.petal(720, 302, 76, 18, -100, { a: 0.5 })) + palco(0, 0, 5);
        /* corpo: collo robusto, testa portata alta */
        const body = V.sm('704,306 732,306 778,340 822,374 838,392 828,410 810,410 774,394 748,382 744,440 738,500 730,540 ' + FL +
          ' 600,640 520,640 450,626 ' + HL + ' 296,530 310,480 340,456 392,446 480,460 560,462 628,452 650,404 676,350 694,316', true);
        t += A.path(body);
        t += taglia(body, L('336,450 334,520 316,590 300,640') + L('676,610 590,618 510,618 440,604 396,596'));
        t += zoccolo(678, 708, 836, 22, 1) + zoccolo(318, 348, 836, 22, 1);
        t += thin(L('690,372 682,412 668,446') + L('716,400 710,440 700,474') + L('560,500 574,516 596,514') + L('460,500 474,516 496,514'));
        /* coda, orecchio, occhio, naso */
        t += A.path(V.petal(316, 474, 64, 18, 112, { a: 0.5, b0: 0.5 }));
        t += A.path(V.petal(700, 312, 86, 20, -146, { a: 0.5 }));
        t += A.dot(750, 332, 7) + S('824,372 840,382 838,396 826,390', 'fill="#111"') + thin(L('826,404 814,402 804,396'));
        /* sottobosco: felci, sassi, ciuffi, funghi */
        t += felce(70, 852, 230, -74, 40, 4) + felce(36, 856, 170, -112, -30, 4) + felce(226, 848, 170, -60, 30, 4) + felce(196, 850, 120, -118, -20, 3) + felce(560, 852, 150, -106, -20, 4) + felce(590, 852, 110, -62, 16, 3);
        t += sassi([[160, 906, 44, 22, 3], [330, 934, 36, 18, 7], [60, 960, 40, 20, 11], [250, 984, 34, 16, 13], [520, 916, 30, 16, 17], [300, 884, 26, 14, 19], [470, 976, 28, 14, 23], [600, 880, 26, 13, 29], [740, 868, 24, 12, 31]]);
        t += fiore(34, 910, 30, 10);
        t += ciuffi([[420, 910, 60, 4], [200, 1004, 50, 6]]);
        for (const [x, y, s2] of [[380, 990, 1], [120, 1010, 0.8], [560, 960, 0.7]]) t += A.rect(x - 9 * s2, y - 40 * s2, 18 * s2, 44 * s2, 6) + A.path(`M${n(x - 40 * s2)} ${n(y - 38 * s2)}A${n(40 * s2)} ${n(34 * s2)} 0 0 1 ${n(x + 40 * s2)} ${n(y - 38 * s2)}Z`);
        return A.svg(t, { sw: 4.5 });
      } }
  ]);
})();

/* ================= Natura ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero, PI = Math.PI;

  /* ---------- attrezzi di questa parte ---------- */
  const off = (pts, dx, dy) => V.pts(pts).map((p) => [p[0] + dx, p[1] + dy, p[2]]);
  const pol = (cx, cy, r, deg) => [cx + Math.cos((deg * PI) / 180) * r, cy + Math.sin((deg * PI) / 180) * r];
  const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  /* linee interne che arrivano esattamente al bordo: si ritagliano nella sagoma e si ripassa il contorno */
  const inside = (d, body, extra) => A.path(d, extra) + A.clip(d, body) + A.open(d);
  /* fiore a raggiera visto dall'alto: k petali attorno a un disco */
  function daisy(cx, cy, r0, r1, k, o) {
    o = o || {};
    const rb = r0 * 0.7, rm = (r0 + r1) / 2, hw = ((2 * PI * rm) / k) * (o.hw || 0.56), b0 = Math.min(1, Math.max(0.42, (((2 * PI * rb) / k) * 0.62) / hw));
    let t = '';
    for (let i = 0; i < k; i++) {
      const a = (o.rot || 0) + (i / k) * 360, p = pol(cx, cy, rb, a);
      t += A.path(V.petal(p[0], p[1], r1 - rb, hw, a, { tip: o.tip || 'round', a: o.a || 0.62, b0, p1: o.p1 }));
    }
    t += A.circle(cx, cy, r0);
    if (o.inner !== false) t += A.circle(cx, cy, r0 * 0.5);
    return t;
  }
  /* ciuffo d'erba: fili larghi che partono da (x,y); va disegnato prima del terreno che ne copre la base */
  function ciuffo(x, y, h, seed, k) {
    const r = A.rng(seed || 2), list = [];
    k = k || 4;
    for (let i = 0; i < k; i++) { const f = k === 1 ? 0.5 : i / (k - 1); list.push({ f, a: -90 + (f - 0.5) * 62 + r.range(-5, 5), L: h * r.range(0.72, 1) * (1 - Math.abs(f - 0.5) * 0.5) }); }
    list.sort((u, v) => Math.abs(v.f - 0.5) - Math.abs(u.f - 0.5));
    let t = '';
    for (const q of list) t += A.path(V.petal(x + (q.f - 0.5) * h * 0.3, y + 14, q.L + 14, Math.max(9.5, h * 0.11), q.a, { a: 0.4, b0: 0.7, bend: (q.f - 0.5) * h * 0.22 }));
    return t;
  }
  /* colline lontane: fascia che esce dal foglio in basso */
  const hill = (pts) => V.shape(pts + ' 1020,1020! -20,1020!');

  /* ---------- farfalla (macaone) ---------- */
  const FW = {
    out: '0,-10! 60,-72 140,-136 230,-186 276,-204 320,-216 392,-220 412,-190 414,-140 402,-85 380,-30 346,22 306,62! 240,60 150,52 70,40 0,22!',
    cell: '0,0! 80,-52 160,-102 226,-128! 240,-96 230,-60! 190,-42 150,-24 110,-10 70,2',
    lines: ['80,-52 70,2', '160,-102 150,-24', '226,-128 320,-166 412,-190', '240,-96 328,-114 414,-140', '230,-60 318,-70 402,-85',
      '190,-42 286,-34 380,-30', '150,-24 250,-4 346,22', '110,-10 176,22 240,60', '320,-216 338,-150 328,-92 306,-36 276,14 240,60'],
    spots: [[378, -155, 16, 11, -16], [372, -107, 18, 12, -12], [360, -56, 18, 12, -4], [328, -6, 18, 13, 10], [297, 35, 13, 12, 0]]
  };
  const HW = {
    out: '0,-30! 90,-36 180,-26 254,-2 304,32! 307,58 322,84! 317,112 326,140! 312,166 312,194! 294,216 288,244! 276,262 274,282! 290,318 300,348 298,372 284,378 270,360 262,332 252,308! 232,304 212,312! 194,300 172,292! 124,246 84,160 44,66 0,8!',
    cell: '0,-30! 90,-34 150,-20! 160,24! 150,74! 100,62 50,36 0,8!',
    lines: ['160,24 244,48 322,84', '150,74 234,128 312,194', '100,62 186,170 274,282', '254,-2 256,50 258,100 250,150 234,194 208,232 172,252 124,246'],
    spots: [[281, 42, 11, 11, 0], [290, 124, 13, 27, 4], [266, 226, 11, 20, 25], [196, 274, 14, 14, 0]]
  };
  function wing(p, W, dx, dy) {
    let t = p.shape(off(W.out, dx, dy)) + p.shape(off(W.cell, dx, dy));
    for (const l of W.lines) t += p.line(off(l, dx, dy));
    for (const s of W.spots) t += p.ellipse(s[0] + dx, s[1] + dy, s[2], s[3], s[4]);
    return t;
  }
  function butterfly(cx, cy, s, rot) {
    let t = '';
    for (const f of [false, true]) t += wing(V.pen(cx, cy, s, rot, f), HW, 12, 26);
    for (const f of [false, true]) t += wing(V.pen(cx, cy, s, rot, f), FW, 14, -22);
    const p = V.pen(cx, cy, s, rot);
    const abd = V.tube(p.map('0,26 0,120 0,256'), [40 * s, 44 * s, 36 * s, 24 * s, 11 * s], { end: 'round' });
    let seg = '';
    for (const y of [78, 116, 152, 186, 218]) seg += p.line([[-34, y - 5], [0, y + 3], [34, y - 5]]);
    t += inside(abd, seg);
    t += p.line('-7,-84 -28,-150 -70,-214') + p.line('7,-84 28,-150 70,-214');
    t += p.ellipse(-74, -220, 6.5, 14, -34, 'fill="#111"') + p.ellipse(74, -220, 6.5, 14, 34, 'fill="#111"');
    t += p.ellipse(0, 0, 26, 55) + p.circle(0, -68, 21) + p.dot(-15, -75, 7) + p.dot(15, -75, 7);
    t += A.thin(p.line('-9,-30 -11,0 -8,30') + p.line('9,-30 11,0 8,30'), 2.8);
    return t;
  }

  /* ---------- ape ---------- */
  function bee(cx, cy, s, rot) {
    const p = V.pen(cx, cy, s, rot);
    let t = '';
    const sub = (x, y, r) => { const q = p.P(x, y); return V.pen(q[0], q[1], s, rot + r); };
    const tube = (pts, w, o) => A.path(V.tube(p.map(pts), w.map((x) => x * s), o || { start: 'round', end: 'round' }));
    /* zampe */
    t += tube('72,200 62,178 50,158', [10, 12, 13]) + tube('50,160 58,128 62,100', [14, 15, 16]) + tube('62,104 48,76 35,50', [17, 20, 21]);
    t += tube('30,224 14,204 2,182', [10, 12, 13]) + tube('2,184 -12,152 -22,122', [14, 16, 17]) + tube('-22,126 -10,94 0,62', [18, 21, 22]);
    t += tube('-36,242 -56,220 -72,196', [11, 13, 14]) + tube('-72,200 -86,156 -92,112', [20, 28, 22]) + tube('-92,118 -64,84 -40,54', [20, 23, 24]);
    /* addome a segmenti, un po' piegato in giù */
    const abd = p.d('-50,-30 -108,-46 -176,-44 -244,-18 -290,22 -308,58! -274,80 -214,90 -146,80 -86,54 -50,22', true);
    let seg = '';
    for (const x of [-96, -142, -188, -230, -264]) seg += p.line([[x + 22, -100], [x - 8, 14], [x + 4, 116]]);
    t += inside(abd, seg);
    /* ali: prima la piccola, poi la grande */
    const hw = sub(-26, -50, 205), hwD = hw.d('0,0! 44,-20 112,-36 176,-30 205,0 192,20 128,28 60,22 18,10', true);
    t += A.path(hwD);
    const fw = sub(-14, -52, 226), fwD = fw.d('0,0! 50,-36 140,-62 232,-66 312,-46 346,-8 336,32 272,54 180,56 100,42 40,18', true);
    t += inside(fwD, fw.line('-10,4 100,-8 200,-12 300,-30 356,-42') + fw.line('200,-12 280,14 350,32') + fw.line('100,-8 96,-76') + fw.line('205,-12 214,-84') + fw.line('150,-10 158,74') + fw.line('292,17 300,80'));
    /* torace peloso */
    t += p.shape('-66,-22 -44,-58 -4,-70 40,-60 68,-28 72,10 56,46 20,66 -22,66 -56,44 -72,8');
    t += A.thin(p.line('-40,-34 -30,-22 -34,-8') + p.line('-8,-46 2,-34 -2,-20') + p.line('28,-38 38,-26 34,-12') + p.line('-46,8 -36,20 -40,34') + p.line('-12,-2 -2,10 -6,24') + p.line('24,2 34,14 30,28') + p.line('-22,34 -12,44 -16,56') + p.line('12,36 22,46 18,58') + p.line('50,-6 58,6 54,20'), 3);
    /* testa, occhio, antenne */
    t += p.shape('60,-30 100,-36 128,-10 131,30 114,62 88,70 66,48 56,10');
    t += p.ellipse(103, 6, 15, 30, -14);
    t += A.open(p.d('120,-22 140,-64 186,-52 214,-18', false), 'stroke-width="' + n(7 * s) + '"');
    t += A.open(p.d('108,-30 118,-76 160,-82 196,-60', false), 'stroke-width="' + n(7 * s) + '"');
    return t;
  }
  /* fiore visto di tre quarti: petali tutt'intorno a un disco a cupola */
  function fiore3(cx, cy, R, k, o) {
    o = o || {};
    const rx = R * 0.44, ry = R * 0.17, dm = o.dome || 1.45, list = [];
    for (let i = 0; i < k; i++) {
      const a = ((o.rot || 0) + (i / k) * 360) * PI / 180, sn = Math.sin(a), cs = Math.cos(a);
      const root = [cx + rx * 0.72 * cs, cy + ry * 0.72 * sn], tip = [cx + R * cs, cy + R * 0.4 * sn + (sn > 0 ? R * 0.2 * sn : 0)];
      list.push({ sn, root, tip });
    }
    list.sort((u, v) => u.sn - v.sn);
    let t = '';
    for (const q of list) {
      const len = Math.hypot(q.tip[0] - q.root[0], q.tip[1] - q.root[1]), rot = (Math.atan2(q.tip[1] - q.root[1], q.tip[0] - q.root[0]) * 180) / PI;
      t += A.path(V.petal(q.root[0], q.root[1], len, R * (o.hw || 0.105), rot, { tip: 'round', a: 0.6, b0: 0.6 }));
    }
    const dome = V.sm([[cx - rx, cy], [cx - rx * 0.8, cy - ry * dm * 0.66], [cx, cy - ry * dm], [cx + rx * 0.8, cy - ry * dm * 0.66], [cx + rx, cy], [cx + rx * 0.7, cy + ry * 0.74], [cx, cy + ry], [cx - rx * 0.7, cy + ry * 0.74]], true);
    t += A.path(dome);
    if (o.inner !== false) t += A.path(V.sm([[cx - rx * 0.56, cy - ry * 0.3], [cx - rx * 0.4, cy - ry * 0.86], [cx, cy - ry * 1.1], [cx + rx * 0.4, cy - ry * 0.86], [cx + rx * 0.56, cy - ry * 0.3], [cx + rx * 0.36, cy + ry * 0.2], [cx, cy + ry * 0.36], [cx - rx * 0.36, cy + ry * 0.2]], true));
    return t;
  }


  /* ---------- tartaruga ---------- */
  function tartaruga() {
    let t = '';
    const scale = (poly, k) => { const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]); return poly.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]); };
    const leg = (pts, w, r, seed) => { const d = V.tube(pts, w, { end: 'flat' }); const b = V.pts(pts); const xs = b.map((q) => q[0]), ys = b.map((q) => q[1]); return A.path(d) + V.scales(d, Math.min(...xs) - 70, Math.min(...ys) - 20, Math.max(...xs) + 70, Math.max(...ys) + 20, r, { dir: 'd' }); };
    const claws = (x0, x1, y, k, h, hw) => { let c = ''; for (let i = 0; i < k; i++) { const x = x0 + ((x1 - x0) * i) / (k - 1); c += V.shape([[x - hw, y - 12, 1], [x - hw + 1, y + h * 0.5], [x, y + h, 1], [x + hw - 1, y + h * 0.5], [x + hw, y - 12, 1]]); } return c; };
    /* zampa anteriore lontana, coda, zampe vicine, piastrone */
    t += claws(825, 861, 800, 3, 30, 12.5) + leg('806,630 852,716 842,800', [70, 64, 62], 23);
    t += A.path(V.tube('164,628 130,664 112,702', [38, 24, 7], { end: 'point' }));
    t += V.shape('320,660 470,674 626,658 640,700 470,718 316,706');
    t += claws(225, 281, 810, 3, 32, 14.5) + leg('270,640 238,732 252,812', [104, 90, 86], 25);
    t += claws(661, 715, 810, 3, 32, 14) + leg('670,636 702,728 688,812', [96, 86, 80], 25);
    /* collo e testa */
    t += A.path(V.tube('716,600 800,562 862,512', [96, 76, 64]));
    t += A.thin(V.line('776,548 790,574 786,598') + V.line('806,530 822,554 820,580') + V.line('834,512 850,534 850,556'), 3);
    t += V.shape('834,470 868,446 912,442 946,464 958,494 948,518 914,534 870,538 840,522 828,496');
    t += V.line('957,502 930,504 900,496') + A.dot(912, 476, 9) + A.dot(946, 480, 2.6);
    t += A.thin(V.line('852,474 870,462 890,466') + V.line('846,500 862,512 880,512'), 3);
    /* guscio: scudi marginali, costali e vertebrali */
    const Ts = '200,430 300,330 430,286 552,292 662,344 738,434';
    const shell = V.sm(V.pts('150,628! 158,540 ' + Ts + ' 768,520 772,598! 640,658 470,678 300,668'), true);
    const Tu = V.spread(Ts, 41), Mu = V.spread('154,585 300,592 470,598 640,586 771,562', 21), Ru = V.spread('150,628 300,668 470,678 640,658 772,598', 21), F = [465, 600];
    const Tp = (u) => Tu[Math.round(u * 40)], P = (u, f) => lerp(Tp(u), F, f), Mp = (u) => Mu[Math.round(u * 20)];
    const fd = (u) => (u < 0.15 || u > 0.85 ? 0.36 : 0.4), fu = 0.26;
    let g = V.line(Mu.map((q) => [q[0], q[1]]));
    for (let i = 1; i < 20; i += 2) g += V.line([Mu[i], lerp(Mu[i], Ru[i], 1.3)]);
    const zig = [[Tp(0)[0], Tp(0)[1], 1]];
    for (let i = 1; i <= 9; i++) { const u = i / 10, q = i % 2 ? P(u, fd(u)) : P(u, fu); zig.push([q[0], q[1], 1]); }
    zig.push([Tp(1)[0], Tp(1)[1], 1]);
    g += V.line(zig);
    for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) g += V.line([P(u, fd(u)), Mp(u)]);
    for (const u of [0.2, 0.4, 0.6, 0.8]) g += V.line([P(u, fu), lerp(P(u, fu), Tp(u), 1.3)]);
    for (let j = 0; j < 4; j++) {
      const u0 = 0.1 + 0.2 * j, u1 = u0 + 0.2, poly = [Mp(u0), P(u0, fd(u0)), P(u0 + 0.1, fu), P(u1, fd(u1)), Mp(u1), Mp(u0 + 0.1)].map((q) => [q[0], q[1]]);
      g += V.shape(scale(poly, 0.56), null, 0.5) + V.shape(scale(poly, 0.22), null, 0.6);
    }
    for (let j = 1; j < 4; j++) {
      const ua = 0.2 * j, poly = [Tp(ua), Tp(ua + 0.1), Tp(ua + 0.2), P(ua + 0.2, fu), P(ua + 0.1, 0.4), P(ua, fu)].map((q) => [q[0], q[1]]);
      g += V.shape(scale(poly, 0.5), null, 0.5);
    }
    t += inside(shell, g);
    return t;
  }

  /* ---------- rosa ---------- */
  /* foglietta seghettata, divisa in due dalla nervatura */
  function leaflet(x, y, len, hw, rot, k) {
    const pen = V.pen(x, y, 1, rot), up = [], dn = [];
    k = k || 6;
    const w = (t) => hw * Math.pow(Math.sin(PI * Math.pow(t, 0.82)), 0.72);
    for (let i = 0; i <= k * 2; i++) {
      const tooth = i % 2 === 1, t = 0.07 + (i / (k * 2)) * 0.86 + (tooth ? 0.025 : 0), ww = w(t) * (tooth ? 1.04 : 0.86);
      up.push([t * len, -ww, tooth ? 1 : 0]); dn.push([t * len, ww, tooth ? 1 : 0]);
    }
    let v = '';
    for (const t0 of [0.26, 0.48, 0.68]) for (const s of [-1, 1]) if (w(t0 + 0.13) > 30) v += pen.line([[t0 * len, 0], [(t0 + 0.12) * len, s * w(t0 + 0.12) * 0.56]]);
    return A.path(pen.d([[0, 0, 1]].concat(up, [[len, 0, 1]], dn.reverse()), true)) + pen.line([[0, 0], [len, 0]]) + A.thin(v, 2.8);
  }
  /* foglia composta: picciolo in (x,y), direzione rot, n = 5 oppure 3 fogliette */
  function roseLeaf(x, y, len, rot, n5) {
    const pen = V.pen(x, y, 1, rot), L = len * 0.46;
    let t = pen.line([[0, 0], [len * 0.56, 0]]);
    const side = (px, k) => { let u = ''; for (const s of [-1, 1]) { const a = pen.P(px, s * 6), b = pen.P(px + 5, s * 15); u += V.line([a, b]) + leaflet(b[0], b[1], L * k, L * k * 0.33, rot + s * 62); } return u; };
    if (n5) t += side(len * 0.16, 0.78);
    t += side(len * 0.38, 0.9);
    const e = pen.P(len * 0.56, 0);
    return t + leaflet(e[0], e[1], L * 1.05, L * 0.36, rot);
  }
  /* corolla: giri di petali che si avvolgono attorno al centro (dal più esterno al più interno) */
  function rosa(cx, cy, R, o) {
    o = o || {};
    const r = A.rng(o.seed || 4), sq = o.sq || 0.88, tilt = ((o.tilt || 0) * PI) / 180;
    const pt = (a, rr) => { const x = Math.cos(a) * rr, y = Math.sin(a) * rr * sq; return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
    const rings = o.rings || [[6, 1, 96], [6, 0.64, 96], [5, 0.41, 104], [4, 0.27, 124], [3, 0.175, 170]];
    let t = '', off = r.range(0, 60);
    rings.forEach((g, gi) => {
      const [k, f, span] = g;
      off += 360 / k / 2 + r.range(-8, 8);
      for (let i = 0; i < k; i++) {
        const a0 = ((off + (i * 360) / k - span / 2) * PI) / 180, da = (span * PI) / 180, RR = R * f * r.range(0.96, 1.04);
        const e = (u, q) => pt(a0 + da * u, RR * q);
        const c = pt(a0 + da / 2, RR * 0.1);
        /* ogni petalo parte basso (sotto il bordo del petalo prima) e sale verso la fine: così i bordi non si sfiorano */
        t += V.shape([[c[0], c[1], 1], e(0, 0.78), e(0.15, 0.86), e(0.35, 0.92), e(0.55, 0.99), e(0.75, 1.04), e(0.9, 1.02), e(1, 0.9)]);
      }
    });
    const c1 = pt(off * 0.05, R * 0.05);
    t += A.path(V.blob(c1[0], c1[1], R * 0.09, R * 0.078, (o.seed || 4) + 3, 7, 0.08));
    return t;
  }
  /* bocciolo: (x,y) = base, rot = direzione della punta */
  function bocciolo(x, y, s, rot) {
    const p = V.pen(x, y, s, rot + 90);
    let t = p.shape('-34,-30 -44,-84 -30,-134 0,-172! 30,-134 44,-84 34,-30 0,-16');
    t += p.line('0,-172 -14,-120 8,-70 -4,-18');
    t += p.shape('-34,-10! -56,-50 -66,-96 -90,-132! -50,-116 -22,-88 -12,-46 -2,-8!');
    t += p.shape('34,-10! 56,-50 64,-98 86,-138! 48,-118 22,-90 12,-46 2,-8!');
    t += p.shape('-30,-14 -36,10 -18,34 18,34 36,10 30,-14 0,-4');
    return t;
  }


  /* ---------- girasole ---------- */
  function girasole(cx, cy, s) {
    let t = '';
    const ring = (k, r0, r1, hw, rot) => { let u = ''; for (let i = 0; i < k; i++) { const a = rot + (i / k) * 360, p = pol(cx, cy, r0 * s, a); u += A.path(V.petal(p[0], p[1], (r1 - r0) * s, hw * s, a, { a: 0.45, b0: 0.6 })); } return u; };
    t += ring(18, 118, 345, 40, 10) + ring(18, 118, 320, 27, 0);
    /* disco: giri di semi, con i divisori inclinati una volta di qua e una di là */
    const rr = [132, 100, 68, 38, 16], kk = [24, 18, 11, 5];
    t += A.circle(cx, cy, rr[0] * s);
    for (let j = 0; j < 4; j++) {
      const tw = (360 / kk[j]) * 0.45 * (j % 2 ? -1 : 1);
      for (let i = 0; i < kk[j]; i++) { const a = (i / kk[j]) * 360 + j * 7, p = pol(cx, cy, rr[j] * s, a), q = pol(cx, cy, rr[j + 1] * s, a + tw); t += A.open(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`); }
      t += A.circle(cx, cy, rr[j + 1] * s, 'fill="none"');
    }
    return t;
  }
  /* foglia a cuore con le nervature che la dividono in zone */
  function foglione(x, y, s, rot) {
    const p = V.pen(x, y, s, rot);
    const d = p.d('0,0! -14,-34 10,-70 60,-88 120,-78 180,-48 228,-16 250,0! 228,16 180,48 120,78 60,88 10,70 -14,34', true);
    return inside(d, p.line('0,0 260,0') + p.line('20,0 44,-52 66,-100') + p.line('72,0 100,-46 126,-90') + p.line('126,0 158,-30 190,-56') + p.line('20,0 44,52 66,100') + p.line('72,0 100,46 126,90') + p.line('126,0 158,30 190,56'));
  }

  /* ---------- mandorlo ---------- */
  function fiore5(cx, cy, r, rot) {
    let t = '', st = '';
    for (let i = 0; i < 5; i++) {
      const a = rot + i * 72, p = V.pen(cx, cy, r, a);
      t += p.shape('0.06,-0.1! 0.3,-0.3 0.6,-0.4 0.86,-0.3 0.97,-0.1 0.9,0 0.97,0.1 0.86,0.3 0.6,0.4 0.3,0.3 0.06,0.1!');
    }
    for (let i = 0; i < 5; i++) for (const [da, L] of [[-24, 0.5], [3, 0.56]]) {
      const a = rot + i * 72 + da, p = pol(cx, cy, r * 0.31, a), q = pol(cx, cy, r * L, a);
      st += A.open(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`);
      t += A.dot(q[0], q[1], Math.max(3, r * 0.055));
    }
    return t + A.thin(st, 2.8) + A.circle(cx, cy, Math.max(11.5, r * 0.2));
  }
  /* fiore visto di lato: tre petali che escono dal calice; (x,y) = attacco, rot = direzione */
  function fioreLato(x, y, s, rot) {
    const p = V.pen(x, y, s, rot + 90), q = (px, py) => p.P(px, py);
    let t = '';
    for (const [bx, a, L, w] of [[-8, -136, 70, 27], [8, -44, 70, 27], [0, -90, 76, 30]]) { const b = q(bx, -30); t += A.path(V.petal(b[0], b[1], L * s, w * s, rot + 90 + a, { tip: 'round', a: 0.62, b0: 0.45 })); }
    return t + p.shape('-12,6 -19,-22 -12,-44 0,-37 12,-44 19,-22 12,6');
  }
  function gemma(x, y, s, rot) {
    const p = V.pen(x, y, s, rot + 90);
    return p.shape('0,-60 -13,-46 -17,-28 -10,-10 10,-10 17,-28 13,-46') + p.shape('-11,6 -17,-16 0,-26 17,-16 11,6');
  }


  /* ---------- alberi ---------- */
  /* massa di fogliame: contorno a sbuffi irregolari (attributo d) */
  function clump(cx, cy, rx, ry, seed, k) {
    const r = A.rng(seed || 2), P = [];
    k = k || 8;
    for (let i = 0; i < k; i++) { const a = (i / k) * 2 * PI + r.range(-0.14, 0.14), q = 1 + r.range(-0.09, 0.09); P.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]); }
    let d = `M${n(P[0][0])} ${n(P[0][1])}`;
    for (let i = 1; i <= k; i++) { const a = P[i % k], b = P[i - 1], rr = Math.hypot(a[0] - b[0], a[1] - b[1]) * r.range(0.56, 0.68); d += `A${n(rr)} ${n(rr)} 0 0 1 ${n(a[0])} ${n(a[1])}`; }
    return d + 'Z';
  }
  const chioma = (list, k) => list.map((c, i) => A.path(clump(c[0], c[1], c[2], c[3], 11 + i * 7, k))).join('');
  /* segni sottili dentro il fogliame */
  const ricci = (list) => A.thin(list.map(([x, y]) => V.line([[x - 22, y + 4], [x - 8, y - 12], [x + 8, y - 6]]) + V.line([[x + 14, y + 12], [x + 28, y - 2], [x + 42, y + 6]])).join(''), 3);
  /* fronda di palma: nervatura lungo pts, margine a denti */
  function fronda(pts, W) {
    const sp = V.sample(pts, false, 27), N = sp.length - 1, up = [], dn = [];
    for (let i = 1; i < N; i++) {
      const [x, y, a, u] = sp[i], tooth = i % 2 === 1, w = W * Math.pow(Math.sin(PI * Math.pow(u, 1.6)), 0.7) * (tooth ? 1 : 0.68), nx = Math.sin(a), ny = -Math.cos(a), f = tooth ? 9 : 0;
      up.push([x + nx * w + Math.cos(a) * f, y + ny * w + Math.sin(a) * f, tooth ? 1 : 0]);
      dn.push([x - nx * w + Math.cos(a) * f, y - ny * w + Math.sin(a) * f, tooth ? 1 : 0]);
    }
    return A.path(V.sm([[sp[0][0], sp[0][1], 1]].concat(up, [[sp[N][0], sp[N][1], 1]], dn.reverse()), true)) + A.thin(V.line(sp.slice(2, N - 1).map((q) => [q[0], q[1]])), 3);
  }

  /* ---------- pigna ---------- */
  function pigna(x, y, L, W, rot, rows) {
    const p = V.pen(x, y, 1, rot), R = rows || 12, dh = 0.95 / R;
    const wAt = (h) => W * Math.pow(Math.sin(PI * (Math.pow(h, 0.75) * 0.94 + 0.04)), 0.75);
    let t = '', um = '';
    for (let j = 0; j < R; j++) {
      const h = 0.96 - (j + 0.5) * dh, w = wAt(h), k = Math.max(1, Math.round((2 * w) / (W * 0.4))) + (j % 2), sw = ((2 * w) / Math.max(1, k - (j % 2))) * 1.08, sh = L * dh * 2.1;
      for (let i = 0; i < k; i++) {
        const sx = (i - (k - 1) / 2) * sw * 0.93, q = V.pen(...p.P(sx, -h * L), 1, rot + (sx / W) * 30);
        t += q.shape([[-0.5 * sw, 0.5 * sh, 1], [-0.55 * sw, 0], [-0.36 * sw, -0.34 * sh], [0, -0.5 * sh, 1], [0.36 * sw, -0.34 * sh], [0.55 * sw, 0], [0.5 * sw, 0.5 * sh, 1]]);
        t += A.thin(q.line([[-0.2 * sw, -0.2 * sh], [0, -0.29 * sh], [0.2 * sw, -0.2 * sh]]), 2.8);
      }
    }
    t += p.shape([[-wAt(0.06) * 1.02, -L * 0.07], [-wAt(0.06) * 0.8, L * 0.03], [-W * 0.2, L * 0.075], [W * 0.2, L * 0.075], [wAt(0.06) * 0.8, L * 0.03], [wAt(0.06) * 1.02, -L * 0.07], [0, -L * 0.035]]);
    t += A.path(V.tube(p.map([[0, L * 0.06], [W * 0.05, L * 0.13]]), [W * 0.2, W * 0.16]));
    return t;
  }
  /* rametto di pino: aghi a pettine sui due lati */
  function rametto(pts, len, o) {
    o = o || {};
    const sp = V.sample(pts, false, o.step || 40);
    let t = '';
    for (let i = 1; i < sp.length; i++) {
      const [x, y, a] = sp[i], deg = (a * 180) / PI, L = len * (0.8 + 0.2 * Math.sin(i * 1.7));
      for (const g of [-1, 1]) t += A.path(V.petal(x, y, L, 8.6, deg + g * (o.ang || 58), { a: 0.5, b0: 0.6, p1: 0.75 }));
    }
    const e = sp[sp.length - 1];
    t += A.path(V.petal(e[0], e[1], len * 0.9, 8.6, (e[2] * 180) / PI, { a: 0.5, b0: 0.6, p1: 0.75 }));
    return t + A.path(V.tube(pts, o.w || [18, 12], { end: 'round' }));
  }


  /* ---------- nido ---------- */
  function nido() {
    const rim = (x) => 520 + 92 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 500) / 300, 2)));
    const bnd = (j) => (x) => 612 + 44 * j - (112 - 10 * j) * Math.pow((x - 500) / 350, 2);
    let t = '';
    /* rametti che sporgono */
    for (const [a, b, w] of [[[236, 548], [120, 470], 20], [[262, 690], [150, 760], 18], [[770, 540], [884, 458], 20], [[740, 690], [856, 750], 18], [[300, 470], [210, 400], 17], [[700, 470], [800, 404], 17]])
      t += A.path(V.tube([a, b], [w, 10]));
    /* parete intrecciata */
    const wall = V.sm([[200, 520, 1], [224, 640], [324, 742], [500, 792], [676, 742], [776, 640], [800, 520, 1]], true);
    let w = '';
    const curve = (f) => { const P = []; for (let x = 160; x <= 840; x += 40) P.push([x, f(x)]); return V.line(P); };
    for (let j = 1; j <= 3; j++) w += curve(bnd(j));
    [[350, 500, 650], [420, 580], [350, 500, 650], [430, 570]].forEach((xs, j) => {
      const top = j === 0 ? rim : bnd(j), bot = j === 3 ? () => 820 : bnd(j + 1), g = j % 2 ? -14 : 14;
      for (const x of xs) w += V.line([[x - g, top(x - g)], [x + g, bot(x + g)]]);
    });
    t += inside(wall, w);
    /* orlo, conca, uova */
    let back = '';
    for (const x of [262, 340, 404, 616, 690, 750]) back += V.line([[x, 380], [x + 14, 500]]);
    t += inside(V.ell(500, 520, 300, 92), back) + A.ellipse(500, 526, 246, 64);
    t += A.ellipse(470, 500, 43, 56, 8) + A.ellipse(572, 500, 43, 56, 26) + A.ellipse(400, 520, 41, 54, -22) + A.ellipse(640, 514, 40, 52, -34) + A.ellipse(526, 534, 42, 55, 80);
    for (const [x, y] of [[458, 476], [482, 468], [572, 478], [590, 470], [388, 506], [404, 532], [636, 500], [652, 524], [506, 530], [540, 540]]) t += A.dot(x, y, 2.6);
    /* orlo davanti */
    const front = V.sm([[236, 563.7, 1], [300, 588.6], [400, 606.7], [500, 612], [600, 606.7], [700, 588.6], [764, 563.7, 1], [738, 542.2, 1], [700, 563.3], [600, 584.5], [500, 590], [400, 584.5], [300, 563.3], [262, 542.2, 1]], true);
    let fr = '';
    for (const x of [320, 410, 500, 590, 680]) fr += V.line([[x - 8, rim(x) + 8], [x + 10, rim(x) - 60]]);
    return t + inside(front, fr);
  }

  ADC.addDrawings('realistico', [
    { id: 'realistico-farfalla', title: 'Farfalla macaone', level: 3,
      make() {
        let t = '';
        /* fiori e foglie visti dall'alto, ai bordi */
        t += V.leaf(450, 182, 150, 40, 238, { split: true, bend: 10, veins: 3 }) + V.leaf(562, 178, 150, 40, -56, { split: true, bend: -10, veins: 3 });
        t += V.leaf(504, 218, 180, 44, -92, { split: true });
        t += daisy(140, 122, 36, 98, 11, { rot: 10 }) + daisy(852, 102, 30, 78, 10, { rot: 24 });
        t += daisy(102, 902, 30, 78, 10, { rot: 4 }) + daisy(906, 912, 26, 66, 9, { rot: 18 });
        t += daisy(500, 876, 38, 102, 11, { rot: 12 });
        t += butterfly(500, 470, 1, -4);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-ape', title: 'Ape sul fiore', level: 2, ref: 'Proverbi 16,24', text: 'Le parole gentili sono come un favo di miele: dolci per l’anima.',
      make() {
        let t = '';
        t += V.cloud(640, 190, 300, 110, 6, 5) + V.cloud(28, 610, 190, 70, 3, 5);
        t += hill('-20,640! 160,612 360,628 560,600 780,612 1020,590!');
        /* fiore lontano */
        t += A.path(V.tube('880,1010 870,800 838,650', [22, 20, 16]));
        t += V.leaf(864, 862, 150, 34, -150, { bend: -14 }) + V.leaf(880, 800, 130, 30, -20, { bend: 12 });
        t += fiore3(836, 590, 150, 13, { rot: 6.9 });
        /* bocciolo a sinistra */
        t += A.path(V.tube('60,1010 84,860 112,750', [20, 18, 15]));
        t += V.leaf(88, 896, 150, 34, -30, { bend: 14 });
        t += V.shape('112,752 84,722 78,676 96,636 122,612 146,640 152,684 140,728') + V.line('122,612 106,680 112,750');
        /* fiore grande */
        t += A.path(V.tube('430,1010 428,930 424,820', [34, 32, 30]));
        t += fiore3(424, 740, 372, 17, { rot: 5.3, inner: false, dome: 2.2 });
        t += bee(486, 428, 1.2, 10);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-tartaruga', title: 'Tartaruga', level: 3,
      make() {
        let t = '';
        t += V.cloud(60, 170, 300, 110, 5, 5) + V.cloud(640, 130, 260, 90, 9, 5);
        t += V.cloud(700, 420, 250, 84, 14, 4.5);
        t += V.shape('-20,560! 150,520 330,548 480,500 600,580 700,700! -20,700!');
        t += V.union([V.circ(84, 610, 62), V.circ(150, 580, 52), V.circ(40, 650, 56), V.circ(196, 636, 50), V.circ(120, 656, 56)], 4.5);
        t += hill('-20,690! 200,676 480,690 760,672 1020,684!');
        t += ciuffo(84, 826, 96, 3, 5) + ciuffo(930, 824, 90, 7, 5) + ciuffo(500, 826, 70, 5, 4) + ciuffo(404, 692, 56, 12, 3);
        t += hill('-20,826! 180,816 420,822 700,814 1020,822!');
        t += A.path(V.blob(110, 918, 74, 40, 4)) + A.path(V.blob(452, 930, 64, 34, 6)) + A.path(V.blob(866, 924, 78, 40, 8)) + A.path(V.blob(300, 962, 40, 22, 9, 8)) + A.path(V.blob(660, 958, 44, 24, 12, 8)) + A.path(V.blob(586, 908, 30, 18, 14, 8));
        t += tartaruga();
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-rosa', title: 'Rosa', level: 3, ref: 'Isaia 35,1', text: 'Il deserto fiorirà e sarà in festa come un giardino di rose.',
      make() {
        let t = '';
        /* un secondo getto, con il suo bocciolo */
        for (const [x, y, g] of [[100, 860, -1], [106, 740, 1]]) t += V.shape([[x, y - 12, 1], [x + g * 28, y - 2], [x + g * 36, y + 14, 1], [x + g * 16, y + 9], [x, y + 14, 1]]);
        t += A.path(V.tube('96,990 104,800 110,640', [17, 16, 14]));
        t += hill('-20,950! 200,946 420,950 700,936 1020,944!');
        /* petali caduti */
        t += A.path(V.blob(190, 980, 40, 13, 5, 7, 0.14)) + A.path(V.blob(280, 984, 34, 12, 8, 7, 0.14)) + A.path(V.blob(360, 977, 42, 14, 9, 7, 0.14)) + A.path(V.blob(700, 980, 44, 14, 3, 7, 0.14)) + A.path(V.blob(860, 976, 40, 14, 6, 7, 0.14)) + A.path(V.blob(600, 982, 34, 12, 7, 7, 0.14));
        /* foglie composte */
        t += roseLeaf(480, 760, 320, 170, true) + roseLeaf(512, 860, 250, 6, true) + roseLeaf(600, 524, 190, 20, true);
        /* spine e fusti */
        for (const [x, y, g] of [[461, 600, -1], [500, 850, -1], [482, 705, 1], [528, 962, 1], [640, 500, 1]]) t += V.shape([[x, y - 14, 1], [x + g * 32, y - 2], [x + g * 42, y + 16, 1], [x + g * 20, y + 10], [x, y + 16, 1]]);
        t += A.path(V.petal(690, 366, 100, 20, 140)) + A.path(V.petal(748, 376, 100, 20, 76));
        t += A.path(V.tube('716,330 660,470 560,566 476,650', [16, 18, 20, 20]));
        t += A.path(V.tube('850,632 760,690 640,724 492,760', [12, 13, 14, 15]));
        t += A.path(V.tube('430,480 470,620 496,800 536,1010', [24, 24, 26, 28]));
        /* sepali, corolle, bocciolo */
        t += A.path(V.petal(410, 528, 124, 24, 125)) + A.path(V.petal(452, 534, 124, 24, 50));
        t += rosa(390, 318, 262, { seed: 4, tilt: -8 });
        t += rosa(742, 236, 168, { seed: 11, tilt: 10, rings: [[5, 1, 100], [5, 0.64, 100], [4, 0.41, 116], [3, 0.26, 160]] });
        t += bocciolo(850, 632, 0.95, -62) + bocciolo(110, 644, 0.8, -90);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-giglio', title: 'Giglio', level: 2, ref: 'Matteo 6,28', text: 'Guardate i gigli del campo: non lavorano e non filano, eppure nemmeno Salomone era vestito come uno di loro.',
      make() {
        let t = '';
        t += V.cloud(30, 650, 210, 74, 4, 4.5) + V.cloud(812, 124, 164, 58, 8, 4.5) + V.cloud(770, 690, 200, 64, 11, 4.5);
        t += hill('-20,760! 180,730 400,752 640,724 840,744 1020,726!');
        t += ciuffo(110, 916, 80, 3, 4) + ciuffo(300, 926, 70, 5, 4) + ciuffo(760, 918, 84, 9, 4) + ciuffo(920, 916, 70, 2, 4);
        t += hill('-20,912! 220,904 480,916 760,900 1020,908!');
        /* foglie lungo il fusto */
        for (const [x, y, len, rot, bend] of [[506, 960, 220, 224, 30], [512, 930, 210, -44, -28], [503, 860, 210, 212, 30], [508, 820, 200, -34, -28], [500, 750, 190, 204, 26], [504, 700, 190, -28, -26], [496, 640, 170, 214, 22], [498, 600, 170, -38, -20], [490, 550, 150, 206, 18]])
          t += V.leaf(x, y, len, 23, rot, { bend, veins: 0, a: 0.4, p1: 0.75 });
        /* fusti */
        t += A.path(V.tube('470,470 446,340 400,222', [13, 12, 10]));
        t += A.path(V.tube('470,470 420,440 334,402', [14, 13, 12]));
        t += A.path(V.tube('470,470 520,420 580,360', [15, 14, 13]));
        t += A.path(V.tube('520,1010 512,800 500,620 470,468', [24, 22, 20, 17], { end: 'round' }));
        t += A.ellipse(470, 470, 37, 29, -20);
        /* bocciolo */
        t += V.leaf(400, 224, 170, 27, 252, { veins: 0, a: 0.5, p1: 0.75 });
        /* fiore di profilo */
        t += V.leaf(330, 400, 236, 34, 189, { bend: -34, veins: 0, a: 0.5, p1: 0.75 }) + V.leaf(330, 400, 236, 34, 211, { bend: 34, veins: 0, a: 0.5, p1: 0.75 });
        t += V.leaf(330, 400, 250, 40, 176, { bend: -84, veins: 0, a: 0.5, p1: 0.75 }) + V.leaf(330, 400, 250, 40, 224, { bend: 84, veins: 0, a: 0.5, p1: 0.75 });
        t += V.leaf(330, 400, 240, 44, 200, { split: true, veins: 0, a: 0.52 });
        t += A.ellipse(338, 404, 24, 30, 20);
        /* fiore aperto: tre tepali dietro, tre davanti, antere e pistillo */
        const C = [600, 330];
        for (const a of [90, 210, 330]) t += V.leaf(C[0], C[1], 226, 44, a, { split: true, veins: 0, a: 0.48, bend: 16 });
        for (const a of [30, 150, 270]) t += V.leaf(C[0], C[1], 232, 52, a, { split: true, veins: 0, a: 0.48, bend: -14 });
        for (let i = 0; i < 6; i++) { const a = 30 + i * 60, b = i % 2 ? 16 : -14, pn = V.pen(C[0], C[1], 1, a), q = pn.P(118, b * 0.26); t += A.ellipse(q[0], q[1], 10, 21, a + (i % 2 ? 14 : -12)); }
        t += A.circle(C[0], C[1], 38) + A.circle(C[0], C[1], 14);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-girasole', title: 'Girasole', level: 3,
      make() {
        let t = '';
        t += V.cloud(24, 112, 170, 62, 4, 4.5) + V.cloud(812, 104, 164, 58, 8, 4.5);
        t += hill('-20,610! 200,590 480,600 760,584 1020,600!');
        /* girasoli lontani */
        t += A.path(V.tube('100,1010 106,700 112,400', [18, 16, 14])) + A.path(V.tube('896,1010 892,700 890,440', [18, 16, 14]));
        t += daisy(112, 318, 34, 92, 13, { tip: 'point', a: 0.45, rot: 5 }) + daisy(890, 350, 36, 98, 13, { tip: 'point', a: 0.45, rot: 17 });
        t += hill('-20,790! 240,770 500,786 780,768 1020,780!');
        /* gambo, piccioli e foglie */
        t += A.path(V.tube('486,742 410,790 332,800', [16, 15, 14])) + A.path(V.tube('494,806 570,846 640,858', [16, 15, 14]));
        t += A.path(V.tube('480,640 478,820 500,1010', [34, 34, 36]));
        t += foglione(338, 800, 0.92, 164) + foglione(634, 856, 0.84, 18);
        t += girasole(480, 380, 1);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-mandorlo', title: 'Ramo di mandorlo in fiore', level: 3, ref: 'Geremia 1,11', text: 'Il mandorlo fiorisce per primo, quando è ancora inverno: è l’albero che veglia.',
      make() {
        let t = '';
        t += V.cloud(500, 104, 230, 78, 6, 4.5) + V.cloud(40, 330, 200, 70, 2, 4.5);
        t += hill('-20,962! 250,950 500,964 760,948 1020,958!');
        /* foglioline, gemme e fiori di profilo: stanno dietro ai rami */
        for (const [x, y, len, rot] of [[120, 852, 104, 150], [350, 718, 100, 100], [575, 548, 100, 50], [868, 262, 92, 72], [466, 360, 100, 190], [450, 772, 96, -30], [592, 840, 96, 60], [760, 440, 100, 100], [940, 742, 100, 112], [276, 150, 96, 200]])
          t += V.leaf(x, y, len, 20, rot, { veins: 0, a: 0.45, p1: 0.75 });
        for (const [x, y, rot] of [[420, 680, 80], [230, 796, 60], [164, 760, 190], [535, 500, 200], [600, 838, -100], [790, 468, -60]]) t += gemma(x, y, 1, rot);
        t += fioreLato(92, 868, 1, -110) + fioreLato(740, 378, 1, -150) + fioreLato(440, 762, 1, 120);
        /* rami */
        t += A.path(V.tube('270,-20 284,90 252,200 300,296', [16, 13, 10, 5], { end: 'point' }));
        t += A.path(V.tube('1020,764 930,742 852,704', [15, 11, 5], { end: 'point' }));
        t += A.path(V.tube('720,400 800,480 900,520', [16, 11, 5], { end: 'point' }));
        t += A.path(V.tube('380,700 470,790 600,840 720,850', [22, 16, 10, 5], { end: 'point' }));
        t += A.path(V.tube('560,560 520,430 440,320 400,200', [20, 15, 10, 5], { end: 'point' }));
        t += A.path(V.tube('180,820 160,700 200,580 180,470', [20, 14, 9, 5], { end: 'point' }));
        t += A.path(V.tube('-20,930 180,820 380,700 560,560 720,400 860,250 925,180', [44, 38, 32, 26, 20, 13, 6], { end: 'point' }));
        /* gemme in punta ai rametti e fiori aperti */
        t += gemma(402.5, 207.6, 1, -108) + gemma(892.6, 517, 1, 22) + gemma(296.4, 288.8, 1, 63);
        for (const [x, y, r, rot] of [[300, 720, 66, 10], [470, 612, 64, 40], [650, 470, 62, 5], [800, 300, 58, 28], [910, 188, 52, 50], [500, 404, 60, 20], [424, 268, 58, 44],
          [172, 640, 60, 30], [188, 486, 56, 0], [530, 826, 60, 14], [690, 856, 56, 36], [850, 508, 58, 22], [270, 110, 56, 8], [880, 722, 56, 46]]) t += fiore5(x, y, r, rot);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-quercia', title: 'Quercia', level: 3, ref: 'Isaia 61,3', text: 'Saranno chiamati querce di giustizia, piantagione del Signore.',
      make() {
        let t = '';
        t += V.cloud(14, 92, 150, 50, 4, 4.5) + V.cloud(846, 96, 140, 48, 9, 4.5);
        t += hill('-20,690! 160,666 360,684 600,658 820,678 1020,662!');
        for (const [x, y] of [[90, 672], [930, 668]]) t += A.path(V.tube([[x, y + 56], [x + 3, y + 6]], [18, 15])) + V.union([V.circ(x - 24, y - 6, 28), V.circ(x + 22, y - 10, 30), V.circ(x, y - 34, 28)], 4.5);
        /* muretto a secco ai due lati */
        t += A.rect(-20, 752, 330, 100) + V.wall(-20, 752, 310, 852, { rows: 3, w: 74, seed: 3 }) + A.rect(700, 752, 340, 100) + V.wall(700, 752, 1040, 852, { rows: 3, w: 74, seed: 8 });
        t += hill('-20,852! 250,846 500,856 760,844 1020,852!');
        /* rami */
        t += A.path(V.tube('366,512 344,440 356,372', [32, 26, 18])) + A.path(V.tube('636,512 660,440 646,372', [32, 26, 18]));
        t += A.path(V.tube('470,630 400,548 318,476 240,420', [84, 62, 44, 28])) + A.path(V.tube('530,630 600,548 684,476 762,420', [84, 62, 44, 28]));
        t += A.path(V.tube('500,620 508,530 494,440 506,366', [72, 56, 42, 30]));
        /* radici e tronco */
        t += A.path(V.tube('450,850 386,892 296,914', [58, 40, 12], { end: 'point' })) + A.path(V.tube('550,850 618,894 712,910', [58, 40, 12], { end: 'point' }));
        t += V.shape('410,892 436,804 444,722 438,654 450,598 500,580 550,598 562,654 556,722 564,804 590,892 500,910');
        for (const [x, y, len, rot, bend] of [[448, 876, 170, -84, 12], [486, 892, 150, -90, -8], [524, 890, 190, -92, 10], [556, 872, 150, -96, -12], [470, 700, 110, -88, -8], [520, 676, 90, -92, 8]])
          t += A.path(V.petal(x, y, len, 10.5, rot, { a: 0.5, bend, p1: 0.8 }));
        /* chioma: masse di fogliame, dal fondo in avanti; in mezzo si vedono i rami */
        t += chioma([[330, 122, 132, 88], [500, 98, 142, 84], [672, 122, 132, 88], [190, 204, 122, 88], [812, 204, 122, 88], [410, 222, 128, 90], [592, 222, 128, 90],
          [104, 332, 92, 84], [896, 332, 92, 84], [250, 322, 124, 86], [752, 322, 124, 86], [500, 318, 116, 72], [150, 452, 108, 72], [852, 452, 108, 72], [296, 430, 100, 66], [706, 430, 100, 66]]);
        t += ricci([[310, 112], [480, 88], [652, 112], [170, 196], [792, 196], [390, 214], [572, 214], [84, 324], [876, 324], [230, 314], [732, 314], [480, 310], [130, 446], [832, 446], [276, 424], [686, 424]]);
        /* erba, sassi, foglie e ghiande ai piedi dell'albero */
        t += ciuffo(90, 940, 70, 3, 4) + ciuffo(236, 972, 66, 5, 4) + ciuffo(770, 964, 70, 7, 4) + ciuffo(924, 936, 66, 9, 4) + ciuffo(500, 990, 60, 11, 4) + ciuffo(286, 900, 50, 13, 3) + ciuffo(712, 896, 50, 15, 3);
        t += A.path(V.blob(170, 904, 46, 24, 5, 8)) + A.path(V.blob(850, 900, 50, 26, 8, 8)) + A.path(V.blob(150, 978, 34, 16, 6, 8)) + A.path(V.blob(680, 986, 30, 14, 4, 8));
        t += V.quercia(322, 966, 96, -24) + V.quercia(596, 964, 92, 16) + V.quercia(690, 936, 84, -150) + V.quercia(60, 986, 80, -10);
        for (const [x, y, rot] of [[430, 952, 20], [396, 984, -30], [856, 968, 14], [946, 978, -20]]) { const q = V.pen(x, y, 1, rot); t += q.shape('-13,-2 -12,22 0,36 12,22 13,-2') + q.shape('-17,2 -17,-12 0,-20 17,-12 17,2 0,7'); }
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-ulivo', title: 'Ulivo secolare', level: 3, ref: 'Salmo 52,10', text: 'Io sono come un ulivo verdeggiante nella casa di Dio.',
      make() {
        let t = '';
        t += V.cloud(24, 80, 150, 50, 5, 4.5) + V.cloud(830, 76, 150, 50, 7, 4.5);
        t += hill('-20,640! 180,612 400,634 640,606 860,628 1020,612!');
        /* ulivi lontani */
        for (const [x, y] of [[196, 646], [806, 636]]) t += A.path(V.tube([[x, y + 52], [x + 4, y + 10]], [20, 16])) + V.union([V.circ(x - 26, y - 4, 30), V.circ(x + 24, y - 10, 32), V.circ(x, y - 34, 30)], 4.5);
        /* muro a secco */
        t += A.rect(-20, 720, 1040, 124) + V.wall(-20, 720, 1020, 844, { rows: 3, w: 86, seed: 5 });
        t += hill('-20,844! 250,838 500,848 760,836 1020,844!');
        /* rametti con foglie strette che spuntano dalla chioma */
        const spray = (pts) => { let u = ''; V.sample(pts, false, 34).forEach((q, i) => { if (i > 0) u += A.path(V.petal(q[0], q[1], 80, 11.5, (q[2] * 180) / PI + (i % 2 ? 46 : -46), { a: 0.5, p1: 0.75 })); }); return u + V.line(pts); };
        t += spray('70,400 44,490 60,580') + spray('940,390 962,480 944,570') + spray('300,470 290,540 310,600') + spray('720,476 734,540 716,604');
        /* rami e tronco contorto */
        t += A.path(V.tube('430,620 360,530 270,470 180,440', [110, 80, 54, 32])) + A.path(V.tube('580,620 660,530 750,470 830,446', [104, 76, 52, 30]));
        t += A.path(V.tube('505,600 526,490 500,410', [90, 64, 40]));
        t += V.shape('320,904 356,860 370,800 352,740 372,680 360,630 392,586 470,566 540,574 610,560 644,600 632,650 652,712 640,780 664,840 700,904 600,918 500,906 400,920');
        for (const [x, y, len, rot, bend, hw] of [[380, 896, 230, -82, 16, 12], [520, 902, 260, -90, 16, 12.5], [578, 900, 230, -93, -14, 12], [636, 888, 190, -97, 12, 11.5], [420, 656, 90, -66, -10, 11], [590, 650, 90, -112, 10, 11]])
          t += A.path(V.petal(x, y, len, hw, rot, { a: 0.5, bend, p1: 0.8 }));
        t += V.shape('452,860 444,800 456,740 474,712 486,744 484,804 470,862', 'fill="#111"');
        /* chioma */
        t += chioma([[250, 170, 124, 80], [450, 122, 134, 80], [650, 132, 134, 80], [826, 204, 116, 80], [134, 292, 106, 76], [340, 252, 124, 80], [560, 242, 130, 80], [750, 292, 120, 80],
          [896, 340, 88, 70], [214, 392, 114, 68], [420, 366, 120, 70], [640, 378, 120, 72], [104, 428, 80, 58], [816, 420, 104, 62]], 11);
        t += ricci([[230, 162], [430, 114], [630, 124], [808, 196], [116, 284], [320, 244], [540, 234], [732, 284], [882, 334], [196, 386], [402, 360], [622, 372], [800, 414]]);
        /* terreno */
        t += ciuffo(110, 930, 70, 3, 4) + ciuffo(880, 936, 70, 6, 4) + ciuffo(236, 976, 60, 8, 4) + ciuffo(770, 980, 60, 12, 4);
        t += A.path(V.blob(190, 900, 44, 24, 5, 8)) + A.path(V.blob(800, 896, 48, 26, 9, 8)) + A.path(V.blob(500, 968, 54, 24, 3, 8));
        for (const [x, y] of [[330, 958], [372, 980], [650, 962], [610, 986]]) t += A.ellipse(x, y, 14, 18, 60);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-palma', title: 'Palma da datteri', level: 2, ref: 'Salmo 92,13', text: 'Il giusto fiorirà come la palma.',
      make() {
        let t = '';
        t += A.circle(276, 704, 72);
        /* dune e palme lontane */
        t += hill('-20,700! 200,660 420,690 640,650 860,684 1020,664!');
        for (const [x, y, s] of [[72, 840, 1], [940, 824, 0.72]]) {
          t += A.path(V.tube([[x, y + 40 * s], [x + 6 * s, y - 60 * s], [x + 2 * s, y - 150 * s]], [18 * s, 15 * s, 14 * s]));
          for (const a of [200, 235, 270, 305, 340]) t += A.path(V.petal(x + 2 * s, y - 150 * s, 100 * s, 17 * s, a, { a: 0.45, p1: 0.8, bend: (a < 270 ? -1 : a > 270 ? 1 : 0) * 34 * s }));
          t += A.dot(x + 2 * s, y - 150 * s, 9 * s);
        }
        t += hill('-20,800! 180,780 400,806 640,776 860,802 1020,784!');
        t += hill('-20,910! 240,896 500,914 760,892 1020,906!');
        /* fronde, tronco, caschi di datteri */
        for (const pts of ['520,330 512,190 498,44', '520,330 610,180 690,50', '520,330 430,180 350,50', '520,330 700,230 890,120', '520,330 340,230 150,120',
          '520,330 740,300 946,372', '520,330 300,300 94,372', '520,330 700,440 874,590', '520,330 340,440 166,590'])
          t += fronda(pts, 44);
        const trunk = V.tube('470,1010 478,800 500,560 520,306', [84, 66, 58, 60, 84], { end: 'round' });
        let rings = '';
        for (let y = 400; y < 1000; y += 50) rings += V.line([[400, y - 12], [470, y + 10], [500, y - 6], [530, y + 10], [600, y - 12]]);
        t += inside(trunk, rings);
        for (const [pts, bx, by] of [['490,420 432,462 406,500', 404, 560], ['550,420 606,466 632,510', 634, 572], ['520,430 524,490 520,548', 520, 612]]) {
          t += V.line(pts);
          const d = V.sm([[bx - 44, by - 46], [bx, by - 62], [bx + 44, by - 46], [bx + 50, by + 10], [bx + 26, by + 62], [bx, by + 78], [bx - 26, by + 62], [bx - 50, by + 10]], true);
          t += A.path(d) + V.scales(d, bx - 60, by - 70, bx + 60, by + 86, 27, { dir: 'd' });
        }
        /* sassi sulla sabbia */
        t += A.path(V.blob(190, 950, 50, 24, 4, 8)) + A.path(V.blob(790, 946, 56, 26, 7, 8)) + A.path(V.blob(660, 972, 30, 16, 9, 8));
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-pigna', title: 'Pigna e rami di pino', level: 3,
      make() {
        let t = '';
        t += V.boards(-20, -20, 1020, 1020, { n: 5, pow: 1, seed: 6 });
        t += rametto('-20,116 160,170 330,250', 150);
        t += rametto('1020,136 880,176 740,236', 140);
        for (const [x, y, rot] of [[90, 900, 20], [170, 950, -30], [250, 896, 70], [60, 968, -10], [300, 964, 40]]) t += A.ellipse(x, y, 21, 13, rot);
        t += pigna(880, 884, 300, 108, -72, 9);
        t += pigna(330, 800, 520, 165, 32, 12);
        return A.svg(t, { sw: 4.5 });
      } },
    { id: 'realistico-nido', title: 'Nido con le uova', level: 2, ref: 'Salmo 84,4', text: 'Anche il passero trova una casa e la rondine un nido dove porre i suoi piccoli.',
      make() {
        let t = '';
        t += V.cloud(380, 230, 250, 86, 5, 4.5) + V.cloud(200, 130, 170, 60, 9, 4.5) + V.cloud(640, 120, 170, 60, 3, 4.5);
        /* foglie dei rametti in basso, rametti */
        for (const [x, y, len, rot, bend] of [[770, 806, 120, -24, 8], [800, 836, 120, 84, -8], [888, 884, 104, 6, 8], [850, 864, 110, 100, 8], [220, 904, 120, 228, 8], [200, 906, 120, 140, -8], [122, 922, 104, 186, 8]])
          t += V.leaf(x, y, len, 30, rot, { bend, veins: 0, a: 0.45, p1: 0.8 });
        t += A.path(V.tube('700,740 790,826 890,884', [22, 15, 8], { end: 'round' })) + A.path(V.tube('330,944 220,904 120,922', [22, 15, 8], { end: 'round' }));
        t += nido();
        /* foglie dei due bracci, poi i bracci della forcella, che passano davanti ai fianchi del nido */
        for (const [x, y, len, rot, bend] of [[236, 632, 130, 160, 12], [150, 520, 130, 190, -10], [108, 416, 130, 202, 10], [92, 300, 120, 216, -8], [86, 250, 130, -86, 8], [122, 440, 120, -34, -8],
          [764, 632, 130, 20, -12], [850, 520, 130, -10, 10], [892, 416, 130, -22, -10], [908, 300, 120, -36, 8], [914, 250, 130, -94, -8], [878, 440, 120, 214, 8]])
          t += V.leaf(x, y, len, 30, rot, { bend, veins: 0, a: 0.45, p1: 0.8 });
        t += A.path(V.tube('450,828 300,700 170,560 100,400 86,246', [56, 46, 36, 26, 14], { end: 'round' }));
        t += A.path(V.tube('300,1010 370,890 500,812 700,700 830,560 900,400 914,246', [80, 72, 60, 46, 36, 26, 14], { end: 'round' }));
        t += A.path(V.tube('192,496 206,560 244,628', [20, 22, 18], { start: 'round', end: 'round' })) + A.path(V.tube('808,496 794,560 756,628', [20, 22, 18], { start: 'round', end: 'round' }));
        return A.svg(t, { sw: 4.5 });
      } },
    /* ==FINE== */
  ]);
})();

/* ================= Oggetti e luoghi ================= */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, V = A.vero, PI = Math.PI;
  const S = V.shape, L = V.line;
  const thin = (b, w) => A.thin(b, w || 3);
  /* punti lungo un'ellisse, da a0 ad a1 gradi (0 = destra, 90 = davanti/in basso, 270 = dietro/in alto) */
  function arc(cx, cy, rx, ry, a0, a1, k) {
    const out = [];
    k = k || Math.max(4, Math.round(Math.abs(a1 - a0) / 15));
    for (let i = 0; i <= k; i++) { const a = ((a0 + ((a1 - a0) * i) / k) * PI) / 180; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 0]); }
    return out;
  }
  /* segna come spigoli il primo e l'ultimo punto di un tratto */
  function cz(list) { const o = V.pts(list).map((p) => p.slice()); o[0][2] = 1; o[o.length - 1][2] = 1; return o; }
  const cat = (...lists) => [].concat(...lists);
  /* archi di traverso su una forma a tubo (anelli di un corno, cerchi di una botte) */
  function ribs(pts, widths, list, bow) {
    const f = V.sample(pts, false, 4), W = Array.isArray(widths) ? widths : [widths, widths];
    const wAt = (s) => { const q = s * (W.length - 1), i = Math.min(W.length - 2, Math.floor(q)), u = q - i; return W[i] + (W[i + 1] - W[i]) * u; };
    let t = '';
    for (const s of list) {
      const [x, y, a] = f[Math.round(s * (f.length - 1))], w = wAt(s) / 2, nx = Math.sin(a), ny = -Math.cos(a), b = (bow == null ? 0.3 : bow) * w * 2;
      t += A.open(`M${n(x + nx * w)} ${n(y + ny * w)}Q${n(x + Math.cos(a) * b)} ${n(y + Math.sin(a) * b)} ${n(x - nx * w)} ${n(y - ny * w)}`);
    }
    return t;
  }

  /* dentatura (denti di sega) lungo un segmento; depth = sporgenza, dalla parte sinistra di chi va da 0 a 1 */
  function zig(x0, y0, x1, y1, pitch, depth) {
    const D = Math.hypot(x1 - x0, y1 - y0), k = Math.max(1, Math.round(D / pitch)), ux = (x1 - x0) / D, uy = (y1 - y0) / D, out = [];
    for (let i = 0; i < k; i++) out.push([x0 + (ux * D * i) / k, y0 + (uy * D * i) / k, 1], [x0 + (ux * D * (i + 0.5)) / k + uy * depth, y0 + (uy * D * (i + 0.5)) / k - ux * depth, 1]);
    out.push([x1, y1, 1]);
    return out;
  }
  /* pesce del lago, lungo circa 280: muso a destra */
  function fish(k) {
    let q = k.shape('-96,-10! -150,-46 -140,-2 -152,44 -96,10!') + k.shape('-40,-26! -22,-66 20,-70 54,-30!') + k.shape('-48,22! -30,58 0,32!');
    q += k.shape('-100,-10! -60,-30 -10,-44 50,-40 100,-22 130,0 100,24 50,40 -10,42 -60,26 -100,10!');
    q += k.line('76,-31 62,0 76,31') + k.shape('46,2! 20,8 2,24 24,30 46,18!') + k.dot(102, -8, 6);
    q += thin(k.line('129,3 112,10') + k.line('-30,-16 -20,-4 -30,8') + k.line('-62,-10 -54,0 -62,10') + k.line('2,-22 12,-10 2,2') + k.line('30,-26 40,-14 30,-2'));
    return q;
  }
  /* cesta di vimini: { back } va disegnato prima del contenuto, { front } dopo */
  function basket(cx, cy, rx, ry, h, taper, rows, cols) {
    const bx = rx * taper;
    const body = V.sm(cat([[cx - rx, cy, 1], [cx - rx * 0.97, cy + h * 0.5], [cx - bx, cy + h * 0.92], [cx, cy + h + ry * 0.5], [cx + bx, cy + h * 0.92], [cx + rx * 0.97, cy + h * 0.5], [cx + rx, cy, 1]], arc(cx, cy, rx, ry, 0, 180).slice(1, -1)), true);
    let wv = '';
    for (let i = 1; i < rows; i++) wv += L(arc(cx, cy + 20 + ((h - 20) * i) / rows, rx * 1.3, ry, 180, 0));
    for (let j = 1; j < cols; j++) { const x = cx - rx + (2 * rx * j) / cols; wv += L([[x, cy], [cx + (x - cx) * taper * 0.94, cy + h + ry]]); }
    return { back: A.ellipse(cx, cy, rx, ry), front: A.path(body) + A.clip(body, wv) + A.open(body) + S(cat(cz(arc(cx, cy, rx, ry, 180, 0)), cz(arc(cx, cy + 20, rx, ry, 0, 180)))) };
  }
  /* mucchio di paglia: cupola dal contorno a punte, con la base piatta in y */
  function hay(cx, y, w, h, seed, k) {
    const r = A.rng(seed), P = [[cx - w / 2, y, 1]];
    k = k || Math.max(5, Math.round(w / 36));
    for (let i = 0; i <= k; i++) {
      const f = i / k, a = PI * (1 - f), out = a + r.range(-0.4, 0.4), len = h * r.range(0.16, 0.32);
      P.push([cx + Math.cos(a) * w * 0.47 + Math.cos(out) * len, y - Math.sin(a) * h * 0.78 - Math.sin(out) * len - 6, 1]);
      if (i < k) { const b = PI * (1 - (i + 0.5) / k); P.push([cx + Math.cos(b) * w * 0.45, y - Math.sin(b) * h * 0.76 - 4, 1]); }
    }
    P.push([cx + w / 2, y, 1]);
    return V.sm(P, true);
  }
  /* foglia di vite semplice (per foglie piccole): lobi larghi, seni poco profondi, nervature che non si toccano */
  const VINE = [[0, 70, 1], [9, 60], [19, 55], [27, 45], [36, 54], [51, 66, 1], [62, 56], [73, 50], [81, 43], [91, 50], [111, 58, 1], [124, 50], [140, 46], [156, 40], [170, 26], [180, 14]];
  function vine(x, y, s, rot) {
    const k = V.pen(x, y, s, rot), pol = (a, r) => [Math.sin((a * PI) / 180) * r, -Math.cos((a * PI) / 180) * r];
    const half = VINE.map((p) => [...pol(p[0], p[1]), p[2] || 0]), all = half.concat(half.slice(1, -1).reverse().map((p) => [-p[0], p[1], p[2]]));
    let v = '';
    for (const [a, r] of [[0, 50], [51, 46], [-51, 46], [111, 38], [-111, 38]]) v += k.line([pol(a, 15), pol(a, r)]);
    return k.shape(all) + thin(v, 2.8);
  }
  /* ciuffo d'erba: fili uniti in una sola sagoma */
  function grass(x, y, h, seed, sw) {
    const r = A.rng(seed), ds = [];
    for (let i = 0; i < 4; i++) ds.push(V.petal(x + (i - 1.5) * h * 0.15, y, h * r.range(0.62, 1), Math.max(10, h * 0.1), -90 + (i - 1.5) * 27 + r.range(-6, 6), { a: 0.35, b0: 0.8, bend: (i - 1.5) * h * 0.06 }));
    return V.union(ds, sw || 5);
  }

  ADC.addDrawings('realistico', [
    /* ================= CORONA ================= */
    { id: 'realistico-corona', title: 'Corona del re', level: 2, ref: '2 Timoteo 4,8', text: 'Una corona d’oro e di gemme, posata su un cuscino: c’è una corona preparata per chi resta fedele.',
      make() {
        let t = '';
        /* muro di pietra e tavolo di legno */
        t += V.wall(-10, -10, 1010, 590, { rows: 4, seed: 21, w: 260 });
        t += A.rect(-10, 590, 1020, 430) + V.boards(-10, 590, 1010, 1010, { n: 4, seed: 12 });
        /* cuscino: fianco, faccia di sopra, bordo ricamato, nappe */
        t += S('104,722! 190,640 330,600 500,588 670,600 810,640 896,722! 888,746! 800,806 660,858 500,878 340,858 200,806 112,746!');
        t += S('104,722! 190,640 330,600 500,588 670,600 810,640 896,722! 800,772 660,814 500,830 340,814 200,772');
        t += S('168,720! 236,664 344,632 500,622 656,632 764,664 832,720! 762,748 652,782 500,796 348,782 238,748');
        for (const g of [-1, 1]) {
          const k = V.pen(500, 0, 1, 0, g < 0);
          t += k.shape('392,736 420,800 436,850 418,872 384,868 372,838 380,790') + thin(k.line('398,804 404,846') + k.line('412,810 420,846'));
          t += k.circle(400, 730, 21);
        }
        /* corona: P(angolo, altezza) — 0 = orlo della fascia, 1 = punte, -1 = base */
        const P = (a, h) => {
          const r = (a * PI) / 180, cy = h >= 0 ? 470 - 172 * h : 470 - 120 * h, rx = h >= 0 ? 235 + 27 * h : 235 + 10 * h, ry = h >= 0 ? 56 + 6 * h : 56 + 2 * h;
          return [500 + Math.cos(r) * rx, cy + Math.sin(r) * ry];
        };
        const point = (a, b) => S([[...P(a - 18, b), 1], P(a - 13.5, 0.3), P(a - 8.5, 0.62), P(a - 4, 0.88), [...P(a, 1), 1], P(a + 4, 0.88), P(a + 8.5, 0.62), P(a + 13.5, 0.3), [...P(a + 18, b), 1]]);
        const pearl = (a) => { const p = P(a, 1); return A.circle(p[0], p[1] - 12, 17); };
        for (const a of [244.3, 295.7, 192.9, 347.1]) t += point(a, -0.12) + pearl(a);
        t += A.path(V.ell(500, 470, 235, 56));
        for (const a of [38.6, 141.4, 90]) t += point(a, -0.14) + pearl(a);
        for (const a of [38.6, 90, 141.4]) t += S([[...P(a - 9.5, 0.15), 1], P(a - 7, 0.36), P(a - 3.6, 0.6), [...P(a, 0.78), 1], P(a + 3.6, 0.6), P(a + 7, 0.36), [...P(a + 9.5, 0.15), 1]]);
        /* fascia con orli e gemme */
        t += S(cat(cz(arc(500, 470, 235, 56, 180, 0)), cz(arc(500, 590, 225, 54, 0, 180))));
        t += L(arc(500, 490.4, 233.3, 55.7, 180, 0)) + L(arc(500, 569.6, 226.7, 54.3, 180, 0));
        const gem = (a, kind) => {
          const p = P(a, -0.5), sx = Math.max(0.5, Math.sin((a * PI) / 180));
          if (kind === 'p') return A.circle(p[0], p[1], 11.5);
          if (kind === 'd') return S([[p[0] - 30 * sx, p[1], 1], [p[0], p[1] - 24, 1], [p[0] + 30 * sx, p[1], 1], [p[0], p[1] + 24, 1]]);
          return A.ellipse(p[0], p[1], 30 * sx, 22);
        };
        t += gem(90, 'e') + gem(38.6, 'd') + gem(141.4, 'd') + gem(64.3, 'p') + gem(115.7, 'p');
        return A.svg(t, { sw: 5 });
      } },

    /* ================= CALICE E PANE ================= */
    { id: 'realistico-calice-pane', title: 'Calice e pane', level: 2, ref: 'Luca 22,19', text: 'Gesù prese il pane, rese grazie, lo spezzò e lo diede ai suoi amici: «Fate questo in memoria di me».',
      make() {
        let t = '';
        /* parete di pietra con la finestra ad arco */
        t += V.wall(-10, -130, 1010, 640, { rows: 4, seed: 8, w: 250 });
        const frame = V.sm('572,474! 572,246 612,152 750,92 888,152 928,246 928,474!', true);
        t += A.path(frame) + A.clip(frame, L('560,330 620,330') + L('940,330 880,330') + L('712,70 722,150') + L('788,70 778,150')) + A.open(frame);
        const win = V.sm('610,474! 610,250 644,178 750,130 856,178 890,250 890,474!', true);
        t += A.path(win) + A.clip(win, V.cloud(640, 260, 170, 62, 4, 5) + A.circle(826, 330, 30) +
          S('600,420! 680,384 760,400 830,372 900,392! 900,480! 600,480!') + S('600,446! 690,430 790,448 900,428! 900,480! 600,480!'));
        t += A.open(win) + A.rect(556, 474, 388, 34);
        /* tovaglia con il bordo a righe */
        t += A.rect(-10, 640, 1020, 380);
        t += L('-10,922 240,930 520,918 800,930 1010,920') + L('-10,962 240,970 520,958 800,970 1010,960');
        /* calice: piede, gambo, nodo, coppa */
        t += S(cat([[310, 625, 1], [296, 665], [250, 692], [210, 706, 1]], cz(arc(330, 724, 120, 26, 180, 0)), [[450, 706, 1], [410, 692], [364, 665], [350, 625, 1]]));
        t += L(arc(330, 706, 120, 24, 180, 0));
        t += thin(L('318,650 300,684 270,704') + L('330,652 330,716') + L('342,650 360,684 390,704'));
        t += S('306,450! 310,540 307,628! 353,628! 350,540 354,450!');
        t += A.ellipse(330, 528, 62, 30) + L(arc(330, 528, 62, 11, 180, 0));
        const cup = V.sm(cat([[202, 230, 1], [203, 290], [212, 350], [236, 402], [276, 436], [306, 452, 1], [354, 452, 1], [384, 436], [424, 402], [448, 350], [457, 290], [458, 230, 1]], arc(330, 230, 128, 30, 0, 180).slice(1, -1)), true);
        t += A.path(cup) + A.clip(cup, L(arc(330, 292, 140, 30, 180, 0)) + L(arc(330, 336, 140, 29, 180, 0))) + A.open(cup);

        t += thin(L('262,384 284,414 304,432') + L('296,390 310,420 318,436') + L('330,392 330,438') + L('364,390 350,420 342,436') + L('398,384 376,414 356,432'));
        const rim = V.ell(330, 230, 128, 30);
        t += A.path(rim) + A.clip(rim, A.ellipse(330, 250, 118, 26)) + A.open(rim);
        /* pagnotta con i tagli */
        t += S('500,736 518,664 590,614 690,598 790,614 862,664 880,736 848,776 690,794 532,776');
        t += S('560,704 597,658 650,632 613,678') + S('644,716 682,662 738,628 700,682') + S('716,716 750,674 800,650 766,692');
        t += thin(L('540,752 610,768 690,772 770,768 840,752'));
        /* pezzo di pane spezzato */
        t += S('396,876 412,824 476,798 550,810 582,850 564,890 492,910 424,902');
        t += S('424,902! 438,858 496,840 556,852 564,890! 492,910');
        t += thin(L('462,870 476,864 488,872') + L('508,882 522,874 536,882'));
        /* grappolo d'uva con la foglia */
        t += vine(876, 786, 1.3, 22);
        for (const [x, y] of [[722, 822], [768, 822], [814, 822], [860, 822], [745, 862], [791, 862], [837, 862], [768, 902], [814, 902], [791, 942]]) t += A.circle(x, y, 28);
        return A.svg(t, { sw: 5 });
      } },

    /* ================= SANDALI E BASTONE ================= */
    { id: 'realistico-sandali', title: 'Sandali e bastone', level: 1, ref: 'Marco 6,8-9', text: 'Gesù mandò i discepoli a due a due: per il viaggio solo un bastone e i sandali ai piedi.',
      make() {
        let t = '';
        /* lastre di pietra */
        t += L('-10,372 250,364 520,378 780,362 1010,370') + L('-10,928 300,938 620,924 1010,934');
        t += L('318,-10 324,368') + L('694,-10 686,368') + L('96,372 102,930') + L('912,366 906,930') + L('384,934 380,1010') + L('722,930 728,1010');
        /* bastone */
        const staff = '44,318 300,282 600,238 870,196 960,170', sw = [34, 33, 32, 30, 34, 46];
        t += A.path(V.tube(staff, sw, { start: 'round', end: 'round' }));
        t += thin(L('150,302 240,290 330,278') + L('430,258 540,244 640,230') + L('716,220 790,208'));
        /* sandali di cuoio: fascia sulle dita, fascia sul collo del piede, listino al centro, tallone e lacci */
        const sandal = (x, y, s, rot, flip) => {
          const k = V.pen(x, y, s, rot, flip), sole = '-12,-212 38,-200 72,-152 84,-84 76,-6 60,76 56,150 40,198 0,214 -40,198 -56,150 -54,76 -66,-6 -78,-84 -64,-160 -42,-200';
          let q = A.path(V.tube(k.map('-52,112 -104,150 -150,128 -176,70 -160,20'), 15 * s, { end: 'round' })) + A.path(V.tube(k.map('54,130 86,178 96,232'), 15 * s, { end: 'round' }));
          q += k.shape(sole);
          q += thin(k.line('-38,-172 -26,-190 -6,-198 22,-190 42,-172'));
          q += A.path(V.tube(k.map('-72,-26 -62,40 -55,100 -52,150 -38,196 0,212 38,196 54,150 58,100 64,40 80,-26'), 28 * s));
          q += A.path(V.tube(k.map('4,-128 3,-84 2,-40'), 24 * s));
          q += A.path(V.tube(k.map('-84,-104 -44,-128 4,-136 50,-128 90,-102'), 32 * s));
          q += A.path(V.tube(k.map('-80,-6 -44,-36 2,-46 46,-36 88,-6'), 44 * s));
          return q;
        };
        t += sandal(660, 640, 1.12, 14, true) + sandal(350, 656, 1.12, -15, false);
        /* sassolini */
        t += A.path(V.blob(500, 440, 30, 22, 9)) + A.path(V.blob(520, 962, 30, 20, 6));
        return A.svg(t, { sw: 5 });
      } },

    /* ================= SHOFAR ================= */
    { id: 'realistico-shofar', title: 'Lo shofar', level: 1, ref: 'Salmo 98,6', text: 'Con le trombe e al suono del corno acclamate davanti al Signore, il nostro re.',
      make() {
        let t = '';
        /* muro e tavolo */
        t += V.wall(-10, -10, 1010, 400, { rows: 2, seed: 14, w: 330 });
        t += A.rect(-10, 400, 1020, 620) + V.boards(-10, 400, 1010, 1010, { n: 3, seed: 9, pow: 1.3 });
        /* scialle a righe con le frange */
        for (let i = 0; i < 6; i++) { const y = 600 + i * 52, x = 882 + (y - 570) * 0.076; t += S([[x - 8, y - 10, 1], [x + 36, y - 9], [x + 64, y - 3, 1], [x + 64, y + 9, 1], [x + 36, y + 12], [x - 8, y + 10, 1]]); }
        const cloth = V.sm('-10,660! 440,606 880,570! 894,724 904,884! 480,934 -10,984!', true);
        t += A.path(cloth) + A.clip(cloth, L('828,560 856,910') + L('788,560 816,914') + L('736,566 766,920') + L('696,570 726,924')) + A.open(cloth);
        /* corno: corpo, anelli, bocca */
        const horn = '128,664 330,742 560,722 742,600 842,420 852,262', hw = [26, 40, 58, 80, 108, 140, 172];
        t += A.path(V.tube(horn, hw, { start: 'round', end: 'flat' }));
        t += ribs(horn, hw, [0.07, 0.19, 0.32, 0.45, 0.58, 0.7, 0.81, 0.91], -0.26);
        t += thin(L('250,716 300,734 350,738') + L('470,728 530,722 590,706') + L('690,640 730,600 762,556') + L('808,470 826,420 836,372'));
        const mouth = V.pen(852, 262, 1, 2), md = mouth.d(arc(0, 0, 86, 32, 0, 360, 24).slice(0, -1), true);
        t += A.path(md) + A.clip(md, mouth.ellipse(-6, 30, 78, 30)) + A.open(md);
        return A.svg(t, { sw: 5 });
      } },

    /* ================= STRUMENTI DEL FALEGNAME ================= */
    { id: 'realistico-falegname', title: 'Strumenti del falegname', level: 3, ref: 'Marco 6,3', text: '«Non è costui il falegname, il figlio di Maria?» Gesù imparò il mestiere nella bottega di Nazaret.',
      make() {
        let t = '';
        /* muro con la sega a telaio, la mensola e la corda */
        t += V.wall(-10, -10, 1010, 380, { rows: 4, seed: 31, w: 190 });
        const fs = V.pen(300, 196, 1, -3);
        t += fs.shape('-150,-12! 150,-12! 150,12! -150,12!');
        t += fs.shape(cat([[-150, 80, 1], [150, 80, 1]], zig(150, 98, -150, 98, 17, 9)));
        t += fs.shape('-162,-112! -138,-112! -138,112! -162,112!') + fs.shape('138,-112! 162,-112! 162,112! 138,112!');
        t += fs.line('-150,-94 150,-94', 'stroke-width="7"');
        t += A.path(V.tube(fs.map('-8,-106 8,-8'), 17));
        t += A.rect(628, 150, 340, 26) + S('662,176! 704,176! 662,228!') + S('934,176! 892,176! 934,228!');
        t += S('742,150! 734,112 748,84 776,72 804,72 832,84 846,112 838,150!') + S('762,74! 758,56! 822,56! 818,74!');
        t += A.circle(796, 282, 74) + A.circle(796, 282, 51) + A.circle(796, 282, 28) + S('774,200! 818,200! 822,254! 770,254!');
        /* banco di assi */
        t += A.rect(-10, 380, 1020, 640) + V.boards(-10, 380, 1010, 1010, { n: 6, seed: 8 });
        /* tavola in lavorazione */
        t += S('36,460! 746,444! 748,470! 38,486!') + S('40,372! 740,358! 746,444! 36,460!');
        t += thin(L('80,404 300,394 520,402 700,390') + L('120,432 320,424 480,428'));
        /* squadra */
        const sq = V.pen(62, 520, 1, 3);
        t += sq.shape('42,6! 200,6! 200,36! 42,36!') + sq.shape('0,0! 42,0! 42,236! 0,236!');
        t += thin(sq.line('14,20 20,110 14,214'));
        /* pialla: corpo, ferro con il cuneo, impugnature */
        const pl = V.pen(292, 664, 1.12, -3);
        t += pl.shape('0,0! 300,0! 300,62! 0,62!') + pl.shape('0,0! 46,-34! 346,-34! 300,0!') + pl.shape('300,0! 346,-34! 346,28! 300,62!');
        t += thin(pl.line('20,22 110,16 200,24 280,18') + pl.line('30,44 140,48 260,42')); 
        t += pl.shape('142,-8! 190,-32! 250,-124! 202,-100!');
        t += pl.shape('252,-16! 248,-52 258,-86 282,-98 304,-88 300,-72 286,-66 288,-44 302,-20!');
        t += pl.shape('40,-14! 36,-40 48,-58 70,-58 82,-40 78,-14!');
        /* trucioli arricciati */
        const curl = (x, y, s, rot, flip) => A.path(V.tube(V.pen(x, y, s, rot, flip).map('-60,26 -44,-12 -6,-30 32,-14 40,22 14,38'), 17 * s, { start: 'round', end: 'round' }));
        t += curl(762, 610, 1, -10) + curl(500, 880, 0.9, 150, true) + curl(650, 806, 0.95, 40);
        /* martello */
        t += A.path(V.tube('196,762 192,690 190,636', [26, 24, 26], { start: 'round' })) + S('128,606! 232,600! 262,612! 262,632! 232,644! 128,640!') + L('232,600 232,644');
        /* mazzuolo */
        t += S('740,724! 910,724! 910,812! 740,812!') + S('740,724! 774,698! 944,698! 910,724!') + S('910,724! 944,698! 944,786! 910,812!');
        t += thin(L('760,752 820,746 890,754') + L('770,786 840,790 892,782') + L('922,726 934,750 928,786'));
        t += A.path(V.tube('842,712 846,600 852,470', [30, 28, 34], { end: 'round' }));
        /* compasso */
        t += A.path(V.tube('934,420 918,520 904,640', [22, 18, 6], { end: 'point' })) + A.path(V.tube('934,420 952,520 966,640', [22, 18, 6], { end: 'point' })) + A.circle(934, 420, 21);
        /* scalpelli */
        const chisel = (x, y, s, rot) => {
          const k = V.pen(x, y, s, rot);
          return k.shape('0,-13 12,-18 112,-17 122,-15! 122,15! 112,17 12,18 0,13') + k.shape('122,-15! 146,-13! 146,13! 122,15!') + k.shape('146,-12! 270,-12! 270,12! 146,12!') + k.shape('270,-12! 304,-12! 304,12! 270,12!') + thin(k.line('24,-17 22,0 24,17'));
        };
        t += chisel(590, 886, 1.05, -3) + chisel(630, 950, 0.96, 3);
        /* sega */
        const sw = V.pen(140, 880, 1, -15);
        t += sw.shape(cat([[20, -50, 1], [432, -20, 1]], zig(432, 8, 20, 58, 18, 9)));
        t += thin(sw.line('60,-22 240,-10 400,0'));
        t += sw.shape('-6,-66 34,-70 48,-40 46,44 34,78 -16,86 -78,72 -108,30 -102,-22 -68,-54') + sw.shape('-66,-12 -36,-26 -22,8 -34,46 -70,42 -84,14');
        t += sw.dot(22, -32, 5) + sw.dot(24, 32, 5);
        /* chiodi */
        for (const [x, y, r] of [[250, 700, 80]]) { const k = V.pen(x, y, 1, r); t += k.shape('0,-9 6,-9 8,-4! 64,-1! 64,1! 8,4! 6,9 0,9', 'fill="#111"'); }
        return A.svg(t, { sw: 4.5 });
      } },

    /* ================= RETE DA PESCA ================= */
    { id: 'realistico-rete', title: 'Rete da pesca e sugheri', level: 3, ref: 'Luca 5,4', text: '«Prendi il largo e gettate le reti per la pesca». Sulla riva del lago la rete asciuga al sole.',
      make() {
        let t = '';
        /* cielo, colline, lago */
        t += V.cloud(40, 170, 250, 90, 3, 4.5) + V.cloud(600, 130, 280, 100, 7, 4.5) + A.circle(450, 110, 44);
        t += S('-10,330! 60,300 140,318 220,350 300,372! 300,410! -10,410!') + S('760,380! 820,340 900,322 960,340 1010,330! 1010,410! 760,410!');
        t += A.rect(-10, 400, 1020, 180);
        t += L('-10,452 80,446 170,454 250,448') + L('-10,506 90,500 180,510 250,504') + L('790,446 870,452 940,444 1010,450') + L('790,500 880,506 950,498 1010,504');
        /* barca lontana */
        t += S('862,392! 960,392! 944,414 878,414') + S('908,300! 950,380! 908,380!') + S('900,300! 900,380! 870,380!');
        /* spiaggia */
        t += S('-10,560! 120,548 260,566 420,556 600,570 780,552 900,566 1010,556! 1010,1010! -10,1010!');
        /* rete: P(u,v) dal cavo in alto fino alla sabbia */
        const top = V.spread('230,240 370,302 515,328 660,302 800,232', 81), bot = V.spread('246,724 370,762 520,738 670,758 786,716', 81), NU = 8, NV = 5;
        const NP = (u, v) => {
          const i = Math.max(0, Math.min(80, u * 80)), a = Math.floor(i), b = Math.min(80, a + 1), f = i - a;
          const tx = top[a][0] + (top[b][0] - top[a][0]) * f, ty = top[a][1] + (top[b][1] - top[a][1]) * f, bx = bot[a][0] + (bot[b][0] - bot[a][0]) * f, by = bot[a][1] + (bot[b][1] - bot[a][1]) * f;
          return [tx + (bx - tx) * v + 12 * Math.sin(u * PI * 6) * v, ty + (by - ty) * v, 0];
        };
        const edge = [];
        for (let i = 0; i <= 16; i++) edge.push(NP(i / 16, 0));
        for (let i = 1; i <= 8; i++) edge.push(NP(1, i / 8));
        for (let i = 15; i >= 0; i--) edge.push(NP(i / 16, 1));
        for (let i = 7; i >= 1; i--) edge.push(NP(0, i / 8));
        edge[0][2] = edge[16][2] = edge[24][2] = edge[40][2] = 1;
        t += S(edge);
        let mesh = '';
        for (let c = -NV + 1; c <= NU - 1; c++) {
          const v0 = Math.max(0, -c), v1 = Math.min(NV, NU - c), pts = [], st = Math.max(2, Math.round((v1 - v0) * 3));
          for (let q = 0; q <= st; q++) { const vv = v0 + ((v1 - v0) * q) / st; pts.push(NP((c + vv) / NU, vv / NV)); }
          mesh += L(pts);
        }
        for (let c = 1; c <= NU + NV - 1; c++) {
          const v0 = Math.max(0, c - NU), v1 = Math.min(NV, c), pts = [], st = Math.max(2, Math.round((v1 - v0) * 3));
          for (let q = 0; q <= st; q++) { const vv = v0 + ((v1 - v0) * q) / st; pts.push(NP((c - vv) / NU, vv / NV)); }
          mesh += L(pts);
        }
        t += A.thin(mesh, 4);
        /* pali a forcella, cavo e sugheri */
        for (const [x, yb, g] of [[230, 806, -1], [800, 796, 1]]) {
          t += A.path(V.tube([[x - g * 4, 250], [x - g * 22, 196]], 20, { end: 'round' })) + A.path(V.tube([[x + g * 4, 250], [x + g * 20, 190]], 20, { end: 'round' }));
          t += A.path(V.tube([[x + g * 4, yb], [x, 520], [x, 232]], [36, 32, 28]));
          t += thin(L([[x - 6, 700], [x - 8, 560], [x - 5, 420]]) + L([[x + 7, 640], [x + 6, 500]]));
        }
        t += A.band(V.sm(top.filter((_, i) => i % 8 === 0).map((p) => [p[0], p[1] - 2])), 12, 4.5);
        for (let i = 1; i < NU; i++) { const p = top[i * 10], q = top[i * 10 + 2]; t += A.ellipse(p[0], p[1] - 2, 27, 15, (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / PI); }
        /* cesta di vimini con i pesci */
        t += A.ellipse(520, 846, 132, 30);
        t += fish(V.pen(468, 826, 0.8, -62)) + fish(V.pen(562, 820, 0.8, -118, true)) + fish(V.pen(520, 834, 0.74, -88));
        const bk = V.sm(cat([[392, 850, 1], [402, 910], [436, 952], [520, 972], [604, 952], [638, 910], [648, 850, 1]], arc(520, 850, 128, 30, 0, 180).slice(1, -1)), true);
        let wv = L(arc(520, 903, 150, 30, 180, 0));
        for (const x of [440, 480, 520, 560, 600]) wv += L([[x, 866], [520 + (x - 520) * 0.86, 990]]);
        t += A.path(bk) + A.clip(bk, wv) + A.open(bk);
        t += S(cat(cz(arc(520, 846, 132, 30, 180, 0)), cz(arc(520, 864, 130, 30, 0, 180))));
        /* pesci sulla sabbia, sassi */
        t += fish(V.pen(186, 900, 0.92, -8)) + fish(V.pen(806, 902, 0.92, 6, true));
        t += A.path(V.blob(330, 962, 30, 20, 4)) + A.path(V.blob(700, 968, 28, 18, 8)) + A.path(V.blob(90, 780, 30, 20, 5)) + A.path(V.blob(930, 760, 32, 22, 6)) + A.path(V.blob(940, 950, 26, 18, 2)) + A.path(V.blob(70, 952, 26, 18, 12));
        return A.svg(t, { sw: 4.5 });
      } },

    /* ================= ARPA DI DAVIDE ================= */
    { id: 'realistico-arpa', title: 'Arpa di Davide', level: 2, ref: 'Salmo 33,2', text: 'Lodate il Signore con la cetra, con l’arpa a dieci corde cantate a lui.',
      make() {
        let t = '';
        /* parete, finestra, pavimento */
        t += V.wall(-10, -10, 1010, 760, { rows: 4, seed: 17, w: 300 });
        t += S('34,560! 34,270 70,176 172,124 274,176 310,270 310,560!');
        const win = V.sm('70,560! 70,274 100,202 172,162 244,202 274,274 274,560!', true);
        t += A.path(win) + A.clip(win, A.circle(214, 262, 28) + S('50,440! 110,410 180,428 240,400 300,420! 300,580! 50,580!') + S('50,480! 130,462 220,482 300,466! 300,580! 50,580!') + S('50,522! 120,510 210,528 300,514! 300,580! 50,580!')) + A.open(win);
        t += A.rect(18, 560, 308, 30);
        t += A.rect(-10, 760, 1020, 260) + L('-10,858 1010,858');
        for (const xb of [-150, 110, 370, 630, 890, 1150]) t += L([[500 + (xb - 500) * 0.823, 760], [xb, 1010]]);
        /* tenda */
        t += S('862,-10! 884,200 866,400 892,600 874,772! 1010,792! 1010,-10!') + L('912,-10 928,250 912,500 934,780') + L('960,-10 974,260 960,520 980,786');
        /* sgabello con il rotolo dei salmi */
        for (const [x0, x1] of [[104, 84], [250, 274], [176, 178]]) t += A.path(V.tube([[x0, 726], [x1, 940]], [26, 22]));
        t += S(cat(cz(arc(176, 710, 112, 28, 180, 0)), cz(arc(176, 734, 110, 28, 0, 180)))) + A.ellipse(176, 710, 112, 28);
        t += S('112,686! 242,670! 250,700! 120,716!') + thin(L('138,692 224,681') + L('142,704 228,693'));
        t += A.ellipse(112, 700, 15, 20, -8) + A.ellipse(246, 684, 15, 20, -8);
        /* arpa: corde su fondo chiaro, poi colonna, mensola e cassa */
        t += S('438,520 424,170 500,204 610,212 720,176 806,124 466,866', 'stroke="none"');
        const neck = '420,156 500,204 610,212 720,176 812,110', nk = V.sample(neck, false, 4);
        for (let i = 0; i < 11; i++) {
          const x = 492 + i * 26, top = nk.reduce((b, p) => (Math.abs(p[0] - x) < Math.abs(b[0] - x) ? p : b));
          t += A.open(`M${x} ${n(top[1])}L${x} ${n(134 + (792 - x) * 2.224 + 14)}`, 'stroke-width="4"') + A.dot(x, top[1] - 4, 5.5);
        }
        t += S('792,134! 846,116! 570,898! 462,868!');
        t += A.circle(749, 300, 14) + A.circle(677, 480, 16) + A.circle(601, 670, 18);
        t += A.path(V.tube('452,884 428,520 420,150', [38, 34, 36]));
        t += ribs('452,884 428,520 420,150', [38, 34, 36], [0.1, 0.5, 0.88], 0.2);
        t += A.path(V.tube(neck, [40, 34, 32, 36, 46]));
        t += A.circle(414, 140, 36) + thin(L('414,140 427,134 431,149 418,160 401,153 397,134 412,119 434,123'));
        t += S('428,866! 582,892! 588,930! 422,914!') + S('436,916 432,944 472,948 476,922') + S('540,928 536,954 578,956 582,932');
        return A.svg(t, { sw: 5 });
      } },

    /* ================= MACINA DI PIETRA ================= */
    { id: 'realistico-macina', title: 'Macina di pietra', level: 2, ref: 'Matteo 24,41', text: 'Ogni mattino, nel cortile, la macina girava: dal grano la farina, dalla farina il pane di ogni giorno.',
      make() {
        let t = '';
        /* muro e terra battuta */
        t += V.wall(-10, -10, 1010, 430, { rows: 3, seed: 5, w: 270 });
        t += A.rect(-10, 430, 1020, 590) + L('-10,560 60,556 130,566') + L('840,566 920,556 1010,562') + L('60,556 40,430') + L('920,556 950,430');
        /* sacco di grano */
        t += S('52,650 44,500 82,400 150,372 226,396 268,480 266,640 160,676');
        t += L('100,410 86,520 96,650') + L('160,396 166,520 160,660') + L('216,410 228,520 222,640');
        t += S('112,384 104,340 122,312 156,306 186,318 196,346 186,386 150,376') + S('104,372! 150,360 196,372! 194,394 150,384 106,394');
        /* cesta con le spighe */
        const bk = basket(820, 520, 118, 30, 130, 0.78, 3, 6);
        t += bk.back;
        for (const [x, r, len] of [[770, -104, 210], [812, -88, 230], [858, -72, 210], [890, -58, 180]]) { const e = V.pen(x, 524, 1, r).P(70, 0); t += L([[x, 540], e]) + V.spiga(e[0], e[1], len - 70, r, { awn: 0 }); }
        t += bk.front;
        /* telo sotto la macina */
        t += S('96,742 170,640 330,590 600,588 780,632 870,730 840,838 640,890 330,896 150,846');
        t += L('150,846 220,800 300,790') + L('840,838 780,800 700,792');
        /* pietra di sotto */
        t += S(cat([[180, 640, 1], [180, 722, 1]], arc(470, 722, 290, 92, 180, 0).slice(1, -1), [[760, 722, 1], [760, 640, 1]], arc(470, 640, 290, 92, 0, 180).slice(1, -1)));
        t += A.ellipse(470, 640, 290, 92);
        t += thin(L('250,724 254,760') + L('380,756 378,794') + L('560,758 566,792') + L('690,726 684,762') + L('470,766 474,800'));
        /* pietra di sopra con l'occhio, i solchi e il manico */
        t += S(cat([[208, 500, 1], [208, 610, 1]], arc(470, 610, 262, 83, 180, 0).slice(1, -1), [[732, 610, 1], [732, 500, 1]], arc(470, 500, 262, 83, 0, 180).slice(1, -1)));
        t += thin(L('262,570 266,620') + L('350,596 346,650') + L('470,610 470,668') + L('590,598 596,648') + L('676,574 672,622') + L('300,560 320,580 312,612') + L('620,584 640,600'));
        t += A.ellipse(470, 500, 262, 83);
        for (let i = 0; i < 8; i++) { const a = (i * 45 * PI) / 180; t += L([[470 + Math.cos(a) * 54, 500 + Math.sin(a) * 17], [470 + Math.cos(a) * 262, 500 + Math.sin(a) * 83]]); }
        const eye = V.ell(470, 500, 54, 17);
        t += A.path(eye) + A.clip(eye, A.ellipse(470, 513, 52, 17)) + A.open(eye);
        t += A.path(V.tube([[664, 526], [664, 398]], 36, { end: 'round' })) + L(arc(664, 526, 18, 7, 180, 0)) + thin(L(arc(664, 430, 18, 6, 170, 10)));
        /* farina e ciotola con il grano */
        t += S('318,838! 350,806 400,790 450,800 500,786 560,800 610,792 650,820 668,846! 500,862');
        t += A.ellipse(196, 880, 104, 28);
        t += S(cat([[92, 880, 1], [110, 930], [150, 958], [196, 964], [242, 958], [282, 930], [300, 880, 1]], arc(196, 880, 104, 28, 0, 180).slice(1, -1)));
        t += A.clip(V.ell(196, 880, 104, 28), S('80,884! 130,866 196,858 262,866 312,884! 196,920'));
        t += A.open(V.ell(196, 880, 104, 28));
        return A.svg(t, { sw: 5 });
      } },

    /* ================= TENDA NEL DESERTO ================= */
    { id: 'realistico-tenda', title: 'Tenda nel deserto', level: 2, ref: 'Genesi 18,1', text: 'Abramo sedeva all’ingresso della tenda, nell’ora più calda del giorno, quando arrivarono tre ospiti.',
      make() {
        let t = '';
        /* cielo, dune, palme e albero */
        t += A.circle(170, 140, 54) + V.cloud(360, 190, 260, 90, 6, 5) + V.cloud(700, 130, 240, 84, 11, 5);
        t += S('-10,520! 150,498 330,528 520,504 700,526 860,498 1010,514! 1010,1010! -10,1010!');
        t += A.path(V.tube('906,560 902,500 910,430', [38, 30, 24]));
        t += V.union([V.circ(850, 380, 62), V.circ(930, 350, 70), V.circ(960, 420, 52), V.circ(890, 430, 56), V.circ(900, 300, 50)], 5);
        t += A.path(V.blob(860, 384, 34, 28, 3)) + A.path(V.blob(936, 356, 38, 30, 5)) + A.path(V.blob(912, 432, 34, 24, 8));
        t += A.palm(70, 540, 0.72, 8);
        t += S('-10,612! 80,596 200,610 300,600! 300,640! -10,640!') + S('700,604! 820,594 920,606 1010,598! 1010,640! 700,640!');
        /* corde e picchetti */
        for (const g of [-1, 1]) {
          const k = V.pen(500, 0, 1, 0, g < 0);
          t += k.line('-384,566 -470,684') + k.line('-406,650 -456,770');
          t += A.path(V.tube(k.map('-478,668 -462,708'), 15)) + A.path(V.tube(k.map('-464,754 -448,792'), 15));
        }
        /* interno: fondo, palo, tappeto, cuscini, anfora */
        t += S('330,566! 520,544! 710,566! 700,772! 340,772!');
        t += A.path(V.tube([[520, 546], [520, 742]], 24));
        t += S('392,768! 424,716! 616,716! 648,768!') + L('410,738 630,738') + L('402,752 638,752');
        t += S('430,716 426,676 468,664 506,680 504,716') + S('574,716 566,650 586,612 612,650 606,716') + S('574,612 580,596 596,596 600,612');
        /* pareti di stoffa con le pieghe e la fascia tessuta */
        const wallL = V.sm('84,584! 160,570 240,552 300,560 362,568! 372,640 356,704 368,770! 230,778 104,762! 92,670', true);
        const wallR = V.sm('936,586! 860,570 800,552 740,560 678,568! 668,640 684,704 672,770! 810,778 916,764! 928,672', true);
        t += A.path(wallL) + A.clip(wallL, L('150,560 158,660 146,780') + L('222,544 214,660 226,790') + L('296,548 304,660 292,790') + L('70,690 220,704 380,694') + L('70,728 220,742 380,732')) + A.open(wallL);
        t += A.path(wallR) + A.clip(wallR, L('870,560 862,660 874,780') + L('798,544 806,660 794,790') + L('724,548 716,660 728,790') + L('950,690 800,704 640,694') + L('950,728 800,742 640,732')) + A.open(wallR);
        /* tetto a strisce, teso sui pali */
        const ridge = '84,584! 190,482 296,402! 408,448 520,374! 632,444 744,402! 850,482 936,586!', eave = '84,584! 160,570 240,552! 380,572 520,546! 660,572 800,552! 860,570 936,586!';
        const rp = V.spread(ridge, 10), ep = V.spread(eave, 10);
        const roof = V.sm(cat(V.pts(ridge), V.pts(eave).slice(1, -1).reverse()), true);
        let seams = '';
        for (let i = 1; i < 9; i++) seams += L([[ep[i][0], ep[i][1] + 6], [(ep[i][0] + rp[i][0]) / 2 + 4, (ep[i][1] + rp[i][1]) / 2], [rp[i][0], rp[i][1] - 6]]);
        t += A.path(roof) + A.clip(roof, seams) + A.open(roof);
        /* fuoco, anfora, sassi, ciuffi */
        for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2 + 0.3; t += A.path(V.blob(470 + Math.cos(a) * 92, 894 + Math.sin(a) * 34, 28, 20, i + 2)); }
        t += A.path(V.tube('408,896 470,884 536,902', 24, { start: 'round', end: 'round' })) + A.path(V.tube('420,872 480,900 528,876', 22, { start: 'round', end: 'round' }));
        t += A.path(V.petal(444, 880, 86, 22, -98, { a: 0.4, bend: 8, b0: 0.5 })) + A.path(V.petal(500, 884, 96, 24, -84, { a: 0.4, bend: -10, b0: 0.5 })) + A.path(V.petal(472, 884, 120, 26, -90, { a: 0.42, b0: 0.5 }));
        t += S('742,930 720,880 728,826 754,800 790,800 816,826 824,880 802,930') + S('750,802! 746,778 800,778 794,802!') + L('724,852 772,862 822,852');
        t += A.path(V.blob(170, 900, 60, 36, 7)) + A.path(V.blob(250, 930, 40, 26, 9)) + A.path(V.blob(900, 900, 50, 30, 4));
        t += grass(100, 852, 96, 3) + grass(640, 958, 90, 6);
        return A.svg(t, { sw: 5 });
      } },

    /* ================= MANGIATOIA ================= */
    { id: 'realistico-mangiatoia', title: 'Mangiatoia con la paglia', level: 2, ref: 'Luca 2,7', text: 'Maria avvolse il bambino in fasce e lo pose in una mangiatoia, perché per loro non c’era posto nell’alloggio.',
      make() {
        let t = '';
        /* parete di assi, trave, finestra con la stella */
        for (const x of [70, 250, 370, 484, 600, 672, 792, 930]) t += L([[x, -10], [x + 3, 640]]);
        t += A.rect(-10, 104, 1020, 46);
        t += A.rect(690, 214, 226, 196) + A.rect(714, 238, 178, 148);
        t += A.clip('M714 238H892V386H714Z', A.star(804, 292, 36, 14, 8, 0) + S('700,366! 760,352 830,364 900,350! 900,400! 700,400!')) + A.rect(714, 238, 178, 148, 0, 'fill="none"');
        /* lanterna */
        t += L('180,150 180,214') + S('150,236! 180,212 210,236!') + A.rect(146, 236, 68, 90) + L('168,236 168,326') + L('192,236 192,326') + A.rect(138, 326, 84, 20);
        /* pavimento */
        t += A.rect(-10, 640, 1020, 380);
        /* gambe dietro, paglia, cassa di assi */
        t += A.rect(400, 600, 22, 176);
        t += A.rect(156, 468, 30, 348) + A.rect(826, 478, 28, 350);
        t += A.path(hay(505, 540, 730, 250, 7, 17));
        t += A.path(hay(500, 540, 520, 150, 12, 11));
        t += thin(L('250,470 300,440 360,446') + L('640,440 700,452 750,480') + L('420,470 480,452 540,468') + L('330,500 400,490 440,508') + L('580,500 640,486 700,506') + L('290,392 340,372 384,380') + L('600,372 660,380 700,402'));
        t += S('170,470! 600,520! 600,760! 170,690!') + S('600,520! 840,480! 840,700! 600,760!');
        for (const f of [1 / 3, 2 / 3]) t += L([[170, 470 + 220 * f], [600, 520 + 240 * f]]) + L([[600, 520 + 240 * f], [840, 480 + 220 * f]]);
        t += thin(L('220,500 320,512 430,520') + L('240,580 360,598 520,610') + L('230,650 340,668 470,690') + L('650,560 720,548 800,538') + L('640,640 720,626 800,616') + L('660,712 740,694 810,684'));
        for (const [x, y] of [[196, 500], [196, 572], [196, 646], [572, 544], [572, 620], [572, 700], [628, 542], [628, 620], [628, 700], [816, 510], [816, 584], [816, 656]]) t += A.dot(x, y, 4.5);
        t += A.rect(582, 516, 36, 384);
        /* steli che pendono dal bordo */
        for (const [x, y, r, len] of [[230, 482, 112, 84], [278, 488, 84, 70], [690, 508, 70, 80], [740, 498, 100, 72], [800, 488, 62, 76]]) t += A.path(V.petal(x, y, len, 9, r, { a: 0.4, b0: 0.6 }));
        /* fasce posate sul bordo */
        t += S('300,474 400,452 520,470 548,560 534,662 482,678 424,654 372,670 326,640 310,546') + L('372,666 392,560 382,470') + L('480,674 472,560 486,474');
        /* secchio, mucchio di paglia, steli a terra */
        t += A.ellipse(110, 800, 76, 20);
        const pail = V.sm(cat([[34, 800, 1], [48, 920], [80, 948], [110, 952], [140, 948], [172, 920], [186, 800, 1]], arc(110, 800, 76, 20, 0, 180).slice(1, -1)), true);
        t += A.path(pail) + A.clip(pail, L('62,810 72,960') + L('96,812 100,960') + L('126,812 122,960') + L('158,810 150,960') + L(arc(110, 858, 90, 18, 180, 0)) + L(arc(110, 906, 90, 16, 180, 0))) + A.open(pail);
        t += A.path(hay(850, 950, 240, 130, 23, 8));
        t += thin(L('790,920 830,900 870,912') + L('850,880 880,870 906,890'));
        for (const [x, y, r, s] of [[300, 900, 14, 4], [430, 940, -10, 5], [520, 870, 16, 6], [330, 820, -24, 7]]) t += A.path(V.petal(x, y, 112, 8.5, r, { a: 0.5, bend: s }));
        return A.svg(t, { sw: 5 });
      } },

    /* ================= BARCA IN SECCA ================= */
    { id: 'realistico-barca', title: 'Barca da pesca in secca', level: 3, ref: 'Luca 5,11', text: 'Tirate le barche a terra, lasciarono tutto e lo seguirono.',
      make() {
        let t = '';
        const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
        /* cielo, gabbiani, colline, lago */
        t += V.cloud(36, 132, 200, 72, 4, 4.5) + V.cloud(700, 124, 240, 84, 9, 4.5);
        t += thin(L('206,190 222,176 236,188 252,174 270,186') + L('300,112 314,100 326,110 340,98 354,108'));
        t += S('-10,300! 110,268 250,292 400,266 560,290 720,262 870,286 1010,270! 1010,340! -10,340!');
        t += A.rect(-10, 320, 1020, 170);
        t += S('596,318! 690,318! 676,338 610,338') + S('640,250! 676,310! 640,310!') + S('632,256! 632,310! 606,310!');
        t += L('-10,368 150,362 330,372 520,364 700,374 880,364 1010,370') + L('-10,418 120,412 300,422 500,414 690,424 870,414 1010,420');
        /* sartie */
        t += L('538,84 904,378') + L('538,84 106,446');
        /* spiaggia e rulli di legno */
        t += S('-10,474! 100,464 240,480 400,470 560,482 720,468 880,480 1010,470! 1010,1010! -10,1010!');
        t += A.path(V.tube([[262, 816], [304, 712]], 26)) + A.path(V.tube([[736, 810], [700, 716]], 26));
        t += L('848,790 830,744 858,694 872,626');
        /* scafo: curve del bordo vicino (G), del bordo lontano (F) e della chiglia (K) */
        const G = V.spread('110,470 240,540 420,585 620,580 780,520 900,400', 37), F = V.spread('110,470 250,478 430,490 620,476 780,440 900,400', 37), K = V.spread('130,640 270,715 460,748 640,732 790,684 870,600', 37);
        const P = (C, i) => [C[i][0], C[i][1], 0];
        /* interno: fasciame, costole, banchi */
        t += S(cat(cz(F.map((_, i) => P(F, i))), G.map((_, i) => P(G, i)).reverse().slice(1, -1)));
        for (let i = 6; i <= 30; i += 3) { const a = P(F, i), b = P(G, i), m = mix(a, b, 0.5); t += L([a, [m[0] - 5, m[1]], b]); }
        for (const i of [8, 17, 26]) t += S([[F[i - 1][0], F[i - 1][1] + 15, 1], [F[i + 1][0], F[i + 1][1] + 15, 1], [G[i + 1][0], G[i + 1][1] - 2, 1], [G[i - 1][0], G[i - 1][1] - 2, 1]]);
        /* albero, pennone e vela raccolta */
        t += A.path(V.tube([[508, 548], [524, 300], [538, 78]], [26, 22, 17], { end: 'round' }));
        for (let q = 0; q < 6; q++) { const c = mix([266, 230], [746, 166], (q + 0.5) / 6); t += A.ellipse(c[0] + 3, c[1] + 22, 47, 26, -7.5); }
        t += A.path(V.tube([[250, 232], [770, 162]], 17, { start: 'round', end: 'round' }));
        /* fianco: corsi di fasciame con le giunte */
        t += S(cat(cz(G.map((_, i) => P(G, i))), cz(K.map((_, i) => P(K, i)).reverse())));
        for (let j = 1; j < 6; j++) { const pts = []; for (let i = 0; i <= 36; i += 3) pts.push(mix(P(G, i), P(K, i), j / 6)); t += L(pts); }
        for (const [j, i] of [[0, 7], [0, 19], [0, 29], [1, 11], [1, 24], [2, 5], [2, 16], [2, 30], [3, 9], [3, 22], [4, 14], [4, 27], [5, 8], [5, 20]]) t += L([mix(P(G, i), P(K, i), j / 6), mix(P(G, i), P(K, i), (j + 1) / 6)]);
        t += A.band(V.sm(G.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1]])), 15, 4.5);
        t += A.path(V.tube('908,362 900,400 888,500 870,608', [24, 26, 34, 46], { start: 'round' })) + A.path(V.tube('100,438 110,470 122,560 130,648', [24, 26, 34, 44], { start: 'round' }));
        /* ancora */
        const an = V.pen(850, 800, 1, 16);
        t += A.path(V.tube(an.map('-72,104 -42,146 0,158 42,146 72,104'), 18)) + an.shape('-90,112! -62,74! -52,116!') + an.shape('90,112! 62,74! 52,116!');
        t += A.path(V.tube(an.map('0,0 0,150'), 18)) + A.path(V.tube(an.map('-54,20 54,20'), 16, { start: 'round', end: 'round' })) + an.circle(0, -14, 19);
        /* cesta con i pesci */
        const bk = basket(560, 800, 100, 26, 92, 0.8, 2, 5);
        t += bk.back + fish(V.pen(530, 784, 0.7, -64)) + fish(V.pen(596, 780, 0.7, -112, true)) + bk.front;
        /* pesci sulla sabbia, remo, sassi, ciuffi */
        t += fish(V.pen(200, 840, 0.95, -6));
        t += A.path(V.tube([[440, 950], [760, 926]], 17, { end: 'round' })) + A.path(V.petal(450, 949, 190, 27, 175.5, { a: 0.55, tip: 'round', b0: 0.3 }));
        for (const [x, y, rx, ry, sd] of [[66, 700, 34, 22, 3], [410, 850, 30, 20, 5], [716, 846, 28, 18, 7], [950, 700, 32, 22, 9], [930, 950, 34, 22, 11], [90, 940, 36, 22, 13], [700, 962, 22, 14, 15], [404, 780, 24, 16, 17]]) t += A.path(V.blob(x, y, rx, ry, sd));
        t += grass(946, 660, 90, 7, 4.5);
        return A.svg(t, { sw: 4.5 });
      } },

    /* ================= POZZO DI PIETRA ================= */
    { id: 'realistico-pozzo', title: 'Pozzo di pietra', level: 3, ref: 'Giovanni 4,14', text: '«Chi berrà dell’acqua che io gli darò non avrà più sete», disse Gesù alla donna presso il pozzo.',
      make() {
        let t = '';
        const E = (cy, a, rx, ry) => [480 + Math.cos((a * PI) / 180) * (rx || 230), cy + Math.sin((a * PI) / 180) * (ry || 62)];
        /* cielo, colline, casa, palma */
        t += V.cloud(300, 120, 220, 78, 5, 4.5) + V.cloud(760, 190, 200, 70, 8, 4.5);
        t += S('-10,476! 110,440 260,468 400,444 560,470 700,446 760,456! 760,560! -10,560!');
        t += S('742,548! 742,330! 1010,318! 1010,548!') + L('742,362 1010,350') + S('822,548! 822,452 858,420 894,452 894,548!') + A.rect(930, 392, 50, 58);
        t += S('-10,540! 200,532 420,540 760,536 1010,544! 1010,1010! -10,1010!');
        const trunk = '112,548 122,400 150,250', tw = [36, 30, 24];
        for (const [r, len, b] of [[-168, 150, -40], [-12, 150, 40], [-140, 170, -34], [-40, 170, 34], [-112, 160, -18], [-68, 160, 18], [-90, 150, 0]]) t += A.path(V.petal(150, 246, len, 21, r, { a: 0.42, bend: b }));
        t += A.path(V.tube(trunk, tw)) + ribs(trunk, tw, [0.12, 0.25, 0.38, 0.51, 0.64, 0.77, 0.9], -0.3);
        t += A.circle(150, 250, 20);
        /* pietre a terra */
        for (const [x, y, rx, ry, sd] of [[130, 900, 70, 24, 3], [300, 952, 64, 20, 5], [86, 800, 54, 20, 7], [700, 954, 66, 20, 9], [930, 930, 60, 22, 11], [190, 720, 46, 17, 15]]) t += A.path(V.blob(x, y, rx, ry, sd));
        /* muro tondo del pozzo: filari e giunti */
        const wall = V.sm(cat([[250, 614, 1], [250, 880, 1]], arc(480, 880, 230, 62, 180, 0).slice(1, -1), [[710, 880, 1], [710, 614, 1]]), true);
        let wj = '';
        for (let i = 1; i < 5; i++) wj += L(arc(480, 614 + 53.2 * i, 230, 62, 180, 0));
        for (let i = 0; i < 5; i++) for (const a of i % 2 ? [42, 66, 90, 114, 138] : [30, 54, 78, 102, 126, 150]) { const p = E(614 + 53.2 * i, a), q = E(614 + 53.2 * (i + 1), a); wj += L([p, q]); }
        t += A.path(wall) + A.clip(wall, wj) + A.open(wall);
        /* vera: faccia davanti e anello di sopra */
        t += S(cat([[250, 580, 1], [250, 614, 1]], arc(480, 614, 230, 62, 180, 0).slice(1, -1), [[710, 614, 1], [710, 580, 1]], arc(480, 580, 230, 62, 0, 180).slice(1, -1)));
        for (const a of [18, 42, 66, 90, 114, 138, 162]) t += L([E(580, a), E(614, a)]);
        t += A.ellipse(480, 580, 230, 62);
        for (let a = 18; a < 360; a += 24) t += L([E(580, a), E(576, a, 160, 38)]);
        const hole = V.ell(480, 576, 160, 38);
        t += A.path(hole) + A.clip(hole, L('404,530 404,600') + L('480,530 480,600') + L('556,530 556,600') + A.ellipse(480, 626, 160, 38)) + A.open(hole);
        /* secchio appeso */
        t += A.path(V.tube([[476, 350], [476, 454]], 14));
        t += L('420,476 440,448 476,438 512,448 532,476');
        t += A.ellipse(476, 476, 58, 14);
        const pail = V.sm(cat([[418, 476, 1], [426, 540], [446, 572], [476, 578], [506, 572], [526, 540], [534, 476, 1]], arc(476, 476, 58, 14, 0, 180).slice(1, -1)), true);
        t += A.path(pail) + A.clip(pail, L('442,470 450,590') + L('465,470 468,590') + L('488,470 485,590') + L('511,470 503,590') + L(arc(476, 500, 70, 14, 180, 0)) + L(arc(476, 532, 70, 13, 180, 0))) + A.open(pail);
        /* pali, trave, rullo con la corda, manovella */
        t += A.band('M728 330L770 330L770 404L812 404', 14, 5);
        t += S('272,306! 692,306! 692,354! 272,354!');
        for (let k = 0; k < 7; k++) t += L([[396 + k * 25, 306], [404 + k * 25, 354]]);
        t += A.rect(234, 224, 38, 352) + A.rect(690, 224, 38, 352);
        t += thin(L('246,250 250,400 246,550') + L('708,250 712,400 708,550'));
        t += A.rect(206, 188, 550, 38) + A.dot(253, 207, 5.5) + A.dot(709, 207, 5.5) + thin(L('300,202 420,198 560,204 680,200'));
        /* anfora */
        t += A.path(V.tube('846,706 780,712 800,792', 15)) + A.path(V.tube('854,706 920,712 900,792', 15));
        t += S('818,902 792,840 800,770 828,730 872,730 900,770 908,840 882,902') + S('828,732! 834,694 824,668! 876,668! 866,694 872,732!');
        t += L('794,800 850,812 906,800') + L('796,850 850,862 904,850');
        /* ciuffi */
        t += grass(150, 640, 90, 3, 4.5) + grass(936, 700, 90, 5, 4.5);
        return A.svg(t, { sw: 4.5 });
      } },

    /* ================= PORTA ANTICA ================= */
    { id: 'realistico-porta', title: 'Porta antica', level: 3, ref: 'Apocalisse 3,20', text: '«Ecco, sto alla porta e busso. Se qualcuno ascolta la mia voce e mi apre, io entrerò da lui».',
      make() {
        let t = '';
        const R = (a, r) => [500 + Math.cos((a * PI) / 180) * r, 420 + Math.sin((a * PI) / 180) * r];
        /* muro di pietra e selciato */
        t += V.wall(-10, -10, 1010, 880, { rows: 8, seed: 12, w: 200 });
        t += A.rect(-10, 880, 1020, 140);
        /* cornice di pietra: stipiti e arco a conci */
        t += S(cat([[230, 880, 1], [230, 420, 1]], arc(500, 420, 270, 270, 180, 360).slice(1, -1), [[770, 420, 1], [770, 880, 1]]));
        for (let k = 1; k < 11; k++) t += L([R(180 + (k * 180) / 11, 200), R(180 + (k * 180) / 11, 270)]);
        for (const y of [420, 512, 604, 696, 788]) t += L([[230, y], [300, y]]) + L([[700, y], [770, y]]);
        /* porta di assi a due battenti */
        const door = V.sm(cat([[300, 880, 1], [300, 420, 1]], arc(500, 420, 200, 200, 180, 360).slice(1, -1), [[700, 420, 1], [700, 880, 1]]), true);
        let dl = L('290,420 710,420');
        for (const x of [350, 400, 450, 550, 600, 650]) dl += L([[x, 200], [x, 890]]);
        t += A.path(door) + A.clip(door, dl + A.open('M500 200L500 890', 'stroke-width="8"')) + A.open(door);
        /* bandelle di ferro, serratura, anello */
        for (const y of [520, 660, 800]) {
          t += S([[300, y - 15, 1], [428, y - 15, 1], [452, y, 1], [428, y + 15, 1], [300, y + 15, 1]]) + S([[700, y - 15, 1], [572, y - 15, 1], [548, y, 1], [572, y + 15, 1], [700, y + 15, 1]]);
          for (const x of [322, 366, 410, 590, 634, 678]) t += A.dot(x, y, 4.5);
        }
        t += A.rect(458, 566, 34, 60) + A.dot(475, 586, 5.5) + S('472,588! 478,588! 481,608! 469,608!', 'fill="#111"');
        t += A.dot(540, 574, 6.5) + A.circle(540, 598, 21, 'fill="none" stroke-width="7"');
        /* gradini */
        t += S('282,880! 718,880! 736,902! 264,902!') + A.rect(264, 902, 472, 40) + L('380,902 380,942') + L('500,902 500,942') + L('620,902 620,942');
        t += S('232,942! 768,942! 790,964! 210,964!') + A.rect(210, 964, 580, 56) + L('340,964 340,1010') + L('470,964 470,1010') + L('600,964 600,1010') + L('710,964 710,1010');
        /* vaso con la pianta (a sinistra) */
        t += A.path(V.tube('110,800 108,720 100,650', 12));
        for (const [x, y, r, len] of [[108, 770, -160, 100], [110, 750, -22, 100], [104, 700, -140, 104], [102, 690, -42, 104], [100, 652, -92, 110]]) t += V.leaf(x, y, len, 25, r, { veins: 0 });
        t += S('52,826! 60,930 80,958 110,962 140,958 160,930 168,826!') + S('44,800! 176,800! 176,828! 44,828!') + L('64,880 110,890 156,880');
        /* anfora grande (a destra) */
        t += S('862,958 836,890 846,810 876,766 924,766 954,810 964,890 938,958') + S('876,768! 884,726 872,700! 928,700! 916,726 924,768!');
        t += L('840,846 900,858 960,846') + A.path(V.tube('878,734 838,752 842,812', 15)) + A.path(V.tube('922,734 962,752 958,812', 15));
        /* lanterna sul muro */
        t += A.band('M960 300L890 300L890 330', 12, 5);
        t += S('862,356! 890,328 918,356!') + A.rect(858, 356, 64, 92) + L('880,356 880,448') + L('900,356 900,448') + A.rect(850, 448, 80, 20);
        /* vite sopra l'arco con il grappolo */
        t += A.path(V.tube('214,880 196,640 204,400 250,230 360,130 520,96 650,118', [20, 18, 16, 14, 13, 12, 12], { end: 'round' }));
        t += L('650,118 690,128 712,150');
        for (const [x, y, s, r] of [[186, 440, 1.3, -78], [216, 280, 1.3, -38], [330, 150, 1.3, 32], [470, 110, 1.25, 168], [596, 112, 1.25, 24]]) t += vine(x, y, s, r);
        for (const [x, y] of [[668, 172], [712, 172], [756, 174], [690, 210], [734, 212], [712, 250]]) t += A.circle(x, y, 26);
        return A.svg(t, { sw: 4.5 });
      } }
  ]);
})();
