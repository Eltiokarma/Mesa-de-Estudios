/*
 * Visualización espacial en 3D (Mesa 5, 17 dic 2026): las cuentas de la mesa «El taller de los cubos» de
 * razonamiento-matematico.rutas-y-visualizacion-espacial, que dibuja la pieza viva rm-taller-3d. Sin DOM ni three.js
 * (regla 1): la pieza solo dibuja lo que este módulo calcula. Funciona en el navegador (window.Espacial3D) y en Node.
 *
 * Ejes (los de plantillas/cubitos-pintados y rm-cubitos-3d): x a la derecha, y hacia el fondo, z hacia arriba (z = 0 es
 * la mesa). Un cubito [x, y, z] ocupa [x, x + 1] × [y, y + 1] × [z, z + 1].
 *
 * Cinco casos:
 *   DESARROLLOS[i] = { nombre, cuadros: [[col, fila]] }   cinco desarrollos del cubo y uno que no cierra (la trampa).
 *   plegar(cuadros) → { base, padre, normales, cierra, opuesta, pose(f) }
 *                     se pliega sobre el cuadro base (queda en la mesa); f de 0 (plano) a 1 (cerrado). normales: la normal
 *                     de afuera de cada cara al cerrar; opuesta[i]: la cara de enfrente (−1 si no hay una sola);
 *                     pose(f) → las 4 esquinas de cada cara, en el orden del cuadro (abajo-izq., abajo-der., arriba-der.,
 *                     arriba-izq. del desarrollo).
 *   DADO0                         el dado de partida: 1 arriba, 2 al frente, 3 a la derecha (dado común, opuestas suman 7)
 *   CAMINOS[k] = { nombre, pasos } pasos: texto de D (derecha, x + 1), A (atrás, y + 1), I (izquierda), F (frente).
 *   rodar(pasos, s) → { casilla, centro, matriz, arriba, abajo, caras }   el dado tras s vuelcos (s con decimales: a mitad
 *                     de un vuelco, girado sobre la arista de abajo). matriz: 3 × 3 (columnas: adónde van x, y, z del
 *                     dado). caras: { arriba, abajo, frente, atras, izquierda, derecha } (solo con s entero).
 *   pintado(n) → { celdas: [{ p, pintadas: [6 booleanos −x, +x, −y, +y, −z, +z], k }], porClase: { 0…6 } }
 *                     cubo de lado n pintado por fuera (también la cara que toca la mesa) y cortado en n³ cubitos.
 *   esquina(n, k) → { celdas: [{ p, visto }], vistos, ocultos }   cubo de lado n mirado de frente (k = 1), de frente y de
 *                     la derecha (k = 2) o además desde arriba (k = 3): qué cubitos tienen alguna cara a la vista.
 *   hormiga([a, b, c], r) → { A, B, caras: [cara1, cara2], bisagra, cruce, largo, largo2, aristas, rutas, mejor, pose(f) }
 *                     la hormiga va por la superficie de la caja a × b × c de la esquina A = (0, 0, 0) a la opuesta
 *                     B = (a, b, c), cruzando una arista. r = 1: frente y techo; 2: frente y derecha; 3: izquierda y techo.
 *                     largo2: el cuadrado del largo (entero); rutas: los tres largo2; mejor: las rutas de largo mínimo.
 *                     pose(f): la segunda cara se abre sobre la bisagra (f = 1: en el plano de la primera) y con ella
 *                     su tramo de camino; ahí los dos tramos quedan en línea recta.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Espacial3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- Vectores y giros ----------
  const sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const limpio = v => v.map(x => (Math.abs(x) < 1e-9 ? 0 : x));
  // Matriz de giro (Rodrigues) alrededor del eje unitario u, ángulo th (radianes). Filas.
  function giro(u, th) {
    const c = Math.cos(th), s = Math.sin(th), t = 1 - c, [x, y, z] = u;
    return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
  }
  const aplicar = (M, v) => [punto(M[0], v), punto(M[1], v), punto(M[2], v)];
  const mult = (A, B) => A.map(f => [0, 1, 2].map(j => f[0] * B[0][j] + f[1] * B[1][j] + f[2] * B[2][j]));
  const ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // Un movimiento rígido { M, t }: p → M p + t.
  const mover = (R, p) => sum(aplicar(R.M, p), R.t);
  // Giro alrededor de la recta que pasa por P con dirección u: p → G (p − P) + P.
  const giroEn = (P, u, th) => { const G = giro(u, th); return { M: G, t: res(P, aplicar(G, P)) }; };
  const componer = (A, B) => ({ M: mult(A.M, B.M), t: sum(aplicar(A.M, B.t), A.t) });   // primero B, después A
  const Z = [0, 0, 1];

  // ---------- 1. Desarrollos que se pliegan ----------
  const DESARROLLOS = [
    { nombre: 'cruz', cuadros: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] },
    { nombre: 'te', cuadros: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]] },
    { nombre: 'dos, tres y uno', cuadros: [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [2, 0]] },
    { nombre: 'escalera', cuadros: [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [3, 0]] },
    { nombre: 'tres y tres', cuadros: [[0, 1], [1, 1], [2, 1], [2, 0], [3, 0], [4, 0]] },
    // La trampa: seis cuadros que no arman un cubo (los dos de arriba quieren ser la misma tapa).
    { nombre: 'trampa', cuadros: [[0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2]] },
  ];
  const LETRAS = 'ABCDEF';
  function plegar(cuadros) {
    const n = cuadros.length, idx = new Map(cuadros.map((q, i) => [q.join(), i]));
    const vecinos = i => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [d, idx.get([cuadros[i][0] + d[0], cuadros[i][1] + d[1]].join())]).filter(x => x[1] !== undefined);
    // Base: el cuadro más central (menor suma de distancias en el árbol), así el pliegue se ve parejo.
    const dist = i => { const D = new Array(n).fill(-1), q = [i]; D[i] = 0; while (q.length) { const a = q.shift(); for (const [, b] of vecinos(a)) if (D[b] < 0) { D[b] = D[a] + 1; q.push(b); } } return D; };
    let base = 0, mejor = Infinity;
    for (let i = 0; i < n; i++) { const s = dist(i).reduce((a, b) => a + b, 0); if (s < mejor) { mejor = s; base = i; } }
    // Árbol en anchura desde la base: cada cuadro cuelga de su padre por la arista común.
    const padre = new Array(n).fill(-1), dir = new Array(n).fill(null), orden = [base], visto = new Set([base]);
    for (let k = 0; k < orden.length; k++) {
      const a = orden[k];
      for (const [d, b] of vecinos(a)) if (!visto.has(b)) { visto.add(b); padre[b] = a; dir[b] = d; orden.push(b); }
    }
    if (orden.length !== n) throw new Error('los cuadros del desarrollo deben estar unidos');
    // Bisagra de cada cuadro: la arista que comparte con su padre (en el plano del desarrollo), y el eje d × z.
    const bisagra = i => {
      const [c, r] = cuadros[padre[i]], d = dir[i];
      const P = [c + 0.5 + d[0] * 0.5, r + 0.5 + d[1] * 0.5, 0];
      return { P, u: cruz([d[0], d[1], 0], Z) };
    };
    const pose = f => {
      const th = Math.max(0, Math.min(1, f)) * Math.PI / 2, R = new Array(n);
      for (const i of orden) {
        if (i === base) { R[i] = { M: ID, t: [0, 0, 0] }; continue; }
        const b = bisagra(i);
        R[i] = componer(R[padre[i]], giroEn(b.P, b.u, th));
      }
      return cuadros.map(([c, r], i) => [[c, r, 0], [c + 1, r, 0], [c + 1, r + 1, 0], [c, r + 1, 0]].map(p => limpio(mover(R[i], p))));
    };
    // Normal de afuera al cerrar: la cara de arriba del cuadro (+z del desarrollo) queda hacia adentro del cubo.
    const cerrado = pose(1);
    const normales = cerrado.map(q => limpio(esc(cruz(res(q[1], q[0]), res(q[3], q[0])), -1)).map(Math.round));
    const claves = normales.map(v => v.join());
    const cierra = new Set(claves).size === 6 && n === 6;
    const opuesta = normales.map((v, i) => { const o = normales.map((w, j) => (j !== i && punto(v, w) === -1 ? j : -1)).filter(j => j >= 0); return o.length === 1 ? o[0] : -1; });
    return { base, padre, orden, normales, cierra, opuesta, pose, letras: LETRAS.slice(0, n).split('') };
  }

  // ---------- 2. El dado que rueda ----------
  // Caras del dado en sus propios ejes: el punto de cada cara y su normal.
  const DADO0 = { arriba: 1, abajo: 6, frente: 2, atras: 5, derecha: 3, izquierda: 4 };
  const NORMALES = { derecha: [1, 0, 0], izquierda: [-1, 0, 0], atras: [0, 1, 0], frente: [0, -1, 0], arriba: [0, 0, 1], abajo: [0, 0, -1] };
  const PASO = { D: [1, 0], I: [-1, 0], A: [0, 1], F: [0, -1] };
  const CAMINOS = [
    { nombre: 'recto', pasos: 'DDDDDD' },
    { nombre: 'zigzag', pasos: 'DADADA' },
    { nombre: 'vuelta', pasos: 'DAIFDA' },
  ];
  function rodar(pasos, s) {
    const L = String(pasos).toUpperCase();
    for (const ch of L) if (!PASO[ch]) throw new Error('pasos: letras D, A, I, F');
    const tope = Math.max(0, Math.min(L.length, s));
    let R = { M: ID, t: [0.5, 0.5, 0.5] }, casilla = [0, 0];       // centro del dado en la casilla [0, 0]
    const vuelco = (ch, fr) => {
      const d = PASO[ch], c = mover(R, [0, 0, 0]);
      const P = [c[0] + d[0] * 0.5, c[1] + d[1] * 0.5, 0];          // la arista de abajo hacia ese lado
      return componer(giroEn(P, cruz(Z, [d[0], d[1], 0]), fr * Math.PI / 2), R);
    };
    const enteros = Math.floor(tope + 1e-9);
    for (let i = 0; i < enteros; i++) { R = vuelco(L[i], 1); casilla = [casilla[0] + PASO[L[i]][0], casilla[1] + PASO[L[i]][1]]; }
    const resto = tope - enteros;
    const Rf = resto > 1e-9 ? vuelco(L[enteros], resto) : R;
    const M = Rf.M.map(f => limpio(f)), centro = limpio(mover(Rf, [0, 0, 0]));
    const r = { casilla, centro, matriz: M };
    if (resto <= 1e-9) {
      // Qué cara del dado mira a cada lado: la que, girada, coincide con esa dirección.
      const caras = {};
      for (const [lado, n] of Object.entries(NORMALES)) {
        const k = Object.keys(NORMALES).find(c => punto(aplicar(M, NORMALES[c]), n) > 0.5);
        caras[lado] = DADO0[k];
      }
      Object.assign(r, { caras, arriba: caras.arriba, abajo: caras.abajo });
    }
    return r;
  }
  // Las casillas que pisa el dado, desde la de partida.
  function casillas(pasos) {
    const out = [[0, 0]];
    for (const ch of String(pasos).toUpperCase()) { const [x, y] = out[out.length - 1]; out.push([x + PASO[ch][0], y + PASO[ch][1]]); }
    return out;
  }

  // ---------- 3. El cubo pintado que se corta ----------
  const DIRS = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];
  function pintado(n) {
    if (!(Number.isInteger(n) && n >= 1)) throw new Error('n: entero desde 1');
    const celdas = [], porClase = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const p = [x, y, z];
      // Una cara está pintada si da hacia afuera del cubo grande (cuenta cara por cara, sin fórmula).
      const pintadas = DIRS.map(d => p.some((v, i) => v + d[i] < 0 || v + d[i] >= n));
      const k = pintadas.filter(Boolean).length;
      porClase[k]++;
      celdas.push({ p, pintadas, k });
    }
    return { n, celdas, porClase };
  }

  // ---------- 4. Los cubitos que se ven ----------
  // Lados desde donde se mira, en orden: frente (y = 0), derecha (x = n − 1), arriba (z = n − 1).
  function esquina(n, k) {
    if (!(Number.isInteger(n) && n >= 1) || !(k >= 1 && k <= 3)) throw new Error('n entero desde 1 y k de 1 a 3');
    const celdas = [];
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const lados = [y === 0, x === n - 1, z === n - 1].slice(0, k);
      celdas.push({ p: [x, y, z], visto: lados.some(Boolean) });
    }
    const vistos = celdas.filter(c => c.visto).length;
    return { n, k, celdas, vistos, ocultos: celdas.length - vistos };
  }

  // ---------- 5. La hormiga por la superficie ----------
  function hormiga(dims, r) {
    const [a, b, c] = dims;
    if (![a, b, c].every(v => v > 0) || ![1, 2, 3].includes(r)) throw new Error('dims positivas y r de 1 a 3');
    const A = [0, 0, 0], B = [a, b, c];
    // Cada ruta: la primera cara (contiene A), la bisagra (arista común), la segunda cara (contiene B) y cómo se abre.
    // Al abrir la segunda cara sobre la bisagra queda en el plano de la primera: el camino más corto es la recta.
    const R = {
      1: { c1: [[0, 0, 0], [a, 0, 0], [a, 0, c], [0, 0, c]], c2: [[0, 0, c], [a, 0, c], [a, b, c], [0, b, c]],
        bis: [[0, 0, c], [a, 0, c]], u: [1, 0, 0], largo2: a * a + (b + c) ** 2, cruce: [a * c / (b + c), 0, c] },
      2: { c1: [[0, 0, 0], [a, 0, 0], [a, 0, c], [0, 0, c]], c2: [[a, 0, 0], [a, b, 0], [a, b, c], [a, 0, c]],
        bis: [[a, 0, 0], [a, 0, c]], u: [0, 0, -1], largo2: (a + b) ** 2 + c * c, cruce: [a, 0, c * a / (a + b)] },
      3: { c1: [[0, 0, 0], [0, b, 0], [0, b, c], [0, 0, c]], c2: [[0, 0, c], [0, b, c], [a, b, c], [a, 0, c]],
        bis: [[0, 0, c], [0, b, c]], u: [0, -1, 0], largo2: b * b + (a + c) ** 2, cruce: [0, b * c / (a + c), c] },
    };
    const q = R[r];
    // El giro de apertura: f = 1 deja la segunda cara en el plano de la primera, del otro lado de la bisagra.
    const pose = f => {
      const G = giroEn(q.bis[0], q.u, Math.max(0, Math.min(1, f)) * Math.PI / 2);
      return { cara2: q.c2.map(p => limpio(mover(G, p))), B: limpio(mover(G, B)), cruce: q.cruce.slice() };
    };
    const rutas = [1, 2, 3].map(k => R[k].largo2), m = Math.min(...rutas);
    return { A, B, dims: [a, b, c], r, caras: [q.c1, q.c2], bisagra: q.bis, cruce: q.cruce, largo2: q.largo2, largo: Math.sqrt(q.largo2),
      aristas: a + b + c, rutas, mejor: [1, 2, 3].filter(k => R[k].largo2 === m), pose };
  }

  return { DESARROLLOS, LETRAS, plegar, DADO0, CAMINOS, rodar, casillas, pintado, esquina, hormiga, util: { giro, aplicar, mult, cruz, punto } };
});
