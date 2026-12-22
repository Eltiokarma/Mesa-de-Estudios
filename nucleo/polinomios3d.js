/*
 * Escenas 3D de Polinomios (Mesa 8, 22 dic 2026; docs/3d.md): cada término de un polinomio es un grupo de piezas de
 * volumen. Con x en decímetros, x³ es un cubo, x² es una losa de 1 dm de grosor, x es una barra de 1 × 1 y 1 es un cubito.
 * De frente, un cubo y una losa se ven iguales: la medida que los distingue es el fondo, y solo aparece al girar.
 * Convierte los valores de la mesa «Términos con volumen» (algebra.polinomios) en lo que dibuja la pieza
 * «alg-polinomio-3d» y en lo que usan su lectura y sus retos. Las piezas son rígidas y solo se trasladan.
 * Sin DOM: en el navegador es window.Polinomios3D y en Node, require('./polinomios3d.js').
 *
 *   escena({ caso, x, n, t }) → { datos, poli, partes, volumen, suelto, armado, … }
 *     caso 'pedido'    P(x) = x³ + nx² + 3x + 2        las piezas de un pedido se juntan en una sola carga
 *          'letras'    n·x²y + 2·xy², con y = 3 dm      cajas del mismo frente (x por y) y distinto fondo, x o y
 *          'producto'  (x + 2)(x + 1)(x + n)            una caja que se parte en ocho bloques
 *          'comparar'  P(x) = x³ y Q(x) = nx²           un cubo y n losas que entran en el contorno de otro cubo igual
 *          'escala'    x³ + x² + x + 1 en nx            cuántas piezas de lado x hacen falta para las de lado nx
 *     x de 2 a 5 (dm); n de 1 a 3; t de 0 (piezas separadas) a 100 (juntas)
 *   Coordenadas en dm: x a la derecha, y hacia arriba (el piso está en y = 0), z hacia el que mira; los frentes, en z = 0.
 *   datos.piezas = [{ id, tono, nombre, tam, de, a, nivel, u0, u1 }]: de y a, los centros inicial y final; nivel, la
 *   altura a la que viaja su base (null: va derecho). pose(pieza, t) da su centro en t.
 *   rotulos y cotas llevan ver: 'siempre' | 'suelto' | 'armado'. Un rótulo con sigue viaja con sus piezas (su en ya viene corrido a t).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Polinomios3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['pedido', 'letras', 'producto', 'comparar', 'escala'];
  const Y = 3;                              // la segunda medida del caso «letras», fija (dm)
  const T0 = 20, T1 = 80;
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const suave = u => u * u * (3 - 2 * u);
  const co = k => (k === 1 ? '' : String(k));
  const cubo = v => v * v * v;
  // Una pieza a partir de su esquina de menor coordenada: dónde empieza y dónde termina.
  const pieza = (id, tono, nombre, tam, min, fin, nivel) => ({ id, tono, nombre, tam, de: min.map((m, i) => m + tam[i] / 2), a: (fin || min).map((m, i) => m + tam[i] / 2), nivel: nivel === undefined ? null : nivel, fija: !fin });
  // sigue: las piezas a las que acompaña el rótulo mientras se juntan (se corre lo mismo que ellas, en promedio).
  const rot = (id, texto, en, ver, color, sigue) => ({ id, texto, en, ver: ver || 'suelto', color: color || null, rotulo: true, sigue: sigue || null });
  const cota = (id, de, a, texto, etq, color, ver) => ({ id, de, a, texto, en: de.map((v, i) => (v + a[i]) / 2 + etq[i]), color: color || null, ver: ver || 'siempre' });

  function pedido(x, n) {
    const ps = [pieza('cubo', 0, 'Cubo', [x, x, x], [0, 0, -x])], g = 1.7, alto = Math.max(x, 3) + 0.4;
    const xL = x + g, xB = xL + x + g, xC = xB + 4.6 + g - 0.4;
    for (let i = 0; i < n; i++) ps.push(pieza(`losa${i + 1}`, 1, 'Losa', [x, x, 1], [xL, 0, -1 - i * 2.1], [0, 0, n - 1 - i], alto));
    for (let i = 0; i < 3; i++) ps.push(pieza(`barra${i + 1}`, 2, 'Barra', [1, 1, x], [xB + i * 1.8, 0, -x], [x, i, -x], alto));
    for (let i = 0; i < 2; i++) ps.push(pieza(`cubito${i + 1}`, 3, 'Cubito', [1, 1, 1], [xC, 0, -1 - i * 1.8], [i, x, -1], alto));
    const partes = [cubo(x), n * x * x, 3 * x, 2], volumen = partes.reduce((a, b) => a + b, 0);
    return {
      piezas: ps, poli: `x³ + ${co(n)}x² + 3x + 2`, partes, volumen, ancho: [0, xC + 1],
      cotas: [cota('x', [0, 0.05, n + 0.6], [x, 0.05, n + 0.6], `x = ${x} dm`, [0, 0.35, 1.1], 'c-o'),
        cota('uno', [xL + x, x + 0.25, -1], [xL + x, x + 0.25, 0], '1 dm', [1.1, 0.5, 0], null, 'suelto')],
      rotulos: [rot('cubo', `x³ = ${partes[0]}`, [x * 0.3, x + 0.7, 0.1]), rot('losa', `${co(n)}x² = ${partes[1]}`, [xL + x / 2, x + 1.5, -n], 'suelto', null, 'losa'),
        rot('barra', `3x = ${partes[2]}`, [xB + 2.3, 2.1, -x / 2], 'suelto', null, 'barra'), rot('cubito', '2', [xC + 0.5, 1.9, -1.4], 'suelto', null, 'cubito'),
        rot('todo', `P(${x}) = ${volumen}`, [x / 2, Math.max(x + 2.2, 4), -x / 2], 'armado', 'c-f')],
      alt: `Un pedido de piezas de volumen con x = ${x} dm: un cubo, ${n} ${n === 1 ? 'losa' : 'losas'} de 1 dm de grosor, 3 barras y 2 cubitos. Ocupan ${partes.join(' + ')} = ${volumen} dm³.`,
    };
  }

  function letras(x, n) {
    const g = 1.4, col = [0, x + g, 2 * (x + g)], A = [x, Y, x], B = [x, Y, Y], ps = [];
    const caja = (id, tam, c, piso, cf, pisoF) => {
      const min = [col[c], piso * Y, -tam[2]];
      return cf === undefined ? pieza(id, 0, 'Caja', tam, min) : pieza(id, 0, 'Caja', tam, min, [col[cf], pisoF * Y, -tam[2]], Math.max(piso, pisoF) * Y + 0.4);
    };
    ps.push(caja('a1', A, 0, 0), caja('b1', B, 2, 0));
    // La torre del medio, de arriba hacia abajo: así salen y ninguna caja pasa por dentro de otra.
    const torre = { 1: ['b2'], 2: ['b2', 'a2'], 3: ['a3', 'b2', 'a2'] }[n];
    let pa = 1, pb = 1;
    torre.forEach((id, i) => { const esA = id[0] === 'a'; ps.push(caja(id, esA ? A : B, 1, torre.length - 1 - i, esA ? 0 : 2, esA ? pa++ : pb++)); });
    const partes = [n * x * x * Y, 2 * x * Y * Y], volumen = partes[0] + partes[1], xf = col[2] + x;
    return {
      piezas: ps, poli: `${co(n)}x²y + 2xy²`, partes, volumen, ancho: [0, xf],
      cotas: [cota('x', [0, 0.05, 0.6], [x, 0.05, 0.6], `x = ${x} dm`, [0, 0.35, 1.1], 'c-o'),
        cota('y', [-0.5, 0, 0.1], [-0.5, Y, 0.1], `y = ${Y} dm`, [-1.4, 0.2, 0], 'c-i'),
        cota('fa', [x + 0.35, 0.05, -x], [x + 0.35, 0.05, 0], 'x', [0.6, 0.35, 0], 'c-o', 'armado'),
        cota('fb', [xf + 0.4, 0.05, -Y], [xf + 0.4, 0.05, 0], 'y', [0.7, 0.35, 0], 'c-i')],
      rotulos: [rot('a', 'x²y', [x / 2, Y + 0.9, -x / 2]), rot('b', 'xy²', [col[2] + x / 2, Y + 0.9, -Y / 2]),
        rot('ta', `${co(n)}x²y = ${partes[0]}`, [x / 2, n * Y + 1, -x / 2], 'armado'), rot('tb', `2xy² = ${partes[1]}`, [col[2] + x / 2, 2 * Y + 1, -Y / 2], 'armado')],
      alt: `Cajas del mismo frente, x = ${x} dm por y = ${Y} dm. ${n === 1 ? 'Una tiene' : `${n} tienen`} x de fondo y 2 tienen y de fondo: ${partes.join(' + ')} = ${volumen} dm³.`,
    };
  }

  function producto(x, n) {
    const g = 2.1, L = [[x, 2], [x, 1], [x, n]], ps = [], rs = [];     // tramos del ancho, del alto y del fondo
    const t1 = (k, e) => (e === 0 ? String(k) : co(k) + ['', 'x', 'x²', 'x³'][e]);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const tam = [L[0][i], L[1][j], L[2][k]], e = 3 - i - j - k, coef = (i ? 2 : 1) * (k ? n : 1);
      const fin = [i * x, j * x, -(k * x) - tam[2]], min = [fin[0] + i * g, fin[1] + j * g, fin[2] - k * g];
      const id = `b${i}${j}${k}`; ps.push(Object.assign(pieza(id, 3 - e, 'Bloque', tam, min, fin), { fija: i + j + k === 0 }));
      rs.push(rot(id, t1(coef, e), [min[0] + tam[0] / 2, min[1] + tam[1] / 2, min[2] + tam[2]], 'suelto', null, id));
    }
    // Los bloques de atrás llevan el rótulo sobre su cara de arriba: por delante los tapan los otros.
    rs.forEach((r, i) => { const p = ps[i]; if (p.id[3] === '1') { r.en = [p.de[0], p.de[1] + p.tam[1] / 2 + 0.3, p.de[2]]; } });
    const medidas = [x + 2, x + 1, x + n], volumen = medidas[0] * medidas[1] * medidas[2], c2 = n + 3, c1 = 3 * n + 2, c0 = 2 * n;
    return {
      piezas: ps, poli: `x³ + ${c2}x² + ${c1}x + ${c0}`, factores: '(x + 2)(x + 1)(x + n)', medidas, partes: [cubo(x), c2 * x * x, c1 * x, c0], volumen, ancho: [0, x + 2 + g],
      cotas: [cota('ancho', [0, 0.05, 0.5], [x + 2, 0.05, 0.5], `x + 2 = ${x + 2}`, [0, 0.35, 1.1], null, 'armado'),
        cota('alto', [-0.4, 0, 0.1], [-0.4, x + 1, 0.1], `x + 1 = ${x + 1}`, [-1.6, 0.3, 0], null, 'armado'),
        cota('fondo', [x + 2.5, 0.05, -x - n], [x + 2.5, 0.05, 0], `x + n = ${x + n}`, [1.7, 0.35, 0], null, 'armado'),
        cota('x', [0, 0.05, 0.5], [x, 0.05, 0.5], `x = ${x} dm`, [0, 0.35, 1.1], null, 'suelto')],
      rotulos: rs,
      alt: `Una caja de ${medidas.join(' × ')} dm partida en ocho bloques. Juntos ocupan ${volumen} dm³.`,
    };
  }

  function comparar(x, n) {
    const xL = x + 3, ps = [pieza('cubo', 0, 'Cubo', [x, x, x], [0, 0, -x])];
    for (let i = 0; i < n; i++) ps.push(pieza(`losa${i + 1}`, 1, 'Losa', [x, x, 1], [xL, 0, 1.6 + (n - 1 - i) * 1.9], [xL, 0, -1 - i]));
    const partes = [cubo(x), n * x * x];
    return {
      piezas: ps, poli: 'x³', poliQ: `${co(n)}x²`, partes, volumen: partes[0] + partes[1], ancho: [0, xL + x],
      contorno: { min: [xL, 0, -x], tam: [x, x, x] },
      cotas: [cota('x', [0, 0.05, 0.6], [x, 0.05, 0.6], `x = ${x} dm`, [0, 0.35, 1.1]),
        cota('fc', [x + 0.4, 0.05, -x], [x + 0.4, 0.05, 0], `${x} dm`, [0.9, 0.35, 0], null, 'armado'),
        cota('fl', [xL + x + 0.4, 0.05, -n], [xL + x + 0.4, 0.05, 0], `${n} dm`, [1.1, 0.35, 0], null, 'armado')],
      rotulos: [rot('p', `P = x³ = ${partes[0]}`, [x / 2, x + 0.9, -x / 2], 'siempre', 'c-o'), rot('q', `Q = ${co(n)}x² = ${partes[1]}`, [xL + x / 2, x + 0.9, -x / 2], 'siempre', 'c-i')],
      alt: `Un cubo de ${x} dm de lado, ${partes[0]} dm³, y ${n} ${n === 1 ? 'losa' : 'losas'} de ${x} × ${x} × 1 dm, ${partes[1]} dm³, junto al contorno de otro cubo igual.`,
    };
  }

  function escala(x, n) {
    const L = n * x, s = 0.9, g = 1.6, G = 2.6, ps = [], Le = L + (n - 1) * s;      // con las copias separadas s
    const pon = (id, tono, nombre, tam, x0, x1, i, j, k) => ps.push(pieza(id, tono, nombre, tam,
      [x0 + i * (tam[0] + s), j * tam[1], -tam[2] - k * (tam[2] + s)], [x1 + i * tam[0], j * tam[1], -tam[2] * (k + 1)]));
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pon(`c${i}${j}${k}`, 0, 'Cubo', [x, x, x], 0, 0, i, j, k);
    const l0 = Le + G, l1 = L + g, b0 = l0 + Le + G, b1 = l1 + L + g, u0 = b0 + 1 + G, u1 = b1 + 1 + g;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pon(`l${i}${j}`, 1, 'Losa', [x, x, 1], l0, l1, i, j, 0);
    for (let k = 0; k < n; k++) pon(`b${k}`, 2, 'Barra', [1, 1, x], b0, b1, 0, 0, k);
    pon('u', 3, 'Cubito', [1, 1, 1], u0, u1, 0, 0, 0);
    const partes = [cubo(L), L * L, L, 1], volumen = partes.reduce((a, b) => a + b, 0), cx = [cubo(n), n * n, n];
    return {
      piezas: ps, poli: 'x³ + x² + x + 1', lado: L, copias: cx, partes, volumen, ancho: [0, u0 + 1],
      cotas: [cota('lado', [0, 0.05, 0.6], [L, 0.05, 0.6], n === 1 ? `x = ${x} dm` : `${n} · ${x} = ${L} dm`, [0, 0.45, 1.6], 'c-o', 'armado'),
        cota('x', [0, 0.05, 0.6], [x, 0.05, 0.6], `x = ${x} dm`, [0, 0.45, 1.6], 'c-o', 'suelto')],
      rotulos: ['suelto', 'armado'].flatMap(v => {
        const a = v === 'armado', X = a ? [0, l1, b1, u1] : [0, l0, b0, u0], H = a ? L : Le, eq = (c, q) => `${co(cx[c])}${q} = ${partes[c]}`;
        // Con n = 1 la barra dice solo «x»: «x = 5» se leería como la medida, que ya está en la cota.
        return [rot(`${v}c`, eq(0, 'x³'), [X[0] + H / 2, L + 0.9, -H / 2], v, null, a ? null : 'c'), rot(`${v}l`, eq(1, 'x²'), [X[1] + H / 2, L + 0.9, -0.5], v, null, a ? null : 'l'),
          rot(`${v}b`, n === 1 ? 'x' : eq(2, 'x'), [X[2] + 0.5, 2.1, -0.5], v, null, a ? null : 'b'), rot(`${v}u`, '1', [X[3] + 0.5, 2.1, -0.5], v, null, a ? null : 'u')];
      }),
      alt: `Un cubo, una losa, una barra y un cubito con ${L} dm en cada medida que lleva x: se arman con ${cx[0]} ${cx[0] === 1 ? 'cubo' : 'cubos'}, ${cx[1]} ${cx[1] === 1 ? 'losa' : 'losas'} y ${cx[2]} ${cx[2] === 1 ? 'barra' : 'barras'} de lado ${x} dm, y 1 cubito. Ocupan ${volumen} dm³.`,
    };
  }

  // El centro de una pieza en t. Con nivel, sube, viaja y baja, en ese orden: así no atraviesa a las demás.
  function pose(p, t) {
    if (p.fija) return p.de.slice();
    const s = limita((t - p.u0) / (p.u1 - p.u0), 0, 1);
    if (p.nivel === null) { const u = suave(s); return p.de.map((v, i) => v + (p.a[i] - v) * u); }
    const alto = p.nivel + p.tam[1] / 2, sube = suave(limita(s / 0.25, 0, 1)), va = suave(limita((s - 0.25) / 0.5, 0, 1)), baja = suave(limita((s - 0.75) / 0.25, 0, 1));
    const y = s < 0.5 ? p.de[1] + (alto - p.de[1]) * sube : alto + (p.a[1] - alto) * baja;
    return [p.de[0] + (p.a[0] - p.de[0]) * va, y, p.de[2] + (p.a[2] - p.de[2]) * va];
  }

  const VISTA = { pedido: { giro: -30, inclinacion: 24 }, letras: { giro: -32, inclinacion: 20 }, producto: { giro: -34, inclinacion: 26 }, comparar: { giro: -34, inclinacion: 22 }, escala: { giro: -30, inclinacion: 24 } };
  // Cuánto mide 1 dm en la escena: cambia con el caso (y con n en «escala»), nunca con x, para que se vea crecer.
  const ESC = { pedido: () => 0.21, letras: () => 0.22, producto: () => 0.3, comparar: () => 0.27, escala: n => [0.3, 0.17, 0.115][n - 1] };

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'pedido', x = Number(val.x), n = Number(val.n), t = limita(Number(val.t) || 0, 0, 100);
    const r = { pedido, letras, producto, comparar, escala }[caso](x, n);
    const mueve = r.piezas.filter(p => !p.fija), turnos = caso === 'pedido' || caso === 'letras', paso = (T1 - T0) / mueve.length;
    mueve.forEach((p, i) => { p.u0 = turnos ? T0 + i * paso : T0; p.u1 = turnos ? p.u0 + paso : T1; });
    r.caso = caso; r.x = x; r.n = n; r.suelto = t <= T0; r.armado = t >= T1;
    // Los rótulos de las piezas las acompañan hasta que quedan juntas: así se lee qué pieza es qué término todo el camino.
    for (const q of r.rotulos) if (q.sigue) {
      const ps = r.piezas.filter(p => !p.fija && p.id.startsWith(q.sigue)); if (!ps.length) continue;
      const d = [0, 1, 2].map(k => ps.reduce((s, p) => s + pose(p, t)[k] - p.de[k], 0) / ps.length);
      q.en = q.en.map((v, k) => v + d[k]);
    }
    const alto = { pedido: x / 2, letras: 3.6, producto: x / 2 + 1, comparar: x / 2, escala: n * x / 2 }[caso];
    const zc = { pedido: -x / 2, letras: -x / 2, producto: -(x + n) / 2, comparar: 0, escala: -n * x / 3 }[caso];
    r.datos = {
      escena: caso, caso, x, n, t, piezas: r.piezas, cotas: r.cotas, rotulos: r.rotulos, contorno: r.contorno || null, ancho: r.ancho, suelto: r.suelto, armado: r.armado,
      vista: VISTA[caso], centro: [(r.ancho[0] + r.ancho[1]) / 2, alto, zc], escala: ESC[caso](n), distancia: 7.2, alt: r.alt,
    };
    return r;
  }
  // Las medidas (cotas) se ven con las piezas quietas: sueltas o juntas. Los rótulos de las piezas, sin hueco: los de
  // «suelto» hasta que terminan de juntarse y los de «armado» desde ahí.
  const seVe = (q, d) => q.ver === 'siempre' || (q.rotulo ? (q.ver === 'armado') === d.armado : q.ver === 'suelto' ? d.suelto : d.armado);
  return { escena, pose, seVe, CASOS, Y, T0, T1 };
});
