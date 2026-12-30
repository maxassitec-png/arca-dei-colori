/* Arca dei Colori — stile Fantasy
   Visioni della Scrittura e meraviglie da fiaba: la città celeste, la scala di Giacobbe, castelli tra le nuvole,
   isole che galleggiano, creature gentili. In cima al file ci sono i mattoncini di scenario; più sotto le cinquanta
   pagine, composte una per una. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n;

  /* ================= Mattoncini di scenario =================
     Ogni pezzo restituisce un pezzo di SVG. I piani del paesaggio si disegnano dal più lontano al più vicino:
     quello davanti copre quello dietro e chiude le zone da colorare. */
  const PI = Math.PI, TAU = PI * 2;
  const P = (x, y) => n(x) + ' ' + n(y);
  const lerp = (a, b, t) => a + (b - a) * t;
  const thin = (body, w) => A.thin(body, w || 3);
  /* contenuto ritagliato dentro una sagoma, con il contorno ripassato sopra */
  const inside = (d, body) => A.clip(d, body) + A.open(d);

  /* curva morbida che passa per i punti (senza la M iniziale) */
  function seg(pts, closed) {
    const N = pts.length, g = (i) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
    let d = P(pts[0][0], pts[0][1]);
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += 'C' + P(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6) + ' ' + P(p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6) + ' ' + P(p2[0], p2[1]);
    }
    return d;
  }
  const smooth = (pts) => 'M' + seg(pts);
  const blob = (pts) => 'M' + seg(pts, true) + 'Z';
  /* catena di archetti (gobbe) che passa per i punti */
  function arcs(pts, bulge, sweep) {
    let d = 'M' + P(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const c = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * (bulge || 0.6);
      d += `A${n(c)} ${n(c)} 0 0 ${sweep === 0 ? 0 : 1} ${P(pts[i][0], pts[i][1])}`;
    }
    return d;
  }

  /* punto e tracciato (comandi assoluti M L C Q Z) spostati, scalati e ruotati di deg gradi */
  function rp(px, py, x, y, s, deg, flip) {
    const a = (deg * PI) / 180, ca = Math.cos(a), sa = Math.sin(a), fx = (flip ? -1 : 1) * px * s, fy = py * s;
    return [x + fx * ca - fy * sa, y + fx * sa + fy * ca];
  }
  function tfr(d, x, y, s, deg, flip) {
    return d.replace(/([MLCQZ])([^MLCQZ]*)/g, (m, cmd, args) => {
      if (cmd === 'Z') return 'Z';
      const v = args.trim().split(/[\s,]+/).map(Number), out = [];
      for (let i = 0; i + 1 < v.length; i += 2) { const q = rp(v[i], v[i + 1], x, y, s, deg, flip); out.push(n(q[0]), n(q[1])); }
      return cmd + out.join(' ');
    });
  }

  /* Profilo di un piano del paesaggio (colline, monti, dune): passa per i punti da sinistra a destra e scende
     fino in fondo al foglio. o.sharp = cime a punta con i fianchi incavati (montagne).
     Restituisce { d (sagoma chiusa), top (solo il profilo), s (già disegnato), y(x) (altezza del profilo in x), at(i, t) } */
  function ridge(pts, o) {
    o = o || {};
    const N = pts.length, g = (i) => pts[Math.max(0, Math.min(N - 1, i))], tab = [], segs = [];
    let top = 'M' + P(pts[0][0], pts[0][1]);
    for (let i = 0; i < N - 1; i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      let c1, c2;
      if (o.sharp) {
        const sag = Math.abs(p2[1] - p1[1]) * (o.sag == null ? 0.13 : o.sag);
        c1 = [lerp(p1[0], p2[0], 0.34), lerp(p1[1], p2[1], 0.34) + sag];
        c2 = [lerp(p1[0], p2[0], 0.66), lerp(p1[1], p2[1], 0.66) + sag];
      } else {
        c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      }
      segs.push([p1, c1, c2, p2]);
      top += 'C' + P(c1[0], c1[1]) + ' ' + P(c2[0], c2[1]) + ' ' + P(p2[0], p2[1]);
    }
    const at = (i, t) => {
      const [a, b, c, e] = segs[i], u = 1 - t;
      return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * e[1]];
    };
    for (let i = 0; i < N - 1; i++) for (let k = i ? 1 : 0; k <= 14; k++) tab.push(at(i, k / 14));
    const y = (x) => {
      if (x <= tab[0][0]) return tab[0][1];
      for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const a = tab[i - 1], b = tab[i], f = (x - a[0]) / Math.max(0.001, b[0] - a[0]); return a[1] + (b[1] - a[1]) * f; }
      return tab[tab.length - 1][1];
    };
    const bottom = o.bottom || 1030;
    const d = top + `L${P(pts[N - 1][0], bottom)}L${P(pts[0][0], bottom)}Z`;
    return { d, top, y, at, pts, s: A.path(d) };
  }
  /* linea che segue un profilo, spostata in giù di off (numero o funzione di x): terrazze, solchi, strati */
  function follow(r, off, x0, x1, step) {
    const pts = [];
    for (let x = x0; x <= x1 + 0.5; x += step || 48) pts.push([x, r.y(x) + (typeof off === 'function' ? off(x) : off)]);
    return smooth(pts);
  }
  /* neve sulle cime e faccia in ombra, per un profilo fatto con sharp */
  function peakDeco(r, o) {
    o = o || {};
    let lines = '', crease = '';
    for (let i = 1; i < r.pts.length - 1; i++) {
      const p = r.pts[i], hl = r.pts[i - 1][1] - p[1], hr = r.pts[i + 1][1] - p[1], h = Math.min(hl, hr);
      if (hl <= 0 || hr <= 0 || h < (o.min || 60)) continue;
      let start = p;
      if (o.snow) {
        const a = r.at(i - 1, 1 - Math.min(0.85, (o.snow * h) / hl)), b = r.at(i, Math.min(0.85, (o.snow * h) / hr)), w = b[0] - a[0];
        if (w >= 56) {
          const k = w > 170 ? 3 : 2;
          let d = 'M' + P(a[0], a[1]);
          for (let j = 1; j < 2 * k; j++) {
            const tt = j / (2 * k), x = lerp(a[0], b[0], tt), yy = lerp(a[1], b[1], tt) + (j % 2 ? w * 0.13 : -w * 0.06);
            d += 'L' + P(x, yy);
            if (j === k) start = [x, yy];
          }
          lines += A.open(d + 'L' + P(b[0], b[1]));
        }
      }
      if (o.facet) {
        const f = typeof o.facet === 'number' ? o.facet : 1, V = r.pts[f > 0 ? i + 1 : i - 1], dx = V[0] - start[0], dy = V[1] - start[1], L = Math.hypot(dx, dy);
        const nx = (f > 0 ? -dy : dy) / L, ny = (f > 0 ? dx : -dx) / L;
        const q = (t, z) => { const b = L * (0.2 * Math.sin(PI * t) + z); return P(start[0] + dx * t + nx * b, start[1] + dy * t + ny * b); };
        lines += A.open(`M${P(start[0], start[1])}L${q(0.26, 0.05)}L${q(0.46, -0.03)}L${q(0.7, 0.04)}L${q(0.88, -0.02)}L${P(V[0], V[1])}`);
        if (o.crease) {
          const c1 = r.at(f > 0 ? i - 1 : i, f > 0 ? 0.5 : 0.5), c2 = r.at(f > 0 ? i - 1 : i, f > 0 ? 0.22 : 0.78), H = Math.min(hl, hr);
          crease += A.open(`M${P(c1[0] + f * 16, c1[1] + 18)}L${P(c1[0] + f * H * 0.16, c1[1] + H * 0.2)}L${P(c1[0] + f * H * 0.12, c1[1] + H * 0.36)}`) + A.open(`M${P(c2[0] + f * 18, c2[1] + 22)}L${P(c2[0] + f * H * 0.2, c2[1] + H * 0.18)}`);
        }
      }
    }
    if (crease) lines += thin(crease, 3.2);
    return lines ? inside(r.d, lines) : '';
  }

  /* cupola a gobbe con la base piatta: nuvole, cespugli, chiome a ombrello */
  function domeD(cx, by, w, h, seed, k) {
    const r = A.rng(seed || 5), pts = [];
    k = k || Math.max(3, Math.round(w / (h * 0.8)));
    for (let i = 0; i <= k; i++) {
      const end = i === 0 || i === k;
      const a = PI - ((i + (end ? 0 : r.range(-0.24, 0.24))) / k) * PI, m = end ? 1 : r.range(0.88, 1.06);
      pts.push([cx + Math.cos(a) * (w / 2) * (end ? 1 : 0.96), by - Math.sin(a) * h * m]);
    }
    return arcs(pts, 0.56) + 'Z';
  }
  const cloud = (cx, by, w, h, seed, k) => A.path(domeD(cx, by, w, h || w * 0.3, seed, k));
  /* macchia tutta a gobbe: chiome, fumo, nuvole gonfie */
  function puffD(cx, cy, rx, ry, k, seed) {
    const r = A.rng(seed || 9), pts = [];
    for (let i = 0; i < k; i++) {
      const a = ((i + r.range(-0.2, 0.2)) / k) * TAU - PI / 2, m = r.range(0.9, 1.07);
      pts.push([cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]);
    }
    pts.push(pts[0]);
    return arcs(pts, 0.6) + 'Z';
  }
  /* nuvola lunga e bassa, con le estremità arrotondate */
  function stratus(cx, cy, w, h) {
    const a = cx - w / 2, b = cx + w / 2, r = h / 2;
    return A.path(`M${P(a + r, cy + r)}A${n(r)} ${n(r)} 0 0 1 ${P(a + r, cy - r)}Q${P(a + w * 0.2, cy - r - h * 0.5)} ${P(a + w * 0.34, cy - r)}Q${P(cx + w * 0.06, cy - r - h * 0.8)} ${P(b - w * 0.26, cy - r)}Q${P(b - w * 0.12, cy - r - h * 0.3)} ${P(b - r, cy - r)}A${n(r)} ${n(r)} 0 0 1 ${P(b - r, cy + r)}Z`);
  }

  /* cielo */
  const halos = (cx, cy, radii) => radii.map((r) => A.circle(cx, cy, r)).join('');
  function sunRays(cx, cy, r, k, len, len2) {
    let t = '';
    for (let i = 0; i < k; i++) {
      const a = (i / k) * TAU - PI / 2, w = (PI / k) * 0.86, L = r + (i % 2 && len2 ? Math.max(len2, len * 0.76) : len), rm = r + (L - r) * 0.46;
      const q = (rr, da) => P(cx + Math.cos(a + da) * rr, cy + Math.sin(a + da) * rr);
      t += A.path(`M${q(r - 4, -w)}Q${q(rm, -w * 0.66)} ${q(L, 0)}Q${q(rm, w * 0.66)} ${q(r - 4, w)}Z`);
    }
    return t + A.circle(cx, cy, r);
  }
  /* falce di luna: rot in gradi (0 = gobba a sinistra); slim = falce più sottile */
  function moon(cx, cy, r, rot, slim) {
    const e = r * (slim ? 0.3 : 0.42), r2 = r * (slim ? 0.9 : 0.86);
    const ix = (r * r - r2 * r2 + e * e) / (2 * e), iy = Math.sqrt(Math.max(0, r * r - ix * ix));
    return A.path(`M${P(cx + ix, cy - iy)}A${n(r)} ${n(r)} 0 1 0 ${P(cx + ix, cy + iy)}A${n(r2)} ${n(r2)} 0 1 1 ${P(cx + ix, cy - iy)}Z`, rot ? `transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})"` : '');
  }
  const fullMoon = (cx, cy, r) => A.circle(cx, cy, r) + A.circle(cx - r * 0.36, cy - r * 0.26, r * 0.2) + A.circle(cx + r * 0.3, cy + r * 0.34, r * 0.25) + A.circle(cx + r * 0.38, cy - r * 0.42, r * 0.13) + thin(A.open(`M${P(cx - r * 0.5, cy + r * 0.42)}Q${P(cx - r * 0.3, cy + r * 0.62)} ${P(cx - r * 0.06, cy + r * 0.56)}`));
  const star = (x, y, R, rot) => A.star(x, y, R, R * 0.44, 5, rot || 0);
  const spark = (x, y, R, k) => { const c = R * (k || 0.16); return A.path(`M${P(x, y - R)}Q${P(x + c, y - c)} ${P(x + R, y)}Q${P(x + c, y + c)} ${P(x, y + R)}Q${P(x - c, y + c)} ${P(x - R, y)}Q${P(x - c, y - c)} ${P(x, y - R)}Z`); };
  const bird = (x, y, s, flip) => A.open(A.tf('M-28 6Q-17 -15 0 0Q15 -17 30 -3', x, y, s || 1, flip));
  const birds = (list) => list.map((b) => bird(b[0], b[1], b[2] || 1, b[3])).join('');
  /* arcobaleno: fasce concentriche da r0 a r1 */
  function rainbow(cx, cy, r1, r0, bands) {
    let t = '';
    for (let i = 0; i <= bands; i++) { const r = lerp(r1, r0, i / bands); t += A.path(`M${P(cx - r, cy)}A${n(r)} ${n(r)} 0 0 1 ${P(cx + r, cy)}Z`); }
    return t;
  }

  /* Sparge punti su una fascia di terreno: più piccoli e fitti in lontananza. top e bot sono numeri o funzioni di x.
     Restituisce [x, y, scala] ordinati dal fondo al primo piano. avoid(x, y, s) = true scarta il punto. */
  function scatter(seed, count, x0, x1, top, bot, sFar, sNear, gap, avoid) {
    const r = A.rng(seed), out = [], f = (v, x) => (typeof v === 'function' ? v(x) : v);
    for (let tries = 0; tries < count * 40 && out.length < count; tries++) {
      const x = r.range(x0, x1), t = Math.pow(r(), 0.8), y = lerp(f(top, x), f(bot, x), t), s = lerp(sFar, sNear, t);
      if (avoid && avoid(x, y, s)) continue;
      let ok = true;
      for (const q of out) if (Math.hypot(q[0] - x, (q[1] - y) * 1.6) < gap * (q[2] + s) / 2) { ok = false; break; }
      if (ok) out.push([x, y, s]);
    }
    return out.sort((a, b) => a[1] - b[1]);
  }
  /* cielo di stelle: grandi a cinque punte, scintille a quattro punte e puntini */
  function starfield(seed, count, x0, y0, x1, y1, avoid, o) {
    o = o || {};
    const r = A.rng(seed + 77);
    let t = '';
    for (const [x, y] of scatter(seed, count, x0, x1, y0, y1, 1, 1, o.gap || 92, avoid)) {
      const kind = r();
      if (kind < (o.big == null ? 0.4 : o.big)) t += star(x, y, r.range(17, 25), r.range(-0.3, 0.3));
      else if (kind < 0.7) t += spark(x, y, r.range(20, 28));
      else t += A.dot(x, y, r.range(3.2, 4.6));
    }
    return t;
  }
  /* increspature dell'acqua: archetti sottili, più piccoli verso l'orizzonte */
  function ripples(seed, count, x0, x1, y0, y1, o) {
    o = o || {};
    let t = '';
    for (const [x, y, s] of scatter(seed, count, x0, x1, y0, y1, o.far || 0.4, o.near || 1.1, o.gap || 120, o.avoid)) t += A.open(`M${P(x - 36 * s, y)}q${n(9 * s)} ${n(-9 * s)} ${n(18 * s)} 0t${n(18 * s)} 0t${n(18 * s)} 0t${n(18 * s)} 0`);
    return thin(t, 3);
  }
  /* nastro in prospettiva (sentiero, fiume, strada): punti [x, y, larghezza] */
  function ribbonD(pts) {
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const m = Math.hypot(tx, ty) || 1, w = pts[i][2] / 2;
      tx /= m; ty /= m;
      L.push([pts[i][0] + ty * w, pts[i][1] - tx * w * 0.5]);
      R.push([pts[i][0] - ty * w, pts[i][1] + tx * w * 0.5]);
    }
    return 'M' + seg(L) + 'L' + seg(R.reverse()) + 'Z';
  }

  /* ---------- Piante ---------- */
  /* foglia a mandorla da (x,y) nella direzione deg, lunga len e larga wid */
  function leaf(x, y, len, deg, wid, vein) {
    const a = (deg * PI) / 180, ca = Math.cos(a), sa = Math.sin(a), h = (wid || len * 0.4) * 0.66;
    const q = (u, v) => P(x + ca * u - sa * v, y + sa * u + ca * v);
    return A.path(`M${q(0, 0)}C${q(len * 0.3, -h)} ${q(len * 0.7, -h)} ${q(len, 0)}C${q(len * 0.7, h)} ${q(len * 0.3, h)} ${q(0, 0)}Z`) + (vein ? thin(A.open(`M${q(len * 0.08, 0)}L${q(len * 0.84, 0)}`)) : '');
  }
  /* albero a chioma tonda. o: { seed, w, h (mezze misure della chioma), masses (chioma divisa in masse), flip } */
  function tree(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip), cw = o.w || 104, ch = o.h || 92, cy = -126 - ch;
    let t = k.path('M-22 3C-14 -22 -11 -64 -14 -112L-40 -152L-24 -162L-4 -128L-2 -180L15 -180L13 -124L36 -158L48 -148L17 -104C13 -62 16 -22 24 3Q1 9 -22 3Z');
    const crown = k.d(puffD(0, cy, cw, ch, o.k || 11, o.seed || 11));
    t += A.path(crown);
    if (o.masses) {
      t += inside(crown, k.open(arcs([[-cw * 1.15, cy + ch * 0.2], [-cw * 0.62, cy + ch * 0.02], [-cw * 0.2, cy + ch * 0.2], [0, cy + ch * 0.6], [cw * 0.06, cy + ch * 1.2]])) +
        k.open(arcs([[0, cy + ch * 0.6], [cw * 0.42, cy + ch * 0.26], [cw * 0.84, cy + ch * 0.3], [cw * 1.16, cy + ch * 0.62]])));
    } else {
      t += thin(k.open(arcs([[-cw * 0.56, cy + ch * 0.1], [-cw * 0.3, cy - ch * 0.08], [-cw * 0.04, cy + ch * 0.12]])) + k.open(arcs([[cw * 0.1, cy - ch * 0.36], [cw * 0.34, cy - ch * 0.52], [cw * 0.56, cy - ch * 0.3]])) + k.open(arcs([[cw * 0.16, cy + ch * 0.42], [cw * 0.4, cy + ch * 0.26], [cw * 0.62, cy + ch * 0.46]])));
    }
    return t;
  }
  /* ulivo: tronco contorto e chioma larga */
  function olive(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = k.path('M-32 3C-36 -22 -14 -40 -22 -70C-28 -92 -46 -100 -56 -126L-36 -136C-28 -118 -14 -112 -6 -96C-4 -114 -8 -130 -4 -150L16 -150C13 -128 18 -110 22 -92C30 -106 46 -114 52 -134L70 -126C60 -100 40 -88 36 -66C32 -42 40 -22 46 3Q8 11 -32 3Z');
    t += thin(k.open('M-4 -70C2 -52 -6 -36 2 -14M14 -84C18 -66 12 -52 18 -34'));
    const crown = k.d(puffD(4, -176, 132, 62, 13, o.seed || 17));
    t += A.path(crown);
    if (o.masses) t += inside(crown, k.open(arcs([[-150, -168], [-96, -190], [-44, -168], [-24, -128], [-30, -100]])) + k.open(arcs([[-44, -168], [10, -192], [64, -176], [100, -150], [150, -160]])));
    else t += thin(k.open(arcs([[-84, -170], [-56, -186], [-28, -168]])) + k.open(arcs([[18, -196], [46, -210], [74, -192]])) + k.open(arcs([[30, -150], [58, -164], [86, -148]])));
    return t;
  }
  /* cipresso */
  function cypress(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip), H = o.h || 300;
    return k.path(`M-9 3L-9 -14C-42 ${n(-H * 0.24)} -34 ${n(-H * 0.68)} 0 ${-H}C34 ${n(-H * 0.68)} 42 ${n(-H * 0.24)} 9 -14L9 3Z`) +
      thin(k.open(`M-10 ${n(-H * 0.2)}Q-2 ${n(-H * 0.4)} -12 ${n(-H * 0.62)}M10 ${n(-H * 0.3)}Q16 ${n(-H * 0.5)} 4 ${n(-H * 0.76)}`));
  }
  /* abete a palchi */
  function pine(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip), tiers = o.tiers || 3, step = 204 / tiers, far = o.far || s < 0.72, base = far ? 0 : -34;
    let t = far ? '' : k.path('M-11 3L-9 -50L9 -50L11 3Q0 7 -11 3Z');
    for (let i = 0; i < tiers; i++) {
      const yb = base - i * step, yt = yb - step * 1.85 + i * 4, w = lerp(88, 46, i / Math.max(1, tiers - 1)), ym = yt + (yb - yt) * 0.45;
      t += k.path(`M0 ${n(yt)}C${n(-w * 0.2)} ${n(ym)} ${n(-w * 0.62)} ${n(yb - 22)} ${n(-w)} ${n(yb)}Q${n(-w * 0.7)} ${n(yb + 14)} ${n(-w * 0.36)} ${n(yb + 2)}Q0 ${n(yb + 17)} ${n(w * 0.36)} ${n(yb + 2)}Q${n(w * 0.7)} ${n(yb + 14)} ${n(w)} ${n(yb)}C${n(w * 0.62)} ${n(yb - 22)} ${n(w * 0.2)} ${n(ym)} 0 ${n(yt)}Z`);
    }
    return t;
  }
  /* cedro del Libano: palchi larghi e piatti */
  function cedar(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip), seed = o.seed || 31;
    let t = k.path('M-19 3C-13 -70 -10 -180 -6 -284L6 -284C10 -180 13 -70 19 3Q0 9 -19 3Z');
    [[-246, 92, 46, 0], [-204, 150, 50, -4], [-160, 204, 52, 8], [-114, 252, 54, -8], [-66, 292, 56, 6]].forEach(([by, w, h, dx], i) => { t += k.path(domeD(dx, by, w, h, seed + i)); });
    return t;
  }
  /* palma da datteri */
  function palm(x, y, s, lean, o) {
    lean = lean || 0; o = o || {};
    const k = A.at(x, y, s, false), tx = lean, ty = -250;
    let t = k.path(`M-16 3Q${n(-13 + lean * 0.3)} -125 ${n(tx - 9)} ${ty}L${n(tx + 9)} ${ty}Q${n(15 + lean * 0.3)} -125 16 3Q0 9 -16 3Z`), rings = '';
    for (let i = 1; i <= 5; i++) { const u = i / 6, cx = 2 * u * (1 - u) * lean * 0.3 + u * u * lean, hw = lerp(14, 9, u); rings += k.open(`M${n(cx - hw * 0.5)} ${n(u * ty + 4)}Q${n(cx)} ${n(u * ty + 9)} ${n(cx + hw * 0.5)} ${n(u * ty + 4)}`); }
    t += thin(rings);
    /* ogni fronda è una foglia larga con la punta smussata: niente punte ad ago, che darebbero zone a fessura */
    const R0 = 23, frond = (deg, L, droop, W, sym) => {
      const a = (deg * PI) / 180, dx = Math.cos(a), dy = Math.sin(a), g = dx >= 0 ? 1 : -1, ux = g * dy, uy = -g * dx;
      const ex = tx + dx * L, ey = ty + dy * L + droop, mx = tx + dx * L * 0.5 + ux * W * 0.5, my = ty + dy * L * 0.5 - 8 + uy * W * 0.5;
      const up = [], lo = [];
      for (const u of [0.08, 0.2, 0.38, 0.56, 0.74, 0.9, 0.975, 1]) {
        const v = 1 - u, cx = v * v * tx + 2 * v * u * mx + u * u * ex, cy = v * v * ty + 2 * v * u * my + u * u * ey, w = u === 1 ? 0 : W * Math.pow(Math.sin(PI * u), 0.4);
        let gx = 2 * v * (mx - tx) + 2 * u * (ex - mx), gy = 2 * v * (my - ty) + 2 * u * (ey - my);
        const gl = Math.hypot(gx, gy) || 1;
        let nx = gy / gl, ny = -gx / gl;
        if (nx * ux + ny * uy < 0) { nx = -nx; ny = -ny; }
        up.push([cx + nx * w * (sym ? 0.5 : 0.62), cy + ny * w * (sym ? 0.5 : 0.62)]);
        lo.push([cx - nx * w * (sym ? 0.5 : 0.38), cy - ny * w * (sym ? 0.5 : 0.38)]);
      }
      return k.path('M' + seg(up) + 'L' + seg(lo.reverse().slice(1)) + 'Z');
    };
    for (const [deg, L, droop, W, sym] of [[166, 124, 100, 28], [14, 124, 100, 28], [202, 150, 66, 26], [-22, 150, 66, 26], [236, 150, 28, 26], [-56, 150, 28, 26], [270, 138, 4, 24, true]]) t += frond(deg, L, droop, W, sym);
    t += k.circle(tx, ty, R0);
    if (o.nuts) t += k.circle(tx - 19, ty + 30, 13) + k.circle(tx + 17, ty + 32, 13);
    return t;
  }
  /* acacia della savana: chioma piatta a ombrello */
  function acacia(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = k.path('M-13 3C-9 -50 -16 -92 -46 -134L-30 -146C-14 -120 -4 -102 0 -84C6 -110 22 -128 48 -146L62 -134C36 -110 18 -80 15 3Q1 8 -13 3Z');
    t += k.path(domeD(4, -126, 300, 58, o.seed || 23, 7));
    if (o.top) t += k.path(domeD(60, -176, 170, 44, (o.seed || 23) + 1, 5));
    return t;
  }
  /* cespuglio: (x, y) = centro della base */
  const bush = (x, y, w, h, seed) => A.path(domeD(x, y, w, h || w * 0.62, seed, Math.max(4, Math.round(w / 34)))) + thin(A.open(arcs([[x - w * 0.2, y - (h || w * 0.62) * 0.36], [x - w * 0.04, y - (h || w * 0.62) * 0.52], [x + w * 0.12, y - (h || w * 0.62) * 0.34]])));
  /* solchi scavati dall'acqua sul fianco di un colle: segni sottili che scendono dal crinale */
  function gullies(r, xs, len) {
    let t = '';
    for (const x of xs) { const y = r.y(x) + 5, L = len || 60; t += A.open(`M${P(x, y)}C${P(x - L * 0.14, y + L * 0.3)} ${P(x + L * 0.16, y + L * 0.56)} ${P(x - L * 0.06, y + L)}M${P(x + L * 0.02, y + L * 0.46)}L${P(x + L * 0.3, y + L * 0.78)}`); }
    return thin(t, 3.4);
  }
  /* filare di viti: alberelli con il palo, lungo una linea */
  function vines(seed, x0, x1, yf, w) {
    let t = '';
    for (let x = x0; x <= x1; x += w * 1.4) { const y = yf(x); t += A.open(`M${P(x, y)}L${P(x, y - w * 0.4)}`) + A.path(puffD(x, y - w * 0.58, w * 0.5, w * 0.3, 8, seed + x)); }
    return t;
  }
  /* ciuffo d'erba (una sola zona) */
  const tuft = (x, y, s, flip) => A.path(A.tf('M-34 2Q-32 -26 -46 -46Q-18 -40 -13 -16Q-13 -46 2 -72Q16 -44 15 -16Q22 -38 48 -44Q34 -24 36 2Z', x, y, s || 1, flip));
  /* fiore a petali tondi */
  function bloom(x, y, r, k, rot) {
    k = k || 6;
    const w = PI / k, r0 = r * 0.36;
    let t = '';
    for (let i = 0; i < k; i++) {
      const a = (rot || 0) + i * 2 * w - PI / 2, q = (rr, da) => P(x + Math.cos(a + da) * rr, y + Math.sin(a + da) * rr);
      t += A.path(`M${q(r0, -w)}C${q(r0 + (r - r0) * 0.6, -w * 1.34)} ${q(r, -w * 0.8)} ${q(r, 0)}C${q(r, w * 0.8)} ${q(r0 + (r - r0) * 0.6, w * 1.34)} ${q(r0, w)}Z`);
    }
    return t + A.circle(x, y, r0 + 2);
  }
  /* fiore con gambo e foglie: (x, y) = piede del gambo */
  function flower(x, y, h, r, o) {
    o = o || {};
    const bend = o.bend || 0, bx = x + bend, by = y - h;
    let t = A.open(`M${P(x, y)}Q${P(x - bend * 0.3, y - h * 0.5)} ${P(bx, by)}`);
    if (o.leaves !== 0) t += leaf(x - bend * 0.1, y - h * 0.3, r * 1.25, bend >= 0 ? 208 : 332, r * 0.56) + (o.leaves === 1 ? '' : leaf(x - bend * 0.05, y - h * 0.48, r * 1.1, bend >= 0 ? 326 : 214, r * 0.5));
    if (o.kind === 'tulip') t += A.path(A.tf('M-17 6C-27 -18 -23 -38 -21 -48Q-9 -34 0 -50Q9 -34 21 -48C23 -38 27 -18 17 6Q0 15 -17 6Z', bx, by + r * 0.5, r / 26, false));
    else if (o.kind === 'bell') t += A.path(A.tf('M-20 8C-24 -14 -16 -40 0 -46C16 -40 24 -14 20 8Q10 0 0 10Q-10 0 -20 8Z', bx, by + r * 0.4, r / 24, false));
    else t += bloom(bx, by, r, o.k || 6, o.rot);
    return t;
  }
  /* girasole */
  function sunflower(x, y, r, k) {
    k = k || 14;
    const w = PI / k, r0 = r * 0.5;
    let t = '';
    for (let i = 0; i < k; i++) {
      const a = i * 2 * w - PI / 2, q = (rr, da) => P(x + Math.cos(a + da) * rr, y + Math.sin(a + da) * rr);
      t += A.path(`M${q(r0 - 4, -w)}C${q(r0 + (r - r0) * 0.4, -w * 1.3)} ${q(r0 + (r - r0) * 0.8, -w * 0.56)} ${q(r, 0)}C${q(r0 + (r - r0) * 0.8, w * 0.56)} ${q(r0 + (r - r0) * 0.4, w * 1.3)} ${q(r0 - 4, w)}Z`);
    }
    return t + A.circle(x, y, r0) + A.circle(x, y, r0 * 0.56) + (r >= 90 ? thin(A.circle(x, y, r0 * 0.78, 'fill="none" stroke-dasharray="1 9"'), 4) : '');
  }
  /* canna di palude con la pannocchia */
  function cattail(x, y, h, lean) {
    lean = lean || 0;
    const tx = x + lean, ty = y - h, rot = (Math.atan2(lean, h) * 180) / PI;
    return A.open(`M${P(x, y)}Q${P(x + lean * 0.25, y - h * 0.5)} ${P(tx, ty - 44)}`) + A.ellipse(tx - lean * 0.04, ty, 12, 31, rot * 1.2);
  }
  /* foglia lunga a lama (canne, giaggioli) */
  const blade = (x, y, h, lean, w) => A.path(`M${P(x - (w || 26) / 2, y)}C${P(x - (w || 26) * 0.6 + lean * 0.2, y - h * 0.5)} ${P(x + lean * 0.8 - (w || 26) * 0.4, y - h * 0.86)} ${P(x + lean, y - h)}C${P(x + lean * 0.9 + (w || 26) * 0.5, y - h * 0.8)} ${P(x + (w || 26) * 0.7 + lean * 0.3, y - h * 0.45)} ${P(x + (w || 26) / 2, y)}Z`);
  /* sasso */
  function rock(x, y, w, h, seed) {
    const r = A.rng(seed || 4), j = (v, a) => v + r.range(-a, a);
    const pts = [[x - w / 2, y], [j(x - w * 0.45, w * 0.03), j(y - h * 0.6, h * 0.1)], [j(x - w * 0.14, w * 0.06), y - h], [j(x + w * 0.22, w * 0.06), j(y - h * 0.88, h * 0.07)], [j(x + w * 0.46, w * 0.03), j(y - h * 0.44, h * 0.1)], [x + w / 2, y]];
    return A.path('M' + seg(pts) + 'Z') + thin(A.open(`M${P(pts[2][0] + w * 0.05, y - h * 0.9)}Q${P(x + w * 0.04, y - h * 0.55)} ${P(x - w * 0.06, y - h * 0.34)}`));
  }
  /* spiga di grano: (x, y) = piede dello stelo. I chicchi si coprono l'un l'altro dall'alto in basso, senza lasciare fessure */
  function wheat(x, y, h, lean, s) {
    s = s || 1; lean = lean || 0;
    const tx = x + lean, ty = y - h, rot = (Math.atan2(lean, h) * 180) / PI, deg = rot - 90;
    let t = A.open(`M${P(x, y)}Q${P(x + lean * 0.2, y - h * 0.5)} ${P(tx, ty)}`);
    const top = rp(0, -126 * s, tx, ty, 1, rot);
    t += leaf(top[0], top[1], 50 * s, deg, 24 * s);
    for (let i = 0; i < 7; i++) {
      const g = i % 2 ? 1 : -1, q = rp(-g * 7 * s, (-112 + i * 17) * s, tx, ty, 1, rot);
      t += leaf(q[0], q[1], 48 * s, deg + g * 30, 25 * s);
    }
    return t;
  }
  /* grappolo d'uva: (x, y) = attacco in alto */
  function grapes(x, y, r, rows) {
    rows = rows || 4;
    let t = '';
    for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < rows - j; i++) t += A.circle(x + (i - (rows - j - 1) / 2) * r * 1.62, y + r + j * r * 1.4, r);
    return t;
  }
  /* foglia di vite, con il picciolo in (x, y) e la punta nella direzione deg */
  const vineLeaf = (x, y, s, deg) => A.path(tfr('M0 0C-14 -10 -40 -6 -54 -22C-46 -30 -48 -44 -58 -56C-40 -58 -30 -66 -27 -86C-13 -78 -5 -86 0 -104C5 -86 13 -78 27 -86C30 -66 40 -58 58 -56C48 -44 46 -30 54 -22C40 -6 14 -10 0 0Z', x, y, s, deg + 90)) + thin(A.open(tfr('M0 -6L0 -84M0 -30L-36 -48M0 -30L36 -48M0 -52L-18 -68M0 -52L18 -68', x, y, s, deg + 90)));
  /* albero spoglio: tronco pieno e rami a tratto */
  function bareTree(x, y, s, flip) {
    const k = A.at(x, y, s, flip), w = (v) => `stroke-width="${n(Math.max(4, v * s))}"`;
    return k.open('M-6 -150C-30 -190 -62 -206 -96 -212M-52 -200C-60 -224 -58 -244 -50 -262M6 -160C10 -210 -6 -250 -22 -290M-6 -236C8 -262 30 -278 52 -284M12 -150C40 -180 76 -190 108 -186M62 -184C76 -206 80 -228 76 -250M-84 -210L-112 -236M94 -186L122 -204M-18 -280L-34 -312M-14 -276L6 -308', w(8)) +
      k.path('M-26 3C-16 -30 -12 -80 -16 -128L-34 -160L-18 -168L-2 -140L2 -176L18 -174L14 -134L34 -158L46 -148L20 -116C16 -76 18 -30 28 3Q1 10 -26 3Z');
  }
  /* profilo di un bosco lontano: punte di abeti */
  function treeline(x0, x1, yf, h, step, seed) {
    const r = A.rng(seed || 13), f = (x) => (typeof yf === 'function' ? yf(x) : yf);
    let d = `M${P(x0, 1030)}L${P(x0, f(x0))}`;
    for (let x = x0; x < x1; x += step) { const hh = h * r.range(0.7, 1.15), m = x + step / 2; d += `L${P(m - step * 0.12, f(m) - hh * 0.55)}L${P(m, f(m) - hh)}L${P(m + step * 0.12, f(m) - hh * 0.55)}L${P(x + step, f(x + step))}`; }
    return A.path(d + `L${P(x1 + step, 1030)}Z`);
  }

  /* fili d'erba sparsi (solo segni sottili, non creano zone) */
  function grass(seed, count, x0, x1, top, bot, o) {
    o = o || {};
    let t = '';
    for (const [x, y, s] of scatter(seed, count, x0, x1, top, bot, o.far || 0.5, o.near || 1.1, o.gap || 90, o.avoid)) t += A.open(`M${P(x - 9 * s, y)}Q${P(x - 8 * s, y - 13 * s)} ${P(x - 14 * s, y - 22 * s)}M${P(x, y)}Q${P(x, y - 16 * s)} ${P(x + 3 * s, y - 30 * s)}M${P(x + 9 * s, y)}Q${P(x + 9 * s, y - 12 * s)} ${P(x + 16 * s, y - 20 * s)}`);
    return thin(t, 3);
  }
  /* gruppo di sassi: uno grande e due piccoli davanti */
  const rocks = (x, y, s, seed) => rock(x, y, 150 * s, 92 * s, seed) + rock(x - 78 * s, y + 10 * s, 84 * s, 46 * s, (seed || 1) + 3) + rock(x + 70 * s, y + 14 * s, 96 * s, 50 * s, (seed || 1) + 5);
  const sea = (hz) => A.path(`M-20 ${n(hz)}L1020 ${n(hz)}L1020 1030L-20 1030Z`);
  /* steccato: pali e due traverse fra (x0, y0) e (x1, y1) */
  function fence(x0, y0, x1, y1, k, h) {
    h = h || 70;
    let t = A.open(`M${P(x0, y0 - h * 0.72)}L${P(x1, y1 - h * 0.72)}M${P(x0, y0 - h * 0.36)}L${P(x1, y1 - h * 0.36)}`, 'stroke-width="7"');
    for (let i = 0; i <= k; i++) { const x = lerp(x0, x1, i / k), y = lerp(y0, y1, i / k); t += A.path(`M${P(x - 9, y)}L${P(x - 9, y - h + 8)}L${P(x, y - h)}L${P(x + 9, y - h + 8)}L${P(x + 9, y)}Z`); }
    return t;
  }

  /* covone di grano */
  function sheaf(x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-44 2C-30 -40 -22 -70 -20 -96C-40 -120 -56 -150 -60 -186Q-36 -176 -30 -196Q-12 -180 0 -204Q12 -180 30 -196Q36 -176 60 -186C56 -150 40 -120 20 -96C22 -70 30 -40 44 2Q0 12 -44 2Z') +
      k.path('M-27 -110Q0 -100 27 -110L25 -84Q0 -74 -25 -84Z') + thin(k.open('M-14 -78L-24 -6M0 -76L0 -4M14 -78L24 -6M-18 -114L-36 -172M0 -116L0 -188M18 -114L36 -172'));
  }
  /* fuoco di bivacco */
  function fire(x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-58 -6L48 -32L56 -10L-50 16Z') + k.path('M58 -6L-48 -32L-56 -10L50 16Z') +
      k.path('M0 -22C-46 -42 -36 -88 -14 -116C-12 -96 -2 -90 2 -102C4 -126 -4 -144 8 -168C42 -132 54 -72 30 -36C22 -24 10 -20 0 -22Z') + k.path('M4 -30C-16 -44 -10 -68 4 -86C10 -68 24 -58 18 -40C16 -32 10 -30 4 -30Z');
  }
  /* rete stesa: maglie a rombi ritagliate dentro una sagoma */
  function mesh(d, x0, x1, y0, y1, step) {
    let l = '';
    for (let x = x0 - (y1 - y0); x < x1 + (y1 - y0); x += step) l += A.open(`M${P(x, y0)}L${P(x + (y1 - y0), y1)}M${P(x, y1)}L${P(x + (y1 - y0), y0)}`);
    return A.path(d) + inside(d, thin(l, 3.2));
  }
  /* cesta intrecciata */
  function basket(x, y, s) {
    const k = A.at(x, y, s), body = 'M-62 -70L62 -70C58 -30 50 -8 40 2L-40 2C-50 -8 -58 -30 -62 -70Z';
    return k.path(body) + inside(k.d(body), thin(k.open('M-70 -46Q0 -36 70 -46M-70 -22Q0 -12 70 -22M-36 -70L-32 -46M0 -70L0 -44M36 -70L32 -46M-50 -46L-44 -22M-16 -42L-14 -18M18 -42L16 -18M48 -46L42 -22M-30 -20L-28 4M0 -16L0 4M30 -20L28 4'), 3.2)) + k.path('M-70 -70Q0 -58 70 -70L70 -88Q0 -76 -70 -88Z');
  }

  /* muretto a secco che segue un profilo: fascia fra off e off + h, con i giunti delle pietre */
  function stoneBand(r, off, h, x0, x1, len, seed) {
    const rr = A.rng(seed || 6), top = [], bot = [];
    for (let x = x0; x <= x1 + 0.5; x += 40) { top.push([x, r.y(x) + off]); bot.push([x, r.y(x) + off + h]); }
    const d = 'M' + seg(top) + 'L' + seg(bot.reverse()) + 'Z';
    let j = A.open(follow(r, off + h / 2, x0, x1, 40));
    for (let row = 0; row < 2; row++) for (let x = x0 + (row ? len * 0.5 : len) + rr.range(-6, 6); x < x1 - len * 0.4; x += len + rr.range(-8, 8)) j += A.open(`M${P(x, r.y(x) + off + (row * h) / 2)}L${P(x + rr.range(-4, 4), r.y(x) + off + ((row + 1) * h) / 2)}`);
    return A.path(d) + inside(d, thin(j, 3.4));
  }
  /* scala a pioli fra due punti (piede e cima) */
  function ladder(x0, y0, x1, y1, w, k) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = (-dy / L) * w / 2, ny = (dx / L) * w / 2;
    let t = '';
    for (let i = 1; i <= k; i++) { const f = i / (k + 1), x = x0 + dx * f, y = y0 + dy * f; t += A.open(`M${P(x - nx, y - ny)}L${P(x + nx, y + ny)}`, 'stroke-width="6"'); }
    return t + A.open(`M${P(x0 - nx, y0 - ny)}L${P(x1 - nx, y1 - ny)}M${P(x0 + nx, y0 + ny)}L${P(x1 + nx, y1 + ny)}`, 'stroke-width="8"');
  }
  /* casa con il tetto a due falde: (x, y) = angolo in basso a sinistra */
  function cottage(x, y, w, h, o) {
    o = o || {};
    const rh = o.roof || w * 0.42, ov = o.over || w * 0.1, th = o.thick || Math.max(16, w * 0.09);
    let t = '';
    if (o.chimney) t += A.rect(x + w * 0.7, y - h - rh * 0.86, w * 0.13, rh * 0.7);
    t += A.path(`M${P(x, y)}L${P(x, y - h)}L${P(x + w / 2, y - h - rh)}L${P(x + w, y - h)}L${P(x + w, y)}Z`);
    const sl = rh / (w / 2), e = y - h + ov * sl + 7;
    t += A.path(`M${P(x - ov, e)}L${P(x + w / 2, y - h - rh + 7)}L${P(x + w + ov, e)}L${P(x + w + ov, e - th * 1.2)}L${P(x + w / 2, y - h - rh + 7 - th * 1.3)}L${P(x - ov, e - th * 1.2)}Z`);
    if (o.door !== false) { const dw = o.dw || w * 0.2; t += A.path(archD(x + w * (o.door || 0.3), y, dw, dw * 1.9), dw < 22 ? 'fill="#111"' : ''); }
    for (const [fx, fy] of o.win || []) { const ws = o.ws || w * 0.2, wx = x + w * fx - ws / 2, wy = y - h * fy - ws / 2; t += A.rect(wx, wy, ws, ws, 0, ws < 22 ? 'fill="#111"' : '') + (ws >= 44 ? A.open(`M${P(wx + ws / 2, wy)}L${P(wx + ws / 2, wy + ws)}M${P(wx, wy + ws / 2)}L${P(wx + ws, wy + ws / 2)}`) : ''); }
    return t;
  }
  /* ruota del mulino */
  function wheel(cx, cy, r, k) {
    k = k || 8;
    let t = A.circle(cx, cy, r) + A.circle(cx, cy, r * 0.78), sp = '';
    for (let i = 0; i < k; i++) { const a = (i / k) * TAU + 0.2; sp += A.open(`M${P(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2)}L${P(cx + Math.cos(a) * r, cy + Math.sin(a) * r)}`); }
    return t + sp + A.circle(cx, cy, r * 0.2);
  }

  /* zucca */
  function pumpkin(x, y, s) {
    const k = A.at(x, y, s);
    return k.ellipse(-46, -42, 32, 40) + k.ellipse(46, -42, 32, 40) + k.ellipse(-22, -44, 31, 44) + k.ellipse(22, -44, 31, 44) + k.ellipse(0, -44, 25, 46) + k.path('M-9 -86C-11 -102 -3 -114 10 -118L17 -104C9 -100 7 -94 9 -86Z');
  }
  /* fungo */
  function mushroom(x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-17 -44C-21 -20 -23 -8 -26 2Q0 9 26 2C23 -8 21 -20 17 -44Z') + k.path('M-58 -46C-58 -106 58 -106 58 -46Q0 -30 -58 -46Z') + k.circle(-22, -66, 11) + k.circle(16, -74, 12);
  }
  /* conchiglia a ventaglio */
  function shell(x, y, R, rot) {
    const k = 7, a0 = -PI * 0.86, a1 = -PI * 0.14, pts = [], q = (r, a) => rp(Math.cos(a) * r, Math.sin(a) * r, x, y, 1, rot || 0);
    for (let i = 0; i <= k; i++) pts.push(q(R, lerp(a0, a1, i / k)));
    const hl = q(R * 0.2, a0 - 0.5), hr = q(R * 0.2, a1 + 0.5), o = q(0, 0);
    let t = A.path(`M${P(hl[0], hl[1])}L${P(pts[0][0], pts[0][1])}` + arcs(pts, 0.56).slice(arcs(pts, 0.56).indexOf('A')) + `L${P(hr[0], hr[1])}Z`), ribs = '';
    for (let i = 1; i < k; i++) ribs += A.open(`M${P(o[0], o[1])}L${P(pts[i][0], pts[i][1])}`);
    const hc = q(R * 0.1, -PI / 2);
    return t + ribs + A.circle(hc[0], hc[1], R * 0.24);
  }
  /* stella marina */
  const seastar = (x, y, R, rot) => { const p = []; for (let i = 0; i < 10; i++) { const a = (rot || 0) + (i * PI) / 5 - PI / 2, r = i % 2 ? R * 0.42 : R; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return A.path(blob(p)) + A.dot(x, y, 4) + [0, 1, 2, 3, 4].map((i) => A.dot(x + Math.cos((rot || 0) + (i * TAU) / 5 - PI / 2) * R * 0.5, y + Math.sin((rot || 0) + (i * TAU) / 5 - PI / 2) * R * 0.5, 3.4)).join(''); };
  /* chiocciola di mare */
  const whelk = (x, y, s, flip) => { const k = A.at(x, y, s, flip); return k.path('M-70 -10C-40 -60 20 -76 62 -50C86 -34 86 -4 62 8C20 24 -30 20 -70 -10Z') + thin(k.open('M-30 -44C-14 -24 -14 -4 -26 12M6 -62C24 -38 24 -8 10 18M40 -60C56 -40 56 -10 46 12'), 3.4); };
  /* tronco grande in primo piano, che esce dal foglio in alto: w = larghezza a metà, y = piede, lean = pendenza,
     branch = -1 / 1 per un ramo a sinistra / destra */
  function bole(x, w, y, lean, branch, seed) {
    const r = A.rng(seed || 2), L = lean || 0, q = (fx, yy, k) => P(x + fx * w + L * (k == null ? 0 : k), yy);
    let t = '';
    if (branch) { const g = branch, by = y * 0.34; t += A.path(`M${P(x + g * w * 0.3 + L * 0.6, by + 60)}C${P(x + g * w * 0.7, by + 10)} ${P(x + g * w * 1.02, by - 70)} ${P(x + g * w * 1.2, 40)}L${P(x + g * w * 1.56, 40)}C${P(x + g * w * 1.44, by - 30)} ${P(x + g * w * 1.04, by + 60)} ${P(x + g * w * 0.4 + L * 0.6, by + 140)}Z`); }
    t += A.path(`M${q(-0.42, -20, 1)}C${q(-0.47, y * 0.3, 0.8)} ${q(-0.5, y * 0.62, 0.3)} ${q(-0.56, y - 150)}C${q(-0.6, y - 80)} ${q(-0.76, y - 34)} ${q(-1.06, y - 6)}Q${q(-0.68, y + 4)} ${q(-0.42, y - 18)}Q${q(-0.14, y + 12)} ${q(0.14, y - 12)}Q${q(0.46, y + 8)} ${q(1, y - 2)}C${q(0.72, y - 30)} ${q(0.6, y - 80)} ${q(0.54, y - 150)}C${q(0.5, y * 0.62, 0.3)} ${q(0.46, y * 0.3, 0.8)} ${q(0.42, -20, 1)}Z`);
    let bark = '';
    for (let i = 0; i < 6; i++) { const f = r.range(-0.32, 0.32), by = r.range(60, y - 260), k = 1 - by / y; bark += A.open(`M${q(f, by, k)}Q${q(f + r.range(-0.06, 0.06), by + 60, k)} ${q(f + r.range(-0.05, 0.05), by + 130, k)}`); }
    bark += A.open(`M${q(-0.12, y * 0.6, 0.3)}C${q(0.06, y * 0.6 - 30, 0.3)} ${q(0.2, y * 0.6 - 4, 0.3)} ${q(0.06, y * 0.6 + 22, 0.3)}C${q(-0.04, y * 0.6 + 30, 0.3)} ${q(-0.14, y * 0.6 + 16, 0.3)} ${q(-0.12, y * 0.6, 0.3)}`);
    return t + thin(bark, 3.4);
  }
  /* tronco lontano che si biforca verso la chioma */
  const forked = (x, w, y) => A.path(`M${P(x - w * 0.56, y)}C${P(x - w * 0.4, y - 170)} ${P(x - w * 0.36, 230)} ${P(x - w * 1, 80)}L${P(x - w * 1.7, -20)}L${P(x - w * 0.7, -20)}L${P(x, 120)}L${P(x + w * 0.8, -20)}L${P(x + w * 1.8, -20)}L${P(x + w * 1, 90)}C${P(x + w * 0.36, 230)} ${P(x + w * 0.4, y - 170)} ${P(x + w * 0.56, y)}Z`);
  /* cristallo di sale a cubo, visto di spigolo: (x, y) = spigolo in basso, a = lato */
  const cube = (x, y, a) => A.path(`M${P(x, y - a)}L${P(x + a * 0.87, y - a * 1.5)}L${P(x, y - a * 2)}L${P(x - a * 0.87, y - a * 1.5)}Z`) + A.path(`M${P(x - a * 0.87, y - a * 1.5)}L${P(x, y - a)}L${P(x, y)}L${P(x - a * 0.87, y - a * 0.5)}Z`) + A.path(`M${P(x + a * 0.87, y - a * 1.5)}L${P(x, y - a)}L${P(x, y)}L${P(x + a * 0.87, y - a * 0.5)}Z`);
  /* nave da carico con la vela quadra */
  function ship(x, y, s, flip) {
    const k = A.at(x, y, s, flip), hull = 'M-212 -98C-216 -40 -150 8 -60 12L80 12C160 8 214 -30 228 -86L198 -78C150 -56 -140 -56 -188 -92Z', sail = 'M-128 -300L128 -300Q152 -204 122 -116L-122 -116Q-152 -204 -128 -300Z';
    let t = k.open('M0 -66L0 -340', `stroke-width="${n(Math.max(6, 10 * s))}"`) + k.open('M0 -338L-196 -96M0 -338L212 -90');
    t += k.path(sail) + inside(k.d(sail), k.open('M-64 -310L-66 -106M0 -310L0 -106M64 -310L66 -106')) + k.open('M-140 -302L140 -302', `stroke-width="${n(Math.max(6, 9 * s))}"`);
    t += k.path('M-212 -98C-240 -132 -226 -168 -192 -162C-204 -150 -206 -128 -188 -108Z');
    t += k.path(hull) + inside(k.d(hull), k.open('M-230 -52C-150 -24 150 -24 240 -48M-230 -22C-150 2 150 2 240 -18'));
    return t;
  }

  /* granchio */
  function crab(x, y, s) {
    const k = A.at(x, y, s);
    return k.open('M-40 -8L-68 -22M-44 6L-74 8M-38 18L-64 34M40 -8L68 -22M44 6L74 8M38 18L64 34', `stroke-width="${n(Math.max(5, 6 * s))}"`) + k.path('M-30 -24C-56 -58 -34 -88 -8 -72C-24 -66 -30 -50 -18 -32Z') + k.path('M30 -24C56 -58 34 -88 8 -72C24 -66 30 -50 18 -32Z') +
      k.ellipse(0, 0, 48, 31) + k.circle(-15, -36, 10) + k.circle(15, -36, 10) + k.dot(-15, -38, 3.6) + k.dot(15, -38, 3.6) + thin(k.open('M-14 8Q0 18 14 8'));
  }

  /* ---------- Animali ---------- */
  /* pecora al pascolo, di profilo */
  function sheep(x, y, s, flip, graze) {
    const k = A.at(x, y, s, flip);
    let t = A.open(k.d('M-30 -30L-32 0M-14 -28L-14 0M18 -28L18 0M34 -30L36 0'), `stroke-width="${n(Math.max(5, 7 * s))}"`);
    t += k.path(puffD(0, -46, 50, 30, 10, 5));
    t += graze ? k.path('M44 -44C52 -40 62 -24 62 -10C62 -2 52 0 46 -6C38 -16 36 -30 44 -44Z', 'fill="#111"') : k.path('M40 -74C54 -80 70 -72 72 -60C72 -50 62 -44 52 -46C42 -48 34 -62 40 -74Z', 'fill="#111"');
    return t;
  }
  /* farfalla vista dall'alto */
  function butterfly(x, y, s, rot) {
    const m = (d) => tfr(d, x, y, s, rot || 0);
    let t = '';
    for (const f of [1, -1]) {
      t += A.path(m(`M0 -6C${f * 18} -58 ${f * 70} -74 ${f * 84} -44C${f * 92} -22 ${f * 60} 0 0 2Z`)) + A.path(m(`M0 0C${f * 44} 4 ${f * 70} 26 ${f * 58} 52C${f * 46} 72 ${f * 14} 50 0 10Z`));
      const c1 = rp(f * 54, -38, x, y, s, rot || 0), c2 = rp(f * 40, 34, x, y, s, rot || 0);
      t += A.circle(c1[0], c1[1], 13 * s) + A.circle(c2[0], c2[1], 10 * s);
    }
    return t + A.path(m('M0 -32C9 -30 9 30 0 32C-9 30 -9 -30 0 -32Z')) + A.open(m('M-3 -28Q-12 -52 -22 -58M3 -28Q12 -52 22 -58'));
  }
  /* dromedario di profilo; o.load = con la soma */
  function camel(x, y, s, flip, o) {
    o = o || {};
    const k = A.at(x, y, s, flip), lw = `stroke-width="${n(Math.max(5.5, 8 * s))}"`;
    let t = k.open('M-70 -96L-66 -52L-72 -4M52 -104L60 -54L56 -4', lw) + k.open('M-92 -110C-106 -92 -104 -72 -110 -60');
    t += k.path('M-88 -92C-104 -112 -106 -138 -94 -152C-80 -172 -54 -178 -36 -188C-24 -220 16 -222 30 -190C44 -182 56 -178 70 -186C84 -196 90 -214 96 -238C100 -252 112 -258 126 -252L152 -240C162 -236 160 -222 150 -222L130 -224C118 -222 114 -212 110 -198C104 -170 100 -142 88 -118C70 -98 30 -92 0 -92C-30 -92 -60 -92 -88 -92Z');
    t += k.open('M-86 -96L-90 -50L-84 -4M78 -110L74 -56L78 -4', lw);
    t += k.dot(134, -242, 3.2) + k.path('M108 -252C104 -264 110 -270 116 -262Z', 'fill="#111"');
    if (o.load) t += k.path('M-44 -182C-52 -150 -50 -130 -44 -112L42 -112C48 -132 48 -156 38 -184C18 -214 -24 -214 -44 -182Z') + thin(k.open('M-48 -146L46 -146')) + k.path('M-30 -196C-34 -226 -14 -244 2 -244C20 -244 36 -226 30 -196Z');
    return t;
  }

  /* ---------- Case e costruzioni ---------- */
  /* casa a tetto piatto. (x, y) = angolo in basso a sinistra. o: { door: 0..1 | false, win: [[fx, fy]…], ws, dome, arch } */
  function house(x, y, w, h, o) {
    o = o || {};
    let t = '';
    if (o.dome) { const r = w * (o.dome === true ? 0.32 : o.dome), cx = x + w / 2; t += A.path(`M${P(cx - r, y - h)}A${n(r)} ${n(r)} 0 0 1 ${P(cx + r, y - h)}Z`); }
    t += A.rect(x, y - h, w, h);
    if (o.door !== false) {
      const dw = o.dw || Math.min(w * 0.3, h * 0.34), dh = dw * 1.8, dx = x + w * (o.door == null ? 0.5 : o.door) - dw / 2;
      t += A.path(`M${P(dx, y)}L${P(dx, y - dh + dw / 2)}A${n(dw / 2)} ${n(dw / 2)} 0 0 1 ${P(dx + dw, y - dh + dw / 2)}L${P(dx + dw, y)}Z`, dw < 24 ? 'fill="#111"' : '');
    }
    const ws = o.ws || Math.max(7, Math.min(w, h) * 0.16);
    for (const [fx, fy] of o.win || []) {
      const wx = x + w * fx - ws / 2, wy = y - h * fy - ws * 0.7;
      t += A.path(`M${P(wx, wy + ws * 1.4)}L${P(wx, wy + ws / 2)}A${n(ws / 2)} ${n(ws / 2)} 0 0 1 ${P(wx + ws, wy + ws / 2)}L${P(wx + ws, wy + ws * 1.4)}Z`, ws < 22 ? 'fill="#111"' : '');
    }
    return t;
  }
  /* paese sul pendio: file di case dalle più lontane (in alto) alle più vicine. Tutto su una griglia di passo m,
     così i muri o coincidono o stanno ben distanti. lift(x) alza o abbassa la base seguendo il colle. */
  function village(x0, x1, yBase, o) {
    o = o || {};
    const r = A.rng(o.seed || 21), m = o.m || 16, rows = o.rows || 3, snap = (v) => Math.round(v / m) * m;
    let t = '';
    for (let j = rows - 1; j >= 0; j--) {
      const shrink = j * (o.inset || 2) * m;
      let x = snap(x0 + shrink + r.int(0, 1) * m);
      while (x < x1 - shrink - 3 * m) {
        const tower = r.chance(0.14), w = (tower ? 2 : r.int(3, 6)) * m, h = (tower ? r.int(5, 6) : r.int(2, 4)) * m;
        const base = snap(yBase - j * (o.step || 2) * m + (o.lift ? o.lift(x + w / 2) : 0));
        t += house(x, base, w, h, { door: j === 0 && !tower ? r.pick([0.3, 0.5, 0.7]) : false, dw: m * 0.9, ws: m * 0.5, dome: !tower && w >= 4 * m && r.chance(0.3), win: tower ? [[0.5, 0.75]] : r.pick([[[0.25, 0.6], [0.75, 0.6]], [[0.7, 0.62]], [[0.3, 0.62]], [[0.2, 0.6], [0.5, 0.6], [0.8, 0.6]]]) });
        x += w + r.pick([0, 0, m, 2 * m]);
      }
    }
    return t;
  }
  /* muro merlato visto di fronte, da x0 a x1, con la cima a y e la base a base. o.course = altezza dei corsi di pietra */
  function wallD(x0, x1, y, base, tw, th) {
    tw = tw || 26; th = th || 20;
    const k = Math.max(1, Math.round((x1 - x0) / (2 * tw) - 0.5)), u = (x1 - x0) / (2 * k + 1);
    let d = `M${P(x0, base)}L${P(x0, y - th)}`;
    for (let i = 0; i <= k; i++) { const a = x0 + i * 2 * u; d += `L${P(a + u, y - th)}` + (i < k ? `L${P(a + u, y)}L${P(a + 2 * u, y)}L${P(a + 2 * u, y - th)}` : ''); }
    return d + `L${P(x1, base)}Z`;
  }
  function stones(x0, x1, y0, y1, course, len, seed) {
    const r = A.rng(seed || 3);
    let t = '', row = 0;
    for (let y = y0; y < y1 - course * 0.5; y += course, row++) {
      if (row) t += A.open(`M${P(x0 - 5, y)}L${P(x1 + 5, y)}`);
      for (let x = x0 + (row % 2 ? len / 2 : len) + r.range(-len * 0.12, len * 0.12); x < x1 - len * 0.3; x += len) t += A.open(`M${P(x, y)}L${P(x, Math.min(y1, y + course))}`);
    }
    return t;
  }
  function wall(x0, x1, y, base, o) {
    o = o || {};
    const d = wallD(x0, x1, y, base, o.tw, o.th);
    return A.path(d) + (o.course ? inside(d, thin(stones(x0, x1, y + (o.gap || 14), base, o.course, o.len || o.course * 2, o.seed), 3.6)) : '');
  }
  /* torre merlata: (cx, y) = centro della base */
  function tower(cx, y, w, h, o) {
    o = o || {};
    const ov = o.over == null ? 9 : o.over, hh = o.head || Math.max(34, w * 0.42);
    let t = A.rect(cx - w / 2, y - h, w, h);
    if (o.course) t += inside(`M${P(cx - w / 2, y - h)}L${P(cx + w / 2, y - h)}L${P(cx + w / 2, y)}L${P(cx - w / 2, y)}Z`, thin(stones(cx - w / 2, cx + w / 2, y - h + hh * 0.2, y, o.course, o.len || o.course * 2, o.seed), 3.6));
    t += A.path(wallD(cx - w / 2 - ov, cx + w / 2 + ov, y - h, y - h + hh * 0.56, o.tw || Math.max(18, w / 5), o.th || hh * 0.44));
    for (const fy of o.slits || []) t += A.path(`M${P(cx - 6, y - h * fy + 22)}L${P(cx - 6, y - h * fy - 12)}A6 6 0 0 1 ${P(cx + 6, y - h * fy - 12)}L${P(cx + 6, y - h * fy + 22)}Z`, 'fill="#111"');
    return t;
  }
  /* arco di una porta: (cx, y) = centro della soglia */
  const archD = (cx, y, w, h) => `M${P(cx - w / 2, y)}L${P(cx - w / 2, y - h + w / 2)}A${n(w / 2)} ${n(w / 2)} 0 0 1 ${P(cx + w / 2, y - h + w / 2)}L${P(cx + w / 2, y)}Z`;
  /* tenda dei nomadi */
  function tent(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = 'M-134 2L-86 -86Q-42 -72 0 -104Q42 -72 86 -86L134 2Z';
    let t = k.open(s < 0.9 ? 'M0 -104L0 -128' : 'M-86 -86L-176 0M86 -86L176 0M0 -104L0 -128');
    t += k.path(body) + inside(k.d(body), k.open('M-58 -92L-92 10M58 -92L92 10M-28 -100L-46 10M28 -100L46 10'));
    t += k.path('M-24 2Q-20 -50 0 -80Q20 -50 24 2Z');
    return t;
  }
  /* barca da pesca con l'albero; o.sail: 'su' (vela spiegata) | 'giu' (vela raccolta) | false */
  function boat(x, y, s, flip, o) {
    o = o || {};
    if (o.plain == null) o.plain = s < 0.85;
    const k = A.at(x, y, s, flip), hull = 'M-124 -44Q-70 -16 0 -14Q76 -16 132 -54Q114 6 52 22L-58 22Q-104 10 -124 -44Z';
    let t = '';
    if (o.sail !== false) {
      t += k.open('M6 -10L6 -240', 'stroke-width="' + n(Math.max(5, 8 * s)) + '"');
      if (o.sail === 'giu') t += k.path('M-70 -196Q6 -214 84 -196Q88 -182 80 -172Q6 -190 -66 -172Q-76 -182 -70 -196Z') + thin(k.open('M-30 -200L-28 -180M6 -206L6 -184M44 -200L42 -180'));
      else t += k.path('M-66 -214L84 -220Q110 -128 82 -42L-58 -38Q-34 -128 -66 -214Z') + thin(k.open(o.plain ? 'M-28 -150Q20 -140 76 -152M-30 -92Q20 -84 74 -96' : 'M-44 -150Q20 -138 96 -154M-46 -90Q20 -80 92 -96'));
      if (o.stays !== false) t += k.open('M6 -236L-118 -46M6 -236L126 -56');
    }
    t += k.path(hull) + (o.plain ? '' : inside(k.d(hull), k.open('M-140 -24Q-60 6 0 8Q80 6 140 -34')));
    return t;
  }
  /* pozzo di pietra; o.roof = con i pali e la carrucola */
  function well(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, false), body = 'M-74 -72L-74 -10Q0 18 74 -10L74 -72Z';
    let t = '';
    if (o.roof) t += k.band('M-60 -70L-60 -214M60 -70L60 -214', 15) + k.path('M-92 -214L0 -268L92 -214Z') + k.open('M0 -214L0 -150') + k.path('M-17 -150L17 -150L13 -112L-13 -112Z');
    t += k.path(body) + inside(k.d(body), thin(k.open('M-80 -46Q0 -20 80 -46M-80 -22Q0 6 80 -22M-40 -66L-40 -38M10 -62L10 -34M52 -66L52 -40M-58 -36L-58 -12M-14 -30L-14 -2M34 -30L34 -4'), 3.4));
    t += k.ellipse(0, -72, 74, 23) + k.ellipse(0, -72, 52, 14);
    return t;
  }
  /* giara / anfora */
  const jar = (x, y, s) => A.path(A.tf('M-16 0C-40 -18 -40 -56 -20 -74L-16 -92L-22 -100L22 -100L16 -92L20 -74C40 -56 40 -18 16 0Z', x, y, s, false)) + thin(A.open(A.tf('M-32 -46Q0 -36 32 -46', x, y, s, false)));

  /* ================= Mattoncini per le pagine fantasy ================= */
  /* stendardo: (x, y) = piede dell'asta, h = altezza, dir = 1 a destra / -1 a sinistra */
  function flag(x, y, h, dir, L) {
    dir = dir || 1; L = L || 74;
    return A.open(`M${P(x, y)}L${P(x, y - h)}`, 'stroke-width="6"') + A.path(`M${P(x, y - h)}L${P(x + dir * L, y - h + 10)}L${P(x + dir * (L - 20), y - h + 25)}L${P(x + dir * L, y - h + 40)}L${P(x, y - h + 48)}Z`) + A.dot(x, y - h - 4, 6);
  }
  /* torre di castello. (cx, y) = centro della base. o: { roof: 'merli' (altrimenti tetto a punta), rh, win: [fy…], band: [fy…], flag, dir, door, course } */
  function ctower(cx, y, w, h, o) {
    o = o || {};
    const rh = o.rh || w * 1.3, ov = w * 0.22, merli = o.roof === 'merli', hh = Math.max(34, w * 0.4);
    let t = '';
    if (o.flag) t += flag(cx, y - h - (merli ? hh * 0.3 : rh - 6), o.flag === true ? 70 : o.flag, o.dir || 1, o.fl);
    t += A.rect(cx - w / 2, y - h, w, h);
    if (o.course) t += inside(`M${P(cx - w / 2, y - h)}L${P(cx + w / 2, y - h)}L${P(cx + w / 2, y)}L${P(cx - w / 2, y)}Z`, thin(stones(cx - w / 2, cx + w / 2, y - h + 10, y, o.course, o.len || o.course * 1.9, o.seed), 3.4));
    for (const fy of o.band || []) t += A.open(`M${P(cx - w / 2, y - h * fy)}L${P(cx + w / 2, y - h * fy)}`);
    const ws = o.ws || Math.min(w * 0.34, 36);
    for (const fy of o.win || []) t += A.path(archD(cx, y - h * fy + ws * 0.85, ws, ws * 1.7), ws < 22 ? 'fill="#111"' : '');
    if (o.door) t += A.path(archD(cx, y, w * 0.44, w * 0.7));
    if (merli) t += A.path(wallD(cx - w / 2 - 9, cx + w / 2 + 9, y - h, y - h + hh * 0.56, Math.max(18, w / 5), hh * 0.46));
    else t += A.path(`M${P(cx - w / 2 - ov, y - h + 2)}Q${P(cx - w * 0.2, y - h - rh * 0.46)} ${P(cx, y - h - rh)}Q${P(cx + w * 0.2, y - h - rh * 0.46)} ${P(cx + w / 2 + ov, y - h + 2)}Z`);
    return t;
  }
  /* gemma sfaccettata: kind 0 brillante, 1 smeraldo, 2 goccia, 3 esagono */
  function gem(x, y, r, kind) {
    const m = (d) => A.tf(d, x, y, r / 100, false);
    if (kind === 1) return A.path(m('M-70 -100L70 -100L100 -70L100 70L70 100L-70 100L-100 70L-100 -70Z')) + A.path(m('M-44 -60L44 -60L60 -44L60 44L44 60L-44 60L-60 44L-60 -44Z')) + A.open(m('M-70 -100L-44 -60M70 -100L44 -60M100 70L60 44M-100 70L-60 44M100 -70L60 -44M-100 -70L-60 -44M70 100L44 60M-70 100L-44 60'));
    if (kind === 2) return A.path(m('M0 -110C40 -50 80 -10 80 36C80 82 44 110 0 110C-44 110 -80 82 -80 36C-80 -10 -40 -50 0 -110Z')) + A.path(m('M0 -44C20 -14 38 8 38 34C38 58 20 72 0 72C-20 72 -38 58 -38 34C-38 8 -20 -14 0 -44Z'));
    if (kind === 3) return A.path(m('M-100 0L-50 -87L50 -87L100 0L50 87L-50 87Z')) + A.open(m('M-100 0L100 0M-50 -87L50 87M50 -87L-50 87'));
    return A.path(m('M-100 -34L-60 -84L60 -84L100 -34L0 100Z')) + A.open(m('M-100 -34L100 -34M-36 -34L0 100L36 -34M-36 -34L-22 -84M36 -34L22 -84'));
  }
  /* corona */
  function crown(x, y, s) {
    const k = A.at(x, y, s);
    let t = k.path('M-120 -40L-136 -150L-80 -96L-52 -180L0 -106L52 -180L80 -96L136 -150L120 -40Z');
    t += k.circle(-136, -160, 15) + k.circle(-52, -192, 15) + k.circle(52, -192, 15) + k.circle(136, -160, 15) + k.path('M-9 -106L-9 -136L-30 -136L-30 -154L-9 -154L-9 -176L9 -176L9 -154L30 -154L30 -136L9 -136L9 -106Z');
    t += k.path('M-126 -46Q0 -68 126 -46L122 6Q0 -18 -122 6Z');
    t += k.circle(0, -34, 15) + k.path('M-62 -44L-46 -28L-62 -12L-78 -28Z') + k.path('M62 -44L78 -28L62 -12L46 -28Z') + k.circle(-102, -22, 11) + k.circle(102, -22, 11);
    return t;
  }
  /* fiamma con il cuore */
  const flame = (x, y, s, flip, plain) => A.path(A.tf('M0 0C-50 -22 -42 -78 -16 -112C-14 -90 -2 -84 2 -98C6 -126 -6 -150 10 -180C50 -140 62 -74 36 -28C28 -10 12 -2 0 0Z', x, y, s, flip)) + (s < 0.8 || plain ? '' : A.path(A.tf('M4 -8C-20 -24 -12 -52 4 -74C12 -54 28 -44 20 -22C18 -14 12 -8 4 -8Z', x, y, s, flip)));
  /* lanterna di carta */
  function lantern(x, y, s) {
    const k = A.at(x, y, s), body = 'M-34 -56C-58 -30 -58 30 -34 56L34 56C58 30 58 -30 34 -56Z';
    return k.path(body) + inside(k.d(body), k.open('M-12 -60C-22 -30 -22 30 -12 60M12 -60C22 -30 22 30 12 60')) + k.path('M-26 -56L-22 -74L22 -74L26 -56Z') + k.path('M-24 56L-20 70L20 70L24 56Z') + k.path('M0 34C-14 22 -10 4 0 -12C10 4 14 22 0 34Z');
  }
  /* Cavallo di profilo, rivolto a destra: un solo contorno morbido per corpo, collo e testa (con le zampe vicine),
     zampe lontane dietro, criniera e coda a ciocche chiuse. (x, y) = terra sotto il corpo.
     o: { pose: 'leap' (slancio: zampe davanti raccolte, dietro distese), rot (gradi), horn } */
  const HORSE = {
    top: 'M62 -201C40 -196 14 -195 -6 -196C-26 -197 -50 -206 -74 -206C-94 -206 -108 -198 -116 -184C-124 -172 -130 -160 -128 -146',
    hind: 'C-126 -128 -118 -112 -116 -98C-114 -88 -118 -78 -118 -68C-116 -56 -110 -40 -108 -28C-112 -24 -112 -18 -107 -16L-110 0L-78 0L-85 -16C-88 -20 -92 -24 -94 -30C-96 -42 -100 -56 -98 -66C-94 -80 -80 -98 -66 -110',
    hindL: 'C-138 -130 -148 -112 -154 -98C-160 -86 -174 -70 -184 -56L-196 -50L-208 -30L-188 -20L-180 -38C-170 -52 -152 -72 -138 -86C-118 -98 -88 -106 -66 -110',
    belly: 'C-38 -118 -10 -106 40 -104',
    front: 'C44 -90 48 -74 50 -62C52 -52 52 -38 54 -28C50 -24 51 -18 55 -16L52 0L84 0L77 -16C75 -20 72 -24 70 -30C70 -40 70 -50 72 -58C76 -66 77 -74 76 -82C80 -100 88 -116 94 -132',
    frontL: 'C56 -96 76 -88 90 -84C92 -72 90 -58 84 -48L74 -42L80 -22L100 -28L98 -46C104 -58 108 -76 110 -90C112 -104 104 -120 94 -132',
    head: 'C100 -146 102 -158 104 -170C106 -192 112 -216 124 -236C136 -224 158 -212 176 -208C184 -204 196 -206 200 -216C204 -224 202 -232 194 -236C178 -252 158 -274 140 -288C134 -294 130 -298 124 -298C108 -296 94 -276 86 -250C80 -232 70 -212 62 -201Z',
    farHind: 'M-50 -124C-52 -108 -58 -92 -62 -84C-64 -78 -68 -74 -68 -66C-64 -54 -58 -42 -54 -30C-58 -26 -58 -20 -54 -18L-58 0L-24 0L-32 -18C-34 -22 -38 -26 -40 -32C-42 -44 -48 -56 -48 -64C-44 -78 -32 -96 -20 -108Z',
    farFront: 'M86 -132C94 -110 100 -86 104 -66C106 -54 110 -42 114 -32C111 -26 113 -20 117 -18L114 0L148 0L140 -18C137 -22 133 -27 130 -32C128 -44 126 -54 126 -62C128 -72 128 -80 126 -88C124 -104 110 -126 90 -142Z',
    farHindL: 'M-98 -134C-118 -124 -138 -112 -154 -104C-168 -98 -186 -92 -200 -90L-210 -96L-228 -82L-216 -66L-200 -76C-184 -78 -164 -84 -148 -90C-128 -98 -106 -106 -84 -110Z',
    farFrontL: 'M70 -122C92 -116 116 -114 138 -118C142 -106 146 -92 148 -80L140 -70L154 -54L170 -66L164 -82C164 -98 162 -116 158 -132C136 -140 110 -144 88 -146Z',
    tail: 'M-112 -190C-138 -204 -168 -186 -176 -146C-182 -104 -172 -60 -154 -30C-158 -66 -154 -98 -144 -122C-146 -94 -142 -70 -134 -52C-134 -90 -128 -124 -114 -152Z',
    tailL: 'M-112 -190C-148 -206 -192 -200 -230 -178L-234 -168C-210 -176 -190 -174 -178 -164C-200 -162 -218 -152 -232 -136L-236 -126C-206 -144 -174 -148 -152 -140C-138 -150 -126 -158 -116 -160Z',
    mane: 'M128 -304C106 -306 82 -274 72 -240C68 -232 64 -226 60 -220Q66 -202 80 -196Q78 -212 84 -222Q90 -212 100 -214Q98 -232 100 -244Q108 -238 118 -240Q112 -256 114 -268Q124 -266 136 -270Q136 -288 128 -304Z',
    maneL: 'M126 -288C114 -284 104 -268 96 -244C92 -232 86 -220 78 -206C56 -222 30 -224 10 -216L6 -226C22 -234 40 -238 54 -236C38 -246 20 -250 6 -246L2 -256C22 -264 44 -266 62 -260C52 -272 36 -280 22 -280L18 -290C44 -296 68 -294 86 -286C94 -298 106 -308 124 -314Z',
    ear: 'M118 -276C112 -308 118 -326 128 -332C136 -320 142 -300 142 -280Z'
  };
  function horse(x, y, s, flip, o) {
    o = o || {};
    const L = o.pose === 'leap', rot = o.rot || 0, m = (d) => tfr(d, x, y, s, rot, flip), H = HORSE;
    const dot = (px, py, r) => { const q = rp(px, py, x, y, s, rot, flip); return A.dot(q[0], q[1], r * s); };
    let t = A.path(m(L ? H.tailL : H.tail)) + A.path(m(L ? H.farHindL : H.farHind)) + A.path(m(L ? H.farFrontL : H.farFront));
    t += A.path(m(H.top + (L ? H.hindL : H.hind) + H.belly + (L ? H.frontL : H.front) + H.head));
    if (!L && s >= 1.4) t += thin(A.open(m('M55 -16L77 -16M-107 -16L-85 -16M117 -18L140 -18M-54 -18L-32 -18')), 3.2);
    t += A.path(m(L ? H.maneL : H.mane)) + A.path(m(H.ear));
    if (o.horn) t += A.path(m('M134 -282L180 -368L189 -364L158 -262Z')) + thin(A.open(m('M150 -292L158 -288M160 -316L166 -313M170 -340L174 -338')), 3);
    return t + dot(152, -262, 4.4) + dot(191, -224, 2.6) + thin(A.open(m('M197 -221Q190 -217 185 -220')), 3);
  }
  /* Cervo di profilo, rivolto a destra, con i palchi a rami chiusi da colorare */
  const DEER = {
    body: 'M48 -188C28 -182 6 -180 -14 -181C-40 -182 -62 -190 -80 -190C-98 -190 -110 -182 -116 -170C-122 -160 -126 -148 -124 -136' +
      'C-122 -120 -116 -106 -114 -94C-112 -84 -118 -74 -118 -64C-116 -52 -110 -38 -108 -26C-111 -22 -111 -17 -107 -15L-110 0L-84 0L-90 -15C-92 -19 -95 -23 -96 -28C-98 -40 -102 -52 -101 -62C-98 -76 -84 -94 -68 -106' +
      'C-44 -112 -8 -102 34 -100' +
      'C38 -86 41 -72 42 -60C44 -50 44 -38 45 -26C42 -22 42 -17 46 -15L43 0L69 0L64 -15C62 -19 60 -23 59 -28C59 -38 59 -48 60 -56C63 -64 64 -72 63 -80C66 -96 72 -110 78 -124' +
      'C84 -138 86 -152 88 -166C90 -190 94 -214 102 -232C112 -224 128 -218 144 -218C152 -216 160 -220 162 -228C164 -236 160 -242 152 -244C140 -252 126 -266 116 -276C110 -282 104 -284 98 -284C84 -280 72 -256 66 -232C62 -216 56 -200 48 -188Z',
    farHind: 'M-50 -118C-52 -104 -58 -90 -62 -82C-64 -76 -68 -72 -68 -64C-64 -52 -58 -38 -54 -26C-57 -22 -57 -17 -53 -15L-56 0L-30 0L-36 -15C-38 -19 -41 -23 -42 -28C-44 -40 -50 -52 -50 -60C-46 -74 -34 -92 -22 -104Z',
    farFront: 'M72 -124C78 -104 84 -82 88 -64C90 -52 94 -40 98 -28C95 -24 96 -18 100 -16L97 0L123 0L117 -16C115 -20 112 -24 110 -29C108 -40 106 -50 106 -58C108 -68 108 -76 106 -84C104 -98 92 -120 74 -134Z',
    tail: 'M-112 -178C-128 -184 -140 -172 -138 -152C-130 -160 -122 -162 -114 -160Z',
    ear: 'M100 -270C80 -284 66 -300 60 -320C80 -318 98 -306 112 -282Z',
    farEar: 'M106 -274C110 -298 122 -312 138 -318C138 -300 130 -286 122 -272Z',
    antler: 'M-6 0C-14 -16 -17 -34 -17 -50C-19 -68 -19 -82 -17 -96C-26 -104 -34 -114 -42 -126L-35 -132C-28 -124 -18 -118 -11 -110C-7 -124 1 -136 10 -148L17 -142C8 -132 -1 -118 -3 -104C6 -106 16 -112 24 -126L31 -120C22 -108 8 -96 -4 -88C-5 -78 -5 -68 -4 -58C8 -58 22 -64 32 -80L39 -74C28 -60 12 -48 -2 -42C0 -28 4 -14 8 0Z'
  };
  function deer(x, y, s, flip) {
    const m = (d) => tfr(d, x, y, s, 0, flip), D = DEER, dot = (px, py, r) => { const q = rp(px, py, x, y, s, 0, flip); return A.dot(q[0], q[1], r * s); };
    let t = A.path(m(tfr(D.antler, 120, -280, 0.94, 24))) + A.path(m(D.farEar));
    t += A.path(m(D.tail)) + A.path(m(D.farHind)) + A.path(m(D.farFront)) + A.path(m(D.body));
    t += A.path(m(tfr(D.antler, 102, -282, 1.06, -10))) + A.path(m(D.ear));
    return t + dot(123, -256, 4) + dot(159, -231, 3.4) + thin(A.open(m('M158 -222Q150 -220 144 -222')), 3);
  }
  /* farfalla grande e ornata, vista dall'alto */
  function bigButterfly(x, y, s, rot) {
    const m = (d) => tfr(d, x, y, s, rot || 0), c = (px, py, r) => { const q = rp(px, py, x, y, s, rot || 0); return A.circle(q[0], q[1], r * s); };
    let t = '';
    for (const f of [1, -1]) {
      const up = `M0 -14C${f * 30} -120 ${f * 150} -170 ${f * 196} -110C${f * 220} -60 ${f * 150} -6 0 4Z`, lo = `M0 2C${f * 90} 6 ${f * 160} 50 ${f * 140} 110C${f * 120} 160 ${f * 40} 120 0 26Z`;
      t += A.path(m(up)) + inside(m(up), A.path(m(`M0 -8C${f * 30} -84 ${f * 120} -126 ${f * 156} -92C${f * 172} -60 ${f * 120} -22 0 -4Z`)) + A.open(m(`M${f * 60} -100L${f * 84} -180M${f * 110} -110L${f * 150} -180M${f * 150} -76L${f * 220} -110M${f * 140} -44L${f * 220} -30M${f * 30} -70L${f * 20} -150`)));
      t += A.path(m(lo)) + inside(m(lo), A.path(m(`M0 8C${f * 60} 14 ${f * 116} 46 ${f * 106} 88C${f * 96} 116 ${f * 40} 90 0 22Z`)) + A.open(m(`M${f * 96} 40L${f * 170} 30M${f * 108} 76L${f * 170} 110M${f * 76} 100L${f * 90} 160M${f * 40} 76L${f * 20} 150`)));
      t += c(f * 100, -72, 17) + c(f * 64, 52, 14) + c(f * 50, -42, 11);
    }
    return t + A.path(m('M0 -50C24 -44 28 44 0 80C-28 44 -24 -44 0 -50Z')) + c(0, -58, 17) + A.open(m('M-6 -66Q-20 -100 -42 -112M6 -66Q20 -100 42 -112'));
  }
  /* mongolfiera: (x, y) = centro del pallone. gores = spicchi, bands = fasce */
  function balloon(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s), env = 'M0 -130C80 -130 130 -76 130 -8C130 56 80 100 44 150L-44 150C-80 100 -130 56 -130 -8C-130 -76 -80 -130 0 -130Z';
    let l = '';
    for (const g of o.gores || [-0.66, -0.26, 0.26, 0.66]) l += k.open(`M0 -134C${n(g * 190)} -110 ${n(g * 210)} 30 ${n(g * 56)} 154`);
    for (const b of o.bands || []) l += k.open(`M-140 ${b}Q0 ${b + 30} 140 ${b}`);
    let t = k.path(env) + inside(k.d(env), l) + k.ellipse(0, -116, 40, 17);
    t += k.path('M-46 150L46 150L40 172L-40 172Z') + k.open('M-34 172L-26 214M34 172L26 214M0 172L0 214') + k.path('M-34 214L34 214L28 262L-28 262Z') + thin(k.open('M-32 236L32 236'));
    return t;
  }
  /* casa-fungo */
  function mushHouse(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s), cap = 'M-150 -150C-150 -290 150 -290 150 -150Q0 -112 -150 -150Z';
    let t = '';
    if (o.chimney !== false) t += k.path('M60 -232L60 -290L92 -290L92 -214Z') + k.path(puffD(86, -322, 22, 16, 7, 3)) + k.path(puffD(110, -366, 28, 20, 7, 5));
    t += k.path('M-70 -146C-84 -80 -88 -30 -96 2Q0 14 96 2C88 -30 84 -80 70 -146Z');
    t += k.path(archD(0, 4, 54, 96)) + k.dot(14, -40, 4) + k.circle(-54, -70, 17) + k.circle(54, -70, 17);
    t += k.path(cap) + k.circle(-78, -196, 24) + k.circle(-4, -226, 28) + k.circle(74, -192, 22) + k.circle(-30, -168, 15) + k.circle(30, -172, 14);
    return t;
  }
  /* cristallo: prisma a punta */
  function crystal(x, y, w, h, lean) {
    lean = lean || 0;
    const tx = x + lean, hw = w / 2;
    return A.path(`M${P(x - hw, y)}L${P(tx - hw, y - h * 0.72)}L${P(tx, y - h)}L${P(tx + hw, y - h * 0.72)}L${P(x + hw, y)}Z`) + A.open(`M${P(x - hw * 0.1, y)}L${P(tx - hw * 0.1, y - h * 0.68)}L${P(tx, y - h)}M${P(tx - hw, y - h * 0.72)}L${P(tx - hw * 0.1, y - h * 0.68)}L${P(tx + hw, y - h * 0.72)}`);
  }
  /* fila di libri su uno scaffale: da x0 a x1, appoggiati a y */
  function books(seed, x0, x1, y, hMax) {
    const r = A.rng(seed);
    let t = '', x = x0;
    while (x < x1 - 26) {
      const w = Math.min(x1 - x, r.int(26, 46)), h = hMax * r.range(0.72, 1);
      if (r.chance(0.12) && x1 - x > 110) { t += A.path(`M${P(x, y)}L${P(x + 30, y - h * 0.94)}L${P(x + 30 + w * 0.9, y - h * 0.94 + w * 0.3)}L${P(x + w * 0.9, y)}Z`); x += w + 44; continue; }
      t += A.rect(x, y - h, w, h) + thin(A.open(`M${P(x + 7, y - h * 0.8)}L${P(x + w - 7, y - h * 0.8)}M${P(x + 7, y - h * 0.2)}L${P(x + w - 7, y - h * 0.2)}`), 3.2);
      x += w;
    }
    return t;
  }
  /* ruota con gli "occhi" sul cerchione (visione di Ezechiele). o: { rim (raggio interno, 0.74), eye (lunghezza dell'occhio, 0.22), wide (larghezza, 0.12) } */
  function eyeWheel(cx, cy, R, k, rot, o) {
    o = o || {};
    const rim = o.rim || 0.74, mid = (1 + rim) / 2, el = R * (o.eye || 0.22), ew = R * (o.wide || 0.12);
    let t = A.circle(cx, cy, R) + A.circle(cx, cy, R * rim), sp = '';
    for (let i = 0; i < k; i++) {
      const a = (rot || 0) + (i / k) * TAU, ex = cx + Math.cos(a) * R * mid, ey = cy + Math.sin(a) * R * mid, deg = (a * 180) / PI + 90, d = (deg * PI) / 180;
      t += leaf(ex - Math.cos(d) * el / 2, ey - Math.sin(d) * el / 2, el, deg, ew) + A.dot(ex, ey, Math.max(3.6, R * 0.022));
      const b = a + PI / k;
      sp += A.open(`M${P(cx + Math.cos(b) * R * 0.24, cy + Math.sin(b) * R * 0.24)}L${P(cx + Math.cos(b) * R * rim, cy + Math.sin(b) * R * rim)}`);
    }
    return t + sp + A.circle(cx, cy, R * 0.24) + A.circle(cx, cy, R * 0.11);
  }
  /* pesce volante */
  function flyfish(x, y, s, rot, flip) {
    const m = (d) => tfr(d, x, y, s, rot || 0, flip);
    return A.path(m('M-20 -10C-10 -70 40 -110 96 -112C80 -70 50 -30 14 -8Z')) + A.path(m('M-30 6C-50 30 -52 60 -36 84C-22 60 -8 34 4 12Z')) + A.path(m('M-74 0L-124 -34L-108 0L-124 34Z')) + A.path(m('M-80 0C-50 -36 30 -40 86 -6C94 0 94 6 86 10C30 38 -50 34 -80 0Z')) + thin(A.open(m('M30 -24Q20 0 30 22M-8 -90L30 -56M24 -100L50 -66')), 3.2) + A.dot(rp(62, -6, x, y, s, rot || 0, flip)[0], rp(62, -6, x, y, s, rot || 0, flip)[1], 4 * s);
  }
  /* scalinata in prospettiva: dal basso (cx, y0, larghezza w0) in alto fino a (cx1, y1, larghezza w1) */
  function stairs(cx0, y0, w0, cx1, y1, w1, k) {
    let t = '';
    for (let i = 0; i < k; i++) {
      const f0 = i / k, f1 = (i + 1) / k, e = (f) => 1 - Math.pow(1 - f, 1.7);
      const ya = lerp(y0, y1, e(f0)), yb = lerp(y0, y1, e(f1)), xa = lerp(cx0, cx1, e(f0)), xb = lerp(cx0, cx1, e(f1)), wa = lerp(w0, w1, e(f0)), wb = lerp(w0, w1, e(f1));
      t = A.path(`M${P(xa - wa / 2, ya)}L${P(xa + wa / 2, ya)}L${P(xb + wb / 2, yb)}L${P(xb - wb / 2, yb)}Z`) + t;
    }
    return t;
  }
  /* Figura con la veste lunga, fatta di poche forme grandi (angeli, profeti). (x, y) = orlo della veste, alta circa 300·s.
     o: { wings, halo, beard, hair: 'long' | 'cloth' | 'short', arms: 'pray' | 'open' | 'up' | 'trumpet' | 'none', flip } */
  function robed(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip), arms = o.arms || 'pray';
    let t = '';
    if (o.wings) for (const g of [-1, 1]) {
      const w = `M${g * 16} -216C${g * 40} -284 ${g * 92} -332 ${g * 152} -344C${g * 170} -292 ${g * 164} -222 ${g * 134} -160C${g * 122} -130 ${g * 102} -110 ${g * 82} -104C${g * 58} -100 ${g * 38} -122 ${g * 24} -152Z`;
      t += k.path(w) + inside(k.d(w), k.open(`M${g * 14} -200C${g * 58} -250 ${g * 104} -280 ${g * 176} -292M${g * 16} -176C${g * 60} -210 ${g * 104} -226 ${g * 176} -216`));
    }
    if (o.halo) t += k.circle(0, -264, 64);
    if (o.hair === 'long') t += k.path('M-42 -264C-46 -320 46 -320 42 -264C46 -238 46 -218 40 -200L-40 -200C-46 -218 -46 -238 -42 -264Z');
    else if (o.hair === 'cloth') t += k.path('M-44 -266C-48 -322 48 -322 44 -266C50 -238 52 -212 46 -190L-46 -190C-52 -212 -50 -238 -44 -266Z');
    const robe = 'M-34 -216C-44 -150 -66 -70 -86 -6Q0 16 86 -6C66 -70 44 -150 34 -216Q0 -228 -34 -216Z';
    t += k.path(robe) + inside(k.d(robe), k.open('M-96 -46Q0 -26 96 -46'));
    const sleeve = (g, kind) => {
      if (kind === 'pray') return k.path(`M${g * 33} -212C${g * 58} -198 ${g * 66} -168 ${g * 54} -150C${g * 38} -144 ${g * 18} -150 ${g * 3} -162L${g * 3} -186C${g * 14} -194 ${g * 24} -204 ${g * 33} -212Z`);
      if (kind === 'open') return k.circle(g * 100, -148, 13) + k.path(`M${g * 31} -212C${g * 56} -206 ${g * 84} -188 ${g * 106} -162L${g * 88} -142C${g * 72} -162 ${g * 54} -176 ${g * 36} -182Z`);
      if (kind === 'up') return k.circle(g * 92, -292, 13) + k.path(`M${g * 34} -212C${g * 58} -222 ${g * 82} -246 ${g * 100} -278L${g * 78} -292C${g * 66} -266 ${g * 50} -244 ${g * 30} -230Z`);
      return '';
    };
    if (arms === 'trumpet') t += sleeve(-1, 'open') + k.path('M33 -214C54 -224 72 -238 90 -258L74 -278C60 -260 44 -248 27 -236Z');
    else if (arms !== 'none') t += sleeve(-1, arms) + sleeve(1, arms);
    if (arms === 'pray') t += k.path('M-12 -180C-14 -202 -5 -214 0 -224C5 -214 14 -202 12 -180Z');
    t += k.circle(0, -264, 26);
    if (o.hair === 'short') t += k.path('M-26 -266C-26 -299 26 -299 26 -266C13 -281 -13 -281 -26 -266Z');
    if (o.beard) t += k.path('M-24 -256C-27 -228 -12 -210 0 -208C12 -210 27 -228 24 -256C14 -246 -14 -246 -24 -256Z');
    t += k.dot(-9, -263, 2.8) + k.dot(9, -263, 2.8) + (o.beard ? '' : thin(k.open('M-7 -251Q0 -245 7 -251'), 3));
    if (arms === 'trumpet') t += k.path('M16 -250L128 -324L120 -350L164 -334L146 -300L26 -234Z');
    return t;
  }
  /* candelabro con la fiamma: (x, y) = centro della base */
  function lampstand(x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-46 0L-36 -26L36 -26L46 0Z') + k.path('M-28 -26L-20 -48L20 -48L28 -26Z') + k.path('M-10 -48L-10 -200L10 -200L10 -48Z') + k.circle(0, -96, 19) + k.circle(0, -150, 17) + k.path('M-42 -222Q0 -176 42 -222L36 -242L-36 -242Z') + flame(x, y - 240 * s, 0.62 * s);
  }
  /* pala di mulino a vento: dal mozzo (cx, cy) nella direzione deg */
  function sail(cx, cy, L, w, deg) {
    const m = (d) => tfr(d, cx, cy, 1, deg), a = L * 0.24, cells = 5, step = (L - a) / cells;
    let g = '';
    for (let i = 1; i < cells; i++) g += A.open(m(`M${n(a + i * step)} 0L${n(a + i * step)} ${w}`));
    return A.open(m(`M0 0L${L} 0`), 'stroke-width="8"') + A.path(m(`M${n(a)} 0L${L} 0L${L} ${w}L${n(a)} ${w}Z`)) + g + A.open(m(`M${n(a)} ${w / 2}L${L} ${w / 2}`));
  }
  /* scudo con la croce che arriva fino al bordo: (x, y) = centro */
  function shield(x, y, s) {
    const inner = A.tf('M-56 -80L56 -80C56 -4 32 56 0 84C-32 56 -56 -4 -56 -80Z', x, y, s, false);
    return A.path(A.tf('M-74 -96L74 -96C74 0 42 74 0 106C-42 74 -74 0 -74 -96Z', x, y, s, false)) + A.path(inner) + inside(inner, A.cross(x, y - 110 * s, 220 * s, 260 * s, 220 * s, 26 * s));
  }
  /* nappa */
  const tassel = (x, y, s) => A.circle(x, y, 13 * s) + A.path(A.tf('M-12 10L-22 70Q0 80 22 70L12 10Z', x, y, s, false)) + thin(A.open(A.tf('M-7 30L-9 70M7 30L9 70', x, y, s, false)));
  /* sandalo visto dall'alto */
  const sandal = (x, y, s, rot) => A.path(tfr('M-84 0C-88 -28 -50 -36 -10 -32C42 -32 88 -28 88 0C88 28 42 32 -10 32C-50 36 -88 28 -84 0Z', x, y, s, rot || 0)) + A.path(tfr('M40 0L-34 -30L-44 -18L8 0L-44 18L-34 30Z', x, y, s, rot || 0));
  /* fila di gemme semplici (tonde, a rombo, a esagono) fra x0 e x1 */
  function gemRow(x0, x1, y, r, phase) {
    let t = '', i = phase || 0;
    for (let x = x0 + r; x <= x1 - r + 0.5; x += r * 2.7, i++) {
      if (i % 3 === 0) t += A.circle(x, y, r);
      else if (i % 3 === 1) t += A.path(`M${P(x, y - r * 1.1)}L${P(x + r * 0.9, y)}L${P(x, y + r * 1.1)}L${P(x - r * 0.9, y)}Z`);
      else t += A.path(`M${P(x - r, y)}L${P(x - r * 0.5, y - r * 0.9)}L${P(x + r * 0.5, y - r * 0.9)}L${P(x + r, y)}L${P(x + r * 0.5, y + r * 0.9)}L${P(x - r * 0.5, y + r * 0.9)}Z`);
    }
    return t;
  }
  /* isola che galleggia: (x, y) = centro del prato, w = larghezza, h = profondità della roccia */
  function floatIsle(x, y, w, h, seed) {
    const r = A.rng(seed || 3), hw = w / 2, d = `M${P(x - hw, y)}C${P(x - hw * 0.8, y + h * 0.3)} ${P(x - hw * 0.5, y + h * 0.5)} ${P(x - hw * 0.3, y + h * 0.8)}C${P(x - hw * 0.2, y + h * 0.94)} ${P(x - hw * 0.08, y + h)} ${P(x, y + h)}C${P(x + hw * 0.1, y + h)} ${P(x + hw * 0.2, y + h * 0.9)} ${P(x + hw * 0.34, y + h * 0.7)}C${P(x + hw * 0.56, y + h * 0.46)} ${P(x + hw * 0.84, y + h * 0.3)} ${P(x + hw, y)}Z`;
    return A.path(d) + inside(d, A.open(`M${P(x - hw * 0.5, y)}C${P(x - hw * 0.4, y + h * 0.3)} ${P(x - hw * 0.2, y + h * 0.5)} ${P(x - hw * 0.1 + r.range(-6, 6), y + h)}M${P(x + hw * 0.4, y)}C${P(x + hw * 0.34, y + h * 0.3)} ${P(x + hw * 0.2, y + h * 0.5)} ${P(x + hw * 0.12, y + h)}`)) + A.path(`M${P(x - hw - 8, y)}Q${P(x, y - h * 0.16 - 14)} ${P(x + hw + 8, y)}Q${P(x, y + 26)} ${P(x - hw - 8, y)}Z`);
  }
  /* chiocciola */
  function snail(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.open('M96 -66L104 -100M112 -62L126 -92') + k.dot(104, -102, 5) + k.dot(126, -94, 5) + k.path('M-96 0C-100 -18 -76 -28 -44 -24L56 -24C76 -24 88 -38 92 -66L116 -62C118 -26 104 2 70 4Z') + k.circle(-14, -58, 52) + thin(k.open('M-14 -58C2 -58 6 -40 -8 -34C-26 -30 -40 -44 -36 -62C-32 -84 -6 -92 12 -78C28 -64 28 -40 16 -26'), 3.6);
  }
  /* coccinella */
  const ladybird = (x, y, s, rot) => A.path(tfr('M-40 0C-40 -34 40 -34 40 0C40 30 -40 30 -40 0Z', x, y, s, rot || 0)) + A.path(tfr('M40 -16C58 -16 64 16 40 16Z', x, y, s, rot || 0), 'fill="#111"') + A.open(tfr('M-40 0L40 0', x, y, s, rot || 0)) + [[-14, -14], [12, -14], [-14, 13], [12, 13]].map((q) => { const c = rp(q[0], q[1], x, y, s, rot || 0); return A.dot(c[0], c[1], 6 * s); }).join('');
  /* piuma del pavone: petalo con l'occhio, dal raggio r0 al raggio r1 nella direzione a (radianti) */
  function plume(cx, cy, a, r0, r1, w) {
    const L = r1 - r0, p = (k, f) => P(cx + Math.cos(a + w * f) * (r0 + L * k), cy + Math.sin(a + w * f) * (r0 + L * k));
    const ex = cx + Math.cos(a) * (r0 + L * 0.66), ey = cy + Math.sin(a) * (r0 + L * 0.66), er = Math.min(L * 0.12, (r0 + L * 0.66) * w * 0.6);
    return A.path(`M${p(0, -0.5)}C${p(0.2, -0.8)} ${p(0.4, -0.9)} ${p(0.62, -0.9)}C${p(0.86, -0.9)} ${p(0.98, -0.4)} ${p(1, 0)}C${p(0.98, 0.4)} ${p(0.86, 0.9)} ${p(0.62, 0.9)}C${p(0.4, 0.9)} ${p(0.2, 0.8)} ${p(0, 0.5)}Z`) + A.circle(ex, ey, er) + A.circle(ex, ey, er * 0.5);
  }
  /* libro aperto che vola */
  const flyBook = (x, y, s, rot) => A.path(tfr('M0 0C-30 -34 -76 -34 -100 -12L-100 14C-76 -6 -30 -6 0 24C30 -6 76 -6 100 14L100 -12C76 -34 30 -34 0 0Z', x, y, s, rot || 0)) + A.open(tfr('M0 0L0 24', x, y, s, rot || 0));
  /* casa a cupola di conchiglia (città sott'acqua): (x, y) = centro della base */
  function shellDome(x, y, w, h) {
    const d = `M${P(x - w / 2, y)}C${P(x - w / 2, y - h * 1.3)} ${P(x + w / 2, y - h * 1.3)} ${P(x + w / 2, y)}Z`;
    return A.path(d) + inside(d, A.open(`M${P(x, y - h)}C${P(x - w * 0.2, y - h * 0.7)} ${P(x - w * 0.3, y - h * 0.3)} ${P(x - w * 0.3, y)}M${P(x, y - h)}C${P(x + w * 0.2, y - h * 0.7)} ${P(x + w * 0.3, y - h * 0.3)} ${P(x + w * 0.3, y)}`)) + A.path(archD(x, y, w * 0.2, h * 0.42)) + A.circle(x, y - h * 0.62, Math.max(13, w * 0.07)) + A.circle(x, y - h - 4, Math.max(12, w * 0.06));
  }
  /* trono: (cx, y) = centro della base, w = larghezza dello schienale, h = altezza; motif = 'star' | 'bloom' */
  function throne(cx, y, w, h, motif) {
    const hw = w / 2, sy = y - h * 0.36;
    let t = A.path(archD(cx, sy + 30, w, h * 0.64 + 30)) + A.path(archD(cx, sy + 30, w - 52, h * 0.64 + 2));
    t += motif === 'bloom' ? bloom(cx, sy - h * 0.34, w * 0.19, 6) : A.star(cx, sy - h * 0.34, w * 0.2, w * 0.085, 8, 0);
    t += A.circle(cx, y - h - 16, 22) + A.circle(cx - hw, sy + 30 - (h * 0.64 + 30) + hw, 19) + A.circle(cx + hw, sy + 30 - (h * 0.64 + 30) + hw, 19);
    for (const g of [-1, 1]) t += A.rect(cx + g * (hw + 12) - 24, sy - 52, 48, y - 34 - (sy - 52)) + A.circle(cx + g * (hw + 12), sy - 56, 26);
    t += A.rect(cx - hw + 12, sy + 26, w - 24, y - 34 - (sy + 26)) + A.path(`M${P(cx, sy + 44)}L${P(cx + 34, (sy + y) / 2)}L${P(cx, y - 52)}L${P(cx - 34, (sy + y) / 2)}Z`);
    t += A.path(`M${P(cx - hw + 10, sy)}Q${P(cx, sy - 26)} ${P(cx + hw - 10, sy)}L${P(cx + hw - 10, sy + 32)}Q${P(cx, sy + 8)} ${P(cx - hw + 10, sy + 32)}Z`);
    return t + A.rect(cx - hw - 50, y - 34, w + 100, 34);
  }
  /* corona semplice, per le cose piccole: (x, y) = centro della base */
  const crownS = (x, y, s) => A.path(A.tf('M-70 -34L-80 -104L-44 -66L-22 -116L0 -70L22 -116L44 -66L80 -104L70 -34Z', x, y, s, false)) + A.path(A.tf('M-74 -38Q0 -52 74 -38L72 2Q0 -12 -72 2Z', x, y, s, false)) + A.circle(x, y - 20 * s, 12 * s);
  /* elmo con il pennacchio: (x, y) = centro della base */
  function helmet(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    let t = k.path('M-6 -196C-40 -250 -96 -262 -138 -236C-108 -236 -84 -222 -70 -200Z') + k.path('M4 -198C-10 -262 -52 -300 -104 -300C-76 -282 -58 -254 -52 -216Z') + k.path('M10 -196C14 -250 -4 -296 -40 -322C-28 -286 -30 -246 -40 -210Z');
    t += k.path('M-66 -110C-66 -220 66 -220 66 -110Z') + k.path('M-72 -112L72 -112L72 -84L-72 -84Z');
    t += k.path('M-66 -84L66 -84L84 -40L62 0L-62 0Z') + k.path('M-40 -60L52 -60L56 -48L-40 -48Z', 'fill="#111"') + k.path('M-40 -34L46 -34L40 -22L-40 -22Z', 'fill="#111"');
    return t + k.path('M-60 0L60 0L72 44L-72 44Z');
  }
  /* spada con la punta in giù: (x, y) = centro dell'elsa, len = lunghezza della lama */
  function sword(x, y, s, len) {
    const k = A.at(x, y, s);
    return k.path(`M-17 14L-17 ${len - 44}L0 ${len}L17 ${len - 44}L17 14Z`) + thin(k.open(`M0 30L0 ${len - 60}`), 3.2) + k.path('M-14 -12L14 -12L12 -84L-12 -84Z') + thin(k.open('M-13 -30L13 -36M-13 -50L13 -56M-12 -70L12 -76'), 3.2) +
      k.path('M-84 -12C-84 -22 -72 -24 -66 -14L66 -14C72 -24 84 -22 84 -12L84 14C84 24 72 26 66 16L-66 16C-72 26 -84 24 -84 14Z') + k.circle(0, -106, 24) + k.circle(0, -106, 11);
  }

  /* ================= Le cinquanta pagine ================= */
  ADC.addDrawings('fantasy', [
    { id: 'fantasy-luna-scala', title: 'La scala fino alla luna', level: 1, text: 'Una scala appoggiata alla luna, per salire a guardare le stelle da vicino.',
      make() {
        let t = A.circle(610, 430, 344);
        for (const [x, y, r, k] of [[110, 130, 30, 0], [290, 80, 24, 0], [900, 90, 26, 0], [70, 420, 24, 0], [940, 760, 24, 0], [180, 300, 28, 1], [460, 60, 26, 1], [950, 300, 26, 1]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        t += moon(610, 430, 252, 12) + A.open('M756 204L756 262') + lantern(756, 330, 0.95) + A.open('M616 388L616 470') + star(616, 500, 30);
        t += ladder(250, 940, 690, 664, 62, 6);
        t += cloud(880, 1010, 380, 130, 8, 5) + cloud(200, 1014, 470, 170, 3, 6) + cloud(600, 1030, 520, 130, 5, 7);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-ponte-arcobaleno', title: 'Il ponte di arcobaleno', level: 1, ref: 'Genesi 9,13', text: 'Un arcobaleno fa da ponte tra due colline: da una parte l’albero, dall’altra il castello.',
      make() {
        let t = halos(500, 150, [104, 60]) + birds([[250, 200, 1], [330, 240, 0.8], [720, 190, 0.9, true]]) + cloud(150, 330, 250, 70, 3) + cloud(850, 300, 250, 70, 6);
        t += rainbow(500, 660, 340, 232, 4);
        t += cloud(500, 760, 420, 110, 4, 6) + cloud(300, 860, 380, 100, 7, 5) + cloud(700, 870, 380, 100, 2, 5);
        const l = ridge([[-20, 640], [100, 610], [220, 650], [290, 760], [330, 1044]]), r = ridge([[670, 1044], [710, 760], [780, 650], [900, 610], [1020, 640]]);
        t += l.s + r.s + tree(120, 650, 1.05, { seed: 4 });
        t += ctower(830, 650, 60, 150, { win: [0.6], flag: 46, fl: 50 }) + ctower(950, 650, 60, 180, { win: [0.66], flag: 46, fl: 50, dir: -1 }) + wall(858, 922, 590, 650, { tw: 16, th: 14 }) + A.path(archD(890, 650, 34, 50), 'fill="#111"');
        t += flower(220, 800, 70, 26, { kind: 'tulip', bend: 8 }) + tuft(900, 780, 1.1, true);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-faro-nuvole', title: 'Il faro tra le nuvole', level: 1, ref: 'Matteo 5,14', text: 'Una luce posta in alto non può restare nascosta: illumina anche le nuvole.',
      make() {
        let t = A.path('M500 286L-20 110L-20 330Z') + A.path('M500 286L1020 110L1020 330Z');
        for (const [x, y, r, k] of [[120, 420, 26, 0], [300, 60, 24, 0], [700, 60, 24, 0], [880, 430, 26, 0], [180, 600, 24, 1], [840, 620, 26, 1], [500, 80, 26, 1]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        t += moon(150, 170, 70, -20);
        const tw = 'M440 720L462 340L538 340L560 720Z';
        t += A.path(tw) + inside(tw, A.open('M420 440L580 440M420 540L580 540M420 630L580 630'));
        t += A.rect(440, 314, 120, 26) + A.rect(458, 240, 84, 74) + A.open('M486 240L486 314M514 240L514 314') + A.path('M446 240L500 180L554 240Z') + A.dot(500, 172, 8) + A.path(archD(500, 720, 44, 70));
        t += A.path('M300 740C340 690 440 700 500 704C560 700 660 690 700 740C660 800 600 840 560 900C540 940 520 960 500 960C480 960 460 940 440 900C400 840 340 800 300 740Z');
        t += thin(A.open('M380 760C420 800 440 850 470 900M620 760C580 800 560 850 530 900M500 780L500 900'), 3.4) + tuft(360, 730, 0.9) + tuft(640, 730, 0.9, true);
        t += cloud(140, 860, 330, 100, 3, 5) + cloud(860, 880, 330, 100, 6, 5) + cloud(500, 1020, 560, 130, 4, 7) + cloud(120, 1030, 360, 110, 8, 5) + cloud(900, 1034, 340, 100, 2, 5);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-stelle-cadenti', title: 'Le stelle cadenti sul lago', level: 1, ref: 'Salmo 147,4', text: 'Egli conta il numero delle stelle e chiama ciascuna per nome.',
      make() {
        let t = '';
        const shoot = (x, y, R, L) => A.path(`M${x} ${y - R * 0.5}C${x - L * 0.4} ${y - L * 0.36} ${x - L * 0.8} ${y - L * 0.7} ${x - L * 1.1} ${y - L * 0.86}C${x - L * 0.76} ${y - L * 0.5} ${x - L * 0.4} ${y - L * 0.14} ${x - R * 0.5} ${y + R * 0.2}Z`) + star(x, y, R, 0.3);
        t += shoot(420, 300, 44, 300) + shoot(800, 250, 36, 240);
        t += A.circle(170, 170, 96) + moon(170, 170, 62, -20);
        for (const [x, y, r] of [[560, 100, 24], [900, 440, 22], [80, 400, 22]]) t += spark(x, y, r, 0.22);
        const m = ridge([[-20, 600], [130, 480], [280, 580], [450, 440], [620, 570], [800, 470], [1020, 590]], { sharp: true });
        t += m.s + sea(620);
        t += A.ellipse(170, 720, 110, 17) + ripples(4, 8, 300, 980, 650, 800);
        t += boat(600, 760, 0.7, false, { sail: false }) + A.open('M600 750L600 690') + lantern(600, 664, 0.5);
        const s1 = ridge([[-20, 840], [200, 820], [380, 880], [470, 1044]]), s2 = ridge([[640, 1044], [740, 900], [880, 850], [1020, 840]]);
        t += s1.s + s2.s + pine(120, 960, 1.3, { tiers: 2 }) + pine(900, 980, 1.4, { tiers: 2 }) + rock(320, 990, 130, 60, 3);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-unicorno', title: 'L’unicorno nel prato', level: 1, text: 'Un cavallo bianco e gentile, con un corno come una stella, passeggia tra i fiori.',
      make() {
        let t = halos(170, 170, [112, 66]) + cloud(700, 170, 320, 90, 3) + cloud(420, 280, 220, 62, 6) + star(900, 320, 26);
        const far = ridge([[-20, 590], [250, 548], [520, 586], [800, 544], [1020, 578]]);
        t += far.s + tree(110, 630, 0.9, { seed: 4 });
        const near = ridge([[-20, 820], [320, 790], [680, 826], [1020, 796]]);
        t += near.s + horse(490, 962, 1.72, false, { horn: true });
        t += flower(90, 1016, 150, 40, { kind: 'tulip', bend: -10 }) + flower(905, 1016, 150, 40, { kind: 'tulip', bend: 10 }) + flower(968, 1020, 90, 30, { kind: 'bell', bend: 8 }) + tuft(250, 1012, 1.2);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-porta-cielo', title: 'La porta aperta nel cielo', level: 1, ref: 'Apocalisse 4,1', text: 'Guardai, ed ecco: una porta era aperta nel cielo.',
      make() {
        let t = A.rays(500, 330, 10, 18) + A.circle(500, 330, 250);
        t += A.path(archD(500, 560, 300, 470)) + A.path(archD(500, 560, 220, 400));
        t += A.path('M390 560L390 250L300 290L300 600Z') + A.path('M610 560L610 250L700 290L700 600Z') + A.dot(322, 450, 7) + A.dot(678, 450, 7);
        t += stairs(500, 960, 620, 500, 560, 240, 5);
        t += cloud(170, 640, 340, 110, 3, 5) + cloud(830, 640, 340, 110, 6, 5) + cloud(110, 860, 360, 120, 8, 5) + cloud(890, 860, 360, 120, 2, 5) + cloud(500, 1034, 700, 130, 5, 8);
        for (const [x, y, r] of [[120, 130, 26], [880, 160, 26], [860, 380, 24]]) t += star(x, y, r);
        t += A.dove(200, 300, 0.56, false, false);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-pesci-volanti', title: 'I pesci volanti', level: 1, ref: 'Genesi 1,21', text: 'Dio creò tutti gli esseri che guizzano nelle acque: alcuni saltano così in alto da sembrare uccelli.',
      make() {
        let t = A.circle(760, 250, 190) + fullMoon(760, 250, 130);
        for (const [x, y, r, k] of [[110, 110, 26, 0], [330, 70, 24, 1], [520, 190, 24, 0], [80, 330, 24, 1], [950, 520, 22, 0]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        t += A.waves(640, 26, 240, 1030, 40);
        t += flyfish(250, 430, 1.5, -28) + flyfish(560, 520, 1.25, -8) + flyfish(820, 640, 1.1, 22);
        for (const [x, y] of [[150, 600], [200, 560], [100, 540], [700, 700], [930, 760]]) t += A.path(`M${x} ${y - 26}C${x + 18} ${y - 4} ${x + 16} ${y + 16} ${x} ${y + 18}C${x - 16} ${y + 16} ${x - 18} ${y - 4} ${x} ${y - 26}Z`);
        t += A.waves(760, 30, 280, 1030, 150) + A.waves(880, 30, 300, 1030, 20) + A.waves(980, 26, 260, 1030, 180);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-agnello-monte', title: 'L’Agnello sul monte', level: 1, ref: 'Apocalisse 14,1', text: 'Guardai, ed ecco l’Agnello ritto sul monte Sion.',
      make() {
        let t = A.rays(500, 400, 10, 18) + A.circle(500, 400, 270) + A.circle(500, 400, 190);
        t += A.band('M610 560L610 150', 12) + A.path('M624 160L800 176L770 230L800 290L624 290Z') + A.cross(712, 190, 60, 80, 60, 15);
        t += A.sheep(470, 640, 2.2, false);
        const m = ridge([[-20, 900], [200, 760], [340, 660], [640, 650], [800, 760], [1020, 900]]);
        t += m.s + cloud(140, 900, 380, 130, 3, 5) + cloud(860, 900, 380, 130, 6, 5) + cloud(500, 1030, 620, 140, 5, 7);
        t += tuft(380, 730, 1) + tuft(650, 726, 1, true);
        return A.svg(t, { sw: 5.5 });
      } },
    { id: 'fantasy-mare-aperto', title: 'Il mare che si apre', level: 2, ref: 'Esodo 14,21-22', text: 'Le acque si divisero e il popolo passò all’asciutto, con un muro d’acqua a destra e a sinistra.',
      make() {
        let t = A.circle(500, 240, 170) + A.circle(500, 240, 110);
        t += A.path(puffD(500, 400, 64, 40, 9, 3)) + A.path(puffD(500, 330, 78, 50, 9, 5)) + A.path(puffD(500, 244, 96, 62, 10, 7));
        for (const [x, y, r, k] of [[110, 100, 24, 0], [890, 100, 24, 0], [290, 70, 22, 1], [710, 70, 22, 1]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        const far = ridge([[300, 480], [420, 452], [500, 460], [600, 448], [700, 480]]);
        t += far.s + A.path('M440 470L560 470L800 1040L200 1040Z');
        const fig = (x, y, s) => (s < 1.1
          ? A.path(`M${n(x - 16 * s)} ${n(y)}L${n(x - 11 * s)} ${n(y - 50 * s)}Q${n(x - 11 * s)} ${n(y - 58 * s)} ${n(x - 6 * s)} ${n(y - 60 * s)}A${n(11 * s)} ${n(11 * s)} 0 1 1 ${n(x + 6 * s)} ${n(y - 60 * s)}Q${n(x + 11 * s)} ${n(y - 58 * s)} ${n(x + 11 * s)} ${n(y - 50 * s)}L${n(x + 16 * s)} ${n(y)}Z`)
          : A.path(`M${n(x - 17 * s)} ${n(y)}L${n(x - 12 * s)} ${n(y - 52 * s)}Q${n(x)} ${n(y - 62 * s)} ${n(x + 12 * s)} ${n(y - 52 * s)}L${n(x + 17 * s)} ${n(y)}Z`) + A.circle(x, y - 66 * s, 12 * s));
        for (const [x, y, s] of [[476, 516, 0.7], [524, 524, 0.8], [448, 560, 1], [548, 580, 1.2], [462, 644, 1.5], [560, 706, 1.9]]) t += fig(x, y, s);
        t += A.open('M606 716L606 560', 'stroke-width="7"');
        const wl = 'M-20 150C130 110 300 150 350 250C380 320 340 380 300 396C330 470 380 560 400 700L330 1040L-20 1040Z', wr = A.tf(wl, 1000, 0, 1, true);
        const wav = 'M-20 300C100 270 200 300 280 330M-20 460C120 430 240 470 330 520M-20 640C120 610 260 650 370 720M-20 820C120 790 240 820 350 880';
        t += A.path(wl) + inside(wl, A.open(wav)) + A.path(wr) + inside(wr, A.open(A.tf(wav, 1000, 0, 1, true)));
        t += A.fish(140, 400, 1.2, false) + A.fish(170, 740, 1.3, true) + A.fish(860, 410, 1.2, true) + A.fish(830, 750, 1.3, false);
        t += seastar(350, 950, 46, 0.4) + shell(640, 990, 54, 8) + rock(470, 990, 100, 44, 3) + A.ellipse(560, 880, 34, 12) + A.ellipse(400, 850, 26, 10) + A.ellipse(700, 930, 20, 14) + A.ellipse(300, 1010, 22, 15);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-colonna-fuoco', title: 'La colonna di fuoco', level: 2, ref: 'Esodo 13,21', text: 'Di notte il Signore camminava davanti a loro in una colonna di fuoco, per far luce.',
      make() {
        let t = A.rays(500, 420, 16, 11.25, 1600, 0);
        t += starfield(9, 12, 20, 20, 980, 420, (x) => Math.abs(x - 500) < 200, { gap: 120, big: 0.5 });
        const col = 'M400 800C340 640 450 520 400 380C370 270 450 190 500 30C550 190 630 270 600 380C550 520 660 640 600 800Z';
        t += A.path(col) + A.path('M440 800C400 660 480 540 446 400C430 310 480 240 500 150C520 240 570 310 554 400C520 540 600 660 560 800Z') + A.path('M474 800C454 680 510 560 486 440C478 380 496 330 500 290C504 330 522 380 514 440C490 560 546 680 526 800Z');
        t += flame(360, 640, 0.9, true) + flame(650, 600, 0.9) + flame(380, 420, 0.7, true) + flame(630, 380, 0.7) + flame(430, 230, 0.56, true) + flame(580, 210, 0.56);
        const d1 = ridge([[-20, 700], [240, 660], [500, 700], [760, 656], [1020, 696]]);
        t += d1.s + tent(150, 760, 0.62) + tent(330, 780, 0.56, true) + tent(700, 780, 0.6) + tent(880, 756, 0.56, true);
        const d2 = ridge([[-20, 880], [320, 846], [660, 890], [1020, 852]]);
        t += d2.s + tent(220, 970, 1.15) + tent(790, 980, 1.2, true) + jar(500, 990, 1) + rock(580, 1000, 90, 40, 4) + tuft(420, 990, 1);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-stella-cometa', title: 'La grande stella cometa', level: 2, ref: 'Matteo 2,9-10', text: 'La stella li precedeva: al vederla provarono una gioia grandissima.',
      make() {
        let t = '';
        for (const [a, b, c] of [[150, 330, 10], [118, 268, 40], [84, 206, 76], [50, 150, 116], [16, 100, 160]]) t += A.path(`M700 ${240 + c * 0.3}C560 ${a + 60} 300 ${a} -30 ${b - 120}L-30 ${b - 60}C300 ${a + 54} 540 ${a + 110} 690 ${290 + c * 0.2}Z`);
        t += A.star(720, 250, 190, 70, 8, 0) + A.star(720, 250, 120, 46, 8, PI / 8) + A.circle(720, 250, 44);
        for (const [x, y, r, k] of [[120, 420, 24, 0], [330, 470, 22, 1], [520, 520, 22, 0], [930, 90, 24, 1], [940, 470, 22, 0], [90, 80, 22, 1]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        const far = ridge([[-20, 640], [240, 600], [500, 630], [760, 590], [1020, 630]]);
        t += far.s + village(620, 900, 650, { rows: 3, seed: 8, m: 15 }) + palm(560, 690, 0.6, -12);
        const d1 = ridge([[-20, 760], [260, 720], [540, 770], [800, 730], [1020, 760]]);
        t += d1.s;
        const rider = (x, y, s) => A.path(`M${n(x - 22 * s)} ${n(y)}L${n(x - 14 * s)} ${n(y - 62 * s)}Q${n(x)} ${n(y - 74 * s)} ${n(x + 14 * s)} ${n(y - 62 * s)}L${n(x + 22 * s)} ${n(y)}Z`) + A.circle(x, y - 80 * s, 14 * s) + A.path(`M${n(x - 13 * s)} ${n(y - 90 * s)}L${n(x - 16 * s)} ${n(y - 112 * s)}L${n(x - 6 * s)} ${n(y - 102 * s)}L${n(x)} ${n(y - 116 * s)}L${n(x + 6 * s)} ${n(y - 102 * s)}L${n(x + 16 * s)} ${n(y - 112 * s)}L${n(x + 13 * s)} ${n(y - 90 * s)}Z`);
        for (const [x, y, s] of [[200, 900, 0.9], [470, 930, 1], [760, 960, 1.1]]) t += rider(x - 4 * s, y - 196 * s, s * 1.3) + camel(x, y, s, false, { load: true });
        const d2 = ridge([[-20, 950], [300, 930], [640, 980], [1020, 950]]);
        t += d2.s + tuft(110, 1010, 1) + rock(930, 1010, 100, 44, 3);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-angeli-nuvole', title: 'Gli angeli tra le nuvole', level: 2, ref: 'Luca 2,13-14', text: 'Una moltitudine di angeli lodava Dio: «Gloria a Dio nel più alto dei cieli».',
      make() {
        let t = A.rays(500, 120, 16, 0) + A.star(500, 120, 98, 46, 8, 0);
        for (const [x, y, r] of [[90, 70, 24], [910, 70, 24], [340, 270, 22], [660, 270, 22]]) t += star(x, y, r);
        t += robed(150, 540, 0.9, { wings: true, halo: true, hair: 'long', arms: 'pray' }) + robed(850, 540, 0.9, { wings: true, halo: true, hair: 'short', arms: 'open' });
        t += cloud(150, 594, 330, 124, 3, 5) + cloud(850, 594, 330, 124, 6, 5);
        t += robed(500, 900, 1.25, { wings: true, halo: true, hair: 'long', arms: 'trumpet' });
        t += cloud(500, 930, 440, 124, 5, 6) + cloud(150, 1010, 440, 140, 8, 5) + cloud(850, 1010, 440, 140, 2, 5);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-cavalli-bianchi', title: 'I cavalli bianchi tra le nuvole', level: 2, ref: 'Apocalisse 19,14', text: 'Gli eserciti del cielo lo seguivano su cavalli bianchi.',
      make() {
        let t = A.rays(140, 140, 14, 6) + A.circle(140, 140, 100);
        t += cloud(470, 200, 300, 86, 3, 5) + birds([[900, 110, 0.9], [960, 150, 0.7]]) + spark(330, 80, 22, 0.22) + spark(680, 70, 22, 0.22);
        t += horse(830, 450, 0.95, false, { pose: 'leap', rot: -12 }) + cloud(800, 500, 460, 124, 4, 6);
        t += horse(350, 650, 1.2, false, { pose: 'leap', rot: -10 }) + cloud(270, 704, 480, 140, 7, 6) + cloud(900, 740, 300, 96, 2, 5);
        t += horse(650, 876, 1.5, false, { pose: 'leap', rot: -8 });
        t += cloud(180, 1000, 420, 150, 5, 6) + cloud(640, 1010, 620, 150, 8, 7) + cloud(940, 1044, 300, 110, 3, 5);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-leone-agnello', title: 'Il leone e l’agnello', level: 3, ref: 'Isaia 11,6', text: 'Il leone e l’agnello staranno insieme, e un bambino li guiderà.',
      make() {
        let t = A.rays(500, 260, 16, 0) + A.circle(500, 260, 200);
        t += cloud(150, 230, 260, 74, 3) + cloud(850, 230, 260, 74, 6) + birds([[300, 120, 0.9], [700, 120, 0.9, true]]);
        const far = ridge([[-20, 600], [250, 560], [520, 590], [800, 556], [1020, 590]]);
        t += far.s + tree(90, 640, 0.8, { seed: 4 }) + tree(930, 630, 0.74, { seed: 8 });
        const near = ridge([[-20, 800], [320, 780], [680, 800], [1020, 780]]);
        t += near.s + A.lion(280, 900, 1.5, {});
        for (const [x, y, r] of [[196, 560, 26], [246, 536, 28], [300, 530, 28], [350, 546, 26]]) t += bloom(x, y, r, 6, x);
        t += A.person({ x: 530, y: 900, h: 330, hair: 'short', arms: [70, 70], sash: true, stripes: 4 });
        t += A.sheep(740, 905, 1.6, true);
        t += flower(60, 1000, 130, 36, { bend: -8 }) + flower(940, 1000, 130, 36, { kind: 'tulip', bend: 8 }) + flower(440, 1010, 90, 28, { kind: 'bell', bend: -8 }) + tuft(160, 1010, 1.1) + tuft(860, 1010, 1.1, true) + butterfly(880, 480, 0.9, 20) + butterfly(120, 440, 0.8, -24);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-balena-isola', title: 'La balena che porta un’isola', level: 2, ref: 'Salmo 104,25-26', text: 'Ecco il mare, grande e spazioso: là guizza il grande pesce che hai creato per giocare.',
      make() {
        let t = sunRays(140, 130, 56, 12, 40) + cloud(460, 150, 280, 78, 3) + cloud(860, 110, 220, 62, 6) + birds([[300, 250, 0.9], [380, 220, 0.7], [700, 200, 0.8, true]]);
        t += sea(560);
        t += A.band('M770 500C766 420 730 380 690 400M770 500C774 410 820 370 860 396', 14);
        for (const [x, y] of [[680, 330], [760, 300], [840, 320], [900, 380]]) t += A.path(`M${x} ${y - 28}C${x + 20} ${y - 4} ${x + 18} ${y + 18} ${x} ${y + 20}C${x - 18} ${y + 18} ${x - 20} ${y - 4} ${x} ${y - 28}Z`);
        t += A.path('M300 520C340 420 430 370 540 366C640 366 700 420 730 510Z');
        t += palm(390, 460, 0.8, -40) + palm(640, 450, 0.76, 40) + cottage(470, 400, 90, 50, { door: 0.5, dw: 18, roof: 40 });
        t += A.path('M150 640C110 610 80 560 30 520C50 480 100 480 126 520C130 480 180 470 200 510C176 540 180 600 190 650Z');
        const body = 'M130 660C140 540 300 480 520 486C730 492 890 560 910 680C910 780 770 840 560 840C350 840 160 790 130 660Z';
        t += A.path(body) + inside(body, A.open('M120 720C320 810 620 820 920 700') + thin(A.open('M260 780L270 830M360 800L366 846M460 808L462 852M560 808L560 852M660 800L656 846M760 780L750 830'), 3.4));
        t += A.circle(800, 640, 20) + A.dot(806, 640, 8) + A.open('M790 720Q860 726 906 690') + A.path('M560 730C536 790 590 836 650 812C626 790 620 762 628 736Z');
        t += A.waves(860, 22, 200, 1030, 30) + A.waves(950, 24, 240, 1030, 140);
        t += A.fish(130, 800, 1.1, false) + A.fish(880, 826, 1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-nave-stelle', title: 'La nave tra le stelle', level: 2, ref: 'Salmo 8,4', text: 'Quando vedo i tuoi cieli, la luna e le stelle che hai fissato: una nave vorrebbe navigarli tutti.',
      make() {
        let t = A.circle(820, 190, 150) + fullMoon(820, 190, 100);
        t += starfield(14, 22, 20, 20, 980, 760, (x, y) => Math.hypot(x - 820, y - 190) < 180 || (Math.abs(x - 470) < 330 && y > 200 && y < 760), { gap: 110, big: 0.6 });
        t += A.path('M120 150C240 190 330 250 400 330C320 280 220 230 100 200Z') + star(410, 330, 34, 0.2);
        t += flag(470, 250, 60, 1, 60) + ship(470, 680, 1.3, false) + star(470, 410, 44);
        t += A.open('M280 560L280 606M690 556L690 602') + A.circle(280, 626, 18) + A.circle(690, 622, 18);
        t += cloud(200, 760, 400, 110, 3, 6) + cloud(760, 770, 420, 110, 6, 6) + cloud(470, 830, 460, 120, 5, 6);
        t += cloud(140, 930, 420, 130, 8, 5) + cloud(860, 940, 420, 130, 2, 5) + cloud(500, 1040, 640, 140, 4, 8);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-cavaliere', title: 'Le armi del cavaliere', level: 2, ref: 'Efesini 6,16-17', text: 'Prendete lo scudo della fede, l’elmo della salvezza e la spada dello Spirito.',
      make() {
        let t = A.rays(850, 150, 14, 6) + A.circle(850, 150, 96) + cloud(540, 110, 280, 78, 3) + birds([[470, 250, 0.9], [540, 280, 0.7]]);
        const far = ridge([[-20, 560], [250, 520], [520, 560], [760, 500], [1020, 540]]);
        t += far.s + ctower(800, 516, 50, 140, { win: [0.6], flag: 40, fl: 44 }) + ctower(930, 526, 50, 176, { win: [0.66], flag: 40, fl: 44, dir: -1 }) + ctower(866, 526, 66, 110, { roof: 'merli', door: true });
        const near = ridge([[-20, 800], [320, 776], [680, 806], [1020, 780]]);
        t += near.s + inside(near.d, A.path(ribbonD([[560, 1050, 200], [590, 960, 140], [690, 880, 86], [790, 824, 54], [850, 784, 36]])));
        t += A.path('M120 80L102 150L138 150Z') + A.band('M120 1010L120 150', 14);
        t += A.path('M130 176L400 196L360 256L400 316L130 326Z') + A.cross(245, 204, 70, 96, 70, 18);
        t += sword(690, 560, 1.25, 300) + tuft(690, 962, 1.1);
        t += shield(400, 700, 2.25);
        t += rock(860, 1000, 250, 96, 4) + helmet(852, 876, 1, true);
        t += flower(50, 1016, 120, 34, { kind: 'tulip', bend: -8 }) + flower(200, 1016, 90, 28, { kind: 'bell', bend: 8 }) + tuft(560, 1012, 1.1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-lanterne', title: 'Le lanterne volanti', level: 2, ref: 'Matteo 5,16', text: 'Così risplenda la vostra luce: mille lanterne salgono nel cielo della sera.',
      make() {
        let t = moon(130, 130, 70, -20);
        for (const [x, y, r] of [[330, 60, 22], [620, 50, 22], [900, 230, 22], [60, 330, 22], [470, 470, 22], [940, 520, 22]]) t += spark(x, y, r, 0.22);
        for (const [x, y, s] of [[320, 170, 0.66], [560, 120, 0.76], [860, 330, 0.8], [200, 400, 0.9], [640, 330, 1.1]]) t += lantern(x, y, s);
        const far = ridge([[-20, 600], [250, 566], [520, 596], [800, 560], [1020, 590]]);
        t += far.s + village(120, 900, 640, { rows: 3, seed: 5, m: 16 }) + ctower(520, 600, 44, 150, { win: [0.6], rh: 60 });
        t += sea(650) + A.ellipse(300, 700, 80, 13) + A.ellipse(660, 720, 90, 13) + ripples(6, 8, 30, 980, 680, 800);
        t += boat(520, 800, 0.8, false, { sail: false }) + A.open('M520 790L520 730') + lantern(520, 700, 0.56);
        const s1 = ridge([[-20, 850], [220, 830], [420, 890], [520, 1044]]), s2 = ridge([[600, 1044], [700, 900], [860, 850], [1020, 846]]);
        t += s1.s + s2.s;
        t += lantern(160, 760, 1.5) + lantern(850, 700, 1.7) + A.open('M160 846L160 900M850 798L850 900');
        t += tree(60, 1000, 0.9, { seed: 3 }) + tuft(330, 990, 1.2) + tuft(740, 1000, 1.2, true) + rock(940, 1000, 110, 50, 4);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-cervo-stelle', title: 'Il cervo con le stelle', level: 2, ref: 'Salmo 42,2', text: 'Come la cerva anela ai corsi d’acqua, così l’anima mia anela a te, o Dio.',
      make() {
        let t = A.circle(180, 180, 144) + fullMoon(180, 180, 96);
        for (const [x, y, r, k] of [[430, 90, 26, 0], [545, 56, 22, 1], [900, 120, 28, 0], [850, 300, 24, 0], [380, 260, 22, 1], [950, 430, 22, 1], [60, 400, 22, 1]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        const far = ridge([[-20, 570], [250, 540], [520, 566], [800, 534], [1020, 560]]);
        t += treeline(-30, 1030, (x) => far.y(x) - 10, 80, 60, 4) + far.s;
        const g = ridge([[-20, 770], [320, 740], [680, 776], [1020, 746]]);
        t += g.s + inside(g.d, A.path(ribbonD([[870, 1050, 320], [810, 950, 220], [850, 860, 140], [910, 790, 90], [950, 730, 60]])));
        t += thin(A.open('M800 960q20 -10 40 0t40 0M840 860q14 -7 28 0t28 0'), 3);
        t += pine(100, 900, 1.5, { tiers: 4 }) + deer(430, 920, 1.75);
        t += mushroom(250, 980, 0.9) + blade(640, 1014, 160, -20, 32) + blade(690, 1014, 200, 14, 34) + rock(910, 1014, 110, 46, 3) + tuft(330, 1014, 1.1) + tuft(560, 1014, 1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-carovana-luna', title: 'La carovana sotto la luna', level: 2, ref: 'Isaia 60,6', text: 'Uno stuolo di cammelli verrà da lontano, portando oro e incenso.',
      make() {
        let t = A.circle(600, 400, 330) + fullMoon(600, 400, 270);
        for (const [x, y, r, k] of [[90, 100, 26, 0], [200, 260, 22, 1], [80, 430, 24, 0], [960, 120, 24, 0], [950, 600, 22, 1], [250, 70, 22, 1]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        const d1 = ridge([[-20, 660], [240, 600], [520, 640], [800, 580], [1020, 630]]);
        const fig = (x, y, s) => A.path(`M${n(x - 18 * s)} ${n(y)}L${n(x - 12 * s)} ${n(y - 62 * s)}Q${n(x)} ${n(y - 74 * s)} ${n(x + 12 * s)} ${n(y - 62 * s)}L${n(x + 18 * s)} ${n(y)}Z`) + A.circle(x, y - 80 * s, 13 * s) + A.open(`M${n(x + 26 * s)} ${n(y)}L${n(x + 26 * s)} ${n(y - 110 * s)}`);
        t += camel(250, d1.y(250) + 14, 0.8, false, { load: true }) + camel(460, d1.y(460) + 14, 0.8, false, { load: true }) + camel(670, d1.y(670) + 14, 0.8, false, { load: true }) + fig(840, d1.y(840) + 12, 1.3);
        t += d1.s + inside(d1.d, A.open('M240 600C300 650 270 710 340 800M800 580C860 630 830 690 900 780'));
        const d2 = ridge([[-20, 800], [300, 760], [600, 810], [880, 770], [1020, 800]]);
        t += d2.s + inside(d2.d, A.open('M300 760C370 810 330 880 410 1040'));
        t += palm(130, 900, 0.9, -24) + palm(230, 920, 0.72, 20) + tent(720, 960, 1.1, true) + fire(500, 980, 0.8) + rock(900, 1000, 110, 50, 3) + tuft(380, 990, 1.1);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-porta-albero', title: 'La porta nell’albero', level: 2, text: 'Nel tronco del grande albero c’è una porticina: chissà chi ci abita.',
      make() {
        let t = halos(880, 150, [90, 52]) + cloud(130, 180, 240, 66, 3);
        const far = ridge([[-20, 640], [200, 610], [800, 620], [1020, 600]]);
        t += far.s + mushHouse(880, 700, 0.6);
        const tr = 'M210 1044C290 900 300 700 290 500C284 360 300 180 320 -20L680 -20C700 180 716 360 710 500C700 700 710 900 790 1044Z';
        t += A.path(tr) + inside(tr, thin(A.open('M340 100C330 240 350 360 336 480M650 60C664 220 648 340 660 470M400 20C410 100 396 180 404 240M600 140C590 220 606 300 598 360M330 620C340 720 300 800 290 900M680 640C670 740 700 820 716 920'), 3.6));
        t += A.path('M210 1044C240 980 280 950 330 940C310 980 300 1010 300 1044Z') + A.path('M790 1044C760 980 720 950 670 940C690 980 700 1010 700 1044Z');
        t += A.path(archD(500, 930, 210, 330)) + A.path(archD(500, 930, 166, 296)) + A.open('M500 640L500 930') + A.circle(500, 720, 34) + A.open('M466 720L534 720M500 686L500 754') + A.dot(540, 820, 8);
        t += A.path('M380 930L620 930L640 968L360 968Z') + A.path('M350 968L650 968L676 1010L324 1010Z');
        for (const [x, y] of [[400, 460], [600, 380]]) t += A.circle(x, y, 50) + A.circle(x, y, 36) + A.open(`M${x - 36} ${y}L${x + 36} ${y}M${x} ${y - 36}L${x} ${y + 36}`) + A.path(`M${x - 60} ${y + 54}L${x + 60} ${y + 54}L${x + 50} ${y + 84}L${x - 50} ${y + 84}Z`) + A.circle(x - 34, y + 42, 15) + A.circle(x, y + 38, 16) + A.circle(x + 34, y + 42, 15);
        t += A.band('M300 250C220 240 170 260 130 300', 22) + A.open('M150 290L150 350') + lantern(150, 400, 0.9);
        t += A.path(arcs([[-20, 100], [80, 150], [190, 110], [300, 150], [420, 90], [540, 110], [660, 150], [780, 100], [900, 140], [1020, 100]], 0.56, 0) + 'L1020 -20L-20 -20Z');
        t += mushroom(130, 980, 1.3) + mushroom(230, 1010, 0.8) + mushroom(880, 990, 1.1) + blade(40, 1014, 150, -20, 32) + blade(960, 1014, 170, 20, 34) + flower(800, 1016, 90, 28, { bend: -8 });
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-roveto-ardente', title: 'Il roveto ardente', level: 2, ref: 'Esodo 3,2', text: 'Il roveto ardeva nel fuoco, ma non si consumava.',
      make() {
        let t = A.rays(500, 480, 16, 11.25);
        const m = ridge([[-20, 520], [140, 360], [300, 480], [500, 240], [700, 470], [860, 380], [1020, 520]], { sharp: true });
        t += m.s + peakDeco(m, { facet: 1 });
        const g = ridge([[-20, 720], [300, 690], [700, 716], [1020, 690]]);
        t += g.s;
        t += flame(360, 560, 1.5, true, true) + flame(640, 560, 1.5, false, true) + flame(500, 480, 2.1, false, true) + flame(420, 500, 1.3, true, true) + flame(590, 510, 1.3, false, true);
        t += A.open('M500 760C490 700 470 660 420 620M500 760C510 700 540 650 590 610M470 700C430 690 400 700 370 680M530 690C570 680 600 690 640 670', 'stroke-width="9"');
        t += flame(404, 650, 1, true) + flame(604, 656, 0.9) + flame(500, 640, 1.1);
        t += A.path(puffD(500, 690, 210, 96, 15, 6));
        for (const [x, y, d] of [[370, 700, 200], [500, 716, 270], [630, 700, 340], [440, 750, 160], [560, 750, 20]]) t += leaf(x, y, 58, d, 28);
        const near = ridge([[-20, 860], [320, 836], [680, 866], [1020, 840]]);
        t += near.s + sandal(250, 950, 1.2, -10) + sandal(380, 980, 1.2, 8) + A.band('M560 990C660 960 760 950 880 930', 14);
        t += sheep(820, 850, 0.9, true, true) + sheep(930, 880, 0.8, false) + rock(90, 960, 130, 60, 3) + tuft(480, 1012, 1.1);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-sette-candelabri', title: 'I sette candelabri d’oro', level: 2, ref: 'Apocalisse 1,12', text: 'Mi voltai e vidi sette candelabri d’oro e, in mano a lui, sette stelle.',
      make() {
        let t = A.rays(500, 300, 14, 0) + A.circle(500, 300, 210) + A.circle(500, 300, 130);
        for (let i = 0; i < 7; i++) { const a = PI * (1.14 + (i / 6) * 0.72); t += star(500 + Math.cos(a) * 390, 440 + Math.sin(a) * 390, 34, 0); }
        for (let i = 0; i < 7; i++) { const x = 104 + i * 132, y = 860 - Math.sin((i / 6) * PI) * 110; t += lampstand(x, y, 1.15); }
        t += cloud(150, 990, 420, 120, 3, 6) + cloud(850, 990, 420, 120, 6, 6) + cloud(500, 1040, 560, 130, 5, 7);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-corona-scettro', title: 'La corona e lo scettro', level: 2, ref: 'Apocalisse 2,10', text: 'Sii fedele fino alla fine e ti darò la corona della vita.',
      make() {
        let t = A.rays(500, 430, 16, 0) + A.circle(500, 430, 300);
        t += A.path('M-20 -20L1020 -20L1020 60C860 200 700 120 500 90C300 120 140 200 -20 60Z') + A.open('M120 -20C130 60 110 110 80 150M300 -20C300 50 290 90 270 126M700 -20C700 50 710 90 730 126M880 -20C870 60 890 110 920 150');
        t += A.path('M-20 60C60 130 90 300 60 480L-20 480Z') + A.path('M1020 60C940 130 910 300 940 480L1020 480Z') + tassel(60, 480, 1.4) + tassel(940, 480, 1.4);
        const cu = 'M150 700C300 640 700 640 850 700C890 770 890 850 850 890C700 940 300 940 150 890C110 850 110 770 150 700Z';
        t += A.path(cu) + inside(cu, A.open('M130 760C300 720 700 720 870 760M130 850C300 890 700 890 870 850'));
        t += tassel(140, 890, 1.3) + tassel(860, 890, 1.3);
        t += crown(500, 720, 1.9);
        t += A.band('M230 990L760 850', 20) + A.circle(790, 840, 40) + A.open('M758 818Q790 850 822 862') + A.cross(790, 738, 44, 66, 44, 15) + gem(206, 996, 34, 2);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-mulino-nuvole', title: 'Il mulino sulle nuvole', level: 2, text: 'In cima alle nuvole un mulino gira piano e macina il vento.',
      make() {
        let t = sunRays(860, 130, 54, 12, 40) + birds([[130, 160, 1], [220, 200, 0.8], [330, 120, 0.7]]) + cloud(200, 330, 260, 74, 3) + cloud(860, 420, 220, 62, 6);
        t += cloud(500, 880, 760, 200, 5, 8);
        t += cottage(170, 800, 150, 80, { door: 0.3, dw: 30, win: [[0.72, 0.5]], ws: 44, roof: 60, chimney: true }) + tree(760, 800, 0.9, { seed: 4 }) + fence(640, 810, 880, 806, 4, 60);
        t += A.path('M400 810L436 480L564 480L600 810Z') + A.open('M424 590L576 590M412 700L588 700') + A.path(archD(500, 810, 60, 96)) + A.circle(500, 640, 26) + A.rect(476, 510, 48, 50);
        t += A.path('M426 484Q500 380 574 484Z');
        for (const d of [20, 110, 200, 290]) t += sail(500, 440, 270, 66, d);
        t += A.circle(500, 440, 24) + flag(500, 400, 70, 1, 56);
        t += cloud(170, 960, 400, 120, 3, 6) + cloud(830, 960, 400, 120, 7, 6) + cloud(500, 1040, 560, 120, 2, 7);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-cascata-cielo', title: 'La cascata che scende dal cielo', level: 2, ref: 'Isaia 55,10', text: 'Come la pioggia scende dal cielo e non vi ritorna senza avere irrigato la terra.',
      make() {
        let t = halos(140, 140, [100, 58]) + cloud(820, 150, 300, 84, 3) + birds([[300, 120, 0.9], [380, 160, 0.7]]);
        t += rainbow(500, 760, 400, 310, 3);
        const l = ridge([[-20, 560], [120, 430], [260, 540], [440, 700]], { sharp: true }), r = ridge([[560, 700], [740, 530], [880, 420], [1020, 550]], { sharp: true });
        t += l.s + r.s;
        const isl = 'M290 300C360 270 640 270 710 300C676 350 620 380 580 430C556 460 530 470 500 470C470 470 444 460 420 430C380 380 324 350 290 300Z';
        t += A.path(isl) + inside(isl, thin(A.open('M360 320C400 350 430 390 450 430M640 320C600 350 570 390 550 430'), 3.4));
        t += tree(360, 300, 0.56, { seed: 3 }) + tree(640, 298, 0.6, { seed: 7 }) + pine(300, 304, 0.5) + cottage(560, 296, 60, 34, { door: false, roof: 30 });
        const fall = 'M452 292L548 292L600 800L400 800Z';
        t += A.path(fall) + thin(A.open('M476 310C470 460 460 600 452 720M500 310L500 740M524 310C530 460 540 600 548 720'), 3.4);
        const g = ridge([[-20, 780], [300, 750], [700, 756], [1020, 780]]);
        t += g.s + A.path(blob([[250, 860], [400, 810], [600, 810], [750, 856], [700, 930], [500, 950], [300, 930]]));
        t += cloud(500, 850, 300, 80, 4, 5) + thin(A.open('M360 890q20 -10 40 0t40 0M560 900q20 -10 40 0t40 0'), 3);
        t += tree(110, 900, 1.1, { seed: 5, masses: true }) + tree(900, 910, 1.1, { seed: 2, masses: true }) + flower(250, 1010, 90, 28, { bend: 8 }) + flower(760, 1010, 100, 30, { kind: 'tulip', bend: -8 }) + tuft(480, 1010, 1.1) + rock(620, 1000, 100, 44, 3);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-sogno-giuseppe', title: 'Il sogno di Giuseppe', level: 2, ref: 'Genesi 37,9', text: 'Ho fatto un sogno: il sole, la luna e undici stelle si inchinavano davanti a me.',
      make() {
        let t = sunRays(250, 350, 60, 12, 44) + A.circle(750, 350, 100) + moon(750, 350, 70, -20);
        for (let i = 0; i < 11; i++) { const a = PI * (1.25 + (i / 10) * 0.5); t += star(500 + Math.cos(a) * 600, 700 + Math.sin(a) * 600, 30, 0); }
        t += A.star(500, 330, 84, 32, 8, 0);
        t += A.path(arcs([[-20, 520], [80, 500], [180, 520], [290, 498], [400, 522], [500, 500], [600, 522], [710, 498], [820, 520], [920, 500], [1020, 520]], 0.56) + 'L1020 1040L-20 1040Z');
        const g = ridge([[-20, 700], [300, 680], [700, 696], [1020, 676]]);
        t += g.s;
        const sh = (x, y, s, a) => `<g transform="rotate(${a} ${x} ${y})">${sheaf(x, y, s)}</g>`;
        for (const [x, y, s, a] of [[120, 780, 0.7, 26], [250, 760, 0.7, 22], [760, 760, 0.7, -22], [890, 780, 0.7, -26], [330, 850, 0.9, 24], [680, 850, 0.9, -24]]) t += sh(x, y, s, a);
        t += sheaf(500, 900, 1.5);
        for (const [x, y, s, a] of [[110, 990, 1.1, 30], [270, 1000, 1.1, 26], [740, 1000, 1.1, -26], [900, 990, 1.1, -30]]) t += sh(x, y, s, a);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-albero-casa', title: 'La casa sull’albero', level: 3, text: 'Una casetta tra i rami, con la scala di corda e le lanterne accese.',
      make() {
        let t = sunRays(130, 130, 52, 12, 38) + cloud(440, 120, 260, 72, 3) + cloud(860, 200, 220, 62, 6) + birds([[640, 240, 0.9], [720, 270, 0.7]]);
        const far = ridge([[-20, 700], [250, 664], [520, 700], [800, 660], [1020, 690]]);
        t += far.s + tree(110, 730, 0.7, { seed: 3 }) + pine(920, 720, 0.8);
        const g = ridge([[-20, 860], [320, 836], [680, 866], [1020, 840]]);
        t += g.s;
        t += A.path('M430 950C460 860 470 760 464 660L400 560L440 540L500 610L520 520L570 524L560 620L640 550L676 580L590 680C584 780 596 860 630 950Q530 970 430 950Z');
        t += A.path(puffD(280, 420, 200, 150, 13, 4)) + A.path(puffD(740, 430, 190, 150, 13, 8)) + A.path(puffD(510, 300, 250, 170, 15, 6));
        t += cottage(390, 520, 240, 130, { door: 0.5, dw: 50, win: [[0.2, 0.5], [0.8, 0.5]], ws: 44, roof: 90, thick: 20 });
        t += A.path('M330 520L690 520L690 548L330 548Z') + fence(336, 520, 684, 520, 7, 54) + A.open('M360 548L400 640M660 548L620 640', 'stroke-width="8"');
        t += ladder(300, 900, 350, 548, 50, 6);
        t += A.open('M760 560L760 760M820 556L820 760') + A.rect(748, 760, 84, 18) + A.open('M250 540L250 600') + lantern(250, 640, 0.7) + A.open('M900 500L900 580') + lantern(900, 620, 0.7);
        t += flower(80, 1010, 110, 32, { kind: 'bell', bend: -8 }) + flower(180, 1016, 80, 26, { kind: 'tulip', bend: 8 }) + flower(900, 1010, 110, 32, { kind: 'tulip', bend: 8 }) + tuft(700, 1010, 1.1) + flower(500, 1016, 86, 28, { k: 6, bend: -8 }) + flower(800, 1016, 80, 26, { k: 5, bend: 8 });
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-citta-celeste', title: 'La città celeste', level: 3, ref: 'Apocalisse 21,10-12', text: 'Mi mostrò la città santa che scendeva dal cielo: mura di gemme e dodici porte, ognuna una perla.',
      make() {
        let t = A.rays(500, 150, 20, 0) + A.circle(500, 150, 150) + A.star(500, 150, 96, 40, 8, 0);
        for (const [x, h, w, o] of [[230, 250, 60, { win: [0.6] }], [320, 330, 70, { win: [0.7, 0.4], flag: 50, fl: 50 }], [420, 290, 64, { win: [0.6] }], [580, 290, 64, { win: [0.6] }], [680, 330, 70, { win: [0.7, 0.4], flag: 50, fl: 50, dir: -1 }], [770, 250, 60, { win: [0.6] }]]) t += ctower(x, 600, w, h, o);
        t += A.path('M430 600L430 420A70 70 0 0 1 570 420L570 600Z') + A.path('M452 420A48 48 0 0 1 548 420Z') + A.circle(500, 330, 24) + A.cross(500, 250, 40, 60, 40, 12);
        for (const g of [-1, 1]) {
          const sx = (v) => 500 + g * v, side = `M${sx(330)} 600L${sx(480)} 520L${sx(480)} 760L${sx(330)} 860Z`;
          t += A.path(side) + inside(side, A.open(`M${sx(330)} 700L${sx(480)} 614M${sx(330)} 780L${sx(480)} 688`));
          for (const [dx, dy, s] of [[372, 846, 1], [420, 814, 0.84], [460, 786, 0.7]]) t += A.path(`M${sx(dx - 16 * s)} ${dy + g * 0}L${sx(dx - 16 * s)} ${dy - 70 * s}A${16 * s} ${20 * s} 0 0 ${g > 0 ? 1 : 0} ${sx(dx + 16 * s)} ${dy - 78 * s}L${sx(dx + 16 * s)} ${dy - 18 * s}Z`, s < 0.8 ? 'fill="#111"' : '');
        }
        t += wall(170, 830, 600, 870, { tw: 30, th: 24 });
        t += A.open('M170 690L830 690M170 750L830 750M170 810L830 810') + gemRow(180, 820, 720, 18, 0) + gemRow(180, 820, 780, 18, 1) + gemRow(180, 820, 840, 18, 2);
        for (const x of [280, 500, 720]) { const w = x === 500 ? 120 : 96, h = x === 500 ? 230 : 190; t += A.path(archD(x, 870, w + 44, h + 30)) + A.path(archD(x, 870, w, h)) + A.circle(x, 870 - h - 52, 26) + A.open(`M${x} ${870 - h + w / 2}L${x} 870`); }
        t += tower(170, 880, 80, 330, { course: 44, slits: [0.7, 0.4] }) + tower(830, 880, 80, 330, { course: 44, slits: [0.7, 0.4] });
        t += A.path(ribbonD([[500, 1050, 330], [500, 960, 220], [500, 870, 110]])) + thin(A.open('M460 960q20 -10 40 0t40 0M440 1010q30 -14 60 0t60 0'), 3);
        t += cloud(160, 980, 420, 130, 3, 6) + cloud(840, 980, 420, 130, 6, 6) + cloud(60, 1040, 300, 100, 8, 5) + cloud(940, 1040, 300, 100, 2, 5);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-albero-vita', title: 'L’albero della vita', level: 3, ref: 'Apocalisse 22,1-2', text: 'Sul fiume d’acqua viva, limpido come cristallo, cresce l’albero della vita che dà dodici raccolti.',
      make() {
        let t = A.rays(500, 200, 18, 0) + A.circle(500, 200, 120);
        const far = ridge([[-20, 600], [250, 570], [750, 570], [1020, 600]]);
        t += far.s;
        t += A.path(ribbonD([[500, 1060, 900], [500, 960, 720], [500, 860, 520], [500, 760, 330], [500, 680, 190], [500, 610, 110], [500, 560, 70]]));
        t += thin(A.open('M150 960q30 -14 60 0t60 0M720 950q30 -14 60 0t60 0M260 840q24 -12 48 0t48 0M660 830q24 -12 48 0t48 0M380 720q16 -8 32 0M600 716q16 -8 32 0'), 3);
        t += A.path(blob([[330, 900], [420, 850], [580, 850], [670, 900], [640, 960], [500, 984], [360, 960]]));
        t += A.path('M430 900C460 800 470 700 462 600L380 480L424 456L490 540L506 430L560 434L552 548L640 460L680 492L594 610C586 700 600 800 640 900C600 930 470 930 430 900Z') + thin(A.open('M500 880C494 800 500 720 494 640M540 870C546 800 536 730 542 660'), 3.6);
        const crown = puffD(500, 330, 400, 270, 19, 7);
        t += A.path(crown) + inside(crown, A.open(arcs([[60, 360], [170, 300], [280, 340], [360, 430], [380, 620]])) + A.open(arcs([[620, 620], [640, 430], [720, 340], [830, 300], [940, 360]])) + A.open(arcs([[280, 340], [360, 240], [500, 210], [640, 240], [720, 340]])));
        const fr = [[200, 420, 0], [300, 470, 1], [250, 250, 2], [370, 150, 0], [500, 120, 1], [630, 150, 2], [750, 250, 0], [700, 470, 1], [800, 420, 2], [420, 320, 1], [580, 320, 2], [500, 420, 0], [150, 430, 1], [850, 430, 1], [340, 250, 0], [660, 250, 0]];
        for (const [x, y, k] of fr) {
          if (k === 0) t += A.circle(x, y, 30) + leaf(x + 4, y - 30, 36, -50, 18);
          else if (k === 1) t += A.path(`M${x} ${y - 34}C${x + 26} ${y - 20} ${x + 34} ${y + 30} ${x} ${y + 40}C${x - 34} ${y + 30} ${x - 26} ${y - 20} ${x} ${y - 34}Z`) + leaf(x, y - 34, 34, -130, 17);
          else t += grapes(x, y - 34, 15, 3) + leaf(x, y - 36, 34, -40, 17);
        }
        for (const [x, y, d] of [[140, 330, 200], [330, 360, 160], [300, 190, 230], [440, 220, 280], [570, 230, 260], [700, 190, 310], [680, 360, 20], [860, 330, 340], [420, 500, 120], [590, 500, 60], [180, 520, 150], [820, 520, 30], [360, 560, 100], [640, 560, 80], [500, 250, 270], [250, 350, 300], [760, 340, 240], [160, 250, 250], [840, 250, 290]]) t += leaf(x, y, 50, d, 24, true);
        const l = ridge([[-20, 800], [100, 780], [200, 860], [240, 1044]]), r = ridge([[760, 1044], [800, 860], [900, 780], [1020, 800]]);
        t += l.s + r.s + flower(70, 1000, 130, 36, { bend: -8 }) + flower(160, 1016, 90, 28, { kind: 'tulip', bend: 8 }) + flower(930, 1000, 130, 36, { k: 7, bend: 8 }) + flower(840, 1016, 90, 28, { kind: 'bell', bend: -8 });
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-trono-arcobaleno', title: 'Il trono e l’arcobaleno', level: 3, ref: 'Apocalisse 4,2-3', text: 'C’era un trono nel cielo, e intorno al trono un arcobaleno simile a smeraldo.',
      make() {
        let t = halos(500, 380, [470, 430, 390, 350]) + A.rays(500, 380, 16, 11.25, 350, 0) + A.circle(500, 380, 150);
        for (const [x, y, r] of [[70, 70, 26], [930, 70, 26], [60, 640, 24], [940, 640, 24]]) t += star(x, y, r);
        t += A.path('M300 300L330 270L370 300L340 380L380 380L310 500L330 410L296 410Z') + A.path('M700 300L670 270L630 300L660 380L620 380L690 500L670 410L704 410Z');
        t += A.path('M380 600L380 250A120 120 0 0 1 620 250L620 600Z') + A.path('M410 600L410 260A90 90 0 0 1 590 260L590 600Z') + A.star(500, 330, 70, 28, 8, 0) + A.circle(500, 190, 22) + A.circle(380, 250, 20) + A.circle(620, 250, 20);
        t += A.path('M340 560L660 560L680 640L320 640Z') + A.path('M330 470L390 470L390 640L330 640Z') + A.path('M610 470L670 470L670 640L610 640Z') + A.circle(360, 470, 30) + A.circle(640, 470, 30) + A.path('M390 520Q500 500 610 520L610 566Q500 546 390 566Z');
        t += stairs(500, 860, 760, 500, 640, 400, 4);
        const fl = 'M-20 860L1020 860L1020 1040L-20 1040Z';
        let g = A.open('M-20 920L1020 920M-20 980L1020 980');
        for (let i = 0; i <= 10; i++) g += A.open(`M${n(120 + i * 76)} 860L${n(-300 + i * 160)} 1040`);
        t += A.path(fl) + inside(fl, g);
        for (let i = 0; i < 7; i++) { const x = 110 + i * 130; if (i === 3) continue; t += lampstand(x, 850 - (i === 2 || i === 4 ? 0 : 0), 0.9); }
        t += lampstand(500, 986, 1.05);
        t += cloud(120, 600, 300, 100, 3, 5) + cloud(880, 600, 300, 100, 6, 5);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-scala-giacobbe', title: 'La scala di Giacobbe', level: 2, ref: 'Genesi 28,12', text: 'Sognò una scala che dalla terra toccava il cielo, e gli angeli di Dio salivano e scendevano.',
      make() {
        let t = A.circle(790, 120, 230) + A.circle(790, 120, 136);
        t += moon(120, 140, 72, -20);
        for (const [x, y, r, k] of [[300, 90, 26, 0], [450, 180, 22, 1], [60, 330, 24, 0], [420, 380, 24, 0], [100, 520, 22, 1], [480, 560, 22, 1], [250, 250, 22, 1]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        t += cloud(790, 250, 420, 120, 3, 6);
        t += stairs(560, 900, 380, 790, 250, 110, 12);
        t += cloud(580, 262, 240, 90, 5, 4) + cloud(980, 290, 240, 90, 7, 4);
        const g = ridge([[-20, 870], [300, 846], [700, 872], [1020, 846]]);
        t += g.s;
        t += robed(240, 660, 0.95, { wings: true, halo: true, hair: 'long', arms: 'trumpet' }) + robed(700, 560, 0.8, { wings: true, halo: true, hair: 'short', arms: 'open' }) + robed(600, 870, 1, { wings: true, halo: true, hair: 'long', arms: 'pray' });
        t += rock(880, 980, 150, 76, 4);
        const cloak = 'M430 972C434 930 490 900 580 894C660 890 736 902 786 928C798 936 802 950 798 962L796 976L430 976Z';
        t += A.path(cloak) + inside(cloak, A.open('M520 880L508 990M610 876L606 990M700 880L704 990'));
        t += A.path('M786 936C776 890 866 880 866 930C870 960 852 984 826 984C802 984 786 964 786 936Z') + A.circle(826, 934, 30) + A.path('M802 944C806 972 822 982 836 978C848 974 856 960 854 942C840 954 818 954 802 944Z');
        t += thin(A.open('M810 930Q816 936 822 930M832 928Q838 934 844 928'), 3) + A.open('M440 986L760 992', 'stroke-width="7"');
        t += jar(330, 980, 0.9) + tuft(120, 990, 1.2) + tuft(230, 1000, 1, true) + bush(960, 880, 130, 76, 3);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'fantasy-carro-fuoco', title: 'Il carro di fuoco', level: 3, ref: '2 Re 2,11', text: 'Un carro di fuoco e cavalli di fuoco: Elia salì al cielo nel turbine.',
      make() {
        let t = A.circle(900, 110, 250) + A.circle(900, 110, 150) + cloud(900, 200, 380, 110, 3, 6);
        for (const [x, y, r, k] of [[90, 90, 24, 0], [300, 60, 22, 1], [470, 150, 22, 1], [560, 60, 22, 0]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        for (const [x, y, s, f] of [[130, 430, 1.3, true], [70, 290, 1, false]]) t += flame(x, y, s, f);
        t += horse(680, 440, 1.15, false, { pose: 'leap', rot: -16 }) + horse(740, 520, 1.15, false, { pose: 'leap', rot: -16 });
        t += A.path('M380 610C520 580 700 540 1020 400L1020 500C760 620 580 670 400 700C340 690 340 630 380 610Z');
        t += A.open('M392 520L470 500', 'stroke-width="8"');
        t += robed(290, 560, 0.9, { beard: true, hair: 'cloth', arms: 'up' });
        const car = 'M170 470L400 470C412 520 392 570 350 590L210 590C180 570 162 520 170 470Z';
        t += A.path(car) + inside(car, A.open('M150 512L420 512') + gemRow(196, 380, 550, 16, 0)) + wheel(280, 620, 96, 8);
        t += flame(130, 650, 1.1, true) + flame(56, 560, 0.9, false) + flame(196, 740, 0.9, true);
        t += A.path('M-20 700C200 640 420 660 560 740C700 820 860 800 1020 700L1020 770C860 880 680 890 540 810C410 740 210 730 -20 790Z');
        const far = ridge([[-20, 850], [240, 820], [500, 850], [760, 812], [1020, 846]]);
        t += far.s + inside(far.d, A.path(ribbonD([[540, 1050, 240], [570, 970, 160], [540, 900, 100], [570, 850, 60], [590, 806, 40]])));
        t += A.path('M590 706C630 684 674 702 694 750C714 800 694 842 654 854C664 814 644 784 614 780C592 764 580 728 590 706Z');
        t += robed(830, 1010, 0.88, { beard: true, hair: 'short', arms: 'up' });
        t += palm(120, 1000, 0.9, -20) + rock(330, 1010, 130, 60, 3) + tuft(450, 1014, 1.1) + bush(690, 1010, 110, 60, 5);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'fantasy-ruote-ezechiele', title: 'Le ruote di Ezechiele', level: 3, ref: 'Ezechiele 1,16', text: 'Le ruote splendevano come pietre preziose, ed erano fatte come una ruota in mezzo a un’altra ruota.',
      make() {
        const cx = 500, cy = 440;
        let t = A.circle(cx, cy, 480) + A.circle(cx, cy, 400);
        for (const [x, y, r, k] of [[70, 70, 26, 0], [930, 70, 26, 0], [50, 600, 22, 1], [950, 600, 22, 1], [500, 930, 24, 0], [320, 900, 20, 1], [680, 900, 20, 1], [60, 300, 22, 0], [940, 300, 22, 0]]) t += k ? spark(x, y, r, 0.22) : star(x, y, r);
        for (const d of [-135, -45, 45, 135]) for (const [off, len] of [[-34, 230], [34, 230], [-12, 270], [12, 270]]) { const a = ((d + off) * PI) / 180; t += leaf(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240, len, d + off, 92); }
        t += eyeWheel(cx, cy, 310, 12, 0);
        t += A.ellipse(cx, cy, 104, 228) + A.ellipse(cx, cy, 62, 184);
        for (const [dx, dy, deg] of [[0, -206, 0], [0, 206, 0], [-83, 0, 90], [83, 0, 90]]) { const r = (deg * PI) / 180; t += leaf(cx + dx - Math.cos(r) * 24, cy + dy - Math.sin(r) * 24, 48, deg, 22) + A.dot(cx + dx, cy + dy, 4); }
        t += A.circle(cx, cy, 56) + A.circle(cx, cy, 28);
        t += eyeWheel(150, 850, 130, 6, 0.3, { rim: 0.56, eye: 0.36, wide: 0.19 }) + eyeWheel(850, 850, 130, 6, 0.3, { rim: 0.56, eye: 0.36, wide: 0.19 });
        t += cloud(150, 1010, 440, 130, 3, 6) + cloud(850, 1010, 440, 130, 6, 6) + cloud(500, 1044, 520, 120, 5, 7);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'fantasy-castello-nuvole', title: 'Il castello tra le nuvole', level: 3, text: 'Sopra le nuvole c’è un castello con cento finestre e le bandiere al vento.',
      make() {
        let t = sunRays(130, 130, 54, 12, 40) + A.circle(860, 150, 90) + moon(860, 150, 60, 200) + birds([[300, 150, 0.9], [380, 190, 0.7], [700, 110, 0.8, true]]);
        for (const [x, y, r] of [[620, 70, 22], [960, 320, 22], [60, 380, 22], [300, 60, 22], [720, 260, 22], [40, 230, 22]]) t += spark(x, y, r, 0.22);
        t += ctower(500, 700, 110, 470, { win: [0.84, 0.62], band: [0.74, 0.5], flag: 80, fl: 80 });
        t += ctower(330, 700, 80, 380, { win: [0.8, 0.5], band: [0.66], flag: 60, fl: 60, dir: -1 }) + ctower(670, 700, 80, 380, { win: [0.8, 0.5], band: [0.66], flag: 60, fl: 60 });
        t += ctower(190, 760, 90, 330, { roof: 'merli', win: [0.7], course: 40 }) + ctower(810, 760, 90, 330, { roof: 'merli', win: [0.7], course: 40 });
        t += wall(235, 765, 560, 780, { course: 40, len: 80, tw: 28, th: 22 });
        t += ctower(260, 780, 64, 280, { win: [0.7], rh: 90 }) + ctower(740, 780, 64, 280, { win: [0.7], rh: 90 });
        t += A.path(archD(500, 780, 150, 190)) + A.path(archD(500, 780, 110, 160)) + A.open('M472 650L472 780M500 620L500 780M528 650L528 780M445 700L555 700M445 740L555 740');
        for (const x of [330, 400, 600, 670]) t += A.path(archD(x, 690, 34, 60));
        t += cloud(500, 860, 520, 130, 5, 7) + cloud(160, 850, 380, 120, 3, 6) + cloud(840, 850, 380, 120, 7, 6);
        t += cloud(330, 960, 440, 130, 2, 6) + cloud(700, 970, 440, 130, 8, 6) + cloud(80, 1040, 320, 110, 4, 5) + cloud(930, 1040, 320, 110, 6, 5) + cloud(500, 1050, 420, 100, 9, 6);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-castello-monte', title: 'Il castello sul monte', level: 3, ref: 'Salmo 18,3', text: 'Il Signore è mia roccia, mia fortezza, mio baluardo.',
      make() {
        let t = A.rays(160, 150, 14, 6) + A.circle(160, 150, 96) + cloud(480, 110, 260, 72, 3) + cloud(880, 220, 220, 62, 6) + birds([[660, 200, 0.9], [740, 230, 0.7]]);
        const far = ridge([[-20, 520], [140, 400], [300, 500], [1020, 480]], { sharp: true });
        t += far.s + peakDeco(far, { snow: 0.3 });
        t += ctower(640, 400, 80, 260, { win: [0.7, 0.4], flag: 60, fl: 60, course: 40 }) + ctower(760, 420, 70, 200, { win: [0.6], flag: 50, fl: 50, dir: -1, course: 40 }) + ctower(540, 430, 70, 180, { roof: 'merli', win: [0.6], course: 36 }) + ctower(860, 440, 64, 150, { roof: 'merli', win: [0.6], course: 36 });
        t += wall(575, 828, 370, 450, { course: 36, len: 72, tw: 24, th: 20 }) + A.path(archD(700, 450, 50, 70));
        const mt = ridge([[300, 1044], [380, 800], [470, 640], [530, 450], [620, 430], [860, 430], [930, 520], [1020, 640]], { sharp: true, sag: 0.04 });
        t += mt.s + inside(mt.d, A.open('M530 450C560 560 520 660 560 800M860 430C840 560 880 660 850 820M690 440C700 540 660 640 700 760') + thin(A.open('M600 520L630 560L610 600M780 520L760 570L790 610M460 760L500 800L470 850'), 3.4));
        t += pine(960, 640, 0.9) + pine(900, 610, 0.6);
        t += sea(900);
        const br = 'M-20 760L-20 620Q240 560 500 620L500 760L440 760L440 720A80 80 0 0 0 280 720L280 760L220 760L220 720A80 80 0 0 0 60 720L60 760Z';
        t += A.path(br) + inside(br, A.open('M-30 650Q240 590 510 650') + thin(stones(-20, 500, 630, 770, 40, 74, 4), 3.4));
        t += A.path('M220 760L280 760L286 920L214 920Z') + A.path('M-20 760L60 760L66 920L-20 920Z');
        t += ripples(4, 6, 80, 980, 915, 960, { far: 0.9, near: 1.1, gap: 150 });
        const l = ridge([[-20, 950], [160, 930], [330, 980], [420, 1044]]), r2 = ridge([[600, 1044], [700, 960], [860, 930], [1020, 940]]);
        t += l.s + r2.s + pine(110, 1010, 1.2) + pine(900, 1020, 1.1) + rock(260, 1010, 110, 50, 3) + tuft(760, 1010, 1) + flag(250, 606, 70, 1, 56);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-re-regina', title: 'I troni del re e della regina', level: 3, ref: 'Proverbi 20,28', text: 'Bontà e fedeltà vegliano sul re: sulla giustizia è fondato il suo trono.',
      make() {
        let t = A.path('M-20 -20L1020 -20L1020 760L-20 760Z');
        const win = archD(500, 760, 460, 690);
        t += A.path(archD(500, 760, 540, 740)) + A.path(win) + inside(win, A.rays(500, 300, 14, 0) + A.circle(500, 300, 108) + A.circle(500, 300, 64));
        for (const x of [120, 880]) t += A.rect(x - 46, 150, 92, 610) + A.rect(x - 62, 116, 124, 38) + A.rect(x - 62, 726, 124, 38) + A.open(`M${x - 16} 154L${x - 16} 726M${x + 16} 154L${x + 16} 726`);
        t += A.path('M-20 -20L1020 -20L1020 40C900 132 760 96 630 62C570 92 430 92 370 62C240 96 100 132 -20 40Z') + A.open('M110 -20C116 40 104 80 84 110M260 -20C262 40 254 70 240 96M740 -20C738 40 746 70 760 96M890 -20C884 40 896 80 916 110') + tassel(370, 64, 1.2) + tassel(630, 64, 1.2);
        const fl = 'M-20 760L1020 760L1020 1040L-20 1040Z';
        let g = A.open('M-20 920L1020 920M-20 984L1020 984');
        for (let i = 0; i <= 12; i++) g += A.open(`M${n(140 + i * 60)} 760L${n(-460 + i * 160)} 1040`);
        t += A.path(fl) + inside(fl, g);
        t += A.path('M190 760L810 760L850 800L150 800Z') + A.path('M150 800L850 800L850 852L150 852Z');
        const rug = 'M430 852L570 852L650 1040L350 1040Z';
        t += A.path(rug) + inside(rug, A.open('M450 852L384 1040M550 852L616 1040')) + A.path('M500 880L520 912L500 944L480 912Z') + A.path('M500 968L526 1004L500 1040L474 1004Z');
        t += throne(350, 792, 200, 430, 'star') + throne(650, 792, 180, 380, 'bloom');
        t += crownS(350, 632, 0.9) + crownS(650, 650, 0.8);
        t += A.band('M214 846L236 560', 16) + A.circle(238, 534, 26) + A.cross(238, 452, 36, 58, 36, 13);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-scrigno', title: 'Lo scrigno delle gemme', level: 3, ref: 'Matteo 13,44', text: 'Il regno dei cieli è simile a un tesoro nascosto in un campo.',
      make() {
        let t = A.rays(500, 520, 18, 0) + A.circle(500, 520, 330);
        for (const [x, y, r] of [[90, 90, 26], [910, 90, 26], [80, 420, 22], [920, 420, 22], [250, 60, 22], [750, 60, 22]]) t += spark(x, y, r, 0.22);
        const lid = 'M200 520L200 330A300 190 0 0 1 800 330L800 520Z';
        t += A.path(lid) + inside(lid, A.open('M200 400L800 400M300 150L300 530M500 130L500 530M700 150L700 530')) + A.path('M240 520L240 350A260 150 0 0 1 760 350L760 520Z');
        const gems = [[330, 470, 46, 0], [440, 440, 44, 1], [560, 444, 46, 3], [670, 470, 44, 2], [390, 540, 40, 3], [500, 530, 48, 0], [610, 540, 40, 1], [280, 560, 36, 2], [720, 560, 38, 0]];
        t += crown(500, 420, 0.9);
        for (const [x, y, r, k] of gems) t += gem(x, y, r, k);
        for (const [x, y] of [[340, 590], [386, 604], [434, 610], [482, 612], [530, 610], [578, 604], [626, 594], [672, 580]]) t += A.circle(x, y, 22);
        const box = 'M170 600L830 600L810 920L190 920Z';
        t += A.path(box) + inside(box, A.open('M150 700L850 700M150 810L850 810') + thin(A.open('M300 600L304 700M500 600L500 700M700 600L696 700M400 700L402 810M600 700L598 810M300 810L304 920M500 810L500 920M700 810L696 920'), 3.4));
        t += A.path('M150 590L850 590L850 640L150 640Z') + A.path('M230 590L290 590L296 920L236 920Z') + A.path('M710 590L770 590L764 920L704 920Z');
        for (const [x, y] of [[262, 680], [262, 780], [262, 880], [738, 680], [738, 780], [738, 880]]) t += A.circle(x, y, 13);
        t += A.path('M450 620L550 620L550 720Q500 760 450 720Z') + A.circle(500, 664, 15) + A.path('M494 674L506 674L510 712L490 712Z', 'fill="#111"');
        const g = ridge([[-20, 900], [150, 880], [200, 930], [800, 930], [850, 880], [1020, 900]]);
        t += g.s + gem(100, 980, 40, 0) + gem(900, 980, 38, 3) + A.circle(200, 990, 26) + A.circle(200, 990, 14) + A.circle(790, 996, 26) + A.circle(790, 996, 14) + A.circle(310, 1000, 22) + A.circle(680, 1004, 22) + gem(500, 990, 36, 2) + A.circle(400, 990, 24) + A.circle(400, 990, 12) + A.circle(600, 992, 24) + A.circle(600, 992, 12);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-isole-volanti', title: 'Le isole che galleggiano', level: 3, ref: 'Giobbe 26,7', text: 'Egli tiene sospesa la terra sopra il nulla: qui galleggiano perfino le isole.',
      make() {
        let t = sunRays(860, 120, 54, 12, 40) + birds([[130, 110, 1], [220, 150, 0.8], [420, 80, 0.7]]) + cloud(330, 220, 220, 62, 3);
        t += floatIsle(790, 330, 240, 130, 4) + ctower(790, 326, 44, 110, { win: [0.6], flag: 40, fl: 40 }) + tree(720, 330, 0.36, { seed: 2 }) + tree(860, 330, 0.4, { seed: 5 });
        t += floatIsle(190, 420, 300, 170, 7) + cottage(130, 414, 110, 60, { door: 0.3, dw: 22, win: [[0.72, 0.5]], ws: 22, roof: 50 }) + tree(280, 420, 0.6, { seed: 8 }) + pine(80, 420, 0.5);
        t += A.path('M300 430L340 430L360 760L290 760Z') + thin(A.open('M316 450L316 740M334 450L340 740'), 3.4);
        t += A.path('M330 440C420 500 520 520 620 510L620 530C520 544 420 524 330 462Z') + thin(A.open('M370 464L372 486M420 488L420 510M470 502L470 524M520 510L520 532M570 512L570 532'), 3.4);
        t += floatIsle(680, 520, 360, 200, 5);
        t += mushHouse(600, 524, 0.5) + tree(760, 520, 0.8, { seed: 3, masses: true }) + flag(840, 520, 70, 1, 56);
        t += A.path('M800 530L850 530L870 880L790 880Z') + thin(A.open('M820 550L818 860M838 550L846 860'), 3.4);
        t += balloon(450, 180, 0.7, { bands: [-50, 40] });
        t += floatIsle(300, 800, 420, 200, 9) + cottage(170, 794, 150, 80, { door: 0.3, dw: 30, win: [[0.72, 0.5]], ws: 40, roof: 64, chimney: true }) + tree(420, 800, 0.9, { seed: 6, masses: true }) + fence(330, 800, 480, 800, 3, 50);
        t += cloud(830, 900, 320, 100, 4, 5);
        t += cloud(120, 1040, 380, 110, 3, 6) + cloud(620, 1040, 460, 120, 8, 6) + cloud(940, 1040, 300, 100, 2, 5);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-villaggio-funghi', title: 'Il villaggio dei funghi', level: 3, text: 'Nel bosco c’è un paese piccolo piccolo, con le case dentro i funghi.',
      make() {
        let t = halos(140, 130, [96, 56]) + cloud(480, 120, 260, 72, 3) + cloud(860, 170, 220, 62, 6);
        t += A.path(arcs([[-20, 420], [80, 380], [190, 410], [300, 370], [420, 410], [540, 376], [660, 412], [780, 372], [900, 410], [1020, 380]], 0.56) + 'L1020 700L-20 700Z');
        const far = ridge([[-20, 600], [250, 570], [520, 600], [800, 566], [1020, 596]]);
        t += far.s + mushHouse(230, 640, 0.8) + mushHouse(770, 630, 0.72, { chimney: false }) + mushroom(470, 620, 0.9) + mushroom(560, 640, 0.7);
        const g = ridge([[-20, 780], [320, 756], [680, 786], [1020, 760]]);
        t += g.s + mushHouse(520, 960, 1.35);
        for (const [x, y, rx] of [[520, 1010, 44], [440, 1030, 30], [610, 1030, 30]]) t += A.ellipse(x, y, rx, rx * 0.4);
        t += A.open('M250 960L250 830M800 950L800 820', 'stroke-width="8"') + lantern(250, 790, 0.7) + lantern(800, 780, 0.7);
        t += snail(130, 990, 0.9) + flower(900, 1016, 190, 44, { k: 7, bend: 10 }) + flower(420, 720, 110, 34, { k: 6, bend: -8 }) + flower(960, 760, 110, 32, { k: 6, bend: 8 }) + flower(80, 880, 100, 30, { kind: 'bell', bend: -8 }) + mushroom(330, 990, 0.8) + mushroom(720, 1000, 0.9) + tuft(960, 880, 1) + ladybird(660, 880, 0.7, -20);
        for (const [x, y] of [[360, 480], [640, 470], [900, 500], [100, 500], [500, 300], [240, 250], [760, 280]]) t += spark(x, y, 22, 0.24);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-giardino-segreto', title: 'Il giardino segreto', level: 3, ref: 'Cantico 4,12', text: 'Giardino chiuso, fontana sigillata: dietro il cancello c’è un giardino che aspetta.',
      make() {
        let t = sunRays(140, 110, 46, 12, 34) + cloud(760, 120, 260, 70, 3) + birds([[420, 90, 0.8], [500, 120, 0.6]]);
        t += tree(60, 300, 0.9, { seed: 4 }) + tree(950, 290, 1, { seed: 8 }) + cypress(250, 270, 0.6) + cypress(760, 270, 0.6);
        const w = 'M-20 250L1020 250L1020 860L-20 860Z';
        t += A.path(w) + inside(w, thin(stones(-20, 1020, 296, 860, 62, 124, 5), 3.4)) + A.path('M-20 226L1020 226L1020 296L-20 296Z');
        const arch = archD(500, 860, 320, 600);
        let gdn = A.rays(500, 480, 10, 0, 300, 0) + A.circle(500, 480, 60) + A.path('M300 640Q500 600 700 640L700 880L300 880Z') + tree(410, 690, 0.56, { seed: 3 }) + tree(590, 680, 0.5, { seed: 6 }) + A.path('M460 880L480 700L520 700L540 880Z') + A.ellipse(500, 720, 60, 20) + A.path('M488 716L492 660L508 660L512 716Z') + A.ellipse(500, 660, 34, 10);
        t += A.path(archD(500, 860, 400, 650)) + A.path(arch) + inside(arch, gdn);
        for (const g of [-1, 1]) {
          const x0 = 500 + g * 160, x1 = 500 + g * 330;
          t += A.path(`M${x0} 860L${x0} 400L${x1} 440L${x1} 860Z`);
          for (let i = 1; i < 4; i++) t += A.open(`M${n(lerp(x0, x1, i / 4))} ${n(400 + i * 10)}L${n(lerp(x0, x1, i / 4))} 860`, 'stroke-width="7"');
          t += A.open(`M${x0} 630L${x1} 640`, 'stroke-width="7"') + A.rect(500 + g * 250 - 46, 180, 92, 690) + A.rect(500 + g * 250 - 60, 150, 120, 36) + A.circle(500 + g * 250, 116, 36);
        }
        for (const [x, y, d] of [[60, 360, 30], [120, 440, 100], [50, 520, 60], [130, 600, 20], [70, 700, 130], [900, 380, 150], [950, 470, 60], [880, 560, 120], [940, 650, 40], [890, 750, 100]]) t += leaf(x, y, 60, d, 30, true);
        for (const [x, y] of [[330, 300], [400, 220], [500, 190], [600, 220], [670, 300]]) t += A.circle(x, y, 30) + A.circle(x, y, 14);
        const fl = 'M-20 860L1020 860L1020 1040L-20 1040Z';
        t += A.path(fl) + A.path('M400 860L600 860L700 1040L300 1040Z');
        for (const [x, y, rx] of [[440, 900, 30], [540, 910, 32], [470, 960, 38], [570, 980, 36], [400, 1010, 36], [500, 1020, 30]]) t += A.ellipse(x, y, rx, rx * 0.5);
        const pot = (x, y) => A.path(`M${x - 50} ${y - 80}L${x + 50} ${y - 80}L${x + 36} ${y}L${x - 36} ${y}Z`) + A.path(`M${x - 58} ${y - 104}L${x + 58} ${y - 104}L${x + 58} ${y - 78}L${x - 58} ${y - 78}Z`);
        t += flower(150, 920, 150, 34, { kind: 'tulip', bend: -10 }) + flower(200, 920, 120, 30, { bend: 10 }) + pot(170, 1010) + flower(830, 920, 150, 34, { k: 7, bend: 10 }) + flower(790, 920, 110, 28, { kind: 'bell', bend: -10 }) + pot(820, 1010);
        t += butterfly(720, 960, 0.9, 20);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-pavone', title: 'Il pavone magnifico', level: 3, ref: 'Matteo 6,29', text: 'Nemmeno Salomone, con tutta la sua gloria, vestiva come una di queste creature.',
      make() {
        const cx = 500, cy = 700, a0 = (-205 * PI) / 180, span = (230 * PI) / 180;
        let t = '';
        const ring = (k, r0, r1, off) => { const w = span / (2 * k); let s = ''; for (let i = 0; i < k; i++) s += plume(cx, cy, a0 + (2 * i + 1) * w + off * w, r0, r1, w); return s; };
        t += ring(13, 170, 640, 0) + ring(11, 140, 480, 0) + ring(9, 110, 340, 0) + A.circle(cx, cy, 150);
        t += A.open('M470 900L460 980L430 1000M460 980L470 1004M530 900L540 980L570 1000M540 980L530 1004', 'stroke-width="7"');
        t += A.path('M430 800C416 720 466 680 478 630C484 600 478 570 484 540C490 506 510 506 516 540C522 570 516 600 522 630C534 680 584 720 570 800C562 890 438 890 430 800Z');
        t += thin(A.open(arcs([[450, 760], [480, 740], [500, 760], [520, 740], [550, 760]])) + A.open(arcs([[444, 810], [472, 790], [500, 810], [528, 790], [556, 810]])) + A.open(arcs([[458, 856], [486, 838], [514, 838], [542, 856]])), 3.4);
        t += A.circle(500, 520, 36) + A.path('M486 544L500 580L514 544Z') + A.dot(486, 514, 5) + A.dot(514, 514, 5);
        for (const [dx, dy] of [[-48, -92], [0, -112], [48, -92]]) t += A.open(`M${500 + dx * 0.3} ${520 - 34}L${500 + dx} ${520 + dy}`) + A.circle(500 + dx, 520 + dy - 12, 16);
        const g = ridge([[-20, 960], [300, 940], [700, 946], [1020, 960]]);
        t += g.s + flower(90, 1030, 120, 30, { kind: 'tulip', bend: -8 }) + flower(910, 1030, 120, 30, { kind: 'tulip', bend: 8 }) + tuft(250, 1020, 1) + tuft(750, 1020, 1, true);
        return A.svg(t, { sw: 4.4 });
      } },
    { id: 'fantasy-farfalle-giganti', title: 'Le farfalle giganti', level: 3, ref: 'Salmo 104,24', text: 'Quante sono le tue opere, Signore! Le hai fatte tutte con sapienza.',
      make() {
        let t = A.rays(900, 100, 12, 0) + A.circle(900, 100, 90);
        const far = ridge([[-20, 800], [250, 770], [520, 800], [800, 766], [1020, 796]]);
        t += far.s;
        t += A.band('M150 1050C160 900 130 760 150 640', 20) + leaf(150, 900, 170, 200, 80, true) + leaf(150, 860, 150, -20, 70, true) + bloom(150, 600, 120, 9, 0.2);
        t += A.band('M860 1050C850 940 880 860 860 760', 20) + leaf(858, 940, 150, -16, 70, true) + leaf(862, 980, 150, 196, 70, true) + sunflower(860, 730, 110, 14);
        t += A.band('M520 1050C530 1000 510 960 520 930', 18) + leaf(520, 1000, 120, 200, 56, true) + leaf(520, 1010, 120, -20, 56, true) + bloom(520, 900, 76, 7, 0);
        t += bigButterfly(330, 290, 1.5, -16) + bigButterfly(690, 470, 1.2, 20) + bigButterfly(450, 700, 1.05, 8);
        for (const [x, y] of [[620, 180], [80, 420], [940, 560], [300, 560], [700, 880]]) t += A.path(`M${x} ${y - 28}C${x + 20} ${y - 4} ${x + 18} ${y + 18} ${x} ${y + 20}C${x - 18} ${y + 18} ${x - 20} ${y - 4} ${x} ${y - 28}Z`);
        t += tuft(330, 1010, 1.2) + tuft(700, 1010, 1.2, true) + ladybird(250, 880, 0.8, -30);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-mongolfiere', title: 'Le mongolfiere fantastiche', level: 3, ref: 'Salmo 139,9', text: 'Se prendo le ali dell’aurora, anche là mi guida la tua mano.',
      make() {
        let t = sunRays(900, 110, 50, 12, 38) + cloud(520, 110, 240, 66, 3) + cloud(120, 520, 220, 62, 6) + birds([[560, 330, 0.9], [640, 300, 0.7], [470, 420, 0.8, true]]);
        const far = ridge([[-20, 800], [140, 720], [300, 790], [480, 700], [660, 790], [820, 730], [1020, 800]], { sharp: true });
        t += far.s + peakDeco(far, { snow: 0.3 });
        const g = ridge([[-20, 880], [300, 850], [700, 884], [1020, 850]]);
        t += g.s + inside(g.d, A.path(ribbonD([[300, 1050, 260], [380, 980, 180], [520, 930, 110], [600, 880, 60], [640, 840, 36]]))) + village(680, 960, 930, { rows: 2, seed: 4, m: 15 }) + tree(110, 960, 0.9, { seed: 4 }) + tree(240, 990, 0.7, { seed: 7 });
        t += balloon(290, 300, 1.75, { gores: [-0.86, -0.56, -0.2, 0.2, 0.56, 0.86], bands: [-76, -10, 60] });
        t += balloon(740, 300, 1.15, { gores: [-0.7, -0.26, 0.26, 0.7], bands: [-40, 44] }) + flag(740, 150, 50, 1, 50);
        t += balloon(860, 600, 0.8, { gores: [-0.66, -0.24, 0.24, 0.66], bands: [-30, 50] }) + balloon(560, 590, 0.62, { gores: [-0.5, 0, 0.5], bands: [10] });
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-biblioteca', title: 'La biblioteca dei sogni', level: 3, ref: 'Proverbi 2,6', text: 'Il Signore dà la sapienza: ogni libro è una porta che si apre.',
      make() {
        let t = A.path('M-20 -20L1020 -20L1020 800L-20 800Z');
        const win = archD(500, 700, 220, 600);
        t += A.path(archD(500, 700, 280, 650)) + A.path(win) + inside(win, A.circle(540, 280, 60) + star(450, 220, 24) + star(560, 430, 22) + star(440, 520, 24) + spark(560, 600, 22, 0.22) + A.open('M500 100L500 700M390 380L610 380M390 560L610 560'));
        for (const [x0, x1, sd] of [[30, 340, 3], [660, 970, 9]]) {
          t += A.rect(x0, 60, x1 - x0, 720);
          [200, 340, 480, 620, 760].forEach((y, i) => { t += books(sd + i, x0 + 10, x1 - 10, y, 112) + A.rect(x0, y, x1 - x0, 20); });
        }
        t += ladder(360, 800, 300, 120, 54, 9);
        const fl = 'M-20 800L1020 800L1020 1040L-20 1040Z';
        let g = '';
        for (let i = 0; i <= 8; i++) g += A.open(`M${n(100 + i * 100)} 800L${n(-300 + i * 200)} 1040`);
        t += A.path(fl) + inside(fl, g) + A.ellipse(500, 930, 330, 84) + A.ellipse(500, 930, 270, 60);
        t += A.path('M330 940L670 940L690 980L310 980Z') + A.rect(340, 980, 26, 60) + A.rect(634, 980, 26, 60);
        t += A.path('M500 930C470 900 420 896 390 910L390 936C420 924 470 928 500 950C530 928 580 924 610 936L610 910C580 896 530 900 500 930Z') + A.open('M500 930L500 950');
        t += A.rect(646, 880, 22, 60) + flame(657, 880, 0.4) + A.circle(350, 890, 34) + A.open('M316 890L384 890M350 856C334 876 334 904 350 924M350 856C366 876 366 904 350 924') + A.path('M336 924L364 924L370 940L330 940Z');
        t += flyBook(250, 880, 0.9, -20) + flyBook(780, 890, 0.8, 16) + flyBook(500, 800, 0.7, 0);
        t += A.open('M500 -20L500 40') + lantern(500, 90, 0.9);
        return A.svg(t, { sw: 4.4 });
      } },
    { id: 'fantasy-montagne-cristallo', title: 'Le montagne di cristallo', level: 3, ref: 'Apocalisse 21,11', text: 'Il suo splendore è simile a quello di una gemma preziosissima, come pietra di diaspro cristallino.',
      make() {
        let t = A.rays(500, 170, 18, 0) + A.star(500, 170, 110, 44, 8, 0) + A.circle(500, 170, 40);
        for (const [x, y, r] of [[100, 100, 24], [900, 100, 24], [250, 220, 22], [760, 230, 22]]) t += spark(x, y, r, 0.22);
        for (const [x, w, h, l] of [[80, 150, 380, 20], [240, 170, 500, -20], [420, 180, 420, 16], [600, 170, 520, -14], [770, 170, 440, 20], [930, 150, 360, -20]]) t += crystal(x, 720, w, h, l);
        for (const [x, w, h, l] of [[150, 130, 300, -16], [330, 140, 340, 14], [510, 150, 300, -10], [690, 140, 350, 12], [860, 130, 290, -14]]) t += crystal(x, 800, w, h, l);
        const g = ridge([[-20, 800], [300, 780], [700, 790], [1020, 780]]);
        t += g.s + A.path(blob([[300, 880], [420, 850], [600, 850], [720, 884], [680, 940], [500, 960], [340, 940]])) + thin(A.open('M400 890q20 -10 40 0t40 0M540 910q20 -10 40 0t40 0'), 3);
        for (const [x, w, h, l] of [[60, 110, 230, 14], [150, 90, 170, -12], [230, 70, 120, 8], [940, 110, 240, -14], [850, 90, 180, 12], [770, 70, 130, -8]]) t += crystal(x, 1010, w, h, l);
        t += gem(420, 1000, 34, 0) + gem(520, 1004, 30, 3) + gem(620, 1000, 32, 1);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-citta-sottacqua', title: 'La città sott’acqua', level: 3, ref: 'Salmo 107,23-24', text: 'Quelli che solcano il mare vedono le opere del Signore e i suoi prodigi negli abissi.',
      make() {
        let t = A.rays(500, -200, 18, 5) + A.waves(70, 16, 140, -20, 0);
        const far = ridge([[-20, 700], [250, 670], [520, 700], [800, 660], [1020, 700]]);
        t += far.s + shellDome(200, 700, 200, 150) + shellDome(800, 690, 220, 170);
        for (const [x, y, w, h] of [[500, 700, 150, 90], [500, 610, 120, 80], [500, 530, 90, 70], [500, 460, 60, 60]]) t += A.path(`M${x - w / 2} ${y}C${x - w / 2 - 14} ${y - h} ${x + w / 2 + 14} ${y - h} ${x + w / 2} ${y}Z`) + A.circle(x, y - h * 0.4, 14);
        t += A.circle(500, 392, 16) + A.path(archD(500, 700, 40, 56), 'fill="#111"');
        const g = ridge([[-20, 860], [300, 830], [700, 866], [1020, 836]]);
        t += g.s + shellDome(330, 900, 280, 200) + shellDome(700, 920, 240, 170);
        for (const [x, h, l] of [[60, 300, -30], [110, 380, 20], [160, 260, 40], [900, 320, 30], [950, 400, -20], [520, 180, 20], [560, 230, -16]]) t += blade(x, 1040, h, l, 34);
        t += A.fish(500, 150, 1, false) + A.fish(160, 300, 1.3, false) + A.fish(820, 240, 1.2, true) + A.fish(640, 360, 0.9, false) + A.fish(330, 480, 1, true) + A.fish(880, 500, 1.1, true);
        for (const [x, y, r] of [[80, 180, 20], [130, 130, 14], [300, 200, 16], [420, 150, 22], [600, 180, 15], [720, 120, 20], [940, 150, 16], [960, 380, 20], [60, 480, 18], [240, 390, 14], [740, 480, 16], [560, 260, 13], [380, 300, 16], [460, 240, 13], [680, 250, 14], [900, 620, 16], [100, 620, 15], [260, 560, 13], [620, 560, 14]]) t += A.circle(x, y, r);
        t += seastar(900, 980, 50, 0.4) + shell(520, 1010, 60, 6) + whelk(180, 1000, 0.8) + A.ellipse(820, 1010, 26, 18) + A.ellipse(450, 960, 20, 14);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-quattro-fiumi', title: 'I quattro fiumi dell’Eden', level: 3, ref: 'Genesi 2,10', text: 'Un fiume usciva da Eden per irrigare il giardino, poi si divideva in quattro corsi.',
      make() {
        let t = '';
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) t += A.path(ribbonD([[500 + sx * 120, 500 + sy * 120, 80], [500 + sx * 250, 500 + sy * 250, 110], [500 + sx * 400, 500 + sy * 400, 150], [500 + sx * 560, 500 + sy * 560, 200]])) + thin(A.open(`M${500 + sx * 250 - 20} ${500 + sy * 250}q10 -8 20 0t20 0M${500 + sx * 400 - 24} ${500 + sy * 400}q12 -9 24 0t24 0`), 3);
        t += A.circle(500, 500, 210) + A.circle(500, 500, 176);
        t += A.path(blob([[400, 600], [460, 570], [540, 570], [600, 600], [560, 640], [440, 640]])) + tree(500, 620, 0.9, { seed: 5, masses: true });
        for (const [x, y] of [[450, 400], [520, 370], [560, 430], [470, 460], [540, 480]]) t += A.circle(x, y, 15);
        t += bloom(380, 520, 24, 5) + bloom(620, 520, 24, 5, 0.6);
        t += sunRays(500, 110, 44, 12, 32) + palm(360, 250, 0.6, -20) + palm(640, 250, 0.6, 20) + A.dove(500, 250, 0.4, false, true);
        t += tree(830, 420, 0.6, { seed: 3 }) + tree(900, 620, 0.66, { seed: 8 }) + sheep(790, 590, 0.9, true, true) + flower(760, 720, 80, 26, { kind: 'tulip', bend: 8 }) + flower(240, 720, 80, 26, { kind: 'tulip', bend: -8 });
        t += olive(120, 420, 0.6, { seed: 4 }) + olive(90, 640, 0.6, { seed: 9 }) + A.lion(200, 600, 0.5, {});
        t += flower(400, 960, 120, 30, { bend: -8 }) + flower(600, 960, 120, 30, { kind: 'tulip', bend: 8 }) + sheep(500, 900, 0.9, false, true) + sheep(500, 800, 0.6, true) + tuft(330, 900, 0.9) + tuft(680, 900, 0.9, true);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'fantasy-torri-stendardi', title: 'Torri e stendardi', level: 2, ref: 'Salmo 61,4', text: 'Tu sei il mio rifugio, una torre fortificata davanti al pericolo.',
      make() {
        let t = sunRays(130, 130, 52, 12, 38) + cloud(420, 110, 240, 66, 3) + cloud(880, 300, 200, 58, 6) + birds([[300, 300, 0.9], [380, 270, 0.7], [660, 200, 0.8, true]]);
        t += A.path('M270 660Q390 600 500 660L500 700Q390 640 270 700Z') + A.path('M500 620Q640 560 760 620L760 660Q640 600 500 660Z');
        t += ctower(180, 1050, 190, 600, { roof: 'merli', win: [0.74, 0.44], course: 56, len: 100, ws: 44 }) + flag(180, 428, 130, 1, 150);
        t += ctower(820, 1050, 180, 640, { win: [0.72, 0.42], band: [0.58], rh: 210, ws: 44, flag: 110, fl: 130, dir: -1 });
        t += ctower(500, 1050, 230, 690, { win: [0.78, 0.54, 0.3], band: [0.66, 0.42], rh: 220, ws: 50, door: false, flag: 96, fl: 130 });
        t += A.path(archD(500, 1040, 110, 190)) + A.open('M500 880L500 1040');
        t += cloud(120, 1040, 340, 110, 3, 5) + cloud(880, 1044, 340, 110, 7, 5);
        t += A.dove(330, 430, 0.44, false, false) + A.dove(660, 380, 0.4, true, false);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'fantasy-fiori-giganti', title: 'Il giardino dei fiori giganti', level: 3, ref: 'Isaia 35,1', text: 'Si rallegri il deserto e fiorisca la steppa: qui i fiori sono più alti delle case.',
      make() {
        let t = halos(880, 120, [90, 52]) + cloud(480, 100, 240, 66, 3) + birds([[300, 90, 0.8], [380, 120, 0.6]]);
        const far = ridge([[-20, 760], [250, 730], [520, 760], [800, 726], [1020, 756]]);
        t += far.s;
        t += A.band('M500 780C520 640 480 500 500 360', 22) + leaf(500, 640, 200, 200, 90, true) + leaf(500, 600, 200, -24, 90, true) + bloom(500, 280, 170, 11, 0.1);
        t += A.band('M170 1050C150 860 190 660 170 500', 22) + leaf(170, 820, 190, 196, 90, true) + leaf(170, 780, 170, -20, 80, true) + sunflower(170, 440, 140, 16);
        t += A.band('M840 1050C860 900 820 760 840 620', 22) + leaf(840, 900, 180, -16, 86, true) + leaf(840, 940, 180, 200, 86, true) + A.path(A.tf('M-17 6C-27 -18 -23 -38 -21 -48Q-9 -34 0 -50Q9 -34 21 -48C23 -38 27 -18 17 6Q0 15 -17 6Z', 840, 620, 5.6, false));
        const g = ridge([[-20, 900], [320, 876], [680, 906], [1020, 880]]);
        t += g.s + inside(g.d, A.path(ribbonD([[560, 1050, 150], [540, 980, 100], [500, 920, 60], [480, 880, 40]])));
        t += cottage(400, 900, 190, 100, { door: 0.4, dw: 38, win: [[0.76, 0.5]], ws: 44, roof: 80, chimney: true });
        t += mushroom(300, 990, 1.1) + mushroom(700, 1000, 0.9) + snail(940, 1010, 0.7, true) + ladybird(590, 600, 0.9, 30) + butterfly(330, 620, 0.9, -20) + butterfly(690, 430, 0.8, 24) + tuft(60, 1010, 1.1) + tuft(760, 1010, 1, true) + flower(640, 1016, 80, 26, { kind: 'bell', bend: 8 }) + flower(240, 1016, 70, 24, { kind: 'tulip', bend: -6 }) + spark(700, 250, 22, 0.24) + spark(300, 250, 22, 0.24) + mushroom(900, 1004, 0.8) + spark(120, 200, 22, 0.24) + spark(660, 120, 22, 0.24);
        return A.svg(t, { sw: 4.6 });
      } },
  ]);
})();
