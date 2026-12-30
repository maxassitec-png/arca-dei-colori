/* Arca dei Colori — mattoncini per comporre i disegni al tratto (SVG 1000×1000).
   Ogni forma è chiusa e riempita di bianco: così copre ciò che sta dietro e crea zone pulite da colorare. */
(function () {
  'use strict';
  const ADC = window.ADC;
  const A = (ADC.Art = {});
  let uid = 0;
  const n = (v) => Math.round(v * 10) / 10;
  const PI = Math.PI;
  A.n = n;

  A.svg = function (body, o) {
    o = o || {};
    const sw = o.sw || 5;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">' +
      (o.defs ? '<defs>' + o.defs + '</defs>' : '') +
      '<rect width="1000" height="1000" fill="#fff"/>' +
      `<g fill="#fff" stroke="#111" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  };
  /* Numeri "a caso" ma sempre uguali per lo stesso seme: lo stesso disegno esce identico ogni volta.
     r() dà un numero fra 0 e 1; r.range(a, b), r.int(a, b) (estremi compresi), r.pick(lista), r.chance(p), r.shuffle(lista). */
  A.rng = function (seed) {
    let t = (seed >>> 0) || 1;
    const r = function () {
      t = (t + 0x6d2b79f5) >>> 0;
      let x = Math.imul(t ^ (t >>> 15), 1 | t);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (a, b) => a + (b - a) * r();
    r.int = (a, b) => Math.floor(a + (b - a + 1) * r());
    r.pick = (list) => list[Math.floor(r() * list.length)];
    r.chance = (p) => r() < p;
    r.shuffle = (list) => { const out = list.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
    return r;
  };
  A.path = (d, extra) => `<path d="${d}"${extra ? ' ' + extra : ''}/>`;
  A.open = (d, extra) => `<path d="${d}" fill="none"${extra ? ' ' + extra : ''}/>`;
  A.circle = (cx, cy, r, extra) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"${extra ? ' ' + extra : ''}/>`;
  A.ellipse = (cx, cy, rx, ry, rot, extra) =>
    `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"${rot ? ` transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})"` : ''}${extra ? ' ' + extra : ''}/>`;
  A.rect = (x, y, w, h, r, extra) =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ''}${extra ? ' ' + extra : ''}/>`;
  A.dot = (cx, cy, r) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="#111" stroke="none"/>`;
  A.poly = (pts, extra) => A.path('M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z', extra);
  A.thin = (body, sw) => `<g stroke-width="${sw || 3.2}">${body}</g>`;
  /* nastro: una linea spessa con il contorno (croci, bastoni, archi, corde) */
  A.band = (d, w, sw) =>
    `<path d="${d}" fill="none" stroke-width="${n(w + 2 * (sw || 5))}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${n(w)}"/>`;
  /* ritaglia un contenuto dentro una sagoma */
  A.clip = function (shapeD, body) {
    const id = 'k' + ++uid;
    return `<clipPath id="${id}"><path d="${shapeD}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
  };
  A.pol = (cx, cy, r, deg) => [cx + Math.cos((deg * PI) / 180) * r, cy + Math.sin((deg * PI) / 180) * r];

  /* Trasforma un tracciato (comandi assoluti M L C Q A Z) */
  A.tf = function (d, x, y, s, flip) {
    const f = flip ? -1 : 1;
    return d.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (m, cmd, args) => {
      if (cmd === 'Z') return 'Z';
      const v = args.trim().split(/[\s,]+/).map(Number), out = [];
      if (cmd === 'A') {
        for (let i = 0; i + 6 < v.length; i += 7) out.push(n(v[i] * s), n(v[i + 1] * s), v[i + 2] * f, v[i + 3], flip ? 1 - v[i + 4] : v[i + 4], n(x + f * v[i + 5] * s), n(y + v[i + 6] * s));
      } else for (let i = 0; i + 1 < v.length; i += 2) out.push(n(x + f * v[i] * s), n(y + v[i + 1] * s));
      return cmd + out.join(' ');
    });
  };
  /* "Penna" locale: disegna in coordinate proprie, poi sposta/scala/specchia */
  A.at = function (x, y, s, flip) {
    s = s || 1;
    const f = flip ? -1 : 1, X = (px) => x + f * px * s, Y = (py) => y + py * s;
    return {
      X, Y, s,
      path: (d, extra) => A.path(A.tf(d, x, y, s, flip), extra),
      open: (d, extra) => A.open(A.tf(d, x, y, s, flip), extra),
      band: (d, w) => A.band(A.tf(d, x, y, s, flip), w * s),
      circle: (cx, cy, r, extra) => A.circle(X(cx), Y(cy), r * s, extra),
      ellipse: (cx, cy, rx, ry, rot, extra) => A.ellipse(X(cx), Y(cy), rx * s, ry * s, (rot || 0) * f, extra),
      dot: (cx, cy, r) => A.dot(X(cx), Y(cy), r * s),
      d: (d) => A.tf(d, x, y, s, flip)
    };
  };

  /* ---------- Forme di base ---------- */
  A.scallop = function (cx, cy, rx, ry, count, bulge, rot) {
    const pts = [];
    for (let i = 0; i < count; i++) { const a = (rot || 0) + (i / count) * PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
    for (let i = 1; i <= count; i++) {
      const p = pts[i % count], q = pts[i - 1], r = Math.hypot(p[0] - q[0], p[1] - q[1]) * (bulge || 0.62);
      d += `A${n(r)} ${n(r)} 0 0 1 ${n(p[0])} ${n(p[1])}`;
    }
    return d + 'Z';
  };
  A.cloud = function (x, y, w) {
    const h = w * 0.36;
    return A.path(`M${n(x)} ${n(y)}a${n(h * 0.55)} ${n(h * 0.55)} 0 0 1 ${n(w * 0.12)} ${n(-h * 0.75)}a${n(w * 0.2)} ${n(w * 0.2)} 0 0 1 ${n(w * 0.36)} ${n(-h * 0.35)}a${n(w * 0.17)} ${n(w * 0.17)} 0 0 1 ${n(w * 0.3)} ${n(h * 0.2)}a${n(h * 0.62)} ${n(h * 0.62)} 0 0 1 ${n(w * 0.22)} ${n(h * 0.9)}Z`);
  };
  A.sun = function (cx, cy, r, rays, len) {
    rays = rays || 12; len = len || r * 0.7;
    let t = '';
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * PI * 2, w = (PI / rays) * 0.62;
      t += A.poly([[cx + Math.cos(a - w) * (r - 3), cy + Math.sin(a - w) * (r - 3)], [cx + Math.cos(a) * (r + len), cy + Math.sin(a) * (r + len)], [cx + Math.cos(a + w) * (r - 3), cy + Math.sin(a + w) * (r - 3)]]);
    }
    return t + A.circle(cx, cy, r);
  };
  A.star = function (cx, cy, R, r, pts, rot) {
    const out = [];
    for (let i = 0; i < pts * 2; i++) { const a = (rot || 0) + (i * PI) / pts - PI / 2, rr = i % 2 ? r : R; out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return A.poly(out);
  };
  /* raggi che partono da un punto e arrivano oltre il bordo: creano spicchi da colorare */
  A.rays = function (cx, cy, count, rotDeg, len, from) {
    let t = '';
    for (let i = 0; i < count; i++) {
      const a = ((rotDeg || 0) * PI) / 180 + (i / count) * PI * 2, f = from || 0;
      t += A.open(`M${n(cx + Math.cos(a) * f)} ${n(cy + Math.sin(a) * f)}L${n(cx + Math.cos(a) * (len || 1600))} ${n(cy + Math.sin(a) * (len || 1600))}`);
    }
    return t;
  };
  A.waves = function (y, amp, len, bottom, shift) {
    let d = `M${n(-len + (shift || 0))} ${n(y)}`;
    for (let x = -len + (shift || 0); x < 1000 + len; x += len) d += `q${n(len / 4)} ${n(-amp)} ${n(len / 2)} 0t${n(len / 2)} 0`;
    return A.path(d + `L1100 ${n(bottom)}L-100 ${n(bottom)}Z`);
  };
  A.cross = function (cx, top, w, h, arm, beam) {
    const b = (beam || w * 0.2) / 2, ay = top + h * 0.3, hw = (arm || w) / 2;
    return A.poly([[cx - b, top], [cx + b, top], [cx + b, ay - b], [cx + hw, ay - b], [cx + hw, ay + b], [cx + b, ay + b], [cx + b, top + h], [cx - b, top + h], [cx - b, ay + b], [cx - hw, ay + b], [cx - hw, ay - b], [cx - b, ay - b]]);
  };
  A.flower = function (x, y, r, stem) {
    let t = '';
    if (stem) t += A.open(`M${n(x)} ${n(y)}Q${n(x + stem * 0.12)} ${n(y + stem * 0.5)} ${n(x)} ${n(y + stem)}`) + A.ellipse(x + r * 0.9, y + stem * 0.6, r * 0.8, r * 0.35, -30);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 - PI / 2; t += A.circle(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48); }
    return t + A.circle(x, y, r * 0.36);
  };
  A.tree = function (x, y, s) {
    return A.path(`M${n(x - 16 * s)} ${n(y)}Q${n(x - 8 * s)} ${n(y - 50 * s)} ${n(x - 11 * s)} ${n(y - 100 * s)}L${n(x + 11 * s)} ${n(y - 100 * s)}Q${n(x + 8 * s)} ${n(y - 50 * s)} ${n(x + 16 * s)} ${n(y)}Z`) +
      A.path(A.scallop(x, y - 150 * s, 78 * s, 68 * s, 9));
  };
  A.palm = function (x, y, s, lean) {
    lean = lean || 0;
    const tx = x + lean * s, ty = y - 230 * s;
    let t = A.path(`M${n(x - 13 * s)} ${n(y)}Q${n(x - 10 * s + lean * s * 0.35)} ${n(y - 120 * s)} ${n(tx - 8 * s)} ${n(ty)}L${n(tx + 8 * s)} ${n(ty)}Q${n(x + 14 * s + lean * s * 0.35)} ${n(y - 120 * s)} ${n(x + 13 * s)} ${n(y)}Z`);
    for (let i = 1; i < 5; i++) { const yy = y - i * 44 * s, xx = x + lean * s * 0.4 * (i / 5) * 1.6; t += A.open(`M${n(xx - 11 * s)} ${n(yy)}Q${n(xx)} ${n(yy + 8 * s)} ${n(xx + 11 * s)} ${n(yy)}`); }
    for (const deg of [200, 235, 270, 305, 340]) {
      const a = (deg * PI) / 180, L = 120 * s, dx = Math.cos(a), dy = Math.sin(a);
      const ex = tx + dx * L, ey = ty + dy * L + 38 * s, mx = tx + dx * L * 0.5, my = ty + dy * L * 0.5;
      t += A.path(`M${n(tx)} ${n(ty)}Q${n(mx - dy * 30 * s)} ${n(my + dx * 30 * s - 26 * s)} ${n(ex)} ${n(ey)}Q${n(mx + dy * 8 * s)} ${n(my - dx * 8 * s + 14 * s)} ${n(tx)} ${n(ty)}Z`);
    }
    return t + A.circle(tx, ty, 12 * s);
  };

  /* ---------- Personaggi ---------- */
  function locks(hx, hy, rho, outK, botK, inK) {
    const R = 15, ox = R * outK, by = hy + R * botK, ix = R * inK;
    return `M${hx - rho} ${hy}A${rho} ${rho} 0 0 1 ${hx + rho} ${hy}` +
      `C${hx + ox} ${hy + R * 0.9} ${hx + ox} ${by - R * 0.5} ${hx + ox - 3} ${by}` +
      `Q${hx + (ox + ix) / 2} ${by + 2.5} ${hx + ix} ${by - R * 0.45}` +
      `L${hx + ix * 0.9} ${hy + R * 0.55}L${hx - ix * 0.9} ${hy + R * 0.55}L${hx - ix} ${by - R * 0.45}` +
      `Q${hx - (ox + ix) / 2} ${by + 2.5} ${hx - ox + 3} ${by}` +
      `C${hx - ox} ${by - R * 0.5} ${hx - ox} ${hy + R * 0.9} ${hx - rho} ${hy}Z`;
  }
  function cap(hx, hy, rho, a0, peakY, cx, cy) {
    const R = 15, r = (a0 * PI) / 180;
    const lx = hx - Math.cos(r) * rho, rx = hx + Math.cos(r) * rho, yy = hy + Math.sin(r) * rho;
    return `M${n(lx)} ${n(yy)}A${rho} ${rho} 0 ${a0 > 0 ? 1 : 0} 1 ${n(rx)} ${n(yy)}Q${hx + cx * R} ${hy + cy * R} ${hx} ${hy + peakY * R}Q${hx - cx * R} ${hy + cy * R} ${n(lx)} ${n(yy)}Z`;
  }
  function armGeo(side, spec) {
    const ang = (Array.isArray(spec) ? spec[0] : spec) * PI / 180, len = Array.isArray(spec) ? spec[1] : 30;
    const S = [side * 14, -63], dir = [side * Math.sin(ang), Math.cos(ang)];
    return { S, dir, len, W: [S[0] + dir[0] * len, S[1] + dir[1] * len], H: [S[0] + dir[0] * (len + 3.4), S[1] + dir[1] * (len + 3.4)] };
  }
  /* Posizione (assoluta) della mano: side = -1 sinistra di chi guarda, +1 destra */
  A.hand = function (o, side) {
    const s = (o.h || 300) / 100, g = armGeo(side, (o.arms || [12, 12])[side < 0 ? 0 : 1]);
    return [o.x + g.H[0] * s, o.y + g.H[1] * s];
  };
  A.head = function (o) { const s = (o.h || 300) / 100; return [o.x + (o.tilt || 0) * s, o.y - 85 * s, 15 * s]; };

  /* o: { x, y (piedi), h, hair:'long'|'short'|'none', beard:0|1|2, veil, cloth, band, halo, crown, wings,
          arms:[sx,dx] (gradi: 0 giù, 90 orizzontale, 180 su; oppure [gradi, lunghezza]),
          sash, drape:'l'|'r', stripes:n, hemBand, eyes:'closed', mouth:'none', hem, feet, tilt } */
  A.person = function (o) {
    const s = (o.h || 300) / 100, k = A.at(o.x, o.y, s, false);
    const hx = o.tilt || 0, hy = -85, R = 15, sy = -68, hem = o.hem || 25, id = 'c' + ++uid;
    let t = '';
    if (o.halo) t += k.circle(hx, hy, R * 1.62);
    if (o.wings) {
      for (const g of [-1, 1]) {
        t += k.path(`M${g * 6} ${sy + 12}C${g * 20} ${sy - 30} ${g * 40} ${sy - 62} ${g * 74} ${sy - 74}C${g * 81} ${sy - 50} ${g * 77} ${sy - 30} ${g * 67} ${sy - 14}Q${g * 71} ${sy - 2} ${g * 58} ${sy + 2}Q${g * 62} ${sy + 14} ${g * 48} ${sy + 16}Q${g * 50} ${sy + 28} ${g * 36} ${sy + 28}Q${g * 36} ${sy + 38} ${g * 20} ${sy + 36}Q${g * 12} ${sy + 38} ${g * 6} ${sy + 12}Z`);
        t += k.open(`M${g * 14} ${sy + 2}C${g * 28} ${sy - 30} ${g * 44} ${sy - 52} ${g * 66} ${sy - 62}`) + k.open(`M${g * 18} ${sy + 16}C${g * 32} ${sy - 8} ${g * 46} ${sy - 24} ${g * 62} ${sy - 30}`);
      }
    }
    if (o.feet !== false) t += k.ellipse(-8, -1.5, 7, 3.6) + k.ellipse(8, -1.5, 7, 3.6);
    const robe = `M-17 ${sy}C-19 ${sy + 25} ${-hem + 1} -28 ${-hem} -3Q0 3 ${hem} -3C${hem - 1} -28 19 ${sy + 25} 17 ${sy}Q0 ${sy - 6} -17 ${sy}Z`;
    t += k.path(robe);
    let deco = '';
    if (o.stripes) for (let i = 1; i < o.stripes; i++) { const bx = -hem - 2 + (i * (2 * hem + 4)) / o.stripes; deco += k.open(`M${n(bx * 0.6)} ${sy - 6}L${n(bx)} 6`); }
    if (o.hemBand) deco += k.path('M-40 -13Q0 -7 40 -13L40 10L-40 10Z');
    if (o.drape) {
      const g = o.drape === 'r' ? -1 : 1;
      deco += k.path(`M${g * -19} ${sy - 8}L${g * -3} ${sy - 8}L${g * 30} -30L${g * 30} -8L${g * 14} -8Z`);
    }
    if (o.sash !== false) deco += k.path('M-30 -47Q0 -43 30 -47L30 -40.5Q0 -36.5 -30 -40.5Z');
    if (o.collar !== false && !o.beard) deco += k.open(`M-7 ${sy - 1}Q0 ${sy + 9} 7 ${sy - 1}`);
    if (deco) t += `<clipPath id="${id}">${k.path(robe)}</clipPath><g clip-path="url(#${id})">${deco}</g>` + k.open(robe);
    const hair = o.hair || 'none';
    if (o.veil) t += k.path(locks(hx, hy, R * 1.12, 1.62, 3.0, 0.72));
    else if (o.cloth) t += k.path(locks(hx, hy, R * 1.12, 1.42, 2.2, 0.72));
    else if (hair === 'long') t += k.path(locks(hx, hy, R * 1.05, 1.24, 2.1, 0.5));
    t += k.circle(hx, hy, R);
    if (o.veil) t += k.path(cap(hx, hy, R * 1.12, 16, -0.56, 0.84, -0.6));
    else if (o.cloth) {
      t += k.path(cap(hx, hy, R * 1.12, 6, -0.5, 0.82, -0.52));
      if (o.band !== false) t += k.path(`M${hx - 16.6} ${hy - 6.5}Q${hx} ${hy - 12.5} ${hx + 16.6} ${hy - 6.5}L${hx + 16.2} ${hy - 2.6}Q${hx} ${hy - 8.6} ${hx - 16.2} ${hy - 2.6}Z`);
    } else if (hair === 'long') t += k.path(cap(hx, hy, R * 1.05, 16, -0.84, 0.5, -0.34));
    else if (hair === 'short') t += k.path(cap(hx, hy, R * 1.05, -6, -0.4, 0.6, -0.5));
    if (o.beard) {
      const b = hy + R * (o.beard === 2 ? 2.4 : 1.5);
      t += k.path(`M${hx - 14.8} ${hy + 3.4}C${hx - 16.5} ${hy + 15} ${hx - 7.5} ${b} ${hx} ${b}C${hx + 7.5} ${b} ${hx + 16.5} ${hy + 15} ${hx + 14.8} ${hy + 3.4}C${hx + 11.5} ${hy + 9.6} ${hx + 6} ${hy + 8.8} ${hx} ${hy + 8}C${hx - 6} ${hy + 8.8} ${hx - 11.5} ${hy + 9.6} ${hx - 14.8} ${hy + 3.4}Z`);
    }
    let face = '';
    if (o.eyes === 'closed') face += k.open(`M${hx - 7.6} ${hy + 0.2}Q${hx - 5.4} ${hy + 2.6} ${hx - 3.2} ${hy + 0.2}`) + k.open(`M${hx + 3.2} ${hy + 0.2}Q${hx + 5.4} ${hy + 2.6} ${hx + 7.6} ${hy + 0.2}`);
    else t += k.dot(hx - 5.4, hy + 0.4, 1.4) + k.dot(hx + 5.4, hy + 0.4, 1.4);
    if (o.mouth !== 'none') face += o.beard ? k.open(`M${hx - 2.8} ${hy + 11.6}Q${hx} ${hy + 14} ${hx + 2.8} ${hy + 11.6}`) : k.open(`M${hx - 4} ${hy + 6.2}Q${hx} ${hy + 10} ${hx + 4} ${hy + 6.2}`);
    t += A.thin(face, Math.max(2.4, 1.15 * s));
    if (o.crown) t += k.path(`M${hx - 11} ${hy - 12}L${hx - 13.5} ${hy - 24}L${hx - 6} ${hy - 18}L${hx} ${hy - 26.5}L${hx + 6} ${hy - 18}L${hx + 13.5} ${hy - 24}L${hx + 11} ${hy - 12}Q${hx} ${hy - 15.5} ${hx - 11} ${hy - 12}Z`);
    if (o.arms !== false) {
      const arms = o.arms || [12, 12];
      [-1, 1].forEach((side, i) => {
        const g = armGeo(side, arms[i]), nx = -g.dir[1], ny = g.dir[0], a = 5.6, b = 7.2;
        const p1 = [g.S[0] + nx * a, g.S[1] + ny * a], p2 = [g.W[0] + nx * b, g.W[1] + ny * b];
        const p3 = [g.W[0] - nx * b, g.W[1] - ny * b], p4 = [g.S[0] - nx * a, g.S[1] - ny * a];
        t += k.circle(g.H[0], g.H[1], 4.4);
        t += k.path(`M${n(p1[0])} ${n(p1[1])}L${n(p2[0])} ${n(p2[1])}L${n(p3[0])} ${n(p3[1])}L${n(p4[0])} ${n(p4[1])}A${a} ${a} 0 0 0 ${n(p1[0])} ${n(p1[1])}Z`);
      });
    }
    return t;
  };

  /* ---------- Animali ---------- */
  A.sheep = function (x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    let t = '';
    for (const lx of [-36, -16, 14, 34]) t += k.path(`M${lx - 6} -34L${lx - 6} -4Q${lx} 2 ${lx + 6} -4L${lx + 6} -34Z`);
    t += k.circle(-60, -62, 9);
    t += k.path(A.scallop(0, -58, 60, 37, 12));
    t += k.ellipse(40, -92, 11, 6, -35);
    t += k.path('M52 -104C70 -108 82 -92 80 -74C78 -58 66 -50 56 -52C44 -54 38 -66 40 -82C41 -94 45 -102 52 -104Z');
    t += k.path(A.scallop(54, -103, 17, 10, 7));
    t += k.dot(66, -80, 2.8);
    t += A.thin(k.open('M70 -64Q74 -60 78 -64'), 3);
    return t;
  };
  A.lion = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = '';
    t += k.band('M52 -30C100 -20 108 -70 88 -96', 10);
    t += k.path(A.scallop(92, -108, 14, 16, 6));
    t += k.path('M-56 0C-78 -70 -46 -150 0 -150C46 -150 78 -70 56 0Z');
    t += k.path('M-34 0L-34 -74Q-22 -84 -10 -74L-10 0Z') + k.path('M10 0L10 -74Q22 -84 34 -74L34 0Z');
    t += k.ellipse(-22, -5, 17, 9) + k.ellipse(22, -5, 17, 9);
    t += k.path(A.scallop(0, -178, 80, 78, 13));
    t += k.circle(-44, -228, 16) + k.circle(44, -228, 16);
    t += k.circle(0, -176, 54);
    t += k.ellipse(0, -156, 25, 18);
    t += k.path('M-9 -168Q0 -172 9 -168Q0 -156 -9 -168Z', 'fill="#111"');
    t += A.thin(k.open('M0 -160L0 -152M-12 -148Q-6 -142 0 -152Q6 -142 12 -148'), 3);
    if (o.sleep) t += A.thin(k.open('M-28 -190Q-20 -183 -12 -190M12 -190Q20 -183 28 -190'), 3);
    else t += k.dot(-20, -190, 4) + k.dot(20, -190, 4);
    return t;
  };
  A.dove = function (x, y, s, flip, branch) {
    const k = A.at(x, y, s, flip);
    let t = '';
    t += k.path('M30 -34C34 -86 18 -128 -18 -150Q-32 -134 -14 -122Q-30 -108 -10 -96Q-22 -80 -2 -70C6 -56 12 -46 20 -34Z');
    t += k.path('M88 -34L118 -24L88 -14Z');
    t += k.path('M-100 10C-60 50 20 62 62 28C88 8 98 -12 94 -30C90 -52 66 -62 48 -52C34 -44 22 -34 6 -28C-30 -18 -70 -14 -100 -14C-120 -22 -150 -30 -168 -22Q-177 -10 -160 -2Q-179 6 -164 16Q-176 30 -156 34C-135 34 -115 22 -100 10Z');
    t += k.path('M14 -22C0 -80 -30 -128 -84 -140Q-97 -126 -82 -112Q-101 -100 -84 -86Q-100 -72 -80 -60Q-92 -44 -70 -36C-40 -22 -14 -4 8 6C26 4 30 -12 14 -22Z');
    t += A.thin(k.open('M-4 -34C-22 -66 -42 -92 -66 -108M0 -12C-22 -30 -42 -42 -62 -50'), 3);
    t += k.dot(66, -36, 4.2);
    if (branch) {
      t += k.open('M106 -24Q142 -36 160 -6');
      t += k.ellipse(126, -42, 15, 6.5, -40) + k.ellipse(148, -32, 15, 6.5, 12) + k.ellipse(162, -6, 15, 6.5, 70) + k.ellipse(136, -14, 13, 6, 62);
    }
    return t;
  };
  A.fish = function (x, y, s, flip) {
    const k = A.at(x, y, s, flip);
    return k.path('M-36 0L-70 -26L-60 0L-70 26Z') +
      k.path('M-42 0C-20 -30 26 -30 48 0C26 30 -20 30 -42 0Z') +
      A.thin(k.open('M4 -20Q-8 0 4 20M-14 -16Q-24 0 -14 16'), 3) + k.dot(28, -6, 3.4);
  };
})();
