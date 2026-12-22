/*
 * Escenas 3D de Programación lineal (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco negocios
 * bajo un techo» (algebra.programacion-lineal) en lo que dibuja la pieza «alg-planes-3d» y en lo que miden su lectura y
 * sus retos. Los vértices, sus valores de Z y el óptimo salen del motor de la plantilla (plantillas/programacion-lineal/
 * motor.js, optimizar; regla 1). Aquí solo se reemplaza el plan en las restricciones, se halla la recta de nivel y se
 * ubica todo. Sin DOM: en el navegador es window.Planes3D (con MotorProgLineal ya cargado) y en Node, un require.
 *
 *   escena({ caso, x, y, k }) → { datos, z, factible, falta, mejor, esMejor, sentido, optimos }
 *     caso  'pan' | 'carpinteria' | 'chacra' | 'gallinas' | 'feria'
 *     x, y  el plan (cuántas unidades de cada producto); k, la altura del plano de nivel, en soles
 *   nivel(vs, k) → los extremos de la recta de nivel Z = k dentro de la región (0, 1 o 2 puntos)
 *   CASOS: los datos de cada negocio. Los precios y límites son de práctica: números redondos, no precios de mercado.
 *
 * Alturas: ESC unidades del plano por cada sol, la misma en los cinco casos, así los techos se comparan a la vista.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/programacion-lineal/motor.js') : () => root.MotorProgLineal);
  if (nodo) module.exports = api;
  else root.Planes3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  // limites: [a, b, signo, c, qué falta cuando no se cumple]
  const CASOS = {
    pan: { nombre: 'la panadería', sentido: 'max', objetivo: [40, 50], x: 'pan francés', y: 'pan dulce',
      limites: [[1, 1, '<=', 10, 'no entran en el horno'], [2, 3, '<=', 24, 'falta harina']] },
    carpinteria: { nombre: 'la carpintería', sentido: 'max', objetivo: [60, 20], x: 'mesas', y: 'sillas',
      limites: [[2, 1, '<=', 14, 'falta madera'], [1, 2, '<=', 16, 'faltan horas']] },
    chacra: { nombre: 'la chacra', sentido: 'max', objetivo: [20, 40], x: 'papa', y: 'quinua',
      limites: [[1, 1, '<=', 10, 'faltan parcelas'], [3, 1, '<=', 24, 'falta agua'], [0, 1, '<=', 8, 'falta semilla de quinua']] },
    gallinas: { nombre: 'el gallinero', sentido: 'min', objetivo: [20, 30], x: 'maíz', y: 'soya',
      limites: [[1, 2, '>=', 10, 'falta proteína'], [3, 1, '>=', 10, 'falta energía'], [1, 0, '<=', 10, 'no entra en el almacén'], [0, 1, '<=', 10, 'no entra en el almacén']] },
    feria: { nombre: 'el puesto de la feria', sentido: 'max', objetivo: [30, 30], x: 'chullos', y: 'chalinas',
      limites: [[1, 1, '<=', 10, 'falta lana'], [1, 0, '<=', 7, 'sobran chullos sin pedido'], [0, 1, '<=', 6, 'sobran chalinas sin pedido']] },
  };
  const ESC = 1 / 80, K_MAX = 480;
  const memoria = {};
  // El problema resuelto por el motor, una vez por caso.
  function resuelto(caso) {
    if (memoria[caso]) return memoria[caso];
    const c = CASOS[caso];
    if (!c) throw new Error(`caso desconocido: ${caso}`);
    const o = motor().optimizar({ restricciones: c.limites.map(l => l.slice(0, 4)), noNegativas: true, objetivo: c.objetivo, sentido: c.sentido });
    const vs = o.tabla.map(t => ({ p: t.punto, z: t.valor }));
    return (memoria[caso] = { vs, valor: o.valor, tipo: o.tipo, optimos: vs.filter(v => v.z === o.valor).map(v => v.p) });
  }
  const cumple = (l, x, y) => (l[2] === '<=' ? l[0] * x + l[1] * y <= l[3] + 1e-9 : l[0] * x + l[1] * y >= l[3] - 1e-9);
  function nivel(vs, k) {
    const out = [], pon = p => { if (!out.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-7)) out.push(p); };
    vs.forEach((a, i) => {
      const b = vs[(i + 1) % vs.length];
      if (Math.abs(a.z - k) < 1e-9) pon(a.p.slice());
      if ((a.z - k) * (b.z - k) < -1e-12) { const s = (k - a.z) / (b.z - a.z); pon([a.p[0] + s * (b.p[0] - a.p[0]), a.p[1] + s * (b.p[1] - a.p[1])]); }
    });
    return out;
  }
  function escena(v) {
    const c = CASOS[v.caso], r = resuelto(v.caso), z = c.objetivo[0] * v.x + c.objetivo[1] * v.y;
    const rota = c.limites.find(l => !cumple(l, v.x, v.y)), factible = !rota;
    const max = c.sentido === 'max', llego = v.k >= r.valor - 1e-9;
    const plan = `${v.x} de ${c.x} y ${v.y} de ${c.y}`;
    const alt = `Techo de Z = ${c.objetivo[0]}x + ${c.objetivo[1]}y sobre los planes posibles ${c.nombre.startsWith('el ') ? `del ${c.nombre.slice(3)}` : `de ${c.nombre}`}. El plan ${plan} ${factible ? `${max ? 'deja' : 'cuesta'} S/ ${z}` : `no se puede: ${rota[4]}`}. El plano horizontal está en S/ ${Math.round(v.k)}.`;
    return {
      z, factible, falta: rota ? rota[4] : '', mejor: r.valor, esMejor: factible && z === r.valor, sentido: c.sentido, optimos: r.optimos, tipo: r.tipo,
      datos: { caso: v.caso, x: { n: v.x, nombre: c.x }, y: { n: v.y, nombre: c.y }, vs: r.vs, optimos: r.optimos, mejor: r.valor, max, llego,
        k: v.k, nivel: nivel(r.vs, v.k), plan: { x: v.x, y: v.y, z, factible }, esc: ESC, alt },
    };
  }
  return { escena, nivel, resuelto, CASOS, ESC, K_MAX };
});
