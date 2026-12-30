/* Arca dei Colori — stile Cozy: angoli di casa caldi e tranquilli, con contorni forti e forme grandi.
   Gli oggetti di casa (tazza, teiera, candela, libri, piante, gatto…) sono mattoncini disegnati in coordinate
   proprie, con l'origine al centro della base, e poi messi nella scena con posizione e scala.
   È la casa di chi crede: qua e là una piccola croce, una Bibbia aperta, una candela. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n;
  const SW = 6.5;
  const P = A.path, O = A.open, C = A.circle, E = A.ellipse, dot = A.dot;
  const thin = (b, w) => A.thin(b, w || 3.8);
  const band = (d, w) => A.band(d, w, SW);
  const page = (t) => A.svg(t, { sw: SW });
  /* rettangolo con gli angoli tondi, come tracciato */
  const rr = function (x, y, w, h, r) {
    r = Math.min(r || 0, w / 2, h / 2);
    if (!r) return `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w)} ${n(y + h)}L${n(x)} ${n(y + h)}Z`;
    return `M${n(x + r)} ${n(y)}L${n(x + w - r)} ${n(y)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}L${n(x + w)} ${n(y + h - r)}Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}` +
      `L${n(x + r)} ${n(y + h)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}L${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z`;
  };
  const R = (x, y, w, h, r) => P(rr(x, y, w, h, r));
  /* gruppo spostato e girato (gradi, senso orario) */
  const G = (x, y, deg, body) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(deg)})">${body}</g>`;
  /* penna locale: come A.at, con in più nastri e rettangoli */
  const K = function (x, y, s, flip) {
    const k = A.at(x, y, s || 1, flip);
    k.band = (d, w) => band(k.d(d), w * k.s);
    k.rect = (x0, y0, w, h, r) => k.path(rr(x0, y0, w, h, r));
    return k;
  };

  /* ---------- Fondali ---------- */
  /* tutto ciò che sta sotto y è una zona a sé (pavimento, piano del tavolo, prato) */
  const floor = (y) => P(`M-10 ${y}L1010 ${y}L1010 1010L-10 1010Z`);
  const hline = (y, x0, x1) => O(`M${x0 == null ? -10 : x0} ${y}L${x1 == null ? 1010 : x1} ${y}`);
  const vline = (x, y0, y1) => O(`M${x} ${y0}L${x} ${y1}`);
  /* tavolo: piano visto un po' dall'alto (da y a y+d) e bordo davanti */
  const table = (y, d) => floor(y) + hline(y + d);
  /* assi del pavimento che si aprono verso chi guarda */
  const planks = function (y, count, spread) {
    let t = '';
    for (let i = 1; i < count; i++) { const u = i / count - 0.5; t += O(`M${n(500 + u * 1020)} ${y}L${n(500 + u * 1020 * (spread || 1.5))} 1010`); }
    return t;
  };

  /* ---------- Piccole forme ---------- */
  const HEART = 'M0 34C-22 14 -62 -10 -62 -44C-62 -70 -42 -84 -24 -84C-12 -84 -4 -78 0 -68C4 -78 12 -84 24 -84C42 -84 62 -70 62 -44C62 -10 22 14 0 34Z';
  /* cuore centrato in (x,y), largo 124·s */
  const heart = (x, y, s) => P(A.tf(HEART, x, y + 25 * s, s));
  /* stella cicciotta (le punte sottili diventerebbero zone troppo strette) e falce di luna */
  const star = (x, y, r, rot) => A.star(x, y, r, r * 0.52, 5, rot || 0);
  const moon = (x, y, s, flip) => P(A.tf('M30 -82.7A88 88 0 1 0 30 82.7A92 92 0 0 1 30 -82.7Z', x, y, s, flip));
  /* ricciolo di vapore che sale da (x,y) */
  const steam = (x, y, s, flip) => K(x, y, s, flip).band('M0 0C-26 -28 22 -52 0 -82C-12 -98 -6 -112 4 -120', 16);
  /* fiore a petali attorno a un bottone */
  const bloom = function (x, y, r, petals, rot) {
    let t = '';
    petals = petals || 6;
    for (let i = 0; i < petals; i++) t += G(x, y, (rot || 0) + (i * 360) / petals, E(0, -r * 0.6, r * 0.3, r * 0.42));
    return t + C(x, y, r * 0.3);
  };
  /* tulipano: (x,y) = attacco del calice */
  const tulip = (x, y, s, deg) => G(x, y, deg || 0, P(A.tf('M-26 -14C-38 -46 -28 -70 -26 -84L-10 -58L0 -90L10 -58L26 -84C28 -70 38 -46 26 -14C14 4 -14 4 -26 -14Z', 0, 0, s)));
  /* foglia a mandorla che parte da (x,y): deg 0 = in su, positivo = verso destra; bend piega la punta di lato */
  const leaf = function (x, y, len, w, deg, bend, vein) {
    const b = bend || 0;
    let t = P(`M0 0C${n(-w)} ${n(-len * 0.28)} ${n(-w + b)} ${n(-len * 0.72)} ${n(b)} ${n(-len)}C${n(w + b)} ${n(-len * 0.72)} ${n(w)} ${n(-len * 0.28)} 0 0Z`);
    if (vein !== false) t += thin(O(`M0 ${n(-len * 0.12)}Q${n(b * 0.3)} ${n(-len * 0.5)} ${n(b * 0.8)} ${n(-len * 0.86)}`));
    return G(x, y, deg, t);
  };
  /* fiocco */
  const bow = function (x, y, s) {
    const k = K(x, y, s);
    return k.path('M0 10L-64 108L-34 98L-18 124L0 64Z') + k.path('M0 10L64 108L34 98L18 124L0 64Z') +
      k.path('M0 0C-40 -58 -112 -52 -106 0C-112 52 -40 58 0 0Z') + k.path('M0 0C40 -58 112 -52 106 0C112 52 40 58 0 0Z') + k.rect(-22, -24, 44, 48, 14);
  };
  /* croce di legno da appendere: (x, top) = punta in alto; h = altezza */
  const wallCross = (x, top, h) => A.cross(x, top, h * 0.62, h, h * 0.62, Math.max(26, h * 0.17));
  /* colomba semplice (una sola sagoma) con rametto: centrata circa in (x,y), larga 200·s */
  const dove = function (x, y, s, flip) {
    const k = K(x, y, s, flip);
    return k.path('M-96 4C-70 -6 -44 -12 -20 -24C-34 -52 -30 -84 -6 -104C6 -76 30 -56 50 -44C58 -58 78 -62 90 -50C98 -42 98 -32 104 -28L92 -22C92 0 76 26 44 36C8 46 -34 34 -58 16C-70 22 -84 24 -100 22C-92 16 -90 10 -96 4Z') +
      k.dot(80, -40, 4) + thin(k.open('M-4 -34C10 -22 24 -10 30 8'));
  };

  /* ---------- Tazze, teiera, candela ---------- */
  /* tazza: o.deco = 'cuore' | 'fasce' | 'pois' | 'croce'; o.flat = senza l'ovale del bordo (per le tazze piccole) */
  function mug(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s, o.flip);
    let t = k.band('M56 -112C124 -116 126 -30 50 -36', 20);
    t += k.path('M-66 -140L-60 -26Q-58 0 -32 0L32 0Q58 0 60 -26L66 -140Z');
    if (o.deco === 'cuore') t += heart(k.X(0), k.Y(-64), 0.44 * s);
    else if (o.deco === 'fasce') t += k.open('M-64 -98Q0 -84 64 -98') + k.open('M-62 -56Q0 -42 62 -56');
    else if (o.deco === 'pois') t += k.circle(-30, -86, 14) + k.circle(10, -52, 14) + k.circle(34, -96, 14) + k.circle(-28, -36, 14);
    else if (o.deco === 'croce') t += thin(k.open('M0 -100L0 -34M-22 -78L22 -78'), 5);
    if (!o.flat) t += k.ellipse(0, -140, 66, 19);
    return t;
  }
  /* tazzina con piattino */
  function cup(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s, o.flip);
    let t = k.ellipse(0, -8, 132, 22);
    t += k.band('M74 -84C126 -90 124 -34 60 -34', 18);
    t += k.path('M-84 -104C-84 -44 -52 -8 0 -8C52 -8 84 -44 84 -104Z');
    if (o.deco === 'cuore') t += heart(k.X(0), k.Y(-52), 0.32 * s);
    else if (o.deco === 'fasce') t += k.open('M-80 -72Q0 -56 80 -72');
    if (!o.flat) t += k.ellipse(0, -104, 84, 19);
    return t;
  }
  function teapot(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s, o.flip);
    let t = k.band('M-88 -152C-180 -162 -180 -44 -84 -58', 22);
    t += k.path('M70 -82C118 -84 124 -130 150 -172L192 -162C174 -130 170 -60 60 -40Z');
    t += k.path('M-62 0L62 0L54 -34L-54 -34Z');
    t += k.ellipse(0, -110, 108, 86);
    if (o.deco === 'cuore') t += heart(k.X(0), k.Y(-104), 0.56 * s);
    else if (o.deco === 'fasce') t += k.open('M-104 -132Q0 -110 104 -132') + k.open('M-100 -78Q0 -56 100 -78');
    else if (o.deco === 'fiore') t += bloom(k.X(0), k.Y(-106), 46 * s, 6);
    t += k.path('M-66 -180C-54 -226 54 -226 66 -180C40 -192 -40 -192 -66 -180Z');
    t += k.circle(0, -230, 17);
    return t;
  }
  /* candela con piattino: o.glow = alone attorno alla fiamma; o.h = altezza della cera; o.plain = senza piattino */
  function candle(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s), h = o.h || 150, top = -(o.plain ? 0 : 44) - h;
    let t = '';
    if (o.glow) t += k.circle(0, top - 52, 84);
    if (!o.plain) t += k.circle(92, -30, 22) + k.ellipse(0, -14, 92, 20) + k.path('M-40 -44L40 -44L32 -14L-32 -14Z');
    t += k.path(`M-28 ${top + 14}Q-28 ${top} -14 ${top}L14 ${top}Q28 ${top} 28 ${top + 14}L28 ${o.plain ? 0 : -44}L-28 ${o.plain ? 0 : -44}Z`);
    t += thin(k.open(`M-28 ${top + 34}Q-12 ${top + 44} -10 ${top + 70}`), 4.4);
    t += k.open(`M0 ${top}L0 ${top - 14}`);
    t += k.path(`M0 ${top - 100}C30 ${top - 62} 32 ${top - 36} 22 ${top - 22}C12 ${top - 8} -12 ${top - 8} -22 ${top - 22}C-32 ${top - 36} -30 ${top - 62} 0 ${top - 100}Z`);
    if (s >= 1.25) t += k.path(`M0 ${top - 60}C13 ${top - 42} 13 ${top - 30} 8 ${top - 24}C3 ${top - 19} -3 ${top - 19} -8 ${top - 24}C-13 ${top - 30} -13 ${top - 42} 0 ${top - 60}Z`);
    return t;
  }

  /* ---------- Libri ---------- */
  /* libro sdraiato visto di costa: (x,y) = centro della base; o.flip = dorso a destra; o.band = seconda fascia */
  function bookFlat(x, y, w, h, o) {
    o = o || {};
    const x0 = x - w / 2, f = o.flip ? -1 : 1, sp = o.flip ? x0 + w - 38 : x0 + 38;
    let t = R(x0, y - h, w, h, 9) + vline(n(sp), n(y - h), n(y));
    if (o.band) t += vline(n(sp + f * 34), n(y - h), n(y));
    if (o.mark) t += vline(n(sp + f * (w - 110)), n(y - h), n(y));
    return t;
  }
  /* fila di libri in piedi: (x,y) = angolo in basso a sinistra; list = [[larghezza, altezza, decorazione 0-4, pendenza], …]
     (pendenza in gradi, solo positiva: il libro si appoggia a quello prima) */
  function books(x, y, list) {
    let t = '';
    for (const [w, h, deco, lean] of list) {
      let b = R(0, -h, w, h, 5);
      if (deco === 1) b += O(`M0 ${-h + 38}L${w} ${-h + 38}`) + O(`M0 -38L${w} -38`);
      else if (deco === 2) b += R(13, -h + 34, w - 26, Math.min(74, h * 0.4), 5);
      else if (deco === 3) b += O(`M0 ${n(-h * 0.5 - 20)}L${w} ${n(-h * 0.5 - 20)}`) + O(`M0 ${n(-h * 0.5 + 20)}L${w} ${n(-h * 0.5 + 20)}`);
      else if (deco === 4) b += thin(O(`M${w / 2} ${-h + 30}L${w / 2} ${-h + 86}M${w / 2 - 16} ${-h + 48}L${w / 2 + 16} ${-h + 48}`), 5);
      if (lean) { const a = (lean * Math.PI) / 180; t += G(x + h * Math.sin(a), y, -lean, b); x += w * Math.cos(a) + h * Math.sin(a); }
      else { t += G(x, y, 0, b); x += w; }
    }
    return t;
  }
  /* libro aperto (la Bibbia): (x,y) = centro in basso; o.cross = croce sulla pagina; o.ribbon = segnalibro */
  function openBook(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s);
    let t = k.path('M-160 -150L-160 -10Q-80 -36 0 0Q80 -36 160 -10L160 -150L0 -130Z');
    if (o.ribbon) t += k.path('M-14 -20L-14 52L0 38L14 52L14 -20Z');
    t += k.path('M0 -32C-50 -66 -110 -60 -160 -42L-160 -152C-110 -170 -50 -176 0 -142Z') + k.path('M0 -32C50 -66 110 -60 160 -42L160 -152C110 -170 50 -176 0 -142Z');
    let l = '';
    for (const g of [-1, 1]) for (let i = 0; i < 3; i++) { if (o.cross && g > 0) break; const yy = -128 + i * 26; l += k.open(`M${g * 26} ${yy + 4}Q${g * 80} ${yy - 22} ${g * 136} ${yy - 8}`); }
    t += thin(l);
    if (o.cross) t += thin(k.open('M82 -138L82 -62M56 -114L108 -114'), 6);
    return t;
  }

  /* ---------- Piante ---------- */
  /* vaso: (x,y) = centro della base; il bordo in alto è a y − 112·s. kind: 'terra' | 'tondo' | 'fasce' | 'cuore' */
  function pot(x, y, s, kind) {
    const k = K(x, y, s);
    if (kind === 'tondo') return k.path('M-52 -100C-88 -66 -74 -12 -42 0L42 0C74 -12 88 -66 52 -100Z') + k.rect(-62, -116, 124, 30, 12);
    let t = k.path('M-56 -86L-44 -8Q-42 0 -32 0L32 0Q42 0 44 -8L56 -86Z');
    if (kind === 'fasce') t += k.open('M-51 -52L51 -52');
    if (kind === 'cuore') t += heart(k.X(0), k.Y(-42), 0.3 * s);
    return t + k.rect(-68, -116, 136, 34, 8);
  }
  /* pianta in vaso: kind = 'foglie' | 'lance' | 'grassa' | 'cactus' | 'cuori' | 'tulipani' | 'fiori' | 'felce' */
  function plant(x, y, s, kind, potKind) {
    const ty = y - 86 * s;
    const L = (dx, len, w, deg, bend) => leaf(x + dx * s, ty, len * s, w * s, deg, (bend || 0) * s);
    let t = '';
    if (kind === 'foglie') {
      t += L(-10, 230, 56, -58, -34) + L(10, 230, 56, 58, 34) + L(-6, 290, 62, -27, -18) + L(6, 290, 62, 27, 18) + L(0, 320, 64, 0, 0);
    } else if (kind === 'lance') {
      for (const [dx, len, deg, bend] of [[-26, 250, -22, -20], [26, 270, 20, 22], [-10, 330, -7, -10], [12, 300, 8, 14], [0, 220, 0, 0]])
        t += G(x + dx * s, ty, deg, P(A.tf(`M-24 0C-36 ${-len * 0.4} ${-22 + bend} ${-len * 0.8} ${bend} ${-len}C${22 + bend} ${-len * 0.8} 36 ${-len * 0.4} 24 0Z`, 0, 0, s)));
    } else if (kind === 'grassa') {
      for (const deg of [-66, 66, -44, 44, -22, 22, 0]) t += L(0, 150 - Math.abs(deg) * 0.5, 40, deg, 0);
    } else if (kind === 'cactus') {
      const k = K(x, ty, s);
      t += k.band('M-40 -80L-92 -80L-92 -140', 30) + k.band('M40 -110L88 -110L88 -176', 28);
      t += k.path('M-46 10L-46 -160C-46 -226 46 -226 46 -160L46 10Z') + thin(k.open('M-16 -8L-16 -176M16 -8L16 -176'));
      t += s >= 0.9 ? bloom(k.X(0), k.Y(-222), 34 * s, 5) : k.circle(0, -226, 24);
    } else if (kind === 'cuori') {
      const k = K(x, ty, s);
      for (const [d, hx, hy, g] of [['M-10 0C-30 -90 -80 -110 -120 -110', -120, -110, -1], ['M10 0C30 -100 70 -140 110 -150', 110, -150, 1], ['M-4 0C-20 -110 -40 -180 -50 -220', -50, -220, -1], ['M6 0C20 -120 30 -200 50 -250', 50, -250, 1], ['M0 0C-60 -40 -110 -20 -150 10', -150, 10, -1], ['M0 0C60 -40 120 -30 150 -10', 150, -10, 1]]) {
        t += k.open(d) + G(k.X(hx), k.Y(hy), g * 28, P(A.tf(HEART, 0, -20 * s, 0.62 * s)));
      }
    } else if (kind === 'tulipani') {
      const k = K(x, ty, s);
      t += L(-14, 150, 34, -34, -20) + L(14, 150, 34, 34, 20);
      for (const [d, hx, hy, deg] of [['M-8 0C-20 -90 -50 -150 -70 -190', -70, -190, -16], ['M8 0C20 -90 50 -160 74 -200', 74, -200, 16], ['M0 0C0 -90 0 -180 0 -250', 0, -250, 0]])
        t += k.open(d) + tulip(k.X(hx), k.Y(hy), s * 1.05, deg);
    } else if (kind === 'fiori') {
      const k = K(x, ty, s);
      t += L(-14, 130, 32, -44, -20) + L(14, 130, 32, 44, 20);
      for (const [d, hx, hy] of [['M-8 0C-20 -80 -60 -130 -84 -160', -90, -176], ['M8 0C20 -80 60 -140 86 -176', 92, -192], ['M0 0C0 -90 0 -170 0 -236', 0, -258]])
        t += k.open(d) + bloom(k.X(hx), k.Y(hy), 50 * s, 6, hx);
    } else if (kind === 'ficus') {
      const k = K(x, ty, s);
      t += k.open('M0 0C-8 -110 8 -220 0 -330');
      for (const [yy, g, len] of [[-64, -1, 170], [-112, 1, 180], [-178, -1, 160], [-226, 1, 150]])
        t += leaf(k.X(g * 2), k.Y(yy), len * s, 54 * s, g * 60, g * -24 * s);
      t += leaf(k.X(0), k.Y(-286), 160 * s, 52 * s, -8, 0);
    } else if (kind === 'felce') {
      for (const [deg, len, bend] of [[-72, 210, -60], [72, 210, 60], [-46, 260, -50], [46, 260, 50], [-18, 290, -26], [18, 290, 26]])
        t += L(0, len, 30, deg, bend);
    }
    return t + pot(x, y, s, potKind || 'terra');
  }

  /* ---------- Quadri, finestre, tende ---------- */
  /* quadro: (x,y) = centro; motif = 'cuore' | 'croce' | 'colomba' | 'fiore' | 'colline' | 'foglia' | 'casa' | '' */
  function frame(x, y, w, h, motif) {
    const f = 26, ix = x - w / 2 + f, iy = y - h / 2 + f, iw = w - 2 * f, ih = h - 2 * f, m = Math.min(iw, ih);
    let t = R(x - w / 2, y - h / 2, w, h, 6) + R(ix, iy, iw, ih, 0);
    if (motif === 'cuore') t += heart(x, y, m / 190);
    else if (motif === 'croce') t += wallCross(x, y - m * 0.36, m * 0.72);
    else if (motif === 'colomba') t += dove(x, y + m * 0.1, m / 250);
    else if (motif === 'fiore') t += bloom(x, y, m * 0.34, 6);
    else if (motif === 'foglia') t += leaf(x, y + ih * 0.36, ih * 0.72, iw * 0.3, 0, 0);
    else if (motif === 'colline') t += A.clip(rr(ix, iy, iw, ih, 0), C(x + iw * 0.2, iy + ih * 0.3, m * 0.14) +
      P(`M${ix - 9} ${iy + ih * 0.62}Q${x - iw * 0.2} ${iy + ih * 0.36} ${x + iw * 0.1} ${iy + ih * 0.66}L${x + iw * 0.1} ${iy + ih + 9}L${ix - 9} ${iy + ih + 9}Z`) +
      P(`M${ix - 9} ${iy + ih * 0.8}Q${x + iw * 0.14} ${iy + ih * 0.44} ${ix + iw + 9} ${iy + ih * 0.7}L${ix + iw + 9} ${iy + ih + 9}L${ix - 9} ${iy + ih + 9}Z`)) + O(rr(ix, iy, iw, ih, 0));
    else if (motif === 'casa') t += P(`M${x - m * 0.26} ${y + m * 0.3}L${x - m * 0.26} ${y - m * 0.04}L${x} ${y - m * 0.3}L${x + m * 0.26} ${y - m * 0.04}L${x + m * 0.26} ${y + m * 0.3}Z`) + heart(x, y + m * 0.1, m / 520);
    return t;
  }
  /* finestra: (x,y) = angolo in alto a sinistra del telaio; o.scene(gx, gy, gw, gh) disegna ciò che si vede fuori;
     o.cols, o.rows = quanti vetri; o.sill = false per togliere il davanzale */
  function win(x, y, w, h, o) {
    o = o || {};
    const f = o.f || 28, m = o.m || 26, cols = o.cols || 2, rows = o.rows || 2;
    const gx = x + f, gy = y + f, gw = w - 2 * f, gh = h - 2 * f;
    const pw = (gw - (cols - 1) * m) / cols, ph = (gh - (rows - 1) * m) / rows;
    let holes = '', t = R(x, y, w, h, 0);
    const panes = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { panes.push([gx + i * (pw + m), gy + j * (ph + m), pw, ph]); holes += rr(gx + i * (pw + m), gy + j * (ph + m), pw, ph, 0); }
    if (o.scene) t += A.clip(rr(gx, gy, gw, gh, 0), o.scene(gx, gy, gw, gh, panes));
    t += P(rr(x, y, w, h, 0) + holes, 'fill-rule="evenodd"' + (o.scene ? '' : ' fill="none"'));
    if (o.sill !== false) t += R(x - 36, y + h, w + 72, 38, 6);
    return t;
  }
  /* vedute dalla finestra */
  const viewHills = (gx, gy, gw, gh) => C(gx + gw * 0.74, gy + gh * 0.24, gw * 0.1) +
    P(`M${gx - 9} ${gy + gh * 0.66}C${gx + gw * 0.2} ${gy + gh * 0.4} ${gx + gw * 0.4} ${gy + gh * 0.5} ${gx + gw * 0.62} ${gy + gh * 0.7}L${gx + gw * 0.62} ${gy + gh + 9}L${gx - 9} ${gy + gh + 9}Z`) +
    P(`M${gx - 9} ${gy + gh * 0.84}C${gx + gw * 0.3} ${gy + gh * 0.74} ${gx + gw * 0.6} ${gy + gh * 0.5} ${gx + gw + 9} ${gy + gh * 0.58}L${gx + gw + 9} ${gy + gh + 9}L${gx - 9} ${gy + gh + 9}Z`);
  const DROP = 'M0 -24C14 -6 17 8 0 20C-17 8 -14 -6 0 -24Z';
  /* sparge una forma dentro ogni vetro, lontano dai bordi: fn(x, y) */
  const scatter = function (panes, seed, cell, fn, maxY) {
    const r = A.rng(seed || 7);
    let t = '';
    for (const [px, py, pw, ph] of panes) {
      const cols = Math.max(1, Math.floor((pw - 30) / cell)), rows = Math.max(1, Math.floor((ph - 30) / cell));
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const x = px + ((i + 0.5) * pw) / cols + r.range(-9, 9), y = py + ((j + 0.5) * ph) / rows + ((i + j) % 2 ? 10 : -10) + r.range(-6, 6);
        if (maxY == null || y < maxY) t += fn(x, y);
      }
    }
    return t;
  };
  const viewRain = (seed) => (gx, gy, gw, gh, panes) => scatter(panes, seed, 104, (x, y) => P(A.tf(DROP, x, y, 1.15)));
  const viewNight = (gx, gy, gw, gh) => moon(gx + gw * 0.72, gy + gh * 0.24, gw / 640) +
    star(gx + gw * 0.2, gy + gh * 0.2, 36, 0) + star(gx + gw * 0.34, gy + gh * 0.4, 30, 0.4) +
    P(`M${gx - 9} ${gy + gh * 0.8}Q${gx + gw * 0.4} ${gy + gh * 0.56} ${gx + gw + 9} ${gy + gh * 0.76}L${gx + gw + 9} ${gy + gh + 9}L${gx - 9} ${gy + gh + 9}Z`);
  const viewSnow = (seed) => (gx, gy, gw, gh, panes) =>
    P(`M${gx - 9} ${gy + gh * 0.8}Q${gx + gw * 0.3} ${gy + gh * 0.64} ${gx + gw + 9} ${gy + gh * 0.78}L${gx + gw + 9} ${gy + gh + 9}L${gx - 9} ${gy + gh + 9}Z`) +
    scatter(panes, seed, 100, (x, y) => C(x, y, 15), gy + gh * 0.56);
  /* tenda legata: (x,y) = angolo in alto verso il muro; s = scala (alta 620·s); flip = tenda di destra */
  function curtain(x, y, s, flip) {
    const k = K(x, y, s, flip);
    return k.path('M-60 0L150 0C150 150 60 260 -6 330C12 420 16 520 10 620L-72 620Z') +
      thin(k.open('M-18 12C-20 150 -28 250 -44 316M52 12C48 130 12 250 -22 310M-38 352L-42 606M-12 352L-10 606'), 4.2) +
      k.band('M-58 332L-2 332', 20);
  }
  /* bastone con due tende */
  function curtains(x, y, w, s) {
    return band(`M${x - 96} ${y - 30}L${x + w + 96} ${y - 30}`, 16) + C(x - 104, y - 30, 20) + C(x + w + 104, y - 30, 20) +
      curtain(x, y - 14, s, false) + curtain(x + w, y - 14, s, true);
  }

  /* ---------- Animali di casa ---------- */
  /* gatto acciambellato che dorme, muso a destra: (x,y) = centro della base, largo 260·s */
  function catSleep(x, y, s, flip) {
    const k = K(x, y, s, flip);
    let t = k.path('M-126 0C-152 -72 -96 -138 -14 -138C58 -138 108 -96 120 -40C124 -18 120 -6 112 0Z');
    t += thin(k.open('M-64 -128Q-54 -108 -64 -90M-22 -136Q-12 -114 -22 -96M20 -134Q30 -112 20 -94'), 4.4);
    t += k.path('M40 -88L44 -136L80 -106Z') + k.path('M98 -108L132 -132L134 -86Z');
    t += k.ellipse(88, -58, 58, 48);
    t += k.path('M-130 -10C-150 16 -80 26 -20 16C12 10 40 10 62 2C74 -6 66 -22 50 -18C22 -8 -20 -4 -60 -8C-92 -10 -112 -24 -130 -10Z');
    t += thin(k.open('M58 -60Q69 -50 80 -60M100 -58Q111 -48 122 -58M92 -38Q86 -28 78 -32M92 -38Q98 -28 106 -32M60 -40L26 -46M60 -32L28 -26M124 -40L152 -48M124 -32L150 -26'), 4.2);
    t += k.path('M86 -46L98 -46L92 -38Z', 'fill="#111"');
    return t;
  }
  /* gatto seduto visto di fronte: alto 230·s */
  function catSit(x, y, s, flip) {
    const k = K(x, y, s, flip);
    let t = k.band('M52 -22C116 -8 128 -74 96 -98', 22);
    t += k.path('M-62 0C-76 -62 -54 -128 0 -132C54 -128 76 -62 62 0Z');
    t += thin(k.open('M-16 -4L-16 -56M16 -4L16 -56'), 4.4);
    t += k.ellipse(-30, -8, 24, 13) + k.ellipse(30, -8, 24, 13);
    t += k.path('M-58 -160L-50 -224L-12 -190Z') + k.path('M58 -160L50 -224L12 -190Z');
    t += k.ellipse(0, -158, 66, 54);
    t += k.dot(-24, -164, 6.5) + k.dot(24, -164, 6.5) + k.path('M-7 -148L7 -148L0 -139Z', 'fill="#111"');
    t += thin(k.open('M0 -139Q-8 -128 -16 -132M0 -139Q8 -128 16 -132M-36 -146L-78 -154M-36 -138L-76 -130M36 -146L78 -154M36 -138L76 -130'), 4.2);
    return t;
  }
  /* cane sdraiato, muso a destra: largo 340·s */
  function dog(x, y, s, flip) {
    const k = K(x, y, s, flip);
    let t = k.band('M-150 -34C-190 -44 -196 -86 -172 -104', 20);
    t += k.path('M-156 0C-178 -52 -134 -108 -60 -108L40 -104C72 -104 100 -76 104 -40L108 0Z');
    t += k.path('M-124 0C-136 -34 -104 -62 -72 -56C-48 -50 -42 -26 -56 -12L-26 -12Q-12 -8 -18 0Z');
    t += k.path('M44 0C38 -16 52 -26 72 -24L152 -24Q172 -12 152 0Z');
    t += k.path('M54 -158C38 -116 52 -74 90 -66C112 -62 152 -62 168 -78C180 -92 174 -112 152 -116C148 -146 128 -174 96 -174C80 -174 64 -168 54 -158Z');
    t += k.path('M60 -160C36 -150 24 -106 40 -74C56 -68 72 -84 76 -106C80 -128 74 -150 60 -160Z');
    t += k.dot(114, -128, 6) + k.ellipse(164, -98, 11, 9, 0, 'fill="#111"');
    t += thin(k.open('M156 -78Q142 -70 130 -80'), 4.2);
    return t;
  }

  /* ---------- Mobili e stoffe ---------- */
  /* poltrona vista di fronte: (x,y) = centro in basso, larga 440·s e alta 470·s */
  function armchair(x, y, s) {
    const k = K(x, y, s);
    let t = k.rect(-158, -34, 34, 34, 4) + k.rect(124, -34, 34, 34, 4);
    t += k.path('M-156 -150L-156 -390C-156 -470 156 -470 156 -390L156 -150Z');
    t += k.rect(-156, -112, 312, 82, 8);
    t += k.rect(-156, -186, 312, 78, 22);
    t += k.path('M-220 -30L-220 -236C-220 -282 -140 -282 -140 -236L-140 -30Z') + k.path('M220 -30L220 -236C220 -282 140 -282 140 -236L140 -30Z');
    return t;
  }
  /* cuscino: (x,y) = centro; pat = 'righe' | 'cuore' | 'croce' | 'pois' | 'rombi' | '' */
  function cushion(x, y, w, h, pat, deg) {
    const a = w / 2, b = h / 2, d = `M${-a} ${-b}Q0 ${-b + 12} ${a} ${-b}Q${a - 12} 0 ${a} ${b}Q0 ${b - 12} ${-a} ${b}Q${-a + 12} 0 ${-a} ${-b}Z`;
    let t = P(d), in_ = '';
    if (pat === 'righe') { const k = Math.max(2, Math.round(w / 46)); for (let i = 1; i < k; i++) in_ += O(`M${n(-a + (i * w) / k)} ${-b}L${n(-a + (i * w) / k)} ${b}`); }
    else if (pat === 'cuore') in_ += heart(0, 0, Math.min(w, h) / 230);
    else if (pat === 'croce') in_ += P(A.tf('M-14 -50L14 -50L14 -14L50 -14L50 14L14 14L14 50L-14 50L-14 14L-50 14L-50 -14L-14 -14Z', 0, 0, Math.min(w, h) / 150));
    else if (pat === 'pois') { for (const [u, v] of [[-0.5, -0.4], [0.5, -0.4], [0, 0], [-0.5, 0.4], [0.5, 0.4]]) in_ += C(u * a, v * b, Math.min(w, h) * 0.085 + 6); }
    else if (pat === 'rombi') in_ += O(`M${-a} 0L0 ${-b}L${a} 0L0 ${b}Z`) + O(`M${-a * 0.42} 0L0 ${-b * 0.42}L${a * 0.42} 0L0 ${b * 0.42}Z`);
    if (in_) t += A.clip(d, in_) + O(d);
    return G(x, y, deg || 0, t);
  }
  /* lampada da tavolo: alta 330·s */
  function lamp(x, y, s) {
    const k = K(x, y, s);
    return k.path('M-54 0L-46 -26L46 -26L54 0Z') + k.rect(-14, -176, 28, 40, 0) + k.ellipse(0, -86, 48, 62) +
      k.path('M-62 -310L62 -310L108 -164L-108 -164Z') + k.open('M-99 -194L99 -194');
  }
  /* barattolo: o.cloth = con la stoffa legata; o.label = 'cuore' | 'frutto' | '' */
  function jar(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s);
    let t = k.path('M-62 -152C-76 -140 -76 -22 -62 -8Q-58 0 -46 0L46 0Q58 0 62 -8C76 -22 76 -140 62 -152Z');
    if (o.label !== '') { t += k.rect(-44, -116, 88, 72, 10); t += o.label === 'frutto' ? k.circle(0, -78, 18) + thin(k.open('M0 -96Q6 -106 14 -104')) : heart(k.X(0), k.Y(-80), 0.3 * s); }
    if (o.cloth) t += k.path('M-66 -150C-62 -180 -40 -204 0 -204C40 -204 62 -180 66 -150L92 -118L60 -128L30 -112L0 -128L-30 -112L-60 -128L-92 -118Z') + k.band('M-64 -152Q0 -140 64 -152', 14);
    else t += k.rect(-58, -192, 116, 42, 9);
    return t;
  }
  /* pagnotta con tre tagli: larga 320·s */
  function loaf(x, y, s) {
    const k = K(x, y, s);
    let t = k.path('M-150 0C-184 -34 -172 -108 -100 -124C-40 -138 60 -138 110 -120C174 -104 184 -34 150 0Z');
    for (const dx of [-84, -8, 68]) t += k.path(`M${dx - 16} -112C${dx + 6} -98 ${dx + 22} -64 ${dx + 14} -28C${dx - 8} -44 ${dx - 24} -80 ${dx - 16} -112Z`);
    return t;
  }
  /* cesto intrecciato: (x,y) = centro della base, largo 280·s; o.handle = con il manico */
  function basket(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s);
    let t = '';
    if (o.handle) t += k.band('M-112 -128C-112 -330 112 -330 112 -128', 22);
    t += k.path('M-132 -112L-106 -10Q-102 0 -90 0L90 0Q102 0 106 -10L132 -112Z');
    let w = '';
    for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) { const xx = i * 30 + (j % 2 ? 15 : 0), yy = -88 + j * 30; if (Math.abs(xx) < 100 - j * 6) w += k.open(`M${xx - 9} ${yy}Q${xx} ${yy + 10} ${xx + 9} ${yy}`); }
    t += thin(w, 4.4);
    return t + k.rect(-142, -138, 284, 34, 14);
  }
  /* gomitolo */
  function yarn(x, y, r, deg) {
    const d = `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`;
    let in_ = '';
    for (const v of [-0.5, 0, 0.5]) in_ += O(`M${-r - 6} ${n(v * r - r * 0.16)}Q0 ${n(v * r + r * 0.42)} ${r + 6} ${n(v * r - r * 0.16)}`);
    return G(x, y, deg || 0, P(d) + A.clip(d, in_) + O(d));
  }
  /* tappeto ovale */
  const rug = (x, y, rx, ry, rings) => E(x, y, rx, ry) + (rings > 1 ? E(x, y, rx - 34, ry - 18) : '') + (rings > 2 ? E(x, y, rx - 86, ry - 42) : '');
  /* mensola: (x,y) = angolo in alto a sinistra dell'asse */
  const shelf = (x, y, w) => P(`M${x + 50} ${y + 30}L${x + 50} ${y + 76}Q${x + 60} ${y + 44} ${x + 96} ${y + 30}Z`) + P(`M${x + w - 50} ${y + 30}L${x + w - 50} ${y + 76}Q${x + w - 60} ${y + 44} ${x + w - 96} ${y + 30}Z`) + R(x, y, w, 32, 5);
  /* filo di lucine fra due punti: sag = quanto pende */
  function lights(x1, y1, x2, y2, count, sag, uMax) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (sag || 60) * 2;
    let t = O(`M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`);
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count) * (uMax || 1), bx = (1 - u) * (1 - u) * x1 + 2 * u * (1 - u) * mx + u * u * x2, by = (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * my + u * u * y2;
      t += P(A.tf('M0 2C-20 14 -22 44 0 52C22 44 20 14 0 2Z', bx, by, 1));
    }
    return t;
  }
  /* ghirlanda di foglie con il fiocco in basso */
  function wreath(x, y, r, o) {
    o = o || {};
    const k = o.k || Math.round((2 * Math.PI * r) / 86), step = (2 * Math.PI * r) / k;
    let t = '';
    /* a ogni passo due foglie, una verso fuori e una verso dentro: girano in tondo coprendosi come le squame */
    for (let i = 0; i < k; i++) {
      const a = 180 + ((i + 0.5) / k) * 360, p = A.pol(x, y, r, a - 90);
      t += leaf(p[0], p[1], step * 1.3, step * 0.36, a + 90 - 34, 0, false) + leaf(p[0], p[1], step * 1.3, step * 0.36, a + 90 + 34, 0, false);
    }
    if (o.bow !== false) t += bow(x, y + r, r / 150);
    return t;
  }
  /* alberello tondo, abete, nuvola */
  const tree = (x, y, s) => A.tree(x, y, s);
  const pine = function (x, y, s) {
    const k = K(x, y, s);
    return k.rect(-16, -44, 32, 44, 0) + k.path('M-110 -40Q0 -20 110 -40L44 -130L-44 -130Z') + k.path('M-88 -120Q0 -100 88 -120L34 -200L-34 -200Z') + k.path('M-64 -190Q0 -172 64 -190L0 -290Z');
  };

  const D = [];

  /* ---------- Altri oggetti ---------- */
  /* festone di bandierine da un bordo all'altro del foglio */
  function bunting(y, count, sag) {
    const my = y + (sag || 50) * 2, pt = (u) => [-10 + 1020 * u, (1 - u) * (1 - u) * y + 2 * u * (1 - u) * my + u * u * y];
    let t = O(`M-10 ${y}Q500 ${my} 1010 ${y}`);
    for (let i = 0; i < count; i++) {
      const a = pt((i + 0.14) / count), b = pt((i + 0.86) / count);
      t += P(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}L${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2 + 96)}Z`);
    }
    return t;
  }
  /* biscotto con le gocce di cioccolato */
  const cookie = (x, y, r) => C(x, y, r) + dot(x - r * 0.4, y - r * 0.2, 7) + dot(x + r * 0.3, y - r * 0.42, 7) + dot(x + r * 0.36, y + r * 0.3, 7) + dot(x - r * 0.16, y + r * 0.44, 7) + dot(x, y, 6);
  /* annaffiatoio: largo 280·s */
  function wcan(x, y, s, flip) {
    const k = K(x, y, s, flip);
    return k.band('M-74 -150C-160 -160 -160 -30 -76 -44', 22) + k.path('M66 -76L156 -176L190 -150L80 -22Z') + k.ellipse(176, -166, 20, 46, -50) +
      k.path('M-86 -172L86 -172L76 0L-76 0Z') + k.open('M-83 -122L83 -122') + k.rect(-94, -194, 188, 32, 10);
  }
  /* scodella con il piatto sotto: larga 400·s (il piatto 500·s); l'ovale del bordo è centrato in (0, −170) */
  function bowl(x, y, s) {
    const k = K(x, y, s);
    return k.ellipse(0, -8, 250, 36) + k.path('M-200 -170C-200 -74 -120 -26 0 -26C120 -26 200 -74 200 -170Z') + k.open('M-188 -116Q0 -64 188 -116') + k.ellipse(0, -170, 200, 46);
  }
  /* calzettone a righe: (x,y) = centro dell'orlo in alto, lungo 312·s */
  function sock(x, y, s, flip) {
    const k = K(x, y, s, flip), d = k.d('M-40 0L40 0L40 190C40 232 72 250 112 256C146 262 146 312 104 312L8 312C-30 312 -40 282 -40 240Z');
    return P(d) + A.clip(d, k.open('M-50 46L50 46M-50 100L50 100M-50 152L50 152') + k.open('M-46 216Q10 214 36 264') + k.open('M98 246L98 322')) + O(d);
  }
  /* pantofola con il pompon, vista dall'alto: (x,y) = tallone */
  function slipper(x, y, s, deg) {
    return G(x, y, deg, P(A.tf('M-74 0C-96 -120 -76 -236 0 -246C76 -236 96 -120 74 0C40 18 -40 18 -74 0Z', 0, 0, s)) +
      P(A.tf('M-86 -96C-98 -170 -68 -242 0 -252C68 -242 98 -170 86 -96C40 -124 -40 -124 -86 -96Z', 0, 0, s)) + C(0, -178 * s, 30 * s));
  }
  /* fiammifero */
  const match = (x1, y1, x2, y2) => band(`M${x1} ${y1}L${x2} ${y2}`, 14) + E(x2, y2, 19, 15, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  /* stivale di gomma: (x,y) = centro della suola */
  function boot(x, y, s, flip) {
    const k = K(x, y, s, flip);
    return k.path('M-44 -160L40 -160L40 -58C84 -54 108 -34 108 0L-44 0Z') + k.open('M-44 -120L40 -120') + k.open('M-44 -26L106 -26');
  }
  /* maglione appeso: (x,y) = centro dello scollo, largo 500·s e alto 400·s */
  function sweater(x, y, s) {
    const k = K(x, y, s);
    let t = '';
    for (const g of [-1, 1]) t += k.path(`M${g * 150} 40L${g * 196} 70L${g * 252} 322L${g * 172} 340L${g * 150} 220Z`) + k.path(`M${g * 258} 312L${g * 166} 332L${g * 174} 372L${g * 266} 352Z`);
    t += k.path('M-84 0L-150 40L-150 400L150 400L150 40L84 0Q0 64 -84 0Z') + k.open('M-150 354L150 354');
    let r = '';
    for (let i = -4; i <= 4; i++) r += k.open(`M${i * 30} 366L${i * 30} 390`);
    t += thin(r, 4.2) + heart(k.X(0), k.Y(200), 1.05 * s) + k.band('M-74 4Q0 68 74 4', 26);
    return t;
  }

  /* ====================== I DISEGNI ====================== */

  D.push({ id: 'cozy-tazza-libro', title: 'Tazza di tè e libro', level: 1, make() {
    let t = frame(240, 180, 250, 280, 'cuore') + wallCross(520, 120, 210);
    t += table(600, 200);
    t += bookFlat(290, 770, 420, 68) + bookFlat(300, 702, 360, 62, { flip: true, band: true }) + bookFlat(284, 640, 320, 60, { band: true });
    t += plant(290, 580, 0.92, 'grassa', 'fasce');
    t += E(720, 770, 205, 32) + mug(710, 770, 2, { deco: 'cuore' }) + steam(670, 462, 1.3) + steam(750, 462, 1.3, true);
    return page(t);
  } });

  D.push({ id: 'cozy-teiera-biscotti', title: 'Teiera con biscotti', level: 1, make() {
    let t = bunting(46, 7, 34) + frame(850, 330, 220, 260, 'fiore');
    t += table(640, 200);
    t += teapot(370, 810, 1.85, { deco: 'fiore' }) + steam(690, 478, 1.2);
    t += E(806, 806, 176, 34) + cookie(738, 770, 56) + cookie(872, 772, 56) + cookie(804, 716, 56);
    return page(t);
  } });

  D.push({ id: 'cozy-candela', title: 'Candela e fiammiferi', level: 1, ref: 'Salmo 119,105', text: 'La tua parola è una lampada che fa luce ai miei passi.', make() {
    let t = wallCross(760, 110, 250);
    t += table(650, 280);
    t += candle(310, 800, 2.1, { glow: true });
    t += openBook(730, 850, 1.3, { cross: true, ribbon: true });
    t += R(50, 840, 210, 94, 8) + hline(906, 50, 260) + heart(155, 874, 0.34);
    t += match(300, 884, 470, 868) + match(330, 928, 520, 910);
    return page(t);
  } });

  D.push({ id: 'cozy-pianta-grande', title: 'Pianta grande in vaso', level: 1, make() {
    let t = floor(790) + P('M-10 746L1010 746L1010 790L-10 790Z');
    t += rug(480, 906, 330, 62, 2);
    t += bookFlat(150, 880, 240, 58) + bookFlat(156, 822, 200, 54, { flip: true }) + mug(150, 768, 0.72, { deco: 'cuore', flat: true });
    t += wcan(770, 930, 0.9);
    t += plant(480, 910, 1.72, 'ficus', 'fasce');
    return page(t);
  } });

  D.push({ id: 'cozy-pane', title: 'Pane appena sfornato', level: 1, ref: 'Matteo 6,11', text: 'Dacci oggi il nostro pane quotidiano: ogni pagnotta è un dono per cui dire grazie.', make() {
    let t = frame(190, 220, 240, 280, 'croce');
    t += shelf(620, 330, 340) + plant(720, 330, 1, 'grassa', 'tondo') + mug(880, 330, 0.8, { flat: true, deco: 'fasce' });
    t += table(560, 300);
    t += jar(884, 716, 1, { cloth: true });
    t += R(50, 716, 850, 116, 46);
    t += loaf(470, 786, 2);
    t += steam(390, 486, 1.15) + steam(490, 470, 1.15, true) + steam(590, 486, 1.15);
    return page(t);
  } });

  D.push({ id: 'cozy-cioccolata', title: 'Cioccolata calda con panna', level: 1, make() {
    let t = lights(-10, 40, 1010, 40, 9, 30);
    t += win(60, 180, 260, 400, { scene: viewSnow(4), cols: 1, rows: 2 }) + frame(880, 400, 180, 210, 'cuore');
    t += table(700, 190);
    t += E(190, 846, 150, 28) + R(118, 770, 66, 60, 16) + R(196, 776, 66, 60, 16) + R(156, 716, 66, 60, 16);
    const k = K(530, 860, 2.3);
    t += k.band('M34 -150L112 -262', 20);
    t += mug(530, 860, 2.3, { deco: 'fasce', flat: true });
    t += k.path('M-66 -140C-96 -146 -100 -186 -68 -192C-78 -226 -36 -246 -14 -226C-4 -262 52 -258 54 -222C88 -228 102 -190 76 -178C98 -160 88 -138 66 -140Z');
    t += thin(k.open('M-44 -174Q0 -158 46 -180M-22 -212Q10 -198 36 -214'), 4.4);
    return page(t);
  } });

  D.push({ id: 'cozy-zuppa', title: 'Zuppa fumante', level: 1, make() {
    let t = win(620, 70, 310, 380, { scene: viewRain(5) }) + frame(200, 200, 250, 210, 'colline');
    t += table(600, 270);
    /* fette di pane */
    for (const [x, y, deg] of [[800, 760, -8], [900, 770, 10]]) t += G(x, y, deg, P('M-62 0L-62 -76C-86 -112 -34 -140 0 -126C34 -140 86 -112 62 -76L62 0Z') + thin(O('M-24 -84Q-14 -74 -4 -84M12 -50Q22 -40 32 -50M-30 -34Q-20 -24 -10 -34')));
    const k = K(390, 810, 1.35);
    t += bowl(390, 810, 1.35);
    t += k.circle(-90, -172, 20) + k.circle(-10, -160, 20) + k.circle(80, -176, 20) + leaf(k.X(20), k.Y(-176), 60, 14, 60, 0, false);
    t += band('M800 930L930 838', 18) + E(770, 950, 60, 40, -34);
    t += steam(290, 520, 1.15) + steam(390, 500, 1.15, true) + steam(490, 520, 1.15);
    return page(t);
  } });

  D.push({ id: 'cozy-pantofole', title: 'Pantofole e calzettoni', level: 1, make() {
    let t = O('M-10 96Q500 150 1010 96');
    t += sock(250, 130, 1.25) + sock(480, 136, 1.25) + R(238, 96, 26, 56, 6) + R(468, 102, 26, 56, 6);
    t += frame(820, 330, 210, 250, 'cuore');
    t += floor(600) + P('M-10 556L1010 556L1010 600L-10 600Z');
    t += yarn(840, 590, 50, 20) + yarn(924, 596, 46, 80) + basket(880, 716, 0.72);
    t += E(480, 820, 450, 160) + E(480, 820, 400, 126);
    t += slipper(380, 930, 1.12, -8) + slipper(590, 930, 1.12, 8);
    return page(t);
  } });

  D.push({ id: 'cozy-maglione', title: 'Maglione e sciarpa', level: 1, make() {
    let t = R(40, 80, 920, 46, 12);
    /* berretto, maglione, sciarpa */
    t += O('M160 126L160 160') + C(160, 172, 30) + P('M82 300C82 170 238 170 238 300Z') + R(70, 290, 180, 52, 18);
    t += O('M500 126L500 150C500 176 530 176 530 156') + sweater(500, 196, 1.12);
    t += R(812, 150, 82, 480, 10) + R(894, 150, 82, 380, 10);
    for (const y of [300, 370, 520]) t += hline(y, 812, 894);
    for (const y of [270, 340, 440]) t += hline(y, 894, 976);
    let f = '';
    for (let i = 0; i < 4; i++) f += O(`M${826 + i * 18} 640L${826 + i * 18} 672`) + O(`M${908 + i * 18} 540L${908 + i * 18} 572`);
    t += thin(f, 4.4) + P('M812 196C812 106 976 106 976 196Z');
    for (const x of [160, 500, 894]) t += C(x, 126, 24);
    t += floor(880) + R(60, 930, 330, 44, 10) + boot(150, 944, 1.25) + boot(290, 944, 1.25);
    t += C(770, 800, 44) + C(856, 796, 46) + basket(815, 950, 0.95);
    return page(t);
  } });

  D.push({ id: 'cozy-gomitoli', title: 'Cesto di gomitoli e ferri', level: 1, make() {
    let t = frame(820, 250, 220, 260, 'cuore');
    t += floor(790);
    t += O('M470 500L330 130') + C(326, 118, 20) + O('M500 500L640 150') + C(644, 138, 20);
    t += yarn(280, 580, 104, -30) + yarn(580, 584, 100, 70) + yarn(430, 540, 116, 20);
    t += basket(420, 890, 2.05);
    t += O('M690 900C760 960 800 930 836 912') + catSit(860, 900, 1.15);
    return page(t);
  } });

  /* ---------- Cose buone, giardino ---------- */
  function strawberry(x, y, s, deg) {
    return G(x, y, deg || 0, P(A.tf('M0 64C-52 34 -62 -18 -46 -40C-26 -62 26 -62 46 -40C62 -18 52 34 0 64Z', 0, 0, s)) +
      P(A.tf('M0 -38L-42 -50L-16 -64L-22 -90L0 -72L22 -90L16 -64L42 -50Z', 0, 0, s)) + dot(-18 * s, -6 * s, 4.5) + dot(16 * s, -10 * s, 4.5) + dot(-2 * s, 24 * s, 4.5));
  }
  /* mela: (x,y) = centro */
  function apple(x, y, s) {
    const k = K(x, y, s);
    return k.path('M0 -38C30 -62 70 -40 66 4C62 44 34 64 0 54C-34 64 -62 44 -66 4C-70 -40 -30 -62 0 -38Z') + k.open('M0 -38Q2 -62 12 -72') + leaf(k.X(8), k.Y(-56), 66 * s, 26 * s, 64, 0, false);
  }
  /* torta sull'alzata: larga 400·s, alta circa 250·s */
  function cake(x, y, s) {
    const k = K(x, y, s);
    let t = k.path('M-74 0L74 0L34 -44L-34 -44Z') + k.ellipse(0, -56, 200, 26);
    t += k.path('M-156 -66L-156 -204L156 -204L156 -66Q0 -34 -156 -66Z') + k.open('M-156 -100Q0 -68 156 -100');
    t += k.path('M-156 -204L156 -204L156 -164Q136 -132 116 -164Q96 -194 76 -164Q56 -122 36 -164Q16 -194 -4 -164Q-24 -132 -44 -164Q-64 -194 -84 -164Q-104 -122 -124 -164Q-140 -188 -156 -164Z');
    t += k.ellipse(0, -204, 156, 30);
    for (const dx of [-100, -50, 0, 50, 100]) t += k.circle(dx, -222 - (50 - Math.abs(dx) * 0.5) * 0.12, 21);
    return t;
  }
  /* piatto appeso al muro */
  const wallPlate = (x, y, r, motif) => C(x, y, r) + C(x, y, r * 0.66) + (motif === 'cuore' ? heart(x, y, r / 170) : motif === 'fiore' ? bloom(x, y, r * 0.5, 6) : '');
  /* nota musicale */
  const note = (x, y, s) => P(`M${x + 24 * s} ${y - 112 * s}C${x + 62 * s} ${y - 100 * s} ${x + 74 * s} ${y - 70 * s} ${x + 58 * s} ${y - 40 * s}C${x + 58 * s} ${y - 66 * s} ${x + 46 * s} ${y - 80 * s} ${x + 24 * s} ${y - 84 * s}Z`) +
    O(`M${x + 24 * s} ${y - 6 * s}L${x + 24 * s} ${y - 110 * s}`) + E(x, y, 28 * s, 20 * s, -20);
  /* farfalla */
  const butterfly = (x, y, s, deg) => G(x, y, deg || 0, E(-27 * s, 24 * s, 25 * s, 20 * s, -24) + E(27 * s, 24 * s, 25 * s, 20 * s, 24) + E(-34 * s, -16 * s, 34 * s, 25 * s, 26) + E(34 * s, -16 * s, 34 * s, 25 * s, -26) +
    O(`M0 ${-30 * s}L0 ${36 * s}`, `stroke-width="${n(15 * s)}"`) + thin(O(`M0 ${-30 * s}Q${-10 * s} ${-54 * s} ${-22 * s} ${-60 * s}M0 ${-30 * s}Q${10 * s} ${-54 * s} ${22 * s} ${-60 * s}`), 4));
  /* uccellino posato, becco a destra: (x,y) = zampe */
  function bird(x, y, s, flip) {
    const k = K(x, y, s, flip);
    return k.path('M-44 -30L-104 -52L-98 -14Z') + k.path('M-52 -22C-52 -66 -10 -86 30 -74C44 -98 84 -92 84 -64L106 -56L84 -48C80 -20 54 0 10 0C-14 0 -36 -8 -52 -22Z') +
      k.path('M-24 -40C-4 -62 36 -52 38 -30C18 -14 -8 -16 -24 -40Z') + k.dot(64, -68, 4.5) + k.open('M0 0L0 14M22 -2L22 14');
  }
  /* raggi del sole fatti di trattini */
  const sunRays = function (x, y, r0, r1, count) {
    let t = '';
    for (let i = 0; i < count; i++) { const a = (i / count) * 360, p = A.pol(x, y, r0, a), q = A.pol(x, y, r1, a); t += O(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`); }
    return t;
  };
  /* stelo con tulipano che spunta da terra */
  const tulipStem = (x, y, h, s, lean) => O(`M${x} ${y}Q${x + (lean || 0) * 0.3} ${y - h * 0.5} ${x + (lean || 0)} ${y - h}`) + leaf(x, y, h * 0.6, 20 * s, -30, -14, false) + leaf(x, y, h * 0.5, 20 * s, 32, 14, false) + tulip(x + (lean || 0), y - h, s, (lean || 0) * 0.3);

  D.push({ id: 'cozy-marmellata', title: 'Barattoli di marmellata', level: 1, make() {
    let t = win(330, 50, 340, 340, { scene: viewHills }) + frame(150, 230, 170, 200, 'cuore') + frame(850, 230, 170, 200, 'cuore');
    t += table(580, 330);
    t += jar(210, 800, 1.5, { cloth: true, label: 'frutto' }) + jar(790, 800, 1.5, { cloth: true, label: 'frutto' }) + jar(500, 832, 1.7, { label: 'cuore' });
    t += strawberry(350, 878, 0.9, -14) + strawberry(662, 878, 0.9, 14);
    return page(t);
  } });

  D.push({ id: 'cozy-torta', title: 'Torta sul tavolo', level: 1, make() {
    let t = wallPlate(170, 230, 104, 'cuore') + wallPlate(830, 230, 104, 'cuore') + wallPlate(500, 150, 84, '');
    t += floor(650) + hline(810);
    let h = 'M1010 810L1010 900';
    for (let x = 1010; x > -10; x -= 102) h += `Q${x - 51} 956 ${x - 102} 900`;
    t += P(h + 'L-10 810Z');
    t += cake(500, 800, 1.6);
    t += cup(140, 820, 0.9, { deco: 'cuore' });
    t += E(856, 822, 124, 24) + P('M780 812L780 730L932 730L932 812Z') + hline(772, 780, 932) + P('M772 730C772 696 940 696 940 730Z') + C(856, 692, 21);
    return page(t);
  } });

  D.push({ id: 'cozy-gatto-davanzale', title: 'Gatto che dorme sul davanzale', level: 1, make() {
    let t = win(150, 110, 700, 600, { scene: viewNight, sill: false });
    t += curtains(150, 110, 700, 1);
    t += floor(944);
    t += R(240, 806, 520, 130, 18);
    for (let i = 1; i < 6; i++) t += vline(n(240 + (i * 520) / 6), 806, 936);
    t += R(84, 710, 832, 64, 8);
    t += catSleep(520, 712, 1.9);
    return page(t);
  } });

  D.push({ id: 'cozy-cane-tappeto', title: 'Cane sul tappeto', level: 1, make() {
    let t = frame(210, 250, 230, 260, 'casa') + win(600, 70, 320, 370, { scene: viewHills });
    t += floor(600) + P('M-10 556L1010 556L1010 600L-10 600Z');
    t += E(500, 850, 480, 136) + E(500, 850, 420, 100);
    t += dog(450, 880, 2.1);
    t += P('M806 800L826 728L964 728L984 800Z') + heart(895, 764, 0.3);
    t += C(120, 930, 46) + A.clip('M74 930A46 46 0 1 0 166 930A46 46 0 1 0 74 930Z', O('M60 910Q120 950 180 906'));
    return page(t);
  } });

  D.push({ id: 'cozy-comodino', title: 'Comodino con lampada e Bibbia', level: 1, ref: 'Salmo 4,9', text: 'In pace mi corico e subito mi addormento: tu solo, Signore, mi fai riposare al sicuro.', make() {
    let t = hline(470) + wallCross(690, 110, 240) + frame(890, 250, 150, 180, 'cuore');
    t += floor(930) + E(500, 968, 430, 30);
    t += R(206, 900, 46, 72, 6) + R(748, 900, 46, 72, 6);
    t += R(180, 640, 640, 270, 8) + R(220, 676, 560, 100, 8) + C(500, 726, 22) + R(220, 800, 560, 84, 8) + C(500, 842, 20);
    t += R(150, 600, 700, 44, 8);
    t += lamp(330, 600, 1.45) + openBook(650, 598, 0.95, { cross: true });
    return page(t);
  } });

  D.push({ id: 'cozy-cassetta-lettere', title: 'Cassetta delle lettere', level: 1, make() {
    let t = A.cloud(50, 210, 270) + A.cloud(520, 150, 240) + C(880, 120, 62) + sunRays(880, 120, 78, 104, 10);
    for (let i = 0; i < 10; i++) { const x0 = -10 + i * 102; t += P(`M${x0} 770L${x0} 520L${x0 + 51} 476L${x0 + 102} 520L${x0 + 102} 770Z`); }
    t += P('M-10 750Q250 706 500 736T1010 726L1010 1010L-10 1010Z');
    t += R(468, 530, 64, 400, 0);
    t += P('M320 300L740 300C776 300 796 322 796 356L796 540L320 540Z') + R(630, 190, 28, 200, 6) + R(658, 190, 104, 66, 6);
    t += P('M226 540L226 396A92 92 0 0 1 410 396L410 540Z') + C(318, 430, 20);
    t += bird(520, 300, 0.95);
    t += tulipStem(120, 900, 200, 1.2, -10) + tulipStem(230, 930, 170, 1.2, 8);
    t += G(740, 880, -12, R(-120, -80, 240, 160, 8) + O('M-120 -76L0 14L120 -76') + heart(0, 34, 0.34));
    return page(t);
  } });

  D.push({ id: 'cozy-porta-ghirlanda', title: 'Porta di casa con ghirlanda', level: 1, make() {
    let t = R(226, 66, 548, 856, 0) + R(272, 112, 456, 810, 0);
    t += R(316, 640, 164, 232, 6) + R(520, 640, 164, 232, 6) + C(676, 590, 22);
    t += wreath(500, 310, 136, { k: 9, bow: false }) + bow(500, 446, 1.2);
    t += floor(972) + R(160, 922, 680, 50, 0);
    for (const x of [112, 888]) t += vline(x, 640, 810) + C(x, 570, 84) + pot(x, 922, 1, 'terra');
    return page(t);
  } });

  D.push({ id: 'cozy-casetta-neve', title: 'Casetta nella neve', level: 1, make() {
    let t = moon(150, 150, 0.9);
    t += star(360, 110, 36, 0) + star(880, 96, 36, 0.3) + star(770, 236, 32, 0);
    for (const [x, y] of [[80, 330], [250, 260], [470, 200], [640, 90], [930, 300], [860, 430]]) t += C(x, y, 14);
    t += P('M-10 800Q250 750 500 812T1010 790L1010 1010L-10 1010Z');
    t += pine(130, 850, 1.35) + pine(880, 860, 1.5);
    t += R(598, 262, 76, 120, 0) + R(586, 240, 100, 34, 14) + steam(636, 226, 1.15);
    t += R(270, 520, 460, 316, 0);
    t += P('M452 836L452 700A48 48 0 0 1 548 700L548 836Z') + dot(528, 770, 7);
    for (const x of [306, 580]) t += R(x, 620, 116, 124, 0) + vline(x + 58, 620, 744) + hline(682, x, x + 116);
    let r = 'M214 548L300 320L700 320L786 548';
    for (let x = 786; x > 214; x -= 52) r += `Q${x - 26} 580 ${x - 52} 548`;
    t += P(r + 'Z') + O('M256 436Q326 468 396 436Q466 404 536 436Q606 468 676 436Q718 418 744 436');
    t += P('M452 836C440 890 400 950 350 1010L650 1010C600 950 560 890 548 836Z');
    return page(t);
  } });

  D.push({ id: 'cozy-annaffiatoio', title: 'Giardinetto con annaffiatoio', level: 1, make() {
    let t = C(160, 150, 78) + sunRays(160, 150, 96, 128, 12) + A.cloud(600, 210, 300);
    let h = 'M-10 720L-10 600';
    for (let x = -10; x < 1010; x += 170) h += `A92 92 0 0 1 ${x + 170} 600`;
    t += P(h + 'L1010 720Z');
    t += P('M-10 700Q500 664 1010 700L1010 1010L-10 1010Z') + P('M-10 900Q500 868 1010 900L1010 1010L-10 1010Z');
    t += wcan(330, 860, 1.8);
    t += P(A.tf(DROP, 760, 612, 1.25)) + P(A.tf(DROP, 800, 700, 1.25));
    t += tulipStem(864, 880, 210, 1.4, 0) + tulipStem(952, 890, 150, 1.2, 6) + tulipStem(760, 890, 120, 1.1, -8);
    t += butterfly(560, 330, 1.2, -16);
    return page(t);
  } });

  D.push({ id: 'cozy-cuscini', title: 'Plaid e cuscini', level: 1, make() {
    let t = frame(190, 160, 200, 220, 'cuore') + frame(500, 150, 270, 200, 'colline') + frame(810, 160, 200, 220, 'cuore');
    t += floor(890) + R(120, 880, 44, 60, 6) + R(836, 880, 44, 60, 6);
    t += R(90, 330, 820, 340, 56) + R(90, 750, 820, 136, 10) + R(90, 646, 820, 110, 26);
    t += P('M604 336L850 336L850 770L604 770Z') + vline(686, 336, 770) + vline(768, 336, 770) + hline(560, 604, 850);
    let f = '';
    for (let i = 0; i < 8; i++) f += O(`M${622 + i * 30} 780L${622 + i * 30} 812`);
    t += thin(f, 4.4);
    t += cushion(270, 540, 220, 206, 'righe', -8) + cushion(470, 560, 190, 180, 'cuore', 6);
    t += P('M30 886L30 566C30 500 136 500 136 566L136 886Z') + P('M970 886L970 566C970 500 864 500 864 566L864 886Z');
    return page(t);
  } });

  D.push({ id: 'cozy-giradischi', title: 'Giradischi', level: 1, make() {
    let t = frame(200, 230, 240, 260, 'colomba') + note(520, 300, 1.1) + note(680, 190, 1.2) + note(840, 320, 1.1);
    t += table(640, 220);
    t += R(160, 700, 680, 92, 6) + C(230, 746, 24) + C(310, 746, 24) + R(590, 730, 190, 34, 17);
    t += P('M230 500L770 500L840 700L160 700Z');
    t += E(460, 600, 210, 80) + E(460, 600, 140, 53) + E(460, 600, 66, 25) + dot(460, 600, 7);
    t += band('M742 548L650 648', 16) + C(742, 548, 32) + G(642, 656, 42, R(-26, -17, 52, 34, 8));
    t += plant(84, 806, 0.75, 'lance', 'terra') + mug(900, 806, 0.7, { flat: true, deco: 'cuore' });
    return page(t);
  } });

  D.push({ id: 'cozy-davanzale-vasi', title: 'Davanzale con vasi', level: 2, make() {
    let t = win(70, 40, 860, 640, { cols: 2, rows: 1, scene: viewHills, sill: false });
    t += P('M30 680L970 680L1010 800L-10 800Z') + P('M-10 800L1010 800L1010 856L-10 856Z');
    t += plant(210, 782, 1.5, 'tulipani', 'fasce') + plant(500, 788, 1.6, 'grassa', 'tondo') + plant(790, 782, 1.5, 'lance', 'terra');
    t += O('M-10 876Q500 916 1010 876');
    for (const x of [130, 315, 500, 685, 870]) { const y = 896 - Math.abs(x - 500) * 0.045; t += vline(x, n(y - 4), n(y + 28)) + heart(x, y + 50, 0.56); }
    return page(t);
  } });

  D.push({ id: 'cozy-lavagna', title: 'Lavagna e fiori', level: 1, ref: '1 Giovanni 4,16', text: 'Dio è amore: chi rimane nell’amore rimane in Dio.', make() {
    let t = R(110, 70, 540, 470, 10) + R(146, 106, 468, 398, 0);
    t += heart(380, 300, 2.3) + A.cross(380, 212, 112, 172, 112, 30);
    t += star(204, 164, 38, 0) + star(556, 164, 38, 0) + R(96, 540, 568, 36, 8) + R(196, 510, 76, 30, 7) + R(470, 510, 76, 30, 7);
    t += table(720, 180);
    const k = K(840, 880, 1.25);
    t += k.open('M-10 -240C-30 -330 -50 -380 -76 -420M10 -240C30 -330 40 -400 52 -470M0 -240L0 -520');
    t += leaf(k.X(-6), k.Y(-250), 130, 26, -62, -16, false) + leaf(k.X(6), k.Y(-250), 130, 26, 64, 16, false);
    t += bloom(k.X(-80), k.Y(-436), 64, 5, 10) + bloom(k.X(56), k.Y(-486), 66, 5, 40) + tulip(k.X(0), k.Y(-520), 1.5, 0);
    t += k.path('M-70 0C-116 -80 -96 -176 -42 -204L-52 -250L52 -250L42 -204C96 -176 116 -80 70 0Z') + k.open('M-98 -92Q0 -70 98 -92');
    t += bookFlat(250, 870, 340, 62) + bookFlat(240, 808, 290, 58, { flip: true, band: true }) + apple(240, 702, 0.95);
    return page(t);
  } });

  D.push({ id: 'cozy-cestino-picnic', title: 'Cestino da picnic', level: 1, make() {
    let t = C(150, 140, 74) + sunRays(150, 140, 92, 122, 12) + A.cloud(430, 210, 280);
    t += P('M-10 520Q260 440 520 500T1010 470L1010 1010L-10 1010Z');
    t += tree(850, 590, 1.75);
    t += P('M-10 610Q500 566 1010 610L1010 1010L-10 1010Z');
    t += P('M90 716L910 716L1010 968L-10 968Z');
    for (let i = 1; i < 5; i++) t += O(`M${90 + i * 164} 716L${-10 + i * 204} 968`);
    t += band('M352 660L262 400', 46) + thin(O('M300 470L326 490M316 530L342 550M332 590L358 610'), 4.4);
    t += R(470, 470, 60, 190, 12) + R(462, 436, 76, 42, 8);
    t += basket(430, 890, 1.85, { handle: true });
    t += P('M520 632L700 632L672 752L610 708L556 760Z');
    t += apple(790, 850, 0.95) + apple(900, 900, 0.85) + butterfly(640, 330, 1.1, 14);
    return page(t);
  } });

  D.push({ id: 'cozy-bucato', title: 'Bucato steso', level: 1, make() {
    let t = C(640, 110, 62) + sunRays(640, 110, 80, 104, 12) + A.cloud(190, 150, 260);
    t += P('M-10 770Q500 730 1010 770L1010 1010L-10 1010Z');
    t += R(40, 180, 40, 640, 6) + R(920, 180, 40, 640, 6);
    t += O('M60 204Q500 268 940 204');
    t += R(100, 232, 184, 330, 0) + thin(O('M122 494L262 494M122 520L262 520'), 4.4);
    const k = K(432, 244, 0.75);
    t += k.path('M-70 0Q0 44 70 0L130 30L176 110L118 142L96 104L96 300L-96 300L-96 104L-118 142L-176 110L-130 30Z') + heart(432, 370, 0.5);
    t += sock(622, 250, 0.72) + sock(752, 246, 0.72);
    for (const [x, y] of [[112, 214], [272, 228], [372, 236], [492, 238], [622, 236], [752, 230]]) t += R(x - 13, y - 14, 26, 52, 6);
    t += bird(850, 214, 0.8);
    t += P('M372 800C366 716 450 700 500 730C546 690 640 716 630 800Z') + basket(500, 960, 1.2);
    t += tulipStem(170, 940, 150, 1.15, -6) + butterfly(800, 640, 1.15, 12);
    return page(t);
  } });

  /* ---------- Pezzi per le scene più ricche ---------- */
  /* tavolino tondo con una gamba: (x,y) = centro del piano */
  const sideTable = (x, y, r, yFloor) => band(`M${x} ${y}L${x} ${yFloor - 20}`, 18) + P(`M${x - r * 0.62} ${yFloor}Q${x} ${yFloor - 64} ${x + r * 0.62} ${yFloor}Z`) + E(x, y, r, 24);
  /* matita in piedi che parte da (x,y), girata di deg */
  const pencil = (x, y, deg, len) => G(x, y, deg, R(-12, -(len || 150), 24, len || 150, 0) + P(`M-12 ${-(len || 150)}L0 ${-(len || 150) - 38}L12 ${-(len || 150)}Z`));
  /* cornetto: largo 230·s */
  function croissant(x, y, s) {
    const k = K(x, y, s), d = k.d('M-112 22C-124 -30 -62 -74 0 -74C62 -74 124 -30 112 22C92 0 72 -6 52 0C30 -22 -30 -22 -52 0C-72 -6 -92 0 -112 22Z');
    return P(d) + A.clip(d, k.open('M-30 -90L-22 0M30 -90L22 0M-74 -70L-56 20M74 -70L56 20')) + O(d);
  }
  /* bicchiere */
  const glass = (x, y, s) => { const k = K(x, y, s); return k.path('M-36 -112L36 -112L27 0L-27 0Z') + k.open('M-33 -76L33 -76'); };

  D.push({ id: 'cozy-poltrona', title: 'Poltrona con coperta e gatto', level: 2, make() {
    let t = win(50, 80, 290, 380, { scene: viewRain(9) }) + frame(850, 190, 190, 220, 'croce');
    t += floor(850) + P('M-10 806L1010 806L1010 850L-10 850Z') + planks(850, 6, 1.5);
    t += E(520, 916, 440, 70) + E(520, 916, 380, 42);
    t += plant(120, 900, 0.9, 'lance', 'tondo');
    t += armchair(520, 880, 1.25);
    t += P('M690 548C690 500 806 500 806 548L818 800L696 800Z') + hline(610, 692, 810) + hline(676, 694, 813) + hline(742, 695, 816);
    let f = '';
    for (let i = 0; i < 5; i++) f += O(`M${712 + i * 24} 810L${712 + i * 24} 838`);
    t += thin(f, 4.4);
    t += catSleep(506, 652, 1.15);
    t += sideTable(916, 640, 72, 850) + mug(908, 632, 0.7, { deco: 'cuore', flat: true }) + steam(900, 520, 0.85);
    t += bookFlat(250, 968, 230, 52) + bookFlat(256, 916, 190, 48, { flip: true });
    return page(t);
  } });

  D.push({ id: 'cozy-camino', title: 'Camino acceso', level: 2, make() {
    let t = wallCross(500, 44, 196);
    t += floor(940);
    t += R(190, 350, 620, 552, 0);
    t += P('M262 902L262 590A238 238 0 0 1 738 590L738 902Z');
    for (let a = 200; a <= 340; a += 20) { const p = A.pol(500, 590, 168, a), q = A.pol(500, 590, 238, a); t += O(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`); }
    for (const y of [590, 694, 798]) t += hline(y, 262, 332) + hline(y, 668, 738);
    t += P('M332 902L332 590A168 168 0 0 1 668 590L668 902Z');
    t += P('M500 606C566 700 600 752 578 812C562 856 438 856 422 812C400 752 434 700 500 606Z') + P('M500 706C534 754 546 790 534 816C522 840 478 840 466 816C454 790 466 754 500 706Z');
    t += P('M398 760C420 794 430 816 420 838C410 856 380 856 372 836C364 814 380 790 398 760Z') + P('M602 760C580 794 570 816 580 838C590 856 620 856 628 836C636 814 620 790 602 760Z');
    t += band('M392 884L590 852', 40) + band('M412 850L610 884', 40);
    t += R(130, 902, 740, 40, 6);
    t += R(150, 300, 700, 52, 8);
    t += candle(236, 300, 0.78, { plain: true, h: 130 }) + candle(316, 300, 0.78, { plain: true, h: 90 });
    t += frame(672, 214, 150, 172, 'cuore') + plant(806, 300, 0.56, 'cactus', 'terra');
    t += C(74, 836, 28) + C(128, 824, 30) + C(104, 870, 28) + basket(104, 940, 0.6);
    t += catSleep(830, 978, 0.9);
    return page(t);
  } });

  D.push({ id: 'cozy-finestra-pioggia', title: 'Finestra con pioggia e piantine', level: 2, make() {
    let t = win(110, 50, 780, 600, { cols: 3, rows: 2, scene: viewRain(11), sill: false });
    t += P('M70 650L930 650L986 762L14 762Z') + R(14, 762, 972, 44, 0);
    t += plant(150, 744, 0.86, 'grassa', 'fasce') + plant(330, 748, 0.8, 'cactus', 'terra') + plant(530, 744, 0.9, 'tulipani', 'tondo') + plant(712, 748, 0.86, 'lance', 'terra');
    t += mug(860, 748, 0.8, { deco: 'cuore' }) + steam(852, 620, 0.9);
    for (const x of [40, 360, 680]) t += R(x, 846, 280, 124, 10);
    return page(t);
  } });

  D.push({ id: 'cozy-scaffale', title: 'Scaffale di libri e piante', level: 2, make() {
    let t = floor(944) + R(110, 50, 780, 894, 6);
    for (const y of [86, 366, 646]) t += R(146, y, 708, 246, 0);
    t += books(166, 332, [[46, 170, 1], [58, 196, 2], [40, 150, 0], [52, 184, 3], [44, 160, 4], [56, 176, 1]]);
    t += wallCross(552, 172, 160) + plant(740, 332, 0.8, 'grassa', 'fasce');
    t += plant(226, 612, 0.54, 'lance', 'tondo');
    t += books(326, 612, [[50, 180, 2], [42, 150, 1], [60, 200, 3], [44, 170, 0], [52, 160, 4, 14]]);
    t += frame(730, 522, 150, 180, 'cuore');
    t += bookFlat(270, 892, 220, 50) + bookFlat(266, 842, 190, 46, { flip: true }) + bookFlat(274, 796, 170, 44) + mug(266, 752, 0.6, { flat: true, deco: 'fasce' });
    t += books(410, 892, [[48, 190, 1], [56, 170, 2], [44, 200, 0]]);
    t += catSleep(712, 890, 0.8);
    return page(t);
  } });

  D.push({ id: 'cozy-mensola-cucina', title: 'Mensola della cucina con barattoli', level: 2, make() {
    let t = shelf(70, 300, 860) + shelf(70, 600, 860);
    t += jar(170, 300, 0.95, { label: 'cuore' }) + jar(336, 300, 1.1, { cloth: true, label: 'frutto' }) + jar(500, 300, 0.85, { label: '' });
    t += plant(670, 300, 0.85, 'grassa', 'tondo');
    for (let i = 2; i >= 0; i--) t += P(A.tf('M-84 -64C-84 -22 -52 0 0 0C52 0 84 -22 84 -64Z', 836, 300 - i * 34, 1));
    t += teapot(220, 600, 0.9, { deco: 'cuore' });
    t += C(500, 494, 100) + C(500, 494, 66) + bloom(500, 494, 44, 6);
    const k = K(660, 600, 1);
    t += k.path('M-36 0L-36 -150C-36 -184 -15 -190 -15 -222L-15 -250L15 -250L15 -222C15 -190 36 -184 36 -150L36 0Z') + k.rect(-20, -284, 40, 36, 6) + k.open('M-36 -112L36 -112M-36 -46L36 -46');
    t += band('M800 500L780 380', 16) + E(778, 362, 26, 34, -10) + band('M850 500L870 400', 16) + R(846, 330, 56, 80, 12);
    t += P('M756 600L748 480L892 480L884 600Z') + hline(516, 750, 890);
    /* mestoli appesi */
    t += vline(300, 632, 770) + E(300, 800, 36, 30) + vline(420, 632, 750) + R(392, 750, 56, 84, 12);
    t += vline(540, 632, 740) + E(540, 786, 32, 48) + thin(O('M540 742L540 830M524 750Q514 786 528 826M556 750Q566 786 552 826'), 4.2);
    t += vline(670, 632, 680) + P('M630 680L710 680L710 730C734 726 744 760 722 772C716 776 710 772 710 772L710 800C710 846 630 846 630 800Z') + hline(712, 630, 710) + heart(668, 772, 0.3);
    t += floor(880);
    t += mug(110, 968, 0.85, { deco: 'pois', flat: true }) + mug(880, 968, 0.85, { deco: 'fasce', flat: true, flip: true });
    t += R(300, 952, 420, 34, 12) + loaf(510, 954, 0.86);
    return page(t);
  } });

  D.push({ id: 'cozy-colazione', title: 'Tavola della colazione', level: 2, make() {
    let t = win(330, 76, 340, 300, { scene: viewHills }) + curtains(330, 76, 340, 0.56);
    t += wallPlate(130, 240, 92, 'cuore') + wallPlate(870, 240, 92, 'cuore');
    t += table(520, 430);
    t += teapot(214, 706, 1, { deco: 'fasce' }) + jar(500, 694, 0.85, { cloth: true, label: 'frutto' });
    t += C(624, 590, 40) + C(700, 584, 42) + C(664, 560, 40) + basket(664, 704, 0.7);
    t += plant(852, 706, 0.8, 'tulipani', 'tondo');
    t += E(250, 892, 206, 48) + croissant(250, 892, 1.25);
    t += glass(470, 880, 1.1);
    t += cup(630, 916, 0.95, { deco: 'cuore' }) + steam(630, 786, 0.85);
    t += E(850, 826, 38, 50) + P(A.tf('M-44 -70C-44 -30 -22 -20 -13 -16L-13 -8L-38 0L38 0L13 -8L13 -16C22 -20 44 -30 44 -70Z', 850, 916, 1.1));
    return page(t);
  } });

  D.push({ id: 'cozy-letto', title: 'Letto con trapunta', level: 2, ref: 'Salmo 3,6', text: 'Mi corico e mi addormento sereno: il Signore mi sostiene.', make() {
    let t = wallCross(500, 36, 150) + frame(160, 150, 170, 200, 'cuore') + frame(840, 150, 170, 200, 'colomba');
    t += floor(900) + E(500, 962, 400, 36);
    t += R(140, 860, 54, 94, 6) + R(806, 860, 54, 94, 6);
    t += P('M150 580L150 320C150 190 850 190 850 320L850 580Z') + O('M198 580L198 334C198 244 802 244 802 334L802 580');
    t += cushion(340, 456, 290, 160, '') + cushion(660, 456, 290, 160, '');
    t += catSit(500, 540, 0.72);
    t += P('M130 520L870 520L870 584L130 584Z');
    t += P('M130 584L870 584L900 884L100 884Z');
    for (let i = 1; i < 5; i++) t += O(`M${130 + i * 148} 584L${100 + i * 160} 884`);
    t += hline(684, 120, 880) + hline(784, 110, 890);
    for (const [c, r] of [[0, 0], [2, 0], [4, 0], [1, 1], [3, 1], [0, 2], [2, 2], [4, 2]]) t += heart(118 + (c + 0.5) * 153 + (c - 2) * r * 2, 636 + r * 100, 0.4);
    return page(t);
  } });

  D.push({ id: 'cozy-scrivania', title: 'Scrivania con quaderno e matite', level: 2, make() {
    let t = R(60, 60, 480, 340, 8) + R(90, 90, 420, 280, 0);
    t += G(184, 196, -6, R(-62, -62, 124, 124, 4) + heart(0, 8, 0.5) + dot(0, -46, 7));
    t += G(336, 220, 5, R(-58, -84, 116, 168, 4) + A.cross(0, -40, 64, 100, 64, 24) + dot(0, -68, 7));
    t += G(446, 180, -4, R(-46, -50, 92, 100, 4) + dot(0, -36, 7)) + G(446, 310, 6, R(-46, -40, 92, 80, 4) + dot(0, -26, 7));
    t += shelf(600, 300, 350) + books(628, 300, [[44, 150, 1], [56, 170, 2], [40, 140, 0], [50, 160, 3]]) + plant(884, 300, 0.7, 'grassa', 'fasce');
    t += table(600, 350);
    t += pencil(122, 660, -16, 130) + pencil(150, 650, 2, 150) + pencil(182, 660, 18, 120) + mug(150, 724, 0.9, { flat: true, deco: 'fasce' });
    t += lamp(850, 726, 0.88);
    t += bookFlat(124, 906, 196, 52) + bookFlat(128, 854, 170, 48, { flip: true });
    t += openBook(470, 912, 1.42, { ribbon: true });
    t += G(760, 900, 78, R(-12, -160, 24, 160, 0) + P('M-12 -160L0 -198L12 -160Z'));
    return page(t);
  } });

  D.push({ id: 'cozy-angolo-lettura', title: 'Angolo di lettura', level: 2, make() {
    let t = win(190, 110, 500, 470, { scene: viewHills, sill: false });
    t += floor(900) + E(440, 954, 390, 36);
    t += band('M90 884L90 300', 16) + E(90, 898, 62, 18) + P('M30 300L150 300L124 166L56 166Z');
    t += R(160, 700, 560, 200, 6) + R(190, 730, 240, 150, 8) + R(450, 730, 240, 150, 8) + C(396, 805, 16) + C(484, 805, 16);
    t += R(150, 640, 580, 64, 22);
    t += cushion(262, 566, 150, 150, 'righe', -10) + cushion(622, 570, 150, 150, 'cuore', 8);
    t += openBook(440, 644, 0.7);
    t += R(770, 90, 200, 810, 6);
    const rows = [[[44, 130, 1], [50, 146, 2], [46, 120, 0]], [[52, 140, 3], [40, 150, 0], [48, 128, 1]], [[46, 146, 2], [54, 130, 1], [40, 140, 4]], [[50, 136, 0], [44, 150, 3], [46, 124, 2]]];
    rows.forEach((r, i) => { const y = 120 + i * 190; t += R(796, y, 148, 160, 0) + books(800, y + 160, r); });
    return page(t);
  } });

  D.push({ id: 'cozy-carrello-piante', title: 'Carrello delle piante', level: 2, make() {
    let t = floor(930);
    t += band('M180 262L180 884', 16) + band('M820 262L820 884', 16) + C(180, 250, 22) + C(820, 250, 22);
    t += C(230, 916, 36) + C(770, 916, 36) + dot(230, 916, 8) + dot(770, 916, 8);
    t += plant(300, 332, 0.55, 'ficus', 'fasce') + plant(510, 332, 1, 'grassa', 'tondo') + plant(712, 332, 0.68, 'tulipani', 'terra');
    t += R(150, 330, 700, 44, 12);
    t += plant(292, 602, 0.85, 'grassa', 'terra') + plant(500, 602, 0.6, 'cactus', 'fasce') + plant(704, 602, 0.52, 'lance', 'tondo');
    t += R(150, 600, 700, 44, 12);
    t += wcan(310, 852, 0.6) + pot(520, 814, 0.8, 'terra') + pot(520, 852, 0.8, 'fasce') + plant(712, 852, 0.75, 'grassa', 'fasce');
    t += R(150, 850, 700, 44, 12);
    return page(t);
  } });

  /* pentola con il coperchio: larga 220·s */
  function cookPot(x, y, s, o) {
    o = o || {};
    const k = K(x, y, s);
    let t = k.circle(-116, -100, 24) + k.circle(116, -100, 24);
    t += k.path('M-104 -136L104 -136L104 -26Q104 0 78 0L-78 0Q-104 0 -104 -26Z');
    if (o.deco) t += heart(k.X(0), k.Y(-66), 0.42 * s);
    t += k.path('M-112 -136Q0 -200 112 -136Z') + k.circle(0, -182, 18);
    return t;
  }

  D.push({ id: 'cozy-cucina', title: 'Cucina con pentole', level: 2, make() {
    let t = band('M150 110L850 110', 14) + C(150, 110, 18) + C(850, 110, 18);
    /* mestolo, paletta, padella, presina */
    t += vline(230, 120, 206) + E(230, 238, 40, 34) + vline(350, 120, 180) + R(318, 180, 64, 96, 14);
    t += band('M500 120L500 190', 18) + C(500, 256, 76) + C(500, 256, 48);
    t += vline(660, 120, 160) + P('M616 160L704 160L704 216C730 212 740 248 718 262C710 266 704 262 704 262L704 290C704 340 616 340 616 290Z') + hline(196, 616, 704) + heart(658, 260, 0.32);
    t += vline(790, 120, 196) + E(790, 240, 30, 46);
    t += floor(940);
    /* mobili ai lati e forno */
    t += R(-10, 560, 200, 380, 0) + R(20, 630, 140, 280, 8) + C(132, 770, 16) + R(810, 560, 200, 380, 0) + R(840, 630, 140, 280, 8) + C(868, 770, 16);
    t += R(190, 560, 620, 380, 0) + hline(634, 190, 810);
    for (const x of [270, 370, 630, 730]) t += C(x, 597, 20);
    t += R(250, 676, 500, 210, 18) + R(292, 722, 416, 126, 12) + O('M300 698L700 698', 'stroke-width="10"');
    t += R(-10, 524, 1020, 40, 0);
    t += cookPot(350, 524, 1.02, { deco: true });
    t += band('M640 446L830 426', 20) + P('M546 410L734 410L734 500Q734 524 710 524L570 524Q546 524 546 500Z') + E(640, 410, 94, 20);
    t += plant(96, 524, 0.8, 'grassa', 'fasce') + jar(920, 524, 0.72, { label: 'cuore' });
    return page(t);
  } });

  D.push({ id: 'cozy-veranda', title: 'Veranda con dondolo', level: 2, make() {
    let t = win(330, 170, 340, 250, { cols: 3, rows: 1, sill: false });
    t += floor(790);
    for (const y of [850, 920]) t += hline(y);
    t += R(-10, -10, 1020, 80, 0);
    t += R(30, 70, 56, 720, 0) + R(914, 70, 56, 720, 0);
    /* cestini di fiori appesi */
    for (const x of [192, 808]) t += vline(x, 70, 190) + tulip(x - 46, 232, 0.95, -26) + tulip(x + 46, 232, 0.95, 26) + tulip(x, 214, 1.05, 0) + P(`M${x - 78} 232L${x + 78} 232C${x + 78} 300 ${x - 78} 300 ${x - 78} 232Z`);
    /* dondolo */
    t += vline(296, 70, 470) + vline(704, 70, 470);
    t += R(270, 400, 460, 210, 24);
    for (let i = 1; i < 5; i++) t += vline(270 + i * 92, 400, 610);
    t += cushion(350, 536, 140, 136, 'cuore', -8) + cushion(650, 536, 140, 136, 'righe', 8);
    t += catSleep(500, 606, 0.82);
    t += R(250, 600, 500, 56, 16) + R(226, 510, 48, 120, 14) + R(726, 510, 48, 120, 14);
    t += plant(160, 900, 1, 'fiori', 'tondo') + plant(840, 900, 1.05, 'lance', 'terra');
    return page(t);
  } });

  D.push({ id: 'cozy-bicicletta', title: 'Bicicletta con cestino di fiori', level: 2, make() {
    let t = C(880, 120, 66) + sunRays(880, 120, 84, 110, 12) + A.cloud(60, 200, 260) + A.cloud(420, 150, 230);
    t += P('M-10 560Q250 470 520 540T1010 500L1010 1010L-10 1010Z');
    t += tree(120, 660, 1.4);
    t += P('M-10 860Q500 830 1010 860L1010 1010L-10 1010Z');
    const wheel = (x, y) => {
      let w = C(x, y, 156) + C(x, y, 126);
      for (let a = 0; a < 180; a += 30) { const p = A.pol(x, y, 126, a), q = A.pol(x, y, 126, a + 180); w += thin(O(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`), 4.2); }
      return w + C(x, y, 24);
    };
    t += wheel(270, 720) + wheel(730, 720);
    /* telaio */
    t += band('M270 720L420 470', 16) + band('M420 470L680 470', 16) + band('M450 720L680 470', 16) + band('M270 720L450 720', 16) + band('M420 470L450 720', 16) + band('M730 720L670 420', 16);
    t += band('M420 470L408 400', 16) + P('M340 372C340 356 360 350 380 354L470 366C490 370 490 396 470 398L372 404C350 404 340 392 340 372Z');
    t += band('M670 420L664 380C660 350 700 340 720 350', 16);
    t += C(450, 720, 44) + band('M450 720L500 780', 14) + R(486, 772, 60, 26, 8);
    /* cestino con i fiori */
    t += O('M800 430C790 380 770 340 750 300M830 430C840 370 860 330 880 290M815 430L815 300');
    t += leaf(790, 430, 110, 24, -40, -10, false) + leaf(840, 430, 110, 24, 40, 10, false);
    t += bloom(746, 286, 50, 6) + bloom(884, 276, 50, 6, 20) + tulip(815, 300, 1.4, 0);
    t += P('M730 420L900 420L880 540L750 540Z') + hline(456, 733, 897) + thin(O('M770 480Q780 490 790 480M810 480Q820 490 830 480M850 480Q860 490 870 480M790 510Q800 520 810 510M830 510Q840 520 850 510'), 4.4);
    t += butterfly(560, 300, 1.1, -14) + tulipStem(70, 970, 150, 1.1, -6) + tulipStem(930, 980, 130, 1.1, 6);
    return page(t);
  } });

  D.push({ id: 'cozy-bagno', title: 'Bagno con vasca e bolle', level: 2, make() {
    let t = win(90, 70, 260, 300, { scene: viewHills });
    t += shelf(560, 250, 380) + C(630, 204, 44) + C(720, 204, 44) + thin(O('M630 204C618 196 624 180 640 184C656 190 656 214 636 222M720 204C708 196 714 180 730 184C746 190 746 214 726 222'), 4.4) + plant(860, 250, 0.8, 'grassa', 'tondo');
    t += hline(470);
    t += floor(880);
    for (const [x, y, r] of [[420, 150, 30], [500, 250, 22], [440, 340, 36], [60, 430, 24], [950, 400, 30], [520, 420, 26]]) t += C(x, y, r) + thin(O(`M${x - r * 0.5} ${y - r * 0.1}A${r * 0.5} ${r * 0.5} 0 0 1 ${x - r * 0.1} ${y - r * 0.5}`), 4);
    /* rubinetto */
    t += band('M840 640L840 520C840 470 770 470 770 520', 22) + C(884, 560, 26);
    /* piedini, vasca, schiuma */
    t += P('M200 790C180 840 190 880 230 890L270 890C270 850 260 820 250 790Z') + P('M800 790C820 840 810 880 770 890L730 890C730 850 740 820 750 790Z');
    t += P('M110 580C110 770 200 830 300 830L700 830C800 830 890 770 890 580Z');
    for (const [x, y, r] of [[190, 560, 50], [280, 540, 56], [380, 556, 48], [470, 536, 58], [570, 552, 50], [660, 540, 54], [750, 558, 46], [230, 500, 34], [420, 478, 38], [610, 486, 36]]) t += C(x, y, r);
    /* paperella */
    t += P('M300 500C300 470 330 462 350 476C356 446 400 440 410 470L436 476L412 488C420 520 396 548 356 548C320 548 300 530 300 500Z') + dot(388, 466, 5) + P('M322 512C340 500 370 508 372 526C352 538 330 532 322 512Z');
    t += R(86, 572, 828, 46, 23);
    t += R(60, 900, 420, 60, 12) + vline(165, 900, 960) + vline(270, 900, 960) + vline(375, 900, 960);
    t += slipper(640, 990, 0.62, -8) + slipper(760, 990, 0.62, 8);
    return page(t);
  } });

  D.push({ id: 'cozy-macchina-cucire', title: 'Macchina da cucire', level: 2, make() {
    let t = C(190, 200, 120) + C(190, 200, 92) + heart(190, 200, 0.8) + R(160, 60, 60, 34, 8);
    t += shelf(560, 184, 380) + jar(650, 184, 0.8, { label: '' }) + C(626, 134, 13) + C(666, 116, 13) + C(644, 80, 13) + C(676, 146, 13);
    t += R(740, 146, 170, 38, 8) + R(750, 108, 150, 38, 8) + R(760, 70, 130, 38, 8);
    t += table(700, 210);
    /* stoffa che scende dal tavolo */
    t += P('M60 664L330 664L330 700L250 700C240 800 250 900 230 990L40 990C60 900 50 800 60 664Z') + heart(150, 780, 0.4) + heart(120, 900, 0.4) + heart(196, 880, 0.36);
    /* macchina */
    t += R(470, 196, 56, 76, 6) + hline(220, 470, 526) + hline(250, 470, 526) + vline(498, 150, 196) + dot(498, 146, 8);
    t += C(836, 430, 74) + C(836, 430, 40);
    t += P('M230 590L230 400C230 320 290 270 370 270L720 270C790 270 830 310 830 380L830 664L650 664L650 440L340 440L340 590Z');
    t += bloom(500, 356, 46, 6) + C(700, 350, 24) + vline(286, 590, 650) + R(246, 644, 80, 24, 6);
    t += thin(O('M498 196C420 220 300 250 286 590'), 3.4);
    t += R(170, 664, 720, 70, 16);
    /* rocchetti, puntaspilli, bottoni */
    for (const [x, y] of [[420, 880], [520, 880]]) t += R(x - 36, y - 90, 72, 90, 0) + R(x - 46, y - 102, 92, 24, 8) + R(x - 46, y - 12, 92, 24, 8) + hline(y - 60, x - 36, x + 36) + hline(y - 34, x - 36, x + 36);
    t += O('M690 770L670 700M730 764L740 696M760 780L790 716') + dot(668, 694, 9) + dot(741, 690, 9) + dot(793, 710, 9) + P('M640 880C620 800 660 760 720 760C790 760 820 810 800 880Z') + R(630, 868, 180, 28, 12);
    for (const [x, y] of [[890, 800], [940, 880], [860, 900]]) t += C(x, y, 30) + dot(x - 9, y, 4.5) + dot(x + 9, y, 4.5);
    return page(t);
  } });

  D.push({ id: 'cozy-pianoforte', title: 'Pianoforte e spartito', level: 2, ref: 'Salmo 96,1', text: 'Cantate al Signore un canto nuovo: la musica riempie la casa di gioia.', make() {
    let t = note(90, 170, 1.1) + note(900, 150, 1.2) + frame(560, 106, 150, 164, 'cuore');
    t += floor(930);
    t += R(170, 880, 60, 60, 6) + R(770, 880, 60, 60, 6);
    t += R(130, 250, 740, 640, 6);
    t += R(170, 290, 660, 250, 8) + R(170, 690, 660, 170, 8) + R(440, 800, 44, 60, 10) + R(516, 800, 44, 60, 10);
    /* spartito */
    t += R(330, 320, 340, 210, 6) + vline(500, 320, 530);
    let l = '';
    for (const x of [350, 520]) for (const y of [360, 384, 408, 450, 474, 498]) l += O(`M${x} ${y}L${x + 130} ${y}`);
    t += thin(l, 3.4) + dot(376, 384, 8) + dot(420, 366, 8) + dot(456, 398, 8) + dot(546, 474, 8) + dot(590, 456, 8) + dot(630, 486, 8) + dot(390, 480, 8) + dot(560, 380, 8) + dot(610, 366, 8);
    /* tastiera */
    t += R(130, 560, 740, 120, 0);
    for (let i = 1; i < 14; i++) t += vline(n(130 + (i * 740) / 14), 560, 680);
    for (const i of [1, 2, 4, 5, 6, 8, 9, 11, 12, 13]) t += A.rect(130 + (i * 740) / 14 - 15, 560, 30, 72, 0, 'fill="#111"');
    t += R(110, 216, 780, 40, 8);
    /* sopra il pianoforte */
    t += candle(210, 216, 0.6, { plain: true, h: 120 }) + plant(760, 216, 0.72, 'grassa', 'tondo');
    t += P('M310 216L344 96L376 96L410 216Z') + vline(360, 120, 196) + dot(360, 150, 9);
    return page(t);
  } });

  D.push({ id: 'cozy-casa-albero', title: 'Casa sull’albero', level: 2, make() {
    let t = C(120, 120, 66) + sunRays(120, 120, 84, 110, 12) + A.cloud(700, 150, 250);
    t += P('M-10 820Q500 780 1010 820L1010 1010L-10 1010Z');
    /* chioma, tronco */
    t += P(A.scallop(500, 330, 440, 290, 11, 0.6));
    t += P('M420 1010C440 900 450 800 440 640L560 640C550 800 560 900 590 1010Z');
    t += band('M450 660L290 560', 30) + band('M550 660L720 560', 30);
    /* altalena */
    t += vline(800, 500, 740) + vline(880, 500, 740) + R(780, 740, 120, 30, 8);
    /* casetta */
    t += R(240, 600, 520, 44, 6);
    t += R(300, 380, 400, 222, 0);
    for (let i = 1; i < 5; i++) t += vline(300 + i * 80, 380, 600);
    t += P('M452 600L452 470A48 48 0 0 1 548 470L548 600Z') + heart(500, 500, 0.36) + C(350, 470, 36) + C(650, 470, 36) + hline(470, 314, 386) + hline(470, 614, 686);
    t += P('M260 392L500 230L740 392Z') + hline(338, 340, 660);
    t += vline(500, 150, 230) + P('M500 150L580 172L500 196Z');
    /* scala di corda */
    t += vline(250, 644, 960) + vline(340, 644, 960);
    for (const y of [700, 770, 840, 910]) t += hline(y, 250, 340);
    t += lights(260, 400, 740, 400, 7, 16);
    t += bird(660, 228, 0.7) + tulipStem(100, 960, 150, 1.1, -6) + tulipStem(920, 970, 140, 1.1, 6) + butterfly(160, 520, 1.1, 10);
    return page(t);
  } });

  D.push({ id: 'cozy-tenda', title: 'Tenda in giardino con lucine', level: 2, make() {
    let t = moon(130, 130, 0.8) + star(330, 90, 34, 0) + star(900, 120, 34, 0.3) + star(700, 60, 30, 0);
    let h = 'M-10 620L-10 520';
    for (let x = -10; x < 1010; x += 204) h += `A110 110 0 0 1 ${x + 204} 520`;
    t += P(h + 'L1010 620Z');
    t += P('M-10 600Q500 560 1010 600L1010 1010L-10 1010Z');
    t += R(40, 240, 30, 380, 0) + R(930, 240, 30, 380, 0) + lights(56, 250, 500, 204, 5, 34, 0.78) + lights(944, 250, 500, 204, 5, 34, 0.78);
    /* tenda */
    t += O('M478 150L500 204L522 150');
    t += P('M500 200L160 840L840 840Z');
    t += hline(700, 236, 764) + hline(770, 198, 802);
    t += P('M500 360L370 840L630 840Z');
    t += P('M464 494C440 610 380 740 286 840L370 840Z') + P('M536 494C560 610 620 740 714 840L630 840Z');
    t += cushion(446, 786, 120, 100, 'cuore', -6) + openBook(556, 838, 0.5, { cross: true });
    /* coperta, biscotti, tazza, lanterna */
    t += P('M110 880L610 880L670 990L50 990Z') + O('M276 880L256 990M442 880L462 990');
    t += E(200, 948, 100, 22) + cookie(170, 936, 34) + cookie(234, 940, 34) + mug(380, 962, 0.7, { deco: 'cuore', flat: true });
    t += band('M810 800C810 756 890 756 890 800', 13) + R(796, 800, 108, 28, 8) + R(806, 828, 88, 110, 8) + R(790, 938, 120, 28, 8) + P('M850 920C868 898 870 880 850 850C830 880 832 898 850 920Z');
    return page(t);
  } });

  D.push({ id: 'cozy-caravan', title: 'Caravan', level: 2, make() {
    let t = C(880, 120, 64) + sunRays(880, 120, 82, 108, 12) + A.cloud(120, 190, 260) + A.cloud(480, 130, 220);
    t += P('M-10 600Q250 520 520 580T1010 560L1010 1010L-10 1010Z') + tree(80, 690, 1.3);
    t += P('M-10 800Q500 770 1010 800L1010 1010L-10 1010Z');
    t += bunting(250, 7, 30);
    /* gancio e ruotino */
    t += band('M210 700L90 700', 18) + vline(110, 700, 790) + C(110, 800, 22);
    /* corpo */
    const body = 'M190 740L190 480C190 360 280 320 380 320L700 320C820 320 870 390 870 500L870 740Z';
    t += P(body) + A.clip(body, hline(560) + hline(620)) + O(body);
    t += C(380, 760, 78) + C(380, 760, 34);
    /* finestre con le tendine */
    for (const [x, w] of [[250, 190], [690, 130]]) t += R(x, 380, w, 140, 20) + P(`M${x} 400Q${x} 380 ${x + 20} 380L${x + w * 0.5} 380C${x + w * 0.44} 440 ${x + w * 0.2} 470 ${x} 480Z`) + P(`M${x + w} 400Q${x + w} 380 ${x + w - 20} 380L${x + w * 0.5} 380C${x + w * 0.56} 440 ${x + w * 0.8} 470 ${x + w} 480Z`);
    /* porta */
    t += R(500, 370, 140, 370, 16) + C(570, 450, 38) + heart(570, 600, 0.5) + dot(520, 570, 8);
    t += R(486, 740, 168, 34, 6);
    /* tavolino, sedia, vasi */
    t += sideTable(740, 860, 64, 964) + mug(736, 852, 0.6, { flat: true, deco: 'cuore' });
    t += plant(916, 966, 0.8, 'lance', 'tondo');
    t += plant(250, 980, 0.8, 'grassa', 'fasce') + butterfly(660, 240, 1, 12);
    return page(t);
  } });

  D.push({ id: 'cozy-tavola-grazie', title: 'Tavola apparecchiata con candela e pane', level: 2, ref: 'Salmo 136,25', text: 'Prima di mangiare diciamo grazie: il Signore dà il cibo a ogni vivente.', make() {
    let t = wallCross(500, 40, 190);
    for (const x of [60, 730]) { t += R(x, 300, 210, 280, 26) + R(x + 34, 340, 142, 90, 12) + R(x + 34, 460, 142, 90, 12); }
    t += floor(560) + hline(900);
    let h = 'M1010 900L1010 950';
    for (let x = 1010; x > -10; x -= 102) h += `Q${x - 51} 1000 ${x - 102} 950`;
    t += P(h + 'L-10 900Z');
    t += candle(500, 640, 1.15, { glow: true });
    /* brocca, uva */
    const k = K(190, 720, 1);
    t += k.band('M56 -150C120 -150 120 -50 52 -50', 18) + k.path('M-60 0C-90 -60 -70 -130 -40 -160L-50 -206L20 -206L50 -224L44 -160C74 -130 90 -60 60 0Z') + k.open('M-74 -70Q0 -50 74 -70');
    for (const [x, y] of [[760, 600], [810, 590], [860, 606], [784, 640], [836, 636], [810, 680]]) t += C(x, y, 28);
    t += O('M810 566Q814 540 830 530') + leaf(812, 560, 70, 26, 70, 0, false) + P('M700 660C700 730 760 760 810 760C860 760 920 730 920 660Z') + E(810, 764, 70, 14);
    t += R(290, 760, 420, 34, 14) + loaf(500, 762, 1.05);
    /* piatti, bicchieri, posate */
    for (const x of [210, 790]) t += E(x, 880, 150, 40) + E(x, 880, 100, 24);
    t += glass(380, 880, 0.95) + glass(620, 880, 0.95);
    t += O('M34 830L34 930') + E(34, 812, 17, 26) + O('M966 830L966 930') + E(966, 812, 17, 26);
    return page(t);
  } });

  /* ---------- Pezzi per le botteghe ---------- */
  /* secchio con i fiori: kind 't' = tulipani, 'b' = fiori tondi; largo 140·s */
  function bucket(x, y, s, kind) {
    const k = K(x, y, s);
    let t = leaf(k.X(-36), k.Y(-136), 124 * s, 26 * s, -50, -12 * s, false) + leaf(k.X(36), k.Y(-136), 124 * s, 26 * s, 50, 12 * s, false);
    if (kind === 't') {
      t += k.open('M-20 -130C-30 -200 -50 -240 -62 -284M20 -130C30 -200 50 -250 66 -294M0 -130L0 -334');
      t += tulip(k.X(-62), k.Y(-284), 1.3 * s, -14) + tulip(k.X(66), k.Y(-294), 1.3 * s, 14) + tulip(k.X(0), k.Y(-334), 1.4 * s, 0);
    } else {
      t += k.open('M-16 -130C-30 -190 -50 -220 -66 -250M16 -130C30 -200 44 -240 58 -290');
      t += bloom(k.X(-72), k.Y(-266), 56 * s, 6) + bloom(k.X(62), k.Y(-310), 58 * s, 6, 30);
    }
    return t + k.path('M-62 -132L62 -132L48 0L-48 0Z') + k.open('M-56 -70L56 -70') + k.rect(-70, -154, 140, 30, 8);
  }
  /* brezel: una sola sagoma con tre buchi */
  const pretzel = (x, y, s) => P(A.tf('M0 50C-70 50 -112 0 -92 -46C-72 -86 -20 -72 0 -42C20 -72 72 -86 92 -46C112 0 70 50 0 50Z' +
    'M-52 -38C-70 -30 -68 -2 -44 6C-28 0 -28 -26 -52 -38ZM52 -38C70 -30 68 -2 44 6C28 0 28 -26 52 -38ZM0 -8C-22 6 -22 28 0 32C22 28 22 6 0 -8Z', x, y, s), 'fill-rule="evenodd"');
  /* panino con la croce */
  const bun = (x, y, s) => { const k = K(x, y, s); return k.path('M-64 0C-78 -54 -34 -82 0 -82C34 -82 78 -54 64 0Z') + thin(k.open('M0 -72L0 -10M-54 -38Q0 -50 54 -38'), 5); };
  const cupcake = (x, y, s) => { const k = K(x, y, s); return k.path('M-42 0L-54 -58L54 -58L42 0Z') + thin(k.open('M-22 -8L-27 -50M0 -8L0 -50M22 -8L27 -50'), 4.2) + k.path('M-60 -58C-78 -90 -44 -112 -26 -102C-22 -138 32 -138 32 -104C60 -112 78 -86 60 -58Z') + k.circle(2, -140, 16); };

  D.push({ id: 'cozy-serra', title: 'Serra', level: 3, make() {
    let t = O('M-10 305L500 40L1010 305');
    for (let i = 1; i < 8; i++) { const x = i * 125; t += vline(x, n(44 + Math.abs(x - 500) * 0.52), 640); }
    t += hline(305) + hline(472);
    for (const x of [250, 750]) t += vline(x, 176, 236) + bloom(x - 54, 262, 40, 6) + bloom(x + 54, 262, 40, 6, 30) + bloom(x, 238, 42, 6, 15) + P(`M${x - 84} 272L${x + 84} 272C${x + 84} 346 ${x - 84} 346 ${x - 84} 272Z`);
    t += floor(930) + planks(930, 8, 1.3);
    t += R(60, 680, 40, 250, 0) + R(900, 680, 40, 250, 0);
    t += pot(160, 822, 0.85, 'terra') + pot(272, 822, 0.7, 'fasce') + wcan(430, 822, 0.62);
    for (const x of [610, 700]) t += leaf(x - 8, 764, 92, 26, -34, 0, false) + leaf(x + 8, 764, 92, 26, 34, 0, false);
    t += R(556, 752, 200, 70, 6) + P('M806 822L796 716Q846 694 896 716L886 822Z') + heart(846, 772, 0.38);
    t += R(40, 820, 920, 34, 6);
    t += plant(92, 642, 0.62, 'tulipani', 'terra') + plant(262, 642, 0.7, 'grassa', 'tondo') + plant(440, 642, 0.6, 'ficus', 'fasce') + plant(612, 642, 0.8, 'cactus', 'terra') + plant(774, 642, 0.68, 'fiori', 'tondo') + plant(916, 642, 0.6, 'lance', 'fasce');
    t += R(20, 640, 960, 42, 6);
    return page(t);
  } });

  D.push({ id: 'cozy-bancarella-fiori', title: 'Bancarella di fiori', level: 3, make() {
    let t = R(70, 250, 40, 700, 0) + R(890, 250, 40, 700, 0);
    t += vline(430, 250, 340) + vline(570, 250, 340) + R(376, 340, 248, 110, 12) + heart(428, 395, 0.38) + bloom(500, 395, 42, 6) + heart(572, 395, 0.38);
    t += bucket(176, 600, 0.6, 't') + bucket(318, 600, 0.6, 'b') + bucket(682, 600, 0.6, 'b') + bucket(824, 600, 0.6, 't') + plant(500, 600, 0.72, 'grassa', 'tondo');
    t += R(40, 600, 920, 46, 8) + R(60, 646, 880, 304, 0);
    for (const x of [90, 380, 670]) t += R(x, 680, 240, 236, 10);
    t += floor(950);
    t += bucket(150, 984, 0.85, 'b') + bucket(384, 990, 0.85, 't') + bucket(616, 990, 0.85, 'b') + bucket(850, 984, 0.85, 't');
    t += R(40, 70, 920, 46, 10);
    for (let i = 0; i < 8; i++) { const a = 50 + i * 112.5, b = 20 + i * 120; t += P(`M${a} 116L${a + 112.5} 116L${b + 120} 250Q${b + 60} 308 ${b} 250Z`); }
    return page(t);
  } });

  D.push({ id: 'cozy-panetteria', title: 'Panetteria', level: 3, ref: 'Giovanni 6,35', text: 'Gesù disse: «Io sono il pane della vita».', make() {
    let v = 'M1010 -10L1010 30';
    for (let x = 1010; x > -10; x -= 102) v += `Q${x - 51} 86 ${x - 102} 30`;
    let t = P(v + 'L-10 -10Z');
    for (let x = 92; x < 1000; x += 102) t += vline(x, -10, 30);
    /* prima mensola: pagnotte, panino, baguette nel cesto */
    t += loaf(160, 222, 0.6) + loaf(376, 222, 0.6) + bun(560, 222, 1) + bun(690, 222, 0.8);
    t += band('M790 164L774 112', 30) + band('M832 164L834 104', 30) + band('M872 164L892 114', 30) + basket(832, 222, 0.62);
    /* seconda: brezel, cornetti, panino */
    t += pretzel(140, 336, 0.86) + pretzel(330, 336, 0.86) + croissant(510, 360, 0.72) + croissant(700, 360, 0.72) + bun(868, 382, 0.9);
    /* terza: dolcetti, barattolo di biscotti, crostata */
    t += cupcake(120, 542, 0.78) + cupcake(240, 542, 0.78) + cupcake(360, 542, 0.78);
    t += jar(510, 542, 0.68, { label: '' }) + C(494, 504, 15) + C(526, 500, 15) + C(510, 472, 15) + cupcake(620, 542, 0.78);
    t += P('M690 542L708 500L890 500L908 542Z') + P('M708 500Q800 432 890 500Z') + thin(O('M760 494L790 468M800 496L830 470M840 494L856 478'), 4.4);
    for (const y of [222, 382, 542]) t += R(40, y, 920, 30, 6);
    /* bancone */
    t += P('M-10 806L1010 806L1010 1010L-10 1010Z');
    for (const x of [30, 275, 520, 765]) t += R(x, 836, 215, 140, 10) + bloom(x + 107, 906, 50, 6);
    t += R(-10, 760, 1020, 48, 0);
    /* torta sotto la campana, biscotti, sacchetto con le baguette */
    t += P('M160 750L160 690L340 690L340 750Z') + hline(720, 160, 340) + P('M152 690C152 656 348 656 348 690Z') + C(206, 656, 16) + C(250, 650, 16) + C(294, 656, 16);
    t += O('M110 750C110 590 390 590 390 750') + C(250, 616, 17) + R(90, 746, 320, 24, 10);
    t += cookie(520, 722, 36) + cookie(600, 718, 36) + cookie(680, 722, 36) + R(468, 744, 264, 26, 10);
    t += band('M806 640L784 590', 34) + band('M866 640L890 594', 34) + P('M770 762L758 632L800 648L838 632L876 648L914 632L902 762Z') + heart(836, 706, 0.4);
    return page(t);
  } });

  D.push({ id: 'cozy-caffetteria', title: 'Caffetteria', level: 3, make() {
    let t = '';
    for (const x of [130, 500, 870]) t += vline(x, -10, 86) + P(`M${x - 62} 164C${x - 62} 60 ${x + 62} 60 ${x + 62} 164Z`) + hline(132, x - 58, x + 58) + P(`M${x - 24} 164A24 24 0 0 0 ${x + 24} 164Z`);
    /* lavagne con i disegni */
    t += R(222, 50, 200, 210, 8) + R(246, 74, 152, 162, 0) + mug(316, 216, 0.6, { flat: true, deco: 'fasce' }) + steam(314, 126, 0.42);
    t += R(578, 50, 200, 210, 8) + R(602, 74, 152, 162, 0) + heart(678, 156, 0.82);
    /* mensola: tazze, pianta, sacchetti di caffè, barattolo */
    t += mug(90, 380, 0.56, { flat: true, deco: 'cuore' }) + mug(214, 380, 0.56, { flat: true, deco: 'fasce' }) + mug(338, 380, 0.56, { flat: true, deco: 'cuore' });
    t += plant(510, 380, 0.6, 'grassa', 'fasce');
    for (const x of [676, 780]) t += P(`M${x - 44} 380L${x - 44} 276L${x - 30} 254L${x + 30} 254L${x + 44} 276L${x + 44} 380Z`) + hline(288, x - 44, x + 44) + heart(x, 336, 0.3);
    t += jar(900, 380, 0.66, { label: '' });
    t += R(30, 380, 940, 30, 6);
    /* bancone e pannelli */
    t += P('M-10 646L1010 646L1010 1010L-10 1010Z');
    for (let i = 0; i < 4; i++) t += R(30 + i * 245, 684, 215, 236, 10);
    t += hline(950);
    /* sgabelli */
    for (const x of [137, 382, 627]) t += band(`M${x - 46} 790L${x - 66} 1000`, 14) + band(`M${x + 46} 790L${x + 66} 1000`, 14) + hline(900, x - 54, x + 54) + R(x - 78, 752, 156, 40, 20);
    t += plant(872, 990, 1, 'lance', 'tondo');
    t += R(-10, 600, 1020, 48, 0);
    /* macchina del caffè */
    t += R(50, 432, 270, 168, 16) + R(70, 410, 230, 26, 8) + C(104, 478, 18) + C(160, 478, 18) + C(250, 482, 28) + thin(O('M250 482L264 466'), 4.4);
    t += R(120, 516, 76, 26, 6) + P('M132 566L184 566L178 600L138 600Z') + O('M290 510L300 580');
    /* torta sotto la campana */
    t += P('M410 590L410 528L550 528L550 590Z') + P('M402 528C402 496 558 496 558 528Z') + C(446, 498, 15) + C(480, 492, 15) + C(514, 498, 15);
    t += O('M372 592C372 420 588 420 588 592') + C(480, 452, 16) + R(356, 586, 248, 22, 10);
    /* barattolo di biscotti, tazze impilate */
    t += jar(700, 600, 0.9, { label: '' }) + C(682, 552, 17) + C(720, 548, 17) + C(700, 512, 17);
    for (let i = 2; i >= 0; i--) t += P(A.tf('M-42 -46L42 -46L33 0L-33 0Z', 930, 600 - i * 36, 1));
    t += cookie(790, 550, 34) + cookie(866, 550, 34) + R(746, 580, 164, 24, 10);
    return page(t);
  } });

  D.push({ id: 'cozy-libreria', title: 'Libreria', level: 3, make() {
    const r = A.rng(50);
    const row = function (x0, x1, y) {
      const list = [];
      let x = x0;
      for (;;) { const w = r.int(40, 62); if (x + w > x1) break; let d = r.pick([1, 1, 2, 3, 3, 1, 4]); if (d === 2 && w < 54) d = 1; list.push([w, r.int(112, 160), d]); x += w; }
      return books(x0, y, list);
    };
    let t = floor(944);
    t += R(30, 40, 760, 904, 6);
    for (const y of [246, 462, 678, 894]) t += R(60, y - 180, 700, 180, 0);
    t += row(64, 420, 246) + plant(500, 246, 0.62, 'grassa', 'fasce') + row(580, 756, 246);
    t += row(64, 300, 462) + wallCross(370, 318, 142) + frame(486, 385, 130, 150, 'cuore') + row(576, 756, 462);
    t += row(64, 470, 678) + catSleep(618, 676, 0.84);
    t += bookFlat(170, 894, 190, 46) + bookFlat(166, 848, 170, 44, { flip: true }) + bookFlat(172, 804, 150, 42) + row(290, 756, 894);
    t += C(900, 180, 78) + C(900, 180, 54) + O('M900 180L900 142M900 180L926 194') + dot(900, 180, 7);
    t += plant(900, 944, 1.1, 'ficus', 'tondo');
    return page(t);
  } });

  ADC.addDrawings('cozy', D);
})();
