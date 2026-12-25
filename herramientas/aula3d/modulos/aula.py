"""El salón: piso de cancha, zócalo, ventanas altas con el cielo de la tarde, tijerales, guirnaldas y la pizarra del avance.
Los módulos no van aquí: `bultos` solo pone cajas en su sitio para que el piso y las paredes reciban su sombra."""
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
        for o in set(bpy.data.objects) - s.a: o['pieza'] = s.n; o['eje'] = (0, 0, 0)
def armar(k):
    random.seed(5)
    crema = k.mat('crema', 'e9d9bd', 0, .85); zoc = k.mat('zocalo', '2f5f66', 0, .6); lista = k.madera('lista', 'a8713f', '6d4423', 2, .45); techo = k.mat('techo', 'd9c6a8', 0, .9); viga = k.madera('viga', 'b98a5a', '86603a', 1.2, .55)
    hierro = k.mat('hierro', '3a3532', .6, .45); la = k.LATON()
    piso = k.caja((W, L, .1), (0, L / 2, -.05), k.mat('piso', 'b08a60', 0, .6), 0); piso['piso'] = 1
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
    def frente(y, s):
        yy = y + s * .05; k.caja((W, .1, 1.25), (0, yy, .625), zoc, 0); k.caja((W, .1, H - 1.25), (0, yy, (H + 1.25) / 2), crema, 0); k.caja((W, .06, .1), (0, y - s * .02, 1.3), lista, .01)
    frente(L, 1)
    with como('sur'): frente(0, -1); puerta(k, lista, la)
    with como('techo'):
        # Techo a dos aguas con tijerales a la vista.
        alto = 1.5; ang = math.atan2(alto, h)
        for s in (-1, 1):
            k.caja((math.hypot(h, alto) + .1, L, .06), (s * h / 2, L / 2, H + alto / 2 + .03), techo, 0, (0, s * ang, 0))
            for j in range(1, 6): t = j / 6; k.caja((.09, L, .12), (s * h * t, L / 2, H + alto * (1 - t) - .08), viga, 0)
        for y in (0, L): 
            import bpy
            me = bpy.data.meshes.new('timpano'); vs = [(-h, y, H), (h, y, H), (0, y, H + alto)]; me.from_pydata(vs, [], [(0, 1, 2) if y == 0 else (0, 2, 1)][::1]); o = bpy.data.objects.new('timpano', me); bpy.context.scene.collection.objects.link(o); k.pon(o, crema, 0, False)
        for i in range(1, paños):
            y = i * paso; k.caja((W, .12, .2), (0, y, H - .05), viga, .01); k.caja((.12, .12, alto), (0, y, H + alto / 2), viga, .01)
            for s in (-1, 1): k.caja((math.hypot(h, alto), .12, .16), (s * h / 2, y, H + alto / 2 - .12), viga, 0, (0, s * ang, 0)); k.vara((s * h * .5, y, H), (s * .08, y, H + alto * .62), .045, viga, 6)
        # Lámparas de campana sobre el pasillo.
        camp = k.mat('campana', '27464b', .2, .4, barniz=.4)
        for y in (3.6, 8.2, 13.6, 19, 24.4):
            k.vara((0, y, H + .6), (0, y, 4.05), .012, hierro, 5); k.torno([(.05, .3), (.09, .28), (.13, .18), (.36, .02), (.38, 0), (.34, .0), (.1, .16), (.04, .2)], camp, (0, y, 3.75), 20); k.esf(.085, (0, y, 3.82), k.mat('foco', 'ffe9c4', emi=14), 12)
        # Guirnaldas: un foco y una banderola por curso, de pared a pared.
        cs = [P.PALETA[c] for c in P.PALETA]
        for n, y in enumerate((5.9, 10.9, 16.3, 21.7, 26.6)):
            y2 = y + (1.2 if n % 2 else -1.2); N = 17; pts = []
            for i in range(N + 1):
                t = i / N; pts.append((-h + .2 + (W - .4) * t, y + (y2 - y) * t, H - .5 - .85 * 4 * t * (1 - t)))
            k.curva(pts, .009, hierro)
            for i in range(1, N):
                a, b, c = pts[i]
                if i % 2: k.esf(.045, (a, b, c - .07), k.mat('chispa', 'ffd98f', emi=9), 8)
                else:
                    import bpy
                    me = bpy.data.meshes.new('band'); me.from_pydata([(a - .17, b, c - .01), (a + .17, b, c - .01), (a, b, c - .4), (a - .17, b + .012, c - .01), (a + .17, b + .012, c - .01), (a, b + .012, c - .4)], [], [(0, 2, 1), (3, 4, 5)]); o = bpy.data.objects.new('band', me); bpy.context.scene.collection.objects.link(o); q = cs[(i // 2 + n * 3) % 8]; k.pon(o, k.mat('b' + q['luz'], q['luz'], 0, .8), 0, False)
    pizarra(k, lista, hierro); lineas(k); trastos(k, lista, hierro)
def cielo(k):
    import bpy
    m = bpy.data.materials.get('cielo')
    if m: return m
    m = k.mat('cielo', '6f7fd0', 0, 1, emi=1); t = m.node_tree; p = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeSeparateXYZ'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 2.8; mr.inputs['From Max'].default_value = 4.3; r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].color = k.lin('ffb98a'); e[1].color = k.lin('5560b8'); x = e.new(.4); x.color = k.lin('c58fc0')
    t.links.new(g.outputs['Position'], s.inputs[0]); t.links.new(s.outputs[2], mr.inputs[0]); t.links.new(mr.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], p.inputs['Emission Color']); p.inputs['Base Color'].default_value = (0, 0, 0, 1); p.inputs['Emission Strength'].default_value = 1.5; return m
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
    for s in (-1, 1):
        k.caja((1.0, .07, 2.5), (s * .52, .05, 1.25), m, .01)
        for z in (.7, 1.75): k.caja((.7, .03, .75), (s * .52, .095, z), lista, .03)
        k.esf(.045, (s * .1, .14, 1.1), la, 10)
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
def bultos(k):
    """Estorbos con la forma aproximada de los módulos y sus lámparas: dan sombra y tiñen el piso. No se exportan."""
    import bpy
    for c, q in P.PALETA.items():
        x, y, g = P.sitio(c); m = k.mat('bulto' + c, q['fondo'], 0, .8)
        o = k.caja((4.4, 3.4, .06), (x, y, .03), m, 0, (0, 0, R(g))); a = P.al_mundo(c, (0, 1.55)); k.caja((4.2, .1, 2.5), (a[0], a[1], 1.3), m, 0, (0, 0, R(g))); b = P.al_mundo(c, (-1.15, -1)); k.caja((1.5, .7, .06), (b[0], b[1], .87), m, 0, (0, 0, R(g))); b = P.al_mundo(c, (.2, .8)); k.caja((2.6, .8, 1.1), (b[0], b[1], .6), m, 0, (0, 0, R(g)))
        d = bpy.data.lights.new('m' + c, 'AREA'); d.energy = 80; d.size = 1.0; d.color = k.lin(q['luz'])[:3]; f = P.al_mundo(c, (0, -1.9)); o = bpy.data.objects.new('m' + c, d); o.location = (f[0], f[1], 4.1); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (k.Vector((x, y, .8)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    for y in (3.6, 8.2, 13.6, 19, 24.4):
        d = bpy.data.lights.new('p', 'SPOT'); d.energy = 380; d.spot_size = R(125); d.spot_blend = .8; d.shadow_soft_size = .25; d.color = k.lin('fff0db')[:3]; o = bpy.data.objects.new('p', d); o.location = (0, y, 3.72); bpy.context.scene.collection.objects.link(o)
        d = bpy.data.lights.new('u', 'POINT'); d.energy = 34; d.shadow_soft_size = .5; d.color = k.lin('ffe3c0')[:3]; o = bpy.data.objects.new('u', d); o.location = (0, y + 1.4, 4.3); bpy.context.scene.collection.objects.link(o)
    for s in (-1, 1):
        for i in range(8):
            d = bpy.data.lights.new('v', 'AREA'); d.shape = 'RECTANGLE'; d.size = 3; d.size_y = 1.3; d.energy = 26; d.color = k.lin('9f9cf5')[:3]; o = bpy.data.objects.new('v', d); o.location = (s * (h - .3), (i + .5) * L / 8, 3.5); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (k.Vector((s * 2, (i + .5) * L / 8, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
