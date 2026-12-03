/*
 * Generador «Áreas de regiones triangulares y cuadrangulares»: la práctica de las cinco ideas de
 * geometria.areas-poligonales (contenido/teoria/geometria/areas-poligonales.js). Formato "predicciones"
 * (docs/arquitectura.md). Funciona en el navegador (window.Generadores['geo-areas-triangulares']) y en Node (require).
 * Propuesta: docs/etapa12/propuesta-geometria.md §7a. Etapa 12 (3 dic 2026): reemplaza al generador de la versión
 * 0.1.0, que no separaba los tipos por idea ni traía Datos, y usaba senos que la rama no da.
 *
 * Tipos por idea (nivel 1: un paso; 2: dos pasos; 3: de examen):
 *   area-del-triangulo        base (1): base y altura · fuera (2): la altura cae fuera · otra (2): la altura sobre
 *                             otro lado · treinta (3): isósceles con 30° en la punta
 *   razon-de-areas            cev (1): la parte de una razón · total (2): el total desde una parte · cadena (2): dos
 *                             cercas a puntos medios · punto (3): un punto en la ceviana
 *   paralelogramos-y-rombos   par (1): base y altura · rombo (1): por sus diagonales · romboL (2): con lado y diagonal ·
 *                             par30 (3): lados y 30°
 *   trapecios-y-trapezoides   trap (1): bases y altura · trapH (2): la altura desde el área · diag (2): diagonales
 *                             perpendiculares · trapIso (3): isósceles con sus costados
 *   relaciones-cuadrilateros  pdentro (1): P dentro del paralelogramo · varignon (1): los puntos medios · cuatro (2): el
 *                             cuarto triángulo de P · trapLat (3): los costados del trapecio
 * Todos se resuelven con el texto (sin figura).
 *
 * Datos (punto 13; molde §4): una línea por dato, las mismas de la teoría, nunca el paso hecho. Errores: GE7 y GE4
 * (documentados), GE5 y GE6 (parciales), GE-AR (hipótesis) (docs/investigacion/geometria-ideas-erroneas.md). Cada
 * explicación empieza por lo que el alumno hizo bien o dice qué es el valor que dio. Cuentas comprobadas aparte
 * (casos.json, «verificacion») y en generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'geo-areas-triangulares';
  const GE = 'docs/investigacion/geometria-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);
  const r2 = x => Math.round(x * 100) / 100;
  const exacto = x => Math.abs(r2(x) - x) < 1e-9;
  const con = u => x => `${exacto(x) ? '' : '≈ '}${f(r2(x))} ${u}`;
  const m = con('m'), cm = con('cm'), m2 = con('m²'), cm2 = con('cm²');
  const RESPALDO = { GE7: 'documentado', GE4: 'documentado', GE5: 'parcial', GE6: 'parcial' };
  const er = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: RESPALDO[id] || 'hipotesis', fuente: RESPALDO[id] ? GE : null });
  // Ternas pitagóricas (tramo, altura, lado inclinado): los largos salen enteros.
  const TERNAS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17], [12, 16, 20], [16, 12, 20], [7, 24, 25], [20, 15, 25]];

  const D = {
    area: 'Área de un triángulo: S = b · h ÷ 2.',
    alt: 'Altura h: va del vértice opuesto a la recta de la base, a escuadra, aunque caiga fuera del lado.',
    dos: 'Con dos lados como base, cada uno con su altura: a · hₐ = b · h_b.',
    t30: 'En un triángulo rectángulo con 30°, el cateto opuesto a 30° mide la mitad de la hipotenusa.',
    pit: 'Pitágoras: la hipotenusa al cuadrado es la suma de los cuadrados de los catetos.',
    cev: 'Dos triángulos con el mismo vértice y sus bases en una misma recta tienen la misma altura.',
    raz: 'Misma altura: S₁ ÷ S₂ = m ÷ n, con m y n las bases.',
    med: 'Una mediana va de un vértice al punto medio del lado de enfrente.',
    par: 'Área de un paralelogramo: S = b · h, con h la distancia a escuadra entre la base y el lado opuesto.',
    rom: 'Área de un rombo: S = d₁ · d₂ ÷ 2, con sus diagonales.',
    romd: 'Las diagonales de un rombo se cortan a escuadra y se parten por la mitad.',
    trap: 'Área de un trapecio: S = (B + b) ÷ 2 · h, con B y b las bases.',
    talt: 'Altura h del trapecio: la distancia a escuadra entre sus bases paralelas.',
    diag: 'Diagonales perpendiculares: S = d₁ · d₂ ÷ 2.',
    part: 'Una diagonal parte un cuadrilátero en dos triángulos; su área es la suma de los dos.',
    pint: 'P dentro de un paralelogramo de área S: S₁ + S₂ = S ÷ 2, con dos lados opuestos.',
    vari: 'Puntos medios de un cuadrilátero de área S: forman un paralelogramo de área S ÷ 2.',
    trl: 'En un trapecio, las diagonales dejan dos triángulos en los costados con la misma área.',
  };

  // ---------- Idea 1: base y altura del triángulo ----------
  function base(rng) {
    const [p, h, L] = rng.elegir(TERNAS), b = p + rng.entero(2, 14), S = b * h / 2;
    return { enunciado: [`En el triángulo ABC, BC mide ${b} m y AB mide ${L} m. La altura desde A cae dentro de BC y mide ${h} m.`], pregunta: ['¿Cuál es el área?'], datos: [D.area, D.alt], correcta: S, fmt: m2,
      errores: [er('GE7', b * L / 2, `Base por altura entre 2 está bien, pero AB, de ${L} m, está inclinado: no es la altura.`),
        er('GE-AR4', b * h, 'Base y altura están bien elegidas; falta dividir entre 2: base por altura es el rectángulo.'),
        er('GE-AR10', L * h / 2, `La altura de ${h} m es la de BC: con ella va la base BC, no AB.`)],
      solucion: [[`S = ${b} · ${h} ÷ 2 = `, v('x', m2(S)), '.']], _datos: { tipo: 'base', idea: 'area-del-triangulo', nivel: 1 } };
  }
  function fuera(rng) {
    const [p, h, L] = rng.elegir(TERNAS), b = 2 * rng.entero(3, 14), S = b * h / 2;
    return { enunciado: [`En el triángulo ABC, el ángulo B es obtuso. BC mide ${b} m y AB mide ${L} m; la altura desde A cae fuera de BC, a ${p} m de B, y mide ${h} m.`], pregunta: ['¿Cuál es el área?'], datos: [D.area, D.alt], correcta: S, fmt: m2,
      errores: [er('GE7', b * L / 2, 'Base por altura entre 2 está bien, pero AB está inclinado: la altura es la que cae a escuadra.'),
        er('GE-AR1', (b + p) * h / 2, `La altura está bien, pero la base es BC, de ${b} m: el tramo de ${p} m que queda fuera no es de la base.`),
        er('GE-AR4', b * h, 'La base y la altura están bien; falta dividir entre 2.'),
        er('GE-AR1', b > p ? (b - p) * h / 2 : NaN, `La altura está bien, pero el tramo de ${p} m de fuera no se le resta a la base: la base es BC entera.`),
        er('GE-AR4', b * h / 4, 'Base por altura se divide entre 2 una sola vez.')],
      solucion: [['La altura cae fuera, pero la base sigue siendo BC.'], [`S = ${b} · ${h} ÷ 2 = `, v('x', m2(S)), '.']], _datos: { tipo: 'fuera', idea: 'area-del-triangulo', nivel: 2 } };
  }
  function otra(rng) {
    const [p, h, L] = rng.elegir(TERNAS), b = p + rng.entero(2, 15), hc = b * h / L;
    return { enunciado: [`En el triángulo ABC, BC mide ${b} m, AB mide ${L} m y la altura desde A sobre BC mide ${h} m.`], pregunta: ['¿Cuánto mide la altura desde C sobre la recta AB?'], datos: [D.area, D.dos], correcta: hc, fmt: m,
      errores: [er('GE-AR8', h, `${h} m es la altura sobre BC; cada lado tiene su propia altura.`),
        er('GE-AR9', b * h / (2 * L), 'Dividir entre AB está bien, pero lo que se divide es el doble del área.'),
        er('GE-AR9', L * h / b, 'Usar los dos lados está bien, pero al revés: el lado más largo tiene la altura más corta.')],
      solucion: [[`${L} · h = ${b} · ${h} = ${b * h}.`], ['h = ', v('x', m(hc)), '.']], _datos: { tipo: 'otra', idea: 'area-del-triangulo', nivel: 2 } };
  }
  function treinta(rng) {
    const L = 2 * rng.entero(4, 20), S = L * L / 4;
    return { enunciado: [`Un terreno tiene forma de triángulo isósceles, con dos lados iguales de ${L} m y un ángulo de 30° entre ellos.`], pregunta: ['¿Cuál es su área?'], datos: [D.area, D.alt, D.t30], correcta: S, fmt: m2,
      errores: [er('GE7', L * L / 2, 'Un lado igual como base está bien, pero el otro está inclinado: la altura es la mitad de ese lado.'),
        er('GE-AR11', L * L * Math.sqrt(3) / 4, 'Eso es el triángulo equilátero, de 60° en cada esquina; aquí la punta mide 30°.'),
        er('GE-AR4', L * L / 8, `La altura de ${L / 2} m está bien; el área se divide entre 2 una sola vez.`)],
      solucion: [[`h = ${L} ÷ 2 = ${L / 2}.`], [`S = ${L} · ${L / 2} ÷ 2 = `, v('x', m2(S)), '.']], _datos: { tipo: 'treinta', idea: 'area-del-triangulo', nivel: 3 } };
  }

  // ---------- Idea 2: triángulos con la misma altura ----------
  const pq = rng => { for (;;) { const p = rng.entero(1, 5), q = rng.entero(1, 6); if (p !== q) return [p, q]; } };
  function cev(rng) {
    const [p, q] = pq(rng), S = (p + q) * rng.entero(2, 12) * 2, X = S * p / (p + q);
    return { enunciado: [`En el triángulo ABC de ${f(S)} m², D está en BC, con BD y DC en la razón de ${p} a ${q}.`], pregunta: ['¿Cuánto mide el triángulo ABD?'], datos: [D.cev, D.raz], correcta: X, fmt: m2,
      errores: [er('GE-AR2', S / 2, 'La mitad sería justa con D en el punto medio; aquí los tramos no son iguales.'),
        er('GE-AR12', S * q / (p + q), `Repartir por la razón está bien, pero esa es la parte de DC, la de ${q}.`),
        er('GE-AR12', S * p / q, `La razón se reparte sobre ${p + q} partes, no sobre ${q}.`)],
      solucion: [[`${f(S)} · ${p} ÷ ${p + q} = `, v('x', m2(X)), '.']], _datos: { tipo: 'cev', idea: 'razon-de-areas', nivel: 1 } };
  }
  function total(rng) {
    const [p, q] = pq(rng), u = rng.entero(2, 15), X = p * u, S = (p + q) * u;
    return { enunciado: [`D está en el lado BC del triángulo ABC, con BD y DC en la razón de ${p} a ${q}. El triángulo ABD mide ${X} cm².`], pregunta: ['¿Cuánto mide ABC?'], datos: [D.cev, D.raz], correcta: S, fmt: cm2,
      errores: [er('GE-AR12', q * u, 'Esa es la otra parte, ADC; falta sumarle ABD.'),
        er('GE-AR2', 2 * X, 'El doble sería justo con D en el punto medio.'),
        er('GE-AR12', X * (p + q) / q, `ABD tiene ${p} partes, no ${q}: cada parte vale ABD entre ${p}.`)],
      solucion: [[`${X} ÷ ${p} = ${u}.`], [`${p + q} · ${u} = `, v('x', cm2(S)), '.']], _datos: { tipo: 'total', idea: 'razon-de-areas', nivel: 2 } };
  }
  function cadena(rng) {
    const S = 40 * rng.entero(5, 60);
    return { enunciado: [`Un terreno triangular ABC mide ${f(S)} m². Una cerca va de A al punto medio M de BC, y otra de M al punto medio N de AB.`], pregunta: ['¿Cuánto mide el lote BMN?'], datos: [D.med, D.cev, D.raz], correcta: S / 4, fmt: m2,
      errores: [er('GE-AR2', S / 2, 'La primera cerca deja la mitad en ABM; la segunda la vuelve a partir.'),
        er('GE6', S / 3, 'Los tres lotes no miden igual: dos salen de partir ABM y el otro es la mitad entera.'),
        er('GE-AR3', S / 8, 'Son dos cercas, dos mitades: un cuarto, no un octavo.')],
      solucion: [[`${f(S)} ÷ 2 = ${f(S / 2)}.`], [`${f(S / 2)} ÷ 2 = `, v('x', m2(S / 4)), '.']], _datos: { tipo: 'cadena', idea: 'razon-de-areas', nivel: 2 } };
  }
  function punto(rng) {
    const [p, q] = pq(rng), k = rng.entero(1, 3), j = rng.entero(1, 3), S = (p + q) * (k + j) * rng.entero(1, 6) * 2, V = S * q / (p + q) * j / (k + j);
    return { enunciado: [`En el triángulo ABC de ${f(S)} m², D está en BC con BD y DC como ${p} a ${q}, y E está en AD con AE y ED como ${k} a ${j}.`], pregunta: ['¿Cuánto mide el triángulo EDC?'], datos: [D.cev, D.raz], correcta: V, fmt: m2,
      errores: [er('GE-AR3', S * q / (p + q), 'Así sale ADC; falta el segundo reparto, desde C.'),
        er('GE-AR12', S * p / (p + q) * j / (k + j), 'Ese es EBD, del lado de B; EDC está del lado de C.'),
        er('GE-AR12', S * q / (p + q) * k / (k + j), 'Repartir ADC está bien, pero EDC tiene el tramo ED, no AE.')],
      solucion: [[`ADC = ${f(S)} · ${q} ÷ ${p + q} = ${f(S * q / (p + q))}.`], [`EDC = ${f(S * q / (p + q))} · ${j} ÷ ${k + j} = `, v('x', m2(V)), '.']], _datos: { tipo: 'punto', idea: 'razon-de-areas', nivel: 3 } };
  }

  // ---------- Idea 3: paralelogramo y rombo ----------
  const ROMBOS = [[3, 4, 5], [5, 12, 13], [8, 6, 10], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]];
  function par(rng) {
    const [p, h, L] = rng.elegir(TERNAS), b = rng.entero(6, 30), S = b * h;
    return { enunciado: [`Un paralelogramo tiene base de ${b} cm y lados inclinados de ${L} cm. La distancia a escuadra entre la base y el lado de enfrente es ${h} cm.`], pregunta: ['¿Cuál es su área?'], datos: [D.par], correcta: S, fmt: cm2,
      errores: [er('GE5', b * L, `Base por altura está bien, pero el lado de ${L} cm está inclinado: no es la altura.`),
        er('GE-AR4', b * h / 2, 'El paralelogramo no se divide entre 2: es el triángulo el que es la mitad.'),
        er('GE4', 2 * (b + L), `${f(2 * (b + L))} es lo que mide el borde, el perímetro.`)],
      solucion: [[`S = ${b} · ${h} = `, v('x', cm2(S)), '.']], _datos: { tipo: 'par', idea: 'paralelogramos-y-rombos', nivel: 1 } };
  }
  function rombo(rng) {
    const [p, q, L] = rng.elegir(ROMBOS), u = rng.elegir([1, 2, 3]), d1 = 2 * p * u, d2 = 2 * q * u, S = d1 * d2 / 2;
    return { enunciado: [`Las diagonales de un rombo miden ${d1} m y ${d2} m.`], pregunta: ['¿Cuál es su área?'], datos: [D.rom], correcta: S, fmt: m2,
      errores: [er('GE-AR4', d1 * d2, 'Ese es el rectángulo que encierra al rombo; el rombo es la mitad.'),
        er('GE-AR6', d1 * d2 / 4, 'Partir en triángulos está bien, pero son cuatro, no dos.'),
        er('GE-AR5', (L * u) ** 2, 'Ese es el lado al cuadrado: sería un cuadrado. Los lados del rombo no forman ángulo recto.')],
      solucion: [[`S = ${d1} · ${d2} ÷ 2 = `, v('x', m2(S)), '.']], _datos: { tipo: 'rombo', idea: 'paralelogramos-y-rombos', nivel: 1 } };
  }
  function romboL(rng) {
    const [p, q, L] = rng.elegir(ROMBOS), u = rng.elegir([1, 2]), d1 = 2 * p * u, d2 = 2 * q * u, LL = L * u, S = d1 * d2 / 2;
    return { enunciado: [`Un rombo tiene lados de ${LL} cm y una diagonal de ${d1} cm.`], pregunta: ['¿Cuál es su área?'], datos: [D.rom, D.romd, D.pit], correcta: S, fmt: cm2,
      errores: [er('GE7', LL * d1 / 2, 'La otra diagonal no es el lado: el lado va inclinado.'),
        er('GE-AR4', d1 * d2, `La otra diagonal, de ${d2} cm, está bien; falta dividir entre 2.`),
        er('GE-AR6', d1 * d2 / 4, `Pitágoras da media diagonal, ${q * u} cm; la diagonal entera es el doble.`)],
      solucion: [[`(d ÷ 2)² = ${LL}² − ${p * u}² = ${(q * u) ** 2}, así que d = ${d2}.`], [`S = ${d1} · ${d2} ÷ 2 = `, v('x', cm2(S)), '.']], _datos: { tipo: 'romboL', idea: 'paralelogramos-y-rombos', nivel: 2 } };
  }
  function par30(rng) {
    const a = rng.entero(5, 25), b = 2 * rng.entero(2, 12), S = a * b / 2;
    return { enunciado: [`Un paralelogramo tiene lados de ${a} m y ${b} m, con un ángulo de 30° entre ellos.`], pregunta: ['¿Cuál es su área?'], datos: [D.par, D.t30], correcta: S, fmt: m2,
      errores: [er('GE5', a * b, 'Multiplicar dos lados da el área solo si forman ángulo recto.'),
        er('GE-AR4', a * b / 4, `La altura de ${b / 2} m está bien; el paralelogramo no se divide entre 2.`),
        er('GE-AR11', a * b * Math.sqrt(3) / 2, 'Eso usa la altura de un triángulo de 60°; con 30°, la altura es la mitad del lado.')],
      solucion: [[`h = ${b} ÷ 2 = ${b / 2}.`], [`S = ${a} · ${b / 2} = `, v('x', m2(S)), '.']], _datos: { tipo: 'par30', idea: 'paralelogramos-y-rombos', nivel: 3 } };
  }

  // ---------- Idea 4: trapecio y cuadrilátero cualquiera ----------
  function trap(rng) {
    const b = rng.entero(3, 15), B = b + rng.entero(2, 16), h = rng.entero(2, 14), S = (B + b) * h / 2;
    return { enunciado: [`Un trapecio tiene bases de ${B} m y ${b} m, y su altura mide ${h} m.`], pregunta: ['¿Cuál es su área?'], datos: [D.trap, D.talt], correcta: S, fmt: m2,
      errores: [er('GE-AR4', (B + b) * h, 'La suma de las bases se divide entre 2: la mediana es la semisuma.'),
        er('GE-AR10', B * h, 'Con la base mayor sola sale un rectángulo que se sale del trapecio.'),
        er('GE-AR12', (B - b) * h / 2, 'Las bases no se restan: la mediana es la semisuma.')],
      solucion: [[`(${B} + ${b}) ÷ 2 = ${f((B + b) / 2)}.`], [`S = ${f((B + b) / 2)} · ${h} = `, v('x', m2(S)), '.']], _datos: { tipo: 'trap', idea: 'trapecios-y-trapezoides', nivel: 1 } };
  }
  function trapH(rng) {
    const b = rng.entero(3, 15), B = b + 2 * rng.entero(1, 8), h = rng.entero(2, 14), S = (B + b) * h / 2;
    return { enunciado: [`Un trapecio mide ${f(S)} cm² y sus bases, ${B} cm y ${b} cm.`], pregunta: ['¿Cuánto mide su altura?'], datos: [D.trap], correcta: h, fmt: cm,
      errores: [er('GE-AR4', S / (B + b), 'Se divide entre la semisuma de las bases, no entre la suma.'),
        er('GE-AR10', S / B, 'Dividir entre la base mayor lo trata como un rectángulo.'),
        er('GE-AR10', 2 * S / b, 'Eso lo trata como un triángulo de base menor.')],
      solucion: [[`(${B} + ${b}) ÷ 2 = ${f((B + b) / 2)}.`], [`h = ${f(S)} ÷ ${f((B + b) / 2)} = `, v('x', cm(h)), '.']], _datos: { tipo: 'trapH', idea: 'trapecios-y-trapezoides', nivel: 2 } };
  }
  function diag(rng) {
    const p = rng.entero(4, 30), q = rng.entero(4, 30), S = p * q / 2;
    return { enunciado: [`Un cuadrilátero que no es rombo tiene diagonales de ${p} cm y ${q} cm, que se cortan a escuadra.`], pregunta: ['¿Cuál es su área?'], datos: [D.diag, D.part], correcta: S, fmt: cm2,
      errores: [er('GE-AR4', p * q, 'Ese es el rectángulo que lo encierra; el cuadrilátero es la mitad.'),
        er('GE-AR6', p * q / 4, 'Con la diagonal entera como base son dos triángulos que suman la mitad, no un cuarto.'),
        er('GE-AR12', p + q, 'Las diagonales no se suman: se multiplican y se divide entre 2.')],
      solucion: [[`S = ${p} · ${q} ÷ 2 = `, v('x', cm2(S)), '.']], _datos: { tipo: 'diag', idea: 'trapecios-y-trapezoides', nivel: 2 } };
  }
  function trapIso(rng) {
    const [p, h, L] = rng.elegir(TERNAS), b = rng.entero(3, 14), B = b + 2 * p, S = (B + b) * h / 2;
    return { enunciado: [`Un trapecio isósceles tiene bases de ${B} m y ${b} m, y sus costados miden ${L} m.`], pregunta: ['¿Cuál es su área?'], datos: [D.trap, D.talt, D.pit], correcta: S, fmt: m2,
      errores: [er('GE7', (B + b) * L / 2, `El costado de ${L} m está inclinado: la altura sale de Pitágoras.`),
        er('GE-AR12', (B + b) * (B - b) / 2, `El tramo de ${p} m es un cateto para hallar la altura, no la altura.`),
        er('GE-AR4', (B + b) * h, `La altura de ${h} m está bien; falta dividir la suma de las bases entre 2.`),
        er('GE-AR10', b * h, `La altura de ${h} m está bien, pero con la base menor sola sale un rectángulo más chico que el trapecio.`)],
      solucion: [[`(${B} − ${b}) ÷ 2 = ${p}, y h² = ${L}² − ${p}² = ${h * h}, así que h = ${h}.`], [`S = (${B} + ${b}) ÷ 2 · ${h} = `, v('x', m2(S)), '.']], _datos: { tipo: 'trapIso', idea: 'trapecios-y-trapezoides', nivel: 3 } };
  }

  // ---------- Idea 5: mitades escondidas en cuadriláteros ----------
  function pdentro(rng) {
    for (;;) {
      const S = 4 * rng.entero(6, 60), a = rng.entero(1, S / 2 - 1);
      if (a * 4 === S) continue;
      return { enunciado: [`P está dentro del paralelogramo ABCD de ${f(S)} m². El triángulo PAB mide ${a} m².`], pregunta: ['¿Cuánto mide el triángulo PCD?'], datos: [D.pint], correcta: S / 2 - a, fmt: m2,
        errores: [er('GE-AR7', a, 'Serían iguales solo con P a media altura; lo que se sabe es que suman la mitad.'),
          er('GE-AR7', S - a, 'PAB y PCD juntos son solo la mitad: faltan PBC y PDA.'),
          er('GE-AR7', S / 4, 'Un cuarto sería justo con P a media altura.')],
        solucion: [[`${f(S)} ÷ 2 = ${f(S / 2)}.`], [`${f(S / 2)} − ${a} = `, v('x', m2(S / 2 - a)), '.']], _datos: { tipo: 'pdentro', idea: 'relaciones-cuadrilateros', nivel: 1 } };
    }
  }
  function varignon(rng) {
    const S = 2 * rng.entero(10, 400);
    return { enunciado: [`Un cuadrilátero mide ${f(S)} cm².`], pregunta: ['¿Cuál es el área del paralelogramo que forman los puntos medios de sus lados?'], datos: [D.vari], correcta: S / 2, fmt: cm2,
      errores: [er('GE-AR7', S / 4, 'Un cuarto es lo que recortan dos esquinas opuestas; las cuatro recortan la mitad.'),
        er('GE-AR7', S, 'El paralelogramo queda adentro: le faltan las cuatro esquinas.'),
        er('GE-AR7', 3 * S / 4, 'Las cuatro esquinas suman la mitad, no un cuarto.')],
      solucion: [[`${f(S)} ÷ 2 = `, v('x', cm2(S / 2)), '.']], _datos: { tipo: 'varignon', idea: 'relaciones-cuadrilateros', nivel: 1 } };
  }
  function cuatro(rng) {
    for (;;) {
      const a = rng.entero(5, 40), c = rng.entero(5, 40), b = rng.entero(5, Math.min(a + c - 3, 60)), d = a + c - b;
      if (d <= 0 || b === d) continue;
      return { enunciado: [`P está dentro del paralelogramo ABCD. Los triángulos PAB, PBC y PCD miden ${a} m², ${b} m² y ${c} m².`], pregunta: ['¿Cuánto mide PDA?'], datos: [D.pint], correcta: d, fmt: m2,
        errores: [er('GE-AR7', b, 'PBC y PDA no tienen por qué ser iguales: se igualan las sumas de opuestos.'),
          er('GE-AR7', a + b - c, 'Los que van juntos son los de lados opuestos: PAB con PCD, PBC con PDA.'),
          er('GE6', (a + b + c) / 3, 'Los triángulos no miden lo mismo: se conservan las sumas de opuestos.'),
          er('GE-AR7', a + b + c, 'PDA es una parte del paralelogramo, no la suma de las otras tres.'),
          er('GE6', (a + c) / 2, 'Promediar los opuestos no da PDA: PDA es lo que le falta a PBC para igualar la suma de PAB y PCD.')],
        solucion: [[`${a} + ${c} = ${a + c}.`], [`${a + c} − ${b} = `, v('x', m2(d)), '.']], _datos: { tipo: 'cuatro', idea: 'relaciones-cuadrilateros', nivel: 2 } };
    }
  }
  function trapLat(rng) {
    const u = rng.entero(3, 20), T = u + rng.entero(4, 40);
    return { enunciado: [`En el trapecio ABCD, AD es paralelo a BC y las diagonales se cortan en O. El triángulo ABD mide ${T} cm² y AOD mide ${u} cm².`], pregunta: ['¿Cuánto mide DOC?'], datos: [D.trl], correcta: T - u, fmt: cm2,
      errores: [er('GE-AR12', u, 'AOD es el triángulo de arriba, no un costado.'),
        er('GE-AR12', T, `ABD está hecho de AOD y AOB: falta quitarle ${u} cm².`),
        er('GE-AR2', T / 2, 'O no es el punto medio de BD: se resta AOD.')],
      solucion: [[`AOB = ${T} − ${u} = ${T - u}.`], ['DOC mide lo mismo que AOB: ', v('x', cm2(T - u)), '.']], _datos: { tipo: 'trapLat', idea: 'relaciones-cuadrilateros', nivel: 3 } };
  }

  const TIPOS = { base, fuera, otra, treinta, cev, total, cadena, punto, par, rombo, romboL, par30, trap, trapH, diag, trapIso, pdentro, varignon, cuatro, trapLat };
  const IDEAS = {
    'area-del-triangulo': ['base', 'fuera', 'otra', 'treinta'],
    'razon-de-areas': ['cev', 'total', 'cadena', 'punto'],
    'paralelogramos-y-rombos': ['par', 'rombo', 'romboL', 'par30'],
    'trapecios-y-trapezoides': ['trap', 'trapH', 'diag', 'trapIso'],
    'relaciones-cuadrilateros': ['pdentro', 'varignon', 'cuatro', 'trapLat'],
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas.
  const PAPEL = { 'papel-1': 'fuera', 'papel-2': 'cev', 'papel-3': 'par', 'papel-4': 'trap', 'papel-5': 'pdentro', 'papel-6': 'treinta', 'papel-7': 'romboL', 'papel-8': 'cadena' };

  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[String(semilla)] || opciones.tipo;
    const idea = opciones.idea && IDEAS[opciones.idea] ? opciones.idea : rng.elegir(Object.keys(IDEAS));
    const tipo = fijo || rng.elegir(IDEAS[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const pr = TIPOS[tipo](rng);
      const errores = pr.errores.filter(e => Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - pr.correcta) >= 0.02 * pr.correcta && P.enEscala(e.valor, pr.correcta, e.id));
      const alternativas = P.armar({ correcta: pr.correcta, errores, rng, texto: pr.fmt });
      if (alternativas.length < 4) continue;
      return { id: `${ID}#${semilla}`, variables: { x: { nombre: 'lo que se pide', color: 'f' } },
        enunciado: pr.enunciado, pregunta: pr.pregunta, datos: pr.datos, alternativas, solucion: pr.solucion,
        respuesta: { valor: pr.correcta, unidad: '' }, _datos: Object.assign({ valor: pr.correcta }, pr._datos) };
    }
    throw new Error(`${ID}: no se pudo generar un problema con 4 alternativas distintas (${tipo})`);
  }

  // TIPOS_POR_IDEA: lo que lee el catálogo para «Practicar por idea» (herramientas/construir-catalogo.js).
  return { id: ID, titulo: 'Áreas de triángulos y cuadriláteros', generar, TIPOS: Object.keys(TIPOS), IDEAS, TIPOS_POR_IDEA: IDEAS };
});
