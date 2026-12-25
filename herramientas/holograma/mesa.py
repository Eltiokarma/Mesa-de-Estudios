# La mesa proyectora: render del fondo (sin holograma) y de la luz que el holograma deja en la mesa.
#   python mesa.py <vista: celular|pc> <curso> <pase: base|luz> <salida.png> [muestras] [escala]
#   Cada curso tiene su madera, su mampara y su objeto (paleta de docs/aula-plano.md). Razonamiento verbal, además, cambia el
#   proyector por un libro abierto. Pide bpy (pip install bpy) y corre en CPU: unos 3 minutos por pase.
import bpy, sys, math, json, random
from mathutils import Vector
vista, curso, pase, salida = sys.argv[1:5]
escena = 'libro' if curso == 'razonamiento-verbal' else 'mesa'
muestras = int(sys.argv[5]) if len(sys.argv) > 5 else 96
escala = float(sys.argv[6]) if len(sys.argv) > 6 else 1
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
random.seed(4)
ROBLE = ((.50, .27, .10), (.27, .125, .042)); HAYA = ((.60, .39, .20), (.38, .22, .10)); NEGRA = ((.115, .100, .086), (.055, .047, .040))
CURSO = {
    'aritmetica': dict(madera=ROBLE, mampara=(.25, .062, .012), acento=(.80, .36, .035)),
    'algebra': dict(madera=ROBLE, mampara=(.012, .052, .16), acento=(.07, .28, .72)),
    'razonamiento-matematico': dict(madera=((.43, .22, .085), (.22, .10, .036)), mampara=(.105, .092, .010), acento=(.62, .55, .04)),
    'razonamiento-verbal': dict(madera=((.235, .098, .040), (.085, .032, .013)), mampara=(.006, .070, .076), acento=(.03, .40, .43)),
    'geometria': dict(madera=HAYA, mampara=(.22, .035, .070), acento=(.78, .16, .26)),
    'trigonometria': dict(madera=HAYA, mampara=(.27, .048, .018), acento=(.80, .22, .065)),
    'fisica': dict(madera=NEGRA, mampara=(.035, .030, .19), acento=(.24, .20, .80)),
    'quimica': dict(madera=NEGRA, mampara=(.010, .088, .042), acento=(.05, .48, .25)),
}[curso]

# ---------- materiales ----------
def mat(nombre, color, rug=.5, metal=0, emite=None, fuerza=0, trans=0, capa=0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['Coat Weight'].default_value = capa
    if emite: b.inputs['Emission Color'].default_value = (*emite, 1); b.inputs['Emission Strength'].default_value = fuerza
    return m
def nodo(m, t, **k):
    n = m.node_tree.nodes.new(t)
    for a, v in k.items():
        if a in n.inputs: n.inputs[a].default_value = v
        else: setattr(n, a, v)
    return n
def madera(nombre, claro, oscuro, rug=.42, esc=1, capa=.25):
    m = mat(nombre, claro, rug, capa=capa); L = m.node_tree.links; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Coat Roughness'].default_value = .25
    c = nodo(m, 'ShaderNodeTexCoord'); mp = nodo(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.1 * esc, 14 * esc, 14 * esc)
    n1 = nodo(m, 'ShaderNodeTexNoise', Scale=3.2, Detail=9, Roughness=.62, Distortion=.9); r = nodo(m, 'ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (*oscuro, 1); r.color_ramp.elements[0].position = .34; r.color_ramp.elements[1].color = (*claro, 1); r.color_ramp.elements[1].position = .66
    n2 = nodo(m, 'ShaderNodeTexNoise', Scale=60, Detail=4); bu = nodo(m, 'ShaderNodeBump', Strength=.12, Distance=.0006); rr = nodo(m, 'ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rug - .12; rr.inputs['To Max'].default_value = rug + .14
    L.new(c.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], n1.inputs['Vector']); L.new(n1.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    L.new(mp.outputs[0], n2.inputs['Vector']); L.new(n2.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal']); L.new(n1.outputs[0], rr.inputs[0]); L.new(rr.outputs[0], b.inputs['Roughness'])
    return m
def cuero(nombre, color):
    m = mat(nombre, color, .62); L = m.node_tree.links; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = .16
    v = nodo(m, 'ShaderNodeTexVoronoi', Scale=420); n = nodo(m, 'ShaderNodeTexNoise', Scale=9, Detail=5); bu = nodo(m, 'ShaderNodeBump', Strength=.35, Distance=.0004); c = nodo(m, 'ShaderNodeTexCoord')
    mr = nodo(m, 'ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .6; mr.inputs['To Max'].default_value = .82
    for t in (v, n): L.new(c.outputs['Object'], t.inputs['Vector'])
    L.new(v.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal']); L.new(n.outputs[0], mr.inputs[0]); L.new(mr.outputs[0], b.inputs['Roughness'])
    return m
MESA = madera('mesa', *CURSO['madera'])
MARCO = madera('marco', (.21, .10, .045), (.08, .034, .014), esc=2)
TAPETE = cuero('tapete', (.0125, .0135, .016)); GRAFITO = mat('grafito', (.018, .019, .022), .34, .85); LATON = mat('laton', (.72, .43, .16), .24, 1)
VIDRIO = mat('lente', (.006, .008, .011), .06, 0, capa=1); ACERO = mat('acero', (.45, .46, .48), .25, 1)

# ---------- formas ----------
def pon(o, m, liso=True, bisel=0, seg=3):
    o.data.materials.append(m)
    if bisel: b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = seg; b.limit_method = 'ANGLE'
    if liso:
        for p in o.data.polygons: p.use_smooth = True
        if bisel: o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o
def caja(x, y, z, sx, sy, sz, m, bisel=.002, rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + sz / 2), rotation=(0, 0, rot)); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return pon(o, m, bool(bisel), bisel)
def torno(perfil, m, x=0, y=0, z=0, seg=128):
    v, f = [], []; n = len(perfil)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, h in perfil: v.append((r * math.cos(a), r * math.sin(a), h))
    for i in range(seg):
        for k in range(n - 1): a, b = i * n + k, ((i + 1) % seg) * n + k; f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new('t'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('t', me); S.collection.objects.link(o); o.location = (x, y, z)
    for p in me.polygons: p.use_smooth = True
    me.materials.append(m); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(38)
    return o

# ---------- la mesa ----------
caja(.15, -.25, -.05, 3.0, 1.75, .05, MESA, .006)
caja(.10 if vista == 'pc' else 0, -.66, 0, 1.75 if vista == 'pc' else 1.0, .80, .0035, TAPETE, .0016)

def proyector():
    # Un disco bajo de grafito con un aro de latón y una lente hundida. De ahí sale la luz.
    torno([(0, 0), (.168, 0), (.172, .003), (.172, .015), (.169, .018), (.1585, .0195)], GRAFITO)
    torno([(.1585, .0195), (.1575, .0212), (.1525, .0212), (.1515, .0195)], LATON)
    torno([(.1515, .0195), (.146, .0185), (.141, .0125)], GRAFITO)
    torno([(.141, .0125), (.10, .0135), (.05, .0142), (0, .0145)], VIDRIO)
    for i in range(48):  # marcas del aro, como las de un instrumento
        a = 2 * math.pi * i / 48; r = .1637; l = .0062 if i % 4 == 0 else .0032
        caja(r * math.cos(a), r * math.sin(a), .01885, l, .0007, .0004, LATON, 0, a)

def libro():
    # Un libro abierto: dos lomos de hojas que caen hacia los lados, con su tapa. La luz sale de las páginas.
    PAPEL = mat('papel', (.70, .62, .49), .85); TAPA = mat('tapa', (.035, .075, .085), .55)
    L = PAPEL.node_tree.links; b = PAPEL.node_tree.nodes['Principled BSDF']; c = nodo(PAPEL, 'ShaderNodeTexCoord'); sx = nodo(PAPEL, 'ShaderNodeSeparateXYZ'); L.new(c.outputs['Object'], sx.inputs[0])
    W, H, n = .165, .235, 40
    def alto(u): return .030 * (math.sin(math.pi * min(1, u * 1.0 + .06)) ** .55) * (1 - .62 * u) + .004
    for s in (-1, 1):
        v, f = [], []
        for i in range(n + 1):
            u = i / n; x = s * (.0012 + u * W); z = alto(u)
            v += [(x, -H / 2, z), (x, H / 2, z), (x, -H / 2, .003), (x, H / 2, .003)]
        for i in range(n):
            a = 4 * i; q = a + 4; f += [(a, q, q + 1, a + 1), (a, a + 2, q + 2, q), (a + 1, q + 1, q + 3, a + 3)]
        a = 4 * n; f.append((a, a + 2, a + 3, a + 1))
        me = bpy.data.meshes.new('hojas'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('hojas', me); S.collection.objects.link(o); pon(o, PAPEL); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .7
        # Los renglones: tinta apagada; lo que se lee va en el aire.
        TINTA = bpy.data.materials.get('tinta') or mat('tinta', (.16, .13, .10), .9)
        for r in range(17):
            y = H / 2 - .026 - r * .0112; largo = .125 if (r + (s > 0)) % 6 != 5 else .07; x0 = s * .024 if s > 0 else -(.024 + .125)
            vv, ff = [], []; m = 14
            for i in range(m + 1):
                x = x0 + largo * i / m; u = abs(x) / W; z = alto(u) + .0004; vv += [(x, y, z), (x, y + .0022, z)]
            for i in range(m): ff.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
            mm = bpy.data.meshes.new('r'); mm.from_pydata(vv, [], ff); oo = bpy.data.objects.new('r', mm); S.collection.objects.link(oo); mm.materials.append(TINTA)
    caja(0, 0, 0, 2 * W + .016, H + .012, .003, TAPA, .001)
    CINTA = mat('cinta', (.30, .03, .035), .6); caja(.004, -H / 2 - .022, .0032, .006, .05, .0006, CINTA, 0, .08)

proyector() if escena == 'mesa' else libro()

# ---------- lo que hay en la mesa ----------
def lapiz(x, y, rot, z=.0035, color=(.62, .33, .05)):
    g = bpy.data.objects.new('lapiz', None); S.collection.objects.link(g)
    P = mat('pintura', color, .3, capa=.6); T = mat('punta', (.62, .43, .26), .8); G = mat('mina', (.02, .02, .022), .4, .3)
    for r1, r2, l0, l1, m, s in [(.0036, .0036, 0, .145, P, 6), (.0036, .0011, .145, .160, T, 24), (.0011, .0001, .160, .1645, G, 12), (.0037, .0037, -.012, 0, LATON, 32), (.0034, .0034, -.021, -.012, mat('goma', (.5, .16, .14), .8), 32)]:
        bpy.ops.mesh.primitive_cone_add(vertices=s, radius1=r1, radius2=r2, depth=l1 - l0, location=((l0 + l1) / 2, 0, 0), rotation=(0, math.pi / 2, 0)); o = bpy.context.object; o.data.materials.append(m); o.parent = g
        if s > 6:
            for p in o.data.polygons: p.use_smooth = True
    g.location = (x, y, z + .0034); g.rotation_euler = (0, 0, rot)
def cuaderno(x, y, rot):
    HOJA = mat('hoja', (.62, .56, .46), .85); FORRO = mat('forro', (.075, .035, .025), .5, capa=.2)
    a = caja(x, y, 0, .15, .21, .003, FORRO, .001, rot); b = caja(x, y, .003, .143, .203, .012, HOJA, .0008, rot); c = caja(x, y, .015, .15, .21, .003, FORRO, .001, rot)
    d = Vector((.052, 0)); d.rotate(__import__('mathutils').Matrix.Rotation(rot, 2)); caja(x + d.x, y + d.y, .0181, .007, .212, .0006, mat('elastico', (.01, .01, .012), .7), 0, rot)
def pesa(x, y, r):
    h = r * 1.7; torno([(0, 0), (r, 0), (r, h * .72), (r * .93, h * .78), (r * .34, h * .82), (r * .26, h * .95), (r * .46, h * 1.06), (r * .5, h * 1.16), (r * .40, h * 1.28), (0, h * 1.31)], LATON, x, y, 0, 64)
if escena == 'mesa':
    cuaderno(.315, .17, -.28); lapiz(.235, .285, -.35, .0)
    if curso == 'algebra': pesa(-.262, .115, .024); pesa(-.232, .165, .017); pesa(-.285, .172, .012)
else:
    cuaderno(-.33, .21, .3); lapiz(.215, -.055, 1.12, 0, (.05, .16, .19))
    # Un par de lentes.
    for sx in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=.021, minor_radius=.0011, major_segments=64, location=(.285 + sx * .026, .155, .022), rotation=(math.radians(82), 0, 0)); pon(bpy.context.object, LATON)
    caja(.285, .155, .025, .012, .0018, .0018, LATON, .0006)
    for sx in (-1, 1): caja(.285 + sx * .047, .215, .021, .0018, .12, .0022, LATON, .0006)

def area(loc, mira, tam, W, color):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = W; l.size = tam; l.color = color; o = bpy.data.objects.new('a', l); S.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(mira) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
# El objeto del curso: uno chico junto al proyector y el mismo mundo, más grande, al fondo.
def bola(x, y, z, r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=64, ring_count=32); return pon(bpy.context.object, m)
def vara(a, b, r, m):
    a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(b - a).length, location=(a + b) / 2, vertices=32); o = bpy.context.object; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); return pon(o, m)
def aro(x, y, z, r, g, m, rot): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=g, major_segments=96, location=(x, y, z), rotation=rot); return pon(bpy.context.object, m)
def objeto(c):
    A = ACE; CLARA = madera('clara', *HAYA, esc=3); X, Y = .14, .70
    if c == 'aritmetica':   # un ábaco y fichas apiladas
        for s in (-1, 1): caja(X + s * .125, Y, 0, .016, .03, .21, MARCO, .003)
        caja(X, Y, 0, .26, .05, .014, MARCO, .003); caja(X, Y, .20, .27, .034, .014, MARCO, .003)
        for f, n in enumerate((7, 4, 6, 9)):
            z = .045 + f * .043; vara((X - .12, Y, z), (X + .12, Y, z), .0018, ACERO)
            for k in range(10): x = X - .108 + .0195 * k if k < n else X + .108 - .0195 * (9 - k); torno([(.002, -.0085), (.014, -.004), (.014, .004), (.002, .0085)], A if k < n else CLARA, x, Y, z, 40).rotation_euler = (0, math.pi / 2, 0)
        for x, y, n in ((-.262, .115, 5), (-.232, .165, 3), (-.292, .165, 2)):
            for k in range(n): torno([(0, 0), (.0195, 0), (.0205, .001), (.0205, .004), (.0195, .005), (0, .005)], (A, CLARA)[k % 2], x + .001 * (k % 3), y, .0051 * k, 64)
    if c == 'razonamiento-matematico':   # peones y un dado
        def peon(x, y, m, e=1): torno([(0, 0), (.014 * e, 0), (.014 * e, .004 * e), (.009 * e, .008 * e), (.005 * e, .022 * e), (.0075 * e, .025 * e), (.004 * e, .027 * e)], m, x, y, 0, 64); bola(x, y, .034 * e, .0085 * e, m)
        peon(-.262, .115, A); peon(-.225, .160, CLARA); peon(-.290, .170, MARCO)
        for k in range(4): peon(.0 + .055 * k, .66 + .02 * (k % 2), (A, CLARA, MARCO, A)[k], 2.6)
    if c == 'geometria':   # sólidos de madera y una escuadra
        bola(.03, .68, .055, .055, CLARA); torno([(0, 0), (.055, 0), (.0005, .15)], A, .15, .72, 0, 128); caja(.27, .74, 0, .10, .10, .10, MARCO, .003, .5)
        torno([(0, 0), (.022, 0), (.0004, .055)], CLARA, -.262, .125, 0, 96); bola(-.225, .165, .016, .016, A)
        for a, b in (((-.30, .20), (-.40, .02)), ((-.40, .02), (-.33, -.03)), ((-.33, -.03), (-.30, .20))): vara((*a, .003), (*b, .003), .0035, LATON)
    if c == 'trigonometria':   # un globo con su meridiano y un compás
        bola(X, .70, .125, .072, A); aro(X, .70, .125, .085, .0035, LATON, (math.pi / 2, .35, 0)); vara((X, .70, 0), (X, .70, .045), .006, LATON); torno([(0, 0), (.05, 0), (.052, .005), (.012, .014), (0, .014)], MARCO, X, .70)
        aro(X, .70, .125, .0735, .0009, LATON, (0, 0, 0)); aro(X, .70, .125, .0735, .0009, LATON, (0, math.pi / 2, .6))
        vara((-.25, .19, .006), (-.315, .06, .004), .0032, LATON); vara((-.25, .19, .006), (-.225, .05, .004), .0032, LATON); bola(-.25, .19, .0075, .0075, LATON)
    if c == 'fisica':   # cuna de Newton e imán
        for y in (.655, .745):
            for x in (.04, .24): vara((x, y, 0), (x, y, .17), .0032, ACERO)
            vara((.04, y, .17), (.24, y, .17), .0032, ACERO)
        caja(.14, .70, 0, .25, .13, .012, MARCO, .003)
        for k in range(5):
            x = .085 + .0275 * k; dx, z = (-.045, .062) if k == 0 else (0, .048); bola(x + dx, .70, z, .0137, ACERO)
            for y in (.655, .745): vara((x, y, .17), (x + dx, .70, z + .012), .0005, ACERO)
        for s in (-1, 1): vara((-.262 + s * .017, .09, .008), (-.262 + s * .017, .135, .008), .0072, A); vara((-.262 + s * .017, .075, .008), (-.262 + s * .017, .09, .008), .0072, ACERO)
        aro(-.262, .135, .008, .017, .0072, A, (0, 0, 0))
    if c == 'quimica':   # matraces y tubos con su gradilla
        V = mat('vidrio', (.75, .95, .88), .05, capa=1); V.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .16
        def frasco(x, y, e, liq):
            torno([(0, .001), (.048 * e, .001), (.050 * e, .006 * e), (.016 * e, .092 * e), (.015 * e, .125 * e), (.019 * e, .130 * e)], V, x, y, 0, 96)
            torno([(0, .003 * e), (.0465 * e, .004 * e), (.0475 * e, .007 * e), (.030 * e, .050 * e), (0, .050 * e)], mat('liq', liq, .12), x, y, 0, 96)
        frasco(.03, .70, 1.35, (.06, .70, .36)); frasco(.165, .74, 1.05, (.85, .42, .04)); frasco(-.262, .135, .48, (.06, .70, .36))
        area((.1, .35, .75), (.12, .70, .05), .3, 1.1 if pase == 'base' else 0, (.85, 1, .92))
        caja(.31, .70, .075, .16, .035, .008, MARCO, .002); caja(.31, .70, 0, .16, .045, .010, MARCO, .002)
        for k in range(4): x = .255 + .036 * k; torno([(0, .012), (.008, .014), (.0095, .022), (.0095, .125)], V, x, .70, 0, 48); torno([(0, .013), (.0085, .022), (.0085, .05 + .012 * (k % 3)), (0, .05 + .012 * (k % 3))], mat('liq2', ((.06, .70, .36), (.12, .36, .90), (.85, .42, .04), (.75, .10, .20))[k], .15), x, .70, 0, 48)

# ---------- detrás: la mampara del curso con su repisa y, al costado, el salón ----------
MAMP = mat('mampara', CURSO['mampara'], .7); ACE = mat('acento', CURSO['acento'], .45); NEGRO = mat('negro', (.01, .009, .008), .9)
caja(-.55, 1.02, -.5, 2.5, .05, 2.2, MAMP, .004); caja(.72, 1.02, -.5, .06, .075, 2.2, MARCO, .004)
for x in (-1.45, -.72, .02): caja(x, .992, -.5, .018, .012, 2.2, MARCO, .002)
caja(-.55, .90, .30, 2.4, .20, .022, MARCO, .003)
def libros(x0, x1, y, z, alto, colores):
    x = x0
    while x < x1:
        w = random.uniform(.018, .042); h = alto * random.uniform(.78, 1); caja(x + w / 2, y, z, w, .15, h, mat('l', random.choice(colores), .6), .002); x += w + .0015
LZ = -.12 if curso == 'algebra' else -.175
if escena == 'mesa':
    TONOS = [(.30, .05, .03), (.03, .12, .30), (.42, .22, .05), (.05, .16, .14), (.30, .26, .20)]
    libros(-.62, -.30, .72, 0, .20, TONOS)
    if curso in ('algebra', 'razonamiento-matematico'):
      for k, (x, y, l, m) in enumerate([(.30, .72, .085, ACE), (.395, .74, .085, MARCO), (.345, .735, .085, LATON)]): caja(x, y, 0 if k < 2 else .0855, l, l, l, m, .004, .12 * k - .1)
    torno([(0, 0), (.045, 0), (.047, .003), (.046, .095), (.043, .10), (.042, .095), (.042, .006), (0, .006)], ACE, LZ, .80)
    for k in range(7): a = k * .9; bpy.ops.mesh.primitive_cylinder_add(radius=.0034, depth=.19, location=(LZ + .018 * math.cos(a), .80 + .018 * math.sin(a), .10), rotation=(.16 * math.sin(a), .16 * math.cos(a), 0)); bpy.context.object.data.materials.append(mat('lz', random.choice([(.6, .3, .04), (.05, .2, .5), (.5, .06, .04)]), .4))
    libros(.10, .60, .90, .323, .20, TONOS); libros(-1.5, -.9, .90, .323, .20, TONOS)
    objeto(curso)
else:
    TONOS = [(.24, .035, .03), (.03, .13, .15), (.34, .20, .07), (.10, .06, .04), (.36, .32, .24), (.03, .05, .11)]
    libros(-.72, -.22, .74, 0, .235, TONOS); libros(.27, .62, .76, 0, .225, TONOS); libros(-1.5, .55, .90, .323, .21, TONOS)
    for k in range(3): caja(.02 + .004 * k, .74, .032 * k, .23 - .012 * k, .17, .030, mat('p', TONOS[k + 1], .6), .002, .08 * k - .06)
# Lámpara de mesa, prendida.
torno([(0, 0), (.06, 0), (.062, .006), (.012, .016), (.008, .03), (.008, .30), (0, .30)], LATON, -.86, .62)
PANT = mat('pantalla', (.55, .33, .15), .9, emite=(1, .50, .18), fuerza=1.5 if pase == 'base' else 0); torno([(.125, .27), (.085, .42)], PANT, -.86, .62)
caja(1.5, 3.4, -.9, 9, 8, .02, madera('piso', (.16, .08, .04), (.07, .032, .015), .35, .5), 0); caja(2.4, 7.3, -.9, 9, .1, 5, NEGRO, 0)
for x, y, c in ((1.55, 3.1, (.16, .018, .035)), (2.7, 4.5, (.17, .035, .012)), (3.7, 2.6, (.035, .03, .13))):  # los otros módulos
    caja(x, y, -.9, .95, .08, 1.75, mat('mm', c, .8), .01); caja(x, y - .45, -.9, .85, .6, .72, MARCO, .01)
FOCO = mat('foco', (0, 0, 0), 1, emite=(1, .58, .25), fuerza=26 if pase == 'base' else 0)
for x, y, z in ((1.2, 3.0, .92), (1.95, 3.9, .98), (2.55, 5.2, 1.0), (3.25, 4.2, 1.06), (1.65, 6.3, .95), (2.2, 6.6, .97)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.034, location=(x, y, z)); bpy.context.object.data.materials.append(FOCO)
    if pase == 'base': l = bpy.data.lights.new('p', 'POINT'); l.energy = 9; l.color = (1, .62, .32); l.shadow_soft_size = .06; o = bpy.data.objects.new('p', l); S.collection.objects.link(o); o.location = (x, y, z - .09)

# ---------- luces ----------
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; fondo = S.world.node_tree.nodes['Background']
fondo.inputs[0].default_value = (.35, .45, .75, 1); fondo.inputs[1].default_value = .008 if pase == 'base' else 0
if pase == 'base':
    l = bpy.data.lights.new('b', 'POINT'); l.energy = 5.2; l.color = (1, .60, .28); l.shadow_soft_size = .05; o = bpy.data.objects.new('b', l); S.collection.objects.link(o); o.location = (-.86, .62, .335)
    area((-1.1, .35, 1.0), (0, .05, 0), .5, 6.5, (1, .68, .40))             # cálida, de arriba a la izquierda
    area((1.7, .9, 1.3), (.2, .1, 0), 1.0, 5.0, (.46, .58, 1))              # cielo azul lila, de la derecha
    area((.0, -1.6, 1.5), (0, -.1, 0), 1.2, 1.6, (.75, .80, 1))             # relleno del lado del alumno
else:
    # La luz del holograma: la lente brilla y el volumen encendido alumbra lo que lo rodea. Se ve solo por lo que toca.
    for m in bpy.data.materials:
        b = m.node_tree and m.node_tree.nodes.get('Principled BSDF')
        if b: b.inputs['Emission Strength'].default_value = 0
    col = (.80, .92, 1)
    if escena == 'mesa':
        bpy.ops.mesh.primitive_cylinder_add(radius=.138, depth=.0006, location=(0, 0, .0152), vertices=96); o = bpy.context.object; m = mat('haz', (0, 0, 0), 1, emite=col, fuerza=1); o.data.materials.append(m); L = m.node_tree.links; b = m.node_tree.nodes['Principled BSDF']
        c = nodo(m, 'ShaderNodeTexCoord'); ln = nodo(m, 'ShaderNodeVectorMath', operation='LENGTH'); L.new(c.outputs['Object'], ln.inputs[0])
        r = nodo(m, 'ShaderNodeMapRange'); r.inputs['From Max'].default_value = .138; r.inputs['To Min'].default_value = .62; r.inputs['To Max'].default_value = .05; r.interpolation_type = 'SMOOTHERSTEP'; L.new(ln.outputs['Value'], r.inputs[0])
        w = nodo(m, 'ShaderNodeMath', operation='MULTIPLY'); w.inputs[1].default_value = 2 * math.pi / .0077; L.new(ln.outputs['Value'], w.inputs[0]); q = nodo(m, 'ShaderNodeMath', operation='SINE'); L.new(w.outputs[0], q.inputs[0])
        g = nodo(m, 'ShaderNodeMapRange'); g.inputs['From Min'].default_value = -1; g.inputs['To Min'].default_value = .45; g.inputs['To Max'].default_value = 1.1; L.new(q.outputs[0], g.inputs[0])
        t = nodo(m, 'ShaderNodeMath', operation='MULTIPLY'); L.new(r.outputs[0], t.inputs[0]); L.new(g.outputs[0], t.inputs[1]); L.new(t.outputs[0], b.inputs['Emission Strength'])
    else:
        area((0, 0, .16), (0, 0, 0), .22, .42, col)
    for z, w, r in ((.10, .32, .07), (.22, .30, .09)):
        l = bpy.data.lights.new('h', 'POINT'); l.energy = w; l.color = col; l.shadow_soft_size = r; l.use_shadow = True; o = bpy.data.objects.new('h', l); S.collection.objects.link(o); o.location = (0, 0, z); o.visible_camera = False

# ---------- cámara ----------
cam = bpy.data.cameras.new('c'); C = bpy.data.objects.new('c', cam); S.collection.objects.link(C); S.camera = C
cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24
if vista == 'celular':
    an, al = 780, 1690; centro = Vector((0, 0, .0)); d, incl = 1.22, math.radians(21); alto_m = .80; sx, sy = 0, .012
else:
    an, al = 1920, 1080; centro = Vector((0, 0, .0)); d, incl = 1.35, math.radians(19); alto_m = .70; sx, sy = .235, .20
C.location = centro + Vector((0, -d * math.cos(incl), d * math.sin(incl))); C.rotation_euler = (math.pi / 2 - incl, 0, 0)
cam.lens = 24 / (alto_m / d); cam.shift_x = sx; cam.shift_y = sy
cam.dof.use_dof = True; cam.dof.focus_distance = d; cam.dof.aperture_fstop = 1.9 if vista == 'celular' else 2.2
S.render.resolution_x, S.render.resolution_y = an, al; S.render.resolution_percentage = int(100 * escala)

S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = muestras; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.max_bounces = 6; S.cycles.caustics_reflective = False; S.cycles.caustics_refractive = False
S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .02
S.view_settings.view_transform = 'AgX' if pase == 'base' else 'Standard'; S.view_settings.look = 'AgX - Medium High Contrast' if pase == 'base' else 'None'
S.render.image_settings.file_format = 'PNG'; S.render.filepath = salida
json.dump({'pos': list(C.location), 'incl': incl, 'foco': cam.lens / 24, 'sx': sx, 'sy': sy, 'an': an, 'al': al}, open(f'out/cam-{vista}.json', 'w'))
bpy.ops.render.render(write_still=True)
