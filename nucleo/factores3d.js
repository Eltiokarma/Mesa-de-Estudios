/*
 * Escenas 3D de Factorización (Mesa 7, 22 dic 2026; docs/3d.md): factorizar es rearmar piezas de madera hasta formar un
 * bloque cuyas medidas son los factores. Convierte los valores de la mesa «Piezas que arman un bloque»
 * (algebra.factorizacion) en lo que dibuja la pieza «alg-factores-3d» y en lo que miden su lectura y sus retos. Las
 * piezas son rígidas: solo se trasladan y giran 90°, así que el volumen es el mismo antes, durante y después.
 * Sin DOM: en el navegador es window.Factores3D y en Node, require('./factores3d.js').
 *
 *   escena({ caso, x, b, t }) → { datos, poli, factores, volumen, partes, medidas, grande, suelto, armado }
 *     caso  'tablas'  x³ + bx² = x²(x + b)                       un cubo y b tablas de 1 dm, apilados
 *           'caja'    x³ + (b + 1)x² + bx = x(x + 1)(x + b)      un cubo, b + 1 tablas y b listones, en una caja
 *           'esquina' x³ − b³ = (x − b)(x² + bx + b²)            el cubo sin su esquina, cortado en tres losas de espesor x − b
 *           'banca'   x³ + b³ = (x + b)(x² − bx + b²)            dos cubos que forman una banca de largo x + b
 *           'muesca'  x³ − b²x = x(x + b)(x − b)                 el poste con una muesca de b por b en toda su altura
 *     x     la arista del cubo grande (dm); b el número (dm), menor que x; t de 0 (sueltas) a 100 (armado)
 *   Coordenadas en dm: x a la derecha, y hacia arriba (el apoyo está en y = 0), z hacia el que mira.
 *   datos.piezas = [{ id, tono, tam, de, a, eje, u0, u1, rotulo }]: tam son las medidas sueltas; de y a, los centros
 *   inicial y final; eje, alrededor de cuál gira 90° (null: solo se traslada). pose(pieza, t) da dónde está en t.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Factores3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['tablas', 'caja', 'esquina', 'banca', 'muesca'];
  const T0 = 12, T1 = 88;                 // hasta 12, todo suelto; desde 88, todo armado
  const limita = (v, a, b) => Math.max(a, Math.min(b, v));
  const suave = u => u * u * (3 - 2 * u);
  const co = n => (n === 1 ? '' : String(n));
  // Una pieza a partir de su esquina de menor coordenada y sus medidas, sueltas y armadas.
  const pieza = (id, tono, min, tam, minF, eje, rotulo) => {
    const tf = eje === 'x' ? [tam[0], tam[2], tam[1]] : eje === 'y' ? [tam[2], tam[1], tam[0]] : eje === 'z' ? [tam[1], tam[0], tam[2]] : tam;
    return { id, tono, tam, tamF: tf, de: min.map((m, i) => m + tam[i] / 2), a: (minF || min).map((m, i) => m + tf[i] / 2), eje: eje || null, fija: !minF, rotulo: rotulo || '' };
  };
  // Una medida del bloque armado: de un punto a otro, con su color (turquesa: el factor que se saca; violeta: el otro).
  const cota = (de, a, color, texto, etq) => ({ de, a, color, texto, etq: etq || [0, 0, 0] });

  function tablas(x, b) {
    const ps = [pieza('cubo', 0, [0, 0, 0], [x, x, x], null, null, 'x³')];
    for (let i = 0; i < b; i++) ps.push(pieza(`tabla${i + 1}`, 1, [x + 1.4 + i * 2.1, 0, 0], [1, x, x], [0, x + i, 0], 'z', 'x²'));
    const y = x + b, m = 0.12;
    return {
      piezas: ps, poli: `x³ + ${co(b)}x²`, factores: `x²(x + ${b})`, partes: [x ** 3, b * x * x], signos: ['+'],
      medidas: [x, x, x + b], producto: [[x * x, 'i'], [x + b, 'f']],
      cotas: [cota([x + 0.7, 0, x], [x + 0.7, y, x], 'c-f', `x + ${b} = ${x + b}`, [2.1, 0, 0])],
      contorno: { color: 'c-i', puntos: [[-m, y + m, -m], [x + m, y + m, -m], [x + m, y + m, x + m], [-m, y + m, x + m]], texto: `x² = ${x * x}`, en: [x / 2, y + 0.2, x / 2] },
      alt: [`Un cubo de ${x} dm y ${b} ${b === 1 ? 'tabla' : 'tablas'} de ${x} × ${x} × 1 dm`, `apilados forman un bloque de base ${x * x} dm² y ${x + b} dm de alto`],
    };
  }
  function caja(x, b) {
    const ps = [pieza('cubo', 0, [0, 0, 0], [x, x, x], null, null, 'x³'), pieza('lado', 1, [x + 1.3, 0, 0], [1, x, x], [x, 0, 0], null, 'x²')];
    for (let i = 0; i < b; i++) ps.push(pieza(`tabla${i + 1}`, 1, [0, x + i, 0], [x, 1, x], [0, 0, x + b - 1 - i], 'x', i ? '' : `${co(b)}x²`));
    for (let i = 0; i < b; i++) ps.push(pieza(`liston${i + 1}`, 2, [x + 3.6, 0, x - 1 - i * 1.8], [1, x, 1], [x, 0, x + i], null, i ? '' : `${co(b)}x`));
    // Las tablas de encima salen de arriba hacia abajo, hacia adelante; así ninguna atraviesa a otra.
    const encima = ps.filter(p => p.id.startsWith('tabla')).reverse(); encima.forEach(p => { p.arco = [0, 1.5, 6]; });
    const orden = [ps[1], ...encima, ...ps.filter(p => p.id.startsWith('liston'))];
    orden.slice(b + 1).forEach(p => { p.arco = [0.6, 0, b + 2.5]; });
    const cb = b === 1 ? '(x + 1)²' : `(x + 1)(x + ${b})`;
    return {
      piezas: ps, orden, poli: `x³ + ${b + 1}x² + ${co(b)}x`, factores: `x${cb}`, partes: [x ** 3, (b + 1) * x * x, b * x], signos: ['+', '+'],
      medidas: [x, x + 1, x + b], producto: [[x, 'i'], [x + 1, 'f'], [x + b, 'f']],
      cotas: [cota([-0.6, 0, x + b], [-0.6, x, x + b], 'c-i', `x = ${x}`, [-1, 0, 0]),
        cota([0, x + 0.5, 0], [x + 1, x + 0.5, 0], 'c-f', `x + 1 = ${x + 1}`, [0, 0.8, 0]),
        cota([x + 1.7, 0, 0], [x + 1.7, 0, x + b], 'c-f', `x + ${b} = ${x + b}`, [1.7, 0.3, 0])],
      alt: [`Un cubo de ${x} dm, ${b + 1} tablas y ${b} ${b === 1 ? 'listón' : 'listones'}`, `forman una caja llena de ${x} × ${x + 1} × ${x + b} dm`],
    };
  }
  const area = (x, b, s) => `x² ${s} ${co(b)}x + ${b * b}`;
  function esquina(x, b) {
    const e = x - b, ps = [
      pieza('base', 0, [0, 0, 0], [x, e, x], null, null, ''),
      pieza('media', 1, [0, e, 0], [e, b, x], [x, 0, 0], 'z', ''),
      pieza('chica', 2, [e, e, 0], [b, b, e], [x + b, 0, 0], 'x', ''),
    ], y = e + 0.12;
    return {
      piezas: ps, poli: `x³ − ${b ** 3}`, factores: `(x − ${b})(${area(x, b, '+')})`, partes: [x ** 3, b ** 3], signos: ['−'],
      medidas: null, producto: [[e, 'i'], [x * x + b * x + b * b, 'f']],
      falta: { min: [e, e, e], tam: [b, b, b], texto: `falta ${b ** 3}` }, titulo: { en: [x * 0.4, x * 0.25, x], texto: `x³ − ${b ** 3}` },
      cotas: [cota([-0.7, 0, x], [-0.7, e, x], 'c-i', `x − ${b} = ${e}`, [-0.3, e / 2 + 0.9, 0])],
      contorno: { color: 'c-f', puntos: [[0, y, 0], [x + 2 * b, y, 0], [x + 2 * b, y, b], [x + b, y, b], [x + b, y, x], [0, y, x]] },
      areas: [{ en: [x / 2, y + 0.4, x / 2], texto: 'x²' }, { en: [x + b / 2, y + 0.4, x * 0.66], texto: `${co(b)}x` }, { en: [x + 1.5 * b, y + 0.4, b / 2], texto: String(b * b) }],
      alt: [`Un cubo de ${x} dm al que le falta una esquina cúbica de ${b} dm, cortado en tres losas`, `echadas forman una capa de ${e} dm de espesor y ${x * x + b * x + b * b} dm² de área`],
    };
  }
  function banca(x, b) {
    const e = x - b, L = x + b, ps = [
      pieza('asiento', 0, [0, 0, 0], [x, e, x], null, null, 'x³'),
      pieza('alargue', 1, [0, e, 0], [e, b, x], [x, 0, 0], 'z', ''),
      pieza('espaldar', 2, [e, e, 0], [b, b, x], [0, e, 0], 'y', ''),
      pieza('cubito', 3, [L + 1.2, 0, 0], [b, b, b], [x, e, 0], null, String(b ** 3)),
    ], q = L + 0.12;
    return {
      piezas: ps, poli: `x³ + ${b ** 3}`, factores: `(x + ${b})(${area(x, b, '−')})`, partes: [x ** 3, b ** 3], signos: ['+'],
      medidas: null, producto: [[L, 'i'], [x * x - b * x + b * b, 'f']],
      cotas: [cota([0, 0.15, x + 0.7], [L, 0.15, x + 0.7], 'c-i', `x + ${b} = ${L}`, [0, 0, 0.9])],
      contorno: { color: 'c-f', puntos: [[q, 0, 0], [q, x, 0], [q, x, b], [q, e, b], [q, e, x], [q, 0, x]], texto: `${area(x, b, '−')} = ${x * x - b * x + b * b}`, en: [q, x + 0.9, b / 2] },
      alt: [`Un cubo de ${x} dm y otro de ${b} dm`, `forman una banca de ${L} dm de largo, cuyo costado mide ${x * x - b * x + b * b} dm²`],
    };
  }
  function muesca(x, b) {
    const e = x - b, L = x + b, ps = [
      pieza('ancha', 0, [0, 0, 0], [x, x, e], null, null, ''),
      pieza('angosta', 1, [0, 0, e], [e, x, b], [x, 0, 0], 'y', ''),
    ];
    ps[1].arco = [3, 0, 3];
    return {
      piezas: ps, poli: `x³ − ${co(b * b)}x`, factores: `x(x + ${b})(x − ${b})`, partes: [x ** 3, b * b * x], signos: ['−'],
      medidas: [x, L, e], producto: [[x, 'i'], [L, 'f'], [e, 'f']],
      falta: { min: [e, 0, e], tam: [b, x, b], texto: `falta ${co(b * b)}x` }, titulo: { en: [e / 2, x * 0.4, x], texto: `x³ − ${co(b * b)}x` },
      cotas: [cota([-0.6, 0, e], [-0.6, x, e], 'c-i', `x = ${x}`, [-0.9, 0, 0]),
        cota([0, 0.1, e + 0.7], [L, 0.1, e + 0.7], 'c-f', `x + ${b} = ${L}`, [0, 0, 1]),
        cota([L + 0.6, x, 0], [L + 0.6, x, e], 'c-f', `x − ${b} = ${e}`, [0.5, 1.5, 0])],
      alt: [`Un cubo de ${x} dm con una muesca de ${b} × ${b} dm en toda su altura, cortado en dos`, `forma un bloque de ${x} × ${L} × ${e} dm`],
    };
  }

  // Dónde está una pieza en t: centro, eje y ángulo (rad). Va en arco (p.arco, dm) para no atravesar a las demás.
  function pose(p, t) {
    if (p.fija) return { en: p.de.slice(), eje: null, ang: 0, u: 1 };
    // Primero se aparta (el arco), después viaja y gira, y al final baja a su sitio.
    const s = limita((t - p.u0) / (p.u1 - p.u0), 0, 1), u = suave(limita((s - 0.2) / 0.6, 0, 1));
    const lejos = suave(limita(s / 0.35, 0, 1)) * suave(limita((1 - s) / 0.35, 0, 1));
    const en = p.de.map((v, i) => v + (p.a[i] - v) * u);
    p.arco.forEach((v, i) => { en[i] += v * lejos; });
    return { en, eje: p.eje, ang: p.eje ? -Math.PI / 2 * u : 0, u };
  }
  const EJES = { x: [1, 2, 0], y: [2, 0, 1], z: [0, 1, 2] };
  function rotar(v, eje, ang) {
    if (!eje) return v.slice();
    const [i, j] = EJES[eje], r = v.slice(), c = Math.cos(ang), s = Math.sin(ang);
    r[i] = v[i] * c - v[j] * s; r[j] = v[i] * s + v[j] * c;
    return r;
  }
  // Las ocho esquinas de una pieza en t (bits de i: x, y, z).
  function esquinas(p, t) {
    const q = pose(p, t);
    return Array.from({ length: 8 }, (_, i) => rotar([0, 1, 2].map(k => ((i >> k) & 1 ? 1 : -1) * p.tam[k] / 2), q.eje, q.ang).map((v, k) => v + q.en[k]));
  }

  const VISTA = { tablas: { giro: -28, inclinacion: 22 }, caja: { giro: -32, inclinacion: 26 }, esquina: { giro: -26, inclinacion: 34 }, banca: { giro: -36, inclinacion: 24 }, muesca: { giro: -28, inclinacion: 30 } };
  const CENTRO = { tablas: [4.6, 4.2, 2], caja: [4, 3.6, 3], esquina: [5.4, 2.6, 2.5], banca: [5.2, 2.9, 2.4], muesca: [4, 3, 2] };
  const DIST = { tablas: 7.3, caja: 6.8, esquina: 6.6, banca: 7.2, muesca: 6.2 };

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'tablas', x = Number(val.x), b = Number(val.b), t = limita(Number(val.t) || 0, 0, 100);
    const r = { tablas, caja, esquina, banca, muesca }[caso](x, b);
    const mueve = r.orden || r.piezas.filter(p => !p.fija), paso = (T1 - T0) / mueve.length;
    mueve.forEach((p, i) => { p.u0 = T0 + i * paso; p.u1 = p.u0 + paso; p.arco = p.arco || [0, p.eje ? x + 0.4 : 1.5, 0]; });
    r.volumen = r.piezas.reduce((s, p) => s + p.tam[0] * p.tam[1] * p.tam[2], 0);
    r.suelto = t <= T0; r.armado = t >= T1; r.caso = caso; r.x = x; r.b = b;
    r.datos = {
      escena: caso, caso, x, b, t, piezas: r.piezas, cotas: r.cotas, contorno: r.contorno || null, areas: r.areas || [], falta: r.falta || null, titulo: r.titulo || null,
      suelto: r.suelto, armado: r.armado, vista: VISTA[caso], centro: CENTRO[caso], distancia: DIST[caso],
      alt: `${r.alt[0]} (${r.poli}); ${r.alt[1]} (${r.factores}). El volumen es ${r.volumen} dm³ antes y después.`,
    };
    return r;
  }
  return { escena, pose, rotar, esquinas, CASOS, T0, T1 };
});
