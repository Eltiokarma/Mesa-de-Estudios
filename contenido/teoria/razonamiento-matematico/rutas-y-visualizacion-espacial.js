/*
 * Teoría de «Rutas y visualización espacial» (razonamiento-matematico.rutas-y-visualizacion-espacial).
 * Fuente: docs/teoria/matriz/razonamiento-matematico.json (unidad 17); historia: el juego icosiano de Hamilton (1857).
 * Precisión: las rutas que llegan a un cruce se suman desde los cruces anteriores; dos o tres vistas no siempre fijan
 * el sólido.
 * Colores (regla 4): rutas que llegan naranja (c-o), el cruce cerrado rojo (c-h), la vista de frente turquesa (c-i),
 * la vista de lado verde (c-d).
 * Compañero: Faro (zorro). Códigos: RME30, RME32, RME5 (existentes); RMT-RUT-* nuevos (hipótesis).
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: contar rutas sin dibujarlas todas y leer qué dicen (y qué no dicen) las vistas de un sólido.
 *   Persona y condiciones: postulante de 3.º a 5.º, celular de gama baja, sin conexión.
 *   Resultado observable: cuenta rutas en cuadrículas y cajas, y halla el máximo de cubos compatible con dos vistas.
 *   Orden de atención: 1.º la cuadrícula o el cubo · 2.º la lectura · acción principal fija.
 *   Estados: juego sin tocar · casos probados · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿cuántos caminos hay sin dibujarlos todos?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de plantillas/cubitos-pintados arma los cubitos de la mesa «La pila que gira» desde sus alturas.
  // El motor nucleo/espacial3d.js hace las cuentas de la mesa «El taller de los cubos» (Mesa 5).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/cubitos-pintados/motor.js'), require('../../../nucleo/espacial3d.js'))
    : fabrica(root.Kit, root.MotorCubitos, root.Espacial3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MC, ES) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  function opcionesNum(correcta, distractores) {
    const vistos = new Set([correcta]);
    const ops = [{ id: 'c', texto: f(correcta), correcta: true }];
    for (const x of distractores) { if (vistos.has(x.valor) || !Number.isFinite(x.valor) || x.valor < 0 || ops.length >= 4) continue; vistos.add(x.valor); ops.push({ id: x.id, texto: f(x.valor), error: x.error, siFuera: x.siFuera }); }
    return ops;
  }
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría que exportan rm-tablero y rm-plano.
  const TAB = () => Kit.piezas['rm-tablero'], PLANO = () => Kit.piezas['rm-plano'];
  const plural = (n, uno, varios) => `${f(n)} ${n === 1 ? uno : varios}`;

  // ---------- Idea 1: rutas en el plano ----------
  // Cambia: el tamaño de la cuadrícula · Permanece: solo se avanza a la derecha o hacia arriba · Progresa: el número de
  // cada cruce · Se reserva: un cruce cerrado · Debe verse: cada número es la suma del de la izquierda y el de abajo.
  function rutas(m, n, cerrado = null) {
    // T[i][j]: rutas hasta el cruce de i pasos a la derecha y j hacia arriba.
    const T = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
      const cierres = cerrado && Array.isArray(cerrado[0]) ? cerrado : cerrado ? [cerrado] : [];
      if (cierres.some(q => q[0] === i && q[1] === j)) { T[i][j] = 0; continue; }
      T[i][j] = i === 0 && j === 0 ? 1 : (i ? T[i - 1][j] : 0) + (j ? T[i][j - 1] : 0);
    }
    return T;
  }
  function cuadricula(m, n, extra = {}) {
    const T = rutas(m, n, extra.cerrado);
    return {
      columnas: null, filas: null, ancho: 46,
      celdas: Array.from({ length: n + 1 }, (_, fila) => {
        const j = n - fila;   // la fila de arriba es j = n
        return Array.from({ length: m + 1 }, (_, i) => {
          const cierres = extra.cerrado && Array.isArray(extra.cerrado[0]) ? extra.cerrado : extra.cerrado ? [extra.cerrado] : [];
          const esCerrado = cierres.some(q => q[0] === i && q[1] === j);
          if (esCerrado) return { marca: 'no', color: 'h' };
          if (extra.vacio && !(i === 0 && j === 0)) return '';
          const fin = i === m && j === n;
          return { t: String(T[i][j]), color: fin ? 'o' : undefined, resalto: fin ? 'o' : i === 0 && j === 0 ? 'i' : undefined, desde: extra.paso ? i + j : 0 };
        });
      }),
      notas: [{ t: extra.nota || `Rutas hasta la esquina: ${T[m][n]}` }],
    };
  }
  const plano = {
    id: 'rutas-en-el-plano',
    titulo: 'Sumar las rutas que llegan',
    temas: ['Rutas en el plano'],
    pieza: 'rm-tablero',
    juega: {
      consigna: 'Solo se puede avanzar a la derecha o hacia arriba. Cada casilla es un cruce y dice cuántas rutas llegan a él. Cambia el tamaño.',
      voz: 'Compara cada número con el de su izquierda y el de abajo.',
      controles: [
        { id: 'm', etiqueta: 'Derecha', min: 1, max: 5, paso: 1, inicio: 2, decimales: 0 },
        { id: 'n', etiqueta: 'Arriba', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: val => ({ datos: cuadricula(val.m, val.n), estado: {} }),
      lectura: val => [`${rutas(val.m, val.n)[val.m][val.n]} rutas de ${val.m + val.n} pasos`],
      minimo: 4,
      // Se estira la cuadrícula: el borde derecho de la fila de salida da los pasos a la derecha; el borde de abajo de la
      // columna de salida, los pasos hacia arriba (la cuadrícula crece hacia abajo, desde arriba fija).
      arrastres: [
        { id: 'derecha', etiqueta: 'pasos a la derecha', color: 'c-o',
          donde: val => { const g = TAB().geometria(cuadricula(val.m, val.n)); return { x: g.x0 + g.cw * g.nc, y: g.centro(val.n, 0).y }; },
          mover: (pt, val) => { const g = TAB().geometria(cuadricula(val.m, val.n)); return { m: 2 * (pt.x - (g.x0 + g.cw * g.nc / 2)) / g.cw - 1 }; } },
        { id: 'arriba', etiqueta: 'pasos hacia arriba', color: 'c-o',
          donde: val => { const g = TAB().geometria(cuadricula(val.m, val.n)); return { x: g.centro(0, 0).x, y: g.y0 + (val.n + 1) * g.altoFila }; },
          mover: (pt, val) => { const g = TAB().geometria(cuadricula(val.m, val.n)); return { n: (pt.y - g.y0) / g.altoFila - 1 }; } },
      ],
    },
    predice: {
      pregunta: 'En una cuadrícula de 3 pasos a la derecha y 3 hacia arriba, el cruce del centro (1 a la derecha, 1 arriba) está cerrado. ¿Cuántas rutas quedan?',
      opciones: [
        { id: 'todas', texto: '20', error: 'RMT-RUT-1', siFuera: '20 son las rutas sin el cruce cerrado; las que pasan por él ya no sirven.' },
        { id: 'c', texto: String(rutas(3, 3, [1, 1])[3][3]), correcta: true },
        { id: 'menos1', texto: '19', error: 'RMT-RUT-2', siFuera: 'El cruce cerrado no quita una ruta: quita todas las que pasan por él.' },
      ],
      dibujo: { datos: cuadricula(3, 3, { cerrado: [1, 1], vacio: true, nota: 'El cruce con ✗ está cerrado' }), estado: {} },
      revelar: { datos: cuadricula(3, 3, { cerrado: [1, 1] }), estado: {} },
      coincide: `Coincide: por el cruce cerrado pasaban 2 · 6 = 12 rutas; quedan ${rutas(3, 3, [1, 1])[3][3]}.`,
    },
    mira: {
      datos: cuadricula(3, 2, { paso: true }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Los cruces del borde tienen una sola ruta: todo derecho.' },
        { estado: { corte: 2 }, texto: 'A un cruce se llega desde su izquierda o desde abajo: principio de adición.', ecuacion: ['1 + 1 = 2'] },
        { estado: { corte: 4 }, texto: 'Se suma así hasta la esquina de arriba.', ecuacion: ['rutas = izquierda + abajo'] },
        { estado: { corte: 5 }, texto: 'Sin cruces cerrados, es elegir cuáles pasos van hacia arriba.', ecuacion: [{ frac: ['5!', '3! · 2!'] }, ' = 10'] },
      ],
    },
    regla: {
      texto: 'Las rutas que llegan a un cruce son la suma de las que llegan a los cruces desde donde se puede entrar. Un cruce cerrado vale 0.',
      ecuacion: ['sin cierres: ', { frac: ['(m + n)!', [{ llave: ['m!'], nota: 'a la derecha', color: 'c-o' }, ' · ', { llave: ['n!'], nota: 'hacia arriba', color: 'c-o' }]] }],
      condicion: 'solo se avanza en dos sentidos (derecha y arriba), sin volver; con otros movimientos, cambian los cruces de entrada.',
    },
    ahoraTu: {
      pieza: 'rm-tablero',
      voz: 'Escribe en cada cruce la suma de los de entrada.',
      generar(s) {
        const r = azar(s), m = r.ent(2, 5), n = r.ent(2, 4), conCierre = s % 2 === 1;
        const cerr = conCierre ? [r.ent(1, m - 1), r.ent(1, n - 1)] : null;
        const T = rutas(m, n, cerr), bien = T[m][n], sin = rutas(m, n)[m][n];
        return {
          pregunta: `Solo se avanza a la derecha o hacia arriba: ${m} pasos a la derecha y ${n} hacia arriba${conCierre ? ', sin pasar por el cruce marcado con ✗' : ''}. ¿Cuántas rutas hay?`,
          dibujo: { datos: cuadricula(m, n, { cerrado: cerr, vacio: true, nota: conCierre ? 'Cruce ✗ cerrado' : 'Cuadrícula' }), estado: {} },
          opciones: opcionesNum(bien, [
            { id: 'sin', valor: conCierre ? sin : sin * 2, error: conCierre ? 'RMT-RUT-1' : 'RMT-RUT-3', siFuera: conCierre ? 'Esas son todas, contando las que pasan por el cruce cerrado.' : 'Cuenta solo derecha y arriba, sin volver.' },
            { id: 'suma', valor: m + n, error: 'RME30', siFuera: 'Eso cuenta pasos, no rutas.' },
            { id: 'prod', valor: m * n, error: 'RME30', siFuera: 'Multiplicar los lados no cuenta las rutas.' },
          ]),
          solucion: { texto: 'Cada cruce suma los de su izquierda y de abajo.', ecuacion: [`rutas = ${bien}`], dibujo: { datos: cuadricula(m, n, { cerrado: cerr }), estado: {} } },
        };
      },
    },
  };

  // ---------- Idea 2: rutas en el espacio ----------
  // Cambia: cuál de las rutas se resalta · Permanece: el cubo y los vértices A y B opuestos · Progresa: las rutas vistas ·
  // Se reserva: la caja de 2 × 1 × 1 · Debe verse: una ruta mínima es un orden de pasos x, y, z.
  const PROY = ([x, y, z], e = 2.6) => [2.2 + e * x + 1.3 * z, 5 - e * y - 1.1 * z];
  function caja(a, b, c, ruta = null, extra = {}) {
    const lineas = [];
    const arista = (p, q, o = {}) => lineas.push(Object.assign({ de: PROY(p, extra.e), a: PROY(q, extra.e), grosor: 'cuadricula' }, o));
    for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) for (let z = 0; z <= c; z++) {
      if (x < a) arista([x, y, z], [x + 1, y, z]);
      if (y < b) arista([x, y, z], [x, y + 1, z]);
      if (z < c) arista([x, y, z], [x, y, z + 1]);
    }
    if (ruta) {
      let p = [0, 0, 0];
      for (const d of ruta) { const q = p.slice(); q['xyz'.indexOf(d)]++; arista(p, q, { color: 'o', grosor: 'variable' }); p = q; }
    }
    const A = PROY([0, 0, 0], extra.e), B = PROY([a, b, c], extra.e);
    return { ancho: 10, alto: 6, lineas, nodos: [{ id: 'A', x: A[0], y: A[1], t: 'A', r: 12, color: 'i' }, { id: 'B', x: B[0], y: B[1], t: 'B', r: 12, color: 'o' }], pie: extra.pie };
  }
  const ORDENES = ['xyz', 'xzy', 'yxz', 'yzx', 'zxy', 'zyx'];
  // Vértice tras h pasos de la ruta k en el cubo (e = 3), en coordenadas de la figura.
  const verticeRuta = (orden, h) => { const q = [0, 0, 0]; for (const d of orden.slice(0, h)) q['xyz'.indexOf(d)] = 1; return q; };
  const aFigura = (val, q) => { const g = PLANO().geometria(caja(1, 1, 1, ORDENES[val.k - 1], { e: 3 })), [x, y] = PROY(q, 3); return { x: g.X(x), y: g.Y(y) }; };
  const puntoCubo = (val, h) => aFigura(val, verticeRuta(ORDENES[val.k - 1], h));
  // El dedo elige el vértice más cercano con h pasos dados; la ruta nueva conserva lo que pueda de la anterior.
  function ordenPorVertice(pt, val, h) {
    const antes = ORDENES[val.k - 1];
    // Para cada vértice posible, la ruta que pasa por él y cambia lo menos posible: h = 1 fija el primer paso y deja
    // los otros dos en su orden; h = 2 fija cuál paso queda al final y deja primero el que ya iba primero, si se puede.
    const preferida = o => {
      if (h === 1) return o[0] + antes.replace(o[0], '');
      const ultimo = o[2], dos = antes.replace(ultimo, '');
      return dos + ultimo;
    };
    let mejor = antes, dmin = Infinity;
    for (const o of ORDENES) {
      const r = preferida(o), p = puntoCubo({ k: ORDENES.indexOf(r) + 1 }, h), d = Math.hypot(p.x - pt.x, p.y - pt.y);
      if (d < dmin - 1e-9) { dmin = d; mejor = r; }
    }
    return ORDENES.indexOf(mejor) + 1;
  }

  const espacio = {
    id: 'rutas-en-el-espacio',
    titulo: 'Rutas por las aristas',
    temas: ['Rutas en el espacio'],
    pieza: 'rm-plano',
    juega: {
      consigna: 'Una hormiga va de A a B por las aristas del cubo, por el camino más corto. Cambia la ruta y mira sus tres pasos.',
      voz: 'Cada ruta usa un paso a lo ancho, uno a lo alto y uno al fondo.',
      controles: [{ id: 'k', etiqueta: 'Ruta', min: 1, max: 6, paso: 1, inicio: 1, decimales: 0, color: 'c-o' }],
      dibujo: val => ({ datos: caja(1, 1, 1, ORDENES[val.k - 1], { e: 3 }), estado: {} }),
      lectura: val => [`Ruta ${val.k} de 6: orden ${ORDENES[val.k - 1].split('').join(', ')}`],
      minimo: 4,
      // La hormiga se lleva por los vértices: el primero elige el primer paso; el segundo, cuál paso queda para el final.
      arrastres: [
        { id: 'primer-paso', etiqueta: 'primer vértice de la ruta', color: 'c-o',
          donde: val => puntoCubo(val, 1), mover: (pt, val) => ({ k: ordenPorVertice(pt, val, 1) }) },
        { id: 'segundo-paso', etiqueta: 'segundo vértice de la ruta', color: 'c-o',
          donde: val => puntoCubo(val, 2), mover: (pt, val) => ({ k: ordenPorVertice(pt, val, 2) }) },
      ],
    },
    predice: {
      pregunta: 'Ahora es una caja de 2 × 1 × 1 cubitos. ¿Cuántas rutas mínimas por las aristas van de A a B?',
      opciones: [
        { id: 'doble', texto: '12', correcta: true },
        { id: 'seis', texto: '6', error: 'RMT-RUT-4', siFuera: '6 es el cubo; ahora hay dos pasos a lo ancho.' },
        { id: 'dos', texto: '24', error: 'RMT-RUT-5', siFuera: '24 = 4! trata como distintos los dos pasos a lo ancho, que son iguales.' },
        { id: 'suma', texto: '8', error: 'RME30', siFuera: 'Sumar no cuenta los órdenes posibles de los pasos.' },
      ].map(o => (o.id === 'doble' ? Object.assign(o, { id: 'c' }) : o)),
      dibujo: { datos: caja(2, 1, 1, null, { e: 2.6 }), estado: {} },
      revelar: { datos: caja(2, 1, 1, 'xyxz', { e: 2.6, pie: '4 pasos: x, x, y, z en cualquier orden: 12' }), estado: {} },
      coincide: 'Coincide: 4 pasos donde dos son iguales: 4! / 2! = 12 órdenes.',
    },
    mira: {
      datos: caja(2, 1, 1, 'xxyz', { e: 2.6 }),
      pasos: [
        { estado: { corte: 0 }, texto: 'Toda ruta mínima usa 2 pasos en x, uno en y, uno en z.', ecuacion: ['4 pasos'] },
        { estado: { corte: 0 }, texto: 'Una ruta es un orden de esos pasos.', ecuacion: ['x x y z, x y x z, …'] },
        { estado: { corte: 0 }, texto: 'Los dos pasos en x son iguales: se divide entre su factorial, 2!.', ecuacion: [{ frac: ['4!', '2! · 1! · 1!'] }, ' = 12'] },
      ],
    },
    regla: {
      texto: 'En una caja de a × b × c cubitos, cada ruta mínima entre esquinas opuestas es una permutación con repetición: a pasos en x, b en y, c en z.',
      ecuacion: ['rutas = ', { frac: ['(a + b + c)!', [{ llave: ['a!'], nota: 'pasos en x', color: 'c-o' }, ' · ', { llave: ['b!'], nota: 'en y', color: 'c-o' }, ' · ', { llave: ['c!'], nota: 'en z', color: 'c-o' }]] }],
      condicion: 'se va por las aristas, siempre acercándose a B; si se permite retroceder, ya no son rutas mínimas.',
    },
    ahoraTu: {
      pieza: 'rm-plano',
      voz: 'Cuenta los pasos de cada dirección.',
      generar(s) {
        const r = azar(s), a = r.ent(1, 3), b = r.ent(1, 2), c = r.ent(1, 2), bien = fact(a + b + c) / (fact(a) * fact(b) * fact(c));
        return {
          pregunta: `Una hormiga va de A a B por las aristas de una caja de ${a} × ${b} × ${c} cubitos, por el camino más corto. ¿Cuántas rutas puede seguir?`,
          dibujo: { datos: caja(a, b, c, null, { e: 2.6 / Math.max(a, 1.4) }), estado: {} },
          opciones: opcionesNum(bien, [
            { id: 'fact', valor: fact(a + b + c), error: 'RMT-RUT-5', siFuera: 'Los pasos de la misma dirección son iguales: hay que dividir.' },
            { id: 'prod', valor: a * b * c * 6, error: 'RMT-RUT-6', siFuera: 'Multiplicar por 6 sirve solo en un cubito.' },
            { id: 'suma', valor: a + b + c, error: 'RME30', siFuera: 'Eso cuenta pasos, no rutas.' },
          ]),
          solucion: { texto: `${a + b + c} pasos: ${a} en x, ${b} en y, ${c} en z.`, ecuacion: [{ frac: [`${a + b + c}!`, `${a}! · ${b}! · ${c}!`] }, ` = ${bien}`] },
        };
      },
    },
  };

  // ---------- Idea 3: vistas de un sólido de cubitos ----------
  // Cambia: cómo se apilan los cubitos · Permanece: la vista de frente y la de lado · Progresa: el número de cubitos ·
  // Se reserva: el máximo compatible · Debe verse: las mismas vistas admiten pilas distintas.
  const FR = [2, 3, 1], LA = [3, 2, 1];   // frente: altura máxima por columna; lado: por fila
  const PILAS = [
    [[2, 3, 1], [1, 2, 1], [1, 1, 1]],
    [[2, 3, 1], [2, 2, 0], [1, 1, 1]],
    [[2, 3, 1], [2, 1, 0], [0, 1, 0]],
    [[1, 3, 1], [2, 1, 0], [0, 0, 1]],
  ];
  const maxCubos = (fr, la) => la.reduce((m, h) => m + fr.reduce((mm, g) => mm + Math.min(h, g), 0), 0);
  const suma = M => M.flat().reduce((m, x) => m + x, 0);
  const vistaDe = M => ({ fr: M[0].map((_, c) => Math.max(...M.map(r => r[c]))), la: M.map(r => Math.max(...r)) });
  function planta(M, fr, la, extra = {}) {
    return {
      columnas: ['', '', '', 'Lado'], filas: ['Fondo', 'Medio', 'Adelante', 'Frente'], ancho: 52,
      celdas: M.map((r, i) => r.map(h => (h ? { t: String(h), color: 'o', resalto: 'o' } : { t: '·', tenue: true })).concat([{ t: String(la[i]), color: 'd' }]))
        .concat([fr.map(h => ({ t: String(h), color: 'i' })).concat([''])]),
      notas: [{ t: extra.nota || `Cubitos: ${suma(M)}` }],
    };
  }
  const vistas = {
    id: 'vistas',
    titulo: 'Dos vistas, varias pilas',
    temas: ['Proyecciones principales de un sólido'],
    pieza: 'rm-tablero',
    juega: {
      consigna: 'Cada casilla dice cuántos cubitos hay apilados ahí. Abajo, lo que se ve de frente; a la derecha, de lado. Cambia de pila.',
      voz: 'Mira si las vistas cambian cuando cambias la pila.',
      controles: [{ id: 'p', etiqueta: 'Pila', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0, color: 'c-o' }],
      dibujo: val => { const M = PILAS[val.p - 1], v = vistaDe(M); return { datos: planta(M, v.fr, v.la), estado: {} }; },
      lectura: val => { const M = PILAS[val.p - 1]; return [`Pila ${val.p}: ${suma(M)} cubitos, mismas vistas`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'Con esa vista de frente (2, 3, 1) y de lado (3, 2, 1), ¿cuál es el mayor número de cubitos posible?',
      opciones: [
        { id: 'frente', texto: '6', error: 'RME5', siFuera: '6 suma solo la vista de frente; detrás de cada columna puede haber más cubitos.' },
        { id: 'c', texto: String(maxCubos(FR, LA)), correcta: true },
        { id: 'prod', texto: '27', error: 'RMT-RUT-7', siFuera: '27 llenaría todo hasta 3; las vistas limitan la altura de cada casilla.' },
        { id: 'unico', texto: '12', error: 'RME5', siFuera: '12 es una pila posible, pero no la mayor.' },
      ],
      dibujo: { datos: planta([[0, 0, 0], [0, 0, 0], [0, 0, 0]], FR, LA, { nota: '¿Cuántos cubitos como máximo?' }), estado: {} },
      revelar: { datos: planta(LA.map(h => FR.map(g => Math.min(h, g))), FR, LA, { nota: `Máximo: ${maxCubos(FR, LA)} cubitos` }), estado: {} },
      coincide: 'Coincide: en cada casilla cabe hasta el menor de sus dos límites.',
    },
    mira: {
      datos: planta(LA.map(h => FR.map(g => Math.min(h, g))), FR, LA),
      pasos: [
        { estado: { corte: 0 }, texto: 'La vista de frente del sólido muestra la pila más alta de cada columna.' },
        { estado: { corte: 0 }, texto: 'De lado, la más alta de cada fila.' },
        { estado: { corte: 0 }, texto: 'Una casilla no puede pasar ninguno de sus dos límites.', ecuacion: ['altura ≤ mín(frente, lado)'] },
        { estado: { corte: 0 }, texto: 'Las vistas no fijan los cubitos ocultos: hay varias pilas posibles.' },
      ],
    },
    regla: {
      texto: 'La vista de frente da la altura mayor de cada columna; la de lado, la de cada fila. Muchas pilas comparten esas vistas; el máximo usa el menor límite.',
      ecuacion: ['máximo = Σ ', { llave: ['mín(frente, lado)'], nota: 'en cada casilla', color: 'c-o' }],
      condicion: 'las vistas muestran alturas, sin transparencias; la vista de planta, mirada desde arriba, dice además qué casillas están ocupadas.',
    },
    ahoraTu: {
      pieza: 'rm-tablero',
      voz: 'Pon en cada casilla el menor de sus dos límites.',
      generar(s) {
        const r = azar(s);
        const fr = [r.ent(1, 4), r.ent(1, 4), r.ent(1, 4)], la = [r.ent(1, 4), r.ent(1, 4), r.ent(1, 4)];
        la[r.ent(0, 2)] = Math.max(...fr); fr[r.ent(0, 2)] = Math.max(...la);   // las dos vistas tienen la misma altura mayor
        const bien = maxCubos(fr, la), sf = fr.reduce((m, x) => m + x, 0), sl = la.reduce((m, x) => m + x, 0);
        return {
          pregunta: `Un sólido de cubitos sobre una base de 3 × 3 se ve de frente con alturas ${fr.join(', ')} y de lado con alturas ${la.join(', ')}. ¿Cuántos cubitos tiene, como máximo?`,
          dibujo: { datos: planta([[0, 0, 0], [0, 0, 0], [0, 0, 0]], fr, la, { nota: 'Límites de frente y de lado' }), estado: {} },
          opciones: opcionesNum(bien, [
            { id: 'fr', valor: sf, error: 'RME5', siFuera: 'Eso suma una sola vista.' },
            { id: 'ambas', valor: sf + sl, error: 'RMT-RUT-8', siFuera: 'Sumar las dos vistas cuenta cubitos dos veces.' },
            { id: 'todo', valor: 9 * Math.max(...fr), error: 'RMT-RUT-7', siFuera: 'No todas las casillas pueden tener la altura mayor.' },
          ]),
          solucion: { texto: 'Cada casilla lleva el menor de sus dos límites.', ecuacion: [`máximo = ${bien}`], dibujo: { datos: planta(la.map(h => fr.map(g => Math.min(h, g))), fr, la), estado: {} } },
        };
      },
    },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1: la cuadrícula grande con dos cruces cerrados que se arrastran (la idea solo deja uno, y fijo). Casos raros:
  // cerrar la salida o la llegada, o cerrar los dos únicos pasos de un borde.
  const LM = 5, LN = 4;
  const cierresDe = val => [[val.i1, val.j1], [val.i2, val.j2]];
  const datosCierres = val => {
    const T = rutas(LM, LN, cierresDe(val)), todas = rutas(LM, LN)[LM][LN];
    return cuadricula(LM, LN, { cerrado: cierresDe(val), nota: `Rutas: ${f(T[LM][LN])} de ${f(todas)}` });
  };
  const manijaCierre = (k, ci, cj) => ({ id: `cierre-${k}`, etiqueta: `cruce cerrado ${k}`, color: 'c-h',
    donde: val => { const g = TAB().geometria(datosCierres(val)), p = g.centro(LN - val[cj], val[ci]); return { x: p.x + 12, y: p.y + 10 }; },
    mover: (pt, val) => { const g = TAB().geometria(datosCierres(val)), q = g.casilla(pt.x - 12, pt.y - 10); return { [ci]: q.c, [cj]: LN - q.f }; } });
  const rutasLab = val => rutas(LM, LN, cierresDe(val))[LM][LN];
  const esPunta = q => (q[0] === 0 && q[1] === 0) || (q[0] === LM && q[1] === LN);
  const mismoCruce = val => val.i1 === val.i2 && val.j1 === val.j2;
  const claveCierres = val => cierresDe(val).map(q => q.join(',')).sort().join(';');
  const mismosCierres = (a, b) => claveCierres(a) === claveCierres(b);
  // El mayor número de rutas que dejan dos cierres distintos, calculado con el motor en todos los pares de cruces.
  let maxS = null;
  const maxSalvadas = () => {
    if (maxS !== null) return maxS;
    maxS = 0;
    for (let i1 = 0; i1 <= LM; i1++) for (let j1 = 0; j1 <= LN; j1++) for (let i2 = 0; i2 <= LM; i2++) for (let j2 = 0; j2 <= LN; j2++) {
      const v = { i1, j1, i2, j2 };
      if (!mismoCruce(v)) maxS = Math.max(maxS, rutasLab(v));
    }
    return maxS;
  };
  const mesaCierres = {
    id: 'dos-cierres', titulo: 'Dos cruces cerrados', pieza: 'rm-tablero',
    consigna: 'Cuadrícula de 5 a la derecha y 4 hacia arriba. Arrastra las dos ✗ y mira cuántas rutas sobreviven.',
    controles: [
      { id: 'i1', etiqueta: 'Cierre 1 →', min: 0, max: LM, paso: 1, inicio: 1, decimales: 0, color: 'c-h' },
      { id: 'j1', etiqueta: 'Cierre 1 ↑', min: 0, max: LN, paso: 1, inicio: 1, decimales: 0, color: 'c-h' },
      { id: 'i2', etiqueta: 'Cierre 2 →', min: 0, max: LM, paso: 1, inicio: 3, decimales: 0, color: 'c-h' },
      { id: 'j2', etiqueta: 'Cierre 2 ↑', min: 0, max: LN, paso: 1, inicio: 2, decimales: 0, color: 'c-h' },
    ],
    dibujo: val => ({ datos: datosCierres(val), estado: {} }),
    lectura: val => [`Cierres en (${val.i1}; ${val.j1}) y (${val.i2}; ${val.j2}): `, plural(rutas(LM, LN, cierresDe(val))[LM][LN], 'ruta', 'rutas')],
    arrastres: [manijaCierre(1, 'i1', 'j1'), manijaCierre(2, 'i2', 'j2')],
    // Retos: el motor de rutas (la misma tabla que se dibuja) dice cuántas sobreviven.
    invitaciones: [
      { texto: 'Deja cero rutas sin cerrar la salida ni la llegada.',
        logrado: val => rutasLab(val) === 0 && !cierresDe(val).some(q => esPunta(q)),
        bien: 'Dos cruces junto a la salida bastan: toda ruta pasa por uno de ellos.' },
      { texto: 'Cierra dos cruces distintos y salva la mayor cantidad de rutas.',
        logrado: val => !mismoCruce(val) && rutasLab(val) === maxSalvadas(),
        bien: 'Las esquinas lejanas tienen una sola ruta: cerrarlas casi no cuesta.' },
      { texto: 'Haz que sobreviva exactamente la mitad de todas las rutas.',
        logrado: val => 2 * rutasLab(val) === rutas(LM, LN)[LM][LN],
        bien: 'La mitad justa. ¿Hay otra pareja de cierres que también la dé?' },
      { texto: 'Guarda dos casos con cierres en sitios distintos y las mismas rutas.',
        logrado: (val, guardados) => guardados.some(a => guardados.some(b => !mismosCierres(a, b) && rutasLab(a) === rutasLab(b))),
        bien: 'Mismo total por caminos distintos: el número no dice dónde está el cierre.' },
    ],
  };
  // Mesa 3 (antes; «La caja que se estira» salió el 17 dic para dar lugar al taller de los cubos): armar la pila casilla por casilla; las vistas se calculan solas. Casos raros: una casilla vacía que no
  // cambia ninguna vista, o una torre escondida detrás de otra más alta.
  const CASILLAS = [0, 1, 2].flatMap(i => [0, 1, 2].map(c => [i, c]));
  const pilaDe = val => [0, 1, 2].map(i => [0, 1, 2].map(c => val[`h${i}${c}`]));
  const datosPila = val => { const M = pilaDe(val), v = vistaDe(M); return planta(M, v.fr, v.la); };
  const mesaPila = {
    id: 'arma-la-pila', titulo: 'Arma la pila', pieza: 'rm-tablero',
    consigna: 'Sube o baja cada casilla de la planta. Abajo y a la derecha salen solas las vistas de frente y de lado.',
    controles: CASILLAS.map(([i, c]) => ({ id: `h${i}${c}`, etiqueta: `${['Fondo', 'Medio', 'Adelante'][i]} ${c + 1}`, min: 0, max: 3, paso: 1, inicio: PILAS[0][i][c], decimales: 0, color: 'c-o' })),
    dibujo: val => ({ datos: datosPila(val), estado: {} }),
    lectura: val => { const M = pilaDe(val), v = vistaDe(M); return [`${plural(suma(M), 'cubito', 'cubitos')} · frente ${v.fr.join(' ')} · lado ${v.la.join(' ')}`]; },
    // Cada casilla tiene su manija a la derecha del número: arriba es 3 cubitos; abajo, ninguno.
    arrastres: CASILLAS.map(([i, c]) => ({ id: `casilla-${i}-${c}`, etiqueta: `altura de ${['fondo', 'medio', 'adelante'][i]} ${c + 1}`, color: 'c-o',
      donde: val => { const g = TAB().geometria(datosPila(val)), p = g.centro(i, c); return { x: p.x + 15, y: p.y + 13 - 26 * val[`h${i}${c}`] / 3 }; },
      mover: (pt, val) => { const g = TAB().geometria(datosPila(val)), p = g.centro(i, c); return { [`h${i}${c}`]: (p.y + 13 - pt.y) * 3 / 26 }; } })),
    // Retos: las vistas las calcula vistaDe, la misma función que pone los números de abajo y de la derecha.
    invitaciones: [
      { texto: 'Haz que de frente se vea una escalera: 1, 2, 3.',
        logrado: val => vistaDe(pilaDe(val)).fr.join() === '1,2,3',
        bien: 'La escalera de frente no dice cómo está el fondo. Mira el lado.' },
      { texto: 'Quita cubitos sin que cambie ninguna de las dos vistas del inicio.',
        logrado: val => { const v = vistaDe(pilaDe(val)), v0 = vistaDe(PILAS[0]);
          return v.fr.join() === v0.fr.join() && v.la.join() === v0.la.join() && suma(pilaDe(val)) < suma(PILAS[0]); },
        bien: 'Esos cubitos estaban escondidos: ninguna vista los veía. ¿Cuántos más puedes quitar?' },
      { texto: 'Consigue 3, 3, 3 de frente y de lado con 12 cubitos o menos.',
        logrado: val => { const v = vistaDe(pilaDe(val)); return v.fr.join() === '3,3,3' && v.la.join() === '3,3,3' && suma(pilaDe(val)) <= 12; },
        bien: 'Pocas torres altas llenan las dos vistas. ¿Cuál es el mínimo de verdad?' },
      { texto: 'Guarda dos pilas distintas con las mismas vistas de frente y de lado.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => {
          const a = pilaDe(x), b = pilaDe(y), va = vistaDe(a), vb = vistaDe(b);
          return a.flat().join() !== b.flat().join() && va.fr.join() === vb.fr.join() && va.la.join() === vb.la.join();
        })),
        bien: 'Dos sólidos distintos, las mismas vistas: dos vistas no siempre bastan.' },
    ],
  };

  // ---------- Laboratorio 3D (15 nov: exploración libre, sin predicciones) ----------
  // Mesa 3D 1: la pila que gira, con sus vistas de frente y de lado en las paredes. Seis pilas con las mismas vistas
  // (frente 2, 3, 1; lado 3, 2, 1): las cuatro de la idea, la más llena (cada casilla en el menor de sus dos límites) y
  // una de tres torres. Los cubitos los arma el motor de plantillas/cubitos-pintados desde las alturas; las vistas, la
  // misma vistaDe que pone los números de la idea 3 (regla 1).
  const MINIMA = [[0, 3, 0], [2, 0, 0], [0, 0, 1]];
  const PILAS3D = [PILAS[0], PILAS[1], MINIMA, PILAS[2], LA.map(h => FR.map(g => Math.min(h, g))), PILAS[3]];
  const pila3d = val => PILAS3D['ABCDEF'.indexOf(val.p)];
  // En la idea, la fila 0 es la del fondo; en los motores 3D, y = 0 es la del frente.
  const alturas3d = M => M.slice().reverse();
  function datosPila3d(val) {
    const M = pila3d(val), v = vistaDe(M), celdas = MC.solido({ alturas: alturas3d(M) });
    const filas = v.la.slice().reverse();                       // la vista de lado, del frente (y = 0) al fondo
    const colum = (alts) => alts.flatMap((h, i) => Array.from({ length: h }, (_, z) => [i, z]));
    return {
      celdas: celdas.map(p => ({ p })), piso: [3, 3],
      sombras: val.som === 1 ? { frente: colum(v.fr), lado: colum(filas) } : undefined,
      alt: `Pila de ${plural(celdas.length, 'cubito', 'cubitos')} sobre una base de 3 × 3. Vista de frente: ${v.fr.join(', ')}; vista de lado: ${v.la.join(', ')}.`,
    };
  }
  const cubitosPila = val => MC.solido({ alturas: alturas3d(pila3d(val)) }).length;
  const MENOS = Math.min(...'ABCDEF'.split('').map(p => cubitosPila({ p })));
  const MAS = Math.max(...'ABCDEF'.split('').map(p => cubitosPila({ p })));
  const mesaPila3d = {
    id: 'pila-que-gira', titulo: 'La pila que gira', pieza: 'rm-cubitos-3d',
    consigna: 'Gira la pila con el dedo y mira detrás de las torres. Las seis pilas dejan las mismas vistas en las paredes.',
    controles: [
      { id: 'p', etiqueta: 'Pila', opciones: 'ABCDEF'.split('').map(x => ({ valor: x, texto: x })) },
      { id: 'som', etiqueta: 'Vistas en las paredes', opciones: [{ valor: 1, texto: 'A la vista' }, { valor: 0, texto: 'Ocultas' }] },
    ],
    dibujo: val => ({ datos: datosPila3d(val), estado: {} }),
    lectura: val => { const v = vistaDe(pila3d(val)); return [`${plural(cubitosPila(val), 'cubito', 'cubitos')} · frente ${v.fr.join(' ')} · lado ${v.la.join(' ')}`]; },
    // Retos: los cubitos los cuenta el mismo motor que los dibuja; las vistas, vistaDe.
    invitaciones: [
      { texto: 'Busca la pila con menos cubitos que deja estas mismas vistas.',
        logrado: val => cubitosPila(val) === MENOS,
        bien: 'Tres torres bastan: cada una llena una columna y una fila a la vez.',
        pista: 'Mira el número de cubitos de cada pila en la lectura.' },
      { texto: 'Ahora la pila con más cubitos y las mismas vistas.',
        logrado: val => cubitosPila(val) === MAS,
        bien: `Cada casilla sube hasta el menor de sus dos límites: ${MAS} cubitos.`,
        pista: 'Busca la pila sin huecos escondidos detrás de las torres.' },
      { texto: 'Elige una pila con una casilla vacía en el piso.',
        logrado: val => pila3d(val).flat().includes(0),
        bien: 'Desde arriba se nota el hueco; de frente y de lado, no.',
        pista: 'Gira la pila hasta mirarla desde arriba.' },
      { texto: 'Guarda dos pilas con distinto número de cubitos.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => cubitosPila(x) !== cubitosPila(y))),
        bien: 'Mismas vistas, otro sólido: dos vistas no siempre bastan.',
        pista: 'Guarda una pila, cambia de letra y guarda otra.' },
    ],
  };
  // Mesa 3D 2: la caja que gira, con una ruta mínima por las aristas. Las rutas se arman paso a paso (x a la derecha,
  // y al fondo, z hacia arriba), todas las permutaciones del multiconjunto de pasos, en orden alfabético.
  function rutasDe(a, b, c) {
    const out = [], cuenta = { x: a, y: c, z: b };
    const armar = pre => {
      if (pre.length === a + b + c) { out.push(pre); return; }
      for (const d of 'xyz') if (cuenta[d] > 0) { cuenta[d]--; armar(pre + d); cuenta[d]++; }
    };
    armar('');
    return out;
  }
  const rutasLista = val => rutasDe(val.a, val.b, val.c);
  // Con 12 rutas o menos, el control las recorre todas (y vuelve a empezar); con más, salta repartido por toda la lista.
  const indiceRuta = val => { const N = rutasLista(val).length; return N <= 12 ? (val.k - 1) % N : Math.floor((val.k - 1) * N / 12); };
  const rutaDe = val => rutasLista(val)[indiceRuta(val)];
  const nRuta = val => indiceRuta(val) + 1;
  const fact3 = (a, b, c) => { const F = n => (n <= 1 ? 1 : n * F(n - 1)); return F(a + b + c) / (F(a) * F(b) * F(c)); };
  // La lista y la fórmula de la regla tienen que decir lo mismo en toda la mesa (si no, la mesa no se arma).
  for (let a = 1; a <= 4; a++) for (let b = 1; b <= 3; b++) for (let c = 1; c <= 2; c++) {
    if (rutasDe(a, b, c).length !== fact3(a, b, c)) throw new Error(`rutas de ${a} × ${b} × ${c}: la lista no da la fórmula`);
  }
  function datosCaja3d(val) {
    const r = rutaDe(val), pts = [[0, 0, 0]];
    for (const d of r) { const q = pts[pts.length - 1].slice(); q['xyz'.indexOf(d)]++; pts.push(q); }
    const B = [val.a, val.c, val.b];
    return {
      malla: B, ruta: pts,
      marcas: [{ p: [-0.18, -0.18, -0.18], texto: 'A', color: 'c-i' }, { p: B.map(x => x + 0.18), texto: 'B', color: 'c-o' }],
      alt: `Caja de ${val.a} × ${val.b} × ${val.c} cubitos en alambre, con una ruta mínima de A a B: ${r.length} pasos (${val.a} a la derecha, ${val.b} hacia arriba y ${val.c} al fondo).`,
    };
  }
  const NOMBRE_PASO = { x: 'derecha', y: 'fondo', z: 'arriba' };
  const mesaCaja3d = {
    id: 'caja-que-gira', titulo: 'La caja que gira', pieza: 'rm-cubitos-3d',
    consigna: 'Gira la caja con el dedo y sigue la ruta de A a B. Cambia la ruta y las medidas de la caja.',
    // Medidas hasta 4 × 3 × 2 (22 dic 2026): las mismas de «La caja que se estira», la mesa plana que salió; así los
    // casos guardados allá se mudan aquí sin recortarse (nucleo/avance.js, mesaCajaRutasRM).
    controles: [
      { id: 'a', etiqueta: 'Ancho', color: 'c-o', min: 1, max: 4, paso: 1, inicio: 1, decimales: 0 },
      { id: 'b', etiqueta: 'Alto', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'c', etiqueta: 'Fondo', color: 'c-o', min: 1, max: 2, paso: 1, inicio: 1, decimales: 0 },
      { id: 'k', etiqueta: 'Ruta', color: 'c-o', min: 1, max: 12, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: val => ({ datos: datosCaja3d(val), estado: {} }),
    lectura: val => [`Ruta ${nRuta(val)} de ${rutasLista(val).length}: ${rutaDe(val).split('').map(d => NOMBRE_PASO[d]).join(', ')}`].map(t => (Kit.palabras(t) <= 12 ? t : `Ruta ${nRuta(val)} de ${plural(rutasLista(val).length, 'ruta mínima', 'rutas mínimas')}`)),
    // Retos: las rutas se cuentan en la misma lista que se dibuja (rutasDe), no con la fórmula.
    invitaciones: [
      { texto: 'En el cubo, busca la ruta: primero al fondo, luego arriba, al final a la derecha.',
        logrado: val => val.a === 1 && val.b === 1 && val.c === 1 && rutaDe(val) === 'yzx',
        bien: 'Tres pasos distintos se ordenan de 3! = 6 maneras: esta es una.',
        pista: 'Caja 1 × 1 × 1: cambia la ruta hasta leer «fondo, arriba, derecha».' },
      { texto: 'Arma una caja con exactamente 30 rutas mínimas.',
        logrado: val => rutasLista(val).length === 30,
        bien: 'Con 2, 2 y 1: 5! / (2! · 2!) = 30. También con 4, 1 y 1.',
        pista: 'Prueba con dos medidas iguales a 2.' },
      { texto: 'Busca una ruta que suba hasta arriba antes de dar otro paso.',
        logrado: val => val.b >= 2 && rutaDe(val).startsWith('z'.repeat(val.b)),
        bien: 'Toda la subida primero: después solo queda moverse por el techo.',
        pista: 'Con alto 2, ancho 1 y fondo 1, busca la ruta que empieza con dos «arriba».' },
      { texto: 'Guarda dos rutas distintas de la misma caja.',
        logrado: (val, guardados) => guardados.some(x => guardados.some(y => x.a === y.a && x.b === y.b && x.c === y.c && rutaDe(x) !== rutaDe(y))),
        bien: 'Los mismos pasos en otro orden: cada ruta es una permutación.',
        pista: 'Guarda una, mueve solo «Ruta» y guarda otra.' },
    ],
  };

  // ---------- Mesa 5 (17 dic 2026): «El taller de los cubos» ----------
  // Cinco casos sobre una mesa de trabajo, todos con las cuentas de nucleo/espacial3d.js (regla 1): un desarrollo que se
  // pliega y deja ver qué caras quedan opuestas, un dado que rueda y deja en cada casilla el número de arriba, un cubo
  // pintado que se separa en cubitos, un cubo que suelta la capa que se ve y una caja de acrílico que abre su tapa para
  // que el camino de la hormiga quede recto. El control t avanza solo (pliega, rueda, separa, levanta, abre).
  // Colores (regla 4): lo elegido y lo que se ve, naranja (c-o); su pareja, lo oculto y la partida, turquesa (c-i); lo
  // que choca, carmín (c-h).
  const CASOS_T = [['plegar', 'Plegar'], ['dado', 'Dado'], ['pintado', 'Pintado'], ['esquina', 'Esquina'], ['hormiga', 'Hormiga']];
  const suave = t => { const x = Math.max(0, Math.min(1, (t - 0.08) / 0.84)); return x * x * (3 - 2 * x); };
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t });
  const CARAS_TXT = k => (k === 1 ? 'cara' : 'caras');
  // Plegar
  const plegado = v => ES.plegar(ES.DESARROLLOS[v.n - 1].cuadros);
  const chocan = r => r.normales.map((x, i) => r.normales.findIndex((y, j) => j !== i && y.join() === x.join()) >= 0);
  function datosPlegar(v) {
    const D = ES.DESARROLLOS[v.n - 1], r = ES.plegar(D.cuadros), fr = suave(v.t), q = r.pose(fr), elegida = v.k - 1;
    const ch = chocan(r), op = r.cierra ? r.opuesta[elegida] : -1;
    const tono = i => (ch[i] ? 'h' : i === elegida ? 'o' : i === op ? 'i' : 'papel');
    const marcas = q.map((p, i) => {
      const c = [0, 1, 2].map(j => (p[0][j] + p[2][j]) / 2), u = p[1].map((x, j) => x - p[0][j]), w = p[3].map((x, j) => x - p[0][j]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];   // hacia arriba en el plano
      const s = 0.16 * (1 - 2 * fr);
      return { p: c.map((x, j) => x + n[j] * s), texto: ES.LETRAS[i], color: ch[i] ? 'c-h' : i === elegida ? 'c-o' : i === op ? 'c-i' : undefined };
    });
    const cols = Math.max(...D.cuadros.map(x => x[0])) + 1, filas = Math.max(...D.cuadros.map(x => x[1])) + 1;
    return { marco: { mn: [0, 0, 0], mx: [cols, filas, 1.6] }, caras: q.map((p, i) => ({ p, tono: tono(i) })), marcas, vista: { giro: -20, inclinacion: 40 },
      alt: `Desarrollo de seis cuadros (${D.nombre}) plegado al ${Math.round(fr * 100)} %. ${r.cierra ? `Caras opuestas: ${parejas(r)}.` : 'No arma un cubo: dos caras chocan.'}` };
  }
  const parejas = r => r.opuesta.map((j, i) => (i < j ? `${ES.LETRAS[i]} y ${ES.LETRAS[j]}` : '')).filter(Boolean).join(', ');
  function lecturaPlegar(v) {
    const r = plegado(v), e = v.k - 1;
    if (!r.cierra) { const ch = chocan(r).map((x, i) => (x ? ES.LETRAS[i] : '')).filter(Boolean); return [`Desarrollo ${v.n}: `, dH(`${ch.join(' y ')} chocan`), ', no arma un cubo']; }
    const otras = r.opuesta.map((j, i) => (i < j && i !== e && j !== e ? `${ES.LETRAS[i]}–${ES.LETRAS[j]}` : '')).filter(Boolean).join(', ');
    return [`Desarrollo ${v.n}: `, dO(ES.LETRAS[e]), ' queda frente a ', dI(ES.LETRAS[r.opuesta[e]]), `; también ${otras}`];
  }
  // Dado
  const pasosDado = v => ES.CAMINOS[v.k - 1].pasos.slice(0, v.n);
  function datosDado(v) {
    const pasos = pasosDado(v), s = v.n * Math.min(1, v.t / 0.9), r = ES.rodar(pasos, s), cas = ES.casillas(pasos), hechos = Math.floor(s + 1e-9);
    const xs = cas.map(c => c[0]), ys = cas.map(c => c[1]);
    return {
      marco: { mn: [Math.min(...xs), Math.min(...ys), 0], mx: [Math.max(...xs) + 1, Math.max(...ys) + 1, 1.4] },
      dado: { centro: r.centro, matriz: r.matriz, puntos: ES.DADO0 },
      baldosas: cas.map((c, i) => ({ p: c, tono: i === 0 ? 'i2' : 'o2', ver: i <= hechos })),
      marcas: cas.map((c, i) => ({ p: [c[0] + 0.5, c[1] + 0.02, 0.05], texto: String(ES.rodar(pasos, i).arriba), color: i === 0 ? 'c-i' : 'c-o', ver: i <= hechos })),
      vista: { giro: -24, inclinacion: 38 },
      alt: `Un dado común rueda ${plural(v.n, 'vuelco', 'vuelcos')} (camino ${ES.CAMINOS[v.k - 1].nombre}). En cada casilla queda escrito el número de arriba; al final, ${ES.rodar(pasos, v.n).arriba}.`,
    };
  }
  const finalDado = v => ES.rodar(pasosDado(v), v.n);
  // Pintado
  const LUGAR = { 3: 'en las esquinas', 2: 'en las aristas', 1: 'en las caras' };
  function datosPintado(v) {
    const P = ES.pintado(v.n), sep = 0.9 * suave(v.t), n = v.n, m = (n - 1) / 2;
    const centro = p => [p[0] + 0.5 + (p[0] - m) * sep, p[1] + 0.5 + (p[1] - m) * sep, p[2] + 0.5 + p[2] * sep];
    const cubitos = P.celdas.map(c => ({ c: centro(c.p), caras: c.pintadas.map(x => (x ? 'o' : c.k === 0 ? 'i2' : 'papel')), tenue: n > 1 && c.k !== 0 && c.k !== v.k }));
    // El cubito que lleva el rótulo: de los de su clase, el de más arriba y más al frente (el primero de la lista quedaba
    // abajo, y su rótulo caía dentro del cubo, encima del de «0 caras»).
    const deClase = P.celdas.filter(c => c.k === (n === 1 ? 6 : v.k)).sort((p, q) => q.p[2] - p.p[2] || p.p[1] - q.p[1] || q.p[0] - p.p[0]);
    const rep = deClase[0], dentro = P.celdas.find(c => c.k === 0);
    const marcas = [];
    // Si la clase elegida no tiene cubitos (lado 2: ninguno con 1 cara), el rótulo va arriba del cubo y dice 0.
    if (rep) marcas.push({ p: centro(rep.p).map((x, i) => x + (i === 2 ? 0.62 : 0)), texto: `${rep.k} ${CARAS_TXT(rep.k)}: ${P.porClase[rep.k]}`, color: 'c-o' });
    else marcas.push({ p: [n / 2, n / 2, n + (n - 1) * sep + 0.4], texto: `${v.k} ${CARAS_TXT(v.k)}: 0`, color: 'c-o' });
    if (dentro) marcas.push({ p: centro(dentro.p), texto: `0 caras: ${P.porClase[0]}`, color: 'c-i' });
    const lo = 0.5 - (n - 1) * 0.45 - 0.5, hi = n + (n - 1) * 0.45;
    return { marco: { mn: [lo, lo, 0], mx: [hi, hi, n + (n - 1) * 0.9] }, cubitos, marcas, vista: { giro: -30, inclinacion: 26 },
      alt: `Cubo de lado ${n} pintado por fuera y cortado en ${n ** 3} cubitos: ${[3, 2, 1, 0].map(k => `${P.porClase[k]} con ${k} ${CARAS_TXT(k)} pintadas`).join(', ')}.` };
  }
  function lecturaPintado(v) {
    const P = ES.pintado(v.n);
    if (v.n === 1) return ['1³ = 1: el único cubito tiene ', dO('6 caras pintadas')];
    return [`${v.n}³ = ${v.n ** 3}: `, dO(`${P.porClase[v.k]} con ${v.k} ${v.k === 1 ? 'cara pintada' : 'caras pintadas'}`), `, ${LUGAR[v.k]}`];
  }
  // Esquina
  const DESDE = { 1: 'De frente', 2: 'De frente y de lado', 3: 'Desde la esquina' };
  function datosEsquina(v) {
    const E3 = ES.esquina(v.n, v.k), n = v.n, L = 1.25 * suave(v.t);
    const dir = p => { const d = [0, 0, 0], l = [p[1] === 0, p[0] === n - 1, p[2] === n - 1]; if (l[0]) d[1] -= 1; if (v.k >= 2 && l[1]) d[0] += 1; if (v.k >= 3 && l[2]) d[2] += 1; const s = Math.hypot(...d) || 1; return d.map(x => x / s); };
    const centro = c => { const d = c.visto ? dir(c.p) : [0, 0, 0]; return c.p.map((x, i) => x + 0.5 + d[i] * L); };
    const cubitos = E3.celdas.map(c => ({ c: centro(c), tono: c.visto ? 'o' : 'i' }));
    // Rótulos separados: «se ven» delante y abajo de la capa que se levanta; «ocultos», encima de lo que queda.
    const vis = E3.celdas.filter(c => c.visto), oc = E3.celdas.filter(c => !c.visto);
    const medio = cs => [0, 1].map(i => cs.reduce((s, c) => s + c.p[i] + 0.5, 0) / cs.length);
    const mv = medio(vis), frente = Math.min(...vis.map(c => centro(c)[1]));
    const marcas = [{ p: [mv[0], frente - 0.6, 0.3], texto: `se ven ${E3.vistos}`, color: 'c-o' }];
    if (oc.length) { const mo = medio(oc); marcas.push({ p: [mo[0], mo[1], Math.max(...oc.map(c => c.p[2])) + 1.35], texto: `ocultos ${E3.ocultos}`, color: 'c-i' }); }
    return { marco: { mn: [0, -1.3, 0], mx: [n + 1.3, n, n + 1.3] }, cubitos, marcas, vista: { giro: -30, inclinacion: 26 },
      alt: `Cubo de lado ${n} hecho de ${n ** 3} cubitos. ${DESDE[v.k]} se ven ${E3.vistos}; quedan ocultos ${E3.ocultos}.` };
  }
  function lecturaEsquina(v) {
    const E3 = ES.esquina(v.n, v.k);
    return [`${DESDE[v.k]} se ven `, dO(String(E3.vistos)), ` de ${v.n ** 3}; ocultos `, dI(v.k === 3 && v.n > 1 ? `${v.n - 1}³ = ${E3.ocultos}` : String(E3.ocultos))];
  }
  // Hormiga
  const cajaH = v => [v.n, 1, 2];
  function datosHormiga(v) {
    const H = ES.hormiga(cajaH(v), v.k), fr = suave(v.t), P = H.pose(fr), [a, b, c] = H.dims;
    const CARAS = { frente: [[0, 0, 0], [a, 0, 0], [a, 0, c], [0, 0, c]], atras: [[0, b, 0], [a, b, 0], [a, b, c], [0, b, c]],
      izquierda: [[0, 0, 0], [0, b, 0], [0, b, c], [0, 0, c]], derecha: [[a, 0, 0], [a, b, 0], [a, b, c], [a, 0, c]], techo: [[0, 0, c], [a, 0, c], [a, b, c], [0, b, c]] };
    const tapa = H.caras[1].map(p => p.join()).sort().join(';');
    const fijas = Object.values(CARAS).filter(q => q.map(p => p.join()).sort().join(';') !== tapa);
    const caras = fijas.map(p => ({ p, tono: 'papel' })).concat([{ p: P.cara2, tono: 'o2' }]);
    // La hormiga avanza por el camino con el mismo t: primera cara, cruce y la tapa que se abre.
    const l1 = Math.hypot(...H.cruce), l2 = Math.hypot(...P.B.map((x, i) => x - P.cruce[i])), s = v.t * (l1 + l2);
    const hor = s <= l1 ? H.cruce.map(x => x * s / l1) : P.cruce.map((x, i) => x + (P.B[i] - x) * (s - l1) / l2);
    const abierta = Math.max(...H.pose(1).cara2.flat().map(Math.abs)), lim = H.pose(1).cara2;
    return {
      marco: { mn: [0, 0, 0].map((x, i) => Math.min(x, ...lim.map(p => p[i]))), mx: [a, b, c].map((x, i) => Math.max(x, ...lim.map(p => p[i]), abierta * 0)) },
      caras, vidrio: true,
      tramos: [{ de: H.A, a: H.cruce, color: 'c-o' }, { de: P.cruce, a: P.B, color: 'c-o' }],
      marcas: [{ p: [-0.2, -0.2, 0.15], texto: 'A', color: 'c-i' }, { p: P.B.map(x => x + 0.18), texto: 'B', color: 'c-o' },
        { p: P.B.map((x, i) => (x + P.cruce[i]) / 2 + (i === 2 ? 0.25 : 0)), texto: `√${H.largo2}`, color: 'c-o' }],
      hormiga: hor, vista: { giro: -34, inclinacion: 24 },
      alt: `Caja de ${a} × ${b} × ${c}. La hormiga va de A a B por la ruta ${v.k}, que mide √${H.largo2}; abierta la tapa, el camino es una recta.`,
    };
  }
  function lecturaHormiga(v) {
    const H = ES.hormiga(cajaH(v), v.k), m = Math.min(...H.rutas);
    return [`Ruta ${v.k}: `, dO(`√${H.largo2} ≈ ${f(H.largo)}`), H.mejor.includes(v.k) ? ', la más corta' : `; la más corta mide √${m}`];
  }
  const DATOS_T = { plegar: datosPlegar, dado: datosDado, pintado: datosPintado, esquina: datosEsquina, hormiga: datosHormiga };
  const LECTURA_T = {
    plegar: lecturaPlegar, pintado: lecturaPintado, esquina: lecturaEsquina, hormiga: lecturaHormiga,
    dado: v => [`Tras ${plural(v.n, 'vuelco', 'vuelcos')}, arriba queda el `, dO(String(finalDado(v).arriba)), `; abajo, el ${finalDado(v).abajo}`],
  };
  const mejorH = v => ES.hormiga(cajaH(v), v.k).mejor.includes(v.k);
  const mesaTaller3d = {
    id: 'taller-de-cubos', titulo: 'El taller de los cubos', pieza: 'rm-taller-3d',
    consigna: 'Elige un caso y gira la mesa. «Número» cambia el desarrollo, los vuelcos o el tamaño; «Elige», la cara, el camino o la ruta.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: CASOS_T.map(([valor, texto]) => ({ valor, texto })) },
      { id: 'n', etiqueta: 'Número', color: 'c-o', min: 1, max: 6, paso: 1, inicio: 3, decimales: 0 },
      { id: 'k', etiqueta: 'Elige', color: 'c-o', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 't', etiqueta: 'Avance', min: 0, max: 1, paso: 0.02, inicio: 0, decimales: 2, auto: { velocidad: 0.22, modo: 'rebota' } },
    ],
    dibujo: v => ({ datos: DATOS_T[v.caso](v), estado: {} }),
    lectura: v => LECTURA_T[v.caso](v),
    // Retos: todo lo comprueba el mismo motor que dibuja (nucleo/espacial3d.js).
    invitaciones: [
      { texto: 'Busca el desarrollo de seis cuadros que no arma un cubo.',
        logrado: v => v.caso === 'plegar' && !plegado(v).cierra,
        bien: 'Dos cuadros quieren ser la misma tapa: no todo grupo de seis cuadros se cierra.',
        pista: 'Caso Plegar: recorre los números y mira qué caras se ponen rojas.' },
      { texto: 'Haz que el dado vuelva a su casilla de partida con otra cara arriba.',
        logrado: v => v.caso === 'dado' && finalDado(v).casilla.join() === '0,0' && v.n > 0 && finalDado(v).arriba !== ES.DADO0.arriba,
        bien: 'Volvió al mismo lugar, pero girado: cada vuelco se acumula aunque el camino se cierre.',
        pista: 'Caso Dado, camino 3 (la vuelta), con 4 vuelcos.' },
      { texto: 'Corta un cubo que tenga 24 cubitos con 2 caras pintadas y míralos.',
        logrado: v => v.caso === 'pintado' && v.k === 2 && ES.pintado(v.n).porClase[2] === 24,
        bien: 'Cada una de las 12 aristas deja n − 2 cubitos con 2 caras: 12 · 2 = 24.',
        pista: 'Caso Pintado, Elige en 2, y sube el número hasta que la lectura diga 24.' },
      { texto: 'Desde la esquina, haz que se vean más de 50 cubitos.',
        logrado: v => v.caso === 'esquina' && v.k === 3 && ES.esquina(v.n, 3).vistos > 50,
        bien: 'Los ocultos forman otro cubo, de un cubito menos por lado: n³ − (n − 1)³.',
        pista: 'Caso Esquina, Elige en 3, y sube el número.' },
      { texto: 'Guarda dos cajas de la hormiga donde la ruta más corta sea distinta.',
        logrado: (v, guardados) => guardados.some(x => x.caso === 'hormiga' && mejorH(x) && guardados.some(y => y.caso === 'hormiga' && mejorH(y) && y.k !== x.k)),
        bien: 'Gana la ruta que deja sola la medida más larga de la caja.',
        pista: 'Caso Hormiga: con número 1 gana una ruta; con número 3, otra. Guarda cada una.' },
    ],
  };

  return {
    unidad: 'razonamiento-matematico.rutas-y-visualizacion-espacial',
    version: '0.3.0',
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-tablero.js', '/nucleo/kit/piezas/rm-plano.js', '/plantillas/cubitos-pintados/motor.js', '/nucleo/kit/piezas/rm-cubitos-3d.js',
      '/nucleo/espacial3d.js', '/nucleo/kit/piezas/rm-taller-3d.js'],
    // Laboratorio: tres mesas 3D (el taller de los cubos con sus cinco casos, la pila que gira con sus vistas en las
    // paredes y la caja que gira con una ruta), dos cruces cerrados que se arrastran y la pila que se arma casilla por
    // casilla con sus vistas calculadas. «La caja que se estira» (caja-que-crece, plana) salió el 17 dic: el tope es de
    // cinco mesas y «La caja que gira» cuenta lo mismo en 3D.
    // Glosario: los términos que esta unidad estrena en el curso (los demás vienen de unidades anteriores).
    glosario: [
      { termino: 'ruta mínima', formas: ['ruta mínima', 'rutas mínimas'],
        def: 'Camino entre dos puntos sin pasos de más: cada paso acerca a la llegada y ninguno retrocede.',
        ejemplo: 'En un cubo, de una esquina a la opuesta: 3 aristas, y hay 6 caminos así.', ver: ['arista'] },
      { termino: 'principio de adición',
        def: 'Si algo pasa de un modo o de otro, sin casos en común, el total es la suma de ambos.',
        ejemplo: 'Llegan 3 rutas por la izquierda y 3 por abajo: al cruce llegan 6.', ver: ['ruta mínima'] },
      { termino: 'factorial', simbolo: 'n!',
        def: 'Producto de los enteros desde 1 hasta un número. Cuenta las maneras de ordenar objetos todos distintos.',
        ejemplo: '4! = 4 · 3 · 2 · 1 = 24.', ver: ['permutación con repetición'] },
      { termino: 'permutación con repetición', formas: ['permutación con repetición', 'permutaciones con repetición'],
        def: 'Manera de ordenar objetos cuando algunos son iguales: cambiar de lugar dos iguales no da un orden nuevo.',
        ejemplo: 'Con A, A y B: AAB, ABA, BAA. Son 3! / 2! = 3.', ver: ['factorial'] },
      { termino: 'arista',
        def: 'Segmento del borde de un cuerpo donde se juntan dos de sus caras.',
        ejemplo: 'Un cubo tiene 12: 4 arriba, 4 abajo y 4 de pie.', ver: ['sólido'] },
      { termino: 'sólido',
        def: 'Cuerpo con largo, ancho y alto, que ocupa lugar en el espacio, como un cubo o una pila de cubitos.',
        ver: ['vista'] },
      { termino: 'vista', formas: ['vista de frente', 'vista de lado', 'vista', 'vistas'],
        def: 'Dibujo plano de lo que se ve de un cuerpo mirado de frente, de costado o desde arriba.',
        ejemplo: 'Tres torres de 2, 3 y 1 cubitos en fila: de frente se ve 2, 3, 1.', ver: ['vista de planta', 'sólido'] },
      { termino: 'vista de planta', formas: ['vista de planta', 'planta'],
        def: 'Lo que se ve de un cuerpo mirado desde arriba: dice qué casillas del piso están ocupadas.',
        ver: ['vista'] },
      { termino: 'desarrollo', formas: ['desarrollo', 'desarrollos'],
        def: 'Figura plana de cuadros unidos por sus lados que, doblada por esas uniones, arma un cuerpo como el cubo.',
        ejemplo: 'Una cruz de seis cuadros se dobla y cierra un cubo.', ver: ['caras opuestas'] },
      { termino: 'dodecaedro',
        def: 'Cuerpo de 12 caras iguales; cada cara es un pentágono regular.',
        ejemplo: 'Tiene 20 vértices y 30 aristas: 20 − 30 + 12 = 2.', ver: ['arista'] },
      { termino: 'ciclo hamiltoniano', formas: ['ciclo hamiltoniano', 'ciclos hamiltonianos'],
        def: 'Recorrido que pasa una sola vez por cada punto de una red y termina en el punto de partida.',
        ver: ['dodecaedro'] },
    ],
    laboratorio: [mesaTaller3d, mesaPila3d, mesaCaja3d, mesaCierres, mesaPila],
    historia: {
      texto: 'En 1857, William Hamilton presentó el juego icosiano: recorrer las aristas de un dodecaedro visitando cada vértice una vez y volver al inicio: un ciclo hamiltoniano. Es otra pregunta que la de Euler, que pide pasar una vez por cada arista. Leer qué prohíbe repetir una consigna cambia el problema.',
      pregunta: '¿Qué no se puede repetir: puntos o caminos?',
      fuente: { titulo: 'Hamilton, The Icosian Calculus · Trinity College Dublin', url: 'https://www.maths.tcd.ie/pub/HistMath/People/Hamilton/Icosian/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'taller-de-cubos': ['vistas', 'rutas-en-el-espacio'],
      'pila-que-gira': ['vistas'],
      'caja-que-gira': ['rutas-en-el-espacio'],
      'dos-cierres': ['rutas-en-el-plano'],
      'arma-la-pila': ['vistas'],
    },
    ideas: [plano, espacio, vistas],
  };
});
