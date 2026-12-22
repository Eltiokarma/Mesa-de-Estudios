/*
 * Motor de la mesa 3D de «Elementos recreativos» (Mesa 7, 22 dic 2026). Sin DOM. Ubica dados comunes (caras opuestas
 * suman 7) y cerillas en el espacio, y cuenta lo que se ve y lo que está tapado mirando cara por cara.
 *   escena({ caso, n, t }) → { caso, …cuentas, datos }   caso: 'torre' | 'rincon' | 'rueda' | 'cerillas'
 *   n: cara de arriba al inicio (1 a 6). t: avance, de 0 a 12 (en la rueda, un vuelco por unidad).
 * La postura de un dado es una matriz 3 × 3 (filas): lleva la dirección de una cara del dado a la del espacio.
 * Ejes: x derecha, y arriba, z hacia el alumno. Lado del dado = 1; largo de la cerilla = 2.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Recreativos3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['torre', 'rincon', 'rueda', 'cerillas'];
  // El dado de la unidad: 1 arriba, 2 al frente y 4 a la derecha.
  const NORMAL = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 4: [1, 0, 0], 3: [-1, 0, 0] };
  const DIR = { arriba: [0, 1, 0], abajo: [0, -1, 0], frente: [0, 0, 1], atras: [0, 0, -1], derecha: [1, 0, 0], izquierda: [-1, 0, 0] };
  const ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const por = (A, B) => A.map(f => [0, 1, 2].map(j => f[0] * B[0][j] + f[1] * B[1][j] + f[2] * B[2][j]));
  const ap = (M, v) => M.map(f => f[0] * v[0] + f[1] * v[1] + f[2] * v[2]);
  const mas = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
  // Giro de g grados alrededor de un eje unitario (Rodrigues).
  function giro(e, g) {
    const a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), u = 1 - c, [x, y, z] = e;
    return [[c + x * x * u, x * y * u - z * s, x * z * u + y * s], [y * x * u + z * s, c + y * y * u, y * z * u - x * s], [z * x * u - y * s, z * y * u + x * s, c + z * z * u]];
  }
  const recto = M => M.map(f => f.map(Math.round));
  const cara = (M, dir) => Number(Object.keys(NORMAL).find(k => ap(M, NORMAL[k]).every((x, i) => Math.abs(x - DIR[dir][i]) < 1e-6)));
  const caras = M => Object.fromEntries(Object.keys(DIR).map(d => [d, cara(M, d)]));
  // Postura con n arriba, girada q cuartos de vuelta sobre la mesa.
  function postura(n, q = 0) {
    const pone = { 1: ID, 6: giro([1, 0, 0], 180), 2: giro([1, 0, 0], -90), 5: giro([1, 0, 0], 90), 4: giro([0, 0, 1], 90), 3: giro([0, 0, 1], -90) }[n];
    return recto(por(giro([0, 1, 0], 90 * q), pone));
  }
  const suave = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
  // Se abre de t = 1 a t = 4, queda abierto y se cierra de t = 10 a t = 12.
  const abertura = t => suave((t - 1) / 3) * (1 - suave((t - 10) / 2));

  // ---------- Torre de cuatro dados ----------
  function torre(n, t) {
    const ab = abertura(t), hueco = 0.55 * ab, ns = [n, (n + 1) % 6 + 1, (n + 3) % 6 + 1, n % 6 + 1], dados = [];
    let T = 0;
    ns.forEach((v, i) => {                     // i = 0 es el de arriba
      const rot = postura(v, i), c = caras(rot), tapadas = i ? [c.arriba, c.abajo] : [c.abajo];
      T += tapadas.reduce((s, x) => s + x, 0);
      dados.push({ en: [0, (3 - i) * (1 + hueco) + 0.5 + hueco, 0], rot, dato: i ? [] : [n], tapadas });
    });
    return { dados, T, V: 21 * dados.length - T, ab };
  }
  // ---------- Dado en un rincón: toca la mesa, la pared del fondo y la de la izquierda ----------
  function rincon(n, t) {
    const ab = abertura(t), rot = postura(n, 0), c = caras(rot), tapadas = [c.abajo, c.atras, c.izquierda];
    const T = tapadas.reduce((s, x) => s + x, 0);
    return { dados: [{ en: [0.5 + 1.1 * ab, 0.5 + 0.9 * ab, 0.5 + 1.1 * ab], rot, dato: [n], tapadas }], T, V: 21 - T, ab };
  }
  // ---------- Dado que da vueltas por cuatro casillas: derecha, fondo, izquierda, frente ----------
  const PASOS = [[1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 0, 1]];
  const ejeDe = d => [d[2], 0, -d[0]];         // arriba × avance: el dado cae hacia donde avanza
  function rueda(n, t) {
    let rot = postura(n), en = [-0.5, 0.5, 0.5];
    const hechos = Math.min(12, Math.floor(t + 1e-9)), g = 90 * suave((t - hechos) / 0.75);
    for (let i = 0; i < hechos; i++) { const d = PASOS[i % 4]; rot = recto(por(giro(ejeDe(d), 90), rot)); en = mas(en, d); }
    const c = caras(rot);
    if (g > 1e-9) {
      const d = PASOS[hechos % 4], piv = mas(mas(en, d, 0.5), [0, -0.5, 0]), R = giro(ejeDe(d), g);
      en = mas(piv, ap(R, mas(en, piv, -1))); rot = por(R, rot);
    }
    return { dados: [{ en, rot, dato: [n], tapadas: [] }], hechos, arriba: c.arriba, frente: c.frente, derecha: c.derecha, igual: hechos > 0 && c.arriba === caras(postura(n)).arriba && c.frente === caras(postura(n)).frente };
  }
  // ---------- Cuatro triángulos: 9 cerillas en el plano; al doblar, tres pares se juntan y bastan 6 ----------
  const L = 2, R3 = Math.sqrt(3), CIERRE = 180 - Math.acos(1 / 3) * 180 / Math.PI;
  const BASE = [[-L / 2, 0, L * R3 / 6], [L / 2, 0, L * R3 / 6], [0, 0, -L * R3 / 3]];
  function cerillas(t) {
    const ab = abertura(t), g = CIERRE * ab, puntas = [];
    const triangulos = [BASE], palos = [];
    for (let i = 0; i < 3; i++) {
      const A = BASE[i], B = BASE[(i + 1) % 3], M = mas(A, B).map(x => x / 2), fuera = M.map(x => x * 4);
      const u = mas(B, A, -1).map(x => x / L);
      const P = mas(M, ap(giro(u, -g), mas(fuera, M, -1)));
      puntas.push(P); triangulos.push([A, B, P]); palos.push([A, B], [A, P], [B, P]);
    }
    // Se cuentan las cerillas distintas: las que coinciden punta con punta valen una.
    const cerca = (p, q) => Math.hypot(...mas(p, q, -1)) < 1e-6, distintas = [];
    for (const [a, b] of palos) if (!distintas.some(([c, d]) => (cerca(a, c) && cerca(b, d)) || (cerca(a, d) && cerca(b, c)))) distintas.push([a, b]);
    return { palos, triangulos, puntas, c: distintas.length, ab, cerrado: distintas.length === 6 };
  }

  const VISTA = { torre: { giro: -28, inclinacion: 12 }, rincon: { giro: -38, inclinacion: 24 }, rueda: { giro: -24, inclinacion: 38 }, cerillas: { giro: -18, inclinacion: 34 } };
  function escena({ caso, n, t }) {
    const base = { caso, vista: VISTA[caso], dados: [], palos: [], triangulos: [], rotulos: [] }, r = { torre, rincon, rueda }[caso] ? { torre, rincon, rueda }[caso](n, t) : cerillas(t);
    const d = Object.assign(base, { dados: r.dados || [], palos: r.palos || [], triangulos: r.triangulos || [] });
    if (caso === 'torre') {
      d.centro = [0.3, 2.9, 0]; d.distancia = 13;
      d.rotulos.push({ en: mas(r.dados[0].en, [0, 0.8, 0]), texto: `a = ${n}`, color: 'c-o' });
      // Las tapadas de cada dado van a su derecha; `lado` pide a la pieza viva mantenerlas a la derecha de la pantalla al girar.
      r.dados.forEach(q => d.rotulos.push({ en: mas(q.en, [1.35, 0, 0]), lado: { de: q.en, r: 1.35 }, texto: q.tapadas.join(' y '), color: 'c-f', oculto: r.ab < 0.6 }));
      d.alt = `Torre de cuatro dados con el ${n} arriba: las caras tapadas suman ${r.T} puntos.`;
    } else if (caso === 'rincon') {
      d.centro = [1.3, 1.3, 1.2]; d.distancia = 9.5;
      const p = r.dados[0].en, q = r.dados[0].tapadas;
      d.rotulos.push({ en: mas(p, [0, 0.8, 0]), texto: `a = ${n}`, color: 'c-o' });
      [[0, -p[1] / 2 - 0.35, 0.3], [0.25, 0, -p[2] / 2 - 0.3], [-p[0] / 2 - 0.3, 0, 0.25]].forEach((v, i) => d.rotulos.push({ en: mas(p, v), texto: String(q[i]), color: 'c-f', oculto: r.ab < 0.6 }));
      d.alt = `Un dado en un rincón con el ${n} arriba: toca la mesa con el ${q[0]}, y las paredes con el ${q[1]} y el ${q[2]}. A la vista quedan ${r.V} puntos.`;
    } else if (caso === 'rueda') {
      d.centro = [0, 0.4, 0]; d.distancia = 8.2;
      d.rotulos.push({ en: mas(r.dados[0].en, [0, 1.05, 0]), texto: `arriba: ${r.arriba}`, color: 'c-f', oculto: t - r.hechos > 1e-9 && r.hechos < 12 && t - r.hechos < 0.75 });
      d.alt = `Un dado que empezó con el ${n} arriba rueda por cuatro casillas: tras ${r.hechos} vuelcos, arriba está el ${r.arriba}.`;
    } else {
      d.centro = [0, 0.5, 0]; d.distancia = 8.4;
      d.rotulos.push({ en: r.cerrado ? [0, 2.05, 0] : [0, 0.1, 2.15], texto: `c = ${r.c}`, color: 'c-i' });
      d.alt = r.cerrado ? 'Seis cerillas forman un tetraedro: cuatro triángulos iguales.' : 'Nueve cerillas forman cuatro triángulos iguales que se levantan de la mesa.';
    }
    return Object.assign({}, r, { caso, n, datos: d });
  }
  return { CASOS, NORMAL, postura, caras, abertura, escena };
});
