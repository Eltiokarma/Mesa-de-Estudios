"""Mira lo ya horneado como lo verá la app (sin luces: solo textura), para revisar sin navegador.

    python mirar.py <salida.png> <ancho> <alto> <x,y,z,ax,ay,az,campo vertical> <pieza[@curso]=carpeta> ...
Coordenadas de Blender. Con @curso la pieza se pone en el sitio de ese módulo.
"""
import bpy, sys, os, json, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import plano
from mathutils import Vector, Matrix
def modulo(base, M, f):
    """El formato comprimido de los módulos (horno_modulo.py)."""
    import gzip
    b = np.frombuffer(gzip.decompress(open(base + '.bin', 'rb').read()), np.uint8).astype(np.int64); n, k = f['vertices'], f['indices']; cs = []
    for i in range(8): m = n if i < 7 else k; p = i * 2 * n; z = b[p:p + m] | b[p + m:p + 2 * m] << 8; z = z | b[p + 2 * m:p + 3 * m] << 16 if i == 7 else z; cs.append(np.cumsum(np.where(z & 1, -(z + 1) // 2, z // 2)))
    P = np.stack(cs[:3], 1) * f['esc'] + np.array(f['min']); vs = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).tolist(); U = np.stack(cs[3:5], 1) / 4095; tri = cs[7][:f['opaco']].reshape(-1, 3)
    mt = bpy.data.materials.new(base); mt.use_nodes = True; t = mt.node_tree; t.nodes.clear(); q = t.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(base + ('-lejos.webp' if os.environ.get('LEJOS') else '.webp')); e = t.nodes.new('ShaderNodeEmission'); g = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(q.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], g.inputs[0])
    me = bpy.data.meshes.new('m'); me.from_pydata(vs, [], tri.tolist()); u = me.uv_layers.new(); u.data.foreach_set('uv', U[tri.ravel()].astype(np.float32).ravel()); me.materials.append(mt); o = bpy.data.objects.new('m', me); o.matrix_world = M; bpy.context.scene.collection.objects.link(o)
def cargar(base, M):
    f = json.load(open(base + '.json'))
    if 'temas' in f: return modulo(base, M, f)
    b = open(base + '.bin', 'rb').read(); n = f['v']; P = np.frombuffer(b, '<u2', n * 3).reshape(-1, 3) * f['esc'] + np.array(f['min']); U = np.frombuffer(b, '<u2', n * 2, n * 6).reshape(-1, 2) / 65535
    I = np.frombuffer(b, '<u2' if f['corto'] else '<u4', f['i'], n * 10); vs = [(p[0], -p[2], p[1]) for p in P]; mt = bpy.data.materials.new(base); mt.use_nodes = True; t = mt.node_tree; t.nodes.clear()
    q = t.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(base + '.webp'); e = t.nodes.new('ShaderNodeEmission'); g = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(q.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], g.inputs[0])
    for p in f['partes']:
        if p['n'] and p['n'] in os.environ.get('SIN', '').split(','): continue
        tri = (I[p['i0']:p['i0'] + p['i']].astype(int) + p['v0']).reshape(-1, 3); me = bpy.data.meshes.new('m'); me.from_pydata(vs, [], tri.tolist()); u = me.uv_layers.new(); u.data.foreach_set('uv', U[tri.ravel()].astype(np.float32).ravel()); me.materials.append(mt); o = bpy.data.objects.new('m', me); o.matrix_world = M; bpy.context.scene.collection.objects.link(o)
def piso(car):
    me = bpy.data.meshes.new('piso'); w, l = plano.ANCHO / 2, plano.LARGO; me.from_pydata([(-w, 0, 0), (w, 0, 0), (w, l, 0), (-w, l, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); mt = bpy.data.materials.new('piso'); mt.use_nodes = True; t = mt.node_tree; t.nodes.clear(); L = t.links.new
    a = t.nodes.new('ShaderNodeTexImage'); a.image = bpy.data.images.load(f'{car}/aula-piso.webp'); b = t.nodes.new('ShaderNodeTexImage'); b.image = bpy.data.images.load(f'{car}/loseta.webp'); b.image.colorspace_settings.name = 'Non-Color'; g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs['Scale'].default_value = .5; L(g.outputs['Position'], s.inputs[0]); L(s.outputs[0], b.inputs[0])
    m = t.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; m.clamp_result = False; L(a.outputs[0], m.inputs[6]); L(b.outputs[0], m.inputs[7]); e = t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = 2; L(m.outputs[2], e.inputs[0]); q = t.nodes.new('ShaderNodeOutputMaterial'); L(e.outputs[0], q.inputs[0]); me.materials.append(mt); bpy.context.scene.collection.objects.link(bpy.data.objects.new('piso', me))
def sombra(M):
    """La sombra de contacto de la tarima, como la pone app/sala/aula.js."""
    x, y = (np.arange(270) + .5) / 50 - 2.7, (np.arange(220) + .5) / 50 - 2.2; X, Y = np.meshgrid(x, y); dx, dy = np.maximum(np.abs(X) - 2.14, 0), np.maximum(np.abs(Y) - 1.64, 0); d = np.hypot(dx, dy)
    im = bpy.data.images.get('sombra') or bpy.data.images.new('sombra', 270, 220, alpha=True, float_buffer=True); a = .85 * np.exp(-(d / .2) ** 2) if not im.get('ok') else None
    if a is not None: im.pixels.foreach_set(np.stack([np.full_like(a, .01), np.full_like(a, .003), np.full_like(a, .001), a], 2).astype(np.float32).ravel()); im['ok'] = 1
    me = bpy.data.meshes.new('so'); me.from_pydata([(-2.7, -2.2, .006), (2.7, -2.2, .006), (2.7, 2.2, .006), (-2.7, 2.2, .006)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); mt = bpy.data.materials.new('so'); mt.use_nodes = True; t = mt.node_tree; t.nodes.clear()
    q = t.nodes.new('ShaderNodeTexImage'); q.image = im; e = t.nodes.new('ShaderNodeEmission'); tr = t.nodes.new('ShaderNodeBsdfTransparent'); m = t.nodes.new('ShaderNodeMixShader'); g = t.nodes.new('ShaderNodeOutputMaterial'); L = t.links.new; e.inputs[0].default_value = (.01, .003, .001, 1); L(q.outputs[1], m.inputs[0]); L(tr.outputs[0], m.inputs[1]); L(e.outputs[0], m.inputs[2]); L(m.outputs[0], g.inputs[0]); me.materials.append(mt); o = bpy.data.objects.new('so', me); o.matrix_world = M; bpy.context.scene.collection.objects.link(o)
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; sal, w, h, ojo = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [float(x) for x in sys.argv[4].split(',')]
for x in sys.argv[5:]:
    n, car = x.split('='); n, _, c = n.partition('@'); c = c or (n if n in plano.PALETA else ''); M = Matrix.Identity(4)
    if c: X, Y, G = plano.sitio(c); M = Matrix.Translation((X, Y, 0)) @ Matrix.Rotation(math.radians(G), 4, 'Z')
    if n == 'mesa' and not c: M = Matrix.Translation((*plano.MESA, 0))
    cargar(f'{car}/{n}', M)
    if c: sombra(M)
    if n == 'aula': piso(car)
c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(c); s.camera = c; c.location = ojo[:3]; c.rotation_euler = (Vector(ojo[3:6]) - c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.sensor_fit = 'VERTICAL'; c.data.angle = math.radians(ojo[6]); c.data.shift_y = -float(os.environ.get('CORRE', 0)); c.data.clip_start = .05
s.render.engine = 'CYCLES'; s.cycles.samples = 8; s.cycles.max_bounces = 0; s.cycles.transparent_max_bounces = 8; s.cycles.use_denoising = False; s.view_settings.view_transform = 'Standard'; s.render.resolution_x, s.render.resolution_y = w, h; s.render.filepath = os.path.abspath(sal); bpy.ops.render.render(write_still=True)
