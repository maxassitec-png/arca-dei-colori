/* Arca dei Colori — elenco degli stili della galleria (l'ordine è quello della barra da scorrere) */
(function () {
  'use strict';
  const ADC = window.ADC;
  [
    ['bibbia', 'Bibbia', 'Le storie e i simboli della fede, dalla creazione alla risurrezione.'],
    ['natale', 'Natale', 'La notte di Betlemme: presepe, stella, angeli, pastori e Magi.'],
    ['pasqua', 'Pasqua', 'Dalle palme alla tomba vuota: la festa più grande.'],
    ['mandala', 'Mandala', 'Cerchi di petali attorno a un simbolo della fede, da colorare con calma.'],
    ['kawaii', 'Kawaii', 'Piccole cose con il sorriso: semplici, tonde e allegre.'],
    ['cute', 'Cute', 'Gli animali del creato, teneri e facili da colorare.'],
    ['chibi', 'Chibi', 'I personaggi della Bibbia in versione piccola e simpatica.'],
    ['cozy', 'Cozy', 'Angoli di casa caldi e tranquilli, con forme grandi.'],
    ['doodle', 'Doodle', 'Pagine piene di piccoli disegni da riempire uno a uno.'],
    ['zentangle', 'Zentangle', 'Sagome riempite di motivi fitti: righe, onde, squame, puntini.'],
    ['botanica', 'Botanica', 'Le piante della Bibbia e del giardino, come in un erbario.'],
    ['floreale', 'Floreale', 'Mazzi, ghirlande e cornici di fiori.'],
    ['paesaggi', 'Paesaggi', 'La Terra Santa e il creato: colline, deserto, lago, cielo.'],
    ['fantasy', 'Fantasy', 'Visioni e meraviglie: castelli tra le nuvole, cieli stellati, creature gentili.'],
    ['vetrate', 'Vetrate', 'Vetri colorati chiusi dal piombo, come nelle chiese.'],
    ['mosaico', 'Mosaico', 'Tante tessere da colorare, come negli antichi pavimenti.'],
    ['geometrici', 'Geometrici', 'Motivi che si ripetono: stelle, intrecci, onde, piastrelle.'],
    ['artnouveau', 'Art Nouveau', 'Linee morbide, fiori stilizzati e cornici eleganti.'],
    ['popart', 'Pop Art', 'Forme grandi, contorni forti, puntini e raggi.'],
    ['numeri', 'Con i numeri', 'Ogni zona ha un numero: a ogni numero il suo colore.'],
    ['grigi', 'Scala di grigi', 'Disegni con le ombre già fatte: il colore prende volume da solo.'],
    ['realistico', 'Realistico', 'Soggetti dal vero, con più dettagli e proporzioni naturali.']
  ].forEach((s, i) => ADC.addStyle({ id: s[0], name: s[1], text: s[2], order: i + 1 }));
})();
