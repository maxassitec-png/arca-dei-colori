/* Arca dei Colori — pennelli: definizioni, punte e grana della carta */
(function () {
  'use strict';
  const ADC = window.ADC;
  const B = (ADC.Brushes = {});

  /* size/min/max sono in pixel su una tela di 2048.
     spacing: distanza tra i timbri (frazione del diametro) · hard: durezza del bordo
     flow: quanto colore lascia ogni timbro · pSize/pFlow: quanto conta la pressione della penna */
  B.groups = [['colorare', 'Per colorare'], ['dipingere', 'Per dipingere'], ['disegnare', 'Per disegnare'], ['effetti', 'Effetti']];
  /* bristles: numero di setole nella punta (lasciano le righe del pennello vero) · bristleBase: quanto colore pieno c'è sotto le setole
     follow: la punta piatta gira seguendo il tratto · rotate: la punta gira a caso (pastelli) */
  B.list = [
    { id: 'marker', group: 'colorare', name: 'Pennarello', hint: 'Colore pieno e bordi netti', size: 30, min: 4, max: 260, opacity: 1, spacing: 0.06, hard: 0.94, flow: 1, pSize: 0.35, pFlow: 0 },
    { id: 'cpencil', group: 'colorare', name: 'Matita colorata', hint: 'Strato su strato, come le matite vere', size: 26, min: 3, max: 140, opacity: 1, spacing: 0.09, hard: 0.55, flow: 0.42, pSize: 0.2, pFlow: 0.6, grain: { amount: 0.82, cell: 1.4, contrast: 2.6 } },
    { id: 'crayon', group: 'colorare', name: 'Pastello a cera', hint: 'Ruvido, come sulla carta', size: 46, min: 8, max: 220, opacity: 1, spacing: 0.08, hard: 0.86, flow: 0.8, pSize: 0.2, pFlow: 0.4, rotate: true, tipNoise: 0.5, grain: { amount: 0.92, cell: 3.2, contrast: 3.2 } },
    { id: 'high', group: 'colorare', name: 'Evidenziatore', hint: 'Scurisce il colore sotto: ottimo per le ombre', size: 64, min: 10, max: 300, opacity: 0.4, spacing: 0.05, hard: 0.92, flow: 1, pSize: 0, pFlow: 0, blend: 'multiply' },
    { id: 'brush', group: 'dipingere', name: 'Pennello', hint: 'Si assottiglia come un pennello vero', size: 40, min: 4, max: 320, opacity: 1, spacing: 0.05, hard: 0.7, flow: 0.9, pSize: 0.85, pFlow: 0.1, taper: true },
    { id: 'water', group: 'dipingere', name: 'Acquerello', hint: 'Morbido e trasparente, si sovrappone', size: 100, min: 16, max: 420, opacity: 0.8, spacing: 0.08, hard: 0.3, flow: 0.11, pSize: 0.3, pFlow: 0.3, grain: { amount: 0.22, cell: 4, contrast: 1.6 } },
    { id: 'tempera', group: 'dipingere', name: 'Tempera', hint: 'Pennello piatto, colore coprente', size: 64, min: 8, max: 360, opacity: 1, spacing: 0.04, hard: 0.8, flow: 0.85, pSize: 0.3, pFlow: 0.1, aspect: 0.42, angle: 90, follow: true, bristles: 44, bristleBase: 0.55 },
    { id: 'oil', group: 'dipingere', name: 'Olio', hint: 'Setole visibili, colore denso', size: 72, min: 10, max: 360, opacity: 1, spacing: 0.035, hard: 0.6, flow: 0.9, pSize: 0.4, pFlow: 0.1, bristles: 70, bristleBase: 0.34 },
    { id: 'dry', group: 'dipingere', name: 'Pennello asciutto', hint: 'Lascia vedere la carta tra le setole', size: 84, min: 10, max: 360, opacity: 1, spacing: 0.04, hard: 0.5, flow: 0.7, pSize: 0.3, pFlow: 0.5, bristles: 34, bristleBase: 0, grain: { amount: 0.5, cell: 2.4, contrast: 2.6 } },
    { id: 'air', group: 'dipingere', name: 'Aerografo', hint: 'Sfumature leggere', size: 150, min: 20, max: 520, opacity: 1, spacing: 0.08, hard: 0, flow: 0.05, pSize: 0, pFlow: 0.6 },
    { id: 'pencil', group: 'disegnare', name: 'Matita', hint: 'Tratto sottile con la grana della carta', size: 12, min: 2, max: 80, opacity: 1, spacing: 0.1, hard: 0.6, flow: 0.8, pSize: 0.25, pFlow: 0.5, grain: { amount: 0.72, cell: 1.6, contrast: 2.4 } },
    { id: 'ink', group: 'disegnare', name: 'Penna a inchiostro', hint: 'Linea nitida che si assottiglia', size: 10, min: 2, max: 70, opacity: 1, spacing: 0.04, hard: 0.96, flow: 1, pSize: 0.9, pFlow: 0, taper: true },
    { id: 'charcoal', group: 'disegnare', name: 'Carboncino', hint: 'Morbido e polveroso', size: 38, min: 6, max: 220, opacity: 1, spacing: 0.07, hard: 0.5, flow: 0.7, pSize: 0.3, pFlow: 0.6, rotate: true, tipNoise: 0.75, grain: { amount: 0.95, cell: 2.2, contrast: 3.4 } },
    { id: 'chalk', group: 'disegnare', name: 'Gessetto', hint: 'Largo e morbido, per fondi e sfumature', size: 76, min: 10, max: 320, opacity: 1, spacing: 0.07, hard: 0.7, flow: 0.75, pSize: 0.2, pFlow: 0.4, rotate: true, tipNoise: 0.35, grain: { amount: 0.8, cell: 5, contrast: 2.2 } },
    { id: 'calli', group: 'disegnare', name: 'Calligrafia', hint: 'Punta piatta, per scrivere', size: 24, min: 4, max: 140, opacity: 1, spacing: 0.035, hard: 0.92, flow: 1, pSize: 0.3, pFlow: 0, aspect: 0.26, angle: -40 },
    { id: 'glitter', group: 'effetti', name: 'Brillantini', hint: 'Puntini luccicanti', size: 60, min: 14, max: 260, opacity: 1, spacing: 0.22, hard: 1, flow: 1, pSize: 0.2, pFlow: 0, special: 'glitter' },
    { id: 'spray', group: 'effetti', name: 'Spruzzo', hint: 'Tante goccioline di colore', size: 120, min: 20, max: 420, opacity: 1, spacing: 0.14, hard: 1, flow: 0.6, pSize: 0, pFlow: 0.5, special: 'spray' },
    { id: 'smudge', group: 'effetti', name: 'Sfumino', hint: 'Trascina e mescola i colori vicini', size: 70, min: 12, max: 300, opacity: 0.8, spacing: 0.1, hard: 0.3, flow: 1, pSize: 0.2, pFlow: 0, special: 'smudge' }
  ];
  B.eraser = { id: 'eraser', name: 'Gomma', size: 56, min: 6, max: 420, opacity: 1, spacing: 0.06, hard: 0.85, flow: 1, pSize: 0.2, pFlow: 0 };
  B.eraserSoft = { id: 'eraser-soft', name: 'Gomma morbida', size: 90, min: 10, max: 420, opacity: 1, spacing: 0.07, hard: 0.1, flow: 0.35, pSize: 0.1, pFlow: 0.5 };
  B.currentEraser = () => (ADC.state.eraserSoft ? B.eraserSoft : B.eraser);
  B.byId = (id) => B.list.find((b) => b.id === id) || B.list[0];

  /* Impostazioni dell'utente per ogni pennello (dimensione e opacità) */
  B.settings = function (brush) {
    const set = ADC.state.brushSet;
    if (!set[brush.id]) set[brush.id] = { size: brush.size, opacity: brush.opacity };
    return set[brush.id];
  };

  /* ---------- Punte ---------- */
  const LEVELS = [24, 64, 160, 400];
  const tipCache = new Map();

  function makeTip(brush, color, res) {
    const { c, ctx: g } = ADC.canvas(res, res);
    const [r, gg, b] = ADC.hexToRgb(color);
    const rgba = (a) => `rgba(${r},${gg},${b},${a})`;
    const R = res / 2;
    g.save();
    g.translate(R, R);
    if (brush.aspect) { g.rotate((brush.angle || 0) * Math.PI / 180); g.scale(1, brush.aspect); }
    const hd = Math.min(brush.hard, 0.985);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, R);
    grad.addColorStop(0, rgba(1));
    if (hd > 0) grad.addColorStop(hd, rgba(1));
    const steps = 6;
    for (let k = 1; k <= steps; k++) {
      const t = k / steps, a = 1 - t;
      grad.addColorStop(Math.min(1, hd + (1 - hd) * t), rgba(hd > 0.5 ? a : a * a * (3 - 2 * a)));
    }
    g.fillStyle = grad;
    if (brush.bristles) {
      /* punta a setole: tanti puntini al posto del disco pieno, sempre negli stessi posti per lo stesso pennello */
      let seed = 0;
      for (let i = 0; i < brush.id.length; i++) seed = (seed * 31 + brush.id.charCodeAt(i)) >>> 0;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      if (brush.bristleBase) { g.globalAlpha = brush.bristleBase; g.beginPath(); g.arc(0, 0, R * 0.94, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < brush.bristles; i++) {
        const an = rnd() * 6.283, rr = Math.sqrt(rnd()) * R * 0.9, br = R * (0.045 + rnd() * 0.075);
        g.globalAlpha = 0.45 + rnd() * 0.55;
        g.beginPath(); g.arc(Math.cos(an) * rr, Math.sin(an) * rr, br, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
    } else { g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); }
    g.restore();
    if (brush.tipNoise) {
      const img = g.getImageData(0, 0, res, res), d = img.data;
      const cell = Math.max(2, res / 14), gn = Math.ceil(res / cell) + 1;
      const grid = new Float32Array(gn * gn);
      for (let i = 0; i < grid.length; i++) grid[i] = Math.random();
      for (let y = 0; y < res; y++) {
        for (let x = 0; x < res; x++) {
          const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
          const v = (grid[iy * gn + ix] * (1 - tx) + grid[iy * gn + ix + 1] * tx) * (1 - ty) +
            (grid[(iy + 1) * gn + ix] * (1 - tx) + grid[(iy + 1) * gn + ix + 1] * tx) * ty;
          const k = 1 - brush.tipNoise * ADC.clamp((0.62 - v) * 4, 0, 1);
          d[(y * res + x) * 4 + 3] *= k;
        }
      }
      g.putImageData(img, 0, 0);
    }
    return c;
  }

  /* Restituisce le punte (a più risoluzioni) per pennello e colore */
  B.tips = function (brush, color) {
    const key = brush.id + '|' + color;
    let t = tipCache.get(key);
    if (!t) {
      if (tipCache.size > 14) tipCache.clear();
      t = LEVELS.map((res) => ({ res, c: null }));
      t.get = function (d) {
        let lv = t[t.length - 1];
        for (const l of t) if (l.res >= d) { lv = l; break; }
        if (!lv.c) lv.c = makeTip(brush, color, lv.res);
        return lv.c;
      };
      tipCache.set(key, t);
    }
    return t;
  };

  /* ---------- Grana della carta ---------- */
  const grainCache = new Map();
  B.grain = function (brush, ctx) {
    if (!brush.grain) return null;
    let cv = grainCache.get(brush.id);
    if (!cv) {
      const S = 256, gr = brush.grain;
      const { c, ctx: g } = ADC.canvas(S, S);
      const img = g.createImageData(S, S), d = img.data;
      const gn = Math.max(4, Math.round(S / gr.cell));
      const grid = new Float32Array(gn * gn), fine = new Float32Array(S * S);
      for (let i = 0; i < grid.length; i++) grid[i] = Math.random();
      for (let i = 0; i < fine.length; i++) fine[i] = Math.random();
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const fx = (x / S) * gn, fy = (y / S) * gn, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
          const ix1 = (ix + 1) % gn, iy1 = (iy + 1) % gn;
          let v = (grid[iy * gn + ix] * (1 - tx) + grid[iy * gn + ix1] * tx) * (1 - ty) +
            (grid[iy1 * gn + ix] * (1 - tx) + grid[iy1 * gn + ix1] * tx) * ty;
          v = v * 0.75 + fine[y * S + x] * 0.25;
          v = ADC.clamp((v - 0.5) * gr.contrast + 0.56, 0, 1);
          const a = 1 - gr.amount * (1 - v);
          const j = (y * S + x) * 4;
          d[j] = d[j + 1] = d[j + 2] = 0; d[j + 3] = Math.round(a * 255);
        }
      }
      g.putImageData(img, 0, 0);
      cv = c;
      grainCache.set(brush.id, cv);
    }
    return ctx.createPattern(cv, 'repeat');
  };

  /* ---------- Brillantini ---------- */
  B.glitter = function (ctx, x, y, d, color) {
    const [h, s, v] = ADC.rgbToHsv(...ADC.hexToRgb(color));
    const n = Math.max(3, Math.round(d / 7));
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * 6.283, rad = Math.sqrt(Math.random()) * d * 0.5;
      const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      const roll = Math.random();
      let rgb;
      if (roll < 0.18) rgb = ADC.hsvToRgb(h, s * 0.15, 1);
      else rgb = ADC.hsvToRgb((h + (Math.random() - 0.5) * 24 + 360) % 360, ADC.clamp(s * (0.7 + Math.random() * 0.5), 0, 1), ADC.clamp(v * (0.6 + Math.random() * 0.6), 0, 1));
      ctx.fillStyle = `rgb(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0})`;
      const r = Math.max(0.8, d * (0.02 + Math.random() * 0.045));
      ctx.globalAlpha = 0.75 + Math.random() * 0.25;
      ctx.beginPath();
      if (roll < 0.18 && r > 1.6) {
        ctx.moveTo(px, py - r * 1.8); ctx.lineTo(px + r * 0.5, py - r * 0.5); ctx.lineTo(px + r * 1.8, py);
        ctx.lineTo(px + r * 0.5, py + r * 0.5); ctx.lineTo(px, py + r * 1.8); ctx.lineTo(px - r * 0.5, py + r * 0.5);
        ctx.lineTo(px - r * 1.8, py); ctx.lineTo(px - r * 0.5, py - r * 0.5); ctx.closePath();
      } else ctx.arc(px, py, r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- Spruzzo ---------- */
  B.spray = function (ctx, x, y, d, color, alpha) {
    const n = Math.max(6, Math.round(d * 0.5));
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * 6.283, rad = Math.pow(Math.random(), 0.75) * d * 0.5;
      ctx.globalAlpha = alpha * (0.35 + Math.random() * 0.65);
      const r = Math.max(0.6, d * (0.006 + Math.random() * 0.018));
      ctx.beginPath(); ctx.arc(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad, r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- Anteprima di un tratto (per il selettore dei pennelli) ---------- */
  B.preview = function (brush, canvas, color) {
    const g = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    const { c: tmp, ctx: t } = ADC.canvas(W, H);
    const soft = brush.special === 'smudge';
    const tips = brush.special && !soft ? null : B.tips(brush, color);
    const base = Math.min(H * 0.42, Math.max(5, brush.size * 0.32));
    let dist = 0, next = 0, px = 0, py = 0;
    const steps = 220;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = W * 0.08 + u * W * 0.84;
      const y = H / 2 + Math.sin(u * Math.PI * 2) * H * 0.2;
      if (i) dist += Math.hypot(x - px, y - py);
      px = x; py = y;
      if (dist < next) continue;
      const p = Math.sin(u * Math.PI);
      const dd = Math.max(1.2, base * (1 - brush.pSize * (1 - p)));
      next = dist + Math.max(0.5, brush.spacing * dd);
      if (brush.special === 'glitter') { B.glitter(t, x, y, dd, color); continue; }
      if (brush.special === 'spray') { B.spray(t, x, y, dd, color, brush.flow); continue; }
      t.globalAlpha = soft ? 0.12 * (1 - u * 0.8) : ADC.clamp(brush.flow * (1 - (brush.pFlow || 0) * (1 - p)), 0.01, 1);
      const tip = tips.get(dd);
      if (brush.rotate || brush.follow) {
        const a = brush.rotate ? Math.random() * 6.283 : Math.atan2(Math.cos(u * Math.PI * 2) * H * 0.2 * Math.PI * 2, W * 0.84), cs = Math.cos(a), sn = Math.sin(a);
        t.setTransform(cs, sn, -sn, cs, x, y); t.drawImage(tip, -dd / 2, -dd / 2, dd, dd); t.setTransform(1, 0, 0, 1, 0, 0);
      } else t.drawImage(tip, x - dd / 2, y - dd / 2, dd, dd);
    }
    t.globalAlpha = 1;
    const pat = B.grain(brush, t);
    if (pat) { t.globalCompositeOperation = 'destination-in'; t.fillStyle = pat; t.fillRect(0, 0, W, H); }
    g.globalAlpha = brush.opacity;
    g.drawImage(tmp, 0, 0);
    g.globalAlpha = 1;
  };
})();
