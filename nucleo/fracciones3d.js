/*
 * Motor de la mesa 3D «Una parte de otra parte» (aritmetica.numeros-racionales; Mesa 7, 22 dic 2026). Sin DOM.
 * Una parte p = a/b del entero y después una parte q = c/d de esa parte: se toma p × q del entero. Cuatro casos:
 *   torta   b columnas a lo largo y d filas a lo ancho: quedan b × d trozos iguales y se toman a × c
 *   queso   b cuñas alrededor y d capas en altura: lo mismo, con el segundo corte horizontal
 *   tanque  se llena hasta p y se pasa q de esa agua a otro tanque igual: queda p × (1 − q)
 *   pelota  sube a p de la altura inicial en el primer rebote y a q de esa altura en el segundo
 * t va de 0 a 1 y cuenta los pasos: primero la parte p y luego la parte q (en la pelota, el tiempo del recorrido).
 * Las fracciones se calculan con enteros; las posiciones, en unidades de la escena.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Fracciones3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['torta', 'queso', 'tanque', 'pelota'];
  const P = ['1/2', '2/3', '3/4', '3/5'], Q = ['1/2', '2/3', '3/4', '2/5'];
  const mcd = (x, y) => (y ? mcd(y, x % y) : x);
  const red = (x, y) => { const g = mcd(x, y); return [x / g, y / g]; };
  const lee = s => s.split('/').map(Number);
  const tx = r => `${r[0]}/${r[1]}`;
  const tramo = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  function cuenta(val) {
    const [a, b] = lee(val.p), [c, d] = lee(val.q);
    return { a, b, c, d, trozos: b * d, tomados: a * c, parte: red(a * c, b * d), queda: red(a * (d - c), b * d) };
  }
  // La pelota: sale de la altura H (en reposo), rebota a p·H y luego a p·q·H. Cada tramo dura como la raíz de su altura.
  const H = 3;
  function pelota(p, q, t) {
    const r1 = Math.sqrt(p), r2 = Math.sqrt(p * q), total = 1 + 2 * r1 + r2, s = t * total;
    if (s <= 1) return { x: -1.5, y: H * (1 - s * s) };
    if (s <= 1 + 2 * r1) { const u = s - 1 - r1; return { x: -1.5 + 1.5 * (u < 0 ? (u + r1) / r1 : 1 + u / r1) , y: H * (p - u * u) }; }
    const u = Math.min(0, s - total); return { x: 1.5 + 1.5 * (u + r2) / r2, y: H * (p * q - u * u) };
  }
  function escena(val) {
    const r = cuenta(val), { a, b, c, d } = r, t = val.t === undefined ? 1 : val.t, p = a / b, q = c / d;
    const s1 = tramo(t, 0.08, 0.35), s2 = tramo(t, 0.45, 0.75), PQ = tx(r.parte);
    const datos = { caso: val.caso, escena: `${val.caso} ${val.p} ${val.q}`, celdas: [], etiquetas: [] };
    const et = (id, en, texto, color, ver = true) => datos.etiquetas.push({ id, en, texto, color, ver });
    if (val.caso === 'torta') {
      const W = 3.6, D = 2.6, A = 0.75;
      for (let i = 0; i < b; i++) for (let j = 0; j < d; j++) {
        const nivel = i < a ? (j < c ? 2 : 1) : 0;
        datos.celdas.push({ nivel, tipo: 'caja', tam: [W / b, A, D / d],
          en: [-W / 2 + (i + 0.5) * W / b - (nivel ? 0.45 * s1 : 0), A / 2 + (nivel === 2 ? 1.15 * s2 : 0), D / 2 - (j + 0.5) * D / d] });
      }
      et('todo', [0, 3.8, 0], 'torta entera: 1', null);
      et('p', [-1.6, 0.35, 1.75], `primera parte: ${val.p}`, null, s1 > 0.9 && s2 < 0.1);
      et('pq', [-0.7, 2.75, 0], `${val.q} de ${val.p}: ${PQ}`, 'c-o', s2 > 0.9);
      datos.vista = { giro: -28, inclinacion: 34 }; datos.distancia = 9.2; datos.centro = [0, 0.8, 0];
    } else if (val.caso === 'queso') {
      const R = 1.6, A = 1.5, mitad = Math.PI * a / b, ini = Math.PI / 2 - mitad;   // la parte tomada queda mirando al frente
      for (let i = 0; i < b; i++) for (let j = 0; j < d; j++) {
        const nivel = i < a ? (j < c ? 2 : 1) : 0, cap = d - 1 - j;                    // se toman las capas de arriba
        datos.celdas.push({ nivel, tipo: 'cuna', r: R, a0: ini + 2 * Math.PI * i / b, a1: ini + 2 * Math.PI * (i + 1) / b, alto: A / d,
          en: [0, (cap + 0.5) * A / d + (nivel === 2 ? 0.95 * s2 : 0), nivel ? 0.4 * s1 : 0] });
      }
      et('todo', [0, 3.7, 0], 'queso entero: 1', null);
      et('p', [-0.4, 0.3, 2.35], `primera parte: ${val.p}`, null, s1 > 0.9 && s2 < 0.1);
      et('pq', [0, 3.05, 0], `${val.q} de ${val.p}: ${PQ}`, 'c-o', s2 > 0.9);
      datos.vista = { giro: -24, inclinacion: 26 }; datos.distancia = 8.8; datos.centro = [0, 1.05, 0];
    } else if (val.caso === 'tanque') {
      const A = 2.6;
      datos.tanque = { alto: A, x: 1.15, lado: 1.6, n1: p * s1 - p * q * s2, n2: p * q * s2, b, chorro: s1 > 0 && s1 < 1, pasa: s2 > 0 && s2 < 1 };
      et('todo', [-1.15, A + 0.95, 0], 'tanque lleno: 1', null);
      et('p', [-1.15, 2.3, 0], `se llena: ${val.p}`, null, s1 > 0.9 && s2 < 0.1);
      et('queda', [-1.15, 1.75, 0], `queda: ${tx(r.queda)}`, 'c-h', s2 > 0.9);
      et('pq', [1.15, A + 0.3, 0], `${val.q} de ${val.p}: ${PQ}`, 'c-o', s2 > 0.9);
      datos.vista = { giro: -22, inclinacion: 18 }; datos.distancia = 9.2; datos.centro = [0, 1.4, 0];
    } else {
      const x = pelota(p, q, t);
      datos.bola = { en: [x.x, x.y, 0], radio: 0.24 };
      datos.rastro = Array.from({ length: 73 }, (_, i) => { const g = pelota(p, q, i / 72); return [g.x, g.y + 0.24, 0]; });
      datos.topes = [[-1.5, H], [0, H * p], [1.5 + 1.5, H * p * q]].map(([x0, y], i) => ({ x: x0, y, b: [1, b, d][i], nivel: i }));
      et('todo', [-1.5, H + 0.6, 0], 'altura inicial: 1', null);
      et('p', [0, H * p + 0.6, 0], `1.er rebote: ${val.p}`, null, x.x > -0.05);
      et('pq', [2.55, H * p * q + 0.5, 0], `${val.q} de ${val.p}: ${PQ}`, 'c-o', t >= 0.98);
      datos.vista = { giro: -18, inclinacion: 14 }; datos.distancia = 9.8; datos.centro = [0.75, 1.6, 0];
    }
    datos.alt = { torta: `Una torta cortada en ${b} columnas y ${d} filas: ${r.trozos} trozos iguales. ${val.q} de ${val.p} son ${r.tomados} ${r.tomados === 1 ? 'trozo' : 'trozos'}, ${PQ} de la torta.`,
      queso: `Un queso cortado en ${b} cuñas y ${d} capas: ${r.trozos} trozos iguales. ${val.q} de ${val.p} son ${r.tomados} ${r.tomados === 1 ? 'trozo' : 'trozos'}, ${PQ} del queso.`,
      tanque: `Un tanque lleno hasta ${val.p}. Pasan ${val.q} de esa agua a otro tanque igual: ${PQ} del tanque. Quedan ${tx(r.queda)}.`,
      pelota: `Una pelota sube a ${val.p} de su altura inicial y después a ${val.q} de esa altura: ${PQ} de la altura inicial.` }[val.caso];
    return Object.assign(r, { datos, p, q });
  }
  return { CASOS, P, Q, H, cuenta, escena, pelota, tx };
});
