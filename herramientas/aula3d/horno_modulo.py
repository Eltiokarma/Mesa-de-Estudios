"""Hornea un módulo y lo deja listo para la app.

    python horno_modulo.py <curso> <carpeta> [--lado 1024] [--muestras 128] [--rapido]

Usa la luz del aula (plano.ambiente) y la curva del horno común. Salida, por curso:
  .bin        malla cuantizada y comprimida (gzip): posición 13 bits, uv 12 bits, tema y grupo móvil por vértice
  .webp       color con la luz horneada
  -lejos.*    el mismo módulo con una quinta parte de las caras y su propia textura de 512 px, para verlo desde el pasillo
  .json       medidas, partes móviles, temas con su volumen de toque y cámaras; ejes de three.js (y arriba, frente +z)
"""
import sys, os, json, math, argparse, importlib, time, gzip
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import horno, kit, plano, modulos
from modulos import base
from modulos.base import limpiar, unidades, MOV, bmesh

def a_three(v): return [round(float(v[0]), 3), round(float(v[2]), 3), round(float(-v[1]), 3)]

def juntar(objs):
    """Una sola malla con tema, grupo y vidrio por cara. Quita las caras que no se ven desde ningún sitio donde pueda estar el alumno."""
    bm = bmesh.new(); ct = bm.faces.layers.int.new('tema'); cm = bm.faces.layers.int.new('mov'); cv = bm.faces.layers.int.new('vidrio'); mats = []; vt = bm.verts.layers.float_vector.new('veta')
    for o in objs:
        me = o.data; m = me.materials[0]
        if m not in mats: mats.append(m)
        k = len(bm.verts); f0 = len(bm.faces); me.transform(o.matrix_world); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table()
        a = me.attributes.get('veta')
        if a:
            for i in range(len(me.vertices)): bm.verts[k + i][vt] = a.data[i].vector
        for f in bm.faces[f0:]: f[ct] = o['tema'] + 1; f[cm] = o['mov']; f[cv] = 1 if m.get('vidrio') else 0; f.material_index = mats.index(m)
        bpy.data.objects.remove(o)
    antes = sum(len(f.verts) - 2 for f in bm.faces)
    fijo = bm.copy(); fl = fijo.faces.layers.int; bmesh.ops.delete(fijo, geom=[f for f in fijo.faces if f[fl['mov']] or f[fl['vidrio']]], context='FACES'); bvh = BVHTree.FromBMesh(fijo); fijo.free()
    ojos = [Vector((x, y, z)) for x, y in ((0, -4.6), (-2, -3.4), (2, -3.4), (-3.6, -2.2), (3.6, -2.2), (-4.4, -.6), (4.4, -.6), (-1, -2.2), (1, -2.2), (0, -1.9)) for z in (1.15, 1.7, 2.3)]
    fuera = []
    for f in bm.faces:
        if f[cm] or f[cv]: continue
        if f.calc_area() > .12 and any((e - f.verts[0].co).dot(f.normal) > 0 for e in ojos): continue      # una cara grande puede asomar entre lo que tiene encima
        c = f.calc_center_median(); n = f.normal; vs = [v.co for v in f.verts]; ps = [c] + [c.lerp(v, .88) for v in vs] + ([c.lerp(v, .45) for v in vs] + [c.lerp((a + b) / 2, .7) for a, b in zip(vs, vs[1:] + vs[:1])] if f.calc_area() > .0004 else []); ve = False
        for q in ps:
            q = q + n * .0008
            for e in ojos:
                d = e - q; l = d.length
                if d.dot(n) > 0 and bvh.ray_cast(q, d / l, l)[0] is None: ve = True; break
            if ve: break
        if not ve: fuera.append(f)
    bmesh.ops.delete(bm, geom=fuera, context='FACES'); me = bpy.data.meshes.new('modulo'); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    me.set_sharp_from_angle(angle=.7); o = bpy.data.objects.new('modulo', me); bpy.context.scene.collection.objects.link(o); return o, antes

def apartar_vidrio(objs):
    """El vidrio no se hornea: se dibuja aparte, con su reflejo en vivo. Devuelve posiciones, normales, tema y grupo por triángulo."""
    P, N, T, M = [], [], [], []; quedan = []
    for o in objs:
        me = o.data
        if not me.materials[0].get('vidrio'): quedan.append(o); continue
        me.calc_loop_triangles(); w = o.matrix_world; g = w.to_3x3().inverted().transposed()
        for t in me.loop_triangles:
            for v, l in zip(t.vertices, t.loops): p = w @ me.vertices[v].co; n = (g @ me.corner_normals[l].vector).normalized(); P.append((p.x, p.z, -p.y)); N.append((n.x, n.z, -n.y)); T.append(o['tema'] + 1); M.append(o['mov'])
        bpy.data.objects.remove(o)
    return quedan, (np.array(P, np.float32), np.array(N, np.float32), np.array(T, np.int32), np.array(M, np.int32)) if P else None
def octa(n):
    """Normal unitaria → dos números de 0 a 4095 (mapa octaédrico)."""
    n = n / np.abs(n).sum(1, keepdims=True); a = n[:, :2].copy(); b = n[:, 2] < 0; s = np.where(a >= 0, 1, -1); a[b] = ((1 - np.abs(a[:, ::-1])) * s)[b]; return np.round((a * .5 + .5) * 4095).astype(np.int32)

def mover_partes(o, donde, signo):
    """Corre las partes móviles que barren su entorno, solo mientras se hornea."""
    me = o.data; ks = {k + 1: np.array(donde[n], np.float32) * signo for k, (n, *_ ) in enumerate(MOV) if n in donde}
    if not ks: return
    m = np.empty(len(me.polygons), np.int32); me.attributes['mov'].data.foreach_get('value', m); n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); v = np.zeros(n, np.int32)
    for p, k in zip(me.polygons, m):
        if k in ks: v[list(p.vertices)] = k
    for k, d in ks.items(): co[v == k] += d
    me.vertices.foreach_set('co', co.ravel()); me.update()

def desplegar(o, lado, factor):
    """uv del horno común, con más textura para los temas (se miran de cerca) que para muebles y piso."""
    me = o.data; n = len(me.vertices); co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); t = np.zeros(n, np.int32)
    ft = np.empty(len(me.polygons), np.int32); me.attributes['tema'].data.foreach_get('value', ft)
    for p, k in zip(me.polygons, ft):
        for v in p.vertices: t[v] = k
    w = np.where(t > 0, factor, 1.)[:, None]; me.vertices.foreach_set('co', (co * w).ravel()); me.update()
    horno.desplegar(o, lado); me.vertices.foreach_set('co', co.ravel()); me.update()

def camaras_ramas(temas, m):
    """Una vista por rama, armada para un celular vertical (66° de alto, unos 37° de ancho): de frente a sus objetos y tan cerca como quepan, entre 1,45 y 2,7 m.
    MIRA(x, y) del módulo dice hacia dónde da el frente en ese punto (por defecto, al pasillo). Ejes de three.js."""
    r = []
    for k in range(max((t['rama'] for t in temas), default=-1) + 1):
        T = [t for t in temas if t['rama'] == k]; a = np.min([np.array(t['centro']) - np.array(t['medida']) / 2 for t in T], 0); b = np.max([np.array(t['centro']) + np.array(t['medida']) / 2 for t in T], 0); c = np.mean([t['centro'] for t in T], 0)
        x, y = getattr(m, 'MIRA', lambda x, y: (0, -1))(float(c[0]), float(-c[2])); l = math.hypot(x, y); d = np.array([x / l, 0, -y / l]); lado = np.array([d[2], 0, -d[0]])
        q = [abs(float(np.dot(np.array(t['centro']) - c, lado))) + .17 for t in T]; dist = min(2.7, max(1.45, max(q) / math.tan(math.radians(18)), (b[1] - a[1]) / 2 / math.tan(math.radians(22)))); sube = getattr(m, 'SUBE', .32)
        c[1] = (a[1] + b[1]) / 2; de = c + d * dist * math.cos(sube) + np.array([0, dist * math.sin(sube), 0]); de[1] = min(de[1], 2.3)
        r.append({'de': [round(float(v), 3) for v in de], 'a': [round(float(v), 3) for v in c]})
    return r

def comprimir(cols):
    """Columnas de enteros → diferencias con el anterior, byte alto y byte bajo por separado, y gzip."""
    b = bytearray()
    for c in cols:
        d = np.diff(c.astype(np.int64), prepend=0); z = np.where(d >= 0, 2 * d, -2 * d - 1).astype(np.uint32)   # zigzag
        assert z.max() < 65536 * 2 ** 8; b += (z & 255).astype(np.uint8).tobytes() + (z >> 8 & 255).astype(np.uint8).tobytes()
        if c is cols[-1]: b += (z >> 16).astype(np.uint8).tobytes()
    return gzip.compress(bytes(b), 9, mtime=0)

def malla(o, vid, f, foto, calidad):
    """Escribe f.bin y f.webp. Devuelve su ficha y los triángulos de cada tema."""
    from PIL import Image
    me = o.data; me.calc_loop_triangles(); nl = len(me.loops); nt = len(me.loop_triangles)
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', vi)
    uv = np.empty(nl * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); tl = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); tl = tl.reshape(-1, 3)
    tp = np.empty(nt, np.int32); me.loop_triangles.foreach_get('polygon_index', tp); g = lambda n: (lambda a: (me.attributes[n].data.foreach_get('value', a), a)[1])(np.empty(len(me.polygons), np.int32))
    T, M, V = g('tema'), g('mov'), g('vidrio'); de = np.empty(nl, np.int32)
    for i, p in enumerate(me.polygons): de[p.loop_start:p.loop_start + p.loop_total] = i
    P = np.stack([co[vi][:, 0], co[vi][:, 2], -co[vi][:, 1]], 1); tod = P if vid is None else np.concatenate([P, vid[0]]); mn, mx = tod.min(0), tod.max(0); esc = float((mx - mn).max()) / 8191; q = np.round((P - mn) / esc).astype(np.int32); w = np.round(np.clip(uv, 0, 1) * 4095).astype(np.int32)
    orden_t = np.lexsort((tp, T[tp])); tl = tl[orden_t]; iv = nt * 3
    clave = np.concatenate([q, w, T[de][:, None], M[de][:, None], V[de][:, None]], 1)[tl.ravel()]
    if vid is not None: clave = np.concatenate([clave, np.concatenate([np.round((vid[0] - mn) / esc).astype(np.int32), octa(vid[1]), vid[2][:, None], vid[3][:, None], np.ones((len(vid[0]), 1), np.int32)], 1)])   # después de lo opaco va el vidrio
    u, prim, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    rango = np.argsort(prim); pos = np.empty_like(rango); pos[rango] = np.arange(len(rango)); u = u[rango]; idx = pos[inv]    # los vértices en el orden en que se usan
    open(f + '.bin', 'wb').write(comprimir([u[:, k] for k in range(7)] + [idx]))
    Image.fromarray((np.clip(foto[::-1, :, :3], 0, 1) * 255 + .5).astype(np.uint8)).save(f + '.webp', quality=calidad, method=6)
    de_tema = lambda i: np.concatenate([P[tl.ravel()][(T[de[tl.ravel()]] == i + 1)]] + ([vid[0][vid[2] == i + 1]] if vid is not None else []))
    return {'min': [round(float(x), 5) for x in mn], 'esc': esc, 'vertices': len(u), 'indices': len(idx), 'opaco': iv}, de_tema

def aligerar(o, tope):
    """Menos caras, para verlo de lejos: se quitan primero las que casi no cambian la forma. Lo que está pintado en la tarima (cuadros,
    rayos) es plano y se iría primero, así que se guarda; las letras del piso, que de lejos son una mancha, se van."""
    bm = bmesh.new(); bm.from_mesh(o.data); capa = bm.verts.layers.deform.verify(); bm.verts.ensure_lookup_table(); vistos = set(); guarda, fuera = [], []
    for v0 in bm.verts:
        if v0.index in vistos: continue
        isla, cola = [], [v0]; vistos.add(v0.index)
        while cola:
            v = cola.pop(); isla.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w.index not in vistos: vistos.add(w.index); cola.append(w)
        z = [v.co.z for v in isla]
        if max(z) > .13: continue
        area = sum(f.calc_area() for f in {f for v in isla for f in v.link_faces}); (guarda if area > .03 else fuera).extend(isla)
    g = o.vertex_groups.get('guarda') or o.vertex_groups.new(name='guarda')
    for v in guarda: v[capa][g.index] = 1
    bmesh.ops.delete(bm, geom=fuera, context='VERTS'); bm.to_mesh(o.data); bm.free()
    n = sum(len(p.vertices) - 2 for p in o.data.polygons); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tope / n); m.use_collapse_triangulate = True; m.vertex_group = 'guarda'; m.invert_vertex_group = True; m.vertex_group_factor = 1000
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); v = o.data; o.data = me; bpy.data.meshes.remove(v); me.set_sharp_from_angle(angle=.7); return o

def exportar(ficha, lejos, de_tema, f, camaras, curso, extra):
    U = unidades(curso); temas = []
    for i, (n, r) in enumerate(U):
        s = de_tema(i); a, b = s.min(0), s.max(0); temas.append({'i': i, 'id': n, 'rama': r, 'centro': [round(float(x), 3) for x in (a + b) / 2], 'radio': round(max(.14, float(np.linalg.norm(b - a) / 2 * .85)), 3), 'medida': [round(float(x), 3) for x in b - a]})
    json.dump({'v': 2, **ficha, 'lejos': lejos, 'partes': [{'n': n, 'eje': a_three(p), 'dir': a_three(e)} for n, p, e in MOV], 'temas': temas, 'camaras': {**camaras, 'ramas': camaras_ramas(temas, extra.pop('_m'))}, **extra}, open(f + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    kb = lambda x: round(os.path.getsize(f + x) / 1024, 1); return dict(triangulos=ficha['indices'] // 3, lejos=lejos['indices'] // 3, bin=kb('.bin'), webp=kb('.webp'), bin_lejos=kb('-lejos.bin'), webp_lejos=kb('-lejos.webp'), json=kb('.json'))

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('curso'); a.add_argument('sal'); a.add_argument('--lado', type=int, default=1024); a.add_argument('--muestras', type=int, default=128); a.add_argument('--solo-lejos', action='store_true'); a.add_argument('--rapido', action='store_true'); a.add_argument('--camaras', action='store_true'); q = a.parse_args(); os.makedirs(q.sal, exist_ok=True)
    if q.rapido: q.muestras = 24
    if q.camaras:      # solo rehace las vistas, sin hornear
        m = modulos.de(q.curso); f = os.path.join(q.sal, q.curso + '.json'); d = json.load(open(f)); d['camaras']['ramas'] = camaras_ramas(d['temas'], m); json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':')); sys.exit()
    limpiar(); t0 = time.time(); m = modulos.de(q.curso); m.armar(); s = horno.escena(q.muestras); s.render.compositor_device = s.render.compositor_denoise_device = 'CPU'; objs = [o for o in s.objects if o.type == 'MESH']; objs, vid = apartar_vidrio(objs)
    o, antes = juntar(objs); (aligerar(o, m.TOPE), None) if getattr(m, 'PENDIENTE', False) else None; lj = o.copy(); lj.data = o.data.copy(); s.collection.objects.link(lj); lj.hide_render = True; t1 = time.time(); cam = plano.ambiente(kit, q.curso); ap = getattr(m, 'APARTAR', {}); base_ = os.path.join(q.sal, q.curso)
    def hornea(o, lado, muestras, f, calidad, v):
        s.cycles.samples = muestras; desplegar(o, lado, getattr(m, 'DETALLE', 1.7)); mover_partes(o, ap, 1); foto = horno.alisar(horno.hornear(o, lado, cam)); mover_partes(o, ap, -1); return malla(o, v, f, horno.curva(foto[..., :3]), calidad)
    t2 = time.time(); ficha, de_tema = (None, None) if q.solo_lejos else hornea(o, q.lado, q.muestras, base_, 78, vid); t3 = time.time()
    if getattr(m, 'PENDIENTE', False):      # un sitio provisional lleva una sola malla, liviana, y ningún tema
        cv = lambda d: {'de': a_three(d[0]), 'a': a_three(d[1])}; f = {'v': 2, **ficha, 'pendiente': True, 'partes': [], 'temas': [], 'camaras': {'curso': cv(getattr(m, 'CURSO', ((0, -4.6, 1.6), (0, .4, 1.15)))), 'ramas': []}}
        json.dump(f, open(base_ + '.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(q.curso, 'pendiente', ficha['indices'] // 3, 'triángulos', [round(os.path.getsize(base_ + x) / 1024) for x in ('.bin', '.webp')], 'KB', round(time.time() - t0), 's'); sys.exit()
    # El de lejos se hornea aparte, con sus propias caras: así su textura no se estira.
    o.hide_render = True; lj.hide_render = False; aligerar(lj, plano.tope_lejos(q.curso) - (0 if vid is None else len(vid[0]) // 3)); lejos, _ = hornea(lj, 512, max(24, q.muestras // 2), base_ + '-lejos', 66, vid)
    if q.solo_lejos: d = json.load(open(base_ + '.json')); d['lejos'] = lejos; json.dump(d, open(base_ + '.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(q.curso, lejos['indices'] // 3); sys.exit()
    cv = lambda d: {'de': a_three(d[0]), 'a': a_three(d[1])}
    r = exportar(ficha, lejos, de_tema, base_, {'curso': cv(getattr(m, 'CURSO', ((0, -4.6, 1.6), (0, .4, 1.15))))}, q.curso, {'_m': m, **({'rutas': {k: dict(t=v['t'], p=[a_three(x) for x in v['p']], pausa=v['pausa']) for k, v in m.RUTAS.items()}} if getattr(m, 'RUTAS', None) else {})})
    print(json.dumps(dict(curso=q.curso, antes=antes, **r, vidrio=0 if vid is None else len(vid[0]) // 3, armar=round(t2 - t0), horno=round(t3 - t2), total=round(time.time() - t0))))
