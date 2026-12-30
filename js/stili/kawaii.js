/* Arca dei Colori — stile Kawaii: piccole cose con il sorriso.
   Ogni pagina ha un personaggio grande (o una coppia) con la faccina classica: occhi tondi con il riflesso
   lasciato bianco, boccuccia curva e due guance ovali da colorare. Intorno pochi motivi grandi: cuori, stelle, nuvole. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI;
  const P = A.path, O = A.open, C = A.circle, E = A.ellipse, D = A.dot, R = A.rect;
  const SW = 6.5;

  /* ---------- Mattoncini ---------- */
  const rotAttr = (deg, x, y) => (deg ? `transform="rotate(${n(deg)} ${n(x)} ${n(y)})"` : '');
  const spin = (deg, x, y, body) => `<g transform="rotate(${n(deg)} ${n(x)} ${n(y)})">${body}</g>`;
  /* ingrandisce un personaggio tenendo fermo il punto (cx, cy), di solito dove appoggia */
  const big = (s, body, cx, cy) => `<g transform="translate(${n((cx == null ? 500 : cx) * (1 - s))} ${n((cy == null ? 800 : cy) * (1 - s))}) scale(${s})">${body}</g>`;
  const white = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" stroke="none"/>`;
  const black = (d) => P(d, 'fill="#111"');
  /* forma disegnata attorno a (0,0) su una griglia di 100, poi spostata, ingrandita e girata */
  const U = (d, x, y, s, rot, extra) => P(A.tf(d, x, y, s / 100, false), [rotAttr(rot, x, y), extra || ''].join(' ').trim());
  const HEART = 'M0 -35C-25 -100 -105 -90 -100 -25C-97 30 -35 62 0 100C35 62 97 30 100 -25C105 -90 25 -100 0 -35Z';
  const SPARK = 'M0 -100Q24 -24 100 0Q24 24 0 100Q-24 24 -100 0Q-24 -24 0 -100Z';
  const DROP = 'M0 -100C40 -40 70 5 70 40C70 78 38 100 0 100C-38 100 -70 78 -70 40C-70 5 -40 -40 0 -100Z';
  const CLOUD = 'M-100 40C-150 40 -160 -20 -112 -30C-120 -80 -50 -100 -30 -62C-5 -110 70 -100 78 -50C130 -62 160 0 120 40Z';
  const LOBED = 'M0 100C-50 110 -95 80 -80 40C-125 30 -125 -30 -75 -35C-95 -80 -40 -110 -20 -75C-15 -125 15 -125 20 -75C40 -110 95 -80 75 -35C125 -30 125 30 80 40C95 80 50 110 0 100Z';
  const TUFT = 'M-40 0Q-36 -34 -50 -62Q-18 -40 -10 -6Q-6 -52 6 -84Q14 -44 14 -6Q24 -38 50 -56Q36 -26 40 0Z';
  const heart = (x, y, s, rot) => U(HEART, x, y, s, rot);
  const spark = (x, y, s, rot) => U(SPARK, x, y, s, rot);
  const drop = (x, y, s, rot) => U(DROP, x, y, s, rot);
  const cloud = (x, y, s) => U(CLOUD, x, y, s);
  const tuft = (x, y, s) => U(TUFT, x, y, s);
  /* mandorla (foglia, seme, taglio del pane): l = mezza lunghezza, w = pancia */
  const almondD = (x, y, l, w) => `M${n(x)} ${n(y - l)}C${n(x + w)} ${n(y - l * 0.45)} ${n(x + w)} ${n(y + l * 0.45)} ${n(x)} ${n(y + l)}C${n(x - w)} ${n(y + l * 0.45)} ${n(x - w)} ${n(y - l * 0.45)} ${n(x)} ${n(y - l)}Z`;
  const almond = (x, y, l, w, rot, extra) => P(almondD(x, y, l, w), [rotAttr(rot, x, y), extra || ''].join(' ').trim());
  /* ovale morbido, un po' "a cuscino" */
  const blobD = (cx, cy, rx, ry, q) => {
    q = q || 0.6;
    const a = rx * q, b = ry * q;
    return `M${n(cx)} ${n(cy - ry)}C${n(cx + a)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy - b)} ${n(cx + rx)} ${n(cy)}C${n(cx + rx)} ${n(cy + b)} ${n(cx + a)} ${n(cy + ry)} ${n(cx)} ${n(cy + ry)}C${n(cx - a)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy + b)} ${n(cx - rx)} ${n(cy)}C${n(cx - rx)} ${n(cy - b)} ${n(cx - a)} ${n(cy - ry)} ${n(cx)} ${n(cy - ry)}Z`;
  };
  const blob = (cx, cy, rx, ry, q, extra) => P(blobD(cx, cy, rx, ry, q), extra);
  /* stella (o fiore) dalle punte tonde */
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
  /* sole con i raggi a bastoncino */
  function sunny(cx, cy, r, k, len) {
    let t = '';
    for (let i = 0; i < k; i++) { const a = (i * 360) / k - 90, p = A.pol(cx, cy, r + 34, a), q = A.pol(cx, cy, r + 34 + len, a); t += A.band(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`, 20, SW); }
    return t + C(cx, cy, r);
  }
  /* falce di luna: cerchio grande (cx, cy, R1) morso da un cerchio più piccolo spostato di (dx, dy) */
  function crescentD(cx, cy, R1, dx, dy, r2) {
    const d = Math.hypot(dx, dy), a = (R1 * R1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(R1 * R1 - a * a), ux = dx / d, uy = dy / d;
    const px = cx + a * ux, py = cy + a * uy;
    return `M${n(px + h * uy)} ${n(py - h * ux)}A${R1} ${R1} 0 1 0 ${n(px - h * uy)} ${n(py + h * ux)}A${r2} ${r2} 0 ${a > d ? 1 : 0} 1 ${n(px + h * uy)} ${n(py - h * ux)}Z`;
  }
  /* disegna una sagoma, poi delle linee solo al suo interno, poi ripassa il contorno */
  const inside = (d, body) => P(d) + A.clip(d, body) + O(d);
  const fiore = (x, y, r, k) => {
    let t = '';
    k = k || 5;
    for (let i = 0; i < k; i++) { const a = (i / k) * PI * 2 - PI / 2; t += C(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * (k > 5 ? 0.4 : 0.5)); }
    return t + C(x, y, r * 0.4);
  };
  const feet = (x1, x2, y, rx, ry) => E(x1, y, rx || 44, ry || 28) + E(x2, y, rx || 44, ry || 28);
  const nub = (x, y, rot, rx, ry) => E(x, y, rx || 26, ry || 42, rot);
  const ground = (y, bend) => P(`M-10 ${y}Q500 ${y - (bend == null ? 40 : bend)} 1010 ${y}L1010 1010L-10 1010Z`);
  const table = (y) => P(`M-10 ${y}L1010 ${y}L1010 1010L-10 1010Z`);
  const caps = (x, y, len, rot) => R(x - len / 2, y - 11, len, 22, 11, rotAttr(rot, x, y));
  const hex = (x, y, r) => { let d = ''; for (let i = 0; i < 6; i++) { const [px, py] = A.pol(x, y, r, i * 60 - 90); d += (i ? 'L' : 'M') + n(px) + ' ' + n(py); } return P(d + 'Z'); };
  const alga = (x, y, h, flip) => A.at(x, y, h / 100, flip).path('M-9 0C-20 -28 7 -44 -7 -68C-13 -82 -3 -94 -4 -100C11 -86 5 -72 9 -58C20 -34 -2 -22 9 0Z');
  /* fiocco: due anelli, due code e il nodo */
  function bow(x, y, s) {
    let t = '';
    for (const k of [A.at(x, y, s, false), A.at(x, y, s, true)]) t += k.path('M6 14L62 104L30 92L14 122L-8 20Z');
    for (const k of [A.at(x, y, s, false), A.at(x, y, s, true)]) t += k.path('M0 0C40 -62 132 -72 136 -8C138 44 50 42 0 0Z') + A.thin(k.open('M34 -8Q70 -24 104 -14'), 4);
    return t + C(x, y, 26 * s);
  }
  function bee(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = k.d(blobD(0, 0, 50, 36));
    return k.ellipse(-10, -42, 20, 30, -25) + k.ellipse(22, -44, 20, 30, 20) + k.path('M-46 -7L-72 0L-46 8Z') +
      inside(body, k.open('M-22 -50L-22 50M3 -50L3 50')) + k.circle(52, -4, 27) + k.dot(61, -8, 4.5) + A.thin(k.open('M56 -29Q60 -54 78 -56'), 4);
  }
  /* festone di bandierine appeso in alto */
  function bunting(y0, sag, count, w, h) {
    let t = A.thin(O(`M-10 ${y0}Q500 ${y0 + 2 * sag} 1010 ${y0}`), 5);
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count, x = -10 + 1020 * u, y = y0 + 4 * sag * u * (1 - u), sl = (4 * sag * (1 - 2 * u)) / 1020;
      t += P(`M${n(x - w / 2)} ${n(y - (sl * w) / 2)}L${n(x + w / 2)} ${n(y + (sl * w) / 2)}L${n(x)} ${n(y + h)}Z`);
    }
    return t;
  }
  /* pesciolino visto di fianco (muso a sinistra) */
  function pesce(x, y, s, flip, rot) {
    const k = A.at(x, y, s, flip), b = k.d('M-118 0C-70 -64 44 -62 112 -6C44 62 -70 64 -118 0Z');
    return spin(rot || 0, x, y, k.path('M96 -6L158 -54L140 -4L158 48Z') + inside(b, k.open('M-44 -80Q-20 0 -44 80')) +
      A.thin(k.open('M0 -22Q14 0 0 22M40 -16Q52 -2 40 12'), 4) + k.dot(-80, -8, 7.5) + k.open('M-106 14Q-92 24 -82 14'));
  }

  /* Faccina kawaii. (cx, cy) è il punto in mezzo agli occhi, s la grandezza.
     o.gap mezza distanza fra gli occhi · o.eyes 'chiusi' | 'sonno' | 'occhiolino' · o.mouth 'sorriso' | 'gatto' | 'aperta' | 'o' | 'none'
     o.blush false toglie le guance · o.bx, o.by, o.my spostano guance e bocca */
  function face(cx, cy, s, o) {
    o = o || {};
    const g = (o.gap == null ? 64 : o.gap) * s, r = (o.r || 24) * s;
    const bx = g + (o.bx == null ? 42 : o.bx) * s, by = cy + (o.by == null ? (o.bx != null && o.bx < 38 ? 46 : 34) : o.by) * s, my = cy + (o.my == null ? 20 : o.my) * s, m = 15 * s;
    let t = '';
    for (const side of [-1, 1]) {
      const x = cx + side * g;
      if (o.eyes === 'chiusi' || (o.eyes === 'occhiolino' && side > 0)) t += O(`M${n(x - r)} ${n(cy + r * 0.35)}Q${n(x)} ${n(cy - r * 1.05)} ${n(x + r)} ${n(cy + r * 0.35)}`);
      else if (o.eyes === 'sonno') t += O(`M${n(x - r)} ${n(cy - r * 0.3)}Q${n(x)} ${n(cy + r * 0.95)} ${n(x + r)} ${n(cy - r * 0.3)}`);
      else t += D(x, cy, r) + (r >= 15 ? white(x - r * 0.3, cy - r * 0.32, r * 0.42) : '');
      if (o.blush !== false) t += E(cx + side * bx, by, Math.max(15, 25 * s), Math.max(10, 14.5 * s), 0, 'stroke-width="4.2"');
    }
    const mo = o.mouth || 'sorriso';
    if (mo === 'sorriso') t += O(`M${n(cx - m)} ${n(my)}Q${n(cx)} ${n(my + m * 1.35)} ${n(cx + m)} ${n(my)}`);
    else if (mo === 'gatto') t += O(`M${n(cx - m * 1.5)} ${n(my)}Q${n(cx - m * 0.75)} ${n(my + m * 1.2)} ${n(cx)} ${n(my)}Q${n(cx + m * 0.75)} ${n(my + m * 1.2)} ${n(cx + m * 1.5)} ${n(my)}`);
    else if (mo === 'aperta') t += P(`M${n(cx - m * 1.5)} ${n(my)}Q${n(cx)} ${n(my - m * 0.3)} ${n(cx + m * 1.5)} ${n(my)}C${n(cx + m * 1.5)} ${n(my + m * 2.3)} ${n(cx - m * 1.5)} ${n(my + m * 2.3)} ${n(cx - m * 1.5)} ${n(my)}Z`);
    else if (mo === 'o') t += E(cx, my + m * 0.5, m * 0.6, m * 0.75, 0, 'fill="#111"');
    return t;
  }
  /* faccina piccola per i personaggi minori: due puntini e un sorriso */
  const mini = (cx, cy, s) => D(cx - 22 * s, cy, 8.5 * s) + D(cx + 22 * s, cy, 8.5 * s) + O(`M${n(cx - 9 * s)} ${n(cy + 10 * s)}Q${n(cx)} ${n(cy + 21 * s)} ${n(cx + 9 * s)} ${n(cy + 10 * s)}`);

  /* motivi sparsi: 'c' cuore · 's' stella · 'b' brillìo · 'p' pallino · 'n' nuvola · 'g' goccia · 'f' fiorellino · 'e' ciuffo d'erba */
  function deco(list) {
    let t = '';
    for (const [k, x, y, s, r] of list) {
      t += k === 'c' ? heart(x, y, s, r) : k === 's' ? star(x, y, s, r) : k === 'b' ? spark(x, y, s, r) : k === 'p' ? C(x, y, s)
        : k === 'n' ? cloud(x, y, s) : k === 'g' ? drop(x, y, s, r) : k === 'f' ? fiore(x, y, s, r) : k === 'e' ? tuft(x, y, s) : '';
    }
    return t;
  }

  const L = [];
  function dr(slug, title, level, fn, ref, text) {
    const d = { id: 'kawaii-' + slug, title, level, make() { return A.svg(fn(), { sw: SW }); } };
    if (ref) d.ref = ref;
    if (text) d.text = text;
    L.push(d);
  }

  /* ---------- Cose buone ---------- */
  dr('pagnotta', 'La pagnotta felice', 1, () => {
    let t = table(715), c = '';
    for (let x = 118; x < 1000; x += 127.5) t += O(`M${n(x)} 715L${n(x)} 1010`);
    for (const x of [395, 500, 605]) c += A.thin(O(`M${x} 262Q${x - 22} 232 ${x} 204T${x} 146`), 5);
    c += P('M190 640C170 440 320 300 500 300C680 300 830 440 810 640C805 720 760 770 690 770L310 770C240 770 195 720 190 640Z');
    c += almond(372, 404, 54, 30, 38) + almond(500, 378, 54, 30, 38) + almond(628, 404, 54, 30, 38);
    c += face(500, 575, 1.2);
    t += big(1.08, c, 500, 770);
    t += deco([['c', 95, 150, 44, -14], ['c', 905, 170, 40, 14], ['b', 245, 105, 38], ['b', 765, 100, 34], ['s', 78, 410, 34, 8], ['s', 924, 440, 32, -8], ['p', 85, 600, 14], ['p', 918, 610, 14]]);
    return t;
  }, 'Matteo 6,11', 'Dacci oggi il nostro pane quotidiano.');

  dr('uva', 'Il grappolo d’uva', 2, () => {
    let t = A.thin(O('M500 122C540 62 610 82 590 120C576 142 548 128 558 106'), 5);
    t += A.band('M500 150Q455 148 408 172', 12, SW) + A.band('M500 150Q545 148 592 172', 12, SW);
    t += spin(-72, 330, 172, U(LOBED, 330, 172, 92) + A.thin(O('M330 262L330 106M330 222L276 178M330 222L384 178'), 4));
    t += spin(72, 670, 172, U(LOBED, 670, 172, 92) + A.thin(O('M670 262L670 106M670 222L616 178M670 222L724 178'), 4));
    t += A.band('M500 262L500 108', 18, SW);
    let g = '';
    const rows = [[292, [300, 400, 500, 600, 700]], [378, [250, 350, 650, 750]], [464, [300, 700]], [550, [350, 650]], [636, [400, 500, 600]], [722, [450, 550]], [808, [500]]];
    for (const [y, xs] of rows) for (const x of xs) g += C(x, y, 56);
    g += C(500, 464, 160);
    for (const [y, xs] of rows) for (const x of xs) if (!(x === 500 && y === 636)) g += C(x + (x > 500 ? 20 : -20), y - 18, 12, 'stroke-width="4.2"');
    g += face(500, 458, 1);
    t += big(1.12, g, 500, 560);
    t += deco([['c', 108, 565, 44, -12], ['b', 185, 705, 38], ['s', 285, 855, 38, 8], ['s', 892, 565, 40, -8], ['c', 815, 708, 40, 12], ['b', 715, 855, 36], ['p', 105, 770, 15], ['p', 895, 790, 15], ['p', 80, 250, 14], ['p', 920, 260, 14], ['p', 160, 910, 14], ['p', 840, 920, 14]]);
    return t;
  }, 'Giovanni 15,5', 'Io sono la vite, voi i tralci.');

  dr('mela', 'La mela rossa', 1, () => {
    let t = ground(805), c = '';
    c += feet(425, 575, 806) + nub(216, 575, 25) + nub(784, 575, -25);
    c += almond(604, 258, 72, 48, 62) + A.thin(O('M548 288L660 228'), 4);
    c += A.band('M500 356Q496 292 524 236', 16, SW);
    c += P('M500 340C420 262 240 300 232 490C226 650 340 800 440 800C470 800 484 786 500 786C516 786 530 800 560 800C660 800 774 650 768 490C760 300 580 262 500 340Z');
    c += face(500, 555, 1.25);
    t += big(1.15, c, 500, 834);
    t += deco([['c', 105, 150, 46, -12], ['s', 885, 150, 40, 10], ['b', 290, 95, 36], ['p', 80, 420, 15], ['p', 925, 400, 15], ['b', 75, 640, 34], ['c', 925, 640, 38, 12], ['f', 110, 905, 46], ['f', 890, 915, 46]]);
    return t;
  });

  dr('pera', 'La pera dolce', 1, () => {
    let t = ground(818), c = '';
    c += feet(430, 570, 818) + nub(250, 655, 30) + nub(750, 655, -30);
    c += almond(588, 204, 64, 44, 62) + A.thin(O('M538 232L638 178'), 4);
    c += A.band('M500 266Q498 215 518 176', 16, SW);
    c += P('M500 245C436 245 408 300 400 372C390 455 300 505 278 625C258 745 368 812 500 812C632 812 742 745 722 625C700 505 610 455 600 372C592 300 564 245 500 245Z');
    c += face(500, 630, 1.15);
    t += big(1.1, c, 500, 846);
    t += deco([['s', 140, 150, 42, 10], ['c', 860, 170, 44, 14], ['b', 290, 250, 34], ['b', 735, 320, 34], ['c', 105, 420, 36, -14], ['p', 900, 420, 15], ['p', 90, 640, 14], ['s', 915, 650, 32, -10], ['e', 120, 870, 90], ['e', 880, 880, 90]]);
    return t;
  });

  dr('fico', 'Il fico maturo', 1, () => {
    let t = ground(815), c = '';
    c += A.band('M690 420Q640 452 590 432', 12, SW);
    c += spin(25, 740, 300, U(LOBED, 740, 300, 128) + A.thin(O('M740 420L740 215M740 380L668 318M740 380L812 318M740 330L690 262M740 330L790 262'), 4));
    c += feet(428, 572, 812);
    c += P('M480 296L486 234Q500 222 514 234L520 296Z');
    c += P('M500 272C478 272 472 302 462 332C430 425 248 475 248 632C248 752 370 806 500 806C630 806 752 752 752 632C752 475 570 425 538 332C528 302 522 272 500 272Z');
    c += face(500, 622, 1.2);
    t += big(1.08, c, 500, 840);
    t += drop(842, 790, 120) + drop(842, 808, 76);
    for (const [x, y] of [[824, 802], [860, 814], [842, 848], [818, 850], [866, 856], [842, 782]]) t += D(x, y, 5.5);
    t += deco([['c', 110, 170, 44, -12], ['b', 290, 110, 38], ['s', 90, 430, 36, 8], ['p', 255, 320, 14], ['p', 925, 500, 14], ['b', 110, 690, 32], ['e', 150, 880, 90]]);
    return t;
  }, 'Michea 4,4', 'Ognuno siederà tranquillo sotto il suo fico.');

  dr('melagrana', 'La melagrana', 2, () => {
    let t = ground(845), c = '';
    t += A.band('M690 150Q800 175 930 120', 14, SW) + almond(742, 112, 52, 32, -62) + almond(800, 212, 52, 32, 30) + almond(870, 96, 52, 32, -50);
    t += feet(350, 500, 772) + nub(148, 560, 25);
    t += U('M-48 0C-60 -47 -74 -72 -90 -102C-55 -87 -40 -72 -25 -57C-20 -87 -12 -112 0 -137C12 -112 20 -87 25 -57C40 -72 55 -87 90 -102C74 -72 60 -47 48 0Z', 430, 262, 115);
    t += blob(430, 505, 270, 258, 0.58);
    t += face(430, 520, 1.25);
    t += C(762, 748, 172) + C(762, 748, 146);
    for (let i = 0; i < 11; i++) { const a = (i * 360) / 11 + 10, [x, y] = A.pol(762, 748, 104, a); t += drop(x, y, 22, a - 90); }
    for (let i = 0; i < 5; i++) { const a = i * 72 + 30, [x, y] = A.pol(762, 748, 46, a); t += drop(x, y, 20, a - 90); }
    t += drop(110, 905, 28, -30) + drop(205, 940, 26, 20) + drop(300, 905, 28, 60) + drop(470, 945, 26, -20);
    t += deco([['b', 110, 135, 40], ['c', 245, 110, 36, -10], ['c', 868, 330, 44, 12], ['b', 742, 440, 34], ['p', 915, 480, 15], ['p', 610, 110, 14], ['s', 95, 330, 34, 8], ['b', 80, 740, 30]]);
    return t;
  }, 'Cantico 4,3', 'Bella dentro e fuori: ogni chicco è un piccolo tesoro.');

  dr('miele', 'Il vasetto di miele', 2, () => {
    const jar = 'M312 420C272 450 250 510 250 610C250 730 290 812 352 812L648 812C710 812 750 730 750 610C750 510 728 450 688 420Z';
    let t = table(805);
    for (const [x, y] of [[80, 72], [187.4, 72], [294.8, 72], [133.7, 165], [241.1, 165], [80, 258]]) t += hex(x, y, 62);
    t += A.band('M610 330L775 138', 20, SW);
    t += spin(40, 806, 102, inside(blobD(806, 102, 46, 62, 0.56), O('M740 71L872 71M740 102L872 102M740 133L872 133')));
    t += inside(jar, P('M240 400L760 400L760 470C760 520 715 520 712 478C708 450 672 452 670 482C668 545 618 545 616 482C612 452 574 452 572 478C570 505 536 505 534 478C530 450 492 450 490 484C488 560 436 560 434 484C430 452 394 452 392 478C390 512 350 512 348 478C344 455 300 460 296 492C290 520 240 510 240 470Z'));
    t += R(300, 356, 400, 72, 18) + R(280, 276, 440, 96, 26) + O('M280 328L720 328');
    t += face(500, 655, 1.2);
    t += bee(128, 470, 1.05, false) + bee(880, 430, 1.05, true);
    t += A.thin(O('M190 520Q230 580 200 640') + O('M820 480Q790 540 830 590'), 4);
    t += fiore(120, 905, 50) + fiore(885, 905, 50) + heart(890, 690, 34, 10) + heart(110, 720, 32, -10);
    t += deco([['p', 420, 150, 14], ['p', 560, 190, 14], ['b', 935, 250, 30]]);
    return t;
  }, 'Salmo 119,103', 'Le tue parole sono più dolci del miele.');

  dr('pesciolino', 'Il pesciolino', 1, () => {
    let t = A.waves(118, 20, 150, -10) + P('M-10 880Q250 825 500 868T1010 850L1010 1010L-10 1010Z'), c = '';
    t += alga(100, 895, 300) + alga(172, 890, 190, true) + alga(908, 875, 250, true);
    c += P('M262 520C180 420 100 400 92 462C88 500 120 520 140 520C120 520 88 540 92 578C100 640 180 620 262 520Z');
    c += P('M350 352C380 250 510 222 610 330Z') + P('M430 695C440 770 530 782 570 708Z');
    c += blob(500, 520, 262, 205, 0.6);
    c += A.thin(O('M398 400Q360 520 398 640'), 5);
    c += almond(330, 560, 44, 34, 70);
    c += face(585, 505, 1.05, { mouth: 'o' });
    t += big(1.12, c, 480, 640);
    t += C(858, 300, 28) + C(905, 215, 18) + C(850, 172, 14) + C(190, 300, 22) + C(240, 232, 15);
    t += P(softStarD(330, 940, 54, 28, 5, 12)) + C(650, 940, 26) + C(712, 958, 16);
    return t;
  });

  dr('biscotto', 'Il biscotto', 1, () => {
    let t = E(500, 842, 445, 84) + E(500, 838, 352, 54), c = '';
    c += nub(184, 545, 25) + nub(816, 545, -25);
    c += P(A.scallop(500, 500, 288, 288, 14, 0.56));
    for (const [x, y, rx, ry, rot] of [[342, 352, 34, 27, -20], [492, 292, 30, 24, 10], [640, 338, 33, 27, 25], [286, 470, 26, 30, 0], [716, 476, 27, 30, 0], [352, 676, 32, 26, 15], [500, 722, 34, 25, 0], [652, 672, 30, 27, -20]])
      c += blob(x, y, rx, ry, 0.72, rotAttr(rot, x, y));
    c += face(500, 505, 1.2);
    t += big(1.08, c, 500, 500);
    t += deco([['c', 110, 150, 44, -12], ['c', 892, 160, 40, 12], ['b', 85, 400, 34], ['b', 918, 410, 34], ['s', 500, 95, 38], ['p', 290, 95, 14], ['p', 710, 95, 14], ['p', 905, 660, 13], ['p', 95, 660, 13]]);
    return t;
  });

  dr('cupcake', 'Il cupcake', 2, () => {
    let t = bunting(52, 46, 9, 78, 88);
    t += table(860) + E(500, 860, 340, 52);
    t += P('M286 610L350 852L650 852L714 610Z');
    for (let i = 1; i < 8; i++) t += O(`M${n(286 + i * 53.5)} 610L${n(350 + i * 37.5)} 852`);
    t += P('M250 600C230 480 330 330 500 330C670 330 770 480 750 600C760 640 720 650 700 630C680 660 640 660 620 630C600 665 560 665 540 632C520 665 480 665 460 632C440 665 400 660 380 630C360 660 320 660 300 630C280 650 240 640 250 600Z');
    t += blob(500, 300, 160, 95, 0.62) + blob(500, 212, 92, 62, 0.62);
    t += A.thin(O('M500 150Q520 118 556 114'), 5) + C(500, 152, 44);
    for (const [x, y, r] of [[340, 440, -40], [660, 440, 40], [298, 548, 80], [702, 548, -80], [424, 424, 12], [576, 424, -12], [432, 296, 30], [566, 280, -25], [500, 340, 0]]) t += caps(x, y, 44, r);
    t += face(500, 505, 1.1);
    t += deco([['c', 120, 330, 42, -12], ['s', 880, 330, 40, 10], ['b', 150, 520, 36], ['b', 850, 520, 36], ['c', 880, 720, 36, 12], ['s', 120, 720, 36, -8], ['p', 215, 420, 14], ['p', 790, 430, 14], ['p', 110, 920, 15], ['p', 890, 920, 15], ['c', 240, 930, 28], ['c', 760, 930, 28]]);
    return t;
  });

  dr('tazza', 'La tazza di tè', 1, () => {
    let t = table(805), c = '';
    c += E(500, 805, 335, 54);
    c += A.band('M705 500C850 470 860 660 690 668', 36, SW);
    c += P('M268 430C262 610 320 750 420 772L580 772C680 750 738 610 732 430Z');
    c += E(500, 430, 232, 46);
    c += A.thin(O('M400 330Q378 296 400 262T400 196') + O('M600 330Q622 296 600 262T600 196'), 5);
    c += heart(500, 250, 50);
    c += A.thin(O('M300 446Q210 470 196 548'), 4) + P('M164 548L228 548L236 640L156 640Z') + D(196, 596, 8);
    c += face(500, 592, 1.15);
    t += big(1.1, c, 500, 805);
    t += deco([['c', 110, 170, 42, -12], ['s', 885, 175, 40, 10], ['b', 800, 330, 34], ['b', 230, 300, 30], ['p', 85, 400, 14], ['p', 925, 720, 14], ['c', 885, 915, 36, 10], ['s', 115, 915, 36, -8]]);
    return t;
  });

  dr('latte', 'La bottiglia di latte', 1, () => {
    const body = 'M380 330L380 276L620 276L620 330C700 390 730 440 730 520L730 790C730 822 710 842 680 842L320 842C290 842 270 822 270 790L270 520C270 440 300 390 380 330Z';
    let t = table(830), c = '';
    c += inside(body, O('M240 420Q370 392 500 420T760 420'));
    c += R(366, 205, 268, 76, 20) + O('M366 243L634 243');
    c += R(352, 690, 296, 112, 24) + heart(500, 746, 30);
    c += face(500, 560, 1.15);
    t += big(1.08, c, 500, 842);
    t += deco([['c', 120, 190, 44, -12], ['s', 880, 180, 42, 10], ['b', 140, 440, 38], ['b', 860, 430, 38], ['g', 875, 660, 34], ['g', 125, 690, 30], ['p', 250, 95, 14], ['p', 750, 95, 14], ['c', 885, 925, 32, 8], ['s', 115, 925, 32]]);
    return t;
  });

  dr('gelato', 'Il gelato', 2, () => {
    let t = P('M322 520L500 915L678 520Z');
    for (let i = 1; i < 5; i++) {
      const x = 322 + i * 71.2;
      t += O(`M${n(x)} 520L${n(x - (178 * i) / 5)} ${n(520 + (395 * i) / 5)}`) + O(`M${n(x)} 520L${n(x + (178 * (5 - i)) / 5)} ${n(520 + (395 * (5 - i)) / 5)}`);
    }
    t += P('M262 520C240 400 350 290 500 290C650 290 760 400 738 520C748 560 708 572 690 548C672 580 630 580 612 548C594 584 552 584 534 550C516 584 476 584 458 550C440 580 398 580 380 548C362 572 318 572 300 548C282 566 250 556 262 520Z');
    t += spin(39, 672, 172, R(646, 62, 52, 230, 14) + O('M646 120L698 120M646 175L698 175M646 230L698 230'));
    t += blob(500, 245, 165, 130, 0.6);
    t += A.thin(O('M500 62Q520 34 556 32'), 5) + C(500, 102, 44);
    for (const [x, y, r] of [[410, 212, -30], [468, 290, 20], [560, 200, 35], [596, 300, -40], [404, 300, 60]]) t += caps(x, y, 44, r);
    t += face(500, 440, 1.05);
    t += deco([['c', 130, 160, 46, -12], ['s', 135, 350, 40, 8], ['p', 240, 250, 15], ['b', 150, 540, 38], ['c', 150, 720, 40, 10], ['p', 250, 640, 15], ['s', 210, 870, 36, -10], ['p', 100, 880, 15],
      ['s', 880, 190, 42, -8], ['c', 865, 380, 42, 12], ['p', 770, 300, 15], ['b', 850, 560, 38], ['s', 850, 730, 40, 10], ['p', 750, 650, 15], ['c', 790, 880, 36, -10], ['p', 900, 890, 15]]);
    return t;
  });

  dr('ciambella', 'La ciambella', 2, () => {
    let t = '';
    for (const [x, y] of [[0, 0], [1000, 0], [1000, 1000], [0, 1000]]) t += C(x, y, 172) + C(x, y, 116) + C(x, y, 60);
    for (const a of [45, 135, 225, 315]) { const [x, y] = A.pol(500, 500, 492, a); t += C(x, y, 18); }
    t += C(500, 500, 442) + C(500, 500, 380);
    for (let i = 0; i < 8; i++) { const [x, y] = A.pol(500, 500, 411, i * 45 + 22.5); t += C(x, y, 14); }
    t += C(500, 500, 335) + P(A.scallop(500, 500, 250, 250, 12, 0.6)) + C(500, 472, 76);
    for (const [a, r, rot] of [[160, 208, 40], [190, 208, -30], [220, 208, 70], [250, 208, 10], [280, 208, -50], [310, 208, 30], [340, 208, -20], [10, 208, 60], [205, 136, 20], [245, 138, -40], [295, 138, 50], [335, 136, -10], [38, 218, -60], [142, 218, 60]]) {
      const [x, y] = A.pol(500, 500, r, a);
      t += caps(x, y, 46, rot);
    }
    t += face(500, 628, 1.05);
    return t;
  });

  dr('fragola', 'La fragola', 1, () => {
    let t = ground(830), c = '';
    c += feet(440, 560, 826, 40, 26) + nub(236, 520, 28) + nub(764, 520, -28);
    c += P('M500 300C600 250 780 300 760 470C745 620 600 790 500 822C400 790 255 620 240 470C220 300 400 250 500 300Z');
    for (const [x, y] of [[330, 410], [670, 410], [300, 610], [700, 610], [400, 690], [500, 660], [600, 690], [500, 760]]) c += almond(x, y, 15, 13);
    c += P('M484 250L488 190Q500 180 512 190L516 250Z');
    for (const a of [-105, 105, -55, 55, 0]) c += almond(500 + Math.sin((a * PI) / 180) * 66, 316 - Math.cos((a * PI) / 180) * 66 + (a ? 0 : 6), 74, 40, a);
    c += C(500, 300, 22);
    c += face(500, 520, 1.2);
    t += big(1.12, c, 500, 852);
    t += deco([['c', 105, 160, 44, -12], ['c', 895, 150, 40, 12], ['b', 80, 400, 34], ['b', 922, 390, 34], ['s', 95, 660, 34, 8], ['s', 908, 670, 34, -8], ['p', 270, 80, 14], ['p', 730, 80, 14], ['e', 120, 880, 90], ['e', 880, 890, 90]]);
    return t;
  });

  dr('limone', 'Il limone', 1, () => {
    let t = ground(800), c = '';
    c += almond(566, 258, 64, 46, 68) + A.thin(O('M512 280L620 236'), 4);
    c += P('M484 314L489 262Q500 252 511 262L516 314Z');
    c += nub(204, 560, 25) + nub(796, 560, -25) + feet(430, 570, 780);
    c += P('M212 535C196 524 196 500 220 492C250 380 360 300 500 300C640 300 750 380 780 492C804 500 804 524 788 535C760 690 650 775 500 775C350 775 240 690 212 535Z');
    c += face(500, 540, 1.2);
    t += big(1.08, c, 500, 808);
    t += C(820, 842, 120) + C(820, 842, 90);
    for (let i = 0; i < 8; i++) { const [x, y] = A.pol(820, 842, 90, i * 45 + 22.5); t += O(`M820 842L${n(x)} ${n(y)}`); }
    t += deco([['c', 115, 170, 44, -12], ['s', 880, 190, 40, 10], ['b', 290, 120, 36], ['b', 925, 420, 30], ['p', 80, 400, 14], ['g', 110, 760, 32], ['g', 200, 870, 26], ['p', 730, 110, 14]]);
    return t;
  });

  dr('anguria', 'La fetta d’anguria', 1, () => {
    let t = ground(835), c = '';
    c += feet(432, 568, 818, 40, 28);
    c += P('M500 235L822 735Q500 875 178 735Z') + P('M500 235L800 690Q500 810 200 690Z');
    for (const [x, y] of [[500, 340], [442, 430], [558, 430], [385, 520], [615, 520], [300, 655], [700, 655]]) c += black(A.tf(DROP, x, y, 0.15));
    c += face(500, 615, 1.05);
    t += big(1.1, c, 500, 846);
    t += deco([['c', 130, 200, 46, -12], ['c', 870, 200, 46, 12], ['b', 250, 360, 36], ['b', 750, 360, 36], ['s', 100, 520, 36, 8], ['s', 900, 520, 36, -8], ['p', 300, 110, 15], ['p', 700, 110, 15], ['p', 500, 80, 15], ['e', 110, 890, 90], ['e', 890, 900, 90]]);
    return t;
  });

  dr('ciliegie', 'Le ciliegie gemelle', 1, () => {
    let t = ground(830), c = '';
    c += A.band('M350 480C360 370 430 280 520 222', 12, SW) + A.band('M650 500C640 390 590 290 520 222', 12, SW);
    c += almond(612, 186, 78, 50, 74) + A.thin(O('M548 206L672 168'), 4) + C(520, 222, 18);
    c += blob(345, 640, 172, 166, 0.58) + blob(662, 652, 172, 166, 0.58);
    c += face(338, 650, 0.95) + face(668, 662, 0.95, { eyes: 'occhiolino' });
    t += big(1.1, c, 500, 820);
    t += deco([['c', 130, 190, 46, -12], ['c', 880, 330, 40, 12], ['b', 290, 290, 36], ['s', 850, 130, 40, 10], ['p', 90, 400, 15], ['b', 500, 400, 30], ['c', 500, 925, 34], ['p', 170, 920, 14], ['p', 830, 920, 14]]);
    return t;
  });

  dr('uovo', 'L’ovetto', 1, () => {
    let t = A.rays(500, 450, 12, 15), c = '';
    t += table(850);
    c += P('M500 215C385 215 292 385 292 535C292 680 385 765 500 765C615 765 708 680 708 535C708 385 615 215 500 215Z');
    c += face(500, 455, 1.1);
    c += P('M284 600L716 600C716 726 632 790 548 798L548 830L612 852L612 884L388 884L388 852L452 830L452 798C368 790 284 726 284 600Z');
    c += heart(410, 672, 24) + heart(500, 700, 24) + heart(590, 672, 24);
    t += big(1.1, c, 500, 884);
    return t;
  });

  dr('formaggio', 'Il formaggio', 1, () => {
    let t = bunting(60, 40, 7, 92, 96), c = '';
    t += E(500, 815, 462, 80);
    c += P('M170 560L640 368L830 540Z') + P('M170 560L830 540L830 770L170 790Z');
    c += C(262, 655, 36) + C(738, 610, 30) + C(716, 716, 22) + E(520, 478, 42, 20) + E(668, 506, 28, 14);
    c += face(500, 668, 1.05);
    t += big(1.12, c, 500, 790);
    t += deco([['c', 150, 330, 44, -12], ['c', 880, 330, 40, 12], ['s', 330, 300, 36, 8], ['b', 120, 520, 34], ['p', 480, 260, 14], ['s', 120, 930, 30], ['c', 880, 930, 30]]);
    return t;
  });

  dr('pani-e-pesci', 'Cinque pani e due pesci', 2, () => {
    const cesto = 'M225 520L775 520C765 660 705 752 625 762L375 762C295 752 235 660 225 520Z';
    let t = table(792);
    let g = '';
    g += A.band('M214 505C214 110 786 110 786 505', 30, SW);
    for (const [x, y] of [[345, 400], [655, 400], [500, 372]]) g += blob(x, y, 92, 90, 0.6);
    g += mini(330, 372, 1) + mini(670, 372, 1) + mini(500, 338, 1);
    for (const [x, y] of [[412, 452], [588, 452]]) g += blob(x, y, 96, 90, 0.6) + mini(x, y - 30, 1);
    let w = 'M150 580L850 580M150 640L850 640M150 700L850 700';
    for (const x of [300, 400, 500, 600, 700]) w += `M${x} 520L${x} 580M${x} 640L${x} 700`;
    for (const x of [350, 450, 550, 650]) w += `M${x} 580L${x} 640`;
    for (const x of [450, 550]) w += `M${x} 700L${x} 770`;
    g += inside(cesto, O(w));
    g += R(200, 484, 600, 62, 31);
    t += big(1.18, g, 500, 500);
    t += pesce(262, 915, 1.1, false, -6) + pesce(738, 915, 1.1, true, 6) + C(500, 925, 15);
    t += deco([['c', 100, 130, 44, -12], ['c', 900, 130, 44, 12], ['b', 80, 370, 34], ['b', 920, 370, 34], ['s', 75, 620, 32, 8], ['s', 925, 620, 32, -8], ['p', 300, 90, 14], ['p', 700, 90, 14], ['p', 500, 80, 14]]);
    return t;
  }, 'Giovanni 6,9', 'Cinque pani e due pesci: nelle mani di Gesù bastano per tutti.');

  dr('torta', 'La torta della festa', 2, () => {
    let t = bunting(48, 40, 9, 78, 84);
    t += table(880) + P('M430 870L570 870L610 950L390 950Z') + E(500, 862, 400, 44);
    t += R(230, 560, 540, 300, 30);
    t += P('M230 590Q230 560 260 560L740 560Q770 560 770 590L770 640C770 672 738 672 734 644C730 620 700 620 696 648C692 700 646 700 642 648C638 620 604 620 600 646C598 672 566 672 562 646C558 620 524 620 520 650C516 690 474 690 470 650C466 620 432 620 428 646C424 676 388 676 384 646C380 620 346 620 342 648C338 700 292 700 288 648C284 624 256 624 254 646C250 668 230 660 230 640Z');
    for (let i = 0; i < 9; i++) t += C(272 + i * 57, 838, 21);
    t += C(272, 540, 28) + C(728, 540, 28);
    t += R(320, 350, 360, 220, 28);
    t += P('M320 380Q320 350 350 350L650 350Q680 350 680 380L680 420C680 450 650 450 646 424C642 402 614 402 610 428C606 474 564 474 560 428C556 402 526 402 522 426C518 450 486 450 482 426C478 402 446 402 442 428C438 474 396 474 392 428C388 402 358 402 354 424C350 450 320 450 320 420Z');
    t += heart(400, 520, 26) + heart(500, 528, 26) + heart(600, 520, 26);
    for (const x of [400, 500, 600]) t += R(x - 15, 262, 30, 96, 8) + U(DROP, x, 214, 30) + A.thin(O(`M${x} 262L${x} 246`), 4);
    t += face(500, 750, 1.1);
    t += deco([['c', 120, 330, 42, -12], ['s', 880, 330, 42, 10], ['b', 190, 480, 34], ['b', 810, 480, 34], ['p', 110, 620, 15], ['p', 890, 620, 15], ['s', 110, 780, 34, 8], ['c', 890, 780, 36, 12], ['p', 250, 250, 14], ['p', 750, 250, 14]]);
    return t;
  }, null, 'Ogni compleanno è un dono: grazie, Signore, per la vita!');

  /* ---------- Cielo ---------- */
  dr('sole', 'Il sole che ride', 2, () => {
    let t = C(500, 455, 398);
    for (let i = 0; i < 12; i++) {
      const p = (r, da) => A.pol(500, 455, r, i * 30 + da).map(n).join(' ');
      t += P(`M${p(168, -12)}Q${p(270, -9)} ${p(338, 0)}Q${p(270, 9)} ${p(168, 12)}Z`);
    }
    for (let i = 0; i < 12; i++) { const [x, y] = A.pol(500, 455, 264, i * 30 + 15); t += C(x, y, 20); }
    t += C(500, 455, 186) + face(500, 450, 1.25, { mouth: 'aperta' });
    t += cloud(122, 735, 82) + cloud(880, 735, 82);
    t += ground(905, 50) + fiore(250, 942, 36) + fiore(500, 936, 36) + fiore(750, 942, 36);
    t += deco([['c', 85, 100, 40, -12], ['c', 915, 100, 40, 12], ['b', 70, 300, 30], ['b', 930, 300, 30]]);
    return t;
  }, 'Salmo 113,3', 'Dal sorgere del sole al suo tramonto sia lodato il nome del Signore.');

  dr('nuvola', 'La nuvola con la pioggia', 1, () => {
    let t = ground(885, 50);
    for (const x of [215, 785]) t += almond(x - 40, 790, 46, 28, -52) + almond(x + 40, 790, 46, 28, 52) + A.band(`M${x} 880L${x} 812`, 14, SW);
    t += P('M262 520C170 520 128 440 180 378C168 298 260 248 332 290C362 198 500 170 562 250C622 200 742 232 740 322C832 322 872 422 812 482C800 512 772 520 740 520Z');
    t += face(500, 395, 1.25);
    for (const [x, y] of [[300, 630], [500, 640], [700, 630], [400, 760], [600, 760]]) t += drop(x, y, 44);
    t += deco([['b', 110, 150, 42], ['b', 890, 150, 42], ['c', 500, 110, 36], ['p', 300, 120, 14], ['p', 700, 120, 14], ['p', 100, 560, 14], ['p', 900, 560, 14]]);
    return t;
  }, 'Isaia 55,10', 'La pioggia scende dal cielo e fa germogliare la terra.');

  dr('stella', 'La stellina', 1, () => {
    let t = cloud(170, 885, 100) + cloud(835, 900, 95);
    t += nub(160, 470, 62, 26, 44) + nub(840, 470, -62, 26, 44);
    t += P(softStarD(500, 500, 462, 240, 5)) + face(500, 520, 1.3);
    t += P(crescentD(858, 150, 78, 34, -14, 62));
    t += deco([['s', 130, 150, 44, 10], ['s', 300, 90, 28, -8], ['b', 700, 110, 32], ['p', 90, 330, 14], ['p', 915, 340, 14], ['s', 90, 700, 30, 12], ['s', 915, 700, 32, -10], ['p', 500, 945, 14]]);
    return t;
  }, 'Genesi 15,5', 'Guarda il cielo e conta le stelle, se riesci a contarle.');

  dr('luna', 'La luna che dorme', 1, () => {
    let t = cloud(430, 880, 150);
    t += P(crescentD(470, 480, 315, 178, -76, 188));
    t += P('M196 318C215 130 450 40 600 100C690 138 742 204 748 262C700 204 640 182 590 232Q420 178 196 318Z');
    t += A.band('M196 318Q420 178 590 232', 34, SW) + C(752, 284, 36);
    t += face(345, 545, 1.05, { eyes: 'sonno' });
    t += deco([['s', 870, 120, 44, 10], ['s', 110, 130, 36, -8], ['b', 905, 420, 36], ['s', 880, 680, 38, -12], ['p', 720, 420, 14], ['b', 620, 560, 30], ['p', 95, 760, 14], ['s', 120, 900, 30, 8], ['p', 790, 880, 15]]);
    return t;
  }, 'Salmo 4,9', 'In pace mi corico e subito mi addormento.');

  dr('arcobaleno', 'Nuvoletta e arcobaleno', 2, () => {
    let t = '';
    for (const a of [105, 127.5, 150, 172.5]) { const p = (r, da) => A.pol(1000, 0, r, a + da).map(n).join(' '); t += P(`M${p(168, -7)}L${p(258, 0)}L${p(168, 7)}Z`); }
    t += C(1000, 0, 152);
    for (const r of [380, 328, 276, 224, 172, 120]) t += P(`M${500 - r} 650A${r} ${r} 0 0 1 ${500 + r} 650Z`);
    t += heart(500, 598, 34);
    t += ground(705, 30);
    t += cloud(205, 665, 105) + cloud(795, 665, 105);
    t += face(200, 655, 0.8) + face(800, 655, 0.8, { eyes: 'occhiolino' });
    t += fiore(500, 850, 52) + fiore(240, 905, 46) + fiore(760, 905, 46) + tuft(110, 850, 90) + tuft(890, 850, 90);
    t += A.thin(O('M600 130Q622 108 644 130Q666 108 688 130M330 210Q348 192 366 210Q384 192 402 210'), 5);
    t += deco([['c', 120, 130, 44, -12], ['b', 290, 105, 34], ['s', 130, 330, 36, 8], ['p', 505, 150, 14], ['p', 760, 250, 14], ['b', 905, 470, 30], ['p', 370, 930, 14], ['p', 630, 930, 14]]);
    return t;
  }, 'Genesi 9,13', 'Pongo il mio arco sulle nubi: è il segno della mia alleanza.');

  dr('fiocco-di-neve', 'Il fiocco di neve', 2, () => {
    let arm = A.band('M500 305L428 245', 26, SW) + A.band('M500 305L572 245', 26, SW) + A.band('M500 222L448 178', 22, SW) + A.band('M500 222L552 178', 22, SW);
    arm += R(480, 128, 40, 262, 20) + P('M500 74L534 122L500 170L466 122Z');
    let t = '';
    for (let i = 0; i < 6; i++) t += spin(i * 60, 500, 500, arm);
    for (let i = 0; i < 6; i++) { const [x, y] = A.pol(500, 500, 262, i * 60 - 60); t += C(x, y, 19); }
    t += C(500, 500, 128) + face(500, 494, 0.95, { gap: 46, bx: 30 });
    t += deco([['b', 105, 105, 42], ['b', 895, 105, 42], ['b', 105, 895, 42], ['b', 895, 895, 42], ['s', 72, 500, 30], ['s', 928, 500, 30], ['p', 300, 62, 14], ['p', 700, 62, 14], ['p', 300, 938, 14], ['p', 700, 938, 14]]);
    return t;
  }, 'Salmo 147,16', 'Fa scendere la neve come lana.');

  dr('goccia', 'La gocciolina', 1, () => {
    let t = E(500, 872, 410, 62) + E(500, 874, 270, 32), c = '';
    c += nub(232, 640, 25) + nub(768, 640, -25) + feet(430, 570, 834);
    c += P('M500 150C560 260 760 420 760 590C760 740 640 830 500 830C360 830 240 740 240 590C240 420 440 260 500 150Z');
    c += almond(385, 400, 55, 22, 32);
    c += face(500, 600, 1.25);
    t += big(1.05, c, 500, 862);
    t += deco([['g', 130, 300, 46], ['g', 225, 150, 32], ['g', 868, 290, 46], ['g', 780, 150, 32], ['g', 890, 580, 30], ['g', 110, 590, 30], ['b', 120, 460, 30], ['b', 885, 440, 30]]);
    return t;
  }, 'Giovanni 4,14', 'L’acqua che io darò diventerà una sorgente che zampilla.');

  /* ---------- Oggetti ---------- */
  dr('candela', 'La candela', 1, () => {
    let t = A.rays(500, 222, 14, 13);
    t += C(500, 222, 158) + table(885);
    t += U(DROP, 500, 215, 100) + U(DROP, 500, 238, 50);
    t += E(792, 846, 62, 42) + E(798, 846, 28, 15);
    t += O('M500 322L500 372');
    t += R(340, 372, 320, 440, 36);
    t += P('M340 408Q340 372 376 372L624 372Q660 372 660 408L660 450C660 482 630 482 628 452C626 428 600 428 598 452L598 500C598 532 566 532 564 500L564 440C562 420 536 420 534 440L534 468C534 494 506 494 504 468L504 446C502 426 474 426 472 446L472 520C472 550 440 550 438 520L438 450C436 428 408 428 406 450L406 474C406 500 376 500 374 474L374 440C372 425 340 430 340 408Z');
    t += face(500, 652, 1.1);
    t += P('M240 800L760 800C760 856 708 890 640 890L360 890C292 890 240 856 240 800Z');
    return t;
  }, 'Matteo 5,14', 'Voi siete la luce del mondo.');

  dr('campanella', 'La campanella', 1, () => {
    const bell = 'M500 250C380 250 330 360 320 500C312 600 280 660 230 700C230 730 260 740 300 740L700 740C740 740 770 730 770 700C720 660 688 600 680 500C670 360 620 250 500 250Z';
    let t = '', c = C(500, 778, 44);
    c += inside(bell, O('M200 668Q500 712 800 668'));
    c += bow(500, 236, 1.1);
    c += face(500, 510, 1.1);
    t += big(1.1, c, 500, 822);
    t += A.thin(O('M158 380Q118 480 158 580M100 340Q40 480 100 620M842 380Q882 480 842 580M900 340Q960 480 900 620'), 5);
    t += deco([['s', 150, 150, 42, 10], ['s', 850, 150, 42, -10], ['c', 130, 800, 40, -12], ['c', 870, 800, 40, 12], ['b', 290, 890, 34], ['b', 710, 890, 34], ['p', 500, 935, 15], ['p', 300, 90, 14], ['p', 700, 90, 14]]);
    return t;
  }, 'Salmo 100,1', 'Acclamate al Signore, voi tutti della terra!');

  dr('bibbia', 'La Bibbia', 2, () => {
    let t = A.rays(515, 510, 16, 11) + C(515, 510, 452, 'fill="none"'), c = '';
    c += P('M610 800L610 915L640 888L670 915L670 800Z');
    c += nub(240, 610, 25) + nub(792, 630, -25);
    c += R(300, 235, 480, 610, 22) + A.thin(O('M742 842L742 812M756 842L756 240'), 4);
    c += R(250, 200, 480, 610, 28) + O('M312 203L312 807') + R(340, 228, 362, 554, 18);
    for (const [x, y] of [[340, 228], [702, 228], [702, 782], [340, 782]]) c += A.clip('M340 228L702 228L702 782L340 782Z', C(x, y, 46));
    c += O('M358 228L684 228M358 782L684 782M340 246L340 764M702 246L702 764');
    c += A.cross(521, 266, 110, 170, 110, 32);
    c += face(521, 590, 1.15);
    t += big(1.04, c, 515, 520);
    t += deco([['c', 100, 110, 38, -12], ['c', 905, 110, 38, 12], ['b', 85, 500, 32], ['b', 935, 500, 30], ['s', 100, 900, 34, 8], ['s', 905, 900, 34, -8]]);
    return t;
  }, 'Salmo 119,105', 'La tua parola è luce sul mio cammino.');

  dr('lampada', 'La lampada', 1, () => {
    let t = A.rays(887, 391, 14, 6) + C(887, 391, 138) + table(770), c = '';
    c += U(DROP, 858, 420, 78) + U(DROP, 858, 440, 40);
    c += A.band('M252 566C140 566 132 446 248 480', 30, SW);
    c += P('M360 716L326 778L614 778L580 716Z');
    c += P('M225 610C215 520 330 462 480 462C600 462 690 490 745 525C790 500 845 505 872 535C850 575 800 596 752 606C715 690 610 728 470 728C330 728 235 690 225 610Z');
    c += E(470, 496, 72, 22);
    c += face(480, 606, 1);
    t += big(1.08, c, 500, 778);
    t += deco([['s', 150, 180, 44, 10], ['c', 330, 250, 40, -10], ['b', 560, 180, 38], ['p', 430, 120, 14], ['p', 200, 330, 14], ['s', 150, 900, 34, -8], ['c', 500, 890, 34], ['b', 850, 890, 34]]);
    return t;
  }, 'Salmo 119,105', 'Lampada per i miei passi è la tua parola.');

  dr('cuore', 'Il cuore con la croce', 1, () => {
    let t = A.rays(500, 520, 16, 11);
    t += A.cross(500, 56, 204, 440, 204, 58);
    t += nub(172, 560, 25) + nub(828, 560, -25);
    t += heart(500, 570, 335);
    t += face(500, 600, 1.3);
    t += deco([['c', 120, 150, 42, -14], ['c', 880, 150, 42, 14], ['c', 110, 880, 38, -10], ['c', 890, 880, 38, 10]]);
    return t;
  }, '1 Giovanni 4,19', 'Noi amiamo perché Dio ci ha amati per primo.');

  dr('chiave', 'La chiave', 1, () => {
    let c = P('M538 720L650 720L650 770L610 770L610 800L650 800L650 850L538 850Z');
    c += R(462, 470, 76, 400, 22) + R(434, 548, 132, 62, 20);
    c += heart(500, 300, 218) + face(500, 290, 1.05);
    let t = spin(-22, 500, 500, c);
    t += A.band('M150 705C150 610 270 610 270 705', 24, SW) + R(105, 700, 210, 170, 28) + C(210, 765, 22) + P('M198 778L222 778L230 832L190 832Z');
    t += deco([['s', 140, 160, 44, 10], ['b', 120, 420, 36], ['c', 850, 180, 42, 12], ['b', 680, 110, 34], ['s', 880, 480, 36, -10], ['p', 760, 330, 14], ['c', 560, 920, 34, -8], ['p', 420, 870, 14], ['s', 905, 880, 32, 8]]);
    return t;
  }, 'Matteo 16,19', 'A te darò le chiavi del regno dei cieli.');

  dr('corona', 'La corona', 2, () => {
    let t = A.rays(500, 440, 16, 0) + C(500, 440, 402);
    for (const a of [157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5, 0, 22.5]) { const [x, y] = A.pol(500, 440, 402, a); t += C(x, y, 17); }
    t += U(DROP, 112, 905, 36) + U(DROP, 888, 905, 36);
    t += P('M150 760C150 720 250 700 500 700C750 700 850 720 850 760C882 800 882 840 850 872C750 902 250 902 150 872C118 840 118 800 150 760Z');
    t += P('M250 620L205 350L285 450L350 285L425 420L500 240L575 420L650 285L715 450L795 350L750 620Z');
    for (const [x, y] of [[205, 336], [350, 270], [500, 224], [650, 270], [795, 336]]) t += C(x, y, 27);
    t += face(500, 520, 0.95);
    t += R(238, 588, 524, 112, 26);
    t += P('M500 606L534 644L500 682L466 644Z') + C(384, 644, 25) + C(616, 644, 25) + P('M290 614L316 644L290 674L264 644Z') + P('M710 614L736 644L710 674L684 644Z');
    t += deco([['b', 200, 440, 30], ['b', 800, 440, 30], ['b', 330, 150, 28], ['b', 670, 150, 28], ['s', 500, 800, 40]]);
    return t;
  }, 'Giacomo 1,12', 'Chi resta fedele riceverà la corona della vita.');

  dr('regalo', 'Il regalo', 1, () => {
    let t = table(850), c = '';
    c += R(250, 470, 500, 372, 26);
    for (const [x, y] of [[312, 570], [688, 570], [318, 772], [682, 772], [500, 792]]) c += C(x, y, 24);
    c += inside('M246 380L754 380Q778 380 778 404L778 460Q778 484 754 484L246 484Q222 484 222 460L222 404Q222 380 246 380Z', O('M455 370L455 500M545 370L545 500'));
    c += bow(500, 384, 1.45);
    c += face(500, 655, 1.2);
    t += big(1.08, c, 500, 842);
    t += deco([['s', 130, 160, 44, 10], ['s', 870, 160, 44, -10], ['c', 110, 420, 40, -12], ['c', 890, 420, 40, 12], ['b', 300, 110, 34], ['b', 700, 110, 34], ['p', 100, 650, 15], ['p', 900, 650, 15], ['c', 500, 935, 32], ['s', 150, 930, 30], ['s', 850, 930, 30]]);
    return t;
  }, 'Giacomo 1,17', 'Ogni dono perfetto viene dall’alto.');

  dr('palloncino', 'Il palloncino', 1, () => {
    let t = cloud(160, 870, 105) + cloud(850, 895, 100);
    t += A.thin(O('M222 432Q330 720 470 1010M802 480Q720 740 530 1010M500 700Q468 790 505 870T495 1010'), 5);
    t += spin(-14, 215, 300, heart(215, 300, 128));
    t += P('M786 452L818 452L828 480L776 480Z') + blob(802, 318, 118, 136, 0.58);
    t += P('M476 662L524 662L540 704L460 704Z') + blob(500, 395, 250, 275, 0.58);
    t += almond(352, 262, 62, 24, 32);
    t += face(500, 425, 1.3);
    t += deco([['p', 110, 560, 15], ['p', 905, 600, 15], ['b', 620, 800, 32], ['b', 330, 760, 30], ['p', 500, 60, 13]]);
    return t;
  });

  dr('casetta', 'La casetta', 2, () => {
    let t = sunny(150, 150, 52, 8, 20) + cloud(820, 130, 78) + ground(805, 30);
    t += P('M440 835L560 835L650 1010L350 1010Z');
    for (const x of [62, 128, 194, 806, 872, 938]) t += P(`M${x - 22} 840L${x - 22} 716L${x} 688L${x + 22} 716L${x + 22} 840Z`);
    t += C(690, 150, 24) + C(738, 100, 32);
    t += R(628, 205, 76, 130) + R(616, 190, 100, 34, 8);
    t += R(262, 520, 476, 316, 10);
    t += P('M445 836L445 700A55 55 0 0 1 555 700L555 836Z') + D(534, 770, 7);
    for (const x of [296, 604]) t += R(x, 610, 100, 100, 12) + O(`M${x + 50} 610L${x + 50} 710M${x} 660L${x + 100} 660`);
    t += P('M180 544L330 250L670 250L820 544Z') + face(500, 405, 1.1);
    t += fiore(250, 925, 44) + fiore(760, 925, 44) + tuft(110, 930, 80) + tuft(900, 935, 80);
    t += deco([['c', 330, 130, 34, -10], ['c', 500, 150, 30, 8], ['p', 250, 220, 14]]);
    return t;
  }, 'Giosuè 24,15', 'Io e la mia casa serviremo il Signore.');

  dr('chiesetta', 'La chiesetta', 2, () => {
    let t = sunny(150, 150, 52, 8, 20) + cloud(430, 150, 80) + ground(835, 30);
    t += P('M385 852L475 852L570 1010L290 1010Z');
    for (const x of [110, 890]) t += R(x - 14, 760, 28, 90) + P(A.scallop(x, 720, 74, 70, 8));
    t += A.cross(685, 66, 76, 130, 76, 24);
    t += R(600, 330, 170, 510, 6) + P('M578 342L685 172L792 342Z');
    t += P('M650 480L650 425A35 35 0 0 1 720 425L720 480Z') + D(685, 452, 9) + P('M660 660L660 610A25 25 0 0 1 710 610L710 660Z');
    t += R(220, 540, 420, 300, 6);
    t += P('M375 840L375 735A55 55 0 0 1 485 735L485 840Z') + O('M430 680L430 840');
    for (const x of [262, 546]) t += P(`M${x} 790L${x} 726A26 26 0 0 1 ${x + 52} 726L${x + 52} 790Z`);
    t += P('M186 552L430 330L674 552Z');
    t += C(430, 455, 46) + O('M430 409L430 501M384 455L476 455');
    t += face(430, 615, 0.85);
    t += fiore(200, 930, 42) + fiore(780, 930, 42) + heart(290, 250, 32, -10) + heart(880, 420, 32, 10);
    return t;
  }, 'Salmo 122,1', 'Quale gioia quando mi dissero: «Andremo alla casa del Signore!».');

  dr('arca', 'L’arca sul mare', 2, () => {
    const hull = 'M130 600L870 600C850 740 780 810 690 820L310 820C220 810 150 740 130 600Z';
    let t = '';
    for (const r of [450, 402, 354, 306, 258]) t += P(`M${500 - r} 600A${r} ${r} 0 0 1 ${500 + r} 600Z`);
    t += sunny(872, 128, 40, 8, 16);
    t += A.dove(165, 150, 0.5, false, true);
    t += cloud(100, 585, 78) + cloud(900, 585, 78);
    t += R(330, 430, 340, 180, 8);
    t += P('M462 610L462 520A38 38 0 0 1 538 520L538 610Z') + C(390, 520, 34) + C(610, 520, 34);
    t += inside('M290 442L360 352L640 352L710 442Z', O('M430 340L405 450M500 340L500 450M570 340L595 450'));
    t += inside(hull, O('M100 652L900 652M250 600L250 652M375 600L375 652M500 600L500 652M625 600L625 652M750 600L750 652')) + C(228, 722, 28) + C(772, 722, 28);
    t += face(500, 735, 1.05);
    t += deco([['c', 420, 72, 30, -8], ['c', 640, 84, 28, 8], ['p', 60, 330, 14], ['p', 940, 330, 14], ['p', 300, 110, 13]]);
    t += A.waves(805, 22, 130, 1010) + A.waves(872, 22, 130, 1010, 65) + A.waves(940, 22, 130, 1010);
    return t;
  }, 'Genesi 9,13', 'Dopo la pioggia, l’arcobaleno: Dio mantiene le sue promesse.');

  dr('zainetto', 'Lo zainetto', 2, () => {
    const body = 'M290 360C290 270 360 232 500 232C640 232 710 270 710 360L722 770C722 815 692 838 650 838L350 838C308 838 278 815 278 770Z';
    let t = bunting(46, 36, 9, 76, 80) + table(860);
    t += A.band('M440 260C440 160 560 160 560 260', 26, SW);
    t += P('M212 660L212 520L236 478L260 520L260 660Z') + O('M212 520L260 520') + R(266, 500, 34, 170, 6) + R(700, 470, 40, 200, 6) + A.thin(O('M700 510L718 510M700 550L718 550M700 590L718 590'), 4);
    t += blob(262, 705, 78, 98, 0.62) + blob(738, 705, 78, 98, 0.62);
    t += inside(body, O('M250 500Q500 610 750 500'));
    t += R(476, 524, 48, 96, 10) + R(462, 592, 76, 52, 12);
    t += R(340, 664, 320, 150, 34) + O('M340 708L660 708') + heart(500, 762, 32);
    t += face(500, 395, 1.1);
    t += C(150, 900, 40) + A.thin(O('M150 860Q156 842 172 836'), 5) + almond(196, 842, 22, 14, 60);
    t += R(740, 892, 150, 56, 8, rotAttr(-6, 815, 920)) + R(752, 846, 130, 50, 8, rotAttr(4, 817, 871));
    t += deco([['s', 120, 330, 42, 10], ['s', 880, 330, 42, -10], ['c', 110, 520, 36, -12], ['c', 895, 560, 36, 12], ['b', 200, 220, 30], ['b', 800, 220, 30], ['p', 500, 935, 15], ['p', 330, 930, 14], ['p', 640, 930, 14], ['c', 120, 700, 30, 10], ['c', 890, 730, 30, -10], ['p', 60, 420, 14], ['p', 940, 440, 14]]);
    return t;
  }, null, 'Pronti per la scuola: nello zaino c’è posto anche per un sorriso.');

  dr('matita', 'La matita', 1, () => {
    let t = '', c = '';
    for (let y = 130; y < 1000; y += 124) t += O(`M-10 ${y}L1010 ${y}`);
    c += nub(360, 560, 25) + nub(640, 560, -25);
    c += P('M370 730L500 925L630 730Z') + P('M370 300L630 300L630 742Q565 712 500 742Q435 712 370 742Z') + P('M455.3 858L500 925L544.7 858Z');
    c += P('M372 240L372 170C372 100 628 100 628 170L628 240Z') + R(362, 232, 276, 78, 12) + O('M362 271L638 271');
    c += face(500, 520, 1, { gap: 52, bx: 26, by: 40 });
    t += spin(28, 500, 520, c);
    t += A.thin(O('M304 886Q250 934 190 902T92 880'), 5);
    t += deco([['c', 130, 730, 46, -10], ['s', 150, 180, 46, 10], ['s', 860, 620, 44, -10], ['b', 880, 200, 38], ['b', 420, 110, 32], ['p', 700, 880, 15], ['c', 850, 860, 34, 10], ['p', 110, 450, 15]]);
    return t;
  });

  /* ---------- Piante ---------- */
  dr('cactus', 'Il cactus', 2, () => {
    const pot = 'M362 738L638 738L606 890L394 890Z';
    let t = sunny(835, 165, 58, 8, 22) + cloud(180, 150, 82);
    t += P('M-10 700Q250 620 520 700T1010 660L1010 1010L-10 1010Z') + P('M-10 840Q300 780 600 850T1010 820L1010 1010L-10 1010Z');
    t += A.band('M96 640L96 600Q96 584 80 584L70 584', 26, SW) + A.band('M130 700L130 560', 34, SW);
    t += A.band('M912 610L912 580Q912 566 926 566L934 566', 24, SW) + A.band('M880 668L880 540', 32, SW);
    t += A.band('M400 546L300 546Q268 546 268 514L268 440', 64, SW) + A.band('M600 486L700 486Q732 486 732 454L732 372', 64, SW);
    t += P('M375 700L375 340C375 225 625 225 625 340L625 700Z');
    let sp = '';
    for (const [x, y] of [[420, 300], [580, 300], [500, 330], [410, 560], [590, 560], [500, 600], [440, 650], [560, 650], [268, 500], [732, 440], [320, 546], [680, 486]]) sp += `M${x - 10} ${y - 9}L${x} ${y}L${x + 10} ${y - 9}`;
    t += A.thin(O(sp), 4);
    t += fiore(500, 226, 48) + fiore(268, 400, 42) + fiore(732, 334, 42);
    t += face(500, 445, 0.95, { gap: 52, bx: 30 });
    t += inside(pot, O('M340 778L660 778M340 850L660 850M385.6 850L414 778L443 850L471.5 778L500 850L528.5 778L557 850L586 778L614.4 850'));
    t += R(340, 672, 320, 68, 18);
    t += E(250, 915, 52, 28) + E(770, 940, 46, 26) + E(160, 960, 34, 21);
    return t;
  });

  dr('fiore', 'Il fiore nel vaso', 1, () => {
    let t = table(858), c = '';
    for (const a of [100, 127, 154]) { const p = (r, da) => A.pol(0, 0, r, a - 90 + da).map(n).join(' '); t += P(`M${p(160, -6)}L${p(240, 0)}L${p(160, 6)}Z`); }
    t += C(0, 0, 145);
    c += almond(404, 600, 74, 46, -58) + almond(596, 600, 74, 46, 58) + A.band('M500 660L500 470', 22, SW);
    for (let i = 0; i < 8; i++) { const [x, y] = A.pol(500, 318, 152, i * 45 - 90); c += E(x, y, 54, 82, i * 45); }
    c += C(500, 318, 120) + face(500, 314, 0.9, { gap: 46, bx: 30 });
    c += P('M350 700L650 700L615 880L385 880Z') + R(325, 640, 350, 72, 20) + heart(500, 800, 36);
    t += big(1.02, c, 500, 880);
    t += deco([['c', 850, 150, 44, 12], ['b', 880, 400, 36], ['s', 130, 480, 38, 8], ['c', 880, 640, 36, -10], ['b', 130, 700, 34], ['p', 270, 110, 14], ['p', 760, 90, 14], ['s', 140, 930, 30], ['c', 860, 935, 30]]);
    return t;
  }, 'Matteo 6,28', 'Guardate come crescono i gigli del campo.');

  dr('foglia', 'La fogliolina', 1, () => {
    let c = A.band('M500 856Q506 910 545 952', 14, SW);
    c += P('M500 130C640 220 770 420 740 600C715 760 600 850 500 870C400 850 285 760 260 600C230 420 360 220 500 130Z');
    c += A.thin(O('M500 190L500 440M500 720L500 850M500 300L425 252M500 300L575 252M500 400L392 334M500 400L608 334M500 772L428 730M500 772L572 730'), 5);
    c += nub(246, 610, 25) + nub(754, 610, -25);
    c += face(500, 580, 1.25);
    let t = spin(12, 500, 500, c);
    for (const [x, y, l, r] of [[130, 230, 62, 40], [870, 250, 58, -30], [110, 740, 54, -50], [885, 760, 60, 35]]) t += almond(x, y, l, l * 0.6, r) + spin(r, x, y, A.thin(O(`M${x} ${y - l + 14}L${x} ${y + l - 14}`), 4));
    t += A.thin(O('M60 480Q110 440 150 480T240 470M780 560Q830 520 870 560T950 548M700 110Q750 70 790 110'), 5);
    t += deco([['g', 300, 110, 28], ['g', 215, 900, 30], ['p', 110, 420, 14], ['p', 905, 430, 14], ['p', 690, 900, 14]]);
    return t;
  });

  dr('funghetto', 'Il funghetto', 1, () => {
    const cap = 'M165 520C165 320 320 205 500 205C680 205 835 320 835 520C835 572 780 590 720 590L280 590C220 590 165 572 165 520Z';
    const stem = 'M352 570C344 690 312 770 340 808C368 838 632 838 660 808C688 770 656 690 648 570Z';
    let t = ground(835), c = '';
    c += P(stem) + P(cap);
    for (const [x, y, r] of [[330, 395, 50], [500, 305, 56], [670, 395, 50], [240, 505, 34], [760, 505, 34], [425, 500, 30], [585, 505, 34]]) c += C(x, y, r);
    c += face(500, 705, 0.95);
    t += big(1.06, c, 500, 830);
    t += `<g stroke-width="${n(SW / 0.3)}">` + big(0.3, P(stem) + P(cap) + C(360, 400, 64) + C(600, 360, 74), 870, 868) + '</g>';
    t += deco([['e', 110, 870, 100], ['e', 720, 900, 80], ['c', 110, 160, 42, -12], ['c', 890, 170, 42, 12], ['b', 290, 100, 34], ['b', 710, 100, 34], ['p', 85, 480, 14], ['p', 915, 480, 14], ['f', 250, 930, 40]]);
    return t;
  });

  dr('alberello', 'L’alberello', 2, () => {
    let t = cloud(150, 140, 78) + cloud(850, 130, 80) + ground(825, 40);
    t += P('M430 640C436 720 424 790 380 852L620 852C576 790 564 720 570 640Z');
    t += P(A.scallop(500, 400, 330, 265, 12, 0.58));
    for (const [x, y] of [[290, 270], [420, 212], [585, 212], [712, 275], [252, 420], [748, 420], [300, 545], [700, 545], [430, 592], [570, 592]]) t += C(x, y, 30) + A.thin(O(`M${x} ${y - 30}L${x + 7} ${y - 45}`), 5);
    t += face(500, 415, 1.2);
    t += C(235, 900, 28) + C(690, 930, 28);
    t += fiore(120, 925, 44) + fiore(880, 915, 44) + tuft(345, 950, 80) + tuft(520, 925, 80) + tuft(790, 965, 70) + heart(320, 78, 24, -10) + heart(680, 78, 24, 10) + C(90, 420, 14) + C(915, 430, 14);
    return t;
  }, 'Salmo 1,3', 'È come un albero piantato lungo l’acqua, che dà frutto a suo tempo.');

  dr('germoglio', 'Il germoglio', 1, () => {
    let t = table(868), c = '';
    for (const a of [10, 33, 56, 79]) { const p = (r, da) => A.pol(1000, 0, r, a + 90 + da).map(n).join(' '); t += P(`M${p(170, -6)}L${p(255, 0)}L${p(170, 6)}Z`); }
    t += C(1000, 0, 155);
    c += A.band('M500 540L500 330', 22, SW);
    c += P('M500 345C420 335 330 285 300 170C400 160 490 235 500 345Z') + P('M500 345C580 335 670 285 700 170C600 160 510 235 500 345Z');
    c += A.thin(O('M488 328Q410 270 334 196M512 328Q590 270 666 196'), 4);
    c += P('M300 560L700 560C700 720 640 840 560 852L440 852C360 840 300 720 300 560Z') + R(280, 520, 440, 72, 24);
    c += face(500, 695, 1.1);
    t += big(1.1, c, 500, 868);
    t += cloud(175, 170, 92) + drop(120, 320, 30) + drop(200, 360, 30) + drop(270, 310, 28);
    t += deco([['c', 110, 600, 40, -12], ['c', 890, 560, 40, 12], ['b', 850, 350, 34], ['p', 130, 760, 14], ['p', 880, 740, 14], ['s', 140, 935, 30], ['s', 860, 935, 30]]);
    return t;
  }, 'Marco 4,27', 'Il seme germoglia e cresce: come, nessuno lo sa.');

  dr('girasole', 'Il girasole', 2, () => {
    let t = ground(905, 30);
    t += almond(396, 760, 98, 62, -62) + almond(604, 700, 98, 62, 62) + spin(-62, 396, 760, A.thin(O('M396 690L396 840'), 4)) + spin(62, 604, 700, A.thin(O('M604 630L604 780'), 4));
    t += A.band('M500 560L500 910', 30, SW);
    for (let i = 0; i < 12; i++) { const a = i * 30 + 15, [x, y] = A.pol(500, 395, 250, a - 90); t += almond(x, y, 100, 46, a); }
    for (let i = 0; i < 12; i++) { const a = i * 30, [x, y] = A.pol(500, 395, 238, a - 90); t += almond(x, y, 98, 48, a); }
    t += C(500, 395, 152) + C(500, 395, 120) + face(500, 390, 1, { gap: 50, bx: 32 });
    t += bee(132, 250, 1.05, false) + bee(872, 560, 1.05, true);
    t += tuft(150, 930, 90) + tuft(850, 940, 90) + heart(870, 180, 36, 12) + heart(120, 620, 34, -12);
    return t;
  }, 'Salmo 84,12', 'Il Signore è sole e scudo.');

  /* FINE */
  ADC.addDrawings('kawaii', L);
})();
