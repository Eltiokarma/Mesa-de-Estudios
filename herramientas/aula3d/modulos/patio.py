"""El patio: la fachada de los dos salones, la torrecita de la campana entre ellas, el poste que dice a dónde va cada camino y un jardín.
Cielo de verdad (lo pone la app). Es liviano a propósito: se ve mientras baja el otro salón.

Ejes propios: las fachadas están en y = 0 y el patio queda hacia -y. La puerta de ciencias está en x = -ENTRE / 2 y la de letras en
x = ENTRE / 2. Los nombres de los salones los escribe la app, para que salgan nítidos."""
import math, random
from math import radians as R, cos, sin, pi
import plano as P
from .base import placa, tubo, texto, caja, cil, torno, esf, vara, mat, redondo, disco, aro, madera, bmesh, cierra, LATON, NOGAL, ROBLE, CLARA, Vector, Matrix, Euler, en
W, H, E = P.ANCHO + .5, P.ALTO, P.ENTRE / 2; FR = (R(90), 0, 0); LIMITE = (14.9, 12.6)      # medio ancho y fondo del patio

def fachada(x0, zoc, orla, motivo):
    CAL, PIE, MAD = mat('cal', 'fbf1df', .1), mat('pie' + zoc, zoc, .15), madera('portada', 'b67a45', '86552c'); v, z = 1.06, 2.58; h = W / 2
    for s in (-1, 1): a = h - v; x = x0 + s * (v + a / 2); caja((a, .16, 1.1), (x, -.08, .55), PIE, 0); caja((a, .12, z - 1.1), (x, -.06, (z + 1.1) / 2), CAL, 0); caja((a, .03, .07), (x, -.175, 1.13), mat('o' + orla, orla, .2), 0)
    caja((W, .12, H - z), (x0, -.06, (H + z) / 2), CAL, 0); placa([(-h, 0), (h, 0), (0, 1.62)], .12, CAL, (x0, 0, H), FR)
    for s in (-1, 1): L = math.hypot(h + .35, 1.7); caja((L, .9, .09), (x0 + s * (h + .35) / 2, -.32, H + .87), mat('teja', 'a8553a', .15), 0, (0, s * math.atan2(1.7, h + .35), 0)); caja((L, .06, .2), (x0 + s * (h + .35) / 2, -.78, H + .84), mat('o' + orla, orla, .2), 0, (0, s * math.atan2(1.7, h + .35), 0))
    for s in (-1, 1): caja((.2, .3, z + .1), (x0 + s * (v + .1), -.15, (z + .1) / 2), MAD, .015); caja((.3, .36, .3), (x0 + s * (v + .1), -.18, .15), mat('piedra', 'b9ab98', .1), .02)
    caja((2 * v + .62, .36, .2), (x0, -.18, z + .14), MAD, .015); caja((2 * v + .3, .5, .03), (x0, -.02, .0), mat('piedra', 'b9ab98', .1), 0)      # umbral
    # Una ventana a cada lado, con su reja y su macetero.
    for s in (-1, 1):
        x = x0 + s * 4.35; caja((1.9, .08, 1.35), (x, -.1, 2.15), mat('vidriera', '6f9db5', .7), 0)
        for z0 in (1.47, 2.83): caja((2.1, .2, .1), (x, -.14, z0), MAD, .01)
        for i in range(-1, 2): caja((.07, .12, 1.3), (x + i * .95, -.14, 2.15), MAD, 0)
        caja((1.9, .05, .05), (x, -.14, 2.15), MAD, 0); caja((1.8, .3, .2), (x, -.3, 1.32), mat('macetero', orla, .2), .01); flores(x, -.3, 1.42, 1.6, 9, 3 + int(x0 + s * 3))
    motivo(x0)
def flores(x, y, z, ancho, n, semilla, colores=('e8485b', 'f2b13c', 'f7f0e0')):
    r = random.Random(semilla); V = mat('mata', '4b8a45', .2)
    for i in range(n):
        a = x - ancho / 2 + ancho * (i + .5) / n; q = .09 + r.random() * .05; bola(q, (a, y + r.uniform(-.05, .05), z + .04), V)
        if i % 2 == 0: bola(.05, (a + r.uniform(-.05, .05), y - .1, z + .1 + r.random() * .06), mat('flor' + (c := r.choice(colores)), c, .2))
def bola(r, p, m):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r); bm.transform(Matrix.Translation(Vector(p))); return cierra(bm, m, 90)
def figuras(x0):       # ciencias: sobre la cal, a cada lado de la portada, formas que se reconocen sin leer
    c = lambda h: mat('f' + h, h, .2); y = -.13
    for g in (0, 60, 120): tubo([(x0 - 4.35 + .56 * cos(R(t)) * cos(R(g)) - .19 * sin(R(t)) * sin(R(g)), y - .01, 3.72 + .56 * cos(R(t)) * sin(R(g)) + .19 * sin(R(t)) * cos(R(g))) for t in range(0, 360, 20)], .02, c('3f3a8a'), 4, True)
    esf(.1, (x0 - 4.35, y, 3.72), c('ee7f95'), 10); placa([(-.55, -.42), (.55, -.42), (-.55, .42)], .03, c('f08a52'), (x0 + 4.35, y, 3.7), FR, huecos=[[(-.4, -.3), (.18, -.3), (-.4, .13)]]); aro(.3, .025, (x0 + 4.75, y, 3.95), c('4f9be8'), FR, 24, 4)
def signos(x0):        # letras: comillas, un globo de diálogo y letras sueltas
    c = lambda h: mat('f' + h, h, .2); y = -.13
    for s in (-1, 1): placa(redondo(.66, .46, .14), .03, c('2f8f95' if s < 0 else 'e2616f'), (x0 - 4.35 + s * .3, y - (.02 if s > 0 else 0), 3.72 + s * .1), FR); placa([(-.06, 0), (.08, 0), (s * .12, -.16)], .03, c('2f8f95' if s < 0 else 'e2616f'), (x0 - 4.35 + s * .4, y - (.02 if s > 0 else 0), 3.5 + s * .1), FR)
    for t, x, z, g, h in (('A', -.48, 3.66, 8, 'd9a520'), ('ñ', .06, 3.74, -7, '2b6238'), ('?', .52, 3.68, 10, '87316f')): texto(t, .74, (x0 + 4.35 + x, y, z), c(h), (R(90), R(g), 0), .015, fino=2)
def torre():
    """La campana del colegio, entre los dos salones."""
    CAL, LD, T = mat('cal', 'fbf1df', .1), mat('ladrillo', 'b5674a', .1), mat('teja', 'a8553a', .15); a = P.ENTRE - W + .02
    caja((a, .5, 2.7), (0, -.1, 1.35), LD, 0); caja((a + .16, .62, .12), (0, -.1, 2.72), CAL, 0); caja((a, .5, 2.1), (0, -.1, 3.83), CAL, 0); caja((a + .16, .62, .12), (0, -.1, 4.92), LD, 0)
    for s in (-1, 1): caja((.3, .5, 1.37), (s * (a / 2 - .15), -.1, 5.665), CAL, 0)
    caja((a, .5, .5), (0, -.1, 6.6), CAL, 0)
    placa([(-a / 2 - .2, 0), (a / 2 + .2, 0), (0, .8)], .74, T, (0, .27, 6.85), FR); esf(.09, (0, -.1, 7.72), LATON(), 8)
    torno([(.02, .5), (.1, .48), (.15, .36), (.19, .14), (.29, 0), (.25, 0), (.14, .2), (0, .4)], LATON(), (0, -.1, 5.5), v=18); vara((0, -.1, 5.98), (0, -.1, 6.35), .03, NOGAL(), 6); esf(.06, (0, -.1, 5.48), mat('negro', '2b2830', .4), 8)
    cil(.5, .06, (0, -.38, 3.84), mat('marco-reloj', '86552c', .3), FR, .01, v=32); cil(.43, .07, (0, -.39, 3.84), mat('esfera', 'fdf6e8', .2), FR, v=32); N = mat('negro', '2b2830', .4)
    for i in range(12): g = R(30 * i); caja((.025, .012, .09 if i % 3 == 0 else .05), (.35 * sin(g), -.43, 3.84 + .35 * cos(g)), N, 0, (0, g, 0))
    for g, l, w in ((R(-62), .2, .032), (R(48), .3, .022)): caja((w, .012, l), (l / 2 * sin(g), -.44, 3.84 + l / 2 * cos(g)), N, 0, (0, g, 0))
    caja((1.3, .34, .09), (0, -.5, .48), ROBLE(), .015); [caja((.1, .3, .44), (s * .5, -.5, .22), mat('piedra', 'b9ab98', .1), .01) for s in (-1, 1)]      # una banca a la sombra
def poste(x, y):
    """El poste de los caminos. Sus flechas las pone la app."""
    vara((x, y, 0), (x, y, 2.85), .065, NOGAL(), 10); cil(.1, .06, (x, y, 2.88), LATON(), v=14, bisel=.01); torno([(0, 0), (.36, 0), (.36, .14), (.3, .18), (0, .18)], mat('piedra', 'b9ab98', .1), (x, y, 0), v=18); flores(x + .02, y, .22, .5, 3, 4)
def arbol(x, y, t, semilla, fino=12):
    r = random.Random(semilla); TR, H1, H2 = mat('tronco', '7a5436', .1), mat('copa', '4f8f43', .15), mat('copa2', '74ad4a', .15)
    tubo([(x, y, 0), (x + .06 * t, y, .5 * t), (x - .05 * t, y + .04, 1.1 * t), (x + .02, y, 1.7 * t)], .11 * t, TR, 8)
    for i, (a, b, c, q) in enumerate(((0, 0, 2.3, .78), (.62, .1, 2.0, .55), (-.6, .15, 2.05, .58), (.15, -.5, 1.95, .5), (-.1, .5, 2.1, .52), (.25, .05, 2.85, .5))):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=fino, v_segments=fino * 2 // 3, radius=q * t); f = [r.uniform(0, 6) for _ in range(3)]
        for v in bm.verts: v.co *= 1 + .07 * sin(4 * v.co.x / t / q + f[0]) * sin(4 * v.co.y / t / q + f[1]) + .05 * sin(5 * v.co.z / t / q + f[2])      # bultos suaves, sin aristas
        bm.transform(Matrix.Translation((x + a * t, y + b * t, c * t))); cierra(bm, H2 if i in (1, 5) else H1, 80)
def jardin():
    PI, TI, PA = mat('piedra', 'b9ab98', .1), mat('tierra-j', '6b4a32', .05), mat('cesped', '7fae52', .05)
    # Al sur, un ruedo con su árbol; a los costados, jardineras largas.
    torno([(1.55, 0), (1.95, 0), (1.95, .42), (1.55, .42), (1.55, .3), (0, .3)], PI, (0, -9.2, 0), v=28); cil(1.54, .04, (0, -9.2, .31), PA, v=28); arbol(0, -9.2, 1.25, 3, 20)
    for i in range(14): a = 2 * pi * i / 14; flores(1.22 * cos(a), -9.2 + 1.22 * sin(a), .33, .3, 1, i)
    for s in (-1, 1):
        x = s * 13.7; caja((1.5, 9.0, .42), (x, -7.2, .21), PI, .02); caja((1.3, 8.8, .04), (x, -7.2, .43), PA, 0); arbol(x, -4.6, 1.1, 5 + s); arbol(x, -9.6, .95, 8 + s)
        for i in range(6): flores(x - s * .42, -3.3 - i * 1.5, .45, .5, 2, 20 + i * s)
        for y in (-5.6, -8.4): caja((.42, 1.7, .08), (s * 12.5, y, .46), ROBLE(), .012); [caja((.34, .1, .42), (s * 12.5, y + q * .65, .21), PI, .01) for q in (-1, 1)]
def cerco():
    AD, TJ = mat('adobe', 'd9b58c', .05), mat('teja', 'a8553a', .15); x, y = LIMITE
    for a, b in (((-x, -y), (-1.7, -y)), ((1.7, -y), (x, -y)), ((-x, -y), (-x, 0)), ((x, -y), (x, 0))):
        d = math.hypot(b[0] - a[0], b[1] - a[1]); g = math.atan2(b[1] - a[1], b[0] - a[0]); c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); caja((d, .3, 2.3), (*c, 1.15), AD, 0, (0, 0, g)); caja((d + .1, .34, .5), (*c, .25), mat('pie-cerco', '8fb0a4', .1), 0, (0, 0, g)); caja((d + .2, .56, .12), (*c, 2.36), TJ, 0, (0, 0, g))
    for s in (-1, 1): caja((.5, .5, 3.1), (s * 1.9, -y, 1.55), mat('cal', 'fbf1df', .1), .02); caja((1.66, .09, 2.3), (s * .84, -y, 1.2), madera('porton', '7c4a2c', '4f2c18'), .01); [caja((1.4, .12, .08), (s * .84, -y, q), mat('hierro', '3a3532', .4), 0) for q in (.5, 1.9)]
    caja((4.5, .66, .24), (0, -y, 3.14), TJ, .02)
def lejos():
    """El barrio y los cerros, recortados y planos: están a cuarenta metros y nadie camina hasta allá."""
    r = random.Random(4)
    def plano_(pts, a, d, m): q = [(d * sin(R(g)), d * cos(R(g)), z) for g, z in pts]; bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in q]); cierra(bm, m, 30, abierto=True)
    for d, c, b, k in ((47, 'b9a98a', 7.5, 1), (43, 'a08a5f', 4.3, 2)):
        m = mat('cielo-cerro' + str(k), c, 0, emi=.95); f = lambda g: b * (.55 + .3 * sin(R(g * 2.1 + 40 * k)) + .17 * sin(R(g * 5.3 + 70 * k)) + .06 * sin(R(g * 17 + k * 30)))
        for a in range(0, 360, 15): plano_([(a, -.5)] + [(a + 2.5 * i, f(a + 2.5 * i)) for i in range(7)] + [(a + 15, -.5)], a, d, m)
    a = 0
    while a < 360:
        w = r.uniform(4, 8); z = r.uniform(2.2, 4.4); c = r.choice(('a8694f', 'b98263', 'c98a6a', 'd9c3a0', 'b8745a')); plano_([(a, -.5), (a, z), (a + w, z), (a + w, -.5)], a, 38 + r.random(), mat('cielo-c' + c, c, 0, emi=.85))
        for i in range(2): g = a + w * (.25 + .4 * i); plano_([(g, z - 1.1), (g, z - .6), (g + .9, z - .6), (g + .9, z - 1.1)], a, 37.9, mat('cielo-v', '5d7f92', 0, emi=.8))
        if r.random() < .5: g = a + w * .6; plano_([(g, z), (g, z + .55), (g + .8, z + .55), (g + .8, z)], a, 38, mat('cielo-tanque', '4a5560', 0, emi=.8))
        a += w + r.choice((0, .0, 1.5))
def banderines():
    cs = ('f2b13c', '4f9be8', 'e2616f', '45a06f', '8f86f0', 'fbf1df'); N = mat('cable', '4a4038', .2); k = 0
    for a, b, n, f in (((-.9, -.4, 6.3), (-13.3, -7.1, 4.7), 24, .9), ((.9, -.4, 6.3), (13.3, -7.1, 4.7), 24, .9), ((-.4, -.4, 6.3), (-6.4, -12.3, 4.4), 22, .8), ((.4, -.4, 6.3), (6.4, -12.3, 4.4), 22, .8)):
        q = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n - f * 4 * i / n * (1 - i / n)) for i in range(n + 1)]; tubo(q, .008, N, 3); g = math.atan2(b[1] - a[1], b[0] - a[0])
        for p in q[1:-1]: k += 1; placa([(-.15, 0), (.15, 0), (0, -.34)], .006, mat('b' + cs[k % 6], cs[k % 6], .1), p, (R(90), 0, g))
    for x, y, z in ((-13.3, -7.1, 4.75), (13.3, -7.1, 4.75), (-6.4, -12.3, 4.45), (6.4, -12.3, 4.45)): vara((x, y, 0), (x, y, z), .05, mat('mastil', '5f8f8a', .3), 7); bola(.08, (x, y, z), LATON())
def piso():
    import bpy
    o = caja((2 * LIMITE[0], LIMITE[1], .1), (0, -LIMITE[1] / 2, -.05), mat('losa', 'd3c4ae', .15), 0); o['piso'] = 2; return o
def hojas():
    """Las dos puertas cerradas, vistas desde afuera: la app esconde la del salón al que entras, que trae las suyas."""
    m = madera('puerta', '9c5f34', '6a3b1c'); l = ROBLE()
    for s, n in ((-1, 'puerta-ciencias'), (1, 'puerta-letras')):
        for q in (-1, 1):
            for o in (caja((1.035, .07, 2.54), (s * E + q * .5225, .0, 1.275), m, 0), caja((.7, .03, .75), (s * E + q * .52, -.045, .72), l, .02), caja((.7, .03, .75), (s * E + q * .52, -.045, 1.77), l, .02), esf(.045, (s * E + q * .1, -.09, 1.12), LATON(), 8)): o['pieza'] = n; o['eje'] = (s * E, 0, 0)
def armar(k=None):
    fachada(-E, '4a4496', 'e0a42f', figuras); fachada(E, '9b3d3a', '2f8f95', signos); torre(); poste(0, -2.5); jardin(); cerco(); lejos(); banderines(); piso(); hojas()
def volumen(k):
    """Los dos salones enteros, solo para que den sombra. No se exporta."""
    for s in (-1, 1): caja((W, P.LARGO, H + .7), (s * E, P.LARGO / 2 + .2, (H + .7) / 2), mat('bulto', 'e8dcc8', .1), 0)
