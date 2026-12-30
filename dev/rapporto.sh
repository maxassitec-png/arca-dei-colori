#!/usr/bin/env bash
# Conta le zone colorabili dei disegni, come farà l'app, e stampa un riassunto in JSON.
# Uso:  bash dev/rapporto.sh <nome-profilo> "<parametri>"
# Es.:  bash dev/rapporto.sh kawaii "file=stili/kawaii.js&stile=kawaii"
set -e
HERE="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"
PROFILE="${TEMP:-/tmp}/arca-chrome-$1"
URL="file:///${HERE// /%20}/rapporto.html?$2"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-first-run --user-data-dir="$PROFILE" \
  --virtual-time-budget=120000 --dump-dom "$URL" 2>/dev/null | python -c "
import sys, re, html, json
t = sys.stdin.read()
m = re.search(r'<pre id=\"out\">(.*?)</pre>', t, re.S)
if not m: print('nessun risultato'); sys.exit(1)
txt = html.unescape(m.group(1))
try: d = json.loads(txt)
except Exception: print(txt[:400]); sys.exit(1)
if 'errore' in d: print('ERRORE', d['errore']); sys.exit(1)
print('disegni', d['disegni'], '| zone min', d['zoneMin'], 'mediana', d['zoneMediana'], 'max', d['zoneMax'])
for r in d['righe']:
    if 'errore' in r: print(' ', r['id'], 'ERRORE', r['errore']); continue
    flag = ''
    if r['zone'] < 8: flag += ' <-- POCHE ZONE'
    if r['zone'] > 380: flag += ' <-- TROPPE ZONE'
    if r['piccole'] > max(6, r['zone'] * 0.12): flag += ' <-- TROPPE ZONE PICCOLE'
    if r['minuscole'] > 12: flag += ' <-- FESSURE (linee troppo vicine)'
    if r['ms'] > 60: flag += ' <-- LENTO'
    print(' ', r['id'].ljust(34), 'liv', r['liv'], '| zone', str(r['zone']).rjust(4), '| piccole', str(r['piccole']).rjust(3), '| minuscole', str(r['minuscole']).rjust(3), '|', r['ms'], 'ms', r['kb'], 'KB', flag)
"
