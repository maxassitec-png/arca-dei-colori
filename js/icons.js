/* Arca dei Colori — icone (tratto semplice, 24×24) */
(function () {
  'use strict';
  const ADC = window.ADC;
  const P = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    fwd: '<path d="M9 5l7 7-7 7"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    layers: '<path d="M12 2.5l9.500 5-9.500 5-9.500-5z"/><path d="M2.500 12l9.500 5 9.500-5"/><path d="M2.500 16.500l9.500 5 9.500-5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>',
    more: '<circle cx="5" cy="12" r="1.900" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.900" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.900" fill="currentColor" stroke="none"/>',
    bucket: '<path d="M4 13l8.500-8.500 7 7L12 19a2 2 0 0 1-2.800 0L4 13.800z"/><path d="M4.500 13h14M9 2.500l3.500 3.500"/><path d="M20 15.500c1 1.400 1.600 2.300 1.600 3.200a1.600 1.600 0 0 1-3.200 0c0-.900.600-1.800 1.600-3.200z"/>',
    brush: '<path d="M20.500 3.500c-3 1-9 6.500-11 10l2 2c3.500-2 9-8 10-11z"/><path d="M8.800 14.300c-2.300-.2-4 1.300-4.200 3.400-.1 1.100-.900 2-2.100 2.300 1.800 1.200 6.200 1.400 7.800-1.600.6-1.100.5-2.400-.2-3.300"/>',
    eraser: '<path d="M8 20l-5-5a1.500 1.500 0 0 1 0-2.100L13 3a1.500 1.500 0 0 1 2.100 0l6 6a1.500 1.500 0 0 1 0 2.100l-9 8.900z"/><path d="M8 20h13M7.500 8.500l8 8"/>',
    dropper: '<path d="M13 8l-8 8v3h3l8-8"/><path d="M11.500 6.500l6 6"/><path d="M15 9l2.800-2.800a2.100 2.100 0 0 1 3 3L18 12"/>',
    hand: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    eye: '<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><path d="M4 3l16 18"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.600"/><path d="M21 16l-5-5-8 9"/>',
    print: '<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.300a2.600 2.600 0 1 1 3.700 2.400c-.800.400-1.200 1-1.200 1.800M12 17v.100"/>',
    inside: '<rect x="4" y="4" width="16" height="16" rx="3" stroke-dasharray="3.200 2.600"/><circle cx="12" cy="12" r="3.400" fill="currentColor" stroke="none"/>',
    free: '<path d="M3 15c3-9 6 6 9-2s6 4 9-5"/>',
    zones: '<rect x="3" y="3" width="11" height="11" rx="2"/><rect x="10" y="10" width="11" height="11" rx="2"/>',
    sym: '<path d="M12 3v18" stroke-dasharray="2.600 2.600"/><path d="M8.500 7.500L4 12l4.500 4.500zM15.500 7.500L20 12l-4.500 4.500z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    restore: '<path d="M4 12a8 8 0 1 0 2.900-6.200"/><path d="M4 4v5h5"/>',
    merge: '<path d="M5 5h14M5 10h14M12 13v7M8.500 16.500L12 20l3.500-3.500"/>',
    pen: '<path d="M4 20l4-1L19.500 7.500l-3-3L5 16z"/><path d="M14 7l3 3"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    paper: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>',
    cross: '<path d="M12 3v18M6 9h12"/>',
    star: '<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1.050 5.850L12 16.900 6.750 19.650 7.800 13.800 3.500 9.700l5.900-.800z"/>',
    starfill: '<path d="M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1.050 5.850L12 16.900 6.750 19.650 7.800 13.800 3.500 9.700l5.900-.800z" fill="currentColor"/>',
    rotl: '<path d="M4 4v6h6"/><path d="M4.600 14a8 8 0 1 0 1.700-7.300L4 10"/>',
    rotr: '<path d="M20 4v6h-6"/><path d="M19.400 14a8 8 0 1 1-1.700-7.300L20 10"/>',
    level: '<path d="M3 12h18"/><path d="M12 5v14" stroke-dasharray="2 3"/><rect x="7" y="8" width="10" height="8" rx="1"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.400 0 2-1 2-2 0-1.600-1.300-2 .200-3.200 1-.800 6.800.900 6.800-4.300C21 6.800 17 3 12 3z"/><circle cx="7.500" cy="11" r="1.200" fill="currentColor" stroke="none"/><circle cx="10.500" cy="7" r="1.200" fill="currentColor" stroke="none"/><circle cx="15.500" cy="7.500" r="1.200" fill="currentColor" stroke="none"/>',
    pattern: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.400" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1.400" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1.400" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.400" fill="currentColor" stroke="none"/>',
    book: '<path d="M4 5.500C6.500 4.500 9.500 4.500 12 6c2.500-1.500 5.500-1.500 8-.500V19c-2.500-1-5.500-1-8 .500-2.500-1.500-5.500-1.500-8-.500z"/><path d="M12 6v13.500"/>'
  };
  ADC.icon = (name) =>
    `<svg class="i" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
  ADC.fillIcons = function (root) {
    (root || document).querySelectorAll('[data-i]').forEach((el) => { el.innerHTML = ADC.icon(el.getAttribute('data-i')); });
  };
})();
