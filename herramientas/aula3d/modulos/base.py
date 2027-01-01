"""Base de los módulos del aula: mallas hechas con código, sin modelos ni texturas de archivo.

Unidades en metros. En Blender: Z arriba, el frente del módulo mira a -Y y el origen está en el piso, al centro.
Cada objeto lleva tres marcas que viajan al celular como datos del vértice:
  tema  número de la unidad del catálogo que representa (o -1)
  mov   grupo que se mueve (0 = quieto)
  y del material: brillo y metal (el reflejo se calcula en vivo; el color y la luz van horneados).
"""
import bpy, bmesh, math, os, random, json
from mathutils import Vector, Matrix, Quaternion, Euler

R = math.radians
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..', '..'))
FUENTES = os.environ.get('AULA_FUENTES', os.path.expanduser('~/w/b3d'))
MOV = []          # [(nombre, pivote, eje)]
_estado = dict(tema=-1, mov=0, M=Matrix())

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

# ---------- Contexto: tema, grupo que se mueve y sitio ----------
class _ctx:
    def __init__(s, **k): s.k = k
    def __enter__(s): s.antes = dict(_estado); _estado.update(s.k)
    def __exit__(s, *a): _estado.update(s.antes)
def tema(i): return _ctx(tema=i)
def movil(nombre, pivote, eje=(0, 0, 1)):
    p = _estado['M'] @ Vector(pivote); e = (_estado['M'].to_3x3() @ Vector(eje)).normalized()
    MOV.append((nombre, tuple(p), tuple(e))); return _ctx(mov=len(MOV))
def en(p=(0, 0, 0), giro=0., esc=1., rot=None):
    """Todo lo que se arme dentro queda puesto en p, girado (grados, eje Z) y a escala."""
    m = Matrix.Translation(Vector(p)) @ (rot.to_4x4() if rot is not None else Matrix.Rotation(R(giro), 4, 'Z')) @ Matrix.Scale(esc, 4)
    return _ctx(M=_estado['M'] @ m)

# ---------- Materiales ----------
def mat(nombre, color=None, brillo=.25, metal=0., emi=0., vidrio=0.):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); c = lin(color)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = max(.08, .75 - .65 * brillo); b.inputs['Metallic'].default_value = metal * .62
    if emi: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emi
    if vidrio: b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = .02
    m['brillo'] = brillo; m['metal'] = metal; m['vidrio'] = vidrio; return m

def madera(nombre, a, b, brillo=.3, escala=1.):
    m = bpy.data.materials.get(nombre)
    if m: return m
    m = mat(nombre, a, brillo); t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); N = t.nodes.new; L = t.links.new
    at = N('ShaderNodeAttribute'); at.attribute_name = 'veta'; mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.1 * escala, 13 * escala, 13 * escala)
    ru = N('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = 1.4; ru.inputs['Detail'].default_value = 5; ru.inputs['Distortion'].default_value = .5
    rp = N('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = .3; e[1].position = .74; e[0].color = lin(b); e[1].color = lin(a)
    L(at.outputs['Vector'], mp.inputs['Vector']); L(mp.outputs['Vector'], ru.inputs['Vector']); L(ru.outputs[0], rp.inputs[0]); L(rp.outputs['Color'], p.inputs['Base Color']); return m

ROBLE = lambda: madera('roble', 'd9ad74', 'b98548')
CLARA = lambda: madera('clara', 'ecd0a0', 'd6b07a')
NOGAL = lambda: madera('nogal', '8a5a36', '5c3820')
LATON = lambda: mat('laton', 'e0ac55', .8, 1)
ACERO = lambda: mat('acero', 'd7dbe2', .9, 1)
NEGRO = lambda: mat('negro', '2b2830', .45)
BLANCO = lambda: mat('blanco', 'f7f1e6', .3)
HUESO = lambda: mat('hueso', 'eadfcd', .2)
NARANJA = lambda: mat('naranja', 'f08a24', .5)
HOJA = lambda: mat('hoja', '4f9a4a', .3)
def color(h, brillo=.4): return mat('c' + h, h, brillo)

# ---------- Mallas ----------
def cierra(bm, m, suave=38, veta=None, abierto=False):
    """bmesh → objeto, en el sitio y con las marcas del contexto."""
    me = bpy.data.meshes.new('m'); (None if abierto else bmesh.ops.recalc_face_normals(bm, faces=bm.faces)); (bmesh.ops.reverse_faces(bm, faces=bm.faces) if not abierto and bm.calc_volume(signed=True) < 0 else None); bm.to_mesh(me); bm.free()
    if m.name in ('roble', 'clara', 'nogal'):
        # la veta sigue el lado más largo de la pieza y cada pieza cae en otra parte de la tabla
        co = [v.co.copy() for v in me.vertices]; d = [max(c[i] for c in co) - min(c[i] for c in co) for i in range(3)]; k = veta if veta is not None else d.index(max(d)); o = Vector((random.random() * 40, random.random() * 9, random.random() * 9))
        a = me.attributes.new('veta', 'FLOAT_VECTOR', 'POINT')
        for i, c in enumerate(co): a.data[i].vector = Vector((c[k], c[(k + 1) % 3], c[(k + 2) % 3])) + o
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=R(suave)); me.materials.append(m)
    o = bpy.data.objects.new('m', me); o.matrix_world = _estado['M']; o['tema'] = _estado['tema']; o['mov'] = _estado['mov']; bpy.context.scene.collection.objects.link(o); return o

def _pone(bm, p=(0, 0, 0), rot=(0, 0, 0)):
    from mathutils import Euler
    bm.transform(Matrix.Translation(Vector(p)) @ Euler(rot).to_matrix().to_4x4()); return bm

def caja(t, p=(0, 0, 0), m=None, bisel=.012, rot=(0, 0, 0), seg=1, veta=None):
    """t = medidas; p = centro."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.transform(Matrix.Diagonal((*t, 1)))
    bisel = min(bisel, min(t) * .45)
    if bisel > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bisel, segments=seg, affect='EDGES', profile=.5)
    return cierra(_pone(bm, p, rot), m, 50, veta)

def torno(perfil, m, p=(0, 0, 0), rot=(0, 0, 0), v=24, suave=38, arco=360):
    """Gira pares (radio, altura) alrededor de Z."""
    bm = bmesh.new(); n = v if arco >= 360 else v + 1; F = []
    for r, z in perfil:
        F.append([bm.verts.new((0, 0, z))] if r < 1e-6 else [bm.verts.new((r * math.cos(R(arco) * k / v), r * math.sin(R(arco) * k / v), z)) for k in range(n)])
    for a, b in zip(F, F[1:]):
        for k in range(v if arco >= 360 else v):
            j = (k + 1) % n; q = [a[k] if len(a) > 1 else a[0], a[j] if len(a) > 1 else a[0], b[j] if len(b) > 1 else b[0], b[k] if len(b) > 1 else b[0]]
            q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    if arco < 360:
        for k in (0, n - 1):
            q = list(dict.fromkeys(f[k] if len(f) > 1 else f[0] for f in F))
            if len(q) > 2:
                try: bm.faces.new(q)
                except ValueError: pass
    return cierra(_pone(bm, p, rot), m, suave)

def cil(r, h, p=(0, 0, 0), m=None, rot=(0, 0, 0), bisel=.0, r2=None, v=18):
    """Cilindro o cono de centro p; bisel redondea los cantos."""
    r2 = r if r2 is None else r2; b = bisel; z = h / 2
    pf = [(0, -z), (r - b, -z)] + ([(r - b * .3, -z + b * .3), (r, -z + b)] if b else []) + ([(r2, z - b), (r2 - b * .3, z - b * .3)] if b else []) + [(max(r2 - b, 0), z), (0, z)]
    if not b: pf = [(0, -z), (r, -z), (r2, z), (0, z)]
    return torno(pf, m, p, rot, v)
def esf(r, p=(0, 0, 0), m=None, v=14, esc=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=v, v_segments=max(6, v // 2), radius=r); bm.transform(Matrix.Diagonal((*esc, 1))); return cierra(_pone(bm, p), m, 80)
def aro(R1, r, p=(0, 0, 0), m=None, rot=(0, 0, 0), v=28, w=6, arco=360):
    pf = [(R1 + r * math.cos(2 * math.pi * k / w), r * math.sin(2 * math.pi * k / w)) for k in range(w + 1)]
    bm = bmesh.new(); n = v if arco >= 360 else v + 1; F = [[bm.verts.new((q * math.cos(R(arco) * k / v), q * math.sin(R(arco) * k / v), z)) for q, z in pf[:-1]] for k in range(n)]
    for k in range(v):
        a, b = F[k], F[(k + 1) % n]
        for j in range(w): bm.faces.new((a[j], b[j], b[(j + 1) % w], a[(j + 1) % w]))
    if arco < 360: bm.faces.new(F[0]); bm.faces.new(F[-1])
    return cierra(_pone(bm, p, rot), m, 80)
def vara(a, b, r, m, v=8, r2=None):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y').to_euler(); return cil(r, d.length, (a + b) / 2, m, q, r2=r2, v=v)
def tubo(pts, r, m, v=6, cerrado=False):
    """Tubo por una lista de puntos, con marcos que no se tuercen."""
    P = [Vector(p) for p in pts]; n = len(P); bm = bmesh.new(); F = []; T = [(P[(i + 1) % n if cerrado else min(i + 1, n - 1)] - P[(i - 1) % n if cerrado else max(i - 1, 0)]).normalized() for i in range(n)]
    N = T[0].orthogonal().normalized()
    for i in range(n):
        N = (N - T[i] * N.dot(T[i])).normalized(); B = T[i].cross(N); F.append([bm.verts.new(P[i] + (N * math.cos(2 * math.pi * k / v) + B * math.sin(2 * math.pi * k / v)) * r) for k in range(v)])
    for i in range(n if cerrado else n - 1):
        a, b = F[i], F[(i + 1) % n]
        for k in range(v): bm.faces.new((a[k], a[(k + 1) % v], b[(k + 1) % v], b[k]))
    if not cerrado: bm.faces.new(F[0]); bm.faces.new(F[-1])
    return cierra(bm, m, 60)
def placa(pts, alto, m, p=(0, 0, 0), rot=(0, 0, 0), bisel=0., suave=30, huecos=()):
    """Contorno plano (x, y) levantado en Z desde 0 hasta alto. Los huecos son otros contornos."""
    bm = bmesh.new(); es = []
    for c in (pts, *huecos):
        vs = [bm.verts.new((x, y, 0)) for x, y in c]; es += [bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]
    if huecos: bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=es)
    else: bmesh.ops.contextual_create(bm, geom=es)
    r = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, vec=(0, 0, alto), verts=[g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)])
    if bisel:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); e = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > R(60)]; bmesh.ops.bevel(bm, geom=e, offset=bisel, segments=2, affect='EDGES', profile=.5)
    return cierra(_pone(bm, p, rot), m, suave)
def disco(n, r, g0=0): return [(r * math.cos(R(g0) + 2 * math.pi * k / n), r * math.sin(R(g0) + 2 * math.pi * k / n)) for k in range(n)]
def redondo(w, h, r, n=4):
    """Contorno de rectángulo con esquinas redondas, centrado."""
    o = []
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        o += [(cx + r * math.cos(R(a + 90 * k / n)), cy + r * math.sin(R(a + 90 * k / n))) for k in range(n + 1)]
    return o
_f = {}
def texto(s, tam, p=(0, 0, 0), m=None, rot=(R(90), 0, 0), prof=.01, peso=700, alin='CENTER', fino=2, bisel=0., alto='CENTER'):
    """Letra con volumen, Archivo. De frente al alumno si no se gira."""
    if peso not in _f: _f[peso] = bpy.data.fonts.load(f'{FUENTES}/Archivo-{peso}.ttf')
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = tam; c.extrude = prof; c.dimensions = '2D'; c.fill_mode = 'BOTH' if prof else 'FRONT'; c.bevel_depth = bisel; c.bevel_resolution = 1; c.align_x = alin; c.align_y = alto; c.font = _f[peso]; c.resolution_u = fino
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); bpy.data.curves.remove(c)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); return cierra(_pone(bm, p, rot), m, 30, abierto=not prof)
def raiz(tam, p, m, rot=(R(90), 0, 0), prof=.01, dentro='x'):
    """Signo de raíz dibujado: Archivo no lo trae."""
    t = tam; g = .1 * t
    with en(p, rot=Euler(rot).to_matrix()):
        placa([(-.62 * t, .02 * t), (-.5 * t, .12 * t), (-.3 * t, -.22 * t), (-.02 * t, .5 * t), (.55 * t, .5 * t), (.55 * t, .5 * t - g), (.05 * t, .5 * t - g), (-.27 * t, -.45 * t), (-.34 * t, -.45 * t), (-.5 * t, -.08 * t)], prof * 2, m, (0, 0, -prof))
        texto(dentro, t * .8, (.24 * t, -.08 * t, 0), m, (0, 0, 0), prof)

def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True); MOV.clear(); _f.clear(); _estado.update(tema=-1, mov=0, M=Matrix()); random.seed(7)

# ---------- Muebles que se repiten en más de un módulo ----------
def tarima(w, d, m, canto=None, r=.35, h=.06):
    """Piso propio del módulo."""
    placa(redondo(w, d, r, 8), h, m, bisel=.012)
def naranja(p, r=.05, hoja=True, v=10):
    esf(r, p, NARANJA(), v)
    if hoja: cil(r * .12, r * .3, (p[0], p[1], p[2] + r * 1.02), HOJA(), v=6)
def patas(w, d, h, r=.03, m=None, x0=0, y0=0, z0=0, abre=.0):
    for a in (-1, 1):
        for b in (-1, 1): vara((x0 + a * w / 2, y0 + b * d / 2, z0 + h), (x0 + a * (w / 2 + abre), y0 + b * (d / 2 + abre), z0), r, m, 12, r * .7)

def dejado(curso, x=-1.15, y=-1.0, h=.90):
    """Lo que alguien dejó en la mesa del curso hace un rato: su cuaderno abierto y una cosa suya. Todo bajito, para no tapar el holograma."""
    g = {'aritmetica': 12, 'algebra': -9, 'razonamiento-matematico': 24, 'razonamiento-verbal': -20, 'geometria': 7, 'trigonometria': -14, 'fisica': 16, 'quimica': -6}[curso]; pap = mat('papel', 'f4ecdc', .1); raya = mat('raya-c', '8fa6c4', .1)
    with en((x + .325, y - .1, h), g):
        for s in (-1, 1):
            caja((.1, .145, .008), (s * .05, 0, .006), pap, .003, (0, R(-s * 3), 0))
            for i in range(6): caja((.075 - .02 * (i % 3 == 2), .002, .0006), (s * .05, -.05 + .019 * i, .0108), raya, 0, (0, R(-s * 3), 0))
        vara((.035, -.05, .016), (.09, .06, .014), .0038, color('e0a42f'), 6, .0028)
    with en((x - .335, y + .06, h), g * -1.6):
        if curso == 'aritmetica':
            for i, (a, b, z) in enumerate(((0, 0, 0), (.004, .002, 1), (.052, .01, 0), (.02, .055, 0))): cil(.022, .007, (a, b, .0035 + z * .007), LATON(), v=14)
        elif curso == 'algebra':
            for i, (t, c) in enumerate(((.075, '4f9be8'), (.035, 'f2c14e'))): caja((t, .075 if i == 0 else .075, .008), (i * .062, 0, .004), color(c), .002)
            caja((.035, .035, .008), (.062, .062, .004), color('f2c14e'), .002)
        elif curso == 'razonamiento-matematico':
            for a, b, r in ((0, 0, 0), (.03, .068, 80)): caja((.028, .056, .009), (a, b, .0045), NEGRO(), .002, (0, 0, R(r)))
        elif curso == 'razonamiento-verbal':      # los lentes de quien estaba leyendo
            for a in (-.028, .028): aro(.022, .0022, (a, 0, .006), NEGRO(), v=18, w=4)
            vara((-.007, 0, .007), (.007, 0, .007), .0018, NEGRO(), 5); vara((-.05, 0, .005), (-.045, .07, .004), .0018, NEGRO(), 5); vara((.05, 0, .005), (.03, .06, .004), .0018, NEGRO(), 5)
        elif curso == 'geometria': placa([(-.05, -.05), (.06, -.05), (-.05, .06)], .004, color('ee7f95'), huecos=[[(-.03, -.03), (.015, -.03), (-.03, .015)]])
        elif curso == 'trigonometria': placa([(.055 * math.cos(R(a)), .055 * math.sin(R(a))) for a in range(0, 181, 15)], .003, color('f08a52'))
        elif curso == 'fisica':
            for a in (0, .034, .068): esf(.011, (a, .01 * (a > .05), .011), ACERO(), 10)
        elif curso == 'quimica': cil(.008, .11, (0, 0, .009), color('45c48f'), (R(90), 0, R(30)), v=10); cil(.0095, .016, (.03, -.052, .0095), NEGRO(), (R(90), 0, R(30)), v=10)

def recta(rx=0, ry=0, rz=0): return Euler((R(rx), R(ry), R(rz))).to_matrix()

ROBLE_M, HAYA_M = 'c99a5f', 'd9b98c'
def mesa_curso(estilo, x=-1.15, y=-1.0, h=.90, w=1.0, d=.74):
    """Mesa donde el salón pone el proyector. Tablero a 0,90 m, libre por encima. Los cursos parientes comparten estilo."""
    if estilo == 'meson':          # Aritmética y Álgebra: mesón de carpintero
        caja((w, d, .075), (x, y, h - .0375), ROBLE(), .014); caja((w - .14, d - .14, .09), (x, y, h - .12), NOGAL(), .008)
        for a in (-1, 1):
            for b in (-1, 1): caja((.085, .085, h - .1), (x + a * (w / 2 - .09), y + b * (d / 2 - .09), .06 + (h - .16) / 2), ROBLE(), .012)
        caja((w - .2, d - .2, .03), (x, y, .26), ROBLE(), .008)
    elif estilo == 'repisa':       # Razonamiento matemático y verbal: mesa redonda de lectura y juego
        cil(.5, .05, (x, y, h - .025), mat('repisa', 'b98a52', .3), bisel=.014, v=32); cil(.055, h - .16, (x, y, .08 + (h - .13) / 2), mat('repisa', 'b98a52', .3), v=16)
        torno([(0, .13), (.07, .13), (.1, .1), (.27, .075), (.3, .06), (0, .06)], mat('repisa', 'b98a52', .3), (x, y, 0), v=24)
    elif estilo == 'dibujo':       # Geometría y Trigonometría: mesa de dibujo con patas de latón
        H = madera('haya', 'd9b98c', 'c19d6d'); caja((w, d, .045), (x, y, h - .0225), H, .012); caja((w - .1, .05, .06), (x, y, .36), H, .008)
        for a in (-1, 1):
            for b in (-1, 1): vara((x + a * (w / 2 - .06), y + b * (d / 2 - .05), .06), (x + a * (w / 2 - .06), y - b * (d / 2 - .1), h - .04), .016, LATON())
    else:                          # Física y Química: mesa de laboratorio
        caja((w, d, .05), (x, y, h - .025), mat('tablero', '3a3530', .5), .01); 
        for a in (-1, 1):
            for b in (-1, 1): vara((x + a * (w / 2 - .06), y + b * (d / 2 - .06), .06), (x + a * (w / 2 - .06), y + b * (d / 2 - .06), h - .04), .02, ACERO())
            vara((x + a * (w / 2 - .06), y - d / 2 + .06, .24), (x + a * (w / 2 - .06), y + d / 2 - .06, .24), .012, ACERO())
        vara((x - w / 2 + .06, y, .24), (x + w / 2 - .06, y, .24), .012, ACERO())

def unidades(curso):
    """[(id corto, rama)] en el orden del catálogo: de aquí sale el número de cada tema."""
    c = next((c for c in json.load(open(os.path.join(RAIZ, 'app', 'datos', 'catalogo.json')))['cursos'] if c['id'] == curso), {'ramas': [], 'unidades': []}); r = {u: k for k, x in enumerate(c['ramas']) for u in x['unidades']}
    return [(u['id'].split('.')[1], r[u['id']]) for u in c['unidades']]
def orden(curso):
    """id corto → número de la unidad en el catálogo."""
    return {u: i for i, (u, _) in enumerate(unidades(curso))}

def foco(p, hacia, energia, col='ffdca8', tam=.6):
    """Lámpara propia del módulo: solo existe para el horneado. Las de relleno (arriba, sin lámpara a la vista) van a un quinto:
    la luz del curso la da su foco del tijeral (luz.py), y una luz que no se explica sobra."""
    if p[2] > 2.8: energia *= .2
    l = bpy.data.lights.new('foco', 'AREA'); l.energy = energia; l.size = tam; l.color = lin(col)[:3]; o = bpy.data.objects.new('foco', l); bpy.context.scene.collection.objects.link(o); o.matrix_world = _estado['M'] @ Matrix.Translation(Vector(p)) @ (Vector(hacia) - Vector(p)).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
def foquitos(pts, r=.032):
    """Guirnalda: cable y focos encendidos."""
    tubo(pts, .006, NEGRO(), 4)
    for p in pts[1:-1:2]: cil(.014, .03, (p[0], p[1], p[2] - .02), LATON(), v=6); esf(r, (p[0], p[1], p[2] - .058), mat('foquito', 'ffd993', .2, emi=5), 8)
def engranaje(r, n, alto, m, p=(0, 0, 0), rot=(0, 0, 0), hueco=.45, fase=0., diente=.2):
    """Rueda dentada; el paso (2πr/n) tiene que ser igual en las que engranan."""
    h = 2 * math.pi * r / n * .32; pts = []
    for k in range(n):
        a = 2 * math.pi * (k + fase) / n; w = 2 * math.pi / n
        for da, q in ((-.29, r - h), (-.17, r + h), (.17, r + h), (.29, r - h)): pts.append(((q) * math.cos(a + da * w), q * math.sin(a + da * w)))
    H = [disco(max(12, n), r * hueco)] if hueco else []; return placa(pts, alto, m, p, rot, huecos=H)
def flecha(a, b, r, m, punta=3.2, v=8):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); c = b - d * r * punta * 2; vara(a, c, r, m, v); vara(c, b, r * punta, m, v + 2, 0.0001)
def peon(p, h, m, v=12):
    """Ficha de juego propia: base, cuerpo y cabeza."""
    k = h; torno([(0, 0), (.2 * k, 0), (.21 * k, .05 * k), (.15 * k, .13 * k), (.07 * k, .5 * k), (.12 * k, .56 * k), (.06 * k, .6 * k), (0, .62 * k)], m, p, v=v); esf(.155 * k, (p[0], p[1], p[2] + .76 * k), m, v)
def ficha(u, p, m, letra=None, tam=None, g=0, mt=None):
    """Bloque con letra o número al frente."""
    with en(p, g): 
        caja((u, u * .6, u), (0, 0, 0), m, u * .1)
        if letra: texto(letra, tam or u * .8, (0, -u * .3 - .002, 0), mt or BLANCO(), prof=.004)
