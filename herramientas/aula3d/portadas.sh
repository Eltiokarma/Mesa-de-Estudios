#!/bin/sh
# Las dos fotos del salón que se ven mientras carga y de fondo en el modo plano: son lo que pinta la app (correr.js), así la foto se
# funde con el salón sin salto. Se rehacen cuando cambia el horneado, los letreros o la primera vista:
#   NODE_PATH=<carpeta con jsdom, gl y @napi-rs/canvas> LETRAS=<carpeta con Archivo en ttf> sh herramientas/aula3d/portadas.sh        (pide Pillow)
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); export QUIETO=1
ABAJO=79 node correr.js 1280 720 "$T/h" mesa; ABAJO=281 node correr.js 540 1170 "$T/v" mesa
python3 -c "from PIL import Image; import sys; [Image.open(a).convert('RGB').save('../../app/sala/aula/'+b,quality=62,method=6) for a,b in ((sys.argv[1]+'/h0.png','portada.webp'),(sys.argv[1]+'/v0.png','portada-v.webp'))]" "$T"
