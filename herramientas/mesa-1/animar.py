#!/usr/bin/env python3
"""Junta los cuadros c000.png… de una carpeta en un WebP animado para la mesa de revisión (Mesa 1.0, 15 dic 2026).

Uso: python3 herramientas/mesa-1/animar.py <carpeta> <nombre> [ancho=390] [ms=200]
Deja herramientas/revision/img/<nombre>.webp (img/ no se versiona; vive en el artifact).
"""
import sys, os, glob
from PIL import Image

if len(sys.argv) < 3:
    sys.exit(__doc__)
carpeta, nombre = sys.argv[1], sys.argv[2]
ancho = int(sys.argv[3]) if len(sys.argv) > 3 else 390
ms = int(sys.argv[4]) if len(sys.argv) > 4 else 200
DEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'revision', 'img')
os.makedirs(DEST, exist_ok=True)
cuadros = []
for f in sorted(glob.glob(os.path.join(carpeta, 'c[0-9][0-9][0-9].png'))):
    im = Image.open(f).convert('RGB')
    cuadros.append(im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS))
if not cuadros:
    sys.exit('No hay cuadros c000.png en ' + carpeta)
salida = os.path.normpath(os.path.join(DEST, nombre + '.webp'))
cuadros[0].save(salida, 'WEBP', save_all=True, append_images=cuadros[1:], duration=ms, loop=0, quality=60, method=4)
print(f'{salida}  {len(cuadros)} cuadros  {os.path.getsize(salida) // 1024} KB')
