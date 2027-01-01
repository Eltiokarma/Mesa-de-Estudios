"""El horno del aula: arma una pieza en Blender, le hornea la luz de Cycles en una textura y la exporta liviana.

    python horno.py <aula|aula-letras|patio|mesa> <carpeta> [--lado 1024] [--muestras 96] [--rapido] [--foto]

Entrada:  modulos/<nombre>.py con una función armar(k). k son las piezas de base (kit.py). Medidas en metros, z arriba,
          origen en el piso, al centro de la planta del módulo; el pasillo queda hacia -y y la pared hacia +y.
Salida:   <curso>.bin (posiciones, uv e índices), <curso>.webp (la luz y el color) y <curso>.json (la ficha con las piezas).
Una pieza que se mueve lleva o['pieza'] = 'nombre': sale aparte, con su propio eje en el origen del objeto.
"""
import bpy, sys, os, json, argparse, math, time, importlib
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import kit, plano

PATIO = False
def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def escena(muestras):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = muestras; c.max_bounces = 6; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transmission_bounces = 6
    c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    s.view_settings.view_transform = 'Standard'
    return s

def unir(objs):
    """Aplica modificadores, separa lo quieto de lo que se mueve y devuelve una sola malla con el número de pieza en cada cara."""
    dg = bpy.context.evaluated_depsgraph_get(); piezas = [{'n': '', 'eje': (0, 0, 0)}]; nuevos = []
    for o in objs:
        if o.type not in ('MESH', 'CURVE', 'FONT', 'SURFACE') or o.hide_render: continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
        if not me.polygons: continue
        me.transform(o.matrix_world); n = o.get('pieza', ''); i = next((j for j, p in enumerate(piezas) if p['n'] == n), None)
        if i is None: i = len(piezas); piezas.append({'n': n, 'eje': tuple(o.matrix_world.translation) if not o.get('eje') else tuple(o['eje'])})
        a = me.attributes.new('pieza', 'INT', 'FACE'); a.data.foreach_set('value', [i] * len(me.polygons))
        m = bpy.data.objects.new(o.name + '_h', me); bpy.context.scene.collection.objects.link(m); nuevos.append(m)
    for o in list(objs): 
        if o.type != 'LIGHT' and o.type != 'CAMERA': bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for m in nuevos: m.select_set(True)
    bpy.context.view_layer.objects.active = nuevos[0]; bpy.ops.object.join(); return bpy.context.object, piezas

def desplegar(o, lado):
    """Un material que empieza con «cielo» está lejos y es liso: se encoge mientras se reparte la textura, para que no se la lleve toda."""
    me = o.data; li = [i for i, m in enumerate(me.materials) if m and m.name.startswith('cielo')] if PATIO else []; co = None
    if li: co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); q = co.reshape(-1, 3).copy(); v = {x for p in me.polygons if p.material_index in li for x in p.vertices}; v = list(v); q[v] *= .035; me.vertices.foreach_set('co', q.ravel()); me.update()
    repartir(o, lado)
    if li: me.vertices.foreach_set('co', co); me.update()
def repartir(o, lado):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='luz'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=0.2, scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.5 / lado, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')

def como_el_gemelo(o, base):
    """Los dos salones comparten malla: el segundo usa las uv del primero (base.bin), triángulo por triángulo, y así solo baja su luz."""
    f = json.load(open(base + '.json')); b = open(base + '.bin', 'rb').read(); n = f['v']; q = np.frombuffer(b, '<u2', n * 3).reshape(-1, 3).astype(int); w = np.frombuffer(b, '<u2', n * 2, n * 6).reshape(-1, 2) / 65535
    ix = np.frombuffer(b, '<u2' if f['corto'] else '<u4', f['i'], n * 10).astype(int).copy()
    for p in f['partes']: ix[p['i0']:p['i0'] + p['i']] += p['v0']
    def clave(t):      # las tres esquinas, desde la menor y sin cambiar el sentido
        k = min(range(3), key=lambda i: t[i]); return (t[k], t[(k + 1) % 3], t[(k + 2) % 3]), k
    mapa = {}
    for t in ix.reshape(-1, 3): c, k = clave([tuple(q[v]) for v in t]); mapa.setdefault(c, []).append([w[t[(k + j) % 3]] for j in range(3)])
    me = o.data; me.calc_loop_triangles(); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); P = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1); Q = np.round((P - P.min(0)) / f['esc']).astype(int); uv = me.uv_layers[0].data; faltan = 0
    for t in me.loop_triangles:
        c, k = clave([tuple(Q[v]) for v in t.vertices]); r = mapa.get(c)
        if not r: faltan += 1; continue
        e = r.pop(0) if len(r) > 1 else r[0]
        for j in range(3): uv[t.loops[(k + j) % 3]].uv = e[j]
    assert not faltan, f'{faltan} triángulos no están en {base}: los salones ya no son gemelos'

def curva(x):
    """Curva de película suave (Hable reducida): las luces no se queman y los medios conservan su color."""
    a, b, c, d, e = 2.51, .03, 2.43, .59, .14; x = np.maximum(x * .72, 0); y = np.clip(x * (a * x + b) / (x * (c * x + d) + e), 0, 1)
    return np.where(y <= .0031308, y * 12.92, 1.055 * np.power(np.maximum(y, 1e-8), 1 / 2.4) - .055)

def hornear(o, lado, camara=None, alto=None):
    alto = alto or lado; im = bpy.data.images.new('horno', lado, alto, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'
    for sl in o.material_slots:
        t = sl.material.node_tree; n = t.nodes.new('ShaderNodeTexImage'); n.image = im; t.nodes.active = n; n.select = True
    s = bpy.context.scene; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_diffuse = b.use_pass_glossy = b.use_pass_transmission = b.use_pass_emit = True
    b.margin = max(4, lado // 128); b.margin_type = 'EXTEND'; b.use_clear = True
    if camara: s.camera = camara; b.view_from = 'ACTIVE_CAMERA'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='COMBINED'); a = np.empty(lado * alto * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(alto, lado, 4)

def alisar(a):
    """Quita el ruido con el filtro de Cycles (OIDN): la textura se pone como luz en un plano y se vuelve a mirar de frente."""
    import tempfile
    h, w = a.shape[:2]; v = w / h; esc = bpy.data.scenes.new('alisar'); i = bpy.data.images.new('ruido', w, h, float_buffer=True, alpha=True); i.colorspace_settings.name = 'Non-Color'; b = a.copy(); b[..., 3] = 1; i.pixels.foreach_set(b.ravel()); i.update()
    me = bpy.data.meshes.new('p'); me.from_pydata([(-v / 2, -.5, 0), (v / 2, -.5, 0), (v / 2, .5, 0), (-v / 2, .5, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); o = bpy.data.objects.new('p', me); esc.collection.objects.link(o)
    m = bpy.data.materials.new('p'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); q = t.nodes.new('ShaderNodeTexImage'); q.image = i; q.interpolation = 'Closest'; e = t.nodes.new('ShaderNodeEmission'); g = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(q.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], g.inputs[0]); me.materials.append(m)
    c = bpy.data.cameras.new('p'); c.type = 'ORTHO'; c.sensor_fit = 'VERTICAL'; c.ortho_scale = 1; co = bpy.data.objects.new('c', c); co.location = (0, 0, 1); esc.collection.objects.link(co); esc.camera = co
    r = esc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = w, h; r.resolution_percentage = 100; r.filter_size = .01; esc.cycles.samples = 1; esc.cycles.use_denoising = True; esc.cycles.denoiser = 'OPENIMAGEDENOISE'; esc.cycles.denoising_input_passes = 'RGB'; esc.cycles.pixel_filter_type = 'BOX'
    r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_depth = '32'; f = tempfile.mktemp(suffix='.exr'); r.filepath = f
    with bpy.context.temp_override(scene=esc): bpy.ops.render.render(write_still=True, scene=esc.name)
    z = bpy.data.images.load(f); z.colorspace_settings.name = 'Non-Color'; d = np.empty(w * h * 4, np.float32); z.pixels.foreach_get(d); os.remove(f); return d.reshape(h, w, 4)

def exportar(o, piezas, foto, base, calidad=80):
    me = o.data; me.calc_loop_triangles(); nl = len(me.loops); nt = len(me.loop_triangles)
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi); uv = np.empty(nl * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    tl = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); tl = tl.reshape(-1, 3); tp = np.empty(nt, np.int32); me.loop_triangles.foreach_get('polygon_index', tp)
    pz = np.empty(len(me.polygons), np.int32); me.attributes['pieza'].data.foreach_get('value', pz); de = pz[tp]
    P = np.stack([co[vi][:, 0], co[vi][:, 2], -co[vi][:, 1]], 1); mn, mx = P.min(0), P.max(0); esc = float((mx - mn).max()) / 65535   # a ejes de three.js: y arriba
    q = np.round((P - mn) / esc).astype(np.uint16); w = np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16); partes, V, I, n0 = [], [], [], 0
    for i, p in enumerate(piezas):
        t = tl[de == i]
        if not len(t): continue
        clave = np.concatenate([q[t.ravel()], w[t.ravel()]], 1); u, inv = np.unique(clave, axis=0, return_inverse=True)
        e = p['eje']; partes.append({'n': p['n'], 'eje': [round(e[0], 4), round(e[2], 4), round(-e[1], 4)], 'v0': n0, 'v': len(u), 'i0': sum(map(len, I)), 'i': len(t) * 3}); V.append(u); I.append(inv.ravel().astype(np.uint32)); n0 += len(u)
    V = np.concatenate(V); I = np.concatenate(I); corto = max(p['v'] for p in partes) < 65536
    open(base + '.bin', 'wb').write(V[:, :3].astype('<u2').tobytes() + V[:, 3:].astype('<u2').tobytes() + I.astype('<u2' if corto else '<u4').tobytes())
    from PIL import Image
    Image.fromarray((np.clip(foto[::-1, :, :3], 0, 1) * 255 + .5).astype(np.uint8)).save(base + '.webp', quality=calidad, method=6)
    json.dump({'min': [round(float(x), 5) for x in mn], 'esc': esc, 'v': len(V), 'i': len(I), 'corto': corto, 'partes': partes}, open(base + '.json', 'w'), separators=(',', ':'))
    return len(I) // 3, len(V)

def hornear_piso(o, a):
    """El piso va aparte: aquí solo su luz y su tono (textura estirada); la veta la pone la app con una loseta que se repite."""
    me = o.data
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    u = me.uv_layers.new(name='luz'); xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]
    for l in me.loops: v = me.vertices[l.vertex_index].co; u.data[l.index].uv = ((v.x - min(xs)) / (max(xs) - min(xs)), (v.y - min(ys)) / (max(ys) - min(ys)))
    for p in me.polygons:   # solo la cara de arriba recibe textura
        if p.normal.z < .5:
            for i in p.loop_indices: u.data[i].uv = (0, 0)
    # Las rayas de la cancha van a 4 mm del piso: si dieran sombra, lo dejarían negro debajo y se les vería un borde sucio.
    for q in bpy.context.scene.objects:
        if q.type == 'MESH' and any(m and m.name.startswith('raya') and not m.name.startswith('raya-c') for m in q.data.materials): q.visible_shadow = q.visible_diffuse = q.visible_glossy = False
    lado = max(512, a.lado // 2); an, al = (lado * 2, lado) if o['piso'] == 2 else (lado, lado * 2); f = alisar(hornear(o, an, None, al));      # el patio es ancho; el salón, largo
    from PIL import Image
    Image.fromarray((np.clip(curva(f[::-1, :, :3]), 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(a.sal, a.que + '-piso.webp'), quality=82, method=6)

def main():
    p = argparse.ArgumentParser(); p.add_argument('que'); p.add_argument('sal'); p.add_argument('--lado', type=int, default=1024); p.add_argument('--muestras', type=int, default=96); p.add_argument('--rapido', action='store_true'); p.add_argument('--solo-piso', action='store_true'); p.add_argument('--sin-piso', action='store_true'); p.add_argument('--foto', action='store_true'); p.add_argument('--ojo', help='x,y,z,ax,ay,az,campo vertical'); p.add_argument('--ancho', type=int, default=900); p.add_argument('--altof', type=int, default=900)
    a = p.parse_args(sys.argv[1:]); os.makedirs(a.sal, exist_ok=True); t0 = time.time()
    if a.rapido: a.lado, a.muestras = 512, 16
    global PATIO; PATIO = a.que == 'patio'
    limpiar(); s = escena(a.muestras); aula = a.que.startswith('aula'); m = importlib.import_module('modulos.' + ('aula' if aula else a.que))
    m.armar(kit, *([plano.salon_de(a.que)] if aula else [])); objs = list(s.objects); suyos = [o for o in objs if o.type not in ('LIGHT', 'CAMERA')]
    cam = plano.ambiente(kit, a.que)          # el salón alrededor: su piso, su pared y sus luces, para que la luz sea la del aula
    if a.foto:
        s.camera = cam; s.render.resolution_x, s.render.resolution_y = a.ancho, a.altof
        if a.ojo: v = [float(x) for x in a.ojo.split(',')]; cam.location = v[:3]; cam.rotation_euler = (kit.Vector(v[3:6]) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(v[6])
        s.cycles.use_denoising = True; s.render.filepath = os.path.join(a.sal, a.que + '-foto' + (str(a.ancho) if a.ojo else '') + '.png'); s.view_settings.view_transform = 'AgX'; bpy.ops.render.render(write_still=True); print('foto', round(time.time() - t0), 's'); return
    piso = [q for q in suyos if q.get('piso')]; suyos = [q for q in suyos if not q.get('piso')]
    if piso and not a.sin_piso: hornear_piso(piso[0], a)
    if a.solo_piso: return
    o, piezas = unir(suyos); desplegar(o, a.lado); gemelo = a.que == 'aula-letras'
    if gemelo: como_el_gemelo(o, os.path.join(a.sal, 'aula') if os.path.exists(os.path.join(a.sal, 'aula.bin')) else os.path.join(AQUI, '../../app/sala/aula/aula'))
    t1 = time.time(); f = hornear(o, a.lado, cam); t2 = time.time(); np.save('/tmp/crudo.npy', f) if a.rapido else 0; f = alisar(f); base = os.path.join(a.sal, a.que)
    nt, nv = exportar(o, piezas, curva(f[..., :3]), base); kb = lambda x: round(os.path.getsize(base + x) / 1024)
    print(json.dumps({'que': a.que, 'triangulos': nt, 'vertices': nv, 'bin_kb': kb('.bin'), 'webp_kb': kb('.webp'), 'piezas': [q['n'] for q in piezas if q['n']], 'armar_s': round(t1 - t0), 'hornear_s': round(t2 - t1), 'total_s': round(time.time() - t0)}, ensure_ascii=False))
if __name__ == '__main__': main()
