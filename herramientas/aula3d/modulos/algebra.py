"""Álgebra: la balanza y las cajas cerradas. Aquí no se cuenta: se averigua cuánto hay en la caja x.
De lejos la delata la balanza enorme en equilibrio: x + 2 = 5, con las mismas naranjas del puesto de Aritmética.
El piso es el cuadrado de a + b, y cada unidad es un casillero."""
from .base import *
AZ, OS, CE, AM, RO = '2f6fbf', '1f4f86', '8cc0f2', 'f2a63a', 'e0604c'      # azul, noche, celeste, ámbar, rojo
az = lambda: color(AZ, .45); ce = lambda: color(CE, .4); am = lambda: color(AM, .45); ro = lambda: color(RO, .45); os_ = lambda: color(OS, .4)

def baldosa(p, w, h, m, g=.03): caja((w, g, h), p, m, .005)
def curva(f, a, b, n, m, r=.011, k=1.): return tubo([(x, 0, f(x)) for x in [a + (b - a) * i / n for i in range(n + 1)]], r, m)
def ejes(w=.3, h=.26, x0=None, z0=.0, r=.006):
    x0 = -w / 2 if x0 is None else x0; vara((-w / 2, .01, z0), (w / 2, .01, z0), r, BLANCO(), 6); vara((x0, .01, 0), (x0, .01, h), r, BLANCO(), 6)

def logica():
    for x, z, m in ((-.055, .1, az()), (.055, .1, am()), (0, .19, ro())): cil(.078, .018, (x, -.03 + z * .18, z), m, (R(90), 0, 0), v=20)
def reales():
    vara((-.15, 0, .12), (.15, 0, .12), .009, BLANCO())
    for k in range(7): caja((.007, .02, .05), (-.129 + .043 * k, 0, .12), BLANCO(), 0)
    vara((-.086, -.008, .12), (.086, -.008, .12), .018, am()); esf(.028, (-.086, -.01, .12), am(), 10); aro(.022, .009, (.09, -.01, .12), am(), (R(90), 0, 0), 14)
def exponentes(): texto('x', .27, (-.04, 0, .12), az(), prof=.025, bisel=.004); texto('n', .13, (.085, 0, .215), am(), prof=.022, bisel=.003)
def notables():
    a, b, g = .15, .075, .005; x0, z0 = -.115, .012
    for x, z, w, h, m in ((0, 0, a, a, az()), (a + g, 0, b, a, ce()), (0, a + g, a, b, ce()), (a + g, a + g, b, b, am())): baldosa((x0 + x + w / 2, 0, z0 + z + h / 2), w, h, m)
def polinomios():
    baldosa((-.085, 0, .085), .13, .13, az())
    for k in range(3): baldosa((.0 + .037 * k, 0, .085), .03, .13, ce())
    for k in range(2): baldosa((.125, 0, .04 + .05 * k), .042, .042, am())
def division():
    for x, w, m in ((-.095, .09, az()), (.085, .11, am())): caja((w, .05, .07), (x, 0, .17 if x > 0 else .17), m, .008)
    caja((.012, .03, .2), (-.02, 0, .13), BLANCO(), 0); caja((.17, .03, .012), (.065, 0, .115), BLANCO(), 0)
    for k in range(3): caja((.032, .05, .05), (.035 + .042 * k, 0, .07), ce(), .006)
    caja((.09, .05, .035), (-.095, 0, .09), ce(), .006)
def factorizacion():
    u, x, g = .042, .12, .005; x0, z0 = -.07, .01
    for i, w in enumerate((x, u, u)):
        X = x0 + sum((x, u, u)[:i]) + g * i + w / 2; baldosa((X, 0, .235), w, .02, ro())
        for j, h in enumerate((x, u)): Z = z0 + sum((x, u)[:j]) + g * j + h / 2; baldosa((X, 0, Z), w, h, az() if w == h == x else am() if w == h else ce())
    for j, h in enumerate((x, u)): baldosa((-.095, 0, z0 + sum((x, u)[:j]) + g * j + h / 2), .02, h, ro())
def polinomiales():
    f = lambda x: .12 + 95 * (x + .1) * x * (x - .1); ejes(z0=.12, x0=0); curva(f, -.128, .128, 16, am(), .01)
    for x in (-.1, 0, .1): esf(.021, (x, -.006, .12), ro(), 10)
def newton():
    for f in range(4):
        for k in range(f + 1): esf(.031, ((k - f / 2) * .068, 0, .225 - f * .06), (az(), ce(), am())[0 if k in (0, f) else 1 if f == 2 else 2], 10)
def lineales():
    caja((.12, .12, .12), (-.085, 0, .07), az(), .014); texto('x', .11, (-.085, -.062, .075), BLANCO(), prof=.004)
    for z in (.055, .09): caja((.045, .02, .012), (.01, 0, z), BLANCO(), 0)
    for x, z in ((.065, .042), (.125, .042), (.095, .094)): naranja((x, 0, z), .031, True, 10)
def inecuaciones(): texto('<', .34, (0, 0, .13), am(), prof=.03, bisel=.005)
def absoluto():
    for x in (-.1, .1): caja((.022, .04, .24), (x, 0, .13), ro(), .006)
    texto('x', .22, (0, 0, .125), az(), prof=.022, bisel=.004)
def sistemas():
    ejes(); vara((-.13, 0, .03), (.12, 0, .23), .01, az()); vara((-.13, -.012, .22), (.12, -.012, .06), .01, ro()); esf(.024, (.003, -.008, .136), am(), 12)
def matrices():
    for i in range(3):
        for j in range(3): caja((.052, .05, .052), (-.062 + .062 * i, 0, .055 + .062 * j), am() if i == 2 - j else ce(), .008)
    for s in (-1, 1): caja((.014, .04, .21), (s * .12, 0, .117), BLANCO(), 0); [caja((.035, .04, .014), (s * .109, 0, z), BLANCO(), 0) for z in (.02, .215)]
def programacion():
    ejes(); P = [(-.142, .004), (.02, .004), (.095, .07), (.05, .16), (-.142, .2)]; placa(P, .016, ce(), (0, .014, 0), (R(90), 0, 0)); esf(.024, (.05, -.004, .16), ro(), 10)
def complejos():
    ejes(x0=-.06, z0=.05); flecha((-.06, 0, .05), (.085, 0, .195), .009, am()); texto('i', .15, (-.115, 0, .19), az(), prof=.018, bisel=.003); aro(.07, .006, (-.06, 0, .05), ro(), (R(90), 0, 0), 8, 6, 45)
def funciones():
    caja((.15, .13, .11), (0, 0, .105), az(), .014); torno([(.03, .16), (.075, .235), (.068, .235), (.025, .17)], LATON(), v=14); texto('f', .1, (0, -.068, .108), BLANCO(), prof=.004); esf(.026, (0, 0, .25), am(), 10)
    vara((.07, 0, .08), (.125, 0, .08), .022, LATON()); esf(.028, (.135, 0, .03), ro(), 10)
def inversa():
    ejes(); vara((-.14, .004, .004), (.1, .004, .244), .005, HUESO(), 6); f = lambda t: .004 + 3.6 * t * t
    tubo([(-.14 + t, 0, f(t)) for t in [k * .032 for k in range(9)]], .01, am()); tubo([(-.14 + f(t) - .004, 0, .004 + t) for t in [k * .032 for k in range(8)]], .01, ro())
def exponencial():
    for k in range(5): h = .0135 * 2 ** k; caja((.045, .06, h), (-.112 + .056 * k, 0, .004 + h / 2), (ce(), ce(), az(), az(), am())[k], .004)
def series():
    x, l = -.155, .16
    for k in range(5): caja((l * .94, .05, l * .94), (x + l / 2, 0, .004 + l / 2), (az(), ce(), am(), ro(), az())[k], .006); x += l; l /= 2

TEMAS = {'logica-y-conjuntos': logica, 'numeros-reales': reales, 'exponentes-y-productos-notables': exponentes, 'productos-notables': notables, 'polinomios': polinomios, 'division-de-polinomios': division, 'factorizacion': factorizacion,
         'ecuaciones-polinomiales': polinomiales, 'binomio-de-newton': newton, 'ecuaciones-lineales-y-cuadraticas': lineales, 'inecuaciones': inecuaciones, 'valor-absoluto-y-radicales': absoluto, 'sistemas-de-ecuaciones': sistemas,
         'matrices-y-determinantes': matrices, 'programacion-lineal': programacion, 'numeros-complejos': complejos, 'funciones': funciones, 'tipos-de-funciones-e-inversa': inversa, 'exponenciales-y-logaritmos': exponencial, 'sucesiones-y-series': series}
CAMARAS = {0: ((-1.5, -1.3, 1.45), (-1.75, .5, .98)), 1: ((-.95, -1.35, 1.5), (-.85, .5, .98)), 2: ((.7, -1.35, 1.5), (.65, .5, .98)), 3: ((1.7, -1.1, 1.45), (1.6, .5, .98))}
# columnas por rama: (rama, columna, fila); fila 0 arriba
def reparto():
    U = unidades('algebra'); s = {}
    for r, celdas in {0: [(0, 0), (0, 1)], 1: [(1, 0), (2, 0), (3, 0), (4, 0), (1, 1), (2, 1), (3, 1)], 2: [(5, 0), (6, 0), (7, 0), (4, 1), (5, 1), (6, 1), (7, 1)], 3: [(8, 0), (9, 0), (8, 1), (9, 1)]}.items():
        for (u, _), c in zip([x for x in U if x[1] == r], celdas): s[u] = (*c, r)
    return s

def balanza(x0, y, z0, brazo=1.42):
    L = LATON(); zb = z0 + 1.42; m = 1.0
    torno([(0, 0), (.3, 0), (.3, .03), (.2, .07), (.09, .11), (.05, .2), (0, .2)], L, (x0, y, z0), v=28); torno([(.05, .2), (.036, .5), (.05, .56), (.036, .62), (.032, 1.3), (.06, 1.36), (.045, 1.44), (0, 1.5)], L, (x0, y, z0), v=16)
    with movil('brazo', (x0, y, zb), (0, 1, 0)):
        tubo([(x0 + brazo * t, y - .05, zb + .06 * (1 - t * t)) for t in [k / 6 - 1 for k in range(13)]], .03, L, 8); esf(.06, (x0, y - .06, zb + .05), L, 14); vara((x0, y - .075, zb + .02), (x0, y - .075, zb - .32), .011, ro(), 6, .003)
    tubo([(x0 + .33 * math.sin(R(t)), y - .06, zb + .02 - .33 * math.cos(R(t))) for t in range(-28, 29, 8)], .009, L, 6)
    zp = z0 + .3
    for s in (-1, 1):
        x = x0 + s * brazo
        with movil('plato-izq' if s < 0 else 'plato-der', (x, y - .05, zb), (0, 0, 1)):
            esf(.04, (x, y - .05, zb), L, 10)
            for k in range(3): a = R(90 + 120 * k); vara((x, y - .05, zb - .02), (x + .38 * math.cos(a), y - .05 + .38 * math.sin(a), zp + .05), .007, L, 5)
            torno([(0, zp - .05), (.2, zp - .04), (.35, zp), (.4, zp + .06), (.385, zp + .06), (.33, zp + .015), (.19, zp - .02), (0, zp - .028)], L, (x, y - .05, 0), v=28)
            if s < 0:
                with en((x - .06, y - .05, zp + .19), -10):
                    caja((.42, .42, .42), (0, 0, 0), az(), .035, seg=2); caja((.43, .43, .05), (0, 0, .13), os_(), .01); texto('x', .34, (0, -.213, -.02), BLANCO(), prof=.006)
                    with en((0, 0, 0), 90): texto('x', .34, (0, -.213, -.02), BLANCO(), prof=.006)
                for a, b in ((.24, -.1), (.24, .08)): naranja((x + a, y - .05 + b, zp + .07), .08, True, 12)
            else:
                for a, b, c in ((-.13, -.08, .05), (.05, -.13, .05), (.15, .05, .05), (-.05, .1, .05), (.01, -.02, .175)): naranja((x + a, y - .05 + b, zp + c), .08, True, 12)

def armar():
    # piso: (a + b)² = a² + 2ab + b²
    tarima(4.4, 3.4, color('17406f', .2)); a, b, g, z = 2.0, 1.06, .04, .061; X, Y = -2.06, -1.55   # cuadrado de verdad: lado a + b
    F = {'a2': '2f6db8', 'ab': '79b0e6', 'b2': 'f0b45a'}
    for x, y, w, h, k in ((X, Y + b + g, a, a, 'a2'), (X, Y, a, b, 'ab'), (X + a + g, Y + b + g, b, a, 'ab'), (X + a + g, Y, b, b, 'b2')): caja((w, h, .008), (x + w / 2, y + h / 2, z), mat('piso-' + k, F[k], .3), 0)
    P, O = color('f4efe2', .1), color('123256', .2)
    for t, x, y, m in (('a²', -.36, -.08, P), ('ab', -.36, -1.24, O), ('ab', .62, -.08, O), ('b²', .52, -1.18, O)): texto(t, .3, (x, y, z + .004), m, (0, 0, 0), .002)
    # mueble de casilleros: abajo, cajas cerradas con letra; arriba, los veinte temas
    W, n = 3.9, 10; c = W / n; y0, d = .72, .42; f = y0 - d / 2; zc, hc = .62, .385; tope = zc + 2 * hc + .03
    caja((W + .06, d + .02, .5), (0, y0, .33), ROBLE(), .012); caja((W + .06, .025, tope - zc + .02), (0, y0 + d / 2, (tope + zc) / 2), color('17406f', .15), 0); caja((W + .16, d + .12, .06), (0, y0 - .01, tope + .03), ROBLE(), .014)
    for k in range(n + 1): caja((.024, d, tope - zc), (-W / 2 + c * k, y0, (tope + zc) / 2), ROBLE(), 0)
    for k in range(2): caja((W, d, .024), (0, y0, zc + hc * k), ROBLE(), 0)
    for k, s in enumerate(('x', 'y', 'z', 'n', 'k')):
        x = -W / 2 + W / 5 * (k + .5); caja((W / 5 - .05, .03, .4), (x, f - .012, .34), color((AZ, OS)[k % 2], .4), .01); texto(s, .26, (x, f - .03, .35), color('dcebfb', .3), prof=.006); esf(.022, (x + .28, f - .045, .34), LATON(), 10)
    T = [mat('nicho%d' % i, h, .05, emi=.55) for i, h in enumerate(('f3e3c2', 'dcebfa', 'f7ead0', 'cfe6e6'))]; N = orden('algebra')
    for u, (col, fil, r) in reparto().items():
        x = -W / 2 + c * (col + .5); z = zc + hc * (1 - fil) + .012; caja((c - .026, .012, hc - .03), (x, y0 + d / 2 - .02, z + hc / 2 - .01), T[r], 0)
        with tema(N[u]), en((x, f + .13, z), esc=1.12): TEMAS[u]()
    balanza(.18, .7, tope + .06, 1.36); mesa_curso('meson'); dejado('algebra')
    # cajas sueltas para sentarse y la parábola con su bolita
    for x, y, g, u, s, m in ((1.42, -.35, 14, .4, 'x', AZ), (1.78, -.02, -18, .34, 'y', OS)):
        with en((x, y, .064 + u / 2), g): caja((u, u, u), (0, 0, 0), color(m, .45), .04, seg=2); texto(s, u * .8, (0, -u / 2 - .002, .01), BLANCO(), prof=.005); texto(s, u * .8, (u / 2 + .002, 0, .01), BLANCO(), (R(90), 0, R(90)), .005)
    with en((1.72, -1.22, .064), -30, .82):
        caja((.95, .035, 1.15), (0, .03, .86), ROBLE(), .012); caja((.86, .012, 1.06), (0, .006, .86), color('143a66', .15), 0)
        for k in range(9): caja((.004, .004, 1.04), (-.4 + .1 * k, -.001, .86), color('3d6da3', .1), 0)
        for k in range(11): caja((.84, .004, .004), (0, -.001, .36 + .1 * k), color('3d6da3', .1), 0)
        for k in (-1, 1): vara((k * .38, .03, .3), (k * .38, -.2, 0), .02, ROBLE()); vara((k * .38, .03, .3), (k * .38, .26, 0), .02, ROBLE())
        vara((-.42, -.012, .46), (.42, -.012, .46), .008, BLANCO(), 6); vara((0, -.012, .36), (0, -.012, 1.36), .008, BLANCO(), 6); tubo([(x, -.03, .46 + 6.4 * x * x) for x in [-.36 + .06 * k for k in range(13)]], .02, am(), 8); esf(.05, (.24, -.05, .46 + 6.4 * .0576), ro(), 14)
    foco((-.6, -.9, 2.95), (-.3, .6, 1.3), 30, 'ffe6c4', .8); foco((1.5, -1.2, 2.9), (.9, .6, 1.2), 26, 'd9e8ff', .8)
APARTAR = {}
SUBE = .2
