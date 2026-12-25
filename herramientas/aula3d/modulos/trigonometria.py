"""Trigonometría: la rueda de feria. La altura de una cabina es el seno del ángulo que giró.
De lejos la delatan la rueda y la onda que sale de ella; el piso es un transportador.
Cada unidad es una cabina de la rueda."""
from .base import *
NA, TE, CR, AZ, AM, VE = 'f08a52', 'a84a2a', 'fbf0e2', '2f6f9e', 'f4c04e', '5d9c86'
HAYA = lambda: madera('haya', 'd9b98c', 'c19d6d'); c_ = lambda h: color(h, .42); L = lambda: LATON(); FR = (R(90), 0, 0)
def pol(P, g, m, y=0., b=.003): return placa(P, g, c_(m), (0, y, 0), FR, b)
def arco(cx, cz, r, a, b, g, m, y=0., n=None): n = n or max(2, abs(b - a) // 14); return tubo([(cx + r * math.cos(R(a + (b - a) * k / n)), y, cz + r * math.sin(R(a + (b - a) * k / n))) for k in range(n + 1)], g, c_(m), 6)
def sector(cx, cz, r, a, b, g, m, y=0.): n = max(3, abs(b - a) // 15); return pol([(cx, cz)] + [(cx + r * math.cos(R(a + (b - a) * k / n)), cz + r * math.sin(R(a + (b - a) * k / n))) for k in range(n + 1)], g, m, y)
def ejes(cx=0, cz=.13, a=.13): vara((cx - a, .006, cz), (cx + a, .006, cz), .005, c_(CR), 5); vara((cx, .006, cz - .11), (cx, .006, cz + a), .005, c_(CR), 5)
def onda(f, a, b, m, r=.01, n=18, y=0.): return tubo([(a + (b - a) * k / n, y, f(a + (b - a) * k / n)) for k in range(n + 1)], r, c_(m), 6)

def angulo():
    vara((0, 0, .1), (.13, 0, .1), .01, c_(TE)); vara((0, 0, .1), (-.06, 0, .22), .01, c_(TE)); arco(0, .1, .075, 0, 105, .009, NA); cil(.024, .04, (-.03, 0, .176), c_(NA), (0, R(-75), 0), r2=.0001, v=10); esf(.016, (0, 0, .1), L(), 10)
def arcosector(): sector(-.08, .03, .2, 8, 68, .035, AM); arco(-.08, .03, .212, 8, 68, .012, TE, -.017)
def triang(P, ms, g=.011):
    for a, b, m in zip(P, P[1:] + P[:1], ms): vara((a[0], 0, a[1]), (b[0], 0, b[1]), g, c_(m))
    for p in P: esf(g * 1.25, (p[0], 0, p[1]), L(), 8)
def agudas(): triang([(-.12, .03), (.11, .03), (.11, .2)], (AZ, NA, TE)); caja((.028, .012, .028), (.094, 0, .046), c_(CR), 0); arco(-.12, .03, .06, 0, 36, .007, AM)
def escalera():      # la escalera contra la pared
    caja((.03, .12, .25), (.1, 0, .13), c_(CR), .004)
    for y in (-.035, .035): vara((-.09, y, .01), (.083, y, .22), .008, c_(TE), 6)
    for k in range(1, 6): t = k / 6; vara((-.09 + .173 * t, -.035, .01 + .21 * t), (-.09 + .173 * t, .035, .01 + .21 * t), .006, c_(NA), 5)
def recta_plano(): ejes(); vara((-.12, 0, .06), (.12, 0, .22), .01, c_(NA)); esf(.017, (-.03, 0, .12), L(), 10); esf(.017, (.06, 0, .18), L(), 10)
def normal(): ejes(); vara((0, 0, .13), (-.09, 0, .22), .01, c_(NA)); arco(0, .13, .05, 0, 135, .008, AM); esf(.018, (-.09, 0, .22), L(), 10)
def reduccion():
    for k, m in enumerate((NA, CR, CR, CR)): sector(.006 if k in (0, 3) else -.006, .14 + (.006 if k < 2 else -.006), .115, 90 * k, 90 * k + 90, .025, m)
def unitaria(): aro(.12, .01, (0, 0, .14), c_(TE), FR, 28, 6); q = (.12 * math.cos(R(48)), .14 + .12 * math.sin(R(48))); pol([(0, .14), (q[0], .14), q], .02, NA, .01); esf(.02, (q[0], 0, q[1]), L(), 12)
def fundamentales():  # sen² + cos² = 1: dos partes que siempre completan la barra
    caja((.05, .05, .24), (-.075, 0, .125), c_(AM), .006); caja((.05, .05, .152), (.03, 0, .081), c_(NA), .006); caja((.05, .05, .082), (.03, 0, .203), c_(AZ), .006)
    for z in (.105, .135): caja((.03, .02, .009), (-.022, 0, z), c_(CR), 0)
def compuestos(): sector(-.1, .04, .21, 4, 32, .025, AZ); sector(-.1, .04, .21, 33, 68, .025, NA, .0); vara((-.1, -.026, .04), (.09, -.026, .04), .006, c_(CR), 5)
def multiples(): sector(-.09, .03, .13, 2, 32, .05, AM, .01); sector(-.09, .03, .22, 2, 62, .025, NA, .03)
def transformaciones(): onda(lambda x: .21 + .022 * math.sin(x * 48), -.13, .13, AZ, .007, 24); onda(lambda x: .15 + .022 * math.sin(x * 60), -.13, .13, AM, .007, 26); onda(lambda x: .065 + .03 * math.sin(x * 54) * math.cos(x * 12), -.13, .13, NA, .01, 26)
def funciones(): vara((-.14, .0, .13), (.14, .0, .13), .004, c_(CR), 5); onda(lambda x: .13 + .08 * math.sin((x + .13) * 24.2), -.13, .13, NA, .013, 22)
def inversas(): vara((0, 0, .01), (0, 0, .27), .004, c_(CR), 5); tubo([(.1 * math.sin(t), 0, .14 + t * .078) for t in [-1.57 + 3.14 * k / 12 for k in range(13)]], .013, c_(AZ), 6); esf(.018, (.1, 0, .262), L(), 10); esf(.018, (-.1, 0, .018), L(), 10)
def ecuaciones():
    f = lambda x: .13 + .075 * math.sin((x + .13) * 24.2); onda(f, -.13, .13, TE, .01, 22); z = .165; vara((-.14, 0, z), (.14, 0, z), .006, c_(AM), 5); a = math.asin((z - .13) / .075)
    for x in (a / 24.2 - .13, (math.pi - a) / 24.2 - .13): esf(.019, (x, 0, z), c_(NA), 12)
def oblicuangulos(): triang([(-.13, .05), (.12, .02), (.03, .23)], (AZ, NA, AM)); arco(-.13, .05, .06, -5, 46, .007, CR)
def areas(): pol([(-.13, .02), (.13, .02), (.04, .22)], .025, NA, .012); vara((.04, -.016, .02), (.04, -.016, .22), .007, c_(CR), 6); caja((.025, .01, .025), (.054, -.016, .034), c_(CR), 0)
def conicas(): cil(.095, .23, (0, 0, .12), c_(AM), r2=.0001, v=24); aro(.075, .009, (0, 0, .1), c_(TE), (R(20), 0, 0), 24, 6)
def polares():
    for r in (.05, .09, .13): aro(r, .004, (0, .008, .14), c_(CR), FR, 24, 4)
    tubo([(t * .0215 * math.cos(t), 0, .14 + t * .0215 * math.sin(t)) for t in [k * .4 for k in range(16)]], .01, c_(NA), 6)
TEMAS = {'angulo-trigonometrico': angulo, 'longitud-de-arco-y-sector': arcosector, 'razones-trigonometricas-agudas': agudas, 'triangulos-rectangulos': escalera, 'recta-en-el-plano': recta_plano, 'angulos-en-posicion-normal': normal, 'reduccion-al-primer-cuadrante': reduccion,
         'circunferencia-trigonometrica': unitaria, 'identidades-fundamentales': fundamentales, 'arcos-compuestos': compuestos, 'arcos-multiples': multiples, 'transformaciones-trigonometricas': transformaciones, 'funciones-trigonometricas': funciones,
         'funciones-trigonometricas-inversas': inversas, 'ecuaciones-trigonometricas': ecuaciones, 'triangulos-oblicuangulos': oblicuangulos, 'areas-y-lineas-notables': areas, 'conicas': conicas, 'coordenadas-polares-y-complejos': polares}
RX, RY, RZ, RR, RC = -.24, .62, 1.6, .82, 1.06     # centro de la rueda, radio del aro y distancia a las cabinas
def cabinas():
    """unidad → (ángulo, rama). Las ramas van juntas y en sentido antihorario desde la derecha, como se miden los ángulos."""
    U = unidades('trigonometria'); us = [(u, r) for k in range(5) for u, r in U if r == k]; n = len(us); return {u: (360 * i / n, r) for i, (u, r) in enumerate(us)}
def _cam(r):
    a = [R(g) for g, k in cabinas().values() if k == r]; m = sum(a) / len(a); x, z = RX + RC * .92 * math.cos(m), RZ + RC * .92 * math.sin(m); return ((x * .8, RY - 1.75, z * .55 + .75), (x, RY, z))

def rueda():
    A = HAYA(); T = c_(TE)
    for y in (-.17, .17):
        aro(RR, .024, (RX, RY + y, RZ), T, FR, 64, 8); aro(RR * .62, .012, (RX, RY + y, RZ), L(), FR, 40, 6)
        for k in range(19): a = 2 * math.pi * k / 19; vara((RX, RY + y, RZ), (RX + RR * math.cos(a), RY + y, RZ + RR * math.sin(a)), .008, c_(CR), 5)
        for s in (-1, 1): vara((RX + s * .62, RY + y * 2.2, .06), (RX, RY + y * 1.5, RZ), .038, A, 12, .03)
    cil(.05, .62, (RX, RY, RZ), L(), FR, .008, v=20)
    for y in (-.31, .31): cil(.1, .05, (RX, RY + y, RZ), T, FR, .012, v=24)
    N = orden('trigonometria'); C = (AM, NA, AZ, VE, 'c9607a')
    for u, (g, r) in cabinas().items():
        a = R(g); x, z = RX + RC * math.cos(a), RZ + RC * math.sin(a); e = (RX + (RC - .14) * math.cos(a), RZ + (RC - .14) * math.sin(a))
        for y in (-.17, .17): vara((RX + RR * math.cos(a), RY + y, RZ + RR * math.sin(a)), (e[0], RY + y * .3, e[1]), .009, L(), 5)
        with tema(N[u]), en((x, RY - .05, z)):
            torno([(0, .05), (.13, .05), (.163, .02), (.165, -.075), (.148, -.075), (.146, 0), (0, 0)], c_(C[r]), (0, 0, 0), (R(-90), 0, 0), 26); cil(.146, .006, (0, -.002, 0), mat('fondo-cabina', 'fdf4e6', .05, emi=.4), FR, v=26)
            with en((0, -.03, -.128), esc=.9): TEMAS[u]()
    # el radio que gira y su altura
    with movil('radio', (RX, RY - .24, RZ), (0, -1, 0)): vara((RX, RY - .24, RZ), (RX + RR, RY - .24, RZ), .02, c_(NA), 10); esf(.062, (RX + RR, RY - .24, RZ), c_(NA), 18)
    cil(.07, .05, (RX, RY - .24, RZ), L(), FR, .01, v=18)

def armar():
    tarima(4.4, 3.4, c_('f2dcc2')); z = .0625; cx, cy = .35, -1.62       # el transportador del piso
    for k in range(18):
        r0, r1 = .55, 2.0; P = [(r * math.cos(R(t)), r * math.sin(R(t))) for r, ts in ((r0, (10 * k, 10 * k + 5, 10 * k + 10)), (r1, (10 * k + 10, 10 * k + 5, 10 * k))) for t in ts]; P = [(min(max(x + cx, -2.12), 2.12), y + cy) for x, y in P]; placa(P, .003, mat('gajo%d' % (k % 2), ('eab98c', 'f6e4cb')[k % 2], .15), (0, 0, .0605))
    for k in range(0, 181, 5):
        a = R(k); l = .16 if k % 30 == 0 else .1 if k % 10 == 0 else .06; x, y = cx + 2.0 * math.cos(a), cy + 2.0 * math.sin(a)
        if abs(x) < 2.1: caja((l, .012, .004), (x - math.cos(a) * l / 2, y - math.sin(a) * l / 2, z + .002), c_(TE), 0, (0, 0, a))
    for k in (30, 60, 90): a = R(k); texto(str(k) + '°', .17, (cx + 1.68 * math.cos(a), cy + 1.68 * math.sin(a), z + .002), c_(TE), (0, 0, a - R(90)), .002)
    rueda(); mesa_curso('dibujo'); dejado('trigonometria')
    # la onda: a la misma altura que la cabina marcada
    X0, X1, yb = 1.02, 2.1, RY - .24
    with en((0, 0, 0)):
        for x in (X0, X1): caja((.05, .06, 2.5), (x, yb + .05, 1.31), HAYA(), .01)
        for zz in (.62, 2.54): caja((X1 - X0 + .05, .04, .045), ((X0 + X1) / 2, yb + .05, zz), HAYA(), .008)
        caja((X1 - X0 + .14, .4, .05), ((X0 + X1) / 2, yb + .05, .085), HAYA(), .012); caja((X1 - X0, .012, 1.9), ((X0 + X1) / 2, yb + .06, 1.58), mat('fondo-onda', '7d3520', .1), 0)
        for k in range(1, 4): caja((.005, .004, 1.88), (X0 + (X1 - X0) * k / 4, yb + .051, 1.58), c_('c98467'), 0)
        for k in range(-2, 3): caja((X1 - X0, .004, .005 if k else .012), ((X0 + X1) / 2, yb + .051, RZ + k * RR * .5), c_('c98467' if k else CR), 0)
        w = X1 - X0 - .1; tubo([(X0 + .05 + w * t, yb, RZ + RR * math.sin(2 * math.pi * t)) for t in [k / 32 for k in range(33)]], .026, c_(NA), 10)
        with movil('bolita', (X0 + .05, yb - .02, RZ), (0, 0, 1)): esf(.06, (X0 + .05, yb - .02, RZ), c_(CR), 18)
    # el teodolito
    with en((1.45, -1.05, .06), 30):
        for k in range(3): a = R(90 + 120 * k); vara((.04 * math.cos(a), .04 * math.sin(a), 1.08), (.32 * math.cos(a), .32 * math.sin(a), 0), .022, HAYA(), 8, .014)
        cil(.09, .05, (0, 0, 1.1), L(), bisel=.01, v=22); cil(.075, .03, (0, 0, 1.145), c_(TE), v=22)
        for x in (-.075, .075): caja((.025, .05, .2), (x, 0, 1.26), c_(TE), .008)
        with en((0, 0, 1.31), rot=recta(-22)): cil(.045, .3, (0, 0, 0), L(), FR, .008, v=20); cil(.052, .06, (0, -.15, 0), NEGRO(), FR, .008, v=20); cil(.03, .08, (0, .18, 0), NEGRO(), FR, .005, v=16)
        cil(.07, .012, (.095, 0, 1.31), c_(CR), (0, R(90), 0), v=22)
    foco((-.3, -1.4, 2.95), (-.32, .6, 1.5), 34, 'ffe3cc', 1.2); foco((1.7, -1.3, 2.9), (1.5, .3, 1.4), 18, 'ffd7b4', .8)
CAMARAS = {r: _cam(r) for r in range(5)}
APARTAR = {'radio': (0, -.4, 0), 'bolita': (0, -.4, 0)}      # al hornear se alejan un poco para no dejar su sombra pegada donde ya no van a estar
SUBE = .06
