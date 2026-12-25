"""Química: el laboratorio de las sustancias. Vidrio, líquidos de color y la tabla periódica entera en la pared.
De lejos la delatan la silueta de la tabla periódica y el matraz gigante que burbujea."""
from .base import *
VE, OS, CR, NG, RO, AM, AZ, MO, NA = '35b581', '1c6146', 'f3f7f2', '3a3a40', 'e0564a', 'f4c542', '4a90d9', '8a63c9', 'f0923e'
c_ = lambda h: color(h, .5); A = lambda: ACERO(); FR = (R(90), 0, 0); TB = lambda: mat('tablero', '3a3530', .5)
VID = lambda: mat('vidrio', 'dff5ec', .9, vidrio=1)
LIQ = lambda h: mat('liq' + h, h, .7, emi=.12)
def atomo(p, r, h, v=12): esf(r, p, c_(h), v)
def molecula(at, en_, r=.012, d=(0, 0, 0)):
    for p, q, h in at: atomo(Vector(p) + Vector(d), q, h)
    for i, j in en_: vara(Vector(at[i][0]) + Vector(d), Vector(at[j][0]) + Vector(d), r, c_('cfc8bd'), 6)
def tubo_ens(x, h, liq, y=0., alto=.2, r=.024, z=.02): torno([(0, z), (r * .7, z + .006), (r, z + .03), (r, z + h), (0, z + h)], LIQ(liq), (x, y, 0), v=12); torno([(r * 1.12, z + h), (r * 1.12, z + alto), (r * 1.3, z + alto + .006)], VID(), (x, y, 0), v=12)
def matraz(x, h, liq, s=1., y=0.):
    """Erlenmeyer chico: líquido lleno y vidrio encima."""
    R0, r1, z1, z2 = .085 * s, .024 * s, .13 * s, .2 * s; rh = R0 + (r1 - R0) * h
    torno([(0, .004), (R0 * .96, .004), (R0, .016 * s), (rh, z1 * h + .01), (0, z1 * h + .01)], LIQ(liq), (x, y, 0), v=20); torno([(rh * 1.04, z1 * h + .01), (r1 * 1.1, z1), (r1 * 1.1, z2), (r1 * 1.45, z2 + .008 * s)], VID(), (x, y, 0), v=20)
def vaso(x, h, liq, r=.06, alto=.14, y=0.): cil(r * .97, h, (x, y, h / 2 + .003), LIQ(liq), v=20); torno([(r * 1.03, h), (r * 1.03, alto), (r * 1.12, alto + .008)], VID(), (x, y, 0), v=20)

def materia():       # hielo que se derrite y vapor
    caja((.1, .1, .1), (-.05, 0, .055), mat('hielo', 'cfeaf7', .9), .014, (0, 0, R(20)), seg=2); placa([(q[0] * 1.5, q[1]) for q in disco(16, .09)], .008, LIQ('7cc4ea'), (.01, 0, 0))
    for p, r in (((.07, 0, .12), .026), ((.09, 0, .17), .033), ((.06, 0, .22), .04), ((.1, .0, .235), .03)): atomo(p, r, CR, 12)
def atomica():
    for p, h in (((.01, 0, .15), RO), ((-.012, .01, .158), AZ), ((0, -.012, .135), RO), ((.004, .012, .14), AZ)): atomo(p, .022, h, 10)
    for r, g, n in ((.075, 18, 2), (.13, -14, 5)):
        with en((0, 0, .15), rot=recta(62, g)): tubo([(r * math.cos(R(t)), r * math.sin(R(t)), 0) for t in range(0, 360, 15)], .004, c_(CR), 5, True); [esf(.013, (r * math.cos(6.283 * k / n + g), r * math.sin(6.283 * k / n + g), 0), c_(AM), 7) for k in range(n)]
def ficha_el(s, n, h, p, u=.17, g=0):
    with en(p, g, rot=None): caja((u, .04, u), (0, 0, 0), c_(h), .01); texto(s, u * .6, (0, -.022, -u * .08), BLANCO(), prof=.004); texto(str(n), u * .22, (-u * .34, -.022, u * .34), BLANCO(), prof=.003, fino=1)
def tabla(): ficha_el('Fe', 26, OS, (-.0, 0, .12), .21, -8)
def propiedades(): [atomo((-.12 + (0, .052, .118, .2)[k], 0, .02 + (.02, .03, .042, .056)[k]), (.02, .03, .042, .056)[k], (AM, NA, RO, MO)[k], 14) for k in range(4)]; flecha((-.13, 0, .2), (.13, 0, .2), .007, c_(CR), 2.6)
def enlace():
    for x, h in ((-.065, VE), (.065, AZ)): atomo((x, 0, .13), .062, h, 18); aro(.09, .005, (x, 0, .13), c_(CR), FR, 28, 5)
    for z in (.11, .15): esf(.013, (0, -.03, z), c_(AM), 8)
def geomolecular():  # metano: cuatro enlaces hacia los vértices de un tetraedro
    d = .115; at = [((0, 0, .14), .046, NG)] + [((d * a, d * b, .14 + d * c), .032, CR) for a, b, c in ((0, 0, 1), (.94, 0, -.33), (-.47, .82, -.33), (-.47, -.82, -.33))]; molecula(at, [(0, k) for k in range(1, 5)])
def nomenclatura():
    torno([(0, 0), (.075, 0), (.08, .01), (.08, .14), (.04, .18), (.036, .2), (0, .2)], mat('ambar', 'a5561f', .7), v=22); cil(.044, .04, (0, 0, .215), NEGRO(), bisel=.006, v=18); caja((.115, .006, .07), (0, -.079, .085), BLANCO(), 0); texto('NaCl', .046, (0, -.083, .083), c_(OS), prof=.002)
def mol(): 
    caja((.3, .1, .03), (0, 0, .015), c_(OS), .006); caja((.1, .01, .02), (0, -.051, .016), LIQ('a6f0c8'), 0); [atomo((-.09 + .036 * a + .018 * (c % 2), -.028 + .036 * b, .05 + .03 * c), .019, AM, 7) for c in range(3) for a in range(6 - c) for b in range(2) if b == 0 or c < 2]
def reacciones():    # 2 H₂ + O₂ → 2 H₂O
    for z in (.07, .2): vara((-.15, 0, z), (-.115, 0, z), .008, c_('cfc8bd'), 5); atomo((-.15, 0, z), .02, CR, 10); atomo((-.113, 0, z), .02, CR, 10)
    atomo((-.075, 0, .135), .028, RO, 12); atomo((-.035, 0, .135), .028, RO, 12); flecha((0, 0, .135), (.06, 0, .135), .006, c_(AM), 2.8)
    for z in (.07, .2): atomo((.11, 0, z), .029, RO, 12); atomo((.085, -.01, z - .024), .019, CR, 10); atomo((.137, -.01, z - .024), .019, CR, 10)
def estequiometria():
    for x, h, l in ((-.1, .06, AZ), (-.035, .06, AZ), (.095, .12, VE)): tubo_ens(x, h, l)
    caja((.26, .06, .02), (0, 0, .09), madera('gradilla', 'd9ad74', 'b98548'), .004); caja((.26, .06, .015), (0, 0, .01), madera('gradilla', 'd9ad74', 'b98548'), .004); [caja((.015, .06, .09), (x, 0, .05), madera('gradilla', 'd9ad74', 'b98548'), 0) for x in (-.122, .122)]; flecha((.0, -.0, .16), (.06, 0, .16), .005, c_(CR), 2.6)
def gases():         # globo inflado sobre un matraz
    matraz(0, .55, AM, .8); esf(.075, (0, 0, .225), c_(RO), 18, (1, 1, 1.1)); cil(.018, .03, (0, 0, .15), c_(RO), v=12)
def liquidos_solidos():
    for i in range(3):
        for j in range(3): [atomo((-.09 + .036 * i, -.036 + .036 * j, .022 + .036 * k), .0185, AZ, 7) for k in range(3) if i in (0, 2) or j == 0 or k == 2]
    for p in ((.05, 0, .02), (.09, -.02, .02), (.13, .01, .02), (.07, .035, .022), (.11, .04, .02), (.075, -.045, .02), (.1, .005, .05)): atomo(p, .0185, AZ, 7)
def soluciones(): vaso(0, .09, MO, .075, .17); vara((.03, 0, .06), (.085, 0, .27), .006, VID(), 8)
def cinetica():      # tubo y cronómetro
    tubo_ens(-.08, .13, NA); [esf(r, (-.08 + x, -.0, .16 + z), c_(CR), 8) for x, z, r in ((.005, .0, .008), (-.008, .025, .01), (.004, .05, .007))]; cil(.062, .025, (.055, 0, .1), A(), FR, .005, v=24); cil(.05, .006, (.055, -.014, .1), BLANCO(), FR, v=22); vara((.055, -.018, .1), (.08, -.018, .128), .004, c_(RO), 5); cil(.012, .025, (.055, 0, .172), A(), v=10); cil(.03, .02, (.055, 0, .02), c_(OS), r2=.02, v=14)
def equilibrio():
    for z, s, h in ((.17, 1, VE), (.1, -1, AM)): flecha((-.12 * s, 0, z), (.12 * s, 0, z), .013, c_(h), 2.7, 8)
def acidos():        # escala de color del pH
    for k, h in enumerate(('d8402f', 'ee8a2c', 'f3cf3d', '58b75a', '2f8f9a', '3f62b8', '6a3f9c')): caja((.036, .03, .1 + .0 * k), (-.12 + .04 * k, .01, .055), c_(h), .004)
    torno([(0, .15), (.012, .152), (.02, .172), (0, .215)], LIQ('d8402f'), (-.12, .01, 0), v=12)
def electroquimica():
    vaso(-.075, .08, AZ, .055, .13); vaso(.075, .08, VE, .055, .13); caja((.02, .012, .17), (-.075, 0, .12), mat('cobre', 'd9824a', .8, 1), 0); caja((.02, .012, .17), (.075, 0, .12), A(), 0); tubo([(-.075, 0, .205), (-.05, 0, .25), (0, 0, .262), (.05, 0, .25), (.075, 0, .205)], .005, NEGRO(), 5); esf(.022, (0, 0, .268), mat('foquito', 'ffd993', .2, emi=5), 10)
def hidrocarburos(): # butano
    P = [(-.105 + .07 * k, 0, .11 + (.045 if k % 2 else 0)) for k in range(4)]; molecula([(p, .032, NG) for p in P] + [((p[0], -.03 * s, p[2] + (.05 if k % 2 else -.05)), .018, CR) for k, p in enumerate(P) for s in (1, -1)], [(0, 1), (1, 2), (2, 3)] + [(k // 2, 4 + k) for k in range(8)], .009)
def funciones():     # etanol: lo que manda es el grupo OH
    at = [((-.09, 0, .1), .038, NG), ((-.01, 0, .15), .038, NG), ((.075, 0, .11), .04, RO), ((.12, 0, .16), .022, CR), ((-.13, -.02, .15), .021, CR), ((-.1, -.04, .06), .021, CR), ((-.01, -.04, .195), .021, CR), ((-.01, .045, .185), .021, CR)]; molecula(at, [(0, 1), (1, 2), (2, 3), (0, 4), (0, 5), (1, 6), (1, 7)], .01)
def biomoleculas():  # doble hélice
    f = lambda t, s: (.05 * math.cos(t + s), .05 * math.sin(t + s), .012 + t * .034); T = [k * .38 for k in range(21)]
    for s, h in ((0, VE), (math.pi, AZ)): tubo([f(t, s) for t in T], .01, c_(h), 6)
    for t in T[1::2]: vara(f(t, 0), f(t, math.pi), .005, c_(AM), 5)
def recursos():      # torre de petróleo y barril
    for x in (-1, 1):
        for y in (-1, 1): vara((-.05 + .055 * x, .055 * y, 0), (-.05 + .012 * x, .012 * y, .24), .006, NEGRO(), 5)
    for z, w in ((.07, .043), (.14, .03)): [vara((-.05 - w, s * w, z), (-.05 + w, s * w, z), .004, NEGRO(), 4) for s in (-1, 1)]
    caja((.045, .045, .015), (-.05, 0, .247), c_(RO), 0); torno([(0, 0), (.042, 0), (.042, .035), (.045, .04), (.042, .045), (.042, .075), (.045, .08), (.042, .085), (.042, .12), (0, .12)], c_(OS), (.075, -.02, 0), v=18)
def ambiente():      # brote dentro de un frasco
    torno([(0, 0), (.075, 0), (.08, .012), (.08, .05), (0, .055)], mat('tierra', '6b4a33', .1), v=18); torno([(.083, .05), (.083, .12), (.05, .17), (.05, .2)], VID(), v=20); vara((0, 0, .05), (0, 0, .15), .005, HOJA(), 5)
    for s in (-1, 1): esf(.036, (s * .034, 0, .15), HOJA(), 10, (1, .5, .4))
TEMAS = {'materia-y-energia': materia, 'estructura-atomica': atomica, 'tabla-periodica': tabla, 'propiedades-periodicas': propiedades, 'enlace-quimico': enlace, 'geometria-molecular': geomolecular, 'nomenclatura-inorganica': nomenclatura, 'mol-y-composicion': mol, 'reacciones-y-balance': reacciones,
         'estequiometria': estequiometria, 'gases': gases, 'liquidos-y-solidos': liquidos_solidos, 'soluciones': soluciones, 'cinetica-quimica': cinetica, 'equilibrio-quimico': equilibrio, 'acidos-y-bases': acidos, 'electroquimica': electroquimica, 'hidrocarburos': hidrocarburos,
         'funciones-organicas': funciones, 'biomoleculas-y-productos-naturales': biomoleculas, 'recursos-naturales': recursos, 'ambiente-y-quimica-aplicada': ambiente}

SIM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split()
def lugar(z):
    """Número atómico → (grupo 1-18, fila). Los lantánidos y actínidos van en las filas 8,4 y 9,4."""
    if z == 1: return 1, 1
    if z == 2: return 18, 1
    for base_, fila in ((2, 2), (10, 3)):
        if z <= base_ + 8: k = z - base_; return (k if k < 3 else k + 10), fila
    for base_, fila in ((18, 4), (36, 5)):
        if z <= base_ + 18: return z - base_, fila
    for base_, fila in ((54, 6), (86, 7)):
        if z <= base_ + 32: k = z - base_; return (k, fila) if k < 3 else (k, fila + 2.35) if k < 17 else (k - 14, fila)
def familia(z):
    g, f = lugar(z)
    if z == 1: return 'f3f0e6'
    if f > 8: return 'c98bd0' if f < 9 else 'a77bd6'
    return 'e8685a' if g == 1 else 'f0923e' if g == 2 else '49a7a0' if g == 18 else 'f0cf55' if g == 17 else '5aa9e6' if z in (13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116) else '6cc070' if z in (5, 14, 32, 33, 51, 52) else 'bfe08a' if z in (6, 7, 8, 15, 16, 34) else '7f9ad6'
def periodica(u=.198, y=1.42, z0=1.36):
    """La tabla entera, un cubo por elemento, con su símbolo."""
    m = color(CR, .2)
    for z in range(1, 119):
        g, f = lugar(z); x, h = (g - 9.5) * u, z0 + (9.35 - f + .5) * u * .855; caja((u * .93, .07 if f < 8 else .06, u * .79), (x, y, h), c_(familia(z)), .007)
        texto(SIM[z - 1], .092, (x, y - (.037 if f < 8 else .032), h - .006), c_('24302b'), prof=0, fino=1)
    for s in (-1, 1): vara((s * 1.5, y + .06, .06), (s * 1.5, y + .06, z0 + 8.2 * u * .855), .024, A(), 10)
    for h in (z0 + .55, z0 + 1.0): vara((-1.76, y + .05, h), (1.76, y + .05, h), .012, A(), 6)

def sitios():
    U = unidades('quimica'); de = lambda r: [(u, k) for u, k in U if k == r]; s = {}
    for us, y, z in ((de(1) + de(0)[:0] + de(2) + de(4)[:1], .22, .87), (de(0) + de(3) + de(4)[1:], .64, 1.1)):
        for k, (u, r) in enumerate(us): s[u] = (-1.78 + 3.56 * k / (len(us) - 1), y, z, r)
    return s
CAMARAS = {0: ((-.75, -1.05, 1.85), (-.72, .64, 1.15)), 1: ((-.9, -1.45, 1.75), (-.85, .22, .9)), 2: ((.8, -1.35, 1.75), (.8, .22, .9)), 3: ((1.0, -1.0, 1.85), (1.05, .64, 1.15)), 4: ((1.45, -1.15, 1.8), (1.65, .4, 1.0))}

def matraz_gigante(x, y, s=1.):
    with en((x, y, .06), esc=s):
        for k in range(3): a = R(30 + 120 * k); vara((.36 * math.cos(a), .36 * math.sin(a), .4), (.44 * math.cos(a), .44 * math.sin(a), 0), .018, A(), 8)
        aro(.36, .02, (0, 0, .4), A(), v=36); torno([(0, .02), (.13, .02), (.14, .04), (.06, .1), (.05, .22), (.07, .25), (0, .25)], TB(), v=20); torno([(0, .25), (.05, .28), (.035, .33), (0, .4)], mat('llama', '6fb7ff', .2, emi=2.5), v=12)
        torno([(0, .425), (.45, .425), (.49, .47), (.485, .51), (.3, .93), (0, .93)], LIQ('2fbf86'), v=40)
        torno([(0, .415), (.46, .415), (.502, .465), (.497, .515), (.15, 1.26), (.13, 1.34), (.13, 1.66), (.165, 1.7), (.17, 1.73)], VID(), v=40)
        for k, (a, r, z, q) in enumerate(((20, .22, .97, .035), (140, .14, 1.0, .05), (250, .2, .965, .03), (320, .05, 1.08, .04), (80, .04, 1.2, .028))):
            with movil('burbuja-%d' % k, (0, 0, 0), (0, 0, 1)): esf(q, (r * math.cos(R(a)), r * math.sin(R(a)), z), c_('c9f7e0'), 12)

def armar():
    tarima(4.4, 3.4, c_('123f2e'))
    for i in range(11):
        for j in range(8): caja((.385, .385, .005), (-1.975 + .395 * i, -1.38 + .395 * j, .061), mat('loseta%d' % ((i + j) % 2), ('e4efe8', '9fcfb8')[(i + j) % 2], .35), 0)
    F = mat('frente-qui', '2a7d5b', .3); TBk = TB()
    caja((3.94, .5, .05), (0, .22, .845), TBk, .01); caja((3.86, .44, .76), (0, .24, .44), F, .006); caja((3.94, .4, .05), (0, .66, 1.075), TBk, .01); caja((3.86, .34, .2), (0, .68, .95), F, 0)
    for k in range(6):
        x = -1.6 + .64 * k; caja((.6, .02, .2), (x, .01, .7), color('3d9a73', .35), .006); caja((.6, .02, .42), (x, .01, .36), color('3d9a73', .35), .006); vara((x - .09, -.015, .7), (x + .09, -.015, .7), .009, A(), 6); vara((x + .23, -.015, .42), (x + .23, -.015, .52), .009, A(), 6)
    N = orden('quimica'); C = (AZ, AM, RO, VE, NA)
    for u, (x, y, z, r) in sitios().items():
        with tema(N[u]), en((x, y - .02, z)): cil(.15, .016, (0, 0, .008), c_(CR), v=20); cil(.158, .008, (0, 0, .004), c_(C[r]), v=20); en_ = en((0, 0, .016), esc=1.02); en_.__enter__(); TEMAS[u](); en_.__exit__()
    periodica(); matraz_gigante(1.68, -1.08, .98); mesa_curso('laboratorio'); dejado('quimica')
    foco((-.4, -.7, 2.95), (0, .9, 1.6), 34, 'effff6', 1.4); foco((1.2, -1.5, 2.9), (1.5, -.9, .8), 14, 'dcffee', .8)
APARTAR = {'burbuja-%d' % k: (0, 0, .5) for k in range(5)}
SUBE = .36
