/*
 * Generador «Rectas y planos en el espacio»: la práctica de las seis ideas de geometria.geometria-del-espacio
 * (contenido/teoria/geometria/geometria-del-espacio.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['geo-rectas-planos']) y en Node (require). Propuesta: docs/etapa16/propuesta-geometria.md.
 * Etapa 16: la unidad no tenía práctica por idea (solo la escena plantillas/geometria-espacio, que queda para rehacer).
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   recta-perpendicular   cable (1): el cable de un mástil · altura (2): la altura desde el cable · iguales (3): el punto
 *                         a igual distancia de los vértices de un triángulo rectángulo
 *   proyeccion-y-angulo   sombra (1): la proyección con Pitágoras · alto (2): la altura con un ángulo notable ·
 *                         tramo (3): un cable entre dos alturas
 *   tres-perpendiculares  borde (1): del foco al borde · pie (2): del pie a la recta · hip (3): a la hipotenusa
 *   diedro                tapa (1): la altura del borde de una tapa · arista (2): un punto entre dos paredes ·
 *                         plano (3): el diedro desde dos distancias
 *   rectas-cruzadas       dist (1): dos cables horizontales · angulo (2): dos rectas de un cubo · caja (3): la arista y
 *                         la diagonal de la base de una caja
 *   triedro               mayor (1): la mayor tercera cara entera · cuenta (2): cuántos valores enteros ·
 *                         mult (3): caras proporcionales
 * Todos se resuelven con el texto (sin figura) y dan un número: sin raíces, para que cada error tenga su valor exacto.
 *
 * Datos (contrato, punto 13): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE-ESP1 a
 * GE-ESP12 (hipótesis de la etapa 16) de docs/investigacion/geometria-ideas-erroneas.md. Cada explicación dice qué es el
 * valor que dio el alumno. Cuentas comprobadas aparte (casos.json, «verificacion») y en generador.test.js, que rehace
 * cada respuesta leyendo el enunciado, con coordenadas o por fuerza bruta.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-rectas-planos';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const er = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: 'hipotesis', fuente: GE });
  const r2 = x => Math.round(x * 100) / 100;
  const TERNAS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [20, 21, 29], [10, 24, 26]];
  const D = {
    perp: 'Una recta perpendicular a un plano forma 90° con toda recta del plano que pasa por su pie.',
    pit: 'Teorema de Pitágoras: en un triángulo rectángulo, hipotenusa² = cateto² + cateto².',
    circ: 'El punto a igual distancia de los tres vértices de un triángulo rectángulo es el punto medio de su hipotenusa.',
    proy: 'La proyección de un punto sobre un plano es el pie de la perpendicular que baja desde él.',
    ang: 'El ángulo de una recta con un plano es el que forma con su proyección sobre ese plano.',
    t30: 'Triángulo rectángulo de 30° y 60°: sus lados miden k, k√3 y 2k (k frente a 30°).',
    t37: 'Triángulo rectángulo de 37° y 53°: sus lados miden 3k, 4k y 5k (3k frente a 37°).',
    tres: 'Tres perpendiculares: si PA ⊥ plano y AB ⊥ ℓ, con ℓ en el plano y B en ℓ, entonces PB ⊥ ℓ.',
    drec: 'La distancia de un punto a una recta se mide por la perpendicular.',
    alt: 'En un triángulo rectángulo, la altura sobre la hipotenusa mide cateto · cateto ÷ hipotenusa.',
    die: 'Un diedro se mide con su ángulo plano: dos rayos perpendiculares a la arista, uno en cada cara, desde un mismo punto.',
    dcara: 'La distancia de un punto a un plano se mide por la perpendicular al plano.',
    cruzA: 'Ángulo entre dos rectas cruzadas: el que forma una de ellas con una paralela a la otra que la corta.',
    cruzD: 'Distancia entre dos rectas cruzadas: el largo del segmento perpendicular a las dos.',
    equi: 'En un triángulo equilátero, cada ángulo mide 60°; la diagonal de un cuadrado forma 45° con sus lados.',
    tri1: 'En un triedro, cada cara es menor que la suma de las otras dos.',
    tri2: 'En un triedro, las tres caras suman menos de 360°.',
  };
  const terna = rng => { const [x, y, z] = rng.elegir(TERNAS); return rng.entero(0, 1) ? [x, y, z] : [y, x, z]; };

  // ---------- Idea 1 ----------
  function cable(rng) {
    const [a, b, c] = terna(rng);
    return { enunciado: [`Un mástil vertical de ${a} m tiene un cable que va de su punta a una estaca del piso, a ${b} m de su pie.`], pregunta: ['¿Cuánto mide el cable?'], datos: [D.perp, D.pit], valor: c, u: 'm',
      errores: [er('GE-ESP6', a + b, `${a + b} m es ir por el pie: el cable va derecho y es más corto. Se suman los cuadrados, no los largos.`),
        er('GE-ESP6', r2(Math.sqrt(Math.abs(a * a - b * b))), 'Restar los cuadrados da un cateto. El cable es la hipotenusa: se suman.'),
        er('GE-ESP5', Math.max(a, b), `${Math.max(a, b)} m es un cateto. El cable va inclinado y mide más que cualquiera de los dos.`),
        er('GE-ESP6', r2((a + b) / 2), 'El promedio de los catetos no mide nada en el triángulo.')],
      solucion: [['El mástil forma 90° con el piso: el cable es la hipotenusa.'], [`√(${a}² + ${b}²) = `, v('x', `${c} m`), '.']], _datos: { tipo: 'cable', idea: 'recta-perpendicular', nivel: 1 } };
  }
  function altura(rng) {
    const [a, b, c] = terna(rng);
    return { enunciado: [`Un cable de ${c} m une la punta de una antena vertical con un punto del techo plano donde está parada, a ${b} m de su pie.`], pregunta: ['¿Cuánto mide la antena?'], datos: [D.perp, D.pit], valor: a, u: 'm',
      errores: [er('GE-ESP6', c - b, `Se restan los cuadrados, no los largos: ${c} − ${b} no es la altura.`),
        er('GE-ESP6', r2(Math.hypot(c, b)), 'El cable ya es la hipotenusa: para un cateto, los cuadrados se restan.'),
        er('GE-ESP5', c, `${c} m es el cable, que va inclinado. La antena es un cateto y mide menos.`),
        er('GE-ESP5', b, `${b} m es la distancia del pie al punto del techo, no la altura de la antena.`)],
      solucion: [['La antena es un cateto; el cable, la hipotenusa.'], [`√(${c}² − ${b}²) = `, v('x', `${a} m`), '.']], _datos: { tipo: 'altura', idea: 'recta-perpendicular', nivel: 2 } };
  }
  const IGUALES = [[6, 8, 13, 12], [12, 16, 26, 24], [18, 24, 17, 8], [18, 24, 25, 20], [18, 24, 39, 36], [24, 32, 25, 15], [24, 32, 29, 21], [30, 40, 65, 60]];
  function iguales(rng) {
    const [x, y, c, h] = rng.elegir(IGUALES), z = Math.hypot(x, y);
    return { enunciado: [`Un punto P está a ${c} cm de cada vértice de un triángulo rectángulo de catetos ${x} cm y ${y} cm.`], pregunta: ['¿A qué distancia está P del plano del triángulo?'], datos: [D.perp, D.pit, D.circ], valor: h, u: 'cm',
      errores: [er('GE-ESP6', c > z ? r2(Math.sqrt(c * c - z * z)) : NaN, `El pie de P está en el punto medio de la hipotenusa: a ${z / 2} cm de cada vértice, no a ${z} cm.`),
        er('GE-ESP6', c - z / 2, 'Se restan los cuadrados, no los largos.'),
        er('GE-ESP5', z / 2, `${z / 2} cm es la distancia del pie de P a cada vértice. Falta subir hasta P con Pitágoras.`),
        er('GE-ESP6', c > x ? r2(Math.sqrt(c * c - x * x)) : NaN, 'Eso pone el pie de P en un vértice. El pie está a igual distancia de los tres: en el punto medio de la hipotenusa.')],
      solucion: [[`La hipotenusa mide ${z} cm; el pie de P está a ${z / 2} cm de cada vértice.`], [`√(${c}² − ${z / 2}²) = `, v('x', `${h} cm`), '.']], _datos: { tipo: 'iguales', idea: 'recta-perpendicular', nivel: 3 } };
  }
  // ---------- Idea 2 ----------
  function sombra(rng) {
    const [h, pr, c] = terna(rng);
    return { enunciado: [`Una viga de ${c} m se apoya en el piso por un extremo; el otro extremo queda a ${h} m de altura.`], pregunta: ['¿Cuánto mide la proyección de la viga sobre el piso?'], datos: [D.proy, D.pit], valor: pr, u: 'm',
      errores: [er('GE-ESP3', c, `${c} m es la viga. Su proyección es un cateto y mide menos.`),
        er('GE-ESP6', c - h, 'Se restan los cuadrados, no los largos.'),
        er('GE-ESP6', r2(Math.hypot(c, h)), 'La viga ya es la hipotenusa: para la proyección, los cuadrados se restan.'),
        er('GE-ESP5', h, `${h} m es la altura del extremo, no la proyección.`)],
      solucion: [['Viga, altura y proyección arman un triángulo rectángulo.'], [`√(${c}² − ${h}²) = `, v('x', `${pr} m`), '.']], _datos: { tipo: 'sombra', idea: 'proyeccion-y-angulo', nivel: 1 } };
  }
  function alto(rng) {
    const th = rng.elegir([30, 37, 53]), k = rng.entero(2, 9), L = th === 30 ? 2 * k : 5 * k, x = th === 30 ? k : th === 37 ? 3 * k : 4 * k, otro = th === 30 ? r2(k * Math.sqrt(3)) : th === 37 ? 4 * k : 3 * k;
    return { enunciado: [`Una rampa recta de ${L} m forma ${th}° con el piso.`], pregunta: ['¿A qué altura llega su extremo alto?'], datos: [D.ang, th === 30 ? D.t30 : D.t37], valor: x, u: 'm',
      errores: [er('GE-ESP4', otro, `${f(otro)} m es el otro cateto: la proyección, que está junto al ángulo de ${th}°.`),
        er('GE-ESP3', L, `${L} m es la rampa entera, la hipotenusa. La altura es un cateto.`),
        er('GE-ESP4', th === 30 ? r2(L / 3) : L / 2, 'La altura sale de los lados del triángulo notable de ese ángulo, no de otra fracción de la rampa.'),
        er('GE-ESP7', r2(L * th / 90), 'La altura no se reparte en proporción al ángulo.')],
      solucion: [[`La rampa es la hipotenusa del triángulo notable de ${th}°; la altura está frente a ese ángulo.`], [v('x', `${x} m`), '.']], _datos: { tipo: 'alto', idea: 'proyeccion-y-angulo', nivel: 2 } };
  }
  function tramo(rng) {
    const [h, pr, c] = terna(rng), h0 = rng.entero(1, 6);
    return { enunciado: [`Un cable recto de ${c} m une dos puntos que están a ${h0} m y a ${h0 + h} m de altura sobre el piso.`], pregunta: ['¿Cuánto mide la proyección del cable sobre el piso?'], datos: [D.proy, D.pit], valor: pr, u: 'm',
      errores: [er('GE-ESP5', c > h0 + h ? r2(Math.sqrt(c * c - (h0 + h) ** 2)) : NaN, `El cable no baja hasta el piso: sube solo ${h} m, la diferencia de alturas.`),
        er('GE-ESP6', c - h, `Tomar la diferencia de alturas está bien, pero se restan los cuadrados.`),
        er('GE-ESP3', c, `${c} m es el cable. Su proyección mide menos.`),
        er('GE-ESP6', r2(Math.hypot(c, h)), 'El cable ya es la hipotenusa: los cuadrados se restan.')],
      solucion: [[`El cable sube ${h0 + h} − ${h0} = ${h} m.`], [`√(${c}² − ${h}²) = `, v('x', `${pr} m`), '.']], _datos: { tipo: 'tramo', idea: 'proyeccion-y-angulo', nivel: 3 } };
  }
  // ---------- Idea 3 ----------
  function borde(rng) {
    const [h, d, c] = terna(rng);
    return { enunciado: [`Un foco está en la punta de un poste vertical de ${h} m. El pie del poste está a ${d} m del borde recto de una pista, medidos en perpendicular al borde.`], pregunta: ['¿A qué distancia está el foco del borde?'], datos: [D.tres, D.drec, D.pit], valor: c, u: 'm',
      errores: [er('GE-ESP5', h, `${h} m es la altura del foco sobre el piso. El borde está corrido ${d} m.`),
        er('GE-ESP6', h + d, 'La altura y el tramo del piso forman un ángulo recto: se suman sus cuadrados.'),
        er('GE-ESP6', r2(Math.sqrt(Math.abs(h * h - d * d))), 'Lo pedido es la hipotenusa: los cuadrados se suman.'),
        er('GE-ESP5', d, `${d} m es la distancia del pie al borde. El foco está en alto.`)],
      solucion: [['Por las tres perpendiculares, la distancia es la hipotenusa.'], [`√(${h}² + ${d}²) = `, v('x', `${c} m`), '.']], _datos: { tipo: 'borde', idea: 'tres-perpendiculares', nivel: 1 } };
  }
  function pie(rng) {
    const [h, d, c] = terna(rng);
    return { enunciado: [`Un punto P está a ${c} cm de una recta ℓ de un plano y a ${h} cm del plano.`], pregunta: ['¿A qué distancia de ℓ está el pie de la perpendicular trazada desde P al plano?'], datos: [D.tres, D.drec, D.pit], valor: d, u: 'cm',
      errores: [er('GE-ESP6', c - h, 'Se restan los cuadrados y después se saca la raíz.'),
        er('GE-ESP6', r2(Math.hypot(c, h)), `Los ${c} cm ya son la hipotenusa: el pie está más cerca de ℓ que P.`),
        er('GE-ESP5', c, `${c} cm es la distancia desde P. El pie queda más cerca de ℓ.`),
        er('GE-ESP5', h, `${h} cm es la distancia de P al plano, no la del pie a la recta.`)],
      solucion: [['El tramo del pie a ℓ es un cateto del triángulo.'], [`√(${c}² − ${h}²) = `, v('x', `${d} cm`), '.']], _datos: { tipo: 'pie', idea: 'tres-perpendiculares', nivel: 2 } };
  }
  const HIPS = [[6, 8, 3.6, 6], [6, 8, 6.4, 8], [6, 8, 14, 14.8], [12, 16, 7.2, 12], [12, 16, 12.8, 16], [9, 12, 5.4, 9], [9, 12, 9.6, 12], [15, 20, 9, 15], [15, 20, 5, 13], [15, 20, 16, 20]];
  function hip(rng) {
    const [b, c, h, x] = rng.elegir(HIPS), z = Math.hypot(b, c), a = b * c / z;
    return { enunciado: [`ABC es un triángulo rectángulo en A con catetos de ${b} cm y ${c} cm. PA es perpendicular a su plano y mide ${f(h)} cm.`], pregunta: ['¿Qué distancia hay de P a la hipotenusa BC?'], datos: [D.tres, D.drec, D.pit, D.alt], valor: x, u: 'cm',
      errores: [er('GE-ESP5', a, `${f(a)} cm es la altura del triángulo, de A a BC. Falta subir hasta P.`),
        er('GE-ESP10', r2(Math.hypot(h, b)), 'Eso es PB, que no cruza a BC en ángulo recto.'),
        er('GE-ESP10', r2(Math.hypot(h, c)), 'Eso es PC, que no cruza a BC en ángulo recto.'),
        er('GE-ESP6', r2(h + a), `La altura de ${f(a)} cm y PA forman un ángulo recto: se suman los cuadrados.`)],
      solucion: [[`Desde A, la perpendicular a BC mide ${b} · ${c} ÷ ${z} = ${f(a)} cm.`], [`√(${f(h)}² + ${f(a)}²) = `, v('x', `${f(x)} cm`), '.']], _datos: { tipo: 'hip', idea: 'tres-perpendiculares', nivel: 3 } };
  }
  // ---------- Idea 4 ----------
  function tapa(rng) {
    const th = rng.elegir([30, 37, 53]), k = rng.entero(2, 12), L = th === 30 ? 2 * k : 5 * k, x = th === 30 ? k : th === 37 ? 3 * k : 4 * k, otro = th === 30 ? r2(k * Math.sqrt(3)) : th === 37 ? 4 * k : 3 * k;
    return { enunciado: [`La tapa de una caja está abierta ${th}°. Un punto P de su borde libre está a ${L} cm de la bisagra.`], pregunta: ['¿A qué distancia está P del plano de la boca de la caja?'], datos: [D.die, D.dcara, th === 30 ? D.t30 : D.t37], valor: x, u: 'cm',
      errores: [er('GE-ESP7', otro, `${f(otro)} cm es el cateto junto al ángulo: de la bisagra al pie de P.`),
        er('GE-ESP8', L, `${L} cm es la distancia de P a la bisagra, medida sobre la tapa.`),
        er('GE-ESP7', r2(L * th / 90), `Eso reparte los ${L} cm en proporción al ángulo: la distancia sale del triángulo notable.`),
        er('GE-ESP7', th === 30 ? r2(L / 3) : L / 2, 'Esa fracción no corresponde al triángulo notable de este ángulo.')],
      solucion: [[`En la sección perpendicular a la bisagra, P está frente al ángulo de ${th}°.`], [v('x', `${x} cm`), '.']], _datos: { tipo: 'tapa', idea: 'diedro', nivel: 1 } };
  }
  function arista(rng) {
    const [x, y, z] = terna(rng);
    return { enunciado: [`Dos paredes forman un diedro de 90°. Un punto P del piso está a ${x} dm de una pared y a ${y} dm de la otra.`], pregunta: ['¿A qué distancia está P de la arista donde se juntan las paredes?'], datos: [D.dcara, D.pit], valor: z, u: 'dm',
      errores: [er('GE-ESP6', x + y, 'Las dos distancias forman un ángulo recto: se suman sus cuadrados.'),
        er('GE-ESP8', Math.max(x, y), 'Eso es la distancia a una pared. La arista está más lejos.'),
        er('GE-ESP6', r2(Math.sqrt(Math.abs(x * x - y * y))), 'La distancia a la arista es la hipotenusa: los cuadrados se suman.'),
        er('GE-ESP8', r2((x + y) / 2), 'El promedio de las dos distancias no mide nada en la figura.')],
      solucion: [['Las dos distancias forman 90°; la distancia a la arista es la hipotenusa.'], [`√(${x}² + ${y}²) = `, v('x', `${z} dm`), '.']], _datos: { tipo: 'arista', idea: 'diedro', nivel: 2 } };
  }
  function plano(rng) {
    const th = rng.elegir([30, 37, 53]), k = rng.entero(2, 9), L = th === 30 ? 2 * k : 5 * k, op = th === 30 ? k : th === 37 ? 3 * k : 4 * k;
    return { enunciado: [`Un punto de una cara de un diedro agudo está a ${L} cm de la arista y a ${op} cm de la otra cara.`], pregunta: ['¿Cuánto mide el diedro?'], datos: [D.die, D.dcara, D.t30, D.t37], valor: th, u: '°',
      errores: [er('GE-ESP7', 90 - th, 'Ese es el otro ángulo agudo del triángulo. El diedro está frente a la distancia a la otra cara.'),
        er('GE-ESP7', th === 30 ? 37 : 30, 'Los lados no guardan la proporción del triángulo notable de ese ángulo.'),
        er('GE-ESP8', 90, 'Con 90°, el punto estaría a la misma distancia de la arista y de la otra cara.'),
        er('GE-ESP7', 45, 'En el triángulo de 45° los dos catetos son iguales; aquí no.')],
      solucion: [[`Hipotenusa ${L} cm y cateto opuesto ${op} cm: es el triángulo notable de ${th}°.`], [v('x', `${th}°`), '.']], _datos: { tipo: 'plano', idea: 'diedro', nivel: 3 } };
  }
  // ---------- Idea 5 ----------
  function dist(rng) {
    const h1 = rng.entero(4, 9), dh = rng.entero(2, 8), ang = rng.elegir([30, 40, 50, 60, 70]);
    return { enunciado: [`Un cable recto y horizontal pasa a ${h1 + dh} m del piso. Otro, también horizontal, pasa a ${h1} m y lo cruza por debajo a ${ang}°, visto desde arriba.`], pregunta: ['¿Qué distancia hay entre los dos cables?'], datos: [D.cruzD, D.perp], valor: dh, u: 'm',
      errores: [er('GE-ESP5', h1 + dh, `${h1 + dh} m es la altura del cable de arriba sobre el piso.`),
        er('GE-ESP5', h1, `${h1} m es la altura del cable de abajo sobre el piso.`),
        er('GE-ESP6', 2 * h1 + dh, 'Sumar las alturas no mide nada entre los cables.'),
        er('GE-ESP10', dh / 2, `El ángulo de ${ang}° no acorta la distancia: los dos cables son horizontales.`)],
      solucion: [['La vertical en el cruce es perpendicular a los dos cables.'], [`${h1 + dh} − ${h1} = `, v('x', `${dh} m`), '.']], _datos: { tipo: 'dist', idea: 'rectas-cruzadas', nivel: 1 } };
  }
  const ANGS = [{ r: 'AB', s: 'EG', ang: 45, por: 'AC es paralela a EG y corta a AB en A: un lado y la diagonal de un cuadrado.' },
    { r: 'AC', s: 'BG', ang: 60, por: 'AH es paralela a BG y corta a AC en A: el triángulo ACH es equilátero.' },
    { r: 'AD', s: 'BF', ang: 90, por: 'AE es paralela a BF y corta a AD en A: dos aristas de una cara.' },
    { r: 'AF', s: 'BG', ang: 60, por: 'AH es paralela a BG y corta a AF en A: el triángulo AFH es equilátero.' },
    { r: 'AC', s: 'FH', ang: 90, por: 'BD es paralela a FH y corta a AC: las diagonales de un cuadrado.' }];
  function angulo(rng) {
    const q = rng.elegir(ANGS), a = rng.entero(3, 15);
    return { enunciado: [`En un cubo ABCD-EFGH de ${a} cm de arista, la cara EFGH está encima de la base ABCD, con E sobre A, F sobre B, G sobre C y H sobre D.`], pregunta: [`¿Qué ángulo forman las rectas cruzadas ${q.r} y ${q.s}?`], datos: [D.cruzA, D.equi], valor: q.ang, u: '°',
      errores: [45, 60, 90, 30, 120].filter(x => x !== q.ang).map(x => er(x === 30 || x === 120 ? 'GE-ESP2' : 'GE-ESP9', x, x === 90 ? 'Que las caras sean perpendiculares no hace perpendiculares a todas sus rectas: traslada una hasta que corte a la otra.' : x === 30 || x === 120 ? 'Ese ángulo sale de medir el dibujo, que en perspectiva deforma los ángulos.' : 'Al trasladar una recta hasta que corte a la otra, aquí se forma otro ángulo.')),
      solucion: [[q.por], [v('x', `${q.ang}°`), '.']], _datos: { tipo: 'angulo', idea: 'rectas-cruzadas', nivel: 2, r: q.r, s: q.s } };
  }
  function caja(rng) {
    const [a, b, c] = rng.elegir([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [4, 3, 5], [8, 6, 10], [20, 15, 25]]), h = rng.entero(5, 30), x = a * b / c;
    return { enunciado: [`Una caja ABCD-EFGH tiene base rectangular ABCD, con AB = ${a} cm y AD = ${b} cm, y aristas verticales de ${h} cm (E está sobre A).`], pregunta: ['¿Qué distancia hay entre la arista AE y la diagonal BD de la base?'], datos: [D.cruzD, D.perp, D.alt], valor: x, u: 'cm',
      errores: [er('GE-ESP10', c / 2, `${f(c / 2)} cm es media diagonal, que solo es perpendicular a BD en un cuadrado.`),
        er('GE-ESP10', c, `${c} cm es la diagonal BD entera.`),
        er('GE-ESP10', a, `${a} cm es AB, perpendicular a AE pero no a BD.`),
        er('GE-ESP10', b, `${b} cm es AD, perpendicular a AE pero no a BD.`),
        er('GE-ESP5', h, `${h} cm es la arista AE, una de las dos rectas.`)],
      solucion: [[`La perpendicular común sale de A y es la altura del triángulo ABD: BD = ${c} cm.`], [`${a} · ${b} ÷ ${c} = `, v('x', `${f(x)} cm`), '.']], _datos: { tipo: 'caja', idea: 'rectas-cruzadas', nivel: 3 } };
  }
  // ---------- Idea 6 ----------
  const dosCaras = rng => { for (;;) { const a = 10 * rng.entero(6, 15), b = 10 * rng.entero(4, 14), lo = Math.abs(a - b), hi = Math.min(a + b, 360 - a - b); if (a !== b && hi - lo >= 30 && a + b !== 180) return { a, b, lo, hi }; } };
  function mayor(rng) {
    const { a, b, lo, hi } = dosCaras(rng), otro = Math.max(a + b, 360 - a - b);
    return { enunciado: [`Dos caras de un triedro miden ${a}° y ${b}°. La tercera mide un número entero de grados.`], pregunta: ['¿Cuál es su mayor valor?'], datos: [D.tri1, D.tri2], valor: hi - 1, u: '°',
      errores: [er('GE-ESP12', hi, `Con ${hi}° justos el rincón no cierra: la tercera cara tiene que ser menor.`),
        er('GE-ESP11', otro - 1, `Hay dos topes, ${a + b}° y ${360 - a - b}°: manda el menor.`),
        er('GE-ESP11', otro, `Hay dos topes, ${a + b}° y ${360 - a - b}°: manda el menor, y la cara queda por debajo de él.`),
        er('GE-ESP12', lo + 1, `${lo + 1}° es el menor valor posible, no el mayor.`)],
      solucion: [[`La tercera cara cumple ${lo}° < x < ${hi}°.`], [v('x', `${hi - 1}°`), '.']], _datos: { tipo: 'mayor', idea: 'triedro', nivel: 1 } };
  }
  function cuenta(rng) {
    const { a, b, lo, hi } = dosCaras(rng), n = hi - lo - 1, otro = Math.max(a + b, 360 - a - b) - lo - 1;
    return { enunciado: [`Dos caras de un triedro miden ${a}° y ${b}°.`], pregunta: ['¿Cuántos valores enteros, en grados, puede tomar la tercera cara?'], datos: [D.tri1, D.tri2], valor: n, u: '',
      errores: [er('GE-ESP12', n + 1, `Eso cuenta uno de los extremos, ${lo}° o ${hi}°, que no valen.`),
        er('GE-ESP12', n + 2, `Eso cuenta los dos extremos, ${lo}° y ${hi}°, que no valen.`),
        er('GE-ESP11', otro, `Eso usa el otro tope de arriba; manda el menor de ${a + b}° y ${360 - a - b}°.`),
        er('GE-ESP12', hi - 1, `Eso cuenta desde 1°; los valores que no pasan de ${lo}° no sirven.`)],
      solucion: [[`La tercera cara cumple ${lo}° < x < ${hi}°: los enteros van de ${lo + 1} a ${hi - 1}.`], [`${hi - 1} − ${lo + 1} + 1 = `, v('x', `${n}`), '.']], _datos: { tipo: 'cuenta', idea: 'triedro', nivel: 2 } };
  }
  function mult(rng) {
    const [p1, p2, p3] = rng.elegir([[2, 3, 4], [3, 4, 5], [2, 2, 3], [3, 5, 7], [4, 5, 6], [2, 3, 3], [5, 6, 7], [3, 4, 6]]), S = p1 + p2 + p3, xm = Math.ceil(360 / S) - 1;
    return { enunciado: [`Las caras de un triedro miden ${p1}x, ${p2}x y ${p3}x, con x un número entero de grados.`], pregunta: [`¿Cuál es el mayor valor de la cara de ${p3}x?`], datos: [D.tri1, D.tri2], valor: p3 * xm, u: '°',
      errores: [er('GE-ESP12', xm, `${xm}° es el mayor valor de x, no de la cara de ${p3}x.`),
        er('GE-ESP11', p3 * Math.ceil(360 / S), `Con x = ${Math.ceil(360 / S)}°, las caras suman ${S * Math.ceil(360 / S)}°: no menos de 360°.`),
        er('GE-ESP12', p3 * (xm - 1), `x todavía puede valer ${xm}°: las caras sumarían ${S * xm}°.`),
        er('GE-ESP12', p2 * xm, `Eso es la cara de ${p2}x.`),
        er('GE-ESP11', 179, 'Que una cara sea menor que 180° no basta: las tres suman menos de 360°.')],
      solucion: [[`La suma pide ${S}x < 360°: el mayor entero es x = ${xm}°.`], [`${p3} · ${xm}° = `, v('x', `${p3 * xm}°`), '.']], _datos: { tipo: 'mult', idea: 'triedro', nivel: 3 } };
  }

  const TIPOS = { cable, altura, iguales, sombra, alto, tramo, borde, pie, hip, tapa, arista, plano, dist, angulo, caja, mayor, cuenta, mult };
  const IDEAS = {
    'recta-perpendicular': ['cable', 'altura', 'iguales'],
    'proyeccion-y-angulo': ['sombra', 'alto', 'tramo'],
    'tres-perpendiculares': ['borde', 'pie', 'hip'],
    diedro: ['tapa', 'arista', 'plano'],
    'rectas-cruzadas': ['dist', 'angulo', 'caja'],
    triedro: ['mayor', 'cuenta', 'mult'],
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas.
  const PAPEL = { 'papel-1': 'cable', 'papel-2': 'sombra', 'papel-3': 'borde', 'papel-4': 'tapa', 'papel-5': 'dist', 'papel-6': 'mayor', 'papel-7': 'hip', 'papel-8': 'caja' };
  const txt = (x, u) => (u === '°' ? `${f(x)}°` : u ? `${f(x)} ${u}` : f(x));

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng), correcta = pr.valor;
      const errores = rng.barajar(pr.errores).filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - correcta) >= 0.02 * correcta && P.enEscala(e.valor, correcta, e.id));
      const alternativas = P.armar({ correcta, errores, rng, texto: x => txt(x, pr.u) });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: correcta, unidad: pr.u }, _datos: Object.assign({ valor: correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Rectas y planos en el espacio', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
