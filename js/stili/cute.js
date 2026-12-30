/* Arca dei Colori — stile Cute: i cuccioli del creato.
   Testa grande, corpo piccolo, occhioni con i riflessi bianchi e un piccolo paesaggio intorno
   (prato, stagno, ramo, neve, mare). Ogni cucciolo ha i suoi tratti veri: proboscide, criniera, strisce, guscio. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI;
  const P = A.path, O = A.open, C = A.circle, E = A.ellipse, D = A.dot, R = A.rect;
  const SW = 5.5, BL = 'stroke-width="4"';

  /* ---------- Mattoncini ---------- */
  const rotAttr = (deg, x, y) => (deg ? `transform="rotate(${n(deg)} ${n(x)} ${n(y)})"` : '');
  const spin = (deg, x, y, body) => `<g transform="rotate(${n(deg)} ${n(x)} ${n(y)})">${body}</g>`;
  const white = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" stroke="none"/>`;
  const fillOnly = (d) => P(d, 'stroke="none"');
  const thin = (body, w) => A.thin(body, w || 4.2);
  const U = (d, x, y, s, rot, extra) => P(A.tf(d, x, y, s / 100, false), [rotAttr(rot, x, y), extra || ''].join(' ').trim());
  const HEART = 'M0 -35C-25 -100 -105 -90 -100 -25C-97 30 -35 62 0 100C35 62 97 30 100 -25C105 -90 25 -100 0 -35Z';
  const SPARK = 'M0 -100Q24 -24 100 0Q24 24 0 100Q-24 24 -100 0Q-24 -24 0 -100Z';
  const DROP = 'M0 -100C40 -40 70 5 70 40C70 78 38 100 0 100C-38 100 -70 78 -70 40C-70 5 -40 -40 0 -100Z';
  const CLOUD = 'M-100 40C-150 40 -160 -20 -112 -30C-120 -80 -50 -100 -30 -62C-5 -110 70 -100 78 -50C130 -62 160 0 120 40Z';
  const heart = (x, y, s, rot) => U(HEART, x, y, s, rot);
  const spark = (x, y, s, rot) => U(SPARK, x, y, s, rot);
  const drop = (x, y, s, rot) => U(DROP, x, y, s, rot);
  const cloud = (x, y, s) => U(CLOUD, x, y, s);
  const almondD = (x, y, l, w) => `M${n(x)} ${n(y - l)}C${n(x + w)} ${n(y - l * 0.45)} ${n(x + w)} ${n(y + l * 0.45)} ${n(x)} ${n(y + l)}C${n(x - w)} ${n(y + l * 0.45)} ${n(x - w)} ${n(y - l * 0.45)} ${n(x)} ${n(y - l)}Z`;
  const almond = (x, y, l, w, rot, extra) => P(almondD(x, y, l, w), [rotAttr(rot, x, y), extra || ''].join(' ').trim());
  const blobD = (cx, cy, rx, ry, q) => {
    q = q || 0.6;
    const a = rx * q, b = ry * q;
    return `M${n(cx)} ${n(cy - ry)}C${n(cx + a)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy - b)} ${n(cx + rx)} ${n(cy)}C${n(cx + rx)} ${n(cy + b)} ${n(cx + a)} ${n(cy + ry)} ${n(cx)} ${n(cy + ry)}C${n(cx - a)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy + b)} ${n(cx - rx)} ${n(cy)}C${n(cx - rx)} ${n(cy - b)} ${n(cx - a)} ${n(cy - ry)} ${n(cx)} ${n(cy - ry)}Z`;
  };
  const blob = (cx, cy, rx, ry, q, extra) => P(blobD(cx, cy, rx, ry, q), extra);
  function softStarD(cx, cy, R1, R2, pts, rot) {
    const v = [];
    for (let i = 0; i < pts * 2; i++) {
      const a = ((rot || 0) * PI) / 180 + (i * PI) / pts - PI / 2, rr = i % 2 ? R2 : R1;
      v.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m = mid(v[v.length - 1], v[0]), d = `M${n(m[0])} ${n(m[1])}`;
    for (let i = 0; i < v.length; i++) { m = mid(v[i], v[(i + 1) % v.length]); d += `Q${n(v[i][0])} ${n(v[i][1])} ${n(m[0])} ${n(m[1])}`; }
    return d + 'Z';
  }
  const star = (x, y, r, rot) => P(softStarD(x, y, r * 1.45, r * 0.6, 5, rot));
  function crescentD(cx, cy, R1, dx, dy, r2) {
    const d = Math.hypot(dx, dy), a = (R1 * R1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(R1 * R1 - a * a), ux = dx / d, uy = dy / d;
    const px = cx + a * ux, py = cy + a * uy;
    return `M${n(px + h * uy)} ${n(py - h * ux)}A${R1} ${R1} 0 1 0 ${n(px - h * uy)} ${n(py + h * ux)}A${r2} ${r2} 0 ${a > d ? 1 : 0} 1 ${n(px + h * uy)} ${n(py - h * ux)}Z`;
  }
  /* sagoma, poi linee solo dentro, poi di nuovo il contorno */
  const inside = (d, body) => P(d) + A.clip(d, body) + O(d);
  /* tubi che si fondono in una sola forma (rami, coralli, corna): prima tutti i bordi, poi tutti i bianchi */
  const tubi = (list, w) => list.map((d) => `<path d="${d}" fill="none" stroke-width="${n(w + 2 * SW)}"/>`).join('') + list.map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${n(w)}"/>`).join('');
  const band = (d, w) => A.band(d, w, SW);
  /* ciuffo d'erba: tre foglie con la punta tonda in una sola zona (s = larghezza, circa) */
  const tuft = (x, y, s) => U('M-40 0C-46 -24 -44 -50 -30 -58C-20 -52 -16 -34 -12 -16C-12 -50 -8 -78 4 -84C14 -76 14 -48 14 -16C18 -36 26 -54 38 -56C48 -46 44 -22 40 0Z', x, y, s);

  /* ---------- Paesaggio ---------- */
  const prato = (y, a, b) => P(`M-10 ${y}C250 ${y - (a == null ? 40 : a)} 600 ${y + (b == null ? 20 : b)} 1010 ${y - 10}L1010 1010L-10 1010Z`);
  const fiore = (x, y, r, k) => {
    let t = '';
    k = k || 5;
    for (let i = 0; i < k; i++) { const a = (i / k) * PI * 2 - PI / 2; t += C(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * (k > 5 ? 0.4 : 0.5)); }
    return t + C(x, y, r * 0.4);
  };
  /* fiore con lo stelo e una foglia */
  const fioreS = (x, y, r, stem, k) => {
    const l = r * 0.7, sx = x + stem * 0.0504, sy = y + stem * 0.7;
    return thin(O(`M${n(x)} ${n(y)}Q${n(x + stem * 0.12)} ${n(y + stem * 0.5)} ${n(x)} ${n(y + stem)}`), 4.5) + (stem >= r * 2 ? almond(sx + 5.5 + l * 0.883, sy + l * 0.469, l, r * 0.42, 118) : '') + fiore(x, y, r, k);
  };
  const tulipano = (x, y, s) => thin(O(`M${n(x)} ${n(y)}L${n(x)} ${n(y + 95 * s)}`), 4.5) + almond(x - 26 * s, y + 62 * s, 34 * s, 17 * s, -38) +
    P(A.tf('M-34 -10C-40 -50 -30 -62 -24 -66C-14 -52 -6 -46 0 -62C6 -46 14 -52 24 -66C30 -62 40 -50 34 -10C30 22 -30 22 -34 -10Z', x, y, s, false));
  function sunny(cx, cy, r, k, len) {
    let t = '';
    for (let i = 0; i < k; i++) { const a = (i * 360) / k - 90, p = A.pol(cx, cy, r + 32, a), q = A.pol(cx, cy, r + 32 + len, a); t += band(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`, 20); }
    return t + C(cx, cy, r);
  }
  const albero = (x, y, s) => P(`M${n(x - 18 * s)} ${n(y)}Q${n(x - 8 * s)} ${n(y - 60 * s)} ${n(x - 13 * s)} ${n(y - 110 * s)}L${n(x + 13 * s)} ${n(y - 110 * s)}Q${n(x + 8 * s)} ${n(y - 60 * s)} ${n(x + 18 * s)} ${n(y)}Z`) + P(A.scallop(x, y - 165 * s, 84 * s, 74 * s, 9));
  const pino = (x, y, s) => R(x - 9 * s, y - 34 * s, 18 * s, 36 * s) +
    [0, 1, 2].map((i) => P(`M${n(x - (62 - i * 13) * s)} ${n(y - (30 + i * 46) * s)}Q${n(x)} ${n(y - (22 + i * 46) * s)} ${n(x + (62 - i * 13) * s)} ${n(y - (30 + i * 46) * s)}L${n(x)} ${n(y - (106 + i * 46) * s)}Z`)).join('');
  const sasso = (x, y, rx, ry) => P(`M${n(x - rx)} ${n(y)}C${n(x - rx)} ${n(y - ry * 1.3)} ${n(x + rx * 0.2)} ${n(y - ry * 1.5)} ${n(x + rx)} ${n(y)}Z`);
  const fungo = (x, y, s) => { const k = A.at(x, y, s, false); return k.path('M-20 0C-24 -30 -22 -50 -16 -62L16 -62C22 -50 24 -30 20 0Z') + k.path('M-62 -56C-60 -112 -30 -134 0 -134C30 -134 60 -112 62 -56C40 -46 -40 -46 -62 -56Z') + k.circle(-26, -86, 13) + k.circle(20, -98, 14); };
  /* foglia con la nervatura; due = true la divide in due zone */
  const foglia = (x, y, l, w, rot, due) => almond(x, y, l, w, rot) + (due ? spin(rot, x, y, O(`M${n(x)} ${n(y - l)}L${n(x)} ${n(y + l)}`)) : w >= 26 ? spin(rot, x, y, thin(O(`M${n(x)} ${n(y - l * 0.5)}L${n(x)} ${n(y + l * 0.5)}`))) : '');
  /* fogliona della giungla: nervatura centrale e venature che la dividono in spicchi */
  function fogliona(x, y, l, w, rot, segs) {
    let v = `M${n(x)} ${n(y - l - 5)}L${n(x)} ${n(y + l + 5)}`;
    for (let i = 1; i <= segs; i++) { const yy = y - l + (2 * l * i) / (segs + 1); v += `M${n(x)} ${n(yy + 14)}L${n(x - w)} ${n(yy - 26)}M${n(x)} ${n(yy + 14)}L${n(x + w)} ${n(yy - 26)}`; }
    return spin(rot, x, y, inside(almondD(x, y, l, w), O(v)));
  }
  const farfallina = (x, y, s, rot) => { const k = A.at(x, y, s, false); return spin(rot || 0, x, y, k.ellipse(-24, -16, 24, 20, 30) + k.ellipse(24, -16, 24, 20, -30) + k.ellipse(-18, 18, 17, 15, -20) + k.ellipse(18, 18, 17, 15, 20) + k.ellipse(0, 0, 7, 26) + thin(k.open('M-3 -24Q-10 -42 -20 -44M3 -24Q10 -42 20 -44'), 3.6)); };
  const uccelli = (list) => thin(O(list.map(([x, y, s]) => `M${n(x - 26 * s)} ${n(y)}Q${n(x - 13 * s)} ${n(y - 18 * s)} ${n(x)} ${n(y)}Q${n(x + 13 * s)} ${n(y - 18 * s)} ${n(x + 26 * s)} ${n(y)}`).join('')), 4.5);
  const alga = (x, y, h, flip) => A.at(x, y, h / 100, flip).path('M-9 0C-20 -28 7 -44 -7 -68C-13 -82 -3 -94 -4 -100C11 -86 5 -72 9 -58C20 -34 -2 -22 9 0Z');
  const pesciolino = (x, y, s, flip) => { const k = A.at(x, y, s, flip); return k.path('M40 0L78 -30L68 0L78 30Z') + k.path('M-52 0C-28 -34 22 -34 50 0C22 34 -28 34 -52 0Z') + k.dot(-26, -6, 5) + thin(k.open('M-4 -22Q8 0 -4 22'), 4); };
  const conchiglia = (x, y, s) => { const k = A.at(x, y, s, false), d = k.d('M0 40C-40 40 -62 10 -58 -22C-52 -52 -26 -62 0 -62C26 -62 52 -52 58 -22C62 10 40 40 0 40Z'); return inside(d, k.open('M0 44L-34 -70M0 44L0 -70M0 44L34 -70')) + k.path('M-18 36L18 36L12 56L-12 56Z'); };
  const canna = (x, y, h) => thin(O(`M${n(x)} ${n(y)}L${n(x)} ${n(y - h)}`), 4.5) + R(x - 13, y - h - 10, 26, 78, 13) + P(`M${n(x + 6)} ${n(y)}C${n(x + 14)} ${n(y - h * 0.4)} ${n(x + 40)} ${n(y - h * 0.62)} ${n(x + 62)} ${n(y - h * 0.7)}C${n(x + 52)} ${n(y - h * 0.4)} ${n(x + 34)} ${n(y - h * 0.15)} ${n(x + 24)} ${n(y)}Z`);
  const ninfea = (x, y, s, flower) => P(`M${n(x)} ${n(y)}L${n(x - 78 * s)} ${n(y - 14 * s)}C${n(x - 70 * s)} ${n(y + 30 * s)} ${n(x + 78 * s)} ${n(y + 34 * s)} ${n(x + 80 * s)} ${n(y)}C${n(x + 78 * s)} ${n(y - 34 * s)} ${n(x - 30 * s)} ${n(y - 38 * s)} ${n(x - 62 * s)} ${n(y - 26 * s)}Z`) +
    (flower ? [-42, 42, 0].map((a) => almond(x + 14 * s + Math.sin((a * PI) / 180) * 34 * s, y - 34 * s - Math.cos((a * PI) / 180) * 34 * s, 42 * s, 25 * s, a)).join('') : '');
  function deco(list) {
    let t = '';
    for (const [k, x, y, s, r] of list) {
      t += k === 'c' ? heart(x, y, s, r) : k === 's' ? star(x, y, s, r) : k === 'b' ? spark(x, y, s, r) : k === 'p' ? C(x, y, s) : k === 'n' ? cloud(x, y, s) : k === 'g' ? drop(x, y, s, r)
        : k === 'f' ? fiore(x, y, s, r) : k === 'F' ? fioreS(x, y, s, r || 70) : k === 'e' ? tuft(x, y, s) : k === 'w' ? farfallina(x, y, s, r) : k === 'm' ? fungo(x, y, s) : k === 't' ? tulipano(x, y, s) : '';
    }
    return t;
  }

  /* ---------- Il cucciolo ---------- */
  /* penna locale con il suo specchio: sym() disegna la stessa forma a sinistra e a destra */
  function pen(x, y, s, flip) {
    const k = A.at(x, y, s, !!flip), m = A.at(x, y, s, !flip);
    k.m = m;
    k.sym = (d, extra) => k.path(d, extra) + m.path(d, extra);
    k.symO = (d) => k.open(d) + m.open(d);
    k.blob = (cx, cy, rx, ry, q) => k.path(blobD(cx, cy, rx, ry, q));
    return k;
  }
  /* occhione con due riflessi lasciati bianchi */
  const eye = (x, y, r) => D(x, y, r) + white(x - r * 0.3, y - r * 0.32, r * 0.42) + (r >= 27 ? white(x + r * 0.38, y + r * 0.36, r * 0.24) : '');
  const naso = (k, x, y, w, h) => k.path(`M${x - w} ${y - h * 0.4}Q${x} ${y - h} ${x + w} ${y - h * 0.4}Q${x + w * 0.9} ${y + h * 0.5} ${x} ${y + h}Q${x - w * 0.9} ${y + h * 0.5} ${x - w} ${y - h * 0.4}Z`, 'fill="#111"');
  const bocca = (k, x, y, m) => thin(k.open(`M${x} ${y - m * 0.9}L${x} ${y}M${x - m} ${y - m * 0.15}Q${x - m * 0.5} ${y + m * 0.7} ${x} ${y}Q${x + m * 0.5} ${y + m * 0.7} ${x + m} ${y - m * 0.15}`), 4.5);
  const sorriso = (k, x, y, m) => thin(k.open(`M${x - m} ${y}Q${x} ${y + m * 1.2} ${x + m} ${y}`), 4.5);
  /* muso: occhi, guance, naso e bocca. o: gap, ey, r · bx, by (guance; bx = 0 le toglie) · nose [y, w, h] · mouth [y, m] ("w") · smile [y, m] */
  function muso(k, o) {
    const gap = o.gap || 84, ey = o.ey || 0, r = o.r || 28, bx = o.bx == null ? gap + 58 : o.bx, by = o.by == null ? ey + 56 : o.by;
    let t = eye(k.X(-gap), k.Y(ey), r * k.s) + eye(k.X(gap), k.Y(ey), r * k.s);
    if (bx) t += k.ellipse(-bx, by, 26, 16, 0, BL) + k.ellipse(bx, by, 26, 16, 0, BL);
    if (o.nose) t += naso(k, 0, o.nose[0], o.nose[1] || 20, o.nose[2] || 13);
    if (o.mouth) t += bocca(k, 0, o.mouth[0], o.mouth[1] || 18);
    if (o.smile) t += sorriso(k, 0, o.smile[0], o.smile[1] || 16);
    return t;
  }
  /* Cucciolo seduto visto di fronte. Origine al centro della testa.
     o: hw, hh (mezza testa) · bw (corpo più largo o più stretto) · belly, arms, feet (false li toglie) · pads (cuscinetti) */
  function seduto(k, o) {
    o = o || {};
    const bw = o.bw || 1, X = (v) => n(v * bw);
    const bodyD = k.d(`M${X(-100)} 110C${X(-165)} 180 ${X(-175)} 325 ${X(-105)} 350L${X(105)} 350C${X(175)} 325 ${X(165)} 180 ${X(100)} 110Z`);
    let body = P(bodyD);
    if (o.belly !== false) body += k.blob(0, 236, 80 * bw, 66);
    const arms = o.arms === false ? '' : k.ellipse(-132 * bw, 222, 37, 60, 16) + k.ellipse(132 * bw, 222, 37, 60, -16);
    const feet = o.feet === false ? '' : k.ellipse(-90 * bw, 344, 62, 36) + k.ellipse(90 * bw, 344, 62, 36) + (o.pads ? k.ellipse(-90 * bw, 349, 32, 16, 0, BL) + k.ellipse(90 * bw, 349, 32, 16, 0, BL) : '');
    return { bodyD, body, arms, feet, head: k.blob(0, 0, o.hw || 200, o.hh || 170, 0.62) };
  }
  /* Cucciolo in piedi, di fianco, con il muso verso chi guarda. Origine al centro della testa, il corpo sta a destra.
     o: hw, hh · lw (larghezza delle zampe) · ll (lunghezza) · hoof (false toglie lo zoccolo) */
  function inPiedi(k, o) {
    o = o || {};
    const lw = (o.lw || 60) / 2, top = 262, bot = 262 + (o.ll || 125), hf = o.hoof === false ? 0 : 34;
    const leg = (x) => k.path(`M${x - lw} ${top}L${x - lw} ${bot - 18}Q${x - lw} ${bot} ${x - lw + 18} ${bot}L${x + lw - 18} ${bot}Q${x + lw} ${bot} ${x + lw} ${bot - 18}L${x + lw} ${top}Z`) + (hf ? k.open(`M${x - lw} ${bot - hf}L${x + lw} ${bot - hf}`) : '');
    return { bot, leg, far: leg(152) + leg(282), near: leg(72) + leg(362), headD: k.d(blobD(0, 0, o.hw || 188, o.hh || 162, 0.62)), bodyD: k.d(blobD(215, 190, 195, 128, 0.62)), body: k.blob(215, 190, 195, 128, 0.62), head: k.blob(0, 0, o.hw || 188, o.hh || 162, 0.62) };
  }
  const collare = (k) => k.path('M-96 150Q0 200 96 150L102 180Q0 232 -102 180Z');

  const L = [];
  function dr(slug, title, level, fn, ref, text) {
    const d = { id: 'cute-' + slug, title, level, make() { return A.svg(fn(), { sw: SW }); } };
    if (ref) d.ref = ref;
    if (text) d.text = text;
    L.push(d);
  }

  /* ---------- Bosco, casa e fattoria ---------- */
  dr('orsetto', 'L’orsetto nel bosco', 1, () => {
    const k = pen(500, 335, 1.28), a = seduto(k, { pads: true });
    let t = cloud(110, 95, 50) + cloud(885, 110, 50) + albero(60, 725, 1.5) + albero(945, 720, 1.5) + prato(705);
    t += k.circle(-150, -128, 60) + k.circle(150, -128, 60) + k.circle(-150, -124, 32) + k.circle(150, -124, 32);
    t += a.body + a.arms + a.feet + a.head + k.blob(0, 80, 72, 52);
    t += muso(k, { gap: 88, ey: -8, nose: [58, 22, 14], mouth: [100, 18] });
    t += R(752, 812, 124, 34, 12) + P('M762 846L866 846C882 890 870 930 846 942L782 942C758 930 746 890 762 846Z');
    t += deco([['F', 170, 815, 36, 90], ['e', 300, 955, 90]]);
    return t;
  });

  dr('coniglietto', 'Il coniglietto', 1, () => {
    const k = pen(500, 425, 1.15), a = seduto(k, { hw: 188, hh: 160, belly: false });
    let t = cloud(140, 170, 60) + cloud(860, 215, 56) + prato(765, 50, 10);
    t += k.sym('M58 -125C30 -230 62 -335 112 -335C162 -335 176 -230 132 -112Z') + k.sym('M84 -118C64 -210 84 -295 110 -295C136 -295 146 -210 118 -116Z');
    t += k.circle(170, 300, 44) + a.body;
    t += almond(k.X(84), k.Y(196), 34, 16, 20) + almond(k.X(102), k.Y(214), 34, 16, 62) + almond(k.X(60), k.Y(190), 34, 16, -18);
    t += k.path('M-90 302C-62 254 -10 220 40 214C62 220 66 242 52 258C10 292 -42 310 -90 302Z');
    t += k.ellipse(-116, 250, 36, 56, 38) + k.ellipse(112, 244, 36, 56, -38) + a.feet + a.head;
    t += muso(k, { gap: 80, ey: -6, nose: [44, 14, 10], mouth: [64, 15] });
    t += k.path('M-16 66L16 66L16 98Q0 106 -16 98Z');
    t += deco([['F', 130, 800, 36, 92], ['t', 868, 810, 1.25], ['w', 860, 480, 1.25, 15], ['e', 290, 960, 86], ['e', 720, 965, 86]]);
    return t;
  });

  dr('gattino', 'Il gattino', 1, () => {
    const k = pen(470, 330, 1.25), a = seduto(k);
    let t = E(500, 842, 455, 94) + E(500, 842, 362, 58);
    t += k.sym('M70 -125C84 -190 122 -228 160 -236C184 -190 190 -140 178 -84Z') + k.sym('M100 -126C108 -170 128 -196 150 -204C162 -170 164 -140 158 -104Z');
    t += band(k.d('M120 330C250 350 300 250 240 200'), 42);
    t += a.body + collare(k) + k.circle(0, 214, 20) + a.arms + a.feet + a.head;
    t += thin(k.open('M-34 -166L-24 -128M0 -170L0 -126M34 -166L24 -128'), 4.5);
    t += muso(k, { gap: 86, ey: -4, r: 30, nose: [46, 15, 10], mouth: [68, 16] });
    t += thin(k.symO('M112 66L164 60M112 82L162 90'), 3.6);
    t += C(112, 690, 62) + thin(O('M64 680Q112 642 160 680M58 706Q112 670 166 706M78 650Q94 690 78 732M132 642Q154 690 138 736'), 4);
    t += deco([['c', 110, 150, 42, -12], ['c', 890, 170, 42, 12], ['w', 880, 470, 1.25, -15], ['b', 110, 420, 32], ['p', 900, 640, 15]]);
    return t;
  });

  dr('cagnolino', 'Il cagnolino', 2, () => {
    const k = pen(410, 345, 1.22), a = seduto(k, { pads: true });
    let t = sunny(125, 125, 44, 8, 16) + cloud(560, 95, 60) + prato(690, 30, 10);
    for (const x of [650, 716, 782, 848, 914, 980]) t += P(`M${x - 24} 730L${x - 24} 560L${x} 532L${x + 24} 560L${x + 24} 730Z`);
    t += R(716, 580, 232, 215, 8) + P('M690 592L832 462L974 592Z') + P('M784 795L784 720A48 48 0 0 1 880 720L880 795Z') + R(788, 606, 88, 36, 10);
    t += k.m.path('M110 280C190 268 236 212 220 146C262 196 252 316 124 342Z');
    t += a.body + collare(k) + k.circle(0, 214, 20) + a.arms + a.feet + a.head;
    t += k.blob(-88, -6, 54, 58) + k.blob(0, 84, 80, 56);
    t += k.path('M-17 108Q-19 146 0 146Q19 146 17 108Z');
    t += muso(k, { gap: 88, ey: -6, nose: [58, 26, 17], mouth: [102, 20] });
    t += k.sym('M128 -122C204 -134 240 -62 228 20C220 82 186 100 166 72C150 40 152 -40 118 -92Z');
    t += P('M130 905C114 889 134 871 150 885L220 885C236 871 256 889 240 905C256 921 236 939 220 925L150 925C134 939 114 921 130 905Z');
    t += C(840, 900, 46) + O('M794 900Q840 868 886 900') + O('M810 866Q842 900 810 934');
    t += deco([['F', 640, 860, 34, 80], ['e', 420, 965, 86], ['c', 320, 95, 30, -10]]);
    return t;
  });

  dr('volpe', 'La piccola volpe', 2, () => {
    const k = pen(440, 345, 1.2);
    const head = 'M0 -160C90 -160 170 -110 190 -30C240 0 250 40 215 62C170 122 90 165 0 165C-90 165 -170 122 -215 62C-250 40 -240 0 -190 -30C-170 -110 -90 -160 0 -160Z';
    let t = cloud(240, 110, 60) + cloud(740, 95, 60) + prato(725, 40, 10);
    for (const x of [48, 950]) t += P(`M${x - 46} 760C${x - 30} 500 ${x - 34} 250 ${x - 40} -10L${x + 40} -10C${x + 34} 250 ${x + 30} 500 ${x + 46} 760Z`) + thin(O(`M${x - 8} 120Q${x + 6} 200 ${x - 6} 290M${x + 10} 420Q${x - 4} 500 ${x + 8} 590`), 4);
    t += inside(k.d('M100 345C236 365 340 280 318 168C306 110 252 92 226 124C254 186 222 256 110 290Z'), k.open('M200 150Q270 210 340 150'));
    t += k.sym('M52 -128L136 -288Q150 -300 160 -282L196 -92Z') + k.sym('M84 -130L138 -236Q146 -240 150 -232L170 -112Z');
    t += k.path('M-98 112C-146 190 -146 330 -100 352L100 352C146 330 146 190 98 112Z') + k.path('M-58 150C-70 220 -40 276 0 296C40 276 70 220 58 150Z');
    for (const g of [k, k.m]) t += g.path('M12 230L12 342Q12 360 30 360L52 360Q70 360 70 342L70 230Z') + g.open('M12 318L70 318');
    t += inside(k.d(head), k.path('M0 62C-40 28 -120 22 -230 40L-230 200L230 200L230 40C120 22 40 28 0 62Z'));
    t += muso(k, { gap: 80, ey: -18, r: 27, bx: 150, by: 86, nose: [80, 20, 13], mouth: [116, 16] });
    t += foglia(200, 250, 44, 32, 30, true) + foglia(745, 250, 44, 32, -40, true) + foglia(150, 520, 42, 30, -60, true) + foglia(850, 560, 42, 30, 50, true);
    t += deco([['m', 170, 905, 1.2], ['m', 830, 930, 1.1], ['e', 330, 965, 86], ['e', 640, 970, 80]]);
    return t;
  });

  dr('topolino', 'Il topolino', 1, () => {
    const k = pen(500, 345, 1.25), a = seduto(k, { hw: 176, hh: 150, bw: 0.86, belly: false });
    let t = cloud(120, 90, 50) + cloud(880, 100, 50) + prato(760, 30, 20);
    for (const x of [95, 905]) {
      t += thin(O(`M${x} 930Q${x + 6} 780 ${x} 610`), 4.5);
      for (let i = 0; i < 3; i++) t += almond(x - 19, 652 + i * 48, 27, 15, -24) + almond(x + 19, 652 + i * 48, 27, 15, 24);
      t += almond(x, 596, 29, 15, 0);
    }
    t += k.circle(-150, -118, 98) + k.circle(150, -118, 98) + k.circle(-150, -116, 60) + k.circle(150, -116, 60);
    t += band(k.d('M96 336C200 372 290 320 270 250'), 22);
    t += a.body;
    t += k.path('M-72 262L68 212L82 284L-58 308Z') + k.dot(-6, 262, 7) + k.dot(40, 252, 9) + k.dot(-30, 288, 6);
    t += k.ellipse(-102, 232, 34, 54, 36) + k.ellipse(106, 222, 34, 54, -36) + a.feet + a.head;
    t += muso(k, { gap: 74, ey: -4, r: 27, bx: 126, by: 54, mouth: [78, 14] }) + k.circle(0, 52, 17);
    t += thin(k.symO('M40 66L92 58M40 78L90 86'), 3.6);
    t += deco([['e', 280, 965, 86], ['e', 720, 960, 86]]);
    return t;
  });

  dr('koala', 'Il koala sul ramo', 2, () => {
    const k = pen(470, 345, 1.22), a = seduto(k, { hw: 205, hh: 165 });
    let t = sunny(870, 120, 42, 8, 16) + cloud(150, 95, 56);
    t += P('M905 -10C890 300 900 620 890 1010L1010 1010L1010 -10Z') + thin(O('M950 220Q962 320 948 430M968 520Q952 600 966 700M940 880Q952 930 942 990'), 4);
    t += tubi(['M-30 815C260 775 620 815 930 785', 'M230 795C210 715 170 665 120 645', 'M720 800C760 735 790 715 850 705'], 62);
    t += tubi(['M640 -10C660 70 620 140 660 215', 'M660 215C720 235 760 285 750 345', 'M200 -10C180 60 220 120 190 185'], 16);
    for (const [x, y, r] of [[95, 590, -30], [60, 670, -80], [178, 600, 40], [872, 650, 30], [808, 640, -40], [668, 275, 20], [612, 240, -50], [742, 405, 10], [792, 330, 60], [190, 245, -20], [240, 200, 50], [150, 185, -70], [585, 100, -60], [700, 110, 50]]) t += foglia(x, y, 48, 27, r);
    t += k.path(A.scallop(-172, -92, 84, 84, 9)) + k.path(A.scallop(172, -92, 84, 84, 9)) + k.circle(-170, -88, 44) + k.circle(170, -88, 44);
    t += a.body + a.arms + a.feet + a.head;
    t += k.ellipse(0, 44, 37, 52) + sorriso(k, 0, 108, 15);
    t += muso(k, { gap: 96, ey: -6, r: 24, bx: 150, by: 52 });
    return t;
  });

  dr('panda', 'Il panda e il bambù', 2, () => {
    const k = pen(500, 345, 1.25), a = seduto(k, { belly: false });
    let t = cloud(500, 80, 56) + prato(745, 30, 10);
    const canne = (x, w, tilt) => {
      let v = '';
      for (let y = 130; y < 860; y += 175) v += `M${x - 80} ${y}L${x + 80} ${y}`;
      return inside(`M${x - w} 860L${x - w + tilt} -10L${x + w + tilt} -10L${x + w} 860Z`, O(v));
    };
    t += canne(60, 24, 14) + canne(155, 20, -10) + canne(940, 24, -14) + canne(845, 20, 10);
    for (const [x, y, r] of [[232, 150, 62], [246, 236, 100], [768, 170, -62], [756, 258, -100], [240, 560, 72], [760, 590, -72]]) t += almond(x, y, 56, 26, r);
    t += k.circle(-152, -128, 58) + k.circle(152, -128, 58);
    t += a.body + a.feet;
    t += spin(-16, k.X(40), k.Y(225), R(k.X(40) - 20, k.Y(225) - 150, 40, 380, 12) + O(`M${k.X(40) - 20} ${k.Y(225) + 20}L${k.X(40) + 20} ${k.Y(225) + 20}M${k.X(40) - 20} ${k.Y(225) + 150}L${k.X(40) + 20} ${k.Y(225) + 150}`));
    t += k.ellipse(-116, 240, 40, 62, 34) + k.ellipse(118, 230, 40, 62, -40);
    t += a.head;
    t += k.ellipse(-84, 2, 50, 60, 22) + k.ellipse(84, 2, 50, 60, -22);
    t += muso(k, { gap: 82, ey: 2, r: 24, bx: 150, by: 72, nose: [58, 20, 13], mouth: [94, 17] });
    t += deco([['e', 300, 965, 86], ['e', 720, 965, 86]]);
    return t;
  });

  dr('scimmietta', 'La scimmietta', 2, () => {
    const k = pen(500, 375, 1.2), a = seduto(k, { hw: 196 });
    let t = prato(770, 30, 10);
    t += tubi(['M-20 70C200 130 400 40 620 90C760 120 880 60 1020 100'], 20);
    for (const [x, y, r] of [[120, 150, 20], [300, 140, -25], [700, 160, 25], [880, 135, -20]]) t += foglia(x, y, 50, 30, r);
    t += fogliona(95, 600, 170, 78, -22, 3) + fogliona(905, 590, 170, 78, 22, 3);
    for (const x of [836, 876, 916]) t += P(`M${x} 200C${x - 30} 240 ${x - 26} 300 ${x} 330C${x + 10} 300 ${x + 12} 240 ${x} 200Z`);
    t += thin(O('M876 110L876 205'), 4.5);
    t += k.circle(-206, 6, 54) + k.circle(206, 6, 54) + k.circle(-208, 6, 28) + k.circle(208, 6, 28);
    t += k.path('M-30 -156C-42 -200 -10 -216 0 -190C10 -222 46 -206 30 -156Z');
    t += band(k.d('M120 320C232 330 292 240 250 168'), 30);
    t += a.body;
    t += k.path('M-74 300C-34 330 50 320 92 262C98 250 86 242 78 252C42 290 -20 296 -62 280C-76 276 -84 292 -74 300Z');
    t += k.ellipse(-112, 250, 36, 56, 34) + k.ellipse(116, 236, 36, 56, -40) + a.feet + a.head;
    t += k.path('M0 -52C-52 -128 -158 -96 -150 -8C-148 40 -112 56 -102 92C-88 150 88 150 102 92C112 56 148 40 150 -8C158 -96 52 -128 0 -52Z');
    t += muso(k, { gap: 66, ey: -6, r: 27, bx: 0 }) + k.dot(-9, 52, 4.5) + k.dot(9, 52, 4.5) + thin(k.open('M-34 82Q0 116 34 82'), 4.5);
    t += deco([['F', 250, 870, 34, 80], ['F', 740, 880, 34, 76], ['e', 500, 965, 86]]);
    return t;
  });

  dr('tigrotto', 'Il tigrotto nella giungla', 3, () => {
    const k = pen(500, 345, 1.25);
    const head = blobD(0, 0, 200, 170, 0.62), body = 'M-104 112C-156 190 -156 330 -104 352L104 352C156 330 156 190 104 112Z';
    let t = sunny(500, 78, 30, 8, 12) + prato(735, 30, 10);
    t += fogliona(80, 300, 190, 84, -18, 3) + fogliona(920, 300, 190, 84, 18, 3) + fogliona(110, 670, 170, 80, -48, 3) + fogliona(915, 690, 160, 76, 40, 3) + fogliona(250, 150, 120, 60, 40, 2) + fogliona(750, 150, 120, 60, -40, 2);
    t += inside(k.d('M100 345C236 365 340 280 318 168C306 110 252 92 226 124C254 186 222 256 110 290Z'), k.open('M150 372L170 262M214 366L224 250M282 320L246 216M330 240L250 180'));
    t += k.circle(-148, -128, 56) + k.circle(148, -128, 56) + k.circle(-148, -124, 30) + k.circle(148, -124, 30);
    t += inside(k.d(body), k.sym('M200 176L200 208L124 196Q116 192 124 188Z') + k.sym('M200 228L200 260L128 248Q120 244 128 240Z') + k.sym('M200 280L200 312L124 300Q116 296 124 292Z'));
    t += k.path('M-58 150C-70 220 -40 276 0 296C40 276 70 220 58 150Z');
    for (const g of [k, k.m]) t += g.path('M12 230L12 342Q12 360 30 360L52 360Q70 360 70 342L70 230Z') + g.open('M12 268L70 268M12 304L70 304');
    t += inside(k.d(head), k.path('M-22 -200L22 -200L9 -100Q0 -88 -9 -100Z') + k.sym('M44 -200L84 -200L62 -112Q54 -102 48 -114Z') + k.sym('M250 -92L250 -52L130 -64Q120 -70 130 -76Z') + k.sym('M250 -30L250 10L142 -6Q134 -10 142 -14Z'));
    t += k.blob(0, 82, 76, 52);
    t += muso(k, { gap: 84, ey: -6, r: 27, bx: 148, by: 56, nose: [58, 22, 14], mouth: [100, 18] });
    t += deco([['F', 215, 850, 36, 84], ['F', 790, 850, 36, 84], ['F', 500, 900, 32, 60], ['w', 250, 520, 1.2, -20], ['w', 760, 480, 1.2, 20], ['e', 110, 950, 90], ['e', 350, 965, 86], ['e', 650, 965, 86], ['e', 900, 950, 90]]);
    return t;
  });

  dr('leoncino', 'Il leoncino', 2, () => {
    const k = pen(500, 372, 1.18), a = seduto(k, { hw: 176, hh: 158, pads: true });
    let t = prato(720, 20, 10);
    t += sunny(125, 125, 44, 8, 16);
    t += P('M850 730C846 600 860 520 842 430L880 430C872 520 890 600 894 730Z') + P('M690 430C690 350 780 300 870 300C960 300 1020 350 1020 430Z') + thin(O('M790 372Q870 340 950 372'), 4.5);
    t += sasso(140, 760, 80, 46) + sasso(245, 772, 46, 30);
    for (let i = 0; i < 13; i++) { const [x, y] = A.pol(0, -5, 208, (i * 360) / 13 + 90); t += k.circle(x, y, 64); }
    t += k.circle(-132, -150, 52) + k.circle(132, -150, 52) + k.circle(-132, -150, 26, BL) + k.circle(132, -150, 26, BL);
    t += band(k.d('M120 320C212 330 264 270 250 214'), 22) + k.path(A.tf(DROP, 250, 180, 0.46, false));
    t += a.body + a.arms + a.feet + a.head + k.blob(0, 76, 70, 50);
    t += muso(k, { gap: 78, ey: -8, r: 27, bx: 132, by: 46, nose: [56, 21, 13], mouth: [96, 17] });
    t += uccelli([[285, 62, 0.9], [205, 104, 0.75]]);
    t += deco([['e', 120, 950, 90], ['e', 330, 965, 86], ['e', 700, 965, 86], ['e', 900, 950, 90]]);
    return t;
  }, 'Isaia 11,6', 'Il vitello e il leoncello pascoleranno insieme, e un bambino li guiderà.');

  dr('procione', 'Il procione', 2, () => {
    const k = pen(480, 350, 1.22), a = seduto(k);
    const head = 'M0 -160C90 -160 170 -110 190 -30C236 0 244 40 212 62C168 122 90 165 0 165C-90 165 -168 122 -212 62C-244 40 -236 0 -190 -30C-170 -110 -90 -160 0 -160Z';
    let t = P(crescentD(850, 150, 84, 36, -14, 66)) + prato(730, 30, 10);
    t += P('M40 760L40 640C40 600 220 600 220 640L220 760Z') + E(130, 640, 90, 30) + E(130, 640, 44, 13, 0, BL);
    t += inside(k.d('M100 345C236 365 340 280 318 168C306 110 252 92 226 124C254 186 222 256 110 290Z'), k.open('M150 372L170 262M214 366L224 250M282 320L246 216M330 240L250 180'));
    t += k.sym('M70 -128C80 -190 118 -232 158 -240C186 -196 192 -142 178 -86Z') + k.sym('M100 -128C108 -172 128 -198 150 -206C164 -172 166 -140 158 -104Z');
    t += a.body;
    t += k.circle(0, 250, 42) + thin(k.open('M0 208Q6 192 20 186'), 4.5);
    t += k.ellipse(-104, 240, 36, 56, 36) + k.ellipse(104, 240, 36, 56, -36) + a.feet;
    t += P(k.d(head)) + k.sym('M22 -8C60 -58 150 -52 204 14C150 56 76 58 22 28Z') + k.blob(0, 88, 62, 46);
    t += muso(k, { gap: 84, ey: 4, r: 25, bx: 150, by: 88, nose: [72, 20, 13], mouth: [108, 15] });
    t += deco([['s', 130, 130, 34, 10], ['s', 330, 90, 26, -8], ['s', 620, 100, 28, 8], ['s', 90, 380, 28, -10], ['s', 900, 420, 30, 10], ['p', 250, 220, 13], ['p', 730, 260, 13], ['p', 880, 610, 13], ['m', 830, 905, 1.25], ['e', 330, 965, 86], ['e', 620, 970, 80]]);
    return t;
  });

  dr('canguro', 'Il canguro e il suo piccolo', 2, () => {
    const k = pen(470, 340, 1.2), a = seduto(k, { hw: 176, hh: 160, belly: false, feet: false });
    let t = sunny(860, 130, 46, 8, 18) + cloud(160, 110, 60);
    t += P('M-10 660L70 548L300 548L384 660Z') + O('M40.2 586L329.8 586') + prato(690, 20, 10);
    t += sasso(850, 740, 90, 56) + sasso(740, 752, 44, 28);
    t += k.path('M100 350C230 392 350 372 400 318C330 334 250 310 140 268Z');
    t += k.sym('M50 -128C40 -220 78 -290 112 -296C146 -250 150 -180 128 -112Z') + k.sym('M76 -126C70 -200 92 -250 110 -256C128 -220 130 -170 116 -116Z');
    t += a.body;
    t += k.sym('M20 196C22 158 44 148 58 160C62 186 52 204 40 214Z') + k.circle(0, 230, 50) + k.dot(-18, 226, 7) + k.dot(18, 226, 7) + k.dot(0, 244, 5);
    t += k.path('M-94 240C-94 332 94 332 94 240C40 262 -40 262 -94 240Z');
    t += k.ellipse(-126, 204, 33, 50, 22) + k.ellipse(126, 204, 33, 50, -22);
    t += k.ellipse(-104, 348, 88, 30) + k.ellipse(104, 348, 88, 30) + a.head + k.blob(0, 80, 84, 60);
    t += muso(k, { gap: 86, ey: -16, r: 26, bx: 136, by: 40, nose: [52, 24, 15], mouth: [98, 18] });
    t += deco([['F', 140, 850, 34, 80], ['e', 300, 965, 86], ['e', 640, 965, 86], ['e', 900, 940, 90]]);
    return t;
  });

  dr('scoiattolo', 'Lo scoiattolo e la ghianda', 2, () => {
    const OAK = 'M0 -100C22 -92 26 -70 14 -58C40 -62 50 -36 30 -22C56 -20 58 10 34 18C52 30 44 56 20 54C24 76 12 92 0 100C-12 92 -24 76 -20 54C-44 56 -52 30 -34 18C-58 10 -56 -20 -30 -22C-50 -36 -40 -62 -14 -58C-26 -70 -22 -92 0 -100Z';
    const quercia = (x, y, s, r) => spin(r, x, y, U(OAK, x, y, s) + thin(O(`M${x} ${y - s * 0.7}L${x} ${y + s * 0.7}`)));
    const ghianda = (x, y, s, r) => { const g = A.at(x, y, s, false); return spin(r, x, y, g.path('M-26 -4C-26 34 -10 54 0 58C10 54 26 34 26 -4Z') + g.path('M-32 0C-32 -34 32 -34 32 0C16 8 -16 8 -32 0Z')); };
    const k = pen(440, 360, 1.22), a = seduto(k, { hw: 188, hh: 165, bw: 0.92 });
    let t = cloud(330, 90, 56) + cloud(800, 120, 60) + prato(745, 30, 10);
    t += P('M-10 -10L110 -10C120 250 96 520 130 780L-10 780Z') + E(52, 420, 34, 52) + thin(O('M70 120Q84 200 70 290M40 560Q54 640 44 720'), 4);
    t += inside(k.d('M90 352C262 372 342 232 322 102C307 -8 222 -58 172 -8C217 12 242 82 227 152C217 232 172 272 100 282Z'), k.open('M96 318C232 322 292 222 272 110C262 44 222 12 190 -14'));
    t += k.sym('M78 -128C84 -200 112 -240 140 -250C168 -206 176 -146 166 -96Z') + k.sym('M104 -128C108 -180 124 -208 140 -216C154 -184 158 -146 150 -108Z');
    t += a.body;
    t += k.path('M-34 232C-34 282 -14 306 0 310C14 306 34 282 34 232Z') + k.path('M-42 236C-42 196 42 196 42 236C20 246 -20 246 -42 236Z');
    t += k.ellipse(-90, 250, 32, 50, 40) + k.ellipse(90, 250, 32, 50, -40) + a.feet + a.head;
    t += muso(k, { gap: 82, ey: -6, r: 28, nose: [46, 15, 10], mouth: [66, 15] });
    t += k.path('M-16 66L16 66L16 98Q0 106 -16 98Z');
    t += quercia(850, 300, 62, 30) + quercia(790, 560, 56, -40) + quercia(910, 780, 60, 70) + quercia(240, 880, 58, -70);
    t += ghianda(640, 900, 1.1, 30) + ghianda(760, 920, 1, -25) + ghianda(130, 900, 1, 20) + fungo(905, 930, 1.15);
    t += deco([['e', 420, 965, 86], ['e', 560, 950, 80]]);
    return t;
  });

  dr('riccio', 'Il riccio d’autunno', 3, () => {
    const OAK = 'M0 -100C22 -92 26 -70 14 -58C40 -62 50 -36 30 -22C56 -20 58 10 34 18C52 30 44 56 20 54C24 76 12 92 0 100C-12 92 -24 76 -20 54C-44 56 -52 30 -34 18C-58 10 -56 -20 -30 -22C-50 -36 -40 -62 -14 -58C-26 -70 -22 -92 0 -100Z';
    const quercia = (x, y, s, r) => spin(r, x, y, U(OAK, x, y, s) + thin(O(`M${x} ${y - s * 0.7}L${x} ${y + s * 0.7}`)));
    const k = pen(500, 470, 1.12);
    const spina = (a, r0, r1, w) => { const p = (r, da) => A.pol(0, 0, r, a + da).map(n).join(' '), L = r1 - r0; return k.path(`M${p(r0, -w)}C${p(r0 + L * 0.5, -w)} ${p(r1 - 10, -w * 0.3)} ${p(r1, 0)}C${p(r1 - 10, w * 0.3)} ${p(r0 + L * 0.5, w)} ${p(r0, w)}Z`); };
    let t = cloud(110, 95, 52) + cloud(890, 100, 52) + prato(775, 30, 10);
    t += k.path('M-292 90C-304 200 -180 272 0 272C180 272 304 200 292 90Z');
    for (let i = 0; i < 17; i++) t += spina(-210 + i * 15, 228, 334, 7.6);
    for (let i = 0; i < 16; i++) t += spina(-202.5 + i * 15, 158, 264, 7.6);
    for (let i = 0; i < 13; i++) t += spina(-195 + i * 17.5, 100, 192, 8.8);
    t += k.circle(118, -268, 52) + thin(k.open('M118 -320Q124 -340 140 -346'), 4.5) + almond(k.X(160), k.Y(-330), 30, 17, 60);
    t += k.circle(-132, -62, 36) + k.circle(132, -62, 36);
    t += k.ellipse(-92, 262, 58, 30) + k.ellipse(92, 262, 58, 30);
    t += k.blob(0, 52, 172, 146) + k.ellipse(-158, 150, 30, 40, 30) + k.ellipse(158, 150, 30, 40, -30);
    t += muso(k, { gap: 64, ey: 28, r: 27, bx: 118, by: 86, nose: [80, 20, 14], mouth: [116, 16] });
    t += quercia(95, 300, 50, -30) + quercia(905, 280, 50, 30) + quercia(70, 560, 46, 40) + quercia(930, 540, 46, -40);
    t += quercia(260, 915, 50, 75) + quercia(720, 905, 50, -75) + quercia(480, 940, 46, 90);
    t += deco([['m', 110, 900, 1.25], ['m', 880, 890, 1.3], ['m', 610, 955, 1.05], ['e', 190, 965, 80], ['e', 380, 900, 76], ['e', 800, 965, 80], ['F', 955, 760, 30, 70], ['F', 45, 770, 30, 66]]);
    return t;
  });

  dr('agnellino', 'L’agnellino nel prato', 1, () => {
    const k = pen(500, 335, 1.25);
    let t = cloud(140, 110, 56) + cloud(860, 130, 56) + P('M-10 700Q260 600 560 690T1010 650L1010 1010L-10 1010Z') + prato(770, 30, 10);
    for (const g of [k, k.m]) t += g.path('M14 300L14 384Q14 402 32 402L50 402Q68 402 68 384L68 300Z') + g.open('M14 370L68 370');
    t += k.path(A.scallop(0, 235, 165, 110, 12));
    t += collare(k) + k.circle(0, 214, 20);
    t += k.sym('M150 -40C210 -70 262 -52 268 -20C250 20 196 30 156 10Z');
    t += k.blob(0, 0, 176, 158) + k.path(A.scallop(0, -112, 128, 66, 9));
    t += muso(k, { gap: 78, ey: 8, r: 28, bx: 130, by: 64, nose: [58, 14, 9], mouth: [80, 15] });
    t += deco([['F', 150, 820, 36, 86], ['F', 850, 830, 36, 84], ['e', 330, 965, 86], ['e', 680, 965, 86]]);
    return t;
  }, 'Salmo 23,1', 'Il Signore è il mio pastore: non manco di nulla.');

  dr('maialino', 'Il maialino', 1, () => {
    const k = pen(500, 340, 1.27), a = seduto(k);
    let t = sunny(130, 130, 46, 8, 18) + cloud(850, 110, 56) + prato(720, 20, 10);
    t += tubi(['M-20 560L1020 560', 'M-20 640L1020 640', 'M70 500L70 740', 'M930 500L930 740'], 26);
    t += E(500, 800, 400, 70);
    t += k.sym('M84 -140C96 -208 158 -240 202 -226C204 -170 186 -118 148 -92Z');
    t += band(k.d('M150 300C204 300 226 262 198 242'), 18);
    t += a.body + a.arms + a.feet + a.head;
    t += k.ellipse(0, 62, 64, 46) + k.ellipse(-20, 62, 9, 14, 0, 'fill="#111"') + k.ellipse(20, 62, 9, 14, 0, 'fill="#111"') + sorriso(k, 0, 124, 16);
    t += muso(k, { gap: 94, ey: -14, r: 27, bx: 148, by: 50 });
    t += deco([['e', 150, 955, 90], ['e', 850, 955, 90]]);
    return t;
  });

  dr('ippopotamo', 'L’ippopotamo nello stagno', 2, () => {
    const k = pen(500, 300, 1.2);
    let t = sunny(125, 125, 44, 8, 16) + cloud(850, 110, 60) + canna(80, 760, 240) + canna(150, 760, 170) + canna(915, 760, 250);
    t += k.blob(0, 250, 200, 110);
    t += k.circle(-128, -150, 36) + k.circle(128, -150, 36) + k.blob(0, -40, 165, 135);
    t += k.ellipse(0, -196, 30, 22) + k.path('M26 -200L52 -208L28 -188Z') + k.dot(8, -200, 4);
    t += k.blob(0, 96, 222, 122);
    t += k.ellipse(-64, 50, 12, 18, 0, 'fill="#111"') + k.ellipse(64, 50, 12, 18, 0, 'fill="#111"') + thin(k.open('M-90 136Q0 180 90 136'), 4.5);
    for (const g of [k, k.m]) t += g.path('M40 153.7L70 144.7L72 184Q56 198 38 188Z');
    t += muso(k, { gap: 72, ey: -62, r: 25, bx: 152, by: 100 });
    t += P('M-10 650Q60 630 130 650T270 650T410 650T550 650T690 650T830 650T1010 650L1010 1010L-10 1010Z');
    t += thin(O('M90 720Q130 706 170 720M620 730Q670 714 720 730M300 860Q350 844 400 860M700 900Q740 886 780 900'), 4.5);
    t += ninfea(190, 800, 1.3, true) + ninfea(840, 830, 1.2, true) + ninfea(520, 915, 1.1, false) + farfallina(880, 330, 1.25, 15) + farfallina(110, 380, 1.1, -15);
    return t;
  });

  dr('foca', 'La piccola foca', 1, () => {
    const k = pen(360, 400, 1.25);
    let t = cloud(170, 105, 56) + sunny(850, 130, 44, 8, 16) + P('M-10 540Q250 500 500 540T1010 520L1010 1010L-10 1010Z');
    t += P('M690 528L756 400L806 462L842 420L912 530Z') + O('M756 400L770 527M842 420L836 528');
    t += thin(O('M60 610Q100 594 140 610M860 640Q900 624 940 640M90 860Q130 844 170 860M800 880Q840 864 880 880M430 960Q470 944 510 960'), 4.5);
    t += P('M24 668C200 600 800 600 972 668C996 740 900 798 500 804C200 804 12 770 24 668Z') + O('M30 708C200 760 800 760 966 708');
    t += k.path('M388 52C430 14 474 16 490 40C482 74 440 92 402 88Z') + k.path('M392 92C438 102 468 130 464 156C434 164 402 140 384 116Z');
    t += k.path('M60 -90C240 -110 380 -40 404 60C412 100 384 124 360 114C290 170 140 196 20 176Z');
    t += k.path('M-150 120C-222 150 -262 200 -246 222C-196 232 -140 196 -104 150Z') + k.path('M120 150C150 200 210 226 250 214C256 180 216 146 170 132Z');
    t += k.blob(0, 0, 196, 172);
    t += muso(k, { gap: 82, ey: -8, r: 30, bx: 142, by: 52, nose: [50, 18, 12], mouth: [76, 17] });
    for (const [x, y] of [[48, 70], [66, 60], [64, 82]]) t += k.dot(x, y, 4.5) + k.dot(-x, y, 4.5);
    t += pesciolino(250, 915, 1.1, false) + pesciolino(660, 930, 1, true);
    t += deco([['b', 520, 110, 30], ['b', 90, 330, 28], ['b', 935, 330, 26], ['b', 380, 80, 22]]);
    return t;
  });

  dr('elefantino', 'L’elefantino', 1, () => {
    const k = pen(500, 325, 1.2), a = seduto(k, { hw: 180, hh: 165, bw: 1.04 });
    let t = sunny(130, 125, 44, 8, 16) + cloud(860, 110, 56) + prato(715, 20, 10);
    t += k.sym('M150 -70C300 -170 400 -50 362 84C332 184 222 176 160 104Z') + thin(k.symO('M200 -34C290 -88 336 -18 318 58C304 112 252 120 212 94'), 4.5);
    t += a.body + a.arms + a.feet + a.head;
    t += thin(k.open('M-124 334Q-112 322 -100 334M-90 330Q-78 318 -66 330M66 330Q78 318 90 330M100 334Q112 322 124 334'), 4);
    t += fillOnly(k.d('M-34 40C-34 150 -2 222 82 210C134 202 146 148 116 118L92 126C100 140 96 152 80 152C46 152 34 120 34 40Z'));
    t += k.open('M-34 46C-34 150 -2 222 82 210C134 202 146 148 116 118L92 126C100 140 96 152 80 152C46 152 34 120 34 46');
    t += thin(k.open('M-26 104Q0 116 30 100M-12 150Q10 166 40 146'), 4);
    t += muso(k, { gap: 92, ey: -18, r: 27, bx: 128, by: 46 });
    t += deco([['F', 140, 830, 36, 86], ['e', 300, 960, 90], ['e', 720, 960, 90], ['e', 880, 930, 90]]);
    return t;
  });

  /* ---------- Cuccioli in piedi ---------- */
  const coda = (k, d, tx, ty) => band(k.d(d), 16) + k.path(A.tf(DROP, tx, ty, 0.42, false));

  dr('asinello', 'L’asinello delle Palme', 2, () => {
    const k = pen(372, 430, 1.15), q = inPiedi(k, { hw: 172, hh: 160 });
    let t = sunny(140, 130, 44, 8, 16) + cloud(430, 95, 56) + A.palm(880, 760, 1.55, -30) + prato(735, 30, 10);
    t += P('M-10 860Q500 815 1010 870L1010 1010L-10 1010Z');
    t += fogliona(170, 940, 120, 44, 78, 3) + fogliona(800, 950, 110, 42, -82, 3);
    t += q.far + q.near + coda(k, 'M404 170C452 190 464 250 452 290', 452, 322);
    t += inside(q.bodyD, k.path('M150 30L300 30L300 268L150 268Z') + k.open('M150 96L300 96M150 204L300 204') + k.path(A.tf(SPARK, 225, 150, 0.36, false)));
    t += k.sym('M40 -128C16 -240 52 -330 88 -332C124 -300 128 -200 108 -118Z') + k.sym('M64 -124C50 -220 70 -290 88 -292C106 -262 108 -200 94 -120Z');
    t += q.head + k.path(A.scallop(0, -150, 46, 30, 6)) + k.blob(0, 84, 112, 66);
    t += k.dot(-28, 78, 6) + k.dot(28, 78, 6) + sorriso(k, 0, 104, 20);
    t += muso(k, { gap: 80, ey: -24, r: 27, bx: 128, by: 26 });
    t += deco([['e', 420, 965, 86], ['e', 560, 955, 80]]);
    return t;
  }, 'Matteo 21,5', 'Ecco, il tuo re viene a te, mite, seduto su un asinello.');

  dr('cammello', 'Il cammello nel deserto', 2, () => {
    const k = pen(360, 400, 1.18), q = inPiedi(k, { hw: 165, hh: 158, ll: 140, lw: 52 });
    let t = sunny(150, 135, 50, 8, 18) + cloud(560, 100, 56);
    t += P('M-10 640Q200 560 430 640T1010 600L1010 1010L-10 1010Z') + A.palm(900, 720, 1.4, -24) + P('M-10 760Q300 700 600 770T1010 740L1010 1010L-10 1010Z') + P('M-10 900Q400 850 700 910T1010 890L1010 1010L-10 1010Z');
    t += q.far + q.near + coda(k, 'M404 170C448 186 458 240 448 276', 448, 308);
    t += k.blob(232, 70, 100, 88) + q.body;
    t += k.path(A.tf(DROP, 148, 228, 0.3, false)) + k.path(A.tf(DROP, 316, 228, 0.3, false));
    t += inside(k.d('M130 196L146 50C170 -28 294 -28 318 50L334 196Z'), k.open('M100 96L360 96M100 150L360 150'));
    t += k.sym('M118 -128C130 -170 170 -180 186 -160C184 -128 164 -108 140 -104Z');
    t += q.head + k.path(A.scallop(0, -152, 50, 30, 5)) + k.blob(0, 88, 118, 66);
    t += thin(k.symO('M22 72Q32 60 42 70'), 4.5) + sorriso(k, 0, 108, 22);
    t += muso(k, { gap: 84, ey: -26, r: 26, bx: 128, by: 24 });
    t += thin(k.symO('M104 -54L120 -66M112 -42L130 -48'), 4);
    t += sasso(120, 960, 60, 34) + deco([['e', 300, 965, 86], ['e', 760, 985, 80]]);
    return t;
  }, 'Isaia 60,6', 'Uno stuolo di cammelli verrà, portando oro e incenso.');

  dr('giraffa', 'La giraffa', 3, () => {
    const k = pen(500, 250, 0.92);
    let t = sunny(140, 140, 50, 10, 18) + cloud(820, 110, 60) + cloud(350, 80, 44);
    t += P('M-10 690Q250 610 520 680T1010 640L1010 1010L-10 1010Z');
    t += P('M835 760C832 640 846 560 828 470L866 470C858 560 878 640 884 760Z') + P('M660 480C650 400 730 350 800 372C850 320 960 340 980 400C1030 420 1020 480 990 480Z') + thin(O('M740 420Q800 392 850 420M880 400Q930 390 960 420'), 4.5);
    t += prato(800, 30, 10);
    for (let i = 0; i < 6; i++) t += k.circle(-70 - i * 5, 135 + i * 52, 30);
    t += band(k.d('M196 600C252 600 272 560 264 524'), 16) + k.path(A.tf(DROP, 262, 492, 0.42, false));
    t += k.path('M-62 80L-88 400C-170 420 -215 500 -205 580C-195 680 -100 715 0 715C100 715 195 680 205 580C215 500 170 420 88 400L62 80Z');
    for (const [x, y, rx, ry, r] of [[-22, 150, 28, 22, 10], [26, 210, 26, 24, -15], [-28, 272, 28, 24, 20], [30, 335, 28, 24, -10], [-34, 392, 30, 22, 5], [-130, 500, 36, 30, 20], [-60, 462, 30, 25, -10], [44, 452, 30, 25, 15], [122, 492, 36, 30, -20], [-150, 590, 30, 30, 0], [150, 585, 30, 30, 10], [-130, 660, 26, 21, -15], [130, 660, 26, 21, 15], [0, 512, 30, 24, 0]])
      t += k.path(blobD(x, y, rx, ry, 0.72), rotAttr(r, k.X(x), k.Y(y)));
    for (const g of [k, k.m]) t += g.path('M20 560L20 722Q20 742 40 742L64 742Q84 742 84 722L84 560Z') + g.open('M20 704L84 704');
    t += band(k.d('M-46 -96L-58 -168'), 20) + band(k.d('M46 -96L58 -168'), 20) + k.circle(-60, -184, 23) + k.circle(60, -184, 23);
    t += k.sym('M116 -40C166 -92 222 -88 234 -62C222 -22 176 -2 128 -2Z') + k.sym('M140 -40C170 -72 204 -72 214 -58C204 -34 176 -22 148 -22Z');
    t += k.blob(0, 0, 142, 116) + k.blob(0, 58, 84, 48);
    t += k.dot(-22, 52, 5) + k.dot(22, 52, 5) + sorriso(k, 0, 72, 18);
    t += muso(k, { gap: 64, ey: -20, r: 26, bx: 110, by: 24 });
    t += thin(k.symO('M84 -46L98 -58M92 -34L108 -42'), 4);
    t += uccelli([[560, 200, 1], [650, 150, 0.8]]);
    t += deco([['F', 110, 800, 36, 86], ['F', 250, 870, 34, 76], ['F', 760, 880, 34, 76], ['F', 900, 820, 36, 84], ['t', 180, 720, 1.2], ['t', 700, 760, 1.1], ['F', 620, 905, 30, 60], ['F', 380, 905, 30, 60],
      ['w', 250, 380, 1.25, -20], ['w', 720, 600, 1.2, 20], ['e', 60, 960, 86], ['e', 320, 975, 80], ['e', 500, 985, 80], ['e', 690, 980, 80], ['e', 950, 960, 86]]);
    t += sasso(830, 960, 56, 32);
    return t;
  });

  dr('zebra', 'La piccola zebra', 3, () => {
    const k = pen(350, 370, 1.2), q = inPiedi(k, { hw: 176, hh: 160, hoof: false });
    let t = sunny(860, 135, 48, 10, 18) + cloud(520, 90, 56) + cloud(140, 150, 50);
    t += P('M-10 660Q250 590 520 660T1010 620L1010 1010L-10 1010Z');
    t += P('M95 760C92 640 106 560 88 470L126 470C118 560 138 640 144 760Z') + P('M-10 480C-10 380 60 340 120 368C170 320 280 340 300 400C350 420 340 480 310 480Z') + thin(O('M40 420Q100 392 150 420M190 400Q240 390 270 420'), 4.5);
    t += prato(790, 30, 10);
    const zampa = (x) => q.leg(x) + k.open(`M${x - 30} 340L${x + 30} 340M${x - 30} 364L${x + 30} 364`);
    t += zampa(152) + zampa(282) + zampa(72) + zampa(362);
    t += coda(k, 'M404 170C450 188 462 244 452 284', 452, 316);
    t += k.circle(168, 72, 30) + k.circle(214, 62, 30) + k.circle(260, 64, 30);
    let st = '';
    for (const x of [130, 190, 250, 310, 370]) st += k.path(`M${x} 30C${x + 26} 130 ${x + 26} 250 ${x} 350L${x + 26} 350C${x + 52} 250 ${x + 52} 130 ${x + 26} 30Z`);
    t += inside(q.bodyD, st);
    for (const x of [-60, -30, 0, 30, 60]) t += k.circle(x, -152 + Math.abs(x) * 0.16, 27);
    t += k.sym('M70 -128C62 -206 92 -256 118 -260C146 -220 150 -166 134 -110Z') + k.sym('M92 -126C88 -186 104 -222 118 -226C132 -196 134 -160 122 -116Z');
    t += inside(q.headD, k.path('M-20 -200L20 -200L9 -108Q0 -96 -9 -108Z') + k.sym('M46 -200L84 -200L64 -122Q56 -112 50 -124Z') + k.sym('M250 -84L250 -46L126 -58Q116 -64 126 -70Z') + k.sym('M250 -22L250 14L140 -2Q132 -6 140 -10Z'));
    t += k.blob(0, 86, 108, 64) + k.dot(-26, 82, 6) + k.dot(26, 82, 6) + sorriso(k, 0, 106, 20);
    t += muso(k, { gap: 80, ey: -10, r: 27, bx: 0 });
    t += deco([['F', 110, 850, 36, 80], ['F', 300, 900, 32, 62], ['F', 560, 905, 32, 60], ['F', 760, 880, 34, 76], ['F', 920, 830, 36, 84], ['t', 200, 790, 1.1], ['F', 660, 940, 28, 40],
      ['w', 620, 240, 1.25, 20], ['w', 900, 420, 1.2, -20], ['e', 40, 965, 86], ['e', 420, 985, 80], ['e', 850, 985, 80]]);
    t += uccelli([[330, 110, 0.9], [420, 150, 0.8]]) + sasso(960, 960, 50, 30);
    return t;
  });

  dr('cerbiatto', 'Il cerbiatto al ruscello', 2, () => {
    const k = pen(350, 370, 1.2), q = inPiedi(k, { hw: 170, hh: 155, lw: 46, ll: 135 });
    let t = sunny(140, 130, 44, 8, 16) + cloud(560, 95, 56);
    t += pino(90, 720, 1.9) + pino(900, 700, 2.1) + pino(770, 700, 1.5) + prato(700, 30, 10);
    t += P('M-10 880Q200 850 400 880T800 880T1010 870L1010 1010L-10 1010Z') + thin(O('M80 930Q120 914 160 930M360 950Q400 934 440 950M640 925Q680 909 720 925M840 960Q880 944 920 960'), 4.5);
    t += sasso(250, 905, 52, 30) + sasso(560, 900, 44, 26) + sasso(930, 900, 50, 28);
    t += q.far + q.near;
    t += k.path('M392 150C420 100 450 100 452 130C450 160 428 186 400 190Z') + q.body;
    for (const [x, y] of [[160, 108], [220, 96], [282, 104], [342, 126], [190, 160], [258, 164], [326, 184]]) t += k.circle(x, y, 17);
    t += k.sym('M110 -100C150 -190 230 -220 262 -196C262 -130 214 -70 150 -50Z') + k.sym('M138 -98C164 -160 214 -186 238 -176C236 -134 204 -94 162 -76Z');
    t += q.head + k.blob(0, 84, 96, 58);
    t += muso(k, { gap: 78, ey: -14, r: 28, bx: 126, by: 34, nose: [64, 20, 14], mouth: [104, 16] });
    t += thin(k.symO('M100 -44L116 -56M108 -32L126 -38'), 4);
    t += deco([['F', 210, 800, 32, 70], ['w', 870, 480, 1.2, -15], ['e', 620, 845, 76]]);
    return t;
  }, 'Salmo 42,2', 'Come la cerva anela ai corsi d’acqua, così l’anima mia anela a te, o Dio.');

  dr('rinoceronte', 'Il piccolo rinoceronte', 2, () => {
    const k = pen(350, 400, 1.22), q = inPiedi(k, { hw: 182, hh: 160, lw: 70, ll: 105, hoof: false });
    let t = sunny(140, 135, 48, 8, 18) + cloud(540, 95, 56) + cloud(860, 150, 50);
    t += P('M-10 690Q300 620 600 690T1010 660L1010 1010L-10 1010Z') + prato(790, 30, 10);
    t += sasso(110, 800, 76, 46) + sasso(910, 800, 60, 36);
    t += q.far + q.near + coda(k, 'M404 170C446 184 456 226 448 254', 448, 286);
    t += q.body + thin(k.open('M252 78Q232 190 258 302M334 96Q318 190 340 290'), 4.5);
    t += thin(k.open('M52 356Q62 344 72 356M76 356Q86 344 96 356M342 356Q352 344 362 356M366 356Q376 344 386 356'), 4);
    t += k.ellipse(290, 46, 32, 22) + k.path('M318 42L346 34L320 58Z') + k.dot(300, 40, 4) + k.path('M262 44C240 30 236 60 262 58Z');
    t += k.sym('M96 -128C100 -180 136 -206 160 -200C172 -160 160 -122 138 -104Z');
    t += q.head;
    t += k.path('M-18 -70C-14 -100 -2 -122 4 -132C12 -118 20 -98 22 -70C10 -62 -8 -62 -18 -70Z');
    t += k.path('M-38 78C-36 10 -12 -44 6 -78C26 -36 40 14 40 78C20 96 -18 96 -38 78Z');
    t += k.dot(-66, 108, 6) + k.dot(66, 108, 6) + thin(k.open('M-44 134Q0 158 44 134'), 4.5);
    t += muso(k, { gap: 104, ey: -8, r: 25, bx: 146, by: 52 });
    t += deco([['F', 250, 880, 34, 70], ['F', 800, 885, 34, 70], ['e', 480, 980, 86], ['e', 640, 965, 80]]);
    return t;
  });

  dr('vitellino', 'Il vitellino', 2, () => {
    const k = pen(350, 385, 1.2), q = inPiedi(k, { hw: 180, hh: 160 });
    let t = sunny(140, 130, 44, 8, 16) + cloud(470, 95, 56) + prato(720, 30, 10);
    t += R(740, 470, 230, 260, 6) + P('M716 482L855 360L994 482Z') + R(806, 590, 98, 140) + O('M806 590L904 730M904 590L806 730') + C(855, 440, 26);
    t += tubi(['M-20 610L330 610', 'M-20 680L330 680', 'M60 560L60 760', 'M250 560L250 760'], 24);
    t += q.far + q.near + coda(k, 'M404 170C450 188 462 244 452 284', 452, 316);
    t += inside(q.bodyD, k.blob(262, 110, 76, 60) + k.blob(366, 262, 70, 56) + k.blob(150, 300, 56, 44));
    t += k.sym('M150 -70C210 -110 268 -96 276 -64C258 -24 204 -12 160 -30Z') + k.sym('M70 -140C66 -176 84 -196 100 -194C110 -176 108 -152 98 -134Z');
    t += inside(q.headD, k.blob(118, -52, 92, 96)) + k.blob(0, 88, 122, 66);
    t += k.ellipse(-36, 84, 10, 14, 0, 'fill="#111"') + k.ellipse(36, 84, 10, 14, 0, 'fill="#111"') + sorriso(k, 0, 112, 20);
    t += muso(k, { gap: 84, ey: -22, r: 27, bx: 0 });
    t += k.path('M-28 200C-28 168 28 168 28 200L36 212L-36 212Z') + k.circle(0, 218, 9);
    t += P('M840 800L940 800L950 930L830 930Z') + R(826, 782, 128, 30, 10) + O('M836 860L944 860');
    t += deco([['F', 110, 860, 36, 84], ['F', 690, 880, 32, 70], ['e', 300, 975, 86], ['e', 540, 965, 80]]);
    return t;
  });

  dr('puledro', 'Il puledro', 2, () => {
    const k = pen(350, 395, 1.2), q = inPiedi(k, { hw: 170, hh: 160, lw: 50, ll: 135 });
    let t = sunny(860, 130, 46, 8, 16) + cloud(160, 110, 56) + cloud(560, 90, 50);
    t += P('M-10 660Q250 580 520 660T1010 620L1010 1010L-10 1010Z') + tubi(['M-20 640L1020 640', 'M-20 710L1020 710', 'M90 590L90 790', 'M910 590L910 790'], 24) + prato(790, 30, 10);
    const zampa = (x) => q.leg(x) + k.open(`M${x - 25} 328L${x + 25} 328`);
    t += zampa(152) + zampa(282) + zampa(72) + zampa(362);
    t += inside(k.d('M398 150C470 130 500 220 470 320C456 360 420 380 400 372C430 330 440 250 392 210Z'), k.open('M410 170C470 190 470 300 420 380'));
    t += k.circle(168, 72, 30) + k.circle(214, 62, 30) + k.circle(260, 64, 30) + q.body;
    t += k.sym('M70 -130C70 -196 100 -236 124 -238C146 -200 146 -156 132 -116Z') + k.sym('M92 -128C92 -176 108 -204 122 -206C134 -180 134 -150 124 -120Z');
    t += q.head + k.path(A.scallop(0, -142, 72, 36, 6));
    t += k.path('M-18 -100C-30 -40 -26 10 0 28C26 10 30 -40 18 -100Z') + k.blob(0, 88, 104, 62);
    t += k.dot(-26, 84, 6) + k.dot(26, 84, 6) + sorriso(k, 0, 108, 20);
    t += muso(k, { gap: 80, ey: -20, r: 27, bx: 130, by: 30 });
    t += deco([['F', 130, 880, 36, 76], ['F', 700, 900, 32, 62], ['F', 900, 870, 36, 80], ['w', 640, 300, 1.25, 20], ['e', 300, 980, 86], ['e', 520, 985, 80]]);
    return t;
  });

  dr('capretta', 'La capretta sui monti', 2, () => {
    const k = pen(340, 370, 1.18), q = inPiedi(k, { hw: 172, hh: 156, lw: 50, ll: 125 });
    let t = sunny(130, 125, 44, 8, 16) + cloud(520, 90, 54);
    t += P('M520 700L720 300L800 420L860 340L1010 620L1010 700Z') + P('M676 388L720 300L764 366L740 392L718 370L700 396Z') + P('M832 380L860 340L894 404L872 392L856 412L842 394Z');
    t += P('M-10 700L120 470L250 700Z') + P('M92 520L120 470L150 524L132 514L118 532L106 516Z');
    t += pino(930, 760, 1.6) + pino(60, 780, 1.5);
    t += P('M-10 860C100 780 300 770 520 778C760 770 900 790 1010 850L1010 1010L-10 1010Z') + thin(O('M200 850L260 900L240 960M700 840L660 910L700 960'), 4.5);
    t += q.far + q.near;
    t += k.path('M392 140C410 96 440 92 446 116C444 148 424 170 398 176Z');
    t += inside(q.bodyD, k.blob(310, 120, 92, 72));
    t += k.sym('M50 -140C46 -200 70 -250 110 -262C128 -250 122 -232 108 -224C88 -206 86 -170 92 -138Z');
    t += k.sym('M150 -50C214 -70 262 -40 262 0C240 34 190 30 152 6Z');
    t += q.head + k.path('M-24 146C-20 190 -8 214 0 222C8 214 20 190 24 146Z') + k.blob(0, 80, 96, 56);
    t += muso(k, { gap: 80, ey: -18, r: 27, bx: 128, by: 30, nose: [62, 16, 10], mouth: [96, 15] });
    t += deco([['F', 110, 890, 34, 70], ['F', 880, 900, 34, 66], ['e', 440, 975, 86]]);
    return t;
  });

  /* ---------- Uccelli ---------- */
  dr('colombella', 'La colombella e l’ulivo', 2, () => {
    const k = pen(500, 380, 1.12);
    const wing = 'M100 0C200 -130 330 -160 410 -108C392 -66 360 -44 336 -34C366 -4 356 40 324 52C334 84 302 112 270 102C220 102 150 82 100 60Z';
    let t = A.rays(500, 380, 14, 8);
    for (const r of [330, 280, 230]) t += P(`M${500 - r} 1010A${r} ${r} 0 0 1 ${500 + r} 1010Z`);
    t += C(500, 1010, 180) + A.waves(960, 14, 90, 1010);
    t += R(440, 880, 120, 60, 6) + P('M420 884L452 842L548 842L580 884Z') + P('M390 938L610 938C604 972 580 990 560 992L440 992C420 990 396 972 390 938Z');
    t += cloud(120, 130, 70) + cloud(880, 140, 70) + cloud(110, 760, 66) + cloud(890, 770, 66);
    for (const a of [-28, 0, 28]) t += almond(k.X(Math.sin((a * PI) / 180) * 84), k.Y(160 + Math.cos((a * PI) / 180) * 84), 70, 34, -a);
    for (const g of [k, k.m]) t += inside(g.d(wing), g.open('M336 -34C280 -20 200 0 100 22M324 52C270 50 200 50 100 52'));
    t += k.ellipse(-42, 186, 22, 13) + k.ellipse(42, 186, 22, 13) + k.blob(0, 40, 132, 150);
    t += thin(O(`M${k.X(16)} ${k.Y(34)}Q${k.X(110)} ${k.Y(40)} ${k.X(190)} ${k.Y(120)}`), 4.5);
    for (const [x, y, r] of [[76, 22, 62], [96, 66, 150], [136, 50, 70], [150, 104, 160], [190, 96, 80]]) t += almond(k.X(x), k.Y(y), 34, 19, r);
    t += k.path('M-22 22L0 8L22 22L0 46Z');
    t += muso(k, { gap: 52, ey: -22, r: 26, bx: 98, by: 24 });
    return t;
  }, 'Genesi 8,11', 'La colomba tornò con un ramoscello d’ulivo nel becco.');

  dr('gufo', 'Il gufo della notte', 3, () => {
    const k = pen(500, 395, 1.1);
    let t = P(crescentD(850, 150, 86, 38, -14, 68)) + cloud(160, 150, 60) + cloud(640, 90, 50);
    t += P('M-10 900Q250 840 500 890T1010 860L1010 1010L-10 1010Z') + albero(80, 985, 0.85) + albero(215, 1000, 0.7) + albero(790, 1000, 0.72) + albero(925, 980, 0.88);
    for (const x of [-40, 0, 40]) t += almond(k.X(x), k.Y(420), 70, 30, x * 0.4);
    t += tubi(['M-30 815C200 780 700 820 1030 770', 'M770 795C810 730 850 708 905 700', 'M250 800C210 740 170 720 110 716'], 46);
    for (const [x, y, r] of [[70, 640, -30], [150, 660, 40], [60, 730, -70], [200, 720, 80], [860, 640, 30], [940, 660, -40], [950, 730, 70], [800, 720, -80], [330, 750, 20], [690, 745, -20], [40, 830, 100], [960, 800, -100]]) t += foglia(x, y, 46, 30, r);
    t += k.sym('M124 -96L158 -215Q170 -222 174 -206L198 -44Z') + k.blob(0, 110, 205, 245, 0.6);
    for (const [y, xs] of [[316, [-36, 36]], [270, [-72, 0, 72]], [224, [-36, 36]], [178, [-72, 0, 72]]]) for (const x of xs) t += k.circle(x, y, 42);
    for (const g of [k, k.m]) t += inside(g.d('M160 96C246 150 262 284 196 350C152 304 142 190 160 96Z'), g.open('M120 164L290 150M120 222L290 218M120 280L290 288'));
    for (const x of [-96, -70, -44, 44, 70, 96]) t += k.ellipse(x, 362, 18, 24);
    t += k.circle(-80, 8, 88) + k.circle(80, 8, 88) + k.circle(-80, 8, 56) + k.circle(80, 8, 56);
    for (const x of [-80, 80]) t += D(k.X(x), k.Y(8), 35 * k.s) + white(k.X(x - 11), k.Y(-4), 14 * k.s) + white(k.X(x + 14), k.Y(22), 8 * k.s);
    t += k.path('M-26 48C-20 28 20 28 26 48C22 78 6 102 0 108C-6 102 -22 78 -26 48Z');
    t += deco([['s', 110, 300, 28, 10], ['s', 300, 110, 30, -8], ['s', 480, 60, 22, 8], ['s', 700, 240, 26, -10], ['s', 900, 330, 28, 10], ['s', 80, 470, 24, -8], ['s', 930, 500, 24, 8], ['s', 320, 250, 22, 12], ['s', 760, 420, 22, -12], ['s', 250, 420, 22, 0],
      ['s', 560, 190, 22, 6], ['s', 215, 195, 20, -6], ['s', 150, 560, 20, 8], ['s', 850, 560, 20, -8], ['s', 790, 330, 20, 0], ['p', 200, 240, 12], ['p', 420, 170, 12], ['p', 620, 330, 12], ['p', 830, 250, 12], ['p', 60, 590, 12], ['p', 940, 590, 12], ['p', 240, 560, 12], ['p', 770, 560, 12]]);
    return t;
  }, 'Salmo 134,1', 'Benedite il Signore, voi che vegliate nella notte.');

  dr('pinguino', 'Il pinguino', 1, () => {
    const k = pen(500, 440, 1.42);
    let t = cloud(820, 120, 60) + P('M-10 720Q250 670 500 715T1010 690L1010 1010L-10 1010Z');
    t += inside('M30 712C30 560 290 560 290 712Z', O('M20 660L300 660M20 612L300 612M110 612L110 660M210 612L210 660M160 560L160 612M70 660L70 720M250 660L250 720')) + P('M124 714L124 676A36 36 0 0 1 196 676L196 714Z');
    t += k.sym('M150 60C230 110 250 210 216 262C186 240 160 170 146 110Z') + k.ellipse(-70, 300, 62, 26) + k.ellipse(70, 300, 62, 26);
    t += k.blob(0, 60, 180, 245, 0.62);
    t += k.path('M0 -78C-58 -150 -150 -100 -140 -8C-150 100 -128 262 0 292C128 262 150 100 140 -8C150 -100 58 -150 0 -78Z');
    t += k.path('M84 122L128 112L146 222L98 228Z') + k.path('M-150 66Q0 116 150 66L156 110Q0 162 -156 110Z');
    t += k.path('M-26 0C-10 -12 10 -12 26 0C14 22 -14 22 -26 0Z');
    t += muso(k, { gap: 62, ey: -40, r: 26, bx: 100, by: 8 });
    t += deco([['b', 130, 150, 34], ['b', 420, 90, 26], ['b', 110, 420, 28], ['b', 900, 400, 30], ['b', 880, 640, 24], ['b', 640, 110, 24]]);
    return t;
  });

  dr('anatroccolo', 'L’anatroccolo nello stagno', 1, () => {
    const k = pen(470, 420, 1.3);
    let t = sunny(130, 130, 44, 8, 16) + cloud(820, 110, 56) + canna(70, 760, 250) + canna(905, 760, 230);
    t += k.path('M-200 60C-260 20 -290 -30 -280 -60C-240 -50 -200 -10 -170 30Z') + k.blob(-30, 110, 205, 130);
    t += k.path('M-150 80C-90 30 20 40 60 100C20 170 -90 180 -160 140C-136 120 -140 100 -150 80Z') + thin(k.open('M-120 122C-70 100 -10 96 40 106M-112 150C-60 136 -10 130 30 132'), 4.5);
    t += k.blob(110, -60, 130, 122) + thin(k.open('M96 -180Q92 -210 112 -216M118 -182Q124 -206 144 -204'), 4.5);
    t += k.path('M226 -50C290 -62 330 -44 332 -22C330 -4 286 8 228 -2Z');
    t += eye(k.X(84), k.Y(-74), 24 * k.s) + eye(k.X(162), k.Y(-74), 24 * k.s) + k.ellipse(46, -24, 22, 14, 0, BL) + k.ellipse(196, -26, 20, 13, 0, BL);
    t += P('M-10 660Q60 640 130 660T270 660T410 660T550 660T690 660T830 660T1010 660L1010 1010L-10 1010Z');
    t += thin(O('M120 740Q160 724 200 740M640 730Q690 714 740 730M360 880Q410 864 460 880M760 900Q800 886 840 900'), 4.5);
    t += ninfea(210, 860, 1.3, true) + ninfea(840, 830, 1.1, false) + ninfea(600, 940, 1, false);
    return t;
  });

  dr('pulcino', 'Il pulcino appena nato', 1, () => {
    const k = pen(500, 440, 1.38);
    let t = sunny(135, 135, 46, 8, 16) + cloud(840, 120, 56) + prato(760, 30, 10);
    t += E(500, 850, 400, 80) + thin(O('M180 850Q260 820 340 846M660 846Q740 820 820 850M300 890Q500 920 700 890'), 4.5);
    t += k.sym('M170 30C240 0 262 60 240 110C214 124 186 100 172 76Z') + k.blob(0, 40, 190, 185);
    t += k.path('M-112 -100L-72 -70L-34 -106L4 -70L42 -106L82 -70L112 -100C104 -186 -104 -186 -112 -100Z');
    t += k.path('M-206 130L-154 92L-102 142L-50 92L0 142L50 92L102 142L154 92L206 130C206 262 110 320 0 320C-110 320 -206 262 -206 130Z');
    t += k.path('M-20 34L0 22L20 34L0 58Z');
    t += muso(k, { gap: 66, ey: -6, r: 28, bx: 124, by: 40 });
    t += deco([['F', 95, 800, 34, 80], ['e', 900, 960, 86], ['e', 150, 965, 80]]);
    return t;
  });

  dr('galletto', 'Il galletto del mattino', 2, () => {
    const k = pen(430, 420, 1.18);
    let t = A.rays(500, 720, 18, 0) + C(500, 720, 210) + P('M-10 720Q250 660 520 715T1010 690L1010 1010L-10 1010Z');
    t += tubi(['M-20 800L1020 800', 'M-20 870L1020 870', 'M80 750L80 950', 'M920 750L920 950'], 24);
    for (const a of [96, 76, 56, 36, 18]) t += almond(k.X(126 + Math.sin((a * PI) / 180) * 150), k.Y(176 - Math.cos((a * PI) / 180) * 150), 160, 46, a);
    for (const x of [-52, 52]) t += tubi([k.d(`M${x} 286L${x} 362`), k.d(`M${x} 362L${x - 36} 388`), k.d(`M${x} 362L${x} 396`), k.d(`M${x} 362L${x + 36} 388`)], 15);
    t += k.path('M-58 -72C-92 -140 -42 -176 -22 -134C-24 -196 40 -196 30 -134C58 -176 104 -140 62 -72Z') + k.blob(0, 110, 185, 195);
    for (const g of [k, k.m]) t += inside(g.d('M150 70C230 110 244 210 200 262C168 230 150 170 142 120Z'), g.open('M120 140L270 126M120 196L270 200'));
    t += k.sym('M4 62C-6 98 4 126 20 130C36 122 40 94 30 62Z') + k.path('M-24 24L0 10L24 24L0 54Z');
    t += muso(k, { gap: 66, ey: -14, r: 27, bx: 122, by: 32 });
    t += deco([['F', 190, 930, 30, 50], ['F', 800, 935, 30, 46], ['e', 500, 985, 86]]);
    return t;
  });

  dr('pavone', 'Il pavone', 3, () => {
    const k = pen(500, 735, 1), cx = 500, cy = 735;
    let t = prato(885, 20, 10);
    const penna = (a, lung, mid) => {
      const ar = (a * PI) / 180, Rr = lung / Math.hypot(Math.cos(ar) / 430, Math.sin(ar) / 600), L = Rr - 120, e = (Rr / lung) * 0.075, w = mid ? 10.4 : 8.2;
      const p = (r, da) => A.pol(cx, cy, r, a + da).map(n).join(' '), q = A.pol(cx, cy, Rr - e - 14, a), m = A.pol(cx, cy, Rr * 0.5, a);
      return P(`M${p(120, -w)}C${p(120 + L * 0.72, -w)} ${p(Rr, -w * 0.72)} ${p(Rr, 0)}C${p(Rr, w * 0.72)} ${p(120 + L * 0.72, w)} ${p(120, w)}Z`) +
        (mid ? C(q[0], q[1], e) + C(q[0], q[1], e * 0.45) : C(q[0], q[1], e * 0.6)) + (mid ? C(m[0], m[1], 17) + thin(O(`M${p(150, 0)}L${p(Rr * 0.5 - 30, 0)}`), 4) : '');
    };
    for (let j = 0; j < 8; j++) t += penna(-160 + j * 20, 1.13, false);
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) t += penna(-170 + i * 20, 1, true);
    for (const x of [-46, 46]) t += tubi([k.d(`M${x} 180L${x} 226`), k.d(`M${x} 226L${x - 30} 246`), k.d(`M${x} 226L${x} 252`), k.d(`M${x} 226L${x + 30} 246`)], 14);
    t += k.path('M-52 -100C-60 -60 -112 -20 -112 60C-112 150 -60 200 0 200C60 200 112 150 112 60C112 -20 60 -60 52 -100Z');
    t += k.sym('M40 -10C100 20 110 110 70 160C40 130 30 60 40 -10Z');
    t += thin(k.open('M-10 -226L-52 -290M-4 -230L-26 -306M0 -232L0 -312M4 -230L26 -306M10 -226L52 -290'), 4);
    for (const [x, y] of [[-58, -300], [-30, -318], [0, -326], [30, -318], [58, -300]]) t += k.circle(x, y, 15);
    t += k.blob(0, -150, 96, 86) + k.path('M-18 -122L0 -134L18 -122L0 -98Z');
    t += eye(k.X(-40), k.Y(-158), 22) + eye(k.X(40), k.Y(-158), 22) + k.ellipse(-68, -126, 18, 11, 0, BL) + k.ellipse(68, -126, 18, 11, 0, BL);
    t += deco([['F', 60, 900, 32, 64], ['F', 160, 935, 30, 46], ['F', 262, 925, 30, 52], ['F', 738, 925, 30, 52], ['F', 840, 935, 30, 46], ['F', 940, 900, 32, 64], ['e', 350, 985, 80], ['e', 650, 985, 80], ['w', 80, 100, 1.2, -20], ['w', 920, 100, 1.2, 20], ['c', 190, 60, 26], ['c', 810, 60, 26], ['p', 60, 250, 13], ['p', 940, 250, 13]]);
    return t;
  });

  dr('fenicottero', 'Il fenicottero', 2, () => {
    const k = pen(480, 440, 1);
    let t = sunny(860, 130, 46, 8, 16) + cloud(180, 110, 56) + canna(60, 800, 260) + canna(130, 800, 180) + canna(940, 800, 240);
    t += band(k.d('M20 190L24 430'), 16) + tubi([k.d('M70 190L150 262'), k.d('M150 262L84 318')], 16);
    t += band(k.d('M-120 40C-215 -30 -205 -150 -110 -195C-50 -222 -10 -262 -20 -300'), 52);
    t += k.path('M200 60C260 30 300 40 306 70C290 100 250 120 214 124Z') + k.blob(30, 90, 205, 130);
    t += inside(k.d('M-80 70C-10 20 130 30 190 100C130 170 -20 180 -120 130C-94 110 -90 90 -80 70Z'), k.open('M-110 122C0 96 110 100 200 96M-130 160C0 140 100 130 200 124'));
    t += k.circle(-22, -322, 78);
    t += inside(k.d('M30 -340C104 -352 150 -310 138 -246C116 -268 86 -280 44 -284Z'), k.open('M100 -360L84 -250'));
    t += eye(k.X(-36), k.Y(-336), 24) + k.ellipse(-4, -296, 20, 12, 0, BL);
    t += P('M-10 780Q60 762 130 780T270 780T410 780T550 780T690 780T830 780T1010 780L1010 1010L-10 1010Z');
    t += E(504, 860, 110, 26) + E(504, 860, 56, 12, 0, BL);
    t += thin(O('M120 850Q160 834 200 850M720 840Q770 824 820 840M300 950Q350 934 400 950'), 4.5);
    t += ninfea(230, 920, 1.2, true) + ninfea(800, 930, 1.2, true) + pesciolino(560, 955, 0.9, true) + cloud(520, 80, 46);
    t += uccelli([[330, 170, 0.9], [640, 210, 0.8]]);
    return t;
  });

  dr('pappagallo', 'Il pappagallo', 3, () => {
    const k = pen(500, 330, 1.15);
    let t = sunny(500, 70, 30, 8, 12);
    t += tubi(['M-20 150C150 210 330 120 500 170C680 220 850 130 1020 180'], 18);
    for (const [x, y, r] of [[90, 235, 15], [230, 225, -20], [370, 195, 20], [640, 240, -15], [780, 215, 20], [920, 205, -20]]) t += foglia(x, y, 46, 30, r);
    t += fogliona(85, 520, 190, 86, -16, 3) + fogliona(915, 520, 190, 86, 16, 3) + fogliona(160, 850, 150, 70, -62, 3) + fogliona(840, 850, 150, 70, 62, 3);
    for (const x of [-64, -32, 0, 32, 64]) t += almond(k.X(x), k.Y(450), 128, 30, x * 0.25);
    t += tubi(['M-20 735C250 695 700 745 1020 705'], 50);
    for (const [x, r] of [[-44, -22], [0, 0], [44, 22]]) t += almond(k.X(x), k.Y(-196 + Math.abs(x) * 0.3), 54, 26, r);
    t += k.blob(0, 110, 160, 215);
    for (const [y, xs] of [[272, [-32, 32]], [228, [-64, 0, 64]], [184, [-32, 32]]]) for (const x of xs) t += k.circle(x, y, 36);
    for (const g of [k, k.m]) t += inside(g.d('M110 10C200 60 226 220 170 330C120 280 100 130 110 10Z'), g.open('M60 104L260 84M60 184L260 176M60 258L260 262'));
    for (const x of [-98, -72, -46, 46, 72, 98]) t += k.ellipse(x, 328, 17, 22);
    t += k.circle(-76, -34, 52) + k.circle(76, -34, 52);
    t += inside(k.d('M-50 0C-50 -62 50 -62 50 0C50 56 24 100 -8 118C0 88 -34 62 -50 0Z'), k.open('M-70 22Q0 50 70 22'));
    t += eye(k.X(-76), k.Y(-34), 24 * k.s) + eye(k.X(76), k.Y(-34), 24 * k.s);
    t += deco([['f', 300, 420, 44], ['f', 700, 420, 44], ['f', 110, 300, 40], ['f', 890, 300, 40], ['w', 300, 600, 1.2, -20], ['w', 720, 610, 1.2, 20], ['c', 500, 950, 30], ['p', 380, 900, 14], ['p', 620, 900, 14]]);
    return t;
  });

  /* ---------- Mare, stagno e prato ---------- */
  const bolle = (list) => list.map(([x, y, r]) => C(x, y, r)).join('');
  const corallo = (x, y, s, flip) => { const f = flip ? -1 : 1, q = (dx, dy) => n(x + f * dx * s) + ' ' + n(y + dy * s); return tubi([`M${q(0, 0)}L${q(0, -120)}`, `M${q(0, -50)}Q${q(-50, -70)} ${q(-56, -130)}`, `M${q(0, -80)}Q${q(44, -100)} ${q(48, -160)}`, `M${q(0, -120)}Q${q(-10, -150)} ${q(-24, -180)}`], 24 * s); };
  const medusa = (x, y, s) => { const k = A.at(x, y, s, false); return tubi([k.d('M-36 0Q-46 40 -34 80'), k.d('M-12 0Q-2 46 -14 96'), k.d('M12 0Q22 46 10 96'), k.d('M36 0Q46 40 34 80')], 13 * s) + k.path('M-62 6C-62 -70 62 -70 62 6C40 20 -40 20 -62 6Z') + k.dot(-20, -22, 6) + k.dot(20, -22, 6); };
  const fondale = (y) => P(`M-10 ${y}Q250 ${y - 40} 500 ${y - 6}T1010 ${y - 24}L1010 1010L-10 1010Z`);
  const circD = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;

  dr('balena', 'La balena di Giona', 2, () => {
    const k = pen(465, 470, 1);
    const body = k.d('M-380 0C-380 -150 -200 -230 0 -230C200 -230 330 -150 360 -40C400 -60 440 -110 430 -170C470 -140 480 -80 460 -20C490 20 480 80 450 110C440 60 410 30 370 30C330 150 180 220 -40 220C-240 220 -380 130 -380 0Z');
    let t = sunny(870, 125, 44, 8, 16) + cloud(160, 120, 60) + cloud(560, 90, 50);
    t += thin(O(`M${k.X(-120)} ${k.Y(-236)}Q${k.X(-150)} ${k.Y(-300)} ${k.X(-200)} ${k.Y(-310)}M${k.X(-110)} ${k.Y(-236)}Q${k.X(-90)} ${k.Y(-300)} ${k.X(-40)} ${k.Y(-310)}`), 4.5);
    t += drop(k.X(-210), k.Y(-352), 26) + drop(k.X(-120), k.Y(-380), 30) + drop(k.X(-32), k.Y(-352), 26) + drop(k.X(-270), k.Y(-290), 22) + drop(k.X(30), k.Y(-290), 22);
    t += inside(body, k.open('M-400 40C-200 130 150 140 380 24M-316 78L-338 240M-250 96L-268 250M-184 110L-198 250M-118 118L-128 250M-52 122L-56 250M14 124L18 250M80 120L90 250M146 110L162 250M212 94L236 240'));
    t += k.path('M-150 120C-130 200 -60 240 0 236C-10 190 -50 150 -100 110Z');
    t += eye(k.X(-262), k.Y(-36), 27) + k.ellipse(-216, 16, 24, 14, 0, BL);
    t += A.waves(790, 22, 130, 1010) + P('M800 792L930 792C924 824 904 842 884 844L846 844C826 842 806 824 800 792Z') + P('M868 786L868 690L926 772Z') + O('M868 690L868 792');
    t += A.waves(870, 22, 130, 1010, 65) + A.waves(945, 20, 130, 1010);
    t += pesciolino(170, 835, 1, false) + pesciolino(520, 915, 0.9, true) + pesciolino(330, 990, 0.8, false) + uccelli([[330, 170, 0.9], [420, 215, 0.8]]);
    t += deco([['b', 700, 190, 28], ['b', 300, 90, 24], ['c', 720, 760, 26, 10]]);
    return t;
  }, 'Giona 2,1', 'Il Signore mandò un grosso pesce: Giona vi rimase tre giorni e tre notti.');

  dr('delfino', 'Il delfino che salta', 1, () => {
    const k = pen(470, 440, 1.1);
    const body = k.d('M-300 150C-270 -70 -80 -220 120 -200C240 -186 318 -120 346 -44L420 -24C432 -10 424 8 404 10L330 24C270 16 220 40 170 70C70 30 -60 70 -150 170C-180 204 -200 240 -210 262Z');
    let t = sunny(140, 140, 54, 10, 20) + cloud(800, 120, 60);
    t += k.path('M-226 160C-300 176 -350 232 -340 282C-298 282 -258 262 -230 244C-230 282 -208 322 -168 332C-158 292 -166 232 -186 186Z');
    t += k.path('M-40 -176C-70 -260 -30 -300 10 -310C0 -260 20 -210 60 -190Z');
    t += inside(body, k.open('M430 2C300 0 200 12 120 52C20 102 -100 152 -260 250'));
    t += k.path('M150 40C150 110 190 150 240 160C236 110 220 70 196 40Z');
    t += eye(k.X(262), k.Y(-76), 26) + k.ellipse(222, -22, 22, 13, 0, BL);
    t += deco([['g', 180, 690, 28], ['g', 270, 730, 24], ['g', 620, 700, 26], ['g', 720, 660, 22], ['g', 460, 740, 24]]);
    t += A.waves(790, 24, 140, 1010) + A.waves(870, 24, 140, 1010, 70) + A.waves(945, 22, 140, 1010);
    t += uccelli([[520, 110, 0.9], [620, 160, 0.8]]);
    return t;
  });

  dr('tartaruga', 'La tartaruga marina', 3, () => {
    const k = pen(540, 430, 1.18);
    const outer = k.d(blobD(0, 20, 252, 196, 0.56)), inner = k.d(blobD(0, 20, 206, 152, 0.56));
    let t = A.waves(100, 16, 120, -10) + fondale(880);
    t += alga(50, 890, 320) + alga(115, 880, 210, true) + alga(945, 870, 330, true) + alga(880, 880, 220) + alga(180, 895, 140) + alga(815, 890, 150, true) + corallo(300, 905, 1, false) + corallo(700, 900, 1.1, true);
    t += k.path('M-150 140C-220 240 -330 290 -400 270C-384 214 -300 150 -196 100Z') + k.path('M-170 -110C-230 -196 -300 -226 -352 -204C-332 -156 -272 -106 -200 -74Z');
    t += k.path('M190 130C250 190 300 200 330 180C318 140 280 106 226 92Z') + k.path('M200 -90C262 -146 310 -152 338 -130C324 -94 284 -66 232 -58Z') + k.path('M244 6L306 -4L300 36Z');
    for (const [x, y] of [[-250, 190], [-316, 236], [-214, 150], [-252, -150], [-304, -182], [270, 150], [276, -110]]) t += k.circle(x, y, 15);
    t += k.blob(-316, 12, 92, 80);
    let rad = '';
    for (let i = 0; i < 18; i++) { const [x, y] = A.pol(0, 20, 400, i * 20 + 10); rad += `M0 20L${n(x)} ${n(y)}`; }
    t += inside(outer, k.open(rad));
    let sc = '';
    for (const cx of [-110, 0, 110]) sc += `M${cx} -43.5L${cx + 55} -11.8L${cx + 55} 51.8L${cx} 83.5L${cx - 55} 51.8L${cx - 55} -11.8Z`;
    sc += 'M-55 -11.8L-66 -150M55 -11.8L66 -150M-55 51.8L-66 190M55 51.8L66 190M-165 -11.8L-230 -56M-165 51.8L-230 96M165 -11.8L230 -56M165 51.8L230 96M0 -43.5L0 -150M0 83.5L0 190';
    t += inside(inner, k.open(sc));
    for (const cx of [-110, 0, 110]) t += k.path(`M${cx} -12L${cx + 28} 4L${cx + 28} 36L${cx} 52L${cx - 28} 36L${cx - 28} 4Z`);
    t += eye(k.X(-350), k.Y(2), 23 * k.s) + eye(k.X(-284), k.Y(2), 23 * k.s) + thin(k.open('M-336 42Q-316 58 -296 42'), 4.5);
    t += bolle([[120, 300, 20], [170, 220, 14], [90, 180, 13], [880, 240, 20], [930, 170, 14], [840, 160, 13], [420, 170, 14], [640, 150, 16], [300, 200, 13], [760, 300, 13]]);
    t += pesciolino(170, 480, 1, true) + pesciolino(250, 560, 0.85, true) + pesciolino(120, 620, 0.85, true) + pesciolino(880, 520, 0.9, false) + pesciolino(930, 640, 0.85, false);
    t += medusa(880, 380, 0.9) + medusa(250, 330, 0.8);
    t += conchiglia(420, 950, 0.8) + conchiglia(900, 955, 0.75) + P(softStarD(560, 945, 52, 27, 5, 10)) + P(softStarD(130, 955, 44, 23, 5, -14));
    t += sasso(250, 990, 40, 22) + sasso(690, 992, 44, 24) + sasso(790, 965, 30, 18) + sasso(340, 968, 28, 16);
    return t;
  });

  dr('pesciolino', 'Il pesciolino della barriera', 3, () => {
    const k = pen(520, 440, 1.1), body = k.d(blobD(0, 0, 262, 190, 0.6));
    let t = A.waves(100, 16, 120, -10) + fondale(870);
    t += alga(50, 880, 330) + alga(120, 875, 220, true) + alga(190, 885, 150) + alga(950, 860, 340, true) + alga(885, 870, 230) + alga(810, 880, 150, true) + alga(600, 890, 110) + alga(390, 892, 100, true);
    t += corallo(290, 900, 1.15, false) + corallo(720, 895, 1.15, true) + corallo(500, 905, 0.9, false);
    t += inside(k.d('M-230 0C-290 -100 -350 -130 -372 -96C-382 -50 -350 -10 -324 0C-350 10 -382 50 -372 96C-350 130 -290 100 -230 0Z'), k.open('M-250 0L-420 -90M-250 0L-420 -30M-250 0L-420 30M-250 0L-420 90'));
    t += inside(k.d('M-150 -150C-120 -260 60 -290 170 -180Z'), k.open('M-90 -130L-110 -290M-30 -150L-30 -300M40 -160L60 -300M110 -160L140 -270'));
    t += inside(k.d('M-80 164C-90 240 -10 266 40 186Z'), k.open('M-40 170L-50 270M0 180L10 270'));
    let sc = 'M70 -200Q100 -150 70 -100Q100 -50 70 0Q100 50 70 100Q100 150 70 200';
    for (const x of [-160, -84, -8]) sc += `M${x} -200Q${x + 28} -150 ${x} -100Q${x + 28} -50 ${x} 0Q${x + 28} 50 ${x} 100Q${x + 28} 150 ${x} 200`;
    sc += 'M-280 -100L70 -100M-280 0L70 0M-280 100L70 100';
    t += inside(body, k.open(sc));
    t += eye(k.X(160), k.Y(-36), 34 * k.s) + k.ellipse(176, 46, 26, 16, 0, BL) + thin(k.open('M214 52Q236 70 252 44'), 4.5);
    t += bolle([[120, 300, 20], [60, 230, 14], [110, 170, 13], [890, 250, 20], [935, 180, 14], [850, 170, 13], [830, 420, 16], [880, 480, 13], [330, 170, 14], [690, 160, 15], [420, 150, 13], [800, 600, 13], [905, 330, 15], [860, 560, 14], [60, 420, 14], [95, 500, 13], [930, 420, 13], [760, 130, 13]]);
    t += pesciolino(235, 650, 0.85, true) + pesciolino(230, 185, 0.8, true) + pesciolino(600, 760, 0.8, false);
    t += medusa(700, 250, 0.85) + medusa(300, 250, 0.75) + pesciolino(840, 320, 0.8, false);
    t += conchiglia(160, 955, 0.8) + conchiglia(870, 955, 0.8) + P(softStarD(610, 950, 50, 26, 5, 10)) + P(softStarD(400, 958, 42, 22, 5, -14));
    t += sasso(280, 992, 40, 22) + sasso(740, 990, 44, 24) + sasso(500, 985, 30, 18) + sasso(950, 985, 28, 16) + sasso(60, 985, 30, 18) + conchiglia(690, 958, 0.7);
    return t;
  });

  dr('granchio', 'Il granchio sulla spiaggia', 2, () => {
    const k = pen(500, 540, 1.15);
    let t = sunny(140, 125, 44, 8, 16) + cloud(820, 110, 56);
    t += P('M-10 330Q60 310 130 330T270 330T410 330T550 330T690 330T830 330T1010 330L1010 700L-10 700Z') + thin(O('M100 400Q150 384 200 400M600 420Q650 404 700 420M340 470Q390 454 440 470'), 4.5);
    t += P('M-10 610Q250 560 500 600T1010 580L1010 1010L-10 1010Z');
    t += R(70, 500, 170, 130, 6) + R(50, 440, 60, 70, 4) + R(200, 440, 60, 70, 4) + P('M118 630L118 570A37 37 0 0 1 192 570L192 630Z') + thin(O('M155 500L155 410'), 4.5) + P('M155 410L210 430L155 452Z');
    for (const g of [k, k.m]) t += band(g.d('M150 90C230 100 270 150 290 210'), 26) + band(g.d('M160 60C250 40 320 80 350 140'), 26) + band(g.d('M150 120C210 150 230 200 236 250'), 26) + band(g.d('M150 0C220 -40 250 -110 240 -170'), 34) +
      g.path('M228 -160C170 -190 160 -280 214 -322C232 -300 236 -272 232 -246C262 -284 300 -300 326 -284C344 -220 300 -160 228 -160Z');
    t += band(k.d('M-70 -70L-84 -150'), 22) + band(k.d('M70 -70L84 -150'), 22);
    t += k.blob(0, 60, 232, 150) + thin(k.open('M-60 -30Q0 -50 60 -30M-120 170Q0 196 120 170'), 4.5);
    t += k.circle(-88, -176, 50) + k.circle(88, -176, 50) + eye(k.X(-88), k.Y(-172), 28 * k.s) + eye(k.X(88), k.Y(-172), 28 * k.s);
    t += thin(k.open('M-44 70Q0 110 44 70'), 4.5) + k.ellipse(-124, 76, 26, 16, 0, BL) + k.ellipse(124, 76, 26, 16, 0, BL);
    t += P('M800 640L900 640L886 760L814 760Z') + R(788, 622, 124, 28, 10) + thin(O('M800 640Q850 560 900 640'), 4.5);
    t += conchiglia(150, 900, 0.9) + conchiglia(880, 905, 0.8) + P(softStarD(330, 930, 54, 28, 5, 10));
    t += C(660, 910, 56) + O('M604 910Q660 880 716 910M620 872Q660 912 628 954M700 872Q664 912 694 954');
    return t;
  });

  dr('polpo', 'Il polpo', 2, () => {
    const k = pen(500, 390, 1.18);
    let t = A.waves(100, 16, 120, -10) + fondale(880);
    t += alga(45, 890, 180) + alga(955, 880, 180, true);
    for (const g of [k, k.m]) t += band(g.d('M150 100C260 120 330 80 362 22'), 48) + band(g.d('M130 140C230 200 310 210 372 172'), 48) + band(g.d('M100 170C170 270 240 310 312 302'), 48) + band(g.d('M50 180C70 280 110 350 170 382'), 48);
    t += k.blob(0, -30, 225, 205, 0.6) + k.circle(-110, -160, 26) + k.circle(0, -192, 30) + k.circle(110, -160, 26);
    t += muso(k, { gap: 84, ey: -14, r: 32, bx: 152, by: 46, smile: [58, 22] });
    t += bolle([[60, 250, 16], [200, 170, 14], [120, 170, 13], [940, 250, 16], [800, 170, 14], [880, 170, 13], [330, 150, 13], [690, 160, 14]]);
    t += pesciolino(130, 330, 0.95, true) + pesciolino(870, 330, 0.9, false);
    t += conchiglia(380, 955, 0.8) + conchiglia(640, 958, 0.75) + P(softStarD(510, 955, 44, 23, 5, 10)) + P(softStarD(840, 950, 40, 21, 5, -12)) + sasso(150, 985, 44, 24) + sasso(250, 962, 30, 18) + sasso(740, 985, 40, 22);
    return t;
  });

  dr('cavalluccio', 'Il cavalluccio marino', 2, () => {
    const k = pen(500, 445, 1.08);
    const torso = k.d('M-52 -120C-120 -60 -130 60 -90 150C-70 220 -40 262 -6 262C40 262 80 200 100 120C120 30 110 -60 50 -130Z');
    let t = A.waves(100, 16, 120, -10) + fondale(900);
    t += alga(70, 910, 420) + alga(150, 905, 300, true) + alga(230, 912, 180) + alga(930, 890, 430, true) + alga(850, 900, 310) + alga(770, 910, 190, true) + corallo(360, 925, 0.9, false) + corallo(660, 922, 0.9, true);
    t += band(k.d('M-6 250C-60 320 -50 400 20 410C84 416 100 350 62 332'), 46);
    t += inside(k.d('M96 -20C170 -50 210 20 190 90C160 130 120 120 98 100Z'), k.open('M90 14L230 -14M90 48L230 48M90 82L220 112'));
    t += inside(torso, k.open('M26 -140C52 -40 48 120 -4 280M-140 -50L38 -50M-140 6L42 6M-140 62L40 62M-140 118L30 118M-140 174L18 174M-140 226L4 226'));
    t += k.path('M-50 -300L-30 -352L-6 -312L18 -358L40 -310L66 -342L60 -290Z') + k.path('M-110 -216L-216 -236Q-240 -214 -216 -190L-106 -168Z');
    t += k.blob(-10, -210, 120, 105);
    t += eye(k.X(-30), k.Y(-224), 28 * k.s) + k.ellipse(-78, -170, 20, 12, 0, BL);
    t += bolle([[300, 250, 20], [340, 170, 14], [270, 150, 13], [700, 300, 20], [740, 220, 14], [680, 190, 13], [620, 420, 13], [330, 560, 14]]);
    t += pesciolino(310, 420, 0.9, true) + pesciolino(720, 520, 0.9, false) + pesciolino(680, 660, 0.85, false) + pesciolino(300, 700, 0.85, true);
    t += conchiglia(520, 962, 0.75) + P(softStarD(250, 968, 40, 21, 5, 10)) + sasso(760, 992, 40, 22);
    return t;
  });

  dr('rana', 'La ranocchia', 1, () => {
    const k = pen(500, 500, 1.25);
    let t = sunny(135, 130, 44, 8, 16) + cloud(820, 110, 56) + canna(70, 800, 300) + canna(915, 800, 280);
    t += P('M-10 700Q60 680 130 700T270 700T410 700T550 700T690 700T830 700T1010 700L1010 1010L-10 1010Z');
    t += E(500, 880, 410, 84) + O('M500 880L130 846');
    t += k.sym('M150 150C250 120 300 200 262 262C230 300 170 290 150 250Z') + k.sym('M190 262C230 262 290 270 300 292C290 310 230 310 180 300Z');
    t += k.blob(0, 110, 225, 170) + k.blob(0, 160, 128, 104);
    t += k.ellipse(-76, 236, 30, 60) + k.ellipse(76, 236, 30, 60) + k.ellipse(-80, 290, 42, 18) + k.ellipse(80, 290, 42, 18);
    t += k.circle(-102, -62, 76) + k.circle(102, -62, 76) + eye(k.X(-102), k.Y(-58), 36 * k.s) + eye(k.X(102), k.Y(-58), 36 * k.s);
    t += thin(k.open('M-120 62Q0 122 120 62'), 5) + k.dot(-16, 28, 5) + k.dot(16, 28, 5) + k.ellipse(-172, 66, 26, 16, 0, BL) + k.ellipse(172, 66, 26, 16, 0, BL);
    t += thin(O('M120 760Q160 744 200 760M760 750Q800 734 840 750M830 960Q870 944 910 960'), 4.5);
    return t;
  });

  dr('farfalla', 'La farfalla', 3, () => {
    const k = pen(500, 470, 0.95);
    let t = prato(880, 20, 10);
    for (const g of [k, k.m]) {
      t += inside(g.d('M10 -40C120 0 330 60 380 180C410 280 320 380 220 360C130 340 60 240 10 120Z'), g.open('M6 40L440 130M6 40L300 440M150 62C290 110 320 262 172 352'));
      t += g.circle(330, 170, 17) + g.circle(280, 310, 17) + g.circle(150, 300, 17) + g.circle(200, 150, 20) + g.circle(110, 110, 16) + g.circle(120, 210, 16);
      t += inside(g.d('M10 -70C150 -300 380 -400 450 -250C480 -150 400 -20 250 22C150 44 60 24 10 -10Z'), g.open('M6 -50L250 -440M6 -50L520 -300M6 -50L520 -40M118 -330C250 -300 340 -190 300 30'));
      t += g.circle(160, -340, 17) + g.circle(330, -316, 19) + g.circle(420, -170, 19) + g.circle(350, -30, 17) + g.circle(196, -196, 22) + g.circle(210, -70, 20);
      t += g.circle(118, -322, 16);
    }
    t += thin(k.symO('M14 -226C30 -280 64 -312 106 -318'), 4.5);
    t += inside(k.d(blobD(0, 110, 36, 150)), k.open('M-50 20L50 20M-50 70L50 70M-50 120L50 120M-50 170L50 170M-50 220L50 220')) + k.blob(0, -60, 46, 70) + k.circle(0, -166, 74);
    t += eye(k.X(-28), k.Y(-170), 20) + eye(k.X(28), k.Y(-170), 20) + thin(k.open('M-14 -136Q0 -124 14 -136'), 4.5);
    t += deco([['F', 70, 880, 34, 70], ['F', 190, 920, 32, 52], ['F', 320, 900, 34, 60], ['F', 680, 900, 34, 60], ['F', 810, 920, 32, 52], ['F', 930, 880, 34, 70], ['t', 500, 880, 1.1], ['e', 410, 985, 80], ['e', 590, 985, 80],
      ['c', 80, 90, 34, -12], ['c', 920, 90, 34, 12], ['w', 250, 60, 1.05, -15], ['w', 750, 60, 1.05, 15], ['p', 500, 50, 14], ['p', 60, 420, 14], ['p', 940, 420, 14], ['b', 70, 640, 30], ['b', 930, 640, 30]]);
    for (const [x, y, r] of [[90, 760, 30], [910, 760, -30]]) t += foglia(x, y, 46, 30, r);
    return t;
  });

  dr('ape', 'L’ape operosa', 2, () => {
    const k = pen(500, 440, 1.12);
    const hex = (x, y, r) => { let d = ''; for (let i = 0; i < 6; i++) { const [px, py] = A.pol(x, y, r, i * 60 - 90); d += (i ? 'L' : 'M') + n(px) + ' ' + n(py); } return P(d + 'Z'); };
    let t = prato(860, 20, 10);
    for (const [x, y] of [[43.3, 25], [129.9, 25], [216.5, 25], [0, 100], [86.6, 100], [173.2, 100], [43.3, 175]]) t += hex(x, y, 50) + hex(1000 - x, y, 50);
    t += k.sym('M110 -40C300 -230 420 -80 392 30C372 100 250 100 130 36Z') + thin(k.symO('M170 -30C280 -120 350 -50 340 10'), 4.5);
    t += k.path('M-22 296L0 352L22 296Z') + inside(k.d(blobD(0, 150, 170, 160)), k.open('M-200 96L200 96M-200 152L200 152M-200 208L200 208M-200 262L200 262'));
    t += k.ellipse(-150, 140, 26, 42, 30) + k.ellipse(150, 140, 26, 42, -30) + k.ellipse(-60, 308, 36, 18) + k.ellipse(60, 308, 36, 18);
    t += thin(k.symO('M50 -216C60 -276 96 -298 126 -300'), 4.5) + k.circle(-140, -300, 18) + k.circle(140, -300, 18);
    t += k.blob(0, -70, 180, 160);
    t += muso(k, { gap: 74, ey: -74, r: 30, bx: 132, by: -22, smile: [-12, 20] });
    t += P('M760 860C760 720 940 720 940 860Z') + O('M770 800L930 800M790 752L910 752') + P('M828 860L828 832A22 22 0 0 1 872 832L872 860Z');
    t += deco([['F', 110, 800, 40, 90], ['F', 230, 880, 34, 60], ['F', 640, 900, 32, 56], ['e', 400, 975, 86], ['e', 560, 985, 80], ['c', 70, 650, 32, -12], ['c', 930, 690, 30, 12], ['p', 60, 330, 14], ['p', 940, 330, 14]]);
    return t;
  }, 'Proverbi 16,24', 'Le parole gentili sono un favo di miele: dolcezza per l’anima.');

  dr('coccinella', 'La coccinella sulla foglia', 1, () => {
    const k = pen(500, 480, 1.22);
    let t = spin(-24, 500, 520, inside(almondD(500, 520, 520, 360), O('M500 -20L500 1060M500 300L160 130M500 300L840 130M500 560L140 400M500 560L860 400M500 820L220 690M500 820L780 690')));
    for (const g of [k, k.m]) t += band(g.d('M180 -20L262 -62'), 20) + band(g.d('M200 60L292 60'), 20) + band(g.d('M180 140L262 192'), 20);
    t += thin(k.symO('M36 -280C44 -310 58 -320 70 -322'), 4.5) + k.circle(-76, -326, 16) + k.circle(76, -326, 16);
    t += k.blob(0, -200, 124, 96) + k.circle(0, 30, 232) + k.open('M0 -202L0 262');
    for (const [x, y, r] of [[96, -70, 40], [150, 60, 36], [84, 164, 38]]) t += k.circle(x, y, r) + k.circle(-x, y, r);
    t += eye(k.X(-46), k.Y(-216), 24 * k.s) + eye(k.X(46), k.Y(-216), 24 * k.s) + thin(k.open('M-16 -178Q0 -164 16 -178'), 4.5);
    t += deco([['g', 120, 150, 30, -20], ['g', 880, 840, 30, 20], ['g', 150, 880, 26, 10], ['c', 880, 130, 36, 12]]);
    return t;
  });

  dr('lumaca', 'La lumachina', 1, () => {
    const k = pen(500, 520, 1.12);
    let t = cloud(190, 150, 80) + drop(120, 290, 26) + drop(190, 330, 26) + drop(262, 290, 24) + cloud(820, 120, 56) + prato(790, 30, 10);
    t += k.path('M-380 190C-390 110 -350 30 -310 -30C-300 -100 -220 -110 -200 -60C-190 0 -200 70 -150 120C0 160 250 150 380 190C400 230 380 250 340 250L-320 250C-360 250 -376 230 -380 190Z');
    t += band(k.d('M-290 -70L-320 -190'), 22) + band(k.d('M-220 -80L-200 -200'), 22);
    t += k.circle(-324, -214, 44) + k.circle(-196, -224, 44) + eye(k.X(-324), k.Y(-212), 25 * k.s) + eye(k.X(-196), k.Y(-222), 25 * k.s);
    let rad = '';
    for (const a of [-150, -100, -50, 0, 50, 100, 150]) { const [x, y] = A.pol(52, -14, 320, a - 90); rad += `M52 -14L${n(x)} ${n(y)}`; }
    t += inside(k.d(circD(70, -30, 215)), k.open(rad)) + k.circle(52, -14, 148) + k.circle(36, 2, 80);
    t += thin(k.open('M-300 4Q-272 22 -246 2'), 4.5) + k.ellipse(-222, 30, 20, 12, 0, BL);
    t += deco([['F', 110, 860, 34, 76], ['F', 900, 870, 34, 70], ['e', 320, 975, 86], ['e', 620, 985, 80]]);
    return t;
  });

  ADC.addDrawings('cute', L);
})();
