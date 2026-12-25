"""El horno del aula: arma una pieza en Blender, le hornea la luz de Cycles en una textura y la exporta liviana.

    python horno.py <curso|aula|mesa> <carpeta> [--lado 1024] [--muestras 96] [--rapido] [--foto]

Entrada:  modulos/<nombre>.py con una función armar(k). k son las piezas de base (kit.py). Medidas en metros, z arriba,
          origen en el piso, al centro de la planta del módulo; el pasillo queda hacia -y y la pared hacia +y.
Salida:   <curso>.bin (posiciones, uv e índices), <curso>.webp (la luz y el color) y <curso>.json (la ficha con las piezas).
Una pieza que se mueve lleva o['pieza'] = 'nombre': sale aparte, con su propio eje en el origen del objeto.
"""
import bpy, sys, os, json, argparse, math, time, importlib
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import kit, plano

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
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='luz'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=0.2, scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=1.5 / lado, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')

def curva(x):
    """Curva de película suave (Hable reducida): las luces no se queman y los medios conservan su color."""
    a, b, c, d, e = 2.51, .03, 2.43, .59, .14; x = np.maximum(x * .72, 0); y = np.clip(x * (a * x + b) / (x * (c * x + d) + e), 0, 1)
    return np.where(y <= .0031308, y * 12.92, 1.055 * np.power(np.maximum(y, 1e-8), 1 / 2.4) - .055)

def hornear(o, lado, camara=None):
    im = bpy.data.images.new('horno', lado, lado, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color'
    for sl in o.material_slots:
        t = sl.material.node_tree; n = t.nodes.new('ShaderNodeTexImage'); n.image = im; t.nodes.active = n; n.select = True
    s = bpy.context.scene; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_diffuse = b.use_pass_glossy = b.use_pass_transmission = b.use_pass_emit = True
    b.margin = max(4, lado // 128); b.margin_type = 'EXTEND'; b.use_clear = True
    if camara: s.camera = camara; b.view_from = 'ACTIVE_CAMERA'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='COMBINED'); a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(lado, lado, 4)

def alisar(a):
    """Quita el ruido con el filtro OIDN de Blender, por el compositor."""
    try:
        import tempfile
        s = bpy.context.scene; h = a.shape[0]; i = bpy.data.images.new('ruido', h, h, float_buffer=True, alpha=True); i.colorspace_settings.name = 'Non-Color'; b = a.copy(); b[..., 3] = 1; i.pixels.foreach_set(b.ravel()); i.update()
        t = bpy.data.node_groups.new('alisar', 'CompositorNodeTree'); t.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        q = t.nodes.new('CompositorNodeImage'); q.image = i; d = t.nodes.new('CompositorNodeDenoise'); g = t.nodes.new('NodeGroupOutput'); t.links.new(q.outputs[0], d.inputs[0]); t.links.new(d.outputs[0], g.inputs[0])
        s.compositing_node_group = t; antes = (s.render.engine, s.render.resolution_x, s.render.resolution_y); s.render.use_compositing = True; s.cycles.samples = 1
        if not s.camera: s.camera = bpy.data.objects.new('cam0', bpy.data.cameras.new('cam0')); s.collection.objects.link(s.camera)
        s.render.resolution_x = s.render.resolution_y = h; s.render.resolution_percentage = 100; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'
        f = tempfile.mktemp(suffix='.exr'); s.render.filepath = f; bpy.ops.render.render(write_still=True); r = bpy.data.images.load(f); r.colorspace_settings.name = 'Non-Color'; c = np.empty(h * h * 4, np.float32); r.pixels.foreach_get(c); s.compositing_node_group = None
        return c.reshape(h, h, 4)
    except Exception as e: print('sin alisar:', e); return a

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

def main():
    p = argparse.ArgumentParser(); p.add_argument('que'); p.add_argument('sal'); p.add_argument('--lado', type=int, default=1024); p.add_argument('--muestras', type=int, default=96); p.add_argument('--rapido', action='store_true'); p.add_argument('--foto', action='store_true')
    a = p.parse_args(sys.argv[1:]); os.makedirs(a.sal, exist_ok=True); t0 = time.time()
    if a.rapido: a.lado, a.muestras = 512, 16
    limpiar(); s = escena(a.muestras); m = importlib.import_module(f'modulos.{a.que}')
    m.armar(kit); objs = list(s.objects); suyos = [o for o in objs if o.type not in ('LIGHT', 'CAMERA')]
    cam = plano.ambiente(kit, a.que)          # el salón alrededor: su piso, su pared y sus luces, para que la luz sea la del aula
    if a.foto:
        s.camera = cam; s.render.resolution_x, s.render.resolution_y = 900, 900; s.cycles.use_denoising = True; s.render.filepath = os.path.join(a.sal, a.que + '-foto.png'); s.view_settings.view_transform = 'AgX'; bpy.ops.render.render(write_still=True); print('foto', round(time.time() - t0), 's'); return
    o, piezas = unir(suyos); desplegar(o, a.lado); t1 = time.time(); f = hornear(o, a.lado, cam); t2 = time.time(); f = alisar(f); base = os.path.join(a.sal, a.que)
    nt, nv = exportar(o, piezas, curva(f[..., :3]), base); kb = lambda x: round(os.path.getsize(base + x) / 1024)
    print(json.dumps({'que': a.que, 'triangulos': nt, 'vertices': nv, 'bin_kb': kb('.bin'), 'webp_kb': kb('.webp'), 'piezas': [q['n'] for q in piezas if q['n']], 'armar_s': round(t1 - t0), 'hornear_s': round(t2 - t1), 'total_s': round(time.time() - t0)}, ensure_ascii=False))
if __name__ == '__main__': main()
