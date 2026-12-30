/* Arca dei Colori — SOLO PER PROVA: un disegno per ogni sagoma di js/soggetti.js, per guardarle con gli strumenti di dev/.
   Non va caricato nell'app. Uso (dalla cartella del progetto):
     bash dev/scatta.sh soggetti <uscita.png> "file=soggetti.js,../dev/soggetti-prova.js&stile=doodle&da=0&n=20&cols=5" 1500 1320
     bash dev/rapporto.sh soggetti "file=soggetti.js,../dev/soggetti-prova.js&stile=doodle" */
(function () {
  'use strict';
  const ADC = window.ADC, A = ADC.Art, S = ADC.Soggetti;
  ADC.addDrawings('doodle', S.list.map((e) => ({
    id: 'prova-' + e.id, title: e.name, level: 1,
    make() { return A.svg(S.draw(e.id, 500, 500, 4.4), { sw: 5 }); }
  })));
})();
