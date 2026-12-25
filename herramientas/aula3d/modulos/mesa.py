"""La mesa del alumno: su escritorio, la silla con la mochila, la lámpara y lo que uno deja encima. El proyector va al centro."""
from math import radians as R, cos, sin, pi
def armar(k):
    ro = k.madera('tablero', 'b9854f', '7d5230', 2.2, .4); pata = k.mat('fierro', '2f4a50', .3, .45, barniz=.3); la = k.LATON(); ne = k.NEGRO()
    # Escritorio de colegio, ancho: tablero de madera, patas de tubo pintado y cajonera.
    k.caja((1.9, .95, .045), (0, 0, .7775), ro, .018); k.caja((1.78, .83, .07), (0, 0, .72), k.mat('faldon', '7d5230', 0, .6), .01)
    for x in (-.86, .86):
        for y in (-.38, .38): k.vara((x, y, .7), (x * 1.03, y * 1.08, .02), .022, pata, 10); k.cil(.03, .03, (x * 1.03, y * 1.08, .015), ne, v=10)
        k.vara((x * 1.02, -.4, .2), (x * 1.02, .4, .2), .016, pata, 8)
    k.vara((-.88, .4, .2), (.88, .4, .2), .016, pata, 8)
    # Lámpara de brazo.
    k.cil(.1, .025, (.74, .3, .812), pata, bisel=.006, v=24); a, b, c = (.74, .3, .82), (.86, .33, 1.14), (.6, .2, 1.36); k.vara(a, b, .012, la, 8); k.vara(b, c, .012, la, 8); k.esf(.02, b, la, 10); k.esf(.02, c, la, 10)
    o = k.torno([(.03, .1), (.045, .1), (.105, 0), (.1, 0), (.03, .085)], pata, (.565, .185, 1.27), 20); o.rotation_euler = (R(-12), R(28), 0); k.esf(.034, (.555, .18, 1.29), k.mat('foco-m', 'ffe3b5', emi=16), 10)
    # Cuaderno abierto, lápices, vaso, libros y una taza.
    pap = k.mat('papel', 'f6efe0', 0, .85); ry = k.mat('ray', '9fb6cf', 0, .9)
    for s in (-1, 1):
        k.caja((.2, .28, .012), (-.62 + s * .102, -.2, .807), pap, .004, (0, R(-s * 3), R(8)))
        for i in range(8): k.caja((.16, .0025, .001), (-.62 + s * .102 + .005 * i, -.3 + .028 * i, .8142), ry, 0, (0, R(-s * 3), R(8)))
    k.vara((-.5, -.33, .822), (-.36, -.18, .822), .005, k.mat('lapiz', 'e0a42f', 0, .4), 6)
    k.cil(.045, .11, (-.8, .27, .855), k.mat('lata', '3c8f95', 0, .35, barniz=.5), v=18)
    for i, h in enumerate(('d9574c', 'e0a42f', '4f9be8', '45a06f', 'f6efe0')): a = i * 1.26; k.vara((-.8 + .02 * cos(a), .27 + .02 * sin(a), .83), (-.8 + .055 * cos(a), .27 + .055 * sin(a), 1.0 + .012 * i), .005, k.mat('lp' + h, h, 0, .5), 6)
    z = .8
    for w, d, h, c, g in ((.27, .2, .04, '2f5f86', 6), (.25, .19, .032, 'b5482f', -5), (.23, .17, .045, '2f7a63', 11)):
        k.caja((w, d, h), (-.45, .3, z + h / 2), k.mat('tapa' + c, c, 0, .6), .004, (0, 0, R(g))); k.caja((w - .012, d, h * .7), (-.445, .296, z + h / 2), pap, 0, (0, 0, R(g))); z += h
    t = k.mat('taza', 'e9ded0', 0, .25, barniz=.7); k.torno([(0, 0), (.036, 0), (.042, .01), (.044, .09), (.039, .09), (.036, .014), (0, .012)], t, (.42, -.26, .8), 24); k.aro(.026, .006, (.47, -.26, .845), t, (R(90), 0, 0), 16, 6); k.cil(.038, .004, (.42, -.26, .875), k.mat('cafe', '4a2a18', 0, .1), v=20)
    k.caja((.3, .035, .004), (.62, -.12, .803), k.mat('regla', 'e8c65a', 0, .3), 0, (0, 0, R(-24)))
    # Silla con la mochila colgada.
    for x in (-.2, .2): k.vara((x, -.98, .02), (x, -.9, .46), .015, pata, 8); k.vara((x, -.56, .02), (x, -.6, .46), .015, pata, 8); k.vara((x, -.94, .46), (x, -1.03, .92), .015, pata, 8)
    k.caja((.46, .42, .035), (0, -.75, .475), ro, .015); k.caja((.46, .03, .22), (0, -1.01, .82), ro, .014, (R(-9), 0, 0))
    m = k.mat('mochila', '3d6f86', 0, .9); q = k.mat('mochila2', '2c5266', 0, .9); k.caja((.32, .17, .42), (0, -1.15, .62), m, .07); k.caja((.24, .07, .2), (0, -1.25, .52), q, .035); k.aro(.045, .011, (0, -1.1, .85), q, (R(90), 0, 0), 14, 6)
def bultos(k):
    import bpy
    d = bpy.data.lights.new('f', 'SPOT'); d.energy = 26; d.spot_size = R(110); d.spot_blend = .7; d.shadow_soft_size = .04; d.color = k.lin('ffdba6')[:3]; o = bpy.data.objects.new('f', d); o.location = (.55, .17, 1.25); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (k.Vector((0, -.1, .8)) - o.location).to_track_quat('-Z', 'Y').to_euler()
