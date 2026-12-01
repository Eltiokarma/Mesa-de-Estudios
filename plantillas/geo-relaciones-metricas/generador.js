/*
 * Generador «Relaciones métricas»: la práctica de las seis ideas de geometria.relaciones-metricas
 * (contenido/teoria/geometria/relaciones-metricas.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['geo-relaciones-metricas']) y en Node (require). Propuesta: docs/etapa10/propuesta-geometria.md §7a.
 * Etapa 10 (1 dic 2026): reemplaza al generador de la versión 0.1.0 (tipos sin Datos ni ideas); sus tipos de examen
 * (semicircunferencia, Marlen, trapecio de diagonales perpendiculares, corona, trapecio isósceles) siguen aquí o en los
 * ejemplos de la teoría.
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   triangulo-rectangulo  altura (1): BH con AH y HC · cateto (2): AB con AH y HC · proyeccion (2): HC con BH y AH ·
 *                         semicirculo (3): la cuerda AB en una semicircunferencia · marlen (3): un punto en un rectángulo
 *   euclides              agudo (1): el lado frente a B agudo · obtuso (1): frente a B obtuso · proyEu (2): la proyección
 *                         desde los tres lados · alturaEu (3): la altura desde los tres lados
 *   stewart               mediana (1) · ladoMediana (2) · bisectriz (2) · paralelogramo (3): la otra diagonal
 *   heron                 area (1) · alturaH (2) · escala (2): los lados por k · inradio (3)
 *   potencia              cuerdas (1) · tangente (1): PT con PA y AB · secantes (2): PD · cuerdaX (3): AB con x(x + k)
 *   ptolomeo              arco (1): PC en el equilátero inscrito · trapecio (2): la diagonal · diagonal (2): BD con
 *                         Ptolomeo · viette (3): AC ÷ BD
 * Todos se resuelven con el texto (sin figura): la práctica y el papel no llevan dibujo.
 *
 * Datos (punto 13; molde §4): una línea por dato, las mismas de la teoría, nunca el paso hecho. Colores: lo pedido y su
 * resultado en violeta, solo en la solución. Errores: GE7, GE4, GE1 y GE11 (documentados o parciales: ficha BG08),
 * GE8, GE18 y GE-SEG-diferencia de la investigación; GE-RM, GE-EUC, GE-MED, GE-HER, GE-POT y GE-PTO, hipótesis
 * (docs/investigacion/geometria-ideas-erroneas.md). Ninguna explicación nombra una alternativa por su letra; cada una
 * empieza por lo que el alumno hizo bien o dice qué es el valor que dio. Cuentas comprobadas con un script aparte
 * (casos.json, «verificacion») y en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-relaciones-metricas';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const exacto = x => Math.abs(Math.round(x * 100) / 100 - x) < 1e-9;
  const cm = x => `${exacto(x) ? '' : '≈ '}${f(x)} cm`, cm2 = x => `${exacto(x) ? '' : '≈ '}${f(x)} cm²`, nro = x => `${exacto(x) ? '' : '≈ '}${f(x)}`;
  // Respaldo por código (la actualización del 1 dic 2026 del informe de geometría).
  const RESPALDO = { GE7: 'documentado', GE4: 'documentado', GE1: 'documentado', GE11: 'parcial', GE8: 'parcial', 'GE-SEG-diferencia': 'parcial', GE2: 'parcial' };
  const er = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: RESPALDO[id] ? GE : null });
  const existe = (a, b, c) => a < b + c && b < a + c && c < a + b;
  const heron = (a, b, c) => { const s = (a + b + c) / 2; return { s, S: Math.sqrt(s * (s - a) * (s - b) * (s - c)) }; };
  const ig = x => (exacto(x) ? ' = ' : ' ≈ ');

  const D = {
    rec: 'En un triángulo rectángulo en B, la altura BH = h parte la hipotenusa AC = b en m = AH y n = HC.',
    lados: 'Los catetos son c = AB, que toca a A, y a = BC, que toca a C.',
    alt: 'La altura: h² = m · n.',
    cat: 'Los catetos: c² = b · m, y a² = b · n.',
    cxc: 'Cateto por cateto: a · c = b · h.',
    semi: 'Un ángulo inscrito que abarca una semicircunferencia es recto.',
    area: 'Área de un triángulo: base por altura, entre 2.',
    pit: 'Pitágoras: en un triángulo rectángulo, la suma de los cuadrados de los catetos es el cuadrado de la hipotenusa.',
    marlen: 'Teorema de Marlen: si P está dentro de un rectángulo ABCD, PA² + PC² = PB² + PD².',
    euA: 'Frente a un ángulo B agudo: b² = a² + c² − 2a · m.',
    euO: 'Frente a un ángulo B obtuso: b² = a² + c² + 2a · m.',
    euM: 'm es la proyección de c = AB sobre la recta de a = BC, medida desde B.',
    cl1: 'Para la clase, se compara el cuadrado del lado mayor con la suma de los cuadrados de los otros dos.',
    cl2: 'Si es menor, el triángulo es acutángulo; si es igual, rectángulo; si es mayor, obtusángulo.',
    st: 'Stewart, con D en AC: BD² · AC = BA² · DC + BC² · AD − AC · AD · DC.',
    med: 'Mediana, con M punto medio de AC: BA² + BC² = 2 · BM² + (AC² ÷ 2).',
    bis: 'Bisectriz BD: BD² = BA · BC − AD · DC.',
    raz: 'La bisectriz desde B parte AC en la razón de los lados vecinos: AD ÷ DC = BA ÷ BC.',
    paral: 'Las diagonales de un paralelogramo se cortan en su punto medio.',
    her: 'Herón: S = √(s(s − a)(s − b)(s − c)).',
    sp: 'Semiperímetro: s = (a + b + c) ÷ 2, la mitad del perímetro.',
    inr: 'Área con el inradio: S = r · s.',
    cuer: 'Cuerdas que se cortan en P: PA · PB = PC · PD.',
    sec: 'Dos secantes desde P: PA · PB = PC · PD (tramo exterior por secante entera).',
    tan: 'Tangente PT y secante PAB: PT² = PA · PB.',
    tr: 'Los tramos se miden desde P hasta cada punto de corte.',
    pto: 'Ptolomeo: AC · BD = AB · CD + AD · BC.',
    vie: 'Viète: AC ÷ BD = (AB · AD + CB · CD) ÷ (BA · BC + DA · DC).',
    trap: 'Un trapecio isósceles se puede inscribir en una circunferencia, y sus diagonales miden igual.',
    equi: 'ABPC es un cuadrilátero inscrito, y AB = BC = CA.',
  };
  const DREC = [D.rec, D.lados, D.alt, D.cat, D.cxc];

  // ---------- Idea 1: el triángulo rectángulo ----------
  const PARES_H = [[1, 4], [1, 9], [2, 8], [3, 12], [4, 16], [9, 16], [1, 16], [2, 18], [3, 27], [4, 25], [8, 18], [5, 20], [6, 24], [9, 25], [16, 25], [12, 27], [2, 32]];
  function altura(rng) {
    const [m, n] = rng.elegir(PARES_H), h = Math.sqrt(m * n);
    return { enunciado: [`En el triángulo ABC, recto en B, la altura BH parte la hipotenusa en AH = ${m} cm y HC = ${n} cm.`], pregunta: ['¿Cuánto mide BH?'],
      datos: DREC, correcta: h, fmt: cm,
      errores: [er('GE18', (m + n) / 2, `Partir de AH y HC está bien, pero ${f((m + n) / 2)} cm es su promedio. La altura al cuadrado es su producto.`),
        er('GE11', Math.hypot(m, n), 'Pensar en Pitágoras es natural, pero AH y HC no son catetos: están en la misma recta.'),
        er('GE-RM2', m, `${m} cm es AH, un tramo de la hipotenusa; la altura sube desde H hasta B.`),
        er('GE18', m * n, `El producto ${m} · ${n} = ${f(m * n)} está bien, pero es h², no h: falta la raíz.`),
        er('GE-SEG-diferencia', n - m, `${n - m} cm es la diferencia de los tramos, no un segmento de la figura.`)],
      solucion: [[`La altura al cuadrado es el producto de las proyecciones: h² = ${m} · ${n} = ${f(m * n)}.`], ['BH = ', v('x', cm(h)), '.']], _datos: { tipo: 'altura', idea: 'triangulo-rectangulo', nivel: 1, m, n } };
  }
  const PARES_C = [[1, 3], [4, 5], [9, 16], [2, 6], [3, 9], [8, 10], [4, 12], [5, 15], [9, 7], [16, 9], [1, 8], [2, 16], [4, 21], [9, 40]];
  function cateto(rng) {
    const [m, n] = rng.elegir(PARES_C), b = m + n, c = Math.sqrt(m * b);
    return { enunciado: [`En el triángulo ABC, recto en B, la altura BH deja AH = ${m} cm y HC = ${n} cm.`], pregunta: ['¿Cuánto mide el cateto AB?'],
      datos: DREC, correcta: c, fmt: cm,
      errores: [er('GE-RM1', Math.sqrt(n * b), `Usar cateto² = b · proyección está bien, pero con HC sale BC. AB toca a A y va con AH = ${m} cm.`),
        er('GE18', Math.sqrt(m * n), `√(${m} · ${n}) está bien calculado, pero es la altura BH, no el cateto AB.`),
        er('GE11', Math.sqrt(b * b - m * m), 'Pitágoras con la hipotenusa está bien pensado, pero AH no es un cateto del triángulo ABC: es una proyección.'),
        er('GE-RM2', m, `${m} cm es la proyección AH, no el cateto: AB sube inclinado hasta B.`)],
      solucion: [[`La hipotenusa mide ${m} + ${n} = ${b} cm, y AB va con AH: AB² = ${b} · ${m} = ${f(b * m)}.`], ['AB', ig(c), v('x', cm(c).replace('≈ ', '')), '.']], _datos: { tipo: 'cateto', idea: 'triangulo-rectangulo', nivel: 2, m, n } };
  }
  const PARES_N = [[6, 3], [4, 2], [12, 9], [10, 5], [6, 2], [8, 4], [12, 8], [15, 9], [12, 6], [10, 4], [9, 3], [20, 16], [6, 4]];
  function proyeccion(rng) {
    const [h, m] = rng.elegir(PARES_N), n = h * h / m;
    return { enunciado: [`En el triángulo ABC, recto en B, la altura BH mide ${h} cm y AH = ${m} cm.`], pregunta: ['¿Cuánto mide HC?'],
      datos: DREC, correcta: n, fmt: cm,
      errores: [er('GE8', m, 'Pensar que la altura cae en el medio de AC es natural, pero eso pasa solo si AB = BC. Aquí h² = m · n da otro HC.'),
        er('GE-SEG-diferencia', h - m, `Restar ${h} − ${m} no da un tramo: h y AH no están en la misma recta.`),
        er('GE-RM3', Math.hypot(h, m), 'Pitágoras en el triángulo ABH está bien hecho, pero da AB, no HC.'),
        er('GE18', h * h, `${f(h * h)} es h²; falta dividir entre AH.`)],
      solucion: [[`La altura al cuadrado es AH por HC: ${f(h * h)} = ${m} · HC.`], ['HC = ', v('x', cm(n)), '.']], _datos: { tipo: 'proyeccion', idea: 'triangulo-rectangulo', nivel: 2, h, m } };
  }
  const SEMI = [[16, 4], [25, 9], [20, 5], [18, 2], [9, 1], [32, 2], [12, 3], [27, 3], [36, 4], [50, 2]];
  function semicirculo(rng) {
    const [d, m] = rng.elegir(SEMI), c = Math.sqrt(d * m);
    return { enunciado: [`B está en una semicircunferencia de diámetro AC = ${d} cm; la perpendicular desde B a AC cae en H, con AH = ${m} cm.`], pregunta: ['¿Cuánto mide la cuerda AB?'],
      datos: [D.semi, D.rec, D.alt, D.cat],
      correcta: c, fmt: cm,
      errores: [er('GE18', Math.sqrt(m * (d - m)), `√(${m} · ${d - m}) está bien calculado, pero es la altura BH. La cuerda AB es un cateto.`),
        er('GE-RM1', Math.sqrt((d - m) * d), 'Ver el ángulo recto en B está bien, pero con HC sale BC. AB toca a A y va con AH.'),
        er('GE11', Math.sqrt(d * d - m * m), 'Pitágoras con el diámetro está bien pensado, pero AH no es un cateto del triángulo ABC.')],
      solucion: [[`B ve el diámetro en ángulo recto, así que AB² = AC · AH = ${d} · ${m} = ${f(d * m)}.`], ['AB = ', v('x', cm(c)), '.']], _datos: { tipo: 'semicirculo', idea: 'triangulo-rectangulo', nivel: 3, d, m } };
  }
  const MARLEN = [[4, 5, 6], [5, 7, 8], [3, 6, 7], [6, 7, 9], [2, 5, 6], [5, 8, 10], [7, 9, 11], [4, 8, 9], [6, 9, 10], [3, 7, 8]];
  function marlen(rng) {
    const [pa, pb, pc] = rng.elegir(MARLEN), pd = Math.sqrt(pa * pa + pc * pc - pb * pb);
    return { enunciado: [`P está dentro del rectángulo ABCD, con PA = ${pa} cm, PB = ${pb} cm y PC = ${pc} cm.`], pregunta: ['¿Cuánto mide PD?'],
      datos: [D.marlen],
      correcta: pd, fmt: cm,
      errores: [er('GE-RM5', Math.sqrt(pa * pa + pb * pb - pc * pc), 'Usar los cuadrados está bien, pero se emparejan vértices opuestos: PA con PC, y PB con PD.'),
        er('GE-RM5', pa + pc - pb, 'Emparejar los vértices opuestos está bien, pero Marlen junta los cuadrados, no las distancias.'),
        er('GE11', Math.hypot(pa, pc), 'Pitágoras no sirve aquí: APC no es un triángulo rectángulo.')],
      solucion: [[`PA y PC van a vértices opuestos: ${f(pa * pa)} + ${f(pc * pc)} = ${f(pb * pb)} + PD².`], ['PD² = ', String(pa * pa + pc * pc - pb * pb), ', así que PD', ig(pd), v('x', cm(pd).replace('≈ ', '')), '.']], _datos: { tipo: 'marlen', idea: 'triangulo-rectangulo', nivel: 3, pa, pb, pc } };
  }

  // ---------- Idea 2: Euclides ----------
  const EU_AG = [], EU_OB = [];
  for (let a = 4; a <= 15; a++) for (let c = 3; c <= 15; c++) for (let m = 1; m < c; m++) for (const ob of [false, true]) {
    const b2 = a * a + c * c + (ob ? 2 : -2) * a * m, b = Math.round(Math.sqrt(b2));
    if (b * b === b2 && b !== a && b !== c && existe(a, b, c) && (ob || m < a)) (ob ? EU_OB : EU_AG).push([a, c, m, b]);
  }
  const ALT_EU = EU_AG.filter(([, c, m]) => Number.isInteger(Math.sqrt(c * c - m * m))).filter(([a, , m]) => m < a);
  const DEU = [D.euA, D.euO, D.euM];
  function agudo(rng) {
    const [a, c, m, b] = rng.elegir(EU_AG);
    return { enunciado: [`En el triángulo ABC, a = BC = ${a} cm, c = AB = ${c} cm, el ángulo B es agudo y la proyección de AB sobre BC mide ${m} cm.`], pregunta: ['¿Cuánto mide AC?'],
      datos: DEU, correcta: b, fmt: cm,
      errores: [er('GE-EUC1', Math.sqrt(a * a + c * c + 2 * a * m), 'Corregir a Pitágoras está bien, pero con B agudo la corrección se resta.'),
        er('GE11', Math.hypot(a, c), 'a² + c² sería cierto solo con B recto. Aquí B es agudo, y falta restar 2a · m.'),
        er('GE-EUC2', Math.sqrt(a * a + c * c - a * m), `Restar está bien, pero la corrección es 2a · m = ${f(2 * a * m)}, no a · m.`),
        er('GE-SEG-diferencia', a - m, `${a - m} cm es HC, lo que queda de BC después de la proyección; AC sube desde C hasta A.`)],
      solucion: [[`B es agudo: b² = ${f(a * a)} + ${f(c * c)} − 2 · ${a} · ${m} = ${f(b * b)}.`], ['AC = ', v('x', cm(b)), '.']], _datos: { tipo: 'agudo', idea: 'euclides', nivel: 1, a, c, m } };
  }
  function obtuso(rng) {
    const [a, c, m, b] = rng.elegir(EU_OB);
    return { enunciado: [`En el triángulo ABC, a = BC = ${a} cm, c = AB = ${c} cm y el ángulo B es obtuso. La proyección de AB sobre la recta BC mide ${m} cm.`], pregunta: ['¿Cuánto mide AC?'],
      datos: DEU, correcta: b, fmt: cm,
      errores: [er('GE-EUC1', Math.sqrt(a * a + c * c - 2 * a * m), 'Corregir a Pitágoras está bien, pero con B obtuso la proyección cae fuera y la corrección se suma.'),
        er('GE11', Math.hypot(a, c), 'a² + c² sería cierto solo con B recto. Con B obtuso, AC es más largo.'),
        er('GE-EUC2', Math.sqrt(a * a + c * c + a * m), `Sumar está bien, pero la corrección es 2a · m = ${f(2 * a * m)}, no a · m.`),
        er('GE-EUC4', a + c, `${a + c} cm suma los dos lados, como si el triángulo se estirara en línea recta; AC siempre es menor que esa suma.`)],
      solucion: [[`B es obtuso: b² = ${f(a * a)} + ${f(c * c)} + 2 · ${a} · ${m} = ${f(b * b)}.`], ['AC = ', v('x', cm(b)), '.']], _datos: { tipo: 'obtuso', idea: 'euclides', nivel: 1, a, c, m } };
  }
  function proyEu(rng) {
    const ob = rng.moneda(), [a, c, m, b] = rng.elegir(ob ? EU_OB : EU_AG);
    return { enunciado: [`En el triángulo ABC, a = BC = ${a} cm, c = AB = ${c} cm y b = AC = ${b} cm.`], pregunta: ['¿Cuánto mide la proyección de AB sobre la recta BC?'],
      datos: [...DEU, D.cl1, D.cl2], correcta: m, fmt: cm,
      errores: [er('GE-EUC2', m / 2, `Despejar está bien, pero el término es 2a · m: al dividir entre ${a} queda 2m, no m.`),
        er('GE-EUC2', Math.abs(a * a + c * c - b * b) / a, `La diferencia ${Math.abs(a * a + c * c - b * b)} está bien, pero es 2a · m: hay que dividirla entre 2 · ${a}.`),
        er('GE-EUC1', Math.abs(b * b - c * c) / (2 * a), 'Usar la fórmula está bien, pero falta a² en la cuenta: b² se compara con a² + c².'),
        er('GE-SEG-diferencia', a - m, `${a - m} cm es lo que queda de BC; la proyección de AB se mide desde B.`)],
      solucion: [[`${f(b * b)} es ${ob ? 'mayor' : 'menor'} que ${f(a * a)} + ${f(c * c)} = ${f(a * a + c * c)}: B es ${ob ? 'obtuso' : 'agudo'}, y ${f(b * b)} = ${f(a * a + c * c)} ${ob ? '+' : '−'} ${f(2 * a)}m.`], ['m = ', v('x', cm(m)), '.']],
      _datos: { tipo: 'proyEu', idea: 'euclides', nivel: 2, a, b, c } };
  }
  function alturaEu(rng) {
    const [a, c, m, b] = rng.elegir(ALT_EU), h = Math.sqrt(c * c - m * m);
    return { enunciado: [`Un triángulo tiene a = BC = ${a} cm, c = AB = ${c} cm y b = AC = ${b} cm.`], pregunta: ['¿Cuánto mide la altura que baja de A a BC?'],
      datos: [...DEU, D.pit], correcta: h, fmt: cm,
      errores: [er('GE-RM2', m, `m = ${m} cm está bien calculado, pero es la proyección de AB, no la altura: falta Pitágoras.`),
        er('GE7', c, 'AB llega desde A hasta la recta BC, pero inclinado: no es la altura, que cae a escuadra.'),
        er('GE11', Math.sqrt(c * c + m * m), 'Usar Pitágoras está bien, pero AB es la hipotenusa: se resta m², no se suma.')],
      solucion: [[`B es agudo; de ${f(b * b)} = ${f(a * a)} + ${f(c * c)} − ${f(2 * a)}m sale m = ${m}, y h² = ${f(c * c)} − ${f(m * m)}.`], ['h = ', v('x', cm(h)), '.']], _datos: { tipo: 'alturaEu', idea: 'euclides', nivel: 3, a, b, c } };
  }

  // ---------- Idea 3: Stewart, mediana y bisectriz ----------
  const MEDS = [], BISS = [];
  for (let ba = 3; ba <= 16; ba++) for (let bc = ba + 1; bc <= 18; bc++) for (let ac = bc - ba + 1; ac < ba + bc; ac++) {
    const q = 2 * ba * ba + 2 * bc * bc - ac * ac;
    if (q > 0 && q % 4 === 0 && ac % 2 === 0) MEDS.push([ba, bc, ac, q / 4]);
    if ((ac * ba) % (ba + bc) === 0) { const ad = ac * ba / (ba + bc), dc = ac - ad; BISS.push([ba, bc, ac, ad, dc, ba * bc - ad * dc]); }
  }
  const MEDS_ENT = MEDS.filter(x => Number.isInteger(Math.sqrt(x[3])));
  function mediana(rng) {
    const [ba, bc, ac, bm2] = rng.elegir(MEDS), bm = Math.sqrt(bm2);
    return { enunciado: [`En el triángulo ABC, BA = ${ba} cm, BC = ${bc} cm y AC = ${ac} cm.`], pregunta: ['¿Cuánto mide la mediana BM, que va al punto medio de AC?'],
      datos: [D.med], correcta: bm, fmt: cm,
      errores: [er('GE-MED1', (ba + bc) / 2, `Buscar un largo entre ${ba} y ${bc} es razonable, pero la mediana no es su promedio: depende también de AC.`),
        er('GE-MED2', Math.sqrt((ba * ba + bc * bc) / 2), 'Despejar está bien, pero faltó restar AC² ÷ 2 antes de dividir entre 2.'),
        er('GE-MED4', ac / 2, `La mediana mide la mitad de AC solo si el ángulo B es recto.`),
        er('GE-MED2', Math.sqrt(ba * ba + bc * bc - ac * ac / 2), 'Restar AC² ÷ 2 está bien, pero la mediana va multiplicada por 2: falta dividir entre 2.')],
      solucion: [[`${f(ba * ba)} + ${f(bc * bc)} = 2 · BM² + ${f(ac * ac / 2)}, así que BM² = ${bm2}.`], ['BM', ig(bm), v('x', cm(bm).replace('≈ ', '')), '.']], _datos: { tipo: 'mediana', idea: 'stewart', nivel: 1, ba, bc, ac } };
  }
  function ladoMediana(rng) {
    const [ba, bc, ac, bm2] = rng.elegir(MEDS_ENT), bm = Math.sqrt(bm2);
    return { enunciado: [`En el triángulo ABC, BA = ${ba} cm, AC = ${ac} cm y la mediana BM, que va al punto medio de AC, mide ${bm} cm.`], pregunta: ['¿Cuánto mide BC?'],
      datos: [D.med], correcta: bc, fmt: cm,
      errores: [er('GE-MED2', Math.sqrt(bm2 + ac * ac / 2 - ba * ba), 'Despejar BC² está bien, pero la mediana entra multiplicada por 2: 2 · BM².'),
        er('GE-MED2', Math.sqrt(Math.max(0, 2 * bm2 - ba * ba)), 'Usar 2 · BM² está bien, pero falta sumar AC² ÷ 2 antes de restar BA².'),
        er('GE-MED1', 2 * bm - ba, `Pensar que BM es el promedio de BA y BC da ${f(2 * bm - ba)} cm, pero la mediana no es un promedio de lados.`),
        er('GE-MED2', Math.sqrt(2 * bm2 + ac * ac / 2 + ba * ba), 'Juntar la mediana con AC² ÷ 2 está bien, pero BA² está del mismo lado que BC²: se resta.')],
      solucion: [[`${f(ba * ba)} + BC² = 2 · ${bm2} + ${f(ac * ac / 2)}, así que BC² = ${f(bc * bc)}.`], ['BC = ', v('x', cm(bc)), '.']], _datos: { tipo: 'ladoMediana', idea: 'stewart', nivel: 2, ba, ac, bm } };
  }
  function bisectriz(rng) {
    const [ba, bc, ac, ad, dc, bd2] = rng.elegir(BISS), bd = Math.sqrt(bd2);
    return { enunciado: [`En el triángulo ABC, BA = ${ba} cm, BC = ${bc} cm y AC = ${ac} cm.`], pregunta: ['¿Cuánto mide la bisectriz BD del ángulo B?'],
      datos: [D.raz, D.bis], correcta: bd, fmt: cm,
      errores: [er('GE8', Math.sqrt(ba * bc - ac * ac / 4), `Usar BD² = BA · BC − AD · DC está bien, pero la bisectriz no parte AC por la mitad: AD ÷ DC = ${ba} ÷ ${bc}.`),
        er('GE-MED2', Math.sqrt(ba * bc), `√(${ba} · ${bc}) olvida restar AD · DC = ${ad} · ${dc}.`),
        er('GE8', Math.sqrt((2 * ba * ba + 2 * bc * bc - ac * ac) / 4), 'Ese es el largo de la mediana: la bisectriz llega a otro punto de AC.'),
        er('GE-MED1', (ba + bc) / 2, `Un largo entre ${ba} y ${bc} es razonable, pero la bisectriz no es el promedio de los lados.`)],
      solucion: [[`AD ÷ DC = ${ba} ÷ ${bc}, así que AD = ${ad} y DC = ${dc}; BD² = ${f(ba * bc)} − ${f(ad * dc)} = ${bd2}.`], ['BD', ig(bd), v('x', cm(bd).replace('≈ ', '')), '.']], _datos: { tipo: 'bisectriz', idea: 'stewart', nivel: 2, ba, bc, ac } };
  }
  const PARAL = [[5, 7, 8], [4, 6, 8], [6, 8, 10], [5, 9, 12], [7, 9, 10], [6, 7, 9], [4, 7, 9], [8, 9, 13], [3, 5, 6], [6, 9, 11]];
  function paralelogramo(rng) {
    const [p, q, d] = rng.elegir(PARAL), e2 = 2 * (p * p + q * q) - d * d, e = Math.sqrt(e2);
    return { enunciado: [`Un paralelogramo tiene lados de ${p} cm y ${q} cm, y una diagonal de ${d} cm.`], pregunta: ['¿Cuánto mide la otra diagonal?'],
      datos: [D.paral, D.med], correcta: e, fmt: cm,
      errores: [er('GE-MED5', e / 2, 'La mediana del triángulo está bien calculada, pero es solo la mitad de la diagonal.'),
        er('GE-MED2', Math.sqrt(2 * (p * p + q * q)), `Usar la suma de los cuadrados está bien, pero falta restar ${d}².`),
        er('GE-MED1', (p + q) / 2, 'Un promedio de los lados no da una diagonal: hay que usar la mediana.')],
      solucion: [[`La mitad de la otra diagonal es una mediana del triángulo de lados ${p}, ${q} y ${d}: diagonal² = 2 · (${f(p * p)} + ${f(q * q)}) − ${f(d * d)} = ${e2}.`], ['La diagonal mide ', v('x', cm(e)), '.']], _datos: { tipo: 'paralelogramo', idea: 'stewart', nivel: 3, p, q, d } };
  }

  // ---------- Idea 4: Herón ----------
  const HER = [[5, 5, 6], [5, 5, 8], [9, 10, 17], [7, 15, 20], [10, 13, 13], [5, 12, 13], [8, 15, 17], [9, 12, 15], [6, 25, 29], [13, 20, 21],
    [10, 17, 21], [13, 13, 24], [12, 17, 25], [17, 25, 28], [15, 15, 24], [11, 13, 20], [25, 29, 36], [3, 25, 26], [7, 24, 25], [6, 8, 10], [16, 25, 39], [13, 14, 15]];
  const DHER = [D.her, D.sp];
  function area(rng) {
    const [a, b, c] = rng.elegir(HER), { s, S } = heron(a, b, c);
    return { enunciado: [`Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm.`], pregunta: ['¿Cuál es su área?'],
      datos: DHER, correcta: S, fmt: cm2,
      errores: [er('GE7', a * b / 2, `Base por altura entre 2 está bien, pero ${b} cm es un lado inclinado, no la altura de la base de ${a} cm.`),
        er('GE7', b * c / 2, `Base por altura entre 2 está bien, pero ${c} cm es un lado, no la altura de la base de ${b} cm.`),
        er('GE4', a + b + c, `${a + b + c} cm es el perímetro: mide el borde, no la región.`),
        er('GE-HER2', S * S, `El producto s(s − a)(s − b)(s − c) = ${f(S * S)} está bien, pero es S²: falta la raíz.`)],
      solucion: [[`s = ${s}, y S = √(${s} · ${s - a} · ${s - b} · ${s - c}).`], ['S = ', v('x', cm2(S)), '.']], _datos: { tipo: 'area', idea: 'heron', nivel: 1, a, b, c } };
  }
  function alturaH(rng) {
    const [a, b, c] = rng.elegir(HER), { S } = heron(a, b, c), L = rng.elegir([a, b, c]), h = 2 * S / L, otro = [a, b, c].find(x => x !== L);
    return { enunciado: [`Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm.`], pregunta: [`¿Cuánto mide la altura que cae sobre el lado de ${L} cm?`],
      datos: [...DHER, D.area], correcta: h, fmt: cm,
      errores: [er('GE-HER1', S / L, `El área ${f(S)} cm² está bien, pero base por altura va entre 2: h = 2S ÷ ${L}.`),
        er('GE4', S, `${f(S)} es el área en cm², no una altura: falta dividir por la base.`),
        er('GE-HER1', 2 * S / otro, 'Usar 2S ÷ base está bien, pero dividiste por otro lado: la base es el lado donde cae la altura.')],
      solucion: [[`Con Herón, S = ${f(S)} cm², y ${L} · h ÷ 2 = ${f(S)}.`], ['h', ig(h), v('x', cm(h).replace('≈ ', '')), '.']], _datos: { tipo: 'alturaH', idea: 'heron', nivel: 2, a, b, c, L } };
  }
  function escala(rng) {
    const [a, b, c] = rng.elegir(HER.filter(x => x[2] <= 21)), k = rng.elegir([2, 3]), { S } = heron(a, b, c);
    return { enunciado: [`Un triángulo de lados ${a} cm, ${b} cm y ${c} cm tiene ${f(S)} cm² de área.`], pregunta: [`¿Cuál es el área de otro con lados de ${f(k * a)} cm, ${f(k * b)} cm y ${f(k * c)} cm?`],
      datos: DHER, correcta: k * k * S, fmt: cm2,
      errores: [er('GE1', k * S, `Es cierto que los lados se multiplicaron por ${k}. Pero bajo la raíz de Herón quedan cuatro factores ${k}: el área va por ${f(k * k)}.`),
        er('GE2', k * k * k * S, `Ver que el área crece más que los lados está bien, pero ${k}³ es para volúmenes.`),
        er('GE-HER2', S + k, 'Sumar no sirve: al alargar los lados, el área se multiplica.')],
      solucion: [[`Con Herón, s y cada resta quedan ${k} veces mayores, y la raíz de ${k}⁴ es ${f(k * k)}.`], ['S = ', v('x', cm2(k * k * S)), '.']], _datos: { tipo: 'escala', idea: 'heron', nivel: 2, a, b, c, k } };
  }
  function inradio(rng) {
    const [a, b, c] = rng.elegir(HER), { s, S } = heron(a, b, c), r = S / s;
    return { enunciado: [`Un triángulo tiene lados de ${a} cm, ${b} cm y ${c} cm.`], pregunta: ['¿Cuánto mide el radio de su circunferencia inscrita?'],
      datos: [...DHER, D.inr], correcta: r, fmt: cm,
      errores: [er('GE-HER3', S / (a + b + c), `S = r · s usa el semiperímetro ${s}, no el perímetro ${a + b + c}.`),
        er('GE4', S, `${f(S)} es el área; falta dividirla entre s.`),
        er('GE-HER1', 2 * S / s, 'Igualar el área con r · s está bien, pero no lleva 2: r = S ÷ s.')],
      solucion: [[`s = ${s} y S = ${f(S)} cm²; r = ${f(S)} ÷ ${s}.`], ['r', ig(r), v('x', cm(r).replace('≈ ', '')), '.']], _datos: { tipo: 'inradio', idea: 'heron', nivel: 3, a, b, c } };
  }

  // ---------- Idea 5: cuerdas, secantes y tangente ----------
  function cuerdas(rng) {
    let pa, pb, pc, pd; do { pa = rng.entero(2, 9); pb = rng.entero(2, 12); pc = rng.entero(1, 9); pd = pa * pb / pc; } while (pd * 100 % 1 !== 0 || pc === pa || pc === pb);
    return { enunciado: [`Dos cuerdas se cortan en P. Una queda en PA = ${pa} cm y PB = ${pb} cm; la otra tiene PC = ${pc} cm.`], pregunta: ['¿Cuánto mide PD?'],
      datos: [D.cuer, D.tr], correcta: pd, fmt: cm,
      errores: [er('GE-POT3', pa + pb - pc, 'Comparar las dos cuerdas está bien, pero no miden igual: lo que se iguala son los productos de sus tramos.'),
        er('GE-POT3', pa * pc / pb, `Armar una proporción está bien, pero los tramos van así: ${pa} · ${pb} = ${pc} · PD.`),
        er('GE-POT1', (pa + pb) / 2, 'El promedio de PA y PB no aparece en esta regla: se multiplican los tramos.')],
      solucion: [[`El producto de los tramos de cada cuerda es el mismo: ${pa} · ${pb} = ${pc} · PD.`], ['PD = ', v('x', cm(pd)), '.']], _datos: { tipo: 'cuerdas', idea: 'potencia', nivel: 1, pa, pb, pc } };
  }
  function tangente(rng) {
    let pt, divs; do { pt = rng.entero(3, 14); divs = []; for (let d = 1; d < pt; d++) if ((pt * pt) % d === 0 && 4 * d >= pt) divs.push(d); } while (!divs.length);
    const pa = rng.elegir(divs), pb = pt * pt / pa, ab = pb - pa;
    return { enunciado: [`Desde P, fuera de una circunferencia, una secante la corta en A y B con PA = ${pa} cm y AB = ${ab} cm.`], pregunta: ['¿Cuánto mide la tangente PT?'],
      datos: [D.tan, D.tr], correcta: pt, fmt: cm,
      errores: [er('GE-POT2', Math.sqrt(pa * ab), `Multiplicar está bien, pero con la secante entera PB = ${pb} cm, no con la cuerda AB.`),
        er('GE-POT1', (pa + pb) / 2, `Buscar un valor entre ${pa} y ${pb} está bien, pero la tangente no es su promedio: PT² = PA · PB.`),
        er('GE-POT1', pa * pb, `${pa} · ${pb} = ${f(pa * pb)} es PT², no PT: falta la raíz.`),
        er('GE-SEG-diferencia', ab, `${ab} cm es la cuerda AB, lo que va de A a B; la tangente es otro segmento.`)],
      solucion: [[`PB = ${pa} + ${ab} = ${pb}, y PT² = ${pa} · ${pb} = ${f(pt * pt)}.`], ['PT = ', v('x', cm(pt)), '.']], _datos: { tipo: 'tangente', idea: 'potencia', nivel: 1, pa, ab } };
  }
  function secantes(rng) {
    let pa, ab, pc, pd; do { pa = rng.entero(2, 8); ab = rng.entero(2, 10); pc = rng.entero(2, 9); pd = (pa * (pa + ab)) / pc; } while (pd * 100 % 1 !== 0 || pc * pc >= pa * (pa + ab) || pc === pa || pd > 2 * (pa + ab));
    return { enunciado: [`Desde P salen dos secantes: una corta en A y B con PA = ${pa} cm y AB = ${ab} cm; la otra corta en C y D con PC = ${pc} cm.`], pregunta: ['¿Cuánto mide PD?'],
      datos: [D.sec, D.tr], correcta: pd, fmt: cm,
      errores: [er('GE-POT2', pa * ab / pc, `Igualar productos está bien, pero con la secante entera PB = ${pa + ab}, no con la cuerda AB.`),
        er('GE-SEG-diferencia', pd - pc, `${f(pd - pc)} cm es la cuerda CD; la pregunta es por PD, la secante entera.`),
        er('GE-POT3', pa + ab + pa - pc, 'Igualar las secantes enteras no vale: se igualan los productos.')],
      solucion: [[`Tramo exterior por secante entera, en las dos: ${pa} · ${pa + ab} = ${pc} · PD.`], ['PD = ', v('x', cm(pd)), '.']], _datos: { tipo: 'secantes', idea: 'potencia', nivel: 2, pa, ab, pc } };
  }
  function cuerdaX(rng) {
    let x, k, pc, pd; do { x = rng.entero(2, 9); k = rng.entero(1, 8); const p = x * (x + k); pc = rng.entero(2, 9); pd = p / pc; } while (!Number.isInteger(pd) || pd === pc || pc === x || pc === x + k);
    return { enunciado: [`Las cuerdas AB y CD se cortan en P. PA = x cm, PB = (x + ${k}) cm, PC = ${pc} cm y PD = ${pd} cm.`], pregunta: ['¿Cuánto mide la cuerda AB?'],
      datos: [D.cuer, D.tr], correcta: 2 * x + k, fmt: cm,
      errores: [er('GE-POT4', x, `x = ${x} está bien despejado, pero es PA; la cuerda entera es PA + PB.`),
        er('GE-POT4', x + k, `${x + k} cm es PB; falta sumarle PA.`),
        er('GE-POT3', pc + pd, `${pc + pd} cm es la otra cuerda, CD: las cuerdas no tienen por qué medir igual.`)],
      solucion: [[`x(x + ${k}) = ${pc} · ${pd} = ${f(pc * pd)}, y la medida positiva es x = ${x}.`], ['AB = ', String(x), ' + ', String(x + k), ' = ', v('x', cm(2 * x + k)), '.']], _datos: { tipo: 'cuerdaX', idea: 'potencia', nivel: 3, k, pc, pd } };
  }

  // ---------- Idea 6: Ptolomeo y Viète ----------
  const TERNAS_H = { 5: [[3, 4]], 10: [[6, 8]], 13: [[5, 12]], 25: [[7, 24], [15, 20]], 65: [[16, 63], [33, 56], [25, 60], [39, 52]], 85: [[13, 84], [36, 77], [40, 75], [51, 68]] };
  const CUADS = [];
  for (const [h, ts] of Object.entries(TERNAS_H)) for (const [p, q] of ts) for (const [u, w] of ts) for (const [ab, bc] of [[p, q], [q, p]]) for (const [ad, cd] of [[u, w], [w, u]])
    if (!(ab === ad && bc === cd)) CUADS.push({ ac: +h, ab, bc, cd, da: ad, bd: (ab * cd + ad * bc) / +h });
  const TRAPS = [];
  for (let h = 3; h <= 12; h++) for (let k = 1; k <= 9; k++) { const l = Math.hypot(h, k); if (!Number.isInteger(l)) continue; for (let b = 2; b <= 14; b++) TRAPS.push({ B: b + 2 * k, b, l, d2: l * l + (b + 2 * k) * b }); }
  function arco(rng) {
    const pb = rng.entero(2, 12), pc = rng.entero(2, 12), pa = pb + pc;
    return { enunciado: [`ABC es un triángulo equilátero inscrito y P está en el arco BC que no contiene a A. PA = ${pa} cm y PB = ${pb} cm.`], pregunta: ['¿Cuánto mide PC?'],
      datos: [D.pto, D.equi], correcta: pc, fmt: cm,
      errores: [er('GE-PTO2', pa + pb, 'Usar Ptolomeo está bien, pero PA es la diagonal: PA = PB + PC, así que PC = PA − PB.'),
        er('GE11', Math.sqrt(pa * pa - pb * pb), 'El triángulo PAB no es rectángulo: Pitágoras no sirve aquí.'),
        er('GE-PTO3', pb, 'PB y PC miden igual solo si P está en el medio del arco BC.')],
      solucion: [['Ptolomeo en ABPC, con los lados del equilátero iguales: PA = PB + PC.'], [`PC = ${pa} − ${pb} = `, v('x', cm(pc)), '.']], _datos: { tipo: 'arco', idea: 'ptolomeo', nivel: 1, pa, pb } };
  }
  function trapecio(rng) {
    const q = rng.elegir(TRAPS), d = Math.sqrt(q.d2);
    return { enunciado: [`Un trapecio isósceles inscrito tiene bases de ${q.B} cm y ${q.b} cm, y lados no paralelos de ${q.l} cm.`], pregunta: ['¿Cuánto mide su diagonal?'],
      datos: [D.pto, D.trap], correcta: d, fmt: cm,
      errores: [er('GE11', Math.hypot(q.l, q.b), 'Pensar en Pitágoras es natural, pero el lado y la base menor no forman un ángulo recto: Ptolomeo sí sirve aquí.'),
        er('GE-PTO2', Math.sqrt(q.B * q.b), `Multiplicar las bases está bien, pero falta sumar ${q.l} · ${q.l}, el producto del otro par de lados opuestos.`),
        er('GE-PTO4', (q.B + q.b) / 2, `${f((q.B + q.b) / 2)} cm es la mediana del trapecio, que une los puntos medios de los lados: no es una diagonal.`),
        er('GE11', Math.hypot(q.l, q.B), 'Pitágoras con el lado y la base mayor no sirve: no forman un ángulo recto.')],
      solucion: [[`Las diagonales son iguales: d · d = ${q.B} · ${q.b} + ${q.l} · ${q.l} = ${q.d2}.`], ['d', ig(d), v('x', cm(d).replace('≈ ', '')), '.']], _datos: { tipo: 'trapecio', idea: 'ptolomeo', nivel: 2, B: q.B, b: q.b, l: q.l } };
  }
  function diagonal(rng) {
    const q = rng.elegir(CUADS.filter(x => Number.isInteger(x.bd * 100)));
    return { enunciado: [`ABCD está inscrito en una circunferencia: AB = ${q.ab} cm, BC = ${q.bc} cm, CD = ${q.cd} cm, DA = ${q.da} cm y la diagonal AC = ${q.ac} cm.`], pregunta: ['¿Cuánto mide BD?'],
      datos: [D.pto], correcta: q.bd, fmt: cm,
      errores: [er('GE-PTO2', (q.ab * q.bc + q.cd * q.da) / q.ac, 'Multiplicar pares de lados está bien, pero Ptolomeo usa lados opuestos (AB con CD), no consecutivos.'),
        er('GE-PTO2', q.ab * q.cd + q.da * q.bc, `${f(q.ab * q.cd + q.da * q.bc)} es la suma de productos, bien; falta dividir entre AC = ${q.ac}.`),
        er('GE-PTO3', q.ac, 'Las diagonales miden igual solo en casos especiales, como el rectángulo o el trapecio isósceles.'),
        er('GE-PTO3', Math.sqrt(q.ab * q.cd + q.da * q.bc), 'Sumar los productos de lados opuestos está bien, pero igualarlos a BD² supone BD = AC, y aquí AC es otra.')],
      solucion: [[`${q.ac} · BD = ${q.ab} · ${q.cd} + ${q.da} · ${q.bc} = ${f(q.ab * q.cd + q.da * q.bc)}.`], ['BD = ', v('x', cm(q.bd)), '.']], _datos: { tipo: 'diagonal', idea: 'ptolomeo', nivel: 2, ac: q.ac, ab: q.ab } };
  }
  function viette(rng) {
    const q = rng.elegir(CUADS.filter(x => Number.isInteger(x.ac / x.bd * 100) && x.ac !== x.bd)), r = q.ac / q.bd;
    return { enunciado: [`ABCD está inscrito en una circunferencia, con AB = ${q.ab} cm, BC = ${q.bc} cm, CD = ${q.cd} cm y DA = ${q.da} cm.`], pregunta: ['¿Cuánto vale AC ÷ BD?'],
      datos: [D.vie], correcta: r, fmt: nro,
      errores: [er('GE-PTO2', 1 / r, 'El armado está bien, pero al revés: arriba van los lados que salen de A y de C, los extremos de AC.'),
        er('GE-PTO3', 1, 'El cociente vale 1 solo si las diagonales miden igual, y aquí los lados no lo permiten.'),
        er('GE-PTO2', (q.ab * q.cd) / (q.da * q.bc), 'Comparar productos de lados está bien, pero Viète suma los productos de los lados que comparten un vértice con cada diagonal.')],
      solucion: [[`(${q.ab} · ${q.da} + ${q.bc} · ${q.cd}) ÷ (${q.ab} · ${q.bc} + ${q.da} · ${q.cd}) = ${f(q.ab * q.da + q.bc * q.cd)} ÷ ${f(q.ab * q.bc + q.da * q.cd)}.`], ['AC ÷ BD = ', v('x', nro(r)), '.']], _datos: { tipo: 'viette', idea: 'ptolomeo', nivel: 3, ab: q.ab, bc: q.bc } };
  }

  const TIPOS = { altura, cateto, proyeccion, semicirculo, marlen, agudo, obtuso, proyEu, alturaEu, mediana, ladoMediana, bisectriz, paralelogramo,
    area, alturaH, escala, inradio, cuerdas, tangente, secantes, cuerdaX, arco, trapecio, diagonal, viette };
  const IDEAS = {
    'triangulo-rectangulo': ['altura', 'cateto', 'proyeccion', 'semicirculo', 'marlen'],
    euclides: ['agudo', 'obtuso', 'proyEu', 'alturaEu'],
    stewart: ['mediana', 'ladoMediana', 'bisectriz', 'paralelogramo'],
    heron: ['area', 'alturaH', 'escala', 'inradio'],
    potencia: ['cuerdas', 'tangente', 'secantes', 'cuerdaX'],
    ptolomeo: ['arco', 'trapecio', 'diagonal', 'viette'],
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas.
  const PAPEL = { 'papel-1': 'altura', 'papel-2': 'agudo', 'papel-3': 'mediana', 'papel-4': 'area', 'papel-5': 'tangente', 'papel-6': 'trapecio', 'papel-7': 'semicirculo', 'papel-8': 'secantes' };
  // Prueba del curso (reserva rme-01 y rme-02: catalogo/pruebas/geometria.json).
  const PRUEBA = { 'rme-01': 'cateto', 'rme-02': 'tangente' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || PRUEBA[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng);
      const errores = pr.errores.filter(e => Number.isFinite(e.valor) && e.valor > 0 && P.enEscala(e.valor, pr.correcta, e.id));
      const alternativas = P.armar({ correcta: pr.correcta, errores, rng, texto: pr.fmt });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: pr.correcta, unidad: '' }, _datos: Object.assign({ valor: pr.correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Relaciones métricas', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
