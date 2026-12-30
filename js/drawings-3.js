/* Arca dei Colori — catalogo dei disegni · parte 3: vita di Gesù, vetrate e rosoni */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, add = ADC.addDrawing, n = A.n, PI = Math.PI;

  add({
    id: 'nativita', title: 'La nascita di Gesù', ref: 'Luca 2,1-20', cat: 'gesu', level: 2,
    text: 'A Betlemme Maria diede alla luce Gesù, lo avvolse in fasce e lo depose in una mangiatoia.',
    make() {
      let t = A.rays(500, 120, 18, 10, 1600, 0);
      t += A.star(500, 120, 96, 34, 8, 0);
      t += A.path('M-10 820Q500 770 1010 820L1010 1010L-10 1010Z');
      t += A.rect(176, 400, 36, 440) + A.rect(788, 400, 36, 440);
      t += A.path('M110 392L500 214L890 392L852 436L500 274L148 436Z');
      const maria = { x: 285, y: 870, h: 410, veil: true, halo: true, arms: [42, 62], eyes: 'closed' };
      const gius = { x: 722, y: 870, h: 440, cloth: true, beard: 1, arms: [16, 22] };
      t += A.person(maria);
      const hr = A.hand(gius, 1);
      t += A.band(`M${n(hr[0])} 880L${n(hr[0])} 440`, 13);
      t += A.person(gius);
      t += A.circle(hr[0], hr[1], 19.5);
      /* mangiatoia */
      t += A.band('M420 850L590 930M580 850L410 930', 13);
      t += A.path('M380 770L620 770L590 866L410 866Z');
      t += A.path(A.scallop(500, 764, 128, 30, 13));
      t += A.circle(432, 716, 46);
      t += A.path('M452 700C510 676 590 690 606 728C590 762 508 764 452 742Z') + A.open('M500 690Q486 722 500 754M556 692Q544 724 558 756');
      t += A.circle(432, 716, 29) + A.thin(A.open('M420 716Q425 721 430 716M436 716Q441 721 446 716M428 728Q433 733 438 728'), 2.8);
      t += A.sheep(100, 945, 0.82, false) + A.sheep(905, 950, 0.82, true);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'magi', title: 'I Magi e la stella', ref: 'Matteo 2,1-12', cat: 'gesu', level: 3,
    text: 'Dall’oriente tre sapienti seguirono una stella fino a Betlemme e offrirono al Bambino oro, incenso e mirra.',
    make() {
      let t = '';
      t += A.path('M770 150C640 190 420 170 250 60C420 220 640 250 800 200Z');
      t += A.star(790, 160, 92, 34, 8, 0);
      for (const [x, y, r] of [[120, 120, 22], [330, 250, 18], [560, 90, 18], [930, 330, 20], [80, 330, 16], [480, 300, 14]]) t += A.star(x, y, r, r * 0.45, 5, 0);
      t += A.path('M-10 560Q200 470 420 540T800 500T1010 540L1010 1010L-10 1010Z');
      /* Betlemme in lontananza */
      t += A.rect(40, 470, 70, 80) + A.path('M40 470A35 35 0 0 1 110 470Z') + A.rect(110, 500, 60, 50) + A.rect(62, 505, 22, 45);
      t += A.palm(905, 610, 0.9, -24);
      t += A.path('M-10 880Q260 820 520 870T1010 850L1010 1010L-10 1010Z');
      const kings = [
        { x: 205, y: 900, h: 400, crown: true, beard: 2, hair: 'long', arms: [36, 36], drape: 'l', hemBand: true },
        { x: 500, y: 915, h: 410, crown: true, beard: 1, hair: 'short', arms: [36, 36], hemBand: true },
        { x: 795, y: 900, h: 400, crown: true, hair: 'long', arms: [36, 36], drape: 'r', hemBand: true }
      ];
      kings.forEach((p, i) => {
        t += A.person(p);
        const cx = p.x, cy = p.y - p.h * 0.36;
        if (i === 0) t += A.rect(cx - 46, cy - 26, 92, 66, 6) + A.rect(cx - 52, cy - 44, 104, 24, 6) + A.circle(cx, cy - 52, 9) + A.open(`M${cx} ${cy - 20}L${cx} ${cy + 40}`);
        else if (i === 1) t += A.path(`M${cx - 30} ${cy + 44}C${cx - 62} ${cy + 10} ${cx - 40} ${cy - 30} ${cx - 16} ${cy - 36}L${cx + 16} ${cy - 36}C${cx + 40} ${cy - 30} ${cx + 62} ${cy + 10} ${cx + 30} ${cy + 44}Z`) + A.rect(cx - 20, cy - 54, 40, 18, 5) + A.circle(cx, cy - 64, 9);
        else t += A.path(`M${cx - 44} ${cy + 44}L${cx - 36} ${cy - 10}Q${cx} ${cy - 60} ${cx + 36} ${cy - 10}L${cx + 44} ${cy + 44}Z`) + A.open(`M${cx - 38} ${cy - 2}L${cx + 38} ${cy - 2}`) + A.circle(cx, cy - 44, 9);
        const hl = A.hand(p, -1), hr = A.hand(p, 1);
        t += A.circle(hl[0] + 8, hl[1] + 4, 18) + A.circle(hr[0] - 8, hr[1] + 4, 18);
      });
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'battesimo', title: 'Il battesimo di Gesù', ref: 'Matteo 3,13-17', cat: 'gesu', level: 2,
    text: 'Giovanni battezzò Gesù nel fiume Giordano. Lo Spirito scese su di lui come una colomba.',
    make() {
      let t = A.rays(440, 130, 16, 8);
      t += A.circle(440, 130, 180);
      t += A.dove(440, 190, 0.72, false, false);
      t += A.path('M-10 620Q160 540 330 600T640 560T1010 600L1010 1010L-10 1010Z');
      t += A.palm(110, 640, 0.95, 20);
      t += A.waves(690, 18, 110, 1010);
      const gesu = { x: 440, y: 930, h: 470, hair: 'long', beard: 1, halo: true, arms: [16, 16], eyes: 'closed', feet: false };
      const giov = { x: 700, y: 835, h: 450, hair: 'long', beard: 2, arms: [[128, 46], 20], drape: 'l' };
      t += A.path('M560 1010Q640 800 820 790T1010 760L1010 1010Z');
      t += A.person(gesu);
      t += A.person(giov);
      const hl = A.hand(giov, -1);
      t += A.path(`M${hl[0] - 34} ${hl[1] - 8}Q${hl[0] - 8} ${hl[1] + 30} ${hl[0] + 26} ${hl[1] - 2}Z`);
      for (const [dx, dy] of [[-30, 26], [-8, 40]]) t += A.path(`M${hl[0] + dx} ${hl[1] + dy}C${hl[0] + dx - 9} ${hl[1] + dy + 16} ${hl[0] + dx + 9} ${hl[1] + dy + 16} ${hl[0] + dx} ${hl[1] + dy}Z`);
      t += A.waves(800, 22, 120, 1010, 30) + A.waves(885, 22, 120, 1010, 90) + A.waves(960, 22, 120, 1010, 20);
      t += A.band('M905 835C900 760 930 720 915 660', 12) + A.band('M950 825C960 760 935 730 955 680', 12) + A.ellipse(914, 650, 9, 22) + A.ellipse(956, 668, 9, 22);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'pastore', title: 'Il buon pastore', ref: 'Giovanni 10,11 · Salmo 23', cat: 'gesu', level: 2,
    text: 'Gesù è il buon pastore: conosce le sue pecore una per una e dà la vita per loro.',
    make() {
      let t = A.sun(140, 140, 62, 12, 44);
      t += A.cloud(560, 200, 320) + A.cloud(260, 300, 200);
      t += A.path('M-10 640Q250 540 520 620T1010 590L1010 1010L-10 1010Z');
      t += A.tree(880, 700, 1.3);
      t += A.path('M-10 880Q250 820 520 870T1010 850L1010 1010L-10 1010Z');
      const g = { x: 480, y: 900, h: 590, hair: 'long', beard: 1, halo: true, arms: [58, 26], drape: 'l' };
      const hr = A.hand(g, 1), hl = A.hand(g, -1);
      t += A.band(`M${n(hr[0])} 915L${n(hr[0])} 300C${n(hr[0])} 235 ${n(hr[0] + 86)} 235 ${n(hr[0] + 86)} 300`, 15);
      t += A.person(g);
      t += A.circle(hr[0], hr[1], 26);
      /* agnellino in braccio */
      const k = A.at(hl[0] + 60, hl[1] - 6, 1.05, true);
      t += k.path(A.scallop(0, 0, 62, 40, 11));
      t += k.ellipse(52, -42, 11, 6, -30) + k.path('M62 -56C82 -58 92 -40 88 -22C84 -8 70 -4 60 -8C48 -14 46 -30 50 -44C52 -52 56 -55 62 -56Z') + k.dot(74, -32, 3);
      t += A.circle(hl[0], hl[1], 26);
      t += A.sheep(160, 945, 1.2, false) + A.sheep(820, 955, 1.15, true);
      t += A.flower(330, 960, 20, 0) + A.flower(650, 965, 20, 0) + A.flower(50, 820, 20, 50);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'bambini', title: 'Gesù e i bambini', ref: 'Marco 10,14', cat: 'gesu', level: 2,
    text: '«Lasciate che i bambini vengano a me»: Gesù li accoglieva e li benediceva.',
    make() {
      let t = A.sun(860, 140, 62, 12, 44);
      t += A.cloud(80, 210, 300) + A.cloud(480, 150, 230);
      t += A.path('M-10 650Q250 560 520 630T1010 600L1010 1010L-10 1010Z');
      t += A.tree(110, 720, 1.25);
      t += A.path('M-10 890Q250 830 520 880T1010 860L1010 1010L-10 1010Z');
      t += A.person({ x: 500, y: 880, h: 560, hair: 'long', beard: 1, halo: true, arms: [72, 72], drape: 'l' });
      t += A.person({ x: 225, y: 935, h: 310, hair: 'short', arms: [20, 138] });
      t += A.person({ x: 785, y: 935, h: 310, hair: 'long', arms: [138, 20], hemBand: true });
      t += A.person({ x: 640, y: 975, h: 240, hair: 'short', arms: [150, 150], sash: false, stripes: 4 });
      t += A.flower(380, 965, 22, 0) + A.flower(920, 960, 20, 0) + A.flower(60, 950, 20, 0);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'pani', title: 'Cinque pani e due pesci', ref: 'Giovanni 6,1-13', cat: 'gesu', level: 2,
    text: 'Un ragazzo offrì cinque pani e due pesci: Gesù li benedisse e sfamò una grande folla.',
    make() {
      let t = A.rays(500, 430, 16, 0);
      t += A.circle(500, 430, 420);
      t += A.path('M-10 800L1010 800L1010 1010L-10 1010Z');
      t += A.fish(385, 290, 2.3, false) + A.fish(650, 255, 2.1, true);
      const loaf = (x, y, rx, ry) => A.ellipse(x, y, rx, ry) + A.thin(A.open(`M${x - rx * 0.5} ${y - ry * 0.25}Q${x - rx * 0.35} ${y - ry * 0.6} ${x - rx * 0.15} ${y - ry * 0.3}M${x} ${y - ry * 0.3}Q${x + rx * 0.15} ${y - ry * 0.65} ${x + rx * 0.35} ${y - ry * 0.3}`), 4);
      t += loaf(500, 395, 100, 66) + loaf(300, 500, 92, 66) + loaf(700, 500, 92, 66) + loaf(425, 480, 96, 66) + loaf(580, 480, 96, 66);
      const body = 'M190 560L810 560C800 760 706 866 500 876C294 866 200 760 190 560Z';
      let weave = '';
      for (const y of [640, 720, 800]) weave += A.open(`M150 ${y}Q500 ${y + 44} 850 ${y}`);
      for (let i = 1; i < 10; i++) { const x = 190 + i * 62; weave += A.open(`M${x} 540L${n(500 + (x - 500) * 0.74)} 900`); }
      t += A.path(body) + A.clip(body, weave) + A.open(body);
      t += A.path('M168 520Q500 580 832 520L832 578Q500 640 168 578Z');
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'tempesta', title: 'Gesù calma la tempesta', ref: 'Marco 4,35-41', cat: 'gesu', level: 3,
    text: 'Nella barca sbattuta dalle onde Gesù disse al vento: «Taci, calmati!». E ci fu una grande bonaccia.',
    make() {
      let t = A.cloud(-60, 230, 420) + A.cloud(310, 170, 380) + A.cloud(640, 240, 420);
      t += A.path('M820 235L770 345L815 345L760 470L880 310L830 310L862 235Z') + A.path('M150 225L120 310L152 310L118 400L205 285L170 285L192 225Z');
      t += A.waves(560, 30, 170, 1010, 40);
      t += A.band('M610 700L610 250', 13);
      t += A.path('M622 268Q780 340 800 560L622 580Z') + A.open('M622 380Q720 400 778 440M622 480Q730 490 796 520');
      t += A.person({ x: 250, y: 800, h: 300, hair: 'short', beard: 1, arms: [150, 150], feet: false });
      t += A.person({ x: 775, y: 790, h: 290, cloth: true, arms: [150, 40], feet: false });
      t += A.person({ x: 440, y: 800, h: 430, hair: 'long', beard: 1, halo: true, arms: [118, 118], drape: 'l', feet: false });
      const hull = 'M130 590Q500 730 870 570Q810 810 500 822Q210 812 130 590Z';
      t += A.path(hull) + A.clip(hull, A.open('M120 660Q500 790 880 640M160 720Q500 840 850 700'));
      t += A.open(hull);
      t += A.path('M-10 760C40 700 110 690 150 740C120 740 100 760 110 790C60 800 20 790 -10 800Z');
      t += A.waves(820, 34, 170, 1010) + A.waves(905, 30, 150, 1010, 70) + A.waves(975, 26, 140, 1010, 20);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'calvario', title: 'Le tre croci', ref: 'Luca 23,33', cat: 'gesu', level: 1,
    text: 'Sul monte Calvario Gesù fu crocifisso tra due malfattori. Dalla croce perdonò tutti.',
    make() {
      let t = A.rays(500, 640, 18, 5);
      t += A.circle(500, 640, 250);
      t += A.cloud(40, 250, 300) + A.cloud(670, 220, 300);
      t += A.cross(500, 190, 300, 540, 300, 64) + A.cross(225, 400, 200, 390, 200, 46) + A.cross(775, 400, 200, 390, 200, 46);
      t += A.path('M-10 820Q500 480 1010 820L1010 1010L-10 1010Z');
      t += A.path('M-10 930Q250 860 500 910T1010 900L1010 1010L-10 1010Z');
      for (const [x, y, r] of [[330, 800, 22], [390, 830, 15], [640, 810, 20], [700, 838, 14]]) t += A.ellipse(x, y, r, r * 0.7);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'risorto', title: 'La tomba vuota', ref: 'Matteo 28,6', cat: 'gesu', level: 2,
    text: '«Non è qui: è risorto!» Il mattino di Pasqua la pietra era rotolata via e la tomba era vuota.',
    make() {
      let t = A.rays(760, 400, 18, 4);
      t += A.circle(760, 400, 190);
      t += A.path('M560 620Q760 500 1010 600L1010 900L560 900Z');
      for (const [x, y, s] of [[790, 478, 1], [735, 505, 0.72], [848, 500, 0.72]]) t += A.cross(x, y, 44 * s, 86 * s, 44 * s, 11 * s);
      t += A.path('M-10 880Q250 830 500 870T1010 850L1010 1010L-10 1010Z');
      t += A.path('M40 890C20 580 170 390 390 390C610 390 740 580 720 890Z');
      t += A.thin(A.open('M110 620Q150 600 180 630M560 520Q600 510 620 545M250 440Q300 425 330 450M620 700Q650 690 670 720'), 4);
      t += A.path('M250 890L250 660A120 120 0 0 1 490 660L490 890Z');
      t += A.path('M300 890L300 840Q370 815 440 840L440 890Z') + A.path('M330 836Q350 800 395 812Q420 820 412 838Z');
      t += A.circle(640, 780, 128) + A.thin(A.open('M560 730Q600 700 650 716M600 830Q650 850 700 820M690 740Q712 760 706 790'), 4);
      for (const [x, y] of [[110, 920], [180, 950], [850, 930], [925, 955]]) {
        t += A.open(`M${x} ${y + 55}Q${x + 6} ${y + 20} ${x} ${y}`);
        t += A.path(`M${x} ${y + 6}C${x - 34} ${y - 4} ${x - 34} ${y - 40} ${x - 20} ${y - 52}Q${x - 10} ${y - 30} ${x} ${y - 58}Q${x + 10} ${y - 30} ${x + 20} ${y - 52}C${x + 34} ${y - 40} ${x + 34} ${y - 4} ${x} ${y + 6}Z`);
      }
      return A.svg(t, { sw: 5.5 });
    }
  });

  /* ============ Vetrate e rosoni (generati con la geometria) ============ */
  const P = (cx, cy, r, a) => `${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`;
  function petal(cx, cy, r0, r1, a, half, bulge) {
    const rm = r0 + (r1 - r0) * (bulge || 0.5);
    return A.path(`M${P(cx, cy, r0, a)}Q${P(cx, cy, rm, a - half)} ${P(cx, cy, r1, a)}Q${P(cx, cy, rm, a + half)} ${P(cx, cy, r0, a)}Z`);
  }
  function spokes(cx, cy, r0, r1, count, rot) {
    let t = '';
    for (let i = 0; i < count; i++) { const a = (rot || 0) + (i / count) * PI * 2; t += A.open(`M${P(cx, cy, r0, a)}L${P(cx, cy, r1, a)}`); }
    return t;
  }

  add({
    id: 'rosone', title: 'Il rosone della cattedrale', ref: 'Salmo 27,4', cat: 'vetrate', level: 3,
    text: 'I rosoni delle cattedrali raccontano la fede con la luce e con i colori.',
    make() {
      const c = 500;
      let t = A.circle(c, c, 480) + A.circle(c, c, 446);
      t += spokes(c, c, 446, 480, 24, PI / 24);
      t += spokes(c, c, 262, 446, 12, PI / 12);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2;
        t += petal(c, c, 262, 440, a, 0.25, 0.52) + A.circle(c + Math.cos(a) * 356, c + Math.sin(a) * 356, 30);
        t += A.circle(c + Math.cos(a + PI / 12) * 414, c + Math.sin(a + PI / 12) * 414, 17);
      }
      t += A.circle(c, c, 262) + A.circle(c, c, 232) + spokes(c, c, 232, 262, 16, 0);
      t += spokes(c, c, 110, 232, 8, PI / 8);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; t += petal(c, c, 108, 226, a, 0.36, 0.5) + A.circle(c + Math.cos(a) * 172, c + Math.sin(a) * 172, 20); }
      t += A.circle(c, c, 110) + A.circle(c, c, 88);
      t += A.poly([[c - 17, c - 70], [c + 17, c - 70], [c + 17, c - 17], [c + 70, c - 17], [c + 70, c + 17], [c + 17, c + 17], [c + 17, c + 70], [c - 17, c + 70], [c - 17, c + 17], [c - 70, c + 17], [c - 70, c - 17], [c - 17, c - 17]]);
      for (const [x, y] of [[45, 45], [955, 45], [45, 955], [955, 955]]) t += A.circle(x, y, 60) + A.star(x, y, 40, 17, 4, 0);
      return A.svg(t, { sw: 4.5 });
    }
  });

  add({
    id: 'vetrata-croce', title: 'La vetrata della croce', ref: 'Giovanni 8,12', cat: 'vetrate', level: 3,
    text: '«Io sono la luce del mondo»: una vetrata gotica con la croce al centro.',
    make() {
      const outer = 'M150 985L150 430Q150 110 500 20Q850 110 850 430L850 985Z';
      const inner = 'M190 950L190 430Q190 150 500 66Q810 150 810 430L810 950Z';
      const cx = 500, cy = 400;
      let panes = A.circle(cx, cy, 340) + A.circle(cx, cy, 215);
      panes += A.rays(cx, cy, 16, 11.25);
      panes += A.circle(cx, cy, 215, 'fill="none"') + A.circle(cx, cy, 340, 'fill="none"');
      let t = A.path(outer) + A.path(inner) + A.clip(inner, panes + A.open('M150 800L850 800'));
      /* fascia in basso con archetti */
      let arches = '';
      for (let i = 0; i < 5; i++) { const x = 190 + i * 124; arches += A.path(`M${x} 960L${x} 870A62 62 0 0 1 ${x + 124} 870L${x + 124} 960Z`) + A.circle(x + 62, 880, 26); }
      t += A.clip(inner, arches) + A.open(inner);
      /* croce con riquadri */
      t += A.cross(cx, 130, 400, 640, 400, 96);
      let cells = '';
      for (const y of [200, 270, 520, 590, 660, 730]) cells += A.open(`M${cx - 48} ${y}L${cx + 48} ${y}`);
      for (const x of [370, 440, 560, 630]) cells += A.open(`M${x} ${322 - 48}L${x} ${322 + 48}`);
      t += cells + A.circle(cx, 322, 40) + A.circle(cx, 322, 18);
      for (const [x, y] of [[70, 80], [930, 80]]) t += A.star(x, y, 46, 19, 4, 0);
      return A.svg(t, { sw: 4.5 });
    }
  });

  add({
    id: 'stella', title: 'Il mandala della stella', ref: 'Matteo 2,10', cat: 'vetrate', level: 3,
    text: 'Al vedere la stella provarono una gioia grandissima. Un mandala a otto punte da colorare con calma.',
    make() {
      const c = 500;
      let t = A.circle(c, c, 482) + A.circle(c, c, 452);
      t += spokes(c, c, 452, 482, 32, 0);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 + PI / 16; t += petal(c, c, 330, 448, a, 0.17, 0.45); }
      t += A.star(c, c, 440, 250, 8, 0);
      t += A.circle(c, c, 300) + spokes(c, c, 190, 300, 16, PI / 16);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 - PI / 2; t += A.circle(c + Math.cos(a) * 372, c + Math.sin(a) * 372, 24); }
      t += A.star(c, c, 296, 170, 8, PI / 8);
      t += A.circle(c, c, 190);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; t += petal(c, c, 70, 186, a, 0.38, 0.55); }
      t += A.circle(c, c, 70) + A.star(c, c, 62, 26, 8, 0) + A.circle(c, c, 18);
      for (const [x, y] of [[50, 50], [950, 50], [50, 950], [950, 950]]) t += A.star(x, y, 44, 18, 4, PI / 4) + A.circle(x, y, 12);
      return A.svg(t, { sw: 4.5 });
    }
  });

  add({
    id: 'vetrata-colomba', title: 'La vetrata della colomba', ref: 'Atti 2,1-4', cat: 'vetrate', level: 3,
    text: 'A Pentecoste lo Spirito Santo scese sugli apostoli: una vetrata rotonda con la colomba e le fiamme.',
    make() {
      const c = 500;
      let t = A.circle(c, c, 482) + A.circle(c, c, 440) + spokes(c, c, 440, 482, 20, 0);
      t += A.rays(c, c - 20, 20, 9, 440, 0);
      t += A.circle(c, c - 20, 300);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * PI * 2 + PI / 10, x = c + Math.cos(a) * 372, y = c - 20 + Math.sin(a) * 372;
        const k = A.at(x, y, 0.62, false);
        t += k.path('M0 60C-46 30 -26 -20 -6 -66C6 -30 44 -10 30 36C24 54 12 62 0 60Z') + k.path('M2 48C-14 34 -8 14 2 -6C10 14 18 30 2 48Z');
      }
      t += A.circle(c, c - 20, 300, 'fill="none"');
      t += A.circle(c, c - 20, 236);
      t += A.dove(c + 10, c + 55, 1.42, false, false);
      return A.svg(t, { sw: 4.5 });
    }
  });
})();
