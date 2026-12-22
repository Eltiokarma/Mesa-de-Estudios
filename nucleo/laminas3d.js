/*
 * Motor de «La lámina que se voltea» (Mesa 8, 22 dic 2026; algebra.tipos-de-funciones-e-inversa). Una maqueta cuyo borde
 * sigue la gráfica de f y una lámina transparente con una copia de esa curva. La lámina se mueve de tres maneras:
 *   eje-y   se voltea sobre el eje y         (x; y) → (−x; y)    calza si f es par
 *   media   da media vuelta en su plano      (x; y) → (−x; −y)   calza si f es impar
 *   recta   se voltea sobre la recta y = x   (x; y) → (y; x)     da la inversa, si el resultado es función
 * Aquí está todo el cálculo (regla 1): las alturas, el camino de cada punto por el espacio, si la curva calza y si la
 * curva movida es función. Sin DOM. La pieza nucleo/kit/piezas/alg-lamina-3d.js solo dibuja.
 *
 * Todas las curvas van de x = −4 a x = 4. Ejes de la escena: x a la derecha, y hacia arriba, z hacia quien mira.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Laminas3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const X = 4, MEDIO = 4.7, R2 = Math.SQRT1_2;
  const FUN = {
    rieles: { f: x => (x ** 3 - 12 * x) / 8, formula: '(x³ − 12x)/8', nombre: 'una montaña rusa' },
    puente: { f: x => x * x / 4 - 2, formula: 'x²/4 − 2', nombre: 'el cable de un puente colgante' },
    tobogan: { f: x => x * x / 8 - x - 2, formula: 'x²/8 − x − 2', nombre: 'un tobogán' },
    termo: { f: x => 1 - x / 2, formula: '1 − x/2', nombre: 'nueve termómetros, uno por cada hora de la noche', ejes: ['hora', '°C'], marcas: ['−4: 8 p. m.', '4: 4 a. m.'] },
    escalera: { f: x => -x, formula: '−x', nombre: 'el pasamanos de una escalera' },
  };
  const CASOS = Object.keys(FUN);
  const MOVS = {
    'eje-y': { eje: [0, 1, 0], signo: -1, dice: 'se voltea sobre el eje y' },
    media: { eje: [0, 0, 1], signo: 1, dice: 'da media vuelta sin salir de su plano' },
    recta: { eje: [R2, R2, 0], signo: -1, dice: 'se voltea sobre la recta y = x' },
  };
  const limpio = v => { const r = Math.round(v * 1e6) / 1e6; return r === 0 ? 0 : r; };
  const f = (caso, x) => limpio(FUN[caso].f(x));
  const curva = (caso, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const x = -X + 2 * X * i / n; return [x, f(caso, x)]; });

  // Giro de un punto alrededor del eje del movimiento (fórmula de Rodrigues). El signo hace que la mitad derecha de la
  // lámina salga primero hacia quien mira.
  function enAire(mov, p, grados) {
    const { eje: n, signo } = MOVS[mov], t = signo * grados * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    const v = [p[0], p[1], p[2] || 0], d = n[0] * v[0] + n[1] * v[1] + n[2] * v[2];
    const k = [n[1] * v[2] - n[2] * v[1], n[2] * v[0] - n[0] * v[2], n[0] * v[1] - n[1] * v[0]];
    return v.map((q, i) => limpio(q * c + k[i] * s + n[i] * d * (1 - c)));
  }
  // Dónde queda el punto al terminar, sin trigonometría.
  function llega(mov, [x, y]) { return (mov === 'eje-y' ? [-x, y] : mov === 'media' ? [-x, -y] : [y, x]).map(limpio); }

  // ¿La curva movida cae sobre la original? Se mira cada punto: tiene que quedar dentro de [−4; 4] y a la altura de f.
  const calza = (caso, mov) => curva(caso, 160).every(p => { const [x, y] = llega(mov, p); return Math.abs(x) <= X + 1e-9 && Math.abs(FUN[caso].f(x) - y) < 1e-6; });
  // ¿La curva movida es función? Al voltear sobre el eje y o dar media vuelta, siempre. Sobre y = x, solo si f no repite
  // alturas (sube siempre o baja siempre).
  function esFuncion(caso, mov) {
    if (mov !== 'recta') return true;
    const ys = curva(caso, 160).map(p => p[1]);
    return ys.every((y, i) => !i || y > ys[i - 1]) || ys.every((y, i) => !i || y < ys[i - 1]);
  }
  // Cuántas veces la curva movida pasa por encima de una misma x (para la prueba y el texto alternativo).
  function alturas(caso, mov, x0) {
    if (mov !== 'recta') return 1;
    const ps = curva(caso, 800); let n = 0;
    for (let i = 1; i < ps.length; i++) { const a = ps[i - 1][1] - x0, b = ps[i][1] - x0; if (a === 0 || a * b < 0) n++; }
    return n + (ps[ps.length - 1][1] === x0 ? 1 : 0);
  }

  // ---------- Las maquetas: cuerpos simples ya ubicados ----------
  // barra { de, a, r } · caja { en, tam, rz } · esf { en, r } · cono { en, r, alto } · tubo { pts, r }. Todas van detrás de
  // la curva (z < 0), para que la lámina en su sitio quede delante.
  const barra = (de, a, r, mat, o) => Object.assign({ tipo: 'barra', de, a, r, mat }, o);
  const caja = (en, tam, mat, rz) => ({ tipo: 'caja', en, tam, mat, rz: rz || 0 });
  const esf = (en, r, mat) => ({ tipo: 'esf', en, r, mat });
  const cono = (en, r, alto, mat) => ({ tipo: 'cono', en, r, alto, mat });
  const arbol = (x, z, y0, mat) => [barra([x, y0, z], [x, y0 + 0.7, z], 0.12, 'tronco'), cono([x, y0 + 1.5, z], 0.65, 1.8, mat || 'hoja')];
  const pasos = (de, a, n) => Array.from({ length: n + 1 }, (_, i) => de + (a - de) * i / n);
  const tras = (caso, z) => ({ tipo: 'tubo', pts: curva(caso, 48).map(([x, y]) => [x, y, z]), r: 0.09, mat: 'acero' });
  const pend = (caso, x) => { const h = 1e-4; return Math.atan((FUN[caso].f(x + h) - FUN[caso].f(x - h)) / (2 * h)); };
  const MAQUETA = {
    rieles: () => [caja([0, -4.75, -1.2], [10.4, 0.3, 3.4], 'pasto'), tras('rieles', -1.2),
      ...pasos(-4, 4, 16).map(x => barra([x, f('rieles', x) - 0.06, -0.05], [x, f('rieles', x) - 0.06, -1.2], 0.06, 'madera')),
      ...pasos(-4, 4, 8).map(x => barra([x, f('rieles', x) - 0.1, -0.6], [x, -4.6, -0.6], 0.08, 'poste')),
      ...arbol(-3.4, -2.4, -4.6), ...arbol(3, -2.3, -4.6)],
    puente: () => [caja([0, -4.75, -1.1], [8, 0.3, 3.2], 'agua'), caja([-4.7, -4.1, -1.1], [1.5, 1.6, 3.2], 'pasto'), caja([4.7, -4.1, -1.1], [1.5, 1.6, 3.2], 'pasto'),
      tras('puente', -1.8), caja([0, -3.1, -0.95], [10.6, 0.24, 1.5], 'pista'),
      ...[-4, 4].flatMap(x => [barra([x, -4.6, -0.15], [x, 2.4, -0.15], 0.17, 'torre'), barra([x, -4.6, -1.8], [x, 2.4, -1.8], 0.17, 'torre'), barra([x, 1.4, -0.15], [x, 1.4, -1.8], 0.13, 'torre')]),
      ...pasos(-3, 3, 6).flatMap(x => [-0.1, -1.8].map(z => barra([x, f('puente', x), z], [x, -3, z], 0.035, 'acero')))],
    tobogan: () => [caja([0, -4.75, -1.1], [10.6, 0.3, 3], 'arena'), tras('tobogan', -1.3),
      ...pasos(-3.75, 3.75, 15).map(x => caja([x, f('tobogan', x) - 0.12, -0.66], [0.5 / Math.cos(pend('tobogan', x)) + 0.05, 0.08, 1.2], 'plancha', pend('tobogan', x))),
      ...[-0.1, -1.3].map(z => barra([-4.75, -4.6, z], [-4.75, 5, z], 0.08, 'poste')), ...pasos(-3.9, 3.3, 8).map(y => barra([-4.75, y, -0.1], [-4.75, y, -1.3], 0.06, 'poste')),
      caja([-4.4, 3.92, -0.7], [0.8, 0.12, 1.3], 'madera'), barra([-2, 0.4, -0.7], [-2, -4.6, -0.7], 0.09, 'poste'), barra([0, -2.1, -0.7], [0, -4.6, -0.7], 0.09, 'poste')],
    termo: () => [caja([0, -4.85, -0.9], [10.6, 0.3, 2.8], 'nieve'), barra([-4.6, 4.45, -0.75], [4.6, 4.45, -0.75], 0.09, 'madera'), barra([-4.6, 4.45, -0.75], [-4.6, -4.7, -0.75], 0.09, 'madera'), barra([4.6, 4.45, -0.75], [4.6, -4.7, -0.75], 0.09, 'madera'),
      ...pasos(-4, 4, 8).flatMap(x => [barra([x, -4.3, -0.45], [x, 4.4, -0.45], 0.2, 'vidrio', { opaco: 0.35 }), barra([x, -4.3, -0.45], [x, f('termo', x), -0.45], 0.11, null, { color: 'c-i' }), Object.assign(esf([x, -4.4, -0.45], 0.27), { color: 'c-i' })]),
      ...arbol(-2.6, -1.9, -4.7, 'pino'), ...arbol(2.5, -1.8, -4.7, 'pino')],
    escalera: () => [caja([-0.2, -6.05, -0.9], [10.8, 0.3, 2.8], 'losa'), tras('escalera', -1.6),
      ...pasos(-4, 4, 16).map(x => caja([x, -x - 1.62, -0.85], [0.56, 0.16, 1.5], 'madera')),
      barra([-4.2, 2.35, -0.85], [4.1, -5.95, -0.85], 0.15, 'poste'), barra([-4.1, 2.2, -0.85], [-4.1, -5.9, -0.85], 0.12, 'poste'),
      ...pasos(-4, 4, 8).map(x => barra([x, -x, -0.1], [x, -x - 1.55, -0.1], 0.05, 'acero'))],
  };
  // Lo que va en x = a, para que el punto P también sea un lugar de la maqueta.
  const FIGURA = {
    rieles: a => { const y = f('rieles', a), t = pend('rieles', a), m = (u, v, z) => [a + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t), z];
      return [caja(m(0, 0.36, -0.6), [1.15, 0.42, 0.85], 'carro', t), caja(m(0.42, 0.66, -0.6), [0.16, 0.3, 0.85], 'carro', t), esf(m(0, 0.85, -0.42), 0.2, 'piel'), esf(m(0, 0.85, -0.82), 0.2, 'piel')]; },
    puente: a => { const x = Math.max(-3.2, Math.min(3.2, a)); return [caja([x, -2.42, -0.95], [1.5, 0.6, 0.8], 'carro'), caja([x, -2.3, -0.95], [1.3, 0.24, 0.83], 'luna'), ...[-0.45, 0.45].map(u => barra([x + u, -2.78, -0.5], [x + u, -2.78, -1.4], 0.19, 'llanta'))]; },
    tobogan: a => { const y = f('tobogan', a); return [caja([a - 0.05, y + 0.42, -0.7], [0.36, 0.7, 0.5], 'polo'), esf([a - 0.05, y + 1, -0.7], 0.26, 'piel'), barra([a, y + 0.12, -0.58], [a + 0.6, y + 0.12 + 0.6 * Math.tan(pend('tobogan', a)), -0.58], 0.11, 'pantalon'), barra([a, y + 0.12, -0.84], [a + 0.6, y + 0.12 + 0.6 * Math.tan(pend('tobogan', a)), -0.84], 0.11, 'pantalon')]; },
    termo: () => [],
    escalera: a => { const y = -a - 1.54; return [barra([a - 0.08, y, -0.7], [a - 0.08, y + 0.95, -0.75], 0.13, 'pantalon'), barra([a + 0.08, y, -1], [a + 0.08, y + 0.95, -0.92], 0.13, 'pantalon'), caja([a, y + 1.35, -0.84], [0.42, 0.85, 0.62], 'polo'), esf([a, y + 2.05, -0.84], 0.28, 'piel')]; },
  };

  // Texto de un número con coma decimal y signo menos; hasta 3 decimales, como en la unidad.
  const num = v => String(Math.round(v * 1000) / 1000).replace('-', '−').replace('.', ',');
  const par = ([x, y]) => `(${num(x)}; ${num(y)})`;

  function escena(v) {
    const caso = FUN[v.caso] ? v.caso : 'rieles', mov = MOVS[v.mov] ? v.mov : 'eje-y', g = Math.max(0, Math.min(180, Number.isFinite(+v.g) ? +v.g : 0));
    const a = Math.max(-X, Math.min(X, Number.isFinite(+v.a) ? +v.a : 0)), F = FUN[caso], P = [a, f(caso, a)], Q = llega(mov, P);
    const si = calza(caso, mov), fun = esFuncion(caso, mov), quieto = P[0] === Q[0] && P[1] === Q[1];
    const donde = g === 0 ? 'La lámina está en su sitio.' : g === 180 ? `La lámina terminó: la curva roja ${si ? 'calza' : 'no calza'} con la turquesa${mov === 'recta' ? ` y ${fun ? 'es' : 'no es'} función` : ''}.` : `La lámina lleva ${g}° de giro.`;
    return {
      caso, mov, g, a, P, Q, calza: si, esFuncion: fun, quieto,
      datos: {
        caso, mov, g, P, Q, quieto, medio: MEDIO, eje: MOVS[mov].eje, angulo: MOVS[mov].signo * g,
        curva: curva(caso, 48), camino: quieto ? [] : pasos(0, 180, 24).map(t => enAire(mov, P, t)), p: enAire(mov, P, g),
        maqueta: MAQUETA[caso](), figura: FIGURA[caso](a), ejes: F.ejes || ['x', 'y'], marcas: F.marcas || ['−4', '4'],
        rotP: par(P), rotQ: g === 180 && !quieto ? par(Q) : '',
        alt: `Maqueta de ${F.nombre}, con borde f(x) = ${F.formula}, y una lámina transparente que ${MOVS[mov].dice}. ${donde} El punto ${par(P)} ${quieto ? 'no cambia de lugar' : `va a ${par(Q)}`}.`,
      },
    };
  }
  return { CASOS, MOVS: Object.keys(MOVS), X, MEDIO, FUN, f, curva, enAire, llega, calza, esFuncion, alturas, num, par, escena };
});
