/*
 * Transformaciones de figuras (Mesa 5, 17 dic 2026): las cuentas de la mesa «Fichas sobre la mesa» de
 * razonamiento-matematico.transformaciones-de-figuras. Sin DOM ni three.js, para que todo tenga pruebas (regla 1): la
 * pieza nucleo/kit/piezas/rm-fichas-3d.js solo dibuja lo que este módulo calcula. Funciona en el navegador
 * (self.Transformaciones) y en Node.
 *
 * Coordenadas: casillas (c, f) de una cuadrícula vista desde arriba; c crece hacia la derecha y f hacia abajo (hacia
 * quien mira la mesa). Una casilla (c, f) ocupa el cuadrado [c, c + 1] × [f, f + 1].
 *
 * Movimientos de una ficha, en este orden: voltear (v = 1: se da vuelta como una carta sobre su eje vertical, y su
 * imagen es la del espejo: c → −c), girar (g grados en sentido horario visto desde arriba: (c, f) → (−f, c) por cada
 * cuarto de vuelta) y trasladar (la esquina de arriba a la izquierda de la figura queda en la casilla (x, y)).
 *
 *   transformar(celdas, g, v) → celdas normalizadas (la mínima c y la mínima f valen 0), en el mismo orden
 *   ubicar(celdas, g, v, x, y) → las casillas de la imagen sobre la cuadrícula
 *   pose(celdas, g, v, x, y) → { g, v, t: [tx, ty] }: el movimiento rígido que lleva el centro p de cada casilla
 *        original al centro de su imagen: R^g(F^v(p)) + t (F: espejo c → −c; R: cuarto de vuelta horario)
 *   aplicar(pose, p) → el punto p (en el plano) movido por la pose
 *   mismas(a, b) → las dos listas tienen las mismas casillas (sin importar el orden)
 *   ficha(caso, val) → { celdas, meta, calza, marcada, metaMarcada, invertida, pose, original, reflejo, reflejoEnMeta }
 *   reflejo(celdas, k) → la imagen en un espejo de pie sobre la recta c = k
 *   palitos: transformarPalitos(ps, g, v), copa(val) → { a, b, quedan, mover, fuera, alReves }   caso de fósforos
 *   papel: huecos(val) → { muesca, huecos, meta, calza }                                         caso del papel doblado
 *   CASOS, PIEZAS, COPA, TABLERO, PAPEL
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Transformaciones = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Tablero de las fichas: 9 columnas por 6 filas.
  const TABLERO = { columnas: 9, filas: 6 };
  // Piezas sin simetrías (ningún giro las deja igual y su espejo no se logra girando). La primera casilla es la marcada.
  const PIEZAS = {
    P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
    L: [[0, 0], [0, 1], [0, 2], [1, 2]],
    F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
  };
  // Los cinco casos de la mesa. En los de ficha, la meta es la imagen de la pieza con un movimiento fijo.
  const CASOS = {
    giro: { tipo: 'ficha', pieza: 'P', meta: { g: 90, v: 0, x: 5, y: 2 } },
    espejo: { tipo: 'ficha', pieza: 'L', meta: { g: 0, v: 1, x: 6, y: 2 }, espejo: 4.5 },   // espejo de pie en c = 4,5
    dos: { tipo: 'ficha', pieza: 'F', meta: { g: 90, v: 1, x: 5, y: 2 } },
    fosforos: { tipo: 'palitos' },
    papel: { tipo: 'papel' },
  };
  const limpio = x => (Math.abs(x) < 1e-12 ? 0 : x);
  const cuartos = g => ((Math.round(g / 90) % 4) + 4) % 4;
  // Movimientos de un punto del plano (no de una casilla): F espejo, R cuarto de vuelta horario.
  const F = p => [limpio(-p[0]), p[1]];
  const R = p => [limpio(-p[1]), p[0]];
  const RF = (p, g, v) => { let q = v ? F(p) : p; for (let k = 0; k < cuartos(g); k++) q = R(q); return q; };
  // Una casilla se mueve por su centro.
  const moverCasilla = (c, g, v) => { const q = RF([c[0] + 0.5, c[1] + 0.5], g, v); return [Math.round(q[0] - 0.5), Math.round(q[1] - 0.5)]; };
  const normalizar = cs => { const mc = Math.min(...cs.map(c => c[0])), mf = Math.min(...cs.map(c => c[1])); return cs.map(([c, f]) => [c - mc, f - mf]); };
  const transformar = (celdas, g, v) => normalizar(celdas.map(c => moverCasilla(c, g, v)));
  const ubicar = (celdas, g, v, x, y) => transformar(celdas, g, v).map(([c, f]) => [c + x, f + y]);
  function pose(celdas, g, v, x, y) {
    const img = ubicar(celdas, g, v, x, y), c0 = celdas[0], q = RF([c0[0] + 0.5, c0[1] + 0.5], g, v);
    return { g: cuartos(g) * 90, v: v ? 1 : 0, t: [img[0][0] + 0.5 - q[0], img[0][1] + 0.5 - q[1]] };
  }
  const aplicar = (ps, p) => { const q = RF(p, ps.g, ps.v); return [q[0] + ps.t[0], q[1] + ps.t[1]]; };
  const clave = c => `${c[0]},${c[1]}`;
  const mismas = (a, b) => a.length === b.length && (s => b.every(c => s.has(clave(c))))(new Set(a.map(clave)));
  // Orientación: el sentido en que se recorre el borde. Un volteo la invierte; un giro, no.
  const invierte = v => !!v;

  // Reflejo en un espejo de pie sobre la recta vertical c = k (k entero más 0,5): la casilla c pasa a 2k − 1 − c.
  const reflejo = (celdas, k) => celdas.map(([c, f]) => [Math.round(2 * k - 1 - c), f]);
  function ficha(caso, val) {
    const C = CASOS[caso], P = PIEZAS[C.pieza], m = C.meta;
    const celdas = ubicar(P, val.g, val.v, val.x, val.y), meta = ubicar(P, m.g, m.v, m.x, m.y);
    const calza = mismas(celdas, meta);
    return { pieza: C.pieza, celdas, meta, calza, marcada: celdas[0], metaMarcada: meta[0], invertida: invierte(val.v),
      pose: pose(P, val.g, val.v, val.x, val.y), metaPose: pose(P, m.g, m.v, m.x, m.y),
      original: ubicar(P, 0, 0, 0, 0), dentro: celdas.every(([c, f]) => c < TABLERO.columnas && f < TABLERO.filas),
      espejo: C.espejo, reflejo: C.espejo ? reflejo(celdas, C.espejo) : null,
      reflejoEnMeta: C.espejo ? mismas(reflejo(celdas, C.espejo), meta) : false };
  }

  // ---------- Fósforos: la copa con la aceituna ----------
  // Medidas en medios fósforos (un fósforo mide 2). La copa abre hacia arriba: pared izquierda, pared derecha, base y pie
  // (en ese orden; el pie es siempre el último). La aceituna está dentro de la copa.
  const COPA = { palitos: [[[0, 0], [0, 2]], [[2, 0], [2, 2]], [[0, 2], [2, 2]], [[1, 2], [1, 4]]], en: [3, 0], aceituna: [4, 1] };
  const nPunto = p => [Math.round(p[0]), Math.round(p[1])];
  const ordenar = s => { const [a, b] = s; return (a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1])) ? [a, b] : [b, a]; };
  function transformarPalitos(ps, g, v) {
    const m = ps.map(s => s.map(p => nPunto(RF(p, g, v))));
    const mx = Math.min(...m.flat().map(p => p[0])), my = Math.min(...m.flat().map(p => p[1]));
    return m.map(s => ordenar(s.map(([a, b]) => [a - mx, b - my])));
  }
  const mover2 = (ps, x, y) => ps.map(s => s.map(([a, b]) => [a + x, b + y]));
  const claveP = s => s.map(clave).join('|');
  // La cavidad de la copa: el rectángulo que encierran sus dos paredes y su base (los tres primeros palitos).
  function cavidad(ps) {
    const xs = ps.slice(0, 3).flat().map(p => p[0]), ys = ps.slice(0, 3).flat().map(p => p[1]);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }
  const adentro = (ps, p) => { const k = cavidad(ps); return p[0] > k.x0 && p[0] < k.x1 && p[1] > k.y0 && p[1] < k.y1; };
  // Hacia dónde abre: del medio de la base al centro de la cavidad (vector unitario en la cuadrícula).
  function abre(ps) {
    const k = cavidad(ps), b = ps[2], mb = [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2], cc = [(k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2];
    return [Math.sign(cc[0] - mb[0]), Math.sign(cc[1] - mb[1])];
  }
  function copa(val) {
    const a = mover2(COPA.palitos.map(ordenar), COPA.en[0], COPA.en[1]);
    const b = mover2(transformarPalitos(COPA.palitos, val.g, val.v), val.x, val.y);
    const enA = new Set(a.map(claveP)), enB = new Set(b.map(claveP));
    const quedan = a.map(s => enB.has(claveP(s))), llegan = b.map(s => !enA.has(claveP(s)));
    const mover = quedan.filter(q => !q).length, dir = abre(b);
    return { a, b, quedan, llegan, mover, aceituna: COPA.aceituna, fuera: !adentro(b, COPA.aceituna),
      abre: dir, alReves: dir[0] === 0 && dir[1] === 1 };
  }

  // ---------- Papel doblado dos veces: un corte, cuatro huecos ----------
  // Hoja de 8 × 8 casillas doblada por la mitad dos veces: el bloque queda sobre el cuarto de arriba a la izquierda
  // (casillas 0 a 3). El corte es una muesca en L de tres casillas que se ubica en ese cuarto (sin salirse). Al abrir,
  // cada casilla cortada (c, f) deja huecos en sus reflejos sobre los dobleces: (7 − c, f), (c, 7 − f) y (7 − c, 7 − f).
  const PAPEL = { lado: 8, cuarto: 4, muesca: [[0, 0], [1, 0], [0, 1]], meta: { g: 180, v: 0, x: 2, y: 2 } };
  function muescaEn(val) {
    const m = transformar(PAPEL.muesca, val.g, val.v);
    const w = Math.max(...m.map(c => c[0])) + 1, h = Math.max(...m.map(c => c[1])) + 1;
    const x = Math.max(0, Math.min(PAPEL.cuarto - w, val.x)), y = Math.max(0, Math.min(PAPEL.cuarto - h, val.y));
    return { celdas: m.map(([c, f]) => [c + x, f + y]), x, y };
  }
  function abrir(muesca) {
    const L = PAPEL.lado - 1, vistos = new Set(), out = [];
    for (const [c, f] of muesca) for (const h of [[c, f], [L - c, f], [c, L - f], [L - c, L - f]]) if (!vistos.has(clave(h))) { vistos.add(clave(h)); out.push(h); }
    return out;
  }
  function huecos(val) {
    const m = muescaEn(val), meta = abrir(muescaEn(PAPEL.meta).celdas), hs = abrir(m.celdas);
    // Cuántos huecos separados quedan (casillas vecinas por un lado forman un solo hueco).
    const s = new Set(hs.map(clave)), visto = new Set();
    let piezas = 0;
    for (const h of hs) {
      if (visto.has(clave(h))) continue;
      piezas++; const pila = [h]; visto.add(clave(h));
      while (pila.length) { const [c, f] = pila.pop(); for (const q of [[c + 1, f], [c - 1, f], [c, f + 1], [c, f - 1]]) if (s.has(clave(q)) && !visto.has(clave(q))) { visto.add(clave(q)); pila.push(q); } }
    }
    return { muesca: m.celdas, mx: m.x, my: m.y, huecos: hs, meta, calza: mismas(hs, meta), piezas, casillas: hs.length };
  }

  return { TABLERO, PIEZAS, CASOS, COPA, PAPEL, reflejo, transformar, ubicar, pose, aplicar, mismas, ficha, transformarPalitos, copa, huecos, abrir, muescaEn, cuartos };
});
