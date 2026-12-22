/*
 * Gráficos con volumen (Mesa 8, 22 dic 2026; docs/3d.md): calcula y ubica lo que dibuja la pieza «rm-grafico-3d» y lo que
 * miden la lectura y los retos de la mesa «Gráficos con volumen» (razonamiento-matematico.tablas-graficos-y-suficiencia).
 * Sin DOM.
 *
 *   escena({ caso, u, p }) → { datos, … }
 *     caso  'pilas'  papel reciclado por salón, un paquete por kilo: A = 3, B = 4, C = 5, D = 6 y la pila del alumno = u.
 *                    Las pilas se alejan en fila: la más cercana se ve más grande
 *           'torta'  24 alumnos eligen sabor: fresa = 6, el del alumno = u; coco y lúcuma se reparten el resto. Cada alumno
 *                    vale 360° ÷ 24 = 15°. La tajada de fresa queda frente a la del alumno
 *           'cajas'  un dibujo agrandado en alto, ancho y fondo: la caja de antes mide 4 cm por lado (4 mil) y la de
 *                    ahora, u cm (u mil). El dato crece u/4 veces; la caja, (u/4)³
 *           'tabla'  tabla de doble entrada levantada en columnas: panes 4 y 5, jugos u y 4, fruta 3 y 3 (mañana y tarde)
 *     u     el dato del alumno (1 a 8)
 *     p     su lugar: 'cerca', 'medio' o 'lejos'. Mueve la figura; no cambia ningún dato.
 * Todas las alturas nacen en 0 y son proporcionales al dato: nada se recorta. Lo que engaña es la perspectiva.
 *
 * cuerpos: { id, tipo: 'caja' | 'cil' | 'esf' | 'pila' | 'sector', en, tam, ry, mat | color, n, r, a0, a1 }. En 'caja', 'cil'
 * y 'esf', `en` es el centro; en 'pila' (n pisos de alto tam[1]) y 'sector' (de a0 a a1 radianes, con 0 hacia el alumno),
 * el centro de la base. rotulos: { en, texto, color, sitios, elige: 'cerca' | 'izquierda' | 'derecha' } (con `sitios`, varios lugares
 * posibles: la pieza usa el más cercano al ojo o el que queda más a la izquierda o a la derecha; con `de`, la caja a la que
 * pertenece una medida (se quita si esa caja queda tapada); con `tapable`, se quita si una columna lo tapa; con `borde: { r, a }`, alrededor de un disco: baja al pasar por
 * delante y sube al pasar por detrás).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Graficos3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['pilas', 'torta', 'cajas', 'tabla'], LUGARES = ['cerca', 'medio', 'lejos'];
  const SALONES = [['A', 3], ['B', 4], ['C', 5], ['D', 6]], ALUMNOS = 24, FRESA = 6, ANTES = 4;
  const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('.', ',');
  const DISTANCIA = { pilas: 7.9, torta: 6.6, cajas: 8, tabla: 8.2 };

  function pilas(u, p) {
    const orden = SALONES.map(([n, v]) => ({ n, v }));
    orden.splice({ cerca: 0, medio: 2, lejos: 4 }[p], 0, { n: 'Tu pila', v: u, mia: true });
    const c = [{ id: 'patio', tipo: 'caja', en: [0, -0.15, 0], tam: [5.4, 0.3, 14.2], mat: 'patio' }], r = [];
    [-2, 2].forEach((x, i) => c.push({ id: `linea${i}`, tipo: 'caja', en: [x, 0.02, 0], tam: [0.12, 0.04, 14.2], mat: 'linea' }));
    orden.forEach((q, i) => {
      const z = 6 - 3 * i;
      c.push({ id: `tarima${q.n}`, tipo: 'caja', en: [0, 0.14, z], tam: [2, 0.24, 1.7], mat: 'madera' },
        Object.assign({ id: `pila${q.n}`, tipo: 'pila', en: [0, 0.26, z], tam: [1.7, 0.6, 1.35], n: q.v }, q.mia ? { color: 'c-o' } : { mat: 'papel' }));
      r.push(Object.assign({ en: [0, 0.26 + 0.6 * q.v + 0.5, z], texto: `${q.n}: ${q.v} kg` }, q.mia ? { color: 'c-o' } : {}));
      q.z = z;
    });
    return { c, r, orden, vista: { giro: 33, inclinacion: 15 }, centro: [0, 1.7, 0], escala: 0.4,
      alt: `Pilas de papel en fila, de la más cercana a la más lejana: ${orden.map(q => `${q.n}, ${q.v} kg`).join('; ')}.` };
  }
  function torta(u, p) {
    const resto = ALUMNOS - FRESA - u, coco = Math.ceil(resto / 2), lucuma = resto - coco, g = 2 * Math.PI / ALUMNOS;
    const partes = [{ n: 'Tu sabor', v: u, mia: true }, { n: 'Coco', v: coco, mat: 'coco' }, { n: 'Fresa', v: FRESA, mat: 'fresa' }, { n: 'Lúcuma', v: lucuma, mat: 'lucuma' }];
    const c = [{ id: 'mesa', tipo: 'cil', en: [0, -0.6, 0], tam: [10.6, 0.3, 10.6], mat: 'madera' }, { id: 'pie', tipo: 'cil', en: [0, -0.3, 0], tam: [3, 0.3, 3], mat: 'plato' }, { id: 'plato', tipo: 'cil', en: [0, -0.08, 0], tam: [9.4, 0.16, 9.4], mat: 'plato' }], r = [];
    let a = { cerca: 0, medio: Math.PI / 2, lejos: Math.PI }[p] - u * g / 2;
    partes.forEach(q => {
      q.a0 = a; q.a1 = a += q.v * g; q.grados = q.v * 360 / ALUMNOS;
      const m = (q.a0 + q.a1) / 2, pinta = q.mia ? { color: 'c-o' } : { mat: q.mat };
      c.push({ id: `masa${q.n}`, tipo: 'sector', en: [0, 0, 0], r: 4, tam: [8, 0.7, 8], a0: q.a0, a1: q.a1, mat: 'masa' }, { id: `crema${q.n}`, tipo: 'sector', en: [0, 0.7, 0], r: 4, tam: [8, 0.25, 8], a0: q.a0, a1: q.a1, mat: 'crema' },
        { id: `masita${q.n}`, tipo: 'sector', en: [0, 0.95, 0], r: 4, tam: [8, 0.6, 8], a0: q.a0, a1: q.a1, mat: 'masa' }, Object.assign({ id: `techo${q.n}`, tipo: 'sector', en: [0, 1.55, 0], r: 4, tam: [8, 0.35, 8], a0: q.a0, a1: q.a1 }, pinta));
      // Un copete de crema por alumno, al borde de la tajada: así se cuentan.
      for (let i = 0; i < q.v; i++) { const b = q.a0 + (i + 0.5) * g; c.push({ id: `copete${q.n}${i}`, tipo: 'esf', en: [3.5 * Math.sin(b), 2, 3.5 * Math.cos(b)], tam: [0.62, 0.5, 0.62], mat: 'crema' }); }
      r.push(Object.assign({ en: [5.3 * Math.sin(m), 1.3 - 0.6 * Math.cos(m), 5.3 * Math.cos(m)], borde: { r: 5.3, a: m }, texto: `${q.n}: ${q.v}` }, q.mia ? { color: 'c-o' } : {}));
      if (q.mia) r.push({ en: [2 * Math.sin(m), 2, 2 * Math.cos(m)], texto: `${f(q.grados)}°`, color: 'c-h' });
    });
    return { c, r, partes, grados: u * 360 / ALUMNOS, vista: { giro: 0, inclinacion: 24 }, centro: [0, 0.5, 0], escala: 0.41,
      alt: `Torta de 24 alumnos vista de costado: ${partes.map(q => `${q.n}, ${q.v}`).join('; ')}. Tu tajada mide ${f(u * 360 / ALUMNOS)}°.` };
  }
  function cajas(u, p) {
    // Cerca, la caja nueva viene hacia el ojo de la vista inicial (giro −27°) sin cruzarse delante de la de antes.
    const k = 0.72, veces = u / ANTES, [x1, z1] = { cerca: [3.8, 1.8], medio: [2.9, 0], lejos: [2.9, -3.6] }[p], c = [{ id: 'piso', tipo: 'caja', en: [0, -0.15, -0.3], tam: [13.6, 0.3, 13], mat: 'patio' }], r = [];
    const mcd = (a, b) => (b ? mcd(b, a % b) : a), frac = (a, b) => [a / mcd(a, b), b / mcd(a, b)];
    [['antes', ANTES, -3.6, 0], ['ahora', u, x1, z1]].forEach(([id, n, x, z]) => {
      const L = n * k, mia = id === 'ahora', tira = 0.16 * L, e = 0.05;
      c.push(Object.assign({ id, tipo: 'caja', en: [x, L / 2, z], tam: [L, L, L] }, mia ? { color: 'c-o' } : { mat: 'carton' }),
        { id: `cinta${id}`, tipo: 'caja', en: [x, L / 2, z], tam: [tira, L + e, L + e], mat: 'cinta' });
      // Cada 4 cm, una línea por las seis caras: marca cuántas cajas de antes caben a lo alto, a lo ancho y al fondo.
      if (mia && u > ANTES) { const d = ANTES * k - L / 2, t = L + 0.09; c.push({ id: 'corteAlto', tipo: 'caja', en: [x, ANTES * k, z], tam: [t, 0.08, t], mat: 'corte' }, { id: 'corteAncho', tipo: 'caja', en: [x + d, L / 2, z], tam: [0.08, t, t], mat: 'corte' }, { id: 'corteFondo', tipo: 'caja', en: [x, L / 2, z + d], tam: [t, t, 0.08], mat: 'corte' }); }
      const q = Object.assign({ de: id }, mia ? { color: 'c-o' } : {}), m = L / 2;
      r.push(Object.assign({ en: [x, L + 0.8, z], texto: `${mia ? 'Ahora' : 'Antes'}: S/\u00a0${n}\u00a0mil` }, mia ? { color: 'c-o' } : {}));
      // Cada medida se escribe junto a una de sus aristas; la pieza elige cuál al girar, para no dejarla detrás de la caja.
      // El alto va del lado de afuera (la caja de antes a la izquierda, la nueva a la derecha): así no cae junto a la otra.
      // Una caja de 1 o 2 cm es más chica que sus tres rótulos: lleva uno solo.
      if (n <= 2) { r.push(Object.assign({ en: [x, 0, z + m + 0.9], sitios: [-1, 1].map(b => [x, 0, z + b * (m + 0.9)]), elige: 'cerca', texto: `${n} cm por lado` }, q)); return; }
      const lados = [-1, 1], alto = lados.flatMap(a => lados.map(b => [x + a * (m + 0.4), m, z + b * (m + 0.4)]));
      [[alto, mia ? 'derecha' : 'izquierda'], [lados.map(b => [x, 0, z + b * (m + 0.9)]), 'cerca'], [lados.map(a => [x + a * (m + 0.9), 0, z]), 'cerca']].forEach(([sitios, elige]) => r.push(Object.assign({ en: sitios[1], sitios, elige, texto: `${n} cm` }, q)));
    });
    return { c, r, veces, vecesCaja: veces ** 3, fraccion: frac(u, ANTES), fraccionCaja: frac(u ** 3, ANTES ** 3), vista: { giro: -27, inclinacion: 17 }, centro: [0, 2, 0], escala: 0.36,
      alt: `Dos cajas de cartón: la de antes mide 4 cm por lado y la de ahora, ${u} cm. El dato es ${f(veces)} veces el de antes; el volumen de la caja, ${f(veces ** 3)} veces.` };
  }
  function tabla(u, p) {
    const fijas = [{ n: 'Panes', v: [4, 5], mat: 'pan' }, { n: 'Fruta', v: [3, 3], mat: 'fruta' }];
    const filas = fijas.slice(); filas.splice({ cerca: 0, medio: 1, lejos: 2 }[p], 0, { n: 'Jugos', v: [u, 4], mat: 'jugo', mia: true });
    const X = [-1.9, 0.7, 3.8], Z = [4.1, 1.5, -1.1, -4.2], h = 0.32, c = [{ id: 'tablero', tipo: 'caja', en: [0.4, -0.15, 0], tam: [9.6, 0.3, 11.4], mat: 'madera' }], r = [];
    const casilla = (id, x, z, n, o) => {
      c.push({ id: `piso${id}`, tipo: 'caja', en: [x, 0.03, z], tam: [2, 0.06, 2], mat: 'casilla' }, Object.assign({ id: `col${id}`, tipo: 'pila', en: [x, 0.06, z], tam: [1.2, h, 1.2], n }, o));
      r.push(Object.assign({ en: [x, 0.06 + h * n + 0.4, z], texto: `${n}`, tapable: true }, o.color ? { color: o.color } : {}));
    };
    const porTurno = [0, 1].map(j => filas.reduce((s, q) => s + q.v[j], 0));
    filas.forEach((q, i) => {
      q.total = q.v[0] + q.v[1]; q.z = Z[i];
      q.v.forEach((n, j) => casilla(`${q.n}${j}`, X[j], Z[i], n, q.mia && !j ? { color: 'c-o' } : { mat: q.mat }));
      casilla(`T${q.n}`, X[2], Z[i], q.total, { color: 'c-i' });
      r.push({ en: [-4.9, 0, Z[i]], texto: q.n });
    });
    porTurno.forEach((n, j) => casilla(`T${j}`, X[j], Z[3], n, { color: 'c-i' }));
    c.push({ id: 'esquina', tipo: 'caja', en: [X[2], 0.03, Z[3]], tam: [2, 0.06, 2], color: 'c-i' });
    r.push({ en: [X[2], 0.5, Z[3]], texto: `${porTurno[0] + porTurno[1]}`, color: 'c-i' }, { en: [X[0], 0, 6.2], texto: 'Mañana' }, { en: [X[1], 0, 6.2], texto: 'Tarde' },
      { en: [X[2], 0, 6.2], texto: 'Total', color: 'c-i' }, { en: [-4.9, 0, Z[3]], texto: 'Total', color: 'c-i' });
    return { c, r, filas, porTurno, total: porTurno[0] + porTurno[1], vista: { giro: -20, inclinacion: 42 }, centro: [0, 1.1, 0], escala: 0.37,
      alt: `Tabla levantada en columnas, de la fila más cercana a la más lejana: ${filas.map(q => `${q.n}, ${q.v[0]} en la mañana y ${q.v[1]} en la tarde`).join('; ')}. Totales: mañana ${porTurno[0]}, tarde ${porTurno[1]}, general ${porTurno[0] + porTurno[1]}.` };
  }
  function escena({ caso, u, p }) {
    const k = CASOS.includes(caso) ? caso : 'pilas', n = Math.max(1, Math.min(8, Math.round(u))), l = LUGARES.includes(p) ? p : 'lejos';
    const e = { pilas, torta, cajas, tabla }[k](n, l);
    return Object.assign({ caso: k, u: n, p: l }, e, { datos: { caso: k, cuerpos: e.c, rotulos: e.r, vista: e.vista, centro: e.centro, escala: e.escala, distancia: DISTANCIA[k], alt: e.alt } });
  }
  // Cuánto se ve de una altura en la vista inicial: altura entre la distancia del ojo a su base. Solo para comprobar que la
  // escena de verdad engaña; el alumno no ve este número.
  function aparente(d, base, altura) {
    const k = d.escala, q = base.map((x, i) => (x - d.centro[i]) * k), a = d.vista.giro * Math.PI / 180, b = d.vista.inclinacion * Math.PI / 180;
    const z = -q[0] * Math.sin(a) + q[2] * Math.cos(a);
    return altura * k / (d.distancia - (q[1] * Math.sin(b) + z * Math.cos(b)));
  }
  return { escena, aparente, CASOS, LUGARES, SALONES, ALUMNOS, FRESA, ANTES, f };
});
