/*
 * Generador «Prisma y pirámide»: la práctica de las seis ideas de geometria.prisma-y-piramide
 * (contenido/teoria/geometria/prisma-y-piramide.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['geo-prisma-piramide']) y en Node (require). Propuesta:
 * docs/etapa19/propuesta-geometria.prisma-y-piramide.md. Etapa 19: la unidad no tenía práctica por idea (solo las
 * escenas compartidas «solidos» y «ampliadora», y «geo-troncos-prismas», de examen).
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   prisma               forro (1): área lateral, total o volumen de un prisma recto · carton (3): la caja sin tapa
 *   prisma-oblicuo       seccion (1): volumen o área lateral con la sección recta · inclinado (2): h = e · sen θ y V
 *   piramide             apotema (2): apotema y área lateral desde el lado y la altura · arista (3): la altura desde
 *                        la arista lateral
 *   volumen-piramide     tercio (1): B · h ÷ 3 · trasvase (3): el agua de un molde de pirámide en una caja
 *   tronco-de-piramide   escala (2): la punta o el tronco con k³ · tronco (2): la fórmula del tronco
 *   tronco-de-prisma     promedio (1): B por el promedio de las aristas · falta (2): la arista que falta
 * Todos se resuelven con el texto (sin figura).
 *
 * Datos (contrato, punto 13): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE2, GE14,
 * GE19, GE20 y GE21 (docs/investigacion/geometria-ideas-erroneas.md) y GE-PP1 a GE-PP7 (hipótesis de la etapa 19).
 * Cada explicación dice qué es el valor que dio el alumno. Cuentas comprobadas aparte (casos.json, «verificacion») y en
 * generador.test.js, que rehace cada respuesta desde el texto (la pirámide con coordenadas).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-prisma-piramide';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const RESPALDO = { GE2: 'documentado', GE14: 'documentado', GE19: 'documentado', GE20: 'documentado', GE21: 'documentado' };
  const er = (id, valor, explicacion, texto) => ({ id, valor, explicacion, texto, respaldo: RESPALDO[id] || 'hipotesis', fuente: GE });

  const D = {
    vPrisma: 'Volumen de un prisma: V = B · h (área de la base por la altura).',
    alRecto: 'Área lateral de un prisma recto: 2p · h, con 2p el perímetro de la base.',
    atPrisma: 'Área total de un prisma: el área lateral más las dos bases.',
    vCaja: 'Caja de largo a, ancho b y alto c: V = abc.',
    hTheta: 'Si la arista lateral e forma un ángulo θ con la base: h = e · sen θ.',
    seccion: 'Sección recta S: el corte perpendicular a las aristas laterales. V = S · e.',
    alSeccion: 'Área lateral de un prisma oblicuo: perímetro de la sección recta por e.',
    alPir: 'Área lateral de una pirámide regular: semiperímetro de la base por la apotema, p · Ap.',
    apPit: 'Apotema de la pirámide: Ap² = h² + r² (r: apotema de la base).',
    ePit: 'Arista lateral: e² = h² + R² (R: del centro de la base a un vértice).',
    cuadrado: 'En una base cuadrada de lado ℓ: r = ℓ ÷ 2 y R = ℓ√2 ÷ 2 (la mitad de la diagonal).',
    vPir: 'Volumen de una pirámide: V = B · h ÷ 3.',
    k23: 'Sólidos semejantes con razón k: áreas en razón k², volúmenes en razón k³.',
    vTronco: 'Tronco de pirámide: V = h ÷ 3 · (B₁ + B₂ + √(B₁ · B₂)).',
    vTP: 'Tronco de prisma triangular recto: V = B · (h₁ + h₂ + h₃) ÷ 3.',
  };
  const raiz = n => { let k = 1, m = n; for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; } return m === 1 ? `${k}` : k === 1 ? `√${m}` : `${k}√${m}`; };
  const SEN = { 30: [1, 2], 37: [3, 5], 53: [4, 5] };
  const TRI = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [9, 12, 15], [12, 9, 15], [15, 8, 17]];

  // ---------- Idea 1: prisma recto ----------
  function forro(rng) {
    const a = rng.entero(2, 9), b = rng.elegir([a, rng.entero(2, 9)]), h = rng.entero(3, 15), pide = rng.elegir(['AL', 'AT', 'V']);
    const B = a * b, per = 2 * (a + b), AL = per * h, AT = AL + 2 * B, V = B * h, val = { AL, AT, V }[pide];
    const desc = a === b ? `cuadrada de ${a} cm de lado` : `rectangular de ${a} cm por ${b} cm`;
    const errores = {
      AL: [er('GE-PP2', per / 2 * h, `${f(per / 2 * h)} usa el semiperímetro. La tira lateral es tan ancha como todo el perímetro, ${per}.`), er('GE-PP2', AT, `${AT} suma las dos bases: es el área total.`), er('GE14', V, `${V} es el volumen, en cm³.`)],
      AT: [er('GE-PP2', AL, `${AL} es solo el área lateral: faltan las dos bases.`), er('GE-PP2', AL + B, `${AL + B} suma una sola base; son dos.`), er('GE14', V, `${V} es el volumen, en cm³.`)],
      V: [er('GE20', V / 3, `${f(V / 3)} divide entre 3: ese tercio es de la pirámide.`), er('GE14', AL, `${AL} es el área lateral: perímetro por altura.`), er('GE14', AT, `${AT} es el área total.`)],
    }[pide];
    const que = { AL: 'su área lateral', AT: 'su área total', V: 'su volumen' }[pide];
    return { enunciado: [`Un prisma recto de base ${desc} mide ${h} cm de alto.`], pregunta: [`¿Cuánto mide ${que}?`],
      datos: pide === 'V' ? [D.vPrisma] : pide === 'AL' ? [D.alRecto] : [D.alRecto, D.atPrisma], valor: val, u: pide === 'V' ? 'cm³' : 'cm²', errores,
      solucion: [[`El perímetro de la base es ${per} y su área, ${B}.`], [{ AL: `${per} · ${h} = `, AT: `${per} · ${h} + 2 · ${B} = `, V: `${B} · ${h} = ` }[pide], v('x', f(val)), '.']],
      _datos: { tipo: 'forro', idea: 'prisma', nivel: 1, pide } };
  }
  function carton(rng) {
    const [L, W, x] = rng.elegir([[30, 20, 5], [24, 18, 3], [40, 30, 5], [36, 24, 4], [20, 16, 2], [50, 30, 6], [28, 20, 4], [32, 22, 3], [26, 18, 4], [44, 32, 6]]);
    const V = (L - 2 * x) * (W - 2 * x) * x;
    return { enunciado: [`De un cartón de ${L} cm por ${W} cm se corta un cuadradito de ${x} cm de lado en cada esquina y se doblan los bordes para armar una caja sin tapa.`], pregunta: ['¿Cuál es su volumen?'],
      datos: [D.vCaja], valor: V, u: 'cm³',
      errores: [er('GE-PP2', (L - x) * (W - x) * x, `Resta un solo corte por lado. Cada lado pierde ${x} cm en cada punta.`), er('GE-PP2', L * W * x, 'Usa el cartón entero como fondo.'),
        er('GE14', (L - 2 * x) * (W - 2 * x), `Es el área del fondo: falta el alto, ${x}.`), er('GE-PP2', (L - 2 * x) * (W - 2 * x) * 2 * x, `Toma ${2 * x} cm de alto; el alto es lo que se dobla, ${x}.`)],
      solucion: [[`El fondo mide ${L} − ${2 * x} = ${L - 2 * x} por ${W} − ${2 * x} = ${W - 2 * x}; el alto, ${x}.`], [`${L - 2 * x} · ${W - 2 * x} · ${x} = `, v('x', f(V)), '.']],
      _datos: { tipo: 'carton', idea: 'prisma', nivel: 3 } };
  }

  // ---------- Idea 2: prisma oblicuo ----------
  function seccion(rng) {
    const [nom, n] = rng.elegir([['un triángulo equilátero', 3], ['un cuadrado', 4], ['un hexágono regular', 6]]), l = rng.entero(2, 6), e = rng.entero(4, 12);
    const pide = n === 4 ? rng.elegir(['AL', 'V']) : 'AL', per = n * l, val = pide === 'AL' ? per * e : l * l * e;
    return { enunciado: [`La sección recta de un prisma oblicuo es ${nom} de ${l} cm de lado, y sus aristas laterales miden ${e} cm.`], pregunta: [pide === 'AL' ? '¿Cuánto mide su área lateral?' : '¿Cuál es su volumen?'],
      datos: [pide === 'AL' ? D.alSeccion : D.seccion], valor: val, u: pide === 'AL' ? 'cm²' : 'cm³',
      errores: pide === 'AL' ? [er('GE-PP2', per / 2 * e, `Usa el semiperímetro, ${f(per / 2)}.`), er('GE-PP2', l * e, `Es una sola cara; son ${n}.`), er('GE-PP2', 2 * per * e, 'Cuenta cada cara dos veces.')]
        : [er('GE14', per * e, 'Es el área lateral: perímetro por arista.'), er('GE20', l * l * e / 3, 'Divide entre 3, como en una pirámide.'), er('GE14', l * e, `Toma el lado, ${l}, en vez del área de la sección, ${l * l}.`)],
      solucion: [[pide === 'AL' ? `El perímetro de la sección es ${n} · ${l} = ${per}.` : `La sección mide ${l}² = ${l * l}.`], [pide === 'AL' ? `${per} · ${e} = ` : `${l * l} · ${e} = `, v('x', f(val)), '.']],
      _datos: { tipo: 'seccion', idea: 'prisma-oblicuo', nivel: 1, pide } };
  }
  function inclinado(rng) {
    const th = rng.elegir([30, 37, 53]), [nu, de] = SEN[th], e = de * rng.entero(1, 4) * (th === 30 ? 2 : 1), h = e * nu / de;
    const [a, b] = rng.elegir([[3, 2], [4, 3], [5, 2], [3, 3], [6, 4], [5, 4]]), B = a * b, V = B * h;
    const otro = th === 30 ? null : 90 - th;
    return { enunciado: [`Una caja de base ${a} cm por ${b} cm se inclina hasta que sus aristas laterales, de ${e} cm, forman ${th}° con la mesa.`], pregunta: ['¿Cuál es su volumen?'],
      datos: [D.hTheta, `sen ${th}° = ${nu}/${de}`, D.vPrisma], valor: V, u: 'cm³',
      errores: [er('GE21', B * e, `Usa la arista, ${e}, como altura.`), ...(otro ? [er('GE21', B * e * SEN[otro][0] / SEN[otro][1], `Usa sen ${otro}°, el del otro ángulo agudo.`)] : []),
        er('GE20', V / 3, 'Divide entre 3, como en una pirámide.'), er('GE14', 2 * (a + b) * h, 'Multiplica el perímetro de la base por la altura.')],
      solucion: [['La altura: ', `${e} · ${nu}/${de} = ${f(h)}.`], [`${B} · ${f(h)} = `, v('x', f(V)), '.']],
      _datos: { tipo: 'inclinado', idea: 'prisma-oblicuo', nivel: 2, th } };
  }

  // ---------- Idea 3: pirámide regular ----------
  function apotema(rng) {
    const [r, h, ap] = rng.elegir(TRI), l = 2 * r, p = 2 * l, AL = p * ap;
    return { enunciado: [`Una pirámide regular de base cuadrada tiene ${l} cm de lado de base y ${h} cm de altura.`], pregunta: ['¿Cuánto mide su área lateral?'],
      datos: [D.cuadrado, D.apPit, D.alPir], valor: AL, u: 'cm²',
      errores: [er('GE21', p * h, `Usa la altura, ${h}, como altura de las caras; cada cara sube por la apotema, ${ap}.`), er('GE-PP2', 2 * AL, 'Usa el perímetro entero: cada cara es un triángulo.'),
        er('GE-PP2', AL + l * l, 'Suma la base: es el área total.'), er('GE-PP1', p * Math.hypot(h, l), `Usa el lado entero, ${l}, en vez de su mitad para la apotema.`, `${raiz(p * p * (h * h + l * l))} cm²`)],
      solucion: [[`La apotema de la base es ${r}; la de la pirámide, √(${h}² + ${r}²) = ${ap}.`], [`${p} · ${ap} = `, v('x', f(AL)), '.']],
      _datos: { tipo: 'apotema', idea: 'piramide', nivel: 2 } };
  }
  const ARISTA = [[4, 3, 1], [8, 9, 7], [8, 6, 2], [12, 11, 7], [12, 9, 3], [16, 12, 4], [20, 15, 5], [16, 18, 14]];
  function arista(rng) {
    const [l, e, h] = rng.elegir(ARISTA);
    return { enunciado: [`Una pirámide regular de base cuadrada tiene ${l} cm de lado de base y aristas laterales de ${e} cm.`], pregunta: ['¿Cuánto mide su altura?'],
      datos: [D.cuadrado, D.ePit], valor: h, u: 'cm',
      errores: [er('GE-PP1', Math.sqrt(e * e - l * l / 4), `Usa la mitad del lado, ${l / 2}, en vez de la semidiagonal.`, `${raiz(e * e - l * l / 4)} cm`), er('GE21', e, 'Es la arista lateral.'),
        ...(e > l ? [er('GE-PP1', Math.sqrt(e * e - l * l), `Usa el lado entero, ${l}.`, `${raiz(e * e - l * l)} cm`)] : []), er('GE19', e - l / 2, 'Resta las medidas en vez de sus cuadrados.')],
      solucion: [[`Del centro a un vértice hay ${l / 2}√2, y su cuadrado es ${l * l / 2}.`], [`√(${e * e} − ${l * l / 2}) = `, v('x', f(h)), '.']],
      _datos: { tipo: 'arista', idea: 'piramide', nivel: 3 } };
  }

  // ---------- Idea 4: volumen de la pirámide ----------
  function tercio(rng) {
    let a, b, h;
    do { a = rng.entero(2, 9); b = rng.entero(2, 9); h = rng.entero(2, 12); } while ((a * b * h) % 3);
    const V = a * b * h / 3;
    return { enunciado: [`Una pirámide de base rectangular de ${a} cm por ${b} cm mide ${h} cm de altura.`], pregunta: ['¿Cuál es su volumen?'],
      datos: [D.vPir], valor: V, u: 'cm³',
      errores: [er('GE20', a * b * h, 'Es el prisma de la misma base y altura.'), er('GE-PP6', a * b * h / 2, 'Divide entre 2, como en un triángulo.'), er('GE20', V / 3, 'Divide dos veces entre 3.')],
      solucion: [[`La base mide ${a * b}.`], [`${a * b} · ${h} ÷ 3 = `, v('x', f(V)), '.']],
      _datos: { tipo: 'tercio', idea: 'volumen-piramide', nivel: 1 } };
  }
  function trasvase(rng) {
    let l, h, L, y;
    do { l = rng.elegir([3, 4, 6, 9]); h = 3 * rng.entero(2, 6); L = l * rng.elegir([1, 2, 3]); y = l * l * h / 3 / (L * L); } while (!Number.isInteger(y * 4));
    return { enunciado: [`Un molde de pirámide de base cuadrada de ${l} cm de lado y ${h} cm de alto, lleno de agua, se vacía en una caja de base cuadrada de ${L} cm de lado.`], pregunta: ['¿Hasta qué altura sube el agua?'],
      datos: [D.vPir, D.vCaja], valor: y, u: 'cm',
      errores: [er('GE20', 3 * y, 'Olvida el tercio.'), er('GE-PP6', 1.5 * y, 'Divide entre 2 en vez de 3.'), er('GE20', h, 'Es la altura del molde.'), er('GE20', y / 3, 'Divide dos veces entre 3.')],
      solucion: [[`El agua: ${l * l} · ${h} ÷ 3 = ${f(l * l * h / 3)}. La caja tiene base ${L * L}.`], [`${f(l * l * h / 3)} ÷ ${L * L} = `, v('x', f(y)), '.']],
      _datos: { tipo: 'trasvase', idea: 'volumen-piramide', nivel: 3 } };
  }

  // ---------- Idea 5: corte paralelo y tronco de pirámide ----------
  const KS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]];
  function escala(rng) {
    const [n, d] = rng.elegir(KS), V = d ** 3 * rng.entero(1, 4), p = V * n ** 3 / d ** 3, arriba = rng.elegir([true, false]), val = arriba ? p : V - p;
    return { enunciado: [`Una pirámide de ${V} cm³ se corta paralela a la base a ${n}/${d} de su altura, medidos desde la punta.`], pregunta: [arriba ? '¿Cuál es el volumen de la pirámide de arriba?' : '¿Cuál es el volumen del tronco de abajo?'],
      datos: [D.k23], valor: val, u: 'cm³',
      errores: [er('GE2', arriba ? V * n / d : V - V * n / d, 'Multiplica por k: el volumen va con k³.'), er('GE2', arriba ? V * n * n / (d * d) : V - V * n * n / (d * d), 'Usa k², que es para las áreas.'),
        er('GE-PP6', arriba ? V - p : p, arriba ? 'Es la parte de abajo, el tronco.' : 'Es la punta.'),
        er('GE2', arriba ? V * (1 - n / d) ** 3 : V - V * (1 - n / d) ** 3, `Mide la razón desde la base: k = ${d - n}/${d}. Se mide desde la punta.`),
        ...(arriba ? [] : [er('GE-PP6', V + p, 'Suma la punta en vez de restarla.')])],
      solucion: [[`k = ${n}/${d}; la punta mide ${V} · (${n}/${d})³ = ${f(p)}.`], [arriba ? '' : `${V} − ${f(p)} = `, v('x', f(val)), '.']],
      _datos: { tipo: 'escala', idea: 'tronco-de-piramide', nivel: 2 } };
  }
  function tronco(rng) {
    const a = rng.entero(1, 5), b = rng.entero(a + 1, 8), h = 3 * rng.entero(1, 4), B1 = b * b, B2 = a * a, m = a * b, V = h / 3 * (B1 + B2 + m);
    return { enunciado: [`Un tronco de pirámide tiene bases cuadradas de ${b} cm y ${a} cm de lado, y ${h} cm de altura.`], pregunta: ['¿Cuál es su volumen?'],
      datos: [D.vTronco], valor: V, u: 'cm³',
      errores: [er('GE-PP6', (B1 + B2) / 2 * h, 'Es el promedio de las bases por la altura.'), er('GE20', 3 * V, 'Olvida dividir entre 3.'), er('GE20', h / 3 * (B1 + B2), `Falta el término √(B₁ · B₂) = ${m}.`)],
      solucion: [[`Las bases miden ${B1} y ${B2}; √(${B1} · ${B2}) = ${m}.`], [`${h} ÷ 3 · (${B1} + ${B2} + ${m}) = `, v('x', f(V)), '.']],
      _datos: { tipo: 'tronco', idea: 'tronco-de-piramide', nivel: 2 } };
  }

  // ---------- Idea 6: tronco de prisma ----------
  function promedio(rng) {
    let hs;
    do { hs = [rng.entero(2, 12), rng.entero(2, 12), rng.entero(2, 12)].sort((x, y) => x - y); } while (hs[0] === hs[2]);
    const B = rng.elegir([6, 9, 12, 15, 18, 21, 24]), S = hs[0] + hs[1] + hs[2], V = B * S / 3;
    return { enunciado: [`Un tronco de prisma triangular recto tiene una base de ${B} cm² y aristas laterales de ${hs[0]} cm, ${hs[1]} cm y ${hs[2]} cm.`], pregunta: ['¿Cuál es su volumen?'],
      datos: [D.vTP], valor: V, u: 'cm³',
      errores: [er('GE-PP4', B * hs[2], 'Usa la arista mayor.'), er('GE-PP4', B * hs[0], 'Usa la arista menor.'), er('GE-PP4', B * S, 'Suma las aristas sin dividir entre 3.'), er('GE-PP4', B * (hs[0] + hs[2]) / 2, 'Promedia solo la menor y la mayor.')],
      solucion: [[`Las aristas suman ${S}.`], [`${B} · ${S} ÷ 3 = `, v('x', f(V)), '.']],
      _datos: { tipo: 'promedio', idea: 'tronco-de-prisma', nivel: 1 } };
  }
  function falta(rng) {
    let a, b, c, B, V;
    do { a = rng.entero(2, 10); b = rng.entero(2, 10); c = rng.entero(2, 12); B = rng.elegir([6, 8, 10, 12, 15]); V = B * (a + b + c) / 3; } while (!Number.isInteger(V));
    return { enunciado: [`Un tronco de prisma triangular recto de base ${B} cm² mide ${V} cm³. Dos de sus aristas miden ${a} cm y ${b} cm.`], pregunta: ['¿Cuánto mide la tercera?'],
      datos: [D.vTP], valor: c, u: 'cm',
      errores: [er('GE-PP4', 3 * V / B, 'Es la suma de las tres aristas.'), er('GE-PP4', V / B, 'Es el promedio de las tres.'), er('GE-PP4', 3 * V / B - a, 'Resta una sola de las aristas conocidas.'), er('GE-PP4', V / B - a - b, 'Resta al promedio en vez de a la suma.')],
      solucion: [[`El promedio es ${V} ÷ ${B} = ${f(V / B)}: las tres suman ${3 * V / B}.`], [`${3 * V / B} − ${a} − ${b} = `, v('x', f(c)), '.']],
      _datos: { tipo: 'falta', idea: 'tronco-de-prisma', nivel: 2 } };
  }

  const TIPOS = { forro, carton, seccion, inclinado, apotema, arista, tercio, trasvase, escala, tronco, promedio, falta };
  const IDEAS = { prisma: ['forro', 'carton'], 'prisma-oblicuo': ['seccion', 'inclinado'], piramide: ['apotema', 'arista'], 'volumen-piramide': ['tercio', 'trasvase'],
    'tronco-de-piramide': ['escala', 'tronco'], 'tronco-de-prisma': ['promedio', 'falta'] };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, de lo básico al examen.
  const PAPEL = { 'papel-1': 'forro', 'papel-2': 'seccion', 'papel-3': 'tercio', 'papel-4': 'promedio', 'papel-5': 'apotema', 'papel-6': 'escala', 'papel-7': 'carton', 'papel-8': 'arista' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng), correcta = pr.valor;
      const textos = new Map([[correcta, pr.texto]]);
      const errores = rng.barajar(pr.errores).filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - correcta) >= 0.02 * correcta && P.enEscala(e.valor, correcta, e.id));
      for (const e of errores) if (e.texto && !textos.has(e.valor)) textos.set(e.valor, e.texto);
      const alternativas = P.armar({ correcta, errores, rng, texto: x => textos.get(x) || `${f(x)} ${pr.u}` });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion.filter(l => l.some(x => x !== '')).map(l => l.filter(x => x !== '')),
        respuesta: { valor: correcta, unidad: pr.u }, _datos: Object.assign({ valor: correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Prisma y pirámide', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
