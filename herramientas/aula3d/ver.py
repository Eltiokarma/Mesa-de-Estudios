"""Mira un módulo en Blender antes de hornearlo, con la luz del aula.

    python ver.py <curso> salida.png [--vista curso,izq,der,rama0] [--lado 900] [--muestras 20]
"""
import sys, os, argparse, importlib, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, plano; from modulos import base; from modulos.base import *
VISTAS = {'curso': ((0, -4.6, 1.6), (0, .4, 1.15), 28), 'izq': ((-4.2, -4.6, 2.0), (0, 0, 1.05), 32), 'der': ((4.2, -4.6, 2.0), (0, 0, 1.05), 32), 'lejos': ((3.6, -11, 1.7), (0, 0, 1.2), 40)}
def peso():
    t = collections.Counter(); por = collections.Counter()
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and 'tema' in o:
            n = sum(len(p.vertices) - 2 for p in o.data.polygons); por['tema %d' % o['tema'] if o['tema'] >= 0 else 'mueble'] += n; t[o.data.materials[0].name] += n
    return por, t
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('curso'); a.add_argument('salida'); a.add_argument('--vista', default='curso,izq'); a.add_argument('--lado', type=int, default=900); a.add_argument('--muestras', type=int, default=20); a.add_argument('--solo-peso', action='store_true'); q = a.parse_args()
    limpiar(); m = importlib.import_module('modulos.' + q.curso.replace('-', '_')); m.armar(); por, t = peso(); N = len(unidades(q.curso)); s = bpy.context.scene
    print('triángulos', sum(por.values()), 'mueble', por['mueble'], 'temas', len(por) - 1, 'de', N, 'faltan', [i for i in range(N) if 'tema %d' % i not in por]); print('por tema', {k: v for k, v in por.most_common(8)}); print('por material', dict(t.most_common(8)))
    ys = [(o.matrix_world @ Vector(c)) for o in s.objects if o.type == 'MESH' for c in o.bound_box]; print('caja', [round(f(v[i] for v in ys), 2) for f in (min, max) for i in range(3)])
    if q.solo_peso: sys.exit()
    plano.ambiente(kit, q.curso); s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = q.muestras; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.render.use_persistent_data = True; s.view_settings.view_transform = 'AgX'; s.view_settings.exposure = .4
    c = s.objects['cam']; c.data.sensor_width = 36
    for v in q.vista.split(','):
        p, h, l = VISTAS[v] if v in VISTAS else (*m.CAMARAS[int(v[4:])], 24); c.location = p; c.rotation_euler = (Vector(h) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = l; s.camera = c
        s.render.resolution_x = q.lado; s.render.resolution_y = int(q.lado * .72); s.render.filepath = q.salida.replace('.png', f'-{v}.png'); bpy.ops.render.render(write_still=True)
