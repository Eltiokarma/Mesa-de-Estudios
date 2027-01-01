"""La luz del aula: una sola para los dos salones, la mesa, los cursos y el patio (docs/auditoria-sala.md).

Es media tarde, con el sol todavía alto. Entra por las ventanas del oeste y deja la forma de cada ventana en el pasillo; el cielo
aclara todo lo demás, así que ninguna sombra llega a negra. Las campanas están apagadas: de día no hacen falta. Cada curso conserva
su foco, colgado de un tijeral y a la vista, apenas más claro que lo que lo rodea.
`mundo(k, que)` arma el salón entero alrededor de lo que se hornea, para que todo reciba la sombra de lo que de verdad tiene al lado.
"""
import importlib, math
import plano as P
R = math.radians
SOL = dict(alto=30, giro=26)                      # grados: sobre el horizonte, y cuánto viene del fondo hacia la puerta
FOCO = ((-.55, -2.35, 4.42), (0, .45, .95))       # en el módulo: dónde cuelga su foco y a dónde apunta
def rayo():
    a, g = R(SOL['alto']), R(SOL['giro']); return (math.cos(a) * math.cos(g), -math.cos(a) * math.sin(g), -math.sin(a))

def marco(que):
    """Del salón al sistema de lo que se hornea."""
    from mathutils import Matrix
    if que in P.PALETA: x, y, g = P.sitio(que); return (Matrix.Translation((x, y, 0)) @ Matrix.Rotation(R(g), 4, 'Z')).inverted()
    return Matrix.Translation((-P.MESA[0], -P.MESA[1], 0)) if que == 'mesa' else Matrix()

def lamparas(k, M, salon='ciencias'):
    import bpy
    V = k.Vector
    def luz(tipo, p, e, col, tam, hacia=None, **op):
        d = bpy.data.lights.new('luz', tipo); d.energy = e; d.color = k.lin(col)[:3]
        if tipo == 'SUN': d.angle = R(tam)
        elif tipo == 'AREA': d.size = tam
        else: d.shadow_soft_size = tam
        for n, v in op.items(): setattr(d, n, v)
        o = bpy.data.objects.new('luz', d); bpy.context.scene.collection.objects.link(o); q = (V(hacia) - V(p)).to_track_quat('-Z', 'Y').to_matrix().to_4x4() if hacia else k.Matrix(); q.translation = V(p); o.matrix_world = M @ q; return o
    L, h = P.LARGO, P.ANCHO / 2; s = rayo()
    luz('SUN', (0, 0, 9), 11, 'ffe7c2', .55, (s[0], s[1], 9 + s[2]))
    # El cielo, por las ventanas de los dos lados: es lo que hace que sea de día.
    for l, e, c in ((-1, 175, 'e2ecff'), (1, 158, 'e8f0ff')):
        for i in range(8): y = (i + .5) * L / 8; luz('AREA', (l * (h - .32), y, 3.5), e, c, 3, (l * 1.6, y, 0), shape='RECTANGLE', size_y=1.3)
    for c in P.puestos(salon):
        a, b = P.al_mundo(c, FOCO[0]), P.al_mundo(c, FOCO[1]); luz('SPOT', a, 380, 'fff3e2', .11, b, spot_size=R(76), spot_blend=.75)
        a = P.al_mundo(c, (1.9, -1.6, 3.0)); luz('AREA', a, 26, 'fff6ea', .9, b)                 # un relleno del otro lado
    x, y = P.MESA; luz('SPOT', (x + .55, y + .17, 1.25), 8, 'ffe9c8', .04, (x, y - .1, .8), spot_size=R(110), spot_blend=.7)      # la lámpara del escritorio
    for x in (-2.1, 2.1): luz('SPOT', (x, L - 1.7, 4.3), 200, 'fff1dc', .06, (x * .75, L, 2.1), spot_size=R(88), spot_blend=.8)      # la pizarra, que es a donde se va

def entorno(salon, con=None):
    """El salón entero ya armado, en un .blend temporal que se rehace si cambia el código: armarlo toma dos minutos y leerlo, segundos."""
    import glob, hashlib, os, subprocess, sys, tempfile
    aqui = os.path.dirname(os.path.abspath(__file__)); h = hashlib.sha1(b''.join(open(f, 'rb').read() for f in sorted(q for q in glob.glob(aqui + '/modulos/*.py') if not q.endswith('patio.py')) + [aqui + '/kit.py', aqui + '/plano.py', os.path.abspath(__file__)])).hexdigest()[:12]
    f = os.path.join(tempfile.gettempdir(), f'aula-{salon}-{con or ""}-{h}.blend')
    if not os.path.exists(f): subprocess.run([sys.executable, os.path.abspath(__file__), '--entorno', f, salon, con or ''], check=True)
    return f

def armar_entorno(k, f, salon, con):
    import bpy, os
    import modulos; from modulos import base
    base.limpiar(); s = bpy.context.scene
    def suyo(c, M=None):
        bpy.context.view_layer.update()
        for o in s.objects:
            if 'de' in o: continue
            o['de'] = c
            if M: o.matrix_world = M @ o.matrix_world
    importlib.import_module('modulos.aula').armar(k, salon); suyo('aula'); importlib.import_module('modulos.mesa').armar(k); suyo('mesa', k.Matrix.Translation((*P.MESA, 0)))
    for c in P.puestos(salon, con): x, y, g = P.sitio(c); base._estado.update(tema=-1, mov=0, M=k.Matrix.Translation((x, y, 0)) @ k.Matrix.Rotation(R(g), 4, 'Z')); modulos.de(c).armar(); suyo(c)
    bpy.ops.wm.save_as_mainfile(filepath=f + '.tmp', copy=True); os.rename(f + '.tmp', f)

def afuera(k):
    """La luz del patio: el mismo sol, sin techo. Los salones van como dos bultos que le dan sombra."""
    import bpy; from modulos import patio
    s = bpy.context.scene; n = set(s.objects); patio.volumen(k); [setattr(o, 'visible_camera', False) for o in set(s.objects) - n]
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; f = w.node_tree.nodes['Background'].inputs; f[0].default_value = k.lin('cfe2fb'); f[1].default_value = 1.15
    d = bpy.data.lights.new('sol', 'SUN'); d.energy = 4.6; d.angle = R(.6); d.color = k.lin('ffe3b8')[:3]; o = bpy.data.objects.new('sol', d); s.collection.objects.link(o); o.rotation_euler = k.Vector(rayo()).to_track_quat('-Z', 'Y').to_euler()
    for o in s.objects:
        if o.type == 'MESH' and any(m and m.name.startswith('cielo') for m in o.data.materials): o.visible_shadow = o.visible_diffuse = False
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(c); c.location = (-9.3, -9.5, 1.75); c.rotation_euler = (k.Vector((-2, 0, 1.9)) - c.location).to_track_quat('-Z', 'Y').to_euler(); return c

def mundo(k, que):
    """Todo lo que rodea a `que`. Devuelve la cámara de la vista del curso. Nada de esto se exporta."""
    import bpy
    if que == 'patio': return afuera(k)
    s = bpy.context.scene; M = marco(que); salon = P.salon_de(que); con = que if que in P.PALETA and que not in P.puestos(salon) else None; que = 'aula' if que.startswith('aula') else que
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; f = w.node_tree.nodes['Background'].inputs; f[0].default_value = k.lin('dfe8f5'); f[1].default_value = .56
    with bpy.data.libraries.load(entorno(salon, con)) as (a, b): b.objects = a.objects
    for o in b.objects:
        if o.get('de') == que: bpy.data.objects.remove(o); continue
        s.collection.objects.link(o)
    bpy.context.view_layer.update()
    for o in b.objects:
        try: o.matrix_world = M @ o.matrix_world
        except ReferenceError: pass
    for o in s.objects:
        if o.type == 'MESH' and any(m and m.name.startswith('cielo') for m in o.data.materials): o.visible_shadow = o.visible_diffuse = False
    lamparas(k, M, salon)
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(c); c.data.lens = 26
    c.location = (0, -4.6, 1.6); c.rotation_euler = (k.Vector((0, .4, 1.15)) - c.location).to_track_quat('-Z', 'Y').to_euler(); return c

if __name__ == '__main__':
    """Mira el salón entero antes de hornear:  python luz.py <muestras>[,aula-letras] salida.png,ancho,alto,x,y,z,ax,ay,az,campo ..."""
    import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bpy, numpy as np, kit as k, horno; from PIL import Image; from modulos import base
    if sys.argv[1] == '--entorno': armar_entorno(k, *sys.argv[2:5]); sys.exit()
    horno.limpiar(); n, _, donde = sys.argv[1].partition(','); s = horno.escena(int(n)); c = mundo(k, donde); s.camera = c; c.data.sensor_fit = 'VERTICAL'; r = s.render; s.cycles.use_denoising = True; r.use_persistent_data = True; r.image_settings.file_format = 'OPEN_EXR'; r.filepath = f'/tmp/luz{os.getpid()}.exr'
    for q in sys.argv[2:]:
        sal, *v = q.split(','); v = [float(x) for x in v]; r.resolution_x, r.resolution_y = int(v[0]), int(v[1]); c.location = v[2:5]; c.rotation_euler = (k.Vector(v[5:8]) - c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.angle = R(v[8])
        bpy.ops.render.render(write_still=True); z = bpy.data.images.load(r.filepath); z.colorspace_settings.name = 'Non-Color'; a = np.empty(len(z.pixels), np.float32); z.pixels.foreach_get(a); bpy.data.images.remove(z); a = a.reshape(r.resolution_y, r.resolution_x, -1)[::-1, :, :3]; Image.fromarray((np.clip(horno.curva(a), 0, 1) * 255).astype(np.uint8)).save(sal)
