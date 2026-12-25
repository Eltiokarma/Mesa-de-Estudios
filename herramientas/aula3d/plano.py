"""El plano del aula: medidas, sitios y paleta. Lo leen el horno, los módulos y la app (plano.json sale de aquí).

Metros. x al este, y al fondo (la puerta está en y = 0), z arriba. En three.js: (x, z, -y).
"""
import json, math, os
ANCHO, LARGO, ALTO = 13.6, 29.0, 4.8
MESA = (0, 3.6)                       # la mesa del alumno; al fondo, en y = LARGO, la pizarra del avance
FILAS = (8.2, 13.6, 19.0, 24.4); LADO = 4.2; GIRO = 20   # los módulos miran al pasillo y 20° hacia la puerta
HUELLA = (4.4, 3.4, 3.0)              # ancho, fondo y alto máximo de un módulo
PROYECTOR = (-1.15, -1.0, .92)        # en el módulo: el disco de donde sale el holograma, sobre la mesa del curso
ORDEN = {'o': ['aritmetica', 'algebra', 'razonamiento-matematico', 'razonamiento-verbal'], 'e': ['geometria', 'trigonometria', 'fisica', 'quimica']}
# fondo: mampara del módulo · madera: tono del mueble · acento: lo que resalta · luz: su lámpara y sus letras
PALETA = {
    'aritmetica':              dict(fondo='a8541f', madera='c99a5f', acento='f2b13c', luz='f5c56f'),
    'algebra':                 dict(fondo='1f4f86', madera='c99a5f', acento='4f9be8', luz='9ccbff'),
    'razonamiento-matematico': dict(fondo='6e6a1c', madera='b98a52', acento='d9cf3f', luz='e8dc7a'),
    'razonamiento-verbal':     dict(fondo='12595c', madera='7d5233', acento='37b7bd', luz='86dbe0'),
    'geometria':               dict(fondo='99405a', madera='d9b98c', acento='ee7f95', luz='ffb3bd'),
    'trigonometria':           dict(fondo='a84a2a', madera='d9b98c', acento='f08a52', luz='ffb58a'),
    'fisica':                  dict(fondo='3f3a8a', madera='3a3530', acento='8f86f0', luz='b9b4ff'),
    'quimica':                 dict(fondo='1c6146', madera='3a3530', acento='45c48f', luz='93dcb8'),
}
def sitio(c):
    """(x, y, giro en grados) del centro de la planta. Girado, el frente (-y del módulo) mira al pasillo."""
    for l, cs in ORDEN.items():
        if c in cs: s = -1 if l == 'o' else 1; return (s * LADO, FILAS[cs.index(c)], -s * (90 - GIRO))
def al_mundo(c, p):
    x, y, g = sitio(c); g = math.radians(g); return (x + p[0] * math.cos(g) - p[1] * math.sin(g), y + p[0] * math.sin(g) + p[1] * math.cos(g), p[2] if len(p) > 2 else 0)

def ambiente(k, que):
    """Lo que rodea a un módulo mientras se hornea: piso, pared, techo, la luz del salón y la cámara de la vista del curso. No se exporta."""
    import bpy
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = k.lin('7f86b8'); w.node_tree.nodes['Background'].inputs[1].default_value = .12 if que == 'aula' else .22
    def luz(tipo, p, e, col, tam=1., hacia=None, nombre='l'):
        d = bpy.data.lights.new(nombre, tipo); d.energy = e; d.color = k.lin(col)[:3]
        if tipo == 'AREA': d.size = tam
        else: d.shadow_soft_size = tam
        o = bpy.data.objects.new(nombre, d); o.location = p; bpy.context.scene.collection.objects.link(o)
        if hacia is not None: o.rotation_euler = (k.Vector(hacia) - k.Vector(p)).to_track_quat('-Z', 'Y').to_euler()
        return o
    if que != 'aula':
        P = PALETA.get(que, PALETA['aritmetica'])
        k.caja((12, 9, .1), (0, 0, -.05), k.mat('amb-piso', '8a5a34', 0, .4), 0); k.caja((12, .1, 5), (0, 2.7, 2.5), k.mat('amb-pared', 'b59a7c', 0, .9), 0); k.caja((12, 9, .1), (0, 0, ALTO + .05), k.mat('amb-techo', '6b5a4a', 0, .9), 0)
        luz('AREA', (-.4, -2.6, 4.3), 190, 'ffeed8', 1.8, (0, .3, .9)); luz('AREA', (2.4, -1.2, 3.9), 50, P['luz'], 1.0, (0, .6, 1.2)); luz('AREA', (-3.6, -2.2, 3.2), 85, 'b4c2ff', 2.2, (0, 0, 1))
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.scene.collection.objects.link(c); c.data.lens = 26
    c.location = (0, -4.6, 1.6); c.rotation_euler = (k.Vector((0, .4, 1.15)) - c.location).to_track_quat('-Z', 'Y').to_euler(); return c

def ficha():
    return dict(ancho=ANCHO, largo=LARGO, alto=ALTO, mesa=MESA, huella=HUELLA, proyector=PROYECTOR, orden=ORDEN, modulos={c: dict(sitio=sitio(c), **PALETA[c]) for c in PALETA})
if __name__ == '__main__':
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'sala', 'aula', 'plano.json'); os.makedirs(os.path.dirname(f), exist_ok=True)
    json.dump(ficha(), open(f, 'w'), indent=1, ensure_ascii=False); print(open(f).read())
