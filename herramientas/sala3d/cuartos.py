"""Los cuartos de la sala: uno por curso y el de entrada, con la misma mesa redonda al centro.

    python cuartos.py <curso|todos|sala> <carpeta> [--vertical] [--ancho 1280] [--muestras 28]
"""
import sys, os, argparse, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from objetos import *
LUZ['sala'] = 'f0cfa4'
PARED = dict(sala='6a5444', fisica='3a3a63', quimica='274a3c', algebra='2f4866', aritmetica='54391c', geometria='6b4341', trigonometria='6d4433', **{'razonamiento-matematico': '5d5626', 'razonamiento-verbal': '1f4c50'})
PISO = dict(sala='4a3524', fisica='2a2a3c', quimica='22312b', algebra='2a3646', aritmetica='5a3c1e', geometria='4f3530', trigonometria='4a3024', **{'razonamiento-matematico': '4a4422', 'razonamiento-verbal': '1d3436'})
Z = -1.5   # piso; la mesa queda en z = 0

def lampara(p, col, e, r=.16):
    esf(r, p, mat(f'foco{round(e)}{p[0]:.1f}{p[1]:.1f}', 'fff1d8', emi=e)); 
def tira(a, b, r, col, e): vara(a, b, r, mat(f'neon{col}{e}', col, emi=e))
def nave(cur, arco=True):
    P = mat('pared', PARED[cur], 0, .8); S = mat('piso', PISO[cur], 0, .22, barniz=.3)
    caja((16, 14, .1), (0, 1, Z - .05), S, 0); caja((16, .2, 8), (0, 7, Z + 4), P, 0)
    for s in (-1, 1): caja((.2, 14, 8), (s * 6.4, 1, Z + 4), P, 0)
    caja((16, 14, .2), (0, 1, Z + 6.6), mat('techo', PARED[cur], 0, .9), 0)
def mesa(cur):
    M = madera('tablero', '9a6b42', '5b3820', 1.6, .3); torno([(0, 0), (2.3, 0), (2.36, -.03), (2.36, -.1), (2.28, -.16), (0, -.16)], M, (0, 0, 0), 128)
    aro(2.365, .014, (0, 0, -.065), mat('filo', LUZ[cur], emi=5)); cil(.5, 1.2, (0, 0, -.75), NEGRO(), r2=.34); cil(1.05, .1, (0, 0, Z + .05), NEGRO(), bisel=.03)

def d_sala():
    # Rotonda con ocho vanos: uno por curso, cada uno con su luz.
    ids = [k for k in OBJ]; P = mat('pared', PARED['sala'], 0, .8)
    for i, k in enumerate(ids):
        x = (i - 3.5) * 1.62; y = 6.7 - .05 * (x * x) * .9
        caja((1.05, .06, 2.7), (x, y, Z + 1.5), mat('v' + k, LUZ[k], emi=1.1), .02)
        for s in (-1, 1): caja((.12, .5, 3.1), (x + s * .62, y - .1, Z + 1.55), P, .02)
        caja((1.5, .5, .18), (x, y - .1, Z + 3.15), P, .03); lampara((x, y - .6, Z + 3.6), '', 9, .05)
    for s in (-1, 1):
        for y in (0, 2.6, 5): cil(.26, 6.6, (s * 5.6, y, Z + 3.3), mat('col', '8a6d56', 0, .6))
def d_fisica():
    # Taller: vigas, riel con bolas y ventanal de noche.
    A = mat('viga', '55567a', .7, .4)
    for y in (0, 3, 6): 
        vara((-6.3, y, Z + 5.4), (6.3, y, Z + 5.4), .1, A); vara((-6.3, y, Z + 6.1), (6.3, y, Z + 6.1), .06, A)
        for k in range(12): vara((-6.3 + k * 1.05, y, Z + (5.4 if k % 2 else 6.1)), (-5.25 + k * 1.05, y, Z + (6.1 if k % 2 else 5.4)), .035, A)
    caja((7.4, .05, 3), (0, 6.86, Z + 2.9), mat('noche', '5a63c4', emi=.9), 0)
    for x in range(-3, 4): caja((.09, .16, 3.1), (x * 1.22, 6.8, Z + 2.9), A, 0)
    for z in (1.4, 2.9, 4.4): caja((7.5, .16, .09), (0, 6.8, Z + z), A, 0)
    pts = [(-5.6 + .35 * i, 4.6, Z + 3.1 - .055 * i + .34 * math.sin(i * .62)) for i in range(33)]; curva(pts, .035, LATON())
    for i in (8, 18, 28): esf(.17, (pts[i][0], pts[i][1], pts[i][2] + .2), ACERO())  # en reposo: solo en los valles
    for x in (-3, 0, 3): vara((x, 2.4, Z + 5.4), (x, 2.4, Z + 4.4), .012, NEGRO()); lampara((x, 2.4, Z + 4.3), '', 14, .11)
def estante(cur, fn, filas=4, y=6.6, ancho=9.6, luz=.9):
    m = NOGAL(); 
    for i in range(filas + 1): caja((ancho, .6, .07), (0, y, Z + .7 + i * 1.12), m, .01); 
    for i in range(filas): caja((ancho, .04, .9), (0, y + .26, Z + 1.24 + i * 1.12), mat('trasluz', LUZ[cur], emi=luz * .35), 0)
    for i in range(filas):
        x = -ancho / 2 + .3
        while x < ancho / 2 - .3: x += fn(x, y, Z + .74 + i * 1.12)
def d_quimica():
    # Estantes de frascos a contraluz.
    random.seed(4); cs = ['35c08a', '4aa7c9', 'd98a3a', 'b04a5a', 'd6c04a']
    def f(x, y, z):
        c = mat(f'fr{random.randrange(5)}', cs[random.randrange(5)], 0, .1, emi=.5); h = random.uniform(.35, .7); r = random.uniform(.13, .2); t = random.random()
        if t < .4: torno([(0, 0), (r * 1.3, 0), (r * 1.3, .06), (.06, h * .75), (.06, h), (0, h)], c, (x, y, z), 32)
        elif t < .75: cil(r, h * .8, (x, y, z + h * .4), c, bisel=.03); cil(r * .5, .1, (x, y, z + h * .85), NEGRO())
        else: esf(r * 1.25, (x, y, z + r * 1.2), c); cil(.05, h * .5, (x, y, z + r * 2.4), c)
        return r * 2 + random.uniform(.16, .4)
    estante('quimica', f)
    for x in (-3.2, 3.2): tira((x - 1.3, 1.8, Z + 5.4), (x + 1.3, 1.8, Z + 5.4), .05, 'e6fff2', 9)
def d_algebra():
    # Archivo de cajones: cada incógnita tiene su sitio.
    F = mat('cajon', '4d6f98', 0, .5); T = LATON()
    for i in range(13):
        for j in range(8):
            x = (i - 6) * .84; z = Z + .6 + j * .72; a = (i * 7 + j * 5) % 11 == 0
            caja((.78, .5, .66), (x, 6.55 - (.42 if a else 0), z), mat('cajon2', '9ccbff', emi=.35) if a else F, .02); esf(.045, (x, 6.25 - (.42 if a else 0), z), T)
    for x in (-2.6, 0, 2.6): vara((x, 1.8, Z + 6.5), (x, 1.8, Z + 4.5), .012, NEGRO()); cil(.34, .26, (x, 1.8, Z + 4.5), LATON(), r2=.1); lampara((x, 1.8, Z + 4.36), '', 14, .1)
def d_aritmetica():
    # Bodega de mercado: sacos, cajones y balanza al fondo.
    random.seed(7); cs = ['d98a3a', 'b04a3a', 'c9b04a', '6a8a4a', 'e6d3a8']
    def f(x, y, z):
        w = .62; caja((w, .5, .3), (x, y - .1, z + .15), ROBLE(), .02); c = mat(f'gr{random.randrange(5)}', cs[random.randrange(5)], 0, .6)
        for _ in range(9): esf(.085, (x + random.uniform(-.24, .24), y - .1 + random.uniform(-.18, .18), z + .34), c)
        return .74
    estante('aritmetica', f, 4, luz=1.1)
    for s in (-1, 1):
        for k in range(3): torno([(0, 0), (.44, 0), (.5, .25), (.46, .7), (.3, .92), (.34, 1.0), (0, .9)], mat('saco', 'b08d5e', 0, .95), (s * (3.9 + .55 * (k % 2)), 3.2 + k * .95, Z), 40)
    for i in range(9): x = -4.8 + i * 1.2; vara((x - .6, 2.4, Z + 5.2 - .22 * math.cos(0)), (x + .6, 2.4, Z + 5.2 - .22), .01, NEGRO()); lampara((x, 2.4, Z + 4.86), '', 12, .07)
def d_geometria():
    # Galería de yeso: arcos y sólidos.
    h = mat('hueco', 'ffb3bd', emi=.55); next(n for n in h.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (0, 0, 0, 1)
    Y = mat('yeso2', 'e3b3a8', 0, .75)
    for i in range(5):
        x = (i - 2) * 2.3; caja((1.6, .05, 2.4), (x, 6.88, Z + 1.7), mat('hueco', 'ffb3bd', emi=.55), 0); cil(.8, .05, (x, 6.9, Z + 2.9), mat('hueco', 'ffb3bd'), (R(90), 0, 0))
        curva([(x + .86 * math.cos(R(t)), 6.75, Z + 2.9 + .86 * math.sin(R(t))) for t in range(0, 181, 6)], .1, Y)
        for s in (-1, 1): cil(.1, 2.6, (x + s * .86, 6.75, Z + 1.6), Y)
        caja((.7, .7, .9), (x, 5.9, Z + .45), Y, .02); z = Z + 1.3
        if i == 0: cil(.36, .8, (x, 5.9, z), Y, r2=0)
        elif i == 1: caja((.56,) * 3, (x, 5.9, z - .1), Y, .01, (0, 0, R(30)))
        elif i == 3: esf(.36, (x, 5.9, z - .03), Y)
        else: cil(.3, .7, (x, 5.9, z - .05), Y, v=6)
def d_trigonometria():
    # Observatorio: ventana redonda graduada con el atardecer.
    c = Vector((0, 6.8, Z + 3.3)); cil(2.5, .05, c, mat('tarde', 'ff9a5e', emi=1.0), (R(90), 0, 0), v=96); L = LATON(); aro(2.55, .12, c - Vector((0, .1, 0)), L, (R(90), 0, 0)); aro(1.3, .03, c - Vector((0, .1, 0)), L, (R(90), 0, 0))
    for k in range(24): a = R(15 * k); q = Vector((math.cos(a), 0, math.sin(a))); vara(c + q * (1.3 if k % 2 == 0 else 2.3) - Vector((0, .1, 0)), c + q * 2.5 - Vector((0, .1, 0)), .028, L)
    for s in (-1, 1):
        for y in (1, 3.4, 5.8): curva([(s * 6.2 * math.cos(R(t)), y, Z + 6.4 * math.sin(R(t))) for t in range(0, 91, 6)], .09, mat('costilla', '8a5a42', 0, .6))
    for s in (-1, 1): lampara((s * 4.4, 3.4, Z + 3.4), '', 14, .13); vara((s * 4.4, 3.4, Z + 3.5), (s * 4.4, 3.4, Z + 6.5), .012, NEGRO())
def d_rm():
    # Cuarto de juegos: casillero con fichas y cubos.
    random.seed(11); cs = ['e8c94a', 'd9574c', '3f9b8f', '6a86d8', 'e39a3b', 'f0e6d6']
    for i in range(11):
        for j in range(7):
            x = (i - 5) * .94; z = Z + .7 + j * .8; caja((.86, .1, .72), (x, 6.86, z), mat('casilla', 'e8dc7a', emi=.18), .01)
            if random.random() < .5:
                m = mat(f'j{random.randrange(6)}', cs[random.randrange(6)], 0, .4, barniz=.4); t = random.random(); y = 6.5
                if t < .4: caja((.4,) * 3, (x, y, z - .14), m, .03, (0, 0, random.uniform(-.6, .6)))
                elif t < .7: esf(.22, (x, y, z - .13), m)
                else: cil(.25, .44, (x, y, z - .13), m, r2=0)
    for i in range(12): caja((.06, .5, 5.8), ((i - 5.5) * .94, 6.6, Z + 3.1), ROBLE(), 0)
    for j in range(8): caja((10.5, .5, .06), (0, 6.6, Z + .3 + j * .8), ROBLE(), 0)
    for x in (-2.8, 2.8): vara((x, 1.8, Z + 6.5), (x, 1.8, Z + 4.7), .012, NEGRO()); lampara((x, 1.8, Z + 4.5), '', 12, .22)
def d_rv():
    # Biblioteca.
    random.seed(3); cs = ['1f7a80', '8a4a3a', 'c9a55a', '2f4866', 'd9cbb0', '5a2f3a', '3f6a4a']
    def f(x, y, z):
        w = random.uniform(.07, .15); h = random.uniform(.62, .92); caja((w, .4, h), (x, y - .02, z + h / 2), mat(f'li{random.randrange(7)}', cs[random.randrange(7)], 0, .6), .008, (0, R(random.choice((0, 0, 0, 0, 6))), 0)); return w + .012
    estante('razonamiento-verbal', f, 5, luz=.6)
    for x in (-3, 0, 3): vara((x, 2, Z + 6.5), (x, 2, Z + 4.7), .012, NEGRO()); cil(.3, .3, (x, 2, Z + 4.7), mat('pantalla', '1f7a80', 0, .4), r2=.16); lampara((x, 2, Z + 4.56), '', 14, .1)
DECO = {'sala': d_sala, 'fisica': d_fisica, 'quimica': d_quimica, 'algebra': d_algebra, 'aritmetica': d_aritmetica, 'geometria': d_geometria, 'trigonometria': d_trigonometria, 'razonamiento-matematico': d_rm, 'razonamiento-verbal': d_rv}

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('curso'); a.add_argument('salida'); a.add_argument('--vertical', action='store_true'); a.add_argument('--ancho', type=int, default=0); a.add_argument('--muestras', type=int, default=28); q = a.parse_args(); os.makedirs(q.salida, exist_ok=True)
    for cur in (DECO if q.curso == 'todos' else q.curso.split(',')):
        bpy.ops.wm.read_factory_settings(use_empty=True); L = lin(LUZ[cur]); nave(cur); DECO[cur](); mesa(cur)
        s = estudio_cuarto = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = q.muestras; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04
        s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .1
        w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (L[0] * .4 + .1, L[1] * .4 + .1, L[2] * .4 + .1, 1); bg.inputs[1].default_value = .12
        area((0, -.6, 4.4), (0, 0, 0), 230, 1.4, (1, .92, .8)); area((0, 4.4, Z + 6), (0, 6.6, Z + 2.4), 260, 5, L); area((-4.5, 3.5, Z + 5.6), (-6, 4, Z), 90, 2, (1, .85, .66)); area((4.5, 3.5, Z + 5.6), (6, 4, Z), 90, 2, (1, .85, .66)); area((0, -6, 3.5), (0, 0, -.5), 60, 4, L)
        W = q.ancho or (640 if q.vertical else 1280); s.render.resolution_x = W; s.render.resolution_y = round(W * (16 / 9 if q.vertical else 9 / 16))
        c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o; c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36
        # La mesa queda en el tercio de abajo: los paneles flotan encima.
        o.location, t, c.lens = ((0, -8.6, 2.5), Vector((0, 0, 1.75)), 48) if q.vertical else ((0, -8.2, 2.1), Vector((0, 0, 1.25)), 34)
        o.rotation_euler = (t - o.location).to_track_quat('-Z', 'Y').to_euler(); c.dof.use_dof = True; c.dof.focus_distance = 7.4; c.dof.aperture_fstop = .55
        s.render.image_settings.file_format = 'PNG'; s.render.filepath = os.path.join(q.salida, f'{cur}{"-v" if q.vertical else ""}.png'); bpy.ops.render.render(write_still=True)
