/* Aggiorna l'elenco dei file di disegni in index.html, in sw.js e nelle pagine di prova.
   Uso (dalla cartella del progetto):  node dev/elenco.js
   Ordine: prima la libreria dei soggetti, poi gli stili; chi presta pezzi ad altri viene prima. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const FIRST = ['botanica', 'realistico'];            // prestano pezzi a floreale e a grigi
const { spawnSync } = require('child_process');
/* un file ancora in scrittura o con errori resta fuori: si può aggiungere rilanciando questo comando */
const sound = (rel) => spawnSync(process.execPath, ['--check', path.join(root, rel)]).status === 0;
const skip = process.argv.slice(2);
const names = fs.readdirSync(path.join(root, 'js', 'stili')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3))
  .filter((n) => !skip.includes(n) && (sound('js/stili/' + n + '.js') || (console.log('SALTATO (errore di sintassi): ' + n), false)));
names.sort((a, b) => (FIRST.includes(b) - FIRST.includes(a)) || a.localeCompare(b));
const files = [];
if (fs.existsSync(path.join(root, 'js', 'soggetti.js'))) files.push('js/soggetti.js');
for (const n of names) files.push('js/stili/' + n + '.js');
function between(file, a, b, body) {
  const p = path.join(root, file);
  const s = fs.readFileSync(p, 'utf8');
  const i = s.indexOf(a), j = s.indexOf(b);
  if (i < 0 || j < 0) throw new Error('segni non trovati in ' + file);
  fs.writeFileSync(p, s.slice(0, i + a.length) + '\n' + body + s.slice(j));
}
between('index.html', '<!-- stili:inizio -->', '<!-- stili:fine -->', files.map((f) => `<script src="${f}"></script>\n`).join(''));
between('sw.js', '/* stili:inizio */', '/* stili:fine */', files.map((f) => `  '${f}',\n`).join('') + '  ');
console.log(files.length + ' file di disegni registrati:\n' + files.join('\n'));
