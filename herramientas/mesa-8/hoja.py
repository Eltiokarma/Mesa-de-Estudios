#!/usr/bin/env python3
"""Hoja de capturas de una mesa: junta PNG en una sola imagen WebP.
Uso: python3 hoja.py <salida.webp> <columnas> <captura.png> [...]   (cada captura, a 360 px de ancho si es de celular
y a 720 px si es de computadora; baja la calidad hasta pesar menos de 400 KB)"""
import os, sys
from PIL import Image
salida, cols, rutas = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
if not rutas: sys.exit(__doc__)
ims = []
for r in rutas:
    im = Image.open(r).convert('RGB'); w = 360 if im.height > im.width else 720
    ims.append(im.resize((w, round(im.height * w / im.width)), Image.LANCZOS))
filas = [ims[i:i + cols] for i in range(0, len(ims), cols)]
W = max(sum(i.width + 12 for i in f) for f in filas) + 12
H = sum(max(i.height for i in f) + 12 for f in filas) + 12
hoja = Image.new('RGB', (W, H), '#e9e2d8'); y = 12
for f in filas:
    x = 12
    for i in f: hoja.paste(i, (x, y)); x += i.width + 12
    y += max(i.height for i in f) + 12
for q in (80, 72, 64, 55, 45, 35):
    hoja.save(salida, 'WEBP', quality=q, method=6)
    if os.path.getsize(salida) < 400 * 1024: break
print(salida, hoja.size, os.path.getsize(salida) // 1024, 'KB, calidad', q)
