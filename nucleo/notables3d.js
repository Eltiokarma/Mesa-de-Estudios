/*
 * Productos notables en 3D (Mesa 2.0, 17 dic 2026): los bloques de la mesa «Arma y desarma» de
 * algebra.productos-notables. Cada término de una identidad es un bloque que se ve, y la animación lo separa y lo vuelve
 * a armar. Sin DOM ni three.js (regla 1): la pieza alg-cubo-3d solo dibuja lo que este módulo calcula. Funciona en el
 * navegador (window.Notables3D) y en Node.
 *
 * Usa el motor de plantillas/cuadrado-crece (piezasCuadrado, diferenciaCuadrados, reacomodo y piezasCubo) para no
 * repetir las piezas que ya tienen pruebas; lo busca al usarlo (en la app, los «requiere» cargan en orden).
 *
 *   CASOS                         los cinco casos, en orden: suma2, resta2, sxd, cubo, difcubos
 *   caso(id)                      { id, nombre, identidad, mayor: bool (pide a > b), dim: 2 | 3 }
 *   ajustar(id, a, b)             { a, b, ajustado }: en los casos que piden a > b, b baja a a − 1
 *   valores(id, a, b)             los términos de la identidad con números y los dos lados: { izq, der, terminos }
 *   escena(id, a, b, t)           { bloques, rotulos, caja, total, suma }   t de 0 a 1: el avance de la animación
 *   esquinas(bloque)              los ocho vértices del bloque (girado), en el orden de bits x, alto (z), fondo (y)
 *   alcance(id)                   el tamaño mayor de la escena con los a y b más grandes de la mesa (para la cámara)
 *
 *   medir(id, a, b)               los dos lados de la identidad medidos en los bloques (volúmenes y cajas), sin usar
 *                                 la fórmula: { izq, terminos, der, huecos }; las pruebas lo comparan con valores() y con
 *                                 evaluar() del motor de cuadrado-crece (cálculo aparte)
 *
 * Coordenadas del motor: x a la derecha, y hacia el frente (hacia la cámara de partida), z hacia arriba; en unidades
 * de largo (a = 4 mide 4). Un bloque: { id, termino, color, cx, cy, cz, w, p, h, rx, ry, rz, escala, fantasma, volumen }.
 * w, p y h son los lados en x, y y z antes de girar; rx, ry y rz, los giros (grados) alrededor de cada eje; escala, de
 * 0 (no está) a 1; fantasma: el contorno del cuadrado o del cubo de partida (a² o a³), que no es una pieza.
 *
 * En los casos de área (suma2, resta2, sxd), cada baldosa es una losa de alto 1: su volumen vale lo mismo que su área.
 *
 * Las fases de la animación: del 0 al 0,1 y del 0,9 al 1 todo queda quieto (se alcanza a ver el armado y el desarmado).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const M = nodo ? require('../plantillas/cuadrado-crece/motor.js') : null;
  const api = fabrica(() => M || root.MotorCuadrado);
  if (nodo) module.exports = api;
  else root.Notables3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const GROSOR = 1;          // alto de las losas de los casos de área
  const HUECO = 1.2;         // separación entre piezas al desarmar (suma2)
  const HUECO_CUBO = 2.4;    // la del cubo: más que en «El cubo que se abre», para que se vean las ocho piezas
  const SALE = 1.5;          // cuánto se alejan las piezas que se quitan
  const A_MAX = 6, B_MAX = 4; // los controles de la mesa
  const limpio = x => (Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) + 0 : x + 0);
  const sat = x => Math.max(0, Math.min(1, x));
  const suave = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  // Avance de una fase entre dos marcas de t (ya sin las esperas de los extremos), suavizado.
  const fase = (u, desde, hasta) => suave(sat((u - desde) / (hasta - desde)));
  const avance = t => sat((sat(t) - 0.1) / 0.8);
  const arco = s => Math.sin(Math.PI * s);   // sube y baja mientras viaja

  const CASOS = ['suma2', 'resta2', 'sxd', 'cubo', 'difcubos'];
  const DEF = {
    suma2: { nombre: '(a + b)²', identidad: '(a + b)² = a² + 2ab + b²', mayor: false, dim: 2 },
    resta2: { nombre: '(a − b)²', identidad: '(a − b)² = a² − 2ab + b²', mayor: true, dim: 2 },
    sxd: { nombre: '(a + b)(a − b)', identidad: '(a + b)(a − b) = a² − b²', mayor: true, dim: 2 },
    cubo: { nombre: '(a + b)³', identidad: '(a + b)³ = a³ + 3a²b + 3ab² + b³', mayor: false, dim: 3 },
    difcubos: { nombre: 'a³ − b³', identidad: 'a³ − b³ = (a − b)(a² + ab + b²)', mayor: true, dim: 3 },
  };
  function caso(id) {
    const d = DEF[id];
    if (!d) throw new Error(`caso desconocido: ${id}`);
    return Object.assign({ id }, d);
  }
  function numero(x, que) {
    if (typeof x !== 'number' || !Number.isFinite(x) || x <= 0) throw new Error(`${que} debe ser un número mayor que cero`);
    return x;
  }
  // Los casos con resta piden a > b (la figura es un cuadrado o un cubo al que se le quita algo). Si no, b baja a a − 1.
  function ajustar(id, a, b) {
    numero(a, 'a'); numero(b, 'b');
    if (caso(id).mayor && !(a > b)) {
      if (!(a > 1)) throw new Error('con a ≤ 1 no hay un b entero menor');
      return { a, b: a - 1, ajustado: true };
    }
    return { a, b, ajustado: false };
  }

  // Los términos de cada identidad, con números (cálculo directo, sin bloques).
  function valores(id, a0, b0) {
    const { a, b } = ajustar(id, a0, b0);
    const q = x => limpio(x);
    switch (id) {
      case 'suma2': return { a, b, izq: q((a + b) ** 2), terminos: { a2: q(a * a), ab2: q(2 * a * b), b2: q(b * b) }, der: q(a * a + 2 * a * b + b * b) };
      case 'resta2': return { a, b, izq: q((a - b) ** 2), terminos: { a2: q(a * a), ab2: q(2 * a * b), b2: q(b * b) }, der: q(a * a - 2 * a * b + b * b) };
      case 'sxd': return { a, b, izq: q((a + b) * (a - b)), terminos: { a2: q(a * a), b2: q(b * b), suma: q(a + b), resta: q(a - b) }, der: q(a * a - b * b) };
      case 'cubo': return { a, b, izq: q((a + b) ** 3), terminos: { a3: q(a ** 3), a2b3: q(3 * a * a * b), ab23: q(3 * a * b * b), b3: q(b ** 3) }, der: q(a ** 3 + 3 * a * a * b + 3 * a * b * b + b ** 3) };
      case 'difcubos': return { a, b, izq: q(a ** 3 - b ** 3), terminos: { a3: q(a ** 3), b3: q(b ** 3), resta: q(a - b), a2: q(a * a), ab: q(a * b), b2: q(b * b) }, der: q((a - b) * (a * a + a * b + b * b)) };
      default: return caso(id);
    }
  }

  // Un bloque a partir de su esquina menor (x, y, z) y sus lados.
  function bloque(o) {
    const b = Object.assign({ rx: 0, ry: 0, rz: 0, escala: 1, fantasma: false }, o);
    if (b.x !== undefined) { b.cx = b.x + b.w / 2; b.cy = b.y + b.p / 2; b.cz = b.z + b.h / 2; delete b.x; delete b.y; delete b.z; }
    b.volumen = limpio(b.w * b.p * b.h);
    for (const k of ['cx', 'cy', 'cz', 'rx', 'ry', 'rz', 'escala']) b[k] = limpio(b[k]);
    return b;
  }
  // Un rótulo: { id, texto, color, pos: [x, y, z], ve }. color: la variable CSS de la unidad ('c-o', 'c-f', 'c-i') o null (tinta).
  const rotulo = (id, texto, color, pos, ve = true) => ({ id, texto, color, pos: pos.map(limpio), ve: !!ve });
  const COLOR = { a2: 'c-o', ab: 'c-f', b2: 'c-i', a3: 'c-o', a2b: 'c-f', ab2: 'ink', b3: 'c-i', r: 'ink' };

  // ---------- (a + b)²: las cuatro baldosas de piezasCuadrado, que se separan ----------
  function suma2(a, b, u) {
    const s = fase(u, 0, 1), P = motor().piezasCuadrado({ a, b, hueco: HUECO, f: s });
    // En el motor de área, y crece hacia abajo en la hoja; aquí, hacia el frente.
    const bloques = P.piezas.map(p => bloque({ id: p.id, termino: p.tipo, color: COLOR[p.tipo], x: p.x, y: p.y, z: 0, w: p.w, p: p.h, h: GROSOR }));
    const rotulos = bloques.map(q => rotulo(q.id, q.termino === 'a2' ? 'a²' : q.termino === 'b2' ? 'b²' : 'ab', q.color, [q.cx, q.cy, GROSOR]));
    return { bloques, rotulos };
  }

  // ---------- (a − b)²: al cuadrado a² se le quita una tira ab, se le devuelve la esquina b² y se le quita otra tira ab ----------
  // La esquina b × b queda debajo de las dos tiras: al quitar las dos se iría dos veces; por eso vuelve una vez (+ b²).
  function resta2(a, b, u) {
    const c = a - b, A = fase(u, 0, 0.3), B = fase(u, 0.35, 0.6), C = fase(u, 0.65, 1);
    const marco = bloque({ id: 'marco', termino: 'a2', color: 'c-o', x: 0, y: 0, z: -0.1, w: a, p: a, h: 0.1, fantasma: true });
    const nucleo = bloque({ id: 'nucleo', termino: 'r', color: 'ink', x: 0, y: b, z: 0, w: c, p: c, h: GROSOR });
    // Tira 1 (atrás, a × b): se va hacia atrás. Tira 2 (a la derecha, b × (a − b)) y la esquina b² se van juntas a la derecha.
    const tira1 = bloque({ id: 'tira1', termino: 'ab', color: 'c-f', x: 0, y: -(b + SALE) * A, z: 1.5 * arco(A), w: a, p: b, h: GROSOR });
    const dx = (b + SALE) * C, dz = 1.5 * arco(C);
    const tira2 = bloque({ id: 'tira2', termino: 'ab', color: 'c-f', x: c + dx, y: b, z: dz, w: b, p: c, h: GROSOR });
    // La esquina b² baja desde arriba (aparece en la fase B) y se va con la tira 2.
    const esq = bloque({ id: 'esq', termino: 'b2', color: 'c-i', x: c + dx, y: 0, z: 3 * (1 - B) + dz, w: b, p: b, h: GROSOR, escala: sat(B * 3) });
    const bloques = [marco, nucleo, tira1, tira2, esq];
    const rotulos = [
      rotulo('a2', 'a²', 'c-o', [-0.35, a + 0.35, 0]),
      rotulo('nucleo', '(a − b)²', null, [c / 2, b + c / 2, GROSOR], C > 0.5),
      rotulo('tira1', 'ab', 'c-f', [tira1.cx, tira1.cy, tira1.cz + GROSOR / 2]),
      rotulo('tira2', 'ab', 'c-f', [tira2.cx, tira2.cy, dz + GROSOR], C > 0),
      rotulo('esq', 'b²', 'c-i', [esq.cx, esq.cy, esq.cz + GROSOR / 2], esq.escala > 0.5),
    ];
    return { bloques, rotulos };
  }

  // ---------- (a + b)(a − b): al cuadrado a² se le quita la esquina b²; la tira de al lado gira y arma el tablero ----------
  // Las piezas son las de diferenciaCuadrados (en la hoja, y crece hacia abajo; aquí se refleja para que la esquina
  // quede atrás) y el viaje de la tira, el de reacomodo.
  function sxd(a, b, u) {
    const D = motor().diferenciaCuadrados({ a, b }), A = fase(u, 0, 0.35), B = sat((u - 0.4) / 0.6);
    const ref = (y, h) => a - (y + h);
    const marco = bloque({ id: 'marco', termino: 'a2', color: 'c-o', x: 0, y: 0, z: -0.1, w: a, p: a, h: 0.1, fantasma: true });
    const fija = bloque({ id: 'fija', termino: 'a2', color: 'c-o', x: D.fija.x, y: ref(D.fija.y, D.fija.h), z: 0, w: D.fija.w, p: D.fija.h, h: GROSOR });
    // La esquina se levanta y se va hacia atrás: es lo que se resta.
    const hueco = bloque({ id: 'hueco', termino: 'b2', color: 'c-i', x: D.hueco.x + 0.6 * A, y: ref(D.hueco.y, D.hueco.h) - SALE * A, z: 2.2 * A, w: D.hueco.w, p: D.hueco.h, h: GROSOR });
    const r = motor().reacomodo({ a, b, f: suave(B) });
    const movil = bloque({ id: 'movil', termino: 'a2', color: 'c-o', cx: r.cx, cy: a - r.cy, cz: GROSOR / 2 + 1.2 * arco(suave(B)), w: D.movil.w, p: D.movil.h, h: GROSOR, rz: r.giro });
    const listo = B >= 1;
    const bloques = [marco, fija, movil, hueco];
    const rotulos = [
      rotulo('a2', 'a²', 'c-o', [-0.35, a + 0.35, 0], !listo),
      rotulo('hueco', 'b²', 'c-i', [hueco.cx, hueco.cy, hueco.cz + GROSOR / 2]),
      rotulo('suma', 'a + b', 'c-f', [(a + b) / 2, a + 0.5, 0], listo),
      rotulo('resta', 'a − b', 'c-f', [a + b + 1, b + (a - b) / 2, GROSOR], listo),
    ];
    return { bloques, rotulos };
  }

  // ---------- (a + b)³: las ocho piezas de piezasCubo, que se separan ----------
  function cubo(a, b, u) {
    const s = fase(u, 0, 1), C = motor().piezasCubo({ a, b, hueco: HUECO_CUBO, f: s });
    const nombre = { a3: 'a³', a2b: 'a²b', ab2: 'ab²', b3: 'b³' };
    // piezasCubo tiene y hacia el fondo; aquí y va hacia el frente: se refleja dentro del cubo (no cambia volúmenes).
    const L = a + b;
    const bloques = C.piezas.map((p, n) => bloque({ id: `p${n}`, termino: p.tipo, color: COLOR[p.tipo], x: p.x, y: L - p.y - p.p, z: p.z, w: p.w, p: p.p, h: p.h }));
    // Un rótulo por tipo, en la pieza más cercana a la vista de partida (adelante, arriba, a la derecha).
    const cerca = q => 2 * q.cy + q.cz + 0.5 * q.cx, mejor = {};
    for (const q of bloques) if (!mejor[q.termino] || cerca(q) > cerca(mejor[q.termino])) mejor[q.termino] = q;
    // El rótulo va en la esquina de arriba y de adelante de su pieza (en el centro, la pieza lo taparía).
    const rotulos = Object.keys(nombre).filter(k => mejor[k]).map(k => { const q = mejor[k]; return rotulo(k, nombre[k], COLOR[k] === 'ink' ? null : COLOR[k], [q.cx, q.cy + q.p / 2 + 0.1, q.cz + q.h / 2 + 0.1], s > 0.3); });
    return { bloques, rotulos };
  }

  // ---------- a³ − b³: al cubo a³ se le quita la esquina b³; lo que queda son tres losas de alto a − b ----------
  // Losa 1: todo el piso, a × a × (a − b). Losa 2: arriba a la izquierda, (a − b) × a × b. Losa 3: arriba a la derecha,
  // atrás, b × (a − b) × b. Al final se acuestan una al lado de la otra: tres losas del mismo alto a − b con bases a², ab
  // y b², que es (a − b)(a² + ab + b²).
  function difcubos(a, b, u) {
    const c = a - b, A = fase(u, 0, 0.3), B = fase(u, 0.35, 1), G = 1;
    const marco = bloque({ id: 'marco', termino: 'a3', color: 'c-o', x: 0, y: 0, z: 0, w: a, p: a, h: a, fantasma: true });
    // La esquina b³ sube y se va hacia atrás, fuera del camino de las losas.
    const esq = bloque({ id: 'esq', termino: 'b3', color: 'c-i', x: c, y: c - (a + SALE) * A, z: c + (b + 1) * A, w: b, p: b, h: b });
    const mezcla = (x0, x1) => x0 + (x1 - x0) * B;
    const losa1 = bloque({ id: 'losa1', termino: 'a2', color: 'c-o', x: 0, y: 0, z: 0, w: a, p: a, h: c });
    // Losa 2: de (c/2, a/2, c + b/2) a su sitio, a la derecha del piso; gira 90° alrededor de y (su grosor c queda de alto).
    const l2 = { cx: mezcla(c / 2, a + G + b / 2), cy: a / 2, cz: mezcla(c + b / 2, c / 2) + 1.5 * arco(B) };
    const losa2 = bloque({ id: 'losa2', termino: 'ab', color: 'c-f', cx: l2.cx, cy: l2.cy, cz: l2.cz, w: c, p: a, h: b, ry: 90 * B });
    // Losa 3: de (c + b/2, c/2, c + b/2) a su sitio, a la derecha de la losa 2, adelante; gira 90° alrededor de x.
    const l3 = { cx: mezcla(c + b / 2, a + 2 * G + b + b / 2), cy: mezcla(c / 2, a - b / 2), cz: mezcla(c + b / 2, c / 2) + 2 * arco(B) };
    const losa3 = bloque({ id: 'losa3', termino: 'b2', color: 'c-i', cx: l3.cx, cy: l3.cy, cz: l3.cz, w: b, p: c, h: b, rx: 90 * B });
    const listo = B >= 1;
    const bloques = [marco, losa1, losa2, losa3, esq];
    const rotulos = [
      rotulo('a3', 'a³', 'c-o', [-0.35, a + 0.35, a], B < 0.3),
      rotulo('esq', 'b³', 'c-i', [esq.cx, esq.cy, esq.cz + b / 2]),
      rotulo('losa1', 'a²', 'c-o', [a / 2, a / 2, c + 0.3], B >= 0.3),
      rotulo('losa2', 'ab', 'c-f', [losa2.cx, losa2.cy, losa2.cz + (listo ? c / 2 : b / 2) + 0.3], B >= 0.3),
      rotulo('losa3', 'b²', 'c-i', [losa3.cx, losa3.cy, losa3.cz + (listo ? c / 2 : b / 2) + 0.3], B >= 0.3),
      rotulo('alto', 'a − b', null, [-0.4, a + 0.4, c / 2], listo),
    ];
    return { bloques, rotulos };
  }

  const ARMAR = { suma2, resta2, sxd, cubo, difcubos };
  // ---------- Geometría de un bloque ----------
  const rad = g => g * Math.PI / 180;
  function girar(p, b) {
    let [x, y, z] = p;
    if (b.rx) { const c = Math.cos(rad(b.rx)), s = Math.sin(rad(b.rx)); [y, z] = [y * c - z * s, y * s + z * c]; }
    if (b.ry) { const c = Math.cos(rad(b.ry)), s = Math.sin(rad(b.ry)); [x, z] = [x * c + z * s, -x * s + z * c]; }
    if (b.rz) { const c = Math.cos(rad(b.rz)), s = Math.sin(rad(b.rz)); [x, y] = [x * c - y * s, x * s + y * c]; }
    return [x, y, z];
  }
  // Los ocho vértices: el bit 0 es x, el bit 1 es z (alto) y el bit 2 es y (fondo), como en la pieza alg-cubo-3d.
  function esquinas(b) {
    const out = [], k = b.escala;
    for (let n = 0; n < 8; n++) {
      const l = [(n & 1 ? 0.5 : -0.5) * b.w * k, (n & 4 ? 0.5 : -0.5) * b.p * k, (n & 2 ? 0.5 : -0.5) * b.h * k];
      const g = girar(l, b);
      out.push([b.cx + g[0], b.cy + g[1], b.cz + g[2]]);
    }
    return out;
  }
  function cajaDe(bloques) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const b of bloques) for (const e of esquinas(Object.assign({}, b, { escala: 1 }))) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], e[i]); hi[i] = Math.max(hi[i], e[i]); }
    return { lo, hi };
  }

  // escena(id, a, b, t): los bloques y rótulos en el instante t, y la caja de toda la animación (para centrar sin saltos).
  function escena(id, a0, b0, t) {
    const aj = ajustar(id, a0, b0), a = aj.a, b = aj.b;
    const u = avance(t === undefined ? 0 : t);
    const r = ARMAR[id](a, b, u);
    // La caja: la unión de los extremos y del medio de la animación.
    const todos = [0, 0.25, 0.5, 0.75, 1].reduce((xs, x) => xs.concat(ARMAR[id](a, b, x).bloques), []);
    const caja = cajaDe(todos);
    return Object.assign({ caso: id, a, b, ajustado: aj.ajustado, u: limpio(u), caja }, r);
  }
  // El encuadre: el mayor lado de la caja con los a y b más grandes de la mesa.
  function alcance(id) {
    const e = escena(id, A_MAX, caso(id).mayor ? Math.min(B_MAX, A_MAX - 1) : B_MAX, 0);
    return limpio(Math.max(e.caja.hi[0] - e.caja.lo[0], e.caja.hi[1] - e.caja.lo[1], e.caja.hi[2] - e.caja.lo[2]));
  }

  // ---------- Medir en los bloques (para las pruebas: la figura dice lo mismo que la identidad) ----------
  const volCaja = c => (c.hi[0] - c.lo[0]) * (c.hi[1] - c.lo[1]) * (c.hi[2] - c.lo[2]);
  // Cuánto se pisan dos bloques (ya enderezados: sus giros son de 0° o 90° en los extremos de la animación).
  function pisan(x, y) {
    const p = cajaDe([x]), q = cajaDe([y]);
    let v = 1;
    for (let i = 0; i < 3; i++) v *= Math.max(0, Math.min(p.hi[i], q.hi[i]) - Math.max(p.lo[i], q.lo[i]));
    return v;
  }
  // Un grupo de bloques que arma una caja sin huecos ni encimarse: devuelve el volumen de esa caja (si no, NaN).
  function armaCaja(bs) {
    const suma = bs.reduce((s, q) => s + q.volumen, 0), caja = cajaDe(bs);
    let encima = 0;
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) encima += pisan(bs[i], bs[j]);
    return Math.abs(volCaja(caja) - suma) < 1e-9 && encima < 1e-9 ? limpio(suma) : NaN;
  }
  const vol = bs => limpio(bs.reduce((s, q) => s + q.volumen, 0));
  function medir(id, a0, b0) {
    const e0 = escena(id, a0, b0, 0), e1 = escena(id, a0, b0, 1), G = GROSOR;
    const de = (e, ...ids) => e.bloques.filter(q => ids.includes(q.id));
    const piezas = e => e.bloques.filter(q => !q.fantasma);
    const porTermino = (e, k) => vol(piezas(e).filter(q => q.termino === k));
    const fondo = e => { const m = e.bloques.find(q => q.fantasma); return m ? limpio(m.w * m.p * (m.h > 0.5 ? m.h : 1)) : NaN; };
    let izq, terminos, der;
    switch (id) {
      case 'suma2':
        izq = armaCaja(piezas(e0)) / G;
        terminos = { a2: porTermino(e0, 'a2') / G, ab2: porTermino(e0, 'ab') / G, b2: porTermino(e0, 'b2') / G };
        der = terminos.a2 + terminos.ab2 + terminos.b2; break;
      case 'resta2': {
        // El a² de partida son el núcleo y las dos tiras; la segunda tira se va con la esquina: juntas, otra ab.
        const a2 = armaCaja(de(e0, 'nucleo', 'tira1', 'tira2')) / G;
        terminos = { a2: a2 === fondo(e0) ? a2 : NaN, ab2: (vol(de(e1, 'tira1')) + armaCaja(de(e1, 'tira2', 'esq'))) / G, b2: vol(de(e1, 'esq')) / G };
        izq = armaCaja(de(e1, 'nucleo')) / G;
        der = terminos.a2 - terminos.ab2 + terminos.b2; break;
      }
      case 'sxd': {
        const a2 = armaCaja(de(e0, 'fija', 'movil', 'hueco')) / G;
        terminos = { a2: a2 === fondo(e0) ? a2 : NaN, b2: vol(de(e0, 'hueco')) / G };
        izq = armaCaja(de(e1, 'fija', 'movil')) / G;
        der = terminos.a2 - terminos.b2; break;
      }
      case 'cubo':
        izq = armaCaja(piezas(e0));
        terminos = { a3: porTermino(e0, 'a3'), a2b3: porTermino(e0, 'a2b'), ab23: porTermino(e0, 'ab2'), b3: porTermino(e0, 'b3') };
        der = terminos.a3 + terminos.a2b3 + terminos.ab23 + terminos.b3; break;
      case 'difcubos': {
        const a3 = armaCaja(piezas(e0));
        izq = (a3 === fondo(e0) ? a3 : NaN) - vol(de(e0, 'esq'));
        // Al final, las tres losas tienen el mismo alto (a − b); su base es el volumen entre ese alto.
        const altos = de(e1, 'losa1', 'losa2', 'losa3').map(q => { const c = cajaDe([q]); return limpio(c.hi[2] - c.lo[2]); });
        const resta = altos.every(x => x === altos[0]) ? altos[0] : NaN;
        terminos = { resta, a2: vol(de(e1, 'losa1')) / resta, ab: vol(de(e1, 'losa2')) / resta, b2: vol(de(e1, 'losa3')) / resta };
        der = resta * (terminos.a2 + terminos.ab + terminos.b2); break;
      }
      default: caso(id);
    }
    const q = x => limpio(x);
    for (const k of Object.keys(terminos)) terminos[k] = q(terminos[k]);
    return { izq: q(izq), terminos, der: q(der) };
  }

  return { CASOS, GROSOR, A_MAX, B_MAX, caso, ajustar, valores, escena, esquinas, alcance, avance, medir };
});
