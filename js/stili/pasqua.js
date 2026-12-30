/* Arca dei Colori — stile Pasqua.
   Usa i mattoncini delle feste (A.festa) definiti in js/stili/natale.js: questo file va caricato DOPO natale.js. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI, F = A.festa;
  if (!F) { if (typeof console !== 'undefined') console.warn('pasqua.js: manca A.festa (caricare prima stili/natale.js)'); return; }
  const P = A.path, O = A.open, TH = A.thin, C = A.circle, E = A.ellipse, fig = F.fig, land = F.land;
  const HEART = 'M0 300C-300 80 -380 -120 -250 -240C-150 -330 -30 -280 0 -180C30 -280 150 -330 250 -240C380 -120 300 80 0 300Z';
  const dots = (list, r) => list.map(([x, y]) => C(x, y, r)).join('');

  /* ---------- mattoncini di Pasqua ---------- */
  const gesu = (o) => fig(Object.assign({ hair: 'long', beard: 1, halo: true, drape: 'l' }, o));
  const LEAFLET = 'M0 0C28 -17 66 -15 100 0C66 15 28 17 0 0Z';
  /* ramo di palma: (x, y) = base, len lunghezza, deg direzione */
  function palma(x, y, len, deg, m) {
    m = Math.min(m || 5, 5);
    const a = (deg * PI) / 180, c = Math.cos(a), s = Math.sin(a);
    let t = '';
    for (let i = 0; i < m; i++) {
      const u = 0.14 + (i / m) * 0.8, l = len * (0.31 - i * (0.14 / m)), px = x + c * len * u, py = y + s * len * u;
      t += F.put(LEAFLET, px, py, l / 100, deg - 54 + i * 3) + F.put(LEAFLET, px, py, l / 100, deg + 54 - i * 3);
    }
    t += F.put(LEAFLET, x + c * len * 0.88, y + s * len * 0.88, (len * 0.2) / 100, deg);
    return t + O(`M${n(x)} ${n(y)}L${n(x + c * len * 0.9)} ${n(y + s * len * 0.9)}`);
  }
  /* ramo d'ulivo con le olive */
  function ulivo(x, y, len, deg, m) {
    m = Math.min(m || 5, 6);
    const a = (deg * PI) / 180, c = Math.cos(a), s = Math.sin(a);
    let t = '';
    for (let i = 0; i < m; i++) {
      const u = 0.12 + (i / m) * 0.82, px = x + c * len * u, py = y + s * len * u, g = i % 2 ? 1 : -1, l = len * 0.26;
      t += F.put(F.LEAF, px, py, l / 100, deg + g * 46);
      if (len >= 400 && i % 2 === 0 && i < m - 1) t += E(px - s * g * -len * 0.07 + c * len * 0.07, py + c * g * -len * 0.07 + s * len * 0.07, len * 0.045, len * 0.032, deg);
    }
    t += F.put(F.LEAF, x + c * len * 0.94, y + s * len * 0.94, (len * 0.22) / 100, deg);
    return t + O(`M${n(x)} ${n(y)}L${n(x + c * len * 0.96)} ${n(y + s * len * 0.96)}`);
  }
  /* mura merlate da x0 a x1 con il bordo alto in y */
  function mura(x0, x1, y, h, m) {
    m = m || 46;
    let d = `M${x0} ${y + h}L${x0} ${y}`;
    for (let x = x0; x < x1; x += m * 2) d += `L${x} ${y - 28}L${Math.min(x1, x + m)} ${y - 28}L${Math.min(x1, x + m)} ${y}L${Math.min(x1, x + 2 * m)} ${y}`;
    let t = P(d + `L${x1} ${y + h}Z`), st = '';
    for (let r = 0, yy = y + 36; yy < y + h - 20; r++, yy += 62) { st += O(`M${x0} ${yy}L${x1} ${yy}`); for (let x = x0 + (r % 2 ? 70 : 150); x < x1; x += 160) st += O(`M${x} ${yy}L${x} ${Math.min(y + h, yy + 62)}`); }
    return t + st;
  }
  /* torre o porta della città: (x, y) = base al centro */
  function torre(x, y, w, h, gate) {
    let d = `M${x - w / 2} ${y}L${x - w / 2} ${y - h}`;
    const m = w / 5;
    for (let i = 0; i < 5; i += 2) d += `L${n(x - w / 2 + i * m)} ${y - h - 30}L${n(x - w / 2 + (i + 1) * m)} ${y - h - 30}L${n(x - w / 2 + (i + 1) * m)} ${y - h}` + (i < 4 ? `L${n(x - w / 2 + (i + 2) * m)} ${y - h}` : '');
    let t = P(d + `L${x + w / 2} ${y}Z`) + O(`M${x - w / 2} ${y - h + 34}L${x + w / 2} ${y - h + 34}`);
    if (gate) t += P(`M${x - gate} ${y}L${x - gate} ${y - gate * 1.5}A${gate} ${gate} 0 0 1 ${x + gate} ${y - gate * 1.5}L${x + gate} ${y}Z`);
    else t += P(`M${x - 15} ${y - h * 0.42}L${x - 15} ${y - h * 0.42 - 36}A15 15 0 0 1 ${x + 15} ${y - h * 0.42 - 36}L${x + 15} ${y - h * 0.42}Z`);
    return t;
  }
  /* il tempio visto da lontano */
  function tempio(x, y, w, h) {
    let t = A.rect(x - w / 2, y - h, w, h) + A.rect(x - w / 2 - 14, y - h - 26, w + 28, 28, 4);
    t += A.rect(x - w * 0.34, y - h + 20, w * 0.14, h - 20) + A.rect(x + w * 0.2, y - h + 20, w * 0.14, h - 20);
    return t + P(`M${n(x - w * 0.1)} ${y}L${n(x - w * 0.1)} ${n(y - h * 0.5)}A${n(w * 0.1)} ${n(w * 0.1)} 0 0 1 ${n(x + w * 0.1)} ${n(y - h * 0.5)}L${n(x + w * 0.1)} ${y}Z`);
  }
  /* calice: (x, y) = centro della base */
  function calice(x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-36 0C-32 -17 -13 -24 0 -24C13 -24 32 -17 36 0Z') + k.path('M-8 -24L-8 -62L8 -62L8 -24Z') + k.ellipse(0, -46, 15, 9) +
      k.path('M-42 -128C-42 -82 -22 -60 0 -60C22 -60 42 -82 42 -128Z') + k.open('M-41 -108Q0 -98 41 -108');
  }
  /* pagnotta rotonda */
  function pane(x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-60 0C-70 -40 -40 -62 0 -62C40 -62 70 -40 60 0C40 12 -40 12 -60 0Z') + TH(k.open('M-30 -40Q-22 -24 -28 -10M0 -46Q8 -28 2 -10M30 -40Q38 -24 32 -10'), 3.2);
  }
  /* croce di legno: (x, top) = cima; h altezza, arm larghezza dei bracci, beam spessore */
  const croce = (x, top, h, arm, beam) => A.cross(x, top, arm, h, arm, beam);
  /* sepolcro nella roccia: (x, y) = terra al centro. o: { open, stone:[dx, dy] } */
  function sepolcro(x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s);
    let t = k.path('M-200 0C-216 -90 -180 -190 -90 -214C-40 -246 60 -246 110 -212C190 -188 222 -90 204 0Z');
    t += TH(k.open('M-150 -120Q-130 -136 -112 -122M120 -150Q140 -162 156 -144M-40 -214Q-20 -200 0 -210M150 -60Q168 -72 180 -56'), 3.2);
    t += k.path('M-74 0L-74 -92A74 74 0 0 1 74 -92L74 0Z');
    if (o.stone !== false) { const st = o.stone || [0, 0]; t += k.circle(st[0], -82 + st[1], 88) + TH(k.open(`M${st[0] - 50} ${-110 + st[1]}Q${st[0] - 20} ${-132 + st[1]} ${st[0] + 14} ${-120 + st[1]}M${st[0] - 20} ${-40 + st[1]}Q${st[0] + 20} ${-26 + st[1]} ${st[0] + 50} ${-48 + st[1]}`), 3.2); }
    return t;
  }

  /* fiori */
  function tulipano(x, y, s, stem) {
    const k = A.at(x, y, s);
    return (stem ? O(`M${n(x)} ${n(y)}Q${n(x + 8 * s)} ${n(y + stem * 0.5)} ${n(x)} ${n(y + stem)}`) + F.put(F.LEAF, x, y + stem, stem * 0.0078, -62) + F.put(F.LEAF, x, y + stem, stem * 0.0068, -120) : '') +
      k.path('M-26 -2C-36 -30 -32 -58 -24 -76Q-12 -58 0 -82Q12 -58 24 -76C32 -58 36 -30 26 -2C14 8 -14 8 -26 -2Z') + TH(k.open('M-10 -50Q-14 -28 -8 -10M10 -50Q14 -28 8 -10'), 3);
  }
  function margherita(x, y, r, np, stem) {
    let t = stem ? O(`M${n(x)} ${n(y)}Q${n(x - r * 0.2)} ${n(y + stem * 0.5)} ${n(x)} ${n(y + stem)}`) + F.put(F.LEAF, x, y + stem, stem * 0.006, -50) : '';
    np = np || 9;
    for (let i = 0; i < np; i++) t += F.put(F.PETAL, x, y, r / 100, (i * 360) / np - 90);
    return t + C(x, y, r * 0.3);
  }
  function fiore(x, y, r) {
    let t = '';
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 - PI / 2; t += C(x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.44); }
    return t + C(x, y, r * 0.34);
  }
  /* barca da pesca: (x, y) = centro dello scafo sul filo dell'acqua; dentro = figure da mettere nella barca */
  function barca(x, y, s, dentro) {
    const k = A.at(x, y, s), hull = 'M-190 -40Q0 10 190 -44Q176 50 60 56L-70 56Q-170 48 -190 -40Z';
    return k.band('M0 -30L0 -250', 12) + k.path('M10 -244Q112 -204 132 -74L10 -62Z') + (dentro || '') + k.path(hull) + A.clip(k.d(hull), k.open('M-200 -6Q0 40 200 -10M-190 24Q0 66 190 22')) + k.open(hull);
  }
  /* sole che sorge dietro l'orizzonte */
  const alba = (x, y, r, rays) => A.rays(x, y, rays || 14, 0, 1600, 0) + C(x, y, r);

  /* uovo: sagoma e decorazioni. rows = fasce dall'alto in basso (f = frazione dell'altezza, da -1 a 1):
     ['l', f] linea · ['w', f, n] onda · ['z', f0, f1, n] zigzag · ['c', f0, f1, n] caselle · ['d', f, n, r] pallini · ['s', f, n, r] stelle · ['f', f, n, r] fiori */
  const eggD = (x, y, rx, ry) => `M${n(x)} ${n(y - ry)}C${n(x + rx * 0.62)} ${n(y - ry)} ${n(x + rx)} ${n(y - ry * 0.22)} ${n(x + rx)} ${n(y + ry * 0.22)}C${n(x + rx)} ${n(y + ry * 0.7)} ${n(x + rx * 0.56)} ${n(y + ry)} ${n(x)} ${n(y + ry)}C${n(x - rx * 0.56)} ${n(y + ry)} ${n(x - rx)} ${n(y + ry * 0.7)} ${n(x - rx)} ${n(y + ry * 0.22)}C${n(x - rx)} ${n(y - ry * 0.22)} ${n(x - rx * 0.62)} ${n(y - ry)} ${n(x)} ${n(y - ry)}Z`;
  function uovo(x, y, rx, ry, rows, rot) {
    const d = eggD(x, y, rx, ry), X0 = x - rx - 8, X1 = x + rx + 8;
    let p = '';
    for (const r of rows || []) {
      const k = r[0], yy = y + ry * r[1];
      if (k === 'l') p += O(`M${n(X0)} ${n(yy)}Q${n(x)} ${n(yy + ry * 0.05)} ${n(X1)} ${n(yy)}`);
      else if (k === 'w') { const m = r[2] || 6; let w = `M${n(X0)} ${n(yy)}`; for (let i = 0; i < m; i++) w += `Q${n(X0 + ((i + 0.5) * (X1 - X0)) / m)} ${n(yy + (i % 2 ? 1 : -1) * ry * 0.13)} ${n(X0 + ((i + 1) * (X1 - X0)) / m)} ${n(yy)}`; p += O(w); }
      else if (k === 'z') { const y1 = y + ry * r[2], m = r[3] || 6; let z = `M${n(X0)} ${n(y1)}`; for (let i = 0; i < m; i++) z += `L${n(X0 + ((i + 0.5) * (X1 - X0)) / m)} ${n(yy)}L${n(X0 + ((i + 1) * (X1 - X0)) / m)} ${n(y1)}`; p += O(z); }
      else if (k === 'c') { const y1 = y + ry * r[2], m = r[3] || 6; for (let i = 1; i < m; i++) p += O(`M${n(X0 + (i * (X1 - X0)) / m)} ${n(yy)}L${n(X0 + (i * (X1 - X0)) / m)} ${n(y1)}`); }
      else {
        const m = r[2] || 3, rr = r[3] || rx * 0.12, half = Math.sqrt(Math.max(0, 1 - r[1] * r[1])) * rx * 0.7;
        for (let i = 0; i < m; i++) { const px = m === 1 ? x : x - half + (i * 2 * half) / (m - 1); p += k === 'd' ? C(px, yy, rr) : k === 's' ? A.star(px, yy, rr, rr * 0.44, 5, 0) : fiore(px, yy, rr); }
      }
    }
    const t = P(d) + A.clip(d, p) + O(d);
    return rot ? F.rot(t, rot, x, y) : t;
  }
  function pulcino(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return TH(k.open('M-16 -4L-22 14M-22 14L-34 18M-22 14L-12 20M14 -4L20 14M20 14L8 18M20 14L32 20'), 4) +
      k.path('M-52 -50C-66 -46 -72 -32 -66 -24C-54 -28 -50 -36 -46 -44Z') +
      k.path('M-50 -44C-52 -80 -20 -96 10 -92C44 -90 60 -66 54 -40C48 -12 20 0 -10 -2C-34 -4 -50 -20 -50 -44Z') +
      k.circle(34, -100, 31) + k.path('M-30 -56C-10 -62 10 -52 14 -34C0 -22 -22 -26 -30 -40Z') + k.path('M61 -108L88 -99L61 -90Z') + k.dot(43, -106, 3.6) +
      TH(k.open('M26 -131Q30 -144 36 -133M36 -133Q42 -146 46 -132'), 3);
  }
  function coniglio(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    let t = k.circle(-62, -30, 17);
    t += k.path('M30 -112C22 -150 24 -186 36 -190C48 -184 50 -150 44 -116Z') + k.path('M52 -114C52 -152 62 -182 74 -180C82 -168 76 -138 64 -110Z');
    t += k.path('M-60 -6C-74 -60 -40 -110 10 -108C50 -106 70 -70 66 -30C64 -10 50 0 30 0L-40 0C-52 0 -58 -2 -60 -6Z');
    t += k.path('M-36 0C-44 -30 -20 -54 6 -48C24 -42 26 -14 14 0Z');
    t += k.path('M24 -104C24 -134 52 -146 76 -136C98 -126 104 -100 92 -84C80 -70 52 -70 38 -78C28 -84 24 -94 24 -104Z');
    t += k.path('M36 0C34 -12 44 -18 56 -16C66 -14 70 -4 66 0Z');
    return t + k.dot(72, -110, 3.6) + k.dot(98, -98, 2.6) + TH(k.open('M92 -92L112 -98M92 -88L112 -84'), 2.6);
  }
  function farfalla(x, y, s, deg) {
    const k = A.at(x, y, s);
    let t = '';
    for (const g of [-1, 1]) {
      t += k.path(`M${g * 4} 0C${g * 60} 0 ${g * 92} 34 ${g * 74} 68C${g * 56} 92 ${g * 22} 64 ${g * 4} 16Z`) + k.circle(g * 52, 48, 12);
      t += k.path(`M${g * 4} -4C${g * 30} -74 ${g * 100} -90 ${g * 110} -44C${g * 114} -10 ${g * 72} 14 ${g * 4} 10Z`) + k.path(`M${g * 36} -24C${g * 50} -48 ${g * 78} -54 ${g * 84} -40C${g * 84} -28 ${g * 62} -18 ${g * 36} -18Z`);
    }
    t += k.ellipse(0, 6, 8.5, 38) + TH(k.open('M-3 -30C-10 -52 -20 -62 -30 -64M3 -30C10 -52 20 -62 30 -64'), 3);
    return deg ? F.rot(t, deg, x, y) : t;
  }
  /* giglio aperto visto di fronte */
  function giglio(x, y, r) {
    let t = '';
    for (let i = 0; i < 6; i++) t += F.put('M0 0C24 -30 62 -30 100 0C62 30 24 30 0 0Z', x, y, r / 100, i * 60 - 90 + (i % 2 ? 0 : 0)) + TH(F.putO('M22 0L78 0', x, y, r / 100, i * 60 - 90), 3);
    t += C(x, y, r * 0.17);
    return t;
  }
  /* uccellino posato, becco a destra */
  function uccellino(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path('M-40 -30C-70 -24 -96 -4 -110 14C-84 12 -60 2 -40 -10Z') + TH(k.open('M-6 0L-10 20M12 0L14 20'), 4) +
      k.path('M-46 -34C-50 -70 -14 -96 24 -92C56 -90 74 -66 70 -42C66 -12 34 4 0 2C-28 0 -44 -14 -46 -34Z') +
      k.path('M-30 -44C-8 -58 24 -52 34 -30C16 -16 -14 -18 -30 -32Z') + k.path('M68 -62L94 -54L68 -44Z') + k.dot(48, -64, 3.6);
  }
  /* cestino intrecciato: (x, y) = centro della base */
  function cesto(x, y, w, h) {
    const d = `M${n(x - w / 2)} ${n(y - h)}L${n(x + w / 2)} ${n(y - h)}C${n(x + w / 2)} ${n(y - h * 0.3)} ${n(x + w * 0.36)} ${n(y)} ${n(x + w * 0.2)} ${n(y)}L${n(x - w * 0.2)} ${n(y)}C${n(x - w * 0.36)} ${n(y)} ${n(x - w / 2)} ${n(y - h * 0.3)} ${n(x - w / 2)} ${n(y - h)}Z`;
    let p = '';
    for (let i = 1; i < 4; i++) p += O(`M${n(x - w)} ${n(y - h + (i * h) / 4)}Q${n(x)} ${n(y - h + (i * h) / 4 + 26)} ${n(x + w)} ${n(y - h + (i * h) / 4)}`);
    for (let i = 1; i < 8; i++) { const px = x - w / 2 + (i * w) / 8; p += O(`M${n(px)} ${n(y - h)}L${n(x + (px - x) * 0.7)} ${n(y + 10)}`); }
    return P(d) + A.clip(d, p) + O(d) + A.rect(x - w / 2 - 16, y - h - 22, w + 32, 40, 18);
  }

  /* la colomba (il dolce) vista dall'alto: (x, y) = centro; larga circa 620·s */
  function colombaDolce(x, y, s) {
    const k = A.at(x, y, s);
    let t = k.path('M-52 110C-78 176 -50 236 0 256C50 236 78 176 52 110Z');
    for (const g of [-1, 1]) t += k.path(`M${g * 56} -90C${g * 150} -150 ${g * 270} -120 ${g * 310} -50C${g * 250} 40 ${g * 130} 50 ${g * 50} 0Z`);
    t += k.path('M0 -250C52 -250 72 -196 60 -150C100 -70 96 80 0 140C-96 80 -100 -70 -60 -150C-72 -196 -52 -250 0 -250Z') + k.path('M-14 -246L0 -290L14 -246Z');
    for (const [ax, ay, a] of [[0, -110, 0], [-30, -30, 30], [30, -30, -30], [0, 50, 0], [-150, -70, 70], [-230, -60, 90], [150, -70, 110], [230, -60, 90], [0, 190, 0]]) t += k.ellipse(ax, ay, 26, 13, a);
    return t + k.dot(-20, -200, 5) + k.dot(20, -200, 5);
  }

  const D = [];
  /* ---------- La Settimana Santa ---------- */
  D.push({ id: 'pasqua-ingresso-gerusalemme', title: 'L’ingresso a Gerusalemme', level: 3, ref: 'Matteo 21,1-9',
    text: 'Gesù entrò a Gerusalemme su un asinello. La folla stendeva i mantelli e gridava: «Osanna al Figlio di Davide!».',
    make() {
      let t = A.sun(120, 120, 56, 12, 40) + F.cloud(300, 170, 230, 64) + F.cloud(640, 120, 200, 56);
      t += tempio(330, 380, 200, 150) + mura(-10, 1010, 380, 200) + torre(120, 580, 120, 280) + torre(820, 580, 190, 300, 56) + torre(560, 580, 100, 250);
      t += land([[-10, 590], [250, 570], [500, 584], [750, 570], [1010, 590]]);
      t += P('M40 930C120 880 250 900 330 950C250 990 120 990 40 930Z') + P('M560 960C640 900 800 910 880 960C800 1000 640 1000 560 960Z') + palma(380, 985, 190, -8, 5);
      /* la gente con le palme */
      const who = [{ x: 96, y: 880, h: 400, cloth: true, beard: 1, arms: [[10, 5], [130, 165]], look: 1 }, { x: 760, y: 870, h: 390, veil: true, arms: [[130, 165], [10, 5]], look: -1 }, { x: 906, y: 890, h: 410, hair: 'short', beard: 2, stripes: 5, sash: false, arms: [[130, 165], [14, -50]], look: -1 }];
      who.forEach((w, i) => { const p = fig(w), h = i === 0 ? p.hr : p.hl; t += p.pre + (i < 2 ? palma(h[0], h[1] + 20, 320, i === 0 ? -78 : -102, 4) : ulivo(h[0], h[1] + 20, 300, -100, 4)) + p.post; });
      /* Gesù sull'asinello */
      t += F.donkey(410, 900, 2.9, { blanket: true });
      t += gesu({ x: 406, y: 792, h: 400, pose: 'sit', arms: [[10, -40], [100, 152]] }).all;
      const c = fig({ x: 640, y: 950, h: 250, hd: 1.4, hair: 'curly', arms: [[140, 168], [10, 5]], look: -1 });
      t += c.pre + ulivo(c.hl[0], c.hl[1] + 14, 260, -100, 4) + c.post;
      t += F.tuft(250, 990, 1.1) + F.tuft(520, 992, 1.1);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-folla-palme', title: 'Osanna! La folla con le palme', level: 3, ref: 'Giovanni 12,12-13',
    text: 'Presero dei rami di palma e gli andarono incontro gridando: «Osanna! Benedetto colui che viene nel nome del Signore!».',
    make() {
      let t = A.sun(500, 130, 80, 14, 46) + F.cloud(70, 190, 240, 64) + F.cloud(700, 200, 240, 64);
      t += mura(-10, 1010, 470, 160, 60) + torre(160, 630, 130, 260) + torre(850, 630, 130, 260);
      t += P('M-10 630L1010 630L1010 1010L-10 1010Z');
      const back = [{ x: 230, y: 900, h: 450, cloth: true, beard: 1, mantle: true, arms: [[10, 5], [128, 166]], look: 1 }, { x: 770, y: 900, h: 440, veil: true, arms: [[128, 166], [10, 5]], look: -1 }, { x: 500, y: 880, h: 450, hair: 'short', beard: 2, arms: [[110, 150], [110, 150]], yoke: true }];
      back.forEach((w, i) => { const p = fig(w); t += p.pre + (i === 0 ? palma(p.hr[0], p.hr[1] + 20, 290, -58, 4) : '') + (i === 1 ? palma(p.hl[0], p.hl[1] + 20, 290, -122, 4) : '') + p.post; });
      const kids = [{ x: 110, y: 970, h: 300, hair: 'curly', arms: [[10, 5], [140, 168]], look: 1 }, { x: 370, y: 980, h: 290, hair: 'long', fringe: true, arms: [[140, 168], [20, 30]], look: 1 }, { x: 640, y: 980, h: 290, hair: 'short', arms: [[20, 30], [140, 168]], look: -1 }, { x: 890, y: 970, h: 300, hair: 'curly', arms: [[140, 168], [10, 5]], look: -1 }];
      kids.forEach((w) => { t += fig(Object.assign({ hd: 1.4 }, w)).all; });
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-rami-palma-ulivo', title: 'La palma e l’ulivo', level: 1, ref: 'Giovanni 12,13',
    text: 'I rami benedetti la Domenica delle Palme si portano a casa come segno di pace.',
    make() {
      let t = A.rect(34, 34, 932, 932, 40);
      t += palma(470, 860, 760, -112, 5) + ulivo(530, 860, 740, -66, 6);
      t += F.bow(500, 850, 2.3);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-unzione-betania', title: 'L’unzione a Betania', level: 2, ref: 'Giovanni 12,1-3',
    text: 'Maria prese un profumo prezioso e ne cosparse i piedi di Gesù: tutta la casa si riempì di quel profumo.',
    make() {
      let t = '';
      const win = 'M90 420L90 220A110 110 0 0 1 310 220L310 420Z';
      t += P('M60 440L60 220A140 140 0 0 1 340 220L340 440Z') + P(win) + A.clip(win, A.sun(200, 250, 50, 10, 34) + P(F.smooth([[70, 400], [150, 366], [230, 386], [330, 356]]) + 'L330 440L70 440Z')) + O(win);
      t += O('M-10 640L1010 640') + P('M-10 672L1010 672L1010 1010L-10 1010Z') + O('M-10 780L1010 780M-10 900L1010 900M150 672L90 780M400 672L380 780M650 672L670 780M880 672L940 780M250 780L200 900M520 780L520 900M790 780L840 900M110 900L40 1010M400 900L380 1010M680 900L700 1010M930 900L990 1010');
      /* tavola in fondo e Marta */
      t += A.rect(420, 520, 360, 30, 6) + A.rect(440, 550, 24, 110) + A.rect(736, 550, 24, 110) + pane(520, 520, 0.8) + calice(660, 520, 0.9);
      t += fig({ x: 880, y: 800, h: 400, veil: true, arms: [[14, -60], [14, -60]], look: -1 }).all + P('M830 612L930 612L920 640L840 640Z');
      /* Gesù seduto e Maria in ginocchio */
      t += A.rect(480, 760, 260, 130, 10);
      const g = gesu({ x: 610, y: 900, h: 450, pose: 'sit', arms: [[10, -40], [60, 100]], look: -1, feet: true });
      t += g.all;
      const m = fig({ x: 300, y: 915, h: 430, pose: 'kneel', hair: 'long', arms: [[20, -70], [64, 84]], look: 1 });
      t += m.all + P(`M${n(m.hr[0] - 6)} ${n(m.hr[1] - 6)}C${n(m.hr[0] - 30)} ${n(m.hr[1] - 26)} ${n(m.hr[0] - 16)} ${n(m.hr[1] - 62)} ${n(m.hr[0] + 6)} ${n(m.hr[1] - 68)}L${n(m.hr[0] + 2)} ${n(m.hr[1] - 86)}L${n(m.hr[0] + 34)} ${n(m.hr[1] - 86)}L${n(m.hr[0] + 30)} ${n(m.hr[1] - 68)}C${n(m.hr[0] + 52)} ${n(m.hr[1] - 62)} ${n(m.hr[0] + 66)} ${n(m.hr[1] - 26)} ${n(m.hr[0] + 42)} ${n(m.hr[1] - 6)}Z`);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-ultima-cena', title: 'L’ultima cena', level: 3, ref: 'Luca 22,14-20',
    text: 'Gesù prese il pane, rese grazie, lo spezzò e lo diede ai discepoli: «Fate questo in memoria di me».',
    make() {
      let t = '';
      for (const x of [170, 500, 830]) { const w = `M${x - 100} 360L${x - 100} 200A100 100 0 0 1 ${x + 100} 200L${x + 100} 360Z`; t += P(`M${x - 128} 372L${x - 128} 200A128 128 0 0 1 ${x + 128} 200L${x + 128} 372Z`) + P(w) + A.clip(w, F.stars([[x - 44, 180, 23], [x + 46, 250, 22], [x - 30, 310, 21]])) + O(w); }
      for (const x of [335, 665]) t += O(`M${x} -10L${x} 60`) + P(`M${x - 36} 88C${x - 36} 60 ${x + 36} 60 ${x + 36} 88C${x + 36} 122 ${x + 16} 146 ${x} 146C${x - 16} 146 ${x - 36} 122 ${x - 36} 88Z`) + F.put(F.FLAME, x, 206, 0.56);
      const ap = [{ x: 70, hair: 'short', beard: 1, look: 1 }, { x: 178, cloth: true, beard: 2, look: 1 }, { x: 286, hair: 'curly', look: 1 }, { x: 392, hair: 'long', beard: 1, look: 1 }, { x: 608, hair: 'short', look: -1 }, { x: 714, cloth: true, beard: 1, look: -1 }, { x: 822, hair: 'short', beard: 2, look: -1 }, { x: 930, hair: 'curly', beard: 1, look: -1 }];
      ap.forEach((a, i) => { t += fig(Object.assign({ y: 910, h: 430, arms: false, stripes: i % 3 === 1 ? 4 : 0, sash: false, drape: i % 3 === 2 ? 'l' : undefined, folds: false }, a)).all; });
      const g = gesu({ x: 500, y: 960, h: 500, arms: [[34, -118], [34, -118]] });
      t += g.pre + g.arms + E(500, g.hl[1] - 4, 54, 30) + g.head;
      /* la tavola */
      t += P('M-10 716L1010 716L1010 820L-10 820Z') + P('M-10 820L1010 820L1010 1010L-10 1010Z') + O('M160 820Q172 910 150 1010M420 820Q432 910 410 1010M580 820Q568 910 590 1010M840 820Q828 910 850 1010');
      t += calice(500, 800, 0.95);
      for (const x of [120, 330, 670, 880]) t += E(x, 776, 74, 20) + pane(x, 770, 0.66);
      for (const x of [228, 420, 580, 772]) t += P(`M${x - 24} 728L${x + 24} 728L${x + 17} 792L${x - 17} 792Z`);
      for (let i = 0; i < 9; i++) { const x = 100 + i * 100; t += P(`M${x - 26} 950L${x} 928L${x + 26} 950L${x} 972Z`); }
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-pane-calice', title: 'Il pane e il calice', level: 1, ref: 'Matteo 26,26-28',
    text: '«Prendete e mangiate, questo è il mio corpo». Poi prese il calice e rese grazie.',
    make() {
      let t = A.rays(500, 260, 10, 18, 1600, 0) + C(500, 260, 150);
      t += P('M-10 800Q500 760 1010 800L1010 1010L-10 1010Z');
      t += calice(590, 850, 3.6);
      t += pane(270, 850, 2.5);
      /* uva */
      t += O('M860 560Q850 600 840 620') + F.put(F.LEAF, 856, 590, 1.3, -30);
      t += dots([[796, 650], [856, 650], [916, 650], [826, 702], [886, 702], [856, 754], [796, 754], [916, 754], [826, 806], [886, 806], [856, 858]], 36);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-lavanda-piedi', title: 'La lavanda dei piedi', level: 2, ref: 'Giovanni 13,1-15',
    text: 'Gesù si cinse un asciugamano e lavò i piedi ai discepoli: «Anche voi fate come ho fatto io».',
    make() {
      let t = '';
      const arch = 'M560 520L560 240A150 150 0 0 1 860 240L860 520Z';
      t += P('M526 520L526 240A184 184 0 0 1 894 240L894 520Z') + P(arch) + A.clip(arch, F.moon(760, 220, 54) + F.stars([[640, 200, 22], [660, 360, 21], [800, 400, 21]])) + O(arch);
      t += O('M240 -10L240 80') + P('M200 108C200 80 280 80 280 108C280 144 262 168 240 168C218 168 200 144 200 108Z') + F.put(F.FLAME, 240, 226, 0.56);
      t += O('M-10 640L1010 640') + P('M-10 672L1010 672L1010 1010L-10 1010Z') + O('M-10 800L1010 800M-10 910L1010 910');
      t += fig({ x: 110, y: 850, h: 420, hair: 'short', beard: 2, stripes: 5, sash: false, arms: [[10, 5], [14, -50]], look: 1 }).all + fig({ x: 900, y: 860, h: 410, hair: 'curly', arms: [[14, -50], [10, 5]], look: -1 }).all;
      /* Pietro seduto, il catino, Gesù in ginocchio */
      t += A.rect(600, 760, 250, 150, 10);
      t += fig({ x: 720, y: 880, h: 450, pose: 'sit', cloth: true, beard: 1, mantle: true, arms: [[10, -30], [70, 140]], look: -1, feet: false }).all;
      t += P('M520 900C520 950 560 980 640 980C720 980 760 950 760 900Z') + E(640, 900, 120, 26) + O('M560 906Q600 918 640 908Q690 896 720 908');
      const g = gesu({ x: 330, y: 930, h: 440, pose: 'kneel', drape: undefined, arms: [[20, -60], [62, 86]], look: 1 });
      t += g.all + P(`M${n(g.hr[0] - 10)} ${n(g.hr[1] - 6)}L${n(g.hr[0] + 60)} ${n(g.hr[1] - 12)}L${n(g.hr[0] + 70)} ${n(g.hr[1] + 96)}L${n(g.hr[0] + 44)} ${n(g.hr[1] + 80)}L${n(g.hr[0] + 24)} ${n(g.hr[1] + 100)}L${n(g.hr[0] + 2)} ${n(g.hr[1] + 82)}Z`);
      t += P('M110 990C96 960 104 930 122 918L118 900L170 900L166 918C184 930 192 960 178 990Z') + A.band('M178 940C214 936 214 976 180 972', 10);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-orto-ulivi', title: 'Nell’orto degli ulivi', level: 2, ref: 'Matteo 26,36-41',
    text: 'Nel Getsemani Gesù pregava: «Padre, non la mia ma la tua volontà». I discepoli, stanchi, si erano addormentati.',
    make() {
      let t = P('M640 -10L820 -10L760 470L520 470Z') + F.moon(160, 150, 70);
      t += F.stars([[330, 80, 22], [470, 190, 21], [60, 330, 21], [930, 250, 22], [900, 90, 22], [300, 300, 20]]);
      t += land([[-10, 470], [250, 420], [520, 460], [780, 410], [1010, 450]]);
      t += mura(-10, 420, 400, 70, 30) + torre(120, 470, 80, 130);
      t += F.olive(880, 560, 2.2) + F.olive(520, 540, 1.7) + F.olive(250, 600, 2.0);
      t += land([[-10, 640], [250, 600], [520, 630], [780, 596], [1010, 640]]);
      /* Gesù in preghiera alla roccia */
      t += F.rock(760, 880, 300, 190);
      t += gesu({ x: 600, y: 900, h: 440, pose: 'kneel', pray: true, drape: undefined }).all;
      /* i tre discepoli addormentati */
      t += fig({ x: 110, y: 930, h: 360, pose: 'sit', hair: 'short', beard: 1, arms: [[10, -10], [10, -10]], eyes: 'closed', tilt: -2, mouth: 'none' }).all;
      t += fig({ x: 280, y: 960, h: 360, pose: 'sit', cloth: true, beard: 2, mantle: true, arms: [[10, -10], [10, -10]], eyes: 'closed', tilt: 2, mouth: 'none' }).all;
      t += fig({ x: 440, y: 985, h: 330, pose: 'sit', hair: 'curly', arms: [[10, -10], [10, -10]], eyes: 'closed', tilt: -1.5, mouth: 'none' }).all;
      t += F.tuft(900, 985, 1.3) + F.tuft(700, 990, 1.1) + F.rock(960, 1000, 100, 60);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-gallo-pietro', title: 'Il gallo di Pietro', level: 1, ref: 'Matteo 26,74-75',
    text: 'Quando il gallo cantò, Pietro si ricordò delle parole di Gesù e pianse. Gesù lo perdonò.',
    make() {
      let t = A.rays(180, 700, 12, 8, 1600, 0) + C(180, 700, 150);
      t += P('M-10 760L1010 760L1010 1010L-10 1010Z') + O('M-10 880L1010 880M200 760L200 880M520 760L520 880M840 760L840 880M60 880L60 1010M370 880L370 1010M690 880L690 1010');
      /* coda, zampe, corpo */
      for (const [a, l] of [[-150, 3.6], [-128, 4.0], [-104, 3.6], [-80, 3.0]]) t += F.put(F.LEAF, 560, 560, l, a);
      t += A.band('M560 640L560 750M540 760L560 750L590 760M640 640L650 750M630 760L650 750L680 760', 12);
      t += P('M470 500C470 420 560 400 640 420C680 360 690 300 700 250C720 200 800 200 810 260C820 330 800 420 780 500C760 600 680 670 580 670C510 670 470 600 470 500Z');
      t += P('M520 500C560 460 660 470 690 540C650 610 560 620 520 560Z') + TH(O('M560 520Q610 520 640 550'), 4);
      t += P('M700 226C690 190 720 170 736 196C744 160 780 160 780 198C800 176 826 196 812 232Z');
      t += P('M806 262L880 280L808 304Z') + P('M770 310C760 350 780 380 800 370C812 350 806 326 796 308Z') + A.dot(766, 262, 10);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-corona-chiodi', title: 'La corona di spine e i chiodi', level: 1, ref: 'Giovanni 19,2',
    text: 'I segni della passione di Gesù: li guardiamo in silenzio, con riconoscenza.',
    make() {
      const cx = 500, cy = 400;
      let t = A.rays(cx, cy, 10, 18, 1600, 0) + C(cx, cy, 350);
      t += P('M-10 800Q500 750 1010 800L1010 1010L-10 1010Z');
      /* corona intrecciata */
      const q = (a, rx, ry) => n(cx + Math.cos(a) * rx) + ' ' + n(cy + Math.sin(a) * ry);
      let sp = '';
      for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; sp += `M${q(a, 262, 168)}L${q(a + 0.16, 318, 214)}M${q(a + 0.22, 166, 92)}L${q(a + 0.34, 128, 62)}`; }
      t += O(sp) + E(cx, cy, 264, 170) + E(cx, cy, 168, 94);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; t += O(`M${q(a, 264, 170)}Q${q(a + 0.3, 222, 136)} ${q(a + 0.42, 168, 94)}`); }
      /* i tre chiodi */
      for (const [x, y, a] of [[330, 880, -16], [500, 900, 0], [670, 880, 16]]) t += F.rot(P(`M${x - 17} ${y - 96}L${x + 17} ${y - 96}L${x} ${y + 84}Z`) + A.rect(x - 36, y - 120, 72, 28, 6), a, x, y);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-via-croce', title: 'La via della croce', level: 2, ref: 'Giovanni 19,17',
    text: 'Gesù, portando la croce, si avviò verso il luogo detto Calvario. Lo fece per amore nostro.',
    make() {
      let t = F.cloud(80, 170, 260, 70) + F.cloud(620, 130, 280, 76) + F.cloud(380, 250, 200, 54);
      t += mura(-10, 520, 330, 220) + torre(300, 550, 190, 300, 54) + torre(70, 550, 110, 280);
      t += land([[430, 560], [620, 470], [800, 430], [1010, 450]]);
      t += land([[-10, 600], [250, 570], [520, 590], [780, 560], [1010, 590]]);
      t += P('M300 560C330 640 250 700 300 760L560 760C520 700 470 640 420 560Z');
      t += land([[-10, 780], [250, 750], [520, 770], [780, 746], [1010, 770]]);
      /* le donne */
      t += fig({ x: 830, y: 900, h: 400, veil: true, arms: [[20, -130], [10, 5]], eyes: 'closed', mouth: 'none', look: -1 }).all;
      t += fig({ x: 940, y: 930, h: 380, veil: true, pray: true, eyes: 'closed', mouth: 'none' }).all;
      /* Gesù con la croce */
      t += F.rot(croce(470, 250, 700, 420, 62), 24, 470, 600);
      t += gesu({ x: 440, y: 930, h: 460, arms: [[30, -100], [96, 150]], eyes: 'closed', mouth: 'none', look: 1, drape: undefined }).all;
      for (const [x, y, rx, ry] of [[120, 940, 40, 22], [240, 980, 30, 18], [660, 975, 34, 20], [60, 995, 30, 14]]) t += E(x, y, rx, ry);
      t += F.tuft(180, 880, 1.2) + F.tuft(700, 900, 1.1);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-simone-cirene', title: 'Simone di Cirene', level: 2, ref: 'Luca 23,26',
    text: 'Un uomo che tornava dai campi, Simone di Cirene, aiutò Gesù a portare la croce.',
    make() {
      let t = A.sun(860, 130, 60, 12, 42) + F.cloud(120, 190, 280, 76) + F.cloud(500, 130, 220, 60);
      t += land([[-10, 500], [200, 440], [420, 480], [640, 420], [860, 470], [1010, 440]]);
      t += mura(-10, 300, 420, 90, 34) + torre(150, 510, 90, 170);
      t += F.olive(900, 560, 1.5) + F.cypress(700, 500, 56, 170);
      t += land([[-10, 640], [250, 600], [520, 630], [780, 596], [1010, 640]]);
      t += land([[-10, 800], [250, 770], [520, 790], [780, 766], [1010, 790]]);
      /* la croce portata in due */
      const sc = fig({ x: 250, y: 940, h: 440, legs: true, cloth: true, beard: 1, arms: [[10, 5], [10, 5]], look: 1 });
      t += sc.pre + F.rot(croce(480, 330, 760, 400, 60), 62, 480, 640) + sc.post;
      t += gesu({ x: 706, y: 930, h: 450, arms: [[10, 5], [70, 160, 14, 12]], eyes: 'closed', mouth: 'none', look: -1, drape: undefined }).all;
      for (const [x, y, rx, ry] of [[480, 965, 36, 20], [860, 975, 34, 18], [100, 985, 30, 16]]) t += E(x, y, rx, ry);
      t += F.tuft(560, 900, 1.2) + F.tuft(930, 900, 1.2);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-tre-croci', title: 'Le tre croci al tramonto', level: 2, ref: 'Luca 23,33-34',
    text: 'Sul Calvario Gesù disse: «Padre, perdona loro». Poi il cielo si fece scuro e tutto tacque.',
    make() {
      let t = A.rays(500, 640, 14, 0, 1600, 0) + C(500, 640, 260) + C(500, 640, 170);
      t += F.cloud(40, 250, 300, 80) + F.cloud(660, 210, 300, 80) + F.cloud(360, 130, 240, 60);
      t += mura(-10, 260, 600, 60, 30) + torre(110, 660, 80, 110);
      t += croce(500, 190, 520, 280, 56) + croce(230, 380, 360, 190, 44) + croce(770, 380, 360, 190, 44);
      t += P('M-10 860C200 720 320 640 500 640C680 640 800 720 1010 860L1010 1010L-10 1010Z');
      t += land([[-10, 930], [250, 900], [520, 925], [780, 900], [1010, 930]]);
      t += F.rock(330, 824, 120, 60) + F.rock(690, 830, 110, 54) + F.rock(500, 760, 90, 44) + F.tuft(120, 990, 1.3) + F.tuft(880, 992, 1.3) + F.tuft(500, 996, 1.1);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'pasqua-maria-giovanni', title: 'Maria e Giovanni ai piedi della croce', level: 2, ref: 'Giovanni 19,25-27',
    text: 'Dalla croce Gesù affidò sua madre al discepolo Giovanni: «Ecco tua madre».',
    make() {
      let t = C(820, 150, 86) + F.cloud(620, 250, 330, 90) + F.cloud(40, 190, 300, 84) + F.cloud(300, 120, 220, 60);
      t += mura(-10, 240, 640, 60, 30) + torre(110, 700, 80, 110);
      t += P('M-10 900C150 760 330 700 500 700C670 700 850 760 1010 900L1010 1010L-10 1010Z');
      t += croce(500, 80, 700, 500, 66) + A.rect(456, 100, 88, 50, 6) + A.rect(446, 690, 108, 28, 6);
      t += gesu({ x: 500, y: 664, h: 440, arms: [[90, 90, 16, 15], [90, 90, 16, 15]], eyes: 'closed', mouth: 'none', drape: undefined, feet: true, tilt: -1 }).all;
      t += fig({ x: 220, y: 940, h: 420, veil: 'long', halo: true, pray: true, eyes: 'closed', mouth: 'none' }).all;
      t += fig({ x: 780, y: 940, h: 430, hair: 'short', drape: 'l', arms: [[20, -70], [10, 5]], look: -1, mouth: 'none' }).all;
      t += F.rock(420, 990, 110, 50) + F.rock(600, 996, 90, 40) + F.tuft(60, 985, 1.2) + F.tuft(940, 985, 1.2);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-sepolcro-chiuso', title: 'Il sepolcro chiuso', level: 1, ref: 'Matteo 27,59-60',
    text: 'Deposero Gesù in un sepolcro nuovo, scavato nella roccia, e rotolarono una grande pietra all’entrata.',
    make() {
      let t = C(170, 330, 110) + F.cloud(320, 190, 300, 80) + F.cloud(660, 260, 260, 70);
      t += land([[-10, 470], [250, 400], [520, 440], [780, 390], [1010, 430]]);
      t += F.cypress(110, 600, 90, 300) + F.cypress(900, 590, 84, 280);
      t += land([[-10, 640], [250, 600], [520, 620], [780, 596], [1010, 640]]);
      t += sepolcro(500, 840, 2.2, {});
      t += land([[-10, 850], [250, 826], [500, 840], [750, 826], [1010, 850]]);
      t += P(A.scallop(150, 880, 110, 60, 9)) + P(A.scallop(860, 884, 110, 60, 9)) + F.tuft(380, 980, 1.6) + F.tuft(640, 985, 1.5);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-alba', title: 'L’alba di Pasqua', level: 2, ref: 'Marco 16,2',
    text: 'Di buon mattino, il primo giorno della settimana, al levare del sole: è il giorno della risurrezione.',
    make() {
      let t = alba(500, 470, 190, 16);
      t += A.dove(250, 200, 0.5) + A.dove(790, 260, 0.44, true);
      t += land([[-10, 470], [200, 420], [420, 462], [600, 462], [800, 410], [1010, 450]]);
      for (const [x, s] of [[120, 1], [170, 0.74], [72, 0.74]]) t += croce(x, 420 - 120 * s, 120 * s, 62 * s, 15 * s);
      t += sepolcro(820, 600, 1.2, { stone: [110, 30] });
      t += land([[-10, 640], [250, 600], [520, 630], [780, 600], [1010, 640]]);
      t += P('M700 640C660 720 520 760 540 860C550 920 600 960 620 1010L360 1010C330 950 300 900 320 830C350 730 560 720 640 620Z');
      t += F.olive(160, 760, 1.5);
      for (const [x, y, s] of [[90, 900, 1.4], [230, 930, 1.2], [760, 900, 1.4], [900, 930, 1.3]]) t += tulipano(x, y, s, 90);
      t += margherita(680, 940, 46, 9, 70) + margherita(840, 800, 40, 9, 60) + margherita(310, 820, 40, 9, 60);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-tomba-vuota', title: 'La tomba vuota', level: 2, ref: 'Giovanni 20,6-7',
    text: 'Nel sepolcro c’erano solo i teli posati e il sudario piegato in un luogo a parte. Gesù è risorto!',
    make() {
      let t = P('M-10 -10L1010 -10L1010 1010L-10 1010Z');
      t += TH(O('M80 200Q130 170 170 200M820 140Q870 120 900 160M60 620Q100 600 130 640M880 560Q920 540 950 580M400 70Q450 50 490 80'), 4);
      const door = 'M180 900L180 470A320 320 0 0 1 820 470L820 900Z';
      t += P(door) + A.clip(door, A.rays(500, 250, 12, 15, 900, 0) + C(500, 250, 120)) + O(door);
      /* la pietra dove era deposto, con i teli */
      t += P('M250 900L300 700L700 700L750 900Z') + A.rect(290, 660, 420, 44, 8);
      t += P('M320 660C340 620 400 640 440 624C500 600 560 640 620 622C660 610 690 630 690 660Z') + TH(O('M380 652Q440 630 500 648M540 644Q590 626 640 646'), 3.2);
      t += A.rect(330, 596, 130, 44, 12) + O('M330 618L460 618');
      t += P('M690 660C720 700 700 760 730 800L680 820C650 770 660 720 640 660Z');
      t += P('M-10 900L1010 900L1010 1010L-10 1010Z') + C(900, 860, 130) + TH(O('M830 820Q870 790 920 806M860 910Q910 930 960 900'), 4);
      for (const [x, s] of [[60, 1.5], [150, 1.2]]) t += O(`M${x} 1000L${x} ${900 - 30 * s}`) + F.lily(x, 900 - 30 * s, s);
      t += O('M162 800L162 470A338 338 0 0 1 838 470L838 660');
      for (let i = 0; i < 9; i++) { const a = PI + ((i + 0.5) / 9) * PI, x = 500 + Math.cos(a) * 338, y = 470 + Math.sin(a) * 338; t += F.leaf(x, y, 110, (a * 180) / PI + (i % 2 ? 24 : -24)); }
      t += F.leaf(162, 620, 110, 200) + F.leaf(162, 760, 110, 160) + F.leaf(838, 620, 110, -20) + farfalla(120, 120, 1.0, -20) + farfalla(880, 110, 1.0, 20) + fiore(320, 960, 40) + fiore(560, 965, 40) + fiore(720, 960, 36);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'pasqua-angelo-pietra', title: 'L’angelo sulla pietra', level: 2, ref: 'Matteo 28,2-6',
    text: 'Un angelo rotolò la pietra e vi si sedette sopra: «Non abbiate paura. Non è qui: è risorto!».',
    make() {
      let t = alba(640, 400, 250, 14);
      t += land([[-10, 560], [250, 520], [520, 550], [780, 510], [1010, 550]]);
      t += sepolcro(230, 800, 2.0, { stone: false });
      t += land([[-10, 800], [250, 780], [500, 794], [750, 780], [1010, 800]]);
      t += C(640, 800, 170) + TH(O('M540 740Q590 700 650 716M600 880Q660 900 720 870M730 760Q760 790 750 830'), 4);
      t += fig({ x: 640, y: 790, h: 460, pose: 'sit', hair: 'curly', halo: true, wings: 'up', yoke: true, arms: [[10, -40], [100, 158]], look: -1, feet: true }).all;
      for (const [x, y, s] of [[440, 940, 1.3], [900, 920, 1.4], [820, 960, 1.1]]) t += tulipano(x, y, s, 60);
      t += margherita(80, 940, 44, 9, 60) + margherita(340, 960, 38, 9, 40) + F.tuft(560, 990, 1.2);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-donne-sepolcro', title: 'Le donne al sepolcro', level: 3, ref: 'Marco 16,1-4',
    text: 'All’alba le donne andarono al sepolcro con gli oli profumati. E videro che la pietra era già stata rotolata via.',
    make() {
      let t = alba(160, 420, 150, 14);
      t += A.dove(520, 150, 0.42) + F.cloud(660, 190, 240, 64);
      t += land([[-10, 440], [220, 400], [450, 430], [700, 380], [1010, 420]]);
      t += F.cypress(560, 470, 56, 170) + F.cypress(630, 460, 46, 130) + F.olive(420, 470, 0.9);
      t += sepolcro(840, 560, 1.25, { stone: [112, 30] });
      t += land([[-10, 590], [250, 560], [520, 580], [780, 556], [1010, 590]]);
      t += P('M800 580C740 640 600 660 560 740L260 740C330 650 560 610 700 560Z');
      t += land([[-10, 760], [250, 740], [520, 756], [780, 736], [1010, 760]]);
      const w = [{ x: 190, h: 410, veil: 'long', v: 'mirra' }, { x: 430, h: 420, veil: true, mantle: true, v: 'incenso' }, { x: 670, h: 400, veil: 'long', v: 'mirra' }];
      w.forEach((o, i) => { const p = fig(Object.assign({ y: 930 - (i === 1 ? 0 : 14), arms: [[14, -48], [14, -48]], look: 1 }, o)); t += p.all + F.gift(o.x, p.hl[1] + 20, 1.6, o.v); });
      for (const [x, y, s] of [[60, 960, 1.2], [310, 975, 1.1], [560, 975, 1.1], [820, 950, 1.3], [930, 970, 1.1]]) t += tulipano(x, y, s, 36);
      t += margherita(880, 800, 40, 9, 50) + margherita(780, 850, 34, 9, 40) + F.rock(960, 880, 90, 50);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-maddalena', title: 'Maria Maddalena nel giardino', level: 2, ref: 'Giovanni 20,11-18',
    text: 'Gesù la chiamò per nome: «Maria!». Lei lo riconobbe e corse ad annunciare: «Ho visto il Signore!».',
    make() {
      let t = alba(760, 330, 150, 14);
      t += land([[-10, 520], [250, 470], [520, 510], [780, 460], [1010, 500]]);
      t += sepolcro(170, 640, 1.3, { stone: [112, 30] }) + F.olive(900, 620, 1.7);
      t += land([[-10, 660], [250, 630], [520, 650], [780, 626], [1010, 660]]);
      t += gesu({ x: 640, y: 920, h: 480, arms: [[56, 96], [10, 5]], look: -1 }).all;
      t += fig({ x: 300, y: 940, h: 440, pose: 'kneel', hair: 'long', fringe: true, mantle: true, arms: [[20, -60], [80, 130]], look: 1 }).all;
      for (const [x, y, s] of [[80, 900, 1.3], [470, 960, 1.2], [860, 930, 1.4], [950, 960, 1.1]]) t += tulipano(x, y, s, 50);
      t += margherita(780, 960, 40, 9, 30) + margherita(160, 980, 36, 9, 20) + F.tuft(560, 990, 1.2);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-pietro-giovanni', title: 'Pietro e Giovanni corrono al sepolcro', level: 2, ref: 'Giovanni 20,3-4',
    text: 'Correvano insieme tutti e due. Giovanni corse più veloce e giunse per primo al sepolcro.',
    make() {
      let t = alba(180, 380, 130, 12);
      t += F.cloud(520, 170, 240, 64) + A.dove(400, 300, 0.36);
      t += land([[-10, 450], [250, 400], [520, 440], [780, 390], [1010, 430]]);
      t += sepolcro(860, 560, 1.2, { stone: [-116, 30] }) + F.cypress(650, 470, 50, 150);
      t += land([[-10, 600], [250, 570], [520, 590], [780, 566], [1010, 600]]);
      t += P('M830 580C760 640 620 650 560 730C520 800 560 900 520 1010L120 1010C200 900 260 760 420 680C540 620 660 620 740 570Z');
      t += F.rot(fig({ x: 300, y: 930, h: 440, legs: true, cloth: true, beard: 1, mantle: true, arms: [[50, -60], [60, 120]], look: 1 }).all, 6, 300, 930);
      t += F.rot(fig({ x: 620, y: 880, h: 400, legs: true, hair: 'short', arms: [[60, 120], [50, -60]], look: 1 }).all, 8, 620, 880);
      t += F.cloud(110, 960, 130, 40) + F.cloud(430, 930, 110, 34);
      t += tulipano(880, 900, 1.3, 60) + tulipano(950, 950, 1.1, 40) + margherita(800, 960, 40, 9, 30) + F.tuft(60, 880, 1.2);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-emmaus', title: 'I discepoli di Emmaus', level: 3, ref: 'Luca 24,28-32',
    text: 'A tavola Gesù spezzò il pane: allora i due discepoli lo riconobbero. «Non ardeva forse il nostro cuore?».',
    make() {
      let t = A.rays(500, 300, 14, 0, 1600, 0) + C(500, 300, 220);
      const win = 'M70 420L70 210A90 90 0 0 1 250 210L250 420Z';
      t += P('M44 440L44 210A116 116 0 0 1 276 210L276 440Z') + P(win) + A.clip(win, A.sun(160, 300, 40, 10, 28) + P(F.smooth([[60, 400], [130, 366], [200, 390], [260, 360]]) + 'L260 440L60 440Z')) + O(win);
      t += A.rect(730, 250, 230, 22, 5) + P('M760 250C748 228 754 204 768 196L766 182L800 182L798 196C812 204 818 228 806 250Z') + P('M850 214L940 214C940 236 928 250 912 250L878 250C862 250 850 236 850 214Z');
      t += O('M-10 560L1010 560');
      t += fig({ x: 190, y: 940, h: 440, cloth: true, beard: 2, mantle: true, arms: [[112, 152], [36, -106]], look: 1 }).all;
      t += fig({ x: 810, y: 940, h: 440, hair: 'short', beard: 1, stripes: 5, sash: false, arms: [[36, -106], [112, 152]], look: -1 }).all;
      const g = gesu({ x: 500, y: 930, h: 500, arms: [[40, -112], [40, -112]] });
      t += g.pre + g.arms + P(`M${n(g.hl[0] - 70)} ${n(g.hl[1] + 6)}C${n(g.hl[0] - 70)} ${n(g.hl[1] - 40)} ${n(g.hl[0] - 6)} ${n(g.hl[1] - 44)} ${n(g.hl[0] - 2)} ${n(g.hl[1] - 4)}L${n(g.hl[0] - 12)} ${n(g.hl[1] + 16)}Z`) + P(`M${n(g.hr[0] + 70)} ${n(g.hr[1] + 6)}C${n(g.hr[0] + 70)} ${n(g.hr[1] - 40)} ${n(g.hr[0] + 6)} ${n(g.hr[1] - 44)} ${n(g.hr[0] + 2)} ${n(g.hr[1] - 4)}L${n(g.hr[0] + 12)} ${n(g.hr[1] + 16)}Z`) + g.head;
      /* tavola */
      t += P('M60 740L940 740L1010 840L-10 840Z') + P('M-10 840L1010 840L1010 1010L-10 1010Z') + O('M200 840Q212 920 190 1010M500 840L500 1010M800 840Q788 920 810 1010');
      for (let i = 0; i < 9; i++) { const x = 100 + i * 100; t += P(`M${x - 26} 930L${x} 908L${x + 26} 930L${x} 952Z`); }
      t += E(500, 790, 120, 28) + A.fish(500, 782, 1.2) + calice(330, 820, 0.8) + calice(670, 820, 0.8);
      t += P('M140 820C126 792 134 764 150 752L146 734L196 734L192 752C208 764 216 792 202 820Z') + E(840, 800, 76, 20) + pane(840, 794, 0.66);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-risorto-discepoli', title: 'Gesù risorto tra i discepoli', level: 3, ref: 'Giovanni 20,19-20',
    text: 'La sera di Pasqua Gesù venne in mezzo a loro, a porte chiuse, e disse: «Pace a voi!». E i discepoli gioirono.',
    make() {
      let t = A.rays(500, 330, 16, 11.25, 1600, 0) + C(500, 330, 250);
      t += A.rect(60, 150, 170, 420, 0) + O('M60 290L230 290M60 430L230 430M145 150L145 570') + A.rect(120, 340, 50, 40, 8);
      t += A.rect(770, 150, 170, 420, 0) + O('M770 290L940 290M770 430L940 430M855 150L855 570') + A.rect(830, 340, 50, 40, 8);
      t += O('M-10 590L1010 590') + P('M-10 622L1010 622L1010 1010L-10 1010Z') + O('M-10 740L1010 740M-10 870L1010 870M120 622L60 740M380 622L350 740M620 622L650 740M880 622L940 740M220 740L160 870M500 740L500 870M780 740L840 870M90 870L20 1010M380 870L350 1010M620 870L650 1010M910 870L980 1010');
      const ds = [{ x: 90, y: 870, h: 390, hair: 'short', beard: 1, arms: [[10, 5], [110, 150]], look: 1 }, { x: 910, y: 870, h: 390, cloth: true, beard: 2, arms: [[110, 150], [10, 5]], look: -1 }, { x: 250, y: 900, h: 380, hair: 'curly', arms: [[14, -60], [14, -60]], look: 1, stripes: 4, sash: false }, { x: 750, y: 900, h: 380, hair: 'long', beard: 1, pray: true, look: -1 }];
      ds.forEach((d) => { t += fig(d).all; });
      t += gesu({ x: 500, y: 900, h: 540, arms: [[56, 96], [56, 96]] }).all;
      t += fig({ x: 190, y: 985, h: 360, pose: 'kneel', cloth: true, beard: 1, mantle: true, pray: true, look: 1 }).all;
      t += fig({ x: 810, y: 985, h: 360, pose: 'kneel', flip: true, hair: 'short', beard: 2, arms: [[112, 152], [36, -106]], look: 1 }).all;
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-tommaso', title: 'Tommaso crede', level: 2, ref: 'Giovanni 20,24-29',
    text: 'Tommaso disse: «Mio Signore e mio Dio!». E Gesù: «Beati quelli che non hanno visto e hanno creduto».',
    make() {
      let t = '';
      const arch = 'M300 600L300 300A200 200 0 0 1 700 300L700 600Z';
      t += P('M262 600L262 300A238 238 0 0 1 738 300L738 600Z') + P(arch) + A.clip(arch, A.rays(500, 300, 12, 15, 700, 0)) + O(arch);
      for (const x of [130, 870]) t += O(`M${x} -10L${x} 90`) + P(`M${x - 36} 118C${x - 36} 90 ${x + 36} 90 ${x + 36} 118C${x + 36} 152 ${x + 16} 176 ${x} 176C${x - 16} 176 ${x - 36} 152 ${x - 36} 118Z`) + F.put(F.FLAME, x, 236, 0.56);
      t += O('M-10 600L1010 600') + P('M-10 632L1010 632L1010 1010L-10 1010Z') + O('M-10 760L1010 760M-10 890L1010 890M200 632L150 760M500 632L500 760M800 632L850 760M330 760L300 890M680 760L710 890');
      t += fig({ x: 110, y: 860, h: 400, hair: 'curly', arms: [[14, -60], [10, 5]], look: 1 }).all + fig({ x: 900, y: 870, h: 410, cloth: true, beard: 2, mantle: true, pray: true, look: -1 }).all;
      t += gesu({ x: 600, y: 900, h: 520, arms: [[64, 100], [10, 5]], look: -1 }).all;
      t += fig({ x: 310, y: 940, h: 440, pose: 'kneel', hair: 'short', beard: 1, mantle: true, arms: [[20, -60], [84, 120]], look: 1 }).all;
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-pesca-lago', title: 'La pesca sul lago', level: 3, ref: 'Giovanni 21,4-8',
    text: '«Gettate la rete dalla parte destra». La gettarono e non riuscivano più a tirarla su per la grande quantità di pesci.',
    make() {
      let t = alba(760, 330, 130, 14);
      t += A.dove(250, 150, 0.42) + F.cloud(420, 200, 220, 60);
      t += land([[-10, 400], [200, 350], [420, 390], [640, 330], [860, 360], [1010, 340]], 470);
      t += A.waves(450, 14, 110, 1010);
      /* Gesù sulla riva lontana */
      t += P('M700 470C760 420 900 410 1010 430L1010 520L700 520Z') + gesu({ x: 860, y: 500, h: 200, arms: [[100, 150], [10, 5]], drape: undefined }).all;
      t += A.waves(540, 18, 130, 1010, 40);
      const inside = fig({ x: 300, y: 780, h: 330, hair: 'short', beard: 1, arms: [[40, 80], [40, 80]], look: 1, feet: false }).all + fig({ x: 460, y: 770, h: 340, cloth: true, beard: 2, arms: [[110, 150], [10, 5]], look: 1, feet: false }).all + fig({ x: 610, y: 780, h: 320, hair: 'curly', arms: [[10, 5], [60, 60]], look: 1, feet: false }).all;
      t += barca(450, 720, 1.5, inside);
      /* la rete con i pesci */
      const net = 'M660 700C700 760 720 860 800 900C900 940 960 860 940 780C920 720 860 700 780 690Z';
      t += P(net) + A.clip(net, O('M640 760L960 760M660 830L960 830M720 680L720 940M800 680L800 940M880 680L880 940')) + O(net);
      t += A.fish(800, 790, 1.0) + A.fish(860, 850, 0.9, true);
      t += A.waves(800, 22, 130, 1010) + A.waves(880, 22, 130, 1010, 60) + A.waves(950, 22, 130, 1010, 20);
      t += A.fish(160, 930, 1.1) + A.fish(420, 960, 0.9, true) + A.fish(640, 990, 0.8);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-colazione-riva', title: 'La colazione sulla riva', level: 2, ref: 'Giovanni 21,9-13',
    text: 'Sulla riva Gesù aveva preparato un fuoco con del pesce e del pane: «Venite a mangiare».',
    make() {
      let t = alba(200, 300, 120, 12);
      t += F.cloud(560, 150, 240, 64);
      t += land([[-10, 330], [200, 290], [420, 320], [640, 270], [860, 300], [1010, 280]], 400);
      t += A.waves(370, 14, 110, 1010) + A.waves(450, 16, 120, 1010, 50);
      t += barca(250, 520, 1.0, '');
      t += land([[-10, 600], [250, 570], [520, 590], [780, 560], [1010, 590]]);
      t += gesu({ x: 700, y: 900, h: 480, arms: [[60, 96], [10, 5]], look: -1 }).all;
      t += fig({ x: 300, y: 930, h: 420, pose: 'kneel', cloth: true, beard: 1, arms: [[20, -60], [70, 110]], look: 1 }).all;
      t += fig({ x: 110, y: 880, h: 390, hair: 'curly', arms: [[14, -60], [10, 5]], look: 1 }).all + fig({ x: 900, y: 890, h: 400, hair: 'short', beard: 2, stripes: 5, sash: false, arms: [[14, -50], [14, -50]], look: -1 }).all;
      /* il fuoco con i pesci, il pane */
      t += F.fire(500, 960, 1.15) + A.fish(430, 800, 0.8) + A.fish(560, 790, 0.8, true);
      t += E(500, 824, 150, 16) + E(640, 964, 80, 22) + pane(640, 958, 0.7);
      for (const [x, y, rx, ry] of [[380, 985, 34, 18], [760, 985, 30, 16]]) t += E(x, y, rx, ry);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-ascensione', title: 'L’Ascensione', level: 3, ref: 'Atti 1,9-11 · Matteo 28,20',
    text: 'Gesù fu elevato in alto e una nube lo sottrasse ai loro occhi. «Io sono con voi tutti i giorni».',
    make() {
      let t = A.rays(500, 240, 16, 11.25, 1600, 0) + C(500, 240, 230);
      t += gesu({ x: 500, y: 430, h: 400, arms: [[60, 110], [60, 110]], feet: false }).all;
      t += F.cloud(310, 470, 380, 110);
      t += F.cloud(40, 250, 220, 60) + F.cloud(740, 230, 220, 60);
      for (const [x, fl] of [[130, false], [870, true]]) t += fig({ x, y: 640, h: 330, hair: 'short', wings: 'up', arms: fl ? [[110, 160], [10, 5]] : [[10, 5], [110, 160]], look: fl ? -1 : 1, feet: false }).all + F.cloud(x - 110, 668, 220, 60);
      t += land([[-10, 760], [250, 690], [500, 670], [750, 690], [1010, 760]]);
      t += F.olive(60, 800, 1.3) + F.olive(940, 800, 1.3);
      const ds = [{ x: 230, y: 950, h: 360, hair: 'short', beard: 1, arms: [[120, 160], [10, 5]], look: 1 }, { x: 370, y: 900, h: 350, cloth: true, beard: 2, arms: [[10, 5], [120, 160]], look: 1 }, { x: 500, y: 960, h: 350, veil: 'long', halo: true, pray: true }, { x: 630, y: 900, h: 350, hair: 'curly', arms: [[120, 160], [10, 5]], look: -1 }, { x: 770, y: 950, h: 360, hair: 'long', beard: 1, arms: [[10, 5], [120, 160]], look: -1 }];
      ds.sort((a, b) => a.y - b.y).forEach((d) => { t += fig(d).all; });
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-agnello', title: 'L’agnello pasquale', level: 2, ref: 'Giovanni 1,29',
    text: '«Ecco l’agnello di Dio, colui che toglie il peccato del mondo».',
    make() {
      let t = alba(500, 420, 330, 14);
      t += land([[-10, 800], [250, 770], [500, 786], [750, 770], [1010, 800]]);
      /* stendardo */
      t += A.band('M610 860L720 170', 16) + P('M700 150L700 110L680 110L680 90L700 90L700 60L722 60L722 90L742 90L742 110L722 110L722 150Z');
      t += P('M716 200L960 230L900 320L950 420L690 370Z') + P('M790 250L830 256L826 290L870 296L866 330L822 324L818 372L780 366L784 318L746 312L750 280L788 286Z');
      t += C(606, 478, 110);
      t += F.sheep(470, 860, 5.2);
      for (const [x, y, s] of [[90, 900, 1.4], [200, 950, 1.2], [860, 920, 1.4], [940, 960, 1.1]]) t += tulipano(x, y, s, 50);
      t += margherita(330, 960, 40, 9, 30) + margherita(700, 965, 38, 9, 26);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'pasqua-croce-fiorita', title: 'La croce fiorita', level: 2, ref: 'Giovanni 12,24',
    text: 'Dalla croce nasce la vita nuova: a Pasqua la croce si riempie di fiori.',
    make() {
      let t = alba(500, 380, 300, 12);
      t += land([[-10, 830], [250, 800], [500, 816], [750, 800], [1010, 830]]);
      t += croce(500, 90, 770, 520, 96);
      /* tralcio */
      t += A.band('M470 850C380 760 600 700 500 600C420 520 590 470 500 360', 14);
      for (const [x, y, a] of [[430, 770, 200], [560, 700, -20], [450, 590, 190], [560, 500, -30], [460, 420, 200]]) t += F.leaf(x, y, 100, a);
      t += margherita(500, 320, 74, 10) + fiore(280, 320, 50) + fiore(720, 320, 50) + fiore(500, 150, 44) + fiore(500, 690, 44);
      for (const [x, y, s] of [[110, 900, 1.5], [230, 950, 1.2], [780, 950, 1.2], [900, 900, 1.5]]) t += tulipano(x, y, s, 60);
      t += margherita(350, 950, 44, 9, 40) + margherita(660, 950, 44, 9, 40);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'pasqua-cero', title: 'Il cero pasquale', level: 1, ref: 'Giovanni 8,12',
    text: 'Nella notte di Pasqua si accende il cero: è Cristo risorto, luce del mondo.',
    make() {
      let t = A.rays(500, 150, 12, 15, 1600, 0) + C(500, 150, 150);
      t += P('M-10 880L1010 880L1010 1010L-10 1010Z');
      t += A.rect(360, 846, 280, 40, 10) + P('M400 846L430 790L570 790L600 846Z');
      t += F.candle(500, 790, 190, 520, { flame: 150 });
      t += O('M405 420L595 420M405 740L595 740') + croce(500, 460, 240, 130, 34);
      for (const g of [-1, 1]) { const x = 500 + g * 300; t += O(`M${x} 880L${x} 700M${x - g * 10} 880Q${x - g * 50} 800 ${x - g * 90} 760M${x + g * 10} 880Q${x + g * 50} 820 ${x + g * 96} 800`) + F.lily(x, 700, 1.9) + F.rot(F.lily(x - g * 90, 762, 1.5), -g * 30, x - g * 90, 762) + F.rot(F.lily(x + g * 96, 802, 1.5), g * 34, x + g * 96, 802); }
      return A.svg(t, { sw: 6 });
    } });

  /* ---------- La festa di primavera ---------- */
  D.push({ id: 'pasqua-uova-1', title: 'Tre uova di Pasqua', level: 1,
    text: 'L’uovo è il segno della vita nuova: a Pasqua si colora e si regala.',
    make() {
      let t = P('M-10 760Q500 700 1010 760L1010 1010L-10 1010Z');
      t += uovo(210, 560, 150, 210, [['l', -0.4], ['w', 0, 4], ['l', 0.42]], -10);
      t += uovo(790, 560, 150, 210, [['l', -0.45], ['z', -0.2, 0.2, 5], ['l', -0.2], ['l', 0.2], ['l', 0.5]], 10);
      t += uovo(500, 590, 170, 240, [['l', -0.5], ['d', -0.14, 3, 26], ['l', 0.2], ['l', 0.52]]);
      t += F.tuft(90, 900, 1.8) + F.tuft(350, 940, 1.6) + F.tuft(650, 940, 1.6) + F.tuft(910, 900, 1.8);
      t += F.cloud(90, 220, 300, 84) + F.cloud(600, 170, 300, 84);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-uova-2', title: 'Uova colorate nel prato', level: 3,
    text: 'Righe, onde, stelle e fiori: nel prato si cercano le uova nascoste.',
    make() {
      let t = A.sun(860, 140, 62, 12, 44) + F.cloud(120, 190, 280, 76) + F.cloud(480, 130, 220, 60);
      t += land([[-10, 520], [250, 470], [520, 510], [780, 460], [1010, 500]]);
      t += tulipano(90, 560, 1.5, 110) + tulipano(920, 560, 1.5, 110) + margherita(240, 470, 52, 9, 130) + margherita(760, 460, 52, 9, 140);
      t += land([[-10, 700], [250, 660], [520, 690], [780, 656], [1010, 700]]);
      t += uovo(180, 730, 120, 165, [['l', -0.5], ['s', -0.16, 2, 30], ['l', 0.18], ['w', 0.5, 4]], -14);
      t += uovo(820, 730, 120, 165, [['l', -0.52], ['c', -0.52, -0.1, 5], ['l', -0.1], ['d', 0.2, 3, 20], ['l', 0.5]], 14);
      t += uovo(500, 700, 140, 195, [['w', -0.56, 4], ['l', -0.26], ['f', 0.06, 2, 44], ['l', 0.4], ['z', 0.4, 0.72, 5]]);
      t += uovo(340, 880, 96, 128, [['l', -0.3], ['l', 0.3], ['d', 0, 2, 20]], 20) + uovo(670, 880, 96, 128, [['z', -0.3, 0.3, 4], ['l', -0.3], ['l', 0.3]], -20);
      t += F.tuft(60, 960, 1.5) + F.tuft(500, 975, 1.4) + F.tuft(940, 960, 1.5);
      t += farfalla(330, 330, 1.2, -18) + farfalla(640, 300, 1.1, 16);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-uova-3', title: 'Il grande uovo decorato', level: 3,
    text: 'Un uovo solo, grandissimo, pieno di fasce e di motivi: da colorare con tutta la calma.',
    make() {
      let t = '';
      for (const [x, y] of [[90, 100], [910, 100], [90, 900], [910, 900]]) t += margherita(x, y, 62, 10);
      for (const [x, y] of [[80, 330], [920, 330], [80, 670], [920, 670]]) t += fiore(x, y, 44);
      t += farfalla(120, 500, 1.1, -20) + farfalla(880, 500, 1.1, 20);
      t += uovo(500, 500, 340, 462, [['l', -0.78], ['d', -0.87, 3, 17], ['z', -0.78, -0.6, 8], ['l', -0.6], ['s', -0.48, 5, 26], ['l', -0.36], ['c', -0.36, -0.2, 12], ['l', -0.2], ['f', -0.02, 5, 50], ['l', 0.16], ['w', 0.25, 10], ['l', 0.34], ['z', 0.34, 0.54, 10], ['l', 0.54], ['d', 0.66, 6, 24], ['l', 0.78], ['s', 0.88, 2, 22]]);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-uova-4', title: 'Nove uova, nove disegni', level: 3,
    text: 'Ogni uovo ha il suo motivo: quale colorerai per primo?',
    make() {
      const pat = [
        [['l', -0.5], ['z', -0.5, -0.1, 4], ['l', -0.1], ['d', 0.2, 3, 16], ['l', 0.5]],
        [['w', -0.5, 4], ['w', -0.1, 4], ['w', 0.3, 4], ['w', 0.66, 4]],
        [['l', -0.56], ['s', -0.2, 2, 26], ['l', 0.14], ['c', 0.14, 0.56, 5], ['l', 0.56]],
        [['c', -1, 1, 5], ['l', -0.3], ['l', 0.34]],
        [['l', -0.6], ['l', -0.34], ['f', 0.02, 2, 40], ['l', 0.4], ['l', 0.64]],
        [['z', -0.6, -0.26, 4], ['l', -0.26], ['l', 0.26], ['z', 0.26, 0.6, 4], ['d', 0, 3, 17]],
        [['l', -0.4], ['d', -0.66, 2, 15], ['w', 0, 4], ['l', 0.4], ['d', 0.66, 3, 15]],
        [['l', -0.5], ['c', -0.5, 0, 4], ['l', 0], ['c', 0, 0.5, 5], ['l', 0.5]],
        [['s', -0.5, 2, 22], ['l', -0.22], ['z', -0.22, 0.22, 5], ['l', 0.22], ['s', 0.56, 2, 22]]
      ];
      let t = A.rect(24, 24, 952, 952, 30);
      pat.forEach((p, i) => { t += uovo(184 + (i % 3) * 316, 190 + Math.floor(i / 3) * 310, 118, 140, p, (i % 2 ? 6 : -6)); });
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-cestino', title: 'Il cestino delle uova', level: 3,
    text: 'Un cestino pieno di uova colorate, da portare in dono.',
    make() {
      let t = A.sun(120, 130, 58, 12, 40) + F.cloud(620, 170, 260, 70);
      t += land([[-10, 780], [250, 750], [520, 770], [780, 746], [1010, 780]]);
      t += A.band('M250 560C250 200 750 200 750 560', 30);
      t += uovo(330, 520, 86, 118, [['l', -0.3], ['l', 0.3], ['d', 0, 2, 18]], -18) + uovo(670, 520, 86, 118, [['w', -0.3, 3], ['w', 0.3, 3]], 18);
      t += uovo(420, 480, 90, 124, [['z', -0.3, 0.2, 4], ['l', -0.3], ['l', 0.2]], -6) + uovo(585, 484, 90, 124, [['l', -0.4], ['s', -0.05, 2, 22], ['l', 0.3]], 8) + uovo(500, 440, 92, 128, [['l', -0.45], ['c', -0.45, 0.1, 4], ['l', 0.1]]);
      t += cesto(500, 860, 520, 290);
      t += F.bow(500, 250, 2);
      t += pulcino(140, 900, 1.5) + tulipano(880, 860, 1.5, 100) + margherita(800, 930, 44, 9, 50) + F.tuft(330, 985, 1.3) + F.tuft(640, 985, 1.3);
      t += farfalla(840, 420, 1.2, 18) + margherita(60, 700, 44, 9, 80);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-colomba-dolce', title: 'La colomba e i dolci di Pasqua', level: 2,
    text: 'Sulla tavola di Pasqua c’è la colomba con le mandorle, accanto all’uovo di cioccolato.',
    make() {
      let t = A.rect(30, 30, 940, 940, 40);
      for (let i = 0; i < 6; i++) t += O(`M${186 + i * 157} 30L${186 + i * 157} 970`);
      t += E(420, 600, 380, 330) + E(420, 600, 330, 286);
      t += colombaDolce(420, 610, 1.02);
      t += uovo(820, 250, 110, 160, [['l', -0.2], ['l', 0.2], ['s', 0.52, 2, 24], ['s', -0.54, 1, 24]], 12) + F.bow(820, 250, 1.3, true);
      t += uovo(850, 720, 70, 96, [['w', -0.2, 3], ['w', 0.3, 3]], -14) + uovo(880, 880, 56, 76, [['l', 0]], 20);
      t += margherita(130, 140, 64, 10) + fiore(330, 110, 46) + fiore(110, 880, 46) + tulipano(700, 960, 1.3) + tulipano(600, 950, 1.1);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-campane', title: 'Le campane di Pasqua', level: 1, ref: 'Salmo 118,24',
    text: 'Suonano a distesa: «Questo è il giorno che ha fatto il Signore, rallegriamoci!».',
    make() {
      let t = A.rays(500, 430, 10, 18, 1600, 0);
      const arch = 'M200 900L200 430A300 300 0 0 1 800 430L800 900Z';
      t += P('M130 900L130 430A370 370 0 0 1 870 430L870 900Z') + P(arch);
      t += A.rect(190, 300, 620, 34, 8) + F.bell(620, 334, 2.5, -14) + F.bell(410, 334, 3.3, 12);
      t += A.rect(90, 896, 820, 50, 10) + P('M-10 946L1010 946L1010 1010L-10 1010Z');
      t += uccellino(300, 896, 1.2) + uccellino(720, 896, 1.1, true);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-gigli', title: 'I gigli di Pasqua', level: 2, ref: 'Matteo 6,28-29',
    text: '«Guardate i gigli del campo: neanche Salomone, in tutta la sua gloria, vestiva come uno di loro».',
    make() {
      let t = A.rect(34, 34, 932, 932, 40);
      for (const [x, y, l, a] of [[470, 900, 330, -150], [530, 900, 330, -30], [450, 930, 300, 178], [550, 930, 300, 2]]) t += F.leaf(x, y, l, a);
      t += A.band('M500 920C500 800 480 700 500 520M476 920C436 820 330 700 280 560M524 920C564 820 680 700 730 540', 16);
      t += giglio(500, 380, 190) + giglio(250, 470, 150) + giglio(750, 450, 150);
      for (const [x, y] of [[500, 380], [250, 470], [750, 450]]) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; t += A.dot(x + Math.cos(a) * 46, y + Math.sin(a) * 46, 7); }
      t += F.bow(500, 930, 1.9, true);
      t += farfalla(170, 190, 1.1, -20) + farfalla(830, 190, 1.1, 20);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-mandorlo', title: 'Il ramo di mandorlo in fiore', level: 3, ref: 'Cantico 2,11-12',
    text: 'L’inverno è passato, i fiori sono apparsi nei campi: il mandorlo fiorisce per primo.',
    make() {
      let t = A.sun(870, 130, 60, 12, 42) + F.cloud(80, 200, 260, 70);
      t += A.band('M-10 820C200 760 420 700 620 560C760 460 880 380 1010 330M420 696C460 600 440 520 400 430M640 544C720 560 800 600 860 680M250 770C240 700 180 640 120 600', 26);
      for (const [x, y, r] of [[400, 420, 76], [120, 590, 70], [860, 690, 70], [620, 540, 66], [820, 440, 62], [260, 760, 60], [520, 640, 58], [960, 330, 60]]) t += fiore(x, y, r);
      for (const [x, y, a] of [[330, 700, -150], [470, 560, -40], [720, 480, -120], [760, 600, 30], [180, 690, -40], [540, 730, 40]]) t += F.leaf(x, y, 110, a);
      t += dots([[440, 500], [700, 590], [200, 640], [900, 380]], 20);
      t += uccellino(560, 520, 1.5);
      t += farfalla(200, 380, 1.2, -16) + farfalla(700, 250, 1.1, 20);
      t += land([[-10, 930], [250, 900], [520, 926], [780, 900], [1010, 930]]) + F.tuft(100, 990, 1.3) + F.tuft(880, 990, 1.3) + tulipano(700, 930, 1.3, 50) + tulipano(380, 950, 1.2, 40);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-agnellino', title: 'L’agnellino nel prato', level: 1, ref: 'Salmo 23,1-2',
    text: 'Il Signore è il mio pastore: su pascoli erbosi mi fa riposare.',
    make() {
      let t = C(150, 150, 84) + F.cloud(520, 210, 340, 96);
      t += land([[-10, 620], [250, 560], [520, 600], [780, 550], [1010, 590]]);
      t += land([[-10, 820], [250, 790], [520, 806], [780, 786], [1010, 820]]);
      t += F.sheep(470, 880, 4.4);
      t += tulipano(110, 860, 1.9, 90) + tulipano(900, 850, 1.9, 100) + fiore(800, 950, 46) + fiore(220, 955, 44);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-pulcini', title: 'I pulcini', level: 1, ref: 'Matteo 23,37',
    text: 'Dal guscio esce una vita nuova: come la chioccia raccoglie i pulcini, così Dio ci protegge.',
    make() {
      let t = C(860, 150, 80) + F.cloud(100, 210, 300, 84);
      t += land([[-10, 700], [250, 650], [520, 690], [780, 640], [1010, 680]]);
      /* il pulcino nel guscio */
      t += pulcino(500, 640, 2.3);
      t += P('M330 640L370 690L410 640L450 690L500 640L550 690L590 640L630 690L670 640C680 800 600 900 500 900C400 900 320 800 330 640Z');
      t += pulcino(200, 930, 1.9) + pulcino(810, 930, 1.9, true);
      t += tulipano(60, 900, 1.4, 70) + tulipano(950, 890, 1.4, 80) + F.tuft(360, 985, 1.5) + F.tuft(640, 985, 1.5);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-coniglietti', title: 'I coniglietti tra i fiori', level: 2,
    text: 'È primavera: nel prato i coniglietti saltano tra i tulipani e le margherite.',
    make() {
      let t = A.sun(130, 130, 60, 12, 42) + F.cloud(420, 180, 280, 76) + F.cloud(760, 110, 200, 54);
      t += land([[-10, 470], [250, 410], [520, 450], [780, 400], [1010, 440]]);
      t += F.olive(880, 520, 1.5) + tulipano(110, 520, 1.4, 90) + tulipano(210, 540, 1.2, 70) + margherita(650, 430, 48, 9, 110);
      t += land([[-10, 640], [250, 600], [520, 630], [780, 596], [1010, 640]]);
      t += coniglio(330, 800, 2.3) + coniglio(760, 760, 1.9, true);
      t += uovo(560, 800, 60, 80, [['l', -0.2], ['l', 0.3]], 14) + uovo(120, 860, 54, 72, [['w', 0, 3]], -16);
      t += land([[-10, 880], [250, 850], [520, 876], [780, 846], [1010, 880]]);
      t += tulipano(80, 930, 1.5, 60) + tulipano(930, 920, 1.5, 70) + margherita(520, 950, 46, 9, 30) + margherita(300, 960, 40, 9, 26) + margherita(760, 965, 40, 9, 24) + F.tuft(640, 990, 1.2) + F.tuft(180, 990, 1.2);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-farfalle', title: 'Farfalle e primavera', level: 2, ref: '2 Corinzi 5,17',
    text: 'Dal bozzolo esce la farfalla: «Le cose vecchie sono passate, ne sono nate di nuove».',
    make() {
      let t = A.sun(500, 110, 54, 12, 38) + F.cloud(110, 120, 220, 60) + F.cloud(690, 120, 220, 60);
      t += farfalla(500, 440, 2.3) + farfalla(150, 330, 1.15, -24) + farfalla(850, 330, 1.15, 22);
      t += land([[-10, 760], [250, 720], [520, 750], [780, 716], [1010, 760]]);
      t += margherita(140, 720, 70, 10, 200) + margherita(860, 700, 70, 10, 220) + tulipano(320, 740, 1.8, 170) + tulipano(690, 730, 1.8, 180) + margherita(500, 800, 60, 10, 140);
      t += F.tuft(60, 985, 1.3) + F.tuft(240, 990, 1.3) + F.tuft(600, 990, 1.3) + F.tuft(940, 985, 1.3);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-chiesa-campane', title: 'La chiesa in festa', level: 3,
    text: 'La mattina di Pasqua le campane suonano e tutti vanno in chiesa a cantare l’Alleluia.',
    make() {
      let t = A.sun(120, 120, 56, 12, 40) + F.cloud(300, 170, 220, 60) + F.cloud(760, 130, 200, 54) + A.dove(880, 280, 0.36, true) + A.dove(150, 330, 0.36);
      t += land([[-10, 600], [250, 560], [520, 580], [780, 556], [1010, 600]]);
      /* la facciata con il campanile a vela */
      t += croce(500, 60, 90, 54, 14);
      t += P('M380 330L380 190L620 190L620 330Z') + P('M360 196L500 130L640 196Z');
      for (const x of [440, 560]) t += P(`M${x - 34} 330L${x - 34} 250A34 34 0 0 1 ${x + 34} 250L${x + 34} 330Z`) + F.bell(x, 232, 0.72, x < 500 ? 16 : -16);
      t += A.rect(260, 330, 480, 440) + P('M230 340L500 300L770 340L770 372L230 372Z');
      t += C(500, 470, 62) + C(500, 470, 26);
      for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; t += O(`M${n(500 + Math.cos(a) * 26)} ${n(470 + Math.sin(a) * 26)}L${n(500 + Math.cos(a) * 62)} ${n(470 + Math.sin(a) * 62)}`); }
      t += P('M430 770L430 640A70 70 0 0 1 570 640L570 770Z') + O('M500 570L500 770');
      for (const x of [330, 670]) t += P(`M${x - 30} 680L${x - 30} 580A30 30 0 0 1 ${x + 30} 580L${x + 30} 680Z`);
      t += A.rect(400, 768, 200, 22, 4) + A.rect(380, 788, 240, 22, 4);
      /* alberi in fiore */
      for (const [x, y, s] of [[130, 780, 1.6], [870, 780, 1.6]]) { t += F.olive(x, y, s); for (const [dx, dy] of [[-50, -210], [40, -230], [0, -160], [-80, -150], [76, -160]]) t += fiore(x + dx * s * 0.62, y + dy * s * 0.62 - 60, 26); }
      t += land([[-10, 800], [250, 790], [500, 806], [750, 790], [1010, 800]]);
      t += P('M400 808C380 880 300 930 280 1010L720 1010C700 930 620 880 600 808Z');
      /* la gente che arriva */
      t += fig({ x: 210, y: 970, h: 300, veil: true, arms: [[14, -50], [10, 5]], look: 1 }).all + fig({ x: 110, y: 985, h: 210, hd: 1.4, hair: 'curly', arms: [[10, 5], [130, 160]], look: 1 }).all;
      t += fig({ x: 800, y: 970, h: 310, hair: 'short', beard: 1, legs: true, arms: [[10, 5], [14, -50]], look: -1 }).all + fig({ x: 900, y: 985, h: 210, hd: 1.4, hair: 'long', fringe: true, arms: [[130, 160], [10, 5]], look: -1 }).all;
      t += tulipano(330, 960, 1.1, 40) + tulipano(670, 960, 1.1, 40);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-ghirlanda', title: 'La ghirlanda di primavera', level: 3,
    text: 'Foglie nuove, fiori e uova colorate intrecciati in una ghirlanda di festa.',
    make() {
      const cx = 500, cy = 480, R = 300;
      let t = A.rect(30, 30, 940, 940, 40);
      for (let i = 0; i < 16; i++) { const a = i * 22.5, r = (a * PI) / 180; t += F.leaf(cx + Math.cos(r) * (R + 10), cy + Math.sin(r) * (R + 10), 150, a + 60); }
      for (let i = 0; i < 16; i++) { const a = i * 22.5 + 11, r = (a * PI) / 180; t += F.leaf(cx + Math.cos(r) * (R - 50), cy + Math.sin(r) * (R - 50), 130, a + 122); }
      for (const [a, k] of [[-90, 0], [-30, 1], [30, 0], [150, 0], [210, 1], [90, 2]]) { const r = (a * PI) / 180, x = cx + Math.cos(r) * (R - 16), y = cy + Math.sin(r) * (R - 16); t += k === 0 ? margherita(x, y, 62, 10) : k === 1 ? uovo(x, y, 52, 70, [['l', -0.2], ['l', 0.3]], a + 90) : ''; }
      t += fiore(cx - 170, cy - 196, 40) + fiore(cx + 170, cy - 196, 40) + fiore(cx - 250, cy + 60, 40) + fiore(cx + 250, cy + 60, 40);
      t += F.bow(cx, cy + R - 10, 2.4);
      t += farfalla(cx, cy - 20, 1.6) + uccellino(cx - 20, cy + 150, 1.0);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-nido', title: 'Il nido con le uova', level: 1, ref: 'Salmo 84,4',
    text: 'Anche il passero trova una casa e la rondine un nido: lì nasce la vita.',
    make() {
      let t = C(860, 150, 80) + F.cloud(90, 210, 300, 84);
      t += A.band('M-10 800C250 780 600 830 1010 760M700 790C780 700 800 600 880 520', 34);
      for (const [x, y, a] of [[880, 520, -60], [880, 520, 10], [800, 640, -150], [120, 790, -110], [200, 795, -60]]) t += F.leaf(x, y, 170, a);
      t += fiore(900, 420, 56);
      t += uovo(394, 650, 80, 108, [], -14) + uovo(606, 650, 80, 108, [], 14) + uovo(500, 610, 86, 116, [['l', -0.3], ['d', 0, 2, 20]]);
      t += P('M230 690C230 650 300 650 320 670C380 640 440 680 500 664C560 680 620 640 680 670C700 650 770 650 770 690C770 790 660 850 500 850C340 850 230 790 230 690Z');
      t += TH(O('M270 720Q400 790 520 740M480 800Q620 800 730 720M300 770Q380 820 470 820M560 760Q640 760 700 700M330 700Q420 730 500 700'), 4);
      t += uccellino(180, 500, 1.7);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'pasqua-bambini-palme', title: 'I bambini con le palme e la girandola', level: 3, ref: 'Matteo 21,15-16',
    text: 'I bambini gridavano «Osanna!». E Gesù disse: «Dalla bocca dei piccoli ti sei procurato una lode».',
    make() {
      let t = A.sun(120, 120, 56, 12, 40) + F.cloud(330, 180, 240, 64) + F.cloud(700, 120, 220, 60);
      t += land([[-10, 520], [250, 470], [520, 500], [780, 450], [1010, 490]]);
      t += F.church(760, 500, 0.9) + F.cypress(520, 500, 50, 160) + F.olive(160, 520, 1.1);
      t += land([[-10, 640], [250, 610], [520, 630], [780, 606], [1010, 640]]);
      t += P('M700 630C640 700 520 720 480 800C450 870 480 940 460 1010L80 1010C160 900 240 780 400 700C500 650 580 650 640 610Z');
      const a = fig({ x: 230, y: 940, h: 340, hd: 1.4, legs: true, hair: 'short', arms: [[10, 5], [132, 166]], look: 1 });
      t += a.pre + ulivo(a.hr[0], a.hr[1] + 16, 420, -80, 5) + a.post;
      const b = fig({ x: 500, y: 950, h: 330, hd: 1.4, hair: 'long', fringe: true, hemBand: true, arms: [[132, 166], [10, 5]], look: 1 });
      t += b.pre + palma(b.hl[0], b.hl[1] + 16, 380, -96, 4) + b.post;
      const c = fig({ x: 770, y: 940, h: 340, hd: 1.4, legs: true, hair: 'curly', arms: [[10, 5], [100, 150]], look: -1 });
      t += c.pre + A.band(`M${n(c.hr[0])} ${n(c.hr[1] + 60)}L${n(c.hr[0] + 30)} ${n(c.hr[1] - 190)}`, 10);
      const gx = c.hr[0] + 30, gy = c.hr[1] - 190;
      for (let i = 0; i < 4; i++) t += F.put('M0 0C10 -50 70 -70 110 -40C80 -30 50 -14 0 0Z', gx, gy, 1.1, i * 90 + 20);
      t += C(gx, gy, 15) + c.post;
      t += tulipano(60, 930, 1.3, 60) + tulipano(950, 940, 1.3, 50) + margherita(640, 970, 38, 9, 20) + margherita(380, 975, 36, 9, 20);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'pasqua-tavola', title: 'La tavola di Pasqua', level: 3, ref: 'Luca 24,30',
    text: 'A Pasqua la famiglia si riunisce: sulla tavola ci sono le uova, la colomba e i fiori nuovi.',
    make() {
      let t = '';
      /* finestra con il ramo fiorito */
      t += A.rect(330, 50, 340, 330, 8) + A.rect(352, 72, 138, 286) + A.rect(510, 72, 138, 286);
      t += fiore(410, 150, 34) + fiore(450, 270, 30) + fiore(590, 130, 30) + fiore(570, 250, 34);
      for (const x of [130, 870]) t += P(`M${x - 90} 520L${x - 90} 250Q${x} 200 ${x + 90} 250L${x + 90} 520Z`) + P(`M${x - 56} 480L${x - 56} 300Q${x} 268 ${x + 56} 300L${x + 56} 480Z`) + O(`M${x} 284L${x} 480`);
      /* tavolo e tovaglia */
      t += P('M-10 520Q500 470 1010 520L1010 1010L-10 1010Z') + O('M-10 820Q500 780 1010 820M-10 880Q500 840 1010 880');
      for (let x = 90; x < 1000; x += 82) { const u = (x + 10) / 1020, d = 80 * u * (1 - u); t += O(`M${x} ${n(817 - d)}L${x} ${n(883 - d)}`); }
      for (let i = 0; i < 9; i++) { const x = 100 + i * 100; t += fiore(x, 956 - Math.sin((x / 1000) * PI) * 30, 28); }
      /* vaso di fiori al centro */
      t += A.band('M500 560L500 430M486 560Q450 470 420 440M514 560Q550 470 580 440', 10);
      t += tulipano(500, 430, 1.5) + tulipano(416, 444, 1.3) + tulipano(584, 444, 1.3);
      t += P('M452 660C430 620 440 580 464 566L460 548L540 548L536 566C560 580 570 620 548 660Z') + O('M440 610Q500 630 560 610');
      /* cestino di uova, colomba, piatti */
      t += uovo(190, 600, 44, 58, [['l', 0]], -12) + uovo(250, 590, 46, 62, [['w', 0, 3]]) + uovo(310, 600, 44, 58, [['l', -0.2], ['l', 0.3]], 12) + cesto(250, 700, 220, 100);
      t += E(760, 660, 190, 90) + colombaDolce(760, 650, 0.5);
      for (const x of [420, 600]) t += E(x, 760, 110, 30) + E(x, 758, 70, 17);
      t += F.candle(100, 720, 54, 150, { flame: 70 }) + F.candle(910, 730, 54, 130, { flame: 70 });
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-vetrata-agnello', title: 'La vetrata dell’agnello', level: 3, ref: 'Apocalisse 5,12',
    text: '«L’Agnello è degno di ricevere onore e gloria»: una vetrata piena di luce per il giorno di Pasqua.',
    make() {
      const outer = 'M130 985L130 430Q130 110 500 20Q870 110 870 430L870 985Z', inner = 'M172 950L172 430Q172 150 500 68Q828 150 828 430L828 950Z';
      let p = A.rays(500, 420, 16, 11.25, 900, 0) + C(500, 420, 330) + C(500, 420, 250);
      p += O('M130 760L870 760');
      for (let i = 0; i < 5; i++) { const x = 172 + i * 131.2; p += P(`M${n(x)} 960L${n(x)} 850A65.6 65.6 0 0 1 ${n(x + 131.2)} 850L${n(x + 131.2)} 960Z`) + (i % 2 ? uovo(x + 65.6, 880, 34, 46, [['l', 0]]) : fiore(x + 65.6, 876, 34)); }
      let t = P(outer) + P(inner) + A.clip(inner, p) + O(inner);
      /* agnello con lo stendardo */
      t += A.band('M560 560L610 260', 12) + P('M606 270L760 290L720 350L756 410L590 390Z') + croce(600, 190, 76, 50, 13);
      t += C(580, 380, 60) + F.sheep(480, 600, 2.7);
      for (const [x, y] of [[60, 70], [940, 70]]) t += margherita(x, y, 50, 9);
      for (const [x, y] of [[62, 300], [938, 300], [62, 560], [938, 560], [62, 820], [938, 820]]) t += fiore(x, y, 40);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'pasqua-alba-prato', title: 'L’alba sul prato fiorito', level: 3, ref: 'Salmo 30,6',
    text: 'Alla sera sopraggiunge il pianto, ma al mattino ecco la gioia: è Pasqua!',
    make() {
      let t = alba(500, 430, 210, 18);
      t += A.dove(210, 170, 0.5) + A.dove(800, 210, 0.44, true) + F.cloud(60, 330, 200, 54) + F.cloud(760, 360, 190, 50);
      t += land([[-10, 450], [200, 400], [420, 440], [600, 440], [800, 390], [1010, 430]]);
      t += F.olive(140, 520, 1.3) + F.sheep(700, 520, 1.3) + F.sheep(820, 540, 1.2, { flip: true });
      t += land([[-10, 600], [250, 560], [520, 590], [780, 556], [1010, 600]]);
      t += farfalla(330, 520, 1.2, -16) + farfalla(600, 640, 1.0, 18);
      t += land([[-10, 760], [250, 730], [520, 756], [780, 726], [1010, 760]]);
      t += margherita(110, 760, 66, 10, 200) + tulipano(280, 800, 1.9, 150) + margherita(470, 780, 70, 10, 190) + tulipano(660, 800, 1.9, 150) + margherita(860, 760, 66, 10, 200);
      t += tulipano(950, 900, 1.3, 60) + tulipano(50, 900, 1.3, 60) + F.tuft(190, 990, 1.4) + F.tuft(560, 990, 1.4) + F.tuft(760, 990, 1.4) + fiore(380, 960, 34);
      return A.svg(t, { sw: 5 });
    } });

  ADC.addDrawings('pasqua', D);
})();
