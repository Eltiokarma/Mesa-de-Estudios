"""Aritmética: un puesto de mercado. Todo está para contar, repartir, pesar en monedas y poner precio.
De lejos la delatan el toldo a rayas y el ábaco gigante del fondo. Cada unidad es un cajón del puesto."""
from .base import *
A, C, V, T, M = 'e8962e', 'c9503f', '3f8f7f', 'f4e7cf', '6f4a9c'     # ámbar, teja, verde, crema, uva

def cuenta(r, m, p, rot=(0, R(90), 0)): torno([(r * .5, -.5 * r), (r * .9, -.3 * r), (r, 0), (r * .9, .3 * r), (r * .5, .5 * r)], m, p, rot, 14, 80)
def moneda(p, r=.05, h=.014, m=None): cil(r, h, p, m or LATON(), v=14)
def cubo(u, p, m, b=.008): caja((u * .97,) * 3, p, m, b)

def cajon(rama, w=.44, d=.36, h=.15):
    m = CLARA(); t = .016
    for s in (-1, 1):
        for z in (.045, .115): caja((w, t, .056), (0, s * (d / 2 - t / 2), z), m, 0); caja((t, d - 2 * t, .056), (s * (w / 2 - t / 2), 0, z), m, 0)
    caja((w - .03, d - .03, .03), (0, 0, .095), mat('forro%d' % rama, ('e9d3a6', 'f2c25a', 'd9e2c0', 'e6b7a0')[rama], .05), 0)
    caja((.13, .008, .05), (0, -d / 2 - .003, .115), mat('chapa%d' % rama, (C, A, V, M)[rama], .4), 0)

def t00():  # lógica: verdadero y falso
    for x, s, c, g in ((-.09, 'V', V, 8), (.09, 'F', C, -10)):
        with en((x, 0, .2), g): caja((.15, .07, .17), (0, 0, 0), color(c), .015); texto(s, .15, (0, -.036, 0), BLANCO(), prof=.004)
def t01():  # conjuntos
    for x, c in ((-.065, A), (.065, M)): aro(.105, .013, (x, 0, .2), color(c), (R(62), 0, 0), 28, 6)
    for x, z, c in ((-.115, .19, A), (-.09, .24, A), (0, .2, C), (.1, .24, M), (.12, .18, M)): esf(.026, (x, (.2 - z) * .5, z), color(c), 12)
def t02():  # razones: dos a tres
    for i in range(2): cubo(.075, (-.12, .03, .15 + .078 * i), color(V))
    for i in range(3): cubo(.075, (.1, .03, .15 + .078 * i), color(A))
    for z in (.17, .23): esf(.016, (-.01, .0, z), NEGRO(), 10)
def t03():  # reparto: un listón partido en 1, 2 y 3
    x = -.17
    for k, c in ((1, V), (2, C), (3, A)): caja((.055 * k, .12, .12), (x + .0275 * k, 0, .17), color(c), .01); x += .055 * k + .012
    for i, x in enumerate((-.14, -.04, .12)): moneda((x, 0, .24), .035); [moneda((x, 0, .24 + .016 * j), .035) for j in range(1, i + 1)]
def t04(): texto('%', .3, (0, 0, .23), color(C), prof=.03, bisel=.005)
def t05():  # interés: el montón que crece
    for i, n in enumerate((2, 4, 7, 11)): [moneda((-.145 + .097 * i, 0, .12 + .0165 * j), .043) for j in range(n)]
def t06():  # mezclas: dos frascos dan un tercero
    for x, c, z in ((-.13, 'e8c22e', .1), (0, '2f86c4', .07), (.13, '57a84f', .14)):
        torno([(0, .11), (.05, .11), (.052, .13), (.052, .12 + z), (0, .12 + z)], mat('jugo' + c, c, .6), (x, 0, 0), v=18); aro(.053, .005, (x, 0, .28), ACERO(), v=20, w=6); cil(.05, .02, (x, 0, .3), color(T), v=18, bisel=.005)
        for a in range(4): vara((x + .053 * math.cos(a * 1.57 + .8), .053 * math.sin(a * 1.57 + .8), .11), (x + .053 * math.cos(a * 1.57 + .8), .053 * math.sin(a * 1.57 + .8), .29), .004, ACERO(), 6)
def t07():  # estadística: barras
    for i, (h, c) in enumerate(((.09, V), (.19, A), (.25, C), (.14, M))): caja((.07, .1, h), (-.13 + .087 * i, 0, .11 + h / 2), color(c), .008)
def t08():  # combinatorio: candado de cifras
    aro(.075, .016, (0, 0, .25), ACERO(), (R(90), 0, 0), 20, 8, 180); 
    for x in (-.075, .075): vara((x, 0, .25), (x, 0, .2), .016, ACERO(), 8)
    caja((.25, .09, .12), (0, 0, .17), color(A), .02)
    for i, s in enumerate('394'): cil(.045, .055, (-.07 + .07 * i, -.02, .17), BLANCO(), (0, R(90), 0), .006, v=16); texto(s, .06, (-.07 + .07 * i, -.066, .17), NEGRO(), prof=.003)
def dado(u, p, rot, m, n, puntos):
    with en(p, rot=Euler(rot).to_matrix()):
        caja((u, u, u), (0, 0, 0), m, u * .14)
        q = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 5: [(-1, 1), (0, 0), (1, -1), (1, 1), (-1, -1)], 6: [(-1, 1), (1, -1), (1, 1), (-1, -1), (-1, 0), (1, 0)], 4: [(-1, 1), (1, -1), (1, 1), (-1, -1)]}; k = u * .26
        for cara, v in puntos.items():
            for a, b in q[v]:
                pp, r = {'f': ((a * k, -u / 2, b * k), (R(90), 0, 0)), 'a': ((a * k, b * k, u / 2), (0, 0, 0)), 'd': ((u / 2, a * k, b * k), (0, R(90), 0))}[cara]; cil(u * .085, .004, pp, n, r, v=10)
def t09(): dado(.15, (-.08, 0, .19), (0, 0, R(18)), BLANCO(), color(C), {'f': 5, 'a': 2, 'd': 3}); dado(.14, (.1, .02, .185), (0, 0, R(-24)), color(C), BLANCO(), {'f': 3, 'a': 6, 'd': 1})
def t10():  # numeración: centena, decenas y unidades
    u = .028; caja((u * 7, u * 1.1, u * 7), (-.09, .04, .11 + u * 3.5), color(A), .004)
    for k in range(1, 7): caja((u * 7.02, u * 1.14, .003), (-.09, .04, .11 + u * k), HUESO(), 0); caja((.003, u * 1.14, u * 7.02), (-.09 - u * 3.5 + u * k, .04, .11 + u * 3.5), HUESO(), 0)
    for i in range(2):
        caja((u, u, u * 7), (.055 + .042 * i, .02, .11 + u * 3.5), color(V), .004)
        for k in range(1, 7): caja((u * 1.04, u * 1.04, .003), (.055 + .042 * i, .02, .11 + u * k), HUESO(), 0)
    for i in range(3): cubo(u * 1.2, (.15, -.07 + .05 * i, .13), color(C), .003)
def t11():  # las cuatro operaciones
    for (x, z, s, c) in ((-.085, .27, '+', A), (.085, .27, '−', V), (-.085, .155, '×', C), (.085, .155, '÷', M)):
        with en((x, .05 if z > .2 else -.04, z - .04)): caja((.13, .07, .11), (0, 0, 0), color(c), .014); texto(s, .13, (0, -.036, 0), BLANCO(), prof=.004)
def t12():  # divisibilidad: doce en filas de cuatro
    caja((.34, .26, .02), (0, 0, .125), color(V), .008)
    for i in range(4):
        for j in range(3): esf(.036, (-.12 + .08 * i, -.08 + .08 * j, .165), NARANJA(), 12)
def t13():  # primos
    for i, s in enumerate(('2', '3', '5', '7')):
        with en((-.13 + .087 * i, .03 * (i % 2), .175), (i % 2) * 10 - 5): caja((.078, .06, .12), (0, 0, 0), color((A, C, V, M)[i]), .01); texto(s, .1, (0, -.031, 0), BLANCO(), prof=.004)
def t14():  # MCD y MCM: dos reglas de saltos distintos que vuelven a coincidir
    for y, n, c, z in ((.05, 3, V, .2), (-.04, 4, A, .15)):
        for i in range(n): caja((.36 / n - .008, .05, .055), (-.18 + .36 / n * (i + .5), y, z), color(c if i % 2 else T), .006)
    for x in (-.18, .18): vara((x, .0, .11), (x, .0, .29), .006, LATON(), 8); esf(.013, (x, 0, .295), LATON(), 10)
def t15():  # fracciones: tres octavos afuera
    with en((0, 0, .2), rot=Euler((R(48), 0, 0)).to_matrix()):
        for k in range(8):
            d = .035 if k in (5, 6, 7) else .0; a = R(45 * k + 22.5 - 90); n = 5
            placa([(0, 0)] + [(.135 * math.cos(R(45 * k - 90 + 2 + 41 * j / n)), .135 * math.sin(R(45 * k - 90 + 2 + 41 * j / n))) for j in range(n + 1)], .05, color(A if d else 'f0d9a8'), (d * math.cos(a), d * math.sin(a), d * .8), bisel=.004)
def t16():  # potencias: 3 × 3 × 3
    for i in range(27): x, y, z = i % 3, i // 3 % 3, i // 9; cubo(.066, (-.068 + .068 * x, -.068 + .068 * y, .145 + .068 * z), color(C if (x + y + z) % 2 else 'eab9a4'), .005)
def t17():  # sucesión: 1, 2, 3, 4
    for i in range(4):
        for j in range(i + 1): esf(.034, (-.13 + .087 * i, 0, .145 + .062 * j), color((V, A, C, M)[i]), 12)
def t18():  # razonamiento: falta un número
    for x, s, c in ((-.125, '8', A), (.125, '18', A)):
        with en((x, 0, .175)): caja((.11, .07, .12), (0, 0, 0), color(c), .012); texto(s, .095, (0, -.036, 0), BLANCO(), prof=.004)
    texto('?', .2, (0, -.01, .215), color(C), prof=.022, bisel=.004)
# en el orden en que se ven, por rama: fila de adelante, del medio y de arriba
FILAS = (
    (('razones-y-proporciones', t02), ('magnitudes-proporcionales', t03), ('porcentajes', t04), ('interes-y-descuento', t05), ('mezclas-y-aleaciones', t06), ('logica-proposicional', t00), ('conjuntos', t01)),
    (('numeracion', t10), ('cuatro-operaciones', t11), ('divisibilidad', t12), ('numeros-primos-y-divisores', t13), ('mcd-y-mcm', t14), ('numeros-racionales', t15)),
    (('potenciacion-y-radicacion', t16), ('sucesiones-y-series', t17), ('razonamiento-numerico', t18), ('estadistica', t07), ('analisis-combinatorio', t08), ('probabilidades', t09)),
)
CAMARAS = {1: ((-.5, -2.2, 1.65), (-.45, 0, .85)), 2: ((1.15, -1.75, 1.6), (1.2, 0, .85)), 0: ((-.25, -1.55, 1.85), (-.25, .45, 1.15)), 3: ((.85, -1.25, 1.95), (.85, .8, 1.4))}

def abaco(w=3.1, z0=1.52, z1=2.66, y=.86):
    N = NOGAL(); g = .1
    for s in (-1, 1): caja((g, .16, z1 + .06), (s * (w / 2 + g / 2), y, (z1 + .06) / 2), N, .02)
    for z in (z0, z1): caja((w + .02, .14, g), (0, y, z), N, .02)
    izq = [3, 6, 2, 8, 5]; cs = [C, A, T, V, M]
    for i in range(5):
        z = z0 + .165 + i * .203; vara((-w / 2, y, z), (w / 2, y, z), .014, LATON(), 8); m = mat('cuenta' + cs[i], cs[i], .6)
        for lado, n in ((-1, izq[i]), (1, 10 - izq[i])):
            with movil(f'cuentas-{i}-{"izq" if lado < 0 else "der"}', (0, y, z), (1, 0, 0)):
                for k in range(n): cuenta(.092, m, (lado * (w / 2 - .06 - k * .098), y, z))

def toldo(w=3.9, y0=-.78, z0=2.62, y1=1.0, z1=3.02, n=13):
    P = [(y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + .07 * math.sin(math.pi * t)) for t in [k / 7 for k in range(8)]]; a = w / n
    for i in range(n):
        x = -w / 2 + a * i; m = mat('lona' + (A if i % 2 == 0 else T), A if i % 2 == 0 else 'fbf1dc', .08); bm = bmesh.new()
        F = [[bm.verts.new((x, y, z)), bm.verts.new((x + a, y, z)), bm.verts.new((x + a, y, z - .018)), bm.verts.new((x, y, z - .018))] for y, z in P[::2] + P[-1:]]
        for f, g in zip(F, F[1:]):
            for k in range(4): bm.faces.new((f[k], f[(k + 1) % 4], g[(k + 1) % 4], g[k]))
        bm.faces.new(F[0]); bm.faces.new(F[-1]); cierra(bm, m, 30)
        placa([(-a / 2, .0)] + [(a / 2 * math.cos(R(180 + 180 * k / 6)), -.09 + a / 2 * math.sin(R(180 + 180 * k / 6)) * .8) for k in range(7)] + [(a / 2, 0)], .016, m, (x + a / 2, y0 + .006, z0), (R(90), 0, 0))
    for s in (-1, 1): vara((s * (w / 2 - .1), y0 + .08, .06), (s * (w / 2 - .1), y0 + .08, z0), .035, ROBLE(), 14)
    vara((-w / 2 + .05, y0 + .08, z0 - .03), (w / 2 - .05, y0 + .08, z0 - .03), .025, ROBLE(), 10)

def armar():
    tarima(4.4, 3.4, mat('losa', 'd08a5c', .12)); L = mat('junta', 'a9683f', .05)
    for i in range(6): caja((4.1, .012, .004), (0, -1.35 + .54 * i, .061), L, 0)
    for i in range(8): caja((.012, 3.1, .004), (-1.89 + .54 * i, 0, .061), L, 0)
    N = orden('aritmetica'); rama = dict(unidades('aritmetica')); F = mat('frente', 'a8541f', .25)
    alturas = ((-.02, .72), (.4, 1.02), (.82, 1.32))
    for k, (y, z) in enumerate(alturas):      # gradas
        caja((3.5, .44, .05), (0, y, z), ROBLE()); f = z - .06 - (alturas[k - 1][1] if k else 0); caja((3.44, .03, f), (0, y - .19, z - .025 - f / 2), F, .006)
        a, b = y - .2, 1.04; caja((.05, b - a, .3 if k else .64), (-1.72, (a + b) / 2, z - (.17 if k else .34)), ROBLE()); caja((.05, b - a, .3 if k else .64), (1.72, (a + b) / 2, z - (.17 if k else .34)), ROBLE())
    for x in (-1.15, 0, 1.15): caja((1.06, .012, .4), (x, -.232, .36), mat('panel', 'c4682c', .25), .005)
    for fila, (y, z) in zip(FILAS, alturas):
        paso = 3.36 / len(fila)
        for k, (u, f) in enumerate(fila):
            with tema(N[u]), en((-1.68 + paso * (k + .5), y - .01, z + .07), rot=recta(13)): cajon(rama[u]); f()
    abaco(z0=1.62, z1=2.62, y=1.2); toldo(y0=-.42, z0=2.52, y1=1.45, z1=2.92); mesa_curso('meson'); dejado('aritmetica')
    with en((1.78, -1.25, .06), -14):         # naranjas contadas: 16 + 9 + 4 + 1
        caja((.62, .62, .34), (0, 0, .17), ROBLE(), .015)
        for s in (-1, 1): caja((.63, .63, .02), (0, 0, .17 + s * .1), NOGAL(), 0)
        r = .074
        for n in (4, 3, 2, 1):
            for a in range(n):
                for b in range(n):
                    if n > 1 and 0 < a < n - 1 and 0 < b < n - 1: continue
                    naranja((-(n - 1) * r + 2 * r * a, -(n - 1) * r + 2 * r * b, .34 + r + (4 - n) * r * 1.42), r, n == 1 or (a + b) % 3 == 0)
    with en((.95, -1.32, .06)):               # columnas de monedas gigantes: 14, 8 y 4
        for x, y, n, r in ((0, 0, 14, .115), (.25, .06, 8, .115), (.1, -.22, 4, .115)): [moneda((x + .005 * math.sin(j * 2), y, .014 + .028 * j), r, .025) for j in range(n)]
    # pizarra de precios apoyada en el puesto
    with en((.1, -.42, .06), rot=recta(-13)):
        caja((.62, .035, .82), (0, 0, .41), ROBLE()); caja((.53, .01, .7), (0, -.018, .42), mat('pizarra', '25312e', .1), 0)
        for s, t, z, c in (('3 × 4', .17, .6, 'fbf7ef'), ('= 12', .17, .41, 'f4b942'), ('−20 %', .13, .2, 'f08d7c')): texto(s, t, (0, -.026, z), color(c), prof=.002, peso=400)
    foquitos([(-1.85 + .285 * k, -.3, 2.47 - .05 * (k % 2)) for k in range(14)]); foco((0, .1, 2.42), (0, 1.15, 1.9), 26, 'ffd9a0', 2.2); foco((0, -.6, 2.5), (0, .5, .9), 22, 'ffe2b8', 2.0)
