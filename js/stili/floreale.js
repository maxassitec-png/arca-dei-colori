/* Arca dei Colori — stile Floreale: mazzi, vasi, ghirlande, cornici e croci di fiori.
   Usa il kit delle piante (A.piante) che sta in js/stili/botanica.js: quel file va caricato PRIMA di questo. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI, P = A.piante;
  if (!P) { if (typeof console !== 'undefined') console.error('floreale.js: va caricato dopo js/stili/botanica.js (kit delle piante)'); return; }
  const FI = P.fiori, F = P.F, LF = P.leaf, dir = P.dir, arcAt = P.arcAt;
  const SW = 4.5;
  const svg = (t, sw) => A.svg(t, { sw: sw || SW });
  const tav = (t, kind, sw) => A.svg(P.plate(t, { kind: kind == null ? 1 : kind }), { sw: sw || SW });
  const seg = (x0, y0, x1, y1) => A.open(`M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`);
  const ringD = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 0 1 ${n(cx + r)} ${n(cy)}A${n(r)} ${n(r)} 0 0 1 ${n(cx - r)} ${n(cy)}Z`;
  const STAMI = ['stami', 0.17, [-13, 13, 59, 85, 131, 157, 203, 229, 275, 301], 0.42];

  /* ---------- pezzi ---------- */
  /* fiori in cima agli steli che partono da (x, y): [tipo, direzione, lunghezza, raggio, curva, giro]
     tipo: un nome dei fiori pronti, oppure 'tulip', 'bud', 'iris'. Ritorna { st: steli, bl: fiori } */
  function steli(x, y, list, band) {
    let st = '', bl = '';
    for (const [k, a, L, R, b, rot] of list) {
      const sp = P.arc(x, y, a, L, b || 0, 4), e = P.endOf(sp);
      st += band === 0 ? P.line(sp) : P.stem(sp, band || 9, SW);
      if (k === 'tulip') bl += P.tulip(e[0], e[1] + 4, e[2], R * 2, { w: 1.1 });
      else if (k === 'bud') bl += P.bud(e[0], e[1], e[2], R * 2, { w: 1.1 });
      else if (k === 'iris') bl += iris(e[0], e[1] - R * 0.2, R, e[2]);
      else bl += FI[k](e[0], e[1], R, rot == null ? e[2] : rot);
    }
    return { st, bl };
  }
  /* rametto di foglie: gambo curvo con le foglie alterne e una in punta */
  function ramo(x, y, deg, L, o) {
    o = o || {};
    const sp = P.arc(x, y, deg, L, o.turn || 0, 5), e = P.endOf(sp), ll = o.ll || L * 0.34, kind = o.kind || 'ovale', lo = { w: o.w || 1, rib: o.rib == null ? 1 : o.rib, veins: 0 };
    return P.leaves(sp, o.k || 4, ll, kind, { ang: o.ang || 46, stalk: o.stalk == null ? 12 : o.stalk, from: o.from == null ? 0.22 : o.from, to: 0.86, taper: 0.2, leaf: lo, lbend: 10 }) + LF(e[0], e[1], e[2], ll * 0.9, kind, lo) + P.line(sp);
  }
  /* vaso: (x, y) = centro della bocca; W = mezza larghezza della pancia; h = altezza */
  const VASI = {
    tondo: [[-0.5, 0, 1], [-0.6, 0.16], [-1, 0.52], [-0.84, 0.86], [-0.5, 1, 1], [0.5, 1, 1], [0.84, 0.86], [1, 0.52], [0.6, 0.16], [0.5, 0, 1]],
    alto: [[-0.6, 0, 1], [-0.5, 0.2], [-0.96, 0.5], [-0.9, 0.8], [-0.6, 1, 1], [0.6, 1, 1], [0.9, 0.8], [0.96, 0.5], [0.5, 0.2], [0.6, 0, 1]],
    coccio: [[-1, 0, 1], [-0.72, 1, 1], [0.72, 1, 1], [1, 0, 1]],
    brocca: [[-0.56, 0, 1], [-0.5, 0.18], [-0.96, 0.56], [-0.86, 0.88], [-0.56, 1, 1], [0.56, 1, 1], [0.86, 0.88], [0.96, 0.56], [0.5, 0.18], [0.56, 0, 1]]
  };
  function vaso(x, y, W, h, kind, o) {
    o = o || {};
    const pts = VASI[kind || 'tondo'].map((p) => [x + p[0] * W, y + p[1] * h, p[2]]), d = P.d(pts, true), mh = Math.abs(VASI[kind || 'tondo'][0][0]) * W;
    let t = '';
    if (kind === 'brocca') t += A.band(`M${n(x + W * 0.62)} ${n(y + h * 0.2)}C${n(x + W * 1.5)} ${n(y + h * 0.16)} ${n(x + W * 1.56)} ${n(y + h * 0.72)} ${n(x + W * 0.9)} ${n(y + h * 0.7)}`, 20, SW);
    t += A.path(d);
    const lines = (o.bands || [0.44, 0.6]).map((v) => `M${n(x - W * 1.1)} ${n(y + h * v)}Q${n(x)} ${n(y + h * (v + 0.07))} ${n(x + W * 1.1)} ${n(y + h * v)}`).join('');
    t += A.clip(d, A.open(lines) + (o.deco ? o.deco : '')) + A.open(d);
    if (kind === 'brocca') t += A.path(`M${n(x - mh - 12)} ${n(y - 12)}L${n(x - mh - 44)} ${n(y - 26)}L${n(x - mh - 14)} ${n(y + 14)}Z`);
    return t + A.rect(x - mh - 12, y - 13, 2 * mh + 24, 26, 12);
  }
  /* cesto di vimini con il manico: (x, y) = centro del bordo */
  function cesto(x, y, W, h) {
    const d = P.d([[-0.94, 0, 1], [-0.84, 0.6], [-0.62, 0.96], [0, 1.02], [0.62, 0.96], [0.84, 0.6], [0.94, 0, 1]].map((p) => [x + p[0] * W, y + p[1] * h, p[2]]), true);
    let w = '';
    for (const v of [0.28, 0.52, 0.76]) w += `M${n(x - W)} ${n(y + h * v)}Q${n(x)} ${n(y + h * (v + 0.08))} ${n(x + W)} ${n(y + h * v)}`;
    let v2 = '';
    for (let i = -3; i <= 3; i++) v2 += `M${n(x + i * W * 0.24)} ${n(y)}L${n(x + i * W * 0.2)} ${n(y + h * 1.05)}`;
    return A.path(d) + A.clip(d, A.open(w) + A.thin(A.open(v2), 3)) + A.open(d) + A.rect(x - W - 8, y - 16, 2 * W + 16, 32, 14);
  }
  const manico = (x, y, W, H) => A.band(`M${n(x - W)} ${n(y)}C${n(x - W)} ${n(y - H)} ${n(x + W)} ${n(y - H)} ${n(x + W)} ${n(y)}`, 18, SW);
  /* cuore: (cx, cy) = centro, s = mezza larghezza circa */
  const heartD = (cx, cy, s) => `M${n(cx)} ${n(cy + s * 0.95)}C${n(cx - s * 1.5)} ${n(cy - s * 0.05)} ${n(cx - s * 0.95)} ${n(cy - s * 1.2)} ${n(cx)} ${n(cy - s * 0.42)}C${n(cx + s * 0.95)} ${n(cy - s * 1.2)} ${n(cx + s * 1.5)} ${n(cy - s * 0.05)} ${n(cx)} ${n(cy + s * 0.95)}Z`;
  /* iris: tre petali dritti e tre che ricadono */
  function iris(x, y, R, deg) {
    const m = F(x, y, deg || 0, 1), fan = (a, al, L, st) => P.shape(P.fanPts(al, st, L * R), P.mul(m, F(0, 0, a, 1)));
    let t = fan(-126, 34, 1.12, 'riccio') + fan(126, 34, 1.12, 'riccio') + fan(-24, 21, 0.84, 'tondo') + fan(24, 21, 0.84, 'tondo') + fan(0, 17, 1, 'tondo') + fan(180, 30, 1.2, 'riccio');
    return t + A.thin(seg(x + dir((deg || 0) + 180)[0] * R * 0.3, y + dir((deg || 0) + 180)[1] * R * 0.3, x + dir((deg || 0) + 180)[0] * R * 0.66, y + dir((deg || 0) + 180)[1] * R * 0.66), 3) + A.circle(x, y, R * 0.21);
  }
  /* ortensia: una palla di fiorellini a quattro petali */
  function ortensia(x, y, R, rot) {
    const r = R / 3.5;
    let t = P.shape(P.scallopPts(R + 6, 12, 0.07), F(x, y, rot || 0, 1));
    for (let i = 0; i < 6; i++) { const d = dir(i * 60 + (rot || 0)); t += FI.quattro(x + d[0] * r * 2.3, y + d[1] * r * 2.3, r, i * 37); }
    return t + FI.quattro(x, y, r, 20);
  }
  /* stelo di mughetto: un arco con le campanelle appese */
  function mughetto(x, y, deg, L, turn, k, H, w, from) {
    const sp = P.arc(x, y, deg, L, turn, 6);
    let t = P.line(sp);
    t += P.along(sp, k, (xx, yy, h, i) => { const g = turn > 0 ? 1 : -1, s = arcAt(xx, yy, h + g * 100, 26, g * 30, 1); return P.line(P.arc(xx, yy, h + g * 100, 26, g * 30, 2)) + P.bell(s[0], s[1], 180 + g * 8, (H || 62) - i * 3, { w: w || 1.3 }); }, from == null ? 0.42 : from, 0.96);
    return t;
  }
  /* ghirlanda: fiori lungo un cerchio, e fra un fiore e l'altro quattro foglie e una bacca.
     fiori = [[tipo, raggio, giro, opzioni]] */
  function ghirlanda(cx, cy, R, fiori, o) {
    o = o || {};
    const k = fiori.length, a0 = o.a0 || 0, Ll = o.leaf || 110, kind = o.kind || 'ovale';
    const ry = o.ry || R, el = `M${n(cx - R)} ${n(cy)}A${n(R)} ${n(ry)} 0 0 1 ${n(cx + R)} ${n(cy)}A${n(R)} ${n(ry)} 0 0 1 ${n(cx - R)} ${n(cy)}Z`;
    let t = A.band(el, o.band || 9, SW), top = '';
    for (let i = 0; i < k; i++) {
      const a = a0 + (i * 360) / k, m = a + 180 / k, d = dir(a), q = dir(m), px = cx + q[0] * R, py = cy + q[1] * ry, f = fiori[i];
      for (const [da, sc] of o.dentro === 0 ? [[-40, 1], [40, 1]] : [[-40, 1], [40, 1], [140, 0.8], [220, 0.8]]) { const ld = dir(m + da), st = o.stalk == null ? 24 : o.stalk; t += seg(px, py, px + ld[0] * st, py + ld[1] * st) + LF(px + ld[0] * st, py + ld[1] * st, m + da, Ll * sc - st * 0.6, kind, { rib: 1, veins: 0, w: o.w || 0.95 }); }
      t += A.circle(px, py, o.berry || 17);
      top += FI[f[0]](cx + d[0] * R, cy + d[1] * ry, f[1], a + (f[2] || 0), f[3]);
    }
    return t + top;
  }
  /* tavolo: una striscia in fondo, con l'orlo della tovaglia a festoni */
  const tavolo = (y, scallop) => A.path(`M-20 ${y}L1020 ${y}L1020 1020L-20 1020Z`) + (scallop ? A.path('M-20 ' + (y + 40) + Array.from({ length: 9 }, (v, i) => `Q${n(-20 + i * 116 + 58)} ${y + 96} ${n(-20 + (i + 1) * 116)} ${y + 40}`).join('') + `L1020 ${y}L-20 ${y}Z`) : '');
  /* candela accesa: (x, y) = base */
  function candela(x, y, w, h) {
    let t = A.ellipse(x, y + 6, w * 1.3, 20, 0) + A.rect(x - w / 2, y - h, w, h + 4, 8);
    t += A.path(`M${n(x - w / 2)} ${n(y - h + 20)}Q${n(x - w * 0.2)} ${n(y - h + 44)} ${n(x)} ${n(y - h + 20)}T${n(x + w / 2)} ${n(y - h + 20)}L${n(x + w / 2)} ${n(y - h)}L${n(x - w / 2)} ${n(y - h)}Z`);
    t += seg(x, y - h, x, y - h - 18);
    t += P.shape([[0, 0, 1], [-30, -40], [-18, -82], [0, -112, 1], [18, -82], [30, -40]], F(x, y - h - 12, 0, 1)) + P.shape([[0, -8, 1], [-13, -34], [0, -66, 1], [13, -34]], F(x, y - h - 12, 0, 1));
    return t;
  }
  /* libro aperto: (x, y) = centro in basso della piega */
  function libro(x, y, s) {
    const m = F(x, y, 0, s || 1);
    let t = P.shape([[-152, -4, 1], [-150, -110, 1], [0, -96, 1], [150, -110, 1], [152, -4, 1], [0, 12, 1]], m), th = '';
    for (const g of [-1, 1]) {
      t += P.shape([[0, 0, 1], [g * 40, -14], [g * 100, -18], [g * 140, -8, 1], [g * 140, -112, 1], [g * 100, -122], [g * 40, -118], [0, -102, 1]], m);
      for (const v of [-88, -66, -44]) th += P.line([[g * 22, v + 2], [g * 70, v - 8], [g * 122, v - 4]], m);
    }
    return t + A.thin(th, 3) + P.shape([[-9, -10, 1], [-9, 44, 1], [0, 32, 1], [9, 44, 1], [9, -10, 1]], m);
  }

  const colle = (y) => A.path(`M-20 ${y}Q250 ${y - 56} 500 ${y - 10}T1020 ${y - 30}L1020 1020L-20 1020Z`);
  const LL = { w: 0.9, rib: 1, veins: 2, teeth: 14 };

  function tulipaniVaso() {
    const s = steli(500, 600, [['tulip', -36, 240, 76, -14], ['tulip', -17, 300, 82, -6], ['tulip', 2, 340, 86, 2], ['tulip', 21, 300, 82, 8], ['tulip', 40, 240, 76, 16]], 10);
    let t = tavolo(840) + P.blade(470, 610, -64, 330, 34, -46, { base: 0.5 }) + P.blade(530, 610, 66, 320, 34, 48, { base: 0.5 });
    return tav(t + s.st + s.bl + vaso(500, 600, 170, 270, 'tondo'), 1);
  }
  function girasole() {
    let t = colle(880) + P.stem([[500, 560], [512, 800], [490, 1010]], 30, 5);
    t += LF(508, 800, -64, 300, 'cuore', { w: 0.9, veins: 3, bend: -14 }) + LF(498, 880, 66, 280, 'cuore', { w: 0.9, veins: 3, bend: 14 });
    return svg(t + FI.girasole(500, 400, 340, 0), 5);
  }
  function margherite() {
    let t = colle(890) + P.stem([[340, 420], [372, 700], [430, 900]], 16, SW) + P.stem([[710, 620], [670, 780], [590, 900]], 16, SW);
    t += P.oak(424, 884, -54, 270, { lobes: 4, w: 0.24, depth: 0.4 }) + P.oak(596, 888, 58, 250, { lobes: 4, w: 0.24, depth: 0.4 });
    return tav(t + FI.margherita(340, 330, 246, 8, { rings: [[11, 1, 'raggio', 1.22]] }) + FI.margherita(712, 622, 196, -10, { rings: [[9, 1, 'raggio', 1.22]] }), 1);
  }
  function rosa() {
    const sp = P.arc(506, 780, 46, 280, 40, 4), e = P.endOf(sp);
    let t = P.stem(sp, 12, SW) + P.stem([[500, 640], [512, 820], [486, 1010]], 22, SW);
    const L0 = { w: 0.9, rib: 1, veins: 2 };
    t += LF(508, 790, -68, 250, 'largo', L0) + LF(500, 850, 100, 200, 'largo', L0);
    t += P.bud(e[0], e[1], e[2], 150, { w: 1.1 });
    return tav(t + FI.rosa(500, 390, 290, 0), 1);
  }
  /* mazzo legato: fiori [tipo, x, y, raggio, giro], foglie [direzione, lunghezza, tipo], boccioli [x, y, direzione, altezza]; (tx, ty) = legatura */
  function mazzo(tx, ty, fiori, foglie, o) {
    o = o || {};
    let t = '', bl = '';
    for (const a of o.gambi || [-18, -7, 5, 16]) t += P.stem(P.arc(tx, ty + 30, 180 + a, o.coda || 170, a * 0.5, 3), 9, SW);
    for (const [x, y, a, H] of o.boccioli || []) t += P.stem([[tx, ty], [(x + tx) / 2 + (x - tx) * 0.1, (y + ty) / 2], [x, y]], 8, SW) + P.bud(x, y, a, H, { w: 1.1 });
    for (const [k, x, y] of fiori) t += P.stem([[tx, ty], [(x + tx) / 2 + (x - tx) * 0.12, (y + ty) / 2 + 10], [x, y]], 9, SW);
    for (const [a, L, kind, lo] of foglie) t += LF(tx + dir(a)[0] * 26, ty - 24 + dir(a)[1] * 26, a, L - 26, kind || 'ovale', Object.assign({ w: 0.9, rib: 1, veins: 2, bend: a * 0.2 }, lo));
    for (const [k, x, y, R, rot] of fiori) { bl += k === 'iris' ? iris(x, y, R, rot) : k === 'ortensia' ? ortensia(x, y, R, rot) : FI[k](x, y, R, rot); }
    return t + bl + (o.fiocco === 0 ? '' : P.bow(tx, ty, o.fiocco || 1.5, 0));
  }
  function mazzolino() {
    return tav(mazzo(500, 730, [['cinque', 290, 440, 132, -20], ['cinque', 710, 440, 132, 20], ['anemone', 500, 300, 165, 0]], [[-76, 300], [76, 300]], { gambi: [-12, 0, 12] }), 1);
  }
  function ghirlandaSemplice() {
    let t = ghirlanda(500, 480, 300, [['quattro', 80, 45], ['quattro', 80, 45], ['quattro', 80, 45]], { leaf: 190, berry: 18, dentro: 0 });
    return tav(t + P.bow(500, 780, 1.5, 0), 1);
  }
  function papaveri() {
    const b = P.arc(500, 900, 4, 330, 150, 8), e = P.endOf(b);
    let t = colle(880) + P.stem([[330, 420], [362, 700], [432, 900]], 13, SW) + P.stem([[712, 570], [676, 760], [590, 900]], 13, SW) + P.stem(b, 10, SW);
    t += P.oak(400, 886, -64, 250, { sharp: 1, lobes: 4, depth: 0.6, w: 0.26, bend: -16 }) + P.oak(624, 888, 64, 240, { sharp: 1, lobes: 4, depth: 0.6, w: 0.26, bend: 16 });
    t += P.bud(e[0], e[1], e[2], 110, { w: 1.2, sepals: 0 });
    return tav(t + FI.papavero(326, 346, 228, 10) + FI.papavero(716, 560, 180, 50), 1);
  }
  function brocca() {
    const s = steli(500, 560, [['tulip', -40, 220, 62, -14], ['cinque', -14, 330, 96, -6, 0], ['cinque', 16, 250, 86, 6, 30], ['tulip', 42, 230, 62, 16]], 9);
    let t = tavolo(850, 1) + LF(480, 570, -84, 220, 'ovale', { w: 0.9, veins: 2 }) + LF(520, 570, 78, 240, 'ovale', { w: 0.9, veins: 2 });
    return tav(t + s.st + s.bl + vaso(500, 560, 170, 300, 'brocca'), 1);
  }
  function fioreFarfalla() {
    let t = colle(900) + P.stem([[430, 600], [452, 800], [440, 1010]], 22, SW);
    t += LF(448, 820, -70, 260, 'largo', { w: 0.9, veins: 3 }) + LF(450, 880, 66, 250, 'largo', { w: 0.9, veins: 3 });
    t += FI.anemone(430, 520, 290, 12, { c: ['punti', 0.24, 9] });
    return tav(t + P.butterfly(790, 220, 1.9, 24), 1);
  }
  function croceSemplice() {
    let t = A.rays(500, 338, 8, 6) + A.path('M-20 800Q250 730 500 790T1020 760L1020 1020L-20 1020Z') + A.cross(500, 110, 300, 760, 440, 96);
    const v = [[400, 900], [470, 770], [560, 620], [470, 470], [540, 338], [500, 200]];
    t += P.leaves(v, 5, 104, 'cuore', { ang: 70, stalk: 22, from: 0.1, to: 0.92, leaf: { w: 0.9, rib: 1, veins: 0 }, skip: [2] }) + P.stem(v, 9, SW);
    return svg(t + FI.cinque(540, 338, 78, 0) + FI.cinque(330, 338, 62, 20) + FI.cinque(690, 338, 62, 40), 5);
  }
  function viole() {
    let t = tavolo(840, 1);
    for (const [x, y, a, L] of [[330, 640, -70, 170], [670, 640, 70, 170], [420, 640, -24, 150], [580, 640, 24, 150]]) t += LF(x, y, a, L, 'tondo', { w: 0.9, veins: 2 });
    t += FI.viola(330, 470, 124, -14) + FI.viola(672, 470, 124, 14) + FI.viola(500, 380, 132, 0);
    return tav(t + vaso(500, 650, 200, 220, 'coccio', { bands: [0.24] }), 1);
  }
  function cuoreRosa() {
    let t = A.path(heartD(500, 520, 336)) + A.path(heartD(500, 526, 286));
    for (const a of [-64, 64, -122, 122]) t += LF(500 + dir(a)[0] * 120, 500 + dir(a)[1] * 120, a, 150, 'largo', { w: 0.9, veins: 2 });
    t += FI.rosa(500, 500, 160, 0) + FI.cinque(160, 160, 72, 0) + FI.cinque(840, 160, 72, 30);
    return tav(t, 1);
  }
  function mazzoPeonie() {
    return tav(mazzo(500, 790, [['peonia', 296, 474, 150, -30], ['peonia', 704, 474, 150, 30], ['peonia', 500, 286, 172, 0]], [[-74, 330, 'largo', {}], [74, 330, 'largo', {}]], { fiocco: 1.6, gambi: [-12, 0, 12] }) + P.butterfly(160, 200, 1.05, -24) + P.butterfly(840, 220, 1, 30) + P.bee(150, 640, 1.4, 60) + FI.cinque(850, 680, 62, 0), 1);
  }
  function ghirlandaColomba() {
    const C = { c: STAMI };
    let t = ghirlanda(500, 500, 342, [['rosa', 82], ['cinque', 62, 0, C], ['rosa', 82], ['cinque', 62, 0, C], ['rosa', 82], ['cinque', 62, 0, C], ['rosa', 82], ['cinque', 62, 0, C]], { leaf: 104 });
    return tav(t + A.dove(516, 566, 1.1, false, true), 1);
  }
  function ghirlandaCroce() {
    let t = ghirlanda(500, 500, 338, [['margherita', 90], ['anemone', 74], ['margherita', 90], ['anemone', 74], ['margherita', 90], ['anemone', 74]], { leaf: 130, a0: 30 });
    return tav(t + A.cross(500, 300, 200, 400, 250, 66), 4);
  }
  function ghirlandaCuore() {
    const f = [];
    for (let i = 0; i < 10; i++) f.push(i % 2 ? ['viola', 58, 0] : ['rosa', 60, 0]);
    let t = ghirlanda(500, 500, 350, f, { leaf: 84, berry: 15, stalk: 14, dentro: 0 });
    return tav(t + A.path(heartD(500, 506, 170)) + A.path(heartD(500, 510, 116)), 1);
  }
  function cestoFiori() {
    const s = steli(500, 640, [['tulip', -32, 270, 58, -10], ['tulip', 0, 320, 62, 0], ['tulip', 32, 270, 58, 10]], 9);
    let t = tavolo(850) + manico(500, 640, 262, 560) + s.st;
    for (const [x, y, a, L] of [[250, 620, -76, 200], [750, 620, 76, 200], [380, 560, -30, 190], [620, 560, 30, 190]]) t += LF(x, y, a, L, 'ovale', { w: 0.95, veins: 2 });
    t += s.bl + FI.cinque(196, 600, 62, 0, { c: STAMI }) + FI.cinque(804, 600, 62, 30, { c: STAMI }) + FI.margherita(318, 566, 90, 10) + FI.margherita(682, 566, 90, -10) + FI.rosa(500, 548, 100, 0);
    return tav(t + cesto(500, 640, 290, 220), 1);
  }

  function finestra() {
    let t = '';
    for (const x of [110, 770]) { t += A.rect(x, 116, 120, 490, 6); for (const v of [238, 360, 482]) t += seg(x, v, x + 120, v); }
    t += A.rect(240, 106, 520, 510, 10) + A.rect(268, 134, 464, 454) + A.open('M500 134L500 588M268 361L732 361');
    t += A.path('M268 134L500 134C470 230 380 300 268 320Z') + A.path('M732 134L500 134C530 230 620 300 732 320Z');
    t += A.rect(196, 616, 608, 34, 10);
    const s = steli(500, 720, [['cinque', -40, 250, 70, -20, 0], ['tulip', -20, 290, 58, -8], ['margherita', 0, 330, 82, 0, 0], ['tulip', 20, 290, 58, 8], ['cinque', 40, 250, 70, 20, 30]], 8);
    t += s.st + LF(420, 720, -76, 180, 'ovale', { veins: 2 }) + LF(580, 720, 76, 180, 'ovale', { veins: 2 }) + s.bl;
    t += ramo(262, 760, 196, 150, { k: 2, ll: 70, turn: 30, kind: 'cuore' }) + ramo(738, 760, 164, 150, { k: 2, ll: 70, turn: -30, kind: 'cuore' });
    t += A.rect(236, 716, 528, 132, 12) + A.open('M236 760L764 760');
    return tav(t, 1);
  }
  function corniceOvale() {
    const f = [];
    for (let i = 0; i < 8; i++) f.push(i % 2 ? ['rosa', 92, 0] : ['cinque', 62, 0, { c: STAMI }]);
    return tav(ghirlanda(500, 500, 316, f, { ry: 372, leaf: 96, berry: 15, dentro: 0, a0: 0 }), 1);
  }
  function angoli() {
    const sp = (g) => {
      const X = (v) => (g > 0 ? v : 1000 - v), r = g > 0 ? 0 : 180;
      let t = '';
      for (const [x, y, a, L] of [[262, 262, 135, 200], [170, 320, 176, 170], [320, 170, 94, 170]]) t += LF(X(x), X(y), a + r, L, 'largo', { w: 0.9, rib: 1, veins: 2 });
      t += P.tendril(X(420), X(150), 80 + r, 130, 1.4) + P.tendril(X(150), X(420), 190 + r, 130, 1.4, { flip: 1 });
      t += P.bud(X(460), X(104), 76 + r, 96, { w: 1.1 }) + P.bud(X(104), X(460), 194 + r, 96, { w: 1.1 });
      return t + FI.cinque(X(380), X(128), 64, r, { c: STAMI }) + FI.cinque(X(128), X(380), 64, 30 + r, { c: STAMI }) + FI.rosa(X(196), X(196), 112, r);
    };
    return tav(A.rect(236, 356, 528, 288, 34) + A.rect(260, 380, 480, 240, 22) + sp(1) + sp(-1), 2);
  }
  function mazzoGigli() {
    const LG = { w: 0.8, veins: 0 };
    return tav(mazzo(500, 800, [['giglio', 392, 590, 112, -20], ['giglio', 608, 590, 112, 40], ['giglio', 286, 392, 134, -10], ['giglio', 714, 392, 134, 30], ['giglio', 500, 262, 156, 0]], [[-82, 330, 'lancia', LG], [82, 330, 'lancia', LG], [-62, 250, 'lancia', LG], [62, 250, 'lancia', LG]], { boccioli: [[130, 560, -50, 120], [870, 560, 50, 120]], fiocco: 1.5 }), 1);
  }
  function irisGiardino() {
    const s = steli(500, 890, [['iris', -16, 480, 132, -8, 0], ['iris', 0, 610, 144, 2, 0], ['iris', 17, 470, 128, 8, 0]], 12);
    let t = colle(900);
    for (const [x, a, L, b] of [[400, -34, 520, -24], [600, 36, 500, 26], [350, -52, 380, -30], [650, 54, 370, 32]]) t += P.blade(x, 896, a, L, 26, b, { base: 0.7 });
    return tav(t + s.st + s.bl + P.butterfly(790, 300, 1.05, -20) + P.butterfly(200, 360, 1, 30), 3);
  }
  function campanule() {
    let t = colle(900);
    for (const [x, a, L] of [[410, -60, 200], [590, 60, 200], [470, -24, 170], [530, 26, 170]]) t += LF(x, 890, a, L, 'cuore', { w: 0.9, veins: 2 });
    t += mughetto(470, 890, -2, 730, -42, 4, 104, 1, 0.36) + mughetto(530, 890, 2, 670, 46, 4, 100, 1, 0.38);
    return tav(t + P.bee(800, 600, 1.4, -40) + P.butterfly(500, 200, 1.3, 10) + P.butterfly(160, 520, 0.9, 30), 1);
  }
  function ramoUccellino() {
    const sp = [[60, 660], [290, 620], [520, 520], [740, 440], [960, 350]], tw = [[520, 520], [560, 350], [650, 210]];
    let t = '';
    for (const [x, y, a, L] of [[200, 640, -30, 140], [420, 570, 150, 140], [700, 456, -40, 130], [860, 400, 130, 130], [550, 400, -60, 120]]) t += P.line(P.arc(x, y, a, 30, 0, 2)) + LF(x + dir(a)[0] * 30, y + dir(a)[1] * 30, a, L, 'largo', LL);
    t += P.ribbon(tw, [9, 5], { cap: 'round' }) + P.ribbon(sp, [15, 7], { cap: 'round' });
    for (const [x, y, a, H] of [[150, 610, -20, 84], [640, 190, 30, 84], [940, 330, 60, 80], [470, 470, -50, 78]]) t += P.bud(x, y, a, H, { w: 1.15 });
    for (const [x, y, R, r] of [[250, 560, 74, 0], [400, 640, 66, 30], [560, 300, 76, 10], [690, 380, 70, 40], [820, 480, 70, 20], [620, 560, 66, 50], [880, 290, 62, 0], [110, 720, 62, 20]]) t += FI.ciliegio(x, y, R, r);
    return tav(t + P.bird(350, 606, 1.55, false, 0), 1);
  }
  const agrifoglio = (x, y, a, L) => P.oak(x, y, a, L, { sharp: 1, lobes: 3, depth: 0.5, w: 0.3, skew: 1, veins: 0 });
  function stellaNatale() {
    let t = '';
    for (const [x, y, a, L] of [[150, 120, 110, 190], [150, 120, 160, 190], [850, 120, -110, 190], [850, 120, -160, 190]]) t += agrifoglio(x + dir(a)[0] * 30, y + dir(a)[1] * 30, a, L);
    for (const [x, y] of [[130, 100], [172, 112], [146, 146], [870, 100], [828, 112], [854, 146]]) t += A.circle(x, y, 22);
    t += FI.stella(500, 430, 300, 0) + FI.stella(210, 790, 132, 20) + FI.stella(790, 790, 132, 40);
    return tav(t + agrifoglio(500, 760, 180, 150) + A.circle(476, 760, 22) + A.circle(524, 760, 22), 2);
  }
  function mughetti() {
    let t = colle(900) + P.blade(420, 896, -40, 560, 70, -30, { base: 0.5 }) + P.blade(580, 896, 44, 520, 66, 32, { base: 0.5 });
    t += mughetto(460, 890, -4, 740, -44, 6, 56, 1.3) + mughetto(540, 890, 4, 680, 48, 6, 56, 1.3);
    return tav(t + P.butterfly(500, 250, 1.3, 0) + P.bee(870, 590, 1.45, -50), 3);
  }
  function dalieVaso() {
    const s = steli(500, 600, [['dalia', -40, 290, 96, -12, 0], ['dalia', 40, 290, 96, 12, 30], ['dalia', 0, 400, 98, 0, 15]], 10);
    let t = tavolo(850, 1);
    for (const [a, L] of [[-78, 260], [78, 260], [-20, 220], [22, 220]]) t += LF(500, 596, a, L, 'largo', LL);
    return tav(t + s.st + s.bl + vaso(500, 600, 150, 280, 'alto'), 1);
  }
  function ghirlandaCandela() {
    const f = [];
    for (let i = 0; i < 6; i++) f.push(['anemone', 78, 0]);
    return tav(ghirlanda(500, 500, 340, f, { leaf: 140, dentro: 0, a0: 30 }) + candela(500, 690, 90, 250), 1);
  }
  function ghirlandaLibro() {
    const f = [];
    for (let i = 0; i < 6; i++) f.push(['margherita', 78, 0, { rings: [[10, 1, 'raggio', 1.22]] }]);
    return tav(ghirlanda(500, 500, 340, f, { leaf: 140, dentro: 0, a0: 30 }) + libro(500, 590, 1.3) + A.cross(500, 300, 90, 150, 90, 26), 4);
  }
  function ortensie() {
    let t = colle(900) + P.stem([[340, 360], [380, 660], [470, 900]], 14, SW) + P.stem([[690, 520], [640, 720], [540, 900]], 14, SW);
    for (const [x, y, a, L] of [[400, 700, -100, 240], [420, 760, 40, 200], [610, 760, 110, 240], [480, 880, -50, 220], [530, 884, 54, 210]]) t += LF(x, y, a, L, 'largo', LL);
    return tav(t + ortensia(340, 340, 200, 0) + ortensia(692, 520, 176, 30), 1);
  }
  function festone() {
    const sp = [[100, 190], [250, 400], [500, 490], [750, 400], [900, 190]];
    let t = '';
    for (const g of [-1, 1]) t += P.shape([[0, 0, 1], [g * -26, 150], [g * -50, 300, 1], [g * -22, 280, 1], [g * 4, 320, 1], [g * 16, 150]], F(g < 0 ? 100 : 900, 190, 0, 1));
    t += P.leaves(sp, 6, 110, 'ovale', { pair: 1, ang: 80, stalk: 26, from: 0.14, to: 0.86, leaf: { veins: 0, w: 0.95 }, lbend: 0 });
    t += P.stem(sp, 10, SW);
    const kinds = [['cinque', 66], ['margherita', 82], ['anemone', 80], ['rosa', 104], ['anemone', 80], ['margherita', 82], ['cinque', 66]];
    t += P.along(sp, 7, (x, y, h, i) => FI[kinds[i][0]](x, y, kinds[i][1], i * 20, kinds[i][0] === 'margherita' ? { rings: [[10, 1, 'raggio', 1.22]] } : undefined), 0.06, 0.94);
    t += P.bow(100, 176, 1.25, 0) + P.bow(900, 176, 1.25, 0);
    t += P.butterfly(320, 760, 1.2, 20) + P.butterfly(690, 700, 1, -24) + FI.cinque(500, 800, 70, 0, { c: STAMI }) + LF(440, 830, -100, 130, 'ovale', {}) + LF(560, 830, 100, 130, 'ovale', {});
    return tav(t, 1);
  }
  function annaffiatoio() {
    const s = steli(500, 540, [['tulip', -52, 210, 56, -14], ['margherita', -24, 270, 84, -8, 0], ['cinque', 2, 340, 80, 0, 10], ['margherita', 28, 270, 84, 8, 20], ['tulip', 54, 210, 56, 14]], 9);
    let t = colle(900) + A.band('M400 548C400 420 600 420 600 548', 18, SW);
    t += LF(470, 550, -80, 200, 'ovale', { veins: 2 }) + LF(530, 550, 80, 200, 'ovale', { veins: 2 }) + s.st + s.bl;
    t += P.ribbon([[380, 760], [270, 690], [180, 560]], [22, 13]) + A.ellipse(170, 548, 46, 20, -34);
    t += A.band('M636 600C780 590 790 790 636 780', 20, SW);
    const d = 'M352 540L648 540L632 850L368 850Z';
    t += A.path(d) + A.clip(d, A.open('M340 640L660 640M340 690L660 690')) + A.open(d) + A.rect(340, 524, 320, 30, 12);
    t += FI.cinque(180, 860, 60, 0) + FI.cinque(830, 850, 64, 20) + LF(240, 890, -40, 110, 'ovale', {}) + LF(770, 890, 40, 110, 'ovale', {});
    return tav(t, 1);
  }
  function campo() {
    const g = [['rosa', 170, 170, 168], ['margherita', 500, 150, 160], ['dalia', 830, 170, 166], ['girasole', 180, 500, 170], ['peonia', 500, 500, 178], ['zinnia', 830, 500, 160], ['anemone', 170, 830, 166], ['papavero', 500, 846, 168], ['stella', 830, 830, 170]];
    let t = '';
    for (const [x, y] of [[335, 335], [665, 335], [335, 665], [665, 665]]) for (const a of [45, 135, 225, 315]) t += LF(x, y, a, 120, 'ovale', { veins: 0 });
    for (const [x, y, a] of [[335, 20, 180], [665, 20, 180], [335, 980, 0], [665, 980, 0], [20, 335, 90], [20, 665, 90], [980, 335, 270], [980, 665, 270]]) t += LF(x, y, a - 30, 120, 'ovale', { veins: 0 }) + LF(x, y, a + 30, 120, 'ovale', { veins: 0 });
    for (const [x, y] of [[335, 335], [665, 335], [335, 665], [665, 665]]) t += A.circle(x, y, 22);
    g.forEach(([k, x, y, R], i) => { t += FI[k](x, y, R, i * 17); });
    return svg(t, 4.5);
  }
  function croceFiorita() {
    let t = A.rays(500, 340, 16, 11) + A.path('M-20 860Q250 800 500 850T1020 830L1020 1020L-20 1020Z');
    t += A.poly([[408, 60], [592, 60], [592, 248], [850, 248], [850, 432], [592, 432], [592, 940], [408, 940], [408, 432], [150, 432], [150, 248], [408, 248]]);
    for (const [x, y, a] of [[500, 244, 90], [500, 244, 270], [500, 436, 90], [500, 436, 270], [500, 610, 90], [500, 610, 270], [500, 780, 90], [500, 780, 270], [372, 340, 0], [372, 340, 180], [628, 340, 0], [628, 340, 180]]) t += LF(x, y, a, 84, 'ovale', { w: 1.1, rib: 0 });
    t += FI.margherita(500, 148, 80, 0, { rings: [[10, 1, 'raggio', 1.22]] }) + FI.anemone(500, 524, 80, 20) + FI.cinque(500, 696, 78, 0, { c: STAMI }) + FI.zinnia(500, 862, 72, 10);
    t += FI.anemone(246, 340, 80, 0) + FI.anemone(754, 340, 80, 30) + FI.rosa(500, 340, 90, 0);
    return svg(t, 4.5);
  }

  const M10 = { rings: [[10, 1, 'raggio', 1.22]] };
  function cuoreFiori() {
    let t = A.path(heartD(500, 520, 410));
    const fl = [['rosa', 292, 356, 104, 0], ['rosa', 708, 356, 104, 30], ['cinque', 500, 430, 72, 0, { c: STAMI }], ['margherita', 216, 536, 76, 0, M10], ['anemone', 384, 560, 84, 10], ['anemone', 616, 560, 84, 30], ['margherita', 784, 536, 76, 20, M10],
      ['viola', 316, 690, 72, -10], ['peonia', 500, 706, 104, 0], ['viola', 684, 690, 72, 10], ['cinque', 410, 826, 60, 0], ['cinque', 590, 826, 60, 30], ['quattro', 500, 900, 40, 45]];
    for (const [x, y, a, L] of [[150, 430, -60, 90], [850, 430, 60, 90], [300, 470, 180, 80], [700, 470, 180, 80], [230, 640, -120, 90], [770, 640, 120, 90], [404, 700, 180, 70], [596, 700, 180, 70], [340, 790, -140, 80], [660, 790, 140, 80]]) t += LF(x, y, a, L, 'ovale', { w: 1.1, rib: 0 });
    for (const [k, x, y, R, r, e] of fl) t += FI[k](x, y, R, r, e);
    t += P.butterfly(130, 150, 1, -30) + P.butterfly(870, 150, 1, 30);
    return tav(t, 1);
  }
  function ghirlandaAgnello() {
    let t = ghirlanda(500, 500, 350, [['rosa', 86], ['margherita', 78, 0, M10], ['anemone', 76], ['margherita', 78, 0, M10], ['rosa', 86], ['margherita', 78, 0, M10], ['anemone', 76], ['margherita', 78, 0, M10]], { leaf: 100 });
    t += A.path('M300 640Q400 600 500 630T700 640Q620 700 500 700T300 640Z') + A.sheep(486, 640, 2.05, false);
    return tav(t, 1);
  }
  function mazzoGrande() {
    const f = [['margherita', 168, 470, 100, 0, M10], ['margherita', 832, 470, 100, 20, M10], ['rosa', 300, 290, 122, 0], ['rosa', 700, 290, 122, 40], ['anemone', 330, 600, 96, 10], ['anemone', 670, 600, 96, 30], ['peonia', 500, 190, 140, 0], ['dalia', 500, 450, 98, 0], ['rosa', 500, 660, 86, 20]];
    let t = '';
    for (const a of [-12, 0, 12]) t += P.stem(P.arc(500, 860, 180 + a, 120, a * 0.5, 3), 9, SW);
    for (const [k, x, y] of f) t += P.stem([[500, 830], [(x + 500) / 2 + (x - 500) * 0.12, (y + 830) / 2 + 10], [x, y]], 9, SW);
    for (const [a, L] of [[-88, 360], [88, 360], [-70, 300], [70, 300]]) t += LF(500, 800, a, L, 'largo', { w: 0.9, veins: 2, bend: a * 0.2 });
    for (const [k, x, y, R, r, e] of f) t += FI[k](x, y, R, r, e);
    return tav(t + P.bow(500, 830, 1.5, 0), 1);
  }
  function giardinoFarfalle() {
    const g = [['margherita', 190, -4, 380, 92, -6, 0], ['tulip', 345, -2, 300, 66, 4], ['girasole', 500, 0, 520, 118, 4, 0], ['tulip', 655, 2, 300, 66, -4], ['cinque', 810, 4, 400, 84, 6, 0]];
    let t = A.circle(170, 170, 70) + A.cloud(560, 190, 250) + colle(900), bl = '';
    for (const [k, x, a, L, R, b, rot] of g) {
      const s = steli(x, 890, [[k, a, L, R, b, rot]], 11);
      t += s.st + LF(x, 880, -50, 150, 'ovale', { veins: 2 }) + LF(x, 880, 50, 150, 'ovale', { veins: 2 });
      bl += s.bl;
    }
    return tav(t + bl + P.butterfly(330, 420, 1.1, 24) + P.butterfly(700, 380, 1, -30), 1);
  }
  function uccellini() {
    const sp = [[60, 600], [300, 640], [520, 600], [760, 640], [960, 590]];
    let t = '';
    for (const [x, y, a, L] of [[150, 610, -30, 120], [250, 640, 160, 120], [770, 640, 200, 120], [870, 620, 30, 120], [520, 604, 180, 120]]) t += seg(x, y, x + dir(a)[0] * 30, y + dir(a)[1] * 30) + LF(x + dir(a)[0] * 30, y + dir(a)[1] * 30, a, L, 'largo', { w: 0.9, veins: 2 });
    t += P.ribbon([[210, 630], [190, 500], [150, 390]], [8, 5], { cap: 'round' }) + P.ribbon([[190, 520], [240, 470]], [6, 4], { cap: 'round' }) + P.ribbon([[790, 640], [810, 500], [850, 390]], [8, 5], { cap: 'round' }) + P.ribbon([[810, 520], [760, 470]], [6, 4], { cap: 'round' }) + P.ribbon([[505, 600], [500, 700], [500, 770]], [8, 5], { cap: 'round' }) + P.ribbon([[500, 690], [440, 730]], [6, 4], { cap: 'round' }) + P.ribbon([[500, 690], [560, 730]], [6, 4], { cap: 'round' });
    t += P.ribbon(sp, [14, 8], { cap: 'round' });
    for (const [x, y, R, r] of [[146, 356, 70, 0], [268, 448, 62, 20], [854, 356, 70, 40], [732, 448, 62, 10], [500, 826, 70, 30], [404, 756, 60, 0], [596, 756, 60, 20]]) t += FI.ciliegio(x, y, R, r);
    t += A.path(heartD(500, 450, 46));
    return tav(t + P.bird(380, 630, 1.6, false, 0) + P.bird(640, 628, 1.6, true, 0), 3);
  }
  function corniceFiori() {
    let t = A.rect(236, 236, 528, 528, 30) + A.rect(262, 262, 476, 476, 20);
    const side = [['margherita', 0.36, 80, M10], ['cinque', 0.5, 64, { c: STAMI }], ['margherita', 0.64, 80, M10]];
    let bl = '';
    for (let q = 0; q < 4; q++) {
      const pt = (u, d) => { const v = 1000 * u, o = 130 + d; return q === 0 ? [v, o] : q === 1 ? [1000 - o, v] : q === 2 ? [1000 - v, 1000 - o] : [o, 1000 - v]; };
      for (const u of [0.26, 0.43, 0.57, 0.74]) { const p = pt(u, 0); t += LF(p[0], p[1], q * 90 - 30, 96, 'ovale', { rib: 0, w: 1.1 }) + LF(p[0], p[1], q * 90 + 180 + 30, 96, 'ovale', { rib: 0, w: 1.1 }); }
      for (const [k, u, R, e] of side) { const p = pt(u, 0); bl += FI[k](p[0], p[1], R, q * 90, e); }
      const c = pt(0.14, 10);
      bl += FI.rosa(c[0], c[1], 104, q * 90);
    }
    return svg(t + bl, 4.5);
  }
  function vasoFesta() {
    const f = [['dalia', 176, 520, 96, 0], ['dalia', 824, 520, 96, 20], ['rosa', 300, 330, 116, 0], ['rosa', 700, 330, 116, 40], ['margherita', 390, 520, 84, 0, M10], ['margherita', 610, 520, 84, 20, M10], ['peonia', 500, 220, 150, 0]];
    let t = tavolo(850, 1);
    for (const [k, x, y] of f) t += P.stem([[500, 640], [(x + 500) / 2 + (x - 500) * 0.1, (y + 640) / 2 + 10], [x, y]], 9, SW);
    for (const [a, L] of [[-90, 330], [90, 330], [-66, 250], [66, 250]]) t += LF(500, 636, a, L, 'largo', { w: 0.9, veins: 2, bend: a * 0.2 });
    for (const [k, x, y, R, r, e] of f) t += FI[k](x, y, R, r, e);
    t += vaso(500, 640, 190, 230, 'tondo', { bands: [0.34, 0.7], deco: A.path(heartD(500, 760, 34)) });
    return tav(t, 1);
  }
  function girasoli() {
    let t = A.circle(850, 150, 66) + colle(900);
    t += P.stem([[500, 420], [510, 700], [500, 900]], 20, SW) + P.stem([[236, 560], [270, 760], [330, 900]], 16, SW) + P.stem([[770, 590], [740, 770], [680, 900]], 16, SW);
    for (const [x, y, a, L] of [[505, 760, -66, 220], [505, 700, 68, 210], [300, 830, -80, 170], [710, 836, 80, 170]]) t += LF(x, y, a, L, 'cuore', { w: 0.9, veins: 2 });
    return tav(t + FI.girasole(236, 500, 128, 10) + FI.girasole(770, 530, 126, -10) + FI.girasole(500, 300, 196, 0), 1);
  }
  function ghirlandaRose() {
    const f = [];
    for (let i = 0; i < 8; i++) f.push(['rosa', 92, i * 20]);
    return tav(ghirlanda(500, 500, 346, f, { leaf: 100 }) + A.path(heartD(500, 506, 120)) + A.path(heartD(500, 510, 72)), 1);
  }
  function prato() {
    const g = [['papavero', 150, -6, 420, 104, -6, 20], ['margherita', 300, -2, 560, 84, 2, 0], ['papavero', 450, 2, 330, 96, 4, 60], ['margherita', 600, 0, 600, 86, -2, 10], ['papavero', 760, 4, 440, 104, 6, 40], ['margherita', 880, 6, 300, 76, 6, 20]];
    let t = A.circle(840, 160, 64) + colle(900), bl = '';
    for (const [x, a, L, b] of [[220, -10, 300, -20], [380, 8, 260, 24], [530, -6, 320, -16], [690, 10, 280, 22], [830, -4, 240, -14], [80, 12, 240, 20]]) t += P.blade(x, 896, a, L, 16, b);
    for (const [k, x, a, L, R, b, rot] of g) { const s = steli(x, 890, [[k, a, L, R, b, rot]], 9); t += s.st; bl += s.bl; }
    return tav(t + bl + P.butterfly(420, 200, 1.05, 20) + P.bee(700, 250, 1.2, -50), 1);
  }
  function lavandaApi() {
    let t = colle(900);
    /* arnia di paglia */
    const d = 'M650 880C650 660 700 560 780 560C860 560 910 660 910 880Z';
    t += A.path(d) + A.clip(d, A.open('M640 640L920 640M640 700L920 700M640 760L920 760M640 820L920 820')) + A.open(d) + A.path('M752 880L752 842A28 28 0 0 1 808 842L808 880Z', 'fill="#111"');
    let top = '';
    for (const [x, a, L, b] of [[180, -12, 520, -10], [300, -2, 620, 2], [420, 8, 540, 10], [540, 14, 420, 14]]) {
      const sp = P.arc(x, 890, a, L, b, 5), e = P.endOf(sp);
      t += P.leaves(sp, 2, 110, 'olivo', { ang: 40, stalk: 18, from: 0.2, to: 0.5, leaf: { w: 1.4, rib: 0 }, lbend: 8 }) + P.stem(sp, 8, SW);
      top += P.spikeFl(e[0], e[1], e[2], 230, 4);
    }
    return tav(t + top + P.bee(640, 300, 1.4, 60) + P.bee(820, 420, 1.25, -40) + P.bee(560, 160, 1.1, 100), 1);
  }
  function coronaAvvento() {
    const cx = 500, cy = 700, rx = 380, ry = 130;
    const arc = (a0, a1, k) => { const p = []; for (let i = 0; i <= k; i++) { const a = ((a0 + ((a1 - a0) * i) / k) * PI) / 180; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; };
    const lv = (sp, k) => P.leaves(sp, k, 120, 'lancia', { pair: 1, ang: 60, stalk: 16, from: 0.04, to: 0.96, leaf: { w: 1.1, rib: 0 }, lbend: 0 }) + P.stem(sp, 12, SW);
    let t = lv(arc(180, 360, 10), 9);
    for (const [x, h] of [[270, 330], [424, 300], [576, 300], [730, 330]]) t += candela(x, 690, 78, h);
    t += lv(arc(0, 180, 10), 9);
    for (const a of [30, 150]) { const p = [cx + Math.cos((a * PI) / 180) * rx, cy + Math.sin((a * PI) / 180) * ry]; t += FI.stella(p[0], p[1], 84, a); }
    t += FI.stella(500, 836, 96, 0);
    for (const a of [62, 118]) { const p = [cx + Math.cos((a * PI) / 180) * rx, cy + Math.sin((a * PI) / 180) * ry]; t += A.circle(p[0] - 20, p[1], 20) + A.circle(p[0] + 20, p[1] + 6, 20) + A.circle(p[0], p[1] - 24, 20); }
    for (const [x, y, R] of [[150, 170, 46], [850, 170, 46], [500, 110, 54], [320, 90, 30], [680, 90, 30]]) t += A.star(x, y, R, R * 0.45, 5, 0);
    return tav(t, 2);
  }
  function arcoFiori() {
    let t = A.circle(500, 430, 96) + A.path('M-20 640Q250 560 500 620T1020 600L1020 1020L-20 1020Z') + A.path('M-20 800Q260 740 500 790T1020 770L1020 1020L-20 1020Z');
    t += A.path('M430 1020Q470 800 486 700L514 700Q540 800 600 1020Z');
    /* la chiesetta */
    t += A.rect(440, 590, 120, 110) + A.path('M426 594L500 530L574 594Z') + A.path('M484 700L484 660A16 16 0 0 1 516 660L516 700Z') + A.rect(486, 480, 28, 56) + A.path('M478 484L500 458L522 484Z') + A.open('M500 458L500 428M488 440L512 440');
    t += A.band('M190 960L190 420A310 310 0 0 1 810 420L810 960', 22, SW);
    const ks = [['rosa', 74], ['cinque', 60], ['margherita', 68], ['anemone', 66]];
    let bl = '';
    for (let i = 0; i <= 8; i++) { const a = -90 + i * 22.5, d = dir(a), x = 500 + d[0] * 310, y = 420 + d[1] * 310, k = ks[i % 4]; t += LF(x, y, a - 50, 96, 'ovale', { rib: 0, w: 1.1 }) + LF(x, y, a + 50, 96, 'ovale', { rib: 0, w: 1.1 }); bl += FI[k[0]](x, y, k[1], a, k[0] === 'margherita' ? M10 : k[0] === 'cinque' ? { c: STAMI } : undefined); }
    for (const g of [-1, 1]) for (const [y, k] of [[560, 1], [700, 3], [840, 2]]) { const x = 500 + g * 310; t += LF(x, y - 70, g * 60, 90, 'ovale', { rib: 0, w: 1.1 }) + LF(x, y - 70, g * -60, 90, 'ovale', { rib: 0, w: 1.1 }); bl += FI[ks[k][0]](x, y, ks[k][1], 0, ks[k][0] === 'margherita' ? M10 : ks[k][0] === 'cinque' ? { c: STAMI } : undefined); }
    return tav(t + bl, 1);
  }
  function peoniaGrande() {
    const sp = P.arc(520, 800, 60, 250, 40, 4), e = P.endOf(sp), s2 = P.arc(480, 800, -62, 240, -40, 4), e2 = P.endOf(s2);
    let t = P.stem(sp, 12, SW) + P.stem(s2, 12, SW) + P.stem([[500, 700], [506, 860], [490, 1010]], 22, SW);
    t += LF(470, 856, -84, 220, 'largo', LL) + LF(534, 872, 84, 220, 'largo', LL) + P.bud(e[0], e[1], e[2], 130, { w: 1.15 }) + P.bud(e2[0], e2[1], e2[2], 120, { w: 1.15 });
    t += P.bloom(500, 420, 330, { rot: 0, seed: 41, rings: P.nest([[9, 1, 'riccio', 1.3], [8, 0.83, 'riccio', 1.3], [7, 0.67, 'riccio', 1.3], [6, 0.51, 'riccio', 1.3], [5, 0.36, 'tondo', 1.3]]), c: ['spira', 0.17] });
    return tav(t, 1);
  }
  function daliaGrande() {
    let t = '';
    for (const [x, y, a] of [[120, 120, 135], [880, 120, 225], [880, 880, 315], [120, 880, 45]]) t += LF(x, y, a - 40, 170, 'ovale', { veins: 2 }) + LF(x, y, a + 40, 170, 'ovale', { veins: 2 }) + A.circle(x, y, 30);
    t += P.bloom(500, 500, 400, { rot: 0, rings: [[18, 1, 'punta', 1.3, 0, 0.5, 'alt'], [16, 0.82, 'punta', 1.3, 11, 0.38, 'alt'], [14, 0.65, 'punta', 1.3, 0, 0.26, 'alt'], [12, 0.48, 'punta', 1.3, 15, 0.14, 'alt'], [8, 0.3, 'punta', 1.25, 0, 0, 'alt']], c: ['disco', 0.12, 0.5] });
    return tav(t, 2);
  }
  function mazzoRose() {
    let t = P.shape([[500, 950, 1], [180, 420, 1], [330, 330], [500, 390], [670, 330], [820, 420, 1]]);
    for (const [a, L] of [[-52, 250], [52, 250]]) t += LF(500, 560, a, L + 150, 'largo', { w: 0.8, veins: 2 });
    for (const [x, y, R, r] of [[290, 470, 76, 0], [710, 470, 76, 30], [370, 350, 78, 20], [630, 350, 78, 50], [500, 250, 84, 0], [440, 500, 76, 40], [564, 500, 76, 10]]) t += FI.rosa(x, y, R, r);
    t += P.shape([[500, 950, 1], [214, 520, 1], [470, 650, 1], [540, 800, 1]]) + P.shape([[500, 950, 1], [786, 520, 1], [520, 640, 1], [452, 800, 1]]);
    return tav(t + P.bow(500, 800, 1.5, 0), 1);
  }

  /* ---------- disegni ---------- */
  ADC.addDrawings('floreale', [
    { id: 'floreale-tulipani-vaso', title: 'Tulipani nel vaso', level: 1, make: tulipaniVaso },
    { id: 'floreale-girasole', title: 'Il girasole', level: 1, make: girasole },
    { id: 'floreale-margherite', title: 'Due margherite', level: 1, make: margherite },
    { id: 'floreale-rosa', title: 'La rosa', level: 1, ref: 'Isaia 35,1', text: 'Si rallegri il deserto e fiorisca la steppa.', make: rosa },
    { id: 'floreale-mazzolino', title: 'Mazzolino con il fiocco', level: 1, make: mazzolino },
    { id: 'floreale-ghirlanda-semplice', title: 'Ghirlanda di foglie', level: 1, make: ghirlandaSemplice },
    { id: 'floreale-papaveri', title: 'Due papaveri', level: 1, make: papaveri },
    { id: 'floreale-brocca', title: 'La brocca fiorita', level: 1, make: brocca },
    { id: 'floreale-fiore-farfalla', title: 'Il fiore e la farfalla', level: 1, make: fioreFarfalla },
    { id: 'floreale-croce-semplice', title: 'Croce con i fiori', level: 1, ref: 'Giovanni 12,24', text: 'Dalla croce nasce la vita nuova, come un fiore dal seme.', make: croceSemplice },
    { id: 'floreale-viole', title: 'Vasetto di viole', level: 1, make: viole },
    { id: 'floreale-cuore-rosa', title: 'Cuore con la rosa', level: 1, ref: '1 Giovanni 4,8', text: 'Dio è amore.', make: cuoreRosa },
    { id: 'floreale-mazzo-peonie', title: 'Mazzo di peonie', level: 3, make: mazzoPeonie },
    { id: 'floreale-ghirlanda-colomba', title: 'Ghirlanda con la colomba', level: 3, ref: 'Matteo 3,16', text: 'Lo Spirito di Dio scese come una colomba.', make: ghirlandaColomba },
    { id: 'floreale-ghirlanda-croce', title: 'Ghirlanda con la croce', level: 3, make: ghirlandaCroce },
    { id: 'floreale-ghirlanda-cuore', title: 'Ghirlanda con il cuore', level: 3, make: ghirlandaCuore },
    { id: 'floreale-cesto', title: 'Cesto di fiori', level: 3, make: cestoFiori },
    { id: 'floreale-finestra', title: 'Fiori alla finestra', level: 2, make: finestra },
    { id: 'floreale-cornice-ovale', title: 'Cornice ovale di rose', level: 3, make: corniceOvale },
    { id: 'floreale-angoli', title: 'Angoli fioriti', level: 2, make: angoli },
    { id: 'floreale-mazzo-gigli', title: 'Mazzo di gigli', level: 2, ref: 'Matteo 6,28', text: 'Guardate i gigli del campo.', make: mazzoGigli },
    { id: 'floreale-iris', title: 'Gli iris', level: 2, make: irisGiardino },
    { id: 'floreale-campanule', title: 'Le campanule', level: 2, make: campanule },
    { id: 'floreale-ramo-uccellino', title: 'Ramo fiorito con l’uccellino', level: 2, ref: 'Matteo 6,26', text: 'Guardate gli uccelli del cielo: il Padre vostro li nutre.', make: ramoUccellino },
    { id: 'floreale-stella-natale', title: 'La stella di Natale', level: 2, make: stellaNatale },
    { id: 'floreale-mughetti', title: 'I mughetti', level: 2, make: mughetti },
    { id: 'floreale-dalie-vaso', title: 'Vaso di dalie', level: 2, make: dalieVaso },
    { id: 'floreale-ghirlanda-candela', title: 'Ghirlanda con la candela', level: 2, ref: 'Giovanni 8,12', text: 'Io sono la luce del mondo.', make: ghirlandaCandela },
    { id: 'floreale-ghirlanda-libro', title: 'Ghirlanda con il libro', level: 3, ref: 'Salmo 119,105', text: 'Lampada per i miei passi è la tua parola.', make: ghirlandaLibro },
    { id: 'floreale-ortensie', title: 'Le ortensie', level: 2, make: ortensie },
    { id: 'floreale-festone', title: 'Festone di fiori', level: 3, make: festone },
    { id: 'floreale-annaffiatoio', title: 'L’annaffiatoio fiorito', level: 2, make: annaffiatoio },
    { id: 'floreale-campo', title: 'Campo di grandi fiori', level: 3, make: campo },
    { id: 'floreale-croce-fiorita', title: 'Croce fiorita', level: 2, ref: 'Galati 6,14', text: 'La croce di Gesù, coperta di fiori nel giorno di Pasqua.', make: croceFiorita },
    { id: 'floreale-cuore-fiori', title: 'Cuore di fiori', level: 3, ref: '1 Corinzi 13,13', text: 'Fede, speranza e carità: ma la più grande è la carità.', make: cuoreFiori },
    { id: 'floreale-ghirlanda-agnello', title: 'Ghirlanda con l’agnello', level: 3, ref: 'Giovanni 1,29', text: 'Ecco l’agnello di Dio.', make: ghirlandaAgnello },
    { id: 'floreale-mazzo-grande', title: 'Il grande mazzo', level: 3, make: mazzoGrande },
    { id: 'floreale-giardino-farfalle', title: 'Giardino con le farfalle', level: 2, make: giardinoFarfalle },
    { id: 'floreale-uccellini', title: 'Uccellini tra i fiori', level: 2, make: uccellini },
    { id: 'floreale-cornice-fiori', title: 'Cornice di fiori', level: 3, make: corniceFiori },
    { id: 'floreale-vaso-festa', title: 'Il vaso della festa', level: 3, make: vasoFesta },
    { id: 'floreale-girasoli', title: 'I girasoli', level: 2, make: girasoli },
    { id: 'floreale-ghirlanda-rose', title: 'Ghirlanda di rose', level: 3, make: ghirlandaRose },
    { id: 'floreale-prato', title: 'Prato di margherite e papaveri', level: 2, ref: 'Salmo 23,2', text: 'Su pascoli erbosi mi fa riposare.', make: prato },
    { id: 'floreale-lavanda-api', title: 'Lavanda e api', level: 2, make: lavandaApi },
    { id: 'floreale-corona-avvento', title: 'Corona dell’Avvento', level: 3, ref: 'Isaia 9,1', text: 'Il popolo che camminava nelle tenebre ha visto una grande luce.', make: coronaAvvento },
    { id: 'floreale-arco', title: 'Arco di fiori', level: 3, make: arcoFiori },
    { id: 'floreale-peonia-grande', title: 'La grande peonia', level: 2, make: peoniaGrande },
    { id: 'floreale-dalia-grande', title: 'La grande dalia', level: 2, make: daliaGrande },
    { id: 'floreale-mazzo-rose', title: 'Mazzo di rose', level: 3, make: mazzoRose },
    /*DISEGNI*/
  ]);
})();
