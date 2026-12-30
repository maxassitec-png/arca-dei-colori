/* Arca dei Colori — riconoscimento delle zone chiuse di un disegno al tratto.
   Dal disegno (linee scure su bianco) ricava:
   - line:   canvas con le sole linee (nero con trasparenza), da mostrare sopra i colori
   - labels: per ogni pixel, il numero della zona a cui appartiene (anche sotto le linee,
             così il colore arriva fin sotto il tratto e non restano aloni bianchi)
   - bbox:   riquadro di ogni zona */
(function () {
  'use strict';
  const ADC = window.ADC;
  const R = (ADC.Regions = {});

  R.build = function (src, opts) {
    const N = src.width;
    const o = Object.assign({ lo: 0, hi: 255, thr: 100, minArea: Math.max(8, Math.round(40 * (N / 2048) * (N / 2048))) }, opts);
    const sctx = src.getContext('2d', { willReadFrequently: true });
    const img = sctx.getImageData(0, 0, N, N);
    const d = img.data, n = N * N;
    const dark = new Uint8Array(n);
    const span = Math.max(1, o.hi - o.lo);
    let anyLine = false;
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const lum = (d[j] * 77 + d[j + 1] * 151 + d[j + 2] * 28) >> 8;
      const k = ((255 - lum) * d[j + 3] / 255) | 0;
      dark[i] = k;
      let al = ((k - o.lo) * 255) / span;
      al = al < 0 ? 0 : al > 255 ? 255 : al;
      if (al > 128) anyLine = true;
      d[j] = 24; d[j + 1] = 22; d[j + 2] = 34; d[j + 3] = al;
    }
    const line = document.createElement('canvas');
    line.width = line.height = N;
    line.getContext('2d').putImageData(img, 0, 0);
    if (!anyLine) return { N, line, labels: null, count: 0, bbox: null };

    /* 1. zone connesse (per righe, con union-find) */
    const prov = new Int32Array(n);
    let parent = new Int32Array(1 << 16), next = 1;
    const find = (a) => {
      while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; }
      return a;
    };
    const thr = o.thr;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      let x = 0;
      while (x < N) {
        if (dark[row + x] >= thr) { x++; continue; }
        const s = x;
        while (x < N && dark[row + x] < thr) x++;
        let lab = 0;
        if (y > 0) {
          const up = row - N;
          let lastPl = 0;
          for (let xx = s; xx < x; xx++) {
            const pl = prov[up + xx];
            if (pl && pl !== lastPl) {
              lastPl = pl;
              const r = find(pl);
              if (!lab) lab = r;
              else if (r !== lab) {
                if (r < lab) { parent[lab] = r; lab = r; } else parent[r] = lab;
              }
            }
          }
        }
        if (!lab) {
          if (next >= parent.length) { const np = new Int32Array(parent.length * 2); np.set(parent); parent = np; }
          lab = next; parent[next] = next; next++;
        }
        for (let xx = s; xx < x; xx++) prov[row + xx] = lab;
      }
    }

    /* 2. aree, scarto dei frammenti minuscoli, numerazione compatta */
    const area = new Int32Array(next);
    for (let i = 0; i < n; i++) {
      const p = prov[i];
      if (p) { const r = find(p); prov[i] = r; area[r]++; }
    }
    let minArea = o.minArea, count = 0;
    for (;;) {
      count = 0;
      for (let r = 1; r < next; r++) if (area[r] >= minArea) count++;
      if (count <= 65000) break;
      minArea *= 2;
    }
    const map = new Int32Array(next);
    count = 0;
    for (let r = 1; r < next; r++) if (area[r] >= minArea) map[r] = ++count;
    const labels = new Uint16Array(n);
    for (let i = 0; i < n; i++) labels[i] = map[prov[i]];
    if (!count) return { N, line, labels: null, count: 0, bbox: null };

    /* 3. le zone si allargano sotto le linee fino a incontrarsi */
    const q = new Int32Array(n);
    let qh = 0, qt = 0;
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        if (!labels[i]) continue;
        if ((x > 0 && !labels[i - 1]) || (x < N - 1 && !labels[i + 1]) || (y > 0 && !labels[i - N]) || (y < N - 1 && !labels[i + N])) q[qt++] = i;
      }
    }
    while (qh < qt) {
      const i = q[qh++], l = labels[i], x = i % N;
      if (x > 0 && !labels[i - 1]) { labels[i - 1] = l; q[qt++] = i - 1; }
      if (x < N - 1 && !labels[i + 1]) { labels[i + 1] = l; q[qt++] = i + 1; }
      if (i >= N && !labels[i - N]) { labels[i - N] = l; q[qt++] = i - N; }
      if (i < n - N && !labels[i + N]) { labels[i + N] = l; q[qt++] = i + N; }
    }

    /* 4. riquadri */
    const bbox = new Int32Array((count + 1) * 4);
    for (let r = 0; r <= count; r++) { bbox[r * 4] = N; bbox[r * 4 + 1] = N; bbox[r * 4 + 2] = -1; bbox[r * 4 + 3] = -1; }
    for (let y = 0; y < N; y++) {
      const row = y * N;
      for (let x = 0; x < N; x++) {
        const b = labels[row + x] * 4;
        if (x < bbox[b]) bbox[b] = x;
        if (x > bbox[b + 2]) bbox[b + 2] = x;
        if (y < bbox[b + 1]) bbox[b + 1] = y;
        bbox[b + 3] = y;
      }
    }
    return { N, line, labels, count, bbox };
  };

  /* Disegna nella maschera (canvas) le zone indicate; restituisce il riquadro usato. */
  R.fillMask = function (reg, ids, maskCtx) {
    const N = reg.N, labels = reg.labels, bb = reg.bbox;
    const flag = new Uint8Array(reg.count + 1);
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (const id of ids) {
      flag[id] = 1;
      x0 = Math.min(x0, bb[id * 4]); y0 = Math.min(y0, bb[id * 4 + 1]);
      x1 = Math.max(x1, bb[id * 4 + 2]); y1 = Math.max(y1, bb[id * 4 + 3]);
    }
    if (x1 < x0 || y1 < y0) return null;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const img = maskCtx.createImageData(w, h);
    const dd = new Uint32Array(img.data.buffer);
    for (let y = 0; y < h; y++) {
      let i = (y0 + y) * N + x0, j = y * w;
      for (let x = 0; x < w; x++, i++, j++) if (flag[labels[i]]) dd[j] = 0xff000000;
    }
    maskCtx.putImageData(img, x0, y0);
    return { x: x0, y: y0, w, h };
  };
})();
