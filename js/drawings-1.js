/* Arca dei Colori — catalogo dei disegni · parte 1: simboli della fede */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art;

  ADC.catalog = [];
  ADC.categories = [
    { id: 'tutti', name: 'Tutti' },
    { id: 'simboli', name: 'Simboli della fede' },
    { id: 'antico', name: 'Antico Testamento' },
    { id: 'gesu', name: 'Vita di Gesù' },
    { id: 'vetrate', name: 'Vetrate e rosoni' }
  ];
  ADC.levels = ['', 'Facile', 'Medio', 'Ricco di dettagli'];
  const cache = new Map();
  ADC.addDrawing = (d) => ADC.catalog.push(d);
  ADC.drawing = (id) => ADC.catalog.find((d) => d.id === id);
  ADC.drawingSvg = function (id) {
    if (!cache.has(id)) { const d = ADC.drawing(id); cache.set(id, d ? d.make() : null); }
    return cache.get(id);
  };
  const add = ADC.addDrawing;
  const HEART = 'M0 300C-300 80 -380 -120 -250 -240C-150 -330 -30 -280 0 -180C30 -280 150 -330 250 -240C380 -120 300 80 0 300Z';
  A.HEART = HEART;

  add({
    id: 'croce', title: 'La croce sul colle', ref: 'Giovanni 3,16', cat: 'simboli', level: 1,
    text: 'Il segno più grande dell’amore di Dio: Gesù ha dato la vita per noi.',
    make() {
      let t = A.rays(500, 400, 14, 0);
      t += A.circle(500, 400, 285) + A.circle(500, 400, 180);
      t += A.path('M-10 720Q250 600 500 640Q760 600 1010 720L1010 1010L-10 1010Z');
      t += A.cross(500, 150, 380, 560, 380, 84);
      t += A.path('M-10 870Q240 780 480 856T1010 846L1010 1010L-10 1010Z');
      t += A.flower(190, 770, 27, 74) + A.flower(815, 760, 27, 74) + A.flower(330, 925, 24, 0) + A.flower(660, 930, 24, 0) + A.flower(880, 935, 20, 0) + A.flower(110, 940, 20, 0);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'cuore', title: 'Cuore e croce', ref: '1 Giovanni 4,16', cat: 'simboli', level: 2,
    text: 'Dio è amore: chi rimane nell’amore rimane in Dio.',
    make() {
      const inner = A.tf(HEART, 500, 500, 1, false);
      let t = A.path(A.tf(HEART, 500, 500, 1.27, false));
      t += A.path(inner);
      t += A.clip(inner, A.rays(500, 425, 12, 15));
      t += A.open(inner);
      t += A.circle(500, 425, 128);
      t += A.cross(500, 318, 190, 300, 190, 52);
      for (const [x, y, s] of [[105, 120, 0.2], [895, 120, 0.2], [120, 890, 0.17], [880, 890, 0.17]]) t += A.path(A.tf(HEART, x, y, s, false));
      for (const [x, y] of [[230, 80], [770, 80], [60, 300], [940, 300], [70, 700], [930, 700], [300, 930], [700, 930]]) t += A.circle(x, y, 13);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'colomba', title: 'La colomba della pace', ref: 'Genesi 8,11 · Matteo 3,16', cat: 'simboli', level: 1,
    text: 'La colomba porta il ramoscello d’ulivo a Noè ed è segno dello Spirito Santo.',
    make() {
      let t = A.rays(500, 450, 16, 0);
      t += A.circle(500, 450, 350);
      t += A.dove(500, 560, 2.25, false, true);
      t += A.cloud(-60, 1004, 430) + A.cloud(620, 1004, 440) + A.cloud(300, 1004, 380);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'pesce', title: 'Il pesce dei primi cristiani', ref: 'Matteo 4,19', cat: 'simboli', level: 1,
    text: 'Il pesce era il segno segreto con cui i primi cristiani si riconoscevano.',
    make() {
      let t = A.waves(120, 24, 125, -20);
      t += A.path('M-10 925Q250 880 500 920T1010 905L1010 1010L-10 1010Z');
      t += A.band('M95 1010C60 930 130 880 100 800', 24) + A.band('M905 1010C940 920 870 880 900 790', 24) + A.band('M180 1010C200 950 160 920 185 870', 20);
      t += A.band('M835 650C650 300 380 250 165 500C380 750 650 700 835 350', 36);
      t += A.circle(305, 478, 20) + A.dot(309, 478, 8);
      t += A.cross(540, 415, 96, 160, 96, 26);
      t += A.fish(210, 235, 1.35, false) + A.fish(800, 215, 1.2, true) + A.fish(770, 820, 1.25, true) + A.fish(300, 815, 1.1, false);
      for (const [x, y, r] of [[120, 420, 16], [150, 370, 10], [890, 520, 16], [860, 470, 10], [500, 200, 13], [530, 165, 8], [470, 860, 12]]) t += A.circle(x, y, r);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'bibbia', title: 'La Bibbia, parola di luce', ref: 'Salmo 119,105', cat: 'simboli', level: 2,
    text: 'La parola di Dio è come una lampada che illumina il cammino.',
    make() {
      let t = A.rays(500, 560, 20, 9);
      t += A.circle(500, 560, 400);
      t += A.path('M474 730L474 905L500 876L526 905L526 730Z');
      t += A.path('M150 440L150 772Q330 728 500 790Q670 728 850 772L850 440Z');
      t += A.path('M500 420C420 372 300 372 185 408L185 728C300 694 420 694 500 742Z');
      t += A.path('M500 420C580 372 700 372 815 408L815 728C700 694 580 694 500 742Z');
      let lines = '';
      for (let i = 0; i < 6; i++) { const y = 462 + i * 42; lines += A.open(`M225 ${y}Q340 ${y - 20} 462 ${y + 8}`); }
      for (const y of [462, 672]) lines += A.open(`M538 ${y + 8}Q660 ${y - 20} 775 ${y}`);
      t += A.thin(lines, 4);
      t += A.cross(656, 498, 100, 150, 100, 28);
      for (const [x, y, r] of [[160, 200, 34], [840, 200, 34], [500, 130, 42], [300, 300, 22], [700, 300, 22]]) t += A.star(x, y, r, r * 0.42, 4, 0);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'calice', title: 'Il calice, il pane e l’uva', ref: 'Luca 22,19-20', cat: 'simboli', level: 2,
    text: 'Nell’ultima cena Gesù spezzò il pane e offrì il calice ai suoi amici.',
    make() {
      let t = A.rays(500, 330, 16, 11);
      t += A.circle(500, 330, 290);
      t += A.path('M-10 770L1010 770L1010 1010L-10 1010Z');
      t += A.path('M-10 770' + Array.from({ length: 9 }, () => 'q56.7 70 113.3 0').join('') + 'L1010 770Z');
      /* calice */
      t += A.path('M405 770C412 700 470 662 500 656C530 662 588 700 595 770Z');
      t += A.path('M480 512L520 512L528 660L472 660Z');
      t += A.ellipse(500, 586, 40, 24);
      t += A.path('M372 300L628 300C628 440 574 510 500 520C426 510 372 440 372 300Z');
      t += A.open('M380 372Q500 416 620 372');
      t += A.ellipse(500, 300, 128, 24);
      t += A.cross(500, 408, 60, 86, 60, 18);
      /* pane */
      t += A.path('M110 770C84 660 180 600 262 628C330 650 352 712 336 770Z');
      t += A.thin(A.open('M168 672Q196 652 222 672M214 706Q244 686 272 708M150 728Q176 710 200 730'), 4);
      /* uva */
      t += A.path('M770 566C800 520 850 520 880 548C850 572 810 584 770 566Z') + A.open('M770 566Q760 540 772 520');
      const rows = [[690, 610, 4], [718, 660, 3], [746, 710, 2], [774, 758, 1]];
      for (const [x, y, c] of rows) for (let i = 0; i < c; i++) t += A.circle(x + i * 56, y, 30);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'chiesa', title: 'La chiesetta', ref: 'Salmo 122,1', cat: 'simboli', level: 2,
    text: 'Che gioia quando mi dissero: andiamo alla casa del Signore!',
    make() {
      let t = A.sun(160, 170, 62, 12, 44);
      t += A.cloud(600, 190, 300) + A.cloud(330, 300, 200);
      t += A.path('M-10 760Q260 690 520 740T1010 720L1010 1010L-10 1010Z');
      t += A.tree(150, 850, 1.15) + A.tree(860, 860, 1.25);
      /* campanile */
      t += A.cross(500, 62, 70, 110, 70, 18);
      t += A.rect(442, 250, 116, 220);
      t += A.path('M424 256L500 160L576 256Z');
      t += A.path('M478 372L478 318A22 22 0 0 1 522 318L522 372Z');
      /* navata */
      t += A.rect(300, 520, 400, 310);
      t += A.path('M268 524L500 388L732 524Z');
      t += A.circle(500, 590, 44) + A.open('M456 590L544 590M500 546L500 634');
      t += A.path('M452 830L452 718A48 48 0 0 1 548 718L548 830Z') + A.open('M500 670L500 830') + A.dot(488, 760, 5) + A.dot(512, 760, 5);
      for (const x of [362, 638]) t += A.path(`M${x - 26} 760L${x - 26} 668A26 26 0 0 1 ${x + 26} 668L${x + 26} 760Z`) + A.open(`M${x} 642L${x} 760M${x - 26} 700L${x + 26} 700`);
      t += A.path('M452 830Q430 910 370 1010L630 1010Q570 910 548 830Z');
      t += A.flower(250, 930, 22, 0) + A.flower(760, 940, 22, 0) + A.flower(90, 960, 18, 0) + A.flower(920, 965, 18, 0);
      return A.svg(t, { sw: 5.5 });
    }
  });

  add({
    id: 'arcobaleno', title: 'L’arcobaleno della promessa', ref: 'Genesi 9,13', cat: 'simboli', level: 1,
    text: 'Dio pose l’arcobaleno tra le nuvole come segno della sua alleanza.',
    make() {
      let t = A.sun(150, 150, 70, 12, 50);
      for (const r of [440, 388, 336, 284, 232, 180, 128]) t += A.path(`M${500 - r} 760A${r} ${r} 0 0 1 ${500 + r} 760Z`);
      t += A.dove(640, 250, 0.72, false, true);
      t += A.path('M-10 800Q250 730 500 790T1010 770L1010 1010L-10 1010Z');
      t += A.cloud(-30, 800, 330) + A.cloud(700, 800, 330);
      t += A.flower(400, 900, 26, 0) + A.flower(600, 915, 26, 0) + A.flower(500, 960, 22, 0) + A.flower(220, 930, 22, 0) + A.flower(790, 940, 22, 0);
      return A.svg(t, { sw: 6 });
    }
  });

  add({
    id: 'angelo', title: 'L’angelo del Signore', ref: 'Luca 2,10', cat: 'simboli', level: 2,
    text: '«Non temete: vi annuncio una grande gioia.»',
    make() {
      let t = '';
      for (const [x, y, r] of [[130, 150, 40], [860, 130, 44], [240, 330, 24], [790, 340, 26], [90, 560, 28], [915, 580, 28], [500, 90, 30]]) t += A.star(x, y, r, r * 0.45, 5, 0);
      const o = { x: 500, y: 850, h: 540, wings: true, halo: true, hair: 'long', arms: [130, 130], hemBand: true };
      t += A.person(o);
      t += A.cloud(20, 1004, 440) + A.cloud(540, 1004, 440) + A.cloud(320, 1004, 360);
      return A.svg(t, { sw: 6 });
    }
  });
})();
