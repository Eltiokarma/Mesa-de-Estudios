"""El plano del aula: medidas, sitios y paleta. Lo leen el horno, los módulos y la app (plano.json sale de aquí).

Metros. x al este, y al fondo (la puerta está en y = 0), z arriba. En three.js: (x, z, -y).
"""
import json, math, os
ANCHO, LARGO, ALTO = 13.6, 29.0, 4.8
MESA = (0, 3.6)                       # la mesa del alumno; al fondo, en y = LARGO, la pizarra del avance
FILAS = (8.2, 13.6, 19.0, 24.4); LADO = 4.2; GIRO = 20   # los módulos miran al pasillo y 20° hacia la puerta
HUELLA = (4.4, 3.4, 3.0)              # ancho, fondo y alto máximo de un módulo
PROYECTOR = (-1.15, -1.0, .92)        # en el módulo: el disco de donde sale el holograma, sobre la mesa del curso
# Dos salones gemelos y un patio (docs/aula-mas-cursos.md). Cada uno usa las mismas medidas, con su propia puerta en (0, 0): la app los
# pone en el mismo sitio y corre el patio. 'o' es la pared de la izquierda de quien entra y 'e' la de la derecha; cada fila es un sitio, y un
# sitio puede llevar dos cursos, que comparten lugar y compañero (Iris): su piso gira y muestra uno o el otro.
SALONES = {
    'ciencias': dict(nombre='Salón de ciencias', o=[['aritmetica'], ['algebra'], ['razonamiento-matematico'], ['biologia']], e=[['geometria'], ['trigonometria'], ['fisica'], ['quimica']]),
    'letras': dict(nombre='Salón de letras', o=[['razonamiento-verbal', 'lenguaje'], ['literatura'], ['filosofia'], ['psicologia']], e=[['historia'], ['geografia'], ['economia'], ['educacion-civica']]),
}
ENTRE = 15.6                          # de puerta a puerta, por el patio: la de letras queda al este
# Cursos que ya tienen sitio y todavía no están en el catálogo. Apenas un curso entra al catálogo, su nombre sale de ahí.
NOMBRES = {'biologia': 'Biología', 'lenguaje': 'Lenguaje', 'literatura': 'Literatura', 'historia': 'Historia', 'geografia': 'Geografía', 'economia': 'Economía', 'filosofia': 'Filosofía', 'psicologia': 'Psicología', 'educacion-civica': 'Educación Cívica'}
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
    'biologia':                dict(fondo='0f5d6e', madera='b98a52', acento='2fb4cc', luz='8fe0ee'),
    'lenguaje':                dict(fondo='12595c', madera='7d5233', acento='37b7bd', luz='86dbe0'),      # el mismo lugar que Razonamiento verbal
    'literatura':              dict(fondo='8e2f3b', madera='8a5a36', acento='e2616f', luz='ffb0b4'),
    'filosofia':               dict(fondo='3f3a8a', madera='b98a52', acento='8f86f0', luz='b9b4ff'),
    'psicologia':              dict(fondo='87316f', madera='d9b98c', acento='da70bd', luz='f5b3e0'),
    'historia':                dict(fondo='9a4a1c', madera='8a5a36', acento='ea8a3e', luz='ffbf8a'),
    'geografia':               dict(fondo='2b6238', madera='d9b98c', acento='57b868', luz='a4e0a6'),
    'economia':                dict(fondo='6b5a10', madera='c99a5f', acento='d9b530', luz='efd77a'),
    'educacion-civica':        dict(fondo='1f4f86', madera='d9b98c', acento='4f9be8', luz='9ccbff'),
}
# Dónde cabe un personaje, en ejes del módulo (x, y): junto a sus cosas, sin tapar el proyector ni meterse al pasillo. Medido sobre las
# mallas: hay al menos 0,38 m de radio libre hasta 1,7 m de alto. Mira hacia quien visita el curso, que se para en (0, -5,2).
PERSONAJE = {'aritmetica': (2.5, -1.4), 'algebra': (1.4, -1.8), 'razonamiento-matematico': (1.3, -1.9), 'razonamiento-verbal': (1.2, -1.9),
             'geometria': (1.5, -1.9), 'trigonometria': (1.5, -1.9), 'fisica': (1.5, -2.0), 'quimica': (1.5, -2.2),
             'biologia': (1.3, -1.9)}
PERSONAJE_MESA = (1.45, 4.1, 0)       # en el salón: el que acompaña tu mesa; mira a la puerta, que es por donde se llega
def personaje(c):
    """(x, y, giro en grados) en el salón. Giro 0 mira a la puerta."""
    x, y = PERSONAJE[c]; X, Y, _ = al_mundo(c, (x, y)); a, b, _ = al_mundo(c, (0, -5.2)); return (round(X, 2), round(Y, 2), round(math.degrees(math.atan2(a - X, Y - b)), 1))
def salon_de(que):
    """En qué salón está lo que se hornea: un curso, 'aula' (ciencias) o 'aula-letras'."""
    return 'letras' if que.endswith('-letras') else next((s for s, v in SALONES.items() if any(que in f for l in 'oe' for f in v[l])), 'ciencias')
def fila(c): v = SALONES[salon_de(c)]; return next((l, i) for l in 'oe' for i, f in enumerate(v[l]) if c in f)
def puestos(s, con=None):
    """Los ocho cursos que se ven a la vez en un salón: el primero de cada sitio, o `con` en el suyo."""
    return [con if con in f else f[0] for l in 'oe' for f in SALONES[s][l]]
def sitio(c):
    """(x, y, giro en grados) del centro de la planta, en su salón. Girado, el frente (-y del módulo) mira al pasillo."""
    l, i = fila(c); s = -1 if l == 'o' else 1; return (s * LADO, FILAS[i], -s * (90 - GIRO))
def tope_lejos(c):
    """Triángulos de la malla de lejos, por fila: la primera se mira desde la mesa del alumno; las últimas, a veinte metros."""
    return (8000, 5200, 4200, 4200)[fila(c)[1]]
def al_mundo(c, p):
    x, y, g = sitio(c); g = math.radians(g); return (x + p[0] * math.cos(g) - p[1] * math.sin(g), y + p[0] * math.sin(g) + p[1] * math.cos(g), p[2] if len(p) > 2 else 0)

def ambiente(k, que):
    """El salón alrededor de lo que se hornea: ver luz.py. No se exporta."""
    import luz; return luz.mundo(k, que)

def ficha():
    """Un curso sin compañero no lleva `personaje`; uno con su compañero en otro curso del mismo sitio (Lenguaje), tampoco: `con` dice cuál."""
    def uno(c):
        v = SALONES[salon_de(c)]; l, i = fila(c); f = v[l][i]; d = dict(salon=salon_de(c), sitio=sitio(c))
        if len(f) > 1: d['con'] = [x for x in f if x != c]
        if c in PERSONAJE: d['personaje'] = personaje(c)
        if c in NOMBRES: d['nombre'] = NOMBRES[c]
        return dict(d, **PALETA[c])
    return dict(ancho=ANCHO, largo=LARGO, alto=ALTO, mesa=MESA, huella=HUELLA, proyector=PROYECTOR, personaje=PERSONAJE_MESA, entre=ENTRE,
                salones={s: dict(nombre=v['nombre'], orden={l: v[l] for l in 'oe'}) for s, v in SALONES.items()}, modulos={c: uno(c) for s in SALONES for l in 'oe' for f in SALONES[s][l] for c in f})
if __name__ == '__main__':
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'sala', 'aula', 'plano.json'); os.makedirs(os.path.dirname(f), exist_ok=True)
    json.dump(ficha(), open(f, 'w'), indent=1, ensure_ascii=False); print(open(f).read())
