"""Objetos de la sala: uno por curso, armados con código en Blender (paquete bpy de PyPI). Sin modelos ni texturas de archivo.

    python objetos.py <curso|todos> <carpeta> [--cuadros 24] [--lado 420] [--muestras 40] [--solo 0,6]

Escribe <carpeta>/<curso>-00.png … con fondo transparente: una vuelta completa alrededor del eje vertical.
"""
import bpy, math, sys, os, argparse
from mathutils import Vector, Matrix

R = math.radians
LUZ = dict(fisica='b9b4ff', quimica='93dcb8', algebra='9ccbff', aritmetica='f5c56f', geometria='ffb3bd', trigonometria='ffb58a',
           **{'razonamiento-matematico': 'e8dc7a', 'razonamiento-verbal': '86dbe0'})

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def mat(nombre, color, metal=0., rug=.4, trans=0., ior=1.45, emi=0., barniz=0., sub=0.):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    c = lin(color)
    b.inputs['Base Color'].default_value = c; b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rug
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = barniz; b.inputs['Coat Roughness'].default_value = .12
    b.inputs['Subsurface Weight'].default_value = sub
    if emi: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emi
    return m

def madera(nombre, a, b, escala=3., rug=.38):
    """Veta hecha con ruido estirado: sin imagen."""
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = mat(nombre, a, rug=rug, barniz=.35); t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    co = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (escala, escala * 9, escala * 9)
    ru = t.nodes.new('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = 1.6; ru.inputs['Detail'].default_value = 6; ru.inputs['Distortion'].default_value = .6
    rp = t.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .32; rp.color_ramp.elements[1].position = .72
    rp.color_ramp.elements[0].color = lin(b); rp.color_ramp.elements[1].color = lin(a)
    t.links.new(co.outputs['Object'], mp.inputs['Vector']); t.links.new(mp.outputs['Vector'], ru.inputs['Vector'])
    t.links.new(ru.outputs['Fac'] if 'Fac' in ru.outputs else ru.outputs[0], rp.inputs[0]); t.links.new(rp.outputs['Color'], p.inputs['Base Color'])
    return m

LATON = lambda: mat('laton', 'd9a653', 1, .24)
ACERO = lambda: mat('acero', 'd9dce2', 1, .12)
NEGRO = lambda: mat('negro', '26221f', 0, .35, barniz=.4)
YESO = lambda: mat('yeso', 'efe6da', 0, .7, sub=.05)
VIDRIO = lambda: mat('vidrio', 'ffffff', 0, .02, trans=1, ior=1.45)
NOGAL = lambda: madera('nogal', '8a5a34', '4a2a16')
ROBLE = lambda: madera('roble', 'c99a5f', '8f6233')

def pon(o, m, bisel=0., suave=True, padre=None):
    if m: o.data.materials.append(m)
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = R(40)
    if suave and o.type == 'MESH':
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); 
        try:
            o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_auto_smooth(angle=R(35))
        except Exception: pass
    if padre: o.parent = padre
    return o

def caja(t, p=(0, 0, 0), m=None, bisel=.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = t
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return pon(o, m, bisel)
def cil(r, h, p=(0, 0, 0), m=None, rot=(0, 0, 0), bisel=.0, r2=None, v=64):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot, vertices=v); return pon(bpy.context.object, m, bisel)
def esf(r, p=(0, 0, 0), m=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=48, ring_count=24); return pon(bpy.context.object, m)
def aro(R1, r, p=(0, 0, 0), m=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1, minor_radius=r, location=p, rotation=rot, major_segments=96, minor_segments=20); return pon(bpy.context.object, m)
def vara(a, b, r, m):
    a, b = Vector(a), Vector(b); d = b - a
    o = cil(r, d.length, (a + b) / 2, m, v=24); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o
def torno(perfil, m, p=(0, 0, 0), pasos=96):
    """Sólido de revolución a partir de pares (radio, altura)."""
    import bmesh
    me = bpy.data.meshes.new('torno'); bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in perfil]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=pasos, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('torno', me); o.location = p; bpy.context.scene.collection.objects.link(o); return pon(o, m)
def texto(s, tam, p, m, rot=(R(90), 0, 0), prof=.05, fuente=None):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = tam; c.extrude = prof; c.bevel_depth = .006; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    if fuente: c.font = fuente
    o = bpy.data.objects.new('t', c); o.location = p; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def curva(puntos, r, m, cerrada=False):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; s = c.splines.new('POLY'); s.points.add(len(puntos) - 1)
    for q, x in zip(s.points, puntos): q.co = (*x, 1)
    s.use_cyclic_u = cerrada; o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def peana(r=.92, m=None):
    cil(r, .1, (0, 0, .05), m or NOGAL(), bisel=.03, v=96); aro(r - .02, .012, (0, 0, .1), LATON())

# ---------- Los ocho ----------
def fisica():
    # Cuna de Newton: la bola levantada guarda la energía que pasa por las otras.
    caja((1.7, .95, .12), (0, 0, .06), NOGAL(), .04); L = LATON(); A = ACERO(); z = 1.62
    for y in (-.38, .38):
        for x in (-.74, .74): vara((x, y, .1), (x, y, z), .028, L); esf(.028, (x, y, z), L)
        vara((-.74, y, z), (.74, y, z), .028, L)
    r = .155; largo = 1.12
    for i in range(5):
        x0 = (i - 2) * 2 * r; a = R(38) if i == 4 else 0
        c = (x0 + largo * math.sin(a), 0, z - largo * math.cos(a)); esf(r - .001, c, A)
        for y in (-.38, .38): vara((x0, y, z), (c[0] - .0, 0, c[2] + r * .92), .006, mat('hilo', 'f2ede4', 0, .5))
def quimica():
    # Matraz con su líquido y una molécula de etanol en bolas y varillas.
    peana(.95, NEGRO())
    g = .03; ex = [(0, .11), (.56, .11), (.6, .14), (.6, .2), (.2, .98), (.17, 1.06), (.17, 1.42), (.215, 1.46), (.215, 1.49)]
    inn = [(.185, 1.49), (.17 - g, 1.42), (.17 - g, 1.06), (.2 - g, .97), (.6 - g, .2), (.54, .145), (0, .145)]
    m = torno(ex + inn, VIDRIO(), (-.24, .05, 0))
    lq = [(0, .15), (.535, .15), (.565, .2), (.355, .62), (0, .62)]
    torno(lq, mat('liquido', '35c08a', 0, .05, trans=.75, ior=1.33, emi=.25), (-.24, .05, 0))
    for x, y, z, r in ((-.1, -.1, .4, .035), (-.4, .0, .3, .025), (-.2, .1, .5, .03), (-.3, -.15, .52, .02)): esf(r, (x, y, z), VIDRIO())
    C, O, H = mat('C', '3a3a40', 0, .3, barniz=.6), mat('O', 'e0564a', 0, .3, barniz=.6), mat('H', 'f3efe8', 0, .35, barniz=.4)
    base = Vector((.62, -.18, .62)); at = [((0, 0, 0), .15, C), ((.24, .02, .2), .15, C), ((.18, 0, .52), .14, O), ((-.17, -.17, .02), .095, H), ((-.1, .2, .06), .095, H), ((.08, -.02, -.25), .095, H), ((.42, -.17, .13), .095, H), ((.42, .19, .15), .095, H), ((.38, .02, .62), .095, H)]
    for p, r, mm in at: esf(r, base + Vector(p), mm)
    for i, j in ((0, 1), (1, 2), (0, 3), (0, 4), (0, 5), (1, 6), (1, 7), (2, 8)): vara(base + Vector(at[i][0]), base + Vector(at[j][0]), .035, mat('enlace', 'bfb8ad', 0, .4))
    vara(base + Vector((.08, -.02, -.25)), (.7, -.2, .1), .012, LATON())
def algebra():
    # Balanza en equilibrio: la caja x vale lo mismo que las tres pesas.
    L = LATON(); peana(.7); cil(.2, .08, (0, 0, .14), L, bisel=.02); cil(.045, 1.35, (0, 0, .8), L); esf(.09, (0, 0, 1.5), L); cil(.075, .05, (0, 0, .5), L, bisel=.01)
    vara((-.86, 0, 1.4), (.86, 0, 1.4), .03, L); vara((0, -.05, 1.4), (0, -.05, 1.16), .012, mat('aguja', 'e0564a', 0, .4))
    for s in (-1, 1):
        x = .86 * s; esf(.045, (x, 0, 1.4), L); z = .62
        for k in range(3):
            a = R(90 + 120 * k); vara((x, 0, 1.38), (x + .38 * math.cos(a), .38 * math.sin(a), z), .006, L)
        torno([(0, z - .1), (.2, z - .085), (.34, z - .04), (.4, z), (.385, z + .005), (.32, z - .025), (.19, z - .065), (0, z - .08)], L, (x, 0, 0))
    caja((.36, .36, .36), (-.86, 0, .73), mat('caja-x', '3f7fd6', 0, .32, barniz=.6), .035); B = mat('blanco', 'fbf7ef', 0, .4)
    for a in (0, 90, 180, 270): texto('x', .34, (-.86 + .182 * math.sin(R(a)), -.182 * math.cos(R(a)), .755), B, (R(90), 0, R(a)), .008)
    for k in range(3): a = R(30 + 120 * k); P = mat('pesa', 'e9e2d6', 0, .3, barniz=.6); esf(.13, (.86 + .16 * math.cos(a), .16 * math.sin(a), .67), P)
def aritmetica():
    # Ábaco de diez: el valor depende de la fila.
    N = NOGAL(); w, h = 1.6, 1.42; z0 = .12
    caja((1.75, .5, .1), (0, 0, .05), N, .03)
    for x in (-w / 2, w / 2): caja((.11, .16, h), (x, 0, z0 + h / 2), N, .03)
    for z in (z0 + .05, z0 + h): caja((w + .11, .16, .11), (0, 0, z), N, .03)
    cols = ['e39a3b', 'd9574c', 'f0e6d6', '3f9b8f', '6a5acd']; izq = [3, 5, 2, 7, 4]
    for i in range(5):
        z = z0 + .24 + i * .235; vara((-w / 2, 0, z), (w / 2, 0, z), .014, LATON()); m = mat(f'cuenta{i}', cols[i], 0, .28, barniz=.7)
        for k in range(10):
            x = -w / 2 + .13 + k * .118 if k < izq[i] else w / 2 - .13 - (9 - k) * .118
            torno([(.018, -.054), (.06, -.05), (.1, -.018), (.1, .018), (.06, .05), (.018, .054)], m, (x, 0, z), 32).rotation_euler = (0, R(90), 0)
def geometria():
    # Dodecaedro de latón con la esfera que toca todas sus caras.
    peana(.62); cil(.03, .2, (0, 0, .2), LATON()); f = (1 + 5 ** .5) / 2; V = []
    for a in (-1, 1):
        for b in (-1, 1):
            V += [(a / f, 0, b * f), (0, b * f, a / f) if 0 else (0, a / f, b * f)[::1], (a * f, b / f, 0)]
            for c in (-1, 1): V.append((a, b, c))
    V = [Vector(v) for v in V]
    # vértices del dodecaedro: (±1,±1,±1), (0,±1/f,±f), (±1/f,±f,0), (±f,0,±1/f)
    V = [Vector((a, b, c)) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    for a in (-1, 1):
        for b in (-1, 1): V += [Vector((0, a / f, b * f)), Vector((a / f, b * f, 0)), Vector((a * f, 0, b / f))]
    e = 2 / f; k = .44; rot = Matrix.Rotation(R(31.7), 3, 'X'); c0 = Vector((0, 0, 1.02)); P = [rot @ v * k + c0 for v in V]
    for i in range(20):
        esf(.045, P[i], LATON())
        for j in range(i): 
            if abs((V[i] - V[j]).length - e) < .01: vara(P[i], P[j], .026, LATON())
    inr = k * f * f / math.sqrt(3 - f) if 0 else k * 1.309 * (2 / f) * .8506508 / .8506508
    inr = k * e * 1.113516
    esf(inr - .03, c0, mat('esfera', 'e98a97', 0, .3, barniz=.7))
def trigonometria():
    # Circunferencia de radio 1: el triángulo da el coseno y el seno.
    peana(.8); L = LATON(); c = Vector((0, 0, 1.02)); r = .82
    vara((0, 0, .1), (0, 0, c.z - r), .05, L); aro(r, .034, c, L, (R(90), 0, 0))
    for k in range(24):
        a = R(15 * k); q = Vector((math.cos(a), 0, math.sin(a))); vara(c + q * (r - (.12 if k % 6 == 0 else .07)), c + q * r, .009, L)
    vara(c - Vector((r, 0, 0)), c + Vector((r, 0, 0)), .01, L); vara(c - Vector((0, 0, r)), c + Vector((0, 0, r)), .01, L)
    a = R(40); q = Vector((r * math.cos(a), 0, r * math.sin(a))); p = c + q
    import bmesh
    me = bpy.data.meshes.new('tri'); bm = bmesh.new(); g = .035
    ab = [[bm.verts.new(v + Vector((0, y, 0))) for v in (c, c + Vector((q.x, 0, 0)), p)] for y in (-g, g)]
    bm.faces.new(ab[0]); bm.faces.new(ab[1][::-1])
    for i in range(3): j = (i + 1) % 3; bm.faces.new((ab[0][j], ab[0][i], ab[1][i], ab[1][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('tri', me); bpy.context.scene.collection.objects.link(o); pon(o, mat('tri', 'f08a52', 0, .3, barniz=.6), .01, False)
    vara(c, p, .03, ACERO()); esf(.075, p, mat('punto', 'fbf1e4', 0, .3, barniz=.6)); esf(.05, c, L)
    curva([c + Vector((.24 * math.cos(R(t)), -.05, .24 * math.sin(R(t)))) for t in range(0, 41, 4)], .014, mat('ang', 'fbf1e4', 0, .4))
def rm():
    # Cubo armado con siete piezas; una está a medio sacar.
    peana(.95, NEGRO()); S = [[0, 0, 1], [0, 2, 1], [0, 2, 2], [3, 2, 4], [3, 3, 4], [5, 2, 4], [3, 5, 5], [6, 6, 4], [6, 6, 5]]
    # cada celda (x + 3y, z) dice a qué pieza pertenece; la 6 sale hacia arriba y al frente
    cols = ['e8c94a', 'd9574c', '3f9b8f', '6a86d8', 'e39a3b', 'f0e6d6', '8d6cc9']; u = .36
    for y in range(3):
        for x in range(3):
            for z in range(3):
                k = S[z * 3 + y][x]; d = Vector((-.0, -.34, .0)) if False else Vector((0, 0, 0))
                if k == 6: d = Vector((-.12, -.1, .3))
                caja((u * .985,) * 3, Vector(((x - 1) * u, (y - 1) * u, .12 + u / 2 + z * u)) + d, mat(f'pz{k}', cols[k], 0, .36, barniz=.5), .03)
def rv():
    # Libro abierto del que salen letras y signos.
    import bmesh
    T = mat('tapa', '1f7a80', 0, .45); H = mat('hoja', 'f6efe2', 0, .75)
    for s in (-1, 1):
        o = caja((.98, 1.28, .04), (s * .5, 0, .14), T, .012, (0, R(-s * 7), 0))
        me = bpy.data.meshes.new('h'); bm = bmesh.new(); n = 20; filas = []
        for i in range(n + 1):
            t = i / n; x = s * t * .93; z = .2 + .2 * math.sin(math.pi * min(1, t * 1.15)) * (1 - .55 * t) + .09 * t
            filas.append([bm.verts.new((x, y, zz)) for y in (-.6, .6) for zz in (z, .17 + .1 * t)])
        for a, b in zip(filas, filas[1:]):
            for i, j in ((0, 2), (2, 3), (3, 1), (1, 0)): bm.faces.new((a[i], a[j], b[j], b[i]))
        bm.faces.new(filas[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new('h', me); bpy.context.scene.collection.objects.link(o); pon(o, H)
        for k in range(8):
            y = .46 - k * .13; pts = []
            for i in range(3, 18 - (5 if k == 7 else 0)):
                t = i / n; pts.append((s * t * .93, y, .207 + .2 * math.sin(math.pi * min(1, t * 1.15)) * (1 - .55 * t) + .09 * t))
            curva(pts, .009, mat('renglon', '6d6257', 0, .8))
    f = bpy.data.fonts.load(FUENTE) if FUENTE else None
    cs = [mat('l1', 'f0b35a', 0, .3, barniz=.6), mat('l2', '58c3c9', 0, .3, barniz=.6), mat('l3', 'f6efe2', 0, .35, barniz=.5), mat('l4', 'e2705f', 0, .3, barniz=.6)]
    for s, t, p, r, m in (('ñ', .62, (-.34, -.05, .86), -8, 0), ('a', .52, (.3, .1, .78), 10, 1), ('¿', .46, (-.05, .05, 1.3), 6, 3), ('?', .46, (.52, 0, 1.28), -10, 3), ('é', .4, (-.62, .12, 1.36), 12, 2)):
        texto(s, t, p, cs[m], (R(90), R(-r), 0), .06, f)

FUENTE = next((p for p in ('/usr/share/fonts/truetype/inter/Inter-Bold.ttf', '/usr/share/fonts/opentype/inter/Inter-Bold.otf') if os.path.exists(p)), '')
# Ángulo del primer cuadro. La balanza va de frente: girada, la perspectiva hace ver un platillo más bajo.
INICIO = {'algebra': 0, 'trigonometria': -14, 'razonamiento-verbal': -12}
OBJ = {'fisica': fisica, 'quimica': quimica, 'algebra': algebra, 'aritmetica': aritmetica, 'geometria': geometria, 'trigonometria': trigonometria, 'razonamiento-matematico': rm, 'razonamiento-verbal': rv}

def area(p, a, e, t, col=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.shape = 'DISK'; l.size = t; l.color = col[:3]
    o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o

def estudio(curso, lado, muestras):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = muestras; s.cycles.use_denoising = True; s.cycles.max_bounces = 8
    s.cycles.transparent_max_bounces = 8; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03; s.render.film_transparent = True; s.cycles.film_transparent_glass = True
    s.render.use_persistent_data = True; s.render.resolution_x = s.render.resolution_y = lado; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast' ; s.view_settings.exposure = .35
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); L = lin(LUZ[curso])
    bg.inputs[0].default_value = (L[0] * .5 + .25, L[1] * .5 + .25, L[2] * .5 + .25, 1); bg.inputs[1].default_value = .35
    area((-3.2, -3.4, 4.6), (0, 0, .8), 420, 2.2, (1, .93, .84)); area((3.6, 1.8, 2.6), (0, 0, 1), 260, 1.6, L); area((-2.8, 3, 1.6), (0, 0, 1), 160, 1.6, L); area((2.6, -4, 1.2), (0, 0, .8), 60, 3, (1, 1, 1))
    c = bpy.data.cameras.new('c'); c.lens = 98; o = bpy.data.objects.new('c', c); d = 7.1; al = R(14); t = Vector((0, 0, .86))
    o.location = t + Vector((0, -d * math.cos(al), d * math.sin(al))); o.rotation_euler = (t - o.location).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); s.camera = o; c.sensor_width = 36
    return s

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('curso'); a.add_argument('salida'); a.add_argument('--cuadros', type=int, default=24); a.add_argument('--lado', type=int, default=420)
    a.add_argument('--muestras', type=int, default=40); a.add_argument('--solo', default=''); q = a.parse_args(); os.makedirs(q.salida, exist_ok=True)
    for cur in (OBJ if q.curso == 'todos' else q.curso.split(',')):
        bpy.ops.wm.read_factory_settings(use_empty=True); OBJ[cur]()
        eje = bpy.data.objects.new('eje', None); bpy.context.scene.collection.objects.link(eje)
        for o in list(bpy.context.scene.objects):
            if o is not eje and o.parent is None: o.parent = eje
            # la bola levantada de la cuna corre el centro de giro
            if cur == 'fisica' and o.parent is eje: o.location.x -= .28
        s = estudio(cur, q.lado, q.muestras)
        for k in ([int(x) for x in q.solo.split(',')] if q.solo else range(q.cuadros)):
            eje.rotation_euler = (0, 0, R(INICIO.get(cur, -20) + 360 * k / q.cuadros)); s.render.filepath = os.path.join(q.salida, f'{cur}-{k:02d}.png'); bpy.ops.render.render(write_still=True)
