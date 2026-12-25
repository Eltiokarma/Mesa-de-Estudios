"""Razonamiento matemático: la sala de juegos. No hay cuentas ni letras: hay reglas por descubrir.
De lejos lo delatan el cubo armable gigante, el laberinto y las ruedas dentadas sobre un piso de ajedrez.
Cada unidad es una casilla del escenario redondo, con su propio juego encima."""
from .base import *
AM, CA, TJ, VE, AZ, CR, UV = 'e6bf2e', '34303a', 'd9574c', '3f9b8f', '5b7fd6', 'f4ead6', '8d6cc9'
c_ = lambda h: color(h, .42)
TB = lambda: mat('repisa', 'b98a52', .3)

def deductivo():     # parentesco: una pareja y sus dos hijos
    for x, h, m in ((-.07, .16, VE), (.07, .16, TJ)): peon((x, .05, .0), h, c_(m), 10)
    for x, m in ((-.09, AM), (.09, AZ)): peon((x, -.07, 0), .11, c_(m), 10)
    tubo([(-.07, .05, .165), (-.03, .05, .2), (.03, .05, .2), (.07, .05, .165)], .006, c_(CR))
def ordenamiento():
    for i, (h, m) in enumerate(((.1, TJ), (.17, AM), (.23, VE), (.13, AZ))): peon((-.117 + .078 * i, 0, 0), h, c_(m), 10)
def verdades():
    for x, m, ok in ((-.075, VE, 1), (.075, TJ, 0)):
        peon((x, .02, 0), .15, c_(m), 10); caja((.12, .03, .09), (x, 0, .22), c_(CR), .012); caja((.02, .02, .03), (x, 0, .17), c_(CR), 0, (0, R(45), 0))
        q = [(x - .032, -.02, .222), (x - .01, -.02, .198), (x + .035, -.02, .245)] if ok else None
        if q: tubo(q, .008, c_(VE), 5)
        else: [caja((.075, .012, .014), (x, -.02, .22), c_(TJ), 0, (0, R(s), 0)) for s in (45, -45)]
def certezas():      # sacar bolas sin mirar
    torno([(.05, 0), (.06, .012), (.11, .05), (.13, .11), (.122, .11), (.1, .055), (0, .035)], TB(), v=16)
    for k, m in enumerate((TJ, VE, AM, AZ, TJ, VE, AM)): a = k * 1.05; q = .0 if k == 6 else .068; esf(.036, (q * math.cos(a), q * math.sin(a), .16 if k == 6 else .115), c_(m), 10)
def inductivo():     # 1, 3, 5 en escuadra
    for n in range(3):
        for k in range(n + 1):
            for x, z in {(k, 0), (0, k)}: caja((.034, .04, .034), (-.145 + (0, .06, .155)[n] + .037 * x, 0, .02 + .037 * z), c_((AM, TJ, VE)[n]), .004)
def arreglos():      # cuadrado mágico 3 × 3
    caja((.24, .03, .24), (0, .015, .125), TB(), .008)
    for i, n in enumerate((2, 7, 6, 9, 5, 1, 4, 3, 8)): x, z = -.074 + .074 * (i % 3), .199 - .074 * (i // 3); caja((.068, .016, .068), (x, -.006, z), c_(AM if n == 5 else CR), 0); texto(str(n), .06, (x, -.016, z), c_(CA), prof=.002, fino=1)
def planteo():       # del enunciado al esquema
    with en((-.03, .03, .12), rot=recta(-15, 0, 6)):
        caja((.17, .012, .22), (0, 0, 0), c_(CR), 0)
        for k, w in enumerate((.13, .12, .13, .07)): caja((w, .004, .009), (-.065 + w / 2, -.008, .07 - .032 * k), c_(CA), 0)
        texto('?', .07, (.035, -.008, -.065), c_(TJ), prof=.003)
    cil(.012, .17, (.1, -.02, .09), c_(AM), (R(12), R(-18), 0), v=6); cil(.012, .03, (.13, -.04, .185), c_(TJ), (R(12), R(-18), 0), v=6)
def extremos():      # la cima y el valle
    f = lambda x: .12 + .075 * math.sin(x * 21); P = [(x, f(x)) for x in [-.15 + .3 * k / 16 for k in range(17)]]; placa([(-.15, 0)] + P + [(.15, 0)], .06, c_(VE), (0, .03, 0), (R(90), 0, 0))
    esf(.026, (.075, 0, f(.075) + .026), c_(AM), 10); esf(.026, (-.075, 0, f(-.075) + .026), c_(TJ), 10)
def cortes():        # un tronco, tres cortes, cuatro partes
    for k in range(4): cil(.055, .062, (-.12 + .08 * k, 0, .06), madera('corteza', '9a6a3f', '6d4526'), (0, R(90), 0), v=12); cil(.045, .064, (-.12 + .08 * k, 0, .06), c_('f0d5a0'), (0, R(90), 0), v=12)
    caja((.012, .1, .13), (.0, -.0, .17), ACERO(), 0); cil(.014, .09, (0, .0, .26), c_(TJ), v=8)
def recreativos():   # figura de palitos de fósforo
    q = lambda x, z: (x, 0, .03 + z); h = .1
    for a, b in (((-.1, 0), (0, 0)), ((0, 0), (.1, 0)), ((-.1, 0), (-.05, h * .87)), ((-.05, h * .87), (0, 0)), ((0, 0), (.05, h * .87)), ((.05, h * .87), (.1, 0)), ((-.05, h * .87), (.05, h * .87)), ((-.05, h * .87), (0, h * 1.74)), ((0, h * 1.74), (.05, h * .87))): vara(q(*a), q(*b), .007, c_('f0d5a0'), 5); esf(.012, q(*b), c_(TJ), 6)
def reloj():
    cil(.12, .04, (0, 0, .14), c_(AM), (R(90), 0, 0), .006, v=24); cil(.1, .01, (0, -.022, .14), c_(CR), (R(90), 0, 0), v=24)
    for k in range(12): a = R(30 * k); caja((.008, .004, .018), (.085 * math.sin(a), -.028, .14 + .085 * math.cos(a)), c_(CA), 0, (0, a, 0))
    vara((0, -.03, .14), (-.035, -.03, .18), .006, c_(CA), 5); vara((0, -.032, .14), (.055, -.032, .175), .005, c_(TJ), 5)
    for s in (-1, 1): vara((s * .06, 0, .05), (s * .08, 0, 0), .012, c_(AM), 6); esf(.03, (s * .07, 0, .255), LATON(), 10)
def frecuencia():    # campanadas
    torno([(0, .2), (.03, .2), (.055, .175), (.07, .1), (.1, .06), (.095, .055), (.05, .1), (0, .12)], LATON(), v=18); esf(.022, (0, 0, .055), LATON(), 8); aro(.022, .007, (0, 0, .215), LATON(), (R(90), 0, 0), 10, 5)
    for k in range(4): caja((.018, .03, .012), (-.045 + .03 * k, -.1, .006), c_(TJ), 0)
def tablas():        # gráfico de sectores
    with en((0, 0, .13), rot=recta(72)):
        for a0, a1, m, d in ((0, 160, AM, 0), (160, 270, VE, 0), (270, 360, TJ, .02)):
            am = R((a0 + a1) / 2); n = max(3, (a1 - a0) // 22); placa([(0, 0)] + [(.125 * math.cos(R(a0 + 2 + (a1 - a0 - 4) * k / n)), .125 * math.sin(R(a0 + 2 + (a1 - a0 - 4) * k / n))) for k in range(n + 1)], .04, c_(m), (d * math.cos(am), d * math.sin(am), 0))
def flujo():
    caja((.1, .04, .05), (-.06, 0, .235), c_(AZ), .02); caja((.075, .04, .075), (-.06, 0, .13), c_(AM), .004, (0, R(45), 0)); caja((.1, .04, .05), (-.06, 0, .028), c_(VE), .006); caja((.09, .04, .05), (.095, 0, .13), c_(TJ), .006)
    flecha((-.06, 0, .21), (-.06, 0, .185), .005, c_(CR), 2.2, 6); flecha((-.06, 0, .077), (-.06, 0, .053), .005, c_(CR), 2.2, 6); flecha((-.007, 0, .13), (.05, 0, .13), .005, c_(CR), 2.2, 6)
def trazos():        # el sobre de un solo trazo
    A, B, C, D, E = (-.08, .02), (.08, .02), (.08, .15), (-.08, .15), (0, .24); P = [A, B, C, A, D, C, E, D, B]
    tubo([(x, .012 * math.sin(k * 2), z) for k, (x, z) in enumerate(P)], .008, c_(TJ), 5); [esf(.016, (x, 0, z), c_(CR), 8) for x, z in (A, B, C, D, E)]
def transformaciones():
    L = [(0, 0), (1, 0), (2, 0), (0, 1)]
    for m, g, x, z in ((VE, 0, -.12, .035), (AM, 90, .1, .06)):
        for a, b in L: q = Matrix.Rotation(R(g), 2) @ Vector((a, b)); caja((.05, .05, .05), (x + .052 * q.x + (.04 if g else 0), 0, z + .052 * q.y), c_(m), .007)
    tubo([(-.03 + .05 * math.cos(R(t)), 0, .16 + .05 * math.sin(R(t))) for t in range(200, 20, -25)], .006, c_(CR), 5)
def cardinales():    # brújula
    with en((0, 0, .1), rot=recta(52)):
        cil(.13, .03, (0, 0, 0), LATON(), bisel=.006, v=24); cil(.112, .008, (0, 0, .016), c_(CR), v=24)
        with movil('aguja', (0, 0, .02), (0, 0, 1)):
            for s, m in ((1, TJ), (-1, CA)): placa([(-.02, 0), (.02, 0), (0, .095 * s)], .01, c_(m), (0, 0, .022))
        for k in range(4): a = R(90 * k); caja((.008, .02, .004), (.1 * math.sin(a), .1 * math.cos(a), .022), c_(CA), 0, (0, 0, -a))
def rutas():         # camino por dentro de un cubo de alambre
    u = .2
    for a in (0, u):
        for b in (0, u): vara((a - u / 2, b - u / 2, .01), (a - u / 2, b - u / 2, u + .01), .005, c_(CR), 5); vara((a - u / 2, -u / 2, b + .01), (a - u / 2, u / 2, b + .01), .005, c_(CR), 5); vara((-u / 2, a - u / 2, b + .01), (u / 2, a - u / 2, b + .01), .005, c_(CR), 5)
    h = u / 2; tubo([(-h, -h, .01), (0, -h, .01), (0, -h, h), (0, 0, h), (h, 0, h), (h, 0, u), (h, h, u + .01)], .013, c_(TJ), 6); esf(.024, (-h, -h, .01), c_(AM), 8); esf(.024, (h, h, u + .01), c_(VE), 8)
def engranes():
    p = .0085 * 2 * math.pi
    for x, z, n, m, f in ((-.06, .1, 10, AM, 0), (.075, .13, 7, TJ, .5)): r = p * n / 2 / math.pi; engranaje(r, n, .035, c_(m), (x, .018, z), (R(90), 0, 0), .35, f, 0)
    for x, z in ((-.06, .1), (.075, .13)): cil(.014, .06, (x, 0, z), LATON(), (R(90), 0, 0), v=8); vara((x, .03, z), (x, .03, 0), .01, TB(), 6)

TEMAS = {'razonamiento-deductivo': deductivo, 'ordenamiento-de-informacion': ordenamiento, 'verdades-y-mentiras': verdades, 'certezas': certezas, 'razonamiento-inductivo': inductivo, 'arreglos-numericos': arreglos, 'planteo-de-ecuaciones': planteo,
         'maximos-y-minimos': extremos, 'cortes-y-pesadas': cortes, 'juegos-recreativos': recreativos, 'cronometria-y-calendarios': reloj, 'frecuencia-de-sucesos': frecuencia, 'tablas-graficos-y-suficiencia': tablas, 'diagramas-de-flujo': flujo,
         'trazos-y-perimetros': trazos, 'transformaciones-de-figuras': transformaciones, 'traslados-y-puntos-cardinales': cardinales, 'rutas-y-visualizacion-espacial': rutas, 'ruedas-poleas-engranajes': engranes}
CX, CY = .3, .28            # centro del escenario
def sitios():
    """unidad → (x, y, z, giro, rama). Abajo van Tiempo y datos y Figuras; arriba, Lógica y Números."""
    U = unidades('razonamiento-matematico'); q = {r: [u for u, k in U if k == r] for r in range(4)}; s = {}
    for r0, z, a0, a1, us in ((1.17, .62, -170, -10, [(u, 1) for u in q[1]] + [(u, 3) for u in q[3]]), (.8, .96, -170, -10, [(u, 0) for u in q[0]] + [(u, 2) for u in q[2]])):
        for k, (u, r) in enumerate(us): a = a0 + (a1 - a0) * k / (len(us) - 1); s[u] = (CX + r0 * math.cos(R(a)), CY + r0 * math.sin(R(a)), z, a + 90, r)
    return s
CAMARAS = {1: ((-.55, -2.6, 1.75), (-.2, -.6, .75)), 3: ((1.5, -2.45, 1.75), (.95, -.45, .75)), 0: ((-.55, -2.0, 1.95), (-.15, -.2, 1.08)), 2: ((1.3, -1.95, 1.95), (.8, -.2, 1.08))}

def cubo_grande(z0, u=.33):
    """Cubo de 3 × 3 × 3 hecho con siete piezas; la última baja y sube."""
    S = [[0, 0, 1], [0, 2, 1], [0, 2, 2], [3, 2, 4], [3, 3, 4], [5, 2, 4], [3, 5, 5], [6, 6, 4], [6, 6, 5]]; cs = [AM, TJ, VE, AZ, 'e39a3b', CR, UV]
    with en((CX, CY, z0), 24):
        for y in range(3):
            for x in range(3):
                for z in range(3):
                    k = S[z * 3 + y][x]; p = ((x - 1) * u, (y - 1) * u, u / 2 + z * u)
                    if k == 6:
                        with movil('pieza', (0, 0, z0 + 3 * u), (0, 0, 1)) if not any(m[0] == 'pieza' for m in MOV) else _ctx(mov=[m[0] for m in MOV].index('pieza') + 1): caja((u * .975,) * 3, (p[0] - .03, p[1] - .03, p[2] + .26), c_(cs[k]), .035, seg=2)
                    else: caja((u * .975,) * 3, p, c_(cs[k]), .035, seg=2)

def laberinto(w=1.15, h=1.5, n=7, m=9):
    """Laberinto de verdad: se genera con semilla y tiene una sola ruta."""
    rnd = random.Random(5); V = {(0, 0)}; pila = [(0, 0)]; ab = set(); padre = {}
    while pila:
        x, y = pila[-1]; o = [(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + a < n and 0 <= y + b < m and (x + a, y + b) not in V]
        if not o: pila.pop(); continue
        q = rnd.choice(o); ab.add(frozenset(((x, y), q))); V.add(q); padre[q] = (x, y); pila.append(q)
    a, b = w / n, h / m; X = lambda x: -w / 2 + a * x; Z = lambda y: b * y; M = c_(AM); g = .024
    caja((w + .1, .05, h + .1), (0, .03, h / 2), c_(CA), .012)
    def muro(p, q): d = (abs(p[0] - q[0]) + g, .05, abs(p[1] - q[1]) + g); caja(d, ((p[0] + q[0]) / 2, -.015, (p[1] + q[1]) / 2), M, 0)
    for y in range(m + 1):       # muros horizontales, unidos en tramos largos
        ini = None
        for x in range(n + 1):
            hay = x < n and (y in (0, m) or frozenset(((x, y - 1), (x, y))) not in ab)
            if hay and ini is None: ini = x
            if not hay and ini is not None: muro((X(ini), Z(y)), (X(x), Z(y))); ini = None
    for x in range(n + 1):
        ini = None
        for y in range(m + 1):
            hay = y < m and (x in (0, n) or frozenset(((x - 1, y), (x, y))) not in ab)
            if hay and ini is None: ini = y
            if not hay and ini is not None: muro((X(x), Z(ini)), (X(x), Z(y))); ini = None
    r = [(n - 1, m - 1)]
    while r[-1] != (0, 0): r.append(padre[r[-1]])
    C = [(X(x + .5), -.012, Z(y + .5)) for x, y in r]; k = len(C) * 2 // 5; tubo(C[k:], .014, c_(TJ), 5); esf(.045, C[k], c_(TJ), 12); esf(.045, C[0], c_(VE), 12)

def armar():
    tarima(4.4, 3.4, c_(CA)); q = .41        # tablero de ajedrez
    for i in range(10):
        for j in range(8):
            if (i + j) % 2 == 0: caja((q, q, .006), (-1.845 + q * i, -1.435 + q * j, .061), mat('casilla', 'efe3c8', .3), 0)
    T = TB(); cil(1.38, .5, (CX, CY, .31), mat('tambor', 'c79a26', .25), bisel=.0, v=48); cil(1.42, .06, (CX, CY, .59), T, bisel=.014, v=48)
    cil(1.0, .3, (CX, CY, .76), mat('tambor2', 'dcb63a', .25), v=40); cil(1.03, .05, (CX, CY, .935), T, bisel=.012, v=40); cil(.5, .22, (CX, CY, 1.06), mat('tambor', 'c79a26', .25), v=32); cil(.54, .05, (CX, CY, 1.19), T, bisel=.012, v=32)
    N = orden('razonamiento-matematico'); cr = (AM, TJ, VE, AZ)
    for u, (x, y, z, g, r) in sitios().items():
        with tema(N[u]), en((x, y, z), g): cil(.165, .02, (0, 0, .01), c_(cr[r]), bisel=.005, v=20); cil(.14, .006, (0, 0, .022), c_('fbf3df'), v=20); u_ = en((0, 0, .025), esc=1.05); u_.__enter__(); TEMAS[u](); u_.__exit__()
    cubo_grande(1.22); mesa_curso('repisa'); dejado('razonamiento-matematico')
    with en((-1.6, 1.12, .3), 22): laberinto(); [caja((.07, .3, .3), (s * .5, .05, -.12), T, .01) for s in (-1, 1)]
    # ruedas dentadas: 24, 14 y 10 dientes con el mismo paso
    with en((1.72, .95, .06), -24):
        paso = .021; g = [(24, 0, 1.62, AM, 0), (14, -.42, .92, TJ, .1), (10, .1, .72, VE, .3)]; P = {n: paso * n for n, *_ in g}
        caja((.12, .1, 2.0), (0, .12, 1.0), T, .015); caja((.7, .34, .07), (0, .1, .035), T, .015); caja((.62, .08, .1), (-.18, .12, .92), T, .012); caja((.3, .08, .1), (.05, .12, .72), T, .012)
        # los centros quedan a la suma de radios
        A = (0, 1.62); b = R(-118); B = (A[0] + (P[24] + P[14]) * math.cos(b), A[1] + (P[24] + P[14]) * math.sin(b)); c = R(-8); D = (B[0] + (P[14] + P[10]) * math.cos(c), B[1] + (P[14] + P[10]) * math.sin(c))
        for (n, _, _, m, f), (x, z) in zip(g, (A, B, D)):
            with movil(f'rueda-{n}', (x, 0, z), (0, -1, 0)):
                engranaje(P[n], n, .07, c_(m), (x, .035, z), (R(90), 0, 0), .55 if n == 24 else .3)
                if n == 24:
                    for k in range(5): a = R(72 * k); vara((x, 0, z), (x + P[n] * .62 * math.cos(a), 0, z + P[n] * .62 * math.sin(a)), .026, c_(m), 6)
                    cil(.07, .08, (x, 0, z), c_(m), (R(90), 0, 0), v=14)
            cil(.026, .2, (x, .04, z), LATON(), (R(90), 0, 0), .004, v=10)
    # fila de dominó que cae
    for k in range(13):
        a = R(-100 + 7.2 * k); x, y = .55 + 1.42 * math.cos(a) * .95, -.12 + 1.32 * math.sin(a); inc = max(0, 62 - 13 * k)
        with en((x, y, .064), math.degrees(a) + 90, rot=None):
            with en((0, 0, 0), rot=recta(0, inc, 0)): caja((.035, .12, .24), (0, 0, .12 + .02 * (inc > 0)), c_(CR if k % 2 else CA), .008)
    for p, u, g, m, n, f in (((1.86, -1.2, .064 + .15), .3, 24, c_(TJ), c_(CR), {'f': 5, 'a': 3, 'd': 6}), ((1.58, -1.36, .064 + .11), .22, -16, c_(CR), c_(CA), {'f': 2, 'a': 6, 'd': 4})):
        from .aritmetica import dado
        dado(u, p, (0, 0, R(g)), m, n, f)
    foco((.1, -1.1, 2.95), (.2, .3, 1.0), 38, 'fff0c8', 1.0); foco((-1.2, -.3, 2.9), (-1.6, 1.0, 1.0), 14, 'ffe6b0', .6)
from .base import _ctx
MIRA = lambda x, y: (x - CX, y - CY)      # el escenario es redondo: se mira desde afuera
SUBE = .42
