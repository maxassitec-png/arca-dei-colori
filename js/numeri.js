/* Arca dei Colori — colora con i numeri.
   I disegni di questo stile nascono già colorati (ogni forma ha il suo colore): da lì si ricava
   quale numero spetta a ogni zona. I numeri stanno su un foglio a parte e spariscono quando la zona è colorata. */
(function () {
  'use strict';
  const ADC = window.ADC, E = ADC.Engine;
  const Nm = (ADC.Numeri = { active: false });
  let pts = [], palette = [], timer = 0;

  Nm.stop = function () {
    clearTimeout(timer);
    Nm.active = false; pts = []; palette = [];
    if (E.hints) E.hints.ctx.clearRect(0, 0, E.hints.canvas.width, E.hints.canvas.height);
    if (ADC.UI) ADC.UI.numbers = null;
  };

  Nm.start = async function (drawing) {
    Nm.stop();
    const reg = E.regions, key = ADC.drawingKey(drawing.id);
    if (!reg || !key) return;
    const N = reg.N, labels = reg.labels;
    /* i colori del disegno, nell'ordine in cui compaiono */
    const cols = [];
    for (const m of key.match(/fill="#[0-9a-fA-F]{6}"/g) || []) { const c = m.slice(6, 13).toLowerCase(); if (c !== '#ffffff' && !cols.includes(c)) cols.push(c); }
    if (cols.length < 2) return;
    const rgb = cols.map((c) => ADC.hexToRgb(c));

    /* il disegno colorato, in piccolo, per leggere il colore di ogni zona */
    const K = 512;
    const img = await ADC.loadImage(ADC.svgUrl(key));
    const { ctx: kc } = ADC.canvas(K, K, true);
    kc.fillStyle = '#fff'; kc.fillRect(0, 0, K, K);
    kc.drawImage(img, 0, 0, K, K);
    const kd = kc.getImageData(0, 0, K, K).data;

    /* per ogni zona, il punto più lontano dai bordi: lì va il numero */
    const G = 512, step = N / G, lab = new Uint16Array(G * G), dist = new Int16Array(G * G).fill(-1), q = new Int32Array(G * G);
    for (let gy = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++) lab[gy * G + gx] = labels[Math.min(N - 1, Math.floor((gy + 0.5) * step)) * N + Math.min(N - 1, Math.floor((gx + 0.5) * step))];
    let qh = 0, qt = 0;
    for (let gy = 0; gy < G; gy++) {
      for (let gx = 0; gx < G; gx++) {
        const i = gy * G + gx, l = lab[i];
        if (gx === 0 || gy === 0 || gx === G - 1 || gy === G - 1 || lab[i - 1] !== l || lab[i + 1] !== l || lab[i - G] !== l || lab[i + G] !== l) { dist[i] = 0; q[qt++] = i; }
      }
    }
    while (qh < qt) {
      const i = q[qh++], d = dist[i] + 1, x = i % G;
      if (x > 0 && dist[i - 1] < 0) { dist[i - 1] = d; q[qt++] = i - 1; }
      if (x < G - 1 && dist[i + 1] < 0) { dist[i + 1] = d; q[qt++] = i + 1; }
      if (i >= G && dist[i - G] < 0) { dist[i - G] = d; q[qt++] = i - G; }
      if (i < G * G - G && dist[i + G] < 0) { dist[i + G] = d; q[qt++] = i + G; }
    }
    const best = new Int32Array(reg.count + 1).fill(-1);
    for (let i = 0; i < G * G; i++) { const l = lab[i]; if (l && (best[l] < 0 || dist[i] > dist[best[l]])) best[l] = i; }

    pts = [];
    for (let l = 1; l <= reg.count; l++) {
      const i = best[l];
      if (i < 0) continue;
      const gx = i % G, gy = (i / G) | 0, j = (gy * K + gx) * 4;
      const r = kd[j], g = kd[j + 1], b = kd[j + 2];
      if (r > 244 && g > 244 && b > 244) continue;                    // zona lasciata bianca: nessun numero
      let k = 0, bd = 1e9;
      for (let c = 0; c < rgb.length; c++) { const dd = (rgb[c][0] - r) ** 2 + (rgb[c][1] - g) ** 2 + (rgb[c][2] - b) ** 2; if (dd < bd) { bd = dd; k = c; } }
      if (bd > 5200) continue;                                         // colore non riconosciuto (bordo o sfumatura)
      pts.push({ x: (gx + 0.5) * step, y: (gy + 0.5) * step, r: dist[i] * step, k, done: false });
    }
    /* tiene solo i colori che hanno almeno una zona, e li numera da 1 */
    const used = [...new Set(pts.map((p) => p.k))].sort((a, b) => a - b);
    palette = used.map((k) => cols[k]);
    for (const p of pts) p.k = used.indexOf(p.k);
    Nm.active = pts.length > 0;
    Nm.refresh();
    /* si parte dal primo numero ancora da colorare, a tinta unita */
    if (Nm.active && ADC.UI) {
      const first = (ADC.UI.numbers || []).find((q) => q.left) || ADC.UI.numbers[0];
      ADC.state.fillStyle = 'solid';
      if (first) ADC.UI.setColor(first.color, { noRecent: true });
      ADC.UI.refreshOptions();
    }
  };

  /* ridisegna i numeri delle zone ancora da colorare */
  Nm.draw = function () {
    if (!Nm.active || !E.hints) return;
    const g = E.hints.ctx, N = E.hints.canvas.width, cur = ADC.state.color;
    g.clearRect(0, 0, N, N);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of pts) {
      if (p.done || p.r < 10) continue;
      const hot = palette[p.k] === cur;
      const size = Math.max(22, Math.min(120, p.r * 0.9));
      g.font = (hot ? '700 ' : '500 ') + size + 'px system-ui, sans-serif';
      g.fillStyle = hot ? '#0b1020' : 'rgba(70, 82, 110, .78)';
      g.fillText(String(p.k + 1), p.x, p.y + size * 0.04);
    }
  };
  /* controlla quali zone sono già colorate, aggiorna numeri e tavolozza */
  Nm.refresh = function () {
    if (!Nm.active) return;
    const left = new Array(palette.length).fill(0);
    for (const p of pts) { p.done = E.coverAt(p.x, p.y) > 0.5; if (!p.done) left[p.k]++; }
    Nm.draw();
    if (ADC.UI) { ADC.UI.numbers = palette.map((c, i) => ({ n: i + 1, color: c, left: left[i] })); ADC.UI.refreshColors(); }
    return left.reduce((a, b) => a + b, 0);
  };
  /* dopo ogni modifica, con un attimo di ritardo */
  Nm.changed = function () {
    if (!Nm.active) return;
    clearTimeout(timer);
    timer = setTimeout(Nm.refresh, 220);
  };
})();
