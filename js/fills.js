/* Arca dei Colori — riempimenti: tinte, motivi e texture.
   Un motivo o una texture è una piastrella che si ripete: si costruisce una volta per colore e poi si copia nella zona. */
(function () {
  'use strict';
  const ADC = window.ADC, { clamp, hexToRgb, mixHex } = ADC;
  const F = (ADC.Fills = {});
  const TAU = Math.PI * 2;

  F.groups = [['tinte', 'Tinte'], ['motivi', 'Motivi'], ['texture', 'Texture']];

  /* ---------- Motivi: disegnati su una piastrella T×T. c = colore scelto, a = colore chiaro di contrasto, d = colore più scuro ---------- */
  function heart(g, x, y, s) {
    g.beginPath(); g.moveTo(x, y + s * 0.9);
    g.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.2, x, y - s * 0.35);
    g.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.9);
    g.fill();
  }
  function star(g, x, y, R, pts) {
    g.beginPath();
    for (let i = 0; i < pts * 2; i++) { const an = (i * Math.PI) / pts - Math.PI / 2, r = i % 2 ? R * 0.44 : R; g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); }
    g.closePath(); g.fill();
  }
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  /* ripete un disegno anche oltre i bordi, così la piastrella combacia con le vicine */
  function wrap(g, T, fn) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { g.save(); g.translate(dx * T, dy * T); fn(); g.restore(); } }

  const MOTIVI = [
    { id: 'p-pois', name: 'Pois', size: 96, draw(g, T, k) { g.fillStyle = k.a; wrap(g, T, () => { dot(g, T * 0.25, T * 0.25, T * 0.13); dot(g, T * 0.75, T * 0.75, T * 0.13); }); } },
    { id: 'p-puntini', name: 'Puntini', size: 56, draw(g, T, k) { g.fillStyle = k.a; wrap(g, T, () => { dot(g, T * 0.25, T * 0.25, T * 0.09); dot(g, T * 0.75, T * 0.75, T * 0.09); }); } },
    { id: 'p-righe', name: 'Righe', size: 72, draw(g, T, k) { g.fillStyle = k.a; g.fillRect(0, 0, T * 0.5, T); } },
    { id: 'p-diagonali', name: 'Diagonali', size: 80, draw(g, T, k) { g.strokeStyle = k.a; g.lineWidth = T * 0.3; g.lineCap = 'square'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * T - T * 0.5, T * 1.5); g.lineTo(i * T + T * 1.5, -T * 0.5); g.stroke(); } } },
    { id: 'p-quadretti', name: 'Scacchi', size: 96, draw(g, T, k) { g.fillStyle = k.a; g.fillRect(0, 0, T / 2, T / 2); g.fillRect(T / 2, T / 2, T / 2, T / 2); } },
    { id: 'p-scozzese', name: 'Scozzese', size: 120, draw(g, T, k) { g.fillStyle = k.a; g.globalAlpha = 0.55; g.fillRect(0, 0, T * 0.5, T); g.fillRect(0, 0, T, T * 0.5); g.globalAlpha = 1; g.fillStyle = k.d; g.fillRect(T * 0.72, 0, T * 0.06, T); g.fillRect(0, T * 0.72, T, T * 0.06); } },
    { id: 'p-griglia', name: 'Griglia', size: 72, draw(g, T, k) { g.fillStyle = k.a; g.fillRect(0, 0, T, T * 0.12); g.fillRect(0, 0, T * 0.12, T); } },
    { id: 'p-cuori', name: 'Cuori', size: 104, draw(g, T, k) { g.fillStyle = k.a; wrap(g, T, () => { heart(g, T * 0.25, T * 0.25, T * 0.15); heart(g, T * 0.75, T * 0.75, T * 0.15); }); } },
    { id: 'p-stelle', name: 'Stelle', size: 110, draw(g, T, k) { g.fillStyle = k.a; wrap(g, T, () => { star(g, T * 0.25, T * 0.27, T * 0.2, 5); star(g, T * 0.75, T * 0.77, T * 0.2, 5); }); } },
    { id: 'p-croci', name: 'Crocette', size: 96, draw(g, T, k) { g.fillStyle = k.a; const c = (x, y) => { g.fillRect(x - T * 0.04, y - T * 0.15, T * 0.08, T * 0.3); g.fillRect(x - T * 0.15, y - T * 0.04, T * 0.3, T * 0.08); }; wrap(g, T, () => { c(T * 0.25, T * 0.25); c(T * 0.75, T * 0.75); }); } },
    { id: 'p-fiori', name: 'Fiorellini', size: 116, draw(g, T, k) { const fl = (x, y) => { g.fillStyle = k.a; for (let i = 0; i < 5; i++) { const an = (i / 5) * TAU - Math.PI / 2; dot(g, x + Math.cos(an) * T * 0.09, y + Math.sin(an) * T * 0.09, T * 0.07); } g.fillStyle = k.d; dot(g, x, y, T * 0.05); }; wrap(g, T, () => { fl(T * 0.25, T * 0.25); fl(T * 0.75, T * 0.75); }); } },
    { id: 'p-foglie', name: 'Foglie', size: 110, draw(g, T, k) { g.fillStyle = k.a; const lf = (x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, -T * 0.2); g.quadraticCurveTo(T * 0.16, 0, 0, T * 0.2); g.quadraticCurveTo(-T * 0.16, 0, 0, -T * 0.2); g.fill(); g.restore(); }; wrap(g, T, () => { lf(T * 0.25, T * 0.25, 0.6); lf(T * 0.75, T * 0.75, -0.6); }); } },
    { id: 'p-squame', name: 'Squame', size: 96, draw(g, T, k) { g.strokeStyle = k.a; g.lineWidth = T * 0.07; const arc = (x, y) => { g.beginPath(); g.arc(x, y, T * 0.5 - g.lineWidth / 2, 0, Math.PI); g.stroke(); }; wrap(g, T, () => { arc(T * 0.5, 0); arc(0, T * 0.5); arc(T, T * 0.5); }); } },
    { id: 'p-onde', name: 'Onde', size: 96, draw(g, T, k) { g.strokeStyle = k.a; g.lineWidth = T * 0.14; for (const y of [T * 0.25, T * 0.75]) { g.beginPath(); g.moveTo(-T * 0.5, y); for (let x = -T * 0.5; x < T * 1.5; x += T) g.bezierCurveTo(x + T * 0.25, y - T * 0.24, x + T * 0.25, y - T * 0.24, x + T * 0.5, y), g.bezierCurveTo(x + T * 0.75, y + T * 0.24, x + T * 0.75, y + T * 0.24, x + T, y); g.stroke(); } } },
    { id: 'p-zigzag', name: 'Zig-zag', size: 96, draw(g, T, k) { g.strokeStyle = k.a; g.lineWidth = T * 0.16; g.lineJoin = 'miter'; for (const y of [T * 0.3, T * 0.8]) { g.beginPath(); g.moveTo(-T * 0.5, y); g.lineTo(-T * 0.25, y - T * 0.25); g.lineTo(0, y); g.lineTo(T * 0.25, y - T * 0.25); g.lineTo(T * 0.5, y); g.lineTo(T * 0.75, y - T * 0.25); g.lineTo(T, y); g.lineTo(T * 1.25, y - T * 0.25); g.lineTo(T * 1.5, y); g.stroke(); } } },
    { id: 'p-rombi', name: 'Rombi', size: 96, draw(g, T, k) { g.fillStyle = k.a; const rh = (x, y) => { g.beginPath(); g.moveTo(x, y - T * 0.25); g.lineTo(x + T * 0.25, y); g.lineTo(x, y + T * 0.25); g.lineTo(x - T * 0.25, y); g.closePath(); g.fill(); }; wrap(g, T, () => { rh(T * 0.5, T * 0.5); rh(0, 0); }); } },
    { id: 'p-mattoni', name: 'Mattoni', size: 120, draw(g, T, k) { g.fillStyle = k.a; const w = T * 0.05; g.fillRect(0, 0, T, w); g.fillRect(0, T * 0.5, T, w); g.fillRect(0, 0, w, T * 0.5); g.fillRect(T * 0.5, T * 0.5, w, T * 0.5); } },
    { id: 'p-esagoni', name: 'Esagoni', size: 104, draw(g, T, k) { g.strokeStyle = k.a; g.lineWidth = T * 0.055; const hx = (cx, cy) => { g.beginPath(); for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU + Math.PI / 6; g.lineTo(cx + Math.cos(an) * T * 0.3, cy + Math.sin(an) * T * 0.3); } g.closePath(); g.stroke(); }; wrap(g, T, () => { hx(T * 0.5, T * 0.5); hx(0, 0); }); } },
    { id: 'p-coriandoli', name: 'Coriandoli', size: 150, draw(g, T, k) {
      let seed = 7;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const cols = [k.a, k.d, k.h1, k.h2];
      wrap(g, T, () => { seed = 7; for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 4]; const x = rnd() * T, y = rnd() * T, an = rnd() * TAU; g.save(); g.translate(x, y); g.rotate(an); g.fillRect(-T * 0.05, -T * 0.022, T * 0.1, T * 0.044); g.restore(); } });
    } }
  ];

  /* ---------- Texture: una mappa di chiari e scuri (0 = scuro, 0.5 = neutro, 1 = chiaro) applicata al colore ---------- */
  function noiseMaker(seed) {
    let s = seed >>> 0;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const grids = {};
    /* rumore morbido che si ripete ogni "period" celle: u, v fra 0 e 1 sulla piastrella */
    return function (u, v, period) {
      let g = grids[period];
      if (!g) { g = grids[period] = new Float32Array(period * period); for (let i = 0; i < g.length; i++) g[i] = rnd(); }
      const fx = u * period, fy = v * period;
      let ix = Math.floor(fx), iy = Math.floor(fy);
      let tx = fx - ix, ty = fy - iy;
      tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      ix = ((ix % period) + period) % period; iy = ((iy % period) + period) % period;
      const ix1 = (ix + 1) % period, iy1 = (iy + 1) % period;
      return (g[iy * period + ix] * (1 - tx) + g[iy * period + ix1] * tx) * (1 - ty) + (g[iy1 * period + ix] * (1 - tx) + g[iy1 * period + ix1] * tx) * ty;
    };
  }
  const fbm = (n, u, v, base, oct) => { let a = 0, w = 0, amp = 1, p = base; for (let i = 0; i < oct; i++) { a += n(u, v, p) * amp; w += amp; amp *= 0.5; p *= 2; } return a / w; };
  const TEXTURE = [
    { id: 't-carta', name: 'Carta', amount: 0.16, map: (n, u, v) => n(u, v, 96) * 0.6 + n(u, v, 32) * 0.4 },
    { id: 't-tela', name: 'Tela', amount: 0.22, map: (n, u, v) => 0.5 + 0.28 * Math.sin(u * TAU * 40) * Math.sin(v * TAU * 40) + (n(u, v, 64) - 0.5) * 0.4 },
    { id: 't-lino', name: 'Lino', amount: 0.2, map: (n, u, v) => 0.5 + 0.2 * Math.sin(u * TAU * 64 + n(u, v, 16) * 3) + 0.2 * Math.sin(v * TAU * 64 + n(v, u, 16) * 3) },
    { id: 't-acquerello', name: 'Acquerello', amount: 0.34, map: (n, u, v) => clamp(0.5 + (fbm(n, u, v, 3, 4) - 0.5) * 2.2, 0, 1) },
    { id: 't-pastello', name: 'Pastello', amount: 0.5, map: (n, u, v) => { const x = n(u, v, 80) * 0.7 + n(u, v, 24) * 0.3; return x > 0.62 ? 1 : 0.5 + (x - 0.5) * 0.5; } },
    { id: 't-matita', name: 'Tratteggio', amount: 0.42, map: (n, u, v) => clamp(0.5 + 0.45 * Math.sin((u + v) * TAU * 26 + n(u, v, 12) * 4) + (n(u, v, 90) - 0.5) * 0.5, 0, 1) },
    { id: 't-spugna', name: 'Spugna', amount: 0.42, map: (n, u, v) => { const x = fbm(n, u, v, 10, 3); return clamp(0.5 + (x - 0.5) * 3.4, 0, 1); } },
    { id: 't-legno', name: 'Legno', amount: 0.34, map: (n, u, v) => { const w = n(u, v, 4) * 0.25 + n(u, v, 2) * 0.2; const r = (v * 14 + w * 10 + Math.sin(u * TAU * 2) * 0.35) % 1; return clamp(0.35 + Math.abs(r - 0.5) * 1.2 + (n(u, v, 128) - 0.5) * 0.25, 0, 1); } },
    { id: 't-marmo', name: 'Marmo', amount: 0.36, map: (n, u, v) => { const t = fbm(n, u, v, 4, 4); const x = Math.abs(Math.sin((u + v) * TAU * 2 + t * 9)); return clamp(0.25 + Math.pow(x, 0.45) * 0.72, 0, 1); } },
    { id: 't-pietra', name: 'Pietra', amount: 0.4, map: (n, u, v) => clamp(0.5 + (fbm(n, u, v, 12, 4) - 0.5) * 2.6, 0, 1) },
    { id: 't-metallo', name: 'Oro spazzolato', amount: 0.42, map: (n, u, v) => clamp(0.5 + 0.3 * Math.sin((u + v) * TAU) + (n(0.37, v, 128) - 0.5) * 0.55 + (n(u, v, 48) - 0.5) * 0.12, 0, 1) },
    { id: 't-brillanti', name: 'Brillantini', amount: 0.7, map: (n, u, v) => { const x = n(u, v, 128); return x > 0.86 ? 1 : x < 0.14 ? 0.1 : 0.5 + (n(u, v, 40) - 0.5) * 0.3; } }
  ];

  F.list = [
    { id: 'solid', group: 'tinte', name: 'Tinta unita' },
    { id: 'linear', group: 'tinte', name: 'Sfumato' },
    { id: 'radial', group: 'tinte', name: 'Raggiera' }
  ].concat(MOTIVI.map((m) => Object.assign({ group: 'motivi' }, m)), TEXTURE.map((t) => Object.assign({ group: 'texture' }, t)));
  F.byId = (id) => F.list.find((f) => f.id === id) || F.list[0];
  /* true per i riempimenti a piastrella (motivi e texture) */
  F.has = (id) => { const f = F.list.find((x) => x.id === id); return !!f && f.group !== 'tinte'; };

  function tones(color) {
    const light = ADC.luma(color) > 0.72;
    const [h, s, v] = ADC.rgbToHsv(...hexToRgb(color));
    const shift = (dh) => ADC.rgbToHex(...ADC.hsvToRgb((h + dh + 360) % 360, clamp(Math.max(s, 0.45), 0, 1), clamp(Math.max(v, 0.75), 0, 1)));
    return { c: color, a: light ? mixHex(color, '#000000', 0.26) : mixHex(color, '#ffffff', 0.6), d: light ? mixHex(color, '#000000', 0.45) : mixHex(color, '#000000', 0.32), h1: shift(150), h2: shift(-70) };
  }

  /* piastrella pronta (canvas + pixel) per un riempimento, un colore e una grandezza di foglio */
  const cacheBig = new Map(), cacheSmall = new Map();
  function tile(id, color, N) {
    const key = id + '|' + color + '|' + N, cache = N >= 1024 ? cacheBig : cacheSmall;
    let t = cache.get(key);
    if (t) return t;
    const f = F.byId(id), k = N / 2048;
    let T, c, ctx;
    if (f.group === 'motivi') {
      T = Math.max(12, Math.round(f.size * k));
      ({ c, ctx } = ADC.canvas(T, T, true));
      const tk = tones(color);
      ctx.fillStyle = tk.c; ctx.fillRect(0, 0, T, T);
      ctx.save(); f.draw(ctx, T, tk); ctx.restore();
    } else {
      T = Math.max(32, Math.round(256 * k));
      ({ c, ctx } = ADC.canvas(T, T, true));
      const img = ctx.createImageData(T, T), d = img.data, [r, g, b] = hexToRgb(color), n = noiseMaker(f.id.length * 7919 + f.id.charCodeAt(2) * 104729);
      for (let y = 0, j = 0; y < T; y++) {
        for (let x = 0; x < T; x++, j += 4) {
          const m = clamp(f.map(n, x / T, y / T), 0, 1), q = (m - 0.5) * 2 * f.amount;
          if (q >= 0) { d[j] = r + (255 - r) * q; d[j + 1] = g + (255 - g) * q; d[j + 2] = b + (255 - b) * q; }
          else { d[j] = r * (1 + q * 0.85); d[j + 1] = g * (1 + q * 0.85); d[j + 2] = b * (1 + q * 0.85); }
          d[j + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    const px = new Uint32Array(ctx.getImageData(0, 0, T, T).data.buffer);
    for (let i = 0; i < px.length; i++) px[i] |= 0xff000000;
    t = { T, c, px };
    if (cache.size > (N >= 1024 ? 6 : 90)) cache.delete(cache.keys().next().value);
    cache.set(key, t);
    return t;
  }

  /* funzione (x, y) → colore del pixel, per il motore di riempimento */
  F.shader = function (id, color, N) {
    const { T, px } = tile(id, color, N);
    return (x, y) => px[(y % T) * T + (x % T)];
  };

  /* anteprima nel pannello dei riempimenti */
  F.preview = function (id, canvas, color) {
    const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    if (id === 'solid') { g.fillStyle = color; g.fillRect(0, 0, W, H); return; }
    if (id === 'linear' || id === 'radial') {
      const lightC = ADC.luma(color) > 0.88;
      const c1 = lightC ? color : mixHex(color, '#ffffff', 0.62), c2 = lightC ? mixHex(color, '#8d99ae', 0.4) : color;
      const gr = id === 'linear' ? g.createLinearGradient(0, 0, 0, H) : g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2);
      gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      return;
    }
    /* piastrella piccola: basta per l'anteprima e si costruisce in un attimo */
    g.fillStyle = g.createPattern(tile(id, color, 900).c, 'repeat');
    g.fillRect(0, 0, W, H);
  };
})();
