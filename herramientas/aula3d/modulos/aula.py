"""El salón: piso de cancha, zócalo, ventanas altas al barrio y al cerro, tijerales, guirnaldas y la pizarra del avance.
Los módulos no van aquí: al hornear, luz.py los pone enteros en su sitio para que el piso y las paredes reciban su sombra."""
import math, random
from math import radians as R, cos, sin, pi
import plano as P
W, L, H = P.ANCHO, P.LARGO, P.ALTO; h = W / 2
class como:
    """Todo lo que se arma adentro sale como una pieza aparte (el techo y el muro de la puerta se esconden al mirar desde arriba)."""
    def __init__(s, n): s.n = n
    def __enter__(s): import bpy; s.a = set(bpy.data.objects)
    def __exit__(s, *_):
        import bpy
        for o in set(bpy.data.objects) - s.a:
            if 'pieza' not in o: o['pieza'] = s.n; o['eje'] = (0, 0, 0)
def armar(k, salon='ciencias'):
    """Los dos salones son gemelos: la misma malla. Cambian el color de los banderines y la sombra de lo que tiene adentro cada uno."""
    random.seed(5)
    crema = k.mat('crema', 'f6eddc', 0, .85); zoc = k.mat('zocalo', '78aba7', 0, .6); lista = k.madera('lista', 'c18a54', '94653a', 2, .45); techo = k.mat('techo', 'f2e9d8', 0, .9); viga = k.madera('viga', 'd3a874', 'ab7f50', 1.2, .55)
    hierro = k.mat('hierro', '3a3532', .6, .45); la = k.LATON()
    piso = k.caja((W, L, .1), (0, L / 2, -.05), tablado(k), 0); piso['piso'] = 1
    # Muros: zócalo, listón y pared hasta la ventana; las ventanas van en los paños, entre pilares.
    paños = 8; paso = L / paños
    for s in (-1, 1):
        x = s * (h + .05); k.caja((.1, L, 1.25), (x, L / 2, .625), zoc, 0); k.caja((.06, L, .1), (s * (h - .02), L / 2, 1.3), lista, .01); k.caja((.05, L, .16), (s * (h - .02), L / 2, .08), lista, .01)
        k.caja((.1, L, 1.55), (x, L / 2, 2.02), crema, 0); k.caja((.1, L, .5), (x, L / 2, H - .25), crema, 0)
        for i in range(paños + 1): k.caja((.24, .34, H), (s * (h - .1), min(max(i * paso, .17), L - .17), H / 2), crema, .02)
        for i in range(paños):
            y = (i + .5) * paso; g = paso - .34; z0, z1 = 2.8, H - .5
            v = k.caja((.02, g, z1 - z0), (s * (h + .09), y, (z0 + z1) / 2), cielo(k), 0)
            k.caja((.2, g, .07), (s * (h - .02), y, z0), lista, .01); k.caja((.12, g, .06), (s * h, y, z1), lista, .01)
            for j in range(1, 4): k.caja((.06, .045, z1 - z0), (s * (h + .02), y - g / 2 + g * j / 4, (z0 + z1) / 2), lista, 0)
            k.caja((.06, g, .04), (s * (h + .02), y, (z0 + z1) / 2 + .15), lista, 0)
    afuera(k, paños, paso)
    def frente(y, s):
        yy = y + s * .05; k.caja((W, .1, 1.25), (0, yy, .625), zoc, 0); k.caja((W, .1, H - 1.25), (0, yy, (H + 1.25) / 2), crema, 0); k.caja((W, .06, .1), (0, y - s * .02, 1.3), lista, .01)
    frente(L, 1)
    def sur():      # el muro de la entrada, con su hueco: la puerta se abre de verdad (las hojas son piezas aparte)
        v = 1.05; a = (W / 2 - v); z = 2.55
        for s in (-1, 1): x = s * (v + a / 2); k.caja((a, .1, 1.25), (x, -.05, .625), zoc, 0); k.caja((a, .1, z - 1.25), (x, -.05, (z + 1.25) / 2), crema, 0); k.caja((a, .06, .1), (x, .02, 1.3), lista, .01)
        k.caja((W, .1, H - z), (0, -.05, (H + z) / 2), crema, 0)
    with como('sur'): sur(); puerta(k, lista, la)
    with como('techo'):
        # Techo a dos aguas con tijerales a la vista.
        alto = 1.5; ang = math.atan2(alto, h)
        for s in (-1, 1):
            k.caja((math.hypot(h, alto) + .1, L, .06), (s * h / 2, L / 2, H + alto / 2 + .03), techo, 0, (0, s * ang, 0))
            for j in range(1, 6): t = j / 6; k.caja((.09, L, .12), (s * h * t, L / 2, H + alto * (1 - t) - .08), viga, 0)
        for y in (0, L): 
            import bpy
            me = bpy.data.meshes.new('timpano'); vs = [(-h, y, H), (h, y, H), (0, y, H + alto)]; me.from_pydata(vs, [], [(0, 2, 1) if y == 0 else (0, 1, 2)]); o = bpy.data.objects.new('timpano', me); bpy.context.scene.collection.objects.link(o); k.pon(o, crema, 0, False)
        for i in range(1, paños):
            y = i * paso; k.caja((W, .12, .2), (0, y, H - .05), viga, .01); k.caja((.12, .12, alto), (0, y, H + alto / 2), viga, .01)
            for s in (-1, 1): k.caja((math.hypot(h, alto), .12, .16), (s * h / 2, y, H + alto / 2 - .12), viga, 0, (0, s * ang, 0)); k.vara((s * h * .5, y, H), (s * .08, y, H + alto * .62), .045, viga, 6)
        # Lámparas de campana sobre el pasillo.
        camp = k.mat('campana', '3f7378', .2, .4, barniz=.4)
        for y in (3.6, 8.2, 13.6, 19, 24.4):
            k.vara((0, y, H + .6), (0, y, 4.05), .012, hierro, 5); k.torno([(.05, .3), (.09, .28), (.13, .18), (.36, .02), (.38, 0), (.34, .0), (.1, .16), (.04, .2)], camp, (0, y, 3.75), 20); k.esf(.085, (0, y, 3.82), k.mat('foco-apagado', 'f7f1e4', emi=.5), 12)
        reflectores(k, hierro, salon)
        # Guirnaldas: el color dice qué curso viene; de cada lado, el del curso que está debajo, y papel crema al centro.
        for n, y in enumerate((5.9, 10.9, 16.3, 21.7, 26.6)):
            y2 = y + (1.2 if n % 2 else -1.2); N = 17; pts = []
            for i in range(N + 1):
                t = i / N; pts.append((-h + .2 + (W - .4) * t, y + (y2 - y) * t, H - .5 - .85 * 4 * t * (1 - t)))
            k.curva(pts, .009, hierro)
            for i in range(1, N):
                a, b, c = pts[i]
                if i % 2: k.esf(.045, (a, b, c - .07), k.mat('chispa', 'fff0cf', emi=.9), 8)
                else:
                    import bpy
                    me = bpy.data.meshes.new('band'); me.from_pydata([(a - .17, b, c - .01), (a + .17, b, c - .01), (a, b, c - .4), (a - .17, b + .012, c - .01), (a + .17, b + .012, c - .01), (a, b + .012, c - .4)], [], [(0, 2, 1), (3, 4, 5)]); o = bpy.data.objects.new('band', me); bpy.context.scene.collection.objects.link(o); q = 'efe2c8' if abs(a) < 2.6 or n > 3 or i % 4 == 0 else P.PALETA[P.SALONES[salon]['o' if a < 0 else 'e'][n][0]]['acento']; k.pon(o, k.mat('b' + q, q, 0, .8), 0, False)
    pizarra(k, lista, hierro); lineas(k); trastos(k, lista, hierro)
def cielo(k):
    import bpy
    m = bpy.data.materials.get('cielo')
    if m: return m
    m = k.mat('cielo', '6f7fd0', 0, 1, emi=1); t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeSeparateXYZ'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 2.8; mr.inputs['From Max'].default_value = 4.3; r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].color = k.lin('e8f2f7'); e[1].color = k.lin('6fb0ea'); x = e.new(.4); x.color = k.lin('b3daf3')
    t.links.new(g.outputs['Position'], s.inputs[0]); t.links.new(s.outputs[2], mr.inputs[0]); t.links.new(mr.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], p.inputs['Emission Color']); p.inputs['Base Color'].default_value = (0, 0, 0, 1); p.inputs['Emission Strength'].default_value = 2.2; return m
def pizarra(k, lista, hierro):
    y = L - .06; k.caja((7.2, .06, 2.0), (0, y, 2.25), k.mat('pizarra', '1f3d36', 0, .75), 0)
    for z in (1.2, 3.3): k.caja((7.44, .12, .12), (0, y - .02, z), lista, .015)
    for x in (-3.66, 3.66): k.caja((.12, .12, 2.2), (x, y - .02, 2.25), lista, .015)
    k.caja((6.6, .2, .05), (0, y - .1, 1.12), lista, .01)
    for i, c in enumerate(('ffffff', 'f5c56f', '9ccbff', 'ffb3bd')): k.cil(.018, .12, (-2 + i * .22, y - .13, 1.16), k.mat('tiza' + c, c, 0, .9), (0, R(90), .3 * i), v=8)
    k.caja((.3, .09, .08), (.6, y - .13, 1.18), k.mat('mota', 'b9674a', 0, .9), .015)
    k.cil(.34, .07, (0, y - .04, 3.95), lista, (R(90), 0, 0), .01, v=32); k.cil(.29, .08, (0, y - .045, 3.95), k.mat('esfera', 'f7efdf', 0, .5), (R(90), 0, 0), v=32)
    for i in range(12): a = R(30 * i); k.caja((.016, .01, .05 if i % 3 else .08), (.24 * sin(a), y - .092, 3.95 + .24 * cos(a)), hierro, 0, (0, a, 0))
    for a, l in ((R(-60), .13), (R(48), .2)): k.caja((.02, .01, l), (l / 2 * sin(a), y - .1, 3.95 + l / 2 * cos(a)), hierro, 0, (0, a, 0))
def puerta(k, lista, la):
    m = k.madera('puerta', '9c5f34', '6a3b1c', 1.4, .45)
    for s in (-1, 1):      # cada hoja gira sobre su bisagra, hacia adentro
        h_ = [k.caja((1.035, .07, 2.54), (s * .5225, .0, 1.275), m, 0), k.esf(.045, (s * .1, .09, 1.12), la, 10), k.esf(.045, (s * .1, -.09, 1.12), la, 10)]
        h_ += [k.caja((.7, .03, .75), (s * .52, y, z), lista, .03) for z in (.72, 1.77) for y in (-.045, .045)]
        for o in h_: o['pieza'] = 'hoja-' + ('i' if s < 0 else 'd'); o['eje'] = (s * 1.02, 0, 0)
    for x in (-1.12, 1.12): k.caja((.14, .14, 2.66), (x, .06, 1.33), lista, .015)
    k.caja((2.38, .14, .14), (0, .06, 2.62), lista, .015)
    # Percheros y una banca a cada lado de la entrada.
    for s in (-1, 1):
        k.caja((2.6, .05, .14), (s * 3.1, .04, 1.75), lista, .01)
        for i in range(5): k.vara((s * 3.1 - 1.04 + i * .52, .06, 1.75), (s * 3.1 - 1.04 + i * .52, .19, 1.79), .014, la, 6)
        k.caja((2.4, .38, .06), (s * 3.1, .3, .46), lista, .015)
        for i in (-1, 1): k.caja((.07, .34, .44), (s * 3.1 + i * 1.0, .3, .22), lista, .01)
def lineas(k):
    """Las rayas de la cancha, a ras del piso."""
    import bpy
    def tira(pts, ancho, m, n):
        vs, fs = [], []
        for i, (a, b) in enumerate(pts):
            q = pts[min(i + 1, len(pts) - 1)]; r = pts[max(i - 1, 0)]; dx, dy = q[0] - r[0], q[1] - r[1]; l = math.hypot(dx, dy); nx, ny = -dy / l * ancho / 2, dx / l * ancho / 2
            vs += [(a + nx, b + ny, .004), (a - nx, b - ny, .004)]
            if i: j = 2 * i; fs.append((j - 2, j - 1, j + 1, j))
        me = bpy.data.meshes.new(n); me.from_pydata(vs, [], fs); o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); k.pon(o, m, 0, False)
    b = k.mat('raya', 'f2e8d5', 0, .6); c = k.mat('raya2', '3f8f95', 0, .6); cy = 16.3
    tira([(1.9, .9), (1.9, L - .9)], .06, b, 'r'); tira([(-1.9, .9), (-1.9, L - .9)], .06, b, 'r'); tira([(-1.9, cy), (1.9, cy)], .06, b, 'r')
    tira([(1.35 * cos(R(t)), cy + 1.35 * sin(R(t))) for t in range(0, 361, 10)], .06, b, 'r'); tira([(1.35 * cos(R(t)), 3.6 + 1.35 * sin(R(t))) for t in range(0, 361, 10)], .06, c, 'r')
    tira([(1.9 * cos(R(t)), L - 2.2 + 1.9 * sin(R(t)) * -.8) for t in range(0, 181, 10)], .06, c, 'r')
def trastos(k, lista, hierro):
    """Lo que hace que se sienta usado: estantes con libros, plantas, un globo y cajas."""
    cs = ['b5482f', '2f5f86', 'd9a23c', '2f7a63', '7a3f5c', 'e6d6b8', '3d4a66']
    for s in (-1, 1):
        x = s * 5.35; y = L - .28
        for z in (.05, .55, 1.05, 1.55): k.caja((2.1, .42, .04), (x, y, z), lista, .006)
        for i in (-1, 1): k.caja((.05, .42, 1.55), (x + i * 1.05, y, .78), lista, .006)
        for z in (.07, .57, 1.07):
            q = x - .98
            while q < x + .9:
                w = random.uniform(.035, .07); t = random.uniform(.26, .4)
                if random.random() > .14: k.caja((w, .26, t), (q, y - .04, z + t / 2), k.mat('lib' + (c := random.choice(cs)), c, 0, .7), 0, (0, random.choice((0, 0, 0, .12)), 0))
                q += w + .006
    k.esf(.24, (5.0, L - .3, 1.98), k.mat('globo', '3f86a8', 0, .35, barniz=.5), 20); k.cil(.13, .05, (5.0, L - .3, 1.6), lista, v=16); k.aro(.28, .012, (5.0, L - .3, 1.98), k.LATON(), (R(90), R(23), 0), 28, 5)
    hoja = k.mat('hoja', '3f7a4a', 0, .6); barro = k.mat('barro', 'b9643f', 0, .8)
    for x, y, t in ((-6.25, 5.5, 1.1), (6.25, 5.5, .95), (-6.25, 10.9, .85), (6.25, 10.9, 1.0), (-6.25, 16.3, 1.0), (6.25, 16.3, .85), (-6.25, 21.7, .9), (6.25, 21.7, 1.1)):
        k.torno([(0, 0), (.17, 0), (.24, .36), (.26, .38), (.22, .38), (0, .34)], barro, (x, y, 0), 16)
        for i in range(9):
            a = i * 2.4 + x; inc = .25 + .09 * (i % 4); l = t * (.75 + .06 * (i % 5)); pts = [(x + sin(a) * inc * q * q * l * 1.3, y + cos(a) * inc * q * q * l * 1.3, .34 + l * q * (1 - .22 * q)) for q in (0, .35, .7, 1)]
            import bpy
            vs, fs = [], []
            for j, p in enumerate(pts):
                an = (.02, .075, .06, .0)[j]; vs += [(p[0] + cos(a) * an, p[1] - sin(a) * an, p[2]), (p[0] - cos(a) * an, p[1] + sin(a) * an, p[2])]
                if j: q = 2 * j; fs += [(q - 2, q - 1, q + 1, q)]
            n = len(vs); vs += vs; fs += [tuple(v + n for v in f[::-1]) for f in fs]; me = bpy.data.meshes.new('hoja'); me.from_pydata(vs, [], fs); o = bpy.data.objects.new('hoja', me); bpy.context.scene.collection.objects.link(o); k.pon(o, hoja, 0)
def tablado(k):
    """Madera de cancha con uso: más clara por donde se camina."""
    m = k.mat('piso', 'c0976d', 0, .5); t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); N = t.nodes.new; Lk = t.links.new
    g = N('ShaderNodeNewGeometry'); x = N('ShaderNodeSeparateXYZ'); a = N('ShaderNodeMath'); a.operation = 'ABSOLUTE'; r = N('ShaderNodeMapRange'); r.inputs['From Min'].default_value = 2.1; r.inputs['From Max'].default_value = .2; r.interpolation_type = 'SMOOTHSTEP'
    n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .55; n.inputs['Detail'].default_value = 4; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; c = N('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].color = k.lin('ae845c'); e[1].color = k.lin('d5b086'); e[1].position = .62
    Lk(g.outputs['Position'], n.inputs['Vector']); Lk(g.outputs['Position'], x.inputs[0]); Lk(x.outputs[0], a.inputs[0]); Lk(a.outputs[0], r.inputs[0]); Lk(r.outputs[0], mu.inputs[0]); Lk(n.outputs[0], mu.inputs[1]); Lk(mu.outputs[0], c.inputs[0]); Lk(c.outputs[0], p.inputs['Base Color']); return m
def plancha(k, vs, m):
    """Un recorte plano. vs = [(x, y, z)…] en orden."""
    import bpy
    me = bpy.data.meshes.new('p'); me.from_pydata(vs, [], [tuple(range(len(vs)))]); o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); return k.pon(o, m, 0, False)
def afuera(k, paños, paso):
    """Lo que se ve por las ventanas: el cerro y las azoteas del barrio, con sus fierros en espera y sus tanques. De día, con el sol
    encima. Es un barrio inventado del altiplano, no un sitio real."""
    r = random.Random(11)
    for s in (-1, 1):
        w = lambda y, z, d: (s * (h + .076 - d * .002), y, z); q = (lambda *v: v[::-1]) if s < 0 else (lambda *v: v)
        cerro = k.mat(f'cielo-cerro{s}', 'b3a27c' if s < 0 else 'c2ad82', 0, 1, emi=1.3); casa = [k.mat(f'cielo-casa{s}{i}', c, 0, 1, emi=1.2) for i, c in enumerate(('a8694f', 'b98263', '9a5f4a') if s < 0 else ('c98a6a', 'b8745a', 'd9c3a0'))]; foco = k.mat('cielo-foco', 'dcecf6', 0, 1, emi=1.4)
        alto = lambda y: 3.22 + .3 * sin(y * .31 + s) + .11 * sin(y * .83 + 2 * s) + .035 * sin(y * 2.7)
        for i in range(paños):
            a, b = i * paso + .17, (i + 1) * paso - .17; n = 9; ys = [a + (b - a) * j / n for j in range(n + 1)]
            plancha(k, q(w(a, 2.8, 0), *[w(y, alto(y), 0) for y in ys], w(b, 2.8, 0)), cerro); y = a
            while y < b - .1:
                an = min(r.uniform(.4, .95), b - y); al = r.uniform(.1, .42); m = r.choice(casa); plancha(k, q(w(y, 2.8, 1), w(y, 2.8 + al, 1), w(y + an, 2.8 + al, 1), w(y + an, 2.8, 1)), m)
                if r.random() < .6:      # fierros para el piso que falta
                    for j in range(3): f = y + an * (.12 + .38 * j); plancha(k, q(w(f, 2.8 + al, 1), w(f, 2.8 + al + .1, 1), w(f + .012, 2.8 + al + .1, 1), w(f + .012, 2.8 + al, 1)), m)
                elif an > .5: c = y + an * .5; plancha(k, q(w(c - .07, 2.8 + al, 1), w(c - .08, 2.8 + al + .13, 1), w(c - .03, 2.8 + al + .18, 1), w(c + .03, 2.8 + al + .18, 1), w(c + .08, 2.8 + al + .13, 1), w(c + .07, 2.8 + al, 1)), m)
                if al > .22 and r.random() < .6: f = y + an * r.uniform(.2, .7); plancha(k, q(w(f, 2.8 + al - .14, 2), w(f, 2.8 + al - .06, 2), w(f + .06, 2.8 + al - .06, 2), w(f + .06, 2.8 + al - .14, 2)), foco)
                y += an + r.choice((0, 0, .06))
def reflectores(k, hierro, salon):
    """El foco de cada curso, a la vista: el claro que hay en el módulo sale de aquí (luz.py)."""
    import luz
    for c in P.puestos(salon):
        a, b = k.Vector(P.al_mundo(c, luz.FOCO[0])), k.Vector(P.al_mundo(c, luz.FOCO[1])); d = (b - a).normalized(); q = d.to_track_quat('Z', 'Y').to_euler()
        k.vara(a - d * .2, (a.x, a.y, H + .55), .012, hierro, 5); k.cil(.075, .24, a - d * .15, hierro, q, 0, r2=.1, v=14); k.cil(.085, .006, a - d * .024, k.mat('foco', 'fff3dc', emi=4), q, v=14)
