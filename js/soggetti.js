/* Arca dei Colori — libreria di sagome ("soggetti") riusate da più stili: zentangle, mosaico, vetrate, pop art,
   colora con i numeri, doodle. Va caricata dopo js/artkit.js (funziona nel browser e in Node).

   window.ADC.Soggetti (S):
     S.list                       elenco dei soggetti
     S.ids                        elenco degli id
     S.get(id)                    il soggetto (o undefined)
     S.byTag(tag)                 i soggetti con quell'etichetta: simbolo, animale, pianta, cielo, oggetto, cibo, luogo, festa
     S.outline(id, x, y, s, flip) il contorno portato al centro (x, y) e scalato (s = 1: riquadro largo 200 unità); stringa di tracciato
     S.draw(id, x, y, s, o)       SVG: contorno + dettagli + puntini. o = { flip, details: false (interno vuoto), thin: spessore delle linee aperte (3) }
     S.fit(id, w, h)              la scala s con cui il soggetto entra giusto in un riquadro w × h

   Ogni soggetto: { id, name, tags, d, details: [{ d, closed, hole }], dots: [[x, y, r]], w, h }
     - coordinate in un riquadro centrato su (0,0): tutto sta fra -100 e 100; il lato più lungo misura 190 (w, h = misure vere);
     - d: UN solo tracciato chiuso, senza incroci, comandi assoluti M L C Z;
     - details chiusi (closed: true): zone da colorare a parte. Vanno disegnati nell'ordine dato, bianchi e pieni:
       quelli che vengono dopo coprono quelli prima (l'ala copre il corpo, la corolla copre i petali);
     - hole: true (solo su pochi dettagli chiusi): è un buco da cui si vede lo sfondo (manici, occhielli, corde dell'arpa);
     - details aperti (closed: false): linee sottili di dettaglio;
     - dots: puntini neri pieni (occhi, bacche). S.draw li disegna da solo.

   Le sagome sono scritte con pochi punti e una piccola "penna" (qui sotto) che li unisce con curve morbide;
   alla fine ogni soggetto viene centrato e portato alla misura giusta. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, PI = Math.PI, RAD = PI / 180, hyp = Math.hypot;
  const S = (ADC.Soggetti = {});
  const byId = {};
  S.list = [];

  /* =====================================================================================
     PENNA. Un "pezzo" è { p: [x0, y0], g: [segmenti], closed }.
     Un segmento è [x, y] (retta) oppure [x1, y1, x2, y2, x, y] (curva di Bézier cubica).
     ===================================================================================== */
  const K = 0.36;
  const endOf = (pc) => { const s = pc.g[pc.g.length - 1]; return s ? [s[s.length - 2], s[s.length - 1]] : pc.p; };

  /* arco di cerchio da p0 a p1 che spazza `deg` gradi; deg > 0: la pancia sta a sinistra di chi cammina (sullo schermo) */
  function arcSegs(p0, p1, deg) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = hyp(dx, dy), th = Math.abs(deg) * RAD, sg = deg < 0 ? -1 : 1;
    const r = L / (2 * Math.sin(th / 2)), ux = dx / L, uy = dy / L, k = sg * r * Math.cos(th / 2);
    const cx = (p0[0] + p1[0]) / 2 - uy * k, cy = (p0[1] + p1[1]) / 2 + ux * k;
    const a0 = Math.atan2(p0[1] - cy, p0[0] - cx), nSeg = Math.max(1, Math.ceil(th / (PI / 4) - 1e-6)), da = (sg * th) / nSeg, h = (4 / 3) * Math.tan(da / 4) * r;
    const out = [];
    for (let i = 0; i < nSeg; i++) {
      const a = a0 + da * i, b = a + da, last = i === nSeg - 1;
      const ax = cx + r * Math.cos(a), ay = cy + r * Math.sin(a), bx = last ? p1[0] : cx + r * Math.cos(b), by = last ? p1[1] : cy + r * Math.sin(b);
      out.push([ax - h * Math.sin(a), ay + h * Math.cos(a), bx + h * Math.sin(b), by - h * Math.cos(b), bx, by]);
    }
    return out;
  }

  /* Curva morbida per punti. Punto = [x, y, segni, gradi]; segni (stringa) dice come si ARRIVA al punto e com'è il punto:
       'c' spigolo · 'p' punta (spigolo con i lati quasi dritti) · 'l' ci si arriva in linea retta · 'a' ci si arriva con un arco di cerchio di `gradi`
     Senza segni: curva morbida. open = true: linea aperta. I nodi del pezzo restano in pc.n (per part / zone). */
  function spl(pts, open) {
    const N = pts.length, closed = !open, P = (i) => pts[((i % N) + N) % N];
    const fl = (i) => P(i)[2] || '';
    const has = (i) => closed || (i >= 0 && i < N - 1);
    const edge = (i) => { if (!has(i)) return null; const f = fl(i + 1); return f.indexOf('a') >= 0 ? 'a' : f.indexOf('l') >= 0 ? 'l' : 's'; };
    function tan(i) {
      if (fl(i).indexOf('c') >= 0 || fl(i).indexOf('p') >= 0) return null;
      const ein = edge(i - 1), eout = edge(i);
      if (ein === 'a' || eout === 'a' || !ein || !eout) return null;
      const p = P(i), a = P(i - 1), b = P(i + 1);
      let tx, ty;
      if (ein === 'l') { tx = p[0] - a[0]; ty = p[1] - a[1]; }
      else if (eout === 'l') { tx = b[0] - p[0]; ty = b[1] - p[1]; }
      else {
        const da = hyp(p[0] - a[0], p[1] - a[1]) || 1, db = hyp(b[0] - p[0], b[1] - p[1]) || 1;
        tx = ((p[0] - a[0]) / da) * db + ((b[0] - p[0]) / db) * da; ty = ((p[1] - a[1]) / da) * db + ((b[1] - p[1]) / db) * da;
      }
      const L = hyp(tx, ty) || 1;
      return [tx / L, ty / L];
    }
    const pc = { p: [pts[0][0], pts[0][1]], g: [], closed, at: [], n: pts };
    const M = closed ? N : N - 1;
    for (let i = 0; i < M; i++) {
      pc.at.push(pc.g.length);
      const p0 = P(i), p1 = P(i + 1), e = edge(i);
      if (e === 'l') pc.g.push([p1[0], p1[1]]);
      else if (e === 'a') { const a = arcSegs(p0, p1, p1[3]); for (const s of a) pc.g.push(s); }
      else {
        const L = hyp(p1[0] - p0[0], p1[1] - p0[1]) || 1, d = L * K, ch = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L];
        const t0 = fl(i).indexOf('p') >= 0 ? ch : tan(i), t1 = fl(i + 1).indexOf('p') >= 0 ? ch : tan(i + 1);
        if (!t0 && !t1) pc.g.push([p1[0], p1[1]]);
        else pc.g.push([t0 ? p0[0] + t0[0] * d : p0[0], t0 ? p0[1] + t0[1] * d : p0[1], t1 ? p1[0] - t1[0] * d : p1[0], t1 ? p1[1] - t1[1] * d : p1[1], p1[0], p1[1]]);
      }
    }
    pc.at.push(pc.g.length);
    return pc;
  }
  const arc = (pts) => spl(pts, true);

  /* legge un tracciato scritto a mano (M L C Q Z assoluti) */
  function P(d) {
    const pc = { p: null, g: [], closed: false };
    let cur = null;
    d.replace(/([MLCQZ])([^MLCQZ]*)/g, (m, c, args) => {
      const v = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
      if (c === 'Z') pc.closed = true;
      else if (c === 'M') { pc.p = [v[0], v[1]]; cur = pc.p; for (let i = 2; i + 1 < v.length; i += 2) { pc.g.push([v[i], v[i + 1]]); cur = [v[i], v[i + 1]]; } }
      else if (c === 'L') for (let i = 0; i + 1 < v.length; i += 2) { pc.g.push([v[i], v[i + 1]]); cur = [v[i], v[i + 1]]; }
      else if (c === 'C') for (let i = 0; i + 5 < v.length; i += 6) { pc.g.push(v.slice(i, i + 6)); cur = [v[i + 4], v[i + 5]]; }
      else if (c === 'Q') for (let i = 0; i + 3 < v.length; i += 4) {
        const qx = v[i], qy = v[i + 1], ex = v[i + 2], ey = v[i + 3];
        pc.g.push([cur[0] + (2 / 3) * (qx - cur[0]), cur[1] + (2 / 3) * (qy - cur[1]), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey]);
        cur = [ex, ey];
      }
      return '';
    });
    return pc;
  }
  /* poligono chiuso da una lista di punti */
  const poly = (pts) => ({ p: pts[0].slice(0, 2), g: pts.slice(1).map((p) => [p[0], p[1]]), closed: true });
  const line = (x0, y0, x1, y1) => ({ p: [x0, y0], g: [[x1, y1]], closed: false });

  function rev(pc) {
    const pts = [pc.p].concat(pc.g.map((s) => [s[s.length - 2], s[s.length - 1]])), g = [];
    for (let i = pc.g.length - 1; i >= 0; i--) { const s = pc.g[i], to = pts[i]; g.push(s.length === 2 ? [to[0], to[1]] : [s[2], s[3], s[0], s[1], to[0], to[1]]); }
    return { p: pts[pts.length - 1].slice(), g, closed: pc.closed };
  }
  /* trasforma tutti i punti di un pezzo */
  function map(pc, f) {
    return { p: f(pc.p[0], pc.p[1]), g: pc.g.map((s) => { const o = []; for (let i = 0; i < s.length; i += 2) { const q = f(s[i], s[i + 1]); o.push(q[0], q[1]); } return o; }), closed: pc.closed };
  }
  const mx = (pc) => map(pc, (x, y) => [-x, y]);
  /* scala, gira (gradi) e sposta */
  function mv(pc, dx, dy, sc, deg) {
    sc = sc == null ? 1 : sc;
    const c = Math.cos((deg || 0) * RAD), s = Math.sin((deg || 0) * RAD);
    return map(pc, (x, y) => [dx + (x * c - y * s) * sc, dy + (x * s + y * c) * sc]);
  }
  const both = (pc) => [pc, mx(pc)];
  /* segna un dettaglio chiuso come "buco": si vede lo sfondo (l'occhiello di una chiave, lo spazio sotto un manico) */
  const H = (pc) => { pc.hole = true; return pc; };
  /* unisce più pezzi uno dopo l'altro (se non si toccano aggiunge una retta) */
  function cat() {
    const out = { p: null, g: [], closed: false };
    for (const pc of arguments) {
      if (!pc) continue;
      if (!out.p) out.p = pc.p.slice();
      else { const e = endOf(out); if (hyp(e[0] - pc.p[0], e[1] - pc.p[1]) > 0.05) out.g.push([pc.p[0], pc.p[1]]); }
      for (const s of pc.g) out.g.push(s);
    }
    return out;
  }
  function C() { const o = cat.apply(null, arguments); o.closed = true; return o; }
  /* segmenti da i a j (escluso) di un pezzo */
  function sub(pc, i, j) {
    const st = i === 0 ? pc.p : [pc.g[i - 1][pc.g[i - 1].length - 2], pc.g[i - 1][pc.g[i - 1].length - 1]];
    return { p: st.slice(), g: pc.g.slice(i, j), closed: false };
  }
  /* indice del nodo più vicino a un punto */
  function idx(pc, a) {
    if (typeof a === 'number') return a;
    let best = 0, bd = 1e9;
    pc.n.forEach((q, i) => { const d = hyp(q[0] - a[0], q[1] - a[1]); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  /* tratto del contorno dal nodo a al nodo b, andando avanti */
  function part(pc, a, b) {
    const ia = idx(pc, a), ib = idx(pc, b), N = pc.n.length, g = [];
    let i = ia;
    do { for (let k = pc.at[i]; k < pc.at[i + 1]; k++) g.push(pc.g[k]); i = (i + 1) % N; } while (i !== ib);
    return { p: [pc.n[ia][0], pc.n[ia][1]], g, closed: false };
  }
  /* Zona chiusa che usa tratti veri del contorno: zone(o, a, b, interno [, a2, b2, interno2 …]).
     Segue il contorno da a fino a b, poi torna passando per i punti `interno` fino all'a successivo (o al primo).
     Se l'ultimo elemento di `interno` è una stringa, è il segno del punto d'arrivo ('l' = in linea retta, 'a110' = con un arco di 110°). */
  function zone(o) {
    const args = [].slice.call(arguments, 1), T = [], pcs = [];
    for (let i = 0; i < args.length; i += 3) T.push([idx(o, args[i]), idx(o, args[i + 1]), args[i + 2] || []]);
    T.forEach((t, k) => {
      const nx = T[(k + 1) % T.length], from = o.n[t[1]], to = o.n[nx[0]];
      let inner = t[2], endFlag = 'c', sweep;
      if (inner.length && typeof inner[inner.length - 1] === 'string') {
        const f = inner[inner.length - 1];
        if (f[0] === 'a') { endFlag = 'a'; sweep = +f.slice(1); } else endFlag = f + 'c';
        inner = inner.slice(0, -1);
      }
      pcs.push(part(o, t[0], t[1]));
      pcs.push(spl([[from[0], from[1], 'c']].concat(inner, [[to[0], to[1], endFlag, sweep]]), true));
    });
    return C.apply(null, pcs);
  }
  /* figura simmetrica: mezza sagoma (dall'asse in alto all'asse in basso, lato destro) → lista di punti completa.
     Il punto i della metà (0 < i < n-1) ha il gemello all'indice 2n-2-i. */
  function symPts(half) {
    const n = half.length, out = half.map((p) => p.slice());
    for (let i = n - 2; i >= 1; i--) {
      const p = half[i], nxt = half[i + 1], f = nxt[2] || '';
      /* il tratto che arrivava al punto dopo ora arriva a questo: ne eredita il tipo; lo spigolo resta del punto */
      const corner = (p[2] || '').indexOf('c') >= 0 ? 'c' : '';
      const q = [-p[0], p[1], (f.indexOf('a') >= 0 ? 'a' : f.indexOf('l') >= 0 ? 'l' : '') + corner];
      if (f.indexOf('a') >= 0) q[3] = nxt[3];
      out.push(q);
    }
    /* il tratto che torna al primo punto eredita il tipo del tratto che arrivava al secondo */
    const f1 = half[1][2] || '', c0 = (half[0][2] || '').indexOf('c') >= 0 ? 'c' : '';
    out[0][2] = (f1.indexOf('a') >= 0 ? 'a' : f1.indexOf('l') >= 0 ? 'l' : '') + c0;
    if (f1.indexOf('a') >= 0) out[0][3] = half[1][3];
    return out;
  }
  const sym = (half) => spl(symPts(half));
  const symP = (d) => { const h = P(d); return C(h, rev(mx(h))); };
  /* ellisse / cerchio (chiuso; parte da destra e gira in senso orario sullo schermo: destra, sotto, sinistra, sopra) */
  function ell(cx, cy, rx, ry, rot) {
    if (ry == null) ry = rx;
    const k = 0.5523, c = Math.cos((rot || 0) * RAD), s = Math.sin((rot || 0) * RAD);
    const T = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    const q = [[rx, ry * k, rx * k, ry, 0, ry], [-rx * k, ry, -rx, ry * k, -rx, 0], [-rx, -ry * k, -rx * k, -ry, 0, -ry], [rx * k, -ry, rx, -ry * k, rx, 0]];
    return { p: T(rx, 0), g: q.map((v) => [].concat(T(v[0], v[1]), T(v[2], v[3]), T(v[4], v[5]))), closed: true };
  }
  /* mandorla (foglia, chicco, petalo): centro, lunghezza, larghezza, gradi dell'asse */
  function almond(cx, cy, len, w, deg, k) {
    const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), h = len / 2, b = w / 2, o = (k || 0) * len;
    const T = (x, y, f) => [cx + x * c - y * s, cy + x * s + y * c, f];
    return spl([T(-h, 0, 'c'), T(o, -b), T(h, 0, 'c'), T(o, b)]);
  }
  /* --- catene di cerchi (nuvole, lana, chiome, grappoli) --- */
  /* incrocio fra due cerchi [cx, cy, r]: quello a sinistra (sullo schermo) di chi va da c1 a c2 */
  function jn(c1, c2) {
    const dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = hyp(dx, dy), a = (d * d + c1[2] * c1[2] - c2[2] * c2[2]) / (2 * d);
    const h = Math.sqrt(Math.max(0, c1[2] * c1[2] - a * a)), ux = dx / d, uy = dy / d;
    return [c1[0] + ux * a + uy * h, c1[1] + uy * a - ux * h];
  }
  const ptOn = (c, deg) => [c[0] + c[2] * Math.cos(deg * RAD), c[1] + c[2] * Math.sin(deg * RAD)];
  const angOn = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD;
  function cw(c, p0, p1) { let s = angOn(c, p1) - angOn(c, p0); while (s <= 0.01) s += 360; while (s > 360.01) s -= 360; return s; }
  /* nodo d'arrivo di un arco sul cerchio c, da p0 a p1 in senso orario (dir = -1: antiorario) */
  const arcN = (c, p0, p1, dir) => [p1[0], p1[1], 'a', dir === -1 ? cw(c, p0, p1) - 360 : cw(c, p0, p1)];
  /* nodi che girano (in senso orario) attorno a una fila di cerchi che si toccano.
     from/to: punti sul primo e sull'ultimo cerchio; senza: anello chiuso. Il punto `from` non è compreso. */
  function chain(cs, from, to) {
    const out = [], n = cs.length, closed = !from;
    let prev = closed ? jn(cs[n - 1], cs[0]) : from;
    for (let i = 0; i < n; i++) {
      const nxt = i < n - 1 ? jn(cs[i], cs[i + 1]) : closed ? jn(cs[n - 1], cs[0]) : to;
      out.push(arcN(cs[i], prev, nxt));
      prev = nxt;
    }
    return out;
  }
  /* direzione (unitaria) di una linea di centro in ogni suo punto */
  function dirs(pts) {
    const n = pts.length, T = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx, ty;
      if (i === 0 || i === n - 1) { tx = b[0] - a[0]; ty = b[1] - a[1]; }
      else { const da = hyp(p[0] - a[0], p[1] - a[1]) || 1, db = hyp(b[0] - p[0], b[1] - p[1]) || 1; tx = ((p[0] - a[0]) / da) * db + ((b[0] - p[0]) / db) * da; ty = ((p[1] - a[1]) / da) * db + ((b[1] - p[1]) / db) * da; }
      const L = hyp(tx, ty) || 1;
      T.push([tx / L, ty / L]);
    }
    return T;
  }
  /* i due bordi di un nastro: pts = [x, y, mezza larghezza] → { L: bordo sinistro (sullo schermo, per chi cammina), R: bordo destro, T } */
  function rails(pts) {
    const T = dirs(pts);
    return { T, L: pts.map((p, i) => [p[0] + T[i][1] * p[2], p[1] - T[i][0] * p[2]]), R: pts.map((p, i) => [p[0] - T[i][1] * p[2], p[1] + T[i][0] * p[2]]) };
  }
  /* nastro attorno a una linea di centro. pts: [x, y, mezza larghezza]; cap0/cap1 = 'r' estremità tonda (altrimenti piatta).
     Nodi: lato sinistro in avanti (0..n-1), poi lato destro all'indietro. */
  function band(pts, cap0, cap1) {
    const n = pts.length, q = rails(pts), T = q.T, out = [];
    for (let i = 0; i < n; i++) out.push([q.L[i][0], q.L[i][1], (i === 0 && cap0 !== 'r') || (i === n - 1 && cap1 !== 'r') ? 'c' : '']);
    if (cap1 === 'r') out.push([pts[n - 1][0] + T[n - 1][0] * pts[n - 1][2], pts[n - 1][1] + T[n - 1][1] * pts[n - 1][2]]);
    for (let i = n - 1; i >= 0; i--) out.push([q.R[i][0], q.R[i][1], i === n - 1 && cap1 !== 'r' ? 'lc' : i === 0 && cap0 !== 'r' ? 'c' : '']);
    if (cap0 === 'r') out.push([pts[0][0] - T[0][0] * pts[0][2], pts[0][1] - T[0][1] * pts[0][2]]);
    else out[0][2] = 'lc';
    return out;
  }
  /* Rametto: gambo (linea di centro [x, y, mezza larghezza], dalla base alla punta) con foglie e frutti attaccati ai nodi.
     items: { i: nodo, side: 1 (a sinistra di chi sale) | -1 | 0 (in punta), ang: gradi dal gambo, len, w: mezza larghezza, kind: 'leaf' | 'berry' }
     Restituisce { o: contorno, zones: foglie e frutti chiusi, ribs: nervature } */
  function sprig(cl, items) {
    const n = cl.length, q = rails(cl), T = q.T, pts = [], marks = [];
    const shape = (it, Q, t, nl, s, fwd) => {
      const ca = Math.cos(it.ang * RAD), sa = Math.sin(it.ang * RAD);
      const d = [t[0] * ca + s * nl[0] * sa, t[1] * ca + s * nl[1] * sa], m = [s * d[1], -s * d[0]], b0 = it.base || 2.6;
      const at = (u, v, f) => [Q[0] + d[0] * u + m[0] * v, Q[1] + d[1] * u + m[1] * v, f || ''];
      const Aq = [Q[0] - t[0] * b0, Q[1] - t[1] * b0, 'c'], Bq = [Q[0] + t[0] * b0, Q[1] + t[1] * b0, 'c'];
      const berry = it.kind === 'berry';
      const mid = berry ? [at(it.len * 0.6, it.w), at(it.len, 0), at(it.len * 0.6, -it.w)]
        : [at(it.len * 0.42, it.w), at(it.len, 0, 'c'), at(it.len * 0.5, -it.w * 0.85)];
      const seq = fwd ? [Aq].concat(mid, [Bq]) : [Bq].concat(mid.reverse(), [Aq]);
      marks.push({ a: pts.length, b: pts.length + seq.length - 1, rib: berry ? null : arc([at(3, 0), at(it.len * 0.5, it.w * 0.08), at(it.len - 7, 0)]) });
      for (const p of seq) pts.push(p);
    };
    const find = (i, s) => items.filter((it) => it.i === i && it.side === s)[0];
    for (let i = 0; i < n; i++) {
      const it = find(i, 1), nl = [T[i][1], -T[i][0]];
      if (it) shape(it, q.L[i], T[i], nl, 1, true); else pts.push([q.L[i][0], q.L[i][1], i === 0 ? 'c' : '']);
    }
    const end = find(n - 1, 0), e = n - 1, nle = [T[e][1], -T[e][0]];
    if (end) {
      const a = pts.length - 1; pts[a][2] = 'c';
      pts.push([cl[e][0] + T[e][0] * end.len * 0.45 + nle[0] * end.w, cl[e][1] + T[e][1] * end.len * 0.45 + nle[1] * end.w], [cl[e][0] + T[e][0] * end.len, cl[e][1] + T[e][1] * end.len, 'c'],
        [cl[e][0] + T[e][0] * end.len * 0.45 - nle[0] * end.w, cl[e][1] + T[e][1] * end.len * 0.45 - nle[1] * end.w]);
      marks.push({ a, b: pts.length, rib: arc([[cl[e][0] + T[e][0] * 3, cl[e][1] + T[e][1] * 3], [cl[e][0] + T[e][0] * (end.len - 7), cl[e][1] + T[e][1] * (end.len - 7)]]) });
    } else pts.push([cl[e][0] + T[e][0] * cl[e][2], cl[e][1] + T[e][1] * cl[e][2]]);
    for (let i = n - 1; i >= 0; i--) {
      const it = find(i, -1), nl = [T[i][1], -T[i][0]];
      if (it) shape(it, q.R[i], T[i], nl, -1, false); else pts.push([q.R[i][0], q.R[i][1], i === 0 || (i === e && end) ? 'c' : '']);
    }
    pts[0][2] = 'lc';
    const o = spl(pts);
    return { o, pts, zones: marks.map((k) => zone(o, k.a, k.b, [])), ribs: marks.map((k) => k.rib).filter(Boolean) };
  }
  /* ---------- registrazione: centra, porta a misura, scrive i tracciati ---------- */
  const r1 = (v) => Math.round(v * 10) / 10;
  function samples(pc) {
    const out = [pc.p];
    let cur = pc.p;
    for (const s of pc.g) {
      if (s.length === 2) out.push(s);
      else for (let k = 1; k <= 12; k++) {
        const t = k / 12, u = 1 - t;
        out.push([u * u * u * cur[0] + 3 * u * u * t * s[0] + 3 * u * t * t * s[2] + t * t * t * s[4], u * u * u * cur[1] + 3 * u * u * t * s[1] + 3 * u * t * t * s[3] + t * t * t * s[5]]);
      }
      cur = [s[s.length - 2], s[s.length - 1]];
    }
    return out;
  }
  /* dove un pezzo incontra la verticale x (o, con horizontal = true, l'orizzontale y): valori ordinati */
  function xCross(pc, x, horizontal) {
    const s = samples(pc), out = [], u = horizontal ? 1 : 0, v = 1 - u;
    if (pc.closed) s.push(s[0]);
    for (let i = 0; i + 1 < s.length; i++) {
      const a = s[i], b = s[i + 1];
      if ((a[u] - x) * (b[u] - x) <= 0 && a[u] !== b[u]) out.push(a[v] + ((b[v] - a[v]) * (x - a[u])) / (b[u] - a[u]));
    }
    return out.sort((p, q) => p - q);
  }
  function toD(pc, T) {
    const q = T(pc.p[0], pc.p[1]);
    let d = 'M' + q[0] + ' ' + q[1];
    for (const s of pc.g) {
      const o = [];
      for (let i = 0; i < s.length; i += 2) { const v = T(s[i], s[i + 1]); o.push(v[0], v[1]); }
      d += (s.length === 2 ? 'L' : 'C') + o.join(' ');
    }
    return d + (pc.closed ? 'Z' : '');
  }
  const flat = (list, out) => { out = out || []; for (const x of list || []) { if (Array.isArray(x)) flat(x, out); else if (x) out.push(x); } return out; };
  function add(id, name, tags, o, details, dots, opt) {
    details = flat(details);
    if (opt && opt.rot) { const R = (pc) => { const c = pc.closed, r = mv(pc, 0, 0, 1, opt.rot); r.closed = c; return r; }; o = R(o); details = details.map(R); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of samples(o)) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    let sc = 190 / Math.max(x1 - x0, y1 - y0), far = 0;
    for (const pc of [o].concat(details)) { far = Math.max(far, Math.abs(pc.p[0] - cx), Math.abs(pc.p[1] - cy)); for (const g of pc.g) for (let i = 0; i < g.length; i += 2) far = Math.max(far, Math.abs(g[i] - cx), Math.abs(g[i + 1] - cy)); }
    if (far * sc > 99.5) sc = 99.5 / far;
    const T = (x, y) => [r1((x - cx) * sc), r1((y - cy) * sc)];
    o.closed = true;
    const e = {
      id, name, tags, d: toD(o, T),
      details: details.map((pc) => { const k = { d: toD(pc, T), closed: !!pc.closed }; if (pc.hole) k.hole = true; return k; }),
      dots: (dots || []).map((v) => [r1((v[0] - cx) * sc), r1((v[1] - cy) * sc), r1(v[2] * sc)]),
      w: r1((x1 - x0) * sc), h: r1((y1 - y0) * sc)
    };
    byId[id] = e;
    S.list.push(e);
  }

  /* =====================================================================================
     SIMBOLI DELLA FEDE
     ===================================================================================== */

  /* --- croce latina: bracci che si allargano appena verso le punte --- */
  (function () {
    const o = symP('M0 -95L23 -95C19.5 -80 18 -66 18 -51C34 -51 52 -52.5 68 -56L68 -10C52 -13.5 34 -15 18 -15C18 25 20 62 25 95L0 95');
    add('croce', 'Croce', ['simbolo'], o, [P('M-18 -51L18 -51L18 -15L-18 -15Z'), ell(0, -33, 9.5)]);
  })();

  /* --- croce fiorita: ogni braccio finisce con tre lobi --- */
  (function () {
    const w = 13, r = 14.5, d = 17, cy = -26, ax = 42, ty = -64, by = 66;
    const t = (d + Math.sqrt(2 * r * r - d * d)) / 2, ub = -Math.sqrt(r * r - (d - w) * (d - w));
    const tipT = [0, ty - d - r], jT = [t, ty - t], bmT = [w, ty - ub];
    const bmR1 = [ax + ub, cy - w], jR1 = [ax + t, cy - t], tipR = [ax + d + r, cy], jR2 = [ax + t, cy + t], bmR2 = [ax + ub, cy + w];
    const bmB = [w, by + ub], jB = [t, by + t], tipB = [0, by + d + r];
    const o = sym([
      tipT, arcN([0, ty - d, r], tipT, jT), arcN([d, ty, r], jT, bmT),
      [w, cy - w, 'l'], [bmR1[0], bmR1[1], 'l'],
      arcN([ax, cy - d, r], bmR1, jR1), arcN([ax + d, cy, r], jR1, tipR), arcN([ax + d, cy, r], tipR, jR2), arcN([ax, cy + d, r], jR2, bmR2),
      [w, cy + w, 'l'], [bmB[0], bmB[1], 'l'],
      arcN([d, by, r], bmB, jB), arcN([0, by + d, r], jB, tipB)
    ]);
    add('crocefiorita', 'Croce fiorita', ['simbolo'], o, [
      poly([[-w, cy - w], [w, cy - w], [w, cy + w], [-w, cy + w]]),
      ell(0, ty, 9), ell(ax, cy, 9), ell(-ax, cy, 9), ell(0, by, 9)
    ]);
  })();

  /* --- cuore --- */
  add('cuore', 'Cuore', ['simbolo'],
    sym([[0, -56, 'c'], [16, -80], [44, -90], [74, -82], [93, -56], [94, -22], [76, 14], [44, 50], [0, 92, 'c']]), [
      sym([[0, -42, 'c'], [14, -62], [38, -72], [60, -64], [73, -44], [72, -20], [58, 6], [34, 34], [0, 66, 'c']]),
      sym([[0, -28, 'c'], [12, -44], [28, -52], [44, -46], [54, -32], [52, -12], [40, 6], [22, 24], [0, 46, 'c']])
    ]);

  /* --- pesce (ichthys) --- */
  (function () {
    const o = spl([[96, 0, 'c'], [66, 24], [26, 38], [-14, 34], [-44, 16], [-60, 8, 'c'], [-97, 44, 'lc'], [-83, 0, 'lc'], [-97, -44, 'lc'],
      [-60, -8, 'lc'], [-44, -16], [-14, -34], [26, -38], [66, -24]]);
    add('pesce', 'Pesce', ['simbolo', 'animale'], o, [
      zone(o, [-60, 8], [-60, -8], []),
      spl([[68, 0, 'c'], [44, 15], [12, 22], [-16, 18], [-38, 0, 'c'], [-16, -18], [12, -22], [44, -15]])
    ], [[80, -5, 3]]);
  })();

  /* --- stella a otto punte --- */
  (function () {
    const pt = (r, k) => [r * Math.cos((k * 22.5 - 90) * RAD), r * Math.sin((k * 22.5 - 90) * RAD)];
    const star = (R, r, off) => { const p = []; for (let k = 0; k < 16; k++) p.push(pt(k % 2 ? r : R, k + (off || 0))); return poly(p); };
    const oct = []; for (let k = 0; k < 8; k++) oct.push(pt(46, 2 * k + 1));
    add('stella8', 'Stella a otto punte', ['simbolo', 'cielo'], star(96, 46), [poly(oct), star(46, 22, 1), ell(0, 0, 11)]);
  })();

  /* --- stella cometa --- */
  (function () {
    const hx = 50, hy = -50, pts = [];
    const pt = (r, deg) => [hx + r * Math.cos(deg * RAD), hy + r * Math.sin(deg * RAD), 'lc'];
    /* otto punte: quattro lunghe (croce) e quattro corte (diagonali) */
    const R = (k) => (k % 2 ? 29 : 46), tip = (k) => pt(R(k), k * 45 - 90), val = (k) => pt(16, k * 45 - 67.5);
    const starPts = [];
    for (let k = 0; k < 8; k++) starPts.push(tip(k), val(k));
    /* contorno: dalla punta in alto in senso orario fino alla punta in basso, poi la coda, poi la punta a sinistra */
    for (let k = 0; k <= 4; k++) { pts.push(tip(k)); if (k < 4) pts.push(val(k)); }
    const a = [46.6, -21.2, 'lc'], b = [21.2, -46.6, 'c'];
    pts.push(a, [26, 4], [-8, 38], [-42, 66], [-68, 88, 'p'], [-56, 68], [-52, 56, 'c'], [-72, 62], [-90, 62, 'p'], [-76, 46], [-66, 32, 'c'], [-82, 32], [-97, 26, 'p'],
      [-70, 12], [-38, -12], [-4, -34], b);
    pts.push(tip(6), val(6), tip(7), val(7));
    const o = spl(pts);
    add('cometa', 'Stella cometa', ['simbolo', 'cielo', 'festa'], o, [
      zone(o, [-52, 56], [-66, 32], [[-36, 6], [0, -22], [50, -50, 'c'], [10, -10], [-22, 26]]),
      poly(starPts), ell(hx, hy, 10)
    ]);
  })();

  /* --- corona --- */
  (function () {
    const b0 = [0, -82, 11], b1 = [48.5, -63.5, 10], b2 = [89.5, -40.5, 9];
    const n0 = ptOn(b0, 56), l1 = ptOn(b1, 124), r1p = ptOn(b1, 56), l2 = ptOn(b2, 124), r2 = ptOn(b2, 56);
    const o = sym([[0, -93], arcN(b0, [0, -93], n0), [24, 8, 'c'], [l1[0], l1[1], 'c'], arcN(b1, l1, r1p), [68, 10, 'c'], [l2[0], l2[1], 'c'], arcN(b2, l2, r2),
      [84, 10], [78, 46, 'c'], [72, 82, 'lc'], [0, 82, 'l']]);
    add('corona', 'Corona', ['simbolo', 'oggetto'], o, [
      poly([[-78, 46], [78, 46], [72, 82], [-72, 82]]),
      ell(0, 64, 13, 10), ell(40, 64, 9.5), ell(-40, 64, 9.5),
      ell(0, -12, 10), ell(47, -3, 9.5), ell(-47, -3, 9.5)
    ]);
  })();

  /* --- calice --- */
  (function () {
    const o = sym([[0, -90], [30, -88.5], [52, -84], [61, -78, 'c'], [58, -54], [46, -28], [26, -9], [10, 0, 'c'], [19, 10], [10, 20, 'c'], [8, 36], [11, 54],
      [26, 70], [50, 81], [63, 88], [64, 95, 'c'], [0, 95, 'l']]);
    add('calice', 'Calice', ['simbolo', 'oggetto'], o, [
      zone(o, [-61, -78], [61, -78], [[34, -69.5], [0, -66], [-34, -69.5]]),
      ell(0, -36, 12),
      zone(o, [10, 0], [10, 20], [], [-10, 20], [-10, 0], []),
      zone(o, [11, 54], [-11, 54], [[0, 57]])
    ]);
  })();

  /* --- pagnotta --- */
  add('pagnotta', 'Pagnotta', ['simbolo', 'cibo'],
    spl([[-96, 22], [-86, -14], [-58, -42], [-20, -56], [22, -56], [60, -44], [88, -16], [96, 20], [84, 44], [50, 54], [0, 58], [-50, 54], [-84, 44]]), [
      almond(-46, -6, 54, 19, -62), almond(0, -14, 58, 19, -62), almond(46, -6, 54, 19, -62),
      arc([[-76, 34], [-40, 41], [0, 43], [40, 41], [76, 34]])
    ]);

  /* --- candela accesa --- */
  (function () {
    const o = sym([[0, -96, 'c'], [10, -78], [15, -64], [11, -52], [4.5, -47, 'c'], [4.5, -39, 'lc'], [22, -38], [24.5, -33], [24.5, -12, 'l'], [24.5, 58, 'lc'],
      [56, 58.5, 'l'], [72, 56], [80, 54], [82, 59], [70, 71], [46, 82], [28, 87], [24, 95, 'c'], [0, 95, 'l']]);
    add('candela', 'Candela', ['simbolo', 'oggetto'], o, [
      zone(o, [-4.5, -47], [4.5, -47], []),
      spl([[0, -82, 'c'], [5, -70], [7, -62], [0, -55], [-7, -62], [-5, -70]]),
      zone(o, [4.5, -47], [24.5, 58], [], [-24.5, 58], [-4.5, -47], []),
      zone(o, [4.5, -47], [24.5, -12], [[15, -3], [7, -15], [-3, -11], [-11, 3], [-18, -11]], [-24.5, -12], [-4.5, -47], [])
    ]);
  })();

  /* --- campana --- */
  (function () {
    const kb = [0, -86, 10], nk = ptOn(kb, 45.6), cl = [0, 92, 12], cp = [11.3, 88];
    const o = sym([[0, -96], arcN(kb, [0, -96], nk), [22, -70], [33, -48], [38, -18], [44, 14], [58, 42], [80, 62], [94, 74], [93, 83, 'c'], [56, 87.5], [cp[0], cp[1], 'c'],
      arcN(cl, cp, [0, 104])]);
    add('campana', 'Campana', ['simbolo', 'oggetto'], o, [
      zone(o, [-nk[0], nk[1]], nk, []),
      zone(o, [33, -48], [38, -18], [[0, -12]], [-38, -18], [-33, -48], [[0, -42]]),
      zone(o, [80, 62], [-80, 62], [[-40, 69], [0, 71], [40, 69]]),
      zone(o, cp, [-cp[0], cp[1]], [])
    ]);
  })();

  /* --- àncora --- */
  (function () {
    const ring = [0, -76, 19], rn = [8, -58.77];
    const o = sym([[0, -95], arcN(ring, [0, -95], rn), [8, -52, 'lc'], [40, -52, 'l'], [40, -38, 'a', 180], [8, -38, 'lc'], [8, 56, 'lc'],
      [30, 62], [50, 50], [64, 36, 'c'], [57, 27, 'lc'], [84, 6, 'lc'], [97, 38, 'lc'], [84, 43, 'lc'], [66, 62], [36, 82], [0, 92, 'c']]);
    add('ancora', 'Àncora', ['simbolo', 'oggetto'], o, [
      H(ell(0, -76, 9.5)),
      zone(o, [8, -52], [8, -38], [], [-8, -38], [-8, -52], []),
      zone(o, [64, 36], [84, 43], []), zone(o, [-84, 43], [-64, 36], [])
    ]);
  })();

  /* --- chiave --- */
  (function () {
    const o = spl([[-63, -36], [-42, -28], [-34, -13, 'c'], [-26, -16], [-18, -11, 'c'], [-18, -6.5, 'lc'], [88, -6.5, 'l'], [96, 0], [88, 6.5], [82, 6.5, 'lc'],
      [82, 22, 'lc'], [74, 22, 'lc'], [74, 30, 'lc'], [82, 30, 'lc'], [82, 46, 'lc'], [66, 46, 'lc'], [66, 36, 'lc'], [60, 36, 'lc'], [60, 46, 'lc'], [52, 46, 'lc'], [52, 6.5, 'lc'],
      [-18, 6.5, 'lc'], [-18, 11, 'lc'], [-26, 16], [-34, 13, 'c'], [-42, 28], [-63, 36], [-85.6, 25.5], [-95, 0], [-85.6, -25.5]]);
    add('chiave', 'Chiave', ['simbolo', 'oggetto'], o, [
      H(ell(-63, 0, 17, 21)),
      zone(o, [-34, -13], [-18, -6.5], [], [-18, 6.5], [-34, 13], []),
      zone(o, [82, 6.5], [52, 6.5], [])
    ]);
  })();

  /* --- pergamena --- */
  (function () {
    const cap = (x, y) => ell(x, y, 8, 15), half = (c, i, j) => cat(sub(c, i, i + 1), sub(c, j, j + 1));
    const tr = cap(70, -80), br = cap(70, 80), bl = cap(-70, 80), tl = cap(-70, -80);
    const eR = arc([[58, -65], [60, -22], [57, 24], [58, 65]]), eL = arc([[-58, 65], [-60, 22], [-57, -24], [-58, -65]]);
    const o = C(line(-70, -95, 70, -95), half(tr, 3, 0), line(70, -65, 58, -65), eR, line(58, 65, 70, 65), half(br, 3, 0),
      line(70, 95, -70, 95), half(bl, 1, 2), line(-70, 65, -58, 65), eL, line(-58, -65, -70, -65), half(tl, 1, 2));
    const rows = [];
    [-44, -24, -4, 16, 36].forEach((y, i) => rows.push(arc([[-40, y], [-14, y - 3], [12, y + 3], [i === 4 ? 16 : 40, y]])));
    add('pergamena', 'Pergamena', ['simbolo', 'oggetto'], o, [C(line(-58, -65, 58, -65), eR, line(58, 65, -58, 65), eL), tr, br, bl, tl, rows]);
  })();

  /* --- libro aperto (Bibbia) --- */
  (function () {
    const o = sym([[0, -44, 'c'], [22, -57], [58, -60], [94, -50, 'c'], [94, 58, 'lc'], [58, 48], [22, 51], [7, 62, 'c'], [7, 86, 'lc'], [0, 78, 'lc']]);
    const page = zone(o, [0, -44], [94, -50], [[94, 44, 'lc'], [58, 34], [22, 37], [0, 50, 'c'], 'l']);
    const rows = [];
    for (const dy of [0, 16, 32, 48]) rows.push(both(arc([[14, -34 + dy], [38, -43 + dy], [62, -44 + dy], [80, -40 + dy]])));
    add('bibbia', 'Bibbia', ['simbolo', 'oggetto'], o, [both(page), zone(o, [7, 62], [-7, 62], []), rows]);
  })();

  /* --- tavole della Legge --- */
  (function () {
    const o = sym([[0, -32, 'c'], [43, -75, 'a', 90], [86, -32, 'a', 90], [86, 75, 'lc'], [0, 75, 'l']]);
    const rows = [], frame = spl([[10, -32, 'lc'], [43, -65, 'a', 90], [76, -32, 'a', 90], [76, 65, 'lc'], [10, 65, 'lc']]);
    for (const y of [-26, -8, 10, 28, 46]) rows.push(both(line(22, y, 64, y)));
    add('tavole', 'Tavole della Legge', ['simbolo', 'oggetto'], o, [both(zone(o, [0, -32], [0, 75], [])), both(frame), rows]);
  })();

  /* --- fiamma --- */
  add('fiamma', 'Fiamma', ['simbolo'],
    spl([[12, -96, 'c'], [26, -62], [50, -26], [62, 14], [56, 52], [32, 84], [-2, 95], [-36, 86], [-58, 58], [-64, 22], [-56, -10], [-52, -46, 'c'], [-36, -22], [-26, -12],
      [-18, -30], [-6, -64]]), [
      spl([[4, -52, 'c'], [22, -24], [40, 12], [40, 46], [22, 72], [-4, 80], [-28, 70], [-40, 44], [-36, 16], [-22, -6], [-8, -28]]),
      spl([[2, 10, 'c'], [14, 34], [14, 56], [0, 68], [-14, 56], [-14, 34]])
    ]);

  /* --- goccia --- */
  add('goccia', 'Goccia', ['simbolo', 'cielo'],
    sym([[0, -96, 'c'], [16, -62], [40, -18], [57, 22], [58, 52], [44, 80], [20, 94], [0, 97]]), [
      sym([[0, -62, 'c'], [12, -36], [30, -4], [42, 26], [42, 50], [32, 70], [14, 80], [0, 82]]),
      spl([[-26, 18], [-30, 38], [-24, 56], [-14, 66], [-12, 58], [-18, 46], [-20, 30], [-18, 16]])
    ]);

  /* --- anfora --- */
  (function () {
    const o = sym([[0, -96], [15, -96, 'l'], [20, -92], [15, -87, 'c'], [34, -88], [52, -78], [58, -58], [54, -38], [47, -26, 'c'], [56, -8], [58, 14], [50, 42], [34, 68],
      [18, 84], [13, 88, 'c'], [20, 92], [20, 97, 'c'], [0, 97, 'l']]);
    const hole = spl([[14, -76], [30, -80], [44, -72], [49, -56], [45, -40], [38, -36], [26, -46], [15, -60]]);
    add('anfora', 'Anfora', ['simbolo', 'oggetto'], o, [
      both(hole).map(H),
      zone(o, [56, -8], [58, 14], [[0, 22]], [-58, 14], [-56, -8], [[0, 0]]),
      arc([[-40, 9], [-27, 3], [-13, 12], [0, 5], [13, 12], [27, 3], [40, 9]]),
      zone(o, [50, 42], [34, 68], [[0, 74]], [-34, 68], [-50, 42], [[0, 49]])
    ]);
  })();

  /* --- lampada a olio --- */
  (function () {
    const o = spl([[84, -84, 'c'], [95, -50], [93, -28], [88, -12, 'c'], [97, -4], [94, 6], [78, 22], [52, 44], [28, 58], [24, 62, 'c'], [26, 70, 'lc'], [-26, 70, 'lc'], [-24, 62, 'lc'],
      [-48, 48], [-68, 26], [-72, 6], [-88, -2], [-98, -22], [-92, -44], [-74, -50], [-60, -38], [-54, -20], [-30, -27], [0, -30], [30, -24], [58, -14], [74, -12, 'c'],
      [68, -34], [72, -60]]);
    add('lampada', 'Lampada a olio', ['simbolo', 'oggetto'], o, [
      zone(o, [74, -12], [88, -12], []),
      H(ell(-78, -24, 9, 11)),
      zone(o, [78, 22], [-68, 26], [[-30, 31], [10, 32], [50, 24]]),
      arc([[-40, -6], [-24, -12], [-8, -4], [8, -10], [24, -2], [40, -8]])
    ]);
  })();

  /* --- colomba in volo --- */
  (function () {
    const o = spl([[97, -12, 'c'], [85, -7, 'c'], [78, 1], [64, 19], [40, 33], [8, 40], [-24, 35], [-52, 26], [-70, 32], [-84, 42, 'c'],
      [-97, 32, 'a', 70], [-99, 14, 'a', 70], [-90, 0, 'a', 70], [-70, 4], [-50, 2], [-36, -2, 'c'],
      [-54, -24, 'a', 60], [-63, -44, 'a', 60], [-66, -64, 'a', 60], [-60, -82, 'a', 60], [-46, -96, 'a', 60], [-22, -93], [6, -80], [26, -58, 'c'],
      [38, -72, 'a', 60], [48, -86, 'a', 60], [58, -97, 'a', 50], [66, -76], [64, -50], [58, -30, 'c'], [66, -32], [78, -31], [87, -24], [89, -17, 'c']]);
    add('colomba', 'Colomba', ['simbolo', 'animale'], o, [
      zone(o, [26, -58], [58, -30], [[46, -28], [34, -38]]),
      zone(o, [-36, -2], [26, -58], [[36, -40], [32, -20], [6, -6]]),
      zone(o, [-52, 26], [-50, 2], [[-46, 14]]),
      arc([[-62, 21], [-97, 32]]), arc([[-62, 11], [-99, 14]]),
      arc([[-54, -24], [-36, -24], [-18, -28]]), arc([[-63, -44], [-42, -42], [-22, -44]]), arc([[-66, -64], [-46, -60], [-26, -60]]), arc([[-60, -82], [-42, -76], [-24, -74]]),
      arc([[38, -72], [48, -64], [54, -52]]), arc([[48, -86], [56, -78], [59, -66]])
    ], [[78, -20, 2.6]]);
  })();

  /* --- agnello: lana a ciuffi, zampe lunghe, testa grande --- */
  (function () {
    const B1 = [26, 18, 15], B2 = [4, 24, 15], B3 = [-20, 24, 15], B4 = [-42, 16, 15], L1 = [-52, -4, 15], TL = [-62, -16, 9], T1 = [-42, -22, 15], T2 = [-20, -30, 15], T3 = [4, -30, 15],
      T4 = [26, -22, 15], R1 = [38, -2, 15];
    const on = (c, x) => [x, c[1] + Math.sqrt(c[2] * c[2] - (x - c[0]) * (x - c[0]))];
    const a1 = on(B1, 33), a2 = on(B1, 22), b1 = on(B2, 16), b2 = on(B2, 6), c1 = on(B3, -20), c2 = on(B3, -30), d1 = on(B4, -37), d2 = on(B4, -48);
    const hs = ptOn(T4, -50), he = ptOn(R1, -35), leg = (p, q) => [[p[0] + 0.5, 84, 'lc'], [q[0] - 0.5, 84, 'lc'], [q[0], q[1], 'lc']];
    const pts = [[hs[0], hs[1], 'c'], [44, -51], [53, -58], [64, -56], [78, -44], [86, -30], [82, -20], [68, -14], [he[0], he[1], 'c']].concat(
      chain([R1, B1], he, a1), leg(a1, a2), chain([B1, B2], a2, b1), leg(b1, b2), chain([B2, B3], b2, c1), leg(c1, c2), chain([B3, B4], c2, d1), leg(d1, d2),
      chain([B4, L1, TL, T1, T2, T3, T4], d2, hs));
    const o = spl(pts), curl = (x, y) => arc([[x - 7, y], [x - 3, y + 5], [x + 3, y + 4.5], [x + 7, y - 1]]);
    add('agnello', 'Agnello', ['simbolo', 'animale'], o, [
      zone(o, a1, a2, [[27.5, 18]]), zone(o, b1, b2, [[11, 24]]), zone(o, c1, c2, [[-25, 24]]), zone(o, d1, d2, [[-42.5, 16]]),
      spl(chain([B1, B2, B3, B4, L1, TL, T1, T2, T3, T4, R1])),
      zone(o, hs, he, [[44, -14], [38, -26]]),
      almond(54, -42, 20, 10, 160),
      curl(-30, -8), curl(-6, -14), curl(16, -6), curl(-18, 8), curl(6, 10),
      arc([[79, -23], [75, -23.5], [71, -27]])
    ], [[70, -40, 2.6]]);
  })();

  /* --- leone --- */
  (function () {
    const o = spl([[97, -34], [95, -24], [88, -16], [78, -12, 'c'], [83, 4, 'c'], [73, 6], [75, 24, 'c'], [64, 24], [64, 40, 'c'], [53, 38, 'c'],
      [56, 50], [55, 84, 'l'], [63, 90], [62, 94, 'c'], [42, 94, 'lc'], [42, 48, 'lc'],
      [38, 44], [34, 48, 'c'], [33.5, 84, 'l'], [40, 90], [38, 94, 'c'], [21, 94, 'lc'], [20.5, 46, 'lc'],
      [2, 45], [-10, 42], [-22, 44, 'c'], [-21, 84, 'l'], [-14, 90], [-15, 94, 'c'], [-32, 94, 'lc'], [-33, 84], [-36, 66], [-36, 56, 'c'],
      [-39, 52], [-42, 58, 'c'], [-42, 84, 'l'], [-35, 90], [-37, 94, 'c'], [-56, 94, 'lc'], [-57, 84], [-63, 68], [-60, 54], [-68, 40], [-76, 22], [-78, 6, 'c'],
      [-86, 20], [-90, 40], [-88, 54], [-84, 62], [-92, 78, 'c'], [-102, 62], [-100, 50], [-98, 32], [-92, 6], [-82, -14],
      [-64, -20], [-36, -20], [-8, -18], [10, -22], [22, -28, 'c'],
      [11, -38, 'c'], [22, -47], [15, -63, 'c'], [28, -69], [29, -86, 'c'], [42, -85], [49, -95, 'c'], [63, -89], [84, -78, 'c'], [90, -66], [95, -52], [98, -42]]);
    add('leone', 'Leone', ['simbolo', 'animale'], o, [
      zone(o, [22, -28], [84, -78], [[76, -70], [68, -52], [70, -30]], [78, -12], [53, 38], [[42, 26], [28, 6], [20, -14]]),
      zone(o, [84, -78], [78, -12], [[70, -30], [68, -52], [76, -70]]),
      zone(o, [-88, 54], [-100, 50], []),
      arc([[95, -25], [88, -24], [82, -28]]),
      spl([[62, -63], [61, -74], [69, -80], [78, -75], [78, -66], [70, -61]]),
      arc([[34, -66], [38, -52], [34, -38]]), arc([[50, -80], [54, -64], [48, -50]]), arc([[42, -30], [48, -16], [44, -2]]), arc([[58, -36], [62, -20], [58, -6]]), arc([[62, 0], [62, 12], [54, 22]]),
      arc([[-34, 8], [-48, 20], [-52, 40]])
    ], [[86, -58, 2.8], [94, -36, 2.2]]);
  })();

  /* --- grappolo d'uva --- */
  (function () {
    const r = 15, dx = 26, dy = 22.5, rows = [4, 5, 4, 3, 2, 1], g = [];
    rows.forEach((n, j) => { const row = []; for (let i = 0; i < n; i++) row.push([(i - (n - 1) / 2) * dx, -38 + j * dy, r]); g.push(row); });
    const ring = [g[0][2], g[0][3], g[1][4], g[2][3], g[3][2], g[4][1], g[5][0], g[4][0], g[3][0], g[2][0], g[1][0], g[0][0]];
    const sr = [4.5, -50.36], lf = ptOn(g[0][0], -150);
    const pts = [[-6.5, -86, 'c'], [5.5, -84, 'lc'], [4.5, -66], [sr[0], sr[1], 'c']].concat(chain(ring, sr, lf),
      [[-66, -49, 'c'], [-62, -59], [-81, -65, 'c'], [-70, -76], [-75, -92, 'c'], [-57, -86], [-45, -99, 'c'], [-34, -85], [-19, -89, 'c'], [-16, -75], [-4.5, -67, 'c'], [-5.5, -76]]);
    const o = spl(pts);
    const grapes = [];
    g.forEach((row) => row.forEach((c) => grapes.push(ell(c[0], c[1], r))));
    add('uva', 'Grappolo d’uva', ['simbolo', 'cibo', 'pianta'], o, [
      grapes,
      zone(o, lf, [-4.5, -67], [[-18, -57], [-36, -51]]),
      arc([[-15, -67], [-44, -68], [-71, -66]]), arc([[-31, -67.4], [-44, -61], [-56, -53]]), arc([[-28, -67.6], [-48, -73], [-68, -84]]), arc([[-21, -67.3], [-34, -77], [-43, -90]])
    ]);
  })();

  /* --- spiga di grano --- */
  (function () {
    const N = 5, tipX = [22, 26, 28, 28, 25], notX = [11, 13, 14, 14, 13, 5], yN = (k) => -70 + 18 * k, yA = (k) => yN(k) + 10;
    const side = (leaf) => {
      const h = [[0, -96, 'c'], [9, -84], [notX[0], yN(0), 'c']];
      for (let k = 0; k < N; k++) h.push([tipX[k], yN(k) - 2, 'c'], [tipX[k] + 2, yN(k) + 8], [notX[k + 1], yN(k + 1), 'c']);
      if (leaf) h.push([4.5, 52, 'lc'], [26, 34], [42, 10], [50, -14, 'c'], [48, 14], [34, 44], [4.5, 68, 'c']);
      h.push([4.5, 96, 'lc'], [0, 96, 'l']);
      return h;
    };
    const hR = side(true), hL = side(false), a = symPts(hR), b = symPts(hL);
    const pts = a.slice(0, hR.length).concat(b.slice(hL.length));
    pts[0] = b[0];
    const o = spl(pts), det = [];
    det.push(zone(o, [-notX[0], yN(0)], [notX[0], yN(0)], [[0, yA(0), 'c']]));
    for (let k = 0; k < N; k++) {
      det.push(zone(o, [notX[k], yN(k)], [notX[k + 1], yN(k + 1)], [[0, yA(k + 1), 'c'], [0, yA(k), 'lc']]));
      det.push(zone(o, [-notX[k + 1], yN(k + 1)], [-notX[k], yN(k)], [[0, yA(k), 'c'], [0, yA(k + 1), 'lc']]));
    }
    det.push(zone(o, [4.5, 52], [4.5, 68], []));
    add('spiga', 'Spiga di grano', ['simbolo', 'pianta', 'cibo'], o, det);
  })();

  /* --- angelo --- */
  (function () {
    const halo = [0, -65, 30], J = ptOn(halo, 20), head = ell(0, -62, 15);
    const o = sym([[0, -95], arcN(halo, [0, -95], J), [40, -72], [58, -86], [78, -84], [92, -66], [97, -40], [94, -18, 'c'],
      [84, 2, 'a', 70], [72, 18, 'a', 70], [58, 30, 'a', 70], [40, 40, 'a', 70], [48, 66], [58, 92, 'c'], [30, 97], [0, 98]]);
    const wing = zone(o, J, [40, 40], [[30, 10], [22, -20], [12, -40]]);
    const sleeve = spl([[22, -32], [31, -6], [20, 7], [6, -1], [4, -12], [12, -24]]);
    add('angelo', 'Angelo', ['simbolo'], o, [
      wing, mx(wing),
      both(arc([[34, -50], [62, -58], [84, -42]])), both(arc([[34, -28], [60, -22], [84, 2]])), both(arc([[36, -6], [54, 4], [72, 18]])),
      ell(0, -65, 30),
      zone(o, [40, 40], [-40, 40], [[-31, 8], [-24, -28], [-12, -44], [0, -46], [12, -44], [24, -28], [31, 8]]),
      arc([[-9, 12], [-13, 50], [-20, 86]]), arc([[9, 12], [13, 50], [20, 86]]),
      head, C(sub(head, 2, 4), arc([[15, -62], [7, -66.5], [0, -68], [-7, -66.5], [-15, -62]])),
      arc([[-4, -54.5], [0, -52], [4, -54.5]]),
      sleeve, mx(sleeve), spl([[0, -27, 'c'], [6, -14], [5, -3], [-5, -3], [-6, -14]])
    ], [[-5.5, -60, 1.7], [5.5, -60, 1.7]]);
  })();

  /* --- chiesa --- */
  (function () {
    const o = symP('M0 -108L4.5 -108L4.5 -100L12 -100L12 -91L4.5 -91L4.5 -86.3L22 -66L18 -66L18 -24.5L72 16L72 22L64 22L64 92L0 92');
    add('chiesa', 'Chiesa', ['simbolo', 'luogo'], o, [
      poly([[-4.5, -108], [4.5, -108], [4.5, -100], [12, -100], [12, -91], [4.5, -91], [4.5, -86.3], [22, -66], [-22, -66], [-4.5, -86.3], [-4.5, -91], [-12, -91], [-12, -100], [-4.5, -100]]),
      poly([[-18, -66], [18, -66], [18, -24.5], [0, -38], [-18, -24.5]]),
      P('M-7.5 -44L-7.5 -54C-7.5 -64 7.5 -64 7.5 -54L7.5 -44Z'),
      poly([[0, -38], [18, -24.5], [72, 16], [72, 22], [-72, 22], [-72, 16], [-18, -24.5]]),
      ell(0, 2, 10),
      P('M-13 92L-13 58C-13 40 13 40 13 58L13 92Z'),
      both(P('M34 74L34 50C34 39 50 39 50 50L50 74Z'))
    ], [[8, 70, 1.8]]);
  })();

  /* --- arca --- */
  (function () {
    const o = sym([[0, -78], [34, -78, 'lc'], [62, -44, 'lc'], [52, -44, 'lc'], [52, 0, 'lc'], [70, -2], [86, -10], [97, -20, 'c'], [92, 8], [76, 38], [44, 58], [0, 64]]);
    add('arca', 'Arca', ['simbolo', 'oggetto'], o, [
      poly([[-34, -78], [34, -78], [62, -44], [-62, -44]]), line(-36, -61, 36, -61),
      poly([[-52, -44], [52, -44], [52, 0], [-52, 0]]),
      P('M-9 0L-9 -20C-9 -33 9 -33 9 -20L9 0Z'), ell(31, -22, 9.5), ell(-31, -22, 9.5),
      zone(o, [52, 0], [86, -10], [[83, 6], [62, 13], [30, 16], [0, 17], [-30, 16], [-62, 13], [-83, 6]], [-86, -10], [-52, 0], []),
      arc([[-68, 28], [-36, 37], [0, 39], [36, 37], [68, 28]]), arc([[-46, 49], [0, 52], [46, 49]])
    ]);
  })();

  /* --- arpa --- */
  (function () {
    const knob = [-76, -86, 11], KL = ptOn(knob, 150), KR = ptOn(knob, 30);
    const o = spl([[KL[0], KL[1], 'lc'], arcN(knob, KL, KR), [-40, -66], [-8, -70], [28, -88], [60, -97], [80, -91], [87, -77], [80, -62], [60, -22], [34, 18], [0, 54], [-30, 80],
      [-42, 97, 'c'], [-94, 97, 'lc'], [-94, 86, 'lc'], [KL[0], 86, 'lc']]);
    const hole = spl([[-68, -58, 'lc'], [-42, -48], [-8, -52], [26, -70], [54, -80, 'c'], [42, -36], [16, 4], [-18, 40], [-50, 64], [-68, 70, 'c']]);
    const strings = [];
    for (let x = -55; x <= 40; x += 13.5) { const y = xCross(hole, x); strings.push(line(x, y[0], x, y[y.length - 1])); }
    add('arpa', 'Arpa', ['simbolo', 'oggetto'], o, [
      zone(o, KL, KR, []), H(hole), strings,
      arc([[68, -66], [51, -29], [25, 11], [-9, 47], [-36, 70]])
    ]);
  })();

  /* --- corno (shofar) --- */
  (function () {
    const cl = [[-94, 14, 5.5], [-74, 22, 7], [-50, 30, 9], [-10, 36, 12.5], [26, 26, 16], [54, -2, 19.5], [67, -42, 23], [70, -82, 26]];
    const n = cl.length, pts = band(cl, 'r', '');
    pts.splice(n, 0, [72, -93]);
    pts[n + 1][2] = 'c';
    const o = spl(pts), L = (i) => pts[i], R = (i) => pts[n + 1 + (n - 1 - i)];
    add('corno', 'Corno', ['simbolo', 'oggetto'], o, [
      zone(o, L(n - 1), R(n - 1), [[69.5, -72]]),
      zone(o, R(1), L(1), [[-76, 22]]),
      zone(o, L(4), L(5), [[57, 0]], R(5), R(4), [[29, 28]]),
      arc([[-8, 30], [-6, 36], [-10, 42]]), arc([[60, -40], [67, -37], [74, -40]]), arc([[-42, 27], [-41, 32], [-44, 37]])
    ]);
  })();

  /* --- bastone del pastore --- */
  (function () {
    const cl = [[14, 96, 8.5], [14, 80, 8.5], [14, 34, 8.2], [14, 8, 8], [14, -40, 7.8], [4.6, -62.6, 7.6], [-18, -72, 7.4], [-40.6, -62.6, 7.2], [-50, -40, 7], [-50, -24, 6.6], [-56, -8, 6.2]];
    const n = cl.length, pts = band(cl, '', 'r'), o = spl(pts), L = (i) => pts[i], R = (i) => pts[n + 1 + (n - 1 - i)];
    add('bastone', 'Bastone del pastore', ['simbolo', 'oggetto'], o, [
      zone(o, R(1), L(1), []),
      zone(o, L(2), L(3), [], R(3), R(2), []),
      arc([[14, 48], [12, 60], [14, 72]]), arc([[14, -4], [16, -16], [14, -28]])
    ]);
  })();

  /* =====================================================================================
     IL CREATO
     ===================================================================================== */

  /* --- sole --- */
  (function () {
    const c = [0, 0, 50], pts = [];
    for (let k = 0; k < 12; k++) {
      const a = k * 30 - 90, len = k % 2 ? 76 : 96, p1 = ptOn(c, a + 10), nx = ptOn(c, a + 20);
      pts.push([len * Math.cos(a * RAD), len * Math.sin(a * RAD), 'lc'], [p1[0], p1[1], 'lc'], arcN(c, p1, nx));
    }
    add('sole', 'Sole', ['cielo'], spl(pts), [ell(0, 0, 50), ell(0, 0, 31)]);
  })();

  /* --- luna crescente --- */
  (function () {
    const O = [0, 0, 95], I = [38, 0, 78], tT = jn(O, I), tB = [tT[0], -tT[1]];
    const o = spl([arcN(O, tB, tT), arcN(I, tT, tB, -1)]);
    add('luna', 'Luna', ['cielo'], o, [ell(-64, -22, 12), ell(-68, 18, 9.5), ell(-50, 54, 10), ell(-46, -60, 9.5)]);
  })();

  /* --- nuvola --- */
  (function () {
    const cs = [[-64, 22, 28], [-40, -12, 34], [4, -26, 40], [48, -6, 34], [68, 24, 26], [38, 34, 26], [-2, 38, 27], [-38, 36, 25]];
    const o = spl(chain(cs)), a = jn(cs[4], cs[5]), b = jn(cs[7], cs[0]);
    add('nuvola', 'Nuvola', ['cielo'], o, [
      zone(o, jn(cs[0], cs[1]), jn(cs[3], cs[4]), [[40, -2, 'a', -100], [0, -6, 'a', -100], [-40, 0, 'a', -100], 'a-100']),
      zone(o, a, b, [[-22, 16, 'a', 110], [18, 12, 'a', 110], 'a110'])
    ]);
  })();

  /* --- arcobaleno con nuvole --- */
  (function () {
    const Ro = [0, 40, 88], Ri = [0, 40, 40];
    const c1 = [46, 36, 16], c2 = [62, 22, 18], c3 = [82, 28, 17], c4 = [84, 48, 14], c5 = [64, 52, 18], c6 = [44, 50, 14];
    const pu = jn(Ro, c3), q = jn(Ri, c1);
    const o = sym([[0, -48], arcN(Ro, [0, -48], pu)].concat(chain([c3, c4, c5, c6, c1], pu, q), [arcN(Ri, q, [0, 0], -1)]));
    const bands = [];
    for (let r = 88; r > 40; r -= 12) bands.push(spl([[-r, 40, 'lc'], [r, 40, 'a', 180], [r - 12, 40, 'lc'], [-(r - 12), 40, 'a', -180]]));
    const cloud = spl(chain([c1, c2, c3, c4, c5, c6]));
    add('arcobaleno', 'Arcobaleno', ['cielo'], o, [bands, both(cloud), both(arc([[52, 40], [60, 32], [70, 38]]))]);
  })();

  /* --- albero --- */
  (function () {
    const cs = [[-18, 24, 28], [-52, 10, 30], [-58, -28, 28], [-28, -60, 32], [14, -66, 30], [50, -40, 30], [58, 0, 30], [30, 22, 26]];
    const jl = [-12, 24 + Math.sqrt(28 * 28 - 36)], jr = [12, 22 + Math.sqrt(26 * 26 - 18 * 18)];
    const o = spl([[jl[0], jl[1], 'c']].concat(chain(cs, jl, jr), [[13, 62], [18, 84], [32, 96, 'c'], [-32, 96, 'lc'], [-18, 84], [-13, 62]]));
    add('albero', 'Albero', ['pianta'], o, [
      spl(chain(cs)),
      spl(chain([[-30, -6, 18], [-34, -30, 18], [-12, -48, 20], [16, -50, 19], [34, -30, 19], [32, -4, 18], [2, 4, 20]])),
      ell(-18, -28, 9), ell(14, -38, 9), ell(6, -6, 9),
      arc([[-2, 56], [-4, 72], [-12, 88]]), arc([[4, 60], [6, 76], [14, 90]])
    ]);
  })();

  /* --- foglia --- */
  (function () {
    const o = spl([[0, -96, 'c'], [22, -66], [38, -28], [40, 8], [28, 44], [10, 68], [4.5, 74, 'c'], [4.5, 96, 'lc'], [-4.5, 96, 'lc'], [-4.5, 74, 'lc'],
      [-10, 68], [-28, 44], [-40, 8], [-38, -28], [-22, -66]]);
    const veins = [];
    for (const v of [[48, 24, 30], [20, 30, -2], [-10, 28, -34], [-40, 18, -60]]) {
      const a = arc([[0, v[0]], [v[1] * 0.55, v[0] - (v[0] - v[2]) * 0.4], [v[1], v[2]]]);
      veins.push(a, mx(a));
    }
    add('foglia', 'Foglia', ['pianta'], o, [
      zone(o, [0, -96], [4.5, 74], [[0, 72, 'c'], 'l']),
      zone(o, [-4.5, 74], [0, -96], [[0, 72, 'lc']]),
      veins
    ], [], { rot: 32 });
  })();

  /* --- ramo d'ulivo --- */
  (function () {
    const cl = [[-86, 78, 5.5], [-66, 62, 5.3], [-44, 44, 5.1], [-22, 26, 4.9], [0, 8, 4.8], [20, -12, 4.7], [38, -34, 4.6], [54, -56, 4.5], [66, -76, 4.5]];
    const items = [{ i: 8, side: 0, len: 36, w: 7 }];
    for (let i = 1; i <= 7; i++) {
      const len = 48 - i * 2;
      items.push({ i, side: 1, ang: 50, len, w: 7.5, kind: 'leaf' });
      items.push(i === 3 || i === 5 ? { i, side: -1, ang: 78, len: 25, w: 9, kind: 'berry' } : { i, side: -1, ang: 50, len, w: 7.5, kind: 'leaf' });
    }
    const s = sprig(cl, items);
    add('ulivo', 'Ramo d’ulivo', ['pianta', 'simbolo'], s.o, [s.zones]);
  })();

  /* --- palma --- */
  (function () {
    const O = [6, -46], dir = (a) => [Math.cos(a * RAD), Math.sin(a * RAD)];
    const tr = [[-6, 96, 12.5], [-8, 78, 10.5], [-8.5, 60, 9.8], [-7.5, 42, 9.2], [-5, 24, 8.7], [-2, 6, 8.2], [2, -12, 7.8], [5, -30, 7.5]];
    const q = rails(tr), n = tr.length, fr = [[168, 70], [205, 80], [238, 72], [270, 58], [302, 72], [335, 80], [372, 70]];
    const pts = [[q.L[n - 1][0], q.L[n - 1][1], 'c']], stops = [q.L[n - 1]];
    fr.forEach((f, k) => {
      const a = f[0], L = f[1], d = dir(a), e1 = dir(a - 90), sag = 8 + 28 * d[0] * d[0];
      const T = [O[0] + d[0] * L, O[1] + d[1] * L + sag], M = [O[0] + d[0] * L * 0.52, O[1] + d[1] * L * 0.52 - 4 + sag * 0.25];
      pts.push([M[0] + e1[0] * 7.5, M[1] + e1[1] * 7.5], [T[0], T[1], 'p'], [M[0] - e1[0] * 7.5, M[1] - e1[1] * 7.5]);
      if (k < fr.length - 1) { const m = dir((a + fr[k + 1][0]) / 2), N = [O[0] + m[0] * 21, O[1] + m[1] * 21]; pts.push([N[0], N[1], 'c']); stops.push(N); }
    });
    pts.push([q.R[n - 1][0], q.R[n - 1][1], 'c']); stops.push(q.R[n - 1]);
    for (let i = n - 2; i >= 0; i--) pts.push([q.R[i][0], q.R[i][1], i === 0 ? 'c' : '']);
    for (let i = 0; i < n - 1; i++) pts.push([q.L[i][0], q.L[i][1], i === 0 ? 'lc' : '']);
    const o = spl(pts), det = [];
    for (let k = 0; k < fr.length; k++) det.push(zone(o, stops[k], stops[k + 1], [[O[0], O[1], 'c']]));
    const cross = (i) => (i === n - 1 ? [O[0], O[1] + 4] : [tr[i][0], tr[i][1] + 3]);
    for (let i = 0; i < n - 1; i += 2) det.push(zone(o, q.L[i], q.L[i + 1], [cross(i + 1)], q.R[i + 1], q.R[i], i ? [cross(i)] : []));
    det.push(ell(O[0], O[1], 14));
    add('palma', 'Palma', ['pianta'], o, det);
  })();

  /* --- giglio --- */
  (function () {
    const o = spl([[0, -96, 'c'], [10, -78], [15, -66, 'c'], [26, -84], [36, -92, 'c'], [40, -76], [42, -64, 'c'], [58, -74], [76, -72], [90, -60, 'c'], [76, -52], [58, -40], [40, -22],
      [22, -6], [10, 4], [5, 14], [5, 36, 'lc'], [24, 30], [44, 8], [62, -8, 'p'], [58, 14], [36, 40], [5, 54, 'c'], [5, 96, 'lc'], [-5, 96, 'lc'], [-5, 74, 'lc'],
      [-30, 66], [-52, 46], [-64, 26, 'p'], [-44, 30], [-24, 44], [-5, 58, 'c'], [-5, 14, 'l'], [-10, 4], [-22, -6], [-40, -22], [-58, -40], [-76, -52], [-90, -60, 'c'],
      [-76, -72], [-58, -74], [-42, -64, 'c'], [-40, -76], [-36, -92, 'c'], [-26, -84], [-15, -66, 'c'], [-10, -78]]);
    add('giglio', 'Giglio', ['pianta', 'simbolo'], o, [
      zone(o, [15, -66], [42, -64], [[30, -50]]), zone(o, [-42, -64], [-15, -66], [[-30, -50]]),
      zone(o, [42, -64], [10, 4], [[13, -20], [26, -46]]), zone(o, [-10, 4], [-42, -64], [[-26, -46], [-13, -20]]),
      arc([[20, -10], [44, -42], [76, -60]]), arc([[-20, -10], [-44, -42], [-76, -60]]),
      zone(o, [-15, -66], [15, -66], [[19, -44], [13, -16], [0, 2, 'c'], [-13, -16], [-19, -44]]),
      arc([[0, -8], [0, -82]]),
      zone(o, [5, 36], [5, 54], []), zone(o, [-5, 74], [-5, 58], []),
      arc([[11, 46], [30, 33], [46, 14]]), arc([[-11, 65], [-28, 54], [-44, 41]])
    ]);
  })();

  /* --- rosa (vista dall'alto: petali che si coprono a giro) --- */
  (function () {
    const C0 = [0, -46], at = (r, a, f) => [C0[0] + r * Math.cos(a * RAD), C0[1] + r * Math.sin(a * RAD), f || ''];
    const fan = (R, a, hw) => spl([[C0[0], C0[1], 'c'], at(R * 0.78, a - hw), at(R, a - hw * 0.5), at(R * 1.05, a), at(R, a + hw * 0.5), at(R * 0.78, a + hw)]);
    const pts = [[-4.5, -3, 'lc'], at(47, 108), at(49, 126), at(47, 144), at(42, 162, 'c'), at(47, 180), at(49, 198), at(47, 216), at(42, 234, 'c'),
      at(47, 252), at(49, 270), at(47, 288), at(42, 306, 'c'), at(47, 324), at(49, 342), at(47, 360), at(42, 378, 'c'), at(47, 396), at(49, 414), at(47, 432), [4.5, -3, 'c'],
      [4.5, 20, 'lc'], [11.5, 24, 'lc'], [4.5, 28, 'lc'], [4.5, 40, 'lc'], [20, 28], [42, 20], [62, 8, 'c'], [56, 30], [38, 46], [4.5, 52, 'c'],
      [4.5, 96, 'lc'], [-4.5, 96, 'lc'], [-4.5, 86, 'lc'], [-11.5, 82, 'lc'], [-4.5, 78, 'lc'], [-4.5, 72, 'lc'], [-24, 68], [-46, 58], [-62, 40, 'c'], [-42, 42], [-22, 50], [-4.5, 62, 'c']];
    const o = spl(pts), det = [];
    const J = [[-4.5, -3], at(42, 162), at(42, 234), at(42, 306), at(42, 378), [4.5, -3]];
    for (let k = 0; k < 5; k++) det.push(zone(o, J[k], J[k + 1], [[C0[0], C0[1], 'c']]));
    for (let k = 0; k < 5; k++) det.push(fan(33, -54 + 72 * k, 46));
    for (let k = 0; k < 3; k++) det.push(fan(19, 30 + 120 * k, 76));
    det.push(zone(o, [4.5, 40], [4.5, 52], []), zone(o, [-4.5, 72], [-4.5, 62], []));
    det.push(arc([[10, 45], [30, 36], [46, 23]]), arc([[-10, 66], [-30, 59], [-46, 49]]));
    add('rosa', 'Rosa', ['pianta'], o, det);
  })();

  /* --- tulipano --- */
  (function () {
    const o = spl([[0, -96, 'c'], [9, -82], [14, -74, 'c'], [30, -90, 'c'], [38, -64], [34, -40], [16, -24], [4.5, -20, 'c'], [4.5, 56, 'lc'], [22, 36], [40, 10], [52, -10, 'c'],
      [48, 30], [34, 66], [10, 95, 'c'], [-10, 95, 'lc'], [-32, 74], [-46, 44], [-46, 14, 'c'], [-36, 30], [-20, 48], [-4.5, 62, 'c'], [-4.5, -20, 'lc'], [-16, -24], [-34, -40],
      [-38, -64], [-30, -90, 'c'], [-14, -74, 'c'], [-9, -82]]);
    add('tulipano', 'Tulipano', ['pianta'], o, [
      zone(o, [14, -74], [4.5, -20], [[0, -20, 'lc']]), zone(o, [-4.5, -20], [-14, -74], [[0, -20, 'c'], 'l']),
      zone(o, [-14, -74], [14, -74], [[20, -52], [14, -30], [0, -20, 'c'], [-14, -30], [-20, -52]]),
      zone(o, [4.5, 56], [10, 95], [[6, 78]]), zone(o, [-10, 95], [-4.5, 62], [[-6, 80]]),
      arc([[12, 78], [32, 44], [46, 8]]), arc([[-12, 82], [-30, 56], [-42, 26]])
    ]);
  })();

  /* --- girasole --- */
  (function () {
    const C0 = [0, -36], N = 14, st = 360 / N, at = (r, a, f) => [C0[0] + r * Math.cos(a * RAD), C0[1] + r * Math.sin(a * RAD), f || ''];
    const pts = [[-4.5, 12, 'lc']], stops = [[-4.5, 12]];
    for (let k = 0; k < N; k++) {
      const a = 90 + (k + 0.5) * st;
      if (k > 0) pts.push(at(50, a - 7.5));
      pts.push(at(60, a, 'c'));
      if (k < N - 1) pts.push(at(50, a + 7.5));
      const q = k < N - 1 ? at(37, a + st / 2, 'c') : [4.5, 12, 'c'];
      pts.push(q); stops.push(q);
    }
    pts.push([4.5, 50, 'lc'], [22, 32], [44, 28], [64, 42, 'c'], [46, 56], [24, 60], [4.5, 62, 'c'], [4.5, 96, 'lc'], [-4.5, 96, 'lc'], [-4.5, 82, 'lc'],
      [-24, 84], [-46, 78], [-62, 60, 'c'], [-44, 54], [-22, 56], [-4.5, 70, 'c']);
    const o = spl(pts), det = [];
    for (let k = 0; k < N; k++) det.push(zone(o, stops[k], stops[k + 1], [[C0[0], C0[1], 'c']]));
    det.push(ell(C0[0], C0[1], 37.6), ell(C0[0], C0[1], 22));
    det.push(zone(o, [4.5, 50], [4.5, 62], []), zone(o, [-4.5, 82], [-4.5, 70], []));
    det.push(arc([[8, 55], [34, 44], [56, 42]]), arc([[-8, 76], [-32, 70], [-54, 62]]));
    add('girasole', 'Girasole', ['pianta'], o, det);
  })();

  /* --- farfalla --- */
  (function () {
    const o = sym([[0, -60, 'c'], [6, -76], [16, -90], [24, -98], [32, -94], [31, -86], [24, -80], [16, -68], [10, -60, 'c'], [10.5, -54], [8, -48, 'c'],
      [40, -72], [76, -86], [96, -74], [94, -44], [82, -18], [62, -4, 'c'], [84, 12], [90, 38], [76, 64], [58, 80], [40, 74], [22, 52], [8, 36, 'c'], [7, 60], [0, 82]]);
    const hind = zone(o, [62, -4], [8, 36], [[8, -12, 'lc'], [36, -6]]);
    const cellF = spl([[20, -46], [44, -62], [72, -72], [84, -64], [82, -44], [70, -24], [52, -14], [30, -22]]);
    const cellH = spl([[22, 8], [50, 6], [72, 16], [78, 38], [66, 58], [50, 64], [34, 52], [22, 30]]);
    add('farfalla', 'Farfalla', ['animale'], o, [
      both(hind), both(cellF), both(cellH), both(ell(66, -48, 9.5)), both(ell(55, 34, 9.5)),
      zone(o, [8, 36], [-8, 36], [], [-8, -48], [8, -48], [])
    ]);
  })();

  /* --- uccellino sul ramo --- */
  (function () {
    const o = spl([[80, -50, 'c'], [61, -41, 'c'], [58, -34], [60, -10], [52, 16], [34, 34], [22, 37, 'c'], [22, 52, 'lc'], [50, 51], [66, 49, 'c'], [64, 34], [78, 16, 'c'],
      [84, 36], [74, 47, 'c'], [88, 44], [97, 41], [92, 52], [60, 60], [20, 63], [-30, 62], [-70, 56], [-97, 50], [-70, 46], [-30, 52], [6, 52, 'c'], [6, 38, 'lc'],
      [-12, 34], [-34, 26], [-84, 32, 'c'], [-90, 18, 'c'], [-40, 4], [-14, -22], [8, -46], [28, -66], [50, -64], [60, -57], [62, -55, 'c']]);
    add('uccellino', 'Uccellino', ['animale'], o, [
      zone(o, [22, 52], [6, 52], []),
      zone(o, [66, 49], [74, 47], []),
      zone(o, [58, -34], [34, 34], [[30, 14], [36, -12], [46, -28]]),
      zone(o, [62, -55], [61, -41], []),
      spl([[2, -20], [16, -6], [12, 12], [-6, 22], [-30, 22, 'c'], [-22, 4], [-10, -12]]),
      arc([[6, -2], [-2, 8], [-14, 14]]), line(14, 40, 14, 51)
    ], [[45, -52, 3]]);
  })();

  /* --- pesciolino --- */
  (function () {
    const o = spl([[96, 0], [88, 12], [60, 30], [24, 38], [10, 38, 'c'], [4, 58, 'c'], [-14, 36, 'c'], [-30, 30], [-52, 14], [-70, 26], [-92, 45], [-96, 41], [-84, 2], [-96, -39], [-92, -43],
      [-70, -22], [-52, -10], [-34, -24], [-20, -32, 'c'], [-14, -56], [8, -66, 'c'], [30, -52], [44, -38, 'c'], [62, -30], [84, -16]]);
    const scale = (x, y) => arc([[x, y - 8], [x - 6, y], [x, y + 8]]);
    add('pesciolino', 'Pesciolino', ['animale'], o, [
      zone(o, [-52, 14], [-52, -10], [[-47, 2]]), arc([[-56, 6], [-78, 22]]), arc([[-56, -4], [-78, -20]]),
      zone(o, [-20, -32], [44, -38], [[14, -37]]), arc([[-6, -40], [-4, -54]]), arc([[10, -42], [12, -58]]), arc([[26, -42], [28, -50]]),
      zone(o, [10, 38], [-14, 36], [[-2, 34]]),
      zone(o, [62, -30], [60, 30], [[46, 16], [42, 0], [46, -16]]),
      spl([[36, 8, 'c'], [22, 2], [8, 8], [10, 20], [26, 20]]),
      scale(22, -14), scale(2, -12), scale(-18, -8), scale(-8, 10), scale(-30, 8),
      arc([[90, 8], [84, 7], [80, 3]])
    ], [[74, -8, 3.6]]);
  })();

  /* --- balena --- */
  (function () {
    const o = spl([[96, 8], [92, 26], [70, 42], [30, 50], [-10, 46], [-40, 32], [-58, 12], [-64, -8], [-70, -30], [-88, -48], [-99, -66, 'c'], [-84, -66], [-72, -58, 'c'], [-66, -72],
      [-56, -84, 'c'], [-52, -64], [-50, -40], [-42, -20], [-26, -26], [-6, -32], [20, -37], [44, -36, 'c'], [35, -52], [27, -66], [26, -78], [33, -83], [39, -73], [44, -58, 'c'],
      [44, -77], [47, -92], [53, -92], [56, -77], [56, -58, 'c'], [61, -73], [67, -83], [74, -78], [73, -66], [65, -52], [56, -36, 'c'], [72, -30], [88, -14]]);
    add('balena', 'Balena', ['animale'], o, [
      zone(o, [44, -36], [56, -36], []),
      zone(o, [-70, -30], [-50, -40], [[-59, -36]]),
      zone(o, [92, 26], [-40, 32], [[-10, 30], [30, 32], [66, 24]]),
      arc([[70, 32], [40, 40], [10, 40]]), arc([[40, 44.5], [14, 46], [-12, 41]]),
      spl([[46, 12, 'c'], [30, 12], [14, 22], [8, 34], [22, 31], [38, 22]]),
      arc([[94, 16], [78, 19], [62, 12]])
    ], [[72, 0, 3.2]]);
  })();

  /* --- tartaruga --- */
  (function () {
    const o = spl([[97, -4], [95, 8], [82, 14], [66, 12], [56, 22, 'c'], [54, 40], [56, 54], [58, 62, 'c'], [32, 62, 'lc'], [30, 52], [30, 36, 'c'], [10, 38], [-20, 38], [-34, 36, 'c'],
      [-34, 52], [-32, 62, 'c'], [-58, 62, 'lc'], [-58, 50], [-56, 34, 'c'], [-68, 32], [-82, 35], [-78, 26], [-72, 18, 'c'], [-70, -8], [-54, -36], [-28, -54], [-2, -60],
      [26, -52], [48, -32], [58, -8], [60, 6, 'c'], [68, -6], [80, -13], [91, -12]]);
    add('tartaruga', 'Tartaruga', ['animale'], o, [
      zone(o, [-72, 18], [60, 6], [[40, 22], [0, 28], [-40, 26]]),
      poly([[-24, -42], [10, -42], [14, -2], [-28, -2]]),
      poly([[22, -38], [38, -26], [47, -2], [25, -2]]),
      poly([[-36, -38], [-52, -26], [-61, -2], [-39, -2]]),
      arc([[96, 4], [90, 6], [84, 3]]), arc([[36, 46], [44, 50], [52, 46]]), arc([[-52, 46], [-45, 50], [-38, 46]])
    ], [[86, -4, 2.6]]);
  })();

  /* --- pecora --- */
  (function () {
    const B1 = [40, 26, 17], B2 = [16, 32, 17], B3 = [-10, 34, 17], B4 = [-36, 32, 17], B5 = [-58, 24, 17], L1 = [-72, 4, 16], T1 = [-64, -20, 17], T2 = [-44, -36, 17], T3 = [-18, -44, 17],
      T4 = [10, -44, 17], T5 = [36, -38, 17], R1 = [54, -18, 17], R2 = [58, 6, 17];
    const on = (c, x) => [x, c[1] + Math.sqrt(c[2] * c[2] - (x - c[0]) * (x - c[0]))];
    const a1 = on(B1, 43), a2 = on(B1, 32), b1 = on(B2, 24), b2 = on(B2, 14), c1 = on(B4, -28), c2 = on(B4, -38), d1 = on(B4, -45), d2 = on(B5, -56);
    const hs = ptOn(T5, -40), he = ptOn(R2, -20), leg = (p, q) => [[p[0], 66, 'lc'], [q[0], 66, 'lc'], [q[0], q[1], 'lc']];
    const pts = [[hs[0], hs[1], 'c'], [58, -52], [72, -46], [86, -30], [93, -14], [88, -4], [he[0], he[1], 'c']].concat(
      chain([R2, B1], he, a1), leg(a1, a2), chain([B1, B2], a2, b1), leg(b1, b2), chain([B2, B3, B4], b2, c1), leg(c1, c2), chain([B4], c2, d1), leg(d1, d2),
      chain([B5, L1, T1, T2, T3, T4, T5], d2, hs));
    const o = spl(pts), curl = (x, y) => arc([[x - 8, y], [x - 3, y + 6], [x + 4, y + 5], [x + 8, y - 1]]);
    add('pecora', 'Pecora', ['animale'], o, [
      zone(o, a1, a2, [[37.5, 28]]), zone(o, b1, b2, [[19, 34]]), zone(o, c1, c2, [[-33, 34]]), zone(o, d1, d2, [[-50.5, 28]]),
      spl(chain([B1, B2, B3, B4, B5, L1, T1, T2, T3, T4, T5, R1, R2])),
      zone(o, hs, he, [[62, -8], [52, -24], [50, -40]]),
      almond(48, -32, 26, 12, 150),
      curl(-40, -8), curl(-10, -20), curl(20, -10), curl(-22, 10), curl(8, 14), curl(-50, 12), curl(32, 12),
      arc([[90, -8], [84, -9], [80, -13]])
    ], [[74, -30, 2.8]]);
  })();

  /* --- asino --- */
  (function () {
    const o = spl([[96, -22], [97, -10], [90, -2], [78, -1], [66, -8], [59, -12], [55, 4], [52, 26],
      [51.5, 48], [50, 88, 'l'], [52.5, 94, 'c'], [38, 94, 'lc'], [39.5, 50, 'lc'], [35, 45.5], [30.5, 50, 'c'], [30, 88, 'l'], [32.5, 94, 'c'], [19, 94, 'lc'], [20.5, 46, 'lc'],
      [4, 45], [-20, 45], [-34, 42, 'c'], [-36.5, 66], [-35.5, 88, 'l'], [-33, 94, 'c'], [-47, 94, 'lc'], [-47.5, 86], [-51, 68], [-46, 56, 'c'], [-52, 50], [-58, 56, 'c'],
      [-58.5, 88, 'l'], [-56, 94, 'c'], [-70, 94, 'lc'], [-70.5, 86], [-74, 66], [-72, 50], [-75, 32], [-77, 10], [-77, -4, 'c'],
      [-83, 10], [-87, 32], [-85, 44], [-91, 60, 'c'], [-99, 46], [-96, 34], [-94, 12], [-88, -8], [-78, -18], [-58, -22], [-28, -20], [0, -18], [16, -22, 'c'],
      [24, -34], [34, -50], [44, -66], [46, -74, 'c'], [41, -97, 'c'], [55, -78], [57, -70, 'c'], [58, -86], [66, -98, 'c'], [69, -78], [68, -64], [78, -52], [88, -38]]);
    add('asino', 'Asino', ['animale'], o, [
      zone(o, [88, -38], [78, -1], [[79, -14], [81, -30]]),
      zone(o, [16, -22], [46, -74], [[50, -62], [42, -42], [31, -25]]),
      zone(o, [-28, -20], [0, -18], [[6, 16], [-13, 22], [-34, 16]]),
      arc([[-24, -6], [-13, -2], [-2, -5]]), arc([[-26, 5], [-13, 10], [0, 5]]),
      zone(o, [-85, 44], [-96, 34], []),
      arc([[24, -8], [29, 8], [25, 24]]),
      arc([[93, -4], [88, -6], [84, -5]])
    ], [[74, -48, 2.6], [92, -14, 1.8]]);
  })();

  /* --- cammello --- */
  (function () {
    const o = spl([[97, -64], [96, -55], [86, -50], [74, -54], [66, -48], [60, -30], [52, -10], [47, 6], [44, 20],
      [43, 40], [41.5, 89, 'l'], [45, 95, 'c'], [29, 95, 'lc'], [30, 40, 'lc'], [26, 34], [22, 40, 'c'], [21, 89, 'l'], [25, 95, 'c'], [9, 95, 'lc'], [10, 34, 'lc'],
      [-4, 26], [-24, 22], [-38, 18, 'c'], [-40.5, 58], [-38.5, 89, 'l'], [-33, 95, 'c'], [-49, 95, 'lc'], [-49.5, 86], [-53.5, 60], [-49, 42, 'c'], [-55, 36], [-61, 42, 'c'],
      [-60, 89, 'l'], [-55, 95, 'c'], [-71, 95, 'lc'], [-71.5, 86], [-76, 58], [-72, 40], [-76, 20], [-78, -2], [-79, -12, 'c'],
      [-85, 4], [-87, 22], [-89, 36, 'c'], [-95, 20], [-93, -2], [-85, -20], [-68, -24], [-46, -30], [-28, -50], [-10, -58], [8, -50], [18, -34], [24, -26], [34, -30], [44, -46],
      [52, -66], [58, -80], [55, -90, 'c'], [64, -85], [72, -82], [82, -78], [92, -72]]);
    add('cammello', 'Cammello', ['animale'], o, [
      zone(o, [-46, -30], [18, -34], [[21, -10], [15, 7], [-14, 12], [-43, 7], [-49, -12]]),
      arc([[12, -26], [-12, -22], [-40, -22]]), arc([[13, -7], [-14, -3], [-41, -5]]),
      zone(o, [60, -30], [52, -10], [], [34, -30], [44, -46], []),
      arc([[96, -57], [90, -58], [86, -56]]),
      arc([[32, 58], [36, 62], [40, 58]]), arc([[-62, 56], [-67, 60], [-74, 56]])
    ], [[80, -72, 2.4]]);
  })();

  /* --- gallo --- */
  (function () {
    const foot = (x) => [[x + 4.5, 46, 'c'], [x + 4.5, 76, 'lc'], [x + 16, 88, 'lc'], [x + 16, 93, 'lc'], [x - 8, 93, 'lc'], [x - 8, 89, 'lc'], [x - 4.5, 78, 'lc'], [x - 4.5, 46, 'lc']];
    const o = spl([[99, -51, 'c'], [85, -45, 'c'], [89, -34], [84, -22], [77, -28], [76, -42, 'c'], [71, -24], [72, -4], [66, 18], [50, 36], [38, 44]].concat(
      foot(27), [[12, 47]], foot(-3), [[-14, 40], [-34, 30, 'c'], [-64, 36, 'a', 110], [-86, 18, 'a', 110], [-96, -10, 'a', 110], [-96, -40, 'a', 110], [-86, -66], [-62, -86], [-38, -88], [-24, -76],
        [-22, -56], [-24, -34], [-10, -22, 'c'], [10, -24], [34, -40], [48, -62], [56, -80, 'c'], [58, -96], [64, -86, 'c'], [70, -98], [75, -86, 'c'], [82, -92], [86, -78, 'c'],
        [87, -66], [86, -59, 'c']]));
    add('gallo', 'Gallo', ['animale'], o, [
      zone(o, [-34, 30], [-10, -22], [[-14, 2]]),
      arc([[-24, 10], [-44, 24], [-64, 36]]), arc([[-26, -2], [-56, 6], [-86, 18]]), arc([[-28, -16], [-64, -18], [-96, -10]]), arc([[-30, -30], [-66, -44], [-96, -40]]), arc([[-34, -50], [-56, -70], [-78, -72]]),
      zone(o, [10, -24], [56, -80], [[66, -54], [62, -30], [50, -8], [30, -4]]),
      zone(o, [56, -80], [86, -78], [[72, -80]]),
      zone(o, [85, -45], [76, -42], []),
      zone(o, [86, -59], [85, -45], []),
      zone(o, [31.5, 46], [22.5, 46], []), zone(o, [1.5, 46], [-7.5, 46], []),
      spl([[30, -2, 'c'], [44, 10], [36, 28], [10, 32], [-14, 22, 'c'], [-6, 6], [10, -2]]),
      arc([[26, 8], [16, 20], [0, 22]]), arc([[36, 12], [28, 24], [14, 28]])
    ], [[76, -68, 2.6]]);
  })();

  /* --- conchiglia --- */
  (function () {
    const H = [0, 62], R = 124, N = 7, P0 = (j) => { const a = (-142 + (j * 104) / N) * RAD; return [H[0] + R * Math.cos(a), H[1] + R * Math.sin(a)]; };
    const pts = [[P0(0)[0], P0(0)[1], 'lc']];
    for (let j = 1; j <= N; j++) pts.push([P0(j)[0], P0(j)[1], 'a', 80]);
    pts.push([10.2, 54, 'lc'], [40, 54, 'lc'], [37, 78, 'lc'], [-37, 78, 'lc'], [-40, 54, 'lc'], [-10.2, 54, 'lc']);
    const o = spl(pts), det = [];
    for (let j = 0; j < N; j++) det.push(zone(o, P0(j), P0(j + 1), [[H[0], H[1], 'c']]));
    det.push(spl([[-20, 78, 'lc'], [-18.5, 63], [-9, 51.5], [0, 48], [9, 51.5], [18.5, 63], [20, 78, 'c']]));
    add('conchiglia', 'Conchiglia', ['simbolo', 'animale'], o, det);
  })();

  /* --- montagna --- */
  (function () {
    const o = spl([[-97, 62, 'lc'], [-78, 40], [-60, 8], [-46, -18], [-36, -34, 'c'], [-26, -22], [-14, -10], [-2, -34], [10, -62], [18, -78, 'c'], [28, -60], [40, -36], [50, -24],
      [58, -30], [64, -34, 'c'], [74, -14], [86, 20], [97, 62, 'c']]);
    add('montagna', 'Montagna', ['luogo'], o, [
      zone(o, [18, -78], [97, 62], [[34, 62, 'lc'], [22, 30], [30, 0], [20, -30], [24, -56]]),
      zone(o, [-2, -34], [40, -36], [[30, -30, 'c'], [24, -42, 'c'], [16, -32, 'c'], [10, -40, 'c']]),
      zone(o, [-46, -18], [-26, -22], [[-31, -13, 'c'], [-36, -22, 'c'], [-41, -11, 'c']]),
      arc([[-31, -13], [-28, 6], [-38, 26]]),
      zone(o, [86, 20], [-78, 40], [[-50, 46], [-20, 52], [16, 40], [52, 48]])
    ]);
  })();

  /* --- mela --- */
  (function () {
    const o = spl([[4.5, -58, 'c'], [24, -66], [52, -60], [76, -36], [84, 0], [74, 40], [50, 72], [24, 86], [8, 82], [0, 78], [-8, 82], [-24, 86], [-50, 72], [-74, 40], [-84, 0],
      [-76, -36], [-52, -60], [-24, -66], [-4.5, -58, 'c'], [-3.5, -76], [0, -96, 'c'], [10, -94, 'c'], [6, -72, 'c'], [20, -88], [42, -96], [62, -88, 'c'], [46, -74], [24, -68], [5, -66, 'c']]);
    add('mela', 'Mela', ['cibo', 'pianta'], o, [
      zone(o, [6, -72], [5, -66], []), arc([[12, -73], [32, -82], [50, -86]]),
      spl([[40, -40], [64, -20], [70, 10], [58, 44], [36, 62], [52, 30], [56, 0], [50, -24]]),
      spl([[-56, -30], [-62, -8], [-58, 14], [-50, 18], [-52, -4], [-46, -26]]),
      arc([[-12, -50], [0, -45], [12, -50]])
    ]);
  })();

  /* --- melagrana --- */
  (function () {
    const o = sym([[0, -94, 'c'], [5.5, -80, 'c'], [13, -95, 'c'], [16, -80, 'c'], [27, -90, 'c'], [20, -70], [14, -62, 'c'], [34, -58], [62, -40], [78, -6], [76, 30], [58, 62], [28, 82], [0, 88]]);
    const seeds = [[6, 6], [21.5, 6], [13.75, 19.4], [-1.75, 19.4], [-9.5, 6], [-1.75, -7.4], [13.75, -7.4]].map((c) => ell(c[0], c[1], 9));
    add('melagrana', 'Melagrana', ['cibo', 'pianta', 'simbolo'], o, [
      zone(o, [-14, -62], [14, -62], [[0, -57]]),
      spl([[-18, -30], [14, -34], [38, -10], [40, 22], [20, 46], [-8, 44], [-26, 16], [-28, -10]]),
      seeds
    ]);
  })();

  /* =====================================================================================
     CASA E FESTA
     ===================================================================================== */

  /* --- casa --- */
  (function () {
    const sl = (x) => -64 + (70 / 84) * Math.abs(x);
    const o = poly([[0, -64], [32, sl(32)], [32, -66], [28, -66], [28, -74], [58, -74], [58, -66], [54, -66], [54, sl(54)], [84, 6], [80, 12], [62, 12], [62, 92], [-62, 92], [-62, 12],
      [-80, 12], [-84, 6]]);
    add('casa', 'Casa', ['luogo'], o, [
      poly([[0, -64], [84, 6], [80, 12], [-80, 12], [-84, 6]]),
      ell(0, -20, 11),
      P('M-13 92L-13 56C-13 38 13 38 13 56L13 92Z'),
      both(P('M28 62L28 40C28 28 50 28 50 40L50 62Z'))
    ], [[8, 68, 1.8]]);
  })();

  /* --- torre --- */
  (function () {
    const o = symP('M0 -96L10 -96L10 -80L26 -80L26 -96L46 -96L46 -62L32 -54L38 78L46 78L46 96L0 96');
    add('torre', 'Torre', ['luogo'], o, [
      poly([[-46, -62], [-46, -96], [-26, -96], [-26, -80], [-10, -80], [-10, -96], [10, -96], [10, -80], [26, -80], [26, -96], [46, -96], [46, -62]]),
      poly([[-46, 78], [46, 78], [46, 96], [-46, 96]]),
      P('M-13 78L-13 48C-13 28 13 28 13 48L13 78Z'),
      P('M-7.5 -8L-7.5 -26C-7.5 -37 7.5 -37 7.5 -26L7.5 -8Z'),
      line(-24, -40, -12, -40), line(12, -44, 24, -44), line(-26, 4, -14, 4), line(14, 8, 26, 8), line(-28, 34, -18, 34), line(19, 38, 29, 38), line(-27, 62, -19, 62), line(20, 60, 30, 60),
      line(-6, 12, 6, 12)
    ]);
  })();

  /* --- tenda --- */
  (function () {
    const o = spl([[0, -64, 'c'], [36, -34], [70, -22, 'c'], [84, 10], [97, 62, 'c'], [24, 62, 'lc'], [-24, 62, 'lc'], [-97, 62, 'lc'], [-84, 10], [-70, -22, 'c'], [-36, -34]]);
    add('tenda', 'Tenda', ['luogo'], o, [
      zone(o, [-70, -22], [70, -22], [[36, -8], [0, -30, 'c'], [-36, -8]]),
      zone(o, [24, 62], [-24, 62], [[-14, 14], [0, -14, 'c'], [14, 14]]),
      both(poly([[40, 4], [52, 2], [66, 50], [52, 50]])),
      both(arc([[20, 0], [28, 26], [34, 52]]))
    ]);
  })();

  /* --- barca a vela --- */
  (function () {
    const o = spl([[-4.5, -96, 'lc'], [4.5, -96, 'lc'], [4.5, -94, 'lc'], [26, -87, 'lc'], [4.5, -80, 'lc'], [4.5, -76, 'lc'], [30, -40], [56, 0], [72, 34, 'c'], [40, 37], [4.5, 36, 'c'], [4.5, 46, 'lc'],
      [50, 45], [84, 41], [98, 38, 'c'], [88, 58], [66, 76], [20, 84], [-30, 84], [-70, 76], [-88, 60], [-94, 40, 'c'], [-70, 43], [-40, 45], [-4.5, 46, 'c'], [-4.5, 36, 'lc'], [-30, 36],
      [-60, 34, 'c'], [-36, -14], [-4.5, -70, 'c']]);
    add('barca', 'Barca a vela', ['oggetto', 'luogo'], o, [
      zone(o, [4.5, -76], [4.5, 36], ['l']), zone(o, [-4.5, 36], [-4.5, -70], ['l']),
      zone(o, [4.5, -94], [4.5, -80], []),
      zone(o, [4.5, 46], [-4.5, 46], []),
      arc([[12, -40], [20, -38], [27, -35]]), arc([[12, -6], [30, -3], [46, 3]]),
      arc([[-12, 4], [-28, 6], [-42, 6]]),
      arc([[-74, 56], [-36, 62], [10, 64], [50, 62], [80, 55]]), arc([[-52, 73], [-10, 76], [44, 74]])
    ]);
  })();

  /* --- regalo --- */
  (function () {
    const o = sym([[0, -52, 'c'], [10, -74], [28, -92], [50, -92], [62, -76], [56, -56], [40, -44], [22, -34, 'c'], [82, -34, 'lc'], [82, -10, 'lc'], [72, -10, 'lc'], [72, 92, 'lc'], [0, 92, 'l']]);
    const hole = spl([[16, -56, 'c'], [26, -72], [40, -80], [50, -72], [44, -60], [30, -54]]);
    add('regalo', 'Regalo', ['oggetto', 'festa'], o, [
      zone(o, [0, -52], [22, -34], [[8, -34, 'lc']]), zone(o, [-22, -34], [0, -52], [[-8, -34, 'lc'], 'l']), both(hole),
      poly([[-82, -34], [82, -34], [82, -10], [-82, -10]]),
      poly([[-72, 30], [72, 30], [72, 52], [-72, 52]]),
      poly([[-12, -34], [12, -34], [12, -10], [-12, -10]]), poly([[-12, -10], [12, -10], [12, 92], [-12, 92]]),
      ell(0, -40, 13, 11)
    ]);
  })();

  /* --- stella di Natale (fiore) --- */
  (function () {
    const at = (r, a, f) => [r * Math.cos(a * RAD), r * Math.sin(a * RAD), f || ''];
    const pts = [], n1 = [], n2 = [], ribs = [];
    for (let k = 0; k < 6; k++) {
      const a = -90 + 60 * k;
      pts.push(at(96, a, 'p'), at(62, a + 12), at(38, a + 20, 'c'), at(52, a + 26), at(66, a + 30, 'p'), at(52, a + 34), at(38, a + 40, 'c'), at(62, a + 48));
      n1.push(at(38, a + 20)); n2.push(at(38, a + 40));
      ribs.push(arc([at(20, a), at(82, a)]), arc([at(40, a), at(58, a + 7)]), arc([at(40, a), at(58, a - 7)]));
    }
    const o = spl(pts), det = [];
    for (let k = 0; k < 6; k++) det.push(zone(o, n1[k], n2[k], [[0, 0, 'c']]));
    for (let k = 0; k < 6; k++) det.push(zone(o, n2[(k + 5) % 6], n1[k], [[0, 0, 'c']]));
    det.push(ribs);
    const cs = []; for (let k = 0; k < 6; k++) cs.push([9 * Math.cos(k * 60 * RAD), 9 * Math.sin(k * 60 * RAD), 6.5]);
    det.push(spl(chain(cs)));
    const dots = [[0, 0, 2.4]]; for (let k = 0; k < 6; k++) dots.push([9 * Math.cos(k * 60 * RAD), 9 * Math.sin(k * 60 * RAD), 2.2]);
    add('stellanatale', 'Stella di Natale', ['pianta', 'festa'], o, det, dots);
  })();

  /* --- albero di Natale --- */
  (function () {
    const st = (a, r) => [r * Math.cos(a * RAD), -82 + r * Math.sin(a * RAD), 'lc'];
    const o = sym([[0, -96, 'lc'], st(-54, 6), st(-18, 14), st(18, 6), st(54, 14), [10, -66, 'lc'], [22, -52], [38, -30, 'c'], [28, -27], [20, -28, 'c'], [36, -12], [56, 10, 'c'], [40, 13], [28, 12, 'c'],
      [48, 30], [74, 52, 'c'], [40, 55], [10, 56, 'c'], [10, 74, 'lc'], [22, 74, 'lc'], [18, 96, 'lc'], [0, 96, 'l']]);
    const sR = st(54, 14), sL = [-sR[0], sR[1]], e1 = [[8, -24], [0, -26], [-8, -24]], e2 = [[14, 16], [0, 14], [-14, 16]];
    add('alberonatale', 'Albero di Natale', ['pianta', 'festa'], o, [
      zone(o, sL, sR, [[0, -76, 'c']]),
      zone(o, sR, [20, -28], e1, [-20, -28], sL, [[0, -76, 'c']]),
      zone(o, [20, -28], [28, 12], e2, [-28, 12], [-20, -28], e1.slice().reverse()),
      zone(o, [28, 12], [10, 56], [[0, 58]], [-10, 56], [-28, 12], e2.slice().reverse()),
      zone(o, [10, 74], [-10, 74], []),
      ell(0, -44, 9), ell(-17, -5, 9), ell(15, -2, 9), ell(-31, 37, 9), ell(0, 35, 9), ell(31, 37, 9)
    ]);
  })();

  /* --- uovo di Pasqua --- */
  (function () {
    const o = sym([[0, -96], [30, -84], [50, -58], [62, -26], [68, 10], [64, 45], [48, 74], [24, 91], [0, 96]]);
    const cr = (x, y) => [[x * 0.5, y + 5], [0, y + 7], [-x * 0.5, y + 5]], rv = (a) => a.slice().reverse();
    const dia = (x, y) => poly([[x, y - 13], [x + 10, y], [x, y + 13], [x - 10, y]]);
    add('uovo', 'Uovo di Pasqua', ['festa', 'oggetto'], o, [
      zone(o, [50, -58], [62, -26], cr(62, -26), [-62, -26], [-50, -58], rv(cr(50, -58))),
      ell(-30, -37, 9), ell(0, -35, 9), ell(30, -37, 9),
      arc([[-48, -6], [-36, -12], [-24, -4], [-12, -10], [0, -2], [12, -10], [24, -4], [36, -12], [48, -6]]),
      zone(o, [68, 10], [64, 45], cr(64, 45), [-64, 45], [-68, 10], rv(cr(68, 10))),
      dia(-32, 32), dia(0, 34), dia(32, 32),
      arc([[-40, 64], [-20, 68], [0, 69], [20, 68], [40, 64]])
    ]);
  })();

  /* --- cestino --- */
  (function () {
    const o = sym([[0, -96], [34, -88], [58, -62], [66, -30], [66, -12, 'c'], [80, -12, 'lc'], [82, -5], [80, 2, 'c'], [76, 30], [70, 58], [64, 80], [56, 92, 'c'], [0, 94]]);
    const cr = (x, y) => [[x * 0.5, y + 4], [0, y + 5], [-x * 0.5, y + 4]], rv = (a) => a.slice().reverse(), ticks = [];
    for (const x of [-60, -36, -12, 12, 36, 60]) ticks.push(line(x, 12, x, 26));
    for (const x of [-48, -24, 0, 24, 48]) ticks.push(line(x, 40, x, 54));
    for (const x of [-40, -20, 0, 20, 40]) ticks.push(line(x, 68, x, 82));
    add('cestino', 'Cestino', ['oggetto', 'festa'], o, [
      H(sym([[0, -86], [28, -79], [49, -58], [56, -30], [56, -12, 'c'], [0, -12, 'l']])),
      ell(-28, -16, 17, 19), ell(28, -16, 17, 19), ell(0, -24, 17, 21),
      zone(o, [66, -12], [80, 2], cr(80, 2), [-80, 2], [-66, -12], ['l']),
      zone(o, [76, 30], [70, 58], cr(70, 58), [-70, 58], [-76, 30], rv(cr(76, 30))),
      ticks
    ]);
  })();

  /* =====================================================================================
     API
     ===================================================================================== */
  S.ids = S.list.map((e) => e.id);
  S.get = (id) => byId[id];
  S.byTag = (tag) => S.list.filter((e) => e.tags.indexOf(tag) >= 0);
  S.fit = function (id, w, h) {
    const e = byId[id];
    return e ? Math.min(w / e.w, h / e.h) : 1;
  };
  S.outline = function (id, x, y, s, flip) {
    const e = byId[id];
    return e ? A.tf(e.d, x || 0, y || 0, s == null ? 1 : s, !!flip) : '';
  };
  S.draw = function (id, x, y, s, o) {
    const e = byId[id];
    if (!e) return '';
    o = o || {}; x = x || 0; y = y || 0; s = s == null ? 1 : s;
    const flip = !!o.flip, f = flip ? -1 : 1;
    let t = A.path(A.tf(e.d, x, y, s, flip));
    if (o.details === false) return t;
    let thin = '';
    const flush = () => { if (thin) { t += A.thin(thin, o.thin || 3); thin = ''; } };
    for (const k of e.details) {
      const d = A.tf(k.d, x, y, s, flip);
      if (k.closed) { flush(); t += A.path(d); } else thin += A.open(d);
    }
    flush();
    for (const q of e.dots) t += A.dot(x + f * q[0] * s, y + q[1] * s, q[2] * s);
    return t;
  };
})();
