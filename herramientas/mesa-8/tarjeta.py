#!/usr/bin/env python3
"""Imágenes de una mesa para la mesa de revisión de Gerson (herramientas/revision/LEEME.md).
Uso: python3 tarjeta.py <carpeta de ver-mesa.js, con DSF=2> <salida cel.webp> <salida giro.webp>
cel: cada caso en el celular (figura y lectura), de a dos. giro: la figura girada en computadora, de a dos."""
import glob, sys
from PIL import Image
d, s1, s2 = sys.argv[1:4]
def hoja(ims, salida, W=1080, sep=12):
    w = (W - 3 * sep) // 2; ims = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in ims]
    filas = [ims[i:i + 2] for i in range(0, len(ims), 2)]
    h = Image.new('RGB', (W, sum(max(i.height for i in f) + sep for f in filas) + sep), '#e9e2d8'); y = sep
    for f in filas:
        for k, i in enumerate(f): h.paste(i, (sep + k * (w + sep), y))
        y += max(i.height for i in f) + sep
    h.save(salida, 'WEBP', quality=74, method=6)
cel = [Image.open(f).convert('RGB') for f in sorted(glob.glob(d + '/cel-360-[0-9]*.png')) if 'giro' not in f]
hoja([i.crop((0, 0, i.width, round(i.height * 0.885))) for i in cel], s1)
pc = [Image.open(f).convert('RGB') for f in sorted(glob.glob(d + '/pc-1333-[0-9]*-giro.png'))]
hoja([i.crop((round(i.width * .238), round(i.height * .31), round(i.width * .665), round(i.height * .97))) for i in pc], s2)
