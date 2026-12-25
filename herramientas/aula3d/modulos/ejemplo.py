"""Módulo de muestra: enseña el formato y sirve para medir. No sale en la app."""
from math import radians as R, cos, sin
def armar(k):
    fondo = k.mat('fondo', 'a8541f', 0, .75); ro = k.madera('roble', 'c99a5f', '8f6233'); la = k.LATON()
    k.caja((3.4, .08, 2.6), (0, 1.42, 1.3), fondo, .02)                        # mampara
    k.caja((1.5, .7, .06), (-.8, -.85, .87), ro, .015)                         # mesa del holograma (tablero a 0,90)
    for x in (-1.48, -.12):
        for y in (-1.13, -.57): k.caja((.07, .07, .84), (x, y, .42), ro, .008)
    k.caja((1.5, .5, .5), (-.8, .55, .25), ro, .02)                            # base del objeto grande
    for z in (.62, 2.35): k.caja((1.5, .1, .08), (-.8, .55, z), ro, .01)
    for x in (-1.5, -.1): k.caja((.08, .1, 1.8), (x, .55, 1.45), ro, .01)
    cols = ['e39a3b', 'd9574c', 'f0e6d6', '3f9b8f', '6a5acd']
    for i in range(5):
        z = .85 + i * .32; k.vara((-1.5, .55, z), (-.1, .55, z), .012, la); m = k.mat(f'cuenta{i}', cols[i], 0, .28, barniz=.7)
        for j in range(10):
            o = k.torno([(.012, -.05), (.07, -.045), (.11, -.015), (.11, .015), (.07, .045), (.012, .05)], m, (-1.42 + j * .105 + (.28 if j > 3 + i % 3 else 0), .55, z), 14); o.rotation_euler = (0, R(90), 0)
            if i == 2 and j > 5: k.pieza(o, 'fila', (-.8, .55, z))
