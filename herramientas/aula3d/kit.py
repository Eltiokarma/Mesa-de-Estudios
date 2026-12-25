"""Piezas de base del aula, en metros y con mallas livianas (salen de herramientas/sala3d/objetos.py).

mat · madera · caja · cil · esf · aro · vara · torno · texto · curva · pieza. Todas devuelven el objeto de Blender.
"""
import bpy, math, sys, os, argparse
from mathutils import Vector, Matrix

R = math.radians
_LUZ = dict(fisica='b9b4ff', quimica='93dcb8', algebra='9ccbff', aritmetica='f5c56f', geometria='ffb3bd', trigonometria='ffb58a',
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

def pon(o, m, bisel=0., suave=True, padre=None, seg=2):
    if m: o.data.materials.append(m)
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = R(40)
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
def cil(r, h, p=(0, 0, 0), m=None, rot=(0, 0, 0), bisel=.0, r2=None, v=24):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot, vertices=v); return pon(bpy.context.object, m, bisel)
def esf(r, p=(0, 0, 0), m=None, v=20):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=v, ring_count=max(6, v // 2)); return pon(bpy.context.object, m)
def aro(R1, r, p=(0, 0, 0), m=None, rot=(0, 0, 0), v=40, w=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1, minor_radius=r, location=p, rotation=rot, major_segments=v, minor_segments=w); return pon(bpy.context.object, m)
def vara(a, b, r, m, v=10):
    a, b = Vector(a), Vector(b); d = b - a
    o = cil(r, d.length, (a + b) / 2, m, v=v); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); return o
def torno(perfil, m, p=(0, 0, 0), pasos=32):
    """Sólido de revolución a partir de pares (radio, altura)."""
    import bmesh
    me = bpy.data.meshes.new('torno'); bm = bmesh.new(); vs = [bm.verts.new((r, 0, z)) for r, z in perfil]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=pasos, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('torno', me); o.location = p; bpy.context.scene.collection.objects.link(o); return pon(o, m)
def texto(s, tam, p, m, rot=(R(90), 0, 0), prof=.02, fuente=None):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = tam; c.extrude = prof; c.bevel_depth = 0; c.resolution_u = 3; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    if fuente: c.font = fuente
    o = bpy.data.objects.new('t', c); o.location = p; o.rotation_euler = rot; bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def curva(puntos, r, m, cerrada=False):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 1; s = c.splines.new('POLY'); s.points.add(len(puntos) - 1)
    for q, x in zip(s.points, puntos): q.co = (*x, 1)
    s.use_cyclic_u = cerrada; o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o

def pieza(o, nombre, eje=None):
    """Marca lo que se mueve en la app: sale aparte y gira o se corre alrededor de `eje` (por defecto, el origen del objeto)."""
    for q in (o if isinstance(o, (list, tuple)) else [o]):
        q['pieza'] = nombre
        if eje is not None: q['eje'] = eje
    return o
