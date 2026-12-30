/* Arca dei Colori — stile Geometrici.
   Motivi che si ripetono e riempiono tutto il foglio, da un bordo all'altro: piastrelle, intrecci, stelle, onde.
   Ogni motivo è costruito con poche misure scelte in modo che le forme tagliate dal bordo restino comode da colorare. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI, S3 = Math.sqrt(3), S2 = Math.SQRT2;

  /* ---------- attrezzi ---------- */
  const pt = (x, y) => n(x) + ' ' + n(y);
  const pg = (pts) => 'M' + pts.map((p) => pt(p[0], p[1])).join('L') + 'Z';
  const seg = (x0, y0, x1, y1) => 'M' + pt(x0, y0) + 'L' + pt(x1, y1);
  const fill = (d) => A.path(d), line = (d) => A.open(d);
  const hoop = (cx, cy, r) => A.circle(cx, cy, r, 'fill="none"');
  const circD = (cx, cy, r) => `M${pt(cx - r, cy)}A${n(r)} ${n(r)} 0 1 0 ${pt(cx + r, cy)}A${n(r)} ${n(r)} 0 1 0 ${pt(cx - r, cy)}Z`;
  const pol = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  /* nastro: linea spessa con il contorno, estremità tagliate dritte */
  const band = (d, w, sw, join, cap) => {
    const j = join || 'round', c = cap || 'butt';
    return `<path d="${d}" fill="none" stroke-width="${n(w + 2 * sw)}" stroke-linecap="${c}" stroke-linejoin="${j}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${n(w)}" stroke-linecap="${c}" stroke-linejoin="${j}"/>`;
  };
  const diamond = (x, y, r) => pg([[x, y - r], [x + r, y], [x, y + r], [x - r, y]]);
  /* righe verticali (xs) e orizzontali (ys) lunghe tutto il foglio */
  const hv = (xs, ys) => line(xs.map((x) => seg(x, -20, x, 1020)).join('') + ys.map((y) => seg(-20, y, 1020, y)).join(''));
  const steps = (a, b, st) => { const o = []; for (let v = a; v <= b + 1e-6; v += st) o.push(v); return o; };
  /* poligono stellato: raggi R (punte) e r (gole), pts punte, rot in radianti (0 = prima punta in alto) */
  const starPts = (cx, cy, R, r, pts, rot) => { const o = []; for (let i = 0; i < pts * 2; i++) o.push(pol(cx, cy, i % 2 ? r : R, (rot || 0) - PI / 2 + (i * PI) / pts)); return o; };
  /* foglia da un punto a un altro */
  function leafD(x0, y0, x1, y1, hw) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = (-dy / L) * hw * 1.33, ny = (dx / L) * hw * 1.33;
    return `M${pt(x0, y0)}C${pt(x0 + dx * 0.3 + nx, y0 + dy * 0.3 + ny)} ${pt(x0 + dx * 0.7 + nx, y0 + dy * 0.7 + ny)} ${pt(x1, y1)}C${pt(x0 + dx * 0.7 - nx, y0 + dy * 0.7 - ny)} ${pt(x0 + dx * 0.3 - nx, y0 + dy * 0.3 - ny)} ${pt(x0, y0)}Z`;
  }
  /* esagono: flat = lati orizzontali sopra e sotto, altrimenti punta in alto */
  const hex = (cx, cy, R, flat) => { const o = []; for (let i = 0; i < 6; i++) o.push(pol(cx, cy, R, (flat ? 0 : PI / 6) + (i * PI) / 3)); return o; };

  const list = [];
  const mk = (slug, title, level, sw, text, fn) => {
    const d = { id: 'geometrici-' + slug, title, level, make() { return A.svg(fn(), { sw }); } };
    if (text) d.text = text;
    list.push(d);
  };

  /* ===== facili: piastrelle grandi ===== */
  mk('mattoni', 'Mattoni', 1, 6, 'Un muro di mattoni, una fila sfalsata sull’altra.', () => {
    let d = '';
    for (let r = 0; r < 8; r++) {
      if (r) d += seg(-20, r * 125, 1020, r * 125);
      for (let x = r % 2 ? 125 : 250; x < 1000; x += 250) d += seg(x, r * 125, x, r * 125 + 125);
    }
    return line(d);
  });

  mk('quadrati-nei-quadrati', 'Quadrati nei quadrati', 1, 6, '', () => {
    const T = 1000 / 3;
    let t = '';
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (const m of [0, 42, 84, 126]) t += A.rect(i * T + m, j * T + m, T - 2 * m, T - 2 * m);
    return t;
  });

  mk('nido-d-ape', 'Nido d’ape', 1, 6, 'Le celle delle api: sei lati tutti uguali.', () => {
    const R = 200 / S3;
    let d = '';
    for (let c = 0; c <= 6; c++) for (let r = -1; r <= 5; r++) d += pg(hex(c * 1.5 * R, r * 200 + (c % 2 ? 100 : 0), R, true));
    return fill(d);
  });

  mk('stelle-e-croci', 'Stelle e croci', 1, 6, 'Un antico pavimento: fra una stella e l’altra resta sempre una croce.', () => {
    let d = '';
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) d += pg(starPts(i * 250, j * 250, 125, 125 * 0.7654, 8, 0));
    return fill(d);
  });

  mk('ottagoni', 'Ottagoni e quadratini', 1, 6, '', () => {
    const T = 250, c = (T - T / (1 + S2)) / 2;
    let d = '';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * T, y = j * T;
      d += pg([[x + c, y], [x + T - c, y], [x + T, y + c], [x + T, y + T - c], [x + T - c, y + T], [x + c, y + T], [x, y + T - c], [x, y + c]]);
    }
    return fill(d);
  });

  mk('croci-a-incastro', 'Croci a incastro', 1, 6, 'Tante croci uguali che si incastrano senza lasciare spazi.', () => {
    let d = '';
    for (let i = -6; i <= 10; i++) for (let j = -6; j <= 10; j++) {
      const x = (2 * i - j) * 100 + 50, y = (i + 2 * j) * 100 + 50;
      if (x < -160 || x > 1160 || y < -160 || y > 1160) continue;
      d += pg([[x - 50, y - 150], [x + 50, y - 150], [x + 50, y - 50], [x + 150, y - 50], [x + 150, y + 50], [x + 50, y + 50], [x + 50, y + 150], [x - 50, y + 150], [x - 50, y + 50], [x - 150, y + 50], [x - 150, y - 50], [x - 50, y - 50]]);
    }
    return fill(d);
  });

  mk('zig-zag', 'Zig-zag', 1, 6, '', () => {
    let d = '';
    for (let k = 0; k <= 12; k++) {
      const y = -55 + k * 95, p = [];
      for (let j = -1; j <= 9; j++) p.push(pt(j * 125, y + (j % 2 ? -55 : 55)));
      d += 'M' + p.join('L');
    }
    return line(d);
  });

  mk('onde-del-mare', 'Onde del mare', 1, 6, 'Onda dopo onda, come il lago di Galilea.', () => {
    let d = '';
    for (let k = 0; k <= 12; k++) {
      d += `M${n(-500 + ((k * 62.5) % 250))} ${n(-30 + k * 84)}`;
      for (let i = 0; i < 7; i++) d += 'q62.5 -56 125 0t125 0';
    }
    return line(d);
  });

  mk('greche', 'Greche', 1, 6, 'Il nastro che gira su se stesso decorava i templi e i mosaici antichi.', () => {
    const H = 1000 / 3, u = H / 8.5, key = [[1, 7.25], [6.2, 7.25], [6.2, 1.25], [2.2, 1.25], [2.2, 5.25], [4.2, 5.25], [4.2, 3.5]];
    let t = line(seg(-20, H, 1020, H) + seg(-20, 2 * H, 1020, 2 * H));
    for (let b = 0; b < 3; b++) for (let h = 0; h < 3; h++) {
      const d = 'M' + key.map((p) => pt(b % 2 ? (h + 1) * H - p[0] * u : h * H + p[0] * u, b * H + p[1] * u)).join('L');
      t += band(d, u - 5, 6, 'miter', 'square');
    }
    return t;
  });

  mk('lanterne', 'Lanterne marocchine', 1, 6, '', () => {
    const W = 125, V = 1000 / 6, be = 0.4, k = 0.42;
    let d = '';
    for (let j = -1; j <= 6; j++) for (let i = -1; i <= 9; i++) {
      if ((i + j) & 1) continue;
      for (const g of [1, -1]) {
        const x0 = i * W, y0 = j * V, x1 = x0 + g * W, y1 = y0 + V, L = Math.hypot(W, V) * k, tx = g * Math.sin(be) * L, ty = Math.cos(be) * L;
        d += `M${pt(x0, y0)}C${pt(x0 + tx, y0 + ty)} ${pt(x1 - tx, y1 - ty)} ${pt(x1, y1)}`;
      }
    }
    return line(d);
  });

  mk('scacchiera-ondulata', 'Scacchiera ondulata', 1, 6, '', () => {
    const T = 1000 / 6, Am = 24;
    let d = '';
    for (let j = 1; j < 6; j++) {
      const p = [], q = [];
      for (let v = -20; v <= 1020; v += 10) {
        const w = Am * (j % 2 ? -1 : 1) * Math.sin((PI * v) / T);
        p.push(pt(v, j * T + w)); q.push(pt(j * T - w, v));
      }
      d += 'M' + p.join('L') + 'M' + q.join('L');
    }
    return line(d);
  });

  mk('archi-a-sorpresa', 'Archi a sorpresa', 1, 6, 'Ogni piastrella ha solo due archi, ma insieme disegnano strade che non ti aspetti.', () => {
    const T = 1000 / 3, h = T / 2, turn = [0, 1, 0, 1, 1, 0, 0, 1, 1];
    let d = '';
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const x = i * T, y = j * T;
      d += turn[j * 3 + i]
        ? `M${pt(x + h, y)}A${n(h)} ${n(h)} 0 0 1 ${pt(x, y + h)}M${pt(x + h, y + T)}A${n(h)} ${n(h)} 0 0 1 ${pt(x + T, y + h)}`
        : `M${pt(x + h, y)}A${n(h)} ${n(h)} 0 0 0 ${pt(x + T, y + h)}M${pt(x, y + h)}A${n(h)} ${n(h)} 0 0 0 ${pt(x + h, y + T)}`;
    }
    return hv([T, 2 * T], [T, 2 * T]) + line(d);
  });

  mk('quadrati-grandi-e-piccoli', 'Quadrati grandi e piccoli', 1, 6, '', () => {
    const u = 125;
    let t = '';
    for (let i = -6; i <= 8; i++) for (let j = -6; j <= 8; j++) {
      const x = (2 * i - j) * u, y = (i + 2 * j) * u;
      if (x < -400 || x > 1100 || y < -300 || y > 1100) continue;
      t += A.rect(x, y, 2 * u, 2 * u) + A.rect(x + 2 * u, y, u, u);
    }
    return t;
  });

  mk('raggi-di-sole', 'Raggi di sole', 1, 6, 'Il sole sorge dal bordo del foglio e manda raggi dappertutto.', () => {
    let d = '';
    for (let a = 15; a < 180; a += 15) { const p = pol(500, 1000, 100, (-a * PI) / 180), q = pol(500, 1000, 1300, (-a * PI) / 180); d += seg(p[0], p[1], q[0], q[1]); }
    return line(d) + hoop(500, 1000, 690) + hoop(500, 1000, 390) + A.circle(500, 1000, 130) + A.circle(500, 1000, 72);
  });

  mk('triangoli', 'Triangoli', 1, 6, '', () => {
    const a = 1000 / 3, h = (a * S3) / 2;
    let d = '';
    for (let k = 1; k <= 3; k++) d += seg(-20, k * h, 1020, k * h);
    for (let m = -3; m <= 6; m++) d += seg(m * a, 0, m * a + 1000 / S3, 1000) + seg(m * a, 0, m * a - 1000 / S3, 1000);
    return line(d);
  });

  mk('nastri-a-sorpresa', 'Nastri a sorpresa', 1, 6, 'Segui un nastro con il dito: dove andrà a finire?', () => {
    const r = A.rng(23), T = 200;
    const arc = (cx, cy, rad, a0) => { const p = pol(cx, cy, rad, a0), q = pol(cx, cy, rad, a0 + PI / 2); return `M${pt(p[0], p[1])}A${rad} ${rad} 0 0 1 ${pt(q[0], q[1])}`; };
    let d = '';
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      const x = i * T, y = j * T, o = r.chance(0.5);
      for (const rad of [69, 131]) d += o ? arc(x, y, rad, 0) + arc(x + T, y + T, rad, PI) : arc(x + T, y, rad, PI / 2) + arc(x, y + T, rad, (3 * PI) / 2);
    }
    return line(d);
  });

  /* ===== medi ===== */
  mk('quadrati-in-punta', 'Quadrati in punta', 2, 5, '', () => {
    let d = '';
    for (let k = -4; k <= 7; k++) d += seg(125 + 250 * k + 20, -20, 125 + 250 * k - 1020, 1020) + seg(125 + 250 * k - 20, -20, 125 + 250 * k + 1020, 1020);
    return hv([250, 500, 750], [250, 500, 750]) + line(d);
  });

  mk('punte-di-diamante', 'Punte di diamante', 2, 5, 'Come le pietre a punta di certi palazzi antichi, viste dall’alto.', () => {
    const T = 250, m = 75;
    let d = '';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = i * T, y = j * T;
      d += pg([[x + m, y + m], [x + T - m, y + m], [x + T - m, y + T - m], [x + m, y + T - m]]) + seg(x, y, x + m, y + m) + seg(x + T, y, x + T - m, y + m) + seg(x + T, y + T, x + T - m, y + T - m) + seg(x, y + T, x + m, y + T - m);
    }
    return hv([250, 500, 750], [250, 500, 750]) + line(d);
  });

  mk('girandole', 'Girandole', 2, 5, 'Colora un triangolo sì e uno no: le girandole cominciano a girare.', () => {
    const T = 1000 / 3;
    let d = '';
    for (let k = -2; k <= 5; k++) d += seg(k * T + 20, -20, k * T - 1020, 1020) + seg(k * T - 20, -20, k * T + 1020, 1020);
    return hv(steps(T / 2, 990, T / 2), steps(T / 2, 990, T / 2)) + line(d);
  });

  mk('spina-di-pesce', 'Spina di pesce', 2, 5, '', () => {
    let t = '';
    for (let j = -1; j <= 10; j++) for (let i = -1; i <= 10; i++) {
      const r = (((i - j) % 4) + 4) % 4;
      if (r === 0) t += A.rect(i * 100, j * 100, 200, 100);
      else if (r === 3) t += A.rect(i * 100, j * 100, 100, 200);
    }
    return t;
  });

  mk('intreccio-a-cesto', 'Intreccio a cesto', 2, 5, 'Tre strisce di qua e tre di là, come il fondo di un cesto.', () => {
    const T = 200;
    let d = '';
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) for (const f of [1 / 3, 2 / 3]) {
      d += (i + j) % 2 ? seg(i * T + f * T, j * T, i * T + f * T, j * T + T) : seg(i * T, j * T + f * T, i * T + T, j * T + f * T);
    }
    return hv([200, 400, 600, 800], [200, 400, 600, 800]) + line(d);
  });

  mk('capanna-di-tronchi', 'Capanna di tronchi', 2, 5, 'Un motivo delle coperte fatte a mano: i tronchi girano attorno al focolare.', () => {
    const T = 1000 / 3, w = T / 6;
    let t = '';
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) for (const a of [0, w]) {
      const x = i * T + a, y = j * T + a, S = T - 2 * a;
      t += A.rect(x, y, S - w, w) + A.rect(x + S - w, y, w, S - w) + A.rect(x + w, y + S - w, S - w, w) + A.rect(x, y + w, w, S - w);
    }
    return t;
  });

  mk('scozzese', 'Scozzese', 2, 5, 'Righe larghe e righe strette che si incrociano, come nelle stoffe dei pastori.', () => {
    const v = [];
    for (let k = 0; k < 3; k++) v.push(k * 1000 / 3 + 90, k * 1000 / 3 + 243.3, (k + 1) * 1000 / 3);
    v.pop();
    return hv(v, v);
  });

  mk('cubi', 'Cubi in fila', 2, 5, 'Sono solo rombi, ma l’occhio ci vede una pila di cubi.', () => {
    const R = 200 / S3;
    let d = '', l = '';
    for (let r = 0; r <= 6; r++) for (let c = -1; c <= 5; c++) {
      const x = c * 200 + (r % 2 ? 100 : 0), y = r * 1.5 * R;
      d += pg(hex(x, y, R, false));
      for (const a of [PI / 2, (7 * PI) / 6, (11 * PI) / 6]) { const p = pol(x, y, R, a); l += seg(x, y, p[0], p[1]); }
    }
    return fill(d) + line(l);
  });

  mk('stelle-ed-esagoni', 'Stelle ed esagoni', 2, 5, 'Attorno a ogni esagono sei triangoli: insieme fanno una stella.', () => {
    const s = 100 * S3;
    let d = '';
    for (let k = 1; k <= 5; k++) d += seg(-20, k * s, 1020, k * s);
    for (let m = -4; m <= 8; m++) d += seg(150 + 200 * m, 0, 150 + 200 * m + 1000 / S3, 1000) + seg(50 + 200 * m, 0, 50 + 200 * m - 1000 / S3, 1000);
    return line(d);
  });

  mk('quadrifogli', 'Quadrifogli', 2, 5, '', () => {
    let t = '';
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) t += hoop(i * 250, j * 250, 150);
    return t;
  });

  mk('squame', 'Squame di pesce', 2, 5, '', () => {
    let t = '';
    for (let k = 11; k >= -1; k--) for (let j = -1; j <= 5; j++) t += A.circle(j * 200 + (k % 2 ? 100 : 0), k * 100, 100);
    return t;
  });

  mk('rombi', 'Rombi', 2, 5, '', () => {
    const W = 100, V = 1000 / 6;
    let d = '', q = '';
    for (let m = -3; m <= 8; m++) d += seg(200 * m, 0, 200 * m + 600, 1000) + seg(200 * m, 0, 200 * m - 600, 1000);
    for (let j = 0; j <= 6; j++) for (let i = 0; i <= 10; i++) if ((i + j) & 1) q += pg([[i * W, j * V - 75], [i * W + 45, j * V], [i * W, j * V + 75], [i * W - 45, j * V]]);
    return line(d) + fill(q);
  });

  mk('cerchi-nei-cerchi', 'Cerchi nei cerchi', 2, 5, '', () => {
    let t = '', d = '';
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) d += diamond(i * 250, j * 250, 36);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (const r of [117, 80, 43]) t += A.circle(125 + i * 250, 125 + j * 250, r);
    return fill(d) + t;
  });

  mk('frecce', 'Frecce', 2, 5, '', () => {
    let d = '';
    for (let k = -1; k <= 8; k++) { const p = []; for (let j = 0; j <= 8; j++) p.push(pt(j * 125, k * 125 + 31 + (j % 2 ? 62.5 : 0))); d += 'M' + p.join('L'); }
    return hv(steps(125, 880, 125), []) + line(d);
  });

  mk('trecce', 'Trecce', 2, 5, 'Quattro trecce a due capi: un capo passa sopra, poi sotto, poi di nuovo sopra.', () => {
    const w = 46, sw = 5, amp = 60, per = 250, e = w / 2 + sw / 2;
    /* punto del capo all'altezza y, spostato di off lungo la perpendicolare */
    const P = (cx, g, y, off) => { const ph = (2 * PI * y) / per, dx = ((g * amp * 2 * PI) / per) * Math.cos(ph), L = Math.hypot(dx, 1); return pt(cx + g * amp * Math.sin(ph) + off / L, y - (off * dx) / L); };
    const curve = (cx, g, y0, y1, off) => { const q = []; for (let y = y0; y <= y1 + 0.01; y += 6.25) q.push(P(cx, g, y, off)); return 'M' + q.join('L'); };
    /* un tratto di capo: il bianco copre quello che sta sotto, poi i due bordi */
    const strand = (cx, g, y0, y1) => `<path d="${curve(cx, g, y0, y1, 0)}" fill="none" stroke="#fff" stroke-width="${w + sw}" stroke-linecap="butt"/>` + line(curve(cx, g, y0, y1, e) + curve(cx, g, y0, y1, -e));
    let t = '';
    for (let b = 0; b < 4; b++) {
      const cx = 125 + b * 250;
      t += strand(cx, 1, -50, 1050) + strand(cx, -1, -50, 1050);
      for (let m = 0; m <= 8; m += 2) t += strand(cx, 1, m * 125 - 43.75, m * 125 + 43.75);
    }
    return t;
  });

  mk('intreccio', 'Intreccio di nastri', 2, 5, 'Sopra e sotto, sopra e sotto: così si tesse una stoffa.', () => {
    const P = 1000 / 6, h = 52;
    let t = '', l = '';
    for (let i = 0; i <= 6; i++) t += A.rect(i * P - h, -30, 2 * h, 1060);
    for (let j = 0; j <= 6; j++) t += A.rect(-30, j * P - h, 1060, 2 * h);
    for (let j = 0; j <= 6; j++) for (let i = 0; i <= 6; i++) if ((i + j) & 1) {
      t += A.rect(i * P - h, j * P - h - 5, 2 * h, 2 * h + 10, 0, 'stroke="none"');
      l += seg(i * P - h, j * P - h - 9, i * P - h, j * P + h + 9) + seg(i * P + h, j * P - h - 9, i * P + h, j * P + h + 9);
    }
    return t + `<g stroke-linecap="butt">${line(l)}</g>`;
  });

  mk('elle-a-incastro', 'Elle a incastro', 2, 5, '', () => {
    const u = 1000 / 12;
    let d = '';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const x = i * 2 * u, y = j * 3 * u, f = (i + j) % 2;
      d += f ? `M${pt(x + 2 * u, y + 2 * u)}L${pt(x + u, y + 2 * u)}L${pt(x + u, y + u)}L${pt(x, y + u)}` : `M${pt(x, y + 2 * u)}L${pt(x + u, y + 2 * u)}L${pt(x + u, y + u)}L${pt(x + 2 * u, y + u)}`;
    }
    return hv(steps(2 * u, 990, 2 * u), steps(3 * u, 990, 3 * u)) + line(d);
  });

  mk('stella-a-otto-rombi', 'Stella a otto rombi', 2, 5, 'Otto rombi attorno a un punto: la stella delle vecchie trapunte.', () => {
    const T = 500, s = T / (2 + S2);
    let d = '';
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (let k = 0; k < 8; k++) {
      const cx = i * T + 250, cy = j * T + 250, a = (k * PI) / 4, p = pol(cx, cy, s, a), q = pol(cx, cy, s, a + PI / 4);
      d += pg([[cx, cy], p, [p[0] + q[0] - cx, p[1] + q[1] - cy], q]);
    }
    return hv([500], [500]) + fill(d);
  });

  mk('spirale', 'Girandola a spirale', 2, 5, '', () => {
    let d = '';
    for (let k = 0; k < 12; k++) {
      const p = [];
      for (let i = 0; i <= 40; i++) { const r = 60 * Math.pow(13, i / 40), q = pol(500, 500, r, (k * PI) / 6 + 0.9 * Math.log(r / 60)); p.push(pt(q[0], q[1])); }
      d += 'M' + p.join('L');
    }
    return line(d) + [570, 420, 300, 205, 130].map((r) => hoop(500, 500, r)).join('') + A.circle(500, 500, 72);
  });

  mk('perle-sulla-griglia', 'Perle sulla griglia', 2, 5, '', () => {
    let t = hv([250, 500, 750], [250, 500, 750]);
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) t += hoop(i * 250, j * 250, 78);
    return t;
  });

  /* ===== ricchi di dettagli ===== */
  mk('stelle-di-stoffa', 'Stelle di stoffa', 3, 4.5, 'Nove riquadri, e in ognuno una stella cucita con quadrati e triangoli.', () => {
    const c = 1000 / 9;
    let d = '';
    for (let bj = 0; bj < 3; bj++) for (let bi = 0; bi < 3; bi++) for (const [u, v] of [[1, 0], [0, 1], [2, 1], [1, 2]]) {
      const x = (bi * 3 + u) * c, y = (bj * 3 + v) * c;
      d += seg(x, y, x + c, y + c) + seg(x + c, y, x, y + c);
    }
    return hv(steps(c, 990, c), steps(c, 990, c)) + line(d);
  });

  mk('fiori-a-sei-petali', 'Fiori a sei petali', 3, 4, 'Basta un compasso: tanti cerchi uguali fanno nascere fiori a sei petali.', () => {
    const R = 200, V = (R * S3) / 2;
    let t = '', b = '';
    for (let j = -2; j <= 7; j++) for (let i = -1; i <= 6; i++) {
      const x = i * R + (j % 2 ? R / 2 : 0), y = 67 + j * V;
      t += hoop(x, y, R);
      b += A.circle(x, y, 40);
    }
    return t + b;
  });

  mk('onde-a-ventaglio', 'Onde a ventaglio', 3, 4.5, 'Un motivo giapponese: archi dentro archi, come onde viste dall’alto.', () => {
    let t = '';
    for (let k = -1; k <= 18; k++) for (let j = -1; j <= 4; j++) for (const r of [125, 85, 45]) t += A.circle(j * 250 + (k % 2 ? 125 : 0), k * 62.5, r);
    return t;
  });

  mk('ventagli', 'Ventagli', 3, 4.5, '', () => {
    let t = '';
    for (let k = -1; k <= 12; k++) for (let j = -1; j <= 3; j++) {
      const x = j * 400 + (k % 2 ? 200 : 0), y = k * 100;
      let d = '';
      for (const a of [-126, -102, -78, -54]) { const p = pol(x, y, 200, (a * PI) / 180); d += seg(x, y, p[0], p[1]); }
      t += A.circle(x, y, 200) + line(d) + A.circle(x, y, 54);
    }
    return t;
  });

  mk('anelli-intrecciati', 'Anelli intrecciati', 3, 4.5, '', () => {
    let t = '';
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) t += band(circD(i * 250, j * 250, 250 / (2 * Math.cos(PI / 8))), 28, 4.5);
    return t;
  });

  mk('stelle-negli-esagoni', 'Stelle negli esagoni', 3, 4.5, '', () => {
    const R = 200 / S3;
    let d = '';
    for (let c = 0; c <= 6; c++) for (let r = -1; r <= 5; r++) {
      const x = c * 1.5 * R, y = r * 200 + (c % 2 ? 100 : 0);
      d += pg(hex(x, y, R, true)) + pg(starPts(x, y, 100, 100 / S3, 6, 0));
    }
    return fill(d);
  });

  mk('caleidoscopio', 'Caleidoscopio', 3, 4.5, 'Dodici spicchi tutti uguali, come guardando dentro un caleidoscopio.', () => {
    const a = [60, 150, 190, 300, 340, 460, 520, 680, 760, 1000], b = [100, 120, 250, 270, 400, 430, 600, 640, 880, 920];
    let t = '', d = '';
    for (let k = 9; k >= 0; k--) t += fill(pg(starPts(500, 500, a[k], b[k], 12, 0)));
    for (let i = 0; i < 12; i++) {
      const p = pol(500, 500, a[1], (i * PI) / 6 - PI / 2), q = pol(500, 500, 1200, (i * PI) / 6 - PI / 2), p2 = pol(500, 500, b[1], ((i + 0.5) * PI) / 6 - PI / 2), q2 = pol(500, 500, 1200, ((i + 0.5) * PI) / 6 - PI / 2);
      d += seg(p[0], p[1], q[0], q[1]) + seg(p2[0], p2[1], q2[0], q2[1]);
    }
    return t + line(d) + A.circle(500, 500, 32);
  });

  mk('archi-intrecciati', 'Archi intrecciati', 3, 4.5, 'Archi che si scavalcano, come sui muri delle cattedrali normanne.', () => {
    let t = '';
    for (let r = 0; r < 5; r++) {
      const yb = (r + 1) * 200, ys = yb - 70;
      let d = seg(-20, yb, 1020, yb) + seg(-20, ys, 1020, ys);
      for (let i = -1; i <= 11; i++) d += seg(i * 100, ys, i * 100, yb) + `M${pt((i - 1) * 100, ys)}A100 100 0 0 1 ${pt((i + 1) * 100, ys)}`;
      t += line(d);
      for (let i = 0; i <= 10; i++) t += A.circle(i * 100, ys, 22);
    }
    return t;
  });

  mk('pavimento-cosmatesco', 'Pavimento cosmatesco', 3, 4.5, 'Tondi di marmo legati da fasce e circondati da triangolini: i pavimenti delle antiche chiese di Roma.', () => {
    const C = 500, m = 60;
    /* cornice a triangoli lungo i quattro bordi */
    let z = '';
    for (let s = 0; s < 4; s++) {
      const p = [];
      for (let k = 0; k <= 22; k++) { const u = m + k * 40, v = k % 2 ? 0 : m; p.push(s === 0 ? pt(u, v) : s === 1 ? pt(1000 - v, u) : s === 2 ? pt(1000 - u, 1000 - v) : pt(v, 1000 - u)); }
      z += 'M' + p.join('L');
    }
    let t = line(z) + A.rect(m, m, 1000 - 2 * m, 1000 - 2 * m);
    /* triangoli nei quattro riquadri fra un tondo e l'altro */
    let q = '';
    for (let s = 0; s < 4; s++) {
      const R = (x, y) => { const a = (s * PI) / 2, dx = x - C, dy = y - C; return pt(C + dx * Math.cos(a) - dy * Math.sin(a), C + dx * Math.sin(a) + dy * Math.cos(a)); };
      q += `M${R(320, 193)}L${R(380, m)}L${R(440, 193)}L${R(500, m)}L${R(560, 193)}L${R(620, m)}L${R(680, 193)}`;
      q += `M${R(410, 227)}L${R(446, 300)}M${R(500, 227)}L${R(500, 292)}M${R(590, 227)}L${R(554, 300)}`;
      q += `M${R(m, m)}L${R(140, 140)}M${R(210, m)}L${R(210, 100)}M${R(m, 210)}L${R(100, 210)}`;
    }
    t += line(q);
    /* fasce: lungo i lati e in diagonale */
    for (const [x0, y0, x1, y1] of [[210, 210, 790, 210], [790, 210, 790, 790], [790, 790, 210, 790], [210, 790, 210, 210], [210, 210, 790, 790], [790, 210, 210, 790]]) t += band(seg(x0, y0, x1, y1), 30, 4.5);
    /* tondi agli angoli */
    for (const [x, y] of [[210, 210], [790, 210], [790, 790], [210, 790]]) {
      t += A.circle(x, y, 112) + A.circle(x, y, 82) + fill(pg(starPts(x, y, 81, 46, 8, 0))) + A.circle(x, y, 52) + A.circle(x, y, 26);
    }
    /* tondo grande al centro */
    t += A.circle(C, C, 212) + A.circle(C, C, 178) + fill(pg(starPts(C, C, 177, 118, 12, 0))) + A.circle(C, C, 126) + A.circle(C, C, 98) +
      fill(pg(starPts(C, C, 97, 97, 2, 0))) + A.circle(C, C, 40);
    return t;
  });

  mk('rosette', 'Rosette in griglia', 3, 4.5, '', () => {
    const T = 1000 / 3;
    let t = '', d = '';
    for (let j = 0; j <= 3; j++) for (let i = 0; i <= 3; i++) d += pg(starPts(i * T, j * T, 46, 46, 2, 0));
    t += fill(d);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const cx = (i + 0.5) * T, cy = (j + 0.5) * T;
      let p = '';
      for (let k = 0; k < 8; k++) { const a = (k * PI) / 4, s = pol(cx, cy, 30, a), e = pol(cx, cy, 149, a); p += leafD(s[0], s[1], e[0], e[1], 22); }
      t += A.circle(cx, cy, 150) + fill(p) + A.circle(cx, cy, 38);
    }
    return t;
  });

  mk('esagoni-quadrati-triangoli', 'Esagoni, quadrati e triangoli', 3, 4.5, 'Tre forme diverse con i lati tutti uguali: si incastrano alla perfezione.', () => {
    const a = 200 / (1 + S3);
    let d = '';
    for (let r = 0; r <= 6; r++) for (let c = -1; c <= 5; c++) {
      const x = c * 200 + (r % 2 ? 100 : 0), y = r * 100 * S3;
      d += pg(hex(x, y, a, false));
      for (const f of [0, PI / 3, (2 * PI) / 3]) {
        const p = pol(x, y, a, f - PI / 6), q = pol(x, y, a, f + PI / 6), ox = Math.cos(f) * a, oy = Math.sin(f) * a;
        d += pg([p, q, [q[0] + ox, q[1] + oy], [p[0] + ox, p[1] + oy]]);
      }
    }
    return fill(d);
  });

  mk('piume', 'Piume', 3, 4.5, '', () => {
    let t = '';
    for (let k = 17; k >= -2; k--) for (let j = -1; j <= 5; j++) {
      const x = j * 200 + (k % 2 ? 100 : 0), y = k * 62 - 6;
      t += fill(`M${pt(x - 100, y)}A136 136 0 0 0 ${pt(x, y + 92.6)}A136 136 0 0 0 ${pt(x + 100, y)}L${pt(x + 100, y - 70)}L${pt(x - 100, y - 70)}Z`) +
        fill(leafD(x, y - 18, x, y + 68, 30)) + A.thin(line(seg(x, y, x, y + 48)), 3);
    }
    return t;
  });

  mk('stelle-a-otto-punte', 'Stelle a otto punte', 3, 4.5, 'Due quadrati uno sull’altro, uno dritto e uno in punta: nasce una stella.', () => {
    let d = '';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = 125 + i * 250, y = 125 + j * 250, h = 125 / S2;
      d += pg([[x - 125, y], [x, y - 125], [x + 125, y], [x, y + 125]]) + pg([[x - h, y - h], [x + h, y - h], [x + h, y + h], [x - h, y + h]]);
    }
    return line(d);
  });

  mk('pavimento-a-girasole', 'Pavimento a girasole', 3, 4.5, 'Due giri di spirali che si incrociano, come i semi al centro di un girasole.', () => {
    const N = 16, r0 = 110;
    let d = '';
    for (let k = 0; k < N; k++) for (const g of [1, -1]) {
      const p = [];
      for (let i = 0; i <= 36; i++) { const r = r0 * Math.pow(7, i / 36), q = pol(500, 500, r, (k * 2 * PI) / N + g * Math.log(r / r0)); p.push(pt(q[0], q[1])); }
      d += 'M' + p.join('L');
    }
    return line(d) + A.circle(500, 500, r0) + fill(pg(starPts(500, 500, r0 - 1, 60, 8, 0))) + A.circle(500, 500, 68) + A.circle(500, 500, 36);
  });

  ADC.addDrawings('geometrici', list);
})();
