/*
 * Escenas 3D de Programación lineal (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco negocios
 * bajo un techo» (algebra.programacion-lineal) en lo que dibuja la pieza «alg-planes-3d» y en lo que miden su lectura y
 * sus retos. Los vértices, sus valores de Z y el óptimo salen del motor de la plantilla (plantillas/programacion-lineal/
 * motor.js, optimizar; regla 1). Aquí solo se reemplaza el plan en las restricciones, se halla la recta de nivel y se
 * ubica todo. Sin DOM: en el navegador es window.Planes3D (con MotorProgLineal ya cargado) y en Node, un require.
 *
 *   escena({ caso, x, y, k }) → { datos, z, factible, falta, mejor, esMejor, sentido, optimos }
 *     caso  'pan' | 'carpinteria' | 'chacra' | 'gallinas' | 'feria'
 *     x, y  el plan (cuántas unidades de cada producto: bandejas, mesas, parcelas, sacos…); k, la altura del plano de nivel, en soles
 *   datos.limites: cada restricción escrita («harina: 2x + 3y ≤ 24»; corto, sin el nombre, para pantallas angostas) con el punto medio de su borde de la región y hacia
 *     dónde queda afuera, para rotularla junto al borde (auditoría del 22 dic: las restricciones no se veían escritas)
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
  // x, y: qué cuenta cada letra, en plural; x1, y1: en singular.
  // limites: [a, b, signo, c, qué falta cuando no se cumple, nombre corto del límite]
  const CASOS = {
    pan: { nombre: 'la panadería', sentido: 'max', objetivo: [40, 50], x: 'bandejas de pan francés', x1: 'bandeja de pan francés', y: 'bandejas de pan dulce', y1: 'bandeja de pan dulce',
      limites: [[1, 1, '<=', 10, 'no entran en el horno', 'horno'], [2, 3, '<=', 24, 'falta harina', 'harina']] },
    carpinteria: { nombre: 'la carpintería', sentido: 'max', objetivo: [60, 20], x: 'mesas', x1: 'mesa', y: 'sillas', y1: 'silla',
      limites: [[2, 1, '<=', 14, 'falta madera', 'madera'], [1, 2, '<=', 16, 'faltan horas', 'horas']] },
    chacra: { nombre: 'la chacra', sentido: 'max', objetivo: [20, 40], x: 'parcelas de papa', x1: 'parcela de papa', y: 'parcelas de quinua', y1: 'parcela de quinua',
      limites: [[1, 1, '<=', 10, 'faltan parcelas', 'parcelas'], [3, 1, '<=', 24, 'falta agua', 'agua'], [0, 1, '<=', 8, 'falta semilla de quinua', 'semilla']] },
    gallinas: { nombre: 'el gallinero', sentido: 'min', objetivo: [20, 30], x: 'sacos de maíz', x1: 'saco de maíz', y: 'sacos de soya', y1: 'saco de soya',
      limites: [[1, 2, '>=', 10, 'falta proteína', 'proteína'], [3, 1, '>=', 10, 'falta energía', 'energía'], [1, 0, '<=', 10, 'no entra en el almacén', 'almacén'], [0, 1, '<=', 10, 'no entra en el almacén', 'almacén']] },
    feria: { nombre: 'el puesto de la feria', sentido: 'max', objetivo: [30, 30], x: 'chullos', x1: 'chullo', y: 'chalinas', y1: 'chalina',
      limites: [[1, 1, '<=', 10, 'falta lana', 'lana'], [1, 0, '<=', 7, 'sobran chullos sin pedido', 'pedidos'], [0, 1, '<=', 6, 'sobran chalinas sin pedido', 'pedidos']] },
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
    return (memoria[caso] = { vs, valor: o.valor, tipo: o.tipo, optimos: vs.filter(v => v.z === o.valor).map(v => v.p), limites: rotulos(c.limites, vs) });
  }
  // Una restricción como se escribe: «2x + 3y ≤ 24», «y ≤ 8».
  const lado = (n, letra) => (n ? `${n === 1 ? '' : n}${letra}` : '');
  const escrita = l => `${[lado(l[0], 'x'), lado(l[1], 'y')].filter(Boolean).join(' + ')} ${l[2] === '<=' ? '≤' : '≥'} ${l[3]}`;
  // Dónde va el rótulo de cada restricción: el punto medio del lado de la región que está sobre su borde, y el sentido
  // que sale de la región (el del lado que no cumple). Dos límites seguidos con el mismo nombre que comparten un vértice
  // (el almacén: x ≤ 10 e y ≤ 10) van en un solo rótulo, en ese vértice.
  function rotulos(limites, vs) {
    const out = [];
    for (const l of limites) {
      const en = vs.filter(v => Math.abs(l[0] * v.p[0] + l[1] * v.p[1] - l[3]) < 1e-9).map(v => v.p);
      if (en.length < 2) continue;                       // no forma un lado de la región: no hay borde que rotular
      const n = Math.hypot(l[0], l[1]), sg = l[2] === '<=' ? 1 : -1;
      const r = { nombre: l[5], texto: `${l[5]}: ${escrita(l)}`, corto: escrita(l), en: [(en[0][0] + en[1][0]) / 2, (en[0][1] + en[1][1]) / 2], fuera: [sg * l[0] / n, sg * l[1] / n], lado: en };
      const antes = out[out.length - 1], comun = antes && antes.nombre === r.nombre && antes.lado.find(p => en.some(q => q[0] === p[0] && q[1] === p[1]));
      if (comun) { const f = [antes.fuera[0] + r.fuera[0], antes.fuera[1] + r.fuera[1]], m = Math.hypot(f[0], f[1]); out[out.length - 1] = { nombre: r.nombre, texto: `${antes.texto}, ${escrita(l)}`, corto: `${antes.corto}, ${escrita(l)}`, en: comun.slice(), fuera: [f[0] / m, f[1] / m], lado: [comun] }; }
      else out.push(r);
    }
    return out.map(({ texto, corto, en, fuera }) => ({ texto, corto, en, fuera }));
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
    const plan = `${v.x} ${v.x === 1 ? c.x1 : c.x} y ${v.y} ${v.y === 1 ? c.y1 : c.y}`;
    const alt = `Techo de Z = ${c.objetivo[0]}x + ${c.objetivo[1]}y sobre los planes posibles ${c.nombre.startsWith('el ') ? `del ${c.nombre.slice(3)}` : `de ${c.nombre}`}. El plan ${plan} ${factible ? `${max ? 'deja' : 'cuesta'} S/ ${z}` : `no se puede: ${rota[4]}`}. El plano horizontal está en S/ ${Math.round(v.k)}.`;
    return {
      z, factible, falta: rota ? rota[4] : '', mejor: r.valor, esMejor: factible && z === r.valor, sentido: c.sentido, optimos: r.optimos, tipo: r.tipo,
      datos: { caso: v.caso, x: { n: v.x, nombre: v.x === 1 ? c.x1 : c.x }, y: { n: v.y, nombre: v.y === 1 ? c.y1 : c.y }, limites: r.limites, vs: r.vs, optimos: r.optimos, mejor: r.valor, max, llego,
        k: v.k, nivel: nivel(r.vs, v.k), plan: { x: v.x, y: v.y, z, factible }, esc: ESC, alt },
    };
  }
  return { escena, nivel, resuelto, escrita, CASOS, ESC, K_MAX };
});
