/* Arca dei Colori — mettere l'app sul tablet (icona nella schermata Home) e usarla senza internet */
(function () {
  'use strict';
  const ADC = window.ADC, { h, $ } = ADC, I = ADC.icon;
  const Inst = (ADC.Install = {});
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const onWeb = /^https?:$/.test(location.protocol) && !ADC.embedded;
  let offer = null;         // proposta di installazione del browser (Chrome, Edge, Samsung Internet)
  let offlineReady = false; // i file dell'app sono già sul dispositivo

  const installed = () => navigator.standalone === true || !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  Inst.installed = installed;
  Inst.available = () => onWeb && !installed() && (!!offer || isIOS || isAndroid);

  function steps(list) {
    return h('ol', { class: 'steps' }, list.map((s) => h('li', null, s)));
  }
  function guide() {
    let body;
    if (isIOS) {
      body = [
        steps([
          ['Tocca il pulsante ', h('b', null, 'Condividi'), ' ', h('span', { class: 'ic-inline', html: I('share') }), ' nella barra del browser (il quadrato con la freccia verso l’alto).'],
          ['Scorri l’elenco e scegli ', h('b', null, '«Aggiungi alla schermata Home»'), '.'],
          ['Tocca ', h('b', null, '«Aggiungi»'), ': l’icona di Arca dei Colori compare tra le tue app.']
        ]),
        h('p', null, 'Su iPad e iPhone l’app installata parte con una galleria sua. Se hai già colorato qualcosa in questa pagina, prima salvalo come immagine.')
      ];
    } else if (isAndroid) {
      body = [
        steps([
          ['Tocca il menu del browser: i ', h('b', null, 'tre puntini'), ' in alto a destra.'],
          ['Scegli ', h('b', null, '«Installa app»'), ' oppure ', h('b', null, '«Aggiungi a schermata Home»'), '.'],
          ['Conferma con ', h('b', null, '«Installa»'), ': l’icona di Arca dei Colori compare tra le tue app.']
        ])
      ];
    } else {
      body = [h('p', null, 'Apri il menu del browser e scegli «Installa Arca dei Colori». In Chrome e in Edge trovi anche una piccola icona di installazione nella barra dell’indirizzo.')];
    }
    body.push(h('p', null, 'Dopo l’installazione l’app si apre a tutto schermo e funziona anche senza internet.'));
    ADC.dialog({ title: 'Metti l’app sul tablet', body, actions: [{ label: 'Ho capito', primary: true }] });
  }

  Inst.start = async function () {
    if (!offer) { guide(); return; }
    const ev = offer;
    offer = null;
    try {
      ev.prompt();
      const res = await ev.userChoice;
      if (res && res.outcome === 'accepted') ADC.toast('Installazione avviata: tra poco trovi l’icona tra le tue app.', 3600);
    } catch (e) { guide(); }
    render();
  };

  function render() {
    const box = $('#install'), foot = $('#foot');
    const can = Inst.available();
    if (box) {
      box.replaceChildren();
      if (can && !ADC.store.get('installa-nascosto', false)) {
        box.append(h('div', { class: 'install' },
          h('span', { class: 'install-ic', 'aria-hidden': 'true', html: ADC.emblemSvg }),
          h('div', { class: 'install-text' },
            h('b', null, 'Metti Arca dei Colori sul tablet'),
            h('span', null, 'Si apre a tutto schermo con la sua icona e funziona anche senza internet.')),
          h('button', { class: 'btn primary', type: 'button', onclick: Inst.start }, 'Installa'),
          h('button', { class: 'dots', type: 'button', 'aria-label': 'Nascondi questo avviso', html: I('close'), onclick: () => { ADC.store.set('installa-nascosto', true); render(); } })));
      }
    }
    if (foot) {
      const bits = [];
      if (onWeb && navigator.onLine === false) bits.push(h('span', null, 'Sei senza internet: l’app funziona lo stesso.'));
      else if (offlineReady) bits.push(h('span', null, 'Pronta anche senza internet.'));
      if (installed()) bits.push(h('span', null, 'App installata su questo dispositivo.'));
      else if (can) bits.push(h('button', { class: 'link', type: 'button', onclick: Inst.start }, 'Installa l’app sul tablet'));
      foot.replaceChildren(...bits);
      foot.hidden = !bits.length;
    }
  }

  /* chiamata quando i file dell'app sono stati messi da parte sul dispositivo */
  Inst.offlineReady = function () {
    offlineReady = true;
    render();
    if (!ADC.store.get('offline-detto', false)) {
      ADC.store.set('offline-detto', true);
      ADC.toast('Da adesso l’app funziona anche senza internet.', 3600);
    }
  };

  Inst.init = function () {
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; render(); });
    window.addEventListener('appinstalled', () => { offer = null; render(); ADC.toast('App installata: la trovi tra le tue app.', 3600); });
    window.addEventListener('online', render);
    window.addEventListener('offline', render);
    try { window.matchMedia('(display-mode: standalone)').addEventListener('change', render); } catch (e) { /* browser vecchi */ }
    render();
  };
})();
