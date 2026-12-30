/* Arca dei Colori — stile Chibi: i personaggi della Bibbia in versione piccola e simpatica.
   Ogni personaggio nasce da chibi(o): testa grande (quasi metà dell'altezza), corpo piccolo, occhi grandi con la luce.
   Le misure del personaggio sono "locali": 100 = altezza totale, i piedi stanno a y = 0, la testa in alto (y negativa). */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI;

  /* ---------- Il personaggio ---------- */
  const HEAD = 'M-25 -74C-25.6 -90 -15 -98 0 -98C15 -98 25.6 -90 25 -74C24.4 -61.5 14 -53 0 -53C-14 -53 -24.4 -61.5 -25 -74Z';
  const TUNIC = 'M-13 -58C-16.5 -53 -18 -40 -19.5 -24L-21.5 -7.5Q0 -2.5 21.5 -7.5L19.5 -24C18 -40 16.5 -53 13 -58Q0 -53.5 -13 -58Z';
  /* calotta dei capelli: dalla tempia sinistra, sopra la testa, alla tempia destra */
  const CAP = 'M-27 -73C-29.5 -94 -17 -102 0 -102C17 -102 29.5 -94 27 -73';
  /* calotta lunga: scende ai lati del viso */
  const CAPL = 'M-26 -62C-30.5 -74 -30.5 -95 -16 -100.8C-6 -103.6 6 -103.6 16 -100.8C30.5 -95 30.5 -74 26 -62';
  const HAIR = {
    short: CAP + 'L24.4 -79Q24 -84 21.5 -86.5Q19 -80.5 12 -79.5Q11.5 -84 9.5 -88Q7 -81 0.5 -79.5Q-0.5 -84 -2 -88Q-5 -81 -11 -80Q-12 -84 -13.5 -87.5Q-16 -82 -20.5 -80.5Q-22 -78 -24.6 -78.5L-27 -73Z',
    side: CAP + 'L24.5 -78.5Q22 -87 12 -89.5Q-2 -91 -13 -79.5Q-13.5 -85 -15.5 -88.5Q-21.5 -86 -24.6 -77L-27 -73Z',
    old: CAP + 'L24.6 -79Q19 -93.5 0 -95.5Q-19 -93.5 -24.6 -79L-27 -73Z',
    part: CAPL + 'C23.5 -68 23 -80 14 -88C8 -91.5 3 -93 0 -93.5C-3 -93 -8 -91.5 -14 -88C-23 -80 -23.5 -68 -26 -62Z',
    bangs: CAPL + 'C23.5 -68 24 -76 22.5 -81Q21 -85 19.5 -87Q17 -81 10.5 -80Q10 -84 8 -88Q5 -81.5 -1 -80Q-2 -84 -3.5 -88Q-7 -81.5 -12.5 -80.5Q-13.5 -84 -15 -87.5Q-18 -83 -22.5 -81C-24 -76 -23.5 -68 -26 -62Z',
    band: 'M-26.8 -82C-28.5 -95.5 -17 -102 0 -102C17 -102 28.5 -95.5 26.8 -82Q0 -93 -26.8 -82Z',
    braid: 'M-27.5 -60C-30.5 -73 -30.5 -95 -16 -100.8C-6 -103.6 6 -103.6 16 -100.8C30.5 -95 30.5 -73 27.5 -60L19 -60C21.5 -66 22.5 -80 14 -88C8 -91.5 3 -93 0 -93.5C-3 -93 -8 -91.5 -14 -88C-22.5 -80 -21.5 -66 -19 -60Z'
  };
  function bumps(pts, k) {
    let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const r = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * (k || 0.58);
      d += `A${n(r)} ${n(r)} 0 0 1 ${n(pts[i][0])} ${n(pts[i][1])}`;
    }
    return d;
  }
  HAIR.curly = (function () {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const a = (172 + i * 19.6) * PI / 180; pts.push([Math.cos(a) * 28.2, -76 + Math.sin(a) * 26.6]); }
    for (const p of [[19.5, -80.5], [10, -84], [0, -85], [-10, -84], [-19.5, -80.5]]) pts.push(p);
    pts.push(pts[0]);
    return bumps(pts, 0.6) + 'Z';
  })();
  const BACK = {
    long: 'M-27 -80C-33.5 -62 -33 -48 -28 -36.5Q-14 -32.5 0 -34.5Q14 -32.5 28 -36.5C33 -48 33.5 -62 27 -80Z',
    wavy: 'M-27 -82C-33 -78 -36 -70 -34.5 -63Q-38.5 -55 -35 -47Q-38.5 -39 -34 -31Q-33 -24 -27.5 -27Q-24.5 -21 -19 -25L19 -25Q24.5 -21 27.5 -27Q33 -24 34 -31Q38.5 -39 35 -47Q38.5 -55 34.5 -63C36 -70 33 -78 27 -82Z',
    veil: 'M-28 -80C-35.5 -60 -35.5 -40 -31.5 -23.5Q-15 -18.5 0 -20.5Q15 -18.5 31.5 -23.5C35.5 -40 35.5 -60 28 -80Z',
    cloth: 'M-28 -82C-33.5 -66 -34.5 -50 -31 -37.5Q-22 -41 -13 -40L13 -40Q22 -41 31 -37.5C34.5 -50 33.5 -66 28 -82Z'
  };
  const VEIL = 'M-27.5 -64C-32.5 -76 -32 -96 -17 -102.2C-6 -105.2 6 -105.2 17 -102.2C32 -96 32.5 -76 27.5 -64C25 -70 25.5 -84 16 -90.5C9 -94 4 -95 0 -95.2C-4 -95 -9 -94 -16 -90.5C-25.5 -84 -25 -70 -27.5 -64Z';
  const UNDER = 'M-27 -80C-27 -90 -14 -97 0 -97C14 -97 27 -90 27 -80C20 -80 11 -87.5 0 -88C-11 -87.5 -20 -80 -27 -80Z';
  const CLOTH = 'M-27.5 -66C-32 -78 -32 -97 -17 -102.5C-6 -105.5 6 -105.5 17 -102.5C32 -97 32 -78 27.5 -66C25 -72 25.5 -80 21 -84.5Q0 -90 -21 -84.5C-25.5 -80 -25 -72 -27.5 -66Z';
  const TURBAN = 'M-28 -80C-34.5 -97 -19 -109.5 0 -109.5C19 -109.5 34.5 -97 28 -80Q0 -90 -28 -80Z';
  const CROWN = 'M-15.5 -97.5L-19.5 -113L-9.5 -106L0 -116.5L9.5 -106L19.5 -113L15.5 -97.5Q0 -102 -15.5 -97.5Z';
  const BEARD_TOP = 'C18.5 -60.5 14 -58.8 9 -61.5Q4.5 -66 0 -63Q-4.5 -66 -9 -61.5C-14 -58.8 -18.5 -60.5 -22 -64Z';
  const BEARD = [null,
    'M-22 -64C-27 -55 -16.5 -46.5 0 -46.5C16.5 -46.5 27 -55 22 -64' + BEARD_TOP,
    'M-22 -64C-30 -52 -18 -39 0 -33.5C18 -39 30 -52 22 -64' + BEARD_TOP
  ];
  const ARM = 16;
  function armGeo(side, spec) {
    const arr = Array.isArray(spec), ang = (arr ? spec[0] : spec) * PI / 180, len = arr && spec[1] ? spec[1] : ARM;
    const S = [side * 13.5, -53], d = [side * Math.sin(ang), Math.cos(ang)];
    return { S, d, len, W: [S[0] + d[0] * len, S[1] + d[1] * len], H: [S[0] + d[0] * (len + 2.8), S[1] + d[1] * (len + 2.8)] };
  }
  const scale = (o) => (o.h || 760) / 100;
  /* Centro della mano sul foglio. side: -1 = braccio sinistro di chi guarda, +1 = destro (prima dell'eventuale specchio) */
  function hand(o, side) {
    const g = armGeo(side, (o.arms || [20, 20])[side < 0 ? 0 : 1]), f = o.flip ? -1 : 1;
    return [o.x + f * g.H[0] * scale(o), o.y + g.H[1] * scale(o)];
  }
  /* la mano ridisegnata sopra un oggetto, così sembra stretta nel pugno */
  function fist(o, side) { const p = hand(o, side); return A.circle(p[0], p[1], 6 * scale(o)); }
  const fists = (o) => fist(o, -1) + fist(o, 1);
  /* punto del foglio che corrisponde a un punto locale del personaggio */
  function spot(o, lx, ly) { return [o.x + (o.flip ? -1 : 1) * lx * scale(o), o.y + ly * scale(o)]; }

  function arm(k, side, spec) {
    if (spec == null) return '';
    const g = armGeo(side, spec), nx = -g.d[1], ny = g.d[0], a = 4.4, b = 5.2;
    const p1 = [g.S[0] + nx * a, g.S[1] + ny * a], p2 = [g.W[0] + nx * b, g.W[1] + ny * b];
    const p3 = [g.W[0] - nx * b, g.W[1] - ny * b], p4 = [g.S[0] - nx * a, g.S[1] - ny * a];
    return k.circle(g.H[0], g.H[1], 4.8) +
      k.path(`M${n(p1[0])} ${n(p1[1])}L${n(p2[0])} ${n(p2[1])}L${n(p3[0])} ${n(p3[1])}L${n(p4[0])} ${n(p4[1])}A${a} ${a} 0 0 0 ${n(p1[0])} ${n(p1[1])}Z`);
  }

  /* o: { x, y (piedi), h, flip,
          hair: 'short'|'side'|'old'|'long'|'bangs'|'curly'|'braids'|'bun'|'wavy'|'bald', beard: 0|1|2,
          cover: 'veil'|'cloth'|'turban'|'band', crown, halo, wings,
          arms: [sx, dx] in gradi (0 giù, 90 di lato, 180 su), oppure [gradi, lunghezza], oppure null per non disegnarlo;
          armsFront: braccia davanti alla testa; sash (false per toglierla), tail (coda della fascia), stripes: n, coat, hem,
          collar: 'v'|false, cloak, drape: 'l'|'r', deco: (k) => disegni in più sulla tunica,
          eyes: 'closed'|'happy', mouth: 'open'|'o'|'none', fem (ciglia), brows, blush (false per toglierlo),
          look: sposta lo sguardo, feet (false per nasconderli), headOnly: solo la testa } */
  function chibi(o) {
    const s = scale(o), k = A.at(o.x, o.y, s, !!o.flip), big = s >= 4.2;
    const hair = o.hair || 'short', cover = o.cover || '', lk = o.look || 0;
    const arms = o.arms || [20, 20], body = !o.headOnly;
    /* le braccia partono da dietro la testa (e la barba); armsFront: true le mette davanti al viso */
    const back = !o.armsFront;
    let t = '';
    if (o.halo) t += k.circle(0, -76, 39);
    if (o.wings) {
      for (const g of [-1, 1]) {
        t += k.path(`M${g * 9} -42C${g * 13} -64 ${g * 29} -86 ${g * 46} -89C${g * 57} -90.5 ${g * 62} -79 ${g * 58.5} -68.5Q${g * 63.5} -58 ${g * 55} -51.5Q${g * 58} -41.5 ${g * 48} -37.5Q${g * 49} -28.5 ${g * 38.5} -26.5Q${g * 37.5} -18.5 ${g * 27} -20Q${g * 16} -20.5 ${g * 9} -30Z`);
        t += k.open(`M${g * 21} -41C${g * 28} -57 ${g * 38} -69 ${g * 50} -74`) + k.open(`M${g * 25} -30.5C${g * 32} -41 ${g * 41} -47 ${g * 51} -49.5`);
      }
    }
    /* dietro al corpo: capelli lunghi, velo, telo */
    if (cover === 'veil') t += k.path(BACK.veil);
    else if (cover === 'cloth') t += k.path(BACK.cloth);
    else if (hair === 'long' || hair === 'bangs') t += k.path(BACK.long);
    else if (hair === 'wavy') t += k.path(BACK.wavy);
    if (body) {
      if (o.cloak) t += k.path('M-14 -58C-25 -57 -30.5 -42 -32 -9.5Q0 -2.5 32 -9.5C30.5 -42 25 -57 14 -58Z');
      if (o.feet !== false) t += k.ellipse(-9.5, -3, 8, 4.4) + k.ellipse(9.5, -3, 8, 4.4);
      t += k.path(TUNIC);
      let deco = '';
      if (o.stripes) for (let i = 1; i < o.stripes; i++) { const bx = -21.5 + (i * 43) / o.stripes; deco += k.open(`M${n(bx * 0.6)} -58L${n(bx)} -2`); }
      if (o.coat) deco += k.open('M-5.5 -57L-9 -3M5.5 -57L9 -3');
      if (o.hem) deco += k.path('M-24 -16.5Q0 -11.5 24 -16.5L24 0L-24 0Z');
      if (o.drape) { const g = o.drape === 'r' ? -1 : 1; deco += k.path(`M${g * -16} -60L${g * -4} -60L${g * 23} -24L${g * 23} -9L${g * 9} -9Z`); }
      if (o.sash !== false) deco += k.path('M-22 -33.5Q0 -29 22 -33.5L22 -28.3Q0 -23.8 -22 -28.3Z');
      if (o.tail) deco += k.path('M4.5 -26L3.8 -18L10.2 -18L10.5 -27Z');
      if (o.collar !== false && o.beard !== 2 && !o.cloak && !o.drape) deco += o.collar === 'v' ? k.open('M-7 -57L0 -45.5L7 -57') : k.open('M-7 -57Q0 -40 7 -57');
      if (o.cloak) deco += k.open('M-13 -56Q-8 -48.5 -2.2 -48M13 -56Q8 -48.5 2.2 -48');
      if (o.deco) deco += o.deco(k);
      if (deco) t += A.clip(k.d(TUNIC), deco) + k.open(TUNIC);
      if (o.cloak) t += k.circle(0, -47.5, 2.8);
      if (hair === 'braids' && !cover) {
        for (const g of [-1, 1]) {
          t += k.path(`M${g * 20.8} -33C${g * 19} -27 ${g * 21} -23.5 ${g * 23.5} -22C${g * 26} -23.5 ${g * 28} -27 ${g * 26.2} -33Z`);
          for (const y of [-36.5, -43, -49.5, -56]) t += k.ellipse(g * 23.5, y, 4.2, 4.3);
        }
      }
      if (back) t += arm(k, -1, arms[0]) + arm(k, 1, arms[1]);
    }
    if (hair === 'bun' && !cover) t += k.circle(0, -102.5, 8.5);
    /* testa */
    const ears = cover !== 'veil' && cover !== 'cloth' && !['long', 'bangs', 'braids', 'bun', 'wavy'].includes(hair);
    if (ears) t += k.circle(-24.6, -71, 4.4) + k.circle(24.6, -71, 4.4);
    t += k.path(HEAD);
    if (o.beard) t += k.path(BEARD[o.beard]) + (o.beard === 2 ? A.thin(k.open('M-9 -47Q-7 -42 -8 -38.5M9 -47Q7 -42 8 -38.5'), 3) : '');
    /* capelli e copricapo */
    if (cover === 'veil') t += k.path(UNDER) + k.path(VEIL);
    else if (cover === 'cloth') {
      t += k.path(CLOTH);
      if (o.band !== false) t += A.clip(k.d(CLOTH), k.path('M-34 -88Q0 -104 34 -88L34 -83Q0 -99 -34 -83Z')) + k.open(CLOTH);
    } else if (cover === 'turban') {
      t += k.path(TURBAN) + A.clip(k.d(TURBAN), k.open('M-32 -93Q0 -89 30 -103M-28 -103Q2 -97 18.5 -109')) + k.open(TURBAN);
      t += k.circle(0, -86.5, 3.4);
    } else if (cover === 'band') {
      t += k.path(HAIR.band) + k.path('M-27.6 -85Q0 -96.5 27.6 -85L26.4 -79.5Q0 -90.5 -26.4 -79.5Z');
    } else {
      const front = { long: 'part', braids: 'braid', bun: 'part', wavy: 'part' }[hair] || hair;
      if (HAIR[front]) t += k.path(HAIR[front]);
    }
    /* viso */
    const ey = -70.5;
    let fine = '';
    for (const g of [-1, 1]) {
      const ex = g * 10.5 + lk;
      if (o.eyes === 'closed') {
        t += k.open(`M${ex - 4.2} ${ey - 0.6}Q${ex} ${ey + 4.4} ${ex + 4.2} ${ey - 0.6}`);
        if (o.fem) fine += k.open(`M${ex + g * 3.4} ${ey + 1.4}L${ex + g * 5.4} ${ey + 2.8}`);
      } else if (o.eyes === 'happy') {
        t += k.open(`M${ex - 4.2} ${ey + 1.6}Q${ex} ${ey - 4.4} ${ex + 4.2} ${ey + 1.6}`);
      } else {
        t += k.ellipse(ex, ey, 3.7, 5, 0, 'fill="#111"') + (big ? k.circle(ex - 1.1, ey - 1.9, 1.5, 'stroke="none"') : '');
        if (o.fem) fine += k.open(`M${ex + g * 3.2} ${ey - 3.2}L${ex + g * 5.6} ${ey - 5}`);
      }
      if (o.brows) fine += k.open(`M${ex - 3.6} ${ey - 8.4}Q${ex} ${ey - 10.2} ${ex + 3.6} ${ey - 8.4}`);
      if (o.blush !== false && big) t += k.ellipse(g * (o.beard ? 17.6 : 16.2) + lk * 0.5, o.beard ? -66.6 : -63.8, 2.6, 1.6);
    }
    const my = o.beard ? -57.5 : -61.5, mx = lk;
    if (o.mouth === 'open' && big) t += k.path(`M${mx - 3.6} ${my - 1}Q${mx} ${my + 0.4} ${mx + 3.6} ${my - 1}C${mx + 3.4} ${my + 4.2} ${mx + 1.8} ${my + 5.6} ${mx} ${my + 5.6}C${mx - 1.8} ${my + 5.6} ${mx - 3.4} ${my + 4.2} ${mx - 3.6} ${my - 1}Z`);
    else if (o.mouth === 'o' && big) t += k.ellipse(mx, my + 0.8, 2.3, 2.7);
    else if (o.mouth !== 'none') fine += k.open(`M${mx - 3} ${my - 0.4}Q${mx} ${my + 3.2} ${mx + 3} ${my - 0.4}`);
    t += A.thin(fine, Math.max(2.8, Math.min(4.2, 0.5 * s)));
    if (o.crown) {
      t += k.path(CROWN) + A.clip(k.d(CROWN), k.open('M-20 -102Q0 -107 20 -102')) + k.open(CROWN);
      t += k.circle(-19.5, -113.5, 2.5) + k.circle(0, -117, 2.5) + k.circle(19.5, -113.5, 2.5);
    }
    if (body && !back) t += arm(k, -1, arms[0]) + arm(k, 1, arms[1]);
    return t;
  }

  /* ---------- Fondali e oggetti ---------- */
  const hill = (y, a, b) => A.path(`M-10 ${y}Q250 ${y - (a == null ? 60 : a)} 500 ${y - 10}T1010 ${y - (b == null ? 20 : b)}L1010 1010L-10 1010Z`);
  const star = (x, y, r, p) => A.star(x, y, r, r * (p === 4 ? 0.42 : 0.52), p || 5, 0);
  /* stella a punte arrotondate: le punte troppo aguzze lasciano briciole di zona */
  function burst(cx, cy, R, r, pts, rot) {
    const P = (i, rad) => { const a = (rot || 0) + (i * PI) / pts - PI / 2; return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]; };
    let d = '';
    for (let i = 0; i < pts; i++) {
      const v0 = P(2 * i - 1, r), tip = P(2 * i, R), v1 = P(2 * i + 1, r), f = 0.24;
      const a = [tip[0] + (v0[0] - tip[0]) * f, tip[1] + (v0[1] - tip[1]) * f], b = [tip[0] + (v1[0] - tip[0]) * f, tip[1] + (v1[1] - tip[1]) * f];
      d += `${i ? 'L' : 'M'}${n(v0[0])} ${n(v0[1])}L${n(a[0])} ${n(a[1])}Q${n(tip[0])} ${n(tip[1])} ${n(b[0])} ${n(b[1])}`;
    }
    return A.path(d + 'Z');
  }
  const sun = (x, y, r) => burst(x, y, (r || 56) * 1.75, (r || 56) * 0.9, 8, PI / 8) + A.circle(x, y, r || 56);
  const stars = (list) => list.map((q) => star(q[0], q[1], q[2] || 24, q[3])).join('');
  const moon = (x, y, s) => A.path(A.tf('M47.1 -64.7A80 80 0 1 0 47.1 64.7A66 66 0 1 1 47.1 -64.7Z', x, y, s || 1, false));
  const flame = (x, y, s) => A.path(A.tf('M0 0C-34 -24 -24 -62 -2 -100C2 -76 34 -50 26 -22C22 -8 12 0 0 0Z', x, y, s || 1, false));
  const staff = (x, y0, y1, w) => A.band(`M${n(x)} ${n(y1)}L${n(x)} ${n(y0)}`, w || 15);
  const stone = (x, y, r) => A.ellipse(x, y, r, r * 0.66);
  const tuft = (x, y, s) => A.path(A.tf('M-30 0C-34 -16 -42 -30 -40 -40C-30 -40 -18 -28 -12 -14C-12 -32 -6 -50 0 -56C6 -50 12 -32 12 -14C18 -28 30 -40 40 -40C42 -30 34 -16 30 0Z', x, y, s || 1, false));
  const bush = (x, y, rx, ry, m) => A.path(A.scallop(x, y, rx, ry, m || 11));
  const bow = (cx, cy, rs) => rs.map((r) => A.path(`M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`)).join('');
  const note = (x, y, s) => { const k = A.at(x, y, s || 1); return k.open('M13 -2L13 -64Q30 -58 34 -40') + k.ellipse(0, 0, 14, 11, -20); };
  const leaf = (x, y, len, rot) => A.ellipse(x, y, len / 2, len / 4.2, rot) ;
  function bricks(x0, y0, x1, y1, rows, bw) {
    let d = '';
    const rh = (y1 - y0) / rows;
    for (let r = 0; r <= rows; r++) d += `M${x0} ${n(y0 + r * rh)}L${x1} ${n(y0 + r * rh)}`;
    for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2 ? bw / 2 : bw); x < x1 - 30; x += bw) d += `M${n(x)} ${n(y0 + r * rh)}L${n(x)} ${n(y0 + (r + 1) * rh)}`;
    return A.open(d);
  }
  /* palma: base del tronco in (x, y), alta 300·s; lean = quanto pende la cima; fl = lunghezza delle foglie */
  function palm(x, y, s, lean, fl, rings) {
    const k = A.at(x, y, s, false), L = lean || 0, Ln = fl || 150, hw = Ln * 0.2;
    const trunk = `M-17 0Q${n(-13 + L * 0.3)} -150 ${L - 9} -300L${L + 9} -300Q${n(13 + L * 0.3)} -150 17 0Z`;
    let seg = '', t = '';
    const m = rings || 6;
    for (let i = 1; i <= m; i++) { const yy = (-i * 294) / (m + 1), f = i / (m + 1), cx = L * (0.6 * f + 0.4 * f * f); seg += k.open(`M${n(cx - 40)} ${yy}Q${n(cx)} ${yy + 12} ${n(cx + 40)} ${yy}`); }
    for (const deg of [186, 354, 214, 326, 242, 298, 270]) {
      const a = (deg * PI) / 180, dx = Math.cos(a), dy = Math.sin(a), c = Math.abs(dx);
      const tx = L + dx * Ln, ty = -300 + dy * Ln + Ln * 0.34 * c, mx = L + dx * Ln * 0.5, my = -300 + dy * Ln * 0.5 - Ln * 0.08 * c;
      const b = Ln * 0.09;
      t += k.path(`M${n(L - dy * b)} ${n(-300 + dx * b)}Q${n(mx - dy * hw * 1.4)} ${n(my + dx * hw * 1.4)} ${n(tx)} ${n(ty)}Q${n(mx + dy * hw * 1.4)} ${n(my - dx * hw * 1.4)} ${n(L + dy * b)} ${n(-300 - dx * b)}Z`);
      t += A.thin(k.open(`M${n(L + dx * Ln * 0.3)} ${n(-300 + dy * Ln * 0.3 - Ln * 0.03 * c)}Q${n(mx)} ${n(my)} ${n(L + dx * Ln * 0.8)} ${n(-300 + dy * Ln * 0.8 + Ln * 0.16 * c)}`), 3.2);
    }
    t += k.path(trunk) + A.clip(k.d(trunk), seg) + k.open(trunk);
    const r = Math.max(12, 24 / s);
    return t + k.circle(L - r * 1.05, -296, r) + k.circle(L + r * 1.05, -296, r) + k.circle(L, -296 + r * 1.3, r);
  }
  function tent(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = 'M-180 0L-150 -150Q-70 -200 0 -300Q70 -200 150 -150L180 0Z';
    return (s >= 0.8 ? k.band('M0 -296L0 -338', 8) + k.path('M4 -338L52 -324L4 -308Z') : '') + k.path(body) +
      A.clip(k.d(body), (s >= 0.8 ? k.open('M0 -300L-50 -150M0 -300L50 -150') : '') + k.path('M-190 -152Q-95 -118 0 -152Q95 -118 190 -152L190 -124Q95 -90 0 -124Q-95 -90 -190 -124Z')) + k.open(body) +
      k.path('M-46 0L-46 -76Q0 -122 46 -76L46 0Z') + (s >= 0.8 ? k.circle(0, -292, 24) : '');
  }
  function well(x, y, s) {
    const k = A.at(x, y, s, false), wall = 'M-120 -118L-120 -8Q0 24 120 -8L120 -118Z';
    return k.band('M-98 -118L-98 -296M98 -118L98 -296', 16) + k.band('M-98 -252L98 -252', 12) + k.open('M0 -246L0 -216') +
      k.path('M-28 -216L28 -216L21 -172L-21 -172Z') + k.path('M-168 -286L0 -386L168 -286Z') +
      k.path(wall) + A.clip(k.d(wall), k.open('M-125 -58Q0 -26 125 -58M-62 -118L-62 -45M0 -118L0 -41M62 -118L62 -45M-92 -50L-92 20M-30 -42L-30 20M30 -42L30 20M92 -50L92 20')) + k.open(wall) +
      k.ellipse(0, -118, 120, 30) + k.ellipse(0, -118, 90, 17);
  }
  function pillar(x, y0, y1, w, flutes) {
    const h = w / 2;
    return A.rect(x - h, y0 + 44, w, y1 - y0 - 88) + (flutes === false ? '' : A.open(`M${n(x - h / 3)} ${y0 + 46}L${n(x - h / 3)} ${y1 - 46}M${n(x + h / 3)} ${y0 + 46}L${n(x + h / 3)} ${y1 - 46}`)) +
      A.rect(x - h - 13, y0 + 22, w + 26, 24, 6) + A.rect(x - h - 26, y0, w + 52, 24, 6) +
      A.rect(x - h - 13, y1 - 46, w + 26, 24, 6) + A.rect(x - h - 26, y1 - 24, w + 52, 24, 6);
  }
  function tablets(x, y, s) {
    let t = '';
    for (const g of [-1, 1]) {
      const cx = x + g * 54 * s, w = 56 * s, top = y - 132 * s;
      t += A.path(`M${n(cx - w)} ${n(y)}L${n(cx - w)} ${n(top)}A${n(w)} ${n(w)} 0 0 1 ${n(cx + w)} ${n(top)}L${n(cx + w)} ${n(y)}Z`);
      let l = '';
      for (let i = 0; i < 5; i++) l += A.open(`M${n(cx - w * 0.6)} ${n(top + i * 25 * s)}L${n(cx + w * 0.6)} ${n(top + i * 25 * s)}`);
      t += A.thin(l, 3.2);
    }
    return t;
  }
  function jar(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = 'M-22 0C-60 -28 -64 -92 -30 -126L-24 -150L24 -150L30 -126C64 -92 60 -28 22 0Z';
    return k.band('M-26 -142C-86 -158 -94 -96 -50 -86', 14) + k.band('M26 -142C86 -158 94 -96 50 -86', 14) +
      k.path(body) + A.clip(k.d(body), k.open('M-70 -86Q0 -70 70 -86M-70 -52Q0 -36 70 -52')) + k.open(body) + k.ellipse(0, -152, 34, 12);
  }
  function lamp(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.circle(-70, -28, 19) + k.path('M-62 -18C-62 -52 -20 -58 14 -54C46 -52 76 -46 102 -32C76 -22 56 0 0 0C-42 0 -62 -2 -62 -18Z') +
      A.thin(k.open('M-40 -26Q0 -14 44 -30'), 3.2) + flame(k.X(100), k.Y(-36), 0.72 * s);
  }
  function scroll(x, y, w, h, m) {
    let l = '';
    for (let i = 0; i < (m || 3); i++) { const yy = y - h / 2 + 8 + ((i + 1) * (h - 16)) / ((m || 3) + 1); l += A.open(`M${x - w / 2 + 26} ${n(yy)}L${x + w / 2 - 26} ${n(yy)}`); }
    return A.rect(x - w / 2, y - h / 2, w, h) + A.thin(l, 3.2) + A.rect(x - w / 2 - 18, y - h / 2 - 24, w + 36, 32, 16) + A.rect(x - w / 2 - 18, y + h / 2 - 8, w + 36, 32, 16);
  }
  function tamb(x, y, r) {
    let t = A.circle(x, y, r) + A.circle(x, y, r * 0.7);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.3; t += A.circle(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.16); }
    return t;
  }
  function sheaf(x, y, s) {
    const k = A.at(x, y, s, false);
    let t = '', st = '';
    for (const a of [-58, 58, -29, 29, 0]) {
      const r = (a * PI) / 180, sx = Math.sin(r), cy = Math.cos(r);
      st += k.open(`M0 -100L${n(sx * 60)} ${n(-100 - cy * 60)}`);
      t += k.ellipse(sx * 92, -100 - cy * 92, 14, 40, a) + A.thin(k.open(`M${n(sx * 68)} ${n(-100 - cy * 68)}L${n(sx * 118)} ${n(-100 - cy * 118)}`), 3.2);
    }
    t = st + t + k.path('M-46 0Q-22 -40 -17 -88L17 -88Q22 -40 46 0Q0 12 -46 0Z') + A.thin(k.open('M-14 -10Q-8 -40 -6 -78M14 -10Q8 -40 6 -78'), 3.2);
    return t + k.path('M-23 -110L23 -110L23 -84L-23 -84Z');
  }
  function wheat(x, y, h, lean) {
    const tx = x + (lean || 0), ty = y - h, rot = Math.atan2(lean || 0, h) * 180 / PI;
    return A.open(`M${x} ${y}Q${n(x + (lean || 0) * 0.2)} ${n(y - h * 0.5)} ${n(tx)} ${n(ty + 30)}`) + A.ellipse(tx, ty, 16, 46, rot) + A.thin(A.open(`M${n(tx)} ${n(ty + 28)}L${n(tx)} ${n(ty - 28)}`), 3.2);
  }
  function basket(x, y, s) {
    const k = A.at(x, y, s, false), body = 'M-84 -72L84 -72L64 0L-64 0Z';
    return k.band('M-66 -78C-66 -190 66 -190 66 -78', 14) + k.path(body) +
      A.clip(k.d(body), k.open('M-90 -36L90 -36M-38 -72L-34 -36M0 -72L0 -36M38 -72L34 -36M-56 -36L-50 0M-18 -36L-16 0M18 -36L16 0M56 -36L50 0')) + k.open(body) +
      k.path('M-94 -92Q0 -78 94 -92L94 -68Q0 -54 -94 -68Z');
  }
  function ark(x, y, s) {
    const k = A.at(x, y, s, false), hull = 'M-145 -72L145 -72C134 -22 98 0 60 0L-60 0C-98 0 -134 -22 -145 -72Z';
    return k.path('M-84 -134L84 -134L84 -70L-84 -70Z') + k.path('M-104 -130L-64 -182L64 -182L104 -130Z') + k.path('M-19 -72L-19 -104A19 19 0 0 1 19 -104L19 -72Z') +
      k.circle(-54, -102, 14) + k.circle(54, -102, 14) + k.path(hull) + A.clip(k.d(hull), k.open('M-150 -38L150 -38')) + k.open(hull);
  }
  function lamb(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path(A.scallop(0, 0, 62, 42, 11)) + k.ellipse(50, -44, 12, 7, -30) +
      k.path('M62 -58C84 -60 96 -40 92 -20C88 -4 72 0 60 -6C46 -14 44 -32 48 -46C50 -54 55 -57 62 -58Z') + k.dot(76, -32, 3.4) + A.thin(k.open('M78 -16Q83 -12 88 -17'), 3);
  }
  function ram(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return A.sheep(x, y, s, flip) + k.circle(40, -95, 18) + A.thin(k.open('M40 -105A10 10 0 1 1 31 -95'), 3);
  }

  function pot(x, y, s) {
    const k = A.at(x, y, s, false), body = 'M-40 0C-72 -30 -72 -88 -34 -112L34 -112C72 -88 72 -30 40 0Z';
    return k.path(body) + A.clip(k.d(body), k.open('M-80 -66Q0 -50 80 -66')) + k.open(body) + k.ellipse(0, -116, 40, 13);
  }
  const bloom = (x, y, r) => A.path(A.scallop(x, y, r, r, 5, 0.62, -PI / 2)) + A.circle(x, y, r * 0.36);
  const heart = (x, y, s) => A.path(A.tf('M0 30C-30 8 -38 -12 -25 -24C-15 -33 -3 -28 0 -18C3 -28 15 -33 25 -24C38 -12 30 8 0 30Z', x, y, s, false));
  const loaf = (x, y, rx, ry) => A.ellipse(x, y, rx, ry) + A.thin(A.open(`M${n(x - rx * 0.45)} ${n(y - ry * 0.2)}Q${n(x - rx * 0.3)} ${n(y - ry * 0.6)} ${n(x - rx * 0.1)} ${n(y - ry * 0.25)}M${n(x + rx * 0.1)} ${n(y - ry * 0.25)}Q${n(x + rx * 0.25)} ${n(y - ry * 0.6)} ${n(x + rx * 0.45)} ${n(y - ry * 0.2)}`), 3.2);
  const drop = (x, y, s) => A.path(A.tf('M0 -30C-22 0 -18 22 0 22C18 22 22 0 0 -30Z', x, y, s || 1, false));
  function harp(x, y, s) {
    const k = A.at(x, y, s, false);
    return k.open('M-26 -190L-26 -70M0 -190L0 -74M26 -190L26 -70') +
      k.band('M-50 -60C-74 -110 -72 -160 -54 -204', 16) + k.band('M50 -60C74 -110 72 -160 54 -204', 16) + k.band('M-60 -198L60 -198', 16) +
      k.path('M-68 -70Q0 -90 68 -70L56 0Q0 14 -56 0Z') + k.circle(0, -34, 17);
  }
  function raven(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path('M-58 -34L-132 -58L-128 -12L-60 -4Z') + k.path('M-24 -44C-52 -104 -24 -156 34 -178C46 -124 34 -70 12 -30Z') +
      k.ellipse(0, -20, 74, 44) + k.path('M86 -58L132 -44L88 -30Z') + k.circle(62, -48, 31) + k.dot(72, -52, 4.6) +
      k.path('M-36 -22C-20 -52 30 -56 50 -30C30 -6 -14 -2 -36 -22Z');
  }
  function whale(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = 'M-300 0C-280 -150 -60 -210 120 -180C262 -158 330 -64 330 18C330 92 240 132 100 132C-60 132 -222 102 -300 0Z';
    return k.band('M70 -186C70 -250 30 -272 0 -258M70 -186C70 -260 116 -278 146 -262', 14) +
      k.path('M-285 -5C-330 -30 -352 -80 -404 -112C-386 -158 -332 -158 -310 -122C-300 -166 -256 -176 -236 -142C-268 -110 -270 -50 -262 -24Z') +
      k.path(body) + A.clip(k.d(body), k.open('M-330 16C-140 122 60 120 200 62Q272 74 336 16')) + k.open(body) +
      k.ellipse(222, -44, 20, 25, 0, 'fill="#111"') + k.circle(216, -53, 8, 'stroke="none"') + k.ellipse(268, -2, 24, 13);
  }
  function lily(x, y, s) {
    const k = A.at(x, y, s, false);
    return k.path('M0 0C-52 -30 -62 -92 -44 -134Q-22 -104 0 -152Q22 -104 44 -134C62 -92 52 -30 0 0Z') + A.thin(k.open('M0 -30L0 -96M-14 -40L-22 -86M14 -40L22 -86'), 3.2);
  }
  function camel(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = 'M-118 -150C-122 -196 -92 -214 -62 -214C-48 -276 30 -280 46 -214C88 -214 120 -196 118 -152C116 -112 84 -96 0 -96C-80 -96 -114 -110 -118 -150Z';
    const leg = (lx) => k.path(`M${lx - 15} -116L${lx - 13} -8Q${lx} 5 ${lx + 13} -8L${lx + 15} -116Z`);
    let t = leg(-53) + leg(95) + leg(-82) + leg(66);
    t += k.band('M-112 -176C-146 -166 -152 -128 -142 -102', 12) + k.ellipse(-141, -90, 11, 17, 8);
    t += k.path('M78 -200C108 -238 120 -290 114 -336L160 -336C166 -280 154 -214 122 -150Z');
    t += k.ellipse(120, -382, 11, 19, -18) + k.path('M96 -352C96 -382 124 -392 150 -388C186 -384 214 -372 214 -350C214 -330 196 -320 168 -320L124 -320C106 -322 96 -334 96 -352Z');
    t += k.path(body) + A.clip(k.d(body), k.path('M-52 -236Q-6 -222 40 -236L50 -132Q-6 -118 -62 -132Z')) + k.open(body);
    return t + k.ellipse(140, -358, 5.5, 7.5, 0, 'fill="#111"') + k.dot(200, -352, 2.6) + A.thin(k.open('M178 -334Q192 -330 204 -336'), 3);
  }
  function donkey(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = 'M-116 -140C-122 -186 -90 -204 -40 -202C0 -206 60 -206 90 -196C120 -184 122 -150 116 -122C108 -88 70 -76 0 -76C-70 -76 -110 -92 -116 -140Z';
    const leg = (lx) => k.path(`M${lx - 15} -96L${lx - 13} -8Q${lx} 5 ${lx + 13} -8L${lx + 15} -96Z`);
    let t = leg(-53) + leg(93) + leg(-82) + leg(64);
    t += k.band('M-110 -166C-146 -156 -152 -116 -142 -90', 12) + k.ellipse(-141, -78, 11, 17, 8);
    t += k.path('M62 -196L104 -276L176 -214L120 -128Z');
    t += k.ellipse(116, -322, 16, 50, -14) + k.ellipse(158, -330, 16, 50, 10);
    t += k.path(body) + A.clip(k.d(body), k.path('M-50 -214Q-4 -200 42 -214L50 -112Q-4 -98 -58 -112Z')) + k.open(body);
    t += k.path('M100 -250C100 -290 132 -304 164 -300C204 -296 240 -270 240 -236C240 -208 220 -194 190 -194L140 -196C114 -198 100 -220 100 -250Z') + k.path('M196 -272C226 -268 242 -252 240 -232C238 -208 220 -194 196 -194Z');
    return t + k.ellipse(150, -256, 6.5, 9, 0, 'fill="#111"') + k.dot(224, -236, 2.8) + A.thin(k.open('M206 -212Q218 -206 228 -214'), 3);
  }
  function boat(x, y, s, flip) {
    const k = A.at(x, y, s, flip), hull = 'M-150 -70L150 -70C136 -20 96 0 50 0L-50 0C-96 0 -136 -20 -150 -70Z';
    return k.band('M0 -70L0 -330', 12) + k.path('M14 -318Q124 -230 136 -98L14 -98Z') + k.path('M-14 -296Q-92 -220 -108 -98L-14 -98Z') +
      k.path(hull) + A.clip(k.d(hull), k.open('M-160 -36L160 -36')) + k.open(hull);
  }
  function quill(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path('M0 0C-36 -46 -38 -116 8 -172C46 -116 36 -46 8 0Z') + A.thin(k.open('M4 -6L7 -150'), 3.2) + k.path('M-3 0L11 0L5 34Z');
  }
  function scrollH(x, y, w, h, m) {
    let l = '';
    for (let i = 0; i < (m || 3); i++) { const yy = y - h / 2 + ((i + 1) * h) / ((m || 3) + 1); l += A.open(`M${x - w / 2 + 36} ${n(yy)}L${x + w / 2 - 36} ${n(yy)}`); }
    return A.rect(x - w / 2, y - h / 2, w, h) + A.thin(l, 3.2) + A.rect(x - w / 2 - 20, y - h / 2 - 16, 36, h + 32, 18) + A.rect(x + w / 2 - 16, y - h / 2 - 16, 36, h + 32, 18);
  }
  function house(x, y, w, h, dome) {
    return A.rect(x, y - h, w, h) + (dome ? A.path(`M${x} ${y - h}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y - h}Z`) : '') +
      A.path(`M${n(x + w * 0.34)} ${y}L${n(x + w * 0.34)} ${n(y - h * 0.5)}A${n(w * 0.16)} ${n(w * 0.16)} 0 0 1 ${n(x + w * 0.66)} ${n(y - h * 0.5)}L${n(x + w * 0.66)} ${y}Z`);
  }

  /* a disposizione di altri file */
  A.chibi = { fig: chibi, hand, fist, spot };

  const D = [];
  const add = (id, title, level, ref, text, make) => D.push({ id: 'chibi-' + id, title, level, ref, text, make });
  const SW = { sw: 5.5 };

  add('adamo-eva', 'Adamo ed Eva nel giardino', 2, 'Genesi 2,8-9', 'Dio piantò un giardino pieno di alberi e di frutti e lo affidò ad Adamo ed Eva.', () => {
    const ad = { x: 285, y: 905, h: 600, hair: 'short', arms: [95, null], collar: false, sash: false, mouth: 'open' };
    const ev = { x: 715, y: 905, h: 600, hair: 'long', fem: true, arms: [null, 95], collar: false, sash: false };
    let t = sun(108, 108, 54) + A.cloud(730, 150, 230);
    t += hill(690, 40, 30);
    t += A.path('M452 700Q480 520 458 350L542 350Q520 520 548 700Z');
    t += bush(500, 235, 245, 150, 12);
    for (const [x, y] of [[380, 195], [500, 140], [620, 195], [440, 285], [565, 285]]) t += A.circle(x, y, 25) + A.open(`M${x} ${y - 25}Q${x + 5} ${y - 38} ${x + 16} ${y - 42}`);
    t += chibi(ad) + chibi(ev);
    t += bush(285, 800, 240, 200, 12) + bush(715, 800, 240, 200, 12);
    for (const [x, y, r] of [[150, 760, -30], [290, 700, 20], [420, 790, -20], [600, 780, 25], [720, 700, -20], [860, 770, 30], [230, 880, 20], [780, 880, -25]]) {
      const c = Math.cos((r * PI) / 180), sn = Math.sin((r * PI) / 180);
      t += leaf(x, y, 92, r) + A.thin(A.open(`M${n(x - 30 * c)} ${n(y - 30 * sn)}L${n(x + 30 * c)} ${n(y + 30 * sn)}`), 3.2);
    }
    t += A.flower(120, 900, 26, 0) + A.flower(890, 905, 26, 0) + A.flower(335, 925, 24, 0) + A.flower(670, 930, 24, 0);
    t += A.sheep(500, 990, 1.2, false);
    return A.svg(t, SW);
  });

  add('noe', 'Noè e la colomba', 2, 'Genesi 8,11', 'La colomba tornò da Noè con un ramoscello d’ulivo: le acque si erano ritirate.', () => {
    const p = { x: 440, y: 920, h: 700, cover: 'cloth', beard: 2, brows: true, coat: true, arms: [[86, 21], [112, 20]] };
    let t = A.cloud(30, 170, 250) + A.cloud(390, 115, 190);
    t += bow(500, 830, [480, 430, 380, 330, 280]);
    t += ark(815, 838, 0.95);
    t += hill(825, 40, 40);
    const hl = hand(p, -1);
    t += staff(hl[0], 400, 935);
    t += chibi(p) + fist(p, -1);
    t += A.dove(815, 392, 0.62, true, false);
    t += A.open('M744 378Q716 380 696 400') + A.ellipse(730, 352, 26, 11, 50) + A.ellipse(688, 374, 26, 11, -15) + A.ellipse(712, 414, 26, 11, 70);
    t += A.flower(90, 930, 24, 0) + A.flower(640, 950, 24, 0) + tuft(250, 965) + tuft(900, 950);
    return A.svg(t, SW);
  });

  add('abramo', 'Abramo sotto le stelle', 2, 'Genesi 15,5', '«Guarda il cielo e conta le stelle, se ci riesci: così sarà la tua discendenza.»', () => {
    const p = { x: 365, y: 925, h: 690, cover: 'cloth', beard: 2, brows: true, cloak: true, arms: [20, [105, 24]], look: 1.5, mouth: 'open' };
    let t = moon(110, 130, 0.8);
    t += stars([[250, 90, 30], [420, 110, 36], [575, 65, 30], [700, 140, 36], [850, 90, 30], [930, 240, 30], [785, 300, 34], [900, 420, 30], [70, 300, 30], [80, 470, 30], [660, 350, 30], [770, 480, 30]]);
    t += A.path('M-10 660Q200 580 420 640T1010 610L1010 1010L-10 1010Z');
    t += tent(800, 885, 0.92);
    t += hill(885, 30, 20);
    t += chibi(p);
    t += stone(620, 940, 34) + stone(930, 950, 28) + tuft(120, 960);
    return A.svg(t, SW);
  });

  add('sara', 'Sara e il piccolo Isacco', 1, 'Genesi 21,6', 'Sara rise di gioia: Dio le aveva donato un figlio, proprio come aveva promesso.', () => {
    const p = { x: 390, y: 925, h: 700, cover: 'veil', fem: true, eyes: 'happy', hem: true, arms: [-14, -14] };
    let t = A.circle(130, 125, 62) + A.cloud(330, 150, 240);
    t += A.path('M-10 640Q260 560 520 630T1010 600L1010 1010L-10 1010Z');
    t += tent(775, 890, 1.15);
    t += hill(888, 30, 20);
    t += chibi(p);
    const k = A.at(390, 700, 1.1, false), wrap = 'M-112 -4C-112 -50 -40 -70 30 -62C92 -56 124 -30 120 6C114 42 40 58 -30 52C-82 48 -112 30 -112 -4Z';
    t += k.path(wrap) + A.clip(k.d(wrap), k.open('M-10 -80Q-40 0 -10 70M56 -80Q30 0 60 70')) + k.open(wrap);
    t += k.circle(-78, -30, 50) + A.thin(k.open('M-100 -30Q-93 -22 -86 -30M-70 -30Q-63 -22 -56 -30M-84 -10Q-78 -4 -72 -10'), 3.2) + k.open('M-96 -74Q-78 -62 -70 -80');
    t += tuft(110, 960) + tuft(640, 965) + stone(900, 955, 30);
    return A.svg(t, SW);
  });

  add('isacco', 'Isacco porta la legna', 2, 'Genesi 22,6-8', 'Isacco salì sul monte con suo padre: «Dio stesso provvederà», disse Abramo.', () => {
    const p = { x: 400, y: 925, h: 690, hair: 'side', tail: true, look: 1 };
    let t = A.circle(860, 130, 60) + A.cloud(90, 170, 250);
    t += A.path('M-10 720Q160 640 330 470Q420 380 520 430Q700 520 1010 560L1010 1010L-10 1010Z');
    t += bush(815, 800, 175, 115, 11) + leaf(740, 760, 80, -30) + leaf(880, 750, 80, 25) + leaf(930, 830, 70, -15);
    t += hill(888, 30, 20);
    const dx = 0.813, dy = -0.583;
    [[-45, 0, 600], [-15, -24, 660], [15, 10, 640], [45, -10, 590]].forEach(([o, a, len]) => {
      const x0 = 150 + o * 0.583 + a * dx, y0 = 800 + o * 0.813 + a * dy;
      t += A.band(`M${n(x0)} ${n(y0)}L${n(x0 + len * dx)} ${n(y0 + len * dy)}`, 22);
    });
    for (const f of [110, 530]) t += A.band(`M${n(150 + f * dx - 66 * 0.583)} ${n(800 + f * dy - 66 * 0.813)}L${n(150 + f * dx + 66 * 0.583)} ${n(800 + f * dy + 66 * 0.813)}`, 15);
    t += chibi(p);
    t += ram(775, 935, 1.45, true);
    t += tuft(120, 965) + stone(600, 955, 28);
    return A.svg(t, SW);
  });

  add('rebecca', 'Rebecca al pozzo', 2, 'Genesi 24,15-20', 'Rebecca attinse l’acqua al pozzo e ne diede con gentilezza al viandante e ai suoi cammelli.', () => {
    const p = { x: 315, y: 925, h: 680, hair: 'braids', fem: true, arms: [-14, -14], hem: true };
    let t = sun(110, 110, 54) + A.cloud(330, 160, 220);
    t += A.path('M-10 650Q230 590 480 640T1010 620L1010 1010L-10 1010Z');
    t += palm(915, 770, 1.5, -40);
    t += hill(890, 30, 20);
    t += well(710, 935, 1.2);
    t += chibi(p);
    t += jar(315, 792, 0.84) + fists(p);
    t += A.flower(90, 940, 24, 0) + tuft(505, 968) + stone(930, 960, 30);
    return A.svg(t, SW);
  });

  add('giacobbe', 'Il sogno di Giacobbe', 2, 'Genesi 28,12', 'Giacobbe sognò una scala che dalla terra arrivava fino al cielo, con gli angeli che salivano e scendevano.', () => {
    const p = { x: 275, y: 925, h: 650, hair: 'side', eyes: 'closed', arms: [20, 20], cloak: true };
    const an = { x: 668, y: 560, h: 270, hair: 'short', wings: true, halo: true, arms: [60, 60], sash: false, collar: false };
    let t = A.rays(900, 40, 20, 4, 1600, 0);
    t += A.circle(900, 40, 150);
    t += moon(110, 120, 0.7) + stars([[260, 110, 30], [430, 70, 30], [90, 300, 30], [560, 190, 30]]);
    t += A.path('M-10 700Q200 630 420 690T1010 650L1010 1010L-10 1010Z');
    t += A.band('M560 950L748 120M720 950L908 120', 20);
    for (let i = 0; i < 8; i++) { const y = 880 - i * 96, x = 576 + (880 - y) * 0.2265; t += A.band(`M${n(x)} ${y}L${n(x + 160)} ${y}`, 16); }
    t += chibi(an);
    t += A.cloud(590, 170, 400) + A.cloud(430, 250, 230);
    t += hill(890, 30, 20);
    t += stone(510, 925, 58) + chibi(p);
    t += tuft(80, 965) + tuft(860, 965) + stone(940, 950, 26);
    return A.svg(t, SW);
  });

  add('giuseppe', 'Giuseppe e la tunica colorata', 3, 'Genesi 37,3-9', 'Giuseppe ricevette dal padre una tunica bellissima e sognò il sole, la luna e undici stelle.', () => {
    const p = { x: 500, y: 925, h: 715, hair: 'side', arms: [62, 62], stripes: 7, sash: false, hem: true, collar: 'v', mouth: 'open',
      deco: (k) => k.open('M-24 -41Q0 -37 24 -41M-24 -27Q0 -23 24 -27') };
    let t = sun(100, 100, 54) + moon(905, 100, 0.62);
    for (let i = 0; i < 11; i++) { const a = ((213 + i * 11.4) * PI) / 180; t += star(500 + Math.cos(a) * 405, 470 + Math.sin(a) * 405, 31); }
    t += A.path('M-10 700Q230 620 480 680T1010 650L1010 1010L-10 1010Z');
    t += sheaf(275, 885, 0.82) + sheaf(725, 885, 0.82);
    t += hill(880, 30, 20);
    t += chibi(p);
    t += sheaf(105, 965, 1.12) + sheaf(895, 965, 1.12);
    t += A.flower(300, 955, 24, 0) + A.flower(700, 955, 24, 0) + A.flower(410, 972, 22, 0) + A.flower(590, 972, 22, 0);
    return A.svg(t, SW);
  });

  add('mose', 'Mosè con le tavole', 2, 'Esodo 31,18', 'Sul monte Sinai Mosè ricevette le due tavole di pietra con i dieci comandamenti.', () => {
    const p = { x: 500, y: 925, h: 700, cover: 'cloth', beard: 2, brows: true, coat: true, arms: [25, 25] };
    let t = A.rays(500, 120, 18, 10, 1600, 0) + A.circle(500, 120, 200);
    t += A.cloud(40, 250, 300) + A.cloud(670, 230, 300);
    t += A.path('M-70 760L150 440Q200 380 250 440L400 760Z') + A.path('M110 520Q150 560 200 520Q240 560 290 522L250 440Q200 380 150 440Z');
    t += A.path('M620 780L790 420Q840 360 890 420L1010 640L1010 780Z') + A.path('M752 500Q800 545 840 505Q880 545 928 492L890 420Q840 360 790 420Z');
    t += hill(880, 40, 20);
    t += chibi(p);
    t += tablets(500, 892, 1.2) + fists(p);
    t += bush(880, 915, 78, 46, 9) + flame(850, 880, 0.9) + flame(900, 872, 1.1);
    t += stone(120, 945, 40) + stone(200, 962, 26);
    return A.svg(t, SW);
  });

  add('miriam', 'Miriam e il tamburello', 1, 'Esodo 15,20-21', 'Dopo il passaggio del mare Miriam prese il tamburello e cantò al Signore con tutte le donne.', () => {
    const p = { x: 490, y: 925, h: 700, hair: 'bangs', fem: true, eyes: 'happy', mouth: 'open', hem: true, arms: [[120, 17], 62] };
    let t = A.circle(860, 130, 62);
    t += A.waves(560, 22, 150, 1010) + A.waves(650, 22, 150, 1010, 75);
    t += A.path('M-10 760Q250 720 500 750T1010 730L1010 1010L-10 1010Z');
    t += chibi(p);
    t += tamb(165, 420, 96) + fist(p, -1);
    t += note(790, 420, 1.3) + note(900, 320, 1.1);
    return A.svg(t, SW);
  });

  add('aronne', 'Aronne, il sommo sacerdote', 3, 'Esodo 28,15-30', 'Aronne portava sul cuore dodici pietre preziose, una per ogni tribù del popolo di Dio.', () => {
    const p = { x: 500, y: 925, h: 690, cover: 'turban', beard: 1, brows: true, sash: false, hem: true, collar: false, arms: [[84, 20], [84, 20]],
      deco: (k) => {
        let d = k.open('M-7.5 -45L-12.5 -60M7.5 -45L12.5 -60') + k.path('M-7.5 -45L7.5 -45L7.5 -27L-7.5 -27Z');
        d += k.open('M-2.5 -45L-2.5 -27M2.5 -45L2.5 -27M-7.5 -40.5L7.5 -40.5M-7.5 -36L7.5 -36M-7.5 -31.5L7.5 -31.5');
        for (const x of [-14, -7, 0, 7, 14]) d += k.circle(x, -21 + Math.abs(x) * 0.06, 2.3);
        return d;
      } };
    let t = '';
    for (let i = 0; i < 9; i++) t += A.open(`M${60 + i * 110} 96L${60 + i * 110} 800`);
    t += A.open('M-10 190L1010 190M-10 262L1010 262');
    for (let i = 0; i < 10; i++) t += A.poly([[5 + i * 110, 198], [33 + i * 110, 226], [5 + i * 110, 254], [-23 + i * 110, 226]]);
    t += A.path('M-10 -10L1010 -10L1010 96' + Array.from({ length: 9 }, (_, i) => `Q${945 - i * 110} 150 ${890 - i * 110} 96`).join('') + 'L-10 96Z');
    t += A.rect(-10, 800, 1020, 220);
    let fl = '';
    for (let i = 1; i < 8; i++) fl += A.open(`M${i * 125} 800L${n(500 + (i * 125 - 500) * 1.5)} 1010`);
    t += fl + A.open('M-10 870L1010 870M-10 940L1010 940');
    const hl = hand(p, -1), hr = hand(p, 1);
    t += staff(hl[0], 330, 940) + bloom(hl[0], 296, 36) + bloom(hl[0] - 52, 372, 30) + bloom(hl[0] + 54, 392, 30);
    t += chibi(p) + fist(p, -1);
    t += A.open(`M${hr[0] - 10} ${hr[1]}L${hr[0] - 34} ${hr[1] + 112}M${hr[0] + 10} ${hr[1]}L${hr[0] + 34} ${hr[1] + 112}`);
    t += A.path(`M${hr[0] - 52} ${hr[1] + 112}L${hr[0] + 52} ${hr[1] + 112}C${hr[0] + 52} ${hr[1] + 176} ${hr[0] - 52} ${hr[1] + 176} ${hr[0] - 52} ${hr[1] + 112}Z`);
    t += A.path(`M${hr[0] - 40} ${hr[1] + 112}C${hr[0] - 30} ${hr[1] + 76} ${hr[0] + 30} ${hr[1] + 76} ${hr[0] + 40} ${hr[1] + 112}Z`);
    t += A.rect(hr[0] - 24, hr[1] + 158, 48, 26, 6) + fist(p, 1);
    /* l'altare dei profumi */
    t += A.rect(836, 660, 136, 150) + A.rect(820, 632, 168, 32, 8) + A.path('M836 632L836 600L862 632Z') + A.path('M972 632L972 600L946 632Z');
    t += A.rect(866, 690, 76, 90, 8) + A.thin(A.open('M904 600C880 570 926 550 904 520M930 596C914 574 950 560 936 536'), 3.2);
    return A.svg(t, { sw: 5 });
  });

  add('giosue', 'Giosuè e la tromba', 2, 'Giosuè 6,20', 'Al suono delle trombe e al grido del popolo le mura di Gerico crollarono.', () => {
    const p = { x: 345, y: 925, h: 690, hair: 'short', beard: 1, cover: 'band', arms: [20, [96, 15]], cloak: true, look: 1.5, mouth: 'none' };
    let t = sun(120, 105, 54) + A.cloud(430, 170, 230);
    let d = 'M-10 900L-10 345';
    for (let x = -10; x < 1010; x += 130) d += `L${x + 65} 345L${x + 65} 400L${x + 130} 400L${x + 130} 345`;
    t += A.path(d + 'L1040 900Z') + bricks(-10, 400, 1030, 900, 5, 208);
    t += A.path('M730 900L730 205L772 205L772 250L814 250L814 205L866 205L866 250L908 250L908 205L950 205L950 900Z');
    t += A.path('M810 470L810 380A30 30 0 0 1 870 380L870 470Z');
    t += A.thin(A.open('M750 560L800 560M880 640L930 640M750 740L800 740M870 300L920 300'), 3.2);
    t += hill(888, 20, 10);
    t += chibi(p);
    t += A.path('M368 518C450 524 540 512 598 452C612 434 662 438 670 462C640 550 520 592 368 544Z') + A.ellipse(634, 449, 38, 14, 18);
    t += A.thin(A.open('M468 524Q478 548 468 574M520 514Q532 540 524 566'), 3.2);
    t += fist(p, 1);
    t += stone(640, 950, 34) + stone(710, 968, 24) + tuft(90, 965);
    return A.svg(t, SW);
  });

  add('debora', 'Debora sotto la palma', 1, 'Giudici 4,4-5', 'Debora sedeva sotto una palma e aiutava il popolo con parole sagge.', () => {
    const p = { x: 380, y: 925, h: 690, hair: 'bangs', fem: true, arms: [20, 72] };
    let t = A.circle(120, 120, 60);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += palm(810, 935, 2.3, -30, 100, 3);
    t += hill(888, 30, 20);
    t += chibi(p);
    const h = hand(p, 1);
    t += A.rect(h[0] - 22, h[1] - 86, 44, 172, 22) + A.ellipse(h[0], h[1] - 72, 22, 10) + fist(p, 1);
    t += stone(600, 958, 30);
    return A.svg(t, SW);
  });

  add('gedeone', 'Gedeone con la fiaccola', 2, 'Giudici 7,16-20', 'Con poche persone, fiaccole, brocche e trombe, Gedeone si fidò del Signore.', () => {
    const p = { x: 500, y: 925, h: 690, hair: 'curly', beard: 1, cloak: true, arms: [[75, 20], [75, 20]] };
    const hl = hand(p, -1), hr = hand(p, 1);
    let t = moon(880, 120, 0.75) + stars([[110, 100, 34], [300, 70, 30], [660, 80, 30], [80, 330, 30], [930, 330, 30], [770, 250, 30]]);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += tent(105, 760, 0.52) + tent(905, 745, 0.52);
    t += hill(888, 30, 20);
    t += staff(hl[0], hl[1] - 105, hl[1] + 60, 20) + flame(hl[0] + 4, hl[1] - 96, 1.75) + flame(hl[0] + 3, hl[1] - 106, 0.8);
    t += chibi(p) + fist(p, -1);
    t += A.open(`M${hr[0]} ${hr[1]}L${hr[0] - 52} ${hr[1] + 96}M${hr[0]} ${hr[1]}L${hr[0] + 52} ${hr[1] + 96}`) + jar(hr[0], hr[1] + 262, 1.1) + fist(p, 1);
    t += stone(250, 955, 30) + tuft(860, 965);
    return A.svg(t, SW);
  });

  add('sansone', 'Sansone il forte', 2, 'Giudici 16,28', 'La forza di Sansone era un dono di Dio: a lui Sansone si rivolgeva nella preghiera.', () => {
    const p = { x: 500, y: 930, h: 690, hair: 'wavy', beard: 1, cover: 'band', drape: 'l', arms: [[92, 19], [92, 19]], mouth: 'open' };
    let t = bricks(-10, 140, 1010, 850, 4, 340);
    t += A.rect(-10, 70, 1020, 70) + A.rect(-10, -10, 1020, 82);
    for (let i = 0; i < 6; i++) t += A.circle(90 + i * 164, 106, 20);
    t += A.rect(-10, 850, 1020, 170);
    let fl = '';
    for (let i = 1; i < 6; i++) fl += A.open(`M${i * 167} 850L${n(500 + (i * 167 - 500) * 1.4)} 1010`);
    t += fl;
    t += pillar(165, 140, 870, 104) + pillar(835, 140, 870, 104);
    t += chibi(p);
    return A.svg(t, SW);
  });

  add('rut', 'Rut con le spighe', 2, 'Rut 2,2-3', 'Rut andò nei campi a raccogliere le spighe per sé e per Noemi.', () => {
    const p = { x: 390, y: 925, h: 690, cover: 'veil', fem: true, hem: true, collar: false, arms: [-14, -14] };
    let t = sun(860, 125, 56) + A.cloud(80, 170, 240);
    t += A.path('M-10 660Q250 600 520 650T1010 620L1010 1010L-10 1010Z');
    for (const [x, h, l] of [[650, 300, 20], [730, 370, -14], [810, 310, 16], [890, 380, -18], [950, 320, -12], [60, 330, 14], [140, 280, 16]]) t += wheat(x, 900, h, l);
    t += hill(888, 30, 20);
    t += chibi(p);
    t += sheaf(390, 792, 0.95) + fists(p);
    t += basket(800, 955, 1.1);
    t += tuft(610, 968) + tuft(200, 968);
    return A.svg(t, SW);
  });

  add('noemi', 'Noemi torna a Betlemme', 1, 'Rut 1,19-22', 'Noemi tornò a Betlemme insieme a Rut, che non volle lasciarla sola.', () => {
    const p = { x: 490, y: 925, h: 680, cover: 'veil', brows: true, coat: true, arms: [20, [88, 21]] };
    const h = hand(p, 1), hl = hand(p, -1);
    let t = A.circle(870, 125, 60) + A.cloud(560, 190, 220);
    t += house(60, 520, 84, 90, true) + house(144, 540, 76, 70, false);
    t += A.path('M-10 610Q150 470 330 560Q520 640 1010 590L1010 1010L-10 1010Z');
    t += A.path('M-10 1010C110 900 290 830 240 700C226 660 204 610 214 548L262 556C254 610 284 650 304 700C380 840 300 920 340 1010Z');
    t += staff(h[0], 380, 940) + chibi(p) + fist(p, 1);
    t += A.path(`M${hl[0]} ${hl[1] + 20}C${hl[0] - 56} ${hl[1] + 36} ${hl[0] - 62} ${hl[1] + 116} ${hl[0]} ${hl[1] + 124}C${hl[0] + 62} ${hl[1] + 116} ${hl[0] + 56} ${hl[1] + 36} ${hl[0]} ${hl[1] + 20}Z`) + fist(p, -1);
    t += stone(880, 955, 30) + tuft(760, 968) + tuft(120, 800);
    return A.svg(t, SW);
  });

  add('anna', 'Anna in preghiera', 1, '1 Samuele 1,10-17', 'Anna aprì il suo cuore al Signore nel tempio, e il Signore ascoltò la sua preghiera.', () => {
    const p = { x: 500, y: 925, h: 690, cover: 'veil', fem: true, eyes: 'closed', hem: true, arms: [-26, -26] };
    let t = A.rect(-10, -10, 1020, 150) + A.rect(-10, 860, 1020, 160);
    t += A.open('M250 860L190 1010M750 860L810 1010');
    for (const x of [300, 700]) t += A.open(`M${x} 140L${x} 215`) + A.path(`M${x - 46} 215L${x + 46} 215C${x + 46} 262 ${x - 46} 262 ${x - 46} 215Z`) + flame(x, 216, 0.62);
    t += pillar(110, 140, 880, 96, false) + pillar(890, 140, 880, 96, false);
    t += chibi(p);
    return A.svg(t, SW);
  });

  add('samuele', 'Il piccolo Samuele', 1, '1 Samuele 3,10', '«Parla, Signore, il tuo servo ti ascolta», rispose Samuele nella notte.', () => {
    const p = { x: 400, y: 930, h: 620, hair: 'short', mouth: 'o', arms: [20, 78], collar: 'v' };
    const h = hand(p, 1);
    let t = A.path('M640 470L640 250A135 135 0 0 1 910 250L910 470Z') + A.rect(615, 470, 320, 34, 8);
    t += moon(775, 255, 0.72) + star(700, 400, 32) + star(850, 390, 30);
    t += A.rect(-10, 850, 1020, 170);
    t += A.path('M590 1010L590 912Q590 880 624 880L1010 880L1010 1010Z') + A.open('M590 940Q800 920 1010 940') + A.ellipse(900, 872, 84, 32);
    t += pot(130, 945, 1.45);
    t += chibi(p);
    t += lamp(h[0] + 80, h[1] + 34, 1.15) + fist(p, 1);
    return A.svg(t, SW);
  });

  add('davide-fionda', 'Davide con la fionda', 1, '1 Samuele 17,40', 'Davide scelse cinque sassi lisci dal torrente e si fidò del Signore.', () => {
    const p = { x: 390, y: 925, h: 680, hair: 'curly', drape: 'l', arms: [20, [112, 19]], mouth: 'open' };
    const h = hand(p, 1);
    let t = A.circle(120, 120, 60) + A.cloud(640, 170, 240);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += A.sheep(850, 812, 1.2, true);
    t += hill(888, 30, 20);
    t += chibi(p);
    t += A.open(`M${h[0]} ${h[1]}C${h[0] - 40} ${h[1] - 120} ${h[0] + 120} ${h[1] - 170} ${h[0] + 160} ${h[1] - 70}`) + A.ellipse(h[0] + 164, h[1] - 56, 34, 22, 25) + fist(p, 1);
    for (const [x, y, r] of [[600, 942, 30], [668, 962, 26], [730, 938, 28], [796, 960, 26], [856, 940, 28]]) t += stone(x, y, r);
    t += tuft(110, 962);
    return A.svg(t, SW);
  });

  add('davide-arpa', 'Davide e l’arpa', 2, '1 Samuele 16,23 · Salmo 23', 'Davide suonava l’arpa e cantava: «Il Signore è il mio pastore, non manco di nulla».', () => {
    const p = { x: 345, y: 925, h: 680, hair: 'curly', eyes: 'happy', mouth: 'open', arms: [20, 55], tail: true };
    let t = sun(110, 110, 54) + A.cloud(330, 150, 220);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += A.tree(900, 720, 1.3);
    t += hill(888, 30, 20);
    t += chibi(p);
    t += harp(652, 912, 1.5) + fist(p, 1);
    t += note(640, 420, 1.3) + note(780, 330, 1.15) + note(560, 300, 1.1);
    t += A.sheep(870, 960, 1.2, true) + tuft(90, 962) + A.flower(560, 955, 24, 0);
    return A.svg(t, SW);
  });

  add('gionata', 'Gionata, l’amico fedele', 1, '1 Samuele 18,1-4', 'Gionata volle bene a Davide come a se stesso e gli regalò il suo mantello e il suo arco.', () => {
    const p = { x: 480, y: 925, h: 680, hair: 'side', cover: 'band', cloak: true, arms: [[84, 20], 20] };
    const hl = hand(p, -1), hr = hand(p, 1);
    let t = A.circle(860, 125, 60) + A.cloud(560, 190, 220);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += A.path('M720 900C700 790 770 730 850 750C930 770 965 840 950 900Z') + A.thin(A.open('M780 800Q800 780 830 790M860 850Q890 840 905 860'), 3.2);
    t += hill(888, 30, 20);
    t += A.band(`M${hl[0]} 380C${hl[0] - 120} 480 ${hl[0] - 120} 720 ${hl[0]} 820`, 15) + A.open(`M${hl[0]} 380L${hl[0]} 820`);
    t += chibi(p) + fist(p, -1);
    t += A.open(`M${hr[0]} ${hr[1] - 60}L${hr[0]} ${hr[1] + 150}`) + A.path(`M${hr[0] - 22} ${hr[1] + 150}L${hr[0] + 22} ${hr[1] + 150}L${hr[0]} ${hr[1] + 196}Z`);
    t += A.path(`M${hr[0]} ${hr[1] - 50}L${hr[0] - 26} ${hr[1] - 78}L${hr[0] - 26} ${hr[1] - 112}L${hr[0]} ${hr[1] - 86}L${hr[0] + 26} ${hr[1] - 112}L${hr[0] + 26} ${hr[1] - 78}Z`) + fist(p, 1);
    t += tuft(110, 962);
    return A.svg(t, SW);
  });

  add('salomone', 'Il re Salomone', 3, '1 Re 3,9-12', 'Salomone non chiese ricchezze ma un cuore saggio, e costruì il tempio del Signore.', () => {
    const p = { x: 500, y: 935, h: 590, hair: 'short', beard: 1, crown: true, cloak: true, hem: true, tail: true, arms: [[84, 19], [84, 19]] };
    const hl = hand(p, -1), hr = hand(p, 1);
    let t = A.path('M40 250L500 40L960 250Z') + A.path('M150 232L500 72L850 232Z') + A.circle(500, 165, 44) + star(500, 165, 30, 4) + A.circle(345, 205, 16) + A.circle(655, 205, 16);
    t += A.rect(30, 250, 940, 62);
    for (let i = 0; i < 9; i++) t += A.rect(62 + i * 100, 266, 76, 30, 6);
    t += A.rect(60, 312, 880, 560);
    t += A.path('M380 872L380 470A120 120 0 0 1 620 470L620 872Z') + A.open('M500 350L500 872M380 600L620 600M380 740L620 740');
    for (const x of [130, 290, 710, 870]) t += pillar(x, 312, 872, 84);
    for (const x of [210, 790]) t += A.band(`M${x} 872L${x} 640`, 14) + A.path(`M${x - 44} 640L${x + 44} 640C${x + 44} 600 ${x - 44} 600 ${x - 44} 640Z`) + flame(x, 606, 0.7);
    for (let r = 0; r < 3; r++) {
      const y = 872 + r * 46, x0 = 30 - r * 14, w = 940 + r * 28;
      t += A.rect(x0, y, w, 46);
      for (let i = 1; i < 6; i++) t += A.open(`M${n(x0 + (i * w) / 6 + (r % 2 ? w / 12 : 0) - (r % 2 && i === 5 ? 0 : 0))} ${y}L${n(x0 + (i * w) / 6 + (r % 2 ? w / 12 : 0))} ${y + 46}`);
    }
    t += staff(hl[0], 440, 930, 14) + A.circle(hl[0], 420, 30) + star(hl[0], 420, 20, 4);
    t += chibi(p) + fist(p, -1);
    t += heart(hr[0] + 4, hr[1] - 96, 1.9);
    return A.svg(t, { sw: 5 });
  });

  add('elia', 'Elia e il corvo', 1, '1 Re 17,2-6', 'Presso il torrente i corvi portavano a Elia pane al mattino e alla sera.', () => {
    const p = { x: 350, y: 925, h: 680, hair: 'old', beard: 2, brows: true, cloak: true, arms: [20, [105, 22]], look: 1.5 };
    let t = A.cloud(60, 170, 250) + A.cloud(700, 120, 210);
    t += A.path('M-10 610C40 500 100 400 170 400C236 400 284 480 340 580L-10 760Z') + A.path('M1010 570C960 440 900 370 836 372C770 376 700 520 640 670L1010 760Z');
    t += A.path('M-10 700Q250 640 520 690T1010 660L1010 1010L-10 1010Z');
    t += hill(888, 30, 20);
    t += A.path('M470 1010C560 930 720 900 1010 884L1010 1010Z') + A.open('M640 960Q680 944 720 960T800 960M800 925Q840 910 880 925T960 925');
    t += chibi(p);
    t += raven(800, 420, 1.2, true) + loaf(634, 392, 40, 26);
    t += stone(570, 935, 44) + stone(120, 950, 34) + tuft(250, 965);
    return A.svg(t, SW);
  });

  add('eliseo', 'Eliseo e l’olio della vedova', 1, '2 Re 4,1-7', 'L’olio non finì finché ci furono vasi da riempire: così Eliseo aiutò una mamma e i suoi figli.', () => {
    const p = { x: 400, y: 925, h: 680, hair: 'bald', beard: 1, brows: true, cloak: true, arms: [-10, -10] };
    let t = A.rect(-10, 850, 1020, 170);
    t += A.rect(640, 150, 240, 200, 10) + A.open('M760 150L760 350M640 250L880 250');
    t += pot(750, 930, 1.5) + pot(930, 955, 1.0) + pot(110, 940, 1.25);
    t += chibi(p);
    t += pot(400, 812, 0.82) + fists(p);
    return A.svg(t, SW);
  });

  add('ester', 'La regina Ester', 2, 'Ester 4,14', 'Ester fu coraggiosa e parlò al re per salvare il suo popolo.', () => {
    const p = { x: 500, y: 935, h: 610, hair: 'bangs', fem: true, crown: true, cloak: true, hem: true, tail: true, arms: [20, [84, 19]] };
    const h = hand(p, 1);
    let t = A.rect(-10, 880, 1020, 140);
    for (let i = 1; i < 8; i++) t += A.open(`M${i * 125} 880L${n(500 + (i * 125 - 500) * 1.5)} 1010`);
    t += A.open('M-10 940L1010 940');
    t += star(500, 92, 40) + star(425, 160, 30) + star(575, 160, 30);
    t += A.path('M110 880L110 430C110 290 190 150 345 62C345 300 300 470 240 548C266 600 266 760 254 880Z') + A.path('M890 880L890 430C890 290 810 150 655 62C655 300 700 470 760 548C734 600 734 760 746 880Z');
    t += A.rect(184, 534, 84, 30, 12) + A.rect(732, 534, 84, 30, 12);
    t += A.band('M95 890L95 430A405 405 0 0 1 905 430L905 890', 44);
    t += staff(h[0], 420, 935, 14) + star(h[0], 392, 40);
    t += chibi(p) + fist(p, 1);
    return A.svg(t, SW);
  });

  add('daniele', 'Daniele e il leone', 2, 'Daniele 6,23', 'Daniele pregava ogni giorno. Tra i leoni non ebbe alcun male: Dio era con lui.', () => {
    const p = { x: 310, y: 925, h: 660, hair: 'short', eyes: 'closed', arms: [-26, -26], drape: 'l' };
    let t = bricks(-10, 40, 1010, 860, 5, 260);
    t += A.path('M610 330L610 170A90 90 0 0 1 790 170L790 330Z') + A.open('M670 100L670 330M730 100L730 330') + star(905, 150, 34);
    t += A.path('M-10 870Q250 840 500 860T1010 850L1010 1010L-10 1010Z');
    t += A.lion(735, 940, 1.75, { sleep: true });
    t += chibi(p);
    t += stone(560, 958, 30) + tuft(90, 968);
    return A.svg(t, SW);
  });

  add('giona', 'Giona e la balena', 2, 'Giona 2,1-11', 'Dal ventre del grande pesce Giona pregò il Signore, e il pesce lo riportò sulla spiaggia.', () => {
    const p = { x: 230, y: 945, h: 520, hair: 'side', beard: 1, arms: [98, 98], mouth: 'open' };
    let t = sun(880, 110, 54) + A.cloud(60, 160, 260);
    t += whale(620, 440, 0.95, false);
    for (const [x, y] of [[640, 130], [700, 96], [770, 100], [828, 136]]) t += drop(x, y, 0.9);
    t += A.waves(530, 22, 140, 1010) + A.waves(625, 22, 140, 1010, 70);
    t += A.fish(830, 740, 1.3, true) + A.fish(620, 700, 1.0, false);
    t += A.path('M-10 740Q260 690 480 800Q680 890 1010 900L1010 1010L-10 1010Z');
    t += chibi(p);
    t += star(620, 940, 36) + stone(800, 950, 30) + stone(450, 960, 24);
    return A.svg(t, SW);
  });

  add('isaia', 'Isaia e la grande luce', 1, 'Isaia 9,1', '«Il popolo che camminava nelle tenebre ha visto una grande luce.»', () => {
    const p = { x: 500, y: 925, h: 690, hair: 'old', beard: 2, brows: true, arms: [25, 25] };
    let t = A.rays(500, 90, 12, 15, 1600, 112) + A.circle(500, 90, 112) + burst(500, 90, 84, 44, 8, 0);
    t += A.path('M-10 700Q250 630 520 690T1010 660L1010 1010L-10 1010Z');
    t += hill(888, 30, 20);
    t += chibi(p);
    t += scroll(500, 772, 250, 130, 3) + fists(p);
    return A.svg(t, SW);
  });

  add('geremia', 'Geremia e il ramo di mandorlo', 1, 'Geremia 1,11-12', 'Geremia vide un ramo di mandorlo in fiore: Dio veglia sulla sua parola per realizzarla.', () => {
    const p = { x: 380, y: 925, h: 680, hair: 'short', beard: 1, coat: true, arms: [20, [84, 19]] };
    const h = hand(p, 1);
    let t = A.circle(130, 125, 60) + A.cloud(700, 190, 240);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += hill(888, 30, 20);
    t += A.ellipse(820, 905, 130, 28) + pot(820, 896, 1.5);
    t += A.band(`M${h[0]} ${h[1] + 70}C${h[0] - 6} ${h[1] - 90} ${h[0] + 40} ${h[1] - 200} ${h[0] + 110} ${h[1] - 300}`, 14);
    t += leaf(h[0] + 48, h[1] - 96, 84, -35) + leaf(h[0] - 30, h[1] - 150, 84, 35);
    t += bloom(h[0] + 116, h[1] - 316, 38) + bloom(h[0] + 92, h[1] - 196, 32) + bloom(h[0] - 12, h[1] - 236, 32);
    t += chibi(p) + fist(p, 1);
    t += tuft(110, 962);
    return A.svg(t, SW);
  });

  add('maria', 'Maria, la mamma di Gesù', 2, 'Luca 1,46-49', '«L’anima mia magnifica il Signore»: Maria disse il suo sì con tutto il cuore.', () => {
    const p = { x: 500, y: 915, h: 660, cover: 'veil', halo: true, fem: true, eyes: 'closed', hem: true, arms: [-26, -26] };
    let t = stars([[215, 215, 32], [345, 105, 32], [500, 62, 34], [655, 105, 32], [785, 215, 32]]);
    t += A.path('M-10 720Q250 660 520 710T1010 690L1010 1010L-10 1010Z');
    for (const [x, y] of [[120, 560], [880, 560]]) {
      t += A.band(`M${x} 960L${x} ${y}`, 14) + leaf(x - 44, y + 190, 96, 40) + leaf(x + 44, y + 250, 96, -40) + lily(x, y + 6, 1.05);
    }
    t += hill(880, 30, 20);
    t += chibi(p);
    t += A.flower(270, 950, 24, 0) + A.flower(730, 950, 24, 0);
    return A.svg(t, SW);
  });

  add('giuseppe-falegname', 'Giuseppe il falegname', 1, 'Matteo 13,55', 'Giuseppe lavorava il legno a Nazaret e si prendeva cura di Gesù e di Maria.', () => {
    const p = { x: 340, y: 925, h: 680, cover: 'cloth', beard: 1, sash: false, arms: [20, [84, 19]],
      deco: (k) => k.open('M-11 -44L-13.5 -60M11 -44L13.5 -60') + k.path('M-11 -44L11 -44L14.5 -11L-14.5 -11Z') + k.path('M-6.5 -28L6.5 -28L6.5 -19L-6.5 -19Z') };
    const h = hand(p, 1);
    let t = A.rect(-10, 850, 1020, 170);
    t += A.rect(680, 110, 230, 210, 10) + A.open('M795 110L795 320M680 215L910 215') + A.circle(738, 165, 26);
    t += A.rect(690, 730, 44, 190) + A.rect(916, 730, 44, 190) + A.rect(640, 690, 370, 44, 8);
    t += A.rect(660, 640, 330, 50, 6) + A.thin(A.open('M690 656Q780 648 860 658M720 676Q820 668 950 674'), 3.2);
    t += A.path('M676 640L676 606L890 584L890 640Z') + A.thin(A.open('M690 630L702 618L714 630L726 618L738 630L750 618L762 630L774 618L786 630L798 618L810 630L822 618L834 630L846 618L858 630L870 618'), 3.2);
    t += A.path('M890 572L960 572Q984 572 984 596L984 620Q984 644 960 644L890 644Z') + A.ellipse(936, 608, 22, 14);
    t += A.band(`M${h[0]} ${h[1] + 64}L${h[0]} ${h[1] - 120}`, 16) + A.rect(h[0] - 62, h[1] - 168, 124, 52, 10);
    t += chibi(p) + fist(p, 1);
    t += A.thin(A.open('M540 962A26 26 0 1 1 578 978M130 955A26 26 0 1 1 168 971'), 3.2);
    return A.svg(t, SW);
  });

  add('gesu-bambino', 'Gesù bambino nella mangiatoia', 1, 'Luca 2,7', 'Maria avvolse Gesù in fasce e lo depose in una mangiatoia: è nato il Salvatore.', () => {
    const b = { x: 390, y: 880, h: 470, headOnly: true, hair: 'side', halo: true, eyes: 'closed' };
    let t = A.rays(500, 120, 16, 0, 1600, 130) + A.circle(500, 120, 130) + burst(500, 120, 100, 52, 8, 0);
    t += A.path('M-10 800Q250 770 500 790T1010 780L1010 1010L-10 1010Z');
    t += A.band('M300 780L230 960M700 780L770 960', 22);
    t += A.path(A.scallop(500, 640, 300, 60, 14));
    const wrap = 'M430 600C520 520 730 520 790 590C830 640 790 700 700 708C600 716 480 700 430 660Z';
    t += A.path(wrap) + A.clip(wrap, A.open('M560 520Q530 620 570 720M680 520Q650 620 690 720')) + A.open(wrap);
    t += chibi(b);
    t += A.path('M190 650L810 650L750 820L250 820Z') + A.open('M218 730L782 730');
    t += tuft(110, 950, 1.2) + tuft(890, 950, 1.2) + tuft(500, 960, 1.1);
    return A.svg(t, SW);
  });

  add('pastorello', 'Il pastorello e l’agnello', 1, 'Luca 2,8-12', 'Ai pastori che vegliavano di notte un angelo portò la notizia più bella.', () => {
    const p = { x: 430, y: 925, h: 680, cover: 'cloth', drape: 'r', arms: [[86, 21], 28] };
    const hl = hand(p, -1), hr = hand(p, 1);
    let t = burst(820, 150, 78, 41, 8, 0) + stars([[110, 110, 32], [300, 80, 30], [930, 400, 30]]);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += hill(888, 30, 20);
    t += A.band(`M${hl[0]} 940L${hl[0]} 350C${hl[0]} 270 ${hl[0] - 100} 270 ${hl[0] - 100} 350`, 15);
    t += chibi(p) + fist(p, -1);
    t += lamb(hr[0] + 56, hr[1] - 4, 1.5, false) + fist(p, 1);
    t += tuft(840, 962) + stone(700, 955, 28);
    return A.svg(t, SW);
  });

  add('gabriele', 'L’angelo Gabriele', 2, 'Luca 1,26-31', '«Rallegrati, piena di grazia: il Signore è con te», disse l’angelo a Maria.', () => {
    const p = { x: 500, y: 850, h: 600, hair: 'side', wings: true, halo: true, hem: true, tail: true, feet: false, arms: [62, [108, 20]] };
    const hl = hand(p, -1);
    let t = A.rays(500, 394, 16, 11.25, 1600, 0);
    t += stars([[110, 160, 36], [890, 160, 36], [290, 80, 30], [710, 80, 30]]);
    t += chibi(p);
    t += A.band(`M${hl[0] + 6} ${hl[1] + 70}L${hl[0] - 34} ${hl[1] - 130}`, 14) + lily(hl[0] - 36, hl[1] - 126, 1.0) + fist(p, -1);
    t += A.cloud(-60, 1004, 430) + A.cloud(620, 1004, 440) + A.cloud(270, 1010, 470);
    return A.svg(t, SW);
  });

  add('mago-oro', 'Il mago che porta l’oro', 2, 'Matteo 2,11', 'I Magi aprirono i loro scrigni e offrirono al Bambino l’oro, dono per un re.', () => {
    const p = { x: 400, y: 935, h: 600, hair: 'old', beard: 2, brows: true, crown: true, cloak: true, hem: true, arms: [15, 15] };
    let t = A.path('M770 170C640 210 420 190 250 80Q244 98 268 106C430 240 640 270 800 220Z') + burst(800, 170, 84, 44, 8, 0);
    t += stars([[110, 130, 32], [930, 400, 30], [600, 90, 30]]);
    t += A.path('M-10 700Q230 620 480 690T1010 640L1010 1010L-10 1010Z');
    t += palm(880, 900, 1.5, -30, 130);
    t += hill(892, 30, 20);
    t += chibi(p);
    const cx = 400, cy = 808;
    t += A.rect(cx - 104, cy - 30, 208, 92, 8) + A.path(`M${cx - 112} ${cy - 30}C${cx - 112} ${cy - 92} ${cx + 112} ${cy - 92} ${cx + 112} ${cy - 30}Z`) + A.open(`M${cx - 104} ${cy + 16}L${cx + 104} ${cy + 16}`) + A.circle(cx, cy - 26, 20);
    t += fists(p);
    t += stone(680, 955, 30) + tuft(120, 962);
    return A.svg(t, SW);
  });

  add('mago-incenso', 'Il mago che porta l’incenso', 2, 'Matteo 2,1-2', '«Abbiamo visto spuntare la sua stella e siamo venuti ad adorarlo.»', () => {
    const p = { x: 330, y: 935, h: 640, cover: 'turban', beard: 1, cloak: true, coat: true, arms: [5, 5] };
    let t = A.path('M240 150C370 190 590 170 760 60Q766 78 742 86C580 220 370 250 210 200Z') + burst(210, 150, 84, 44, 8, 0);
    t += stars([[880, 110, 32], [560, 250, 30], [940, 330, 30]]);
    t += A.path('M-10 700Q230 640 480 690T1010 650L1010 1010L-10 1010Z');
    t += hill(892, 30, 20);
    t += camel(795, 940, 1.05, true);
    t += chibi(p);
    const k = A.at(330, 838, 1, false);
    t += k.path('M-52 0C-84 -30 -74 -84 -32 -100L32 -100C74 -84 84 -30 52 0Z') + k.path('M-36 -100Q0 -160 36 -100Z') + k.circle(0, -138, 15) + k.open('M-66 -52Q0 -38 66 -52');
    t += A.thin(k.open('M0 -160C-24 -184 22 -200 0 -226M26 -150C10 -176 50 -190 34 -214'), 3.2);
    t += fists(p);
    t += stone(600, 960, 28) + tuft(930, 965);
    return A.svg(t, SW);
  });

  add('mago-mirra', 'Il mago che porta la mirra', 3, 'Matteo 2,9-11', 'La stella si fermò sopra il luogo dove si trovava il Bambino, e i Magi provarono una grandissima gioia.', () => {
    const p = { x: 500, y: 940, h: 590, hair: 'curly', beard: 1, crown: true, cloak: true, hem: true, stripes: 5, sash: false, collar: false, arms: [5, 5],
      deco: (k) => k.open('M-24 -41Q0 -37 24 -41M-24 -27Q0 -23 24 -27') };
    let t = A.rays(500, 110, 16, 11.25, 1600, 130) + burst(500, 110, 104, 54, 8, 0);
    t += stars([[110, 90, 32], [250, 200, 30], [890, 90, 32], [750, 200, 30], [70, 330, 30], [930, 330, 30]]);
    t += A.path('M-10 600Q250 540 500 580T1010 560L1010 1010L-10 1010Z');
    t += house(30, 590, 96, 110, true) + house(126, 600, 84, 80, false) + house(210, 592, 100, 124, true) + house(690, 590, 100, 120, true) + house(790, 596, 84, 80, false) + house(874, 590, 100, 110, true);
    for (const [x, y] of [[152, 548], [816, 546]]) t += A.rect(x, y, 30, 30, 4);
    t += palm(120, 900, 1.25, 20, 130) + palm(885, 905, 1.25, -20, 130);
    t += A.path('M-10 780Q250 730 500 770T1010 750L1010 1010L-10 1010Z');
    t += hill(895, 30, 20);
    t += chibi(p);
    const k = A.at(500, 850, 1, false);
    t += k.path('M-26 -96L26 -96L26 -70C70 -52 78 -6 40 12L-40 12C-78 -6 -70 -52 -26 -70Z') + k.path('M-34 -122L34 -122L30 -96L-30 -96Z') + k.circle(0, -133, 17) + k.open('M-62 -28Q0 -14 62 -28');
    t += fists(p);
    for (const [x, y, r] of [[250, 955, 30], [320, 975, 24], [690, 958, 30], [760, 978, 24]]) t += stone(x, y, r);
    return A.svg(t, { sw: 5 });
  });

  add('battista', 'Giovanni Battista', 2, 'Marco 1,4-8', 'Giovanni battezzava nel fiume Giordano e preparava la strada a Gesù.', () => {
    const p = { x: 430, y: 915, h: 680, hair: 'wavy', beard: 1, drape: 'l', collar: false, feet: false, arms: [[86, 21], 62],
      deco: (k) => k.path('M-24 -17L-18 -9L-12 -17L-6 -9L0 -16L6 -9L12 -17L18 -9L24 -17L24 2L-24 2Z') };
    const hl = hand(p, -1), hr = hand(p, 1);
    let t = sun(120, 110, 54) + A.cloud(400, 150, 220);
    t += A.dove(810, 250, 0.9, true, false);
    t += A.path('M-10 700Q250 640 520 690T1010 660L1010 1010L-10 1010Z');
    t += A.band('M900 880C894 800 916 750 904 690', 14) + A.band('M950 880C960 810 936 770 954 716', 14) + A.ellipse(903, 668, 13, 30) + A.ellipse(955, 694, 13, 30);
    t += A.waves(800, 18, 120, 1010, 30);
    t += staff(hl[0], 300, 940, 14) + A.band(`M${hl[0] - 62} 372L${hl[0] + 62} 372`, 14);
    t += chibi(p) + fist(p, -1);
    t += A.path(`M${hr[0] - 44} ${hr[1] - 8}C${hr[0] - 60} ${hr[1] - 64} ${hr[0] + 60} ${hr[1] - 64} ${hr[0] + 44} ${hr[1] - 8}C${hr[0] + 30} ${hr[1] + 22} ${hr[0] - 30} ${hr[1] + 22} ${hr[0] - 44} ${hr[1] - 8}Z`);
    t += A.thin(A.open(`M${hr[0]} ${hr[1] + 6}L${hr[0]} ${hr[1] - 44}M${hr[0] - 8} ${hr[1] + 4}L${hr[0] - 26} ${hr[1] - 36}M${hr[0] + 8} ${hr[1] + 4}L${hr[0] + 26} ${hr[1] - 36}`), 3.2) + fist(p, 1);
    t += drop(hr[0] + 70, hr[1] + 70) + drop(hr[0] + 110, hr[1] + 140) + drop(hr[0] + 40, hr[1] + 150);
    t += A.waves(880, 20, 130, 1010) + A.waves(950, 20, 130, 1010, 65);
    return A.svg(t, SW);
  });

  add('pietro', 'Pietro e la rete piena', 3, 'Luca 5,4-11', '«Sulla tua parola getterò le reti»: e la rete si riempì di pesci.', () => {
    const p = { x: 300, y: 935, h: 640, hair: 'curly', beard: 1, coat: true, arms: [20, [70, 18]] };
    const h = hand(p, 1);
    let t = sun(110, 105, 54) + A.cloud(330, 150, 220) + A.cloud(790, 110, 180);
    t += A.thin(A.open('M560 250Q580 230 600 250Q620 230 640 250M660 190Q678 172 696 190Q714 172 732 190'), 3.2);
    t += boat(800, 560, 0.85, false) + A.open('M820 380Q870 400 908 440M700 400Q740 420 786 420');
    t += A.waves(540, 18, 120, 1010) + A.waves(620, 18, 120, 1010, 60) + A.waves(700, 18, 120, 1010);
    t += A.path('M-10 800Q250 760 500 790T1010 770L1010 1010L-10 1010Z');
    t += chibi(p);
    const net = `M${h[0]} ${h[1] - 6}C${h[0] + 150} ${h[1] - 30} ${h[0] + 400} ${h[1] + 60} ${h[0] + 410} ${h[1] + 220}C${h[0] + 414} ${h[1] + 300} ${h[0] + 300} ${h[1] + 330} ${h[0] + 180} ${h[1] + 322}C${h[0] + 80} ${h[1] + 314} ${h[0] + 30} ${h[1] + 230} ${h[0] + 20} ${h[1] + 110}Z`;
    let g = '';
    for (let i = -10; i < 15; i++) g += A.open(`M${h[0] + i * 48 + 10} ${h[1] - 60}L${h[0] + i * 48 + 430} ${h[1] + 360}`) + A.open(`M${h[0] + i * 48 + 430} ${h[1] - 60}L${h[0] + i * 48 + 10} ${h[1] + 360}`);
    t += A.path(net) + A.clip(net, g) + A.open(net);
    for (const f of [A.fish(h[0] + 200, h[1] + 110, 1.5, false), A.fish(h[0] + 300, h[1] + 226, 1.35, true), A.fish(h[0] + 150, h[1] + 240, 1.2, false)]) t += `<g stroke="#fff" stroke-width="22">${f}</g>` + f;
    t += fist(p, 1);
    t += star(110, 955, 34) + stone(560, 975, 26) + A.fish(120, 850, 1.2, false) + stone(60, 930, 26) + stone(930, 960, 26) + stone(480, 985, 24);
    return A.svg(t, { sw: 5 });
  });

  add('andrea', 'Andrea e i cinque pani', 1, 'Giovanni 6,8-9', 'Andrea portò da Gesù un ragazzo con cinque pani e due pesci.', () => {
    const p = { x: 430, y: 925, h: 680, hair: 'short', beard: 1, arms: [5, 5] };
    let t = A.circle(860, 125, 60);
    t += A.path('M-10 640Q250 580 520 630T1010 600L1010 1010L-10 1010Z');
    t += A.waves(730, 18, 130, 1010);
    t += A.path('M-10 850Q250 810 500 840T1010 820L1010 1010L-10 1010Z');
    t += chibi(p);
    t += loaf(380, 724, 50, 32) + loaf(480, 724, 50, 32) + loaf(430, 706, 52, 34);
    const k = A.at(430, 820, 1, false), body = 'M-90 -76L90 -76L68 0L-68 0Z';
    t += k.path(body) + A.clip(k.d(body), k.open('M-96 -38L96 -38')) + k.open(body) + k.path('M-100 -96Q0 -82 100 -96L100 -70Q0 -56 -100 -70Z');
    t += fists(p);
    t += A.fish(730, 925, 1.3, false) + A.fish(890, 950, 1.2, true);
    return A.svg(t, SW);
  });

  add('giovanni', 'Giovanni, il discepolo amato', 1, '1 Giovanni 4,7-8', '«Amiamoci gli uni gli altri, perché l’amore è da Dio», scrisse Giovanni.', () => {
    const p = { x: 400, y: 925, h: 680, hair: 'side', eyes: 'happy', tail: true, arms: [-2, -2] };
    let t = A.circle(130, 125, 60) + A.cloud(600, 170, 240);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += A.tree(880, 760, 1.5);
    t += hill(888, 30, 20);
    t += A.rect(700, 880, 44, 80) + A.ellipse(722, 870, 120, 30) + pot(700, 858, 0.6) + quill(716, 792, 0.9, false);
    t += chibi(p);
    t += A.rect(310, 706, 180, 150, 12) + A.open('M340 706L340 856') + heart(420, 778, 1.5);
    t += fists(p);
    t += tuft(110, 962);
    return A.svg(t, SW);
  });

  add('matteo', 'Matteo lascia il banco', 2, 'Matteo 9,9', 'Gesù disse a Matteo: «Seguimi». E lui si alzò e lo seguì.', () => {
    const p = { x: 320, y: 925, h: 670, hair: 'short', beard: 1, cover: 'turban', coat: true, arms: [20, [70, 18]] };
    const h = hand(p, 1);
    let t = A.rect(-10, 850, 1020, 170);
    t += A.path('M700 520L700 260A120 120 0 0 1 940 260L940 520Z') + A.clip('M700 520L700 260A120 120 0 0 1 940 260L940 520Z', A.rays(820, 520, 16, 11.25, 600, 0) + A.circle(820, 520, 110)) + A.open('M700 520L700 260A120 120 0 0 1 940 260L940 520Z');
    t += A.rect(640, 760, 44, 170) + A.rect(936, 760, 44, 170) + A.rect(600, 716, 420, 46, 8);
    for (const [x, m] of [[660, 3], [740, 2]]) for (let i = 0; i < m; i++) t += A.ellipse(x, 706 - i * 24, 36, 14);
    t += A.path('M850 716C800 690 810 620 850 596L900 596C940 620 950 690 900 716Z') + A.rect(846, 574, 58, 26, 10) + A.circle(875, 660, 22);
    t += chibi(p);
    t += quill(h[0], h[1] + 24, 1.1, false) + fist(p, 1);
    t += A.ellipse(560, 960, 36, 14) + A.ellipse(480, 985, 36, 14);
    return A.svg(t, SW);
  });

  add('maddalena', 'Maria Maddalena al sepolcro', 2, 'Giovanni 20,1-18', 'Il mattino di Pasqua Maria Maddalena corse ad annunciare: «Ho visto il Signore!».', () => {
    const p = { x: 310, y: 925, h: 670, hair: 'long', fem: true, hem: true, arms: [-4, -4] };
    let t = A.rays(790, 400, 18, 0, 1600, 0) + A.circle(790, 400, 170);
    t += A.cloud(60, 160, 240);
    t += A.path('M-10 720Q250 660 520 710T1010 690L1010 1010L-10 1010Z');
    t += A.path('M560 900C536 620 650 440 800 440C950 440 1030 600 1010 900Z') + A.thin(A.open('M610 640Q640 620 668 646M900 520Q930 512 950 540M930 760Q950 750 968 772'), 3.2);
    t += A.path('M720 900L720 700A95 95 0 0 1 910 700L910 900Z');
    t += hill(888, 30, 20);
    t += A.circle(620, 820, 104) + A.thin(A.open('M560 780Q590 756 630 770M600 870Q640 884 676 860'), 3.2);
    t += chibi(p);
    t += pot(310, 806, 0.92) + A.circle(310, 690, 16) + fists(p);
    t += A.flower(90, 945, 24, 0) + A.flower(540, 962, 24, 0) + tuft(880, 965);
    return A.svg(t, SW);
  });

  add('marta', 'Marta accoglie Gesù', 1, 'Luca 10,38-42', 'Marta aprì la sua casa a Gesù e si diede da fare per servirlo.', () => {
    const p = { x: 360, y: 925, h: 680, hair: 'bun', fem: true, sash: false, arms: [5, 5],
      deco: (k) => k.open('M-11 -44L-13.5 -60M11 -44L13.5 -60') + k.path('M-11 -44L11 -44L15.5 -10L-15.5 -10Z') };
    let t = A.rect(-10, 850, 1020, 170);
    t += A.rect(620, 250, 340, 30, 8) + pot(690, 250, 0.8) + pot(800, 250, 0.62) + A.path('M860 250C860 200 940 200 940 250Z');
    t += A.rect(650, 730, 44, 200) + A.rect(916, 730, 44, 200) + A.rect(610, 686, 400, 46, 8);
    t += pot(720, 690, 0.95) + A.path('M800 640L950 640C950 700 800 700 800 640Z');
    t += chibi(p);
    t += A.ellipse(360, 742, 160, 28) + loaf(310, 716, 52, 30) + A.path('M394 730L400 676L452 676L458 730Z') + A.ellipse(426, 676, 26, 9);
    t += fists(p);
    return A.svg(t, SW);
  });

  add('zaccheo', 'Zaccheo sul sicomoro', 2, 'Luca 19,1-6', '«Zaccheo, scendi subito: oggi devo fermarmi a casa tua», gli disse Gesù.', () => {
    const p = { x: 440, y: 770, h: 500, hair: 'short', beard: 1, mouth: 'open', arms: [[122, 17], null], feet: false };
    let t = A.circle(105, 110, 58);
    t += A.path('M-10 800Q250 760 500 790T1010 770L1010 1010L-10 1010Z');
    t += A.path('M-10 1010C200 930 420 900 620 905C800 910 900 880 1010 850L1010 1010Z');
    t += A.path('M570 1000C590 860 580 760 540 660L680 640C690 760 710 880 760 1000Z');
    t += bush(280, 330, 250, 190, 12) + bush(730, 300, 270, 200, 12) + bush(500, 200, 260, 160, 12);
    for (const [x, y, r] of [[150, 300, -30], [320, 180, 25], [520, 110, -15], [700, 170, 30], [880, 280, -25], [820, 420, 20]]) t += leaf(x, y, 100, r);
    for (const [x, y] of [[230, 420], [640, 110], [930, 380]]) t += A.circle(x, y, 26);
    t += chibi(p);
    t += bush(450, 730, 250, 140, 12) + bush(780, 600, 200, 130, 11);
    for (const [x, y, r] of [[300, 720, 20], [560, 760, -25], [790, 600, 15]]) t += leaf(x, y, 100, r);
    t += A.circle(420, 700, 26) + A.circle(690, 560, 26);
    t += palm(110, 950, 1.3, 16, 130);
    t += tuft(330, 965) + stone(900, 960, 30);
    return A.svg(t, SW);
  });

  add('samaritano', 'Il buon samaritano', 2, 'Luca 10,33-37', 'Il samaritano si fermò, curò il ferito e lo portò alla locanda: «Va’ e fa’ anche tu così».', () => {
    const p = { x: 290, y: 925, h: 660, cover: 'turban', beard: 1, cloak: true, arms: [20, [70, 18]] };
    const h = hand(p, 1), hl = hand(p, -1);
    let t = sun(880, 110, 54) + A.cloud(430, 150, 220);
    t += A.path('M-10 640Q250 560 520 620T1010 560L1010 1010L-10 1010Z');
    t += A.rect(650, 430, 190, 130) + A.path('M630 434L745 352L860 434Z') + A.path('M722 560L722 496A24 24 0 0 1 770 496L770 560Z') + A.rect(668, 460, 34, 34, 4) + A.rect(790, 460, 34, 34, 4);
    t += A.path('M-10 1010C200 940 500 900 640 800C700 760 716 660 722 560L770 560C772 680 760 780 700 850C620 940 520 980 470 1010Z');
    t += donkey(800, 945, 1.0, true);
    t += A.open(`M${h[0]} ${h[1]}Q${h[0] + 30} ${h[1] + 60} 590 716`);
    t += chibi(p) + fist(p, 1);
    t += A.path(`M${hl[0] - 22} ${hl[1] + 6}L${hl[0] + 22} ${hl[1] + 6}L${hl[0] + 22} ${hl[1] + 36}C${hl[0] + 60} ${hl[1] + 54} ${hl[0] + 64} ${hl[1] + 116} ${hl[0]} ${hl[1] + 128}C${hl[0] - 64} ${hl[1] + 116} ${hl[0] - 60} ${hl[1] + 54} ${hl[0] - 22} ${hl[1] + 36}Z`) + fist(p, -1);
    t += tuft(110, 965) + stone(520, 968, 26);
    return A.svg(t, SW);
  });

  add('paolo', 'Paolo e le sue lettere', 2, '2 Timoteo 4,7', 'Paolo viaggiò per mare e per terra e scrisse lettere per far conoscere Gesù.', () => {
    const p = { x: 350, y: 925, h: 670, hair: 'bald', beard: 2, brows: true, drape: 'l', arms: [20, [84, 19]] };
    const h = hand(p, 1);
    let t = sun(120, 110, 54) + A.cloud(430, 110, 200);
    t += boat(810, 340, 0.72, false);
    t += A.waves(330, 16, 110, 1010) + A.waves(420, 16, 110, 1010, 55) + A.waves(510, 16, 110, 1010);
    t += A.path('M-10 640Q250 590 520 630T1010 600L1010 1010L-10 1010Z');
    t += hill(888, 30, 20);
    t += chibi(p);
    t += scroll(h[0] + 96, h[1] + 10, 160, 190, 4) + fist(p, 1);
    t += star(860, 940, 34) + stone(640, 955, 28) + tuft(110, 962);
    return A.svg(t, SW);
  });

  add('timoteo', 'Il giovane Timoteo', 1, '2 Timoteo 3,14-15', 'Fin da bambino Timoteo imparò le Scritture dalla mamma e dalla nonna.', () => {
    const p = { x: 390, y: 925, h: 660, hair: 'short', collar: 'v', arms: [5, 5] };
    let t = A.circle(130, 125, 60) + A.cloud(430, 150, 220);
    t += A.path('M-10 690Q250 620 520 680T1010 650L1010 1010L-10 1010Z');
    t += A.tree(820, 900, 2.1);
    for (const [x, y, r] of [[730, 560, -30], [850, 500, 20], [930, 600, -20], [800, 640, 25]]) t += leaf(x, y, 84, r);
    t += hill(888, 30, 20);
    t += chibi(p);
    t += scrollH(390, 752, 232, 96, 3) + fists(p);
    t += tuft(110, 962) + stone(620, 958, 28);
    return A.svg(t, SW);
  });

  add('lidia', 'Lidia, la venditrice di porpora', 2, 'Atti 16,14-15', 'Lidia ascoltò Paolo lungo il fiume, credette e aprì la sua casa agli amici di Gesù.', () => {
    const p = { x: 330, y: 925, h: 670, cover: 'veil', fem: true, hem: true, arms: [5, 5] };
    let t = A.circle(120, 115, 58);
    t += A.path('M-10 470Q250 420 520 460T1010 430L1010 1010L-10 1010Z') + A.waves(540, 16, 110, 1010);
    t += A.path('M-10 800Q250 770 500 790T1010 780L1010 1010L-10 1010Z');
    t += A.band('M640 930L640 330M980 930L980 330', 16);
    t += A.path('M600 250L1010 250L1010 360' + Array.from({ length: 5 }, (_, i) => `Q${969 - i * 82} 410 ${928 - i * 82} 360`).join('') + 'Z') + A.open('M682 250L682 360M764 250L764 360M846 250L846 360M928 250L928 360');
    t += A.rect(676, 790, 40, 140) + A.rect(906, 790, 40, 140) + A.rect(620, 744, 380, 48, 8);
    for (const [x, y] of [[700, 716], [800, 716], [900, 716], [750, 662], [850, 662]]) t += A.circle(x, y, 30) + A.thin(A.open(`M${x - 12} ${y}A12 12 0 1 1 ${x} ${y + 12}`), 3.2);
    t += chibi(p);
    t += A.rect(232, 706, 196, 106, 18) + A.open('M232 742L428 742M232 778L428 778');
    t += fists(p);
    t += tuft(540, 965);
    return A.svg(t, SW);
  });

  ADC.addDrawings('chibi', D);
})();
