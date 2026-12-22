/*
 * Escenas 3D de Razones y proporciones (Mesa 8, 22 dic 2026; docs/3d.md): calcula y ubica lo que dibuja la pieza
 * «ari-escala-3d» y lo que miden la lectura y los retos de «Copias en otro tamaño» (aritmetica.razones-y-proporciones). Sin DOM.
 *
 *   escena({ caso, ancho, alto, fondo }) → { datos, copia, base, razones: [{ que, p, q, v }], iguales, vCopia, vBase, veces, enteras }
 *     caso  'iglesia'   maqueta en cm (la que se cambia) y la iglesia real de 12 × 18 × 24 m, dibujada 100 veces más
 *                       pequeña: 1 m real ocupa lo mismo que 1 cm de la maqueta
 *           'librero'   copia en dm de un librero de 8 × 12 × 4 dm; se abre de frente, y ahí el fondo no se ve
 *           'cajas'     caja de fósforos grande, transparente, y la chica de 3 × 4 × 1 cm; adentro van las chicas enteras
 *                       que entran acomodadas en la misma posición
 *           'barra'     barra de ancho × alto × fondo cm y cubo de lado igual al alto, los dos con sus cuadritos de 1 cm
 *     razones: medida de la copia entre la de la base. En 'barra', ancho : alto y alto : fondo.
 * Ninguna medida se exagera: los dos objetos de una escena se dibujan con la misma escala.
 *
 * Una escena es una lista de cuerpos { id, tipo: 'caja' | 'cil' | 'cilz' | 'esf' | 'prisma' | 'piramide', en, tam, mat,
 * opaco, copias: [[dx, dy, dz]] }, líneas { mat, tramos: [[p, q]] }, cotas { eje, color, esq, tam, texto } (una medida del
 * objeto que ocupa la caja de esquina esq y lados tam; la pieza la pone del lado que mira la cámara) y nombres { en, texto, color }.
 * Ejes: x a la derecha, y arriba, z hacia quien mira. Los dos objetos tienen su cara de adelante en z = 0.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Escalas3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const BASE = { iglesia: [12, 18, 24], librero: [8, 12, 4], cajas: [3, 4, 1] };
  const CASOS = ['iglesia', 'librero', 'cajas', 'barra'], QUE = ['ancho', 'alto', 'fondo'];
  const MIN = 1, MAX = 12;
  const vol = m => m[0] * m[1] * m[2];
  // Dos razones de enteros son iguales si sus productos cruzados lo son (sin decimales).
  const igual = (r, s) => r.p * s.q === r.q * s.p;
  const ent = v => Math.max(MIN, Math.min(MAX, Math.round(Number.isFinite(+v) ? +v : MIN)));

  // ---------- Modelos: partes en fracciones de la caja del objeto (x de izquierda a derecha, y desde el piso, z de atrás
  // hacia adelante), así toda la figura se estira con las tres medidas ----------
  const p = (tipo, mat, en, tam) => ({ tipo, mat, en, tam });
  const IGLESIA = [
    p('caja', 'muro', [0.5, 0.26, 0.42], [0.84, 0.52, 0.84]), p('prisma', 'teja', [0.5, 0.62, 0.42], [0.92, 0.2, 0.84]),
    p('caja', 'muroClaro', [0.5, 0.3, 0.92], [0.42, 0.6, 0.12]), p('prisma', 'teja', [0.5, 0.67, 0.92], [0.46, 0.14, 0.13]),
    p('caja', 'puerta', [0.5, 0.13, 0.98], [0.17, 0.26, 0.03]), p('cilz', 'puerta', [0.5, 0.26, 0.98], [0.17, 0.113, 0.03]),
    p('cilz', 'vidrio', [0.5, 0.47, 0.98], [0.2, 0.133, 0.03]),
    ...[0.15, 0.85].flatMap(x => [
      p('caja', 'muroClaro', [x, 0.37, 0.89], [0.3, 0.74, 0.22]), p('piramide', 'teja', [x, 0.87, 0.89], [0.3, 0.26, 0.22]),
      p('caja', 'puerta', [x, 0.6, 0.89], [0.12, 0.14, 0.228]), p('caja', 'puerta', [x, 0.6, 0.89], [0.306, 0.14, 0.09])]),
    ...[0.14, 0.36, 0.58].map(z => p('caja', 'vidrio', [0.5, 0.3, z], [0.85, 0.22, 0.08])),
  ];
  const LIBROS = [
    ['azul', 0.13, 0.07, 0.24], ['crema', 0.21, 0.07, 0.2], ['ladrillo', 0.3, 0.09, 0.25], ['gris', 0.4, 0.07, 0.22],
    ['crema', 0.13, 0.08, 0.22], ['gris', 0.77, 0.09, 0.24], ['azul', 0.86, 0.07, 0.21],
    ['ladrillo', 0.62, 0.08, 0.2], ['azul', 0.71, 0.08, 0.24], ['crema', 0.8, 0.07, 0.22], ['gris', 0.88, 0.06, 0.25],
  ];
  const LIBRERO = [
    p('caja', 'madera', [0.03, 0.5, 0.5], [0.06, 1, 1]), p('caja', 'madera', [0.97, 0.5, 0.5], [0.06, 1, 1]),
    p('caja', 'maderaOsc', [0.5, 0.5, 0.03], [0.88, 0.99, 0.06]),
    ...[0.02, 0.34, 0.66, 0.98].map(y => p('caja', 'madera', [0.5, y, 0.51], [0.88, 0.04, 0.98])),
    ...LIBROS.map(([mat, x, w, h], i) => p('caja', mat, [x, [0.68, 0.36, 0.04][i < 4 ? 0 : i < 7 ? 1 : 2] + h / 2, 0.5], [w, h, 0.84])),
  ];
  const CAJITA = [
    p('caja', 'carton', [0.5, 0.5, 0.5], [0.97, 0.97, 0.96]), p('caja', 'lija', [0.5, 0.5, 0.5], [0.99, 0.8, 0.6]),
    p('caja', 'etiqueta', [0.5, 0.5, 0.5], [0.7, 0.66, 0.98]), p('caja', 'palito', [0.5, 0.42, 0.5], [0.07, 0.36, 0.99]),
    p('cilz', 'cabeza', [0.5, 0.63, 0.5], [0.17, 0.17, 1]),
  ];
  // Pone un modelo en su caja: esquina izquierda, de abajo y de atrás, y las tres medidas.
  const poner = (id, modelo, esq, m, copias) => modelo.map((q, i) => ({ id: `${id}-${i}`, tipo: q.tipo, mat: q.mat,
    en: q.en.map((v, j) => esq[j] + v * m[j]), tam: q.tam.map((v, j) => v * m[j]), ...(copias ? { copias } : {}) }));
  // Aristas de una caja y su cuadrícula de 1 cm (solo en las caras).
  function aristas(e, m) {
    const v = (a, b, c) => [e[0] + a * m[0], e[1] + b * m[1], e[2] + c * m[2]], out = [];
    for (const a of [0, 1]) for (const b of [0, 1]) out.push([v(0, a, b), v(1, a, b)], [v(a, 0, b), v(a, 1, b)], [v(a, b, 0), v(a, b, 1)]);
    return out;
  }
  function cuadricula(e, m) {
    const out = [], g = 0.02, [x0, y0, z0] = e.map(v => v - g), [x1, y1, z1] = e.map((v, i) => v + m[i] + g);
    const vuelta = ps => ps.forEach((q, i) => out.push([q, ps[(i + 1) % 4]]));
    for (let i = 0; i <= m[0]; i++) vuelta([[e[0] + i, y0, z0], [e[0] + i, y1, z0], [e[0] + i, y1, z1], [e[0] + i, y0, z1]]);
    for (let i = 0; i <= m[1]; i++) vuelta([[x0, e[1] + i, z0], [x1, e[1] + i, z0], [x1, e[1] + i, z1], [x0, e[1] + i, z1]]);
    for (let i = 0; i <= m[2]; i++) vuelta([[x0, y0, e[2] + i], [x1, y0, e[2] + i], [x1, y1, e[2] + i], [x0, y1, e[2] + i]]);
    return out;
  }
  const caja = (id, mat, en, tam, extra) => ({ id, tipo: 'caja', mat, en, tam, ...extra });
  const arbol = (id, x, z, h) => [{ id: `${id}-tronco`, tipo: 'cil', mat: 'tronco', en: [x, h * 0.2, z], tam: [h * 0.09, h * 0.4, h * 0.09] },
    { id: `${id}-copa`, tipo: 'esf', mat: 'hoja', en: [x, h * 0.68, z], tam: [h * 0.55, h * 0.64, h * 0.55] }];

  function escena(op) {
    const o = op || {}, caso = CASOS.includes(o.caso) ? o.caso : CASOS[0];
    const m = [ent(o.ancho), ent(o.alto), ent(o.fondo)], b = BASE[caso] || [m[1], m[1], m[1]];
    const razones = caso === 'barra' ? [{ que: 'ancho : alto', p: m[0], q: m[1] }, { que: 'alto : fondo', p: m[1], q: m[2] }]
      : QUE.map((que, i) => ({ que, p: m[i], q: b[i] }));
    razones.forEach(r => { r.v = r.p / r.q; });
    const iguales = razones.every(r => igual(r, razones[0]));
    const vCopia = vol(m), vBase = vol(b), veces = vCopia / vBase;
    const cuantas = m.map((v, i) => Math.floor(v / b[i])), enteras = vol(cuantas);

    const HUECO = caso === 'iglesia' ? 8 : 5, ea = [-HUECO / 2 - m[0], 0, -m[2]], eb = [HUECO / 2, 0, -b[2]], U = { iglesia: ['cm', 'm'], librero: ['dm', 'dm'] }[caso] || ['cm', 'cm'];
    const cotas = [[ea, m, 'c-o', U[0]], [eb, b, 'c-i', U[1]]].flatMap(([esq, tam, color, u]) => tam.map((v, eje) => ({ eje, color, esq, tam, texto: `${v} ${u}` })));
    const nombre = (texto, e, t, color) => ({ en: [e[0] + t[0] / 2, t[1] + 1.2, -t[2] * 0.3], texto, color });
    let cuerpos = [], lineas = [], vista, centro, escala, nombres, alt;
    if (caso === 'iglesia') {
      cuerpos = [caja('tablero', 'madera', [-HUECO / 2 - 6, -0.25, -5.6], [14.6, 0.5, 16]), caja('plaza', 'plaza', [HUECO / 2 + 7.3, -0.25, -11.4], [19, 0.5, 29]),
        ...poner('maqueta', IGLESIA, ea, m), ...poner('real', IGLESIA, eb, b),
        ...arbol('arbol1', 18.6, -6, 7), ...arbol('arbol2', 18.6, -17, 8),
        { id: 'persona', tipo: 'cil', mat: 'ropa', en: [5.3, 0.7, 2.6], tam: [0.55, 1.4, 0.55] }, { id: 'cabeza', tipo: 'esf', mat: 'piel', en: [5.3, 1.6, 2.6], tam: [0.5, 0.5, 0.5] }];
      vista = { giro: 23, inclinacion: 27 }; centro = [1.5, 6.4, -8]; escala = 0.165;
      nombres = ['Maqueta', 'Real'];
      alt = `Maqueta de ${m.join(' × ')} cm junto a la iglesia real de ${b.join(' × ')} m, dibujada 100 veces más pequeña.`;
    } else if (caso === 'librero') {
      cuerpos = [caja('piso', 'piso', [-1.6, -0.2, -5], [31, 0.4, 19]),
        ...poner('copia', LIBRERO, ea, m), ...poner('original', LIBRERO, eb, b)];
      vista = { giro: 0, inclinacion: 5 }; centro = [-1, 5.6, 0]; escala = 0.235;
      nombres = ['Copia', 'Original'];
      alt = `Librero de ${m.join(' × ')} dm copiado de uno de ${b.join(' × ')} dm. De frente se ven el ancho y el alto; al girar, el fondo.`;
    } else if (caso === 'cajas') {
      const copias = [];
      for (let k = 0; k < cuantas[2]; k++) for (let j = 0; j < cuantas[1]; j++) for (let i = 0; i < cuantas[0]; i++) copias.push([i * 3, j * 4, -k]);
      cuerpos = [caja('mesada', 'madera', [-3.2, -0.25, -4], [24, 0.5, 21]), ...poner('chica', CAJITA, eb, b),
        ...(copias.length ? poner('dentro', CAJITA, [ea[0], 0, -1], b, copias) : []),
        caja('grande', 'carton', ea.map((v, i) => v + m[i] / 2), m, { opaco: 0.24 }),
        ...[3.2, 4.6, 6].flatMap((x, i) => [caja(`palito${i}`, 'palito', [x, 0.12, 4 + (i % 2) * 0.5], [0.22, 0.22, 3]), { id: `punta${i}`, tipo: 'esf', mat: 'cabeza', en: [x, 0.15, 2.4 + (i % 2) * 0.5], tam: [0.42, 0.42, 0.6] }])];
      lineas = [{ mat: 'lija', tramos: aristas(ea, m) }];
      vista = { giro: 30, inclinacion: 18 }; centro = [-3, 4.8, -3]; escala = 0.26;
      nombres = [`Grande: ${vCopia} cm³`, `Chica: ${vBase} cm³`];
      alt = `Caja de fósforos de ${m.join(' × ')} cm con ${enteras} cajas chicas de ${b.join(' × ')} cm adentro.`;
    } else {
      cuerpos = [caja('mesada', 'madera', [0, -0.25, -4], [32, 0.5, 23]), caja('barra', 'arcilla', ea.map((v, i) => v + m[i] / 2), m), caja('cubo', 'arcilla', eb.map((v, i) => v + b[i] / 2), b)];
      lineas = [{ mat: 'linea', tramos: [...cuadricula(ea, m), ...cuadricula(eb, b)] }];
      vista = { giro: 28, inclinacion: 24 }; centro = [0, 4.4, -3]; escala = Math.max(...m) > 8 ? 0.19 : 0.27;   // con medidas chicas, la vista se acerca
      nombres = [`Barra: ${vCopia} cm³`, `Cubo: ${vBase} cm³`];
      alt = `Barra de ${m.join(' × ')} cm, de ${vCopia} cm³, y cubo de ${b[0]} cm de lado, de ${vBase} cm³.`;
    }
    return { caso, copia: m, base: b, razones, iguales, vCopia, vBase, veces, enteras,
      datos: { caso, vista, centro, escala, distancia: 9, alt, cuerpos, lineas, cotas,
        nombres: [nombre(nombres[0], ea, m, 'c-o'), nombre(nombres[1], eb, b, 'c-i')] } };
  }
  return { CASOS, BASE, MIN, MAX, igual, escena };
});
