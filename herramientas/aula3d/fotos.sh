#!/bin/sh
# Las fotos del fondo del holograma (app/sala/holo/): el aula de verdad frente al proyector de cada curso, para cuando el aula
# todavía no bajó o el equipo no tiene WebGL. Mismos requisitos que correr.js:  xvfb-run -a sh herramientas/aula3d/fotos.sh
cd "$(dirname "$0")" || exit 1; T=$(mktemp -d); C="aritmetica algebra razonamiento-matematico razonamiento-verbal geometria trigonometria fisica quimica"
V=$(for c in $C; do printf 'foto:%s ' "$c"; done)
node correr.js 780 1690 "$T/v" $V && node correr.js 1920 1080 "$T/h" $V || exit 1
i=0; for c in $C; do for p in v:celular h:pc; do python3 -c "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=72, method=6)" "$T/${p%%:*}$i.png" "../../app/sala/holo/$c-${p##*:}.webp"; done; i=$((i+1)); done
rm -rf "$T"
