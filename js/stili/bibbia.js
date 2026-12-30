/* Arca dei Colori — stile Bibbia · seconda parte: altre venticinque scene, dall'Eden alla Pentecoste.
   Le figure sono quelle del kit (A.person); qui hanno piedi un po' più grandi e una barba che parte dal viso senza
   lasciare fessure, così ogni zona si colora bene. Ogni scena è costruita dal fondo verso il primo piano. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI;
  const SW = { sw: 5 };

  /* ---------- Figure ---------- */
  function fig(o) {
    const s = (o.h || 300) / 100, k = A.at(o.x, o.y, s, false), hx = o.tilt || 0, hy = -85;
    let t = '';
    if (o.halo) t += k.circle(hx, hy, o.veil || o.cloth ? 30.5 : 26.5);
    /* ali: partono da dietro la testa, così non restano fessure fra testa, ala e spalla */
    if (o.wings) for (const g of [-1, 1]) {
      t += k.path(`M${g * 4} -60L${g * 8} -82C${g * 20} -100 ${g * 40} -130 ${g * 74} -142C${g * 81} -118 ${g * 77} -98 ${g * 67} -82Q${g * 71} -70 ${g * 58} -66Q${g * 62} -54 ${g * 48} -52Q${g * 50} -40 ${g * 36} -40Q${g * 36} -30 ${g * 20} -32Q${g * 12} -30 ${g * 4} -60Z`);
      t += k.open(`M${g * 36} -94C${g * 43} -108 ${g * 52} -122 ${g * 64} -128`) + k.open(`M${g * 40} -66C${g * 47} -78 ${g * 54} -90 ${g * 62} -96`);
    }
    if (o.feet !== false) t += k.ellipse(-9.5, 0.5, 8.5, 5.2) + k.ellipse(9.5, 0.5, 8.5, 5.2);
    t += A.person(Object.assign({}, o, { feet: false, halo: false, wings: false, beard: 0, band: false, collar: o.collar === true, mouth: o.beard ? 'none' : o.mouth }));
    /* la fascia del telo: un nastro sulla fronte che segue l'orlo, senza strisce sottili né fessure ai lati */
    if (o.cloth && !o.veil && o.band !== false && s >= 2.8) t += k.path(`M${hx - 9} ${hy - 5.8}Q${hx - 6} ${hy - 7.4} ${hx} ${hy - 7.2}Q${hx + 6} ${hy - 7.4} ${hx + 9} ${hy - 5.8}L${hx + 9} ${hy - 9.7}Q${hx + 6} ${hy - 11.9} ${hx} ${hy - 11.7}Q${hx - 6} ${hy - 11.9} ${hx - 9} ${hy - 9.7}Z`);
    /* chiude le due fessure ai lati del collo, sotto il velo o i capelli lunghi */
    if (!o.beard || o.beard < 2) {
      const ix = o.veil || o.cloth ? 10.4 : o.hair === 'long' ? 7.2 : 0;
      const yh = (x) => n(hy + Math.sqrt(225 - x * x) - 0.2);
      if (ix) for (const g of [-1, 1]) t += k.path(`M${hx + g * (ix - 3.4)} -70.5L${hx + g * (ix - 3.4)} ${yh(ix - 3.4)}L${hx + g * (ix - 1.4)} ${yh(ix - 1.4)}L${hx + g * (ix + 0.5)} ${yh(ix + 0.5)}L${hx + g * (ix + 0.5)} -69.5Z`, 'fill="#111" stroke="none"');
    }
    if (o.beard) {
      const b = hy + 15 * (o.beard === 2 ? 2.4 : 1.55);
      t += k.path(`M${hx - 14.1} ${hy + 5.1}C${hx - 17} ${hy + 15} ${hx - 7.5} ${b} ${hx} ${b}C${hx + 7.5} ${b} ${hx + 17} ${hy + 15} ${hx + 14.1} ${hy + 5.1}C${hx + 9.5} ${hy + 5.5} ${hx + 6} ${hy + 9} ${hx} ${hy + 8.2}C${hx - 6} ${hy + 9} ${hx - 9.5} ${hy + 5.5} ${hx - 14.1} ${hy + 5.1}Z`);
      if (o.mouth !== 'none') t += A.thin(k.open(`M${hx - 2.8} ${hy + 11.8}Q${hx} ${hy + 14.2} ${hx + 2.8} ${hy + 11.8}`), Math.max(2.4, 1.15 * s));
    }
    return t;
  }
  /* figura lontana: poche zone, tutte abbastanza grandi */
  const far = (o) => fig(Object.assign({ arms: false, sash: false, collar: false, feet: false, mouth: 'none' }, o));
  /* figura sdraiata: ruota attorno ai piedi (-90 = testa a sinistra) */
  const lie = (o, deg) => `<g transform="rotate(${deg} ${o.x} ${o.y})">${fig(o)}</g>`;
  const hand = A.hand;
  const grip = (o, side) => { const h = hand(o, side); return A.circle(h[0], h[1], 4.6 * (o.h || 300) / 100); };

  /* ---------- Cielo e terra ---------- */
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
  const sun = (x, y, r) => burst(x, y, (r || 58) * 1.75, (r || 58) * 0.9, 8, PI / 8) + A.circle(x, y, r || 58);
  const star = (x, y, r) => A.star(x, y, r, r * 0.52, 5, 0);
  const stars = (list) => list.map((q) => star(q[0], q[1], q[2] || 30)).join('');
  const moon = (x, y, s) => A.path(A.tf('M47.1 -64.7A80 80 0 1 0 47.1 64.7A66 66 0 1 1 47.1 -64.7Z', x, y, s || 1, false));
  /* disco di luce con i raggi che partono dal bordo */
  const glow = (x, y, r, count, rot) => A.rays(x, y, count, rot || 0, 1600, r) + A.circle(x, y, r);
  const ground = (y, a, b) => A.path(`M-10 ${y}Q250 ${y - (a == null ? 50 : a)} 500 ${y - 10}T1010 ${y - (b == null ? 20 : b)}L1010 1010L-10 1010Z`);
  const flame = (x, y, s) => A.path(A.tf('M0 0C-34 -24 -24 -62 -2 -100C2 -76 34 -50 26 -22C22 -8 12 0 0 0Z', x, y, s || 1, false));
  const fire = (x, y, s) => flame(x, y, s) + flame(x, y - 17 * s, s * 0.5);
  const stone = (x, y, r) => A.ellipse(x, y, r, r * 0.66);
  const tuft = (x, y, s) => A.path(A.tf('M-30 0C-34 -16 -42 -30 -40 -40C-30 -40 -18 -28 -12 -14C-12 -32 -6 -50 0 -56C6 -50 12 -32 12 -14C18 -28 30 -40 40 -40C42 -30 34 -16 30 0Z', x, y, s || 1, false));
  const bush = (x, y, rx, ry, m) => A.path(A.scallop(x, y, rx, ry, m || 11));
  const leaf = (x, y, len, rot) => A.ellipse(x, y, len / 2, len / 4.2, rot);
  const staff = (x, y0, y1, w) => A.band(`M${n(x)} ${n(y1)}L${n(x)} ${n(y0)}`, w || 14);
  const loaf = (x, y, rx, ry) => A.ellipse(x, y, rx, ry) + A.thin(A.open(`M${n(x - rx * 0.45)} ${n(y - ry * 0.2)}Q${n(x - rx * 0.3)} ${n(y - ry * 0.6)} ${n(x - rx * 0.1)} ${n(y - ry * 0.25)}M${n(x + rx * 0.1)} ${n(y - ry * 0.25)}Q${n(x + rx * 0.25)} ${n(y - ry * 0.6)} ${n(x + rx * 0.45)} ${n(y - ry * 0.2)}`), 3.2);
  function bricks(x0, y0, x1, y1, rows, bw) {
    let d = '';
    const rh = (y1 - y0) / rows;
    for (let r = 1; r < rows; r++) d += `M${x0} ${n(y0 + r * rh)}L${x1} ${n(y0 + r * rh)}`;
    for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2 ? bw / 2 : bw); x < x1 - bw * 0.3; x += bw) d += `M${n(x)} ${n(y0 + r * rh)}L${n(x)} ${n(y0 + (r + 1) * rh)}`;
    return A.open(d);
  }
  /* merli: profilo superiore di un muro da x0 a x1 */
  function merli(x0, x1, y, mw, mh) {
    let d = `M${x0} ${y}`;
    for (let x = x0; x < x1 - 1; x += 2 * mw) d += `L${x} ${y - mh}L${Math.min(x1, x + mw)} ${y - mh}L${Math.min(x1, x + mw)} ${y}` + (x + 2 * mw < x1 ? `L${x + 2 * mw} ${y}` : `L${x1} ${y}`);
    return d;
  }
  const wall = (x0, x1, y, yb, mw, mh) => A.path(merli(x0, x1, y, mw, mh) + `L${x1} ${yb}L${x0} ${yb}Z`);
  function house(x, y, w, h, dome) {
    return A.rect(x, y - h, w, h) + (dome ? A.path(`M${x} ${y - h}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y - h}Z`) : '') +
      A.path(`M${n(x + w * 0.34)} ${y}L${n(x + w * 0.34)} ${n(y - h * 0.5)}A${n(w * 0.16)} ${n(w * 0.16)} 0 0 1 ${n(x + w * 0.66)} ${n(y - h * 0.5)}L${n(x + w * 0.66)} ${y}Z`);
  }
  function column(x, y0, y1, w, flutes) {
    const h = w / 2;
    return A.rect(x - h, y0 + 44, w, y1 - y0 - 88) + (flutes === false ? '' : A.open(`M${n(x - h / 3)} ${y0 + 46}L${n(x - h / 3)} ${y1 - 46}M${n(x + h / 3)} ${y0 + 46}L${n(x + h / 3)} ${y1 - 46}`)) +
      A.rect(x - h - 12, y0 + 22, w + 24, 24, 6) + A.rect(x - h - 24, y0, w + 48, 24, 6) +
      A.rect(x - h - 12, y1 - 46, w + 24, 24, 6) + A.rect(x - h - 24, y1 - 24, w + 48, 24, 6);
  }
  function palm(x, y, s, lean, fl, rings) {
    const k = A.at(x, y, s, false), L = lean || 0, Ln = fl || 150, hw = Ln * 0.2, m = rings || 5;
    const trunk = `M-17 0Q${n(-13 + L * 0.3)} -150 ${L - 9} -300L${L + 9} -300Q${n(13 + L * 0.3)} -150 17 0Z`;
    let seg = '', t = '';
    for (let i = 1; i <= m; i++) { const yy = (-i * 294) / (m + 1), f = i / (m + 1), cx = L * (0.6 * f + 0.4 * f * f); seg += k.open(`M${n(cx - 40)} ${n(yy)}Q${n(cx)} ${n(yy + 12)} ${n(cx + 40)} ${n(yy)}`); }
    for (const deg of [186, 354, 214, 326, 242, 298, 270]) {
      const a = (deg * PI) / 180, dx = Math.cos(a), dy = Math.sin(a), c = Math.abs(dx), b = Ln * 0.09;
      const tx = L + dx * Ln, ty = -300 + dy * Ln + Ln * 0.34 * c, mx = L + dx * Ln * 0.5, my = -300 + dy * Ln * 0.5 - Ln * 0.08 * c;
      t += k.path(`M${n(L - dy * b)} ${n(-300 + dx * b)}Q${n(mx - dy * hw * 1.4)} ${n(my + dx * hw * 1.4)} ${n(tx)} ${n(ty)}Q${n(mx + dy * hw * 1.4)} ${n(my - dx * hw * 1.4)} ${n(L + dy * b)} ${n(-300 - dx * b)}Z`);
    }
    t += k.path(trunk) + A.clip(k.d(trunk), seg) + k.open(trunk);
    const r = Math.max(12, 24 / s);
    return t + k.circle(L - r * 1.05, -296, r) + k.circle(L + r * 1.05, -296, r) + k.circle(L, -296 + r * 1.3, r);
  }
  function cypress(x, y, s) {
    const k = A.at(x, y, s, false);
    return k.path('M-10 0L-10 -44L10 -44L10 0Z') + k.path('M0 -34C-54 -70 -46 -210 0 -270C46 -210 54 -70 0 -34Z');
  }
  function olive(x, y, s) {
    const k = A.at(x, y, s, false);
    return k.path('M-24 0C-10 -40 -32 -72 -16 -116L18 -116C32 -72 10 -40 24 0Z') + A.thin(k.open('M-4 -14C2 -44 -12 -70 -2 -100'), 3.2) +
      k.path(A.scallop(0, -176, 118, 84, 11)) + k.ellipse(-52, -186, 26, 11, -25) + k.ellipse(40, -206, 26, 11, 20) + k.ellipse(10, -150, 26, 11, -10);
  }
  function tent(x, y, s, flip) {
    const k = A.at(x, y, s, flip), body = 'M-180 0L-150 -150Q-70 -200 0 -300Q70 -200 150 -150L180 0Z';
    return (s >= 0.8 ? k.band('M0 -296L0 -338', 8) + k.path('M4 -338L52 -324L4 -308Z') : '') + k.path(body) +
      A.clip(k.d(body), (s >= 0.8 ? k.open('M0 -300L-50 -150M0 -300L50 -150') : '') + k.path('M-190 -152Q-95 -118 0 -152Q95 -118 190 -152L190 -124Q95 -90 0 -124Q-95 -90 -190 -124Z')) + k.open(body) +
      k.path('M-46 0L-46 -76Q0 -122 46 -76L46 0Z') + (s >= 0.8 ? k.circle(0, -292, 24) : '');
  }
  function jar(x, y, s) {
    const k = A.at(x, y, s, false), body = 'M-40 0C-72 -30 -72 -88 -34 -112L34 -112C72 -88 72 -30 40 0Z';
    return k.path(body) + A.clip(k.d(body), k.open('M-80 -66Q0 -50 80 -66')) + k.open(body) + k.ellipse(0, -116, 40, 13);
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
  function harp(x, y, s) {
    const k = A.at(x, y, s, false);
    return k.open('M-26 -190L-26 -70M0 -190L0 -74M26 -190L26 -70') +
      k.band('M-50 -60C-74 -110 -72 -160 -54 -204', 16) + k.band('M50 -60C74 -110 72 -160 54 -204', 16) + k.band('M-60 -198L60 -198', 16) +
      k.path('M-68 -70Q0 -90 68 -70L56 0Q0 14 -56 0Z') + k.circle(0, -34, 17);
  }
  /* corno (shofar): bocchino in (x, y), campana in alto dalla parte di dir */
  function horn(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path('M0 -8C40 -6 86 -18 108 -50C116 -64 148 -62 152 -44C132 8 70 28 0 10Z') + k.ellipse(131, -52, 23, 9, 14);
  }

  function wheat(x, y, h, lean) {
    const tx = x + (lean || 0), ty = y - h, rot = Math.atan2(lean || 0, h) * 180 / PI;
    return A.open(`M${x} ${y}Q${n(x + (lean || 0) * 0.2)} ${n(y - h * 0.5)} ${n(tx)} ${n(ty + 34)}`) + A.ellipse(tx, ty, 16, 46, rot) + A.thin(A.open(`M${n(tx)} ${n(ty + 28)}L${n(tx)} ${n(ty - 28)}`), 3.2);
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
  function bird(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path('M-58 -34L-132 -58L-128 -12L-60 -4Z') + k.path('M-24 -44C-52 -104 -24 -156 34 -178C46 -124 34 -70 12 -30Z') +
      k.ellipse(0, -20, 74, 44) + k.path('M86 -58L132 -44L88 -30Z') + k.circle(62, -48, 31) + k.dot(72, -52, 4.6) +
      k.path('M-36 -22C-20 -52 30 -56 50 -30C30 -6 -14 -2 -36 -22Z');
  }
  /* colomba in volo: come quella del kit, ma con l'ala dietro spostata perché non lasci fessure */
  function dove(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path('M50 -40C54 -92 38 -136 2 -158Q-12 -142 6 -130Q-10 -116 10 -104Q-2 -88 18 -78C26 -64 32 -54 40 -40Z') + k.path('M88 -34L118 -24L88 -14Z') +
      k.path('M-100 10C-60 50 20 62 62 28C88 8 98 -12 94 -30C90 -52 66 -62 48 -52C34 -44 22 -34 6 -28C-30 -18 -70 -14 -100 -14C-120 -22 -150 -30 -168 -22Q-177 -10 -160 -2Q-179 6 -164 16Q-176 30 -156 34C-135 34 -115 22 -100 10Z') +
      k.path('M14 -22C0 -80 -30 -128 -84 -140Q-97 -126 -82 -112Q-101 -100 -84 -86Q-100 -72 -80 -60Q-92 -44 -70 -36C-40 -22 -14 -4 8 6C26 4 30 -12 14 -22Z') +
      A.thin(k.open('M-10 -40C-26 -68 -44 -90 -64 -104M-6 -18C-24 -32 -42 -42 -60 -48'), 3) + k.dot(66, -36, 4.2);
  }
  /* l'arca dell'alleanza con le stanghe: (x, y) = centro della base */
  function arca(x, y, s) {
    const k = A.at(x, y, s, false);
    return k.band('M-150 -34L150 -34', 13) + k.path('M-78 0L-78 -84L78 -84L78 0Z') + k.path('M-88 -84L-88 -108L88 -108L88 -84Z') +
      k.path('M-8 -108C-30 -150 -66 -150 -74 -112C-56 -126 -34 -124 -24 -108Z') + k.path('M8 -108C30 -150 66 -150 74 -112C56 -126 34 -124 24 -108Z') +
      k.path('M-52 -62L52 -62L52 -22L-52 -22Z');
  }
  /* cavallo al galoppo con criniera e coda di fuoco, rivolto a destra: (x, y) = centro del corpo */
  function horse(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    let t = k.path('M96 -8C126 -4 160 -14 188 -34L202 -14C172 12 132 22 92 16Z') + k.path('M-100 -8C-128 2 -162 -4 -192 -22L-206 -2C-172 22 -134 28 -96 20Z');
    t += k.path('M-102 -30C-150 -40 -190 -70 -200 -120C-178 -96 -156 -86 -136 -84C-160 -110 -166 -140 -150 -170C-140 -136 -116 -104 -94 -70Z');
    t += k.path('M-110 -6C-112 -52 -60 -62 0 -58C60 -56 104 -50 112 -16C118 14 80 34 0 34C-70 34 -108 24 -110 -6Z');
    t += k.path('M78 6C108 22 150 20 186 2L198 24C158 48 108 50 70 32Z') + k.path('M-84 8C-112 26 -150 28 -186 14L-196 36C-156 58 -108 54 -70 34Z');
    t += k.path('M74 -50C50 -56 38 -84 48 -112C56 -90 72 -80 88 -70Z') + k.path('M94 -84C68 -94 58 -126 72 -154C80 -128 100 -118 112 -106Z') + k.path('M112 -112C90 -128 86 -158 104 -180C108 -154 126 -142 136 -130Z');
    t += k.path('M146 -138C140 -160 150 -178 161 -182C167 -166 165 -150 160 -140Z');
    t += k.path('M70 -52C92 -96 120 -128 150 -140C176 -150 206 -142 222 -122C232 -110 232 -96 222 -90C206 -84 186 -90 170 -92C156 -76 140 -40 118 -10Z');
    return t + k.dot(186, -120, 4.6) + k.dot(218, -104, 2.6);
  }
  /* carro a due ruote, rivolto a destra: (x, y) = mozzo della ruota */
  function chariot(x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.band('M70 -40L146 -60', 12) + k.path('M-96 -24L-96 -110C-70 -146 -6 -150 30 -124C56 -104 76 -70 86 -24Z') + k.open('M-96 -70Q-10 -84 68 -66') +
      k.circle(0, 0, 70) + k.circle(0, 0, 48) + A.rays(k.X(0), k.Y(0), 8, 22.5, 48 * s, 17 * s) + k.circle(0, 0, 17);
  }

  const D = [];
  const add = (id, title, level, ref, text, make) => D.push({ id: 'bibbia-' + id, title, level, ref, text, make });

  add('eden', 'Adamo ed Eva nel giardino', 3, 'Genesi 2,8-15', 'Dio piantò un giardino in Eden, pieno di alberi belli da vedere e buoni da mangiare, e lo affidò all’uomo e alla donna.', () => {
    const ad = { x: 215, y: 850, h: 420, hair: 'short', arms: [16, 78], sash: false, collar: false, feet: false };
    const ev = { x: 790, y: 845, h: 400, hair: 'long', arms: [88, 16], sash: false, collar: false, feet: false };
    let t = sun(115, 115, 52) + A.cloud(790, 150, 200) + bird(860, 330, 0.8, true);
    t += A.path('M-10 540Q200 450 420 520T820 490T1010 520L1010 1010L-10 1010Z');
    t += A.waves(610, 14, 110, 720) + A.thin(A.open('M60 650Q90 640 120 650M300 662Q330 652 360 662M640 656Q670 646 700 656M880 664Q910 654 940 664'), 3.2);
    t += A.path('M-10 700Q260 650 520 700T1010 670L1010 1010L-10 1010Z');
    t += A.path('M436 770C470 640 452 520 424 430L576 430C548 520 530 640 564 770Z') + A.thin(A.open('M486 740C500 650 492 560 478 470'), 3.2);
    t += bush(500, 290, 275, 185, 13);
    for (const [x, y] of [[350, 250], [440, 175], [560, 170], [650, 250], [410, 340], [590, 345], [500, 265]]) t += A.circle(x, y, 26) + A.open(`M${x} ${y - 26}Q${x + 5} ${y - 40} ${x + 17} ${y - 44}`);
    t += fig(ad) + fig(ev);
    t += bush(215, 815, 180, 150, 11) + bush(790, 812, 180, 150, 11);
    for (const [x, y, r] of [[120, 780, -25], [290, 760, 25], [205, 880, 10], [700, 770, -25], [880, 770, 25], [800, 880, -10]]) t += leaf(x, y, 96, r);
    t += A.flower(95, 880, 25, 0) + A.flower(330, 850, 25, 0) + A.flower(680, 860, 25, 0) + A.flower(905, 875, 25, 0);
    t += A.lion(430, 978, 1.0, {}) + A.sheep(640, 980, 1.25, false);
    t += tuft(70, 975) + tuft(930, 975) + A.flower(250, 965, 24, 0) + A.flower(800, 968, 24, 0);
    return A.svg(t, SW);
  });

  add('babele', 'La torre di Babele', 3, 'Genesi 11,1-9', 'Gli uomini vollero costruire una torre alta fino al cielo, ma non si capirono più tra loro e la lasciarono a metà.', () => {
    let t = sun(115, 115, 52) + A.cloud(700, 170, 300);
    t += A.path('M-10 770Q250 740 500 760T1010 750L1010 1010L-10 1010Z');
    t += tent(105, 775, 0.5) + tent(885, 770, 0.5);
    for (let i = 0; i < 4; i++) {
      const w = 640 - i * 110, x0 = 500 - w / 2, yb = 820 - i * 112, yt = yb - 112;
      t += A.rect(x0, yt, w, 112) + bricks(x0, yt, x0 + w, yb, 2, 110);
      for (const g of i ? [-1, 1] : [-1.9, 1.9]) { const cx = 500 + g * (w / 4); t += A.path(`M${n(cx - 24)} ${yb - 14}L${n(cx - 24)} ${yb - 62}A24 24 0 0 1 ${n(cx + 24)} ${yb - 62}L${n(cx + 24)} ${yb - 14}Z`); }
    }
    t += A.path('M448 820L448 742A52 52 0 0 1 552 742L552 820Z');
    t += A.path('M400 372L400 286L436 286L436 258L476 258L476 290L524 290L524 250L562 250L562 284L600 284L600 372Z') + A.open('M400 330L600 330M450 330L450 372M550 330L550 372M500 290L500 330');
    t += A.band('M372 372L372 150M628 372L628 190', 14) + A.band('M372 170L500 170', 14) + A.open('M486 177L486 214') + A.rect(458, 214, 56, 30, 4);
    t += A.band('M262 826L330 600M322 826L390 600', 14);
    for (let i = 0; i < 4; i++) t += A.band(`M${n(274 + i * 15)} ${786 - i * 50}L${n(334 + i * 15)} ${786 - i * 50}`, 12);
    t += A.cloud(560, 330, 300) + A.cloud(140, 290, 240);
    const b1 = { x: 722, y: 596, h: 190, hair: 'short', arms: [150, 150], sash: false, collar: false };
    t += fig(b1) + A.rect(690, 398, 64, 34, 4);
    t += fig({ x: 800, y: 708, h: 190, cloth: true, arms: [20, 110], sash: false, collar: false });
    const m1 = { x: 140, y: 965, h: 330, cloth: true, beard: 1, arms: [30, [128, 32]], drape: 'l' };
    const m2 = { x: 860, y: 968, h: 320, hair: 'short', arms: [140, 140], hemBand: true, mouth: 'none' };
    const m3 = { x: 560, y: 985, h: 290, hair: 'short', beard: 1, arms: [44, 44] };
    t += fig(m1) + fig(m2);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3 - r; i++) t += A.rect(280 + i * 70 + r * 35, 930 - r * 40, 70, 40, 4);
    t += fig(m3);
    const hl = hand(m3, -1), hr = hand(m3, 1);
    t += A.rect(hl[0] + 6, hl[1] - 44, hr[0] - hl[0] - 12, 36, 4) + A.rect(hl[0] + 6, hl[1] - 8, hr[0] - hl[0] - 12, 36, 4) + grip(m3, -1) + grip(m3, 1);
    t += A.ellipse(m2.x, m2.y - 0.79 * m2.h, 13, 15);
    return A.svg(t, SW);
  });

  add('abramo', 'Abramo e le stelle', 2, 'Genesi 15,5-6', '«Conta le stelle, se riesci a contarle: tale sarà la tua discendenza.» E Abramo credette al Signore.', () => {
    const ab = { x: 340, y: 905, h: 460, cloth: true, beard: 2, arms: [[150, 32], 28], drape: 'l' };
    const sa = { x: 640, y: 895, h: 300, veil: true, arms: [20, 20], hemBand: true };
    let t = moon(885, 115, 0.8);
    t += stars([[70, 90, 30], [250, 80, 34], [400, 170, 30], [530, 80, 36], [660, 190, 30], [750, 80, 30], [940, 270, 28], [480, 310, 28], [600, 360, 26], [820, 330, 28], [290, 290, 26]]);
    t += A.path('M-10 630Q200 550 440 610T1010 570L1010 1010L-10 1010Z');
    t += palm(70, 740, 1.2, 10, 120);
    t += A.path('M-10 760Q300 710 560 760T1010 740L1010 1010L-10 1010Z');
    t += tent(800, 885, 1.2);
    t += ground(890, 30, 20);
    t += fig(sa) + fig(ab);
    t += A.band('M462 962L578 930M578 962L462 930', 16) + fire(520, 940, 1.3);
    t += A.sheep(880, 975, 1.2, true) + stone(120, 950, 34) + tuft(220, 975);
    return A.svg(t, SW);
  });

  add('scala', 'La scala di Giacobbe', 2, 'Genesi 28,10-17', 'In sogno Giacobbe vide una scala che arrivava al cielo, con gli angeli che salivano e scendevano. Il Signore gli disse: «Io sono con te».', () => {
    let t = glow(760, 60, 150, 16, 0);
    t += stars([[80, 90, 30], [230, 170, 28], [380, 80, 30], [110, 330, 28], [330, 310, 26], [500, 210, 26]]);
    t += A.path('M-10 650Q200 570 420 630T1010 610L1010 1010L-10 1010Z');
    t += ground(865, 20, 10);
    for (let i = 8; i >= 0; i--) { const y = 860 - i * 70, w = 200 - i * 15, cx = 640 + i * 14; t += A.rect(cx - w, y - 70, 2 * w, 70); }
    t += A.cloud(470, 262, 230) + A.cloud(800, 250, 200);
    const an = (x, y, h, arms) => fig({ x, y, h, wings: true, halo: true, hair: 'long', arms, sash: false, collar: false });
    t += an(800, 510, 200, [130, 130]) + an(560, 790, 240, [50, 50]);
    t += stone(175, 925, 76) + bush(70, 770, 100, 70, 9);
    t += A.band('M560 968L900 940', 14);
    t += lie({ x: 480, y: 890, h: 330, hair: 'short', eyes: 'closed', arms: [10, 10], drape: 'l' }, -90);
    t += stone(930, 880, 34) + tuft(640, 990);
    return A.svg(t, SW);
  });

  add('roveto', 'Il roveto ardente', 2, 'Esodo 3,1-6', 'Il roveto bruciava ma non si consumava. «Togliti i sandali: il luogo dove stai è terra santa.»', () => {
    const m = { x: 240, y: 900, h: 440, cloth: true, beard: 2, arms: [40, [150, 30]], drape: 'l' };
    const hl = hand(m, -1);
    let t = A.rays(690, 540, 18, 0, 1600, 240) + A.cloud(40, 180, 240);
    t += A.path('M330 1010L540 540Q650 240 760 220Q860 240 940 470L1010 620L1010 1010Z') + A.thin(A.open('M600 430Q640 410 670 440M850 330Q880 320 900 350M470 720Q500 700 530 724'), 3.2);
    t += A.circle(690, 540, 240);
    t += A.path('M-10 820Q250 780 520 820T1010 800L1010 1010L-10 1010Z');
    for (const [x, y, s] of [[548, 680, 1.5], [626, 620, 2.0], [700, 580, 2.3], [772, 620, 2.0], [846, 680, 1.5]]) t += fire(x, y, s);
    t += bush(590, 716, 96, 70, 8) + bush(790, 716, 96, 70, 8) + bush(690, 668, 104, 76, 9) + bush(690, 772, 130, 64, 10);
    for (const [x, y, r] of [[575, 715, -20], [805, 715, 20], [690, 660, 0], [640, 775, 10], [750, 778, -10]]) t += leaf(x, y, 78, r);
    t += stone(560, 820, 52) + stone(820, 824, 56) + stone(690, 840, 40);
    t += staff(hl[0], 430, 905) + fig(m) + grip(m, -1);
    for (const [x, y] of [[410, 940], [470, 962]]) t += A.ellipse(x, y, 46, 18, -8) + A.open(`M${x - 22} ${y - 13}Q${x} ${y - 56} ${x + 24} ${y - 10}`);
    t += A.sheep(900, 975, 1.2, true) + tuft(640, 975) + stone(80, 965, 30);
    return A.svg(t, SW);
  });

  add('mar-rosso', 'Il passaggio del Mar Rosso', 3, 'Esodo 14,21-22', 'Il Signore aprì il mare: le acque si alzarono come due muri e il popolo passò all’asciutto.', () => {
    let t = glow(500, 330, 78, 14, 0);
    t += A.path('M400 440Q500 390 600 440Z');
    for (const f of [false, true]) {
      const k = A.at(f ? 1000 : 0, 0, 1, f);
      t += k.path('M-10 1010L-10 250C40 190 150 180 210 240C250 280 240 330 200 340C250 360 330 400 440 432L230 1010Z');
      t += k.open('M56 1010C66 720 110 500 236 400M126 1010C150 760 210 560 338 440M-10 420C40 400 90 370 126 322');
      t += k.circle(28, 232, 34) + k.circle(92, 204, 36) + k.circle(160, 212, 34) + k.circle(214, 252, 30) + k.circle(196, 318, 28);
    }
    t += A.fish(52, 600, 1.0, false) + A.fish(120, 830, 1.2, false) + A.fish(232, 620, 0.9, true) + A.fish(948, 640, 1.0, true) + A.fish(880, 850, 1.2, true) + A.fish(770, 610, 0.9, false);
    t += far({ x: 452, y: 600, h: 140, cloth: true }) + far({ x: 548, y: 596, h: 140, hair: 'long' });
    t += fig({ x: 420, y: 735, h: 210, hair: 'short', beard: 1, arms: [20, 20], sash: false, collar: false }) + fig({ x: 610, y: 745, h: 220, veil: true, arms: [30, 30], sash: false, collar: false });
    const m = { x: 345, y: 968, h: 400, cloth: true, beard: 2, arms: [24, [150, 34]], drape: 'l' };
    const w = { x: 660, y: 950, h: 320, veil: true, arms: [20, 56], hemBand: true };
    const c = { x: 520, y: 985, h: 230, hair: 'short', arms: [130, 60], sash: false };
    const hm = hand(m, 1);
    t += staff(hm[0], hm[1] - 250, hm[1] + 70) + fig(m) + grip(m, 1) + fig(w) + fig(c);
    t += star(760, 985, 32) + stone(250, 990, 22) + A.path('M836 1000C836 962 900 962 900 1000Z');
    return A.svg(t, SW);
  });

  add('gerico', 'Le mura di Gerico', 3, 'Giosuè 6,1-20', 'Per sette giorni il popolo girò attorno a Gerico con l’arca e le trombe; al grido di tutti le mura crollarono.', () => {
    let t = sun(880, 110, 52) + A.cloud(60, 150, 260) + A.cloud(420, 110, 200);
    t += A.path('M-10 700Q500 470 1010 700L1010 1010L-10 1010Z');
    t += palm(60, 660, 1.0, 12, 130) + palm(945, 650, 0.95, -12, 130);
    for (const [x, w, h] of [[250, 90, 120], [350, 110, 150], [580, 100, 140], [690, 90, 120]]) t += A.rect(x, 380 - h + 60, w, h) + A.path(`M${x} ${380 - h + 60}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${380 - h + 60}Z`);
    t += wall(170, 830, 380, 580, 40, 34) + bricks(170, 380, 830, 580, 3, 132);
    for (const x of [150, 760]) t += wall(x, x + 110, 300, 590, 22, 30) + A.path(`M${x + 34} 440L${x + 34} 392A21 21 0 0 1 ${x + 76} 392L${x + 76} 440Z`);
    t += wall(430, 570, 280, 590, 28, 32) + A.path('M456 590L456 490A44 44 0 0 1 544 490L544 590Z') + A.open('M500 446L500 590') + A.rect(478, 340, 44, 60, 22);
    t += A.thin(A.open('M300 392L318 430L304 466L322 500M660 400L644 440L662 480M222 470L236 500'), 3.2);
    t += A.poly([[628, 340], [668, 330], [676, 362], [640, 372]]) + A.poly([[690, 300], [724, 296], [726, 326], [696, 330]]) + stone(880, 610, 30) + stone(820, 640, 24);
    t += A.path('M-10 800Q500 640 1010 800L1010 1010L-10 1010Z');
    const gs = { x: 120, y: 965, h: 350, hair: 'short', beard: 1, band: true, arms: [26, [124, 32]], drape: 'l', hemBand: true };
    const pr = { x: 345, y: 968, h: 330, cloth: true, beard: 2, arms: [20, [112, 26]] };
    const b1 = { x: 610, y: 968, h: 320, cloth: true, beard: 1, arms: [20, [104, 22]] };
    const b2 = { x: 890, y: 968, h: 320, hair: 'short', arms: [[104, 22], 20] };
    t += fig(gs) + fig(pr);
    t += horn(pr.x + 44, pr.y - 0.72 * pr.h, 1.0, false) + grip(pr, 1);
    t += arca(750, b1.y - 0.56 * b1.h, 1.0) + fig(b1) + fig(b2) + grip(b1, 1) + grip(b2, -1);
    t += stone(480, 975, 28) + tuft(240, 985);
    return A.svg(t, SW);
  });

  add('rut', 'Rut nel campo di Booz', 3, 'Rut 2,1-12', 'Rut raccoglieva le spighe dietro ai mietitori, e Booz la accolse con bontà nel suo campo.', () => {
    const ru = { x: 300, y: 955, h: 400, veil: true, arms: [24, [104, 28]], hemBand: true };
    const bo = { x: 700, y: 958, h: 430, cloth: true, beard: 1, arms: [26, 64], drape: 'r' };
    let t = sun(870, 115, 54) + A.cloud(330, 150, 240) + bird(600, 260, 0.75, true);
    t += house(60, 470, 80, 80, true) + house(140, 480, 70, 60, false) + house(210, 474, 84, 90, true);
    t += A.path('M-10 520Q160 440 340 500Q560 560 1010 500L1010 1010L-10 1010Z');
    t += A.path('M-10 640Q300 580 600 630T1010 610L1010 1010L-10 1010Z');
    t += fig({ x: 905, y: 650, h: 180, hair: 'short', arms: [30, 30], sash: false }) + sheaf(600, 690, 0.62) + sheaf(110, 735, 0.85);
    t += A.path('M-10 770Q300 710 600 760T1010 740L1010 1010L-10 1010Z');
    for (const [x, h, l] of [[40, 300, 14], [960, 300, -14]]) t += wheat(x, 965, h, l);
    t += A.path('M-10 885Q300 835 600 875T1010 855L1010 1010L-10 1010Z');
    const hr = hand(ru, 1), hl = hand(ru, -1);
    for (const [dx, r] of [[-34, -24], [0, 0], [34, 24]]) t += A.open(`M${n(hr[0])} ${n(hr[1])}L${n(hr[0] + dx)} ${n(hr[1] - 70)}`) + A.ellipse(hr[0] + dx * 1.5, hr[1] - 112, 14, 40, r);
    t += fig(ru) + grip(ru, 1);
    t += A.band(`M${n(hl[0] - 36)} ${n(hl[1] + 34)}C${n(hl[0] - 36)} ${n(hl[1] - 30)} ${n(hl[0] + 36)} ${n(hl[1] - 30)} ${n(hl[0] + 36)} ${n(hl[1] + 34)}`, 12) + A.path(`M${n(hl[0] - 48)} ${n(hl[1] + 30)}L${n(hl[0] + 48)} ${n(hl[1] + 30)}L${n(hl[0] + 36)} ${n(hl[1] + 100)}L${n(hl[0] - 36)} ${n(hl[1] + 100)}Z`) + A.open(`M${n(hl[0] - 43)} ${n(hl[1] + 62)}L${n(hl[0] + 43)} ${n(hl[1] + 62)}`) + grip(ru, -1);
    t += fig(bo);
    t += A.ellipse(500, 968, 40, 14, -8) + A.ellipse(900, 975, 40, 14, 10) + tuft(120, 985) + stone(590, 988, 22);
    return A.svg(t, SW);
  });

  add('samuele', 'Samuele chiamato nella notte', 2, '1 Samuele 3,1-10', 'Nel silenzio della notte il Signore chiamò: «Samuele!». E il ragazzo rispose: «Parla, il tuo servo ti ascolta».', () => {
    const sa = { x: 250, y: 905, h: 310, hair: 'short', arms: [[150, 24], 24] };
    let t = A.rect(-10, 800, 1020, 220);
    for (let i = 1; i < 8; i++) t += A.open(`M${i * 125} 800L${n(500 + (i * 125 - 500) * 1.5)} 1010`);
    t += A.path('M90 470L90 230A120 120 0 0 1 330 230L330 470Z') + A.rect(70, 470, 280, 30, 8) + moon(200, 250, 0.75) + star(140, 400, 30) + star(275, 390, 30);
    /* il velo socchiuso e l'arca */
    t += glow(760, 440, 140, 12, 15);
    t += arca(760, 600, 1.15);
    t += A.path('M560 800L560 120L700 120C690 330 650 520 600 640C620 700 620 760 610 800Z') + A.open('M610 120C606 330 590 520 574 640') + A.path('M960 800L960 120L820 120C830 330 870 520 920 640C900 700 900 760 910 800Z') + A.open('M910 120C914 330 930 520 946 640');
    t += A.rect(520, 96, 480, 30, 10);
    /* la lampada */
    t += staff(450, 420, 800, 14) + A.path('M400 800L500 800L478 762L422 762Z') + A.path('M398 420L502 420C502 462 398 462 398 420Z') + fire(450, 420, 0.95);
    /* Eli che dorme */
    t += A.path('M560 990L560 900Q560 872 590 872L1010 872L1010 990Z') + A.ellipse(650, 866, 66, 26);
    t += lie({ x: 960, y: 852, h: 310, cloth: true, beard: 2, eyes: 'closed', arms: false, feet: false, sash: false }, -90);
    t += A.path('M770 990L770 800Q890 770 1010 800L1010 990Z') + A.open('M800 800Q812 890 802 990M890 790Q902 880 892 990');
    /* Samuele e la sua stuoia */
    t += A.path('M20 990L20 930Q20 904 50 904L420 904L420 990Z') + A.ellipse(84, 898, 56, 22);
    t += fig(sa);
    return A.svg(t, SW);
  });

  add('arpa', 'Davide, il pastore che canta', 2, '1 Samuele 16,11 · Salmo 23', '«Il Signore è il mio pastore: su pascoli erbosi mi fa riposare, ad acque tranquille mi conduce.»', () => {
    const da = { x: 370, y: 930, h: 400, hair: 'short', arms: [22, [72, 28]], drape: 'l', hemBand: true };
    let t = sun(125, 120, 54) + A.cloud(380, 150, 240) + A.cloud(720, 110, 200) + bird(600, 310, 0.75, false);
    t += house(330, 512, 70, 70, true) + house(400, 518, 80, 56, false) + house(480, 524, 70, 80, true);
    t += A.path('M-10 560Q250 470 520 540T1010 500L1010 1010L-10 1010Z');
    t += A.path('M-10 690Q260 620 540 690T1010 650L1010 1010L-10 1010Z');
    t += A.band('M905 760L905 430C905 372 835 372 835 430', 14) + A.tree(850, 760, 2.2);
    t += A.sheep(130, 760, 1.15, false);
    t += A.path('M-10 850Q260 800 540 850T1010 830L1010 1010L-10 1010Z');
    t += A.path('M1010 860C860 880 760 900 700 950C670 975 650 995 640 1010L900 1010C920 980 960 950 1010 936Z') + A.thin(A.open('M790 940Q820 926 850 940M840 985Q870 972 900 985'), 3.2);
    t += stone(690, 975, 30) + stone(940, 900, 26);
    t += fig(da) + harp(545, 940, 1.55) + grip(da, 1);
    t += A.sheep(160, 975, 1.3, false) + A.sheep(790, 870, 1.2, true);
    t += A.flower(300, 985, 24, 0) + tuft(470, 990);
    return A.svg(t, SW);
  });

  add('tempio', 'Il tempio di Salomone', 3, '1 Re 8,10-30', 'Quando il tempio fu finito, la gloria del Signore lo riempì come una nube e Salomone pregò per tutto il popolo.', () => {
    let t = A.rays(500, 150, 16, 11.25, 1600, 0);
    t += A.cloud(250, 286, 500);
    t += A.rect(140, 430, 180, 350) + A.rect(680, 430, 180, 350);
    for (const x of [140, 680]) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) t += A.rect(x + 26 + c * 80, 462 + r * 104, 48, 60, 8);
    t += A.rect(300, 230, 400, 550) + A.rect(280, 196, 440, 40);
    for (let i = 0; i < 8; i++) t += A.rect(296 + i * 52, 150, 40, 46, 6);
    t += A.path('M430 780L430 500A70 70 0 0 1 570 500L570 780Z') + A.open('M500 430L500 780M430 560L570 560M430 670L570 670');
    for (const x of [372, 628]) t += column(x, 300, 780, 70) + A.circle(x, 276, 34);
    for (let r = 0; r < 3; r++) t += A.rect(250 - r * 40, 780 + r * 34, 500 + r * 80, 34);
    /* l'altare e la grande vasca */
    t += A.rect(40, 742, 170, 140) + A.rect(22, 712, 206, 34, 8) + A.path('M40 712L40 676L70 712Z') + A.path('M210 712L210 676L180 712Z') + fire(125, 712, 1.15) + flame(84, 712, 0.6) + flame(166, 712, 0.6);
    t += A.path('M770 720L960 720C960 800 770 800 770 720Z') + A.ellipse(865, 720, 95, 20) + A.rect(820, 778, 90, 104, 8) + A.path('M842 882L842 836A23 23 0 0 1 888 836L888 882Z');
    t += A.rect(-10, 882, 1020, 140) + A.open('M-10 944L1010 944M170 882L130 1010M830 882L870 1010');
    const so = { x: 500, y: 965, h: 330, crown: true, hair: 'short', beard: 1, arms: [140, 140], drape: 'l', hemBand: true };
    const p1 = { x: 300, y: 975, h: 290, cloth: true, beard: 1, arms: [[112, 26], 20] };
    const p2 = { x: 700, y: 975, h: 290, cloth: true, arms: [20, [112, 26]] };
    t += fig(so) + fig(p1) + fig(p2);
    t += horn(p1.x - 40, p1.y - 0.72 * p1.h, 0.95, true) + grip(p1, -1) + horn(p2.x + 40, p2.y - 0.72 * p2.h, 0.95, false) + grip(p2, 1);
    return A.svg(t, SW);
  });

  add('carro', 'Elia e il carro di fuoco', 2, '2 Re 2,11-12', 'Un carro di fuoco e cavalli di fuoco passarono tra Elia ed Eliseo, ed Elia salì al cielo nel turbine.', () => {
    const el = { x: 385, y: 448, h: 300, hair: 'long', beard: 2, arms: [150, 64], feet: false, sash: false };
    const es = { x: 170, y: 960, h: 370, hair: 'none', beard: 1, arms: [[146, 32], [124, 30]], hemBand: true };
    let t = A.cloud(40, 170, 250) + A.cloud(360, 100, 200) + stars([[90, 330, 30], [930, 480, 30], [620, 560, 28], [940, 90, 30]]);
    t += A.path('M-10 760Q250 690 520 750T1010 720L1010 1010L-10 1010Z');
    t += A.waves(830, 16, 120, 1010, 30) + A.waves(905, 16, 120, 1010, 90) + A.path('M-10 800Q200 780 420 850Q520 890 560 1010L-10 1010Z');
    t += A.band('M930 800C924 740 946 700 934 650', 14) + A.band('M970 810C980 750 958 720 974 672', 14) + A.ellipse(933, 628, 13, 30) + A.ellipse(975, 650, 13, 30);
    t += A.cloud(560, 740, 190);
    let g = '';
    for (const [x, y, r, s] of [[292, 440, -80, 1.35], [228, 396, -76, 1.0], [170, 366, -74, 0.85]]) g += `<g transform="rotate(${r} ${x} ${y})">${fire(x, y, s)}</g>`;
    g += horse(840, 246, 0.8, false) + horse(716, 352, 0.9, false) + fig(el) + chariot(410, 425, 1.1, false);
    t += `<g transform="rotate(-13 520 400) translate(0 34)">${g}</g>`;
    t += A.path('M330 600C370 574 430 600 480 578C506 610 514 650 496 690Q480 706 464 690Q448 708 432 692Q416 710 400 694Q384 712 368 696C344 668 326 632 330 600Z') + A.open('M390 598Q402 644 396 690M446 592Q462 640 456 686');
    t += fig(es);
    t += stone(620, 950, 30) + stone(700, 975, 24) + tuft(480, 988);
    return A.svg(t, SW);
  });

  add('fornace', 'I tre giovani nella fornace', 3, 'Daniele 3', 'Gettati nella fornace ardente, i tre giovani camminavano in mezzo al fuoco lodando Dio, e un angelo era con loro.', () => {
    const dome = 'M110 1010L110 340Q110 90 500 90Q890 90 890 340L890 1010Z', gate = 'M230 1010L230 440A270 270 0 0 1 770 440L770 1010Z';
    let t = A.cloud(-40, 200, 300) + A.cloud(720, 170, 320) + A.cloud(330, 80, 300);
    t += A.path('M-10 880L1010 880L1010 1010L-10 1010Z');
    t += A.path(dome) + A.clip(dome, bricks(100, 90, 900, 1010, 8, 160)) + A.open(dome);
    let in_ = '';
    for (const [x, y, s] of [[300, 930, 3.4], [400, 800, 3.0], [500, 760, 3.6], [600, 800, 3.0], [700, 930, 3.4]]) in_ += fire(x, y, s);
    in_ += fig({ x: 500, y: 850, h: 350, wings: true, halo: true, hair: 'long', arms: [128, 128], hemBand: true });
    in_ += fig({ x: 340, y: 930, h: 300, hair: 'short', arms: [20, 140], hemBand: true }) + fig({ x: 660, y: 930, h: 300, hair: 'short', band: true, cloth: true, arms: [140, 20], drape: 'r' });
    in_ += fig({ x: 500, y: 965, h: 300, hair: 'short', arms: [140, 140], stripes: 4, sash: false });
    for (const [x, s] of [[262, 1.2], [420, 1.0], [585, 1.0], [735, 1.2]]) in_ += fire(x, 1004, s);
    t += A.path(gate) + A.clip(gate, in_) + A.open(gate);
    t += fire(60, 890, 1.0) + fire(945, 890, 1.0);
    return A.svg(t, SW);
  });

  add('annunciazione', 'L’Annunciazione', 2, 'Luca 1,26-38', 'L’angelo Gabriele portò a Maria l’annuncio più grande, e lei rispose: «Eccomi, avvenga per me secondo la tua parola».', () => {
    const an = { x: 240, y: 905, h: 400, wings: true, halo: true, hair: 'long', arms: [34, [112, 30]], hemBand: true };
    const ma = { x: 720, y: 905, h: 380, veil: true, halo: true, arms: [44, 44], hemBand: true };
    let t = A.rect(-10, 780, 1020, 240);
    for (let i = 1; i < 8; i++) t += A.open(`M${i * 125} 780L${n(500 + (i * 125 - 500) * 1.6)} 1010`);
    t += A.open('M-10 870L1010 870');
    /* finestra sulle colline di Nazaret */
    const win = 'M560 600L560 300A160 160 0 0 1 880 300L880 600Z';
    t += A.path(win) + A.clip(win, A.circle(800, 250, 42) + A.path('M540 500Q640 420 760 480T900 460L900 620L540 620Z') + cypress(630, 500, 0.7)) + A.open(win) + A.rect(536, 600, 368, 30, 8);
    t += A.path('M-10 780L-10 60L130 60C120 300 96 480 62 600C80 660 76 730 70 780Z') + A.open('M56 60C50 300 34 480 14 600');
    t += column(916, 60, 780, 64);
    t += dove(470, 200, 1.0, false);
    const hl = hand(an, -1);
    t += fig(an);
    t += A.band(`M${n(hl[0])} ${n(hl[1] + 50)}L${n(hl[0] - 14)} ${n(hl[1] - 150)}`, 12) + A.path(A.tf('M0 0C-52 -30 -62 -92 -44 -134Q-22 -104 0 -152Q22 -104 44 -134C62 -92 52 -30 0 0Z', hl[0] - 15, hl[1] - 146, 0.8, false)) + grip(an, -1);
    t += fig(ma);
    /* la cesta della lana */
    t += A.path('M430 940L550 940L534 1000L446 1000Z') + A.circle(465, 928, 26) + A.circle(514, 926, 26) + A.path('M420 920Q490 940 560 920L560 946Q490 966 420 946Z');
    return A.svg(t, SW);
  });

  add('pastori', 'I pastori e gli angeli', 3, 'Luca 2,8-14', '«Vi annuncio una grande gioia: oggi è nato per voi il Salvatore.» E il cielo si riempì di angeli in festa.', () => {
    const s1 = { x: 235, y: 935, h: 350, cloth: true, beard: 1, arms: [[96, 22], [146, 30]], drape: 'l' };
    const s2 = { x: 520, y: 955, h: 330, hair: 'short', arms: [142, 142], hemBand: true, mouth: 'none' };
    const bo = { x: 730, y: 960, h: 240, hair: 'short', arms: [20, [150, 26]], sash: false };
    let t = glow(500, 150, 120, 16, 0);
    t += stars([[70, 70, 30], [210, 150, 28], [340, 60, 28], [660, 60, 28], [800, 150, 28], [935, 70, 30], [60, 330, 26], [945, 330, 26]]);
    t += house(700, 520, 70, 70, true) + house(770, 526, 84, 56, false) + house(854, 516, 76, 84, true);
    t += A.path('M-10 600Q250 500 520 570T1010 530L1010 1010L-10 1010Z');
    const an = (x, y, h, arms) => fig({ x, y, h, wings: true, halo: true, hair: 'long', arms, sash: false, collar: false, feet: false });
    t += an(185, 400, 190, [130, 130]) + A.cloud(100, 432, 180) + an(815, 400, 190, [130, 130]) + A.cloud(730, 432, 180);
    t += fig({ x: 500, y: 430, h: 300, wings: true, halo: true, hair: 'long', arms: [128, 128], hemBand: true, feet: false }) + A.cloud(380, 470, 250);
    t += A.path('M-10 740Q260 680 540 740T1010 700L1010 1010L-10 1010Z');
    t += A.sheep(640, 760, 1.15, false) + A.sheep(900, 770, 1.15, true);
    t += A.path('M-10 880Q260 830 540 880T1010 850L1010 1010L-10 1010Z');
    const h1 = hand(s1, -1);
    t += A.band(`M${n(h1[0])} 950L${n(h1[0])} 560C${n(h1[0])} 500 ${n(h1[0] - 76)} 500 ${n(h1[0] - 76)} 560`, 14) + fig(s1) + grip(s1, -1);
    t += fig(s2) + A.ellipse(s2.x, s2.y - 0.79 * s2.h, 13, 15) + fig(bo);
    t += A.band('M352 978L448 950M448 978L352 950', 15) + fire(400, 958, 1.15);
    t += A.sheep(880, 985, 1.25, true) + A.sheep(95, 990, 1.15, false);
    return A.svg(t, SW);
  });

  add('dottori', 'Gesù fra i dottori', 3, 'Luca 2,41-50', 'A dodici anni Gesù rimase nel tempio ad ascoltare e interrogare i maestri: «Devo occuparmi delle cose del Padre mio».', () => {
    let t = A.rect(-10, 640, 1020, 380);
    for (let i = 1; i < 8; i++) t += A.open(`M${i * 125} 640L${n(500 + (i * 125 - 500) * 1.7)} 1010`);
    t += A.open('M-10 760L1010 760M-10 890L1010 890');
    t += A.rect(-10, -10, 1020, 100);
    for (let i = 0; i < 9; i++) t += A.poly([[70 + i * 108, 14], [100 + i * 108, 44], [70 + i * 108, 74], [40 + i * 108, 44]]);
    for (const x of [185, 500, 815]) t += A.path(`M${x - 120} 640L${x - 120} 300A120 120 0 0 1 ${x + 120} 300L${x + 120} 640Z`);
    for (const x of [28, 342, 658, 972]) t += column(x, 90, 640, 56);
    for (const x of [185, 500, 815]) t += A.open(`M${x} 90L${x} 150`) + A.path(`M${x - 48} 150L${x + 48} 150C${x + 48} 196 ${x - 48} 196 ${x - 48} 150Z`) + fire(x, 150, 0.7);
    t += fig({ x: 800, y: 632, h: 200, veil: true, arms: [24, 24], sash: false, collar: false }) + fig({ x: 895, y: 636, h: 215, cloth: true, beard: 1, arms: [24, 24], sash: false });
    t += A.rect(400, 770, 200, 40, 8);
    const ge = { x: 500, y: 772, h: 280, hair: 'short', halo: true, arms: [30, [112, 26]], hemBand: true };
    t += fig(ge);
    const t1 = { x: 140, y: 960, h: 340, cloth: true, beard: 2, arms: [22, 44] };
    const t2 = { x: 335, y: 975, h: 320, hair: 'none', beard: 1, arms: [36, 36], drape: 'l' };
    const t3 = { x: 672, y: 975, h: 320, cloth: true, beard: 1, arms: [[150, 24], 24], hemBand: true };
    const t4 = { x: 860, y: 960, h: 340, hair: 'long', beard: 2, arms: [[100, 24], 24], drape: 'r' };
    t += fig(t1) + fig(t4) + fig(t2) + fig(t3);
    const a = hand(t2, -1), b = hand(t2, 1);
    t += A.rect(a[0] + 10, a[1] - 30, b[0] - a[0] - 20, 74) + A.thin(A.open(`M${n(a[0] + 34)} ${n(a[1] - 6)}L${n(b[0] - 34)} ${n(a[1] - 6)}M${n(a[0] + 34)} ${n(a[1] + 18)}L${n(b[0] - 34)} ${n(a[1] + 18)}`), 3.2) + A.rect(a[0] - 8, a[1] - 42, 30, 98, 15) + A.rect(b[0] - 22, b[1] - 42, 30, 98, 15);
    return A.svg(t, SW);
  });

  add('cana', 'Le nozze di Cana', 3, 'Giovanni 2,1-11', 'Alle nozze di Cana Gesù cambiò l’acqua in vino: fu il primo dei suoi segni, e i discepoli credettero in lui.', () => {
    let t = A.rect(-10, 700, 1020, 320);
    t += A.path('M-10 -10L1010 -10L1010 120' + Array.from({ length: 5 }, (_, i) => `Q${910 - i * 204} 250 ${806 - i * 204} 120`).join('') + 'L-10 120Z');
    for (let i = 0; i < 6; i++) t += A.flower(-10 + i * 204, 128, 26, 0);
    for (const x of [200, 500, 800]) t += A.path(`M${x - 110} 520L${x - 110} 330A110 110 0 0 1 ${x + 110} 330L${x + 110} 520Z`);
    t += fig({ x: 210, y: 700, h: 300, cloth: true, beard: 1, arms: [30, 60], feet: false, sash: false });
    t += fig({ x: 400, y: 700, h: 320, hair: 'short', beard: 1, crown: true, arms: [40, 40], feet: false, sash: false });
    t += fig({ x: 600, y: 700, h: 310, veil: true, crown: true, arms: [40, 40], feet: false, sash: false });
    t += fig({ x: 790, y: 700, h: 300, hair: 'long', arms: [60, 30], feet: false, sash: false });
    t += A.rect(90, 560, 820, 44, 8) + A.path('M110 604L890 604L890 690' + Array.from({ length: 6 }, (_, i) => `Q${825 - i * 130} 740 ${760 - i * 130} 690`).join('') + 'Z');
    t += loaf(305, 546, 52, 26) + loaf(695, 546, 52, 26) + A.path(A.scallop(500, 520, 44, 30, 7)) + A.path('M446 560L554 560C554 524 446 524 446 560Z');
    const ma = { x: 350, y: 900, h: 320, veil: true, halo: true, arms: [20, 20], feet: false };
    const ge = { x: 540, y: 962, h: 390, hair: 'long', beard: 1, halo: true, arms: [22, [100, 28]], drape: 'l' };
    const se = { x: 830, y: 900, h: 300, hair: 'short', arms: [[70, 24], 24], feet: false, sash: false };
    t += fig(ma) + fig(se);
    const hs = hand(se, -1);
    t += A.path(`M${n(hs[0] - 70)} ${n(hs[1] - 20)}C${n(hs[0] - 50)} ${n(hs[1] - 70)} ${n(hs[0] + 30)} ${n(hs[1] - 70)} ${n(hs[0] + 40)} ${n(hs[1] - 10)}C${n(hs[0] + 20)} ${n(hs[1] + 30)} ${n(hs[0] - 40)} ${n(hs[1] + 30)} ${n(hs[0] - 70)} ${n(hs[1] - 20)}Z`) + A.path(`M${n(hs[0] - 70)} ${n(hs[1] - 20)}L${n(hs[0] - 96)} ${n(hs[1] - 6)}L${n(hs[0] - 78)} ${n(hs[1] + 6)}Z`) + grip(se, -1);
    t += A.band(`M${n(hs[0] - 92)} ${n(hs[1] + 8)}C${n(hs[0] - 110)} ${n(hs[1] + 50)} ${n(hs[0] - 112)} ${n(hs[1] + 90)} ${n(hs[0] - 108)} ${n(hs[1] + 130)}`, 12);
    for (const x of [90, 215, 340, 690, 815, 935]) t += jar(x, 985, 1.3);
    t += fig(ge);
    return A.svg(t, SW);
  });

  add('pesca', 'La pesca miracolosa', 3, 'Luca 5,1-11', '«Sulla tua parola getterò le reti.» E presero una quantità enorme di pesci. «D’ora in poi sarai pescatore di uomini.»', () => {
    const hull = 'M90 640L910 640C880 800 780 866 650 876L350 876C220 866 120 800 90 640Z';
    let t = sun(120, 115, 52) + A.cloud(330, 150, 240) + A.cloud(700, 110, 200) + bird(560, 300, 0.7, false);
    t += house(620, 400, 60, 56, true) + house(680, 404, 70, 44, false) + house(750, 398, 60, 62, true);
    t += A.path('M-10 430Q250 340 520 400T1010 360L1010 1010L-10 1010Z');
    t += A.waves(470, 14, 110, 1010) + A.waves(540, 14, 110, 1010, 55);
    /* la seconda barca, lontana */
    t += far({ x: 170, y: 520, h: 120, hair: 'short' }) + far({ x: 240, y: 520, h: 120, cloth: true });
    t += A.path('M90 500L320 500C310 540 280 556 250 556L160 556C130 556 100 540 90 500Z');
    t += A.waves(600, 16, 120, 1010, 20);
    /* albero e vela */
    t += A.band('M470 640L470 190', 14) + A.path('M486 210Q640 300 660 560L486 560Z') + A.open('M486 330Q580 360 632 420M486 450Q590 470 654 520') + A.path('M454 240Q380 330 366 560L454 560Z');
    const pi = { x: 270, y: 760, h: 330, hair: 'short', beard: 1, arms: [26, 56], feet: false };
    const an = { x: 600, y: 770, h: 310, cloth: true, arms: [56, 26], feet: false };
    const ge = { x: 790, y: 760, h: 350, hair: 'long', beard: 1, halo: true, arms: [[112, 28], 26], feet: false, drape: 'l' };
    t += fig(pi) + fig(an) + fig(ge);
    t += A.path(hull) + A.clip(hull, A.open('M60 700L940 700M80 770L920 770')) + A.open(hull);
    /* la rete piena */
    const net = 'M330 646C300 760 350 900 440 930C540 900 590 770 560 646Z';
    let g = '';
    for (let i = -8; i < 9; i++) g += A.open(`M${440 + i * 50 - 200} 600L${440 + i * 50 + 200} 1000`) + A.open(`M${440 + i * 50 + 200} 600L${440 + i * 50 - 200} 1000`);
    t += A.path(net) + A.clip(net, g) + A.open(net);
    for (const f of [A.fish(440, 720, 1.25, false), A.fish(455, 830, 1.15, true)]) t += `<g stroke="#fff" stroke-width="22">${f}</g>` + f;
    t += A.waves(900, 18, 130, 1010) + A.waves(960, 18, 130, 1010, 65);
    t += A.fish(150, 945, 1.2, false) + A.fish(700, 950, 1.2, true) + A.fish(880, 930, 1.0, true);
    return A.svg(t, SW);
  });

  add('samaritano', 'Il buon samaritano', 2, 'Luca 10,25-37', 'Un samaritano vide l’uomo ferito, ne ebbe compassione, gli fasciò le ferite e si prese cura di lui.', () => {
    const sa = { x: 560, y: 935, h: 380, cloth: true, beard: 1, arms: [[72, 26], 28], drape: 'r' };
    let t = sun(120, 115, 52) + A.cloud(380, 150, 240);
    t += A.path('M-10 560Q250 470 520 540T1010 500L1010 1010L-10 1010Z');
    t += A.rect(730, 330, 200, 150) + A.path('M712 334L830 250L948 334Z') + A.path('M808 480L808 410A26 26 0 0 1 860 410L860 480Z') + A.rect(752, 370, 36, 40, 4) + A.rect(880, 370, 36, 40, 4);
    t += A.path('M-10 600L90 430Q150 360 210 440L300 600Z') + A.path('M1010 620L960 500Q930 470 900 510L820 640Z');
    t += A.path('M300 1010C340 900 520 820 600 720C660 640 720 560 808 480L860 480C800 580 760 660 720 740C660 860 620 940 640 1010Z');
    t += far({ x: 640, y: 640, h: 130, cloth: true }) + far({ x: 716, y: 590, h: 110, hair: 'short' });
    t += A.path('M-10 760Q160 700 330 760Q360 800 300 1010L-10 1010Z');
    t += donkey(830, 960, 0.95, true);
    t += stone(80, 800, 46) + stone(170, 830, 30);
    t += lie({ x: 420, y: 905, h: 290, hair: 'short', eyes: 'closed', arms: [8, 8], sash: false, mouth: 'none' }, -90);
    t += fig(sa);
    const h = hand(sa, -1);
    t += A.path(`M${n(h[0] - 20)} ${n(h[1] + 4)}L${n(h[0] + 20)} ${n(h[1] + 4)}L${n(h[0] + 20)} ${n(h[1] + 26)}C${n(h[0] + 50)} ${n(h[1] + 42)} ${n(h[0] + 52)} ${n(h[1] + 92)} ${n(h[0])} ${n(h[1] + 102)}C${n(h[0] - 52)} ${n(h[1] + 92)} ${n(h[0] - 50)} ${n(h[1] + 42)} ${n(h[0] - 20)} ${n(h[1] + 26)}Z`) + grip(sa, -1);
    t += A.rect(560, 968, 70, 30, 15) + tuft(930, 985) + stone(60, 975, 26);
    return A.svg(t, SW);
  });

  add('figlio', 'Il figlio che torna a casa', 2, 'Luca 15,11-24', 'Quando era ancora lontano, il padre lo vide, gli corse incontro e lo abbracciò: «Mio figlio era perduto ed è stato ritrovato».', () => {
    const pa = { x: 590, y: 945, h: 420, cloth: true, beard: 2, arms: [104, 104], hemBand: true };
    const fi = { x: 270, y: 950, h: 360, hair: 'short', arms: [40, [60, 26]], sash: false };
    let t = sun(115, 110, 52) + A.cloud(330, 140, 230);
    t += A.path('M-10 520Q200 430 420 500T1010 470L1010 1010L-10 1010Z');
    /* il recinto dei maiali, lontano */
    t += A.band('M40 470L250 470M40 505L250 505', 10) + A.band('M60 450L60 520M145 450L145 520M230 450L230 520', 10);
    for (const x of [100, 190]) t += A.ellipse(x, 436, 34, 22) + A.circle(x + 32, 428, 15) + A.path(`M${x + 24} 416L${x + 30} 400L${x + 38} 414Z`);
    t += cypress(700, 560, 1.0) + cypress(960, 560, 0.9);
    t += A.rect(740, 330, 220, 250) + wall(726, 974, 330, 372, 31, 24) + A.path('M800 580L800 470A44 44 0 0 1 888 470L888 580Z') + A.rect(770, 392, 40, 46, 6) + A.rect(880, 392, 40, 46, 6);
    t += far({ x: 844, y: 584, h: 150, hair: 'short', arms: [40, 40] });
    t += A.path('M-10 660Q260 590 540 650T1010 620L1010 1010L-10 1010Z');
    t += A.path('M120 1010C200 900 420 820 560 760C680 710 780 670 800 600L888 600C900 700 760 780 660 830C540 890 480 940 470 1010Z');
    t += olive(110, 800, 1.1);
    t += fig(pa);
    const h = hand(fi, 1);
    t += staff(h[0], h[1] - 170, 955, 13) + fig(fi) + grip(fi, 1);
    t += A.rect(240, 760, 40, 36, 6) + A.rect(290, 850, 36, 40, 6);
    t += stone(760, 965, 30) + tuft(900, 985) + A.flower(60, 960, 24, 0);
    return A.svg(t, SW);
  });

  add('zaccheo', 'Zaccheo sul sicomoro', 2, 'Luca 19,1-10', 'Zaccheo, piccolo di statura, salì su un albero per vedere Gesù. «Scendi subito: oggi devo fermarmi a casa tua.»', () => {
    const ge = { x: 290, y: 940, h: 420, hair: 'long', beard: 1, halo: true, arms: [26, [128, 32]], drape: 'l' };
    const za = { x: 640, y: 520, h: 230, hair: 'short', beard: 1, arms: [[150, 24], 50], feet: false, sash: false };
    let t = sun(110, 110, 50) + A.cloud(260, 150, 200);
    t += house(30, 620, 110, 120, true) + house(140, 630, 96, 90, false) + house(236, 620, 100, 130, true);
    t += palm(440, 640, 0.9, 10, 130);
    t += A.path('M-10 640Q260 590 540 640T1010 620L1010 1010L-10 1010Z');
    t += A.path('M-10 1010C200 940 520 900 760 880C860 870 940 850 1010 830L1010 1010Z');
    t += A.path('M700 1010C730 860 720 720 690 600L560 520L590 470L720 540C740 480 760 430 790 400L880 420C850 480 850 560 860 640C880 780 900 900 960 1010Z');
    t += bush(560, 300, 230, 170, 12) + bush(830, 290, 200, 190, 12);
    for (const [x, y, r] of [[440, 280, -25], [600, 190, 15], [720, 330, -10], [850, 180, 25], [930, 330, -20]]) t += leaf(x, y, 96, r);
    for (const [x, y] of [[500, 380], [670, 250], [800, 400]]) t += A.circle(x, y, 26);
    t += fig(za);
    t += bush(640, 560, 150, 80, 9) + leaf(640, 560, 90, 5);
    t += fig({ x: 110, y: 955, h: 320, veil: true, arms: [20, 20] }) + fig(ge);
    t += fig({ x: 480, y: 965, h: 300, cloth: true, beard: 1, arms: [20, 40], hemBand: true });
    t += stone(900, 965, 30) + tuft(820, 985);
    return A.svg(t, SW);
  });

  add('palme', 'L’ingresso a Gerusalemme', 3, 'Matteo 21,1-11', 'Gesù entrò in città su un asinello; la folla stendeva i mantelli e agitava i rami: «Osanna al Figlio di Davide!».', () => {
    let t = sun(120, 105, 50) + A.cloud(640, 120, 240);
    t += A.path('M400 300L400 190A100 100 0 0 1 600 190L600 300Z') + A.rect(376, 296, 248, 30, 6);
    t += wall(-10, 1010, 330, 600, 44, 34) + bricks(-10, 330, 1010, 600, 3, 150);
    for (const x of [150, 730]) t += wall(x, x + 120, 250, 600, 24, 30) + A.path(`M${x + 38} 420L${x + 38} 360A22 22 0 0 1 ${x + 82} 360L${x + 82} 420Z`);
    t += A.path('M390 600L390 430A110 110 0 0 1 610 430L610 600Z') + A.path('M430 600L430 440A70 70 0 0 1 570 440L570 600Z');
    t += palm(60, 640, 1.0, 10, 130) + palm(945, 640, 1.0, -10, 130);
    t += A.path('M-10 640Q260 600 540 640T1010 620L1010 1010L-10 1010Z');
    t += A.path('M200 1010C300 880 400 740 430 600L570 600C600 740 700 880 800 1010Z');
    t += A.path('M380 880C420 860 500 870 540 890L560 950C500 930 420 930 360 950Z') + A.open('M440 872L430 938') + A.path('M560 760C590 744 640 752 670 770L690 820C640 804 590 804 550 818Z');
    const frond = (x, y, len, rot) => `<g transform="rotate(${rot} ${n(x)} ${n(y)})">${A.path(`M${n(x)} ${n(y)}C${n(x - len * 0.2)} ${n(y - len * 0.4)} ${n(x - len * 0.16)} ${n(y - len * 0.8)} ${n(x)} ${n(y - len)}C${n(x + len * 0.16)} ${n(y - len * 0.8)} ${n(x + len * 0.2)} ${n(y - len * 0.4)} ${n(x)} ${n(y)}Z`)}${A.thin(A.open(`M${n(x)} ${n(y - len * 0.1)}L${n(x)} ${n(y - len * 0.86)}`), 3.2)}</g>`;
    const wave = (o, side, rot) => { const h = hand(o, side); return frond(h[0], h[1] + 10, 150, rot) + fig(o) + grip(o, side); };
    t += donkey(520, 940, 1.2, false);
    t += fig({ x: 470, y: 800, h: 350, hair: 'long', beard: 1, halo: true, arms: [30, [104, 28]], feet: false, drape: 'l' });
    t += wave({ x: 115, y: 955, h: 340, cloth: true, beard: 1, arms: [22, [150, 30]] }, 1, 16);
    t += wave({ x: 265, y: 972, h: 230, hair: 'short', arms: [[150, 26], 30], sash: false }, -1, -14);
    t += wave({ x: 880, y: 955, h: 330, veil: true, arms: [[150, 30], 22], hemBand: true }, -1, -16);
    t += wave({ x: 745, y: 974, h: 220, hair: 'long', arms: [30, [150, 26]], sash: false }, 1, 14);
    return A.svg(t, SW);
  });

  add('cena', 'L’ultima cena', 3, 'Luca 22,14-20', 'Gesù prese il pane, rese grazie, lo spezzò e lo diede ai suoi: «Fate questo in memoria di me».', () => {
    let t = A.rect(-10, 760, 1020, 260) + A.open('M-10 870L1010 870M250 760L190 1010M750 760L810 1010M500 760L500 1010');
    for (const x of [190, 500, 810]) t += A.path(`M${x - 96} 330L${x - 96} 170A96 96 0 0 1 ${x + 96} 170L${x + 96} 330Z`);
    t += star(150, 200, 30) + star(235, 270, 28) + star(770, 200, 30) + star(855, 270, 28);
    t += A.open('M345 -10L345 60M655 -10L655 60') + A.path('M305 60L385 60C385 100 305 100 305 60Z') + A.path('M615 60L695 60C695 100 615 100 615 60Z') + fire(345, 60, 0.6) + fire(655, 60, 0.6);
    const ap = (x, o) => fig(Object.assign({ x, y: 742, h: 280, arms: [8, 8], feet: false, sash: false }, o));
    t += ap(92, { cloth: true, beard: 1 }) + ap(194, { hair: 'short' }) + ap(296, { hair: 'long', beard: 2 }) + ap(398, { hair: 'short', beard: 1 });
    t += ap(908, { hair: 'short', beard: 1 }) + ap(806, { cloth: true }) + ap(704, { hair: 'none', beard: 2 }) + ap(602, { hair: 'long' });
    t += fig({ x: 500, y: 760, h: 330, hair: 'long', beard: 1, halo: true, arms: [58, 58], feet: false, sash: false });
    t += A.rect(30, 606, 940, 46, 8) + A.path('M50 652L950 652L950 740' + Array.from({ length: 9 }, (_, i) => `Q${900 - i * 100} 790 ${850 - i * 100} 740`).join('') + 'Z');
    t += loaf(500, 592, 62, 28) + A.path('M590 540L638 540C638 576 622 588 614 588C606 588 590 576 590 540Z') + A.rect(606, 586, 16, 20) + A.ellipse(614, 540, 24, 8);
    for (const x of [150, 300, 720, 870]) t += A.ellipse(x, 612, 44, 13);
    for (const x of [225, 395, 800]) t += A.path(`M${x - 17} 564L${x + 17} 564L${x + 11} 606L${x - 11} 606Z`);
    t += fig({ x: 80, y: 965, h: 300, hair: 'short', beard: 1, arms: [16, 30], drape: 'l' }) + fig({ x: 215, y: 978, h: 285, cloth: true, arms: [20, 20], hemBand: true });
    t += fig({ x: 920, y: 965, h: 300, hair: 'long', beard: 1, arms: [30, 16], drape: 'r' }) + fig({ x: 785, y: 978, h: 285, hair: 'short', arms: [20, 20], hemBand: true });
    return A.svg(t, SW);
  });

  add('emmaus', 'La strada di Emmaus', 2, 'Luca 24,13-35', 'Lungo la strada Gesù camminava con loro e spiegava le Scritture; lo riconobbero allo spezzare del pane.', () => {
    const d1 = { x: 245, y: 950, h: 390, cloth: true, beard: 1, arms: [[84, 24], 22], drape: 'l' };
    const ge = { x: 500, y: 940, h: 420, hair: 'long', beard: 1, halo: true, arms: [26, [100, 28]], hemBand: true };
    const d2 = { x: 755, y: 950, h: 390, hair: 'short', beard: 1, arms: [22, 40] };
    let t = glow(300, 430, 110, 14, 0) + A.cloud(620, 130, 240) + A.cloud(80, 170, 200);
    t += house(690, 400, 70, 70, true) + house(760, 406, 84, 56, false) + house(844, 398, 70, 80, true) + cypress(660, 400, 0.6);
    t += A.path('M-10 470Q250 380 520 450T1010 410L1010 1010L-10 1010Z');
    t += A.path('M-10 610Q260 540 540 600T1010 570L1010 1010L-10 1010Z');
    t += A.path('M300 1010C340 880 520 800 620 700C690 630 720 540 760 470L830 470C810 560 780 660 720 740C640 850 660 940 700 1010Z');
    t += olive(110, 760, 1.25) + cypress(930, 700, 1.0);
    t += A.path('M-10 800Q260 750 540 800T1010 770L1010 1010L-10 1010Z') + A.path('M330 1010C360 930 440 860 520 820L640 820C620 880 640 950 680 1010Z', 'stroke="none"') + A.open('M330 1010C360 930 440 860 520 812M680 1010C640 950 620 880 640 806');
    const h1 = hand(d1, -1);
    t += staff(h1[0], h1[1] - 190, 955, 13) + fig(d1) + grip(d1, -1) + fig(d2) + fig(ge);
    t += A.path('M800 700C770 730 770 790 810 800C850 790 850 730 820 700Z') + A.open('M790 640L810 700');
    t += stone(900, 965, 30) + tuft(100, 985) + A.flower(930, 880, 24, 0);
    return A.svg(t, SW);
  });

  add('pentecoste', 'La Pentecoste', 3, 'Atti 2,1-4', 'Venne dal cielo un vento impetuoso, e su ciascuno si posò una fiamma: tutti furono colmati di Spirito Santo.', () => {
    let t = A.rect(-10, 800, 1020, 220) + A.open('M-10 900L1010 900');
    t += glow(500, 160, 152, 16, 0);
    for (const x of [150, 850]) t += A.path(`M${x - 90} 420L${x - 90} 200A90 90 0 0 1 ${x + 90} 200L${x + 90} 420Z`) + A.open(`M${x - 60} 250Q${x} 220 ${x + 50} 262M${x - 50} 320Q${x + 10} 290 ${x + 60} 332M${x - 60} 380Q${x} 352 ${x + 50} 392`);
    t += dove(522, 212, 0.8, false);
    const row = [];
    const ap = (x, y, h, o) => { const p = Object.assign({ x, y, h, arms: [14, 14], sash: false }, o); row.push(p); return fig(p); };
    t += ap(90, 800, 290, { cloth: true, beard: 1 }) + ap(240, 790, 290, { hair: 'short' }) + ap(385, 800, 290, { hair: 'long', beard: 2 }) + ap(615, 800, 290, { hair: 'short', beard: 1 }) + ap(760, 790, 290, { hair: 'none', beard: 1 }) + ap(910, 800, 290, { hair: 'long' });
    t += ap(160, 965, 320, { hair: 'short', beard: 1, arms: [20, 40], hemBand: true }) + ap(330, 975, 310, { cloth: true, arms: [20, 20] }) + ap(670, 975, 310, { hair: 'long', beard: 1, arms: [20, 20] }) + ap(840, 965, 320, { hair: 'short', arms: [40, 20], hemBand: true });
    t += ap(500, 955, 350, { veil: true, halo: true, arms: [44, 44], hemBand: true, sash: true });
    for (const p of row) t += fire(p.x, p.y - p.h * (p.halo ? 1.19 : 1.06), p.h / 480);
    return A.svg(t, SW);
  });

  ADC.addDrawings('bibbia', D);
})();
