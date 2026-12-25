"""Razonamiento verbal: el rincón de lectura. Libros gigantes que hacen de escalera y un libro abierto del que salen las letras.
De lejos lo delatan el libro abierto de pie, los lomos de colores y el sillón con su lámpara. Los temas están sobre los libros."""
from .base import *
TE, OS, CR, RO, AM, VI, HU, NA = '2a9aa0', '12595c', 'f7efe0', 'd95d4f', 'eeb544', '7a5ba6', 'e9dcc3', 'e58a3c'
c_ = lambda h: color(h, .35); L = lambda: LATON(); FR = (R(90), 0, 0); PAG = lambda: mat('pagina', 'fbf4e4', .08); TI = lambda: mat('tinta', '3a3f45', .1)

def globo(p, w, h, m, lado=1, g=.03):
    """Globo de diálogo propio: caja redonda con su pico."""
    P = redondo(w, h, h * .3); placa(P, g, m, p, FR, .004); placa([(-.0, -h / 2 + .01), (lado * .045, -h / 2 + .01), (lado * .055, -h / 2 - .045)], g, m, p, FR, .0)
def renglones(x, y, z, w, n, dz=.022, m=None, g=.008):
    for k in range(n): l = w * (1, .86, .95, .6)[k % 4]; caja((l, .004, g), (x - w / 2 + l / 2, y, z - dz * k), m or TI(), 0)
def hoja(p, w, h, rot=(R(-12), 0, 0), n=5):
    with en(p, rot=Euler(rot).to_matrix()): caja((w, .01, h), (0, 0, h / 2), PAG(), 0); renglones(0, -.007, h * .82, w * .74, n, h * .15)
def libro(p, w, d, h, m, g=0, pie=False):
    """Libro cerrado y acostado: tapas, lomo al frente y hojas a los lados."""
    with en(p, g):
        t = min(.018, h * .16); caja((w, d, t), (0, 0, t / 2), m, .005); caja((w, d, t), (0, 0, h - t / 2), m, .005); caja((w - .03, d - .03, h - 2 * t), (0, .005, h / 2), PAG(), 0); caja((w, .02, h), (0, -d / 2 + .008, h / 2), m, .007)

def definiciones(): libro((0, .02, 0), .2, .15, .07, c_(RO), 6); globo((0, 0, .18), .2, .12, c_(CR), -1); texto('A–Z', .075, (0, -.032, .178), c_(OS), prof=.002)
def analogias():     # llave es a candado
    aro(.034, .01, (-.105, 0, .19), L(), FR, 18, 6); vara((-.105, 0, .16), (-.105, 0, .05), .009, L(), 8); [caja((.03, .012, .012), (-.088, 0, z), L(), 0) for z in (.06, .085)]
    for x in (-.02, .012): [cil(.009, .01, (x, 0, z), c_(OS), FR, v=10) for z in (.1, .14)]
    caja((.1, .04, .085), (.095, 0, .06), c_(TE), .01); aro(.032, .009, (.095, 0, .105), ACERO(), FR, 14, 6, 180); cil(.012, .006, (.095, -.022, .065), NEGRO(), FR, v=10)
def contextual():    # la lupa agranda una palabra
    hoja((-.02, .03, 0), .2, .24, n=5); aro(.062, .01, (.045, -.05, .13), L(), FR, 26, 6); cil(.057, .006, (.045, -.05, .13), mat('lente', 'e2f3f3', .8), FR, v=22); texto('a', .085, (.045, -.055, .132), c_(RO), prof=.002); vara((.09, -.05, .085), (.135, -.05, .035), .012, c_(OS), 8)
def ficha_puzle(x, m, saca, mete):
    P = [(-.07, -.06), (.07, -.06)]; arc = lambda cx, s: [(cx + s * .022 * math.cos(R(t)), .022 * math.sin(R(t))) for t in range(-120, 121, 30)]
    if saca: P += [(.07 + .012 + .022 * math.cos(R(t)), .024 * math.sin(R(t))) for t in range(-130, 131, 26)]
    P += [(.07, .06), (-.07, .06)]
    if mete: P += [(-.07 + .012 + .023 * math.cos(R(t)), -.025 * math.sin(R(t))) for t in range(-130, 131, 26)]
    placa(P, .035, m, (x, .017, .09), FR, .003)
def conectores(): ficha_puzle(-.082, c_(AM), True, False); ficha_puzle(.082, c_(TE), False, True); [vara((x - .03, .0, .025), (x + .03, 0, .005), .006, c_(OS), 5) for x in (-.08, .08)]
def cohesion():      # eslabones
    for k in range(4):
        with en((-.105 + .07 * k, 0, .12), rot=recta(90 if k % 2 == 0 else 20, 0, 0)): tubo([(.058 * math.cos(R(t)) * (1.0), .042 * math.sin(R(t)), 0) for t in range(0, 360, 24)], .013, c_((RO, AM, TE, VI)[k]), 7, True)
def plan():          # esquema: título y ramas
    caja((.12, .03, .05), (-.08, 0, .2), c_(RO), .008)
    for z in (.04, .115): caja((.12, .03, .045), (.07, 0, z), c_(AM if z > .1 else TE), .008); vara((-.08, 0, z), (.01, 0, z), .005, TI(), 5)
    vara((-.08, 0, .04), (-.08, 0, .18), .005, TI(), 5)
def eliminacion():   # sobra una oración
    for k, z in enumerate((.225, .175, .125, .075, .025)):
        caja((.24, .025, .036), (.035 if k == 2 else 0, 0, z), c_(RO if k == 2 else CR), .005); caja((.17, .003, .007), (.02 if k == 2 else -.015, -.014, z), TI() if k != 2 else c_(CR), 0)
def tipologia():     # carta, receta y noticia
    hoja((-.075, .05, 0), .13, .2, (R(-10), 0, R(10)), 4); hoja((.075, .05, 0), .13, .22, (R(-10), 0, R(-10)), 5); caja((.15, .012, .1), (0, -.04, .055), c_(HU), .003, (R(-14), 0, 0)); placa([(-.074, .05), (.074, .05), (0, -.005)], .006, c_(AM), (0, -.044, .056), (R(76), 0, 0))
def tema_central():  # dar en el centro
    for r, m, y in ((.125, RO, .02), (.088, CR, .012), (.05, RO, .004)): cil(r, .02, (0, y, .145), c_(m), FR, v=28)
    vara((.0, -.0, .145), (.085, -.13, .2), .006, c_(OS), 6); [caja((.03, .003, .02), (.08, -.122, .197), c_(AM), 0, (R(20), 0, R(a))) for a in (30, 120)]
def resumen():       # de muchas líneas a dos
    hoja((-.085, .02, 0), .14, .25, n=6); flecha((-.0, 0, .12), (.05, 0, .12), .007, c_(RO), 2.7); hoja((.105, .0, .05), .08, .1, n=2)
def inferencias():   # lo dicho es la punta; lo demás está debajo
    caja((.29, .16, .012), (0, 0, .135), mat('mar', '58b8c8', .7), 0); placa([(-.05, 0), (.06, 0), (.03, .06), (.005, .1), (-.03, .055)], .07, c_('ffffff'), (0, .035, .141), FR, .006); placa([(-.11, 0), (.12, 0), (.09, -.07), (.01, -.128), (-.07, -.085)], .09, c_('a9dbe6'), (0, .045, .129), FR, .008)
def compatibilidad():
    globo((-.075, .015, .17), .12, .09, c_(TE), 1); globo((.075, .015, .17), .12, .09, c_(RO), -1); tubo([(-.1, -.02, .172), (-.08, -.02, .15), (-.045, -.02, .195)], .007, c_(CR), 5); [vara((.05, -.02, .17 + .025 * s), (.1, -.02, .17 - .025 * s), .007, c_(CR), 5) for s in (1, -1)]
    for x, m in ((-.05, TE), (.05, RO)): peon((x, .0, 0), .1, c_(m), 10)
def extrapolacion(): # catalejo
    with en((0, 0, .17), rot=recta(0, -22)): cil(.04, .1, (.085, 0, 0), c_(TE), (0, R(90), 0), .004, v=18); cil(.032, .1, (0, 0, 0), L(), (0, R(90), 0), .004, v=18); cil(.025, .09, (-.085, 0, 0), c_(OS), (0, R(90), 0), .004, v=18)
    for k in range(3): a = R(90 + 120 * k); vara((0, 0, .15), (.08 * math.cos(a), .08 * math.sin(a), 0), .007, ROBLE(), 6)
def discontinuos():  # infografía
    caja((.24, .016, .27), (0, .03, .14), c_(OS), .006); [caja((.03, .008, h), (-.08 + .042 * k, .016, .04 + h / 2), c_((AM, RO, CR)[k]), 0) for k, h in enumerate((.05, .1, .075))]; aro(.032, .012, (.065, .016, .2), c_(AM), FR, 18, 5, 250); renglones(-.05, .018, .235, .09, 3, .022, c_(CR)); renglones(.068, .018, .11, .07, 3, .022, c_(CR))
def contexto():      # un texto dentro de su época: marco y reloj de arena
    for z in (.01, .2): cil(.055, .014, (.075, 0, z), NOGAL(), v=18)
    torno([(0, .02), (.042, .02), (.042, .06), (.008, .105), (.042, .15), (.042, .19), (0, .19)], mat('arena', 'efd08a', .3), (.075, 0, 0), v=16); hoja((-.065, .02, 0), .14, .23, n=5)
def argumentativos():
    globo((-.06, .02, .19), .16, .1, c_(AM), -1); globo((.06, -.03, .09), .16, .1, c_(TE), 1); renglones(-.06, -.013, .212, .11, 3, .02); renglones(.06, -.063, .112, .11, 3, .02, c_(CR))
def filosoficos():   # columna y átomo
    M = c_(CR); caja((.11, .11, .02), (-.06, 0, .01), M, .003); cil(.036, .17, (-.06, 0, .105), M, v=10); caja((.1, .1, .02), (-.06, 0, .2), M, .003); caja((.12, .12, .016), (-.06, 0, .218), M, .003)
    esf(.02, (.085, 0, .13), c_(RO), 12)
    for g in (0, 60, 120):
        with en((.085, 0, .13), rot=recta(0, g)): tubo([(.075 * math.cos(R(t)), .02 * math.sin(R(t)), 0) for t in range(0, 360, 24)], .0045, c_(TE), 5, True)
def ingles(): globo((0, 0, .15), .26, .15, c_(RO), 1); texto('Hello', .095, (0, -.032, .148), BLANCO(), prof=.003); libro((-.06, .02, 0), .13, .1, .035, c_(OS), -8)
TEMAS = {'definiciones': definiciones, 'analogias': analogias, 'sentido-contextual': contextual, 'conectores': conectores, 'cohesion-y-coherencia': cohesion, 'plan-de-redaccion': plan, 'eliminacion-de-oraciones': eliminacion, 'tipologia-textual': tipologia, 'tema-e-idea-principal': tema_central,
         'resumen-y-sintesis': resumen, 'inferencias': inferencias, 'compatibilidad': compatibilidad, 'extrapolacion': extrapolacion, 'textos-discontinuos': discontinuos, 'texto-y-contexto': contexto, 'textos-argumentativos-y-dialecticos': argumentativos,
         'textos-filosoficos-y-cientificos': filosoficos, 'lectura-en-ingles': ingles}
# pilas de libros gigantes: (centro x, centro y, alto, rama, lugares)
PILAS = ((-1.22, .1, .62, 2, 3), (-.02, .02, .62, 2, 3), (1.18, .1, .62, 2, 2), (-1.42, .66, .98, 0, 3), (-.02, .58, .98, 1, 4), (1.42, .66, .98, 3, 3))
def sitios():
    U = unidades('razonamiento-verbal'); q = {r: [u for u, k in U if k == r] for r in range(4)}; s = {}
    for x, y, z, r, n in PILAS:
        for k in range(n):
            if q[r]: s[q[r].pop(0)] = (x + (k - (n - 1) / 2) * .355, y - .02, z, r)
    assert not any(q.values()); return s
CAMARAS = {2: ((-.1, -1.95, 1.65), (-.1, .1, .72)), 0: ((-1.3, -1.0, 1.75), (-1.4, .66, 1.05)), 1: ((0, -1.1, 1.75), (0, .58, 1.05)), 3: ((1.3, -1.0, 1.75), (1.4, .66, 1.05))}

def pilas():
    rnd = random.Random(11); K = (TE, RO, AM, VI, OS, NA, 'c9d3b0', '4f7fb5'); j = 0
    for x, y, z, r, n in PILAS:
        w = n * .355 + .08; h = .06; i = 0
        while h < z - .01:
            t = min(rnd.choice((.12, .15, .18)), z - h); t = z - h if z - h - t < .1 else t; m = c_(K[(j * 3 + i) % len(K)]); g = 0 if h + t >= z - .01 else rnd.uniform(-2.2, 2.2); d = .42 if h + t >= z - .01 else .4 + rnd.random() * .05
            libro((x, y, h), w, d, t, m, g)
            with en((x, y, h), g):     # adornos del lomo
                for s in (-1, 1): caja((.018, .012, t * .8), (s * (w / 2 - .09), -d / 2 - .002, t / 2), L(), 0)
                caja((w * .42, .008, t * .34), (0, -d / 2 - .002, t / 2), c_(CR), .002)
            h += t; i += 1
        j += 1
def libro_abierto(x0=-.02, y0=1.22, z0=1.02, w=1.3, h=1.62):
    """Abierto y de pie sobre la pila del fondo; las hojas se curvan hacia el lomo."""
    f = lambda t: .16 * math.sin(math.pi * min(1, t * 1.12)) * (1 - .5 * t) + .05 * t; n = 14; inc = Matrix.Translation(Vector((x0, y0, z0))) @ Matrix.Rotation(R(-9), 4, 'X')
    with _ctx(M=_estado['M'] @ inc):
        caja((.09, .06, h + .06), (0, .12, h / 2), c_(OS), .01)
        for s in (-1, 1):
            caja((w + .05, .035, h + .08), (s * (w / 2 + .05), .1 - .02, h / 2), c_(OS), .01, (0, 0, R(s * 4)))
            bm = bmesh.new(); F = []
            for i in range(n + 1): t = i / n; x = s * (.012 + t * w * .97); y = -f(t); F.append([bm.verts.new((x, y, .02)), bm.verts.new((x, y, h - .02)), bm.verts.new((x, .06, h - .02)), bm.verts.new((x, .06, .02))])
            for a, b in zip(F, F[1:]):
                for k in range(4): bm.faces.new((a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]))
            bm.faces.new(F[-1]); cierra(bm, PAG(), 40)
            for k in range(12):
                if s > 0 and 2 <= k <= 7: continue
                a, b = .12, .9 if k % 4 != 3 else .6; z = h - .22 - .105 * k; tubo([(s * (.012 + t * w * .97), -f(t) - .002, z) for t in ([a + (b - a) * i / 8 for i in range(9)] if s > 0 else [.9 - (b - a) * i / 8 for i in range(9)])], .0085, TI(), 4)
            if s > 0: # figura de la página: una ventana al cuento
                tubo([(.012 + t * w * .97, -f(t) - .004, h - .42 - .56 * q) for t, q in [(.14 + .74 * i / 8, 0) for i in range(9)] + [(.88 - .74 * i / 8, 1) for i in range(9)]], .012, c_(TE), 4, True)
        # letras que salen de la página
        for i, (s, t, px, pz, sal, g, m) in enumerate((('Ñ', .5, .52, h - .7, .34, -8, RO), ('a', .36, .98, h - .62, .26, 10, AM), ('¿', .36, .2, h - .55, .3, 6, TE), ('?', .36, 1.1, h - .95, .22, -10, VI), ('é', .3, .3, h - .92, .22, 12, NA))):
            with movil('letra-%d' % i, (px, -sal, pz), (0, 0, 1)): texto(s, t, (px, -sal, pz), c_(m), (R(90), R(-g), 0), .045, bisel=.008)

def sillon(x, y, g):
    T = color('1f7f84', .15); T2 = color('2f9aa0', .15)
    with en((x, y, .06), g, .86):
        caja((.74, .7, .2), (0, 0, .24), T, .05, seg=3); caja((.56, .56, .14), (0, -.05, .4), T2, .055, seg=3); caja((.74, .2, .78), (0, .3, .58), T, .08, (R(-9), 0, 0), seg=3); caja((.5, .13, .46), (0, .18, .68), T2, .055, (R(-9), 0, 0), seg=3)
        for s in (-1, 1): caja((.17, .68, .42), (s * .37, -.01, .4), T, .07, seg=3); [vara((s * .3, b, .0), (s * .28, b * .9, .16), .02, NOGAL(), 8, .03) for b in (-.28, .28)]
        caja((.28, .06, .28), (.06, .02, .6), c_(AM), .028, (R(-24), R(12), 0), seg=3)
def lampara(x, y):
    with en((x, y, .06)):
        cil(.16, .03, (0, 0, .015), L(), bisel=.008, v=26); tubo([(0, 0, .03), (0, 0, 1.5), (-.03, -.02, 1.64), (-.12, -.06, 1.72), (-.22, -.11, 1.7)], .014, L(), 8); torno([(.06, 1.7), (.2, 1.46), (.19, 1.46), (.05, 1.69)], c_(AM), (-.24, -.12, 0), v=28); esf(.055, (-.24, -.12, 1.55), mat('foquito', 'ffd993', .2, emi=5), 14)
def armar():
    tarima(4.4, 3.4, NOGAL()); al = mat('alfombra', '1b6a6e', .05); z = .0605           # piso de tablas y alfombra redonda
    for k in range(9): caja((4.2, .006, .003), (0, -1.5 + .375 * k, .061), color('3d2415', .1), 0)
    placa([(x * 1.9 + .1, y * .78 - .85) for x, y in disco(48, 1)], .008, al, (0, 0, z)); 
    for q, m in ((.9, CR), (.8, AM)): tubo([(x * 1.9 * q + .1, y * .78 * q - .85, z + .009) for x, y in disco(48, 1)], .009, mat('ribete' + m, m, .05), 4, True)
    pilas(); libro((-.02, 1.2, .06), 2.5, .6, .48, c_(VI)); libro((-.02, 1.2, .54), 2.3, .56, .48, c_(TE)); libro_abierto()
    N = orden('razonamiento-verbal'); C = (RO, AM, TE, VI)
    for u, (x, y, z, r) in sitios().items():
        with tema(N[u]), en((x, y, z)): cil(.14, .012, (0, 0, .006), c_(CR), v=22); cil(.15, .006, (0, 0, .003), c_(C[r]), v=22); en_ = en((0, 0, .012), esc=1.02); en_.__enter__(); TEMAS[u](); en_.__exit__()
    mesa_curso('repisa'); dejado('razonamiento-verbal'); sillon(1.45, -1.0, -32); lampara(2.02, -.42)
    foco((-.2, -.6, 2.95), (0, 1.0, 1.4), 32, 'fff1d8', 1.3); foco((1.75, -.6, 1.62), (1.5, -.9, .5), 9, 'ffd08a', .25); foco((-1.4, -1.2, 2.9), (-1.2, .3, .9), 14, 'ffeccd', .8)
from .base import _ctx, _estado
APARTAR = {'letra-%d' % k: (0, -.12, 0) for k in range(5)}
