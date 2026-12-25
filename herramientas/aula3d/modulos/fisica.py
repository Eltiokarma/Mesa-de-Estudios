"""Física: el laboratorio del movimiento. Una bola baja, da la vuelta entera y vuelve a subir.
De lejos la delatan la pista con su lazo y la fila de péndulos de acero. Los temas están en la mesa curva de laboratorio."""
from .base import *
VI, OS, LI, AM, RO, CR, CE, VE = '7650dc', '47329a', 'b9b4ff', 'f6c445', 'e85f5a', 'f3f0fa', '5fb4e8', '56b98a'
c_ = lambda h: color(h, .45); A = lambda: ACERO(); L = lambda: LATON(); FR = (R(90), 0, 0)
TB = lambda: mat('tablero', '3a3530', .5)

def magnitudes():    # regla y pesa
    caja((.28, .03, .05), (0, .03, .035), c_(AM), .004); [caja((.004, .004, .026 if k % 5 else .04), (-.13 + .026 * k, .013, .038), NEGRO(), 0) for k in range(11)]
    torno([(0, .06), (.055, .06), (.06, .07), (.06, .15), (.05, .165), (.018, .17), (.018, .185), (.028, .2), (0, .208)], L(), (0, .03, 0), v=20)
def vectores():
    o = (-.1, 0, .03); flecha(o, (.03, 0, .09), .009, c_(RO), 2.6); flecha((.03, 0, .09), (.07, 0, .23), .009, c_(CE), 2.6); flecha(o, (.066, -.012, .222), .011, c_(AM), 2.6)
def carrito(p, m, g=0):
    with en(p, 0, rot=recta(0, g)): caja((.1, .06, .035), (0, 0, .035), m, .012); caja((.05, .05, .03), (-.005, 0, .062), c_(CR), .012); [cil(.017, .012, (x, y, .017), NEGRO(), FR, v=12) for x in (-.03, .03) for y in (-.032, .032)]
def mru():
    caja((.3, .1, .012), (0, 0, .006), c_(OS), .003); carrito((.085, 0, .012), c_(RO)); [cil(.011, .004, (-.13 + .05 * k, 0, .014), c_(CR), v=10) for k in range(4)]
def mruv():          # las distancias crecen como 1, 3, 5
    placa([(-.14, 0), (.14, 0), (-.14, .17)], .07, c_(VI), (0, .035, 0), FR, .004); q = lambda t: (-.14 + .28 * t, .17 - .17 * t)
    for k in range(4): t = (k * k + .6) / 10.6; x, z = q(t); esf(.022, (x + .012, 0, z + .02), c_(AM), 12)
def parabolico():
    f = lambda x: .03 + 12 * (.0196 - x * x); [esf(.014 if k < 8 else .024, (-.14 + .035 * k, 0, f(-.14 + .035 * k)), c_(AM if k < 8 else RO), 10) for k in range(9)]; cil(.026, .1, (-.13, 0, .035), NEGRO(), (0, R(32), 0), .005, v=14)
def circular():
    aro(.12, .006, (0, 0, .07), c_(LI), v=30, w=5); vara((0, 0, 0), (0, 0, .16), .012, A()); vara((0, 0, .15), (.12 * .7, -.12 * .7, .07), .004, c_(CR), 5); esf(.03, (.12 * .7, -.12 * .7, .07), c_(RO), 14); flecha((.085, -.085, .07), (.145, -.02, .07), .006, c_(AM), 2.6, 6)
def estatica():
    cil(.05, .09, (.03, 0, .045), c_(OS), r2=.0001, v=4); caja((.3, .05, .014), (0, 0, .098), c_(AM), .004); caja((.06, .05, .06), (.11, 0, .135), A(), .008); caja((.045, .045, .04), (-.125, 0, .125), c_(RO), .006)
def dinamica():
    placa([(-.13, 0), (.13, 0), (.13, .12)], .1, c_(OS), (0, .05, 0), FR, .003)
    with en((.02, 0, .072), rot=recta(0, -24.8)): caja((.08, .07, .06), (0, 0, .03), c_(AM), .008); flecha((.045, 0, .03), (.13, 0, .03), .008, c_(RO), 2.6)
def trabajo():       # polea
    for x in (-.1, .1): vara((x, 0, 0), (x, 0, .25), .009, A())
    vara((-.1, 0, .25), (.1, 0, .25), .009, A()); cil(.04, .02, (0, 0, .2), c_(VI), FR, .004, v=20); vara((.04, 0, .2), (.04, 0, .1), .004, c_(CR), 5); vara((-.04, 0, .2), (-.04, 0, .06), .004, c_(CR), 5); caja((.06, .06, .06), (.04, 0, .08), L(), .008); caja((.045, .045, .045), (-.04, 0, .045), c_(RO), .006)
def impulso():
    caja((.3, .07, .015), (0, 0, .008), c_(OS), .003); esf(.045, (-.06, 0, .06), c_(CE), 16); esf(.045, (.035, 0, .06), c_(RO), 16)
    for z in (.045, .06, .075): vara((-.145, 0, z), (-.112, 0, z), .003, c_(CR), 4)
    flecha((.085, 0, .06), (.15, 0, .06), .007, c_(AM), 2.6)
def gravitacion():
    esf(.055, (-.02, 0, .13), c_(AM), 18)
    with en((0, 0, .13), rot=recta(20, -14)): tubo([(.135 * math.cos(R(t)), .1 * math.sin(R(t)), 0) for t in range(0, 360, 15)], .004, c_(LI), 5, True); esf(.024, (.135 * math.cos(R(-50)), .1 * math.sin(R(-50)), 0), c_(CE), 12)
    vara((-.02, 0, 0), (-.02, 0, .08), .006, A(), 6)
def oscilaciones():  # masa y resorte
    vara((-.07, .03, 0), (-.07, .03, .27), .01, A()); vara((-.07, .03, .265), (.04, 0, .265), .008, A()); n = 7; tubo([(.04 + .026 * math.cos(t), .026 * math.sin(t), .255 - .12 * t / (2 * math.pi * n)) for t in [2 * math.pi * n * k / 56 for k in range(57)]], .0045, A(), 4); caja((.07, .07, .06), (.04, 0, .1), c_(RO), .01)
def fluidos():
    caja((.2, .13, .12), (0, 0, .065), mat('agua', '3f9fe0', .7), .006); caja((.075, .075, .075), (.0, -.0, .132), c_(AM), .008)
    for x in (-.105, .105): caja((.008, .145, .17), (x, 0, .087), c_(CR), 0)
    caja((.218, .008, .17), (0, .07, .087), c_(CR), 0)
def calor():
    cil(.022, .2, (-.05, 0, .13), c_(CR), bisel=.012, v=16); esf(.036, (-.05, 0, .04), c_(RO), 14); caja((.014, .006, .1), (-.05, -.021, .1), c_(RO), 0); [caja((.012, .004, .003), (-.037, -.022, .1 + .022 * k), NEGRO(), 0) for k in range(5)]
    torno([(0, 0), (.035, .02), (.045, .06), (.03, .11), (0, .18)], c_('f79a3a'), (.07, 0, .01), v=14); torno([(0, 0), (.02, .012), (.024, .035), (0, .09)], c_(AM), (.07, -.03, .012), v=10)
def termodinamica():
    for x in (-.07, .07): caja((.012, .1, .17), (x, 0, .085), A(), 0)
    caja((.15, .1, .012), (0, 0, .006), A(), 0); caja((.128, .09, .07), (0, 0, .047), c_('f2b8a0'), 0); caja((.128, .09, .03), (0, 0, .125), c_(VI), .004); vara((0, 0, .14), (0, 0, .25), .014, A()); caja((.09, .05, .018), (0, 0, .255), c_(OS), .005)
def electrostatica():
    for x, m, s in ((-.085, RO, 1), (.085, CE, 0)):
        esf(.046, (x, 0, .14), c_(m), 16); caja((.045, .006, .01), (x, -.045, .14), c_(CR), 0); s and caja((.01, .006, .045), (x, -.045, .14), c_(CR), 0); vara((x, 0, 0), (x, 0, .1), .007, A(), 6)
    for h in (-.09, -.045, 0, .045, .09): tubo([(-.045 + .09 * t, 0, .14 + h * (.35 + 2.6 * t * (1 - t)) if h else .14) for t in [k / 6 for k in range(7)]], .0035, c_(AM), 4)
def circuitos():     # pila, cables y foco
    cil(.03, .1, (-.09, 0, .035), c_(OS), (0, R(90), 0), .004, v=16); cil(.031, .03, (-.052, 0, .035), L(), (0, R(90), 0), v=16); esf(.042, (.07, 0, .18), mat('foquito', 'ffd993', .2, emi=5), 16); cil(.022, .05, (.07, 0, .12), A(), v=14); cil(.045, .02, (.07, 0, .09), c_(VI), bisel=.004, v=18); vara((.07, 0, 0), (.07, 0, .09), .012, c_(VI))
    tubo([(-.03, 0, .035), (.0, -.05, .02), (.05, -.04, .05), (.06, -.02, .1)], .006, c_(RO), 5); tubo([(-.145, 0, .035), (-.15, .05, .02), (0, .08, .02), (.08, .03, .06), (.08, .02, .1)], .006, NEGRO(), 5)
def magnetismo():
    aro(.075, .026, (0, 0, .13), c_(RO), FR, 18, 4, 180)
    for x in (-.075, .075): caja((.037, .037, .07), (x, 0, .097), c_(RO), 0); caja((.037, .037, .045), (x, 0, .04), A(), .002)
    for h in (.03, .06): tubo([(-.075 + .15 * k / 6, 0, .02 - h * .0 + h * math.sin(math.pi * k / 6) * .9 - .004) for k in range(7)], .0035, c_(CE), 4)
def induccion():
    n = 7; tubo([(-.08 + .16 * t / (2 * math.pi * n), .055 * math.cos(t), .09 + .055 * math.sin(t)) for t in [2 * math.pi * n * k / 84 for k in range(85)]], .006, mat('cobre', 'd9824a', .8, 1), 5); caja((.07, .035, .035), (-.12, 0, .09), c_(RO), .003); caja((.07, .035, .035), (-.05, 0, .09), c_(CE), .003); caja((.2, .1, .015), (0, 0, .015), c_(OS), .004)
def ondas():
    onda = lambda x: .13 + .065 * math.sin(x * 46); tubo([(-.14 + .28 * k / 28, 0, onda(-.14 + .28 * k / 28)) for k in range(29)], .013, c_(CE), 7)
    for k in range(7): x = -.12 + .04 * k; esf(.011, (x, -.012, onda(x)), c_(AM), 8)
def electromagneticas():  # antena
    for a, b in (((-.05, 0, 0), (0, 0, .19)), ((.05, 0, 0), (0, 0, .19)), ((0, .05, 0), (0, 0, .19))): vara(a, b, .007, A(), 6)
    vara((-.03, 0, .08), (.03, 0, .08), .005, A(), 5); esf(.018, (0, 0, .2), c_(RO), 10)
    for r in (.05, .085, .12):
        for s in (0, 180): tubo([(r * math.cos(R(t + s)), 0, .2 + r * math.sin(R(t + s))) for t in range(-36, 37, 12)], .006, c_(AM), 5)
def optica():        # el prisma separa la luz
    placa([(-.07, .02), (.07, .02), (0, .15)], .08, mat('prisma', 'cfe6ff', .8), (0, .04, .03), FR, .003); vara((-.15, 0, .09), (-.04, 0, .125), .007, c_('fffdf5'), 6)
    for k, m in enumerate((RO, 'f79a3a', AM, VE, CE, VI)): vara((.035, 0, .115 - .004 * k), (.155, 0, .15 - .028 * k), .007, mat('luz' + m, m, .2, emi=.8), 6)
def moderna():
    esf(.026, (.012, 0, .15), c_(RO), 12); esf(.026, (-.014, .01, .16), c_(CE), 12); esf(.024, (0, -.012, .134), c_(RO), 12)
    for g, e in ((0, 40), (60, 160), (120, 280)):
        with en((0, 0, .15), rot=recta(0, g)): tubo([(.13 * math.cos(R(t)), .045 * math.sin(R(t)), 0) for t in range(0, 360, 15)], .0045, c_(LI), 5, True); esf(.015, (.13 * math.cos(R(e)), .045 * math.sin(R(e)), 0), c_(AM), 8)
TEMAS = {'magnitudes-y-vectores': magnitudes, 'vectores': vectores, 'movimiento-rectilineo': mru, 'mruv-y-caida-libre': mruv, 'movimiento-parabolico-y-circular': parabolico, 'movimiento-circular': circular, 'estatica': estatica, 'dinamica': dinamica, 'trabajo-y-energia': trabajo,
         'impulso-y-choques': impulso, 'gravitacion': gravitacion, 'oscilaciones': oscilaciones, 'fluidos': fluidos, 'temperatura-y-calor': calor, 'termodinamica': termodinamica, 'electrostatica': electrostatica, 'corriente-y-circuitos': circuitos, 'magnetismo': magnetismo,
         'induccion-electromagnetica': induccion, 'ondas-mecanicas': ondas, 'ondas-electromagneticas': electromagneticas, 'optica-geometrica': optica, 'fisica-moderna': moderna}

CC = (0, -1.75)                                 # centro del arco de la mesa
def sitios():
    """unidad → (x, y, z, giro, rama). Abajo las doce de Mecánica; arriba Fluidos y calor, Electricidad y Ondas y luz."""
    U = unidades('fisica'); de = lambda r: [(u, k) for u, k in U if k == r]; s = {}
    for us, r0, z, da in ((de(0), 2.42, .87, 48.5), (de(1) + de(2) + de(3), 2.82, 1.17, 40.5)):
        for k, (u, r) in enumerate(us): a = 90 + da - 2 * da * k / (len(us) - 1); s[u] = (CC[0] + r0 * math.cos(R(a)), CC[1] + r0 * math.sin(R(a)), z, a - 90, r)
    return s
CAMARAS = {0: ((0, -1.75, 1.75), (0, .7, .9)), 1: ((-.75, -1.0, 1.75), (-1.35, .75, 1.25)), 2: ((.1, -.9, 1.8), (.0, 1.05, 1.25)), 3: ((.85, -1.0, 1.75), (1.35, .75, 1.25))}

def mesa_arco(r0, r1, z, h, da, m, mt):
    n = 24; g = lambda k: R(90 + da - 2 * da * k / n); P = [(CC[0] + r1 * math.cos(g(k)), CC[1] + r1 * math.sin(g(k))) for k in range(n + 1)] + [(CC[0] + r0 * math.cos(g(k)), CC[1] + r0 * math.sin(g(k))) for k in range(n, -1, -1)]
    Q = [(CC[0] + (r1 - .02) * math.cos(g(k)), CC[1] + (r1 - .02) * math.sin(g(k))) for k in range(n + 1)] + [(CC[0] + (r0 + .05) * math.cos(g(k)), CC[1] + (r0 + .05) * math.sin(g(k))) for k in range(n, -1, -1)]
    placa(P, .05, mt, (0, 0, z - .05), bisel=.008, suave=30); placa(Q, h - .05, m, (0, 0, z - h), suave=30)

def recorrido():
    """La pista: baja de la torre, da un lazo y sube menos que al principio. Puntos (x, y, z) cada pocos centímetros."""
    P = []; add = lambda x, y, z: P.append((x, y, z)); y0 = 1.32; n = 26
    for k in range(n): t = k / n; add(-1.95 + 1.65 * t, y0, 1.62 + 1.2 * (.5 + .5 * math.cos(math.pi * t)) ** 1.25)     # bajada
    r = .5; m = 40
    for k in range(m + 1): a = 2 * math.pi * k / m; add(-.3 + r * math.sin(a) + .55 * k / m, y0 + .1 - .28 * k / m, 1.62 + r - r * math.cos(a))
    x1 = .25; y1 = y0 - .18
    for k in range(1, n + 1): t = k / n; add(x1 + 1.75 * t, y1 + .1 * t, 1.62 + .62 * (.5 - .5 * math.cos(math.pi * t)))
    return P
def tiempos(P, g=3.2, v0=.25, roce=.12):
    """Hora en que la bola pasa por cada punto: sale de la energía, con un poco de rozamiento."""
    t = [0]; e = g * P[0][2] + v0 * v0 / 2; d = 0
    for a, b in zip(P, P[1:]):
        l = (Vector(b) - Vector(a)).length; d += l; v = math.sqrt(max(.05, 2 * (e - roce * d - g * (a[2] + b[2]) / 2))); t.append(t[-1] + l / v)
    return t

def pista():
    P = [Vector(p) for p in recorrido()]; n = len(P); m = c_(VI); I, D, F = [], [], []; w = .07
    for i in range(n):
        T = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized(); S = Vector((0, 1, 0)); S = (S - T * S.dot(T)).normalized(); N = S.cross(T) * -1     # N: hacia adentro del lazo
        if N.z < 0 and not (26 <= i <= 66): N = -N
        F.append((T, S, N)); I.append(P[i] - S * w); D.append(P[i] + S * w)
    paso = lambda X: X[:26:2] + X[26:67] + X[68::2] + [X[-1]]
    tubo(paso(I), .024, m, 8); tubo(paso(D), .024, m, 8); C = [p - f[2] * .045 for p, f in zip(P, F)]; tubo(paso(C), .018, c_(OS), 6)
    for i in range(1, n, 3): vara(I[i], C[i], .007, c_(LI), 5); vara(D[i], C[i], .007, c_(LI), 5)
    for i in (2, 9, 17, 72, 80, 90): p = C[i]; vara((p.x, p.y, 1.17 if abs(p.x) < 1.9 else .06), p, .018, A(), 10)
    vara((-1.95, 1.25, .06), (-1.95, 1.32, 2.78), .026, A(), 10)
    for k in range(5): vara((-1.95, 1.25 if k % 2 else 1.42, .5 + .45 * k), (-1.95, 1.42 if k % 2 else 1.25, .95 + .45 * k), .01, A(), 6)
    vara((-1.95, 1.42, .06), (-1.95, 1.36, 2.74), .026, A(), 10)
    r = .085; Q = [p + f[2] * (r - .02) for p, f in zip(P, F)]; t = tiempos(P); q = Q[14]
    with movil('bola', tuple(q), (0, 0, 1)): esf(r, q, c_(AM), 18)
    RUTAS['bola'] = dict(t=[round(x, 3) for x in t], p=[tuple(round(c, 3) for c in x) for x in Q], pausa=1.6)
RUTAS = {}

def pendulos():
    """Cuna de cinco bolas de acero, a la altura de los ojos de un niño."""
    with en((1.62, -1.16, .06), -24, .88):
        caja((1.12, .5, .34), (0, 0, .17), c_(VI), .02); caja((1.16, .54, .04), (0, 0, .36), TB(), .01); z = 1.26; r = .093; l = .62
        for y in (-.2, .2):
            tubo([(-.5, y, .38), (-.5, y, z - .06), (-.44, y, z), (.44, y, z), (.5, y, z - .06), (.5, y, .38)], .02, A(), 9)
        for i in range(5):
            x = (i - 2) * 2 * r; g = R(-34) if i == 0 else 0
            with movil('pendulo-%d' % i, (x, 0, z), (0, 1, 0)) if i in (0, 4) else _ctx():
                c = (x + l * math.sin(g) * 1, 0, z - l * math.cos(g)); c = (x, 0, z - l); esf(r - .001, c, A(), 20)
                for y in (-.2, .2): vara((x, y, z), (x, 0, z - l + r * .9), .004, c_(CR), 4)
def armar():
    RUTAS.clear(); tarima(4.4, 3.4, c_('4a3f96')); M = mat('piso-fis', 'a99fe0', .3)
    for i in range(7):
        for j in range(5): caja((.56, .56, .005), (-1.77 + .59 * i, -1.18 + .59 * j, .061), M if (i + j) % 2 else mat('piso-fis2', 'dcd7f3', .3), 0)
    F = mat('frente-fis', 'cfc8ef', .35); mesa_arco(2.22, 2.62, .87, .8, 52, F, TB()); mesa_arco(2.62, 3.02, 1.17, .34, 43.5, F, TB())
    for k in range(9):       # tiradores de acero en el frente curvo
        a = R(90 + 46 - 11.5 * k); vara((CC[0] + 2.245 * math.cos(a + .055), CC[1] + 2.245 * math.sin(a + .055), .62), (CC[0] + 2.245 * math.cos(a - .055), CC[1] + 2.245 * math.sin(a - .055), .62), .011, A(), 6)
    N = orden('fisica'); C = (VI, CE, AM, VE)
    for u, (x, y, z, g, r) in sitios().items():
        with tema(N[u]), en((x, y, z), g): caja((.31, .24, .018), (0, 0, .009), c_(CR), .006); caja((.31, .01, .02), (0, -.122, .009), c_(C[r]), 0); en_ = en((0, 0, .018), esc=1.04); en_.__enter__(); TEMAS[u](); en_.__exit__()
    pista(); pendulos(); mesa_curso('laboratorio'); dejado('fisica')
    foco((-.6, -.6, 2.95), (-.4, .9, 1.4), 30, 'f1ecff', 1.2); foco((1.5, -1.6, 2.9), (1.3, -.4, .9), 24, 'dcd6ff', .8); foco((-1.6, -.9, 2.9), (-1.4, .4, .9), 12, 'fff0dc', .6)
from .base import _ctx
APARTAR = {'bola': (0, -.45, .1)}
MIRA = lambda x, y: (CC[0] - x, CC[1] - y)      # la mesa es curva: se mira desde el centro del arco
