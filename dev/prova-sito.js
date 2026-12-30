/* Prova un indirizzo dell'app in un vero Chrome (senza finestra): uso senza internet e installabilità.
   Uso:  node dev/prova-sito.js https://.../arca-dei-colori/ */
const { spawn } = require('child_process'), os = require('os'), path = require('path'), fs = require('fs');
const url = process.argv[2];
const port = 9300 + Math.floor(Math.random() * 400);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'arca-prova-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + profile, '--remote-debugging-port=' + port, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let tabs = null;
  for (let i = 0; i < 40 && !tabs; i++) { await sleep(250); try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch (e) { /* non ancora pronto */ } }
  const page = tabs.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let seq = 0; const wait = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } };
  const send = (method, params) => new Promise((r) => { const id = ++seq; wait.set(id, r); ws.send(JSON.stringify({ id, method, params: params || {} })); });
  const run = async (expr) => { const r = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : r; };
  await send('Page.enable'); await send('Network.enable');
  await send('Page.navigate', { url });
  await sleep(3000);
  const first = await run(`
    let ready = false, err = null;
    try { await Promise.race([navigator.serviceWorker.ready.then(() => { ready = true; }), new Promise((r) => setTimeout(r, 25000))]); } catch (e) { err = String(e); }
    await new Promise((r) => setTimeout(r, 1500));
    let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length;
    const reg = await navigator.serviceWorker.getRegistration();
    return { titolo: document.title, disegni: window.ADC ? ADC.catalog.length : 0, prontaSenzaInternet: ready, fileMessiDaParte: n, errore: err,
      stato: reg ? (reg.active ? 'attivo' : reg.installing ? 'in installazione' : reg.waiting ? 'in attesa' : '?') : 'non registrato',
      piede: document.querySelector('#foot') ? document.querySelector('#foot').textContent : null };`);
  console.log('PRIMA VISITA', JSON.stringify(first));
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await send('Page.reload', { ignoreCache: false });
  await sleep(4000);
  const off = await run(`
    return { online: navigator.onLine, titolo: document.title, disegni: window.ADC ? ADC.catalog.length : 0, schede: document.querySelectorAll('.pane-art').length,
      caratteri: document.fonts ? [...document.fonts].filter((f) => f.status === 'loaded').length : -1, piede: document.querySelector('#foot') ? document.querySelector('#foot').textContent : null };`);
  console.log('SENZA INTERNET', JSON.stringify(off));
  ws.close(); chrome.kill();
  setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* lo pulirà il sistema */ } process.exit(0); }, 800);
})().catch((e) => { console.log('ERRORE', e); chrome.kill(); process.exit(1); });
