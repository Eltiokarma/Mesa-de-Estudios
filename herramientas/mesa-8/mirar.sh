#!/usr/bin/env bash
# Capturas de una mesa en la app real, con turnos: como mucho 3 navegadores a la vez entre todos los agentes (Mesa 8).
#   bash mirar.sh <árbol de trabajo> <curso.unidad> <id de la mesa> <carpeta> [pantallas=pc-1333,cel-360] [--oscuro]
# Levanta su propio servidor sobre ese árbol, en un puerto libre, y lo apaga al terminar. Con LAB_SCRIPT=<ruta.js> corre
# ese script en vez de ver-mesa.js (recibe los mismos argumentos y LAB_BASE), para medir otras interacciones.
set -u
aqui="$(cd "$(dirname "$0")" && pwd)"; arbol="$1"; shift
turnos="${TMPDIR:-/tmp}/mesa8-turnos"; mkdir -p "$turnos"
while :; do
  for i in 1 2 3; do exec 9>"$turnos/$i"; flock -n 9 && break 2; done
  sleep 1
done
puerto="$(python3 -c 'import socket; s=socket.socket(); s.bind(("",0)); print(s.getsockname()[1])')"
python3 -m http.server "$puerto" --directory "$arbol" >/dev/null 2>&1 9>&- & srv=$!
trap 'kill $srv 2>/dev/null' EXIT
for _ in $(seq 30); do curl -s --noproxy '*' -o /dev/null "http://localhost:$puerto/app/index.html" && break; sleep 0.2; done
LAB_BASE="http://localhost:$puerto" timeout 170 node "${LAB_SCRIPT:-$aqui/ver-mesa.js}" "$@"
