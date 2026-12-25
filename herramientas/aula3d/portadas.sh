#!/bin/sh
# Las dos fotos del salón que se ven mientras carga y de fondo en el modo plano. Se rehacen cuando cambia el horneado:
#   sh herramientas/aula3d/portadas.sh        (pide bpy y Pillow)
set -e; cd "$(dirname "$0")"; A=../../app/sala/aula; P="aula=$A mesa=$A"; for c in aritmetica algebra razonamiento-matematico razonamiento-verbal geometria trigonometria fisica quimica; do P="$P $c=$A"; done
CORRE=.055 python3 mirar.py /tmp/p-h.png 1280 720 0,.7,1.95,0,8,1.18,50 $P; CORRE=.12 python3 mirar.py /tmp/p-v.png 540 1170 0,.85,2.15,0,7.2,1.02,74 $P
python3 -c "from PIL import Image; [Image.open(a).convert('RGB').save('$A/'+b,quality=62,method=6) for a,b in (('/tmp/p-h.png','portada.webp'),('/tmp/p-v.png','portada-v.webp'))]"
