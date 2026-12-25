"""Geometría: el taller de las figuras. Todo se traza, se corta o se arma.
De lejos la delatan el compás gigante que dibuja su circunferencia en el piso, la regla y el panal de hexágonos.
Cada unidad es una celda del panal."""
from .base import *
RO, VI, CR, TE, PA, VE = 'e8627f', '8a2f4d', 'fbf1e6', '23697c', 'f3b98f', '4f9a80'
HAYA = lambda: madera('haya', 'd9b98c', 'c19d6d'); c_ = lambda h: color(h, .42); L = lambda: LATON()
FR = (R(90), 0, 0)
def pol(P, g, m, y=0., bisel=.004): return placa(P, g, c_(m) if isinstance(m, str) else m, (0, y, 0), FR, bisel)
def marco(P, r, m, y=0.):
    tubo([(x, y, z) for x, z in P], r, c_(m), 6, True)
def reg(n, r, cx=0, cz=.15, g=90): return [(cx + x, cz + z) for x, z in disco(n, r, g)]

def segmentos():
    vara((-.12, 0, .05), (.13, 0, .05), .011, c_(VI)); vara((-.12, 0, .05), (.05, 0, .25), .011, c_(VI)); tubo([(-.12 + .1 * math.cos(R(t)), 0, .05 + .1 * math.sin(R(t))) for t in range(0, 51, 10)], .008, c_(RO), 5)
    for p in ((-.12, .05), (.13, .05), (.05, .25)): esf(.02, (p[0], 0, p[1]), L(), 12)
def triangulos():    # las tres medianas
    A, B, C = (-.14, .03), (.14, .03), (.05, .27); marco((A, B, C), .011, VI)
    for P, Q, S in ((A, B, C), (B, C, A), (C, A, B)): vara((P[0], 0, P[1]), ((Q[0] + S[0]) / 2, 0, (Q[1] + S[1]) / 2), .006, c_(RO), 6)
    esf(.018, ((A[0] + B[0] + C[0]) / 3, 0, (A[1] + B[1] + C[1]) / 3), L(), 12)
def congruencia():
    T = [(-.06, 0), (.07, 0), (.02, .15)]; pol([(x - .065, z + .02) for x, z in T], .03, RO, .02); pol([(-x + .065, z + .1) for x, z in T], .03, TE, .0)
def cuadrilateros():
    pol([(-.15, .02), (.05, .02), (.12, .13), (-.08, .13)], .03, RO, .03); marco([(-.02, .13), (.06, .21), (-.02, .29), (-.1, .21)], .01, VI, -.01); vara((-.1, -.01, .21), (.06, -.01, .21), .005, L(), 5); vara((-.02, -.01, .13), (-.02, -.01, .29), .005, L(), 5)
def circunferencia():
    aro(.13, .012, (0, 0, .15), c_(VI), FR, 32, 6); q = lambda g: (.13 * math.cos(R(g)), 0, .15 + .13 * math.sin(R(g)))
    for a, b in ((100, 215), (100, 325)): vara(q(a), q(b), .008, c_(RO), 6)
    for g in (215, 325): vara((0, 0, .15), q(g), .006, L(), 6)
    for g in (100, 215, 325): esf(.017, q(g), L(), 10)
def semejanza():
    for k, m in ((1, PA), (.7, RO), (.42, VI)): pol([(-.14, .02), (-.14 + .28 * k, .02), (-.14 + .09 * k, .02 + .25 * k)], .02, m, .035 - .03 * (1 - k) * 2)
def notables():
    A, B, C = (-.13, .06), (.13, .06), (.02, .24); marco((A, B, C), .009, RO)
    # circuncentro: a igual distancia de los tres vértices
    ox = 0; oz = (C[0] ** 2 + C[1] ** 2 - A[0] ** 2 - A[1] ** 2) / (2 * (C[1] - A[1])); r = math.hypot(A[0], A[1] - oz); aro(r, .007, (ox, 0, oz), c_(VI), FR, 32, 5); esf(.018, (ox, 0, oz), L(), 12)
def pitagoras():
    u = .034; a, b = 3, 4; O = (-.035, .105); A = (O[0] + b * u, O[1]); B = (O[0], O[1] + a * u); pol([O, A, B], .03, L())
    pol([O, A, (A[0], A[1] - b * u * .74), (O[0], O[1] - b * u * .74)], .03, TE) if 0 else None
    pol([O, (O[0] - a * u, O[1]), (O[0] - a * u, B[1]), B], .025, RO); pol([(O[0], O[1] - .002), A, (A[0], O[1] - b * u), (O[0], O[1] - b * u)], .025, TE); pol([A, B, (B[0] + a * u, B[1] + b * u), (A[0] + a * u, A[1] + b * u)], .025, VI)
def regulares():
    for n, r, m in ((6, .15, VI), (5, .105, RO), (3, .06, TE)): marco(reg(n, r), .009, m)
def areas():
    for i in range(5):
        for j in range(4): caja((.052, .012, .052), (-.112 + .056 * i, .02, .045 + .056 * j), c_(CR if (i + j) % 2 else PA), 0)
    pol([(-.14, .017), (.14, .017), (.028, .241)], .02, RO, -.0)
def circulares():
    n = 12
    for k in range(3): pol([(-.02, .15)] + [(-.02 + .13 * math.cos(R(a)), .15 + .13 * math.sin(R(a))) for a in range(60 + 105 * k, 60 + 105 * (k + 1) + 1 - 4, 20)] , .03, (RO, PA, VI)[k], .0)
    tubo([(.025 + .13 * math.cos(R(t)), -.012, .165 + .13 * math.sin(R(t))) for t in range(8, 56, 8)], .01, L(), 6)
def simetria():
    M = [(.012, .06), (.1, .02), (.13, .09), (.075, .13), (.14, .2), (.09, .26), (.012, .17)]; pol(M, .025, RO); pol([(-x, z) for x, z in M], .025, VI); vara((0, 0, .01), (0, 0, .29), .006, L(), 6)
def espacio():
    caja((.26, .2, .012), (0, 0, .11), c_(PA), 0); caja((.012, .2, .24), (.02, 0, .13), c_(RO), 0, (0, R(18), 0)); vara((.013, -.13, .11), (.013, .13, .11), .008, L(), 6)
def icosaedro(r, p, m):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r); from .base import _pone; return cierra(_pone(bm, p, (R(20), R(10), 0)), m, 10)
def poliedros(): icosaedro(.135, (0, 0, .15), c_(RO))
def prisma():
    placa(reg(6, .075, 0, 0), .2, c_(VI), (-.075, .02, .005), bisel=.004); cil(.09, .2, (.085, -.02, .105), c_(RO), r2=.0001, v=4)
def revolucion():
    cil(.05, .13, (-.1, .03, .07), c_(TE), bisel=.005, v=22); cil(.06, .16, (.01, .06, .085), c_(RO), r2=.0001, v=22); esf(.055, (.09, -.02, .06), c_(VI), 18)
def analitica():
    caja((.28, .012, .26), (0, .02, .145), c_(TE), .004)
    for k in range(-2, 3): caja((.004, .004, .25), (k * .05, .012, .145), c_('7fb0ba'), 0); caja((.27, .004, .004), (0, .012, .145 + k * .05), c_('7fb0ba'), 0)
    vara((-.13, .006, .145), (.13, .006, .145), .006, c_(CR), 5); vara((0, .006, .02), (0, .006, .27), .006, c_(CR), 5); vara((-.05, -.004, .095), (.1, -.004, .245), .007, c_(RO), 6)
    for x, z in ((-.05, .095), (.1, .245)): esf(.018, (x, -.006, z), L(), 12)
def tangram():
    u = .062; g = .0; P = [((0, 0), (4, 0), (2, 2)), ((0, 0), (2, 2), (0, 4)), ((4, 0), (4, 2), (3, 1)), ((2, 2), (3, 1), (3, 3)), ((3, 1), (4, 2), (4, 4), (3, 3)), ((2, 2), (3, 3), (2, 4), (1, 3)), ((0, 4), (1, 3), (2, 4))]; P[6] = ((0, 4), (1, 3), (2, 4)); extra = ((2, 4), (3, 3), (4, 4))
    for T, m in zip(P + [extra], (RO, VI, TE, PA, VE, 'e9b44c', '7f6bb0', CR)):
        cx = sum(p[0] for p in T) / len(T); cz = sum(p[1] for p in T) / len(T); pol([((cx + (x - cx) * .95 - 2) * u, .02 + (cz + (z - cz) * .95) * u) for x, z in T], .03, m, bisel=.003)

TEMAS = {'segmentos-y-angulos': segmentos, 'triangulos': triangulos, 'congruencia': congruencia, 'poligonos-y-cuadrilateros': cuadrilateros, 'circunferencia': circunferencia, 'proporcionalidad-y-semejanza': semejanza, 'puntos-notables': notables,
         'relaciones-metricas': pitagoras, 'poligonos-regulares': regulares, 'areas-poligonales': areas, 'longitud-y-areas-circulares': circulares, 'razonamiento-con-figuras': tangram, 'simetria': simetria, 'geometria-del-espacio': espacio, 'poliedros': poliedros,
         'prisma-y-piramide': prisma, 'solidos-de-revolucion': revolucion, 'geometria-analitica': analitica}
AP = .27; PX, PY, PZ = -.66, 1.12, .98       # apotema de la celda y centro de la fila de abajo
def celdas():
    """unidad → (x, z, rama). Filas de 4, 5, 5 y 4 celdas; las ramas quedan juntas."""
    F = []; paso = 2 * AP; alto = paso * math.sqrt(3) / 2
    for fila, (n, d) in enumerate(((4, 0), (5, 0), (4, 0), (5, 0))): F += [(PX + (k - (n - 1) / 2) * paso, PZ + alto * fila) for k in range(n)]
    U = unidades('geometria'); de = {r: [u for u, k in U if k == r] for r in range(5)}; C = {f: F[a:b] for f, (a, b) in enumerate(((0, 4), (4, 9), (9, 13), (13, 18)))}
    s = {}
    for u, c in zip(de[0], C[3] + C[2]): s[u] = (*c, 0)
    for u, c in zip(de[1] + de[2] + de[4], C[1]): s[u] = (*c, 1 if u in de[1] else 2 if u in de[2] else 4)
    for u, c in zip(de[3], C[0]): s[u] = (*c, 3)
    return s
CAMARAS = {0: ((-.6, -.95, 1.95), (-.66, 1.1, 2.0)), 1: ((-1.35, -.55, 1.6), (-1.45, 1.1, 1.45)), 2: ((-.3, -.55, 1.6), (-.35, 1.1, 1.45)), 3: ((-.25, -.75, 1.45), (-.5, 1.1, 1.05)), 4: ((.35, -.4, 1.6), (.4, 1.1, 1.45))}

def panal():
    r = AP / math.cos(R(30)); H = HAYA(); T = [mat('celda%d' % i, h, .05, emi=.5) for i, h in enumerate(('fdf6ec', 'fbe9cf', 'f7efe0', 'e4efee', 'fbe3dc'))]; N = orden('geometria'); d = .4
    for u, (x, z, k) in celdas().items():
        out = [(a, b) for a, b in disco(6, r * .985, 90)]; inn = [(a, b) for a, b in disco(6, r * .985 - .03, 90)]
        placa(out, d, H, (x, PY + d / 2, z), FR, huecos=(inn,)); placa(inn, .012, T[k], (x, PY + d / 2, z), FR)
        with tema(N[u]), en((x, PY - .02, z - AP + .045), esc=1.12):
            caja((.2, .16, .02), (0, 0, -.004), c_(CR), 0); en_ = en((0, 0, .004)); en_.__enter__(); TEMAS[u](); en_.__exit__()
    for x in (-1.5, .18): caja((.1, .36, PZ - r - .02), (x, PY, (PZ - r) / 2 + .05), H, .012)
    caja((2.3, .4, .06), (PX, PY, PZ - r - .03), H, .012)

def compas(cx, cy, r, h=2.62):
    """De pie: una punta en el centro y la mina sobre la circunferencia."""
    H = c_(VI); a = Vector((cx, cy, .066)); b = Vector((cx + r, cy, .066)); t = Vector((cx + r / 2, cy, h))
    with movil('compas', (cx, cy, 0), (0, 0, 1)):
        for p, q in ((a, 1), (b, -1)):
            d = (t - p).normalized(); u = p + d * .34; g = math.atan2(d.x, d.z)
            m = (u + t) / 2; caja((.115, .075, (t - u).length), m, H, .022, (0, g, 0)); cil(.05, .1, u + d * .02, L(), (0, g, 0), .008, v=16)
            if q == 1: cil(.003, .3, p + d * .16, ACERO(), (0, g, 0), r2=.022, v=12)
            else: cil(.03, .22, p + d * .22, HAYA(), (0, g, 0), v=10); cil(.004, .11, p + d * .055, NEGRO(), (0, g, 0), r2=.028, v=10)
        cil(.12, .13, t, L(), FR, .02, v=24); cil(.05, .16, t, c_(RO), FR, .01, v=16); cil(.028, .2, t + Vector((0, 0, .2)), L(), v=14, bisel=.006)
        zb = 1.18; k = (zb - .066) / (h - .066) * r / 2; vara((cx + k, cy - .055, zb), (cx + r - k, cy - .055, zb), .014, L(), 10)

def armar():
    tarima(4.4, 3.4, c_('f3e2d3')); M = mat('trazo', 'b8506b', .1); F = mat('trazo2', 'dba9a3', .1); z = .0625
    for k in range(10): caja((.005, 3.2, .003), (-2.0 + .44 * k, 0, z), mat('cuadricula', 'e6cdbd', .05), 0)
    for k in range(8): caja((4.2, .005, .003), (0, -1.54 + .44 * k, z), mat('cuadricula', 'e6cdbd', .05), 0)
    cx, cy, r = .72, -.48, .9; aro(r, .016, (cx, cy, z), M, v=72, w=4)
    P = [(cx + r * math.cos(R(60 * k)), cy + r * math.sin(R(60 * k))) for k in range(6)]
    for a, b in zip(P, P[1:] + P[:1]): vara((*a, z), (*b, z), .011, M, 4)
    for k in range(3): vara((*P[k], z), (*P[k + 3], z), .006, F, 4)
    for k, p in enumerate(P):      # la flor que sale de girar el mismo compás en cada vértice
        tubo([(p[0] + r * math.cos(R(t)), p[1] + r * math.sin(R(t)), z) for t in range(60 * k + 120, 60 * k + 241, 12)], .006, F, 4); cil(.03, .006, (*p, z + .002), M, v=14)
    panal(); compas(cx, cy, r); mesa_curso('dibujo'); dejado('geometria')
    # la regla, apoyada en el panal
    with en((1.02, 1.02, .06), rot=recta(-7, 5)):
        caja((.27, .035, 2.55), (0, 0, 1.275), c_('f6c65b'), .008)
        for k in range(51): l = .1 if k % 10 == 0 else .07 if k % 5 == 0 else .045; caja((l, .004, .009), (-.13 + l / 2, -.019, .03 + .0495 * k), NEGRO(), 0)
        for k in range(1, 6): texto(str(k * 10), .085, (.045, -.019, .03 + .495 * k - (.03 if k == 5 else 0)), NEGRO(), prof=.002)
    # la escuadra
    with en((1.72, 1.1, .06), rot=recta(-9, 0, -16)):
        s = 1.75; E = [(-.42, 0), (.42, 0), (-.42, s)]; i = .13; k = s / .84; h = math.hypot(1, k)
        a = (-.42 + i, i); xb = .42 - (i + i * h) / k; placa(E, .035, c_(RO), (0, 0, 0), FR, .006, huecos=([a, (xb, i), (-.42 + i, i + (xb + .42 - i) * k)],))
        for j in range(1, 16): caja((.05 if j % 5 else .08, .004, .007), (-.39, -.037, .1 * j), c_(VI), 0)
    # sólidos de asiento
    icosaedro(.27, (1.82, -1.2, .29), c_(TE)); cil(.2, .4, (1.72, -.72, .26), c_(CR), bisel=.012, v=30) if 0 else None
    caja((.36, .36, .36), (1.9, -.55, .24), c_(CR), .02, (0, 0, R(18))); cil(.17, .34, (1.9, -.55, .59), c_(RO), r2=.0001, v=30)
    foco((-.6, -.6, 2.95), (-.66, 1.1, 1.6), 30, 'fff0e4', 1.2); foco((1.3, -1.3, 2.9), (.9, .2, .8), 24, 'ffe0dc', .9)
SUBE = .08
