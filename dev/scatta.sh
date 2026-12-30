#!/usr/bin/env bash
# Scatta una foto dell'anteprima dei disegni (serve per GUARDARE i disegni prima di consegnarli).
# Uso:  bash dev/scatta.sh <nome-profilo> <file-png-di-uscita> "<parametri>" [larghezza] [altezza]
# Es.:  bash dev/scatta.sh kawaii /c/.../scratchpad/kawaii-1.png "file=stili/kawaii.js&stile=kawaii&da=0&n=20&cols=5" 1500 1320
set -e
HERE="$(cd "$(dirname "$0")" && pwd -W 2>/dev/null || pwd)"
PROFILE="${TEMP:-/tmp}/arca-chrome-$1"
OUT="$2"; QUERY="$3"; W="${4:-1500}"; H="${5:-1320}"
URL="file:///${HERE// /%20}/anteprima.html?${QUERY}"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$PROFILE" \
  --window-size="$W,$H" --virtual-time-budget=15000 --screenshot="$OUT" "$URL" >/dev/null 2>&1
ls -la "$OUT"
