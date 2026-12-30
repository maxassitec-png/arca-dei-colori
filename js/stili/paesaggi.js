/* Arca dei Colori — stile Paesaggi
   La Terra Santa e il creato: ogni pagina è una veduta con il cielo, i monti lontani, le colline e un primo piano
   ricco di particolari. In cima al file ci sono i mattoncini di scenario (nuvole, monti, alberi, case, barche);
   più sotto le cinquanta vedute, composte una per una. */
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

  /* ================= Le cinquanta vedute ================= */
  ADC.addDrawings('paesaggi', [
    { id: 'paesaggi-alba-monti', title: 'Alba sui monti', level: 2, ref: 'Salmo 113,3', text: 'Dal sorgere del sole al suo tramonto sia lodato il nome del Signore.',
      make() {
        let t = A.rays(500, 452, 14, 12.86) + A.circle(500, 452, 108);
        const far = ridge([[-20, 500], [110, 352], [236, 468], [372, 296], [500, 452], [628, 314], [770, 462], [896, 356], [1020, 476]], { sharp: true });
        t += far.s + peakDeco(far, { snow: 0.36 });
        const mid = ridge([[-20, 600], [170, 552], [390, 604], [610, 558], [830, 600], [1020, 566]]);
        t += mid.s;
        for (const [x, s] of [[70, 0.66], [158, 0.5], [800, 0.56], [900, 0.7]]) t += pine(x, mid.y(x) + 22, s);
        const near = ridge([[-20, 800], [240, 748], [520, 806], [800, 756], [1020, 796]]);
        t += near.s + inside(near.d, A.path(ribbonD([[420, 1040, 190], [470, 930, 120], [545, 850, 66], [520, 800, 36], [470, 770, 20]])));
        t += grass(3, 12, 20, 980, (x) => near.y(x) + 30, 1000, { avoid: (x, y) => Math.abs(x - (440 + (1000 - y) * 0.3)) < 120 || x < 250 || x > 760 });
        t += pine(140, 930, 1.3, { tiers: 4 }) + pine(880, 950, 1.5, { tiers: 4 });
        t += tuft(300, 905, 1.2) + tuft(700, 880, 1) + rock(660, 965, 120, 62, 3) + tuft(250, 990, 1.3, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-tramonto-mare', title: 'Tramonto sul mare', level: 1, text: 'Il sole scende piano dentro il mare e accende il cielo.',
      make() {
        const hz = 540;
        let t = halos(500, hz, [330, 226, 128]);
        t += stratus(235, 292, 340, 46) + stratus(770, 212, 300, 42);
        t += birds([[170, 150, 1], [262, 112, 0.8], [640, 104, 0.9, true]]);
        t += sea(hz);
        for (const [y, rx, ry] of [[590, 84, 15], [654, 124, 18], [734, 160, 22]]) t += A.ellipse(500, y, rx, ry);
        t += boat(205, 650, 0.7, false);
        t += ripples(4, 12, 20, 980, 580, 800, { avoid: (x, y) => Math.abs(x - 500) < 240 || (Math.abs(x - 205) < 150 && y < 720) || x > 760 });
        t += A.waves(846, 15, 170, 1030, 30) + A.waves(916, 18, 200, 1030, 110);
        const shore = ridge([[560, 1040], [660, 946], [820, 900], [1020, 876]]);
        t += shore.s + palm(885, 925, 1.25, -50) + rock(700, 1000, 140, 70, 8) + tuft(962, 990, 1.3);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-deserto-giuda', title: 'Il deserto di Giuda', level: 1, ref: 'Matteo 4,1', text: 'Dune, rocce e silenzio: nel deserto Gesù pregò per quaranta giorni.',
      make() {
        let t = halos(770, 190, [118]) + sunRays(770, 190, 60, 14, 40, 22) + stratus(250, 230, 300, 40) + stratus(420, 330, 220, 34) + birds([[560, 130, 1], [640, 170, 0.75]]);
        const far = ridge([[-20, 440], [110, 396], [240, 424], [390, 352], [530, 412], [670, 366], [820, 424], [930, 384], [1020, 414]]);
        t += far.s + inside(far.d, thin(A.open('M390 354C380 392 404 414 392 456M670 368C660 404 686 424 674 470M110 398C104 424 122 444 114 476M930 386C922 414 940 434 934 470M250 426C244 446 258 460 252 480M530 414C526 436 540 450 534 474'), 3.4));
        const d1 = ridge([[-20, 560], [170, 506], [400, 566], [640, 512], [880, 556], [1020, 524]]);
        t += d1.s + inside(d1.d, A.open('M170 506C214 540 190 584 262 660M640 512C690 548 664 590 730 660'));
        const d2 = ridge([[-20, 690], [250, 612], [520, 694], [790, 628], [1020, 680]]);
        t += d2.s + inside(d2.d, A.open('M250 612C314 664 270 724 356 830M790 628C846 676 812 730 880 830'));
        t += acacia(596, d2.y(596) + 26, 0.66, { seed: 4 });
        const d3 = ridge([[-20, 850], [330, 772], [640, 856], [900, 800], [1020, 826]]);
        t += d3.s + inside(d3.d, A.open('M330 772C410 836 364 910 452 1050'));
        t += rocks(180, 960, 0.9, 2) + rock(770, 960, 150, 80, 9) + tuft(640, 960, 1.2) + tuft(900, 940, 1, true) + tuft(560, 905, 0.8, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-tre-croci', title: 'Le tre croci sul colle', level: 1, ref: 'Luca 23,33', text: 'Fuori dalle mura, sul Calvario, tre croci contro il cielo.',
      make() {
        let t = A.rays(500, 420, 16, 11.25) + A.circle(500, 420, 236);
        t += cloud(170, 262, 300, 78, 3) + cloud(840, 226, 290, 74, 8);
        t += A.cross(500, 236, 124, 270, 124, 26) + A.cross(366, 300, 98, 220, 98, 21) + A.cross(634, 300, 98, 220, 98, 21);
        const hill = ridge([[-20, 650], [170, 610], [340, 524], [500, 480], [660, 524], [830, 610], [1020, 650]]);
        t += hill.s + inside(hill.d, A.path(ribbonD([[560, 720, 60], [520, 640, 40], [480, 570, 26], [500, 500, 16]])));
        const mid = ridge([[-20, 716], [250, 668], [520, 712], [780, 664], [1020, 706]]);
        t += mid.s + olive(140, 760, 0.9, { seed: 4 }) + olive(872, 750, 0.95, { flip: true, seed: 9 });
        const near = ridge([[-20, 870], [300, 822], [600, 872], [1020, 826]]);
        t += near.s + inside(near.d, A.path(ribbonD([[470, 1040, 200], [520, 950, 130], [590, 880, 80], [570, 820, 44]])));
        t += rocks(240, 965, 0.8, 5) + rock(790, 975, 120, 60, 2) + tuft(100, 950, 1.2) + tuft(900, 940, 1.2, true) + tuft(360, 905, 0.9);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-arca-arcobaleno', title: 'L’arcobaleno sull’arca', level: 2, ref: 'Genesi 9,13', text: 'Dopo il diluvio l’arca si posò sui monti e Dio pose nel cielo il suo arcobaleno.',
      make() {
        let t = rainbow(500, 560, 500, 360, 5);
        t += cloud(96, 580, 300, 92, 2) + cloud(910, 590, 300, 96, 6) + birds([[150, 150, 0.9], [230, 190, 0.7]]);
        const back = ridge([[-20, 640], [110, 520], [230, 610], [800, 600], [900, 500], [1020, 620]], { sharp: true });
        t += back.s + peakDeco(back, { snow: 0.4 });
        const k = A.at(506, 350, 0.9), hull = 'M-176 -74L176 -74C166 -30 134 2 92 2L-92 2C-134 2 -166 -30 -176 -74Z';
        t += k.path('M-112 -74L-112 -150L112 -150L112 -74Z') + k.path('M-134 -146L-92 -204L92 -204L134 -146Z');
        t += thin(k.open('M-60 -204L-78 -146M0 -204L0 -146M60 -204L78 -146'));
        for (const wx of [-76, -15, 46]) t += k.path(`M${wx} -88L${wx} -128L${wx + 30} -128L${wx + 30} -88Z`);
        t += k.path(hull) + inside(k.d(hull), k.open('M-190 -48L190 -48M-190 -22L190 -22M-90 -74L-90 -48M0 -74L0 -48M90 -74L90 -48M-45 -48L-45 -22M45 -48L45 -22M-120 -48L-120 -22M120 -48L120 -22M0 -22L0 4'));
        const m = ridge([[-20, 800], [140, 690], [260, 560], [340, 420], [400, 340], [620, 336], [680, 430], [770, 570], [900, 700], [1020, 790]], { sharp: true, sag: 0.06 });
        t += m.s + inside(m.d, A.open('M318 452L372 486L420 446L470 492L520 450L574 490L622 452L664 480') + thin(A.open('M400 340L384 392M620 336L640 396M300 560C330 600 310 650 350 720M560 560C580 620 550 680 590 760M700 600C730 650 710 700 750 770M440 620C450 660 430 700 450 760'), 3.4));
        t += rock(352, 352, 84, 40, 3) + rock(672, 350, 80, 38, 7);
        t += A.dove(180, 330, 0.7, false, false) + A.open('M262 312Q292 292 318 306') + leaf(288, 296, 36, -62, 16) + leaf(310, 302, 36, 8, 16) + leaf(272, 306, 32, 246, 15);
        const hill = ridge([[-20, 826], [260, 780], [540, 826], [800, 786], [1020, 820]]);
        t += hill.s + olive(160, 870, 1.15, { seed: 3, masses: true }) + rocks(470, 868, 0.7, 4) + tuft(640, 860, 1.1) + tuft(880, 850, 1, true) + flower(760, 880, 70, 26, { kind: 'tulip', bend: 8 });
        t += A.waves(924, 15, 170, 1030, 30) + A.waves(978, 16, 200, 1030, 120);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-isola', title: 'L’isola delle palme', level: 2, text: 'Un’isola piccola in mezzo al mare, con tre palme e la sabbia chiara.',
      make() {
        let t = sunRays(150, 150, 60, 12, 44, 24) + cloud(620, 214, 310, 86, 4) + cloud(880, 356, 230, 62, 7) + birds([[360, 130, 1], [440, 172, 0.8]]);
        t += sea(570) + boat(880, 612, 0.42, true);
        t += A.ellipse(505, 730, 430, 50);
        t += A.path('M128 724C210 640 290 508 470 486C650 474 790 630 884 724Q500 752 128 724Z');
        t += palm(400, 590, 0.9, -40) + palm(650, 610, 0.84, 44) + palm(520, 540, 1.14, 16, { nuts: true });
        t += rock(232, 742, 96, 48, 4) + rock(800, 744, 84, 44, 8) + A.path(puffD(330, 676, 62, 30, 8, 3)) + A.path(puffD(726, 680, 56, 28, 8, 5)) + tuft(540, 700, 0.9) + tuft(470, 660, 0.7, true);
        t += ripples(9, 8, 20, 980, 600, 650, { far: 0.5, near: 0.8, avoid: (x) => x > 760 }) + ripples(5, 6, 30, 970, 800, 836, { far: 0.9, near: 1.1, gap: 170, avoid: (x) => x < 290 });
        t += A.waves(872, 16, 180, 1030, 40) + A.waves(946, 20, 220, 1030, 130);
        t += A.fish(160, 806, 1.3, false);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-lago-montagna', title: 'Il lago di montagna', level: 1, ref: 'Salmo 121,1', text: 'Alzo gli occhi verso i monti: l’acqua ferma del lago li guarda con me.',
      make() {
        let t = cloud(230, 170, 290, 80, 3) + cloud(790, 130, 300, 82, 9) + birds([[520, 110, 0.9], [590, 150, 0.7, true]]);
        const far = ridge([[-20, 440], [130, 262], [270, 410], [440, 204], [606, 400], [764, 252], [900, 392], [1020, 316]], { sharp: true });
        t += far.s + peakDeco(far, { snow: 0.36, facet: true, crease: true });
        t += treeline(-30, 1030, (x) => 548 + 10 * Math.sin(x / 80), 52, 46, 5);
        t += sea(590);
        t += A.ellipse(480, 660, 220, 16);
        t += ripples(3, 9, 30, 980, 615, 800, { avoid: (x, y) => (y > 624 && y < 676 && x > 180 && x < 680) || (y > 690 && y < 742 && x > 480 && x < 920) || (x > 440 && x < 680 && y > 740) });
        t += boat(560, 792, 0.6, false, { sail: false });
        const l = ridge([[-20, 800], [150, 772], [330, 836], [470, 910], [560, 1040]]), r = ridge([[600, 1040], [716, 936], [860, 884], [1020, 862]]);
        t += l.s + r.s;
        t += pine(262, 930, 1.05) + pine(105, 880, 1.5, { tiers: 3 });
        t += rock(880, 950, 180, 100, 6) + tuft(760, 1000, 1.3) + cattail(690, 990, 170, -14) + cattail(722, 996, 130, 10);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-cipressi', title: 'La campagna con i cipressi', level: 2, text: 'Colline dolci, una strada bianca e i cipressi in fila fino alla casa.',
      make() {
        let t = sunRays(850, 146, 58, 12, 42, 22) + cloud(210, 190, 320, 86, 2) + cloud(540, 108, 220, 60, 5) + birds([[640, 250, 0.9], [710, 286, 0.7]]);
        const h1 = ridge([[-20, 470], [200, 436], [430, 474], [690, 410], [1020, 464]]);
        t += h1.s;
        for (const [x, s] of [[560, 0.36], [604, 0.42], [800, 0.44], [846, 0.36]]) t += cypress(x, h1.y(x) + 8, s);
        t += A.path('M640 430L640 372L700 340L760 372L760 430Z') + A.path('M624 380L700 334L776 380L776 364L700 318L624 364Z') + A.rect(690, 392, 22, 38, 0, 'fill="#111"');
        const h2 = ridge([[-20, 590], [250, 532], [520, 586], [800, 524], [1020, 560]]);
        t += h2.s + inside(h2.d, A.open(follow(h2, 44, -40, 1040)) + A.open(follow(h2, 96, -40, 1040)));
        const h3 = ridge([[-20, 740], [300, 690], [640, 744], [1020, 676]]);
        let rows = '';
        for (let i = 0; i <= 8; i++) rows += A.open(`M420 610L${n(-160 + i * 150)} 1040`);
        t += h3.s + inside(h3.d, rows);
        const h4 = ridge([[-20, 902], [360, 846], [700, 900], [1020, 846]]);
        t += h4.s + inside(h4.d, A.path(ribbonD([[250, 1040, 230], [380, 960, 150], [560, 905, 90], [690, 880, 56], [800, 850, 30]])));
        for (const [x, y, s] of [[905, 880, 0.62], [830, 912, 0.82], [716, 958, 1.1]]) t += cypress(x, y, s);
        t += tree(120, 930, 1.05, { seed: 5 }) + tuft(350, 930, 1) + tuft(560, 1000, 1.3, true) + tuft(940, 1000, 1.2);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-faro', title: 'Il faro sulla scogliera', level: 1, ref: 'Salmo 119,105', text: 'Una luce sopra gli scogli indica la strada alle barche.',
      make() {
        let t = cloud(200, 226, 300, 82, 3) + cloud(450, 440, 240, 62, 5);
        t += A.path('M736 252L-20 110L-20 310Z') + A.path('M736 252L1020 176L1020 300Z');
        t += birds([[330, 500, 1], [420, 470, 0.8], [600, 150, 0.9, true]]);
        t += sea(610) + boat(200, 716, 0.86, false);
        t += ripples(6, 9, 20, 520, 640, 800, { avoid: (x, y) => Math.abs(x - 200) < 170 && y < 760 });
        const cliff = ridge([[400, 1040], [452, 930], [520, 900], [548, 790], [610, 760], [628, 664], [690, 612], [800, 600], [900, 620], [1020, 584]], { sharp: true, sag: 0.02 });
        t += cliff.s + inside(cliff.d, A.open('M548 790C600 800 640 840 700 836C760 832 800 880 1040 870M628 664C680 670 720 700 780 696C850 692 900 740 1040 730M452 930C520 940 560 980 640 976C720 972 800 1010 1040 1000'));
        t += house(596, 636, 92, 60, { door: 0.3, dw: 24, win: [[0.72, 0.56]], ws: 22 }) + A.path('M584 582L642 546L700 582L700 568L642 530L584 568Z');
        const tw = 'M690 610L708 304L772 304L790 610Z';
        t += A.path(tw) + inside(tw, A.open('M680 380L800 380M680 456L800 456M680 532L800 532'));
        t += A.rect(690, 282, 100, 22) + A.rect(704, 218, 72, 64) + A.open('M728 218L728 282M752 218L752 282') + A.path('M694 218L740 172L786 218Z') + A.dot(740, 166, 7);
        t += A.path('M722 610L722 566A18 18 0 0 1 758 566L758 610Z');
        t += A.waves(884, 15, 170, 1030, 30) + A.waves(952, 19, 210, 1030, 120);
        t += rock(300, 912, 150, 76, 4);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-monte-tabor', title: 'Il monte Tabor', level: 2, ref: 'Matteo 17,1-2', text: 'Su un alto monte il volto di Gesù brillò come il sole.',
      make() {
        let t = A.rays(500, 250, 16, 0) + A.circle(500, 250, 176);
        t += cloud(500, 318, 400, 104, 4, 6);
        const tab = ridge([[-20, 650], [140, 626], [300, 506], [420, 392], [500, 360], [580, 392], [700, 506], [860, 626], [1020, 650]]);
        t += tab.s;
        for (const [x, y, w] of [[384, 506, 44], [520, 452, 50], [640, 524, 42], [468, 574, 54], [300, 598, 44], [706, 610, 50], [584, 600, 40]]) t += A.path(puffD(x, y, w, w * 0.62, 8, x));
        const plain = ridge([[-20, 700], [300, 668], [700, 700], [1020, 666]]);
        let f = '';
        for (const x of [-260, 60, 380, 620, 940, 1260]) f += A.open(`M500 560L${x} 1040`);
        t += plain.s + inside(plain.d, f + A.open(follow(plain, 70, -40, 1040)));
        const near = ridge([[-20, 880], [320, 838], [660, 884], [1020, 840]]);
        t += near.s + olive(150, 930, 1.15, { seed: 6 }) + olive(860, 920, 1.05, { flip: true, seed: 2 });
        t += rock(480, 970, 130, 66, 4) + tuft(350, 960, 1.1) + tuft(650, 980, 1.2, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-mar-morto', title: 'Il Mar Morto', level: 1, text: 'Un mare così salato che tutto galleggia: il sale fa cristalli a cubo e funghi bianchi nell’acqua.',
      make() {
        let t = halos(200, 170, [118, 66]) + stratus(650, 150, 330, 44) + stratus(820, 268, 240, 38) + birds([[450, 226, 0.9], [520, 260, 0.7]]);
        const moab = ridge([[-20, 420], [120, 380], [300, 398], [470, 356], [640, 386], [800, 350], [1020, 386]]);
        t += moab.s + gullies(moab, [120, 300, 470, 640, 800, 940], 50);
        t += sea(472) + A.ellipse(360, 524, 200, 15) + A.ellipse(730, 560, 170, 15);
        t += ripples(8, 8, 30, 980, 500, 640, { avoid: (x, y) => (y > 498 && y < 550 && x > 120 && x < 600) || (y > 534 && y < 586 && x > 520 && x < 940) || (x > 400 && y > 590) });
        const salt = (x, y, s) => A.ellipse(x, y, 104 * s, 22 * s) + A.path(`M${n(x - 30 * s)} ${n(y)}C${n(x - 24 * s)} ${n(y - 30 * s)} ${n(x - 22 * s)} ${n(y - 62 * s)} ${n(x - 42 * s)} ${n(y - 90 * s)}L${n(x + 42 * s)} ${n(y - 90 * s)}C${n(x + 22 * s)} ${n(y - 62 * s)} ${n(x + 24 * s)} ${n(y - 30 * s)} ${n(x + 30 * s)} ${n(y)}Z`) +
          A.path(`M${n(x - 82 * s)} ${n(y - 94 * s)}Q${n(x - 90 * s)} ${n(y - 120 * s)} ${n(x - 62 * s)} ${n(y - 128 * s)}L${n(x + 62 * s)} ${n(y - 128 * s)}Q${n(x + 90 * s)} ${n(y - 120 * s)} ${n(x + 82 * s)} ${n(y - 94 * s)}Q${n(x + 68 * s)} ${n(y - 66 * s)} ${n(x + 54 * s)} ${n(y - 92 * s)}Q${n(x + 40 * s)} ${n(y - 62 * s)} ${n(x + 26 * s)} ${n(y - 92 * s)}Q${n(x + 12 * s)} ${n(y - 68 * s)} ${n(x - 2 * s)} ${n(y - 92 * s)}Q${n(x - 16 * s)} ${n(y - 62 * s)} ${n(x - 30 * s)} ${n(y - 92 * s)}Q${n(x - 44 * s)} ${n(y - 68 * s)} ${n(x - 56 * s)} ${n(y - 92 * s)}Q${n(x - 68 * s)} ${n(y - 70 * s)} ${n(x - 82 * s)} ${n(y - 94 * s)}Z`);
        t += salt(500, 690, 0.8) + salt(690, 770, 1.15) + salt(880, 880, 1.6);
        t += A.path(arcs([[-20, 736], [70, 732], [150, 754], [232, 790], [304, 842], [366, 904], [414, 970], [440, 1044]], 0.56) + 'L-20 1044Z');
        t += A.path(arcs([[-20, 850], [50, 846], [116, 870], [176, 912], [224, 966], [252, 1044]], 0.56) + 'L-20 1044Z');
        t += cube(250, 900, 44) + cube(330, 980, 52) + cube(150, 850, 36);
        for (const [x, y, r] of [[70, 800, 20], [60, 930, 22], [130, 990, 19], [200, 1000, 18]]) t += A.circle(x, y, r);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-inverno', title: 'L’inverno', level: 2, ref: 'Salmo 147,16', text: 'Dio fa scendere la neve come lana: tutto diventa bianco e silenzioso.',
      make() {
        let t = halos(160, 150, [112, 60]);
        for (const [x, y, r] of [[330, 90, 22], [470, 200, 20], [600, 80, 24], [760, 190, 21], [900, 90, 22], [940, 300, 20], [300, 290, 21], [90, 330, 20], [640, 320, 22]]) t += spark(x, y, r, 0.24);
        const far = ridge([[-20, 480], [150, 430], [330, 470], [520, 410], [720, 458], [880, 420], [1020, 450]]);
        t += treeline(-30, 1030, (x) => far.y(x) - 8, 56, 46, 3) + far.s;
        const mid = ridge([[-20, 610], [220, 566], [480, 616], [760, 566], [1020, 606]]);
        t += mid.s;
        t += A.path(puffD(752, 420, 26, 20, 7, 2)) + A.path(puffD(782, 366, 34, 26, 8, 4)) + A.path(puffD(826, 300, 44, 32, 9, 6));
        t += A.rect(724, 452, 34, 70) + A.rect(560, 520, 190, 96) + A.path('M560 520L655 448L750 520Z') + A.path('M532 530L655 430L778 530L778 502L655 398L532 502Z');
        t += A.path(archD(610, 616, 40, 70)) + A.rect(674, 546, 50, 44) + A.open('M699 546L699 590M674 568L724 568');
        t += pine(470, mid.y(470) + 44, 1) + pine(900, mid.y(900) + 36, 0.9);
        const near = ridge([[-20, 826], [300, 776], [620, 836], [1020, 786]]);
        t += near.s + fence(560, 930, 980, 900, 5, 76) + bareTree(170, 900, 1.6) + rock(400, 940, 150, 60, 4) + rock(760, 1000, 120, 50, 7);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-grotta', title: 'La grotta di Betlemme', level: 2, ref: 'Luca 2,7', text: 'In una grotta, fuori dal paese, c’era posto: una mangiatoia e un po’ di paglia.',
      make() {
        let t = A.rays(540, 290, 12, 15) + A.star(540, 290, 96, 32, 8, 0);
        for (const [x, y] of [[330, 420], [700, 470], [390, 300], [760, 330]]) t += star(x, y, 19);
        const far = ridge([[100, 650], [330, 606], [520, 640], [700, 596], [920, 650]]);
        t += far.s + village(336, 720, 660, { rows: 3, seed: 5, m: 15 });
        const g = ridge([[100, 716], [400, 690], [640, 716], [920, 690]]);
        t += g.s + cypress(300, 720, 0.5) + cypress(760, 716, 0.56) + olive(690, 760, 0.5, { seed: 3 });
        const frame = 'M-20 -20L1020 -20L1020 1030L-20 1030ZM' + seg([[850, 1030], [836, 900], [872, 760], [840, 640], [866, 520], [800, 420], [760, 300], [650, 286], [560, 220], [450, 262], [350, 300], [300, 400], [210, 470], [228, 600], [170, 720], [206, 860], [190, 1030]]) + 'Z';
        t += A.path(frame) + inside(frame, A.open('M836 900L920 860L1040 880M840 640L930 600L960 500L1040 470M800 420L880 330L1040 300M650 286L700 160L680 60L720 -40M450 262L420 150L330 90L340 -40M300 400L190 330L120 200L-40 160M228 600L110 560L-40 600M206 860L100 820L-40 850M560 220L540 100M872 760L960 740M170 720L80 700'));
        t += A.path('M-20 1030L-20 890C200 852 380 872 520 862C700 852 860 872 1020 892L1020 1030Z');
        const k = A.at(520, 900, 1.25);
        t += k.band('M-60 -70L50 14M60 -70L-50 14', 13) + k.path('M-96 -96L96 -96L76 -44L-76 -44Z') + thin(k.open('M-84 -70L84 -70'));
        t += k.path(puffD(0, -106, 92, 24, 11, 6));
        t += sheep(250, 960, 1.25, false) + sheep(800, 950, 1.1, true, true) + jar(690, 900, 1) + A.path(puffD(360, 1000, 90, 34, 9, 3));
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-lago-galilea', title: 'Il lago di Galilea', level: 2, ref: 'Matteo 4,18', text: 'Sulla riva del lago i pescatori asciugano le reti e tirano in secco le barche.',
      make() {
        let t = sunRays(850, 140, 58, 14, 42, 22) + cloud(240, 190, 320, 86, 3) + cloud(570, 108, 230, 62, 6) + birds([[400, 300, 1], [480, 262, 0.8], [650, 310, 0.7, true]]);
        const golan = ridge([[-20, 432], [160, 390], [340, 412], [520, 370], [700, 400], [860, 374], [1020, 402]]);
        t += golan.s + gullies(golan, [90, 250, 430, 610, 780, 940], 44);
        t += sea(470) + boat(300, 520, 0.44, false) + boat(640, 640, 0.9, true);
        t += ripples(5, 12, 20, 980, 496, 760, { avoid: (x, y) => (Math.abs(x - 300) < 90 && y < 560) || (Math.abs(x - 640) < 170 && y < 690) });
        const shore = ridge([[-20, 800], [200, 772], [420, 804], [640, 856], [840, 836], [1020, 866]]);
        t += shore.s;
        t += A.open('M110 930L110 664M392 950L392 676', 'stroke-width="9"') + mesh('M110 690Q250 746 392 700L392 880Q250 916 110 870Z', 110, 392, 680, 920, 92);
        t += boat(800, 946, 1.2, true, { sail: 'giu' });
        t += basket(520, 960, 1.1) + A.fish(500, 872, 0.9, false) + A.fish(548, 880, 0.8, true);
        t += rocks(230, 980, 0.7, 3) + tuft(40, 960, 1.2) + cattail(980, 960, 190, -14) + cattail(946, 980, 150, 8);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-giordano', title: 'Il Giordano tra le canne', level: 2, ref: 'Matteo 3,13', text: 'Il fiume scende lento tra le canne: qui Giovanni battezzava.',
      make() {
        let t = sunRays(140, 136, 54, 12, 40, 22) + cloud(470, 170, 300, 80, 4) + cloud(850, 110, 230, 62, 2) + A.dove(700, 330, 0.62, true, false);
        const far = ridge([[-20, 452], [180, 402], [380, 442], [600, 392], [800, 432], [1020, 398]]);
        t += far.s + gullies(far, [90, 280, 480, 700, 900], 56);
        const mid = ridge([[-20, 548], [260, 516], [520, 546], [780, 510], [1020, 540]]);
        t += mid.s + inside(mid.d, A.path(ribbonD([[380, 1050, 640], [430, 900, 440], [560, 790, 280], [640, 700, 176], [600, 630, 104], [520, 580, 60], [570, 520, 32]])));
        t += thin(A.open('M300 960q30 -14 60 0t60 0M420 860q24 -12 48 0t48 0M560 740q18 -9 36 0t36 0M520 1000q30 -14 60 0t60 0M560 650q14 -7 28 0t28 0'));
        t += palm(170, 620, 0.66, -24) + palm(380, 640, 0.8, 16) + palm(820, 616, 0.72, -12) + tree(60, 680, 0.5, { seed: 4 }) + tuft(690, 640, 0.9) + tuft(270, 650, 0.8, true) + tree(930, 668, 0.62, { seed: 8 });
        const l = ridge([[-20, 756], [120, 770], [236, 846], [296, 946], [320, 1044]]), r = ridge([[690, 1044], [750, 906], [856, 826], [1020, 792]]);
        t += l.s + r.s + rock(520, 940, 120, 48, 3) + rock(630, 884, 84, 36, 7);
        t += blade(60, 1000, 170, -30, 30) + cattail(100, 1000, 300, -16) + cattail(160, 1010, 250, 16) + blade(200, 1010, 150, 40, 30) + cattail(226, 1020, 190, 34);
        t += blade(960, 1000, 170, 26, 30) + cattail(900, 990, 290, 14) + cattail(840, 1000, 230, -18) + blade(790, 1010, 140, -36, 30) + tuft(940, 880, 1.1);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-sinai', title: 'Il monte Sinai', level: 2, ref: 'Esodo 19,20', text: 'Il popolo si accampò nel deserto, davanti al monte avvolto dalla nube.',
      make() {
        let t = A.rays(520, 210, 16, 11.25);
        const back = ridge([[-20, 600], [120, 470], [250, 560], [760, 560], [880, 450], [1020, 580]], { sharp: true });
        t += back.s + peakDeco(back, { facet: 1 });
        const m = ridge([[-20, 690], [150, 600], [290, 440], [380, 480], [524, 262], [650, 430], [730, 400], [860, 580], [1020, 660]], { sharp: true, sag: 0.1 });
        t += m.s + peakDeco(m, { facet: 1, crease: true, min: 30 });
        t += cloud(524, 318, 470, 132, 5, 7) + A.path('M430 318L396 392L424 392L392 470L470 372L440 372L462 318Z') + A.path('M610 318L590 372L612 372L590 432L648 356L622 356L640 318Z');
        const plain = ridge([[-20, 706], [300, 676], [620, 706], [1020, 668]]);
        t += plain.s + tent(150, 752, 0.56) + tent(360, 740, 0.5, true) + tent(700, 760, 0.6) + tent(900, 728, 0.5, true);
        t += acacia(540, 806, 0.5, { seed: 3 });
        const near = ridge([[-20, 880], [340, 846], [660, 890], [1020, 850]]);
        t += near.s + tent(250, 950, 1.1) + tent(770, 968, 1.2, true) + fire(510, 968, 0.9) + rock(60, 980, 110, 56, 2) + rock(960, 1000, 120, 60, 5);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-monte-ulivi', title: 'Il monte degli Ulivi', level: 2, ref: 'Luca 22,39', text: 'Di sera Gesù saliva tra gli ulivi a pregare, di fronte a Gerusalemme.',
      make() {
        let t = A.circle(800, 170, 132) + fullMoon(800, 170, 84) + starfield(7, 9, 30, 50, 620, 330, null, { big: 0.5 }) + stratus(250, 230, 300, 40);
        t += A.rect(470, 352, 150, 110) + A.rect(500, 316, 90, 40) + A.path(archD(545, 462, 40, 70)) + A.open('M470 392L620 392');
        t += tower(300, 480, 56, 110, { slits: [0.55] }) + tower(770, 486, 56, 104, { slits: [0.55] }) + wall(328, 742, 436, 490, { tw: 22, th: 18 });
        const zion = ridge([[-20, 530], [200, 482], [420, 466], [700, 474], [1020, 512]]);
        t += zion.s;
        const mid = ridge([[-20, 616], [300, 580], [600, 624], [1020, 574]]);
        t += mid.s + olive(180, 640, 0.5, { seed: 2 }) + olive(470, 650, 0.56, { seed: 5 }) + olive(830, 628, 0.52, { seed: 7 }) + cypress(650, 640, 0.5);
        const slope = ridge([[-20, 730], [250, 690], [500, 744], [760, 710], [1020, 756]]);
        t += slope.s + inside(slope.d, A.path(ribbonD([[560, 1044, 200], [520, 930, 130], [440, 840, 80], [470, 770, 46], [520, 720, 26]])));
        t += olive(330, 800, 0.8, { seed: 9, masses: true }) + olive(690, 790, 0.86, { seed: 4, masses: true, flip: true });
        t += olive(130, 940, 1.5, { seed: 6, masses: true }) + olive(880, 950, 1.45, { seed: 3, masses: true, flip: true });
        t += rocks(430, 970, 0.6, 5) + tuft(650, 965, 1.1) + tuft(300, 990, 1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-betlemme', title: 'Betlemme sulle colline', level: 3, ref: 'Michea 5,1', text: 'E tu, Betlemme, così piccola: da te uscirà il pastore del mio popolo.',
      make() {
        let t = A.rays(640, 196, 14, 6) + A.path('M640 178C520 140 300 86 -30 -16L-30 96C200 152 480 212 632 238Z') + A.open('M600 204C460 172 260 122 -30 40') + A.star(640, 196, 78, 28, 8, 0);
        t += starfield(3, 16, 20, 30, 980, 380, (x, y) => (Math.abs(x - 640) < 120 && Math.abs(y - 196) < 120) || (x < 660 && Math.abs(y - (40 + x * 0.25)) < 96), { gap: 110 });
        const far = ridge([[-20, 530], [220, 486], [430, 440], [620, 432], [820, 480], [1020, 510]]);
        t += far.s + village(250, 800, 520, { rows: 4, seed: 12, m: 16, lift: (x) => Math.pow((x - 520) / 280, 2) * 44 });
        const mid = ridge([[-20, 600], [250, 566], [520, 584], [800, 556], [1020, 600]]);
        t += mid.s + cypress(200, 620, 0.6) + cypress(246, 628, 0.5) + palm(860, 640, 0.6, 12) + olive(930, 650, 0.6, { seed: 3 });
        const field = ridge([[-20, 760], [300, 716], [620, 766], [1020, 724]]);
        t += field.s + tower(120, 790, 70, 130, { course: 30, slits: [0.5] });
        for (const [x, y, s, f, g] of [[330, 790, 0.7, false, true], [430, 812, 0.78, true, false], [600, 826, 0.74, false, false], [700, 850, 0.8, false, true], [860, 836, 0.76, true, false]]) t += sheep(x, y, s, f, g);
        const near = ridge([[-20, 900], [340, 866], [680, 906], [1020, 872]]);
        t += near.s + fire(500, 968, 1) + sheep(230, 980, 1.3, false, true) + sheep(800, 986, 1.25, true) + rock(660, 990, 110, 54, 3) + tuft(380, 980, 1.1) + tuft(940, 960, 1, true) + tuft(60, 960, 1.2);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-nazaret', title: 'Nazaret', level: 3, ref: 'Luca 2,51-52', text: 'Nel paese sulla collina Gesù cresceva in sapienza, età e grazia.',
      make() {
        let t = sunRays(130, 130, 54, 12, 40, 22) + cloud(430, 150, 300, 80, 4) + cloud(800, 100, 240, 64, 2) + birds([[620, 220, 0.9], [700, 250, 0.7]]);
        const far = ridge([[-20, 420], [200, 370], [460, 400], [720, 350], [1020, 400]]);
        t += far.s;
        const hill = ridge([[-20, 560], [180, 500], [400, 450], [640, 440], [860, 480], [1020, 540]]);
        t += hill.s + village(150, 900, 560, { rows: 5, seed: 7, m: 17, lift: (x) => Math.pow((x - 520) / 380, 2) * 60 });
        t += cypress(120, 600, 0.7) + cypress(930, 590, 0.66) + cypress(880, 600, 0.5);
        const ter = ridge([[-20, 640], [260, 610], [520, 626], [800, 600], [1020, 640]]);
        t += ter.s + inside(ter.d, A.open(follow(ter, 56, -40, 1040)) + A.open(follow(ter, 116, -40, 1040)));
        for (const [x, s] of [[90, 0.42], [300, 0.46], [520, 0.42], [730, 0.46], [930, 0.42]]) t += olive(x, ter.y(x) + 50, s, { seed: x });
        for (const [x, s] of [[190, 0.56], [420, 0.6], [640, 0.56], [850, 0.6]]) t += olive(x, ter.y(x) + 112, s, { seed: x + 1 });
        const near = ridge([[-20, 830], [300, 790], [640, 836], [1020, 800]]);
        t += near.s + inside(near.d, A.path(ribbonD([[520, 1044, 220], [500, 960, 150], [560, 880, 90], [540, 800, 50]])));
        t += well(210, 960, 1.15, { roof: true }) + jar(340, 968, 0.9) + jar(90, 975, 0.75);
        t += tree(840, 968, 1.25, { seed: 7, masses: true }) + flower(680, 980, 80, 26, { bend: 8 }) + flower(740, 990, 64, 24, { kind: 'tulip', bend: -8 }) + tuft(960, 980, 1.1);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-oasi', title: 'L’oasi nel deserto', level: 2, ref: 'Esodo 15,27', text: 'Dopo tanto deserto, dodici sorgenti e settanta palme: un’oasi per riposare.',
      make() {
        let t = halos(780, 170, [124]) + sunRays(780, 170, 58, 14, 38, 20) + birds([[300, 200, 1], [380, 240, 0.8]]);
        const d1 = ridge([[-20, 470], [200, 410], [440, 470], [700, 420], [1020, 460]]);
        t += d1.s + inside(d1.d, A.open('M200 410C250 450 224 500 290 570M700 420C750 460 730 510 790 570'));
        const d2 = ridge([[-20, 590], [280, 540], [560, 590], [820, 546], [1020, 580]]);
        t += d2.s + tent(150, 660, 0.7) + tent(880, 650, 0.62, true);
        t += palm(300, 722, 0.86, -56) + palm(750, 722, 0.9, 56) + palm(520, 696, 1.24, 6, { nuts: true });
        t += A.path(blob([[280, 740], [420, 706], [600, 704], [750, 734], [716, 792], [520, 812], [350, 796]]));
        t += thin(A.open('M400 746q20 -10 40 0t40 0M560 764q20 -10 40 0t40 0M470 780q16 -8 32 0t32 0'));
        t += bush(270, 770, 110, 40, 3) + bush(770, 766, 100, 38, 8) + tuft(520, 838, 0.9);
        const near = ridge([[-20, 860], [330, 836], [660, 870], [1020, 840]]);
        t += near.s + well(180, 960, 1.1) + jar(300, 970, 0.85) + camel(790, 968, 1.1, true, { load: true }) + rock(520, 980, 120, 56, 4) + tuft(420, 960, 1) + tuft(620, 950, 0.9, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-grano', title: 'I campi di grano', level: 3, ref: 'Giovanni 4,35', text: 'Alzate gli occhi e guardate i campi: già biondeggiano per la mietitura.',
      make() {
        let t = A.rays(170, 150, 14, 0, 1600, 0) + A.circle(170, 150, 76) + cloud(560, 180, 300, 80, 3) + cloud(860, 110, 220, 60, 6) + birds([[420, 300, 0.9], [500, 330, 0.7]]);
        const far = ridge([[-20, 440], [240, 400], [520, 436], [800, 392], [1020, 430]]);
        t += far.s + tree(760, far.y(760) + 30, 0.56, { seed: 4 }) + house(840, far.y(840) + 26, 90, 54, { door: 0.3, dw: 16, win: [[0.72, 0.6]], ws: 12 }) + A.path('M830 386L885 350L940 386L940 372L885 334L830 372Z');
        const field = ridge([[-20, 530], [300, 506], [700, 530], [1020, 500]]);
        let rows = '';
        for (let i = 0; i <= 9; i++) rows += A.open(`M500 430L${n(-400 + i * 200)} 1040`);
        t += field.s + inside(field.d, rows) + sheaf(210, 640, 0.56) + sheaf(600, 620, 0.5) + sheaf(840, 650, 0.62);
        const near = ridge([[-20, 800], [320, 770], [680, 804], [1020, 776]]);
        t += near.s;
        for (const [x, h, lean, s] of [[80, 300, 30, 1.25], [210, 360, -24, 1.4], [350, 290, 34, 1.2], [490, 370, -10, 1.45], [630, 300, 28, 1.25], [770, 360, -30, 1.4], [910, 300, 20, 1.3]]) t += wheat(x, 1040, h, lean, s);
        t += flower(280, 1020, 110, 32, { k: 5, bend: -10 }) + flower(560, 1024, 96, 30, { k: 5, bend: 12 }) + flower(840, 1020, 104, 32, { k: 5, bend: -8 }) + butterfly(400, 600, 0.8, 24);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-vigna', title: 'La vigna a terrazze', level: 3, ref: 'Isaia 5,1-2', text: 'Il mio amico aveva una vigna su un colle: la vangò, vi costruì una torre e scavò un tino.',
      make() {
        let t = sunRays(860, 130, 54, 12, 38, 20) + cloud(520, 150, 280, 76, 5) + birds([[660, 250, 0.8], [730, 280, 0.6]]);
        const far = ridge([[-20, 420], [260, 380], [560, 410], [840, 370], [1020, 400]]);
        t += far.s;
        t += tower(700, 440, 64, 120, { course: 26, slits: [0.5] });
        const hill = ridge([[-20, 600], [200, 524], [450, 440], [700, 408], [900, 446], [1020, 486]]);
        t += hill.s;
        const offs = [62, 130, 206, 290, 384];
        t += inside(hill.d, offs.map((o) => A.open(follow(hill, o, -40, 1040))).join(''));
        offs.forEach((o, j) => { const w = 40 + j * 8; t += vines(j + 1, 30 + (j % 2) * w * 0.7, 990, (x) => hill.y(x) + o - 9, w); });
        const k = A.at(840, 1000, 1.2), vat = 'M-90 -130L90 -130L78 0L-78 0Z';
        t += k.path(vat) + inside(k.d(vat), k.open('M-60 -140L-52 10M-30 -140L-26 10M0 -140L0 10M30 -140L26 10M60 -140L52 10')) + k.path('M-96 -104L96 -104L94 -84L-94 -84Z') + k.path('M-86 -38L86 -38L84 -18L-84 -18Z') + k.ellipse(0, -130, 90, 20);
        t += basket(600, 1000, 1.15) + grapes(560, 880, 16, 3) + grapes(622, 876, 16, 3);
        t += A.band('M-20 130C120 150 260 110 420 150', 16) + vineLeaf(110, 150, 1.15, 110) + vineLeaf(290, 132, 1.2, 80) + vineLeaf(404, 156, 1, 20) + vineLeaf(30, 120, 1, 200);
        t += A.open('M190 140L190 190M330 134L330 180') + grapes(190, 186, 19, 4) + grapes(330, 176, 17, 4);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-uliveto', title: 'L’uliveto', level: 3, ref: 'Salmo 52,10', text: 'Io sono come un ulivo verdeggiante nella casa di Dio.',
      make() {
        let t = sunRays(140, 130, 54, 12, 40) + cloud(470, 160, 300, 80, 4) + cloud(830, 110, 240, 64, 2) + birds([[620, 250, 0.9], [700, 280, 0.7]]);
        const far = ridge([[-20, 420], [220, 380], [480, 410], [740, 366], [1020, 410]]);
        t += far.s + village(560, 820, 420, { rows: 2, seed: 9, m: 15 });
        const r1 = ridge([[-20, 500], [260, 470], [540, 496], [800, 462], [1020, 492]]);
        t += r1.s;
        for (const [x, s] of [[70, 0.4], [230, 0.44], [400, 0.4], [570, 0.44], [740, 0.4], [910, 0.44]]) t += olive(x, r1.y(x) + 44, s, { seed: x });
        const r2 = ridge([[-20, 620], [300, 590], [620, 624], [1020, 586]]);
        t += r2.s + stoneBand(r2, -30, 56, -30, 1030, 70, 4);
        for (const [x, s] of [[150, 0.72], [420, 0.78], [690, 0.74], [930, 0.7]]) t += olive(x, r2.y(x) + 150, s, { seed: x + 2 });
        const r3 = ridge([[-20, 830], [330, 800], [660, 836], [1020, 806]]);
        t += r3.s + olive(170, 966, 1.5, { seed: 6, masses: true }) + ladder(330, 990, 250, 700, 56, 6);
        t += olive(860, 960, 1.4, { seed: 3, masses: true, flip: true });
        t += basket(500, 990, 1.1) + basket(650, 1000, 0.9);
        for (const [x, y] of [[466, 906], [500, 898], [534, 906], [483, 884], [517, 884]]) t += A.circle(x, y, 17);
        for (const [x, y] of [[626, 922], [654, 916], [680, 924]]) t += A.circle(x, y, 15);
        t += jar(760, 1000, 0.95) + tuft(410, 960, 1.1) + tuft(40, 990, 1.1);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-pascolo', title: 'Il pascolo con il gregge', level: 2, ref: 'Salmo 23,2', text: 'Su pascoli erbosi mi fa riposare, ad acque tranquille mi conduce.',
      make() {
        let t = sunRays(850, 136, 56, 12, 42) + cloud(250, 180, 320, 86, 3) + cloud(580, 104, 230, 62, 6) + birds([[420, 300, 0.9], [500, 270, 0.7]]);
        const far = ridge([[-20, 450], [200, 400], [430, 440], [680, 390], [1020, 440]]);
        t += far.s + gullies(far, [200, 680], 40);
        const mid = ridge([[-20, 560], [260, 520], [540, 560], [820, 516], [1020, 550]]);
        t += mid.s + tree(140, mid.y(140) + 40, 0.62, { seed: 3 }) + tree(240, mid.y(240) + 50, 0.5, { seed: 8 });
        for (const [x, y, s, f, g] of [[430, 610, 0.56, false, true], [540, 630, 0.6, true, false], [660, 606, 0.56, false, false], [790, 624, 0.6, true, true]]) t += sheep(x, y, s, f, g);
        const g1 = ridge([[-20, 700], [300, 664], [640, 706], [1020, 668]]);
        t += g1.s + inside(g1.d, A.path(ribbonD([[250, 1050, 330], [330, 950, 240], [470, 880, 170], [560, 810, 110], [520, 750, 70], [470, 700, 40], [520, 660, 22]])));
        t += thin(A.open('M300 960q24 -12 48 0t48 0M430 880q20 -10 40 0t40 0M500 790q14 -7 28 0t28 0'));
        t += tree(870, 850, 1.3, { seed: 5, masses: true });
        for (const [x, y, s, f, g] of [[700, 800, 0.9, false, true], [130, 790, 0.86, true, false], [250, 850, 1, false, true]]) t += sheep(x, y, s, f, g);
        t += sheep(680, 960, 1.35, true, true) + sheep(900, 985, 1.2, false);
        t += rock(560, 990, 110, 50, 4) + tuft(60, 960, 1.2) + tuft(170, 990, 1, true) + flower(420, 1010, 76, 26, { bend: -8 }) + flower(790, 1014, 60, 22, { kind: 'tulip', bend: 6 });
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-tende-notte', title: 'Le tende nella notte', level: 2, ref: 'Numeri 24,5', text: 'Come sono belle le tue tende, Giacobbe, sotto la luna del deserto!',
      make() {
        let t = A.circle(200, 190, 150) + moon(200, 190, 92, -24) + starfield(11, 12, 380, 40, 980, 400, null, { gap: 120, big: 0.5 });
        const d1 = ridge([[-20, 520], [200, 470], [440, 520], [700, 462], [1020, 510]]);
        t += d1.s + inside(d1.d, A.open('M700 462C760 506 730 560 800 640'));
        t += palm(880, d1.y(880) + 60, 0.74, -20);
        const d2 = ridge([[-20, 650], [280, 596], [560, 650], [820, 606], [1020, 640]]);
        t += d2.s + inside(d2.d, A.open('M280 596C340 640 310 700 380 780'));
        t += tent(170, 700, 0.66) + tent(520, 690, 0.56, true) + camel(800, 720, 0.74, true);
        const d3 = ridge([[-20, 830], [340, 790], [680, 836], [1020, 800]]);
        t += d3.s + tent(300, 960, 1.5);
        t += A.path(puffD(700, 760, 30, 22, 7, 2)) + A.path(puffD(736, 700, 38, 28, 8, 5)) + fire(690, 970, 1.25);
        t += jar(880, 980, 1.1) + rock(940, 1000, 110, 50, 4) + tuft(560, 990, 1.1) + tuft(60, 990, 1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-cielo-stellato', title: 'Il cielo stellato sul deserto', level: 3, ref: 'Genesi 15,5', text: 'Guarda il cielo e conta le stelle, se riesci a contarle.',
      make() {
        const mid = (x) => 300 - 0.2 * x + 56 * Math.sin(x / 150), edge = (off) => { const p = []; for (let x = -30; x <= 1030; x += 53) p.push([x, mid(x) + off + 14 * Math.sin(x / 37 + off)]); return p; };
        const e1 = edge(-112), e2 = edge(112);
        let t = A.path('M' + seg(e1) + 'L' + seg(e2.slice().reverse()) + 'Z') + A.open(smooth(edge(-38))) + A.open(smooth(edge(38)));
        t += A.circle(830, 520, 132) + A.circle(830, 520, 100) + moon(830, 520, 70, 20);
        const nearMoon = (x, y) => Math.hypot(x - 830, y - 520) < 156, inBand = (x, y) => Math.abs(y - mid(x)) < 134;
        const r = A.rng(31);
        for (const [x, y] of scatter(5, 27, 20, 990, (x) => mid(x) - 92, (x) => mid(x) + 92, 1, 1, 86, nearMoon)) t += r() < 0.5 ? spark(x, y, 21) : star(x, y, 19, r.range(-0.3, 0.3));
        t += starfield(21, 62, 24, 24, 980, 680, (x, y) => inBand(x, y) || nearMoon(x, y) || (x < 320 && y > 550), { gap: 70, big: 0.62 });
        t += A.path('M300 660C230 620 150 590 60 574C150 610 220 646 286 690Z') + star(300, 672, 30, 0.2);
        const d1 = ridge([[-20, 760], [220, 716], [470, 764], [730, 710], [1020, 756]]);
        t += d1.s + inside(d1.d, A.open('M220 716C280 756 250 810 320 890M730 710C790 752 760 810 830 890'));
        t += acacia(560, d1.y(560) + 30, 0.6, { seed: 5 });
        const d2 = ridge([[-20, 880], [320, 836], [660, 886], [1020, 844]]);
        t += d2.s + inside(d2.d, A.open('M320 836C400 886 360 950 440 1050'));
        t += tent(760, 984, 1.15, true) + fire(500, 990, 0.9) + rocks(200, 990, 0.7, 3) + tuft(60, 980, 1.1) + tuft(960, 1000, 1.1, true);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-tempesta-lago', title: 'La tempesta sul lago', level: 2, ref: 'Marco 4,37', text: 'Si alzò una grande tempesta di vento e le onde si rovesciavano nella barca.',
      make() {
        let t = cloud(500, 130, 460, 120, 4, 6) + cloud(120, 150, 360, 110, 9, 5) + cloud(880, 150, 360, 110, 6, 5) + cloud(160, 250, 420, 130, 3, 6) + cloud(820, 240, 440, 130, 8, 6) + cloud(480, 300, 480, 150, 5, 7) + cloud(250, 370, 380, 110, 7, 6) + cloud(760, 380, 400, 110, 2, 6);
        t += A.path('M326 370L276 470L316 470L276 566L292 572L384 440L342 440L372 370Z') + A.path('M700 380L668 456L700 456L668 532L684 538L752 432L716 432L740 380Z');
        t += thin(A.open('M90 420L60 500M180 430L150 510M470 400L440 480M560 410L530 490M860 420L830 500M940 400L910 480M120 560L96 620M900 540L876 600M520 520L496 580'), 3.4);
        const far = ridge([[-20, 640], [200, 610], [480, 632], [760, 600], [1020, 630]]);
        t += far.s + cottage(60, 628, 90, 46, { door: false, roof: 36 }) + cottage(870, 606, 96, 50, { door: false, roof: 38 }) + tree(190, 630, 0.42, { seed: 5 });
        const w1 = ridge([[-20, 700], [110, 664], [230, 618], [330, 694], [470, 724], [600, 674], [720, 608], [820, 694], [940, 724], [1020, 684]]);
        t += w1.s + cloud(232, 626, 150, 42, 3, 4) + cloud(722, 616, 160, 44, 5, 4);
        t += `<g transform="rotate(-13 500 770)">${boat(500, 770, 1.25, false, { stays: false })}</g>`;
        const w2 = ridge([[-20, 810], [140, 780], [300, 810], [430, 860], [560, 810], [700, 780], [860, 840], [1020, 790]]);
        t += w2.s + cloud(700, 790, 190, 48, 2, 5) + cloud(130, 792, 170, 44, 6, 4);
        for (const [x, y] of [[250, 720], [300, 690], [760, 730], [810, 700], [420, 660], [90, 740], [940, 760], [600, 720]]) t += A.path(`M${x} ${y - 28}C${x + 20} ${y - 4} ${x + 18} ${y + 18} ${x} ${y + 20}C${x - 18} ${y + 18} ${x - 20} ${y - 4} ${x} ${y - 28}Z`);
        const w3 = ridge([[-20, 936], [200, 886], [380, 946], [560, 906], [760, 956], [900, 906], [1020, 936]]);
        t += w3.s + cloud(200, 900, 210, 52, 4, 5) + cloud(892, 918, 190, 48, 9, 5) + cloud(540, 916, 180, 46, 6, 5);
        t += thin(A.open('M60 730q30 14 60 0M880 750q30 14 60 0M330 1000q36 16 72 0M620 990q36 16 72 0'), 3.4);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-pescatori', title: 'Il villaggio dei pescatori', level: 3, ref: 'Matteo 4,13', text: 'Gesù andò ad abitare a Cafarnao, sulla riva del lago, tra le case dei pescatori.',
      make() {
        let t = sunRays(130, 120, 52, 12, 38) + cloud(420, 150, 280, 76, 4) + cloud(760, 100, 240, 64, 7) + birds([[300, 260, 0.9], [380, 230, 0.7], [560, 280, 0.8, true]]);
        const far = ridge([[-20, 400], [220, 366], [470, 392], [720, 356], [1020, 390]]);
        t += far.s + gullies(far, [120, 340, 600, 860], 36) + sea(440);
        t += boat(180, 500, 0.5, false) + ripples(4, 9, 20, 600, 470, 640, { avoid: (x, y) => Math.abs(x - 180) < 100 && y < 540 });
        t += house(760, 600, 130, 110, { door: 0.3, dw: 26, win: [[0.72, 0.62]], ws: 22, dome: 0.3 }) + house(880, 610, 150, 150, { door: false, win: [[0.3, 0.7], [0.7, 0.7], [0.3, 0.36], [0.7, 0.36]], ws: 22 });
        t += house(600, 640, 170, 130, { door: 0.7, dw: 30, win: [[0.26, 0.6]], ws: 24 }) + A.path('M588 510L782 510L782 492L588 492Z');
        t += palm(560, 650, 0.8, -20);
        const shore = ridge([[-20, 760], [160, 720], [330, 690], [480, 650], [620, 640], [1020, 650]]);
        t += shore.s;
        t += house(700, 800, 250, 190, { door: 0.24, dw: 46, win: [[0.62, 0.6], [0.86, 0.6]], ws: 34 }) + A.path('M686 610L964 610L964 588L686 588Z') + A.path('M840 800L840 772L862 772L862 744L884 744L884 716L906 716L906 688L928 688L928 660L950 660L950 800Z');
        t += A.path('M690 716L600 740L600 756L690 736Z') + A.open('M604 756L604 800M686 736L686 800');
        const pier = 'M330 700L520 740L470 800L-20 700L-20 652Z';
        t += A.open('M60 690L60 780M230 720L230 820M400 760L400 850', 'stroke-width="10"') + A.path(pier) + inside(pier, A.open('M40 640L-40 720M110 650L30 740M180 660L100 760M250 680L170 780M320 690L240 790M400 700L320 800M470 720L400 810'));
        t += boat(210, 900, 1.05, false, { sail: 'giu' }) + thin(A.open('M60 920q20 -10 40 0t40 0M330 940q20 -10 40 0t40 0'), 3);
        const fg = ridge([[380, 1044], [470, 940], [600, 880], [800, 850], [1020, 840]]);
        t += fg.s + A.open('M560 1000L560 820M800 990L800 800', 'stroke-width="9"') + mesh('M560 836Q680 880 800 820L800 950Q680 986 560 960Z', 560, 800, 810, 990, 70);
        t += basket(900, 990, 1) + A.fish(880, 908, 0.8, false) + A.fish(926, 914, 0.72, true) + jar(500, 1000, 0.9) + jar(450, 1010, 0.7);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-cascata', title: 'La cascata', level: 1, ref: 'Salmo 42,8', text: 'Un abisso chiama l’abisso al fragore delle tue cascate.',
      make() {
        let t = halos(850, 130, [100, 56]) + cloud(430, 150, 320, 86, 4) + birds([[150, 150, 1], [230, 190, 0.8]]);
        const back = ridge([[-20, 330], [200, 290], [420, 310], [600, 290], [800, 300], [1020, 270]]);
        t += back.s;
        t += A.path('M400 330L620 330L680 790L340 790Z') + thin(A.open('M450 350C440 480 430 600 424 700M500 350C500 480 496 600 494 720M556 350C562 480 572 600 580 700'), 3.4);
        const lc = ridge([[-20, 380], [150, 350], [300, 344], [404, 330], [392, 520], [350, 640], [330, 800]], { sharp: true, sag: 0 }), rc = ridge([[690, 800], [668, 640], [632, 500], [616, 330], [720, 346], [880, 340], [1020, 370]], { sharp: true, sag: 0 });
        t += lc.s + inside(lc.d, thin(A.open('M300 344C290 460 250 540 270 700M150 350C160 480 110 560 130 760'), 3.4)) + rc.s + inside(rc.d, thin(A.open('M720 346C730 470 770 560 750 720M880 340C870 480 920 560 900 780'), 3.4));
        t += tree(130, 368, 0.7, { seed: 3 }) + tree(880, 356, 0.76, { seed: 7 }) + pine(250, 350, 0.6) + pine(770, 346, 0.56);
        t += sea(790) + cloud(510, 830, 420, 100, 5, 7) + cloud(360, 850, 200, 60, 2, 4) + cloud(670, 850, 200, 60, 8, 4);
        t += ripples(3, 6, 60, 940, 880, 960, { far: 0.9, near: 1.1, gap: 180 });
        t += rocks(140, 960, 1.1, 4) + rocks(880, 970, 1, 8) + tuft(320, 996, 1.2) + tuft(700, 996, 1.2, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-cedri', title: 'La foresta di cedri', level: 1, ref: 'Salmo 92,13', text: 'Il giusto fiorirà come palma, crescerà come cedro del Libano.',
      make() {
        let t = halos(820, 160, [110, 62]) + cloud(280, 170, 300, 80, 5);
        const far = ridge([[-20, 470], [170, 330], [330, 440], [520, 290], [700, 430], [850, 350], [1020, 450]], { sharp: true });
        t += far.s + peakDeco(far, { snow: 0.34 });
        const mid = ridge([[-20, 600], [250, 560], [520, 600], [800, 556], [1020, 590]]);
        t += mid.s + cedar(400, mid.y(400) + 40, 0.6, { seed: 3 }) + cedar(640, mid.y(640) + 50, 0.7, { seed: 8 });
        const near = ridge([[-20, 820], [300, 780], [640, 826], [1020, 790]]);
        t += near.s + inside(near.d, A.path(ribbonD([[520, 1044, 200], [500, 950, 130], [540, 870, 76], [510, 800, 40]])));
        t += cedar(190, 940, 1.5, { seed: 5 }) + cedar(840, 950, 1.35, { seed: 2 });
        t += rock(620, 980, 120, 56, 4) + tuft(400, 966, 1.1);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-prato-fiorito', title: 'Il prato fiorito', level: 3, ref: 'Matteo 6,28', text: 'Guardate come crescono i gigli del campo: non faticano e non filano.',
      make() {
        let t = sunRays(850, 130, 54, 12, 40) + cloud(240, 170, 300, 80, 3) + cloud(560, 100, 220, 60, 6) + birds([[420, 250, 0.9], [500, 220, 0.7]]);
        const far = ridge([[-20, 440], [230, 396], [480, 430], [740, 384], [1020, 426]]);
        t += far.s;
        const mid = ridge([[-20, 560], [280, 520], [560, 560], [840, 516], [1020, 546]]);
        t += mid.s + tree(180, mid.y(180) + 60, 0.9, { seed: 4, masses: true }) + tree(820, mid.y(820) + 40, 0.56, { seed: 9 });
        const m2 = ridge([[-20, 700], [320, 664], [660, 704], [1020, 668]]);
        t += m2.s;
        for (const [x, y, s] of scatter(8, 12, 30, 970, (x) => m2.y(x) + 26, 760, 0.6, 0.8, 80)) t += A.open(`M${n(x)} ${n(y)}L${n(x)} ${n(y + 30 * s)}`) + A.circle(x, y - 12 * s, 14 * s);
        t += butterfly(330, 610, 0.9, -20) + butterfly(640, 640, 0.8, 24) + butterfly(500, 780, 1, 10);
        const fl = [[70, 980, 170, 40, 'bloom', 6, -10], [200, 1010, 240, 46, 'tulip', 0, 12], [330, 1000, 150, 38, 'bloom', 5, 10], [450, 1014, 220, 44, 'bell', 0, -14], [570, 1000, 160, 42, 'bloom', 7, 8], [700, 1014, 250, 46, 'tulip', 0, -10], [820, 1004, 170, 40, 'bloom', 6, 12], [940, 1014, 230, 44, 'bell', 0, 10]];
        for (const [x, y, h, r, kind, k, bend] of fl) t += flower(x, y, h, r, { kind, k, bend });
        t += tuft(140, 1004, 1.1) + tuft(390, 1010, 1, true) + tuft(640, 1010, 1.1) + tuft(880, 1010, 1, true) + butterfly(120, 700, 0.8, 30) + butterfly(860, 760, 0.9, -16);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-valle-fiume', title: 'La valle del fiume', level: 1, ref: 'Salmo 104,10', text: 'Tu mandi nelle valli acque sorgive perché scorrano tra i monti.',
      make() {
        let t = halos(500, 236, [150, 92]) + cloud(190, 150, 280, 76, 3) + cloud(830, 200, 240, 66, 6) + birds([[330, 310, 0.9], [660, 290, 0.8, true]]);
        const pk = ridge([[-20, 480], [220, 420], [380, 322], [500, 236], [620, 332], [780, 410], [1020, 470]], { sharp: true });
        t += pk.s + peakDeco(pk, { snow: 0.4, facet: 1 });
        t += A.path('M-20 590L1020 590L1020 1040L-20 1040Z');
        t += A.path('M-20 436C140 440 300 524 440 606C380 628 200 650 -20 660Z') + A.path('M1020 430C870 440 720 516 566 606C620 628 800 650 1020 660Z');
        t += A.path(ribbonD([[520, 1050, 380], [550, 950, 260], [468, 860, 176], [536, 780, 112], [478, 712, 72], [504, 654, 46], [502, 600, 30]]));
        t += thin(A.open('M500 980q24 -12 48 0t48 0M470 870q16 -8 32 0t32 0M510 786q12 -6 24 0'), 3);
        t += A.path('M-20 612C120 618 290 690 404 780C350 808 180 838 -20 848Z') + A.path('M1020 600C900 610 760 670 632 752C690 782 860 810 1020 820Z');
        for (const [x, y, s] of [[90, 690, 0.56], [200, 730, 0.62], [900, 690, 0.6]]) t += pine(x, y, s, { tiers: 2 });
        t += cottage(760, 740, 110, 56, { door: 0.3, dw: 20, win: [[0.72, 0.5]], ws: 18, roof: 44 });
        const nl = ridge([[-20, 812], [180, 810], [310, 880], [384, 968], [404, 1040]]), nr = ridge([[664, 1040], [704, 946], [804, 870], [1020, 838]]);
        t += nl.s + nr.s + pine(130, 960, 1.3) + rock(560, 960, 90, 40, 3) + rock(500, 884, 70, 30, 5) + tuft(290, 990, 1.1) + flower(880, 1000, 110, 34, { kind: 'tulip', bend: 8 }) + tuft(770, 1004, 1.1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-montagne-neve', title: 'Le montagne innevate', level: 2, ref: 'Salmo 36,7', text: 'La tua giustizia è come i monti più alti.',
      make() {
        let t = sunRays(140, 130, 52, 12, 38) + cloud(480, 120, 260, 70, 4) + cloud(860, 190, 240, 64, 7);
        const b = ridge([[-20, 420], [120, 300], [260, 400], [400, 240], [540, 380], [690, 210], [830, 370], [940, 290], [1020, 360]], { sharp: true });
        t += b.s + peakDeco(b, { snow: 0.4, facet: 1 });
        const f = ridge([[-20, 560], [100, 450], [230, 540], [520, 330], [760, 540], [900, 460], [1020, 540]], { sharp: true, sag: 0.1 });
        t += f.s + peakDeco(f, { snow: 0.34, facet: 1, crease: true });
        const mid = ridge([[-20, 660], [240, 620], [500, 664], [780, 616], [1020, 650]]);
        t += mid.s + treeline(-30, 420, (x) => mid.y(x) + 44, 64, 48, 5);
        for (const [x, s] of [[800, 0.7], [880, 0.56], [950, 0.74]]) t += pine(x, mid.y(x) + 40, s);
        t += cottage(520, 720, 180, 90, { door: 0.26, dw: 30, win: [[0.68, 0.5]], ws: 46, chimney: true, roof: 70 });
        const near = ridge([[-20, 850], [330, 810], [660, 856], [1020, 816]]);
        t += near.s + inside(near.d, A.path(ribbonD([[420, 1044, 180], [450, 950, 120], [520, 880, 70], [560, 820, 40]])));
        t += fence(620, 900, 1000, 870, 5, 70) + pine(130, 960, 1.4, { tiers: 4 }) + pine(280, 930, 0.9) + rock(760, 990, 110, 50, 4) + tuft(600, 990, 1.1);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-mulino', title: 'Il mulino e il ruscello', level: 2, text: 'L’acqua del ruscello fa girare la grande ruota del mulino.',
      make() {
        let t = sunRays(130, 130, 52, 12, 38) + cloud(450, 150, 280, 76, 4) + cloud(820, 110, 230, 62, 7) + birds([[300, 250, 0.9], [380, 280, 0.7]]);
        const far = ridge([[-20, 430], [240, 390], [500, 424], [760, 380], [1020, 420]]);
        t += far.s + tree(110, far.y(110) + 40, 0.5, { seed: 3 }) + tree(210, far.y(210) + 50, 0.62, { seed: 6 });
        const mid = ridge([[-20, 600], [280, 566], [560, 600], [1020, 570]]);
        t += mid.s;
        t += cottage(560, 720, 300, 220, { door: 0.74, dw: 56, win: [[0.74, 0.74]], ws: 52, chimney: true, roof: 120, thick: 22 });
        t += inside('M560 720L560 500L860 500L860 720Z', thin(stones(560, 860, 500, 720, 44, 76, 4), 3.4));
        t += A.path('M300 470L560 500L560 530L300 500Z') + A.open('M320 500L320 720M440 514L440 720', 'stroke-width="9"');
        t += wheel(470, 640, 150, 10);
        const bank = ridge([[-20, 760], [200, 740], [420, 780], [640, 760], [1020, 730]]);
        t += bank.s + inside(bank.d, A.path(ribbonD([[330, 1050, 420], [380, 950, 300], [470, 880, 200], [480, 820, 150], [450, 770, 120]])));
        t += thin(A.open('M300 980q24 -12 48 0t48 0M430 900q20 -10 40 0t40 0M440 830q16 -8 32 0'), 3) + rock(440, 990, 90, 40, 3) + rock(340, 920, 70, 30, 6);
        t += tree(946, 930, 1, { seed: 5, masses: true }) + cattail(110, 1000, 230, -14) + cattail(160, 1010, 190, 12) + blade(70, 1010, 140, -24, 30) + tuft(700, 960, 1.1) + flower(620, 1010, 90, 28, { bend: -8 }) + flower(770, 1016, 70, 24, { kind: 'tulip', bend: 8 });
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-giardino-fontana', title: 'Il giardino con la fontana', level: 3, ref: 'Cantico 4,15', text: 'Fontana che irrora i giardini, pozzo d’acque vive.',
      make() {
        let t = sunRays(860, 110, 48, 12, 36) + cloud(230, 130, 280, 74, 3) + birds([[540, 120, 0.8], [610, 150, 0.6]]);
        t += wall(-20, 1020, 330, 470, { course: 34, len: 70, tw: 30, th: 22 });
        t += A.path(archD(500, 470, 150, 230)) + A.path(archD(500, 470, 104, 190)) + thin(A.open('M500 290L500 470M448 380L552 380'), 3.4);
        for (const x of [150, 290, 710, 850]) t += cypress(x, 500, 0.8);
        const lawn = 'M-20 480L1020 480L1020 1030L-20 1030Z';
        t += A.path(lawn) + A.path('M440 480L560 480L640 1030L360 1030Z') + A.path('M-20 700L1020 700L1020 780L-20 780Z');
        for (const g of [-1, 1]) {
          t += A.path(`M${500 + g * 100} 520L${500 + g * 480} 520L${500 + g * 500} 670L${500 + g * 124} 670Z`);
          for (const [dx, dy] of [[180, 600], [280, 580], [380, 606], [460, 590]]) t += bloom(500 + g * dx, dy, 32, 6, dx);
          t += A.path(`M${500 + g * 150} 810L${500 + g * 520} 810L${500 + g * 520} 1030L${500 + g * 190} 1030Z`);
          for (const [dx, dy, r] of [[250, 880, 40], [370, 900, 44], [470, 870, 38], [300, 980, 44], [430, 990, 40]]) t += bloom(500 + g * dx, dy, r, dx % 3 ? 6 : 8, dx);
        }
        t += A.ellipse(500, 760, 210, 70) + A.ellipse(500, 752, 176, 52);
        t += A.path('M470 752L478 640L522 640L530 752Z') + A.ellipse(500, 640, 96, 26) + A.path('M404 640Q500 700 596 640Z') + A.path('M484 628L490 560L510 560L516 628Z') + A.ellipse(500, 560, 52, 15) + A.path('M448 560Q500 596 552 560Z');
        t += A.path('M500 548C470 500 478 470 500 440C522 470 530 500 500 548Z') + thin(A.open('M452 566C430 600 430 630 440 660M548 566C570 600 570 630 560 660M410 650C380 690 380 720 392 746M590 650C620 690 620 720 608 746'), 3.4);
        t += A.dove(250, 300, 0.42, false, false) + A.dove(760, 280, 0.42, true, false);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-scogliera', title: 'La scogliera', level: 1, ref: 'Salmo 93,4', text: 'Più potente delle onde del mare, potente nell’alto è il Signore.',
      make() {
        let t = halos(160, 170, [112, 62]) + cloud(520, 180, 300, 80, 4) + cloud(850, 110, 220, 60, 7) + birds([[330, 300, 1], [420, 262, 0.8], [640, 320, 0.9, true]]);
        t += sea(520);
        const c3 = 'M1030 430L800 440C770 444 760 470 764 520L1030 520Z', c2 = 'M1030 470L690 486C650 492 636 530 646 600L650 640L1030 640Z';
        t += A.path(c3) + A.path(c2) + thin(A.open('M760 500L760 630M860 494L866 630M950 490L946 630'), 3.4);
        t += A.path('M560 640C552 610 570 580 590 590C610 600 612 624 606 640Z') + A.path('M470 700C460 660 480 620 506 630C530 640 536 676 528 700Z');
        t += boat(190, 640, 0.66, false) + ripples(5, 9, 20, 620, 550, 780, { avoid: (x, y) => (x > 430 && y > 590 && y < 720) || (Math.abs(x - 190) < 130 && y < 700) });
        const c1 = 'M1030 560L560 590C500 600 470 650 480 760L470 1030L1030 1030Z';
        t += A.path(c1) + inside(c1, A.open('M470 800C600 780 800 800 1040 770') + thin(A.open('M600 610C590 680 610 740 600 790M740 600C750 680 730 740 742 786M880 596C870 680 890 740 884 780'), 3.4));
        t += A.waves(830, 16, 180, 1030, 20) + A.waves(910, 20, 220, 1030, 120) + A.waves(980, 20, 240, 1030, 40);
        t += tuft(700, 588, 0.8) + tuft(900, 578, 0.9, true) + tree(820, 590, 0.5, { seed: 3 });
        t += rocks(380, 880, 0.9, 4) + rock(170, 960, 130, 60, 7);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-primavera', title: 'La primavera', level: 3, ref: 'Cantico 2,11-12', text: 'L’inverno è passato, i fiori sono apparsi nei campi e torna il canto degli uccelli.',
      make() {
        let t = sunRays(140, 130, 54, 12, 40) + cloud(470, 140, 280, 76, 4) + cloud(830, 200, 240, 64, 7) + birds([[620, 110, 0.9], [700, 150, 0.7], [330, 250, 0.8, true]]);
        const far = ridge([[-20, 450], [230, 404], [480, 440], [740, 392], [1020, 436]]);
        t += far.s + tree(560, far.y(560) + 40, 0.5, { seed: 2 }) + tree(650, far.y(650) + 46, 0.62, { seed: 7 });
        const mid = ridge([[-20, 580], [280, 540], [560, 584], [840, 536], [1020, 566]]);
        t += mid.s + sheep(420, 650, 0.8, false, true) + sheep(540, 676, 0.66, true);
        const k = A.at(810, 900, 1.5), crown = k.d(puffD(0, -250, 150, 120, 13, 4));
        t += k.path('M-24 3C-16 -30 -12 -80 -16 -128L-46 -170L-28 -180L-4 -146L0 -200L18 -200L14 -140L42 -176L56 -164L20 -116C16 -76 18 -30 28 3Q1 10 -24 3Z') + A.path(crown);
        for (const [x, y] of scatter(9, 13, 640, 990, 400, 650, 1, 1, 66, (x, y) => Math.pow((x - 810) / 190, 2) + Math.pow((y - 525) / 150, 2) > 1)) t += A.circle(x, y, 19) + A.dot(x, y, 4);
        const near = ridge([[-20, 760], [300, 724], [620, 766], [1020, 736]]);
        t += near.s + inside(near.d, A.path(ribbonD([[160, 1050, 260], [240, 960, 190], [380, 890], [470, 830, 90], [440, 770, 56], [470, 720, 30]].map((p) => (p.length === 2 ? [p[0], p[1], 130] : p)))));
        t += thin(A.open('M200 980q20 -10 40 0t40 0M350 900q16 -8 32 0t32 0M440 810q12 -6 24 0'), 3);
        t += butterfly(300, 640, 0.8, -20) + butterfly(620, 760, 0.9, 20) + butterfly(120, 520, 0.7, 30);
        const fl = [[420, 1010, 150, 36, 'bloom', 6, 10], [520, 1016, 210, 40, 'tulip', 0, -10], [620, 1010, 140, 34, 'bloom', 5, 8], [60, 900, 110, 30, 'tulip', 0, 8], [700, 1016, 100, 30, 'bell', 0, -8], [930, 1014, 150, 36, 'bloom', 7, -10], [330, 1020, 90, 28, 'bell', 0, 10]];
        for (const [x, y, h, r, kind, kk, bend] of fl) t += flower(x, y, h, r, { kind, k: kk, bend });
        t += tuft(470, 1010, 1.1) + tuft(860, 1010, 1.1, true) + tuft(30, 1000, 1);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-estate', title: 'L’estate', level: 2, ref: 'Genesi 8,22', text: 'Finché durerà la terra non cesseranno semina e raccolto, estate e inverno.',
      make() {
        let t = A.rays(780, 190, 16, 0) + A.circle(780, 190, 150) + A.circle(780, 190, 96) + cloud(250, 190, 300, 80, 3) + birds([[420, 330, 0.9], [500, 300, 0.7]]);
        const far = ridge([[-20, 460], [240, 420], [500, 452], [760, 410], [1020, 450]]);
        t += far.s + cottage(140, far.y(140) + 34, 110, 60, { door: 0.3, dw: 18, win: [[0.72, 0.5]], ws: 16, roof: 44 }) + cypress(100, far.y(100) + 30, 0.4) + cypress(290, far.y(290) + 30, 0.46);
        const f1 = ridge([[-20, 570], [300, 540], [640, 574], [1020, 536]]);
        let rows = '';
        for (let i = 0; i <= 8; i++) rows += A.open(`M520 470L${n(-380 + i * 220)} 1040`);
        t += f1.s + inside(f1.d, rows);
        const bale = (x, y, s) => { const k = A.at(x, y, s); return k.path('M-10 -100L60 -100A30 50 0 0 1 60 0L-10 0Z') + k.ellipse(-10, -50, 30, 50) + thin(k.open('M-10 -74C4 -74 6 -30 -10 -30C-22 -30 -22 -62 -10 -62') + k.open('M30 -100L30 0')); };
        t += bale(260, 660, 0.7) + bale(520, 640, 0.6) + bale(720, 690, 0.8);
        const near = ridge([[-20, 800], [320, 770], [680, 806], [1020, 776]]);
        t += near.s + tree(160, 930, 1.5, { seed: 3, masses: true }) + bale(520, 960, 1.5) + bale(820, 940, 1.25);
        t += flower(660, 1016, 120, 34, { k: 5, bend: 10 }) + flower(950, 1016, 100, 30, { k: 5, bend: -8 }) + tuft(360, 990, 1.1) + tuft(720, 1000, 1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-autunno', title: 'L’autunno', level: 3, ref: 'Salmo 65,12', text: 'Coroni l’anno con i tuoi benefici: i frutti sono maturi e le foglie volano.',
      make() {
        let t = halos(150, 140, [100, 58]) + cloud(480, 130, 280, 76, 4) + cloud(820, 210, 240, 64, 7);
        t += thin(A.open('M300 300C400 270 480 320 560 290C600 276 610 250 590 240M100 420C200 396 280 440 360 412M620 420C720 392 800 440 900 410C940 398 946 372 928 364'), 3.4);
        const far = ridge([[-20, 470], [230, 430], [480, 462], [740, 420], [1020, 460]]);
        t += far.s + inside(far.d, A.open(follow(far, 44, -40, 1040)) + A.open(follow(far, 92, -40, 1040)));
        const mid = ridge([[-20, 620], [280, 584], [560, 624], [840, 580], [1020, 610]]);
        t += mid.s + inside(mid.d, A.open(follow(mid, 60, -40, 1040)) + A.open(follow(mid, 124, -40, 1040))) + tree(120, mid.y(120) + 70, 0.9, { seed: 4, masses: true }) + tree(900, mid.y(900) + 60, 0.8, { seed: 8, masses: true }) + bareTree(520, mid.y(520) + 80, 0.9);
        const r = A.rng(12);
        for (const [x, y] of scatter(6, 24, 40, 960, 250, 720, 1, 1, 104, (x, y) => (x < 250 && y > 400) || (x > 770 && y > 400) || (Math.abs(x - 520) < 120 && y > 440) || (x < 280 && y < 260))) t += leaf(x, y, 50, r.range(0, 360), 26, true);
        const near = ridge([[-20, 800], [320, 766], [680, 806], [1020, 772]]);
        t += near.s + pumpkin(200, 960, 1.5) + pumpkin(360, 990, 1.05) + pumpkin(96, 1000, 0.8) + basket(600, 990, 1.3);
        for (const [x, y] of [[560, 888], [600, 876], [640, 888], [580, 858], [622, 858]]) t += A.circle(x, y, 21);
        t += mushroom(800, 980, 1.2) + mushroom(900, 1000, 0.9) + leaf(480, 1000, 54, 200, 28, true) + leaf(720, 1010, 54, 340, 28, true) + leaf(500, 900, 50, 20, 26, true) + leaf(700, 880, 50, 150, 26, true) + leaf(960, 940, 50, 200, 26, true) + leaf(300, 880, 50, 330, 26, true) + tuft(966, 1010, 1);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-spiaggia', title: 'La spiaggia delle conchiglie', level: 3, ref: 'Salmo 95,5', text: 'Suo è il mare, è lui che l’ha fatto: le sue mani hanno plasmato la terra.',
      make() {
        let t = sunRays(840, 130, 56, 12, 40) + cloud(240, 170, 300, 80, 3) + cloud(560, 100, 220, 60, 6) + birds([[400, 280, 0.9], [480, 250, 0.7], [660, 300, 0.8, true]]);
        t += sea(400) + boat(250, 460, 0.56, false) + boat(560, 430, 0.3, true) + A.path('M700 400C720 376 760 364 800 372C850 360 900 376 930 400Z');
        t += ripples(7, 8, 20, 980, 430, 520, { far: 0.5, near: 0.9, avoid: (x, y) => Math.abs(x - 250) < 110 && y < 500 });
        t += A.waves(540, 11, 130, 1030, 60) + A.waves(590, 13, 160, 1030, 20) + A.waves(646, 15, 190, 1030, 110);
        t += A.path(arcs([[-20, 716], [80, 702], [180, 720], [290, 698], [400, 722], [520, 700], [640, 724], [760, 702], [880, 722], [1020, 698]], 0.56, 0) + 'L1020 1040L-20 1040Z');
        t += A.path(arcs([[-20, 776], [100, 758], [220, 780], [350, 756], [480, 782], [610, 758], [740, 784], [870, 760], [1020, 780]], 0.56, 0) + 'L1020 1040L-20 1040Z');
        t += palm(940, 870, 1.1, -70, { nuts: true });
        t += crab(90, 880, 1.15) + whelk(330, 860, 0.76, true) + shell(540, 880, 62, 8) + shell(740, 900, 78, 16);
        t += shell(190, 990, 104, -12) + seastar(420, 950, 78, 0.3) + whelk(600, 1000, 1.1) + seastar(900, 980, 56, 0.9);
        t += A.circle(770, 990, 50) + [0, 1, 2, 3, 4].map((i) => leaf(770, 990, 42, i * 72 - 90, 24)).join('');
        for (const [x, y, rx] of [[250, 890, 20], [470, 1016, 19], [690, 950, 20], [40, 990, 20], [985, 1010, 19], [650, 850, 17], [860, 860, 19], [320, 1000, 18]]) t += A.ellipse(x, y, rx, rx * 0.74);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-ponte', title: 'Il ponte di pietra', level: 2, text: 'Tre archi di pietra portano la strada dall’altra parte del fiume.',
      make() {
        let t = sunRays(130, 130, 52, 12, 38) + cloud(450, 140, 280, 76, 4) + cloud(820, 100, 230, 62, 7) + birds([[640, 240, 0.9], [720, 270, 0.7]]);
        const far = ridge([[-20, 430], [130, 330], [290, 420], [480, 300], [680, 410], [830, 340], [1020, 420]], { sharp: true });
        t += far.s + peakDeco(far, { snow: 0.3 });
        const mid = ridge([[-20, 520], [260, 490], [520, 516], [780, 486], [1020, 510]]);
        t += mid.s + tower(860, mid.y(860) + 20, 60, 110, { slits: [0.5] }) + tree(770, mid.y(770) + 30, 0.56, { seed: 3 }) + tree(940, mid.y(940) + 34, 0.5, { seed: 6 }) + cypress(120, mid.y(120) + 20, 0.5) + cypress(170, mid.y(170) + 24, 0.4);
        t += sea(660);
        const br = 'M70 740L70 560Q500 480 930 560L930 740L810 740L810 676A90 90 0 0 0 630 676L630 740L590 740L590 676A90 90 0 0 0 410 676L410 740L370 740L370 676A90 90 0 0 0 190 676L190 740Z';
        t += A.path(br) + inside(br, A.open('M60 598Q500 518 940 598') + thin(stones(70, 930, 566, 760, 44, 84, 5), 3.4));
        t += thin(A.open('M220 720q20 -10 40 0t40 0M450 730q20 -10 40 0t40 0M680 722q20 -10 40 0t40 0'), 3);
        const l = ridge([[-20, 640], [60, 650], [150, 720], [220, 830], [250, 1044]]), r = ridge([[760, 1044], [800, 850], [870, 730], [950, 660], [1020, 646]]);
        t += l.s + r.s + thin(A.open('M400 860q24 -12 48 0t48 0M520 950q28 -14 56 0t56 0M330 980q20 -10 40 0'), 3);
        t += tree(80, 900, 1.2, { seed: 5, masses: true }) + tree(940, 930, 1.3, { seed: 2, masses: true }) + rock(330, 900, 90, 40, 3) + rock(660, 940, 110, 46, 6) + cattail(240, 1000, 200, 14) + cattail(210, 1010, 150, -12) + tuft(770, 1000, 1.1);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-sentiero-bosco', title: 'Il sentiero nel bosco', level: 2, ref: 'Salmo 96,12', text: 'Esultino tutti gli alberi della foresta davanti al Signore.',
      make() {
        let t = A.rays(520, 420, 14, 6) + A.circle(520, 420, 104);
        t += A.path(arcs([[-20, 230], [90, 272], [200, 240], [310, 290], [410, 250], [520, 282], [630, 246], [740, 292], [850, 250], [940, 280], [1020, 240]], 0.56, 0) + 'L1020 -20L-20 -20Z');
        t += forked(424, 22, 596) + forked(628, 24, 600) + forked(322, 34, 624) + forked(730, 38, 634);
        const far = ridge([[-20, 584], [300, 560], [700, 564], [1020, 584]]);
        t += far.s + inside(far.d, A.path(ribbonD([[500, 1050, 400], [512, 900, 290], [534, 770, 184], [520, 670, 108], [520, 596, 64], [520, 544, 44]])));
        t += A.ellipse(500, 964, 42, 16) + A.ellipse(544, 862, 30, 12) + A.ellipse(506, 782, 22, 9);
        t += bush(300, 700, 130, 76, 4) + bush(760, 706, 140, 80, 7);
        t += bole(160, 120, 850, 14, 1, 3) + bole(872, 132, 870, -16, -1, 7);
        t += A.path(arcs([[-20, 110], [100, 172], [230, 122], [350, 164], [470, 92], [590, 112], [700, 162], [820, 112], [930, 164], [1020, 112]], 0.56, 0) + 'L1020 -20L-20 -20Z');
        t += leaf(250, 150, 70, 100, 34, true) + leaf(700, 150, 70, 80, 34, true) + leaf(470, 92, 64, 96, 30, true);
        t += mushroom(380, 930, 1) + mushroom(450, 960, 0.74) + rock(680, 930, 110, 50, 4) + birds([[440, 350, 0.7], [600, 320, 0.6, true]]);
        t += blade(330, 1014, 150, -24, 34) + blade(276, 1014, 110, 20, 30) + blade(720, 1014, 150, 26, 34) + tuft(600, 1010, 1.2) + flower(560, 990, 70, 24, { kind: 'bell', bend: 8 }) + flower(770, 1012, 90, 28, { k: 6, bend: -8 });
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-girasoli', title: 'Il campo di girasoli', level: 3, ref: 'Salmo 84,12', text: 'Il Signore è sole e scudo: i girasoli lo seguono con il volto.',
      make() {
        let t = sunRays(850, 130, 60, 14, 44) + cloud(240, 160, 300, 80, 3) + cloud(560, 96, 220, 60, 6) + birds([[420, 250, 0.9], [500, 220, 0.7]]);
        const far = ridge([[-20, 400], [240, 360], [500, 392], [760, 350], [1020, 390]]);
        t += far.s + cottage(110, far.y(110) + 34, 110, 60, { door: 0.3, dw: 18, win: [[0.72, 0.5]], ws: 16, roof: 44 }) + tree(270, far.y(270) + 36, 0.56, { seed: 4 });
        const f = ridge([[-20, 480], [300, 456], [640, 484], [1020, 452]]);
        t += f.s;
        for (const [y, r, step, off] of [[540, 20, 62, 0], [606, 28, 86, 30]]) for (let x = off + 30; x < 1000; x += step) t += A.open(`M${x} ${y}L${x} ${y + r * 2.2}`) + A.path(A.scallop(x, y, r, r, 9)) + A.circle(x, y, r * 0.46);
        for (const [x, y, r] of [[90, 720, 52], [270, 700, 56], [450, 724, 52], [640, 700, 56], [830, 716, 54]]) t += A.open(`M${x} ${y}L${x + 6} ${y + 200}`) + leaf(x + 3, y + 110, 60, 200, 30) + leaf(x + 3, y + 130, 60, -20, 30) + sunflower(x, y, r, 10);
        for (const [x, y, r, b] of [[190, 880, 112, -16], [520, 850, 124, 10], [840, 884, 112, 16]]) t += A.band(`M${x} ${y}Q${x + b} ${y + 100} ${x + b * 0.4} 1050`, 16) + leaf(x + b * 0.6, y + 150, 120, 196, 56, true) + leaf(x + b * 0.6, y + 170, 120, -16, 56, true) + sunflower(x, y, r, 16);
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-pozzo-giacobbe', title: 'Il pozzo di Giacobbe', level: 2, ref: 'Giovanni 4,6', text: 'Era circa mezzogiorno: Gesù, stanco del viaggio, sedeva presso il pozzo.',
      make() {
        let t = A.rays(500, 130, 16, 11.25) + A.circle(500, 130, 84) + cloud(170, 220, 260, 70, 3) + cloud(840, 240, 260, 70, 6);
        const ger = ridge([[-20, 520], [160, 470], [330, 380], [500, 340], [660, 370], [820, 450], [1020, 500]]);
        t += ger.s + gullies(ger, [330, 500, 660], 60);
        const mid = ridge([[-20, 600], [260, 566], [520, 596], [800, 560], [1020, 590]]);
        t += mid.s + village(60, 420, 620, { rows: 3, seed: 6, m: 16 }) + palm(480, 650, 0.6, -10) + cypress(40, 640, 0.5);
        const g = ridge([[-20, 690], [300, 660], [640, 700], [1020, 664]]);
        t += g.s + inside(g.d, A.path(ribbonD([[330, 1050, 240], [360, 950, 170], [300, 860, 110], [250, 780, 70], [280, 700, 40], [300, 650, 26]])));
        t += tree(900, 800, 1.1, { seed: 4, masses: true });
        t += well(640, 960, 1.9) + A.open('M640 824C690 800 760 830 770 890') + jar(800, 980, 1.25) + jar(470, 990, 1);
        t += rock(130, 960, 130, 60, 3) + tuft(60, 880, 1.1) + tuft(960, 990, 1.1, true) + tuft(230, 1000, 1) + flower(900, 1000, 80, 26, { bend: 8 });
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-fattoria', title: 'La fattoria', level: 3, ref: 'Deuteronomio 28,3', text: 'Benedetto sarai nella città e benedetto nella campagna.',
      make() {
        let t = sunRays(130, 120, 52, 12, 38) + cloud(440, 140, 280, 76, 4) + cloud(820, 100, 230, 62, 7) + birds([[620, 220, 0.9], [700, 250, 0.7]]);
        const far = ridge([[-20, 400], [240, 366], [500, 396], [760, 356], [1020, 392]]);
        let rows = A.open(follow(far, 50, -40, 1040));
        for (const x of [-100, 120, 330, 560, 800, 1040]) rows += A.open(`M${x + 60} 340L${x} 560`);
        t += far.s + inside(far.d, rows);
        const yard = ridge([[-20, 560], [300, 536], [640, 560], [1020, 530]]);
        t += yard.s + cottage(110, 640, 260, 130, { door: 0.3, dw: 46, win: [[0.72, 0.5]], ws: 50, chimney: true, roof: 100, thick: 20 });
        t += cottage(480, 650, 300, 190, { door: false, roof: 120, thick: 22 }) + A.path(archD(630, 650, 120, 150)) + A.open('M570 650L690 540M690 650L570 540M630 520L630 650') + A.circle(630, 440, 26);
        const k = A.at(900, 650, 1.1), crown = k.d(puffD(0, -230, 110, 96, 11, 5));
        t += k.path('M-22 3C-14 -22 -11 -64 -14 -112L-40 -152L-24 -162L-4 -128L-2 -180L15 -180L13 -124L36 -158L48 -148L17 -104C13 -62 16 -22 24 3Q1 9 -22 3Z') + A.path(crown);
        for (const [dx, dy] of [[-56, -260], [10, -300], [60, -240], [-20, -210], [46, -180], [-70, -200]]) t += k.circle(dx, dy, 15);
        t += fence(-10, 760, 1010, 730, 12, 80);
        const g = ridge([[-20, 800], [320, 780], [680, 806], [1020, 780]]);
        let beds = '';
        for (let i = 0; i <= 6; i++) beds += A.open(`M${n(60 + i * 60)} 790L${n(-190 + i * 110)} 1040`);
        t += g.s + inside(g.d, beds);
        for (const [x, y, r] of [[110, 850, 22], [190, 850, 22], [270, 850, 22], [80, 920, 27], [176, 920, 27], [272, 920, 27], [366, 920, 27], [60, 1000, 32], [176, 1000, 32], [292, 1000, 32], [410, 1000, 32]]) t += A.path(A.scallop(x, y, r, r * 0.8, 7)) + A.circle(x, y, r * 0.42);
        t += A.ellipse(730, 930, 200, 62) + thin(A.open('M640 930q20 -10 40 0t40 0M760 950q20 -10 40 0'), 3);
        const duck = (x, y, s, f) => { const d = A.at(x, y, s, f); return d.path('M-44 -8C-50 -30 -20 -34 0 -30C10 -52 24 -66 40 -62C56 -58 56 -40 46 -34C54 -14 40 6 10 6C-16 8 -36 4 -44 -8Z') + d.path('M52 -50L74 -46L54 -40Z') + d.dot(40, -52, 3) + thin(d.open('M-24 -14Q-4 -4 16 -16')); };
        t += duck(690, 920, 1, false) + duck(810, 940, 0.9, true) + pumpkin(560, 1000, 0.9) + tuft(940, 990, 1.1) + flower(500, 880, 70, 24, { bend: 6 });
        return A.svg(t, { sw: 4.8 });
      } },
    { id: 'paesaggi-canyon', title: 'Il canyon', level: 1, ref: 'Salmo 95,4', text: 'Nella sua mano sono gli abissi della terra, sono sue le vette dei monti.',
      make() {
        let t = halos(500, 150, [110, 62]) + cloud(180, 130, 260, 70, 3) + cloud(840, 190, 240, 66, 6) + birds([[330, 290, 1.1], [650, 250, 0.9, true]]);
        const far = ridge([[-20, 424], [80, 416], [128, 352], [300, 346], [352, 412], [440, 424], [472, 330], [542, 324], [578, 424], [660, 416], [704, 362], [880, 356], [932, 412], [1020, 406]], { sharp: true, sag: 0.03 });
        t += far.s + inside(far.d, A.open(follow(far, 34, -40, 1040, 20)));
        const ml = ridge([[236, 444], [330, 448], [356, 512], [420, 522], [452, 606], [492, 632], [500, 1040]], { sharp: true, sag: 0.05 }), mr = ridge([[500, 1040], [508, 632], [548, 606], [580, 522], [644, 512], [670, 448], [764, 444]], { sharp: true, sag: 0.05 });
        t += ml.s + inside(ml.d, A.open('M230 520C300 512 360 520 440 514')) + mr.s + inside(mr.d, A.open('M770 520C700 512 640 520 560 514'));
        t += A.path(ribbonD([[500, 1050, 150], [512, 950, 124], [484, 860, 100], [510, 780, 78], [494, 710, 56], [502, 650, 40], [500, 624, 34]]));
        t += thin(A.open('M476 960q14 -8 28 0t28 0M478 856q12 -7 24 0t24 0M494 760q9 -5 18 0'), 3);
        const lw = ridge([[-20, 296], [150, 292], [178, 372], [252, 380], [280, 472], [344, 484], [376, 604], [424, 648], [436, 800], [412, 1040]], { sharp: true, sag: 0.05 });
        t += lw.s + inside(lw.d, A.open('M-30 386C40 376 110 382 196 370M-30 488C70 476 180 486 300 474M-30 616C90 604 250 614 396 604') + thin(A.open('M60 300C56 326 68 346 62 366M120 392C114 420 128 446 120 468M220 396C216 424 228 446 222 466M90 500C84 540 100 570 92 600M250 498C244 540 258 570 252 600M170 630C160 700 180 760 166 830M320 624C314 690 330 740 320 800'), 3.4));
        const rw = ridge([[588, 1040], [566, 800], [582, 652], [636, 608], [666, 492], [740, 480], [766, 386], [842, 378], [868, 292], [1020, 288]], { sharp: true, sag: 0.05 });
        t += rw.s + inside(rw.d, A.open('M1030 390C960 380 880 386 760 376M1030 498C930 486 800 494 660 482M1030 620C900 608 740 618 590 606') + thin(A.open('M940 300C944 326 932 346 938 366M880 394C886 422 872 448 880 470M780 398C784 426 772 448 778 468M910 504C916 544 900 574 908 604M750 500C756 542 742 572 748 602M830 634C840 704 820 764 834 834M680 626C686 692 670 742 680 802'), 3.4));
        const ledge = ridge([[-20, 884], [120, 866], [250, 906], [330, 984], [356, 1040]]);
        t += ledge.s + pine(110, 980, 1.1, { tiers: 2 }) + rock(250, 990, 110, 56, 3) + tuft(40, 1010, 1.1);
        t += rocks(850, 990, 0.8, 7) + tuft(700, 1012, 1.1, true);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-savana', title: 'La savana con le acacie', level: 1, ref: 'Salmo 104,24', text: 'Quante sono le tue opere, Signore! La terra è piena delle tue creature.',
      make() {
        let t = halos(640, 470, [250, 180, 110]) + stratus(240, 200, 320, 44) + stratus(820, 150, 260, 40) + birds([[330, 330, 1], [420, 300, 0.8], [500, 350, 0.7], [860, 320, 0.9, true]]);
        const far = ridge([[-20, 500], [200, 480], [380, 420], [470, 400], [600, 404], [690, 430], [860, 484], [1020, 500]]);
        t += far.s + inside(far.d, A.open('M392 430L440 446L490 424L540 448L590 426L640 446L680 430'));
        const p1 = ridge([[-20, 600], [300, 580], [640, 604], [1020, 576]]);
        t += p1.s + acacia(160, 650, 0.5, { seed: 3 }) + acacia(880, 640, 0.44, { seed: 8 }) + acacia(450, 690, 0.8, { seed: 5, top: true });
        const p2 = ridge([[-20, 800], [320, 776], [680, 806], [1020, 780]]);
        t += p2.s + acacia(770, 980, 1.5, { seed: 2, top: true });
        t += rock(240, 940, 150, 110, 4) + tuft(100, 980, 1.3) + tuft(400, 1000, 1.2, true) + tuft(540, 940, 1) + tuft(960, 1000, 1.2);
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-strada-romana', title: 'La strada romana', level: 2, ref: 'Atti 28,14-15', text: 'Su strade di pietra come questa il Vangelo arrivò fino a Roma.',
      make() {
        let t = sunRays(840, 130, 54, 12, 40) + cloud(240, 160, 300, 80, 3) + cloud(560, 96, 220, 60, 6) + birds([[420, 250, 0.9], [500, 220, 0.7]]);
        const far = ridge([[-20, 430], [240, 396], [500, 424], [760, 384], [1020, 420]]);
        t += far.s;
        const aq = 'M40 480L40 380L440 380L440 480L410 480L410 440A25 25 0 0 0 360 440L360 480L330 480L330 440A25 25 0 0 0 280 440L280 480L250 480L250 440A25 25 0 0 0 200 440L200 480L170 480L170 440A25 25 0 0 0 120 440L120 480L90 480L90 440A12 25 0 0 0 66 440L66 480Z';
        t += A.path(aq) + A.open('M40 404L440 404');
        const g = ridge([[-20, 480], [300, 468], [700, 476], [1020, 466]]);
        const road = 'M476 470L524 470L900 1040L100 1040Z';
        let st = '';
        const ys = [496, 530, 574, 630, 702, 794, 910];
        ys.forEach((y, i) => { st += A.open(`M0 ${y}L1000 ${y}`); const y2 = i + 1 < ys.length ? ys[i + 1] : 1040, k = 3; for (let j = 0; j <= k; j++) { const f = (j + (i % 2 ? 0.5 : 0)) / (k + 0.5), xa = 500 + (f - 0.5) * 2 * (24 + (y - 470) * 0.66), xb = 500 + (f - 0.5) * 2 * (24 + (y2 - 470) * 0.66); st += A.open(`M${n(xa)} ${y}L${n(xb)} ${y2}`); } });
        t += g.s + A.path(road) + inside(road, st);
        for (const [x, y, s] of [[380, 520, 0.36], [330, 570, 0.5], [250, 650, 0.72], [640, 530, 0.4], [700, 590, 0.56], [800, 690, 0.8]]) t += A.path(`M${n(x - 9 * s)} ${n(y)}L${n(x - 6 * s)} ${n(y - 170 * s)}L${n(x + 6 * s)} ${n(y - 170 * s)}L${n(x + 9 * s)} ${n(y)}Z`, s < 0.6 ? 'fill="#111"' : '') + A.path(domeD(x, y - 160 * s, 190 * s, 70 * s, x, 5));
        t += A.path('M80 1040L80 840Q130 790 180 840L180 1040Z') + thin(A.open('M100 880L160 880M100 910L160 910'), 3.4);
        t += tuft(280, 960, 1.2) + tuft(900, 900, 1.1, true) + rock(940, 990, 120, 56, 4) + flower(210, 1020, 90, 28, { bend: -8 });
        return A.svg(t, { sw: 5 });
      } },
    { id: 'paesaggi-gerusalemme', title: 'Gerusalemme', level: 3, ref: 'Salmo 122,2', text: 'Già sono fermi i nostri piedi alle tue porte, Gerusalemme!',
      make() {
        let t = A.rays(500, 250, 18, 10) + A.circle(500, 250, 150);
        t += cloud(150, 180, 250, 66, 3) + cloud(860, 150, 250, 66, 6);
        t += A.rect(400, 250, 200, 150) + A.rect(430, 206, 140, 48) + A.path(wallD(400, 600, 250, 262, 16, 14)) + A.path(archD(500, 400, 56, 110));
        for (const x of [424, 462, 538, 576]) t += A.open(`M${x} 270L${x} 400`);
        t += village(90, 910, 500, { rows: 4, seed: 15, m: 22, step: 2 });
        t += tower(120, 660, 90, 190, { course: 40, slits: [0.62] }) + tower(880, 660, 90, 190, { course: 40, slits: [0.62] });
        t += wall(165, 835, 540, 660, { course: 40, len: 84, tw: 30, th: 24, gap: 16 });
        t += tower(400, 660, 80, 220, { course: 40, slits: [0.66] }) + tower(600, 660, 80, 220, { course: 40, slits: [0.66] });
        t += A.rect(440, 470, 120, 190) + A.path(wallD(440, 560, 470, 480, 20, 18)) + A.path(archD(500, 660, 86, 150)) + A.open('M500 520L500 660');
        const g = ridge([[-20, 650], [300, 664], [700, 664], [1020, 650]]);
        t += g.s + inside(g.d, A.path(ribbonD([[520, 1050, 360], [500, 930, 240], [470, 820, 160], [500, 720, 104], [500, 650, 84]])));
        const near = ridge([[-20, 820], [240, 790], [390, 830], [440, 1044]]), nr = ridge([[580, 1044], [620, 836], [780, 792], [1020, 826]]);
        t += near.s + nr.s + olive(150, 950, 1.3, { seed: 5, masses: true }) + olive(860, 960, 1.3, { seed: 8, masses: true, flip: true }) + palm(300, 800, 0.66, -10) + cypress(730, 800, 0.6) + rock(330, 990, 110, 50, 4) + tuft(680, 990, 1.1);
        return A.svg(t, { sw: 4.6 });
      } },
    { id: 'paesaggi-porto-antico', title: 'Il porto antico', level: 3, ref: 'Atti 27,2', text: 'Salimmo su una nave pronta a salpare: da porti come questo partivano gli apostoli.',
      make() {
        let t = sunRays(130, 120, 50, 12, 36) + cloud(420, 130, 260, 70, 4) + cloud(800, 96, 230, 62, 7) + birds([[560, 200, 0.9], [640, 230, 0.7], [300, 250, 0.8, true]]);
        const far = ridge([[-20, 400], [240, 370], [500, 394], [760, 360], [1020, 390]]);
        t += far.s + sea(430);
        t += A.path('M-20 470L260 470L260 500L-20 500Z') + A.rect(110, 330, 80, 140) + A.rect(124, 250, 52, 84) + A.rect(134, 200, 32, 54) + A.path('M150 200C130 180 136 160 150 140C164 160 170 180 150 200Z') + A.path(archD(150, 470, 30, 56), 'fill="#111"');
        t += boat(420, 500, 0.44, false) + ship(560, 640, 0.9, false);
        t += ripples(6, 9, 20, 1000, 460, 700, { avoid: (x, y) => (Math.abs(x - 560) < 240 && y < 680) || (x < 300 && y < 520) || (Math.abs(x - 420) < 80 && y < 540) });
        const ware = (x, y, w, h) => A.rect(x, y - h, w, h) + A.path(`M${x - 8} ${y - h}L${x + w + 8} ${y - h}L${x + w + 8} ${y - h - 22}L${x - 8} ${y - h - 22}Z`) + A.path(archD(x + w * 0.27, y, w * 0.3, h * 0.7)) + A.path(archD(x + w * 0.73, y, w * 0.3, h * 0.7));
        t += ware(770, 640, 160, 110) + ware(880, 700, 200, 150);
        const quay = 'M-20 820L560 760L1020 660L1020 1040L-20 1040Z';
        t += A.path(quay) + inside(quay, A.open('M-20 870L560 808L1020 706') + thin(A.open('M90 812L92 862M220 798L222 848M350 784L352 834M480 770L482 820M610 750L612 796M740 722L742 768M870 694L872 740M980 670L982 714'), 3.4));
        for (const x of [130, 420, 700]) { const y = 860 - x * 0.13; t += A.path(`M${x - 16} ${y}L${x - 12} ${y - 44}A12 12 0 0 1 ${x + 12} ${y - 44}L${x + 16} ${y}Z`); }
        t += ship(250, 800, 0.62, true);
        for (const [x, y, s] of [[560, 990, 1.3], [640, 1000, 1.1], [710, 990, 1.25], [790, 1004, 1]]) t += jar(x, y, s);
        t += A.rect(860, 880, 110, 100) + A.open('M860 880L970 980M970 880L860 980') + A.rect(900, 800, 90, 80) + A.open('M900 840L990 840');
        t += basket(420, 1000, 1.1) + A.fish(400, 912, 0.8, false) + A.fish(446, 918, 0.72, true) + A.ellipse(200, 960, 70, 26) + A.ellipse(200, 950, 46, 16) + A.ellipse(200, 940, 24, 8);
        return A.svg(t, { sw: 4.6 });
      } },
  ]);
})();
