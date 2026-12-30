/* Arca dei Colori — stile Mosaico.
   Pagine fatte di tessere, come gli antichi pavimenti (Tabga, Ravenna, Aquileia): il soggetto e lo sfondo sono
   divisi in piastrelle chiuse, tutte da colorare, separate da fughe sempre uguali.

   La prima parte del file è un piccolo "laboratorio delle tessere" (A.tessere, usato anche da js/stili/vetrate.js):
     1. si prepara un reticolo di fughe (quadrati, mattoni, squame, esagoni, cocci…);
     2. lo si ritaglia con precisione contro le sagome (T.clip): le fughe finiscono esatte sul contorno;
     3. si disegnano file di tessere che seguono il contorno, dentro e fuori (T.sdf, T.iso, T.cuts);
     4. si controlla il risultato come farà l'app (T.clean): ogni tessera troppo piccola o troppo sottile
        viene unita alla vicina togliendo la fuga che le separa. Così non restano schegge.
   Tutto è ripetibile: i numeri "a caso" vengono da A.rng. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, S = ADC.Soggetti, n = A.n, PI = Math.PI, hyp = Math.hypot;
  const T = (A.tessere = {});

  /* =====================================================================================
     TRACCIATI
     Una "fuga" (edge) è una lista di punti [[x, y], …]; se ha la proprietà s = 1 va disegnata come curva morbida.
     ===================================================================================== */
  const pt = (p) => n(p[0]) + ' ' + n(p[1]);
  T.line = (pts) => 'M' + pts.map(pt).join('L');
  /* curva morbida che passa per i punti (Catmull-Rom) */
  T.curve = function (pts, closed) {
    const N = pts.length;
    if (N < 3) return T.line(pts) + (closed ? 'Z' : '');
    const P = (i) => (closed ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
    let d = 'M' + pt(pts[0]);
    for (let i = 0, M = closed ? N : N - 1; i < M; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += 'C' + n(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + n(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        n(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + n(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + pt(p2);
    }
    return d + (closed ? 'Z' : '');
  };
  /* tutte le fughe in un solo tracciato */
  T.d = (edges) => edges.map((e) => (e.s && e.length > 2 ? T.curve(e) : T.line(e))).join('');
  const smooth = (e) => { e.s = 1; return e; };
  const loopOf = (poly) => poly.concat([poly[0]]);
  T.smooth = smooth;
  T.loop = loopOf;
  const plen = (e) => { let L = 0; for (let i = 1; i < e.length; i++) L += hyp(e[i][0] - e[i - 1][0], e[i][1] - e[i - 1][1]); return L; };
  T.len = plen;

  /* spezza un tracciato (comandi assoluti M L C Q Z) in poligoni di punti */
  T.flat = function (d, step) {
    step = step || 7;
    const out = [];
    let cur = null, x = 0, y = 0;
    d.replace(/([MLCQZ])([^MLCQZ]*)/g, (m, cmd, args) => {
      if (cmd === 'Z') return '';
      const v = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
      if (cmd === 'M') { cur = []; out.push(cur); }
      if (cmd === 'M' || cmd === 'L') for (let i = 0; i + 1 < v.length; i += 2) { x = v[i]; y = v[i + 1]; cur.push([x, y]); }
      else if (cmd === 'C') for (let i = 0; i + 5 < v.length; i += 6) {
        const L = hyp(v[i] - x, v[i + 1] - y) + hyp(v[i + 2] - v[i], v[i + 3] - v[i + 1]) + hyp(v[i + 4] - v[i + 2], v[i + 5] - v[i + 3]);
        const k = Math.max(2, Math.min(24, Math.ceil(L / step)));
        for (let j = 1; j <= k; j++) {
          const t = j / k, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
          cur.push([a * x + b * v[i] + c * v[i + 2] + e * v[i + 4], a * y + b * v[i + 1] + c * v[i + 3] + e * v[i + 5]]);
        }
        x = v[i + 4]; y = v[i + 5];
      } else if (cmd === 'Q') for (let i = 0; i + 3 < v.length; i += 4) {
        const L = hyp(v[i] - x, v[i + 1] - y) + hyp(v[i + 2] - v[i], v[i + 3] - v[i + 1]);
        const k = Math.max(2, Math.min(24, Math.ceil(L / step)));
        for (let j = 1; j <= k; j++) {
          const t = j / k, u = 1 - t;
          cur.push([u * u * x + 2 * u * t * v[i] + t * t * v[i + 2], u * u * y + 2 * u * t * v[i + 1] + t * t * v[i + 3]]);
        }
        x = v[i + 2]; y = v[i + 3];
      }
      return '';
    });
    return out.map((p) => {
      const q = p.filter((a, i) => i === 0 || hyp(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) > 0.01);
      if (q.length > 2 && hyp(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < 0.01) q.pop();
      return q;
    });
  };
  /* poligoni semplici */
  T.rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  T.circle = function (cx, cy, r, k) {
    const out = [];
    k = k || Math.max(24, Math.round(r / 3.2));
    for (let i = 0; i < k; i++) out.push([cx + Math.cos((i / k) * 2 * PI) * r, cy + Math.sin((i / k) * 2 * PI) * r]);
    return out;
  };
  function bbox(poly) {
    if (poly.bb) return poly.bb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of poly) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    return (poly.bb = [x0, y0, x1, y1]);
  }
  T.bbox = function (polys) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of polys) { const b = bbox(p); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
    return [x0, y0, x1, y1];
  };
  T.area = function (poly) {
    let a = 0;
    for (let i = 0, N = poly.length; i < N; i++) { const p = poly[i], q = poly[(i + 1) % N]; a += p[0] * q[1] - q[0] * p[1]; }
    return a / 2;
  };
  /* il punto è dentro il poligono? */
  T.inside = function (poly, x, y) {
    const b = bbox(poly);
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
    let c = false;
    for (let i = 0, N = poly.length, j = N - 1; i < N; j = i++) {
      const p = poly[i], q = poly[j];
      if ((p[1] > y) !== (q[1] > y) && x < p[0] + ((y - p[1]) * (q[0] - p[0])) / (q[1] - p[1])) c = !c;
    }
    return c;
  };
  /* dentro un numero dispari di poligoni (sagome con buchi) */
  T.odd = function (polys, x, y) { let c = false; for (const p of polys) if (T.inside(p, x, y)) c = !c; return c; };
  /* dentro almeno un poligono */
  T.any = function (polys, x, y) { for (const p of polys) if (T.inside(p, x, y)) return true; return false; };

  /* punti (parametro t fra 0 e 1) in cui il segmento a-b attraversa il poligono */
  function crossings(a, b, poly, out, sines) {
    const bb = bbox(poly);
    if (Math.max(a[0], b[0]) < bb[0] || Math.min(a[0], b[0]) > bb[2] || Math.max(a[1], b[1]) < bb[1] || Math.min(a[1], b[1]) > bb[3]) return;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    for (let i = 0, N = poly.length; i < N; i++) {
      const p = poly[i], q = poly[(i + 1) % N], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
      if (den > -1e-9 && den < 1e-9) continue;
      const wx = p[0] - a[0], wy = p[1] - a[1], t = (wx * ey - wy * ex) / den, u = (wx * dy - wy * dx) / den;
      if (t > 1e-6 && t < 1 - 1e-6 && u >= 0 && u <= 1) { out.push(t); if (sines) sines.push(Math.abs(den) / (hyp(dx, dy) * hyp(ex, ey))); }
    }
  }
  /* Ritaglia le fughe: resta solo la parte per cui test(x, y) è vero. polys = i poligoni che fanno da confine
     (le fughe vengono spezzate dove li attraversano). I mozziconi più corti di minLen spariscono. */
  T.clip = function (edges, polys, test, minLen) {
    minLen = minLen == null ? 12 : minLen;
    const out = [];
    for (const e of edges) {
      let cur = null, cut = false, graze = false;
      /* un pezzetto tagliato da tutte e due le parti e corto non serve; un mozzicone che parte da un incrocio invece chiude bene la tessera */
      const flush = (endCut, sn) => {
        if (cur) {
          if (endCut && sn < 0.27) graze = true;
          if (!(cut && endCut) || plen(cur) >= minLen) { if (e.s) cur.s = 1; if (graze && plen(cur) >= minLen) cur.graze = 1; out.push(cur); }
          cur = null;
        }
        cut = true; graze = false;
      };
      for (let i = 0; i + 1 < e.length; i++) {
        const a = e[i], b = e[i + 1], ts = [], sn = [];
        for (const p of polys) crossings(a, b, p, ts, sn);
        const ord = ts.map((t, k) => k).sort((x, y) => ts[x] - ts[y]), tt = [0].concat(ord.map((k) => ts[k]), [1]), ss = [1].concat(ord.map((k) => sn[k]), [1]);
        for (let k = 0; k + 1 < tt.length; k++) {
          const t0 = tt[k], t1 = tt[k + 1];
          if (t1 - t0 < 1e-7) continue;
          const tm = (t0 + t1) / 2;
          if (test(a[0] + (b[0] - a[0]) * tm, a[1] + (b[1] - a[1]) * tm)) {
            const p1 = t1 === 1 ? b : [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
            if (cur) cur.push(p1);
            else {
              cur = [t0 === 0 ? a : [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], p1];
              if (i === 0 && t0 === 0) cut = false;
              if (t0 > 0 && ss[k] < 0.27) graze = true;
            }
          } else flush(true, ss[k]);
        }
      }
      flush(false, 1);
    }
    return out;
  };

  /* =====================================================================================
     DISTANZA DALLE SAGOME (per le file di tessere che seguono il contorno)
     ===================================================================================== */
  /* Campo delle distanze dai poligoni su una griglia: negativo dentro (almeno uno dei poligoni), positivo fuori. */
  T.sdf = function (polys, o) {
    o = o || {};
    const h = o.h || 10, pad = o.pad || 140, bb = T.bbox(polys);
    const x0 = Math.floor((bb[0] - pad) / h) * h, y0 = Math.floor((bb[1] - pad) / h) * h;
    const nx = Math.ceil((bb[2] + pad - x0) / h) + 1, ny = Math.ceil((bb[3] + pad - y0) / h) + 1;
    let ns = 0;
    for (const p of polys) ns += p.length;
    const sg = new Float64Array(ns * 5), ends = [], boxes = polys.map(bbox);
    let k = 0;
    for (const p of polys) {
      for (let i = 0, N = p.length; i < N; i++) {
        const a = p[i], b = p[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
        sg[k++] = a[0]; sg[k++] = a[1]; sg[k++] = dx; sg[k++] = dy; sg[k++] = L2 > 1e-12 ? 1 / L2 : 0;
      }
      ends.push(k);
    }
    const v = new Float32Array(nx * ny);
    let min = 1e9;
    for (let j = 0; j < ny; j++) {
      const y = y0 + j * h + 0.013;
      for (let i = 0; i < nx; i++) {
        const x = x0 + i * h + 0.007;
        let best = 1e18, any = false, s = 0;
        for (let e = 0; e < ends.length; e++) {
          const end = ends[e], bx = boxes[e];
          const ox = x < bx[0] ? bx[0] - x : x > bx[2] ? x - bx[2] : 0, oy = y < bx[1] ? bx[1] - y : y > bx[3] ? y - bx[3] : 0;
          if (ox * ox + oy * oy >= best) { s = end; continue; }
          let ins = false;
          for (; s < end; s += 5) {
            const ax = sg[s], ay = sg[s + 1], dx = sg[s + 2], dy = sg[s + 3], px = x - ax, py = y - ay;
            let t = (px * dx + py * dy) * sg[s + 4];
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const ex = px - t * dx, ey = py - t * dy, d2 = ex * ex + ey * ey;
            if (d2 < best) best = d2;
            if ((ay > y) !== (ay + dy > y) && x < ax + ((y - ay) * dx) / dy) ins = !ins;
          }
          if (ins) any = true;
        }
        const d = (any ? -1 : 1) * Math.sqrt(best);
        v[j * nx + i] = d;
        if (d < min) min = d;
      }
    }
    const F = { x0, y0, h, nx, ny, v, min };
    /* valore in un punto qualsiasi (lontano dalla griglia: molto fuori) */
    F.at = function (x, y) {
      const fx = (x - x0) / h, fy = (y - y0) / h, i = Math.floor(fx), j = Math.floor(fy);
      if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) return 1e4;
      const tx = fx - i, ty = fy - j, q = j * nx + i;
      return (v[q] * (1 - tx) + v[q + 1] * tx) * (1 - ty) + (v[q + nx] * (1 - tx) + v[q + nx + 1] * tx) * ty;
    };
    /* direzione in cui la distanza cresce */
    F.grad = function (x, y) {
      const e = h * 0.6, gx = F.at(x + e, y) - F.at(x - e, y), gy = F.at(x, y + e) - F.at(x, y - e), L = hyp(gx, gy) || 1;
      return [gx / L, gy / L];
    };
    return F;
  };

  /* ricampiona un anello chiuso a passi uguali */
  function resample(loop, ds) {
    const N = loop.length, cum = [0];
    for (let i = 0; i < N; i++) { const a = loop[i], b = loop[(i + 1) % N]; cum.push(cum[i] + hyp(b[0] - a[0], b[1] - a[1])); }
    const P = cum[N], k = Math.max(8, Math.round(P / ds)), out = [];
    let j = 0;
    for (let i = 0; i < k; i++) {
      const s = (i / k) * P;
      while (cum[j + 1] < s) j++;
      const a = loop[j], b = loop[(j + 1) % N], t = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    out.per = P;
    return out;
  }
  /* Linee di livello del campo: gli anelli chiusi dove la distanza vale `level`.
     Ogni anello è una lista di punti a passo regolare, con .per (perimetro) e .area. */
  T.iso = function (F, level, o) {
    o = o || {};
    const nx = F.nx, ny = F.ny, v = F.v, h = F.h, NN = nx * ny;
    const pts = new Map(), link = new Map();
    const H = (i, j) => {
      const key = j * nx + i;
      if (!pts.has(key)) { const a = v[key] - level, b = v[key + 1] - level; pts.set(key, [F.x0 + (i + a / (a - b)) * h, F.y0 + j * h]); }
      return key;
    };
    const V = (i, j) => {
      const key = NN + j * nx + i;
      if (!pts.has(key)) { const a = v[j * nx + i] - level, b = v[(j + 1) * nx + i] - level; pts.set(key, [F.x0 + i * h, F.y0 + (j + a / (a - b)) * h]); }
      return key;
    };
    const join = (a, b) => {
      if (!link.has(a)) link.set(a, []);
      if (!link.has(b)) link.set(b, []);
      link.get(a).push(b); link.get(b).push(a);
    };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const q = j * nx + i, a = v[q] < level, b = v[q + 1] < level, c = v[q + nx + 1] < level, d = v[q + nx] < level;
      const idx = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const top = () => H(i, j), bot = () => H(i, j + 1), lef = () => V(i, j), rig = () => V(i + 1, j);
      switch (idx) {
        case 1: case 14: join(lef(), bot()); break;
        case 2: case 13: join(bot(), rig()); break;
        case 3: case 12: join(lef(), rig()); break;
        case 4: case 11: join(top(), rig()); break;
        case 6: case 9: join(top(), bot()); break;
        case 7: case 8: join(top(), lef()); break;
        default: {
          const mid = (v[q] + v[q + 1] + v[q + nx] + v[q + nx + 1]) / 4 < level;
          if ((idx === 5) === mid) { join(top(), lef()); join(bot(), rig()); } else { join(top(), rig()); join(lef(), bot()); }
        }
      }
    }
    const seen = new Set(), loops = [];
    for (const start of link.keys()) {
      if (seen.has(start)) continue;
      const keys = [];
      let prev = -1, cur = start, ok = true;
      while (!seen.has(cur)) {
        seen.add(cur); keys.push(cur);
        const l = link.get(cur);
        if (l.length !== 2) { ok = false; break; }
        const nxt = l[0] === prev ? l[1] : l[0];
        prev = cur; cur = nxt;
      }
      if (!ok || keys.length < 6) continue;
      let loop = keys.map((key) => pts.get(key));
      /* una passata di lisciatura, poi passo regolare */
      const N = loop.length;
      loop = loop.map((p, i) => { const a = loop[(i + N - 1) % N], b = loop[(i + 1) % N]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
      loop = resample(loop, o.ds || 13);
      loop.area = Math.abs(T.area(loop));
      if (loop.area < (o.minArea == null ? 500 : o.minArea)) continue;
      loops.push(loop);
    }
    return loops;
  };

  /* primo punto in cui la semiretta p + t·dir (0 < t ≤ maxT) incontra uno dei poligoni; -1 se non lo incontra */
  function hit(p, dir, maxT, polys) {
    let best = -1;
    const b = [p[0] + dir[0] * maxT, p[1] + dir[1] * maxT], ts = [];
    for (const poly of polys) crossings(p, b, poly, ts);
    for (const t of ts) if (best < 0 || t < best) best = t;
    return best < 0 ? -1 : best * maxT;
  }
  /* se vicino al punto c'è uno spigolo vivo del poligono, restituisce lo spigolo (i tagli finiscono giusti sulle punte) */
  function snap(p, polys, r) {
    let best = p, bd = r;
    for (const poly of polys) {
      const bb = bbox(poly), N = poly.length;
      if (p[0] < bb[0] - r || p[0] > bb[2] + r || p[1] < bb[1] - r || p[1] > bb[3] + r) continue;
      for (let i = 0; i < N; i++) {
        const v = poly[i], d = hyp(v[0] - p[0], v[1] - p[1]);
        if (d >= bd) continue;
        const a = poly[(i + N - 1) % N], c = poly[(i + 1) % N], ux = v[0] - a[0], uy = v[1] - a[1], wx = c[0] - v[0], wy = c[1] - v[1];
        if ((ux * wx + uy * wy) / ((hyp(ux, uy) || 1) * (hyp(wx, wy) || 1)) < 0.84) { bd = d; best = v; }
      }
    }
    return best;
  }
  /* Tagli che dividono in tessere la fascia fra due linee di livello (lo < hi).
     L = lunghezza delle tessere, misurata a metà fascia. o.lo / o.hi: i poligoni dei due bordi, se già pronti
     (per il livello 0 conviene passare il contorno vero). o.phase sposta i tagli (0–1), o.rng li rende un po' irregolari. */
  T.cuts = function (F, lo, hi, L, o) {
    o = o || {};
    const half = (hi - lo) / 2, reach = half + (o.ext || 16), out = [];
    const loP = o.lo || T.iso(F, lo), hiP = o.hi || T.iso(F, hi);
    for (const loop of T.iso(F, (lo + hi) / 2, { ds: 6, minArea: 0 })) {
      const N = loop.length, k = Math.max(o.min == null ? 2 : o.min, Math.round(loop.per / L));
      for (let i = 0; i < k; i++) {
        const f = ((i + (o.phase || 0) + (o.rng ? o.rng.range(-0.16, 0.16) : 0)) / k) * N;
        const j = ((Math.floor(f) % N) + N) % N, t = f - Math.floor(f), a = loop[j], b = loop[(j + 1) % N];
        const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], g = F.grad(p[0], p[1]);
        const tHi = hit(p, g, reach, hiP), tLo = hit(p, [-g[0], -g[1]], reach, loP);
        if (tHi < 0 || tLo < 0) continue;
        out.push([snap([p[0] - g[0] * tLo, p[1] - g[1] * tLo], loP, 10), snap([p[0] + g[0] * tHi, p[1] + g[1] * tHi], hiP, 10)]);
      }
    }
    return out;
  };
  /* File di tessere DENTRO una sagoma: anelli a distanza w, 2w, … dal contorno, finché c'è posto.
     Restituisce { loops: gli anelli (da disegnare), cuts: i tagli, core: gli anelli più interni }. */
  T.inset = function (F, polys, w, L, o) {
    o = o || {};
    const loops = [], cuts = [];
    let prev = polys, core = [];
    for (let k = 1; k <= (o.max || 6); k++) {
      const lv = T.iso(F, -k * w).filter((l) => l.area > (o.minCore || 1500) && l.area / l.per > (o.minThin || 9) && (!o.within || T.any(o.within, l[0][0], l[0][1])));
      if (lv.length) {
        const c = T.cuts(F, -k * w, -(k - 1) * w, L, { lo: lv, hi: prev, phase: k % 2 ? 0 : 0.5, rng: o.rng });
        for (const e of c) cuts.push(e);
        for (const l of lv) loops.push(l);
        core = lv; prev = lv;
      } else break;
    }
    return { loops, cuts, core };
  };
  /* File di tessere FUORI dalla sagoma: `count` anelli larghi w. Restituisce { levels: [anelli per livello], cuts, cover }
     (cover = gli anelli più esterni: oltre comincia il campo). */
  T.outset = function (F, polys, count, w, L, o) {
    o = o || {};
    const levels = [], cuts = [];
    let prev = polys;
    for (let k = 1; k <= count; k++) {
      const lv = T.iso(F, k * w);
      const c = T.cuts(F, (k - 1) * w, k * w, L, { lo: prev, hi: lv, phase: k % 2 ? 0 : 0.5, rng: o.rng, min: o.min });
      for (const e of c) cuts.push(e);
      levels.push(lv); prev = lv;
    }
    return { levels, cuts, cover: prev };
  };
  /* tagli paralleli (ogni L) attraverso un poligono, messi di traverso rispetto al suo lato lungo */
  T.slices = function (poly, L) {
    const N = poly.length;
    let mx = 0, my = 0;
    for (const p of poly) { mx += p[0] / N; my += p[1] / N; }
    let sxx = 0, sxy = 0, syy = 0;
    for (const p of poly) { const dx = p[0] - mx, dy = p[1] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
    const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ux = Math.cos(th), uy = Math.sin(th);
    let lo = 1e9, hi = -1e9, wd = 0;
    for (const p of poly) { const s = (p[0] - mx) * ux + (p[1] - my) * uy, w = Math.abs(-(p[0] - mx) * uy + (p[1] - my) * ux); lo = Math.min(lo, s); hi = Math.max(hi, s); wd = Math.max(wd, w); }
    const k = Math.round((hi - lo) / L), out = [];
    for (let i = 1; i < k; i++) {
      const s = lo + ((hi - lo) * i) / k, cx = mx + ux * s, cy = my + uy * s;
      out.push([[cx + uy * (wd + 20), cy - ux * (wd + 20)], [cx - uy * (wd + 20), cy + ux * (wd + 20)]]);
    }
    return T.clip(out, [poly], (x, y) => T.inside(poly, x, y), 14);
  };

  /* =====================================================================================
     CONTROLLO DELLE TESSERE
     ===================================================================================== */
  let rb = null;
  /* Controlla le zone come farà l'app e toglie le fughe che lasciano tessere troppo piccole o sottili.
     fixed = linee che non si toccano (contorni, cornici); cand = fughe che si possono togliere.
     o.area = area minima di una tessera (unità al quadrato), o.thin = snellezza minima (area / bordo). */
  T.clean = function (fixed, cand, o) {
    o = o || {};
    const q = o.q || 2.5, W = Math.ceil(1000 / q) + 1, NP = W * W;
    const minA = (o.area || 700) / (q * q), minT = (o.thin || 7.5) / q;
    if (!rb || rb.W !== W) rb = { W, base: new Int32Array(NP), buf: new Int32Array(NP), lab: new Int32Array(NP), stack: new Int32Array(NP) };
    const base = rb.base, buf = rb.buf, lab = rb.lab, stack = rb.stack;
    /* le linee fisse non vengono mai coperte; le fughe si allungano di un soffio (ext) solo per chiudere bene i giunti */
    const seg = (arr, ax, ay, bx, by, id) => {
      const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let s = 0; s <= st; s++) {
        const x = Math.round(ax + ((bx - ax) * s) / st), y = Math.round(ay + ((by - ay) * s) / st);
        if (x < 0 || y < 0 || x >= W || y >= W) continue;
        const p = y * W + x;
        if (id === -1 || (id === -2 ? arr[p] === 0 : arr[p] !== -1)) arr[p] = id;
      }
    };
    const draw = (arr, e, id) => { for (let i = 0; i + 1 < e.length; i++) seg(arr, e[i][0] / q, e[i][1] / q, e[i + 1][0] / q, e[i + 1][1] / q, id); };
    const tips = (arr, e) => {
      const N = e.length, a = e[0], b = e[1], c = e[N - 2], d = e[N - 1];
      const L1 = hyp(b[0] - a[0], b[1] - a[1]) || 1, L2 = hyp(d[0] - c[0], d[1] - c[1]) || 1, k = 1.4;
      seg(arr, a[0] / q, a[1] / q, a[0] / q - ((b[0] - a[0]) / L1) * k, a[1] / q - ((b[1] - a[1]) / L1) * k, -2);
      seg(arr, d[0] / q, d[1] / q, d[0] / q + ((d[0] - c[0]) / L2) * k, d[1] / q + ((d[1] - c[1]) / L2) * k, -2);
    };
    base.fill(0);
    for (const e of fixed) draw(base, e, -1);
    const alive = new Uint8Array(cand.length).fill(1);
    /* le fughe che arrivano di striscio su un contorno lasciano punte sottilissime: si tolgono subito */
    if (o.graze !== false) cand.forEach((e, i) => { if (e.graze) alive[i] = 0; });
    const info = { iter: 0, removed: 0 };
    for (let iter = 0; iter < 12; iter++) {
      buf.set(base);
      for (let e = 0; e < cand.length; e++) if (alive[e]) draw(buf, cand[e], e + 1);
      for (let e = 0; e < cand.length; e++) if (alive[e]) tips(buf, cand[e]);
      lab.fill(0);
      const area = [0], bnd = [0];
      let nl = 0;
      for (let p0 = 0; p0 < NP; p0++) {
        if (buf[p0] || lab[p0]) continue;
        nl++;
        let top = 0, ar = 0, bd = 0;
        stack[top++] = p0; lab[p0] = nl;
        while (top) {
          const p = stack[--top], x = p % W;
          let edge = false;
          ar++;
          if (x > 0) { const r = p - 1; if (buf[r]) edge = true; else if (!lab[r]) { lab[r] = nl; stack[top++] = r; } } else edge = true;
          if (x < W - 1) { const r = p + 1; if (buf[r]) edge = true; else if (!lab[r]) { lab[r] = nl; stack[top++] = r; } } else edge = true;
          if (p >= W) { const r = p - W; if (buf[r]) edge = true; else if (!lab[r]) { lab[r] = nl; stack[top++] = r; } } else edge = true;
          if (p < NP - W) { const r = p + W; if (buf[r]) edge = true; else if (!lab[r]) { lab[r] = nl; stack[top++] = r; } } else edge = true;
          if (edge) bd++;
        }
        area.push(ar); bnd.push(bd);
      }
      const small = new Uint8Array(nl + 1);
      for (let r = 1; r <= nl; r++) if (area[r] < minA || area[r] / bnd[r] < minT) small[r] = 1;
      /* per ogni fuga: le zone che tocca (fino a 4) e per quanti punti; hug = punti che strisciano lungo una linea fissa */
      const E = cand.length, ls = new Int32Array(E * 4), cs = new Int32Array(E * 4), own = new Int32Array(E), hug = new Int32Array(E);
      for (let p = 0; p < NP; p++) {
        const id = buf[p];
        if (id <= 0) continue;
        const e = id - 1, x = p % W, e4 = e * 4;
        own[e]++;
        if (x > 0 && x < W - 1 && p >= W && p < NP - W &&
          (base[p - 1] || base[p + 1] || base[p - W] || base[p + W] || base[p - W - 1] || base[p - W + 1] || base[p + W - 1] || base[p + W + 1])) hug[e]++;
        for (let k = 0; k < 4; k++) {
          const r = k === 0 ? (x > 0 ? p - 1 : -1) : k === 1 ? (x < W - 1 ? p + 1 : -1) : k === 2 ? p - W : p + W;
          if (r < 0 || r >= NP) continue;
          const l = lab[r];
          if (!l) continue;
          let m = -1, weak = -1;
          for (let u = 0; u < 4; u++) {
            if (ls[e4 + u] === l) { m = u; break; }
            if (!ls[e4 + u]) { m = u; ls[e4 + u] = l; break; }
            if (cs[e4 + u] <= 1) weak = u;
          }
          if (m < 0 && weak >= 0) { m = weak; ls[e4 + m] = l; cs[e4 + m] = 0; }
          if (m >= 0) cs[e4 + m]++;
        }
      }
      const bestE = new Int32Array(nl + 1).fill(-1), bestC = new Int32Array(nl + 1);
      let removed = 0;
      for (let e = 0; e < E; e++) {
        if (!alive[e]) continue;
        let c1 = 0, c2 = 0;
        for (let u = 0; u < 4; u++) { const c = cs[e * 4 + u]; if (c > c1) { c2 = c1; c1 = c; } else if (c > c2) c2 = c; }
        /* fuga che non divide niente (penzola) o che striscia lungo un contorno: via */
        if (o.dangling !== false && ((own[e] >= 2 && c1 >= 2 && !c2) || (own[e] >= 4 && (c2 < 2 || c2 < 0.22 * c1)))) { alive[e] = 0; removed++; continue; }
        if (hug[e] >= (o.hug || 6) && hug[e] > own[e] * 0.3) { alive[e] = 0; removed++; continue; }
        for (let u = 0; u < 4; u++) {
          const c = cs[e * 4 + u], l = ls[e * 4 + u];
          if (c >= 2 && small[l] && c > bestC[l]) { bestC[l] = c; bestE[l] = e; }
        }
      }
      for (let r = 1; r <= nl; r++) if (bestE[r] >= 0 && alive[bestE[r]]) { alive[bestE[r]] = 0; removed++; }
      info.iter = iter + 1; info.removed += removed;
      if (!removed) break;
    }
    T.last = info;
    return cand.filter((e, i) => alive[i]);
  };

  /* =====================================================================================
     RETICOLI DI FUGHE (tutti restituiscono una lista di fughe che copre il riquadro box = [x0, y0, x1, y1])
     ===================================================================================== */
  function prune(edges, box) {
    return edges.filter((e) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of e) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
      return x1 >= box[0] && x0 <= box[2] && y1 >= box[1] && y0 <= box[3];
    });
  }
  /* riferimento girato attorno al centro del riquadro: restituisce (u, v) → [x, y] e il raggio da coprire */
  function local(box, o) {
    const cx = (box[0] + box[2]) / 2 + (o.ox || 0), cy = (box[1] + box[3]) / 2 + (o.oy || 0);
    const a = ((o.angle || 0) * PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const f = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    f.R = hyp(box[2] - box[0], box[3] - box[1]) / 2 + hyp(o.ox || 0, o.oy || 0);
    return f;
  }
  /* quadrati (o rombi con angle: 45). o: { angle, ox, oy, ky (rettangoli), jitter + rng (vertici spostati a mano) } */
  T.grid = function (box, size, o) {
    o = o || {};
    const f = local(box, o), sy = size * (o.ky || 1), mi = Math.ceil(f.R / size) + 1, mj = Math.ceil(f.R / sy) + 1;
    const jit = o.jitter || 0, r = o.rng, V = [], out = [];
    for (let j = -mj; j <= mj; j++) {
      const row = [];
      for (let i = -mi; i <= mi; i++) row.push(f((i + 0.5) * size + (jit ? r.range(-jit, jit) : 0), (j + 0.5) * sy + (jit ? r.range(-jit, jit) : 0)));
      V.push(row);
    }
    for (let j = 0; j < V.length; j++) for (let i = 0; i < V[j].length; i++) {
      if (i + 1 < V[j].length) out.push([V[j][i], V[j][i + 1]]);
      if (j + 1 < V.length) out.push([V[j][i], V[j + 1][i]]);
    }
    return prune(out, box);
  };
  /* mattoni sfalsati larghi w e alti h. o: { angle, ox, oy, jitter + rng } */
  T.brick = function (box, w, h, o) {
    o = o || {};
    const f = local(box, o), mi = Math.ceil(f.R / w) + 1, mj = Math.ceil(f.R / h) + 1, jit = o.jitter || 0, r = o.rng, out = [];
    let prev = null;
    for (let j = -mj; j <= mj; j++) {
      const v0 = j * h, v1 = v0 + h, xs = [];
      for (let i = -mi; i <= mi; i++) xs.push((i + (j & 1 ? 0.5 : 0)) * w + (jit ? r.range(-jit, jit) : 0));
      for (const u of xs) out.push([f(u, v0), f(u, v1)]);
      const all = (prev || []).concat(xs).sort((a, b) => a - b);
      for (let i = 0; i + 1 < all.length; i++) if (all[i + 1] - all[i] > 0.01) out.push([f(all[i], v0), f(all[i + 1], v0)]);
      prev = xs;
    }
    return prune(out, box);
  };
  /* esagoni di raggio R (punta in alto) */
  T.hex = function (box, R, o) {
    o = o || {};
    const f = local(box, o), dx = Math.sqrt(3) * R, dy = 1.5 * R, mi = Math.ceil(f.R / dx) + 1, mj = Math.ceil(f.R / dy) + 1, out = [];
    for (let j = -mj; j <= mj; j++) for (let i = -mi; i <= mi; i++) {
      const cx = (i + (j & 1 ? 0.5 : 0)) * dx, cy = j * dy, c = [];
      for (let k = 0; k < 4; k++) { const a = ((-150 + 60 * k) * PI) / 180; c.push(f(cx + Math.cos(a) * R, cy + Math.sin(a) * R)); }
      out.push([c[0], c[1]], [c[1], c[2]], [c[2], c[3]]);
    }
    return prune(out, box);
  };
  /* triangoli equilateri di lato size */
  T.tri = function (box, size, o) {
    o = o || {};
    const f = local(box, o), hh = ((size * Math.sqrt(3)) / 2) * (o.ky || 1), mj = Math.ceil(f.R / hh) + 1, mi = Math.ceil(f.R / size) + mj / 2 + 1, out = [];
    const P = (i, j) => f((i + j / 2) * size, j * hh);
    for (let j = -mj; j <= mj; j++) for (let i = -mi; i <= mi; i++) {
      const a = P(i, j);
      out.push([a, P(i + 1, j)], [a, P(i, j + 1)], [P(i + 1, j), P(i, j + 1)]);
    }
    return prune(out, box);
  };
  /* squame a ventaglio: archi di raggio R, ogni fila sfalsata di mezzo passo. o: { ky (schiaccia), angle, ox, oy } */
  T.scale = function (box, R, o) {
    o = o || {};
    const f = local(box, o), ry = R * (o.ky || 1), mi = Math.ceil(f.R / (2 * R)) + 1, mj = Math.ceil(f.R / ry) + 1, out = [];
    for (let j = -mj; j <= mj; j++) for (let i = -mi; i <= mi; i++) {
      const cx = (2 * i + (j & 1)) * R, cy = j * ry;
      for (const [a0, a1] of [[PI, 1.5 * PI], [1.5 * PI, 2 * PI]]) {
        const e = [];
        for (let k = 0; k <= 5; k++) { const a = a0 + ((a1 - a0) * k) / 5; e.push(f(cx + Math.cos(a) * R, cy + Math.sin(a) * ry)); }
        out.push(smooth(e));
      }
    }
    return prune(out, box);
  };
  /* cocci irregolari (celle di Voronoi attorno a punti sparsi con ordine): size = misura media */
  T.voronoi = function (box, size, rng, o) {
    o = o || {};
    const jit = o.jitter == null ? 0.3 : o.jitter, x0 = box[0] - 2.5 * size, y0 = box[1] - 2.5 * size;
    const nx = Math.ceil((box[2] - box[0]) / size) + 5, ny = Math.ceil((box[3] - box[1]) / size) + 5, P = [], out = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) P.push([x0 + (i + 0.5 + rng.range(-jit, jit)) * size, y0 + (j + 0.5 + rng.range(-jit, jit)) * size]);
    for (let j = 2; j < ny - 2; j++) for (let i = 2; i < nx - 2; i++) {
      const id = j * nx + i, s = P[id], B = 2.4 * size;
      let poly = [[s[0] - B, s[1] - B], [s[0] + B, s[1] - B], [s[0] + B, s[1] + B], [s[0] - B, s[1] + B]], tag = [-1, -1, -1, -1];
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
        if (!di && !dj) continue;
        const qi = (j + dj) * nx + i + di, t = P[qi], mx = (s[0] + t[0]) / 2, my = (s[1] + t[1]) / 2, ex = t[0] - s[0], ey = t[1] - s[1];
        const np = [], nt = [], N = poly.length;
        for (let k = 0; k < N; k++) {
          const a = poly[k], b = poly[(k + 1) % N], da = (a[0] - mx) * ex + (a[1] - my) * ey, db = (b[0] - mx) * ex + (b[1] - my) * ey;
          if (da <= 0) { np.push(a); nt.push(tag[k]); }
          if ((da <= 0) !== (db <= 0)) { const u = da / (da - db); np.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); nt.push(da <= 0 ? qi : tag[k]); }
        }
        poly = np; tag = nt;
        if (poly.length < 3) break;
      }
      for (let k = 0, N = poly.length; k < N; k++) if (tag[k] > id) { const a = poly[k], b = poly[(k + 1) % N]; if (hyp(a[0] - b[0], a[1] - b[1]) > 0.5) out.push([a, b]); }
    }
    return prune(out, box);
  };
  /* arco di cerchio come fuga morbida */
  T.arc = function (cx, cy, r, a0, a1) {
    const k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.12)), e = [];
    for (let i = 0; i <= k; i++) { const a = a0 + ((a1 - a0) * i) / k; e.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return smooth(e);
  };
  /* Giri di tessere attorno a un centro: radii = i raggi dei cerchi, L = lunghezza delle tessere.
     o: { counts: [tessere per giro], phase: [sfasamento per giro, in tessere], rot, a0, a1 (solo uno spicchio),
          inner / outer: false per non disegnare il primo / l'ultimo cerchio } */
  T.radial = function (cx, cy, radii, L, o) {
    o = o || {};
    const full = o.a0 == null, a0 = full ? (o.rot || 0) : o.a0, a1 = full ? a0 + 2 * PI : o.a1, out = [], cutsAt = [];
    for (let k = 0; k + 1 < radii.length; k++) {
      const rm = (radii[k] + radii[k + 1]) / 2, cnt = o.counts ? o.counts[k] : Math.max(full ? 3 : 1, Math.round(((a1 - a0) * rm) / L));
      const ph = o.phase ? o.phase[k] : k % 2 ? 0.5 : 0, list = [];
      for (let i = 0; i < cnt; i++) {
        const u = (i + ph) / cnt;
        if (!full && (u < 0.02 || u > 0.98)) continue;
        const a = a0 + u * (a1 - a0);
        list.push(a);
        out.push([[cx + Math.cos(a) * radii[k], cy + Math.sin(a) * radii[k]], [cx + Math.cos(a) * radii[k + 1], cy + Math.sin(a) * radii[k + 1]]]);
      }
      cutsAt.push(list);
    }
    for (let k = 0; k < radii.length; k++) {
      if ((k === 0 && (o.inner === false || radii[0] <= 0)) || (k === radii.length - 1 && o.outer === false)) continue;
      const r = radii[k];
      let br = (cutsAt[k - 1] || []).concat(cutsAt[k] || []).map((a) => a0 + ((((a - a0) % (2 * PI)) + 2 * PI) % (2 * PI))).sort((a, b) => a - b);
      br = br.filter((a, i) => i === 0 || (a - br[i - 1]) * r > 7);
      if (full) {
        if (br.length < 2) { out.push(T.arc(cx, cy, r, a0, a0 + PI), T.arc(cx, cy, r, a0 + PI, a0 + 2 * PI)); continue; }
        if ((br[0] + 2 * PI - br[br.length - 1]) * r <= 7) br.pop();
        for (let i = 0; i < br.length; i++) out.push(T.arc(cx, cy, r, br[i], i + 1 < br.length ? br[i + 1] : br[0] + 2 * PI));
      } else {
        const all = [a0].concat(br.filter((a) => (a - a0) * r > 7 && (a1 - a) * r > 7), [a1]);
        for (let i = 0; i + 1 < all.length; i++) out.push(T.arc(cx, cy, r, all[i], all[i + 1]));
      }
    }
    if (!full && o.sides !== false) for (const a of [a0, a1]) for (let k = 0; k + 1 < radii.length; k++) out.push([[cx + Math.cos(a) * radii[k], cy + Math.sin(a) * radii[k]], [cx + Math.cos(a) * radii[k + 1], cy + Math.sin(a) * radii[k + 1]]]);
    return out;
  };
  /* raggi da un centro, da r0 a r1 */
  T.rays = function (cx, cy, count, rot, r0, r1) {
    const out = [];
    for (let i = 0; i < count; i++) { const a = (rot || 0) + (i / count) * 2 * PI; out.push([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]]); }
    return out;
  };
  /* piega le fughe con una funzione (x, y) → [x, y] dopo averle spezzate in pezzetti: per onde e archi */
  T.warp = function (edges, fn, step) {
    step = step || 12;
    return edges.map((e) => {
      const out = [];
      for (let i = 0; i + 1 < e.length; i++) {
        const a = e[i], b = e[i + 1], k = Math.max(1, Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / step));
        for (let j = i ? 1 : 0; j <= k; j++) out.push(fn(a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k));
      }
      return smooth(out);
    });
  };

  /* =====================================================================================
     FASCE DI CORNICE
     Un motivo è scritto in coordinate di striscia: u lungo la fascia (1 = una piastrella), v da 0 (dentro) a 1 (fuori).
     La stessa striscia si stende sui quattro lati di un riquadro (T.frame) o attorno a un cerchio (T.ringBand).
     ===================================================================================== */
  const sinArc = (i, f) => { const e = []; for (let k = 0; k <= 12; k++) { const u = k / 12; e.push([i + u, f(u)]); } return smooth(e); };
  const STRIP = {
    /* mattoni */
    bricks: (i) => [[[i, 0], [i, 1]]],
    /* triangoli a dente di sega */
    zig: (i) => [[[i, 0], [i + 0.5, 1]], [[i + 0.5, 1], [i + 1, 0]]],
    /* rombi con i triangoli fra uno e l'altro */
    diamonds: (i) => [[[i, 0.5], [i + 0.5, 0]], [[i + 0.5, 0], [i + 1, 0.5]], [[i + 1, 0.5], [i + 0.5, 1]], [[i + 0.5, 1], [i, 0.5]]],
    /* archetti */
    arcs: (i) => [sinArc(i, (u) => 0.72 * (1 - (2 * u - 1) * (2 * u - 1)))],
    /* onda con i tagli sulle creste */
    wave: (i) => [sinArc(i, (u) => 0.5 + 0.2 * Math.sin(u * 2 * PI)), [[i + 0.25, 0.7], [i + 0.25, 1]], [[i + 0.75, 0.3], [i + 0.75, 0]]],
    /* greca */
    meander: (i) => [[[i, 0.34], [i + 0.5, 0.34]], [[i + 0.5, 0.34], [i + 0.5, 0.66]], [[i + 0.5, 0.66], [i + 1, 0.66]], [[i + 1, 0.66], [i + 1, 0.34]],
      [[i + 0.25, 0.34], [i + 0.25, 0]], [[i + 0.75, 0.66], [i + 0.75, 1]]],
    /* due file di mattoni sfalsati */
    double: (i) => [[[i, 0.5], [i + 1, 0.5]], [[i, 0], [i, 0.5]], [[i + 0.5, 0.5], [i + 0.5, 1]]],
    /* treccia: due onde che si incrociano */
    braid: (i) => [sinArc(i, (u) => 0.5 + 0.23 * Math.sin(u * PI)), sinArc(i, (u) => 0.5 - 0.23 * Math.sin(u * PI)), [[i, 0], [i, 1]]],
    /* liscia */
    plain: () => []
  };
  T.strip = STRIP;
  /* Cornice rettangolare. o: { m: margine, w: larghezza della fascia, n: piastrelle per lato, type, corner: 'circle' | 'x' | 'plain' | 'quarter' }
     Restituisce { svg, box: riquadro interno [x0, y0, x1, y1], poly: il suo poligono, lines: linee fisse per T.clean } */
  T.frame = function (o) {
    const m = o.m == null ? 24 : o.m, w = o.w || 58, a = m + w, b = 1000 - m - w, c = 1000 - m, nT = o.n || 10, len = (b - a) / nT;
    const motif = STRIP[o.type || 'bricks'], edges = [];
    const sides = [(u, v) => [a + u * len, a - v * w], (u, v) => [b + v * w, a + u * len], (u, v) => [b - u * len, b + v * w], (u, v) => [a - v * w, b - u * len]];
    for (const f of sides) for (let i = 0; i < nT; i++) for (const e of motif(i)) {
      const q = e.map((p) => f(p[0], p[1]));
      if (e.s) q.s = 1;
      edges.push(q);
    }
    let svg = A.rect(m, m, c - m, c - m) + A.rect(a, a, b - a, b - a);
    const lines = [loopOf(T.rect(m, m, c, c)), loopOf(T.rect(a, a, b, b))];
    for (const [x, y, gx, gy] of [[a, a, -1, -1], [b, a, 1, -1], [b, b, 1, 1], [a, b, -1, 1]]) {
      edges.push([[x, y], [x + gx * w, y]], [[x, y], [x, y + gy * w]]);
      const cx = x + (gx * w) / 2, cy = y + (gy * w) / 2;
      if (o.corner === 'circle' || o.corner == null) svg += A.circle(cx, cy, w * 0.33);
      else if (o.corner === 'x') edges.push([[x, y], [x + gx * w, y + gy * w]], [[x + gx * w, y], [x, y + gy * w]]);
      else if (o.corner === 'quarter') { const a0 = Math.atan2(gy, 0); let a1 = Math.atan2(0, gx); if (a1 - a0 > PI) a1 -= 2 * PI; if (a1 - a0 < -PI) a1 += 2 * PI; edges.push(T.arc(x, y, w * 0.72, a0, a1)); }
      else if (o.corner === 'diamond') svg += A.poly([[cx, cy - w * 0.36], [cx + w * 0.36, cy], [cx, cy + w * 0.36], [cx - w * 0.36, cy]]);
    }
    svg += A.open(T.d(edges));
    return { svg, box: [a, a, b, b], poly: T.rect(a, a, b, b), lines, test: (x, y) => x > a + 0.5 && x < b - 0.5 && y > a + 0.5 && y < b - 0.5 };
  };
  /* Fascia rotonda fra i raggi r0 e r1 con n piastrelle. Restituisce { svg, lines } */
  T.ringBand = function (cx, cy, r0, r1, nT, type, rot) {
    const motif = STRIP[type || 'bricks'], edges = [];
    const f = (u, v) => { const a = (rot || 0) + (u / nT) * 2 * PI, r = r0 + v * (r1 - r0); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    for (let i = 0; i < nT; i++) for (const e of motif(i)) {
      const q = [];
      for (let k = 0; k + 1 < e.length; k++) {
        const p0 = e[k], p1 = e[k + 1], st = Math.max(1, Math.ceil((Math.abs(p1[0] - p0[0]) / nT) * 2 * PI / 0.1));
        for (let j = k ? 1 : 0; j <= st; j++) q.push(f(p0[0] + ((p1[0] - p0[0]) * j) / st, p0[1] + ((p1[1] - p0[1]) * j) / st));
      }
      edges.push(smooth(q));
    }
    return { svg: A.circle(cx, cy, r1) + A.circle(cx, cy, r0) + A.open(T.d(edges)), lines: [loopOf(T.circle(cx, cy, r1)), loopOf(T.circle(cx, cy, r0))] };
  };

  /* =====================================================================================
     LA PAGINA A MOSAICO
     ===================================================================================== */
  /* Una pagina si compone a strati su un "banco" (bench):
       b.svg    quello che si disegna, in ordine
       b.fixed  linee fisse (per il controllo)
       b.cand   fughe che il controllo può togliere
     b.end(sw) fa il controllo e restituisce l'SVG. */
  function bench(seed, o) {
    const b = { svg: '', fixed: [], cand: [], rng: A.rng(seed || 7), o: o || {} };
    b.fix = (polys) => { for (const p of polys) b.fixed.push(loopOf(p)); };
    b.add = (edges) => { for (const e of edges) b.cand.push(e); };
    b.end = function (sw, grout) {
      const keep = T.clean(b.fixed, b.cand, b.o);
      return A.svg(b.svg + `<g stroke-width="${grout || sw || 4.5}">` + A.open(T.d(keep)) + '</g>' + (b.top || ''), { sw: sw || 4.5 });
    };
    return b;
  }
  T.bench = bench;

  /* sposta, scala, gira (radianti) e specchia un tracciato (M L C Q Z assoluti) */
  T.tr = function (d, x, y, s, rot, flip) {
    const f = flip ? -1 : 1, ca = Math.cos(rot || 0) * s, sa = Math.sin(rot || 0) * s;
    return d.replace(/([MLCQZ])([^MLCQZ]*)/g, (m, cmd, args) => {
      if (cmd === 'Z') return 'Z';
      const v = args.trim().split(/[\s,]+/).filter(Boolean).map(Number), out = [];
      for (let i = 0; i + 1 < v.length; i += 2) out.push(n(x + f * v[i] * ca - v[i + 1] * sa), n(y + f * v[i] * sa + v[i + 1] * ca));
      return cmd + out.join(' ');
    });
  };
  /* Un soggetto della libreria messo sul foglio, anche girato.
     q: { id, x, y, s, rot, flip, mode: 'details' (tutti i dettagli) | 'plain' (solo il contorno e gli occhi), keep: [indici dei dettagli chiusi da tenere] }
     Restituisce { d, polys, svg, top (puntini), keep: poligoni dei dettagli tenuti } */
  T.subject = function (q) {
    const e = S.get(q.id), tr = (d) => T.tr(d, q.x, q.y, q.s, q.rot || 0, q.flip), d = tr(e.d);
    const f = q.flip ? -1 : 1, ca = Math.cos(q.rot || 0) * q.s, sa = Math.sin(q.rot || 0) * q.s;
    let svg = A.path(d), thin = '', top = '';
    const keep = [];
    e.details.forEach((k, i) => {
      const all = !q.mode || q.mode === 'details', on = all || (q.keep && q.keep.indexOf(i) >= 0);
      if (!on) return;
      const kd = tr(k.d);
      if (k.closed) { if (thin) { svg += A.thin(thin, q.thin || 3); thin = ''; } svg += A.path(kd); if (!all) for (const p of T.flat(kd)) keep.push(p); }
      else thin += A.open(kd);
    });
    if (thin) svg += A.thin(thin, q.thin || 3);
    if (q.dots !== false) for (const c of e.dots) top += A.dot(q.x + f * c[0] * ca - c[1] * sa, q.y + f * c[0] * sa + c[1] * ca, Math.max(3.2, c[2] * q.s));
    return { d, polys: T.flat(d), svg, top, keep };
  };

  /* =====================================================================================
     LA PAGINA A MOSAICO
     ===================================================================================== */
  /* Una pagina si compone a strati su un "banco":
       b.svg    quello che si disegna, in ordine
       b.fixed  linee fisse (per il controllo)
       b.cand   fughe che il controllo può togliere
     b.end(sw) fa il controllo e restituisce l'SVG. */
  function bench(seed, o) {
    const b = { svg: '', top: '', fixed: [], cand: [], rng: A.rng(seed || 7), o: o || {} };
    b.fix = (polys) => { for (const p of polys) b.fixed.push(loopOf(p)); };
    b.add = (edges) => { for (const e of edges) b.cand.push(e); };
    b.end = function (sw, grout) {
      const keep = T.clean(b.fixed, b.cand, b.o), groups = new Map();
      /* una fuga può portare il suo spessore (e.k); le altre hanno quello delle fughe */
      for (const e of keep) { const k = e.k || grout || sw || 4.5; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
      let t = '';
      for (const [k, list] of groups) t += `<g stroke-width="${k}">` + A.open(T.d(list)) + '</g>';
      return A.svg(b.svg + t + b.top, { sw: sw || 4.5 });
    };
    return b;
  }
  T.bench = bench;
  /* un reticolo scritto in breve: ['grid', passo, opzioni], ['brick', w, h, opzioni], ['hex', R], ['tri', lato],
     ['scale', R, opzioni], ['voronoi', misura, opzioni], oppure una funzione (box, rng) → fughe */
  function fieldEdges(spec, box, rng, fit) {
    if (typeof spec === 'function') return spec(box, rng);
    if (fit) spec = fitted(spec, box);
    const a = spec[1], b = spec[2], c = spec[3];
    switch (spec[0]) {
      case 'grid': return T.grid(box, a, Object.assign({ rng }, b));
      case 'brick': return T.brick(box, a, b, Object.assign({ rng }, c));
      case 'hex': return T.hex(box, a, b);
      case 'tri': return T.tri(box, a, b);
      case 'scale': return T.scale(box, a, b);
      case 'voronoi': return T.voronoi(box, a, rng, b);
    }
    return [];
  }
  /* aggiusta il passo perché il reticolo entri giusto nel riquadro (niente mezze tessere storte lungo la cornice) */
  function fitted(spec, box) {
    const W = box[2] - box[0], H = box[3] - box[1], kind = spec[0], o = Object.assign({}, kind === 'brick' ? spec[3] : spec[2]);
    if (o.angle || o.fit === false) return spec;
    const cnt = (len, s) => Math.max(1, Math.round(len / s));
    if (kind === 'grid') {
      const nx = cnt(W, spec[1]), s = W / nx, ny = cnt(H, s * (o.ky || 1));
      o.ky = H / ny / s; o.ox = nx % 2 ? 0 : s / 2; o.oy = ny % 2 ? 0 : H / ny / 2;
      return ['grid', s, o];
    }
    if (kind === 'brick') {
      const w = W / cnt(W, spec[1]), ny = cnt(H, spec[2]), h = H / ny;
      o.oy = ny % 2 ? h / 2 : 0;
      return ['brick', w, h, o];
    }
    if (kind === 'tri') {
      const s = W / cnt(W, spec[1]), h0 = (s * Math.sqrt(3)) / 2, ny = cnt(H, h0);
      o.ky = H / ny / h0; o.oy = ny % 2 ? H / ny / 2 : 0;
      return ['tri', s, o];
    }
    if (kind === 'scale') {
      const R = W / (2 * cnt(W, 2 * spec[1])), ny = cnt(H, R * (o.ky || 1));
      o.ky = H / ny / R; o.oy = ny % 2 ? H / ny / 2 : 0;
      return ['scale', R, o];
    }
    return spec;
  }
  T.field = fieldEdges;

  /* Pagina a mosaico "classica". o:
       seed, sw (contorni), grout (fughe)
       frame: una cornice di T.frame, o più d'una (dalla più esterna)
       round: { r, w, n, type, rot, corner: reticolo per i quattro angoli } medaglione rotondo dentro la cornice
       subs:  i soggetti: { id, x, y, s, rot, flip } della libreria oppure { d: tracciato, svg: dettagli già pronti }
              in: 'details' (com'è nella libreria) | 'plain' (una zona sola) | { w, L, max, core } file di tessere che seguono
                  il contorno | { field: reticolo } tessere dentro la sagoma;  keep: dettagli chiusi da lasciare lisci
              ring: false = niente fila di tessere attorno
       out:   { n, w, L } file di tessere che abbracciano i soggetti (0 = nessuna)
       field: il reticolo dello sfondo, oppure fields: [{ spec, in: poligono, out: [poligoni], warp }]
       lines: poligoni da disegnare come confini fra campi diversi
       extra(b, ctx): aggiunte fatte a mano prima del controllo */
  function mosaic(o) {
    const b = bench(o.seed, o.clean), rng = b.rng;
    let panel = T.rect(-30, -30, 1030, 1030), box = [0, 0, 1000, 1000], inP = () => true, fit = false;
    for (const f of [].concat(o.frame || [])) {
      const fr = T.frame(f);
      b.svg += fr.svg; for (const l of fr.lines) b.fixed.push(l);
      panel = fr.poly; box = fr.box; inP = fr.test; fit = true;
    }
    if (o.round) {
      const R = o.round, cx = R.cx || 500, cy = R.cy || 500, r1 = R.r + R.w, outer = T.circle(cx, cy, r1), sq = panel;
      if (R.corner) { const inSq = inP; b.add(T.clip(fieldEdges(R.corner, box, rng, fit), [sq, outer], (x, y) => inSq(x, y) && hyp(x - cx, y - cy) > r1 + 0.5)); }
      const band = T.ringBand(cx, cy, R.r, r1, R.n, R.type, R.rot);
      b.svg += band.svg; for (const l of band.lines) b.fixed.push(l);
      panel = T.circle(cx, cy, R.r); box = [cx - R.r, cy - R.r, cx + R.r, cy + R.r]; fit = false;
      inP = (x, y) => hyp(x - cx, y - cy) < R.r - 0.5;
    }
    const subs = (o.subs || []).map((q) => {
      q = Object.assign({ x: 500, y: 500, s: 1 }, q);
      if (q.id) Object.assign(q, T.subject(Object.assign({}, q, { mode: !q.in || q.in === 'details' ? 'details' : 'plain' })));
      else { q.polys = T.flat(q.d); q.svg = A.path(q.d) + (q.svg || ''); q.keep = []; }
      return q;
    });
    const rp = [], lp = [];
    for (const q of subs) for (const p of q.polys) (q.ring === false ? lp : rp).push(p);
    const out = o.out === 0 ? { n: 0 } : Object.assign({ n: 1, w: 44, L: 60 }, o.out);
    const F = rp.length ? T.sdf(rp, { pad: Math.max(40, out.n * out.w + 44) }) : null;
    let cover = rp, loops = false;
    if (F && out.n) {
      const os = T.outset(F, rp, out.n, out.w, out.L, { rng });
      for (const lv of os.levels) {
        const ls = T.clip(lv.map((l) => smooth(loopOf(l))), [panel], inP, 20);
        b.svg += A.open(T.d(ls)); for (const l of ls) b.fixed.push(l);
      }
      b.add(T.clip(os.cuts, [panel], inP));
      cover = os.cover; loops = true;
    }
    const covered = (x, y) => (loops ? T.odd(cover, x, y) : T.any(cover, x, y)) || T.any(lp, x, y);
    const ctx = { b, panel, box, inP, cover, covered, F, subs, rng };
    for (const fd of o.fields || (o.field ? [{ spec: o.field }] : [])) {
      let e = fieldEdges(fd.spec, box, rng, fit && !fd.warp);
      if (fd.warp) e = T.warp(e, fd.warp);
      const polys = [panel].concat(cover, lp, fd.in ? [fd.in] : [], fd.out || []);
      b.add(T.clip(e, polys, (x, y) => inP(x, y) && !covered(x, y) && (!fd.in || T.inside(fd.in, x, y)) && !(fd.out && T.any(fd.out, x, y))));
    }
    for (const l of o.lines || []) {
      const ls = T.clip([l], [panel].concat(cover, lp), (x, y) => inP(x, y) && !covered(x, y), 20);
      b.svg += A.open(T.d(ls)); for (const e of ls) b.fixed.push(e);
    }
    for (const q of subs) {
      b.svg += q.svg; b.top += q.top || ''; b.fix(q.polys); b.fix(q.keep);
      const t = q.in;
      if (!t || typeof t !== 'object') continue;
      const notKept = (x, y) => !T.any(q.keep, x, y);
      if (t.field) {
        b.add(T.clip(fieldEdges(t.field, T.bbox(q.polys), rng), q.polys.concat(q.keep), (x, y) => T.any(q.polys, x, y) && notKept(x, y)));
        continue;
      }
      const Fq = q.ring === false || !F ? T.sdf(q.polys, { pad: 30 }) : F;
      const ins = T.inset(Fq, q.polys, t.w || 46, t.L || 60, { rng, max: t.max, within: q.polys, minCore: t.minCore });
      let ls = ins.loops.map((l) => smooth(loopOf(l))), cuts = ins.cuts;
      if (t.core) for (const c of ins.core) for (const e of T.slices(c, t.core)) cuts.push(e);
      if (q.keep.length) { ls = T.clip(ls, q.keep, notKept, 20); cuts = T.clip(cuts, q.keep, notKept); }
      b.svg += A.open(T.d(ls)); for (const l of ls) b.fixed.push(l);
      b.add(cuts);
    }
    if (o.extra) o.extra(b, ctx);
    return b.end(o.sw, o.grout);
  }
  T.mosaic = mosaic;

  /* foglia a punta fra due punti, larga 2·hw */
  function leaf(x0, y0, x1, y1, hw) {
    const dx = x1 - x0, dy = y1 - y0, L = hyp(dx, dy), nx = (-dy / L) * hw * 1.33, ny = (dx / L) * hw * 1.33;
    return `M${n(x0)} ${n(y0)}C${n(x0 + dx * 0.3 + nx)} ${n(y0 + dy * 0.3 + ny)} ${n(x0 + dx * 0.7 + nx)} ${n(y0 + dy * 0.7 + ny)} ${n(x1)} ${n(y1)}` +
      `C${n(x0 + dx * 0.7 - nx)} ${n(y0 + dy * 0.7 - ny)} ${n(x0 + dx * 0.3 - nx)} ${n(y0 + dy * 0.3 - ny)} ${n(x0)} ${n(y0)}Z`;
  }

  /* ---------- pezzi fatti a mano ---------- */
  /* poligono come tracciato */
  const polyD = (pts) => 'M' + pts.map(pt).join('L') + 'Z';
  /* stella a k punte */
  function starD(cx, cy, R, r, k, rot) {
    const out = [];
    for (let i = 0; i < 2 * k; i++) { const a = (rot || 0) + (i * PI) / k - PI / 2, rr = i % 2 ? r : R; out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return polyD(out);
  }
  /* cerchio come tracciato (quattro curve) */
  function circD(cx, cy, r) {
    const k = r * 0.5523;
    return `M${n(cx + r)} ${n(cy)}C${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)}C${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)}` +
      `C${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)}C${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)}Z`;
  }
  /* il mare: poligono con il bordo di sopra a onde (alla quota y), che scende oltre il foglio */
  function sea(y, amp, len, shift) {
    const out = [];
    for (let x = -60; x <= 1060; x += 10) out.push([x, y + amp * Math.sin(((x + (shift || 0)) / len) * 2 * PI)]);
    out.push([1060, 1100], [-60, 1100]);
    return out;
  }
  const down = (poly, dy) => poly.map((p) => [p[0], p[1] + dy]);
  /* forme a disposizione anche di vetrate.js */
  T.shape = { poly: polyD, star: starD, circle: circD, leaf, sea, down };
  /* file di tessere a onde sotto la linea del mare */
  const seaField = (y, amp, len, w, h, shift) => ({
    spec: (box, rng) => T.brick([0, y, 1000, 1000], w, h, { oy: y - (y + 1000) / 2, rng, jitter: w * 0.06 }),
    in: down(sea(y, amp, len, shift), 1.5), warp: (px, py) => [px, py + amp * Math.sin(((px + (shift || 0)) / len) * 2 * PI)]
  });
  const seaLine = (y, amp, len, shift) => smooth(loopOf(sea(y, amp, len, shift)));

  /* cornici pronte: M = medio (poche piastrelle grandi), R = ricco */
  const M = {
    bricks: { m: 24, w: 62, n: 5, type: 'bricks', corner: 'circle' },
    zig: { m: 24, w: 62, n: 3, type: 'zig', corner: 'plain' },
    arcs: { m: 24, w: 62, n: 4, type: 'arcs', corner: 'quarter' },
    double: { m: 24, w: 70, n: 2, type: 'double', corner: 'x' },
    braid: { m: 24, w: 66, n: 2, type: 'braid', corner: 'diamond' },
    wave: { m: 24, w: 62, n: 3, type: 'wave', corner: 'circle' },
    meander: { m: 24, w: 70, n: 4, type: 'meander', corner: 'circle' },
    diamonds: { m: 24, w: 62, n: 2, type: 'diamonds', corner: 'circle' }
  };
  const R = {
    bricks: { m: 24, w: 54, n: 10, type: 'bricks', corner: 'circle' },
    zig: { m: 24, w: 56, n: 6, type: 'zig', corner: 'circle' },
    arcs: { m: 24, w: 56, n: 9, type: 'arcs', corner: 'quarter' },
    double: { m: 24, w: 68, n: 5, type: 'double', corner: 'x' },
    braid: { m: 24, w: 62, n: 5, type: 'braid', corner: 'diamond' },
    wave: { m: 24, w: 56, n: 6, type: 'wave', corner: 'circle' },
    meander: { m: 24, w: 68, n: 6, type: 'meander', corner: 'circle' },
    diamonds: { m: 24, w: 56, n: 5, type: 'diamonds', corner: 'x' }
  };
  const MED = { area: 1500, thin: 11 }, EASY = { area: 5000, thin: 20 };
  const pg = (id, title, level, ref, text, conf) => {
    const d = { id: 'mosaico-' + id, title, level, make() { return mosaic(typeof conf === 'function' ? conf() : conf); } };
    if (ref) d.ref = ref;
    if (text) d.text = text;
    return d;
  };

  ADC.addDrawings('mosaico', [
    /* ===== facili ===== */
    pg('pesce', 'Il pesce', 1, 'Matteo 4,19', 'Il pesce è uno dei segni più antichi dei cristiani.',
      { seed: 3, sw: 5, frame: { m: 24, w: 40, type: 'plain', corner: 'plain' }, out: 0, field: ['voronoi', 215, { jitter: 0.22 }], subs: [{ id: 'pesce', s: 4, y: 505 }], clean: EASY }),
    pg('croce', 'La croce', 1, 'Galati 6,14', 'La croce al centro, con le pietre grandi tutt\u2019intorno.',
      { seed: 4, sw: 5, frame: { m: 24, w: 40, type: 'plain', corner: 'plain' }, out: 0,
        fields: [{ spec: () => T.rays(500, 440, 12, PI / 12, 60, 900) }], subs: [{ id: 'croce', s: 4.1 }], clean: EASY }),
    pg('pane', 'Il pane', 1, 'Giovanni 6,35', '«Io sono il pane della vita».',
      { seed: 6, sw: 5, frame: { m: 24, w: 40, type: 'plain', corner: 'plain' }, out: 0, field: ['brick', 290, 175], subs: [{ id: 'pagnotta', s: 3.9, y: 510 }], clean: EASY }),
    pg('uovo', 'L\u2019uovo di Pasqua', 1, null, 'L\u2019uovo è il segno della vita nuova.',
      { seed: 7, sw: 5, frame: { m: 24, w: 40, type: 'plain', corner: 'plain' }, out: 0, field: ['grid', 215], subs: [{ id: 'uovo', s: 4.2 }], clean: EASY }),
    pg('stella', 'La stella', 1, 'Matteo 2,10', 'Al vedere la stella provarono una gioia grandissima.',
      { seed: 8, sw: 5, frame: { m: 24, w: 40, type: 'plain', corner: 'plain' }, out: 0, field: ['voronoi', 230, { jitter: 0.2 }], clean: EASY,
        subs: [{ d: starD(500, 500, 345, 185, 8), svg: A.open(T.d(T.rays(500, 500, 8, PI / 8 - PI / 2, 80, 185))) + A.circle(500, 500, 80) }] }),

    /* ===== medi ===== */
    pg('colomba', 'La colomba con l\u2019ulivo', 2, 'Genesi 8,11', 'La colomba tornò da Noè con un ramoscello d\u2019ulivo nel becco.',
      { seed: 5, frame: M.bricks, out: { n: 1, w: 50, L: 96 }, field: ['brick', 126, 84], clean: MED,
        subs: [{ id: 'colomba', s: 3.15, x: 440, y: 500 },
          { d: leaf(748, 530, 814, 468, 17), in: 'plain' }, { d: leaf(748, 530, 846, 540, 17), in: 'plain' }, { d: leaf(748, 530, 806, 612, 17), in: 'plain' }, { d: circD(750, 530, 17), in: 'plain' }] }),
    pg('agnello', 'L\u2019agnello', 2, 'Giovanni 1,29', '«Ecco l\u2019Agnello di Dio».',
      { seed: 21, frame: M.zig, out: { n: 1, w: 50, L: 100 }, field: ['grid', 112, { jitter: 6 }], subs: [{ id: 'agnello', s: 3.2, y: 500 }], clean: MED }),
    pg('ancora', 'L\u2019àncora', 2, 'Ebrei 6,19', 'La speranza è come un\u2019àncora sicura e salda.',
      { seed: 13, frame: M.braid, out: { n: 1, w: 50, L: 96 }, field: ['voronoi', 132], subs: [{ id: 'ancora', s: 3.3 }], clean: MED }),
    pg('lampada', 'La lampada', 2, 'Salmo 119,105', '«Lampada per i miei passi è la tua parola».',
      { seed: 22, frame: M.arcs, out: { n: 1, w: 50, L: 96 }, field: ['brick', 120, 80], subs: [{ id: 'lampada', s: 3.4, y: 505 }], clean: MED }),
    pg('palma', 'La palma', 2, 'Salmo 92,13', 'Il giusto fiorirà come palma.',
      { seed: 23, frame: M.wave, out: { n: 1, w: 46, L: 124 }, field: ['tri', 200], subs: [{ id: 'palma', s: 3.6, y: 500 }], clean: MED }),
    pg('chiavi', 'Le chiavi', 2, 'Matteo 16,19', '«A te darò le chiavi del regno dei cieli».',
      { seed: 24, frame: M.meander, out: { n: 1, w: 46, L: 100 }, field: ['grid', 104, { angle: 45 }],
        subs: [{ id: 'chiave', s: 3.4, rot: -0.62 }, { id: 'chiave', s: 3.4, rot: 0.62, flip: true }], clean: MED }),
    pg('corona', 'La corona', 2, 'Apocalisse 2,10', '«Sii fedele e ti darò la corona della vita».',
      { seed: 25, frame: M.diamonds, out: { n: 1, w: 50, L: 96 }, field: ['hex', 62], subs: [{ id: 'corona', s: 3.2 }], clean: MED }),
    pg('arpa', 'L\u2019arpa di Davide', 2, 'Salmo 33,2', 'Lodate il Signore con la cetra, con l\u2019arpa cantate a lui.',
      { seed: 26, frame: M.double, out: { n: 1, w: 48, L: 100 }, field: ['voronoi', 112], subs: [{ id: 'arpa', s: 3.3 }], clean: MED }),
    pg('anfora', 'L\u2019anfora', 2, 'Giovanni 2,7', 'A Cana Gesù fece riempire d\u2019acqua le anfore.',
      { seed: 27, frame: M.bricks, out: { n: 1, w: 50, L: 96 }, field: ['scale', 62, { ky: 0.9 }], subs: [{ id: 'anfora', s: 3.7 }], clean: MED }),
    pg('torre', 'La torre', 2, 'Proverbi 18,10', 'Il nome del Signore è una torre fortissima.',
      { seed: 28, frame: M.zig, out: { n: 1, w: 50, L: 100 }, field: ['brick', 124, 82], subs: [{ id: 'torre', s: 3.75 }], clean: MED }),
    pg('casa', 'La casa sulla roccia', 2, 'Matteo 7,24', 'L\u2019uomo saggio costruì la sua casa sulla roccia.',
      { seed: 29, frame: M.arcs, out: { n: 1, w: 48, L: 100 }, field: ['voronoi', 118], subs: [{ id: 'casa', s: 3.15, y: 505 }], clean: MED }),
    pg('chiesa', 'La chiesetta', 2, 'Salmo 122,1', '«Quale gioia, quando mi dissero: andremo alla casa del Signore!»',
      { seed: 30, frame: M.wave, out: { n: 1, w: 48, L: 100 }, field: ['grid', 108], subs: [{ id: 'chiesa', s: 3.7 }], clean: MED }),
    pg('candela', 'La candela', 2, 'Matteo 5,16', '«Risplenda la vostra luce davanti agli uomini».',
      { seed: 31, frame: M.meander, out: { n: 1, w: 48, L: 96 },
        fields: [{ spec: () => T.radial(500, 300, [150, 290, 440, 600, 780], 150, { inner: false }) }], subs: [{ id: 'candela', s: 3.5 }], clean: MED }),
    pg('cometa', 'La stella cometa', 2, 'Matteo 2,2', '«Abbiamo visto spuntare la sua stella».',
      { seed: 32, frame: M.diamonds, out: { n: 1, w: 48, L: 96 }, field: ['grid', 108, { angle: 45 }], subs: [{ id: 'cometa', s: 3.4 }], clean: MED }),
    pg('monte', 'Il monte', 2, 'Salmo 121,1', '«Alzo gli occhi verso i monti: da dove mi verrà l\u2019aiuto?»',
      { seed: 33, frame: M.bricks, out: { n: 1, w: 48, L: 100 }, field: ['tri', 168], subs: [{ id: 'montagna', s: 3.5, y: 520 }], clean: MED }),
    pg('conchiglia', 'La conchiglia', 2, 'Marco 1,9', 'Con una conchiglia si versa l\u2019acqua del battesimo.',
      { seed: 34, frame: M.wave, out: { n: 1, w: 50, L: 96 }, field: ['scale', 76, { ky: 0.85 }], subs: [{ id: 'conchiglia', s: 3.5 }], clean: MED }),
    pg('tartaruga', 'La tartaruga', 2, 'Genesi 1,25', 'Dio fece gli animali, ciascuno secondo la sua specie.',
      { seed: 35, frame: M.zig, out: { n: 1, w: 50, L: 96 }, field: ['hex', 64], subs: [{ id: 'tartaruga', s: 3.5 }], clean: MED }),
    pg('farfalla', 'La farfalla', 2, '2 Corinzi 5,17', 'Chi è in Cristo è una creatura nuova.',
      { seed: 36, frame: M.braid, out: { n: 1, w: 48, L: 100 }, field: ['voronoi', 112], subs: [{ id: 'farfalla', s: 3.35 }], clean: MED }),
    pg('gallo', 'Il gallo', 2, 'Marco 13,35', 'Vegliate: non sapete se il padrone tornerà al canto del gallo.',
      { seed: 37, frame: M.double, out: { n: 1, w: 48, L: 100 }, field: ['brick', 122, 80], subs: [{ id: 'gallo', s: 3.3 }], clean: MED }),
    pg('luna', 'La luna e le stelle', 2, 'Salmo 8,4', 'Quando vedo i tuoi cieli, la luna e le stelle che tu hai fissato…',
      { seed: 38, frame: M.arcs, out: { n: 1, w: 44, L: 96 }, field: ['voronoi', 120], clean: MED,
        subs: [{ id: 'luna', s: 3.2, x: 440, y: 500 }, { d: starD(730, 300, 70, 30, 4), in: 'plain' }, { d: starD(770, 560, 56, 24, 4), in: 'plain' }, { d: starD(660, 740, 60, 26, 4), in: 'plain' }] }),

    /* ===== ricchi ===== */
    pg('due-pesci', 'I pani e i pesci', 3, 'Matteo 14,17', '«Non abbiamo che cinque pani e due pesci»: il mosaico di Tabga.',
      { seed: 8, frame: R.wave, out: { n: 1, w: 40, L: 60 }, field: ['grid', 62, { jitter: 4 }],
        subs: [{ id: 'cestino', s: 2.3, x: 500, y: 410 }, { id: 'pesce', s: 1.75, x: 292, y: 760, in: { w: 36, L: 52 } }, { id: 'pesce', s: 1.75, x: 708, y: 760, flip: true, in: { w: 36, L: 52 } }] }),
    pg('cuore', 'Il cuore', 3, '1 Giovanni 4,8', 'Dio è amore.',
      { seed: 9, frame: R.diamonds, out: { n: 1, w: 44, L: 62 }, field: ['hex', 46], subs: [{ id: 'cuore', s: 3.2, y: 505, in: { w: 48, L: 64, core: 64 } }] }),
    pg('balena', 'La balena di Giona', 3, 'Giona 2,1', 'Il Signore dispose che un grosso pesce inghiottisse Giona.',
      { seed: 10, frame: R.arcs, out: { n: 1, w: 42, L: 60 }, field: ['scale', 50, { ky: 0.8 }], subs: [{ id: 'balena', s: 3.5, y: 500, in: { w: 48, L: 62, core: 62 } }] }),
    pg('croce-fiorita', 'La croce fiorita', 3, 'Giovanni 12,32', 'Dalla croce fiorisce la vita.',
      { seed: 12, frame: R.meander, round: { r: 322, w: 50, n: 16, type: 'arcs', corner: ['grid', 84], rot: 0.1 }, out: { n: 1, w: 40, L: 56 },
        field: ['grid', 60, { angle: 45 }], subs: [{ id: 'crocefiorita', s: 2.55 }] }),
    pg('calice', 'Il calice, l\u2019uva e il grano', 3, 'Luca 22,19-20', 'Il pane e il vino dell\u2019ultima cena.',
      { seed: 40, frame: R.zig, out: { n: 1, w: 38, L: 60 }, field: ['brick', 78, 54],
        subs: [{ id: 'calice', s: 2.9, x: 500, y: 480 }, { id: 'uva', s: 1.75, x: 215, y: 560 }, { id: 'spiga', s: 2.0, x: 790, y: 560 }] }),
    pg('vite', 'La vite e i tralci', 3, 'Giovanni 15,5', '«Io sono la vite, voi i tralci».',
      { seed: 41, frame: R.braid, out: { n: 1, w: 40, L: 60 }, field: ['voronoi', 70],
        subs: [{ id: 'uva', s: 3.0, x: 500, y: 520 }, { id: 'foglia', s: 1.35, x: 215, y: 300, rot: -0.5 }, { id: 'foglia', s: 1.35, x: 790, y: 700, rot: 2.7 }] }),
    pg('arca', 'L\u2019arca e l\u2019arcobaleno', 3, 'Genesi 9,13', '«Pongo il mio arco sulle nubi: sarà il segno dell\u2019alleanza».',
      () => {
        const bow = T.radial(500, 640, [330, 380, 430, 480], 78, { a0: PI, a1: 2 * PI, sides: false });
        const arch = []; for (let i = 0; i <= 60; i++) { const a = PI + (i / 60) * PI; arch.push([500 + Math.cos(a) * 480, 640 + Math.sin(a) * 480]); }
        for (let i = 60; i >= 0; i--) { const a = PI + (i / 60) * PI; arch.push([500 + Math.cos(a) * 330, 640 + Math.sin(a) * 330]); }
        return { seed: 42, frame: R.bricks, out: { n: 1, w: 38, L: 60 }, subs: [{ id: 'arca', s: 2.6, x: 500, y: 590 }],
          fields: [{ spec: ['grid', 64], out: [arch, sea(700, 12, 190)] }, { spec: () => bow, in: arch, out: [sea(700, 12, 190)] }, seaField(700, 12, 190, 96, 54)],
          lines: [smooth(loopOf(arch)), seaLine(700, 12, 190)] };
      }),
    pg('barca', 'La barca sul lago', 3, 'Marco 4,39', 'Gesù disse al mare: «Taci, calmati!». E ci fu grande bonaccia.',
      { seed: 43, frame: R.wave, out: { n: 1, w: 38, L: 60 }, subs: [{ id: 'barca', s: 3.0, x: 500, y: 430 }],
        fields: [{ spec: ['grid', 64, { jitter: 4 }], out: [sea(640, 14, 210)] }, seaField(640, 14, 210, 90, 52)], lines: [seaLine(640, 14, 210)] }),
    pg('sole', 'Il sole', 3, 'Salmo 113,3', 'Dal sorgere del sole al suo tramonto sia lodato il nome del Signore.',
      { seed: 44, frame: R.zig, out: { n: 1, w: 40, L: 64 }, field: ['grid', 64, { angle: 45 }],
        subs: [{ d: starD(500, 500, 330, 212, 12), in: { field: () => T.radial(500, 500, [70, 130, 188], 62).concat(T.rays(500, 500, 12, PI / 12 - PI / 2, 188, 212)) } }] }),
    pg('albero', 'L\u2019albero della vita', 3, 'Apocalisse 22,2', 'In mezzo alla città c\u2019è un albero di vita che dà frutti ogni mese.',
      { seed: 45, frame: R.diamonds, out: { n: 1, w: 40, L: 60 }, field: ['voronoi', 68], subs: [{ id: 'albero', s: 3.7, y: 500 }] }),
    pg('gigli', 'I gigli del campo', 3, 'Matteo 6,28', '«Guardate come crescono i gigli del campo».',
      { seed: 46, frame: R.arcs, out: { n: 1, w: 38, L: 60 }, field: ['hex', 40],
        subs: [{ id: 'giglio', s: 3.0, x: 500, y: 470 }, { id: 'tulipano', s: 1.9, x: 190, y: 640 }, { id: 'tulipano', s: 1.9, x: 810, y: 640, flip: true }] }),
    pg('girasole', 'Il girasole', 3, 'Salmo 84,12', 'Il Signore è sole e scudo.',
      { seed: 47, frame: R.double, out: { n: 1, w: 40, L: 60 }, field: ['tri', 84], subs: [{ id: 'girasole', s: 3.9, y: 500 }] }),
    pg('angelo', 'L\u2019angelo', 3, 'Luca 2,10', '«Non temete: vi annuncio una grande gioia».',
      { seed: 48, frame: R.bricks, out: { n: 1, w: 40, L: 60 }, field: ['scale', 46, { ky: 0.9 }], subs: [{ id: 'angelo', s: 3.5, y: 505 }] }),
    pg('pesce-lago', 'Il pesce del lago', 3, 'Giovanni 21,6', '«Gettate la rete dalla parte destra della barca e troverete».',
      { seed: 49, frame: R.wave, out: { n: 1, w: 42, L: 62 }, field: ['brick', 84, 50],
        subs: [{ id: 'pesciolino', s: 3.6, y: 500, keep: [0, 3, 7, 8], in: { field: ['scale', 36, { ky: 0.9, angle: 90 }] } }] }),
    pg('melagrana', 'La melagrana', 3, 'Cantico 4,13', 'Un frutto pieno di chicchi, come un tesoro.',
      { seed: 50, frame: R.zig, round: { r: 330, w: 46, n: 18, type: 'braid', corner: ['grid', 78] }, out: { n: 1, w: 40, L: 58 },
        fields: [{ spec: () => T.radial(500, 500, [150, 215, 280, 345], 62, { inner: false, outer: false }) }], subs: [{ id: 'melagrana', s: 2.7, y: 490 }] }),
    pg('pecora', 'La pecorella ritrovata', 3, 'Luca 15,6', '«Rallegratevi con me: ho trovato la mia pecora che era perduta».',
      { seed: 51, frame: R.meander, out: { n: 2, w: 40, L: 60 }, field: ['grid', 62, { jitter: 5 }], subs: [{ id: 'pecora', s: 3.3, y: 500 }] }),
    pg('ulivo', 'Il ramo d\u2019ulivo', 3, 'Salmo 52,10', '«Io sono come un olivo verdeggiante nella casa di Dio».',
      { seed: 52, frame: R.braid, out: { n: 1, w: 38, L: 58 }, field: ['brick', 80, 52, { angle: 90 }], subs: [{ id: 'ulivo', s: 3.7, y: 500 }] }),
    pg('spighe', 'Il grano e il pane', 3, 'Giovanni 12,24', 'Il chicco di grano caduto in terra porta molto frutto.',
      { seed: 53, frame: R.diamonds, out: { n: 1, w: 38, L: 58 }, field: ['grid', 60, { angle: 45 }],
        subs: [{ id: 'spiga', s: 2.05, x: 500, y: 345 }, { id: 'spiga', s: 2.05, x: 300, y: 365, rot: -0.22 }, { id: 'spiga', s: 2.05, x: 700, y: 365, rot: 0.22, flip: true },
          { id: 'pagnotta', s: 2.3, x: 500, y: 735 }] }),
    pg('tavole', 'Le tavole della Legge', 3, 'Esodo 31,18', 'Dio diede a Mosè le due tavole di pietra.',
      { seed: 54, frame: R.bricks, out: { n: 1, w: 40, L: 60 },
        fields: [{ spec: () => T.radial(500, 520, [300, 362, 424, 486, 548, 620, 700], 64, { inner: false }) }], subs: [{ id: 'tavole', s: 3.3, y: 520 }] }),

    /* ===== pavimenti geometrici ===== */
    pg('rosone', 'Il rosone di tessere', 3, null, 'Giri e giri di tessere attorno alla croce, come nei pavimenti delle basiliche.',
      { seed: 60, frame: R.zig, out: 0, field: ['grid', 84],
        subs: [{ d: circD(500, 500, 372), ring: false, svg: A.open(T.d(T.radial(500, 500, [74, 132, 192, 252, 312, 372], 62, { outer: false }))) + A.mandala.cross(500, 500, 50, 24) }] }),
    { id: 'mosaico-nodo', title: 'Il nodo di Salomone', level: 3, text: 'Due anelli intrecciati che non si sciolgono: un segno antico di ciò che dura per sempre.',
      make() {
        const b = bench(61), fr = T.frame(R.double), w = 64, a = 150, r = 120, len = 4 * a + 2 * PI * r;
        b.svg += fr.svg; for (const l of fr.lines) b.fixed.push(l);
        /* punto e direzione lungo l'anello orizzontale; quello verticale è lo stesso, ribaltato sulla diagonale */
        const at = (s, vert) => {
          s = ((s % len) + len) % len;
          let p, t;
          if (s < 2 * a) { p = [-a + s, -r]; t = [1, 0]; }
          else if (s < 2 * a + PI * r) { const q = (s - 2 * a) / r - PI / 2; p = [a + Math.cos(q) * r, Math.sin(q) * r]; t = [-Math.sin(q), Math.cos(q)]; }
          else if (s < 4 * a + PI * r) { p = [a - (s - 2 * a - PI * r), r]; t = [-1, 0]; }
          else { const q = (s - 4 * a - PI * r) / r + PI / 2; p = [-a + Math.cos(q) * r, Math.sin(q) * r]; t = [-Math.sin(q), Math.cos(q)]; }
          return vert ? { p: [500 + p[1], 500 + p[0]], t: [t[1], t[0]] } : { p: [500 + p[0], 500 + p[1]], t };
        };
        const ringD = (vert, off) => { const pts = []; for (let i = 0; i < 120; i++) { const q = at((i / 120) * len, vert), g = vert ? -1 : 1; pts.push([q.p[0] + g * q.t[1] * off, q.p[1] - g * q.t[0] * off]); } return pts; };
        /* tagli a passo regolare fra un incrocio e l'altro; sugli incroci niente tagli: così si vede chi passa sopra */
        const e = w / 2 + 2.5, x1 = a - r, x2 = a + r, cross = [x1, x2, x1 + 2 * a + PI * r, x2 + 2 * a + PI * r], stops = [];
        cross.forEach((c0, i) => {
          const s0 = c0 + e, s1 = (i + 1 < 4 ? cross[i + 1] : cross[0] + len) - e, k = Math.max(1, Math.round((s1 - s0) / 58));
          for (let j = 1; j < k; j++) stops.push(s0 + ((s1 - s0) * j) / k);
        });
        const link = (vert) => {
          let t = A.band(T.curve(ringD(vert, 0), true), w, 5), cuts = '';
          for (const s of stops) { const q = at(s, vert); cuts += `M${n(q.p[0] - q.t[1] * w / 2)} ${n(q.p[1] + q.t[0] * w / 2)}L${n(q.p[0] + q.t[1] * w / 2)} ${n(q.p[1] - q.t[0] * w / 2)}`; }
          return t + A.open(cuts);
        };
        const outer = [ringD(false, w / 2 + 2.5), ringD(true, w / 2 + 2.5)];
        b.fix(outer);
        b.add(T.clip(fieldEdges(['grid', 62, { jitter: 4 }], fr.box, b.rng, true), [fr.poly].concat(outer), (x, y) => fr.test(x, y) && !T.any(outer, x, y)));
        const sq = (x, y) => polyD(T.rect(x - e - 3, y - e - 3, x + e + 3, y + e + 3));
        b.top = link(true) + link(false) + A.clip(sq(500 + r, 500 - r) + sq(500 - r, 500 + r), link(true)) + A.circle(500, 500, 46) + A.circle(500, 500, 20);
        return b.end(5, 4.5);
      } },
    pg('scacchi', 'Il pavimento a scacchi', 3, null, 'Un tappeto di quadrati con la stella al centro.',
      { seed: 62, frame: R.meander, out: 0, field: ['grid', 70],
        subs: [{ d: circD(500, 500, 206), ring: false, svg: T.ringBand(500, 500, 158, 206, 10, 'arcs').svg + S.draw('stella8', 500, 500, 1.3) }] }),
    { id: 'mosaico-ventagli', title: 'Il pavimento a ventagli', level: 3, text: 'Tessere messe a ventaglio, come le code dei pavoni nei mosaici antichi.',
      make() {
        const fr = T.frame(R.wave), x0 = fr.box[0], y0 = fr.box[1], W = fr.box[2] - x0, Rr = W / 6, r1 = Rr * 0.34, r2 = Rr * 0.67;
        let t = '';
        for (let j = 0; j <= 7; j++) for (let i = -1; i <= 3; i++) {
          const cx = x0 + (2 * i + (j & 1) + 1) * Rr, cy = y0 + j * Rr;
          let cuts = '';
          for (const [ra, rb, k] of [[r1, r2, 4], [r2, Rr, 6]]) for (let u = 1; u < k; u++) { const q = PI + (u / k) * PI; cuts += `M${n(cx + Math.cos(q) * ra)} ${n(cy + Math.sin(q) * ra)}L${n(cx + Math.cos(q) * rb)} ${n(cy + Math.sin(q) * rb)}`; }
          t += A.path(`M${n(cx - Rr)} ${n(cy)}A${n(Rr)} ${n(Rr)} 0 0 1 ${n(cx + Rr)} ${n(cy)}Z`) +
            A.path(`M${n(cx - r2)} ${n(cy)}A${n(r2)} ${n(r2)} 0 0 1 ${n(cx + r2)} ${n(cy)}Z`) + A.path(`M${n(cx - r1)} ${n(cy)}A${n(r1)} ${n(r1)} 0 0 1 ${n(cx + r1)} ${n(cy)}Z`) +
            A.open(cuts + `M${n(cx)} ${n(cy - Rr)}L${n(cx)} ${n(cy - 2 * Rr)}`);
        }
        return A.svg(fr.svg + A.clip(polyD(fr.poly), t) + A.rect(x0, y0, W, W, 0, 'fill="none"'), { sw: 4.5 });
      } },
    { id: 'mosaico-ottagoni', title: 'Ottagoni e quadrati', level: 3, text: 'Un pavimento di ottagoni, ognuno con il suo fiore di tessere.',
      make() {
        const fr = T.frame(R.braid), x0 = fr.box[0], y0 = fr.box[1], W = fr.box[2] - x0, P = W / 4, h = P / 2, c = h * Math.tan(PI / 8);
        let t = '';
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
          const cx = x0 + (i + 0.5) * P, cy = y0 + (j + 0.5) * P, V = [[c, -h], [h, -c], [h, c], [c, h], [-c, h], [-h, c], [-h, -c], [-c, -h]];
          let cuts = '';
          for (const v of V) cuts += `M${n(cx + v[0] * 0.5)} ${n(cy + v[1] * 0.5)}L${n(cx + v[0])} ${n(cy + v[1])}`;
          t += A.poly(V.map((v) => [cx + v[0], cy + v[1]])) + A.open(cuts) + A.poly(V.map((v) => [cx + v[0] * 0.5, cy + v[1] * 0.5])) + A.circle(cx, cy, h * 0.24);
        }
        return A.svg(fr.svg + A.clip(polyD(fr.poly), t) + A.rect(x0, y0, W, W, 0, 'fill="none"'), { sw: 4.5 });
      } },
    { id: 'mosaico-sei-petali', title: 'La rosa a sei petali', level: 3, text: 'Sei petali disegnati con il compasso: un fiore che i mosaicisti amavano molto.',
      make() {
        const b = bench(65), fr = T.frame(R.diamonds), Rp = 196, c = 500;
        b.svg += fr.svg; for (const l of fr.lines) b.fixed.push(l);
        const outer = T.circle(c, c, 386);
        b.fix([outer]);
        b.add(T.clip(fieldEdges(['grid', 80], fr.box, b.rng, true), [fr.poly, outer], (x, y) => fr.test(x, y) && hyp(x - c, y - c) > 386.5));
        let t = A.circle(c, c, 386) + A.open(T.d(T.radial(c, c, [Rp, 259, 322, 386], 64, { inner: false, outer: false }))) + A.circle(c, c, Rp);
        for (let i = 0; i < 6; i++) {
          const q = (i / 6) * 2 * PI - PI / 2, px = c + Math.cos(q) * Rp, py = c + Math.sin(q) * Rp;
          t += A.path(`M${c} ${c}A${Rp} ${Rp} 0 0 1 ${n(px)} ${n(py)}A${Rp} ${Rp} 0 0 1 ${c} ${c}Z`);
        }
        b.svg += t + A.circle(c, c, 52) + A.circle(c, c, 22);
        return b.end(4.5);
      } }
  ]);
})();
