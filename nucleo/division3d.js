/*
 * Escenas 3D de División de polinomios (Mesa 8, 22 dic 2026; docs/3d.md): D(x) cubos que se reparten y, si no completan
 * otra parte igual, quedan sueltos: D = d · q + r. Da a la pieza «alg-division-3d» lo que dibuja y a la mesa «Reparte y
 * mira qué sobra» (algebra.division-de-polinomios) los números de su lectura y de sus retos.
 * Sin DOM: en el navegador es window.Division3D y en Node, require('./division3d.js').
 *
 *   escena({ caso, x, k, t }) → { datos, D, d, q, r, total, piso, alto, resto, lleno, hechas, partes, porParte, nombre }
 *     caso  'torre'    x³ + 2x² + x + k       entre x²          el divisor es el piso; el cociente, la altura
 *           'vitrina'  x³ + 2x² + 2x + 1 + k  entre x² + x + 1  un piso con escalones, que no es un rectángulo
 *           'torta'    x³ + 2x² + x + 2 + k   entre x + 2       el divisor es el largo; el cociente, la cara de una tajada
 *           'camiones' x⁴ − 1 + k             entre x − 1       el divisor cuenta camiones; el cociente es la carga de uno
 *     x     de 2 a 5 (con esos valores todas las medidas son positivas)
 *     k     cubos de más, de 0 a 4: solo cambian el término independiente de D
 *     t     de 0 (vacío) a 100 (repartido): las partes llegan una por una y después caen los cubos sueltos
 *   D, d, q, r: el texto de cada polinomio. total, piso (d), alto (q) y resto: sus valores en x.
 *   partes iguales de porParte cubos: capas (hay q, de d cubos), tajadas o camiones (hay d, de q cubos).
 *   Coordenadas en cubos: x a la derecha, y hacia arriba (el apoyo está en y = 0), z hacia el que mira.
 *   datos.porciones = [{ id, dice, u0, u1, desde: [dx, dy, dz], bloques: [{ en, tam, tono }] }]; en es la esquina menor.
 *   datos.sueltos = [{ en, giro, u0, u1 }]. lugar(parte, t) → { ver, mover: [dx, dy, dz] }.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Division3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Coeficientes de mayor a menor grado. r0 es el resto con k = 0.
  const TABLA = {
    torre: { d: [1, 0, 0], q: [1, 2], r0: [1, 0], nombre: ['capa', 'capas'], porCapas: true },
    vitrina: { d: [1, 1, 1], q: [1, 1], r0: [0], nombre: ['capa', 'capas'], porCapas: true },
    torta: { d: [1, 2], q: [1, 0, 1], r0: [0], nombre: ['tajada', 'tajadas'] },
    camiones: { d: [1, -1], q: [1, 1, 1, 1], r0: [0], nombre: ['camión', 'camiones'] },
  };
  const CASOS = Object.keys(TABLA);
  const T0 = 5, T1 = 55, T2 = 65;           // las partes llegan entre T0 y T1; los sueltos, entre T1 y T2; desde T2 se ve todo
  const suave = u => u * u * (3 - 2 * u);
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const evaluar = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
  const multiplicar = (A, B) => { const o = Array(A.length + B.length - 1).fill(0); A.forEach((a, i) => B.forEach((b, j) => { o[i + j] += a * b; })); return o; };
  const sumar = (A, B) => { const n = Math.max(A.length, B.length), l = P => Array(n - P.length).fill(0).concat(P), b = l(B); return l(A).map((v, i) => v + b[i]); };
  const SUP = ['', '', '²', '³', '⁴'];
  function poli(cs) {
    const n = cs.length - 1, s = [];
    cs.forEach((c, i) => { if (!c) return; const e = n - i, a = Math.abs(c); s.push((c < 0 ? (s.length ? ' − ' : '−') : s.length ? ' + ' : '') + (a === 1 && e ? '' : a) + (e ? `x${SUP[e]}` : '')); });
    return s.join('') || '0';
  }
  const bloque = (en, tam, tono) => ({ en, tam, tono });
  const igual = (l, p, v) => (/x/.test(p) ? `${l} = ${p} = ${v}` : `${l} = ${v}`);

  // Dónde va cada parte. W, H, F: lo que ocupa el reparto completo (ancho, alto y fondo), sin los sueltos.
  const HUECO = 0.16;                       // entre tajada y tajada
  const largoCamion = x => x + 2.6, filaCamion = x => x + 2.2;
  const ARMA = {
    torre: (x, d, q) => ({
      W: x, H: q, F: x, partes: Array.from({ length: q }, (_, i) => ({ desde: [0, 1.1, 0], bloques: [bloque([0, i, 0], [x, 1, x], i % 2)] })),
      contorno: { color: 'c-i', puntos: [[0, 0, 0], [x, 0, 0], [x, 0, x], [0, 0, x]] },
      cotas: [{ de: [-0.7, 0, x], a: [-0.7, q, x], color: 'c-f' }], enD: [x / 2, -0.2, x * 1.35 + 1.3], enQ: [-1.6 - x * 0.35, q / 2, x],
    }),
    vitrina: (x, d, q) => ({
      W: x + 1, H: q, F: x + 1,
      partes: Array.from({ length: q }, (_, i) => ({ desde: [0, 1.1, 0], bloques: [bloque([0, i, 0], [x, 1, x], i % 2), bloque([x, i, 0], [1, 1, x], 2 + i % 2), bloque([x, i, x], [1, 1, 1], i % 2)] })),
      contorno: { color: 'c-i', puntos: [[0, 0, 0], [x + 1, 0, 0], [x + 1, 0, x + 1], [x, 0, x + 1], [x, 0, x], [0, 0, x]] },
      cotas: [{ de: [-0.7, 0, x], a: [-0.7, q, x], color: 'c-f' }], enD: [x * 0.35, -0.2, x * 1.4 + 1.7], enQ: [-1.6 - x * 0.35, q / 2, x],
    }),
    torta: (x, d) => {
      const p = 1 + HUECO, L = d * p - HUECO, m = (x - 1) / 2;
      return {
        W: L, H: x + 1, F: x, partes: Array.from({ length: d }, (_, i) => ({ desde: [0, 1.1, 0], bloques: [bloque([i * p, 0, 0], [1, x, x], i % 2), bloque([i * p, x, m], [1, 1, 1], 4)] })),
        contorno: { color: 'c-f', puntos: [[0, 0], [0, x], [x, x], [x, m + 1], [x + 1, m + 1], [x + 1, m], [x, m], [x, 0]].map(([y, z]) => [L + 0.04, y, z]) },
        cotas: [{ de: [0, 0.05, x + 0.7], a: [L, 0.05, x + 0.7], color: 'c-i' }], enD: [L * 0.4, -0.2, x * 1.35 + 1.9], enQ: [L + 1.6 + x * 0.3, x * 0.95 + 0.8, 0],
      };
    },
    camiones: (x, d) => {
      const B = 1.1, col = Math.min(d, 2), fil = Math.ceil(d / 2), a = largoCamion(x) + 0.8, f = filaCamion(x);
      const sitio = i => [2.2 + (i % 2) * a, B, (fil - 1 - Math.floor(i / 2)) * f];
      const carga = ([u, v, w]) => [bloque([u, v, w], [x, x, x], 0), bloque([u, v + x, w], [x, 1, x], 1), bloque([u, v + x + 1, w + x - 1], [x, 1, 1], 2), bloque([u, v + x + 1, w], [1, 1, 1], 3)];
      const ult = sitio(col - 1);           // la carga que se marca: la de adelante, a la derecha
      return {
        W: col * a - 0.8, H: B + x + 2, F: fil * f - 2.2, base: B,
        partes: Array.from({ length: d }, (_, i) => ({ desde: [-6, 0, 0], camion: sitio(i), bloques: carga(sitio(i)) })),
        marcados: carga(ult), cotas: [], enD: [2.2 + (col === 2 ? a / 2 : x / 2), -0.2, (fil - 1) * f + x * 1.35 + 1.8], enQ: [ult[0] + x * 0.5, ult[1] + x * 1.2 + 3.6, 0],
      };
    },
  };

  function escena(v) {
    const caso = TABLA[v.caso] ? v.caso : 'torre', c = TABLA[caso], x = limita(Math.round(v.x), 2, 5), k = limita(Math.round(v.k || 0), 0, 4), t = limita(Number(v.t) || 0, 0, 100);
    const rp = sumar(c.r0, [k]), Dp = sumar(multiplicar(c.d, c.q), rp);
    const d = evaluar(c.d, x), q = evaluar(c.q, x), r = evaluar(rp, x), total = evaluar(Dp, x);
    const tD = poli(Dp), td = poli(c.d), tq = poli(c.q), tr = poli(rp);
    const partes = c.porCapas ? q : d, porParte = c.porCapas ? d : q, A = ARMA[caso](x, d, q);
    const paso = (T1 - T0) / partes;
    const porciones = A.partes.map((p, i) => ({ id: `p${i}`, u0: T0 + i * paso, u1: T0 + (i + 1) * paso, desde: p.desde, camion: p.camion || null, bloques: p.bloques,
      dice: `${caso === 'camiones' ? 'Un camión lleva' : `Una ${c.nombre[0]} tiene`} ${porParte} cubos.` }));
    // Los sueltos, en el suelo, a la derecha: filas de dos o tres, un poco girados para que se note que no arman nada.
    const X = A.W + 1.6, cols = caso === 'torre' ? 3 : 2, filas = Math.ceil(r / cols), z0 = A.F - 1.2;
    const sueltos = Array.from({ length: r }, (_, i) => {
      const e = (T2 - T1) / r;
      return { en: [X + (i % cols) * 1.5, 0, z0 - Math.floor(i / cols) * 1.5], giro: [0.3, -0.2, 0.5, -0.45, 0.15][i % 5], u0: T1 + i * e, u1: T1 + (i + 1) * e };
    });
    const lleno = t >= T2, hechas = porciones.filter(p => t >= p.u1 - 1e-9).length;
    const rotulos = [
      { id: 'D', texto: igual('D', tD, total), color: null, en: [A.W * 0.45, A.H + (caso === 'camiones' ? 3.6 + x * 0.5 : caso === 'torta' ? 1.4 : 1.5), A.F / 2], ver: true },
      { id: 'd', texto: igual('d', td, d), color: 'c-i', en: A.enD, ver: true },
      { id: 'q', texto: igual('q', tq, q), color: 'c-f', en: A.enQ, ver: lleno },
      { id: 'r', texto: igual('r', tr, r), color: 'c-o', en: [X + cols / 2 + 0.3, r ? 2.3 : 0.6, z0 - (Math.max(1, filas) - 1) * 0.75], ver: lleno },
    ];
    const nom = c.nombre[partes === 1 ? 0 : 1];
    const alt = `${tD} vale ${total} con x = ${x}: ${partes} ${nom} de ${porParte} cubos y ${r === 0 ? 'ninguno suelto' : r === 1 ? '1 suelto' : `${r} sueltos`}.`;
    return {
      D: tD, d: td, q: tq, r: tr, total, piso: d, alto: q, resto: r, lleno, hechas, partes, porParte, nombre: nom,
      datos: { escena: 'division', caso, x, k, t, lleno, porciones, sueltos, contorno: A.contorno || null, marcados: A.marcados || null, cotas: A.cotas, rotulos,
        // Lo que ocupa todo, con los sueltos: de aquí sale el encuadre.
        caja: { min: [c.porCapas ? -1.9 - x * 0.2 : -1, 0, -0.3], max: [X + cols * 1.5 - 0.4, A.H + (caso === 'camiones' ? 2.4 : 0.5), A.F + 0.8] }, medida: { W: A.W, H: A.H, F: A.F }, alt },
    };
  }
  // Dónde está una parte (o un cubo suelto) en t: antes de su turno no se ve; después llega y se queda.
  function lugar(p, t) {
    const u = suave(limita((t - p.u0) / (p.u1 - p.u0), 0, 1)), de = p.desde || [0, 2.5, 0];
    return { ver: t > p.u0, mover: de.map(v => v * (1 - u) || 0) };
  }
  return { escena, lugar, poli, CASOS, T0, T1, T2, largoCamion };
});
