/*
 * Trazos 3D (Mesa 8, 22 dic 2026; docs/3d.md): una hormiga camina por las aristas de un cuerpo. Aquí están los cuerpos,
 * cuántas aristas llegan a cada vértice, el camino más largo sin repetir y el que pasa por todas repitiendo lo menos
 * posible. La pieza «rm-trazo-3d», la lectura y los retos usan lo mismo. Sin DOM: en el navegador es window.Trazos3D y en
 * Node, require('./trazos3d.js').
 *
 *   cuerpo(id) → { id, nombre, letras, vertices: [[x, y, z]], caras: [[índices, contra el reloj vistos desde afuera]],
 *                  aristas: [[i, j]], grados: [n] }      todas las aristas miden 2 unidades
 *   recorrido(id, desde, modo) → { pasos: [{ de, a, arista, repite }], total, usadas, faltan, repetidas, sobran: [aristas] }
 *     desde  letra del vértice de partida
 *     modo   'sin'  no pasa dos veces por ninguna arista: el camino más largo que se puede (búsqueda completa)
 *            'con'  pasa por todas y repite las menos posibles: empareja por el camino más corto los vértices que quedan
 *                   sin pareja y arma el recorrido. Puede terminar en cualquier vértice.
 *   punto(id, r, avance) → { en, de, a, k, f, arista, arriba }   dónde va la hormiga; avance de 0 a 1. El recorrido
 *                   usa todo el avance (FIN = 1): la pausa al final la pone la animación de la app.
 *   escena({ caso, desde, modo, avance }) → datos de la pieza
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Trazos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const FIN = 1, R3 = Math.sqrt(3), R2 = Math.SQRT2, RT = 2 / R3, HT = Math.sqrt(4 - 4 / 3);
  const CUERPOS = {
    dado: { nombre: 'dado', apoyo: 'mesa', vista: { giro: -28, inclinacion: 24 },
      vertices: [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]],
      caras: [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]] },
    carpa: { nombre: 'carpa', apoyo: 'pasto', vista: { giro: -38, inclinacion: 20 },
      vertices: [[-1, -R3 / 2, 1], [1, -R3 / 2, 1], [0, R3 / 2, 1], [-1, -R3 / 2, -1], [1, -R3 / 2, -1], [0, R3 / 2, -1]],
      caras: [[0, 1, 2], [4, 3, 5], [1, 4, 5, 2], [3, 0, 2, 5], [3, 4, 1, 0]] },
    piramide: { nombre: 'pirámide', apoyo: 'arena', vista: { giro: -25, inclinacion: 22 },
      vertices: [[0, R2 / 2, 0], [-1, -R2 / 2, 1], [1, -R2 / 2, 1], [1, -R2 / 2, -1], [-1, -R2 / 2, -1]],
      caras: [[1, 2, 0], [2, 3, 0], [3, 4, 0], [4, 1, 0], [4, 3, 2, 1]] },
    farol: { nombre: 'farol', apoyo: 'pie', vista: { giro: 18, inclinacion: 14 },
      vertices: [[-1, 0, RT / 2], [1, 0, RT / 2], [0, 0, -RT], [0, HT, 0], [0, -HT, 0]],
      caras: [[0, 1, 3], [1, 2, 3], [2, 0, 3], [1, 0, 4], [2, 1, 4], [0, 2, 4]] },
    adorno: { nombre: 'adorno', apoyo: 'hilo', vista: { giro: -25, inclinacion: 16 },
      vertices: [[0, R2, 0], [-1, 0, 1], [1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, -R2, 0]],
      caras: [[1, 2, 0], [2, 3, 0], [3, 4, 0], [4, 1, 0], [2, 1, 5], [3, 2, 5], [4, 3, 5], [1, 4, 5]] },
  };
  const CASOS = Object.keys(CUERPOS), DESDE = ['A', 'B', 'C', 'D', 'E'];
  const memoria = (f, m = new Map()) => (...a) => { const k = a.join('|'); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); };

  const cuerpo = memoria(id => {
    const c = CUERPOS[id], aristas = [];
    for (const f of c.caras) f.forEach((i, k) => { const j = f[(k + 1) % f.length]; if (!aristas.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) aristas.push([Math.min(i, j), Math.max(i, j)]); });
    const grados = c.vertices.map((_, v) => aristas.filter(a => a.includes(v)).length);
    return { id, nombre: c.nombre, apoyo: c.apoyo, vista: c.vista, vertices: c.vertices, caras: c.caras, aristas, grados, letras: c.vertices.map((_, i) => 'ABCDEFGH'[i]) };
  });

  // El camino más largo sin usar dos veces una línea de `lineas` ([i, j]). Corta apenas usa todas.
  function masLargo(lineas, desde) {
    const usada = lineas.map(() => false), camino = []; let mejor = [];
    (function seguir(v) {
      if (camino.length > mejor.length) mejor = camino.slice();
      for (let e = 0; e < lineas.length && mejor.length < lineas.length; e++) {
        if (usada[e] || !lineas[e].includes(v)) continue;
        const w = lineas[e][0] === v ? lineas[e][1] : lineas[e][0];
        usada[e] = true; camino.push({ de: v, a: w, linea: e }); seguir(w); camino.pop(); usada[e] = false;
      }
    })(desde);
    return mejor;
  }
  // Camino más corto entre dos vértices, como lista de aristas (todas miden lo mismo: se cuentan).
  function corto(K, p, q) {
    const antes = { [p]: null }, cola = [p];
    while (cola.length) {
      const v = cola.shift(); if (v === q) break;
      K.aristas.forEach((a, e) => { if (!a.includes(v)) return; const w = a[0] === v ? a[1] : a[0]; if (!(w in antes)) { antes[w] = { v, e }; cola.push(w); } });
    }
    const out = []; for (let v = q; antes[v]; v = antes[v].v) out.push(antes[v].e);
    return out;
  }
  // La forma más barata de juntar de dos en dos los vértices de T.
  function emparejar(K, T) {
    if (!T.length) return [];
    const [p, ...resto] = T; let mejor = null;
    resto.forEach((q, i) => { const c = corto(K, p, q).concat(emparejar(K, resto.filter((_, j) => j !== i))); if (!mejor || c.length < mejor.length) mejor = c; });
    return mejor;
  }
  function repetirMinimo(K, s) {
    let mejor = null;
    K.vertices.forEach((_, fin) => {
      // Al empezar en s y terminar en fin, esos dos cambian de paridad; los que siguen impares se emparejan.
      const T = K.grados.map((g, v) => (g + (v === s ? 1 : 0) + (v === fin ? 1 : 0)) % 2 ? v : -1).filter(v => v >= 0);
      const c = emparejar(K, T); if (!mejor || c.length < mejor.length) mejor = c;
    });
    return mejor;
  }
  const recorrido = memoria((id, desde, modo) => {
    const K = cuerpo(id), s = K.letras.indexOf(desde), n = K.aristas.length;
    const extra = modo === 'con' ? repetirMinimo(K, s) : [], de = K.aristas.map((_, e) => e).concat(extra);
    const vistas = new Set();
    const pasos = masLargo(de.map(e => K.aristas[e]), s).map(p => { const arista = de[p.linea], repite = vistas.has(arista); vistas.add(arista); return { de: p.de, a: p.a, arista, repite }; });
    return { pasos, total: n, usadas: vistas.size, faltan: n - vistas.size, repetidas: pasos.length - vistas.size, sobran: K.aristas.map((_, e) => e).filter(e => !vistas.has(e)) };
  });

  const resta = (a, b) => a.map((x, i) => x - b[i]), punto3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const normal = (K, f) => unit(cruz(resta(K.vertices[f[1]], K.vertices[f[0]]), resta(K.vertices[f[2]], K.vertices[f[0]])));
  // Hacia afuera en una arista: entre las dos caras que la comparten.
  const afuera = (K, e) => unit(K.caras.filter(f => K.aristas[e].every(v => f.includes(v))).map(f => normal(K, f)).reduce((a, b) => a.map((x, i) => x + b[i]), [0, 0, 0]));

  function punto(id, r, avance) {
    const K = cuerpo(id), n = r.pasos.length, p = Math.max(0, Math.min(1, avance / FIN)) * n, k = Math.min(n - 1, Math.floor(p)), f = Math.min(1, p - k), q = r.pasos[k];
    const A = K.vertices[q.de], B = K.vertices[q.a];
    return { en: A.map((x, i) => x + (B[i] - x) * f), de: q.de, a: q.a, k, f, arista: q.arista, arriba: afuera(K, q.arista) };
  }
  function escena(v) {
    const K = cuerpo(v.caso), r = recorrido(v.caso, v.desde, v.modo), h = punto(v.caso, r, v.avance);
    const alt = `Un ${K.nombre}`.replace(/^Un (carpa|pirámide)/, 'Una $1') + ` de ${K.vertices.length} vértices y ${r.total} aristas. A cada vértice llegan: ${K.letras.slice(0, DESDE.length).map((l, i) => `${l}, ${K.grados[i]}`).join('; ')}${K.grados.length > DESDE.length ? `; los demás, sin letra: ${K.grados.slice(DESDE.length).join(', ')}` : ''}. La hormiga sale de ${v.desde}, `
      + (v.modo === 'sin' ? `pasa por ${r.usadas} aristas sin repetir y ${r.faltan === 1 ? 'queda 1' : `quedan ${r.faltan}`} sin recorrer.` : `pasa por las ${r.total} aristas y repite ${r.repetidas}.`);
    return { caso: v.caso, K, r, inicio: K.letras.indexOf(v.desde), hormiga: h, alt };
  }
  return { CASOS, DESDE, FIN, cuerpo, recorrido, punto, escena, normal, afuera, masLargo };
});
