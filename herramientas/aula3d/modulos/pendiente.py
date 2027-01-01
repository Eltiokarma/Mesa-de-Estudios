"""El sitio provisional: el de un curso que ya tiene lugar en el salón y todavía no tiene lecciones.

Se ve de lejos que está por hacerse: una mampara pintada del color del curso que dice «En preparación», una mesa plegable, cajas por
abrir y una sola cosa grande que dice de qué curso es. Ningún tema, ningún dato ni ningún texto de lección: eso se hace cuando el curso
exista. Apenas un curso tiene su propio archivo en esta carpeta, se usa ese (modulos.de)."""
import types
from .base import *
from .base import _ctx, _estado
import plano as P
CARTON = lambda: mat('carton', 'c99c66', .12); CARTON2 = lambda: mat('carton2', 'b58650', .1); CINTA = lambda: mat('cinta', 'e6cf9c', .5); PAPEL = lambda: mat('papelote', 'f2e9d6', .1); BARRO = lambda: mat('barro', 'b8623d', .2)
FR = (R(90), 0, 0)

# ---------- Lo que tienen todos ----------
def caja_carton(p, w, d, h, g, abierta=False):
    with en(p, g):
        if not abierta: caja((w, d, h), (0, 0, h / 2), CARTON(), .006); caja((.05, d + .003, .003), (0, 0, h), CINTA(), 0); caja((.05, .003, h * .4), (0, -d / 2 - .001, h * .8), CINTA(), 0); return
        for s in (-1, 1): caja((.012, d, h), (s * w / 2, 0, h / 2), CARTON(), 0); caja((w, .012, h), (0, s * d / 2, h / 2), CARTON(), 0); caja((w * .46, d, .01), (s * w * .7, 0, h - .05), CARTON2(), 0, (0, R(s * 28), 0)); caja((w, d * .46, .01), (0, s * d * .7, h - .05), CARTON2(), 0, (R(-s * 32), 0, 0))
        caja((w - .02, d - .02, .01), (0, 0, h * .35), CARTON2(), 0)
        for i in range(3): vara((-w * .2 + i * .09, .02 * i, h * .3), (-w * .28 + i * .13, .06 * i - .04, h + .34 - .07 * i), .028, PAPEL(), 10)
def mampara(curso, w=3.3, h=2.1, y=1.28):
    q = P.PALETA[curso]; F = mat('pintado-' + curso, q['fondo'], .12); L = mat('luz-' + curso, q['luz'], .2); caja((w, .06, h - .3), (0, y, .06 + .3 + (h - .3) / 2), F, .01)
    for s in (-1, 1): caja((.09, .1, h + .06), (s * (w / 2 + .02), y, .06 + h / 2), CLARA(), .012); caja((.5, .05, .05), (s * (w / 2 + .02), y - .02, .09), CLARA(), .006, (0, 0, R(90)))
    for z in (.33, h + .05): caja((w, .08, .07), (0, y, .06 + z), CLARA(), .01)
    texto('En preparación', .34, (-.47, y - .034, 1.84), L, prof=.004, fino=1); caja((1.5, .006, .018), (-.67, y - .034, 1.6), L, 0)      # a la izquierda: a la derecha la taparía la cosa grande
def mesa_plegable(x=-1.15, y=-.85, h=.84):
    caja((1.3, .68, .035), (x, y, h), CLARA(), .008)
    for s in (-1, 1):
        for a in (-1, 1): vara((x + s * .52, y - a * .28, .06), (x + s * .52, y + a * .28, h - .02), .014, ACERO(), 6)
    vara((x - .52, y, h / 2 + .03), (x + .52, y, h / 2 + .03), .01, ACERO(), 6)
    with en((x + .22, y - .02, h + .02), 14): caja((.42, .3, .004), (0, 0, .002), PAPEL(), 0); vara((-.06, -.1, .012), (.1, -.05, .012), .006, NARANJA(), 6)      # un plano sin dibujar y su lápiz
    cil(.055, .012, (x - .34, y + .12, h + .024), CINTA(), v=18); cil(.03, .013, (x - .34, y + .12, h + .025), CARTON2(), v=14)
def escalera(x, y, g):
    with en((x, y, .06), g):
        for s in (-1, 1): vara((s * .2, -.22, 0), (s * .14, 0, 1.28), .018, CLARA(), 6); vara((s * .2, .24, 0), (s * .14, .02, 1.28), .014, CLARA(), 6)
        for i in range(4): t = (i + 1) / 5; caja((.38 - .1 * t, .09, .022), (0, -.22 * (1 - t), 1.28 * t), CLARA(), .004)
        caja((.34, .16, .03), (0, .0, 1.3), CLARA(), .006)

# ---------- La cosa grande de cada curso. Dibujos propios ----------
def hoja_gigante():
    """Una planta de hojas anchas en su maceta."""
    torno([(0, 0), (.22, 0), (.3, .4), (.33, .41), (.33, .46), (.28, .46), (.26, .42), (0, .4)], BARRO(), v=22); V, V2 = mat('hoja1', '3f8f4c', .35), mat('hoja2', '5aa84f', .35); N = mat('nervio', 'b9dd94', .3)
    for k, (g, inc, l, a) in enumerate(((0, 18, 1.25, .36), (72, 40, .95, .3), (140, 46, .9, .28), (215, 44, .95, .29), (290, 38, 1.0, .31))):
        with en((0, 0, .42), g):
            f = lambda t: (0, -math.sin(R(inc)) * l * t * (.5 + .5 * t), math.cos(R(inc)) * l * t - .12 * l * t ** 3); tubo([f(t / 6) for t in range(7)], .012, N, 5); bm = bmesh.new(); F = []
            for i in range(9):
                t = .34 + .66 * i / 8; c = f(t); w = a * math.sin(math.pi * min(1, (t - .34) / .66 * .93 + .07)) ** .75; F.append([bm.verts.new((s * w, c[1] + abs(s) * -.05, c[2] + abs(s) * .05)) for s in (-1, -.5, 0, .5, 1)])
            for p, q in zip(F, F[1:]):
                for j in range(4): bm.faces.new((p[j], p[j + 1], q[j + 1], q[j]))
            bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=.008); cierra(bm, V if k % 2 == 0 else V2, 70)
            for s in (-1, 1):
                for t in (.5, .66, .8): c, d = f(t), f(min(1, t + .13)); w = a * math.sin(math.pi * min(1, (t - .34) / .66 * .93 + .07)) ** .75; vara((0, c[1] - .012, c[2]), (s * w * .8, d[1] - .05, d[2] + .035), .005, N, 4)
def pluma():
    """Una pluma de ave parada en su tintero."""
    torno([(0, 0), (.24, 0), (.27, .05), (.27, .2), (.2, .3), (.1, .34), (.1, .42), (.13, .43), (.13, .46), (.07, .46), (.07, .34), (0, .3)], mat('tintero', '2b3f63', .8), v=28); torno([(0, .33), (.075, .33), (0, .331)], mat('tinta', '18202c', .7), v=16)
    f = lambda t: (.05 + .5 * t + .1 * math.sin(math.pi * t), 0, .3 + 1.25 * t); tubo([f(i / 10) for i in range(11)], .014, HUESO(), 6); B, B2 = mat('barba', 'fbf3e4', .15), mat('barba2', 'e2616f', .15)
    for s in (-1, 1):
        pts = [f(.2 + .8 * i / 10) for i in range(11)]; an = [(.05 + .15 * math.sin(math.pi * (i / 10) ** .7)) * (.8 if s > 0 else 1) for i in range(11)]; an[-1] = 0; bor = []
        for i, (p, a) in enumerate(zip(pts, an)): bor += [(p[0] + s * a, p[2] + .1 * (1 - i / 12))]
        placa([(p[0], p[2]) for p in pts] + bor[::-1], .012, B if s < 0 else B2, (0, .006, 0), FR)
def duda():
    """La pregunta, tallada y puesta sobre una columna: de ahí parte la filosofía."""
    M = mat('marmol', 'efe7d8', .3); caja((.56, .56, .09), (0, 0, .045), M, .012); caja((.46, .46, .07), (0, 0, .125), M, .012)
    pf = []; n = 48
    for i in range(n): r = .165 if i % 4 < 2 else .148; pf.append((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)))
    placa(pf, .46, M, (0, 0, .16)); torno([(0, .62), (.17, .62), (.23, .67), (.23, .69), (0, .69)], M, v=24); caja((.5, .5, .06), (0, 0, .72), M, .01); texto('?', 1.05, (0, 0, 1.17), mat('duda', '8f86f0', .35), prof=.07, bisel=.012, fino=3)
def perfil():
    """Una cabeza de perfil con un ovillo adentro: la mente."""
    c = [(-.1, 0), (.17, 0), (.18, .1), (.3, .12), (.35, .17), (.34, .23), (.37, .26), (.36, .31), (.38, .34), (.42, .38), (.36, .47), (.37, .55), (.35, .68), (.28, .8), (.16, .88), (.02, .91), (-.13, .88), (-.26, .79), (-.33, .66), (-.34, .5), (-.28, .37), (-.2, .28), (-.16, .16)]
    def suave(P_, v=3):
        for _ in range(v): n = len(P_); P_ = [q for i in range(n) for q in ((P_[i][0] * .75 + P_[(i + 1) % n][0] * .25, P_[i][1] * .75 + P_[(i + 1) % n][1] * .25), (P_[i][0] * .25 + P_[(i + 1) % n][0] * .75, P_[i][1] * .25 + P_[(i + 1) % n][1] * .75))]
        return P_
    caja((.8, .34, .1), (0, 0, .05), ROBLE(), .012); placa(suave(c, 2), .12, mat('perfil', 'f2dfe9', .25), (-.02, .06, .1), FR, .012)
    O = mat('ovillo', 'da70bd', .35); tubo([(.0 + (.03 + .2 * i / 52) * math.cos(.62 * i), -.085 - .012 * (i % 2), .72 + (.03 + .2 * i / 52) * .82 * math.sin(.62 * i)) for i in range(53)], .017, O, 5); tubo([(.2, -.085, .76), (.3, -.1, .9), (.42, -.12, .86), (.5, -.12, .62)], .017, O, 5); esf(.03, (.5, -.12, .6), O, 10)
def cantaro():
    """Un cántaro de arcilla pintado con una greca propia."""
    pf = [(0, 0), (.16, 0), (.2, .04), (.34, .26), (.38, .46), (.33, .66), (.2, .8), (.12, .88), (.11, 1.0), (.17, 1.08), (.17, 1.1), (.14, 1.1), (.08, 1.0), (0, .9)]; torno(pf, BARRO(), v=34); n = 24
    r = lambda z: next(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) for a, b in zip(pf, pf[1:]) if a[1] <= z <= b[1] and b[1] > a[1])
    def banda(z0, z1, m, a0=0, a1=360, v=36, g=.006): torno([(r(z0) + .001, z0), (r(z0) + g, z0), (r((z0 + z1) / 2) + g, (z0 + z1) / 2), (r(z1) + g, z1), (r(z1) + .001, z1)], m, rot=(0, 0, R(a0)), v=v, arco=a1 - a0)
    CR_, NE_ = mat('engobe', 'f3e3c3', .2), mat('engobe2', '3d2a22', .2); banda(.3, .6, CR_); banda(.27, .3, NE_); banda(.6, .63, NE_)
    for i in range(8): a = 45 * i; banda(.34, .4, NE_, a, a + 30, 4, .01); banda(.4, .46, NE_, a + 12, a + 30, 3, .01); banda(.46, .52, NE_, a + 22, a + 45, 3, .01); banda(.52, .56, NE_, a + 32, a + 45, 2, .01)
    for s in (-1, 1): tubo([(s * .33, 0, .62), (s * .44, 0, .7), (s * .36, 0, .84), (s * .18, 0, .84)], .026, BARRO(), 7)
# Los continentes, a mano alzada y en grados (longitud, latitud): bastan para reconocerlos en un globo.
TIERRAS = [[(-81, -5), (-80, 1), (-77, 8), (-72, 12), (-62, 10), (-51, 4), (-50, 0), (-35, -6), (-39, -16), (-48, -26), (-57, -36), (-65, -42), (-68, -53), (-74, -52), (-73, -38), (-70, -20), (-76, -14)],
  [(-168, 66), (-156, 71), (-125, 70), (-95, 72), (-80, 68), (-64, 60), (-56, 52), (-66, 44), (-75, 36), (-81, 26), (-90, 30), (-97, 26), (-96, 18), (-87, 21), (-84, 11), (-78, 8), (-83, 8), (-95, 15), (-106, 21), (-114, 30), (-124, 40), (-125, 49), (-135, 58), (-152, 59), (-165, 55)], [(-54, 82), (-22, 82), (-20, 72), (-42, 60), (-52, 66), (-58, 76)],
  [(-17, 15), (-16, 25), (-6, 35), (10, 37), (20, 32), (33, 31), (43, 12), (51, 11), (41, -3), (40, -15), (33, -28), (20, -35), (14, -24), (12, -8), (9, 4), (-7, 5)], [(44, -14), (50, -16), (47, -25), (43, -23)],
  [(-9, 37), (-9, 43), (-1, 46), (-4, 48), (8, 54), (10, 58), (5, 60), (15, 69), (28, 71), (45, 67), (70, 73), (105, 77), (140, 73), (180, 69), (163, 60), (156, 51), (140, 54), (135, 44), (127, 35), (121, 38), (122, 30), (110, 21), (105, 10), (100, 14), (98, 8), (94, 18), (88, 22), (80, 14), (77, 8), (72, 20), (66, 25), (57, 26), (59, 22), (45, 13), (35, 28), (36, 36), (27, 37), (23, 38), (15, 40), (8, 44), (0, 39)],
  [(114, -22), (122, -18), (131, -12), (137, -12), (142, -11), (153, -26), (150, -37), (140, -38), (131, -32), (115, -34)], [(95, 5), (105, -6), (115, -8), (109, 1)], [(109, 1), (117, 6), (117, -3), (110, -3)], [(131, -1), (150, -10), (141, -8)], [(-6, 50), (-3, 58), (2, 52)], [(130, 31), (141, 45), (141, 36)], [(168, -46), (175, -36), (178, -38)]]
def globo_terraqueo():
    r = .42; L = LATON(); MAR, TIE = mat('mar', '3f8fc4', .55), mat('tierra', '7fbf63', .2); cil(.26, .05, (0, 0, .025), NOGAL(), v=26, bisel=.01); vara((0, 0, .04), (0, 0, .3), .03, NOGAL(), 10)
    def dentro(a, b, P_):
        d = False
        for (x0, y0), (x1, y1) in zip(P_, P_[1:] + P_[:1]):
            if (y0 > b) != (y1 > b) and a < (x1 - x0) * (b - y0) / (y1 - y0) + x0: d = not d
        return d
    with en((0, 0, .78), rot=Matrix.Rotation(R(23), 3, 'Y')):
        esf(r, (0, 0, 0), MAR, 40); bm = bmesh.new(); n = 60; m = 30; VV = {}
        # El meridiano de América mira al pasillo.
        pt = lambda lo, la, k: (k * math.cos(R(la)) * math.sin(R(lo + 62)), -k * math.cos(R(la)) * math.cos(R(lo + 62)), k * math.sin(R(la))); v = lambda i, j: VV.setdefault((i % n, j), None) or VV.__setitem__((i % n, j), bm.verts.new(pt(-180 + 360 * (i % n) / n, -90 + 180 * j / m, r * 1.008))) or VV[(i % n, j)]
        for i in range(n):
            for j in range(1, m - 1):
                lo, la = -180 + 360 * (i + .5) / n, -90 + 180 * (j + .5) / m
                if la < -72 or any(dentro(lo, la, T_) for T_ in TIERRAS): bm.faces.new((v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)))
        cierra(bm, TIE, 80, abierto=True); aro(r + .05, .012, (0, 0, 0), L, FR, 40, 6); vara((0, 0, -r - .06), (0, 0, r + .06), .012, L, 8)
def puesto():
    """Un puesto de feria: su toldo a rayas, sus jabas y su balanza."""
    for x in (-.55, .55):
        for y in (-.3, .3): vara((x, y, 0), (x, y, 1.3 + (.12 if y > 0 else 0)), .02, ROBLE(), 8)
    caja((1.2, .7, .05), (0, 0, .58), ROBLE(), .01); caja((1.16, .03, .3), (0, -.33, .42), ROBLE(), .006); A, B = mat('toldo', 'd9b530', .15), mat('toldo2', 'fbf3e0', .15)
    for i in range(7):
        x = -.6 + 1.2 * (i + .5) / 7; m = A if i % 2 == 0 else B; caja((1.2 / 7, .98, .018), (x, -.06, 1.38), m, 0, (R(9), 0, 0)); placa([(-.085, .02), (.085, .02), (.085, -.07), (.045, -.1), (-.045, -.1), (-.085, -.07)], .012, m, (x, -.53, 1.28), FR)
    for x, c in ((-.33, 'e8862f'), (.05, 'c9493c')):
        for s in (-1, 1): caja((.34, .015, .1), (x, s * .15, .66), CLARA(), 0); caja((.015, .3, .1), (x + s * .17, 0, .66), CLARA(), 0)
        for k in range(8): esf(.05, (x - .11 + .073 * (k % 4), -.08 + .12 * (k // 4), .69 + .02 * (k % 2)), color(c, .4), 10)
    with en((.4, 0, .6)): caja((.16, .14, .1), (0, 0, .05), ACERO(), .012); cil(.075, .012, (0, 0, .14), ACERO(), v=20); vara((0, 0, .1), (0, 0, .14), .012, ACERO(), 6); cil(.045, .008, (0, -.072, .055), BLANCO(), FR, v=18); vara((0, -.078, .055), (.02, -.078, .08), .003, NEGRO(), 4)
def anfora():
    """Un ánfora de votar con una cédula a medio entrar. Sin nombres ni símbolos de nadie."""
    A = mat('anfora', 'f4eee0', .2); Z = mat('franja', '4f9be8', .2); caja((.8, .56, .78), (0, 0, .39), A, .012); caja((.84, .6, .05), (0, 0, .8), A, .01); caja((.812, .572, .16), (0, 0, .46), Z, 0); caja((.34, .05, .012), (0, 0, .826), NEGRO(), 0); cil(.05, .03, (.3, -.29, .68), LATON(), FR, v=16)
    with en((0, 0, .9), rot=Euler((R(-5), R(6), 0)).to_matrix()):
        caja((.3, .01, .36), (0, 0, .1), PAPEL(), 0); caja((.11, .004, .11), (0, -.006, .15), NEGRO(), 0); caja((.095, .005, .095), (0, -.007, .15), PAPEL(), 0)
        for g, c in ((45, 1), (-45, 1)): caja((.018, .004, .1), (0, -.011, .15), color('d5493f'), 0, (0, R(g), 0))
def letras():
    """Tres letras y una coma, de madera pintada: sueltas todavía."""
    for s, t, x, g, c, y in (('L', 1.15, -.4, 8, '37b7bd', .12), ('e', 1.15, .16, -6, 'd95d4f', -.04), (',', 1.3, .56, 10, 'eeb544', .06)): texto(s, t, (x, y, .0 if s != ',' else .24), color(c, .3), (R(90), 0, R(g)), .07, bisel=.01, alto='BOTTOM_BASELINE', fino=3)

COSA = {'biologia': hoja_gigante, 'literatura': pluma, 'filosofia': duda, 'psicologia': perfil, 'historia': cantaro, 'geografia': globo_terraqueo, 'economia': puesto, 'educacion-civica': anfora, 'lenguaje': letras}
PISO = {'madera': lambda m: madera('tarima-' + m, m, '%02x%02x%02x' % tuple(int(int(m[i:i + 2], 16) * .74) for i in (0, 2, 4)))}
def armar(curso):
    """Dos disposiciones, una espejo de la otra, para que dos vecinos no se vean calcados."""
    i = sorted(COSA).index(curso); s = 1 if i % 2 else -1; rnd = random.Random(i + 3)
    tarima(4.4, 3.4, PISO['madera'](P.PALETA[curso]['madera'])); mampara(curso); mesa_plegable()
    caja((1.0, .8, .26), (.72, .2, .19), CLARA(), .012); [caja((1.01, .012, .05), (.72, -.205, .1 + .09 * k), CLARA(), 0) for k in range(3)]
    with en((.72, .18, .32)): COSA[curso]()
    caja_carton((-1.5, .55, .06), .56, .46, .42, rnd.uniform(-9, 9)); caja_carton((-1.46, .5, .48), .44, .36, .3, rnd.uniform(-16, 16)); caja_carton((-.78, .62, .06), .42, .4, .34, rnd.uniform(-12, 12), True)
    (escalera(1.78, .5, 24) if s > 0 else caja_carton((1.78, .55, .06), .5, .44, .5, -8)); caja_carton((1.74, -.4, .06), .4, .34, .28, rnd.uniform(8, 20), s > 0)
def para(curso): return types.SimpleNamespace(armar=lambda: armar(curso), PENDIENTE=True, TOPE=6000, DETALLE=1, CAMARAS={})
