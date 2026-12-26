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
# Dónde cabe un personaje, en ejes del módulo (x, y): junto a sus cosas, sin tapar el proyector ni meterse al pasillo. Medido sobre las
# mallas: hay al menos 0,38 m de radio libre hasta 1,7 m de alto. Mira hacia quien visita el curso, que se para en (0, -5,2).
PERSONAJE = {'aritmetica': (2.5, -1.4), 'algebra': (1.4, -1.8), 'razonamiento-matematico': (1.3, -1.9), 'razonamiento-verbal': (1.2, -1.9),
             'geometria': (1.5, -1.9), 'trigonometria': (1.5, -1.9), 'fisica': (1.5, -2.0), 'quimica': (1.5, -2.2)}
PERSONAJE_MESA = (1.45, 4.1, 0)       # en el salón: el que acompaña tu mesa; mira a la puerta, que es por donde se llega
def personaje(c):
    """(x, y, giro en grados) en el salón. Giro 0 mira a la puerta."""
    x, y = PERSONAJE[c]; X, Y, _ = al_mundo(c, (x, y)); a, b, _ = al_mundo(c, (0, -5.2)); return (round(X, 2), round(Y, 2), round(math.degrees(math.atan2(a - X, Y - b)), 1))
def sitio(c):
    """(x, y, giro en grados) del centro de la planta. Girado, el frente (-y del módulo) mira al pasillo."""
    for l, cs in ORDEN.items():
        if c in cs: s = -1 if l == 'o' else 1; return (s * LADO, FILAS[cs.index(c)], -s * (90 - GIRO))
def tope_lejos(c):
    """Triángulos de la malla de lejos, por fila: la primera se mira desde la mesa del alumno; las últimas, a veinte metros."""
    return (8000, 5200, 4200, 4200)[next(cs.index(c) for cs in ORDEN.values() if c in cs)]
def al_mundo(c, p):
    x, y, g = sitio(c); g = math.radians(g); return (x + p[0] * math.cos(g) - p[1] * math.sin(g), y + p[0] * math.sin(g) + p[1] * math.cos(g), p[2] if len(p) > 2 else 0)

def ambiente(k, que):
    """El salón alrededor de lo que se hornea: ver luz.py. No se exporta."""
    import luz; return luz.mundo(k, que)

def ficha():
    return dict(ancho=ANCHO, largo=LARGO, alto=ALTO, mesa=MESA, huella=HUELLA, proyector=PROYECTOR, orden=ORDEN, personaje=PERSONAJE_MESA, modulos={c: dict(sitio=sitio(c), personaje=personaje(c), **PALETA[c]) for c in PALETA})
if __name__ == '__main__':
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'sala', 'aula', 'plano.json'); os.makedirs(os.path.dirname(f), exist_ok=True)
    json.dump(ficha(), open(f, 'w'), indent=1, ensure_ascii=False); print(open(f).read())
