#!/bin/sh
# Las fotos de cada salón que se ven mientras carga y de fondo en el modo plano: son lo que pinta la app (correr.js), así la foto se
# funde con el salón sin salto. Se rehacen cuando cambia el horneado, los letreros o la primera vista:
#   NODE_PATH=<carpeta con jsdom, gl y @napi-rs/canvas> LETRAS=<carpeta con Archivo en ttf> sh herramientas/aula3d/portadas.sh        (pide Pillow)
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); export QUIETO=1
for s in ciencias letras; do
  ABAJO=79 node correr.js 1280 720 "$T/$s-h" mesa@$s; ABAJO=281 node correr.js 540 1170 "$T/$s-v" mesa@$s
done
python3 -c "from PIL import Image; import sys; [Image.open(f'{sys.argv[1]}/{s}-{o}0.png').convert('RGB').save(f'../../app/sala/aula/portada{n}{v}.webp',quality=62,method=6) for s,n in (('ciencias',''),('letras','-letras')) for o,v in (('h',''),('v','-v'))]" "$T"
