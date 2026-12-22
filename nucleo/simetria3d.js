/*
 * Simetrías de objetos en el espacio (Mesa 7, 22 dic 2026), sin DOM: el motor de la mesa «Objetos que calzan consigo
 * mismos» (pieza geo-objetos-simetria-3d). Un objeto es una lista de partes puestas en el espacio; un movimiento
 * (reflejo en un plano, giro alrededor de un eje o simetría respecto de un punto, siempre por el centro del objeto) es de
 * simetría si lleva cada parte justo sobre una parte igual. Eso se comprueba con los puntos de las partes: aquí no hay
 * una lista escrita de simetrías.
 *
 * Partes (metros de la escena, y hacia arriba, el centro del objeto en el origen):
 *   { k: 'caja', c, t: [x, y, z], r?: giro en y (°), mat }      { k: 'cil', a, b, r, mat }     { k: 'tubo', pts, r, mat }
 *   { k: 'esf', c, t: [semiejes], mat }                         { k: 'lat', perfil: [[r, y]…], mat }  (torno, eje vertical)
 *   { k: 'lam', pts: contorno, borde?, mat }                    lámina delgada (ala, pétalo, aspa)
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Simetria3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const rad = g => g * Math.PI / 180, EPS = 1e-6;
  const suma = (p, q) => p.map((v, i) => v + q[i]), por = (p, k) => p.map(v => v * k), punto = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const cerca = (p, q) => Math.abs(p[0] - q[0]) < EPS && Math.abs(p[1] - q[1]) < EPS && Math.abs(p[2] - q[2]) < EPS;

  // ---------- Movimientos ----------
  const DIAGONAL = por([1, 1, 1], 1 / Math.sqrt(3));
  // Plano vertical girado `ang` grados desde el que mira de frente a fondo: su normal.
  const normal = ang => [Math.cos(rad(ang)), 0, -Math.sin(rad(ang))];
  const reflejar = (p, n, s) => suma(p, por(n, -2 * (s === undefined ? 1 : s) * punto(p, n)));
  // Giro de `g` grados alrededor del eje unitario u que pasa por el origen (fórmula de Rodrigues).
  function girar(p, u, g) {
    const c = Math.cos(rad(g)), s = Math.sin(rad(g)), w = cruz(u, p), d = punto(u, p) * (1 - c);
    return [0, 1, 2].map(i => p[i] * c + w[i] * s + u[i] * d);
  }
  const MOVS = ['plano-v', 'plano-h', 'eje-v', 'eje-d', 'centro'];
  // Dónde está el punto p a una fracción s del movimiento (s = 1, la imagen). En un reflejo, cada punto cruza el plano en
  // línea recta y perpendicular; en un giro, por su arco; con el centro, en línea recta por el centro.
  function mover(p, mov, ang, s) {
    const k = s === undefined ? 1 : s;
    if (mov === 'plano-v') return reflejar(p, normal(ang), k);
    if (mov === 'plano-h') return reflejar(p, [0, 1, 0], k);
    if (mov === 'eje-v') return girar(p, [0, 1, 0], ang * k);
    if (mov === 'eje-d') return girar(p, DIAGONAL, ang * k);
    return por(p, 1 - 2 * k);
  }
  // La misma transformación como matriz 3×3 por columnas (imagen de cada eje): es lineal, todo pasa por el origen.
  const matriz = (mov, ang, s) => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => mover(e, mov, ang, s));

  // ---------- Objetos ----------
  const enY = (p, g) => girar(p, [0, 1, 0], g);
  const petalo = (largo, ancho, y0, y1, g) => {     // contorno de un pétalo o ala: puntas en el eje, ancho en el medio
    const pts = [];
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, u = (1 - Math.cos(a)) / 2; pts.push(enY([ancho * Math.sin(a), y0 + (y1 - y0) * u, 0.16 + largo * u], g)); }
    return pts;
  };
  // Media mariposa (lado derecho); la izquierda es su reflejo exacto en x = 0.
  const ALA1 = [[0.06, -0.05], [0.35, -0.55], [0.8, -0.98], [1.2, -1.12], [1.42, -1.0], [1.45, -0.7], [1.3, -0.35], [1.02, -0.05], [0.6, 0.08], [0.06, 0.08]];
  const ALA2 = [[0.06, 0.1], [0.55, 0.12], [0.95, 0.22], [1.12, 0.5], [1.02, 0.85], [0.8, 0.98], [0.66, 1.25], [0.52, 0.98], [0.28, 0.7], [0.06, 0.4]];
  const ala = (P, lado, alza) => P.map(([x, z]) => [lado * x, x * alza, z]);
  function mariposa() {
    const partes = [{ k: 'esf', c: [0, 0, -0.1], t: [0.1, 0.1, 0.24], mat: 'cuerpo' }, { k: 'esf', c: [0, 0, 0.42], t: [0.075, 0.075, 0.36], mat: 'cuerpo' }, { k: 'esf', c: [0, 0.02, -0.42], t: [0.09, 0.09, 0.09], mat: 'cuerpo' }];
    for (const l of [1, -1]) partes.push({ k: 'lam', pts: ala(ALA1, l, 0.5), borde: true, mat: 'ala' }, { k: 'lam', pts: ala(ALA2, l, 0.42), borde: true, mat: 'ala2' },
      { k: 'tubo', pts: [[l * 0.03, 0.06, -0.48], [l * 0.14, 0.2, -0.72], [l * 0.3, 0.28, -0.88]], r: 0.014, mat: 'cuerpo' });
    return { nombre: 'mariposa', art: 'La mariposa', partes, P: ala(ALA1, 1, 0.5)[4] };
  }
  function flor() {
    const partes = [{ k: 'lat', perfil: [[0, -1.2], [0.42, -1.2], [0.6, -0.55], [0.68, -0.55], [0.68, -0.4], [0.56, -0.4], [0.54, -0.47], [0, -0.47]], mat: 'maceta' },
      { k: 'cil', a: [0, -0.5, 0], b: [0, 0.78, 0], r: 0.05, mat: 'tallo' }, { k: 'esf', c: [0, 0.84, 0], t: [0.23, 0.13, 0.23], mat: 'polen' }];
    for (let i = 0; i < 6; i++) partes.push({ k: 'lam', pts: petalo(1.0, 0.3, 0.8, 1.12, 60 * i), borde: false, mat: 'petalo' });
    return { nombre: 'flor', art: 'La flor', partes, P: petalo(1.0, 0.3, 0.8, 1.12, 300)[8] };
  }
  function ventilador() {
    // Tres aspas inclinadas: un borde queda más alto que el otro. Por eso giran y calzan, pero su reflejo no.
    const aspa = g => [[-0.13, 0.05, 0.3], [0.13, -0.05, 0.3], [0.24, -0.1, 1.5], [-0.24, 0.1, 1.5]].map(p => enY(suma(p, [0, -0.3, 0]), g));
    const partes = [{ k: 'cil', a: [0, 0.68, 0], b: [0, 0.8, 0], r: 0.26, mat: 'metal' }, { k: 'cil', a: [0, -0.1, 0], b: [0, 0.7, 0], r: 0.04, mat: 'metal' },
      { k: 'cil', a: [0, -0.48, 0], b: [0, -0.1, 0], r: 0.32, mat: 'metal' }, { k: 'lat', perfil: [[0, -0.8], [0.12, -0.78], [0.22, -0.68], [0.26, -0.48], [0, -0.48]], mat: 'foco' }];
    for (let i = 0; i < 3; i++) partes.push({ k: 'lam', pts: aspa(120 * i), grosor: true, mat: 'aspa' });
    return { nombre: 'ventilador', art: 'El ventilador', partes, P: aspa(120)[2] };
  }
  function cubo() {
    return { nombre: 'cubo', art: 'El cubo', partes: [{ k: 'caja', c: [0, 0, 0], t: [1.7, 1.7, 1.7], filo: true, mat: 'madera' }], P: [-0.85, 0.85, 0.85] };
  }
  const GIRO_CANTARO = 60, GIRO_SILLA = 30;
  function cantaro() {
    const asa = l => [[0.3, 0.72], [0.62, 0.8], [0.86, 0.58], [0.84, 0.28], [0.62, 0.08]].map(([x, y]) => enY([l * x, y, 0], GIRO_CANTARO));
    return { nombre: 'cántaro', art: 'El cántaro', partes: [
      { k: 'lat', perfil: [[0, -1.05], [0.36, -1.05], [0.4, -0.98], [0.7, -0.6], [0.8, -0.2], [0.7, 0.15], [0.42, 0.45], [0.3, 0.68], [0.32, 0.9], [0.44, 1.05], [0.38, 1.05], [0.26, 0.9], [0.24, 0.68], [0, 0.6]], mat: 'losa' },
      { k: 'lat', perfil: [[0.79, -0.32], [0.815, -0.2], [0.79, -0.08]], mat: 'franja' },
      { k: 'tubo', pts: asa(1), r: 0.075, mat: 'losa' }, { k: 'tubo', pts: asa(-1), r: 0.075, mat: 'losa' }], P: asa(-1)[2] };
  }
  function silla() {
    const c = (x, y, z, a, b, d, mat) => ({ k: 'caja', c: enY([x, y, z], GIRO_SILLA), t: [a, b, d], r: GIRO_SILLA, mat });
    const partes = [c(0, -0.2, 0, 1.1, 0.1, 1.1, 'asiento')];
    for (const x of [-0.48, 0.48]) partes.push(c(x, -0.725, 0.48, 0.1, 0.95, 0.1, 'patas'), c(x, 0, -0.48, 0.1, 2.4, 0.1, 'patas'));
    for (const y of [0.45, 0.75, 1.05]) partes.push(c(0, y, -0.48, 0.86, 0.17, 0.05, 'respaldo'));
    return { nombre: 'silla', art: 'La silla', partes, P: enY([0.53, -0.15, 0.55], GIRO_SILLA) };
  }
  const OBJETOS = { mariposa: mariposa(), flor: flor(), ventilador: ventilador(), cubo: cubo(), cantaro: cantaro(), silla: silla() };
  const CASOS = Object.keys(OBJETOS);

  // ---------- ¿Calza? ----------
  // Firma de una parte: puntos que la determinan y, si es redonda, sus círculos (centro, normal, radio).
  function firma(p) {
    if (p.k === 'caja') {
      const o = []; for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) o.push(suma(p.c, enY([x * p.t[0], y * p.t[1], z * p.t[2]], p.r || 0)));
      return { puntos: o, circulos: [] };
    }
    if (p.k === 'lam' || p.k === 'tubo') return { puntos: p.pts, circulos: [] };
    if (p.k === 'cil') { const u = suma(p.b, por(p.a, -1)), L = Math.hypot(...u), n = por(u, 1 / L); return { puntos: [], circulos: [p.a, p.b].map(c => ({ c, n, r: p.r })) }; }
    if (p.k === 'lat') return { puntos: [], circulos: p.perfil.map(([r, y]) => ({ c: [0, y, 0], n: [0, 1, 0], r })) };
    const [a, b, c] = p.t;
    // Una bola girada se compara por sus tres ejes; si es de revolución en y, por su ecuador y sus polos.
    if (Math.abs(a - c) < EPS && Math.abs(a - b) > EPS) return { puntos: [suma(p.c, [0, b, 0]), suma(p.c, [0, -b, 0])], circulos: [{ c: p.c, n: [0, 1, 0], r: a }] };
    if (Math.abs(a - c) < EPS) return { puntos: [p.c], circulos: [] };
    // Elipsoide alargado en z (el cuerpo de la mariposa).
    return { puntos: [suma(p.c, [0, 0, c]), suma(p.c, [0, 0, -c])], circulos: [{ c: p.c, n: [0, 0, 1], r: a }] };
  }
  const clase = p => [p.k, p.mat, p.r && p.k !== 'caja' ? p.r : '', p.t ? p.t.join() : ''].join('|');
  const mismos = (A, B, ig) => A.length === B.length && A.every(a => B.some(b => ig(a, b)));
  const circ = (a, b) => cerca(a.c, b.c) && Math.abs(a.r - b.r) < EPS && (a.r < EPS || Math.abs(Math.abs(punto(a.n, b.n)) - 1) < EPS);
  const FIRMAS = {};
  for (const id of CASOS) FIRMAS[id] = OBJETOS[id].partes.map(p => Object.assign({ clase: clase(p) }, firma(p)));
  function calza(caso, mov, ang) {
    const F = FIRMAS[caso], m = p => mover(p, mov, ang || 0, 1);
    return F.every(f => {
      const pts = f.puntos.map(m), cs = f.circulos.map(q => ({ c: m(q.c), n: m(q.n), r: q.r }));
      return F.some(g => g.clase === f.clase && mismos(pts, g.puntos, cerca) && mismos(cs, g.circulos, circ));
    });
  }
  // Un giro de 0° o de 360° deja todo en su sitio: calza, pero no es una simetría que se cuente.
  const esGiro = mov => mov === 'eje-v' || mov === 'eje-d';
  const nulo = v => esGiro(v.mov) && v.ang % 360 === 0;
  // Orden de un eje: cuántas veces calza en una vuelta (se prueba grado a grado, de 5 en 5).
  function orden(caso, mov) { let n = 0; for (let g = 0; g < 360; g += 5) if (calza(caso, mov, g)) n++; return n; }
  function planosVerticales(caso) { let n = 0; for (let g = 0; g < 180; g += 5) if (calza(caso, 'plano-v', g)) n++; return n; }

  // ---------- Escena ----------
  const VISTAS = { mariposa: { giro: -24, inclinacion: 38 }, flor: { giro: 18, inclinacion: 34 }, ventilador: { giro: 48, inclinacion: -32 }, cubo: { giro: 26, inclinacion: 24 }, cantaro: { giro: -80, inclinacion: 18 }, silla: { giro: 8, inclinacion: 18 } };
  const avance = t => { const x = Math.min(1, Math.max(0, (t - 0.1) / 0.55)); return x * x * (3 - 2 * x); };
  const DE = { 'plano-v': 'el plano vertical', 'plano-h': 'el plano horizontal', 'eje-v': 'el eje vertical', 'eje-d': 'el eje inclinado', centro: 'el centro' };
  // val = { caso, mov, ang (°), t (0 a 1: la copia sale, llega y espera) }
  function escena(val) {
    const O = OBJETOS[val.caso], ang = val.ang || 0, s = avance(val.t === undefined ? 1 : val.t);
    const si = calza(val.caso, val.mov, ang), llego = s >= 1 - EPS;
    const que = esGiro(val.mov) ? `girada ${ang}° alrededor d${DE[val.mov]}` : val.mov === 'centro' ? 'llevada al otro lado del centro' : `reflejada en ${DE[val.mov]}`;
    return {
      si, nulo: nulo(val), s, llego,
      datos: {
        caso: val.caso, mov: val.mov, ang, s, si, llego, vista: VISTAS[val.caso],
        matriz: matriz(val.mov, ang, s), normal: val.mov === 'plano-h' ? [0, 1, 0] : normal(ang), eje: val.mov === 'eje-d' ? DIAGONAL : [0, 1, 0],
        P: O.P, imagen: mover(O.P, val.mov, ang, s),
        alt: `${O.art} y su copia naranja, ${que}. ${nulo(val) ? 'La copia no se movió: un giro de 0° no cuenta como simetría.' : si ? 'La copia calza justo encima: es una simetría.' : 'La copia sobresale: no es una simetría.'}`,
      },
    };
  }
  return { OBJETOS, CASOS, MOVS, DIAGONAL, normal, mover, matriz, calza, nulo, esGiro, orden, planosVerticales, avance, escena };
});
