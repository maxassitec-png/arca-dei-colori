/* Controllo veloce dei file di disegni, senza browser.
   Uso (dalla cartella del progetto):  node dev/verifica.js <stile> js/soggetti.js js/stili/kawaii.js ...
   Carica il kit, i file indicati nell'ordine dato, poi controlla i disegni dello stile. */
const path = require('path');
const root = path.join(__dirname, '..');
global.window = { ADC: {} };
for (const f of ['js/artkit.js', 'js/catalogo.js', 'js/stili.js']) require(path.join(root, f));
const ADC = window.ADC;
const [stile, ...files] = process.argv.slice(2);
if (!stile) { console.log('uso: node dev/verifica.js <stile> <file...>'); process.exit(2); }
for (const f of files) require(path.resolve(f));
const list = ADC.byStyle(stile);
const problems = [];
const seenTitle = new Set();
let totalMs = 0, maxMs = 0, maxKb = 0;
if (!ADC.style(stile)) problems.push('stile sconosciuto: ' + stile);
for (const d of list) {
  const tag = d.id + ': ';
  if (!/^[a-z0-9-]+$/.test(d.id)) problems.push(tag + 'id non valido (solo minuscole, cifre e trattini)');
  if (!d.id.startsWith(stile + '-') && !['bibbia', 'vetrate', 'mandala'].includes(stile)) problems.push(tag + 'l\'id deve cominciare con "' + stile + '-"');
  if (!d.title || seenTitle.has(d.title)) problems.push(tag + 'titolo mancante o doppio: ' + d.title);
  seenTitle.add(d.title);
  if (![1, 2, 3].includes(d.level)) problems.push(tag + 'level deve essere 1, 2 o 3');
  let a, b;
  try {
    const t0 = process.hrtime.bigint();
    a = d.make();
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    totalMs += ms; maxMs = Math.max(maxMs, ms);
    b = d.make();
  } catch (e) { problems.push(tag + 'make() dà errore: ' + e.message); continue; }
  if (typeof a !== 'string' || !a.startsWith('<svg')) { problems.push(tag + 'make() non restituisce un SVG'); continue; }
  const norm = (t) => t.replace(/(id="|url\(#)[a-z]+\d+/g, '$1x');
  if (norm(a) !== norm(b)) problems.push(tag + 'make() non è ripetibile (usa A.rng, mai Math.random o la data)');
  for (const bad of ['NaN', 'undefined', 'Infinity', '<text', '<image', '<script', 'href=', 'http://', 'https://']) {
    if (bad === 'http://' && a.split('http://').length === 2 && a.includes('http://www.w3.org/2000/svg')) continue;
    if (a.includes(bad)) problems.push(tag + 'l\'SVG contiene "' + bad + '"');
  }
  const kb = a.length / 1024;
  maxKb = Math.max(maxKb, kb);
  if (kb > 260) problems.push(tag + 'SVG troppo pesante: ' + Math.round(kb) + ' KB (massimo 260)');
  if (d.numbers) {
    const cols = new Set((a.match(/fill="#[0-9a-fA-F]{6}"/g) || []).map((s) => s.toLowerCase()));
    if (cols.size < 3 || cols.size > 14) problems.push(tag + 'disegno con i numeri: servono da 3 a 14 colori, trovati ' + cols.size);
  }
}
console.log(JSON.stringify({ stile, disegni: list.length, msMedio: +(totalMs / Math.max(1, list.length)).toFixed(1), msMax: +maxMs.toFixed(1), kbMax: Math.round(maxKb), problemi: problems.length }));
for (const p of problems.slice(0, 60)) console.log(' - ' + p);
process.exit(problems.length ? 1 : 0);
