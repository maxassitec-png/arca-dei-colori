/* Arca dei Colori — catalogo dei disegni · parte 2: storie dell'Antico Testamento */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, add = ADC.addDrawing;
  const MOON = (x, y, s) => A.path(A.tf('M30 -82.7A88 88 0 1 0 30 82.7A96 96 0 0 1 30 -82.7Z', x, y, s, false));
  A.moon = MOON;

  add({
    id: 'creazione', title: 'La creazione', ref: 'Genesi 1', cat: 'antico', level: 2,
    text: 'In principio Dio creò il cielo e la terra, la luce, le piante e ogni essere vivente. E vide che era cosa buona.',
    make() {
      let t = A.path('M500 -10C430 150 570 300 500 480L1010 480L1010 -10Z');
      t += A.sun(215, 185, 82, 14, 56);
      t += MOON(790, 190, 1);
      for (const [x, y, r] of [[620, 110, 22], [915, 85, 20], [935, 320, 24], [640, 330, 20], [775, 400, 16]]) t += A.star(x, y, r, r * 0.45, 5, 0);
      t += A.dove(350, 390, 0.5, false, false);
      t += A.path('M-10 540Q200 450 430 510T1010 480L1010 1010L-10 1010Z');
      t += A.tree(770, 720, 1.5);
      for (const [x, y] of [[715, 470], [790, 440], [835, 505], [760, 525], [700, 540]]) t += A.circle(x, y, 15);
      t += A.sheep(255, 715, 1.3, false);
      t += A.flower(480, 640, 26, 70) + A.flower(585, 690, 24, 60) + A.flower(90, 640, 22, 60) + A.flower(935, 690, 22, 60);
      t += A.waves(800, 22, 125, 1010);
      t += A.fish(250, 910, 1.4, false) + A.fish(560, 890, 1.15, true) + A.fish(820, 925, 1.3, true);
      for (const [x, y, r] of [[400, 870, 10], [420, 840, 6], [700, 950, 9]]) t += A.circle(x, y, r);
      return A.svg(t, { sw: 5.5 });
    }
  });

  function giraffe(x, flip) {
    const k = A.at(x, 0, 1, flip);
    return k.path('M-17 380L-12 240L12 240L17 380Z') +
      k.circle(-1, 275, 9) + k.circle(4, 310, 10) + k.circle(-4, 348, 9) +
      k.ellipse(-22, 212, 13, 7, 30) +
      k.open('M-2 206L-6 182M12 204L14 180') + k.circle(-6, 177, 6.5) + k.circle(14, 175, 6.5) +
      k.path('M-18 222C-18 200 6 194 30 202C52 208 58 228 46 238C30 248 -16 248 -18 222Z') +
      k.dot(8, 216, 3.6) + A.thin(k.open('M34 232Q42 234 48 228'), 3);
  }
  function elephantFace(cx, cy, r) {
    return A.ellipse(cx - r * 1.05, cy - r * 0.1, r * 0.62, r * 0.82) + A.ellipse(cx + r * 1.05, cy - r * 0.1, r * 0.62, r * 0.82) +
      A.circle(cx, cy, r) + A.band(`M${cx} ${cy + r * 0.25}Q${cx} ${cy + r * 1.15} ${cx + r * 0.62} ${cy + r * 1.05}`, r * 0.36, 4) +
      A.dot(cx - r * 0.42, cy - r * 0.2, 3) + A.dot(cx + r * 0.42, cy - r * 0.2, 3);
  }

  add({
    id: 'arca', title: 'L’arca di Noè', ref: 'Genesi 6–9', cat: 'antico', level: 2,
    text: 'Noè costruì l’arca e vi fece entrare gli animali, a due a due. Dopo il diluvio Dio fece splendere l’arcobaleno.',
    make() {
      let t = '';
      for (const r of [480, 428, 376, 324, 272]) t += A.path(`M${500 - r} 600A${r} ${r} 0 0 1 ${500 + r} 600Z`);
      t += A.cloud(-70, 640, 300) + A.cloud(770, 640, 300);
      t += A.dove(230, 150, 0.55, false, true);
      t += giraffe(410, false) + giraffe(590, true);
      t += A.rect(300, 440, 400, 162);
      t += A.path('M262 446L332 356L668 356L738 446Z');
      t += A.thin(A.open('M300 401L700 401M360 356L330 446M450 356L440 446M550 356L560 446M640 356L670 446'), 4);
      t += A.circle(378, 522, 40) + A.circle(622, 522, 40);
      t += A.path(A.scallop(378, 524, 29, 29, 10)) + A.circle(378, 526, 19) + A.dot(371, 522, 2.8) + A.dot(385, 522, 2.8) + A.thin(A.open('M373 532Q378 537 383 532'), 3);
      t += elephantFace(622, 518, 17);
      t += A.path('M458 602L458 512A42 42 0 0 1 542 512L542 602Z') + A.open('M500 470L500 602');
      t += A.sheep(215, 602, 0.72, false);
      const noe = { x: 785, y: 606, h: 190, beard: 2, cloth: true, arms: [18, 130] };
      t += A.person(noe);
      const hull = 'M140 600L860 600C842 730 770 800 690 808L310 808C230 800 158 730 140 600Z';
      t += A.path(hull) + A.clip(hull, A.open('M100 664L900 664M100 728L900 728M300 600L300 664M500 600L500 664M700 600L700 664M400 664L400 728M600 664L600 728M230 728L230 820M500 728L500 820M770 728L770 820'));
      t += A.open(hull);
      t += A.waves(790, 24, 130, 1010) + A.waves(868, 24, 130, 1010, 65) + A.waves(945, 24, 130, 1010);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'mose', title: 'Mosè e le tavole della legge', ref: 'Esodo 20', cat: 'antico', level: 2,
    text: 'Sul monte Sinai Dio consegnò a Mosè i dieci comandamenti, scritti su due tavole di pietra.',
    make() {
      let t = A.rays(500, 150, 18, 5);
      t += A.circle(500, 150, 210);
      t += A.cloud(-60, 250, 380) + A.cloud(640, 230, 400);
      t += A.path('M-10 760L210 430L330 560L420 440L560 700L-10 1010Z') + A.path('M1010 780L800 420L690 560L600 470L470 760L1010 1010Z');
      t += A.path('M-10 1010L-10 900Q250 800 500 830T1010 880L1010 1010Z');
      const m = { x: 500, y: 850, h: 450, beard: 2, cloth: true, arms: [34, 34], drape: 'l' };
      t += A.person(m);
      for (const cx of [436, 564]) {
        t += A.path(`M${cx - 58} 720L${cx - 58} 590A58 58 0 0 1 ${cx + 58} 590L${cx + 58} 720Z`);
        let l = '';
        for (let i = 0; i < 5; i++) l += A.open(`M${cx - 36} ${596 + i * 25}L${cx + 36} ${596 + i * 25}`);
        t += A.thin(l, 4);
      }
      const hl = A.hand(m, -1), hr = A.hand(m, 1);
      t += A.circle(hl[0] + 6, hl[1] + 30, 20) + A.circle(hr[0] - 6, hr[1] + 30, 20);
      /* roveto ardente */
      t += A.path('M800 760C760 700 800 640 790 590C840 630 850 680 840 700C870 670 880 620 870 580C920 640 930 720 890 770Z');
      t += A.path('M822 765C810 730 830 700 836 676C858 706 868 736 852 768Z');
      t += A.path(A.scallop(845, 800, 92, 50, 11));
      t += A.path('M120 900Q160 850 215 880Q250 860 280 905Z') + A.path('M690 960Q730 920 780 950Q800 940 820 965Z');
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'davide', title: 'Davide e Golia', ref: '1 Samuele 17', cat: 'antico', level: 3,
    text: 'Il giovane pastore Davide affrontò il gigante Golia con una fionda, cinque sassi e la fiducia nel Signore.',
    make() {
      let t = A.sun(120, 130, 60, 12, 42);
      t += A.cloud(300, 170, 300) + A.cloud(20, 330, 220);
      t += A.path('M-10 640Q160 520 360 600T700 560T1010 620L1010 1010L-10 1010Z');
      t += A.path('M-10 860Q250 790 520 850T1010 830L1010 1010L-10 1010Z');
      /* Golia */
      const g = { x: 690, y: 880, h: 640, beard: 1, arms: [22, 32], hemBand: true, hem: 27 };
      const [hx, hy, R] = A.head(g);
      t += A.band(`M905 890L905 250`, 14);
      t += A.path('M905 150L935 250L875 250Z');
      t += A.person(g);
      t += A.path(`M${hx - 18} ${hy - R * 1.18}Q${hx} ${hy - R * 1.85} ${hx + 18} ${hy - R * 1.18}Z`);
      t += A.path(`M${hx - R * 1.06} ${hy - R * 0.44}A${R * 1.1} ${R * 1.1} 0 0 1 ${hx + R * 1.06} ${hy - R * 0.44}L${hx + R * 1.14} ${hy - R * 0.2}L${hx - R * 1.14} ${hy - R * 0.2}Z`);
      const hr = A.hand(g, 1), hl = A.hand(g, -1);
      t += A.circle(hr[0], hr[1], 28);
      t += A.circle(hl[0] - 20, hl[1] - 20, 118) + A.circle(hl[0] - 20, hl[1] - 20, 82) + A.circle(hl[0] - 20, hl[1] - 20, 26);
      /* Davide */
      const d = { x: 215, y: 890, h: 320, hair: 'short', arms: [150, 30], drape: 'r' };
      t += A.person(d);
      const dl = A.hand(d, -1);
      t += A.open(`M${dl[0]} ${dl[1] - 8}C${dl[0] - 70} ${dl[1] - 100} ${dl[0] + 50} ${dl[1] - 150} ${dl[0] + 90} ${dl[1] - 90}`);
      t += A.ellipse(dl[0] + 96, dl[1] - 80, 20, 14, 30);
      t += A.path('M262 700Q300 690 300 735Q290 765 262 760Z');
      for (const [x, y, r] of [[370, 935, 20], [420, 955, 16], [335, 965, 15], [470, 930, 13], [520, 960, 17]]) t += A.ellipse(x, y, r, r * 0.68);
      t += A.flower(60, 930, 20, 0) + A.flower(940, 950, 20, 0);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'daniele', title: 'Daniele nella fossa dei leoni', ref: 'Daniele 6', cat: 'antico', level: 3,
    text: 'Daniele pregava ogni giorno. Gettato tra i leoni, non ebbe alcun male: Dio mandò il suo angelo a chiudere le loro fauci.',
    make() {
      let t = '';
      /* muro di pietra */
      let wall = '';
      for (let r = 0; r < 9; r++) {
        const y = r * 115;
        wall += A.open(`M-10 ${y}L1010 ${y}`);
        for (let x = (r % 2 ? 85 : 0); x < 1010; x += 170) wall += A.open(`M${x} ${y}L${x} ${y + 115}`);
      }
      t += A.thin(wall, 4.5);
      /* luce dall'alto */
      t += A.path('M400 150L600 150L860 1010L140 1010Z');
      t += A.open('M450 150L330 1010M550 150L670 1010M500 150L500 1010');
      t += A.path('M395 160L395 80A105 105 0 0 1 605 80L605 160Z') + A.open('M500 -20L500 160M395 70L605 70');
      t += A.path('M-10 1010L-10 870Q250 820 500 850T1010 860L1010 1010Z');
      const d = { x: 500, y: 850, h: 430, hair: 'short', beard: 1, arms: [152, 152], eyes: 'closed', drape: 'l' };
      t += A.person(d);
      t += A.lion(190, 925, 1.3, {}) + A.lion(815, 925, 1.3, { flip: true, sleep: true });
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'giona', title: 'Giona e il grande pesce', ref: 'Giona 2', cat: 'antico', level: 2,
    text: 'Giona rimase tre giorni nel ventre di un grande pesce. Pregò il Signore, e il pesce lo riportò sulla spiaggia.',
    make() {
      let t = A.sun(860, 130, 62, 12, 44);
      t += A.cloud(60, 200, 320) + A.cloud(430, 140, 240);
      /* nave lontana */
      t += A.path('M70 430L250 430L225 480L95 480Z') + A.open('M160 430L160 300') + A.path('M168 310L240 410L168 410Z') + A.path('M152 320L152 410L95 410Z');
      t += A.waves(470, 16, 100, 1010);
      const k = A.at(450, 610, 1, false);
      t += k.band('M70 -178C70 -240 30 -262 0 -250M70 -178C70 -250 115 -268 145 -252', 12);
      t += k.path('M-285 -5C-330 -30 -350 -80 -402 -112C-384 -156 -332 -156 -310 -122C-300 -164 -258 -174 -238 -142C-268 -110 -270 -50 -262 -24Z');
      const body = 'M-300 0C-280 -140 -60 -200 120 -170C260 -150 330 -60 330 20C330 90 240 130 100 130C-60 130 -220 100 -300 0Z';
      t += k.path(body);
      t += A.clip(k.d(body), k.open('M-320 30C-120 120 140 110 340 30') + A.thin(k.open('M-150 92L-140 124M-70 106L-64 134M10 110L12 136M90 108L96 134M170 96L180 124'), 4));
      t += k.open(body);
      t += k.circle(232, -44, 19) + k.dot(238, -44, 8);
      t += k.open('M196 34Q270 62 326 18');
      t += k.path('M40 60C10 120 60 168 120 150C100 126 96 100 104 76Z');
      for (const [x, y] of [[-20, -300], [40, -330], [110, -330], [170, -300]]) t += k.path(`M${x} ${y}C${x - 16} ${y + 26} ${x + 16} ${y + 26} ${x} ${y}Z`);
      t += A.waves(700, 24, 130, 1010) + A.waves(790, 24, 130, 1010, 65);
      t += A.path('M560 1010Q660 880 830 860T1010 820L1010 1010Z');
      const j = { x: 860, y: 905, h: 250, hair: 'short', beard: 1, arms: [148, 148] };
      t += A.person(j);
      t += A.waves(900, 22, 120, 1010) + A.path('M560 1010Q640 930 760 935L760 1010Z', 'stroke="none"');
      t += A.fish(160, 950, 1.1, false) + A.fish(420, 965, 0.9, true);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'giuseppe', title: 'Giuseppe e la tunica dai mille colori', ref: 'Genesi 37', cat: 'antico', level: 2,
    text: 'Giacobbe regalò al figlio Giuseppe una tunica bellissima. Giuseppe sognò il sole, la luna e undici stelle.',
    make() {
      let t = A.sun(115, 125, 56, 12, 38);
      t += MOON(885, 135, 0.64);
      for (let i = 0; i < 11; i++) { const a = Math.PI * (1.25 + (i / 10) * 0.5); t += A.star(500 + Math.cos(a) * 330, 430 + Math.sin(a) * 330, 24, 10.5, 5, 0); }
      t += A.path('M-10 700Q250 610 500 680T1010 650L1010 1010L-10 1010Z');
      for (const [x, y] of [[120, 800], [880, 790]]) {
        t += A.path(`M${x - 40} ${y}L${x - 62} ${y - 170}Q${x} ${y - 215} ${x + 62} ${y - 170}L${x + 40} ${y}Z`);
        t += A.thin(A.open(`M${x - 20} ${y}L${x - 30} ${y - 186}M${x} ${y}L${x} ${y - 194}M${x + 20} ${y}L${x + 30} ${y - 186}`), 4);
        t += A.path(`M${x - 52} ${y - 86}Q${x} ${y - 70} ${x + 52} ${y - 86}L${x + 49} ${y - 62}Q${x} ${y - 46} ${x - 49} ${y - 62}Z`);
      }
      const g = { x: 500, y: 900, h: 600, hair: 'short', arms: [58, 58], stripes: 8, hemBand: true, sash: false, hem: 27 };
      t += A.person(g);
      t += A.sheep(250, 950, 1.0, false) + A.sheep(760, 955, 0.95, true);
      return A.svg(t, { sw: 5.5 });
    }
  });
})();
