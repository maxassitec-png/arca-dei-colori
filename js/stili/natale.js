/* Arca dei Colori — stile Natale.
   In cima ci sono i mattoncini comuni alle feste (A.festa): figure con la tunica, animali, stalla, stella, rami…
   Li usa anche js/stili/pasqua.js, che quindi va caricato DOPO questo file. */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, n = A.n, PI = Math.PI;
  const F = (A.festa = {});
  const P = A.path, O = A.open, TH = A.thin, C = A.circle, E = A.ellipse;
  const NS = 'stroke="none"';
  F.rot = (body, deg, cx, cy) => `<g transform="rotate(${n(deg)} ${n(cx)} ${n(cy)})">${body}</g>`;

  /* =====================================================================
     FIGURE — proporzioni più naturali di A.person (circa cinque teste).
     o: { x, y (terra), h (altezza in piedi), flip, pose:'stand'|'sit'|'kneel', hd (testa più grande: bambini 1.4),
          hair:'short'|'long'|'curly'|'none', veil:true|'long', cloth, band, beard:0|1|2, halo, crown, turban, hat, beanie,
          wings:'up'|'down', mantle, arms:[sx,dx] ciascuno [a1,a2,l1,l2] (gradi: 0 giù, 90 di lato, 180 su; negativi = davanti al corpo),
          pray, sash, stripes, hemBand, drape:'l'|'r', yoke, legs (tunica corta e gambe), folds, eyes:'closed', look (-1..1), mouth:'none', feet, hem }
     Restituisce { all, pre (dietro + corpo), post (braccia + testa), back, body, arms, head, hl, hr (mani), hc (centro testa), R } */
  function wings(k, sy, type) {
    let t = '';
    for (const g of [-1, 1]) {
      if (type === 'down') {
        t += k.path(`M${g * 6} ${sy + 2}C${g * 22} ${sy - 24} ${g * 42} ${sy - 20} ${g * 46} ${sy + 4}C${g * 50} ${sy + 30} ${g * 46} ${sy + 54} ${g * 36} ${sy + 74}Q${g * 31} ${sy + 62} ${g * 26} ${sy + 64}Q${g * 24} ${sy + 52} ${g * 18} ${sy + 52}Q${g * 14} ${sy + 40} ${g * 6} ${sy + 30}Z`);
        t += k.open(`M${g * 10} ${sy + 2}C${g * 26} ${sy - 12} ${g * 38} ${sy + 2} ${g * 36} ${sy + 34}`);
      } else {
        t += k.path(`M${g * 6} ${sy + 14}C${g * 8} ${sy - 4} ${g * 18} ${sy - 24} ${g * 35} ${sy - 36}C${g * 41} ${sy - 33} ${g * 42} ${sy - 26} ${g * 40} ${sy - 20}Q${g * 44} ${sy - 13} ${g * 37} ${sy - 10}Q${g * 39} ${sy - 3} ${g * 32} ${sy - 1}Q${g * 34} ${sy + 6} ${g * 27} ${sy + 7}Q${g * 27} ${sy + 14} ${g * 20} ${sy + 14}Q${g * 18} ${sy + 20} ${g * 12} ${sy + 19}Q${g * 8} ${sy + 21} ${g * 6} ${sy + 14}Z`);
        t += k.open(`M${g * 9} ${sy + 8}C${g * 15} ${sy - 2} ${g * 25} ${sy - 14} ${g * 40} ${sy - 20}`);
        t += TH(k.open(`M${g * 32} ${sy - 1}L${g * 29} ${sy - 8}M${g * 27} ${sy + 7}L${g * 24} ${sy - 1}M${g * 20} ${sy + 14}L${g * 17} ${sy + 5}`), 3);
      }
    }
    return t;
  }

  /* testa: q è una penna centrata sul viso (raggio 9.5), sc la scala effettiva */
  const hairOf = (o) => o.hair || (o.veil || o.cloth ? '' : o.turban || o.hat || o.beanie || o.crown ? 'none' : 'short');
  function headBack(q, o) {
    const hair = hairOf(o);
    if (o.veil || o.cloth) return q.path('M0 -11.9C-8.6 -11.9 -12.7 -6 -12.5 1C-12.4 7 -14 12 -18 17.5C-19.6 20 -18 22.5 -15 22.5L15 22.5C18 22.5 19.6 20 18 17.5C14 12 12.4 7 12.5 1C12.7 -6 8.6 -11.9 0 -11.9Z');
    if (hair === 'long') return q.path('M0 -12.4C-9 -12.4 -12.6 -6 -12.4 1C-12.2 7 -14 11 -13.6 16Q-9 18 -6 14L6 14Q9 18 13.6 16C14 11 12.2 7 12.4 1C12.6 -6 9 -12.4 0 -12.4Z');
    if (hair === 'short') return q.path('M-8.3 3.4C-12.2 0 -12.6 -12.4 0 -12.4C12.6 -12.4 12.2 0 8.3 3.4Z');
    if (hair === 'curly') return q.path(A.scallop(0, -2.6, 11.4, 10.6, 11, 0.62, 0.3));
    return '';
  }
  function headFront(q, o, sc) {
    const lx = (o.look || 0) * 1.5, low = 'C8.9 3.6 5.8 9.6 0 9.6C-5.8 9.6 -8.9 3.6 ';
    let head = '', face;
    if (o.veil) face = 'M-7.7 -0.5C-7.7 -5.6 -4 -7.2 0 -7.2C4 -7.2 7.7 -5.6 7.7 -0.5C8.3 4.5 6 9.6 0 9.6C-6 9.6 -8.3 4.5 -7.7 -0.5Z';
    else if (o.cloth) face = 'M-8.4 -2.6Q0 -5.4 8.4 -2.6' + low + '-8.4 -2.6Z';
    else if (hairOf(o) === 'long') face = (o.fringe ? 'M-8.5 -2C-7.6 -5.8 -4 -7.6 -0.6 -6.2C3 -7.8 7.4 -6 8.5 -2' : 'M-8.5 -2Q-3.2 -4.4 0 -8.6Q3.2 -4.4 8.5 -2') + low + '-8.5 -2Z';
    else if (hairOf(o) === 'none') face = 'M-8.5 -2C-8.4 -7.5 -4.8 -9.6 0 -9.6C4.8 -9.6 8.4 -7.5 8.5 -2' + low + '-8.5 -2Z';
    else if (o.hair === 'curly') face = 'M-8.5 -2C-7.6 -5 -5.6 -6.6 -3.4 -5.4Q-1.8 -7.6 0 -5.6Q1.8 -7.6 3.4 -5.4C5.6 -6.6 7.6 -5 8.5 -2' + low + '-8.5 -2Z';
    else face = 'M-8.5 -2C-7.6 -5.8 -4 -7.6 -0.6 -6.2C3 -7.8 7.4 -6 8.5 -2' + low + '-8.5 -2Z';
    head += q.path(face);
    if (o.cloth && o.band !== false) head += q.path('M-11.2 -4.4Q0 -9.4 11.2 -4.4L10.6 -0.2Q0 -5 -10.6 -0.2Z');
    if (o.beard) {
      const b = o.beard === 2 ? 21.5 : 15.2, bm = o.beard === 2 ? 20 : 14.5;
      head += q.path(`M-8.7 0.8C-10.4 ${n(b * 0.45)} -7 ${bm} 0 ${b}C7 ${bm} 10.4 ${n(b * 0.45)} 8.7 0.8C7.4 4.6 4.6 5.8 2.4 5Q0 3.6 -2.4 5C-4.6 5.8 -7.4 4.6 -8.7 0.8Z`);
    }
    let ft = '';
    const thinW = Math.min(4.6, Math.max(2.2, 0.78 * sc));
    if (o.eyes === 'closed') ft += q.open(`M${-5.5 + lx} -0.9Q${-3.7 + lx} 1 ${-1.9 + lx} -0.9M${1.9 + lx} -0.9Q${3.7 + lx} 1 ${5.5 + lx} -0.9`);
    else head += q.dot(-3.7 + lx, -0.7, 1.12) + q.dot(3.7 + lx, -0.7, 1.12);
    if (sc >= 3) {
      if (!o.cloth && !o.turban && !o.hat && !o.beanie) ft += q.open(`M${-5.6 + lx} -3.5Q${-3.7 + lx} -4.5 ${-1.9 + lx} -3.6M${1.9 + lx} -3.6Q${3.7 + lx} -4.5 ${5.6 + lx} -3.5`);
      const g = lx < 0 ? -1 : 1;
      ft += q.open(`M${n(lx + g * 0.2)} 0.5Q${n(lx + g * 1.5)} 2.6 ${n(lx - g * 0.3)} 3`);
    }
    if (o.mouth === 'o') head += q.ellipse(lx, o.beard ? 8.2 : 6.3, 1.5, 1.9, 0, 'fill="#111" stroke="none"');
    else if (o.mouth !== 'none') ft += o.beard ? q.open(`M${-2 + lx} 7.6Q${lx} 9.2 ${2 + lx} 7.6`) : q.open(`M${-2.6 + lx} 5.5Q${lx} 7.6 ${2.6 + lx} 5.5`);
    head += TH(ft, thinW);
    if (o.crown) head += q.path('M-9.4 -5.6L-11.4 -17L-5.2 -12.2L0 -19.4L5.2 -12.2L11.4 -17L9.4 -5.6Q0 -9 -9.4 -5.6Z');
    if (o.turban) head += q.path('M-10.8 -3C-14.5 -10 -8 -18 0 -18C8 -18 14.5 -10 10.8 -3Q0 -8 -10.8 -3Z') + TH(q.open('M-10 -9.5Q0 -5.5 9 -13M-6 -15Q2 -11 11.5 -8.5'), thinW);
    if (o.hat) head += q.path('M-8.6 -6.4C-7.6 -16 -4 -21.5 0 -21.5C4 -21.5 7.6 -16 8.6 -6.4Z') + q.ellipse(0, -6.2, 15.5, 3.9);
    if (o.beanie) head += q.circle(0, -19.4, 3.8) + q.path('M-10.4 -4C-11.6 -14 -5 -18.4 0 -18.4C5 -18.4 11.6 -14 10.4 -4Z') + q.path('M-11.2 -6.8Q0 -10 11.2 -6.8L10.8 -1.6Q0 -4.8 -10.8 -1.6Z');
    return head;
  }
  /* solo la testa: (x, y) centro del viso, sc scala (raggio = 9.5·sc); o come per F.fig, più rot */
  F.head = function (x, y, sc, o) {
    o = o || {};
    const q = A.at(x, y, sc, o.flip), t = (o.halo ? q.circle(0, 0, 16.5) : '') + headBack(q, o) + headFront(q, o, sc);
    return o.rot ? F.rot(t, o.rot, x, y) : t;
  };

  F.fig = function (o) {
    const s = (o.h || 400) / 100, k = A.at(o.x, o.y, s, o.flip), hd = o.hd || 1, pose = o.pose || 'stand';
    const sy = -77 + (pose === 'sit' ? 21 : pose === 'kneel' ? 25 : 0) + (hd - 1) * 19;
    const R = 9.5 * hd, hx = o.tilt || 0, hy = sy - 2.5 - R;
    const q = A.at(k.X(hx), k.Y(hy), s * hd, o.flip);
    const hem = o.hem || 19, hw = 13.5, big = s >= 2.3;
    let back = '', body = '', arms = '', head = '';

    /* --- dietro: aureola, ali, mantello, sagoma dei capelli o del velo --- */
    if (o.halo) back += q.circle(0, 0, 16.5);
    if (o.wings) back += wings(k, sy, o.wings);
    const side = pose === 'kneel'
      ? `C-25 ${sy + 5} -29 ${sy + 14} -33 ${sy + 26}C-39 -16 -46 -11 -50 -5Q-42 0.5 -34 -4L18 -5Q23 -2 28 -6C27 -22 29 ${sy + 16} 25 ${sy + 5} 19 ${sy - 1}`
      : pose === 'sit'
        ? `C-25 ${sy + 5} -28 ${sy + 16} -28 ${sy + 30}C-30 -20 -28 -10 -30 -6L30 -6C28 -10 30 -20 28 ${sy + 30}C28 ${sy + 16} 25 ${sy + 5} 19 ${sy - 1}`
        : `C-25 ${sy + 5} -29 ${sy + 20} -30 -40C-30.5 -28 -31 -16 -32 -7Q-26 -3 -19 -6L19 -6Q26 -3 32 -7C31 -16 30.5 -28 30 -40C29 ${sy + 20} 25 ${sy + 5} 19 ${sy - 1}`;
    const H = (x, y) => n(hx + x * hd) + ' ' + n(hy + y * hd);
    if (o.veil === 'long') {
      back += k.path(`M${H(0, -11.9)}C${H(-8.6, -11.9)} ${H(-12.7, -6)} ${H(-12.5, 1)}C${H(-12.4, 8)} -15 ${sy - 5} -19 ${sy - 1}${side}C15 ${sy - 5} ${H(12.4, 8)} ${H(12.5, 1)}C${H(12.7, -6)} ${H(8.6, -11.9)} ${H(0, -11.9)}Z`);
    } else {
      if (o.mantle) back += k.path(`M-12 ${sy - 5}Q-16 ${sy - 4} -19 ${sy - 1}${side}Q16 ${sy - 4} 12 ${sy - 5}Z`);
      back += headBack(q, o);
    }
    /* --- corpo --- */
    if (o.legs) {
      body += k.ellipse(-8, -1, 7.4, 4.4) + k.ellipse(8, -1, 7.4, 4.4);
      body += k.path('M-12.5 -42L-11.5 -5Q-6.5 -1.5 -1.5 -5L-1 -42Z') + k.path('M1 -42L1.5 -5Q6.5 -1.5 11.5 -5L12.5 -42Z');
    } else if ((o.feet === undefined ? s >= 3.6 : o.feet) && pose !== 'kneel') body += k.ellipse(-7, 0.6, 5.6, 3.9) + k.ellipse(7, 0.6, 5.6, 3.9);
    let robe;
    const top = `Q0 ${sy - 7} ${-hw} ${sy}Z`;
    if (pose === 'kneel') robe = `M${-hw} ${sy}C-16.5 ${sy + 6} -16 ${sy + 18} -17 ${sy + 26}C-19 -16 -30 -10 -35 -3Q-20 2.5 -4 -1Q8 2 16 -2.5C17 -12 15.5 -20 15 ${sy + 22}C15.5 ${sy + 14} 16 ${sy + 5} ${hw} ${sy}` + top;
    else if (pose === 'sit') robe = `M${-hw} ${sy}C-16 ${sy + 5} -15 ${sy + 16} -15.5 ${sy + 22}C-19.5 ${sy + 25} -20.5 ${sy + 31} -19 ${sy + 36}C-17.5 -14 -18 -8 ${-hem} -3Q${n(-hem * 0.6)} 1.5 ${n(-hem * 0.3)} -1.5Q0 1.5 ${n(hem * 0.3)} -1.5Q${n(hem * 0.6)} 1.5 ${hem} -3C18 -8 17.5 -14 19 ${sy + 36}C20.5 ${sy + 31} 19.5 ${sy + 25} 15.5 ${sy + 22}C15 ${sy + 16} 16 ${sy + 5} ${hw} ${sy}` + top;
    else if (o.legs) robe = `M${-hw} ${sy}C-16 ${sy + 5} -15.5 ${sy + 20} -15 -52C-15.5 -46 -16.5 -42 -17.5 -37Q-9 -33.5 0 -36Q9 -33.5 17.5 -37C16.5 -42 15.5 -46 15 -52C15.5 ${sy + 20} 16 ${sy + 5} ${hw} ${sy}` + top;
    else robe = `M${-hw} ${sy}C-16 ${sy + 5} -15.5 ${sy + 20} -15 -50C-15.5 -32 ${n(-hem + 0.5)} -14 ${-hem} -3Q${n(-hem * 0.6)} 1.5 ${n(-hem * 0.3)} -1.5Q0 1.5 ${n(hem * 0.3)} -1.5Q${n(hem * 0.6)} 1.5 ${hem} -3C${n(hem - 0.5)} -14 15.5 -32 15 -50C15.5 ${sy + 20} 16 ${sy + 5} ${hw} ${sy}` + top;
    body += k.path(robe);
    let deco = '';
    const wy = pose === 'stand' ? -53 : sy + 19;
    if (o.stripes) for (let i = 1; i < o.stripes; i++) { const bx = -24 + (i * 48) / o.stripes; deco += k.open(`M${n(bx * 0.62)} ${sy - 8}L${n(bx)} 8`); }
    if (o.hemBand && pose !== 'kneel') deco += k.path(o.legs ? 'M-30 -45Q0 -41 30 -45L30 -20L-30 -20Z' : 'M-40 -13Q0 -8 40 -13L40 10L-40 10Z');
    if (o.drape) { const g = o.drape === 'r' ? -1 : 1; deco += k.path(`M${g * -20} ${sy - 9}L${g * -3} ${sy - 9}C${g * 8} ${sy + 12} ${g * 22} ${wy + 12} ${g * 34} ${wy + 26}L${g * 34} ${wy + 48}C${g * 18} ${wy + 34} ${g * -4} ${wy + 6} ${g * -20} ${sy + 16}Z`); }
    if (o.yoke) deco += k.path(`M-20 ${sy - 9}L20 ${sy - 9}L20 ${sy + 3}Q0 ${sy + 13} -20 ${sy + 3}Z`);
    if (o.sash !== false && !o.drape) deco += big ? k.path(`M-30 ${wy}Q0 ${wy + 3.4} 30 ${wy}L30 ${wy + 6.2}Q0 ${wy + 9.6} -30 ${wy + 6.2}Z`) : k.open(`M-30 ${wy + 2}Q0 ${wy + 5} 30 ${wy + 2}`);
    if (deco) body += A.clip(k.d(robe), deco) + k.open(robe);
    if (o.folds !== false && big && !o.stripes && !o.drape) {
      const f0 = wy + 14;
      if (pose === 'stand' && !o.legs) body += TH(k.open(`M-6.5 ${f0}C-7 -30 -8.5 -20 -9 ${o.hemBand ? -20 : -9}M5.5 ${f0 + 4}C6.5 -30 7.5 -22 8 ${o.hemBand ? -20 : -9}M0.5 ${f0 + 12}L0 ${o.hemBand ? -24 : -16}`), 3);
      else if (pose === 'sit') body += TH(k.open(`M-12 ${sy + 31}Q-6 ${sy + 27} -1 ${sy + 31}M1 ${sy + 31}Q6 ${sy + 27} 12 ${sy + 31}M-7 -24L-8 -9M7 -24L8 -9`), 3);
      else if (pose === 'kneel') body += TH(k.open(`M-10 ${sy + 34}C-14 -12 -20 -8 -26 -6M4 ${sy + 34}C4 -14 6 -10 7 -6`), 3);
    }
    /* --- braccia --- */
    const hand = [null, null];
    if (o.arms !== false) {
      if (o.pray) {
        arms += k.path(`M0 ${sy + 1.6}C-4.6 ${sy + 6} -4.8 ${sy + 12} -3 ${sy + 16}L0 ${sy + 22.5}L3 ${sy + 16}C4.8 ${sy + 12} 4.6 ${sy + 6} 0 ${sy + 1.6}Z`);
        for (const g of [-1, 1]) arms += k.path(`M${g * -16.5} ${sy + 2.5}C${g * -20.5} ${sy + 11} ${g * -21.5} ${sy + 23} ${g * -15} ${sy + 27.5}C${g * -10} ${sy + 28.5} ${g * -4} ${sy + 24} ${g * -0.2} ${sy + 21}L${g * -2.6} ${sy + 11}C${g * -5} ${sy + 13} ${g * -8} ${sy + 15} ${g * -10} ${sy + 15.5}C${g * -9} ${sy + 10} ${g * -8} ${sy + 5} ${g * -7} ${sy + 0.5}Q${g * -12} ${sy - 2.5} ${g * -16.5} ${sy + 2.5}Z`);
        hand[0] = hand[1] = [k.X(0), k.Y(sy + 6)];
      }
      const def = o.pray ? [] : (o.arms || [[8, 4], [8, 4]]);
      [-1, 1].forEach((g, i) => {
        const sp = def[i]; if (!sp) return;
        const a1 = (sp[0] * PI) / 180, a2 = ((sp.length > 1 ? sp[1] : sp[0]) * PI) / 180, l1 = sp[2] || 16, l2 = sp[3] || 15;
        const S = [g * 9.5, sy + 3], d1 = [g * Math.sin(a1), Math.cos(a1)], d2 = [g * Math.sin(a2), Math.cos(a2)];
        const El = [S[0] + d1[0] * l1, S[1] + d1[1] * l1], W = [El[0] + d2[0] * l2, El[1] + d2[1] * l2];
        const n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]], w0 = 5.6, w1 = 5.6, w2 = o.cuff || 6.6;
        let m = [n1[0] + n2[0], n1[1] + n2[1]]; const ml = Math.hypot(m[0], m[1]) || 1e-6;
        const md = Math.min((2 * w1) / ml, w1 * 1.7); m = [(m[0] / ml) * md, (m[1] / ml) * md];
        const pp = (b, v, f, d, t) => n(b[0] + v[0] * f + d[0] * t) + ' ' + n(b[1] + v[1] * f + d[1] * t);
        const dd = `M${pp(S, n1, w0, d1, 0)}L${pp(El, n1, w1, d1, -l1 * 0.3)}Q${pp(El, m, 1, d1, 0)} ${pp(El, n2, w1, d2, l2 * 0.3)}L${pp(W, n2, w2, d2, 0)}L${pp(W, n2, -w2, d2, 0)}` +
          `L${pp(El, n2, -w1, d2, l2 * 0.3)}Q${pp(El, m, -1, d1, 0)} ${pp(El, n1, -w1, d1, -l1 * 0.3)}L${pp(S, n1, -w0, d1, 0)}Q${pp(S, n1, -w0, d1, -w0)} ${pp(S, n1, 0, d1, -w0)}Q${pp(S, n1, w0, d1, -w0)} ${pp(S, n1, w0, d1, 0)}Z`;
        const hp = [W[0] + d2[0] * 3, W[1] + d2[1] * 3];
        hand[i] = [k.X(hp[0]), k.Y(hp[1])];
        if (!o.pray && o.hands !== false && s >= 2.3) arms += k.circle(hp[0], hp[1], 3.9);
        arms += k.path(dd);
      });
    }
    head += headFront(q, o, s * hd);
    return { all: back + body + arms + head, pre: back + body, post: arms + head, back, body, arms, head, hl: hand[0], hr: hand[1], hc: [k.X(hx), k.Y(hy)], R: R * s, s, sy: k.Y(sy) };
  };

  /* Bambino in fasce: la testa è in (x, y); il corpo va verso destra (o sinistra con flip); rot in gradi. */
  F.baby = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = '';
    if (o.halo) t += k.circle(0, 0, 17);
    t += k.path('M5 -9.5C22 -17 52 -13 61 0C52 13 22 17 5 9.5Z');
    if (!o.simple) t += k.open('M21 -13.6Q15.5 0 21 13.6M37 -13.4Q32 0 37 13.4') + TH(k.open('M48 -8Q45.5 0 48 8'), 3);
    t += k.circle(0, 0, 10.4);
    t += TH(k.open('M-5 -0.6Q-3.2 1.4 -1.4 -0.6M2.6 -0.6Q4.4 1.4 6.2 -0.6M-1.6 4.4Q0.6 6.4 2.8 4.4M-3 -9.8Q1 -7.4 0.4 -4.6'), Math.max(2.2, 0.8 * s));
    return o.rot ? F.rot(t, o.rot, x, y) : t;
  };

  /* ciuffo di paglia: sagoma con le punte */
  F.straw = function (cx, cy, rx, ry, seed, count) {
    const r = A.rng(seed || 7), m = count || 11;
    let d = `M${n(cx - rx)} ${n(cy)}`;
    for (let i = 0; i < m; i++) {
      const a0 = PI - (i / m) * PI, a1 = PI - ((i + 1) / m) * PI, am = (a0 + a1) / 2, f = 1 + (0.12 + r() * 0.3) * (0.25 + 0.75 * Math.sin(am));
      d += `Q${n(cx + Math.cos(a0) * rx * 0.98)} ${n(cy - Math.sin(am) * ry * 0.9)} ${n(cx + Math.cos(am) * rx * f)} ${n(cy - Math.sin(am) * ry * f - ry * 0.12)}Q${n(cx + Math.cos(am) * rx * 0.9)} ${n(cy - Math.sin(a1) * ry * 0.82)} ${n(cx + Math.cos(a1) * rx)} ${n(cy - Math.sin(a1) * ry * 0.84)}`;
    }
    return P(d + `L${n(cx + rx)} ${n(cy)}Q${n(cx)} ${n(cy + ry * 0.5)} ${n(cx - rx)} ${n(cy)}Z`);
  };

  /* mangiatoia vista di fronte: (x, y) = centro a terra; larga 200·s */
  F.manger = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, false);
    let t = k.band('M-62 -4L52 -92M62 -4L-52 -92', 13);
    t += F.straw(x, y - 104 * s, 88 * s, 40 * s, o.seed || 3, s < 0.8 ? 6 : 11);
    if (o.baby) t += F.baby(x - 44 * s, y - 128 * s, 1.75 * s, { halo: o.halo, rot: -5, simple: s < 0.8 });
    const box = 'M-100 -112L100 -112L84 -52L-84 -52Z';
    t += k.path(box) + (s < 0.8 ? '' : A.clip(k.d(box), k.open('M-120 -82L120 -82M-36 -112L-34 -82M34 -112L32 -82M-56 -82L-54 -52M0 -82L0 -52M56 -82L54 -52')) + k.open(box));
    return t;
  };

  /* stella di Betlemme: quattro punte lunghe e quattro corte */
  F.star = function (x, y, R, o) {
    o = o || {};
    let t = '';
    if (o.tail) {
      const L = o.tail[1] || R * 3.4;
      for (const [da, f, w] of [[-15, 0.8, 0.27], [15, 0.84, 0.27], [0, 1, 0.33]]) {
        const a = (((o.tail[0] || 200) + da) * PI) / 180, c = Math.cos(a), sn = Math.sin(a), hw = R * w;
        const pt = (d, off) => n(x + c * d - sn * off) + ' ' + n(y + sn * d + c * off);
        t += P(`M${pt(0, -hw)}Q${pt(L * f * 0.55, -hw * 1.15)} ${pt(L * f, 0)}Q${pt(L * f * 0.55, hw * 1.15)} ${pt(0, hw)}Z`);
      }
    }
    if (R < 70) {
      const pts = [];
      for (let i = 0; i < 16; i++) { const a = (i * PI) / 8 - PI / 2, rr = i % 4 === 0 ? R : i % 4 === 2 ? R * 0.66 : R * 0.4; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
      return t + A.poly(pts);
    }
    return t + A.star(x, y, R * 0.68, R * 0.22, 4, PI / 4) + A.star(x, y, R, R * 0.22, 4, 0) + C(x, y, R * 0.2);
  };
  F.stars = (list) => list.map(([x, y, r]) => A.star(x, y, r || 20, (r || 20) * 0.44, 5, 0)).join('');
  F.moon = (x, y, r) => P(`M${n(x - r * 0.1)} ${n(y - r)}A${n(r)} ${n(r)} 0 1 0 ${n(x + r * 0.62)} ${n(y + r * 0.8)}A${n(r * 0.8)} ${n(r * 0.8)} 0 1 1 ${n(x - r * 0.1)} ${n(y - r)}Z`);
  /* nuvola tonda chiusa */
  F.cloud = function (x, y, w, hh) {
    const h = hh || w * 0.34;
    return P(`M${n(x)} ${n(y)}C${n(x - w * 0.09)} ${n(y)} ${n(x - w * 0.1)} ${n(y - h * 0.55)} ${n(x + w * 0.04)} ${n(y - h * 0.52)}C${n(x + w * 0.06)} ${n(y - h * 1.05)} ${n(x + w * 0.3)} ${n(y - h * 1.15)} ${n(x + w * 0.38)} ${n(y - h * 0.78)}C${n(x + w * 0.5)} ${n(y - h * 1.35)} ${n(x + w * 0.76)} ${n(y - h * 1.1)} ${n(x + w * 0.76)} ${n(y - h * 0.6)}C${n(x + w * 0.96)} ${n(y - h * 0.72)} ${n(x + w * 1.04)} ${n(y - h * 0.05)} ${n(x + w * 0.9)} ${n(y)}Z`);
  };

  /* ---------- Animali ---------- */
  /* asino di profilo, muso a destra; (x, y) = terra sotto la pancia; al garrese è alto 84·s. o: { blanket, flip } */
  F.donkey = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = '';
    const leg = (lx, bend) => k.path(`M${lx - 6} -50L${lx - 7 + bend} -26L${lx - 5} -5L${lx - 6} 0L${lx + 6} 0L${lx + 5} -5L${lx + 5 + bend} -26L${lx + 8} -50Z`);
    t += leg(-30, 3) + leg(26, -2);
    t += k.path('M-51 -72C-63 -66 -66 -50 -61 -37C-68 -28 -63 -15 -55 -19C-52 -27 -54 -33 -55 -38C-58 -50 -56 -60 -49 -65Z');
    t += k.path('M57 -124C57 -143 63 -158 70 -158C73 -147 70 -132 64 -122Z');
    t += k.path('M20 -80Q15 -93 24 -95Q21 -107 30 -108Q29 -119 38 -119Q39 -129 48 -128L52 -118L30 -78Z');
    t += leg(-41, 3) + leg(37, -2);
    t += k.path('M-52 -64C-56 -78 -44 -85 -28 -84C-10 -83 8 -81 22 -85C30 -93 36 -106 42 -120C46 -129 58 -131 63 -123L85 -102C93 -96 92 -84 84 -82C76 -80 68 -86 62 -95C60 -85 58 -73 53 -62C52 -50 46 -42 36 -42L-34 -42C-46 -42 -50 -52 -52 -64Z');
    t += k.path('M47 -123C38 -141 41 -160 50 -163C57 -152 58 -136 56 -124Z');
    t += k.open('M75 -111Q69 -99 75 -86');
    t += k.dot(62, -112, 2) + k.dot(86, -94, 1.3);
    t += TH(k.open('M88 -86Q83 -85 80 -88M49 -134Q46 -146 50 -155'), 3);
    if (o.blanket) t += k.path('M-24 -87C-25 -70 -24 -60 -22 -54L14 -54C12 -64 12 -74 14 -85Q-5 -90 -24 -87Z') + k.open('M-23.5 -62L13 -62');
    return t;
  };
  /* testa dell'asino vista di fronte, con collo e spalle: (x, y) = centro del muso */
  F.donkeyHead = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = '';
    if (o.body !== false) t += k.path('M-46 96C-52 44 -30 6 0 6C30 6 52 44 46 96Z');
    for (const g of [-1, 1]) t += k.path(`M${g * 8} -26C${g * 20} -46 ${g * 22} -68 ${g * 14} -78C${g * 4} -66 ${g * 0} -46 ${g * 2} -28Z`) + TH(k.open(`M${g * 9} -36Q${g * 15} -54 ${g * 13} -66`), 3);
    t += k.path('M-14 -24C-17 -36 17 -36 14 -24C16 -8 14 10 12.5 22C10 37 -10 37 -12.5 22C-14 10 -16 -8 -14 -24Z');
    t += k.path(A.scallop(0, -31, 8.5, 6, 6, 0.62, 0.2));
    t += k.open('M-13 13Q0 7 13 13');
    t += k.dot(-9, -8, 2.2) + k.dot(9, -8, 2.2) + k.dot(-4.5, 24, 1.6) + k.dot(4.5, 24, 1.6);
    return t;
  };
  /* testa del bue vista di fronte, con le spalle */
  F.oxHead = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = '';
    if (o.body !== false) t += k.path('M-58 96C-66 40 -36 -4 0 -4C36 -4 66 40 58 96Z');
    for (const g of [-1, 1]) {
      t += k.path(`M${g * 15} -24C${g * 32} -24 ${g * 44} -38 ${g * 40} -58C${g * 33} -46 ${g * 24} -38 ${g * 11} -35Z`);
      t += k.path(`M${g * 19} -13C${g * 34} -22 ${g * 47} -15 ${g * 51} -5C${g * 41} 1 ${g * 29} 0 ${g * 20} -5Z`);
    }
    t += k.path('M-20 -20C-23 -34 23 -34 20 -20C24 -4 21 12 17 22C12 34 -12 34 -17 22C-21 12 -24 -4 -20 -20Z');
    t += k.path(A.scallop(0, -28, 16.5, 8, 8, 0.62, 0.1));
    t += k.ellipse(0, 21, 18, 13);
    t += k.dot(-11.5, -4, 2.3) + k.dot(11.5, -4, 2.3) + k.dot(-6.5, 20, 2.2) + k.dot(6.5, 20, 2.2);
    t += TH(k.open('M-5 27Q0 30 5 27'), 3);
    return t;
  };
  /* pecora di profilo, muso a destra; pose 'stand' | 'lie'; alta circa 62·s */
  F.sheep = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip), lie = o.pose === 'lie', by = lie ? -22 : -38;
    let t = '';
    if (!lie) {
      const leg = (lx) => s < 1.7 ? k.path(`M${lx - 2.6} -26L${lx - 2.6} -1L${lx + 2.6} -1L${lx + 2.6} -26Z`, 'fill="#111"') : k.path(`M${lx - 4.5} -26L${lx - 4} -3Q${lx} 0.5 ${lx + 4} -3L${lx + 4.5} -26Z`);
      t += leg(-12) + leg(22) + leg(-21) + leg(13);
    }
    if (s >= 1.5) t += k.circle(-31, by - 4, 6.5);
    t += k.path(A.scallop(0, by, 31, 21, 12, 0.6, 0.2));
    if (s >= 1.2) t += k.path(`M33 ${by - 17}C24 ${by - 24} 15 ${by - 21} 13 ${by - 13}C20 ${by - 10} 28 ${by - 11} 33 ${by - 17}Z`);
    t += k.path(`M30 ${by - 21}C40 ${by - 25} 50 ${by - 17} 50 ${by - 6}C50 ${by + 3} 43 ${by + 8} 36 ${by + 6}C28 ${by + 4} 25 ${by - 4} 26 ${by - 12}C26.5 ${by - 17} 28 ${by - 20} 30 ${by - 21}Z`);
    if (s >= 1.2) t += k.path(A.scallop(33, by - 22, 9.5, 6.5, 6, 0.62, 0.4));
    t += k.dot(41, by - 9, 1.9);
    t += TH(k.open(`M45 ${by + 0.5}Q47 ${by + 2.5} 49.5 ${by + 0.5}`), 2.6);
    if (lie) t += k.path(`M-6 ${by + 20}C-2 ${by + 14} 14 ${by + 14} 20 ${by + 19}Q22 ${by + 24} 16 ${by + 24}L-2 ${by + 24}Q-8 ${by + 24} -6 ${by + 20}Z`);
    return t;
  };
  /* cammello di profilo, muso a destra; gobba a 128·s. o: { saddle, flip } */
  F.camel = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = '';
    const leg = (lx, b) => k.path(`M${lx - 7} -72L${lx - 5 + b} -38L${lx - 4} -8L${lx - 7} 0L${lx + 8} 0L${lx + 5} -8L${lx + 5 + b} -38L${lx + 9} -72Z`);
    t += leg(-30, 2) + leg(31, -1);
    t += k.path('M-58 -88C-70 -82 -70 -62 -66 -50C-72 -42 -68 -32 -61 -36C-59 -44 -60 -48 -60 -52C-62 -64 -60 -76 -55 -82Z');
    t += leg(-46, 4) + leg(46, -3);
    t += k.path('M-58 -78C-62 -94 -50 -102 -36 -100C-28 -114 -15 -129 0 -129C15 -129 23 -114 31 -101C41 -99 50 -102 55 -110C60 -120 60 -136 62 -150C63 -160 70 -168 80 -168C91 -170 102 -164 104 -155C104 -148 97 -146 89 -146C83 -146 81 -141 81 -133C81 -116 79 -96 68 -82C62 -72 52 -66 40 -66L-40 -66C-52 -65 -56 -70 -58 -78Z');
    t += k.path('M68 -166C62 -176 64 -184 70 -186C75 -180 76 -172 74 -166Z');
    t += k.dot(86, -159, 1.9) + k.dot(101, -157, 1.2);
    t += TH(k.open('M103 -151Q97 -150 93 -152'), 3);
    if (o.saddle) {
      t += k.path('M-30 -106C-26 -126 -14 -137 0 -137C14 -137 24 -126 28 -106C30 -96 31 -88 30 -80L-32 -80C-33 -88 -32 -96 -30 -106Z');
      t += k.open('M-31.5 -92L30.5 -92');
      t += k.path('M-32 -80L30 -80L30 -64Q20 -54 10 -64Q0 -54 -10 -64Q-21 -54 -32 -64Z');
    }
    return t;
  };

  /* ---------- Case e paese ---------- */
  /* casa di Betlemme: (x, y) angolo in basso a sinistra. o: { dome, door, win:[...], roof:'flat'|'dome'|'step' } */
  F.casa = function (x, y, w, h, o) {
    o = o || {};
    let t = '';
    if (o.dome) t += P(`M${n(x + w * 0.14)} ${n(y - h)}A${n(w * 0.36)} ${n(w * 0.36)} 0 0 1 ${n(x + w * 0.86)} ${n(y - h)}Z`);
    t += A.rect(x, y - h, w, h);
    if (!o.dome && o.para !== false) t += O(`M${n(x)} ${n(y - h + 16)}L${n(x + w)} ${n(y - h + 16)}`);
    const ww = o.ww || 26, wh = o.wh || 38;
    if (o.door) { const dx = x + w * o.door - 19; t += P(`M${n(dx)} ${n(y)}L${n(dx)} ${n(y - 48)}A19 19 0 0 1 ${n(dx + 38)} ${n(y - 48)}L${n(dx + 38)} ${n(y)}Z`); }
    for (const [fx, fy] of o.win || []) { const wx = x + w * fx - ww / 2, wy = y - h * fy; t += P(`M${n(wx)} ${n(wy + wh / 2)}L${n(wx)} ${n(wy - wh / 2 + ww / 2)}A${ww / 2} ${ww / 2} 0 0 1 ${n(wx + ww)} ${n(wy - wh / 2 + ww / 2)}L${n(wx + ww)} ${n(wy + wh / 2)}Z`); }
    return t;
  };

  /* stalla di legno vista di fronte: (x, y) = centro a terra, w larghezza, h altezza dei pali */
  F.stable = function (x, y, w, h, o) {
    o = o || {};
    const hw = w / 2, ry = y - h, peak = ry - w * 0.3, ov = 56;
    let t = '';
    /* parete di fondo a tavole */
    const wall = `M${n(x - hw + 20)} ${n(y)}L${n(x - hw + 20)} ${n(ry)}L${n(x)} ${n(peak + 26)}L${n(x + hw - 20)} ${n(ry)}L${n(x + hw - 20)} ${n(y)}Z`;
    let pl = '';
    const m = o.planks || 7;
    for (let i = 1; i < m; i++) { const px = x - hw + 20 + (i * (w - 40)) / m; pl += O(`M${n(px)} ${n(y)}L${n(px)} ${n(peak)}`); }
    t += P(wall) + A.clip(wall, pl + O(`M${n(x - hw)} ${n(ry + 6)}L${n(x + hw)} ${n(ry + 6)}`)) + O(wall);
    /* pali e tetto */
    t += A.rect(x - hw, ry, 40, h) + A.rect(x + hw - 40, ry, 40, h);
    t += P(`M${n(x - hw - ov)} ${n(ry + 16)}L${n(x)} ${n(peak - 22)}L${n(x + hw + ov)} ${n(ry + 16)}L${n(x + hw + ov - 22)} ${n(ry + 52)}L${n(x)} ${n(peak + 30)}L${n(x - hw - ov + 22)} ${n(ry + 52)}Z`);
    t += O(`M${n(x)} ${n(peak - 22)}L${n(x)} ${n(peak + 30)}`);
    return t;
  };

  /* ---------- Paesaggio ---------- */
  /* curva morbida che passa per i punti dati */
  F.smooth = function (pts, closed) {
    const m = pts.length, g = (i) => (closed ? pts[(i + m) % m] : pts[Math.max(0, Math.min(m - 1, i))]);
    let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  };
  /* terreno: profilo morbido chiuso verso il basso */
  F.land = (pts, bottom) => P(F.smooth(pts) + `L${n(pts[pts.length - 1][0])} ${bottom || 1010}L${n(pts[0][0])} ${bottom || 1010}Z`);
  F.rock = (x, y, w, h) => P(`M${n(x - w / 2)} ${n(y)}C${n(x - w * 0.52)} ${n(y - h * 0.6)} ${n(x - w * 0.3)} ${n(y - h)} ${n(x - w * 0.05)} ${n(y - h)}C${n(x + w * 0.3)} ${n(y - h)} ${n(x + w * 0.5)} ${n(y - h * 0.55)} ${n(x + w / 2)} ${n(y)}Z`);
  F.tuft = (x, y, s) => P(A.tf('M-16 0Q-13 -16 -20 -28Q-7 -20 -4 -5Q-3 -24 2 -40Q9 -22 6 -5Q11 -18 21 -24Q15 -9 16 0Z', x, y, s || 1, false));
  F.cypress = (x, y, w, h) => A.rect(x - w * 0.1, y - h * 0.16, w * 0.2, h * 0.16 + 2) +
    P(`M${n(x)} ${n(y - h)}C${n(x - w * 0.36)} ${n(y - h * 0.78)} ${n(x - w * 0.62)} ${n(y - h * 0.3)} ${n(x - w * 0.3)} ${n(y - h * 0.12)}Q${n(x)} ${n(y - h * 0.06)} ${n(x + w * 0.3)} ${n(y - h * 0.12)}C${n(x + w * 0.62)} ${n(y - h * 0.3)} ${n(x + w * 0.36)} ${n(y - h * 0.78)} ${n(x)} ${n(y - h)}Z`);
  F.olive = function (x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-15 0C-9 -26 -22 -48 -9 -80L9 -80C3 -50 17 -30 16 0Z') + TH(k.open('M-3 -66C-8 -46 2 -30 0 -12'), 3) + k.path(A.scallop(0, -120, 68, 50, 11, 0.6, 0.2));
  };
  /* giglio visto di fianco: calice in (x, y), aperto verso l'alto */
  F.lily = function (x, y, s) {
    const k = A.at(x, y, s);
    return k.path('M-5 0C-8 -16 -16 -27 -34 -36C-28 -48 -16 -48 -10 -40C-8 -49 -4 -57 0 -65C4 -57 8 -49 10 -40C16 -48 28 -48 34 -36C16 -27 8 -16 5 0Z') +
      TH(k.open('M-8 -30C-6 -22 -4 -14 -3 -7M8 -30C6 -22 4 -14 3 -7'), 3);
  };
  /* lanterna: (x, y) = centro del fondo; alta 100·s con il manico */
  F.lantern = function (x, y, s) {
    const k = A.at(x, y, s);
    let t = k.open('M-10 -76C-12 -104 12 -104 10 -76') + k.path('M-20 -62L-12 -78L12 -78L20 -62Z') + k.path('M-17 -62L17 -62L15 -10L-15 -10Z');
    if (s >= 1.9) t += k.path('M-6 -10L-6 -27L6 -27L6 -10Z') + k.path('M0 -54C-8.5 -42 -7.5 -31 0 -27.5C7.5 -31 8.5 -42 0 -54Z');
    else t += k.path('M0 -54C-11 -40 -10 -24 0 -18C10 -24 11 -40 0 -54Z');
    return t + k.path('M-22 -10L22 -10L18 0L-18 0Z');
  };
  /* fuoco di bivacco: (x, y) = terra */
  F.fire = function (x, y, s) {
    const k = A.at(x, y, s);
    return k.band('M-48 -5L40 -24M48 -5L-40 -24', 12) +
      k.path('M0 -132C-14 -102 -46 -86 -38 -50C-34 -28 -18 -16 0 -16C18 -16 38 -30 38 -54C38 -70 27 -78 25 -94C15 -86 13 -74 11 -66C9 -90 6 -110 0 -132Z') +
      k.path('M0 -80C-8 -65 -19 -55 -15 -39C-13 -29 -7 -25 0 -25C8 -25 15 -31 15 -41C15 -53 4 -61 0 -80Z');
  };

  /* bastone del pastore con il ricciolo: (x, y0) in basso, y1 in alto; dir = +1 ricciolo a destra */
  F.crook = (x, y0, y1, dir, w) => A.band(`M${n(x)} ${n(y0)}L${n(x)} ${n(y1 + 34)}C${n(x)} ${n(y1 - 12)} ${n(x + (dir || 1) * 52)} ${n(y1 - 12)} ${n(x + (dir || 1) * 52)} ${n(y1 + 30)}`, w || 12);
  /* i doni dei Magi: (x, y) = centro della base. tipo 'oro' | 'incenso' | 'mirra' */
  F.gift = function (x, y, s, tipo) {
    const k = A.at(x, y, s);
    if (tipo === 'oro') return k.path('M-30 -34C-30 -58 30 -58 30 -34Z') + k.path('M-30 0L-30 -34L30 -34L30 0Z') + k.open('M-30 -18L30 -18') + k.circle(0, -18, 6.5);
    if (tipo === 'incenso') return k.path('M-12 0L-8 -10L8 -10L12 0Z') + k.path('M-22 -30C-22 -14 -12 -10 0 -10C12 -10 22 -14 22 -30Z') + k.path('M-22 -30C-20 -48 -8 -56 0 -56C8 -56 20 -48 22 -30Z') + k.circle(0, -61, 5.5) + k.open('M-22 -30L22 -30');
    return k.path('M-14 0C-28 -14 -26 -36 -12 -44L-10 -54L10 -54L12 -44C26 -36 28 -14 14 0Z') + k.path('M-13 -54C-13 -66 13 -66 13 -54Z') + k.open('M-23 -22Q0 -16 23 -22');
  };

  /* ---------- Motivi delle feste ---------- */
  /* come A.tf ma con la rotazione in gradi (solo comandi M L C Q Z) */
  F.tf = function (d, x, y, s, deg, flip) {
    const a = ((deg || 0) * PI) / 180, c = Math.cos(a), sn = Math.sin(a), f = flip ? -1 : 1;
    return d.replace(/([MLCQZ])([^MLCQZ]*)/g, (m, cmd, args) => {
      if (cmd === 'Z') return 'Z';
      const v = args.trim().split(/[\s,]+/).map(Number), out = [];
      for (let i = 0; i + 1 < v.length; i += 2) { const px = f * v[i] * s, py = v[i + 1] * s; out.push(n(x + px * c - py * sn), n(y + px * sn + py * c)); }
      return cmd + out.join(' ');
    });
  };
  F.put = (d, x, y, s, deg, flip) => P(F.tf(d, x, y, s, deg, flip));
  F.putO = (d, x, y, s, deg, flip) => O(F.tf(d, x, y, s, deg, flip));
  /* sagome lunghe 100, con la base nell'origine e la punta verso destra (la fiamma verso l'alto) */
  F.LEAF = 'M0 0C28 -24 66 -22 100 0C66 22 28 24 0 0Z';
  F.HOLLY = 'M0 0Q6 -14 18 -20Q24 -11 32 -13Q36 -25 48 -29Q54 -15 62 -15Q66 -24 78 -22Q82 -9 100 0Q82 9 78 22Q66 24 62 15Q54 15 48 29Q36 25 32 13Q24 11 18 20Q6 14 0 0Z';
  F.PETAL = 'M0 0C10 -30 60 -40 96 -14Q104 0 96 14C60 40 10 30 0 0Z';
  F.FLAME = 'M0 0C-22 -8 -26 -38 -10 -62C-6 -78 -2 -90 0 -100C2 -90 6 -78 10 -62C26 -38 22 -8 0 0Z';
  /* foglia con la nervatura */
  F.leaf = (x, y, len, deg, kind) => F.put(kind || F.LEAF, x, y, len / 100, deg) + TH(F.putO('M14 0L80 0', x, y, len / 100, deg), 3);
  /* fiocco di nastro: (x, y) = nodo */
  F.bow = function (x, y, s, noTails) {
    const k = A.at(x, y, s);
    let t = '';
    for (const g of [-1, 1]) {
      if (!noTails) t += k.path(`M${g * 6} 8C${g * 16} 34 ${g * 26} 58 ${g * 44} 82L${g * 24} 76L${g * 12} 92C${g * 8} 64 ${g * 2} 36 ${g * -4} 10Z`);
      t += k.path(`M${g * 8} 0C${g * 30} -40 ${g * 72} -36 ${g * 70} -4C${g * 72} 30 ${g * 30} 28 ${g * 8} 6Z`) + TH(k.open(`M${g * 22} 0C${g * 36} -13 ${g * 50} -13 ${g * 57} -4`), 3);
    }
    return t + k.path('M-12 -12Q0 -16 12 -12Q16 0 12 14Q0 18 -12 14Q-16 0 -12 -12Z');
  };
  /* candela: (x, y) = centro della base. o: { flame (altezza), drip } */
  F.candle = function (x, y, w, h, o) {
    o = o || {};
    const top = y - h, fh = o.flame || Math.max(64, w * 1.3), l = x - w / 2, r = x + w / 2;
    let t = P(`M${n(l)} ${n(y)}L${n(l)} ${n(top + 8)}Q${n(l)} ${n(top)} ${n(l + 8)} ${n(top)}L${n(r - 8)} ${n(top)}Q${n(r)} ${n(top)} ${n(r)} ${n(top + 8)}L${n(r)} ${n(y)}Z`);
    if (o.drip !== false && w >= 50) t += O(`M${n(l)} ${n(top + 24)}Q${n(x - w * 0.32)} ${n(top + 38)} ${n(x - w * 0.2)} ${n(top + 22)}Q${n(x - w * 0.06)} ${n(top + 6)} ${n(x + w * 0.04)} ${n(top + 34)}Q${n(x + w * 0.14)} ${n(top + 60)} ${n(x + w * 0.26)} ${n(top + 30)}Q${n(x + w * 0.36)} ${n(top + 12)} ${n(r)} ${n(top + 28)}`);
    t += O(`M${n(x)} ${n(top)}L${n(x)} ${n(top - 6)}`) + F.put(F.FLAME, x, top - 6, fh / 100);
    if (fh >= 96) t += F.put(F.FLAME, x, top - 6 - fh * 0.12, (fh / 100) * 0.46);
    return t;
  };
  /* campana: (x, y) = punto da cui pende; deg = inclinazione */
  F.bell = function (x, y, s, deg) {
    const k = A.at(x, y, s);
    const t = k.circle(0, 112, 14) + k.path('M-12 8C-14 -4 14 -4 12 8C30 12 38 30 40 52C42 74 46 90 70 104L-70 104C-46 90 -42 74 -40 52C-38 30 -30 12 -12 8Z') + k.open('M-50 86Q0 99 50 86');
    return deg ? F.rot(t, deg, x, y) : t;
  };
  /* abete a balze: (x, y) = base del tronco. o: { tip, garland, snow, parts } */
  F.fir = function (x, y, w, h, tiers, o) {
    o = o || {}; tiers = tiers || 4;
    const tw = Math.max(26, w * 0.1), th0 = h * 0.1, top = y - h, bot = y - th0, step = (bot - top) / (tiers + 0.6), ds = [];
    let t = A.rect(x - tw / 2, bot - 6, tw, th0 + 6);
    for (let i = 0; i < tiers; i++) {
      const yb = bot - i * step, yt = Math.max(top, yb - step * 1.75), H = yb - yt, half = (w / 2) * (1 - (i / tiers) * 0.7), m = Math.max(3, Math.round(half / (o.tip || 46)));
      let d = `M${n(x)} ${n(yt)}C${n(x - half * 0.22)} ${n(yt + H * 0.5)} ${n(x - half * 0.62)} ${n(yb - H * 0.2)} ${n(x - half)} ${n(yb)}`;
      for (let j = 0; j < m; j++) d += `Q${n(x - half + ((j + 0.5) * 2 * half) / m)} ${n(yb - step * 0.2)} ${n(x - half + ((j + 1) * 2 * half) / m)} ${n(yb)}`;
      d += `C${n(x + half * 0.62)} ${n(yb - H * 0.2)} ${n(x + half * 0.22)} ${n(yt + H * 0.5)} ${n(x)} ${n(yt)}Z`;
      ds.push(d); t += P(d);
      const g = i % 2 ? 1 : -1;
      if (o.garland) t += A.clip(d, O(`M${n(x - half - 10)} ${n(yb - step * (0.44 + g * 0.06))}Q${n(x)} ${n(yb - step * 0.12)} ${n(x + half + 10)} ${n(yb - step * (0.44 - g * 0.06))}`)) + O(d);
      if (o.snow) t += A.clip(d, O(`M${n(x - half)} ${n(yt + H * 0.62)}Q${n(x - half * 0.25)} ${n(yt + H * 0.3)} ${n(x)} ${n(yt + H * 0.56)}Q${n(x + half * 0.25)} ${n(yt + H * 0.3)} ${n(x + half)} ${n(yt + H * 0.62)}`)) + O(d);
    }
    return o.parts ? { all: t, tiers: ds, step, bot } : t;
  };
  /* pallina dell'albero: kind 0 fasce, 1 zigzag, 2 stella, 3 pois, 4 spicchi, 5 onde */
  F.bauble = function (x, y, r, kind, thread) {
    const c = `M${n(x - r)} ${n(y)}A${n(r)} ${n(r)} 0 1 0 ${n(x + r)} ${n(y)}A${n(r)} ${n(r)} 0 1 0 ${n(x - r)} ${n(y)}Z`;
    let p = '';
    const band = (f1, f2, b) => O(`M${n(x - r)} ${n(y + r * f1)}Q${n(x)} ${n(y + r * (f1 + b))} ${n(x + r)} ${n(y + r * f1)}M${n(x - r)} ${n(y + r * f2)}Q${n(x)} ${n(y + r * (f2 + b))} ${n(x + r)} ${n(y + r * f2)}`);
    if (kind === 1) {
      p += band(-0.36, 0.3, 0.12);
      let z = `M${n(x - r)} ${n(y + r * 0.3)}`;
      for (let i = 0; i < 6; i++) z += `L${n(x - r + ((i + 0.5) * 2 * r) / 6)} ${n(y - r * 0.26 + Math.sin(((i + 0.5) / 6) * PI) * r * 0.1)}L${n(x - r + ((i + 1) * 2 * r) / 6)} ${n(y + r * (0.3 + Math.sin(((i + 1) / 6) * PI) * 0.06))}`;
      p += O(z);
    } else if (kind === 2) p += band(-0.56, 0.5, 0.1) + A.star(x, y + r * 0.02, r * 0.42, r * 0.19, 5, 0);
    else if (kind === 3) { p += band(-0.5, 0.46, 0.1); for (const f of [-0.56, 0, 0.56]) p += C(x + r * f, y + r * (0.05 - Math.abs(f) * 0.08), r * 0.17); }
    else if (kind === 4) p += O(`M${n(x)} ${n(y - r)}L${n(x)} ${n(y + r)}M${n(x)} ${n(y - r)}C${n(x - r * 0.7)} ${n(y - r * 0.5)} ${n(x - r * 0.7)} ${n(y + r * 0.5)} ${n(x)} ${n(y + r)}M${n(x)} ${n(y - r)}C${n(x + r * 0.7)} ${n(y - r * 0.5)} ${n(x + r * 0.7)} ${n(y + r * 0.5)} ${n(x)} ${n(y + r)}`);
    else if (kind === 5) { for (const f of [-0.4, 0, 0.4]) p += O(`M${n(x - r)} ${n(y + r * f)}Q${n(x - r * 0.5)} ${n(y + r * (f - 0.22))} ${n(x)} ${n(y + r * f)}Q${n(x + r * 0.5)} ${n(y + r * (f + 0.22))} ${n(x + r)} ${n(y + r * f)}`); }
    else p += band(-0.3, 0.26, 0.14);
    let t = '';
    if (thread) t += O(`M${n(x)} ${n(y - r * 1.2)}L${n(x)} ${n(y - r * 1.2 - thread)}`);
    return t + A.rect(x - r * 0.24, y - r * 1.22, r * 0.48, r * 0.3, 4) + P(c) + A.clip(c, p) + O(c);
  };
  /* pacco regalo: (x, y) = angolo in basso a sinistra. o: { bow, pat: 'righe' | 'pois' | 'stelle' } */
  F.giftBox = function (x, y, w, h, o) {
    o = o || {};
    const lh = Math.min(46, h * 0.26), rw = Math.max(26, w * 0.16), cx = x + w / 2, by = y - h + lh;
    const box = `M${n(x)} ${n(y)}L${n(x)} ${n(by)}L${n(x + w)} ${n(by)}L${n(x + w)} ${n(y)}Z`;
    let pat = '';
    const sw = (w - rw) / 2;
    if (o.pat === 'righe') for (let yy = y - 44; yy > by + 26; yy -= 44) pat += O(`M${n(x)} ${n(yy)}L${n(x + w)} ${n(yy)}`);
    else if (o.pat === 'pois' || o.pat === 'stelle') {
      for (const px of [x + sw / 2, x + w - sw / 2]) for (let yy = y - 40; yy > by + 30; yy -= 62) pat += o.pat === 'pois' ? C(px, yy, Math.min(15, sw * 0.3)) : A.star(px, yy, Math.min(21, sw * 0.4), Math.min(9, sw * 0.17), 5, 0);
    }
    let t = P(box) + (pat ? A.clip(box, pat) + O(box) : '');
    t += A.rect(cx - rw / 2, by, rw, h - lh) + A.rect(x - 10, y - h, w + 20, lh, 5) + A.rect(cx - rw / 2, y - h, rw, lh);
    if (o.bow !== false) t += F.bow(cx, y - h - 4, Math.min(1.6, Math.max(0.85, w / 140)), true);
    return t;
  };
  /* fiocco di neve grande, fatto di nastri (una sola zona) */
  F.flake = function (x, y, r, w) {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3 + PI / 6, c = Math.cos(a), sn = Math.sin(a), q = (u, v) => n(x + c * u - sn * v) + ' ' + n(y + sn * u + c * v);
      d += `M${q(0, 0)}L${q(r, 0)}M${q(r * 0.52, 0)}L${q(r * 0.8, r * 0.28)}M${q(r * 0.52, 0)}L${q(r * 0.8, -r * 0.28)}`;
    }
    return A.band(d, w || r * 0.15) + C(x, y, r * 0.2);
  };
  /* renna di profilo, muso a destra; (x, y) = terra; al dorso è alta 86·s */
  F.deer = function (x, y, s, o) {
    o = o || {};
    const k = A.at(x, y, s, o.flip);
    let t = k.path('M-33 -52L-35 -3L-26 -3L-23 -52Z') + k.path('M19 -52L17 -3L26 -3L29 -52Z');
    t += k.band('M58 -140C56 -160 62 -176 74 -186M60 -160C68 -166 78 -166 84 -160', 6);
    t += k.path('M-47 -80C-58 -88 -62 -72 -52 -66Z');
    t += k.path('M-44 -54L-48 -26L-46 -3L-36 -3L-37 -26L-31 -54Z') + k.path('M30 -54L32 -26L30 -3L40 -3L41 -26L43 -54Z');
    t += k.path('M-50 -66C-55 -86 -38 -94 -18 -90C0 -87 14 -87 27 -91C33 -103 37 -115 41 -127C43 -137 54 -142 62 -138L84 -126C91 -122 90 -113 82 -111C74 -109 66 -113 60 -118C58 -104 59 -88 55 -76C53 -60 46 -50 34 -48C12 -42 -12 -42 -32 -47C-44 -50 -48 -56 -50 -66Z');
    t += k.path('M45 -132C36 -146 40 -157 48 -157C53 -149 53 -140 51 -132Z');
    t += k.band('M50 -140C44 -162 50 -180 62 -192M50 -164C42 -170 36 -178 34 -190', 6);
    return t + k.dot(66, -128, 2.2) + k.dot(86, -118, 2.6);
  };

  /* casetta con il tetto innevato: (x, y) = angolo in basso a sinistra della parete. o: { rh, chim, door, win:[...] } */
  F.cottage = function (x, y, w, h, o) {
    o = o || {};
    const rh = o.rh || w * 0.42, cx = x + w / 2, ty = y - h;
    let t = '';
    if (o.chim !== false) { const hx = x + w * (o.chim || 0.74); t += A.rect(hx - 18, ty - rh * 0.8, 36, rh * 0.64) + A.rect(hx - 25, ty - rh * 0.8 - 18, 50, 22, 9); }
    t += A.rect(x, ty, w, h);
    const roof = `M${n(x - 20)} ${n(ty + 6)}L${n(cx)} ${n(ty - rh)}L${n(x + w + 20)} ${n(ty + 6)}Z`;
    t += P(roof) + A.clip(roof, O(`M${n(x - 30)} ${n(ty - rh * 0.26)}Q${n(x + w * 0.25)} ${n(ty - rh * 0.64)} ${n(cx)} ${n(ty - rh * 0.32)}Q${n(x + w * 0.75)} ${n(ty - rh * 0.64)} ${n(x + w + 30)} ${n(ty - rh * 0.26)}`)) + O(roof);
    if (o.door !== false) { const dx = x + w * (o.door || 0.5); t += P(`M${n(dx - 23)} ${n(y)}L${n(dx - 23)} ${n(y - 56)}A23 23 0 0 1 ${n(dx + 23)} ${n(y - 56)}L${n(dx + 23)} ${n(y)}Z`); }
    for (const fx of o.win || []) { const wx = x + w * fx, wy = y - h * (o.wy || 0.56); t += A.rect(wx - 28, wy - 28, 56, 56, 4) + O(`M${n(wx)} ${n(wy - 28)}L${n(wx)} ${n(wy + 28)}M${n(wx - 28)} ${n(wy)}L${n(wx + 28)} ${n(wy)}`); }
    return t;
  };
  /* chiesetta con il campanile: (x, y) = terra, sotto la navata */
  F.church = function (x, y, s) {
    const k = A.at(x, y, s);
    let t = k.path('M-116 -330L-116 -354L-128 -354L-128 -364L-116 -364L-116 -378L-104 -378L-104 -364L-92 -364L-92 -354L-104 -354L-104 -330Z');
    t += k.path('M-150 0L-150 -230L-70 -230L-70 0Z') + k.path('M-162 -224L-110 -334L-58 -224Z');
    t += k.path('M-127 -146L-127 -184A17 17 0 0 1 -93 -184L-93 -146Z') + k.path('M-127 -54L-127 -92A17 17 0 0 1 -93 -92L-93 -54Z');
    t += k.path('M-70 0L-70 -130L134 -130L134 0Z') + k.path('M-86 -122L32 -216L150 -122Z');
    t += k.path('M9 0L9 -54A23 23 0 0 1 55 -54L55 0Z') + k.circle(32, -116, 18) + k.path('M-46 -38L-46 -78A14 14 0 0 1 -18 -78L-18 -38Z') + k.path('M82 -38L82 -78A14 14 0 0 1 110 -78L110 -38Z');
    return t;
  };

  /* ====================== DISEGNI ====================== */
  const D = [];
  const fig = F.fig, land = F.land;

  /* ---------- La storia di Natale ---------- */
  D.push({ id: 'natale-annunciazione', title: 'L’annuncio a Maria', level: 2, ref: 'Luca 1,26-38',
    text: 'L’angelo Gabriele annunciò a Maria che sarebbe diventata la madre di Gesù. E lei rispose: «Eccomi».',
    make() {
      let t = O('M-10 56L1010 56M-10 132L1010 132');
      for (let i = 0; i < 9; i++) { const x = 60 + i * 110; t += P(`M${x - 30} 94L${x} 74L${x + 30} 94L${x} 114Z`); }
      /* finestra con la colomba */
      const win = 'M440 500L440 292A110 110 0 0 1 660 292L660 500Z';
      t += P('M408 510L408 292A142 142 0 0 1 692 292L692 510Z') + P(win);
      t += A.clip(win, A.rays(550, 312, 12, 15, 600, 0) + C(550, 312, 84) + P(F.smooth([[420, 470], [490, 440], [560, 458], [630, 432], [680, 450]]) + 'L680 520L420 520Z'));
      t += O(win) + A.dove(562, 334, 0.4);
      t += A.rect(382, 508, 336, 32, 6);
      /* nicchia con la brocca */
      t += P('M790 470L790 336A66 66 0 0 1 922 336L922 470Z') + P('M832 470C816 446 824 420 842 410L840 392L872 392L870 410C888 420 896 446 880 470Z');
      /* pavimento */
      t += O('M-10 690L1010 690') + P('M-10 722L1010 722L1010 1010L-10 1010Z') + O('M-10 800L1010 800M-10 900L1010 900');
      for (const xb of [-500, -200, 100, 400, 700, 1000, 1300, 1600]) t += O(`M${n(500 + (xb - 500) * 0.42)} 722L${xb} 1010`);
      /* tavolino con i gigli */
      t += A.rect(498, 792, 22, 112) + A.rect(580, 792, 22, 112) + A.rect(476, 770, 148, 26, 5);
      t += P('M540 694C512 680 484 690 464 716C494 718 522 712 542 700Z') + P('M560 694C588 680 616 690 636 716C606 718 578 712 558 700Z');
      t += O('M550 690L550 622M542 690Q522 652 504 630M558 690Q578 652 596 630');
      t += F.lily(550, 624, 1.1) + F.rot(F.lily(504, 632, 1.05), -26, 504, 632) + F.rot(F.lily(596, 632, 1.05), 26, 596, 632);
      t += P('M526 770C508 742 516 712 534 700L532 686L568 686L566 700C584 712 592 742 574 770Z');
      /* l'angelo e Maria */
      t += fig({ x: 226, y: 902, h: 480, hair: 'curly', halo: true, wings: 'up', yoke: true, hemBand: true, arms: [[14, -70, 16, 13], [100, 155]], look: 1 }).all;
      t += fig({ x: 786, y: 905, h: 440, pose: 'kneel', flip: true, veil: 'long', halo: true, pray: true, eyes: 'closed' }).all;
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-sogno-giuseppe', title: 'Il sogno di Giuseppe', level: 2, ref: 'Matteo 1,18-24',
    text: 'In sogno un angelo disse a Giuseppe: «Non temere di prendere con te Maria: il bambino viene da Dio».',
    make() {
      let t = A.rays(700, 280, 14, 8, 1600, 0) + C(700, 280, 236);
      /* finestra con la luna */
      const win = 'M100 394L100 240A100 100 0 0 1 300 240L300 394Z';
      t += P('M68 422L68 240A132 132 0 0 1 332 240L332 422Z') + P(win) + A.clip(win, F.moon(176, 252, 54) + F.stars([[252, 200, 21], [236, 332, 20], [136, 352, 20]])) + O(win);
      t += A.rect(54, 420, 292, 30, 5);
      /* mensola */
      t += A.rect(70, 556, 280, 22, 4) + P('M112 556C98 532 106 506 122 496L120 482L152 482L150 496C166 506 174 532 160 556Z') + P('M204 520L300 520C300 542 286 556 268 556L236 556C218 556 204 542 204 520Z');
      /* l'angelo sulla nuvola */
      t += fig({ x: 700, y: 630, h: 480, hair: 'long', halo: true, wings: 'up', arms: [[58, 44, 16, 16], [16, -50]], look: -1, feet: false }).all;
      t += F.cloud(404, 610, 250, 86) + F.cloud(470, 652, 470, 150);
      /* Giuseppe che dorme */
      t += P('M-10 880L1010 880L1010 1010L-10 1010Z') + O('M-10 946L1010 946M180 880L180 946M520 880L520 946M840 880L840 946M340 946L340 1010M690 946L690 1010');
      t += P('M40 822Q500 808 960 822L976 912Q500 928 24 912Z');
      t += P('M60 736C100 700 320 700 360 736C374 770 374 806 360 836C320 852 100 852 60 836C46 806 46 770 60 736Z');
      const bl = 'M318 836C306 760 316 706 372 694C440 682 500 716 580 718C680 720 770 734 836 722C862 694 908 694 926 738C938 772 938 808 932 836Z';
      t += P(bl) + A.clip(bl, O('M436 650Q422 750 436 850M546 650Q532 750 546 850M656 650Q642 750 656 850M766 650Q752 750 766 850M850 650Q840 750 850 850')) + O(bl);
      t += C(536, 752, 21) + P('M352 706C400 690 478 716 522 736L510 770C468 758 408 750 356 750Z');
      t += F.head(226, 760, 5.4, { hair: 'short', beard: 1, eyes: 'closed', rot: -52 });
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-viaggio-betlemme', title: 'In viaggio verso Betlemme', level: 3, ref: 'Luca 2,1-5',
    text: 'Per il censimento Giuseppe e Maria partirono da Nazaret e salirono fino a Betlemme, la città di Davide.',
    make() {
      let t = F.stars([[80, 90, 24], [250, 90, 21], [400, 70, 22], [560, 130, 21], [70, 300, 21], [330, 300, 20], [660, 70, 22], [930, 60, 21], [470, 330, 20]]);
      t += F.moon(800, 150, 62) + F.cloud(120, 216, 190, 56);
      t += land([[-10, 452], [160, 404], [340, 440], [520, 404], [640, 424], [800, 404], [1010, 412]]);
      const o = { ww: 22, wh: 32 };
      t += F.casa(606, 424, 74, 92, Object.assign({ win: [[0.5, 0.56]] }, o)) + F.casa(672, 424, 92, 132, Object.assign({ dome: true, win: [[0.3, 0.6], [0.7, 0.6]] }, o)) +
        F.casa(756, 424, 62, 100, Object.assign({ win: [[0.5, 0.52]] }, o)) + F.casa(812, 424, 82, 156, Object.assign({ win: [[0.3, 0.68], [0.7, 0.68], [0.5, 0.36]] }, o)) +
        F.casa(888, 424, 80, 96, Object.assign({ dome: true, win: [[0.5, 0.52]] }, o));
      t += land([[-10, 566], [180, 506], [400, 548], [620, 474], [820, 502], [1010, 456]]);
      t += F.cypress(96, 540, 56, 170) + F.cypress(170, 520, 46, 130) + F.olive(500, 520, 0.95) + F.cypress(596, 492, 46, 130);
      t += P('M690 770C760 668 636 606 700 540C730 508 760 486 792 474L818 480C792 498 770 520 752 550C722 612 866 664 846 780Z');
      t += land([[-10, 806], [200, 776], [450, 796], [700, 764], [1010, 786]]);
      for (const [x, y, rx, ry] of [[110, 946, 36, 22], [520, 962, 32, 19], [628, 934, 26, 17], [900, 960, 34, 20], [40, 990, 30, 18], [760, 980, 28, 17]]) t += E(x, y, rx, ry);
      t += F.tuft(64, 880, 1.3) + F.tuft(700, 962, 1.2) + F.tuft(966, 900, 1.25) + F.tuft(250, 980, 1.1);
      /* l'asino con Maria */
      t += F.donkey(350, 905, 3, { blanket: true });
      t += P('M196 672C184 632 214 600 250 606C286 600 302 640 292 676Q244 694 196 672Z') + O('M232 607Q250 594 266 608');
      t += fig({ x: 348, y: 782, h: 380, pose: 'sit', veil: true, halo: true, arms: [[10, -50], [10, -60]], look: 1 }).all;
      /* Giuseppe */
      const g = fig({ x: 790, y: 905, h: 430, cloth: true, beard: 1, mantle: true, arms: [[22, 52], [16, 72]], look: -1 });
      t += O(`M610 642Q624 700 ${n(g.hl[0])} ${n(g.hl[1])}`);
      t += g.pre + A.band(`M${n(g.hr[0])} 908L${n(g.hr[0])} 440`, 12) + g.post;
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-locanda', title: 'Non c’è posto alla locanda', level: 3, ref: 'Luca 2,7',
    text: 'A Betlemme Giuseppe bussò a molte porte, ma per loro non c’era posto nell’alloggio.',
    make() {
      let t = F.star(300, 118, 68, { tail: [200, 250] });
      t += F.stars([[70, 250, 21], [470, 70, 22], [520, 230, 20], [180, 300, 20]]);
      /* case in fondo */
      const o = { ww: 30, wh: 46 };
      t += F.casa(-10, 610, 150, 230, Object.assign({ win: [[0.35, 0.62], [0.75, 0.62]] }, o)) + F.casa(250, 610, 150, 270, Object.assign({ win: [[0.3, 0.72], [0.7, 0.72], [0.5, 0.4]] }, o)) +
        F.casa(128, 610, 134, 180, Object.assign({ dome: true, win: [[0.5, 0.56]] }, o)) + F.casa(388, 610, 186, 200, Object.assign({ win: [[0.3, 0.6], [0.7, 0.6]] }, o));
      t += P('M-10 610L560 610L560 892L1010 892L1010 1010L-10 1010Z');
      /* la locanda */
      const wall = 'M560 892L560 170L1010 170L1010 892Z';
      let st = O('M560 206L1010 206');
      for (let r = 0; r < 8; r++) { const y = 206 + r * 86; st += O(`M560 ${y}L1010 ${y}`); for (let x = 560 + (r % 2 ? 60 : 150); x < 1010; x += 180) st += O(`M${x} ${y}L${x} ${y + 86}`); }
      t += P(wall) + A.clip(wall, st) + O(wall);
      t += P('M616 892L616 524A154 154 0 0 1 924 524L924 892Z');
      for (let i = 1; i < 8; i++) { const a = PI + (i / 8) * PI; t += O(`M${n(770 + Math.cos(a) * 112)} ${n(524 + Math.sin(a) * 112)}L${n(770 + Math.cos(a) * 154)} ${n(524 + Math.sin(a) * 154)}`); }
      t += O('M616 524L660 524M880 524L924 524M616 646L660 646M880 646L924 646M616 768L660 768M880 768L924 768');
      t += P('M660 892L660 524A110 110 0 0 1 880 524L880 892Z');
      for (const x of [606, 934]) t += P(`M${x - 34} 330L${x - 34} 268A34 34 0 0 1 ${x + 34} 268L${x + 34} 330Z`);
      t += A.rect(600, 884, 340, 26, 4);
      /* insegna */
      t += A.band('M562 372L452 372', 10) + O('M476 378L476 404M536 378L536 404') + A.rect(452, 402, 108, 86, 8) + P('M494 474C482 458 488 440 498 434L497 422L515 422L514 434C524 440 530 458 518 474Z');
      /* selciato */
      for (const [x, y, rx, ry] of [[60, 968, 44, 20], [190, 990, 40, 18], [330, 962, 44, 20], [590, 972, 44, 20], [720, 990, 40, 18], [860, 966, 46, 20], [960, 992, 36, 16], [460, 992, 40, 16]]) t += E(x, y, rx, ry);
      /* l'asino con Maria, Giuseppe, l'oste */
      t += F.donkey(188, 925, 2.5, { blanket: true });
      t += fig({ x: 184, y: 831, h: 340, pose: 'sit', veil: true, halo: true, arms: [[10, -50], [10, -60]], eyes: 'closed' }).all;
      const g = fig({ x: 498, y: 928, h: 400, cloth: true, beard: 1, mantle: true, arms: [[10, 8], [48, 100]], look: 1 });
      t += O(`M404 702Q410 764 ${n(g.hl[0])} ${n(g.hl[1])}`) + g.all;
      const os = fig({ x: 778, y: 886, h: 400, hair: 'short', beard: 1, stripes: 5, sash: false, arms: [[60, 150], [30, 95]], look: -1 });
      t += os.pre + F.lantern(os.hl[0], os.hl[1] + 176, 1.75) + os.post;
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-bue-asinello', title: 'Il bue e l’asinello', level: 2, ref: 'Isaia 1,3',
    text: 'Nella stalla il bue e l’asinello aspettano accanto alla mangiatoia piena di paglia.',
    make() {
      let t = '';
      for (let i = 1; i < 8; i++) t += O(`M${i * 125} 100L${i * 125} 620`);
      t += A.rect(-10, 56, 1020, 50);
      t += A.rect(404, 160, 192, 180) + A.rect(428, 184, 144, 132) + F.star(500, 250, 52);
      t += O('M806 106L806 172') + F.lantern(806, 336, 1.65);
      t += F.oxHead(268, 474, 3.3) + F.donkeyHead(716, 486, 3.3);
      t += A.rect(-10, 606, 1020, 62) + A.rect(-10, 668, 1020, 88) + A.rect(-10, 756, 1020, 88);
      t += O('M250 668L250 756M740 668L740 756M150 756L150 844M500 756L500 844M860 756L860 844');
      t += A.rect(40, 560, 54, 300) + A.rect(906, 560, 54, 300);
      t += P('M-10 844L1010 844L1010 1010L-10 1010Z');
      t += F.straw(170, 962, 150, 120, 9, 9);
      t += P('M770 960L756 846L916 846L902 960Z') + O('M760 880L912 880M766 926L906 926') + O('M772 846C772 780 900 780 900 846');
      t += F.manger(500, 962, 1.75, { seed: 5 });
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'natale-maria-bambino', title: 'Maria con il Bambino', level: 2, ref: 'Luca 2,19',
    text: 'Maria teneva tra le braccia il suo bambino e custodiva ogni cosa nel suo cuore.',
    make() {
      let t = A.rays(500, 395, 16, 0, 1600, 0);
      t += C(500, 395, 372);
      t += F.stars([[80, 80, 30], [920, 80, 30], [70, 300, 22], [930, 300, 22], [190, 60, 21], [810, 60, 21]]);
      t += fig({ x: 500, y: 1330, h: 1050, veil: 'long', halo: true, arms: false, eyes: 'closed', folds: false, feet: false, tilt: -1.2, sash: false }).all;
      /* il braccio che fa da culla, il Bambino, le mani */
      t += P('M350 522C296 552 262 650 272 756C280 836 372 876 472 868C546 862 608 850 652 828L652 768C566 792 472 792 424 770C404 702 412 612 432 550Z');
      t += F.baby(400, 650, 5.2, { halo: true, rot: 18 });
      t += C(680, 796, 42) + C(566, 748, 40);
      t += P('M650 522C712 552 742 640 736 720C732 780 664 812 596 786L612 716C644 722 662 700 660 664C658 618 640 578 606 550Z');
      /* gigli in basso */
      for (const g of [-1, 1]) {
        const x = 500 + g * 400;
        t += O(`M${x} 1010L${x} 900M${x - g * 10} 1010Q${x - g * 40} 950 ${x - g * 62} 928`) + P(`M${x + g * 6} 1000C${x + g * 40} 960 ${x + g * 70} 960 ${x + g * 86} 990C${x + g * 60} 990 ${x + g * 30} 1000 ${x + g * 6} 1000Z`);
        t += F.lily(x, 902, 1.5) + F.rot(F.lily(x - g * 62, 930, 1.3), -g * 34, x - g * 62, 930);
      }
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'natale-sacra-famiglia', title: 'La Sacra Famiglia', level: 3, ref: 'Luca 2,6-7',
    text: 'Maria diede alla luce il suo figlio, lo avvolse in fasce e lo pose in una mangiatoia.',
    make() {
      let t = A.rays(500, 122, 8, 22.5, 1600, 0) + F.star(500, 122, 96);
      t += F.stars([[120, 110, 26], [300, 60, 22], [700, 60, 22], [880, 110, 26], [60, 300, 22], [940, 300, 22]]);
      t += land([[-10, 806], [250, 786], [500, 796], [750, 786], [1010, 806]]);
      t += F.stable(500, 884, 780, 400);
      t += F.oxHead(388, 566, 2.2) + F.donkeyHead(574, 566, 2.2);
      t += A.rect(150, 652, 700, 236) + O('M150 730L850 730M150 808L850 808M330 652L330 730M640 652L640 730M470 730L470 808M760 730L760 808M250 808L250 888M560 808L560 888');
      t += F.straw(500, 902, 360, 30, 4, 17);
      t += fig({ x: 286, y: 888, h: 400, pose: 'kneel', veil: 'long', halo: true, pray: true, eyes: 'closed' }).all;
      const g = fig({ x: 730, y: 888, h: 430, cloth: true, beard: 1, drape: 'r', arms: [[14, -40], [14, 8]], look: -1 });
      t += g.pre + A.band(`M${n(g.hr[0])} 892L${n(g.hr[0])} 450`, 12) + g.post;
      t += F.manger(500, 896, 1.2, { baby: true, halo: true });
      t += F.sheep(110, 968, 1.75, { pose: 'lie' }) + F.sheep(884, 972, 1.7, { flip: true });
      t += F.tuft(300, 985, 1.1) + F.tuft(690, 985, 1.1);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-mangiatoia', title: 'Il Bambino nella mangiatoia', level: 1, ref: 'Luca 2,12',
    text: '«Troverete un bambino avvolto in fasce, adagiato in una mangiatoia».',
    make() {
      let t = A.rays(500, 180, 12, 15, 1600, 0) + F.star(500, 180, 118);
      t += land([[-10, 826], [250, 806], [500, 816], [750, 806], [1010, 826]]);
      t += F.manger(500, 950, 3.3, { baby: true, halo: true });
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-angeli-cantano', title: 'Gli angeli cantano', level: 2, ref: 'Luca 2,13-14',
    text: '«Gloria a Dio nel più alto dei cieli e pace in terra agli uomini che egli ama».',
    make() {
      let t = A.rays(500, 108, 12, 15, 1600, 0) + F.star(500, 108, 84);
      t += F.stars([[90, 90, 26], [230, 200, 22], [770, 200, 22], [910, 90, 26], [60, 330, 22], [940, 330, 22]]);
      /* i tetti di Betlemme in basso */
      const o = { ww: 26, wh: 36, para: false };
      t += F.casa(-10, 1010, 150, 130, Object.assign({ win: [[0.35, 0.5], [0.75, 0.5]] }, o)) + F.casa(250, 1010, 170, 150, Object.assign({ win: [[0.3, 0.52], [0.7, 0.52]] }, o)) +
        F.casa(130, 1010, 130, 104, Object.assign({ dome: true, win: [[0.5, 0.5]] }, o)) + F.casa(560, 1010, 150, 150, Object.assign({ win: [[0.3, 0.52], [0.7, 0.52]] }, o)) +
        F.casa(410, 1010, 160, 110, Object.assign({ dome: true, win: [[0.5, 0.5]] }, o)) + F.casa(840, 1010, 180, 136, Object.assign({ win: [[0.3, 0.5], [0.7, 0.5]] }, o)) +
        F.casa(700, 1010, 150, 108, Object.assign({ dome: true, win: [[0.5, 0.5]] }, o));
      const c = fig({ x: 500, y: 716, h: 460, hair: 'long', halo: true, wings: 'up', yoke: true, pray: true, mouth: 'o', feet: false });
      t += c.all;
      t += P('M356 482C430 522 570 522 644 482L644 556C570 596 430 596 356 556Z') + TH(O('M400 520Q500 552 600 520'), 3);
      t += fig({ x: 212, y: 740, h: 400, hair: 'curly', halo: true, wings: 'up', hemBand: true, arms: [[10, 5], [50, 80]], mouth: 'o', look: 1, feet: false }).all;
      t += fig({ x: 788, y: 740, h: 400, hair: 'short', halo: true, wings: 'up', hemBand: true, arms: [[10, 5], [50, 80]], mouth: 'o', look: 1, flip: true, feet: false }).all;
      t += F.cloud(-60, 838, 430, 118) + F.cloud(640, 838, 430, 118) + F.cloud(290, 862, 440, 124);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-angelo-pastori', title: 'L’angelo appare ai pastori', level: 3, ref: 'Luca 2,8-12',
    text: 'Di notte un angelo apparve ai pastori: «Non temete, vi annuncio una grande gioia: oggi è nato per voi il Salvatore».',
    make() {
      let t = A.rays(290, 290, 16, 11.25, 1600, 0) + C(290, 290, 226);
      t += F.star(860, 120, 62) + F.stars([[620, 90, 22], [730, 250, 21], [960, 300, 21], [560, 300, 20]]);
      t += fig({ x: 290, y: 520, h: 400, hair: 'long', halo: true, wings: 'up', hemBand: true, arms: [[96, 150], [62, 96]], look: 1, feet: false }).all;
      t += F.cloud(120, 552, 340, 96);
      /* colline e Betlemme lontana */
      t += land([[-10, 620], [200, 590], [420, 610], [640, 530], [820, 500], [1010, 520]]);
      const o = { ww: 22, wh: 30 };
      t += F.casa(700, 512, 66, 76, Object.assign({ win: [[0.5, 0.55]] }, o)) + F.casa(760, 512, 80, 108, Object.assign({ dome: true, win: [[0.3, 0.6], [0.7, 0.6]] }, o)) + F.casa(834, 512, 62, 84, Object.assign({ win: [[0.5, 0.52]] }, o)) + F.casa(890, 512, 80, 120, Object.assign({ win: [[0.3, 0.64], [0.7, 0.64]] }, o));
      t += land([[-10, 690], [220, 640], [470, 676], [720, 610], [1010, 640]]);
      t += F.olive(120, 668, 1.15) + F.sheep(330, 700, 1.2) + F.sheep(560, 690, 1.1, { flip: true });
      t += land([[-10, 800], [300, 770], [600, 800], [1010, 760]]);
      /* i pastori */
      const a = fig({ x: 660, y: 944, h: 400, legs: true, cloth: true, beard: 1, mantle: true, arms: [[16, 50], [112, -150]], look: -1 });
      t += a.pre + F.crook(a.hl[0], 950, 520, -1) + a.post;
      t += fig({ x: 440, y: 950, h: 380, pose: 'kneel', hair: 'short', beard: 2, arms: [[112, 152], [36, -106]], look: -1, yoke: true }).all;
      t += fig({ x: 860, y: 956, h: 300, hd: 1.35, legs: true, hair: 'curly', arms: [[20, 30], [140, 168]], look: -1 }).all;
      t += F.sheep(150, 930, 1.9) + F.sheep(962, 880, 1.5, { flip: true }) + F.sheep(300, 990, 1.5, { pose: 'lie' });
      t += F.fire(560, 992, 0.62) + F.tuft(60, 990, 1.2) + F.tuft(770, 992, 1.1);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-pastori-cammino', title: 'I pastori in cammino', level: 3, ref: 'Luca 2,15',
    text: 'I pastori si dissero l’un l’altro: «Andiamo fino a Betlemme, vediamo quello che il Signore ci ha fatto conoscere».',
    make() {
      let t = F.star(790, 130, 78, { tail: [205, 330] });
      t += C(180, 230, 112) + C(150, 200, 26) + C(214, 262, 20) + C(160, 280, 15);
      t += F.stars([[400, 80, 22], [560, 200, 21], [950, 250, 22], [60, 420, 21], [360, 330, 21], [930, 60, 21]]) + F.cloud(420, 430, 200, 56);
      t += land([[-10, 540], [220, 490], [470, 530], [700, 470], [1010, 500]]);
      const o = { ww: 22, wh: 30 };
      t += F.casa(600, 500, 70, 80, Object.assign({ win: [[0.5, 0.55]] }, o)) + F.casa(664, 500, 86, 116, Object.assign({ dome: true, win: [[0.3, 0.6], [0.7, 0.6]] }, o)) + F.casa(744, 500, 64, 90, Object.assign({ win: [[0.5, 0.52]] }, o)) +
        F.casa(802, 500, 84, 140, Object.assign({ win: [[0.3, 0.68], [0.7, 0.68], [0.5, 0.34]] }, o)) + F.casa(880, 500, 90, 96, Object.assign({ dome: true, win: [[0.3, 0.52], [0.7, 0.52]] }, o));
      t += F.cypress(90, 530, 50, 150) + F.cypress(160, 516, 42, 116) + F.olive(430, 528, 0.85);
      t += land([[-10, 716], [200, 670], [450, 700], [700, 656], [1010, 690]]);
      /* i tre pastori */
      const c = fig({ x: 250, y: 880, h: 300, hd: 1.35, legs: true, hair: 'curly', arms: [[10, 5], [18, 68]], look: 1 });
      t += c.pre + F.crook(c.hr[0], 884, 560, 1, 11) + c.post;
      const b = fig({ x: 500, y: 872, h: 390, legs: true, hat: true, beard: 2, mantle: true, arms: [[14, -62], [14, -62]] });
      t += b.pre + b.arms + F.sheep(488, 672, 1.3, { pose: 'lie' }) + b.head;
      const a = fig({ x: 760, y: 850, h: 400, legs: true, cloth: true, beard: 1, mantle: true, arms: [[10, 5], [60, 110]], look: 1 });
      t += a.pre + F.lantern(a.hr[0], a.hr[1] + 152, 1.5) + a.post;
      t += F.sheep(110, 916, 1.5) + F.sheep(640, 946, 1.6);
      t += land([[-10, 950], [250, 930], [500, 960], [750, 940], [1010, 956]]);
      t += F.rock(380, 1000, 110, 50) + F.rock(900, 1004, 120, 56) + F.tuft(60, 990, 1.2) + F.tuft(560, 998, 1.1) + F.tuft(770, 994, 1.1) + F.tuft(250, 996, 1.1);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-pastori-mangiatoia', title: 'I pastori alla grotta', level: 3, ref: 'Luca 2,16-17',
    text: 'Andarono senza indugio e trovarono Maria, Giuseppe e il bambino adagiato nella mangiatoia.',
    make() {
      let t = A.rays(500, 96, 8, 22.5, 1600, 0) + F.star(500, 96, 80);
      t += F.stars([[110, 80, 24], [890, 80, 24], [250, 150, 21], [750, 150, 21]]);
      t += land([[-10, 850], [250, 830], [500, 842], [750, 830], [1010, 850]]);
      /* la grotta di roccia */
      t += P('M36 884C10 520 150 200 500 190C850 200 990 520 964 884Z');
      t += O('M300 262L340 372M700 262L660 372M120 480L226 520M880 480L774 520M70 700L176 706M930 700L824 706M500 190L500 332M190 330L262 420M810 330L738 420');
      t += P('M172 884C160 580 280 336 500 330C720 336 840 580 828 884Z');
      t += O('M500 330L500 384') + F.lantern(500, 504, 1.2) + F.oxHead(372, 566, 2.0) + F.donkeyHead(606, 560, 2.0);
      t += A.rect(250, 648, 500, 240) + O('M250 730L750 730M250 808L750 808M420 648L420 730M620 648L620 730M330 730L330 808M540 730L540 808M440 808L440 888M680 808L680 888');
      t += fig({ x: 318, y: 890, h: 370, pose: 'kneel', veil: 'long', halo: true, pray: true, eyes: 'closed' }).all;
      const g = fig({ x: 690, y: 890, h: 400, cloth: true, beard: 1, drape: 'r', arms: [[14, -40], [14, 8]], look: -1 });
      t += g.pre + A.band(`M${n(g.hr[0])} 894L${n(g.hr[0])} 470`, 12) + g.post;
      t += F.manger(500, 896, 1.1, { baby: true, halo: true });
      /* i pastori davanti */
      t += fig({ x: 160, y: 972, h: 360, pose: 'kneel', hair: 'short', beard: 1, mantle: true, arms: [[14, -60], [14, -60]], look: 1 }).all;
      const b = fig({ x: 860, y: 976, h: 290, hd: 1.35, legs: true, hair: 'curly', arms: [[10, 5], [18, 68]], look: -1 });
      t += b.pre + F.crook(b.hr[0], 980, 664, 1, 11) + b.post;
      t += F.sheep(330, 992, 1.4, { pose: 'lie' }) + F.sheep(560, 990, 1.45, { pose: 'lie', flip: true }) + F.sheep(710, 992, 1.3, { flip: true });
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-stella-betlemme', title: 'La stella sopra Betlemme', level: 2, ref: 'Matteo 2,9-10',
    text: 'La stella si fermò sopra il luogo dove si trovava il bambino. Al vederla provarono una gioia grandissima.',
    make() {
      let t = A.rays(500, 170, 12, 15, 1600, 0) + F.star(500, 170, 120);
      t += F.stars([[100, 90, 24], [900, 90, 24]]);
      t += land([[-10, 560], [200, 520], [400, 480], [600, 470], [800, 500], [1010, 540]]);
      const o = { ww: 30, wh: 42 };
      t += F.casa(210, 520, 110, 110, Object.assign({ win: [[0.5, 0.55]] }, o)) + F.casa(672, 500, 120, 120, Object.assign({ win: [[0.3, 0.55], [0.7, 0.55]] }, o));
      t += F.casa(310, 520, 130, 190, Object.assign({ dome: true, win: [[0.3, 0.62], [0.7, 0.62]] }, o)) + F.casa(566, 500, 116, 210, Object.assign({ win: [[0.5, 0.72], [0.5, 0.4]] }, o));
      t += F.casa(430, 520, 146, 150, Object.assign({ dome: true, door: 0.5, win: [[0.22, 0.6], [0.78, 0.6]] }, o));
      t += A.palm(130, 560, 1.15, 14) + A.palm(860, 560, 1.2, -14);
      t += land([[-10, 640], [250, 590], [500, 610], [750, 590], [1010, 640]]);
      t += F.cypress(110, 700, 64, 190) + F.cypress(900, 690, 60, 170) + F.olive(250, 760, 1.2) + F.olive(770, 770, 1.15);
      t += land([[-10, 880], [220, 846], [500, 870], [800, 846], [1010, 880]]);
      t += P('M400 1010C430 900 560 800 500 700C480 660 492 630 500 612L560 612C556 640 560 664 590 700C660 800 610 900 660 1010Z');
      t += F.sheep(180, 930, 1.5) + F.sheep(830, 936, 1.45, { flip: true }) + F.sheep(300, 990, 1.3, { pose: 'lie' });
      t += F.tuft(60, 980, 1.3) + F.tuft(760, 990, 1.2) + F.tuft(950, 970, 1.3) + F.rock(690, 1004, 96, 44);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'natale-magi-cammelli', title: 'I Magi in viaggio', level: 3, ref: 'Matteo 2,1-2',
    text: 'Dall’oriente alcuni Magi seguirono una stella: cercavano il re che era nato.',
    make() {
      let t = F.star(820, 130, 84, { tail: [200, 330] });
      t += F.stars([[80, 80, 24], [240, 60, 21], [60, 260, 21], [330, 200, 22], [960, 300, 21], [600, 60, 21]]);
      t += land([[-10, 470], [180, 420], [380, 460], [560, 400], [760, 440], [1010, 400]]);
      t += A.palm(70, 470, 0.9, 10) + A.palm(250, 452, 0.72, -8);
      t += land([[-10, 600], [250, 540], [520, 590], [760, 530], [1010, 570]]);
      t += land([[-10, 800], [260, 770], [520, 800], [780, 770], [1010, 790]]);
      t += land([[-10, 960], [200, 940], [420, 966], [640, 944], [860, 966], [1010, 950]]);
      const cam = (x, y, s, o) => {
        const r = fig(Object.assign({ x: x - 2 * s, y: y - 129 * s + 34 * 3, h: 300, pose: 'sit', beard: 1, arms: [[10, -40], [22, 56]] }, o));
        return F.camel(x, y, s, { saddle: true }) + r.all + O(`M${n(r.hr[0])} ${n(r.hr[1])}Q${n(x + 62 * s)} ${n(y - 112 * s)} ${n(x + 87 * s)} ${n(y - 144 * s)}`);
      };
      t += cam(772, 880, 2, { crown: true, hair: 'long', beard: 2, mantle: true });
      t += cam(462, 912, 2.1, { turban: true, stripes: 5, sash: false });
      t += cam(156, 884, 2, { crown: true, hair: 'short', mantle: true });
      t += F.rock(330, 1002, 110, 40) + F.rock(900, 1004, 110, 42) + F.tuft(620, 996, 1.1) + F.tuft(60, 996, 1.1);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-magi-doni', title: 'I doni dei Magi', level: 3, ref: 'Matteo 2,11',
    text: 'Entrati nella casa, videro il bambino con Maria sua madre, si prostrarono e gli offrirono oro, incenso e mirra.',
    make() {
      let t = '';
      /* la porta con la stella, la finestra, la lampada, l'arazzo */
      const door = 'M396 640L396 300A124 124 0 0 1 644 300L644 640Z';
      t += P('M362 640L362 300A158 158 0 0 1 678 300L678 640Z') + P(door);
      t += A.clip(door, A.rays(520, 290, 10, 18, 600, 0) + P(F.smooth([[380, 590], [450, 548], [530, 574], [610, 536], [660, 560]]) + 'L660 660L380 660Z')) + O(door) + F.star(520, 290, 62);
      t += P('M786 430L786 290A72 72 0 0 1 930 290L930 430Z') + P('M816 400L816 292A42 42 0 0 1 900 292L900 400Z') + A.rect(772, 428, 172, 26, 5);
      t += O('M730 -10L730 120') + P('M690 150C690 120 770 120 770 150C770 190 750 214 730 214C710 214 690 190 690 150Z') + P('M730 214C720 228 722 240 730 246C738 240 740 228 730 214Z');
      t += P('M40 150L250 150L250 540Q145 580 40 540Z') + O('M40 230L250 230M40 460L250 474') + P('M145 280L190 345L145 410L100 345Z');
      t += P('M-10 640L1010 640L1010 1010L-10 1010Z') + O('M-10 936L1010 936');
      let z = 'M-30 1010';
      for (let x = -30; x < 1010; x += 80) z += `L${x + 40} 950L${x + 80} 1010`;
      t += O(z);
      /* i Magi in piedi */
      const k3 = fig({ x: 130, y: 912, h: 420, crown: true, hair: 'long', beard: 2, mantle: true, hemBand: true, arms: [[14, -45], [14, -45]], look: 1 });
      t += k3.all + F.gift(130, 712, 1.45, 'mirra');
      const k2 = fig({ x: 350, y: 912, h: 410, turban: true, beard: 1, stripes: 5, sash: false, arms: [[14, -45], [14, -45]], look: 1 });
      t += k2.all + F.gift(350, 716, 1.5, 'incenso');
      /* Maria con il bambino */
      t += fig({ x: 838, y: 908, h: 420, pose: 'sit', veil: 'long', halo: true, arms: [[14, -50], [14, -50]], look: -1 }).all;
      t += fig({ x: 826, y: 822, h: 176, hd: 1.5, pose: 'sit', hair: 'curly', halo: true, arms: [[70, 96], [20, 10]], look: -1, folds: false }).all;
      /* il Mago in ginocchio con lo scrigno */
      const k1 = fig({ x: 524, y: 918, h: 420, pose: 'kneel', crown: true, beard: 1, mantle: true, arms: [[12, -84], [58, 92]], look: 1 });
      t += k1.all + F.gift(k1.hr[0] + 14, k1.hr[1] + 34, 1.5, 'oro');
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-tre-doni', title: 'Oro, incenso e mirra', level: 2, ref: 'Matteo 2,11',
    text: 'Tre doni per un re bambino: l’oro, l’incenso profumato e la mirra preziosa.',
    make() {
      let t = A.rays(500, 130, 12, 15, 1600, 0) + F.star(500, 130, 104);
      t += F.stars([[110, 100, 26], [890, 100, 26], [250, 250, 22], [750, 250, 22]]);
      t += P('M-10 800Q500 756 1010 800L1010 1010L-10 1010Z') + O('M-10 940Q500 896 1010 940');
      for (let i = 0; i < 9; i++) { const x = 60 + i * 110, y = 978 - Math.sin((x / 1000) * PI) * 20; t += P(`M${x - 26} ${n(y)}L${x} ${n(y - 22)}L${x + 26} ${n(y)}L${x} ${n(y + 22)}Z`); }
      /* lo scrigno dell'oro */
      t += A.rect(96, 852, 30, 22, 4) + A.rect(334, 852, 30, 22, 4);
      t += P('M80 700C80 600 380 600 380 700Z') + A.rect(80, 700, 300, 156, 10);
      t += O('M136 632L136 856M164 620L164 856M296 620L296 856M324 632L324 856M80 778L136 778M164 778L296 778M324 778L380 778');
      t += C(230, 704, 30) + A.dot(230, 700, 7) + C(108, 740, 13) + C(352, 740, 13);
      t += C(60, 880, 26) + C(420, 874, 26) + C(396, 912, 24);
      /* il turibolo dell'incenso */
      t += A.band('M506 650C450 580 566 530 506 450C470 400 520 350 500 300', 20) + A.band('M548 640C600 590 520 540 566 480', 16);
      t += P('M462 904L488 862L552 862L578 904Z');
      t += P('M424 790C424 850 478 864 520 864C562 864 616 850 616 790Z') + P('M424 790C436 706 490 676 520 676C550 676 604 706 616 790Z');
      t += O('M424 790L616 790M430 818L610 818') + C(520, 660, 19) + C(476, 748, 15) + C(520, 728, 15) + C(564, 748, 15);
      /* il vaso della mirra */
      t += P('M742 866C688 814 694 700 752 664L748 622L856 622L852 664C910 700 916 814 862 866Z');
      const jar = 'M742 866C688 814 694 700 752 664L852 664C910 700 916 814 862 866Z';
      t += A.clip(jar, O('M680 730Q802 760 924 730M680 800Q802 832 924 800') + P('M802 742L832 770L802 798L772 770Z'));
      t += O('M752 664L852 664') + P('M742 622C742 578 862 578 862 622Z') + C(802, 574, 17);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'natale-fuga-egitto', title: 'La fuga in Egitto', level: 3, ref: 'Matteo 2,13-15',
    text: 'Avvertito in sogno da un angelo, Giuseppe prese con sé il bambino e sua madre e nella notte fuggì in Egitto.',
    make() {
      let t = F.moon(830, 140, 72) + F.stars([[90, 80, 24], [250, 150, 21], [420, 70, 22], [600, 160, 21], [560, 300, 20], [60, 250, 20]]);
      /* le piramidi */
      for (const [x, y, w, h] of [[200, 520, 330, 250], [470, 520, 250, 180], [640, 520, 160, 110]]) {
        const tri = `M${x - w / 2} ${y}L${x} ${y - h}L${x + w / 2} ${y}Z`;
        let l = O(`M${x} ${y - h}L${n(x + w * 0.14)} ${y}`);
        for (let i = 1; i < 4; i++) l += O(`M${x - w} ${n(y - (h * i) / 4)}L${n(x + w * 0.14 * (1 - i / 4) + 2)} ${n(y - (h * i) / 4)}`);
        t += P(tri) + A.clip(tri, l) + O(tri);
      }
      t += land([[-10, 520], [200, 500], [420, 520], [640, 496], [860, 520], [1010, 500]]);
      t += A.palm(905, 640, 1.5, -22) + A.palm(800, 610, 1.05, 10);
      t += land([[-10, 650], [200, 610], [450, 650], [700, 600], [1010, 640]]);
      t += land([[-10, 806], [250, 776], [500, 800], [760, 770], [1010, 792]]);
      for (const [x, y, rx, ry] of [[110, 962, 36, 20], [400, 975, 30, 18], [470, 940, 24, 15], [900, 950, 36, 20], [760, 985, 30, 17]]) t += E(x, y, rx, ry);
      t += F.tuft(300, 985, 1.2) + F.tuft(640, 990, 1.1) + F.tuft(960, 990, 1.1);
      /* l'asino con Maria e il bambino */
      t += F.donkey(580, 905, 3, { flip: true, blanket: true });
      t += P('M650 676C640 636 668 602 704 608C740 602 756 644 744 678Q698 696 650 676Z') + O('M686 609Q704 596 720 610');
      t += fig({ x: 582, y: 782, h: 380, pose: 'sit', veil: true, halo: true, arms: [[12, -64], [12, -84]], eyes: 'closed' }).all;
      t += F.baby(548, 596, 2.1, { halo: true, rot: 32 });
      /* Giuseppe */
      const g = fig({ x: 196, y: 905, h: 430, cloth: true, beard: 1, mantle: true, arms: [[16, 72], [22, 52]], look: 1 });
      t += O(`M330 642Q318 694 ${n(g.hr[0])} ${n(g.hr[1])}`);
      t += g.pre + A.band(`M${n(g.hl[0])} 908L${n(g.hl[0])} 440`, 12) + g.post;
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-presentazione', title: 'La presentazione al tempio', level: 3, ref: 'Luca 2,22-35',
    text: 'Nel tempio il vecchio Simeone prese Gesù tra le braccia e benedisse Dio: «I miei occhi hanno visto la tua salvezza».',
    make() {
      let t = '';
      /* la tenda e il candelabro */
      t += A.rect(196, -10, 608, 640);
      for (const x of [272, 348, 424, 576, 652, 728]) t += O(`M${x} 96Q${x + 14} 360 ${x} 630`);
      let v = 'M196 40';
      for (let i = 0; i < 8; i++) v += `Q${196 + i * 76 + 38} 124 ${196 + (i + 1) * 76} 40`;
      t += P(v + 'L804 -10L196 -10Z');
      t += A.band('M500 470L500 190', 14) + A.band('M404 204L404 300A96 96 0 0 0 596 300L596 204', 14) + A.band('M436 204L436 300A64 64 0 0 0 564 300L564 204', 14) + A.band('M468 204L468 300A32 32 0 0 0 532 300L532 204', 14);
      for (const x of [404, 436, 468, 500, 532, 564, 596]) t += P(`M${x} ${x === 500 ? 136 : 150}C${x - 13} ${x === 500 ? 158 : 172} ${x - 11} 190 ${x} 194C${x + 11} 190 ${x + 13} ${x === 500 ? 158 : 172} ${x} ${x === 500 ? 136 : 150}Z`);
      /* le colonne */
      for (const x of [104, 896]) {
        t += A.rect(x - 46, 150, 92, 760) + O(`M${x - 16} 150L${x - 16} 910M${x + 16} 150L${x + 16} 910`);
        t += P(`M${x - 74} 96L${x + 74} 96L${x + 52} 152L${x - 52} 152Z`) + A.rect(x - 84, 56, 168, 42, 6);
        t += A.rect(x - 66, 866, 132, 44, 6);
      }
      /* le lampade */
      for (const x of [232, 768]) t += O(`M${x} -10L${x} 110`) + P(`M${x - 34} 136C${x - 34} 110 ${x + 34} 110 ${x + 34} 136C${x + 34} 168 ${x + 16} 190 ${x} 190C${x - 16} 190 ${x - 34} 168 ${x - 34} 136Z`) + P(`M${x} 190C${x - 9} 204 ${x - 7} 216 ${x} 222C${x + 7} 216 ${x + 9} 204 ${x} 190Z`);
      /* i gradini e il pavimento */
      t += P('M-10 908L1010 908L1010 1010L-10 1010Z') + O('M-10 956L1010 956M120 908L90 956M360 908L350 956M640 908L650 956M880 908L910 956M230 956L210 1010M500 956L500 1010M770 956L790 1010');
      t += A.rect(170, 868, 660, 42, 4);
      /* Maria, Simeone con il bambino, Giuseppe con le colombe */
      t += fig({ x: 288, y: 872, h: 400, veil: 'long', halo: true, pray: true, look: 1 }).all;
      const sm = fig({ x: 520, y: 872, h: 450, cloth: true, band: false, beard: 2, mantle: true, arms: [[22, -72], [22, -100]], look: -1 });
      t += sm.pre + sm.arms + F.baby(452, 606, 2.7, { halo: true, rot: -6 }) + sm.head;
      const g = fig({ x: 752, y: 872, h: 430, cloth: true, beard: 1, arms: [[14, -52], [14, -52]], look: -1 });
      t += g.all;
      t += P('M706 716L798 716L788 772L716 772Z') + O('M710 744L794 744M736 716L738 772M768 716L766 772');
      for (const x of [734, 772]) t += P(`M${x - 24} 716C${x - 26} 690 ${x - 8} 676 ${x + 4} 680C${x + 20} 676 ${x + 28} 696 ${x + 24} 716Z`) + A.dot(x + 12, 692, 2.6);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-betlemme-notte', title: 'Betlemme di notte', level: 3, ref: 'Michea 5,1',
    text: '«E tu, Betlemme, così piccola: da te uscirà colui che deve guidare il mio popolo».',
    make() {
      const r = A.rng(1907);
      let t = F.star(700, 120, 80, { tail: [200, 300] }) + F.moon(150, 150, 62);
      t += F.stars([[330, 70, 22], [480, 200, 21], [60, 320, 21], [930, 250, 22], [900, 60, 21], [270, 270, 20]]);
      t += land([[-10, 440], [250, 380], [500, 350], [760, 372], [1010, 430]]);
      const tier = (y, x0, x1, hh, ww, win, door) => {
        let x = x0, out = '';
        while (x < x1) {
          const w = r.int(ww[0], ww[1]), h = r.int(hh[0], hh[1]), o = { ww: win, wh: win * 1.45, dome: w > ww[0] + 12 && r.chance(0.34) };
          o.win = w > ww[0] + (ww[1] - ww[0]) * 0.5 ? [[0.28, 0.6], [0.72, 0.6]] : [[0.5, 0.6]];
          if (h > hh[0] + (hh[1] - hh[0]) * 0.62 && !o.dome) o.win.push([0.5, 0.3]);
          if (door && r.chance(0.5) && o.win.length === 2) { o.door = 0.5; o.win = [[0.2, 0.62], [0.8, 0.62]]; }
          out += F.casa(x, y, w, h, o);
          x += w - 6;
        }
        return out;
      };
      t += tier(480, 170, 800, [80, 130], [80, 120], 22, false);
      t += F.cypress(120, 520, 50, 150) + F.cypress(880, 520, 50, 150);
      t += tier(620, 60, 900, [110, 180], [100, 140], 26, false);
      t += tier(780, -10, 980, [130, 210], [120, 170], 30, true);
      /* le mura con la porta */
      let w = 'M-10 890L-10 800';
      for (let x = -10; x < 1010; x += 120) w += `L${x + 60} 800L${x + 60} 770L${x + 120} 770L${x + 120} 800`;
      t += P(w + 'L1010 890Z') + O('M-10 846L1010 846M120 800L120 846M300 800L300 846M700 800L700 846M880 800L880 846M210 846L210 890M790 846L790 890');
      t += P('M410 892L410 760L590 760L590 892Z') + P('M446 892L446 836A54 54 0 0 1 554 836L554 892Z');
      t += land([[-10, 890], [300, 876], [700, 884], [1010, 890]]);
      t += P('M446 892C440 930 520 950 480 1010L600 1010C620 950 550 930 554 892Z');
      t += A.palm(110, 960, 1.25, 10) + F.sheep(300, 965, 1.35) + F.sheep(760, 972, 1.3, { flip: true }) + F.olive(900, 985, 1.1) + F.tuft(660, 990, 1.1) + F.tuft(210, 992, 1.1);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'natale-presepe-lontano', title: 'Il presepe', level: 3, ref: 'Luca 2,15-20',
    text: 'Pastori, angeli e Magi: tutti in cammino verso la stalla dove è nato Gesù.',
    make() {
      let t = A.rays(500, 104, 12, 15, 1600, 0) + F.star(500, 104, 74);
      for (const [x, fl] of [[190, false], [810, true]]) t += fig({ x, y: 330, h: 200, hair: 'short', wings: 'up', pray: true, feet: false, flip: fl }).all + F.cloud(x - 96, 352, 190, 54);
      t += land([[-10, 500], [200, 440], [420, 480], [640, 430], [860, 470], [1010, 440]]);
      const o = { ww: 22, wh: 30 };
      t += F.casa(40, 470, 70, 80, Object.assign({ win: [[0.5, 0.55]] }, o)) + F.casa(104, 470, 84, 110, Object.assign({ dome: true, win: [[0.3, 0.6], [0.7, 0.6]] }, o)) + F.casa(182, 470, 66, 84, Object.assign({ win: [[0.5, 0.52]] }, o));
      t += A.palm(880, 500, 0.95, -14) + A.palm(950, 510, 0.75, 8);
      t += land([[-10, 600], [250, 560], [500, 580], [750, 556], [1010, 600]]);
      /* la stalla */
      t += F.stable(500, 690, 360, 150, { planks: 4 });
      t += fig({ x: 420, y: 690, h: 190, pose: 'kneel', veil: 'long', halo: true, pray: true, eyes: 'closed' }).all;
      t += fig({ x: 584, y: 690, h: 200, cloth: true, beard: 1, arms: [[14, -40], [14, 8]] }).all;
      t += F.manger(502, 694, 0.66, { baby: true });
      t += land([[-10, 760], [250, 720], [500, 740], [750, 716], [1010, 750]]);
      t += P('M430 1010C450 900 560 860 500 790C486 770 492 752 500 740L548 738C546 756 552 770 572 790C640 860 600 920 650 1010Z');
      /* i pastori e le pecore */
      const p1 = fig({ x: 110, y: 880, h: 220, legs: true, cloth: true, beard: 1, arms: [[10, 5], [16, 60]], look: 1 });
      t += p1.pre + F.crook(p1.hr[0], 884, 640, 1, 9) + p1.post;
      t += fig({ x: 250, y: 890, h: 210, pose: 'kneel', hat: true, beard: 1, pray: true, look: 1 }).all;
      t += F.sheep(350, 830, 1.15) + F.sheep(200, 965, 1.3, { pose: 'lie' }) + F.sheep(340, 960, 1.2) + F.sheep(60, 975, 1.1);
      /* i Magi e i cammelli */
      t += F.camel(900, 880, 0.95, { saddle: true, flip: true });
      t += fig({ x: 660, y: 890, h: 210, pose: 'kneel', flip: true, crown: true, beard: 1, mantle: true, pray: true }).all;
      t += fig({ x: 780, y: 930, h: 220, turban: true, beard: 1, stripes: 4, sash: false, arms: [[14, -45], [14, -45]], look: -1 }).all + F.gift(780, 832, 1.15, 'incenso');
      t += fig({ x: 900, y: 970, h: 220, crown: true, beard: 2, arms: [[14, -45], [14, -45]], look: -1 }).all + F.gift(900, 872, 1.1, 'mirra');
      t += F.tuft(700, 992, 1.1) + F.tuft(470, 800, 1) ;
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'natale-presepe-tavolo', title: 'Il presepe di casa', level: 3,
    text: 'Casette, muschio e statuine: a casa si prepara il presepe aspettando la notte di Natale.',
    make() {
      let t = '';
      /* filo di lucine */
      const wire = [[-10, 70], [120, 104], [250, 116], [380, 104], [500, 80], [630, 58], [760, 50], [890, 58], [1010, 70]];
      t += O(F.smooth(wire));
      for (const [x, y] of wire.slice(1, -1)) t += E(x, y + 26, 16, 22);
      /* fondale di carta con le montagne e il cielo */
      t += A.rect(70, 190, 860, 460) + F.stars([[150, 250, 22], [300, 300, 21], [700, 300, 21], [850, 250, 22], [400, 240, 21]]) + F.moon(600, 262, 46);
      t += P('M70 650L70 520L150 430L230 500L320 400L420 500L500 440L590 510L690 410L770 500L850 440L930 530L930 650Z');
      /* il tavolo e la tovaglia */
      t += P('M40 640L960 640L1010 800L-10 800Z') + P('M-10 800L1010 800L1010 1010L-10 1010Z');
      let sc = 'M-10 900';
      for (let x = -10; x < 1010; x += 102) sc += `Q${x + 51} 960 ${x + 102} 900`;
      t += O(sc) + F.stars([[92, 856, 22], [296, 856, 22], [500, 856, 22], [704, 856, 22], [908, 856, 22]]);
      /* le casette */
      const o = { ww: 22, wh: 30, para: false };
      t += F.casa(100, 660, 96, 120, Object.assign({ dome: true, win: [[0.3, 0.55], [0.7, 0.55]] }, o)) + F.casa(190, 668, 80, 86, Object.assign({ win: [[0.5, 0.5]] }, o));
      t += F.casa(800, 660, 100, 126, Object.assign({ win: [[0.3, 0.6], [0.7, 0.6]] }, o)) + F.casa(730, 668, 78, 84, Object.assign({ dome: true, win: [[0.5, 0.5]] }, o));
      /* la capanna con la stella */
      t += F.stable(500, 706, 330, 140, { planks: 3 }) + F.star(500, 404, 60);
      const st = (x, y, h, o2) => E(x, y + 2, h * 0.3, 10) + A.person(Object.assign({ x, y, h, arms: false, sash: false, feet: false, band: false }, o2));
      t += st(416, 712, 150, { veil: true, eyes: 'closed' }) + st(588, 712, 160, { hair: 'short', beard: 1 });
      t += F.manger(502, 722, 0.7, { baby: true });
      t += P(A.scallop(300, 752, 70, 18, 9)) + P(A.scallop(720, 752, 76, 18, 9));
      t += st(240, 786, 172, { hair: 'short', beard: 2 }) + F.sheep(362, 792, 1.2) + F.sheep(110, 792, 1.2, { flip: true });
      t += st(676, 786, 172, { crown: true, beard: 1 }) + st(786, 790, 172, { crown: true, beard: 2 }) + st(896, 792, 166, { crown: true });
      for (const [x, y] of [[470, 774], [530, 788], [580, 770]]) t += E(x, y, 22, 12);
      return A.svg(t, { sw: 4.5 });
    } });

  /* ---------- La festa ---------- */
  const BRACT = 'M0 0C16 -34 56 -36 100 0C56 36 16 34 0 0Z';
  const berries = (list, r) => list.map(([x, y]) => C(x, y, r)).join('');

  D.push({ id: 'natale-albero', title: 'L’albero di Natale', level: 3,
    text: 'Palline, nastri e una stella in cima: l’albero è pronto e sotto ci sono già i regali.',
    make() {
      let t = P('M-10 900L1010 900L1010 1010L-10 1010Z');
      /* finestra e mensola */
      t += A.rect(40, 150, 220, 330, 6) + A.rect(60, 170, 82, 136) + A.rect(158, 170, 82, 136) + A.rect(60, 324, 82, 136) + A.rect(158, 324, 82, 136) + A.rect(28, 478, 244, 26, 5);
      t += A.star(101, 238, 24, 10.5, 5, 0) + A.star(199, 392, 24, 10.5, 5, 0);
      t += A.rect(772, 336, 196, 24, 5) + F.candle(826, 336, 46, 96, { flame: 62 }) + F.leaf(912, 332, 74, -160, F.HOLLY) + F.leaf(912, 332, 74, -20, F.HOLLY) + berries([[912, 318], [896, 302], [928, 302]], 14);
      /* tappeto, albero, vaso */
      t += E(520, 958, 440, 46) + E(520, 958, 380, 30);
      t += F.fir(520, 884, 600, 700, 5, { garland: true, tip: 62 }) + F.star(520, 152, 62);
      t += P('M462 884L478 968L562 968L578 884Z') + A.rect(450, 870, 140, 28, 6);
      for (const [x, y, st] of [[300, 772, 0], [420, 792, 1], [540, 778, 0], [660, 792, 1], [750, 772, 0], [340, 664, 1], [470, 678, 0], [600, 664, 1], [700, 672, 0], [390, 554, 0], [520, 566, 1], [650, 554, 0], [440, 440, 1], [560, 448, 0], [500, 332, 0]]) t += st ? A.star(x, y, 28, 12, 5, 0) : C(x, y, 24);
      /* regali e tamburo */
      t += F.giftBox(50, 962, 180, 136, { pat: 'righe' }) + F.giftBox(214, 980, 134, 92, { pat: 'pois' });
      t += F.giftBox(820, 960, 150, 150, { pat: 'stelle' }) + F.giftBox(690, 982, 140, 96, { pat: 'righe' });
      t += A.rect(372, 912, 84, 70, 6) + O('M372 934L456 934M372 960L456 960M393 934L414 960L435 934') + E(414, 912, 42, 12);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-ghirlanda', title: 'La ghirlanda sulla porta', level: 2,
    text: 'Una ghirlanda di foglie, bacche rosse e un bel fiocco dà il benvenuto a chi arriva.',
    make() {
      const cx = 500, cy = 460, R = 286;
      let t = O('M-10 100L1010 100M-10 910L1010 910');
      for (const x of [200, 400, 600, 800]) t += O(`M${x} 100L${x} 910`);
      t += A.rect(478, -10, 44, 190);
      for (let i = 0; i < 20; i++) { const a = i * 18, r = (a * PI) / 180; t += F.leaf(cx + Math.cos(r) * (R + 6), cy + Math.sin(r) * (R + 6), 150, a + 62); }
      for (let i = 0; i < 20; i++) { const a = i * 18 + 9, r = (a * PI) / 180; t += F.leaf(cx + Math.cos(r) * (R - 44), cy + Math.sin(r) * (R - 44), 140, a + 118); }
      for (const a of [-140, -40, 40, 140, 180, 0]) { const r = (a * PI) / 180, x = cx + Math.cos(r) * (R - 12), y = cy + Math.sin(r) * (R - 12); t += C(x - 18, y + 8, 21) + C(x + 18, y + 8, 21) + C(x, y - 20, 21); }
      t += F.bow(cx, cy + R - 20, 2.5);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-candele-avvento', title: 'Le quattro candele dell’Avvento', level: 1, ref: 'Isaia 9,1',
    text: 'Una candela in più ogni domenica: così si aspetta il Natale, la luce che viene.',
    make() {
      let t = C(500, 430, 400);
      [[190, 250], [396, 320], [604, 390], [810, 460]].forEach(([x, h]) => { t += F.candle(x, 800, 120, h, { flame: 118 }); });
      t += P('M50 800L950 800L972 900L28 900Z');
      for (const [x, a] of [[292, 200], [308, -20], [492, 200], [508, -20], [692, 200], [708, -20]]) t += F.put(F.LEAF, x, 884, 1.3, a);
      t += berries([[300, 880], [500, 880], [700, 880]], 27);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-corona-avvento', title: 'La corona dell’Avvento', level: 2,
    text: 'Quattro candele su una corona di rami sempreverdi: una per ogni settimana di attesa.',
    make() {
      const cx = 500, cy = 670, rx = 380, ry = 150;
      let t = '';
      /* finestra con la stella e tavolo */
      const win = 'M330 470L330 220A170 170 0 0 1 670 220L670 470Z';
      t += P('M296 470L296 220A204 204 0 0 1 704 220L704 470Z') + P(win) + A.clip(win, A.rays(500, 230, 10, 18, 500, 0)) + O(win) + F.star(500, 230, 66);
      t += F.stars([[120, 150, 26], [880, 150, 26], [170, 340, 22], [830, 340, 22]]);
      t += P('M-10 500Q500 452 1010 500L1010 1010L-10 1010Z') + O('M-10 940Q500 896 1010 940');
      /* la corona: foglie verso fuori, un anello, foglie verso dentro */
      const pt = (a) => { const r = (a * PI) / 180, nx = Math.cos(r) / rx, ny = Math.sin(r) / ry; return [cx + Math.cos(r) * rx, cy + Math.sin(r) * ry, (Math.atan2(ny, nx) * 180) / PI, 0.58 + 0.42 * Math.abs(Math.cos(r))]; };
      for (let a = 0; a < 360; a += 15) { const q = pt(a); t += F.leaf(q[0], q[1], 150 * q[3], q[2]); }
      t += E(cx, cy, rx + 26, ry + 22) + E(cx, cy, rx - 26, ry - 22);
      for (let a = 15; a < 360; a += 30) { const q = pt(a), r = (a * PI) / 180; t += F.leaf(cx + Math.cos(r) * (rx - 24), cy + Math.sin(r) * (ry - 20), 96 * q[3], q[2] + 180); }
      t += F.candle(340, 536, 84, 270, { flame: 100 }) + F.candle(660, 536, 84, 230, { flame: 100 });
      t += F.candle(232, 790, 96, 330, { flame: 110 }) + F.candle(768, 790, 96, 280, { flame: 110 });
      t += berries([[400, 812], [600, 812], [500, 522], [124, 690], [876, 690]], 24) + F.bow(500, 824, 1.5);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-campane', title: 'Le campane di Natale', level: 1,
    text: 'Suonano a festa: è nato Gesù!',
    make() {
      let t = A.rays(500, 220, 10, 18, 1600, 0);
      t += F.stars([[110, 130, 34], [890, 130, 34], [110, 900, 34], [890, 900, 34], [500, 880, 40]]);
      t += F.bell(500, 230, 3.4, 27) + F.bell(500, 230, 3.4, -27);
      for (const a of [-158, -22]) t += F.put(F.HOLLY, 500, 216, 2.4, a);
      t += berries([[466, 176], [534, 176], [500, 146]], 28) + F.bow(500, 232, 1.8);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-stella-fiore', title: 'La stella di Natale', level: 2,
    text: 'Con le sue foglie rosse a forma di stella colora le case nei giorni di festa.',
    make() {
      const cx = 500, cy = 420;
      let t = P('M-10 880L1010 880L1010 1010L-10 1010Z');
      t += F.stars([[100, 110, 30], [900, 110, 30], [80, 520, 24], [920, 520, 24]]);
      t += P('M330 760L362 962L638 962L670 760Z') + O('M342 836L658 836M352 900L648 900');
      for (const x of [400, 500, 600]) t += P(`M${x - 34} 868L${x} 846L${x + 34} 868L${x} 890Z`);
      t += A.rect(306, 724, 388, 46, 8);
      for (const a of [128, 52, 164, 16]) t += F.leaf(cx, cy + 40, 430, a) ;
      for (let i = 0; i < 8; i++) { const a = i * 45 + 22.5; t += F.put(BRACT, cx, cy, 3.3, a) + F.putO('M10 0L92 0', cx, cy, 3.3, a); }
      for (let i = 0; i < 8; i++) { const a = i * 45; t += F.put(BRACT, cx, cy, 2.3, a) + TH(F.putO('M30 0L84 0', cx, cy, 2.3, a), 3); }
      for (let i = 0; i < 5; i++) { const a = i * 72 - 90; t += F.put(BRACT, cx, cy, 1.25, a); }
      t += C(cx, cy, 30);
      for (let i = 0; i < 6; i++) { const r = (i * PI) / 3; t += C(cx + Math.cos(r) * 30, cy + Math.sin(r) * 30, 15); }
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-agrifoglio-vischio', title: 'Agrifoglio e vischio', level: 1,
    text: 'Foglie lucide e bacche rosse, rametti di vischio dalle perle bianche.',
    make() {
      let t = A.rect(34, 34, 932, 932, 40);
      /* vischio */
      t += A.band('M560 250C600 380 660 470 700 600M610 400C560 470 540 540 520 620M660 500C740 540 790 590 830 650', 16);
      for (const [x, y, a] of [[700, 600, 60], [700, 600, 118], [520, 620, 70], [520, 620, 128], [830, 650, 20], [830, 650, 78]]) t += F.put(F.PETAL, x, y, 2.3, a);
      t += berries([[700, 606], [520, 626], [830, 656], [612, 404], [662, 504]], 30);
      /* agrifoglio */
      for (const [a, s] of [[150, 4.2], [96, 4.6], [48, 3.4]]) t += F.put(F.HOLLY, 420, 250, s, a) + F.putO('M10 0L88 0', 420, 250, s, a);
      t += berries([[420, 282], [366, 262], [404, 228]], 38);
      t += F.bow(490, 190, 2.5);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-palline', title: 'Le palline decorate', level: 3,
    text: 'Righe, stelle, onde e puntini: ogni pallina ha il suo disegno.',
    make() {
      let t = F.stars([[90, 250, 24], [520, 250, 22], [930, 300, 24], [100, 900, 26], [300, 880, 22], [880, 900, 24]]);
      t += A.band('M-10 120C250 60 600 160 1010 96', 24);
      for (const [x, y, a] of [[60, 108, 110], [150, 96, 60], [150, 96, -120], [250, 92, 100], [340, 96, -70], [340, 96, 70], [450, 106, 120], [540, 116, -110], [540, 116, 60], [640, 122, 100], [740, 122, -70], [740, 122, 70], [840, 114, 110], [930, 104, -110], [930, 104, 60]]) t += F.put(F.LEAF, x, y, 1.15, a);
      const ball = (x, y, r, v) => {
        const c = `M${n(x - r)} ${n(y)}A${r} ${r} 0 1 0 ${n(x + r)} ${n(y)}A${r} ${r} 0 1 0 ${n(x - r)} ${n(y)}Z`;
        const line = (f, b) => O(`M${n(x - r)} ${n(y + r * f)}Q${n(x)} ${n(y + r * (f + (b === undefined ? 0.12 : b)))} ${n(x + r)} ${n(y + r * f)}`);
        let p = '';
        if (v === 0) {
          p += line(-0.62) + line(-0.24) + line(0.2) + line(0.6);
          let z = `M${n(x - r)} ${n(y + r * 0.2)}`;
          for (let i = 0; i < 7; i++) z += `L${n(x - r + ((i + 0.5) * 2 * r) / 7)} ${n(y - r * 0.16)}L${n(x - r + ((i + 1) * 2 * r) / 7)} ${n(y + r * 0.28)}`;
          p += O(z);
          for (const f of [-0.5, -0.17, 0.17, 0.5]) p += C(x + r * f, y - r * 0.4, r * 0.11) + C(x + r * f, y + r * 0.47, r * 0.11);
        } else if (v === 1) {
          p += line(-0.5) + line(0.42);
          for (const f of [-0.56, -0.2, 0.2, 0.56]) p += O(`M${n(x + r * f)} ${n(y - r)}Q${n(x + r * f * 1.5)} ${n(y)} ${n(x + r * f)} ${n(y + r)}`);
        } else if (v === 2) {
          p += C(x, y, r * 0.6) + A.star(x, y, r * 0.5, r * 0.22, 5, 0);
          for (let i = 0; i < 8; i++) { const a = (i * PI) / 4 + PI / 8; p += O(`M${n(x + Math.cos(a) * r * 0.6)} ${n(y + Math.sin(a) * r * 0.6)}L${n(x + Math.cos(a) * r * 1.1)} ${n(y + Math.sin(a) * r * 1.1)}`); }
        } else if (v === 3) {
          for (let k = 0; k < 4; k++) { const yy = y - r * 0.62 + k * r * 0.42, m = 4; let d = `M${n(x - r)} ${n(yy)}`; for (let i = 0; i < m; i++) d += `Q${n(x - r + ((i + 0.5) * 2 * r) / m)} ${n(yy + r * 0.36)} ${n(x - r + ((i + 1) * 2 * r) / m)} ${n(yy)}`; p += O(d); }
        } else {
          for (const f of [-0.9, -0.45, 0, 0.45, 0.9]) p += O(`M${n(x + r * (f - 0.9))} ${n(y + r)}L${n(x + r * (f + 0.9))} ${n(y - r)}`);
          p += C(x - r * 0.42, y - r * 0.36, r * 0.12) + C(x + r * 0.06, y - r * 0.04, r * 0.12) + C(x + r * 0.5, y + r * 0.34, r * 0.12);
        }
        return O(`M${n(x)} ${n(y - r * 1.2)}L${n(x)} 130`) + A.rect(x - r * 0.22, y - r * 1.2, r * 0.44, r * 0.28, 5) + P(c) + A.clip(c, p) + O(c);
      };
      t += ball(160, 470, 122, 0) + ball(660, 440, 118, 2) + ball(410, 650, 132, 1) + ball(862, 680, 112, 3) + ball(640, 850, 106, 4);
      t += F.bow(280, 110, 1.3) + F.bow(790, 124, 1.3);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'natale-camino', title: 'Il camino con le calze', level: 3,
    text: 'Il fuoco scoppietta, le calze sono appese: in casa si aspetta la notte di Natale.',
    make() {
      let t = P('M-10 884L1010 884L1010 1010L-10 1010Z');
      /* ghirlanda sopra il camino */
      for (let i = 0; i < 10; i++) { const a = i * 36, r = (a * PI) / 180; t += F.put(F.LEAF, 500 + Math.cos(r) * 64, 132 + Math.sin(r) * 64, 0.72, a + 64); }
      t += F.bow(500, 198, 0.85, true);
      /* camino di mattoni */
      const body = 'M170 884L170 300L830 300L830 884Z';
      let br = '';
      for (let r = 0; r < 10; r++) { const y = 304 + r * 58; br += O(`M170 ${y}L830 ${y}`); for (let x = 170 + (r % 2 ? 55 : 110); x < 830; x += 110) br += O(`M${x} ${y}L${x} ${y + 58}`); }
      t += P(body) + A.clip(body, br) + O(body);
      t += P('M316 884L316 566A184 184 0 0 1 684 566L684 884Z');
      t += A.band('M400 866L600 838M600 866L400 838', 22);
      t += F.put(F.FLAME, 430, 846, 1.7) + F.put(F.FLAME, 580, 846, 1.9) + F.put(F.FLAME, 502, 850, 2.7) + F.put(F.FLAME, 502, 846, 1.3);
      t += A.rect(128, 250, 744, 56, 8);
      /* sulla mensola */
      for (const [x, a] of [[250, 200], [250, -20], [390, 200], [390, -20], [610, 200], [610, -20], [750, 200], [750, -20]]) t += F.put(F.LEAF, x, 246, 1.05, a);
      t += berries([[320, 232], [500, 232], [680, 232]], 17);
      t += F.candle(182, 250, 44, 110, { flame: 62 }) + F.candle(818, 250, 44, 110, { flame: 62 });
      /* le calze */
      const sock = (x, y, s, v) => {
        const k = A.at(x, y, s), d = 'M-32 20L-32 132C-36 152 -40 170 -30 182C-10 202 42 206 72 194C98 184 92 150 62 142C44 136 34 128 34 110L34 20Z';
        let p = k.open('M-40 150C-18 150 -2 166 -2 200M58 138C42 156 46 180 62 200');
        if (v === 1) p += k.open('M-40 58L40 58M-40 96L40 96');
        if (v === 2) p += k.circle(0, 70, 11) + k.circle(-12, 112, 11) + k.circle(14, 110, 11);
        return O(`M${x} ${y - 10 * s}L${x} ${y - 46 * s}`) + k.path(d) + A.clip(k.d(d), p) + k.open(d) + k.path('M-40 -10L40 -10L40 24L-40 24Z');
      };
      t += sock(262, 362, 1.5, 1) + sock(500, 362, 1.5, 2) + sock(738, 362, 1.5, 0);
      /* tappeto, cesto della legna, regali */
      t += E(500, 960, 330, 40);
      t += P('M852 960L838 846L990 846L976 960Z') + O('M842 884L986 884M846 922L982 922') + C(876, 824, 24) + C(928, 820, 26) + C(968, 830, 20);
      t += F.giftBox(26, 964, 130, 104, { pat: 'righe' });
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'natale-regali', title: 'I regali', level: 2, ref: 'Atti 20,35',
    text: 'C’è più gioia nel dare che nel ricevere.',
    make() {
      let t = P('M-10 900L1010 900L1010 1010L-10 1010Z');
      t += F.stars([[90, 110, 30], [250, 230, 22], [900, 130, 30], [760, 250, 22], [500, 90, 26]]);
      t += F.giftBox(330, 890, 340, 430, { pat: 'stelle' });
      t += F.giftBox(60, 946, 310, 250, { pat: 'righe' }) + F.giftBox(650, 946, 300, 220, { pat: 'pois' });
      t += F.giftBox(396, 972, 210, 136, {});
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'natale-panettone', title: 'Panettone e dolci', level: 2,
    text: 'Il panettone con l’uvetta, il pandoro e una tazza di cioccolata calda.',
    make() {
      let t = F.stars([[90, 110, 28], [910, 110, 28], [500, 80, 24]]);
      t += P('M-10 760Q500 716 1010 760L1010 1010L-10 1010Z') + O('M-10 930Q500 886 1010 930');
      /* pandoro */
      const pd = 'M610 790L652 330Q760 290 868 330L910 790Z';
      t += P(pd) + A.clip(pd, O('M700 300L676 800M760 300L760 800M820 300L844 800') + O('M600 430Q660 470 700 428Q740 470 790 430Q840 474 920 440')) + O(pd);
      /* panettone */
      const wrap = 'M150 800L172 560L528 560L550 800Z';
      let pl = '';
      for (let i = 1; i < 8; i++) pl += O(`M${172 + i * 44.5} 550L${150 + i * 50} 810`);
      t += P(wrap) + A.clip(wrap, pl) + O(wrap);
      t += P('M164 574C120 470 200 320 350 320C500 320 580 470 536 574C460 602 240 602 164 574Z');
      t += berries([[250, 420], [340, 380], [440, 430], [300, 500], [400, 510], [480, 520], [220, 520]], 17);
      /* fetta nel piatto e tazza */
      t += E(360, 900, 190, 44) + P('M250 892L330 800L470 820L462 892Z') + berries([[340, 852], [410, 862]], 14);
      t += E(790, 930, 150, 30) + P('M700 800L880 800C880 880 850 920 790 920C730 920 700 880 700 800Z') + E(790, 800, 90, 20);
      t += A.band('M880 824C940 824 940 890 868 890', 16);
      t += A.band('M760 770C730 730 790 700 760 660M820 770C790 730 850 700 820 660', 14);
      for (const a of [-150, -90, -30]) t += F.leaf(180, 250, 150, a, F.HOLLY);
      t += berries([[180, 262], [156, 236], [204, 236]], 19);
      for (const [x, y] of [[100, 800], [600, 880], [560, 960], [120, 980], [900, 990]]) t += A.star(x, y, 26, 11, 5, 0);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-biscotti', title: 'I biscotti di pan di zenzero', level: 2,
    text: 'Omini, stelle e cuori appena sfornati, decorati con la glassa.',
    make() {
      let t = A.rect(40, 60, 920, 740, 50) + A.rect(84, 104, 832, 652, 30);
      /* omino */
      const k = A.at(300, 700, 1.9);
      const man = 'M-40 -196C-90 -200 -120 -190 -124 -160C-126 -134 -100 -128 -66 -134L-60 -60L-94 -4C-104 16 -84 34 -62 28C-44 24 -20 -30 0 -54C20 -30 44 24 62 28C84 34 104 16 94 -4L60 -60L66 -134C100 -128 126 -134 124 -160C120 -190 90 -200 40 -196Z';
      t += k.path(man) + A.clip(k.d(man), k.open('M-104 -200Q-90 -164 -104 -124M104 -200Q90 -164 104 -124M-100 -30Q-70 -10 -46 -26M100 -30Q70 -10 46 -26')) + k.open(man);
      t += k.circle(0, -232, 50) + k.dot(-17, -240, 5) + k.dot(17, -240, 5) + TH(k.open('M-20 -216Q0 -198 20 -216'), 4);
      t += k.path('M-30 -196L-6 -184L-30 -170Z') + k.path('M30 -196L6 -184L30 -170Z') + k.circle(0, -183, 9) + k.circle(0, -144, 10) + k.circle(0, -108, 10);
      /* stella, cuore, albero, campana */
      t += A.star(640, 260, 140, 62, 5, 0) + A.star(640, 260, 78, 34, 5, 0);
      const h = (s) => A.tf(A.HEART || 'M0 300C-300 80 -380 -120 -250 -240C-150 -330 -30 -280 0 -180C30 -280 150 -330 250 -240C380 -120 300 80 0 300Z', 800, 560, s, false);
      t += P(h(0.3)) + P(h(0.17));
      t += F.fir(560, 720, 230, 300, 3, { garland: true, tip: 60 });
      t += C(830, 690, 58) + C(830, 690, 32) + berries([[560, 560], [528, 640], [596, 648]], 14);
      t += A.star(160, 190, 62, 27, 5, 0) + C(440, 200, 56) + A.star(440, 200, 34, 15, 5, 0);
      /* mattarello */
      t += A.rect(250, 850, 500, 90, 45) + A.rect(110, 872, 150, 46, 23) + A.rect(740, 872, 150, 46, 23);
      t += berries([[70, 900], [930, 900]], 26) + A.star(70, 900, 16, 7, 5, 0) + A.star(930, 900, 16, 7, 5, 0);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'natale-casetta-zenzero', title: 'La casetta di pan di zenzero', level: 3,
    text: 'Tetto di glassa, caramelle e bastoncini di zucchero: una casetta tutta da mangiare.',
    make() {
      let t = F.stars([[90, 90, 26], [250, 190, 21], [760, 190, 21], [910, 90, 26], [500, 60, 22]]);
      t += land([[-10, 850], [250, 836], [500, 846], [750, 836], [1010, 850]]);
      /* lecca-lecca */
      for (const x of [110, 890]) t += A.rect(x - 10, 600, 20, 250) + C(x, 540, 82) + C(x, 540, 54) + C(x, 540, 26);
      /* casa */
      t += A.rect(690, 250, 70, 150) + P('M678 262C678 232 772 232 772 262Q748 282 725 262Q702 282 678 262Z');
      t += A.rect(250, 470, 500, 380);
      const roof = 'M176 492L500 170L824 492Z';
      let sc = '';
      for (let r = 0; r < 5; r++) { const y = 250 + r * 56, m = 2 + r * 2, w0 = (y - 170) * 1.01; let d = `M${n(500 - w0)} ${y}`; for (let i = 0; i < m; i++) d += `Q${n(500 - w0 + ((i + 0.5) * 2 * w0) / m)} ${y + 44} ${n(500 - w0 + ((i + 1) * 2 * w0) / m)} ${y}`; sc += O(d); }
      t += P(roof) + A.clip(roof, sc) + O(roof);
      let ed = 'M160 474';
      for (let i = 0; i < 12; i++) ed += `Q${n(160 + (i + 0.5) * 56.7)} ${i % 2 ? 540 : 520} ${n(160 + (i + 1) * 56.7)} 474`;
      t += P(ed + 'L840 474L824 446L176 446Z');
      /* porta, finestre, decorazioni */
      t += P('M430 850L430 690A70 70 0 0 1 570 690L570 850Z') + P(A.tf(A.HEART || 'M0 300C-300 80 -380 -120 -250 -240C-150 -330 -30 -280 0 -180C30 -280 150 -330 250 -240C380 -120 300 80 0 300Z', 500, 716, 0.1, false)) + C(548, 780, 10);
      for (const x of [330, 670]) t += P(`M${x - 46} 700L${x - 46} 610A46 46 0 0 1 ${x + 46} 610L${x + 46} 700Z`) + O(`M${x} 564L${x} 700M${x - 46} 640L${x + 46} 640`) + A.rect(x - 56, 698, 112, 20, 6);
      t += A.band('M398 850L398 640C398 610 360 610 360 640', 18) + A.band('M602 850L602 640C602 610 640 610 640 640', 18);
      for (const x of [290, 370, 630, 710]) t += C(x, 790, 20);
      for (const x of [268, 320, 372, 576, 628, 680]) t += P(`M${x} 850A26 26 0 0 1 ${x + 52} 850Z`);
      let zz = 'M250 506';
      for (let i = 0; i < 10; i++) zz += `L${275 + i * 50} 548L${300 + i * 50} 506`;
      t += O('M250 552L750 552') + O(zz);
      for (const x of [30, 78, 174, 222, 778, 826, 922, 970]) t += P(`M${x - 16} 860L${x - 16} 770A16 16 0 0 1 ${x + 16} 770L${x + 16} 860Z`);
      t += A.rect(10, 800, 240, 22, 8) + A.rect(750, 800, 240, 22, 8);
      /* sentiero di caramelle e pupazzetti di zucchero */
      for (const [x, y] of [[500, 890], [450, 930], [530, 962], [600, 920]]) t += E(x, y, 34, 18);
      t += F.fir(240, 880, 110, 170, 3) + F.fir(770, 880, 110, 170, 3);
      for (const [x, y] of [[60, 930], [180, 960], [330, 950], [700, 955], [850, 950], [950, 930]]) t += C(x, y, 22) + A.star(x, y, 13, 5.5, 5, 0);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'natale-pupazzo', title: 'Il pupazzo di neve', level: 1,
    text: 'Tre palle di neve, una sciarpa, un cappello e una carota per naso.',
    make() {
      let t = berries([[90, 110], [260, 60], [330, 250], [700, 240], [760, 70], [920, 150], [70, 420], [940, 430]], 17);
      t += land([[-10, 800], [250, 770], [500, 790], [750, 770], [1010, 800]]);
      t += F.fir(140, 800, 220, 330, 3, { snow: true, tip: 60 }) + F.fir(872, 806, 200, 290, 3, { snow: true, tip: 60 });
      t += A.band('M370 500L232 400M286 440L262 372M286 440L220 446M630 500L768 400M714 440L738 372M714 440L780 446', 13);
      t += C(500, 770, 180) + C(500, 520, 136) + C(500, 320, 98);
      t += P('M410 396C440 420 560 420 590 396L598 432C560 462 440 462 402 432Z') + P('M540 440L600 440L612 560L596 548L582 566L568 548L554 564Z');
      t += A.rect(418, 110, 164, 130, 8) + A.rect(418, 196, 164, 40) + A.rect(380, 234, 240, 30, 15);
      t += A.dot(466, 302, 10) + A.dot(534, 302, 10) + P('M494 326L590 346L494 352Z');
      for (const x of [458, 480, 504, 528, 548]) t += A.dot(x, 372 + (Math.abs(x - 503) < 30 ? 8 : 0), 5);
      t += berries([[500, 500], [500, 560], [500, 716]], 17);
      return A.svg(t, { sw: 6 });
    } });

  const snow = (list, r) => list.map(([x, y]) => C(x, y, r || 15)).join('');

  D.push({ id: 'natale-chiesetta-neve', title: 'La chiesetta nella neve', level: 2,
    text: 'Le campane chiamano alla Messa di mezzanotte: tutto il paese sale verso la chiesa illuminata.',
    make() {
      let t = F.star(770, 130, 66) + F.stars([[90, 100, 26], [300, 80, 22], [560, 200, 22], [930, 300, 22], [150, 300, 22]]);
      t += snow([[420, 150], [660, 320], [60, 440], [880, 470], [230, 190], [940, 120]]);
      t += land([[-10, 560], [200, 500], [420, 540], [650, 480], [860, 520], [1010, 490]]);
      t += F.fir(90, 600, 150, 240, 3, { snow: true }) + F.fir(900, 590, 170, 270, 3, { snow: true });
      t += land([[-10, 700], [220, 640], [500, 600], [780, 640], [1010, 700]]);
      t += F.church(520, 640, 1.75);
      t += F.fir(790, 700, 130, 200, 3, { snow: true }) + F.fir(200, 720, 140, 220, 3, { snow: true });
      t += P('M455 640C440 720 600 760 560 840C540 890 470 930 440 1010L640 1010C650 930 700 880 690 820C680 740 560 720 615 640Z');
      t += land([[-10, 880], [160, 850], [330, 890]], 1010) + land([[760, 890], [900, 850], [1010, 880]], 1010);
      for (const x of [60, 150, 240, 820, 900, 980]) t += P(`M${x - 13} 950L${x - 13} 860A13 13 0 0 1 ${x + 13} 860L${x + 13} 950Z`);
      t += A.rect(-10, 890, 290, 20, 8) + A.rect(790, 890, 230, 20, 8);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-villaggio-neve', title: 'Il villaggio sotto la neve', level: 3,
    text: 'I tetti sono bianchi, i camini fumano e in ogni finestra c’è una luce accesa.',
    make() {
      let t = F.moon(140, 130, 64) + F.stars([[330, 70, 22], [470, 170, 21], [640, 60, 22], [800, 150, 21], [950, 70, 22], [60, 300, 21]]);
      t += snow([[250, 200], [560, 290], [730, 250], [900, 280], [400, 320], [130, 400]], 14);
      t += land([[-10, 520], [200, 450], [420, 500], [640, 440], [860, 480], [1010, 450]]);
      t += F.church(560, 500, 1.15) + F.fir(110, 520, 110, 190, 3, { snow: true }) + F.fir(910, 500, 120, 200, 3, { snow: true }) + F.fir(820, 500, 90, 150, 3, { snow: true });
      t += land([[-10, 640], [250, 600], [500, 630], [750, 596], [1010, 630]]);
      t += F.cottage(30, 690, 200, 130, { win: [0.26, 0.76] }) + F.cottage(740, 680, 220, 140, { win: [0.24, 0.76], chim: 0.3 });
      t += F.cloud(140, 440, 120, 44) + F.cloud(770, 420, 110, 40);
      t += F.cottage(250, 720, 230, 150, { win: [0.22, 0.78], chim: 0.28 }) + F.cottage(500, 710, 210, 140, { win: [0.25, 0.75] });
      t += land([[-10, 760], [250, 730], [500, 750], [750, 726], [1010, 760]]);
      /* lampione, pupazzo, steccato */
      t += A.rect(488, 760, 24, 180, 6) + P('M462 700L538 700L526 764L474 764Z') + P('M452 700L500 660L548 700Z') + F.put(F.FLAME, 500, 756, 0.42);
      t += C(760, 910, 62) + C(760, 824, 44) + A.dot(746, 816, 5) + A.dot(774, 816, 5) + P('M756 828L796 836L756 842Z') + A.rect(730, 760, 60, 30, 6) + A.rect(716, 786, 88, 14, 6);
      for (const x of [40, 110, 180, 250, 320]) t += P(`M${x - 14} 960L${x - 14} 850A14 14 0 0 1 ${x + 14} 850L${x + 14} 960Z`);
      t += A.rect(-10, 884, 360, 20, 8) + F.fir(920, 960, 150, 230, 3, { snow: true });
      t += land([[-10, 960], [250, 940], [500, 966], [750, 944], [1010, 960]]);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'natale-slitta', title: 'La slitta sulla neve', level: 1,
    text: 'Un sacco e un regalo sulla slitta: si parte sulla neve fresca per portarli a chi si vuole bene.',
    make() {
      let t = snow([[120, 130], [330, 240], [560, 110], [930, 200]], 22) + C(780, 170, 90);
      t += land([[-10, 520], [250, 440], [520, 500], [800, 430], [1010, 480]]);
      t += F.fir(150, 600, 230, 380, 3, { tip: 70 });
      t += land([[-10, 800], [300, 730], [600, 760], [1010, 700]]);
      /* la slitta */
      t += A.band('M170 830L760 830C830 830 850 770 800 750M170 830C150 830 150 800 170 800', 20);
      t += A.rect(250, 700, 26, 122) + A.rect(470, 700, 26, 122) + A.rect(680, 700, 26, 122);
      t += A.rect(200, 660, 560, 48, 20);
      t += P('M250 660C210 600 230 500 300 470L290 440L370 440L360 470C430 500 450 600 410 660Z') + O('M296 470L364 470');
      t += F.giftBox(480, 660, 190, 150, {});
      t += O('M800 752C860 700 900 720 940 690');
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-renne', title: 'Le renne nel bosco', level: 2, ref: 'Salmo 42,2',
    text: 'Nel bosco innevato le renne cercano l’acqua del ruscello.',
    make() {
      let t = C(790, 170, 96) + F.stars([[90, 90, 26], [300, 160, 22], [520, 70, 22], [940, 380, 22], [80, 330, 22]]);
      t += snow([[200, 250], [430, 240], [620, 330], [940, 60]], 15);
      t += land([[-10, 560], [200, 500], [450, 540], [700, 490], [1010, 530]]);
      t += F.fir(100, 620, 170, 330, 4, { snow: true }) + F.fir(330, 590, 140, 260, 3, { snow: true }) + F.fir(930, 600, 170, 340, 4, { snow: true });
      t += land([[-10, 700], [250, 650], [520, 690], [780, 640], [1010, 680]]);
      t += F.deer(700, 800, 2.1, { flip: true });
      t += F.fir(520, 760, 150, 280, 3, { snow: true });
      t += land([[-10, 850], [300, 820], [600, 850], [1010, 810]]);
      t += F.deer(330, 950, 3);
      t += P('M560 1010C600 940 760 930 820 880C860 850 940 850 1010 870L1010 1010Z') + O('M660 960Q760 930 840 940M760 990Q860 960 960 950');
      t += F.tuft(80, 985, 1.3) + F.rock(880, 876, 100, 46);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-pettirosso', title: 'Il pettirosso', level: 1, ref: 'Matteo 6,26',
    text: 'Anche d’inverno il pettirosso trova le sue bacche: il Padre del cielo lo nutre.',
    make() {
      let t = snow([[110, 120], [330, 90], [860, 110], [930, 330], [90, 420], [700, 70], [180, 900], [860, 900]], 20);
      /* ramo con la neve */
      t += A.band('M-10 760C250 740 600 790 1010 730M640 764C720 700 760 640 840 600', 30);
      t += P('M40 742C120 700 200 742 280 730C360 700 460 742 540 748C470 760 150 762 40 742Z');
      for (const [x, y, a] of [[840, 600, -40], [840, 600, 30], [760, 660, -110]]) t += F.put(F.HOLLY, x, y, 1.7, a);
      t += berries([[820, 610], [860, 628], [836, 652]], 26);
      /* il pettirosso */
      t += P('M300 560C250 600 190 640 120 650C150 610 190 570 250 520Z');
      t += O('M430 720L420 750M520 724L528 754');
      const body = 'M250 520C230 380 330 250 480 250C600 250 690 330 690 450C690 600 580 720 440 720C330 720 262 620 250 520Z';
      t += P(body) + A.clip(body, O('M600 300C520 330 500 420 520 500C540 600 500 690 440 730')) + O(body);
      t += P('M330 430C380 400 470 420 500 500C470 570 380 600 300 560C300 510 310 460 330 430Z') + TH(O('M350 470C400 460 440 480 460 520M330 520C380 520 420 540 440 560'), 4);
      t += P('M684 400L770 420L686 450Z') + A.dot(610, 370, 13);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-lanterna', title: 'La lanterna', level: 1, ref: 'Salmo 119,105',
    text: 'Lampada per i miei passi è la tua parola, luce sul mio cammino.',
    make() {
      let t = A.rays(500, 520, 12, 15, 1600, 0) + C(500, 520, 330);
      t += A.band('M440 250C430 130 570 130 560 250', 22);
      t += P('M330 330L420 240L580 240L670 330Z') + A.rect(300, 326, 400, 44, 10);
      t += A.rect(340, 370, 320, 420) + O('M440 370L440 790M560 370L560 790');
      t += A.rect(456, 640, 88, 150, 8) + F.put(F.FLAME, 500, 636, 1.7) + F.put(F.FLAME, 500, 618, 0.8);
      t += A.rect(300, 790, 400, 46, 10) + P('M330 836L670 836L700 900L300 900Z');
      for (const [x, a] of [[250, 200], [262, 250], [750, -20], [738, -70]]) t += F.put(F.HOLLY, x, 900, 2, a);
      t += berries([[262, 880], [738, 880], [226, 910], [774, 910]], 26);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-fiocchi', title: 'I fiocchi di neve', level: 2, ref: 'Isaia 1,18',
    text: 'Nessun fiocco è uguale a un altro. «Diventeranno bianchi come la neve».',
    make() {
      const big = (x, y, r) => {
        let t = F.flake(x, y, r, r * 0.13);
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3 + PI / 6, c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + c * u - s * v, y + s * u + c * v];
          const p2 = q(r * 0.9, r * 0.36), p3 = q(r * 0.9, -r * 0.36);
          t += P(`M${n(q(r * 1.04, 0)[0])} ${n(q(r * 1.04, 0)[1])}L${n(q(r * 1.22, r * 0.11)[0])} ${n(q(r * 1.22, r * 0.11)[1])}L${n(q(r * 1.4, 0)[0])} ${n(q(r * 1.4, 0)[1])}L${n(q(r * 1.22, -r * 0.11)[0])} ${n(q(r * 1.22, -r * 0.11)[1])}Z`);
          t += C(p2[0], p2[1], r * 0.085) + C(p3[0], p3[1], r * 0.085);
          const b = (i * PI) / 3, m = [x + Math.cos(b) * r * 0.5, y + Math.sin(b) * r * 0.5];
          t += C(m[0], m[1], r * 0.1);
        }
        return t;
      };
      let t = land([[-10, 880], [250, 840], [520, 880], [780, 836], [1010, 870]]) + land([[-10, 960], [300, 930], [620, 962], [1010, 930]]);
      t += big(290, 300, 170) + big(730, 420, 150) + big(330, 690, 120);
      for (const [x, y, r] of [[600, 130, 46], [900, 150, 40], [80, 560, 40], [600, 720, 44], [900, 720, 46], [80, 90, 36], [560, 560, 34]]) t += A.star(x, y, r, r * 0.44, 6, 0);
      t += snow([[500, 60], [940, 300], [520, 300], [130, 800], [780, 800], [480, 860], [860, 560]], 16);
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-angelo-tromba', title: 'L’angelo con la tromba', level: 2, ref: 'Luca 2,10',
    text: '«Vi annuncio una grande gioia, che sarà di tutto il popolo».',
    make() {
      let t = A.rays(110, 100, 6, 30, 1600, 0) + F.star(110, 100, 62);
      t += F.stars([[330, 60, 24], [70, 520, 24], [930, 560, 24], [860, 800, 26], [560, 60, 22]]);
      const a = fig({ x: 400, y: 880, h: 640, hair: 'curly', halo: true, wings: 'up', yoke: true, hemBand: true, arms: [[14, -70, 16, 13], [100, 150]], mouth: 'o', feet: false });
      /* la tromba con lo stendardo, tenuta alta */
      const bx = a.hr[0] - 24, by = a.hr[1] + 60, c = Math.cos((-46 * PI) / 180), s = Math.sin((-46 * PI) / 180), q = (u, v) => n(bx + c * u - s * v) + ' ' + n(by + s * u + c * v);
      const tr = P(`M${q(140, 10)}L${q(300, 14)}L${q(300, 250)}L${q(250, 210)}L${q(220, 262)}L${q(180, 220)}L${q(140, 250)}Z`) + P(F.tf('M0 -11L330 -15C350 -17 392 -52 422 -62C434 -20 434 20 422 62C392 52 350 17 330 15L0 11Z', bx, by, 1, -46));
      const sc = [bx + c * 222 - s * 120, by + s * 222 + c * 120];
      t += a.pre + tr + A.star(sc[0], sc[1], 40, 17.5, 5, 0) + a.post;
      t += F.cloud(60, 920, 420, 130) + F.cloud(420, 950, 520, 140);
      return A.svg(t, { sw: 5.5 });
    } });

  D.push({ id: 'natale-coro', title: 'Il coro dei bambini', level: 2, ref: 'Salmo 96,1',
    text: 'Cantate al Signore un canto nuovo: i bambini intonano i canti di Natale.',
    make() {
      let t = '';
      const win = 'M330 420L330 210A170 170 0 0 1 670 210L670 420Z';
      t += P('M294 420L294 210A206 206 0 0 1 706 210L706 420Z') + P(win) + A.clip(win, A.rays(500, 220, 10, 18, 500, 0)) + O(win) + F.star(500, 220, 64);
      t += F.stars([[120, 120, 28], [880, 120, 28], [190, 300, 22], [810, 300, 22]]);
      t += A.rect(-10, 700, 1020, 60) + P('M-10 760L1010 760L1010 1010L-10 1010Z') + O('M-10 900L1010 900');
      const kid = (x, y, o) => { const k = fig(Object.assign({ x, y, h: 330, hd: 1.42, yoke: true, arms: [[16, -52], [16, -52]], mouth: 'o', folds: false, feet: false }, o)); return k.all + A.rect(x - 52, k.hl[1] - 30, 104, 64, 6) + O(`M${x} ${n(k.hl[1] - 30)}L${x} ${n(k.hl[1] + 34)}`); };
      t += kid(240, 720, { hair: 'curly' }) + kid(500, 720, { hair: 'long', fringe: true }) + kid(760, 720, { hair: 'short' });
      t += kid(110, 930, { hair: 'long', fringe: true }) + kid(370, 930, { hair: 'short' }) + kid(630, 930, { hair: 'curly' }) + kid(890, 930, { hair: 'long' });
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-finestra', title: 'La finestra con la candela', level: 2, ref: 'Matteo 5,15',
    text: 'Una candela accesa alla finestra: chi passa nella notte sa che lì è atteso.',
    make() {
      let t = '';
      /* muro di pietre */
      for (let r = 0; r < 9; r++) { const y = r * 116; t += O(`M-10 ${y}L1010 ${y}`); for (let x = r % 2 ? 90 : -20; x < 1010; x += 220) t += O(`M${x} ${y}L${x} ${y + 116}`); }
      t += A.rect(170, 110, 660, 720, 10);
      const gl = 'M214 150L786 150L786 790L214 790Z';
      t += P(gl) + A.clip(gl, P('M200 300C260 420 250 600 214 700L214 140Z') + P('M800 300C740 420 750 600 786 700L786 140Z') + P('M200 150Q500 250 800 150L800 130L200 130Z')) + O(gl);
      t += F.candle(500, 790, 96, 270, { flame: 120 }) + A.rect(430, 762, 140, 30, 10);
      t += O('M500 150L500 372M214 470L440 470M560 470L786 470');
      t += P('M140 830L860 830L880 900L120 900Z') + P('M150 836C190 800 250 836 310 824C370 800 430 838 500 826C570 800 640 838 700 824C760 800 820 836 850 836Z');
      for (const [x, a] of [[250, 200], [262, -100], [750, -20], [738, -80]]) t += F.put(F.HOLLY, x, 880, 1.6, a);
      t += berries([[256, 868], [744, 868]], 24);
      t += P('M150 110C200 70 260 108 320 96C380 70 440 110 500 98C560 70 620 110 680 96C740 70 800 108 850 110L850 122L150 122Z');
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-tavola', title: 'La tavola di Natale', level: 3, ref: 'Salmo 133,1',
    text: 'Com’è bello stare insieme: la tavola è apparecchiata per tutta la famiglia.',
    make() {
      let t = '';
      /* finestra con la neve e sedie */
      t += A.rect(360, 60, 280, 300, 8) + A.rect(382, 82, 108, 122) + A.rect(510, 82, 108, 122) + A.rect(382, 216, 108, 122) + A.rect(510, 216, 108, 122);
      t += snow([[420, 130], [560, 150], [450, 280], [580, 270]], 14);
      for (const x of [150, 850]) t += P(`M${x - 90} 520L${x - 90} 250Q${x} 200 ${x + 90} 250L${x + 90} 520Z`) + P(`M${x - 56} 480L${x - 56} 300Q${x} 268 ${x + 56} 300L${x + 56} 480Z`);
      /* tavolo e tovaglia */
      t += P('M-10 520Q500 470 1010 520L1010 1010L-10 1010Z') + O('M-10 800Q500 760 1010 800M-10 860Q500 820 1010 860');
      for (let i = 0; i < 10; i++) { const x = 50 + i * 100, y = 936 - Math.sin((x / 1000) * PI) * 38; t += A.star(x, y, 26, 11.5, 5, 0); }
      /* centrotavola */
      t += E(500, 610, 190, 46) + F.candle(500, 600, 70, 190, { flame: 100 }) + F.candle(410, 606, 56, 120, { flame: 70 }) + F.candle(590, 606, 56, 120, { flame: 70 });
      for (const [x, a] of [[330, 200], [350, -110], [670, -20], [650, -70], [500, 30], [500, 150]]) t += F.put(F.HOLLY, x, 628, 1.2, a);
      t += berries([[340, 618], [660, 618], [470, 640], [530, 640]], 16);
      /* piatti, bicchieri, posate */
      for (const [x, g] of [[190, 1], [810, -1]]) {
        t += E(x, 700, 130, 44) + E(x, 698, 84, 26);
        t += A.rect(x - g * 170 - 8, 640, 16, 110, 8) + A.rect(x + g * 150 - 8, 690, 16, 90, 8);
        const gx = x + g * 104;
        t += P(`M${gx - 34} 556L${gx + 34} 556C${gx + 34} 602 ${gx + 20} 622 ${gx} 622C${gx - 20} 622 ${gx - 34} 602 ${gx - 34} 556Z`) + A.rect(gx - 8, 622, 16, 36) + E(gx, 660, 36, 9);
      }
      t += E(500, 770, 150, 46) + E(500, 768, 100, 28) + berries([[462, 756], [514, 748], [548, 768]], 24);
      for (let x = 90; x < 1000; x += 82) { const u = (x + 10) / 1020, d = 80 * u * (1 - u); t += O(`M${x} ${n(797 - d)}L${x} ${n(863 - d)}`); }
      for (let i = 0; i < 9; i++) { const x = 100 + i * 100; t += P(`M${x - 24} 990L${x} 972L${x + 24} 990L${x} 1008Z`); }
      for (const x of [150, 850]) t += O(`M${x - 20} 296L${x - 20} 480M${x + 20} 296L${x + 20} 480`);
      /* panettone e cesto del pane */
      t += P('M266 590L280 500L380 500L394 590Z') + P('M270 506C250 450 290 400 330 400C370 400 410 450 390 506C360 520 300 520 270 506Z') + berries([[296, 446], [338, 428], [364, 470], [318, 486]], 12);
      t += P('M640 600C640 560 780 560 780 600L770 650L650 650Z') + E(680, 574, 40, 22, -20) + E(736, 572, 40, 22, 20) + O('M644 622L776 622');
      /* festone sopra la finestra e lampada */
      for (const [x, y, a] of [[60, 60, 20], [170, 96, 10], [290, 110, -4], [710, 110, 184], [830, 96, 170], [940, 60, 160]]) t += F.leaf(x, y, 120, a) ;
      t += berries([[160, 70], [280, 92], [720, 92], [840, 70]], 17);
      return A.svg(t, { sw: 4.5 });
    } });

  D.push({ id: 'natale-biglietto', title: 'Il biglietto di auguri', level: 1,
    text: 'Nel riquadro vuoto puoi disegnare tu, o scrivere i tuoi auguri di Buon Natale.',
    make() {
      let t = A.rect(30, 30, 940, 940, 36) + A.rect(170, 170, 660, 660, 24);
      for (const [x, y, d] of [[100, 100, 0], [900, 100, 90], [900, 900, 180], [100, 900, 270]]) {
        const r = (d * PI) / 180, c = Math.cos(r), sn = Math.sin(r);
        t += F.put(F.HOLLY, x + c * 30, y + sn * 30, 1.2, d) + F.put(F.HOLLY, x - sn * 30, y + c * 30, 1.2, d + 90) + C(x, y, 24);
      }
      for (const [x, y] of [[500, 100], [500, 900], [100, 500], [900, 500]]) t += A.star(x, y, 46, 20, 5, 0);
      for (const [x, y] of [[350, 100], [650, 100], [350, 900], [650, 900], [100, 350], [100, 650], [900, 350], [900, 650]]) t += C(x, y, 24);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-stella-carta', title: 'La stella cometa di carta', level: 1, ref: 'Matteo 2,2',
    text: '«Abbiamo visto spuntare la sua stella e siamo venuti ad adorarlo».',
    make() {
      const cx = 600, cy = 400;
      let t = F.stars([[110, 110, 34], [300, 240, 26], [880, 120, 30], [900, 760, 34], [640, 880, 28], [110, 420, 26]]);
      t += O(`M${cx} -10L${cx} ${cy - 290}`);
      for (const [da, f, w] of [[-16, 0.82, 56], [16, 0.86, 56], [0, 1, 70]]) {
        const a = ((142 + da) * PI) / 180, c = Math.cos(a), s = Math.sin(a), L = 640 * f, q = (d, o) => n(cx + c * d - s * o) + ' ' + n(cy + s * d + c * o);
        t += P(`M${q(0, -w)}Q${q(L * 0.55, -w * 1.15)} ${q(L, 0)}Q${q(L * 0.55, w * 1.15)} ${q(0, w)}Z`);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 - PI / 2, R = i % 2 ? 190 : 300, r = 96, p = (ang, rad) => n(cx + Math.cos(ang) * rad) + ' ' + n(cy + Math.sin(ang) * rad);
        t += i % 2 ? P(`M${p(a, R)}L${p(a - PI / 8, r)}L${cx} ${cy}L${p(a + PI / 8, r)}Z`) : P(`M${p(a, R)}L${p(a - PI / 8, r)}L${cx} ${cy}Z`) + P(`M${p(a, R)}L${p(a + PI / 8, r)}L${cx} ${cy}Z`);
      }
      t += C(cx, cy, 54);
      return A.svg(t, { sw: 6 });
    } });

  D.push({ id: 'natale-zampognari', title: 'Gli zampognari', level: 2,
    text: 'Scendono dai monti con la zampogna e la ciaramella: la loro musica annuncia che Natale è vicino.',
    make() {
      let t = F.stars([[90, 90, 26], [300, 150, 22], [520, 70, 24], [930, 110, 26], [730, 190, 22]]);
      t += snow([[190, 250], [440, 230], [640, 300], [860, 280], [60, 400], [960, 420]], 15);
      t += F.cottage(-40, 800, 300, 330, { win: [0.6], wy: 0.6, door: 0.2, chim: 0.7 }) + F.cottage(700, 800, 340, 300, { win: [0.3], wy: 0.58, door: 0.72, chim: 0.3 });
      t += F.fir(520, 800, 190, 330, 4, { snow: true });
      t += land([[-10, 800], [250, 780], [500, 796], [750, 780], [1010, 800]]);
      /* lo zampognaro con la zampogna */
      const z = fig({ x: 330, y: 930, h: 470, legs: true, hat: true, beard: 1, mantle: true, arms: [[14, -62], [14, -50]], mouth: 'none' });
      t += z.pre;
      t += A.band(`M${z.hc[0] + 6} ${z.hc[1] + 34}L${z.hc[0] + 40} ${z.hc[1] + 110}`, 12);
      t += A.band(`M${z.hc[0] - 30} ${z.hc[1] + 200}L${z.hc[0] - 44} ${z.hc[1] + 380}M${z.hc[0] + 6} ${z.hc[1] + 206}L${z.hc[0] + 2} ${z.hc[1] + 400}M${z.hc[0] + 40} ${z.hc[1] + 200}L${z.hc[0] + 50} ${z.hc[1] + 360}`, 15);
      t += P(`M${z.hc[0] - 60} ${z.hc[1] + 130}C${z.hc[0] - 70} ${z.hc[1] + 80} ${z.hc[0] + 90} ${z.hc[1] + 70} ${z.hc[0] + 90} ${z.hc[1] + 140}C${z.hc[0] + 90} ${z.hc[1] + 200} ${z.hc[0] + 50} ${z.hc[1] + 222} ${z.hc[0]} ${z.hc[1] + 222}C${z.hc[0] - 40} ${z.hc[1] + 222} ${z.hc[0] - 56} ${z.hc[1] + 180} ${z.hc[0] - 60} ${z.hc[1] + 130}Z`);
      t += z.arms + z.head;
      /* il ragazzo con la ciaramella */
      const c = fig({ x: 660, y: 940, h: 400, legs: true, beanie: true, mantle: true, arms: [[20, -40], [20, -40]], mouth: 'none' });
      t += c.pre + P(`M${c.hc[0] - 7} ${c.hc[1] + 26}L${c.hc[0] + 7} ${c.hc[1] + 26}L${c.hc[0] + 18} ${c.hc[1] + 220}C${c.hc[0] + 36} ${c.hc[1] + 240} ${c.hc[0] + 40} ${c.hc[1] + 262} ${c.hc[0] + 40} ${c.hc[1] + 270}L${c.hc[0] - 40} ${c.hc[1] + 270}C${c.hc[0] - 40} ${c.hc[1] + 262} ${c.hc[0] - 36} ${c.hc[1] + 240} ${c.hc[0] - 18} ${c.hc[1] + 220}Z`) + c.arms + c.head;
      t += F.tuft(110, 980, 1.2) + F.rock(900, 990, 120, 50) + F.sheep(880, 930, 1.5, { flip: true });
      return A.svg(t, { sw: 5 });
    } });

  D.push({ id: 'natale-mercatino', title: 'Il mercatino di Natale', level: 3,
    text: 'Casette di legno, luci e profumo di dolci: in piazza c’è il mercatino.',
    make() {
      let t = F.stars([[80, 80, 24], [260, 130, 21], [740, 130, 21], [920, 80, 24], [500, 40, 20]]);
      t += F.church(540, 470, 1.0) + land([[-10, 480], [300, 450], [700, 460], [1010, 440]]);
      t += F.fir(500, 760, 300, 520, 5, { garland: true }) + F.star(500, 222, 50);
      for (const [x, y] of [[440, 660], [560, 664], [500, 590], [450, 520], [552, 520], [500, 440], [468, 372], [532, 376]]) t += C(x, y, 17);
      /* le due casette */
      const stall = (x, w, v) => {
        let s = A.rect(x, 520, w, 320) + A.rect(x + 26, 560, w - 52, 150);
        const roof = `M${x - 26} 532L${x + w / 2} 400L${x + w + 26} 532Z`;
        s += P(roof) + A.clip(roof, O(`M${x - 40} 480Q${x + w * 0.25} 430 ${x + w / 2} 474Q${x + w * 0.75} 430 ${x + w + 40} 480`)) + O(roof);
        let sc = `M${x - 26} 532`;
        const m = 6;
        for (let i = 0; i < m; i++) sc += `Q${n(x - 26 + ((i + 0.5) * (w + 52)) / m)} 596 ${n(x - 26 + ((i + 1) * (w + 52)) / m)} 532`;
        s += P(sc + 'Z');
        s += A.rect(x - 10, 706, w + 20, 30, 6);
        for (let i = 0; i < 4; i++) { const px = x + 60 + i * ((w - 120) / 3); s += v ? C(px, 676, 26) + A.rect(px - 7, 642, 14, 12, 3) : P(A.tf(A.HEART || 'M0 300C-300 80 -380 -120 -250 -240C-150 -330 -30 -280 0 -180C30 -280 150 -330 250 -240C380 -120 300 80 0 300Z', px, 672, 0.1, false)); }
        s += O(`M${x + w * 0.33} 736L${x + w * 0.33} 840M${x + w * 0.66} 736L${x + w * 0.66} 840`);
        return s;
      };
      t += stall(40, 330, 0) + stall(630, 330, 1);
      t += P('M-10 840L1010 840L1010 1010L-10 1010Z');
      /* la gente */
      t += fig({ x: 220, y: 950, h: 330, legs: true, beanie: true, hair: 'long', arms: [[10, 5], [70, 120]], look: 1 }).all;
      t += fig({ x: 110, y: 960, h: 230, hd: 1.4, legs: true, beanie: true, arms: [[130, 160], [10, 5]], look: 1 }).all;
      t += fig({ x: 800, y: 950, h: 340, legs: true, hat: true, beard: 1, arms: [[70, 120], [10, 5]], look: -1 }).all;
      t += fig({ x: 500, y: 968, h: 240, hd: 1.4, legs: true, beanie: true, hair: 'long', arms: [[20, 30], [20, 30]] }).all;
      t += snow([[160, 260], [330, 340], [680, 330], [860, 250], [960, 400], [40, 420]], 14);
      return A.svg(t, { sw: 4.5 });
    } });

  ADC.addDrawings('natale', D);
})();
