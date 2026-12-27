"""El fondo de una lección contada: el aula de día con una pizarra y un papelógrafo, fotografiada desde donde mira el alumno.

    python3 fondo.py <muestras> <carpeta> [pc|cel]

Usa el salón y la luz de herramientas/aula3d (no los cambia). La cámara mira de frente y solo se corre el encuadre, así la pizarra sale
como un rectángulo exacto y encima se puede poner un dibujo de la página. `ENCUADRE` es lo que lee la página: va en fondo.json.
Todo en metros, con x hacia la derecha e y hacia arriba, medido en el plano de la pizarra.
"""
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, '..', 'aula3d'))
# x0, x1, y0, y1: lo que se ve. pizarra y papel: x, y de su esquina de abajo a la izquierda, ancho y alto. tilo: dónde se para (x, distancia delante de la pizarra).
ENCUADRE = {
    'pc': dict(px=(1720, 1100), ver=(-1.24, 2.2, -.16, 2.04), ojo=(.2, 1.12, 3.5), pizarra=(-1.13, .24, 2.2, 2.2 * 280 / 360), papel=None, tilo=(1.52, .34)),
    'cel': dict(px=(860, 1114), ver=(-1.15, 1.15, .2, 3.18), ojo=(0, 1.0, 3.3), pizarra=(-1.1, 1.4, 2.2, 2.2 * 280 / 360), papel=(-.14, .27, 1.22, 1.06), tilo=(-.47, 1.0)),
    # La pizarra donde el personaje escribe de verdad (docs/pizarra-viva.md): a su altura, y blanca, porque aquí sí se ve su superficie. Una sola foto para PC y celular; la página mueve el encuadre.
    'viva': dict(px=(2464, 1344), ver=(-1.36, 1.8, -.13, 1.5937), ojo=(.12, 1.0, 3.4), pizarra=(-1.18, .22, 2.36, .9), papel=None, tilo=(.06, .25), blanca=1.1),
}
SITIO = (0, 7.4)          # dónde queda la pizarra en el pasillo del salón: entre tu mesa y la primera fila

def mueble(k, e):
    """La pizarra con su marco de roble y su bandeja, y al lado el papelógrafo. Local: x a la derecha, y hacia el fondo, z arriba."""
    ro, ne, bl = k.ROBLE(), k.mat('taco-pizarra', '3a3530', 0, .45), k.mat('papelografo', 'fbf7ee', 0, .75); x, y, w, h = e['pizarra']; g = .055; o = []
    o += [k.caja((w + .02, .03, h + .02), (x + w / 2, .03, y + h / 2), k.mat('pizarra-blanca', 'fbf8f1', 0, .42) if e.get('blanca') else bl, .004)]
    for a in (x - g / 2, x + w + g / 2): o += [k.caja((g, .06, h + 2 * g), (a, .015, y + h / 2), ro, .012)]
    for a in (y - g / 2, y + h + g / 2): o += [k.caja((w, .06, g), (x + w / 2, .015, a), ro, .012)]
    o += [k.caja((w * .5, .1, .022), (x + w * .3, -.05, y - g - .005), ro, .006)]
    for i, c in enumerate(('f3efe6', 'e08a4a', '4f8fc0')): o += [k.cil(.009, .085, (x + w * .16 + i * .13, -.06, y - g + .015), k.mat('tiza' + c, c, 0, .8), (0, k.R(90), k.R(12 * i - 8)), .002, v=12)]
    for a in (x + .1, x + w - .1):
        o += [k.caja((.05, .05, y - g), (a, .05, (y - g) / 2 + .03), ro, .01), k.caja((.06, .5, .045), (a, .05, .06), ro, .012)]
        for b in (-.17, .27): o += [k.esf(.028, (a, b, .028), ne)]
    if e['papel']:
        x, y, w, h = e['papel']; o += [k.caja((w, .012, h), (x + w / 2, -.12, y + h / 2), bl, .003), k.caja((w + .06, .035, .06), (x + w / 2, -.12, y + h + .005), ro, .01)]
        for a in (x + .08, x + w - .08): o += [k.vara((a, -.09, y + h), (a + (.05 if a > x + w / 2 else -.05), .12, 0), .016, ro)]
    return o

def main():
    import bpy, numpy as np, horno, kit as k, luz; from PIL import Image
    mu, sal = int(sys.argv[1]), sys.argv[2]; os.makedirs(sal, exist_ok=True)
    for n in (sys.argv[3:] or ('pc', 'cel')):
        e = ENCUADRE[n]; horno.limpiar(); s = horno.escena(mu); c = luz.mundo(k, ''); M = k.Matrix.Translation((*SITIO, 0))
        for o in mueble(k, e): o.matrix_world = M @ o.matrix_world
        x0, x1, y0, y1 = e['ver']; X, H, D = e['ojo']; d = c.data; W = x1 - x0; r = s.render; r.resolution_x, r.resolution_y = e['px']; s.camera = c
        d.sensor_fit = 'HORIZONTAL'; d.lens = d.sensor_width * D / W; L = max(W, y1 - y0); d.shift_x = ((x0 + x1) / 2 - X) / W; d.shift_y = ((y0 + y1) / 2 - H) / W
        c.location = (SITIO[0] + X, SITIO[1] - D, H); c.rotation_euler = (k.R(90), 0, 0); d.dof.use_dof = True; d.dof.focus_distance = D; d.dof.aperture_fstop = d.lens / 1000 / .06
        s.cycles.use_denoising = True; r.image_settings.file_format = 'OPEN_EXR'; r.filepath = os.path.join(sal, n + '.exr'); bpy.ops.render.render(write_still=True)
        z = bpy.data.images.load(r.filepath); z.colorspace_settings.name = 'Non-Color'; a = np.empty(len(z.pixels), np.float32); z.pixels.foreach_get(a); a = a.reshape(r.resolution_y, r.resolution_x, -1)[::-1, :, :3]
        a = horno.curva(a); g = e.get('blanca')      # la superficie, un poco más clara de lo que la deja la penumbra del salón
        if g: x, y, w, h = e['pizarra']; X, Y = lambda v: round((v - x0) / W * a.shape[1]), lambda v: round((y1 - v) / (y1 - y0) * a.shape[0]); q = a[Y(y + h):Y(y), X(x):X(x + w)]; q[:] = np.minimum(1, q * g * np.array([1, 1.012, 1.03]))
        Image.fromarray((a * 255 + .5).astype('uint8')).save(os.path.join(sal, f'fondo-{n}.webp'), quality=80, method=6); print(n, os.path.getsize(os.path.join(sal, f'fondo-{n}.webp')) // 1024, 'KB')
    json.dump({n: {q: e[q] for q in ('px', 'ver', 'ojo', 'pizarra', 'papel', 'tilo')} for n, e in ENCUADRE.items() if n in (sys.argv[3:] or ('pc', 'cel'))}, open(os.path.join(sal, 'fondo.json'), 'w'), separators=(',', ':'))

if __name__ == '__main__': main()
