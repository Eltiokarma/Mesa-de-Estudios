/*
 * Generador «La gradería y la cadena»: práctica de «Sucesiones y series numéricas» (aritmetica.sucesiones-y-series;
 * contenido/teoria/aritmetica/sucesiones-y-series.js), con tipos separados por idea. Formato "predicciones"
 * (docs/arquitectura.md). Funciona en el navegador (window.Generadores['sucesiones-series']) y en Node (require). No usa
 * ningún motor: las cuentas son sumas y productos de enteros.
 *
 * Propuesta: docs/etapa10/propuesta-aritmetica.md §5 y §8 (Gerson delegó el criterio y la revisa después). Objetos, como
 * en la teoría: la gradería del coliseo, la pirámide de cubitos de doña Juana, la alcancía de Rosa, la cadena de avisos y
 * la tira de chocolate. Valores de problema, sin fuente.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 básico, 2 intermedio, 3 examen). generar(semilla, { idea }) da solo los de esa
 * idea; sin idea, las seis con el mismo peso. La unidad es una sola: { unidad } no cambia nada.
 *   progresion-aritmetica   termino (1) · cuantos (2) · dos-terminos (3, San Marcos 2025-II y 2021)
 *   suma-rectangulo         suma-lista (1) · tramo (2) · reparto (3, San Marcos 2019-II)
 *   sumas-notables          impares (1) · cuadrados (2) · sigma (3, San Marcos 2026-I)
 *   diferencias             siguiente (1) · lugar (2) · suma-2o (3, San Marcos 2024-I, 2024-II y 2026-II)
 *   progresion-geometrica   termino-pg (1) · suma-pg (2, San Marcos 2022) · periodos (3, San Marcos 2020-I)
 *   suma-infinita           suma-inf (1) · decimal (2) · pelota (3)
 *
 * Notación (propuesta §6): × para multiplicar y nunca «·»; aₙ el término de lugar n, d la diferencia, δ la segunda
 * diferencia, r la razón, Sₙ la suma. Colores: un color fijo por magnitud, el de la teoría (def.colores): el término
 * naranja, el paso (d, r, δ) turquesa, el lugar carmín, la suma violeta. Sin verde.
 * Datos (docs/plan-calidad.md §3, punto 13): la fórmula de cada tipo; nunca el paso hecho ni la respuesta.
 * Errores: los códigos de la teoría (AL34 y E-MUL documentados, RM2 parcial, los AT-* y RMP193 hipótesis de aula). AL34
 * (Aguerrea y otros 2022, 20 de 42) se mide al hallar un término (tipo termino); en cuantos es el mismo error al
 * revés, por transferencia (auditoría, 1 dic).
 * Cuentas comprobadas con un script aparte (casos.json, «verificacion») y con el recálculo de generador.test.js.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'sucesiones-series';
  const UNIDAD = 'aritmetica.sucesiones-y-series';
  const v = P.v;
  const f0 = x => P.formatear(x, 0);
  const SUP = x => String(x).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const T_ = x => v('o', typeof x === 'number' ? f0(x) : x);
  const L_ = x => v('h', typeof x === 'number' ? f0(x) : x);
  const S_ = x => v('f', typeof x === 'number' ? f0(x) : x);
  const VARS = { o: { nombre: 'un término', color: 'o' }, i: { nombre: 'lo que se repite: d, r o δ', color: 'i' },
    h: { nombre: 'el lugar o cuántos términos', color: 'h' }, f: { nombre: 'la suma', color: 'f' } };
  const DOC = { AL34: 'docs/investigacion/algebra-funciones-ideas-erroneas.md', 'E-MUL': 'docs/investigacion/etapa9/aritmetica.potenciacion-y-radicacion.md',
    RM2: 'docs/investigacion/aritmetica-razonamiento-ideas-erroneas.md', INF: 'docs/investigacion/etapa10/aritmetica.sucesiones-y-series.md' };
  const NIVEL_RESPALDO = { AL34: 'documentado', 'E-MUL': 'documentado', INF: 'documentado', RM2: 'parcial' };
  const h = (id, valor, explicacion, fmt = x => (typeof x === 'number' ? f0(x) : String(x))) =>
    (valor === undefined || valor === null || (typeof valor === 'number' && (!Number.isFinite(valor) || valor < 0)) ? null
      : { id, clave: String(fmt(valor)), texto: String(fmt(valor)), explicacion, respaldo: NIVEL_RESPALDO[id] || 'hipotesis', fuente: DOC[id] || null });

  const D = {
    pa: 'Progresión aritmética: aₙ = a₁ + (n − 1)d',
    cuantos: 'Cantidad de términos: n = (aₙ − a₁) ÷ d + 1',
    dos: 'Desde otro término: aₙ = aₘ + (n − m)d',
    suma: 'Suma de una progresión aritmética: Sₙ = (a₁ + aₙ)n ÷ 2',
    seguidos: 'De m hasta t, de 1 en 1, hay t − m + 1 números',
    impares: '1 + 3 + 5 + … + (2n − 1) = n²',
    nums: '1 + 2 + … + n = n(n + 1) ÷ 2',
    cuad: '1² + 2² + … + n² = n(n + 1)(2n + 1) ÷ 6',
    separa: 'Una suma de dos partes se separa en dos sumas; un número que multiplica a todo sale fuera',
    dif: 'Primeras diferencias: cada término menos el anterior; segundas: cada diferencia menos la anterior',
    termino2: 'Segundas diferencias iguales a δ: aₙ = a₁ + (n − 1)d + δ(n − 1)(n − 2) ÷ 2, con d = a₂ − a₁',
    suma2: 'Su suma: Sₙ = na₁ + dn(n − 1) ÷ 2 + δn(n − 1)(n − 2) ÷ 6',
    pg: 'Progresión geométrica: aₙ = a₁rⁿ⁻¹',
    razon: 'Razón: r = a₂ ÷ a₁, un término entre el anterior',
    sumapg: 'Suma de una progresión geométrica: Sₙ = a₁(rⁿ − 1) ÷ (r − 1)',
    inf: 'Suma geométrica sin fin: S = a₁ ÷ (1 − r), solo si r está entre −1 y 1',
    rebote: 'Cada rebote sube y vuelve a bajar la misma altura',
  };

  const TIPOS_POR_IDEA = {
    'progresion-aritmetica': ['termino', 'cuantos', 'dos-terminos'],
    'suma-rectangulo': ['suma-lista', 'tramo', 'reparto'],
    'sumas-notables': ['impares', 'cuadrados', 'sigma'],
    diferencias: ['siguiente', 'lugar', 'suma-2o'],
    'progresion-geometrica': ['termino-pg', 'suma-pg', 'periodos'],
    'suma-infinita': ['suma-inf', 'decimal', 'pelota'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const TIPOS_POR_UNIDAD = { [UNIDAD]: IDEAS.flatMap(i => TIPOS_POR_IDEA[i]) };
  const NIVEL = { termino: 1, cuantos: 2, 'dos-terminos': 3, 'suma-lista': 1, tramo: 2, reparto: 3, impares: 1, cuadrados: 2, sigma: 3,
    siguiente: 1, lugar: 2, 'suma-2o': 3, 'termino-pg': 1, 'suma-pg': 2, periodos: 3, 'suma-inf': 1, decimal: 2, pelota: 3 };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8» y rotula 3 básicos, 3 intermedios y 2
  // avanzados): una pregunta de cada idea, y las dos de examen tienen forma de San Marcos (2019-II y 2024-I).
  const PAPEL = { 'papel-1': 'termino', 'papel-2': 'impares', 'papel-3': 'suma-inf', 'papel-4': 'tramo',
    'papel-5': 'lugar', 'papel-6': 'suma-pg', 'papel-7': 'reparto', 'papel-8': 'suma-2o' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && PAPEL[String(semilla)];
    let tipo;
    if (forzado) tipo = forzado;
    else { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 2000; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(semilla, tipo, pr, rng);
      if (p) return p;
    }
    throw new Error(`No se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }
  function cerrar(semilla, tipo, o, rng) {
    const fmt = o.fmt || (x => (typeof x === 'number' ? f0(x) : String(x)));
    const ct = fmt(o.correcta);
    const errores = o.errores.filter(e => e && e.clave !== ct);
    let alternativas;
    try { alternativas = P.armarTexto({ correcta: { clave: ct, texto: ct }, errores, rng, total: 4 }); } catch (e) { return null; }
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    return {
      id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: Object.fromEntries([...usadas].map(k => [k, VARS[k]])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion,
      respuesta: { valor: ct, texto: ct, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }
  const lista = (a, d, k) => Array.from({ length: k }, (_, i) => a + i * d);
  const sumaPA = (a, d, k) => k * (2 * a + (k - 1) * d) / 2;
  const a2o = (p, q, e, k) => p + (k - 1) * q + e * (k - 1) * (k - 2) / 2;
  const s2o = (p, q, e, k) => k * p + q * k * (k - 1) / 2 + e * k * (k - 1) * (k - 2) / 6;
  const fr = (a, b) => { const g = (x, y) => (y ? g(y, x % y) : x), m = g(a, b); return b / m === 1 ? String(a / m) : `${a / m}/${b / m}`; };

  // ======================= Idea 1: el término de lugar n =======================
  function termino(rng) {
    const a = rng.entero(3, 25), d = rng.entero(2, 9), k = rng.entero(15, 60), u = a + (k - 1) * d;
    if (a === 12 && d === 3) return null; // la Predice de la teoría
    return {
      enunciado: [`En el coliseo del colegio, la fila 1 de la gradería tiene ${a} asientos y cada fila tiene ${d} más que la de adelante.`],
      pregunta: ['¿Cuántos asientos tiene la fila ', L_(k), '?'],
      datos: [D.pa], correcta: u,
      errores: [
        h('AT-NMENOS1', a + k * d, `Del lugar 1 al ${k} hay ${k - 1} aumentos, no ${k}: la fila 1 no tiene aumento.`),
        h('AL34', a + k - 1, `Contar ${k - 1} aumentos está bien, pero cada uno suma ${d}, no 1.`),
        h('RM2', k * a, `Multiplicar la fila 1 por ${k} supone que crece en proporción, pero se suma ${d} cada fila.`),
        h('AT-SIN-PRIMERO', (k - 1) * d, `Los ${k - 1} aumentos de ${d} están bien, pero falta sumar los ${a} de la fila 1.`),
      ],
      solucion: [[`De la fila 1 a la ${k} hay ${k - 1} aumentos de ${d}: ${a} + ${k - 1} × ${d} = `, T_(u), '.']],
      _datos: { a, d, k },
    };
  }
  function cuantos(rng) {
    const a = rng.entero(3, 30), d = rng.entero(2, 9), k = rng.entero(12, 45), u = a + (k - 1) * d;
    return {
      enunciado: [`La fila 1 de una gradería tiene ${a} asientos, cada fila tiene ${d} más que la de adelante y la última tiene ${f0(u)}.`],
      pregunta: ['¿Cuántas filas tiene la gradería?'],
      datos: [D.cuantos], correcta: k,
      errores: [
        h('AT-NMENOS1', k - 1, `Hay ${k - 1} aumentos de ${d}, pero las filas son una más: la fila 1 no tiene aumento.`),
        h('AT-DIVIDE', u % d === 0 ? u / d : null, `Dividir ${f0(u)} entre ${d} cuenta como si la fila 1 tuviera 0 asientos.`),
        h('AL34', u - a + 1, 'Restar está bien, pero contar así supone que cada fila tiene 1 asiento más.'),
        h('AT-NMENOS1', k + 1, `Con ${k - 1} aumentos y la fila 1 son ${k} filas: una más es de más.`),
      ],
      solucion: [[`Hay (${f0(u)} − ${a}) ÷ ${d} = ${k - 1} aumentos y una fila más: `, L_(k), ' filas.']],
      _datos: { a, d, u },
    };
  }
  function dosTerminos(rng) {
    const m = rng.entero(2, 6), sal = rng.entero(4, 10), n = m + sal, d = rng.entero(2, 8), am = rng.entero(5, 60), an = am + sal * d;
    const t = rng.entero(n + 5, 45), at = am + (t - m) * d;
    const dT = (an - am) % (sal + 1) === 0 ? (an - am) / (sal + 1) : null;
    return {
      enunciado: [`En una progresión aritmética, el término de lugar ${m} es ${am} y el de lugar ${n} es ${an}.`],
      pregunta: ['¿Cuánto vale el término de lugar ', L_(t), '?'],
      datos: [D.dos], correcta: at,
      errores: [
        h('AT-PRIMERO', am + (t - 1) * d, `d = ${d} está bien, pero ${am} es el término ${m}, no el primero: desde él hay ${t - m} saltos.`),
        h('AT-ENTRE-TERMINOS', dT ? am + (t - m) * dT : null, `Del lugar ${m} al ${n} hay ${sal} saltos; dividir entre ${sal + 1}, los términos, da otra d.`),
        h('AT-NMENOS1', am + (t - m + 1) * d, `Del lugar ${m} al ${t} hay ${t - m} saltos, no ${t - m + 1}.`),
        h('AT-NMENOS1', am + (t - m - 1) * d, `Del lugar ${m} al ${t} hay ${t - m} saltos, no ${t - m - 1}.`),
      ],
      solucion: [[`d = (${an} − ${am}) ÷ ${sal} = ${d}. Del lugar ${m} al ${t}: ${am} + ${t - m} × ${d} = `, T_(at), '.']],
      _datos: { m, am, n, an, t },
    };
  }

  // ======================= Idea 2: la suma de una progresión aritmética =======================
  function sumaLista(rng) {
    const a = rng.entero(2, 15), d = rng.entero(2, 7), k = rng.entero(10, 30), u = a + (k - 1) * d, S = k * (a + u) / 2;
    if (a === 3 && d === 4) return null;
    return {
      enunciado: [`Una gradería tiene ${a} asientos en la fila 1, ${a + d} en la fila 2, ${a + 2 * d} en la 3, y así hasta ${f0(u)} en la última.`],
      pregunta: ['¿Cuántos asientos tiene en total?'],
      datos: [D.suma, D.cuantos], correcta: S,
      errores: [
        h('RMP193', k * (a + u), `${k} parejas de ${a + u} están bien, pero eso es el bloque con la copia girada: falta dividir entre 2.`),
        h('AT-NMENOS1', (k - 1) * (a + u) / 2, `Hay ${k - 1} aumentos, pero ${k} filas: con una menos falta una fila.`),
        h('AT-SUMA', k * u, `No todas las filas tienen ${f0(u)}: solo la última.`),
      ],
      solucion: [[`Son (${f0(u)} − ${a}) ÷ ${d} + 1 = ${k} filas: (${a} + ${f0(u)}) × ${k} ÷ 2 = `, S_(S), '.']],
      _datos: { a, d, u },
    };
  }
  function tramo(rng) {
    const m = rng.entero(11, 70), t = m + rng.entero(15, 60), c = t - m + 1, S = (m + t) * c / 2;
    return {
      enunciado: ['Un vendedor numera sus boletos de rifa uno por uno.'],
      pregunta: ['¿Cuánto suman todos los números desde ', T_(m), ' hasta ', T_(t), '?'],
      datos: [D.suma, D.seguidos], correcta: S,
      errores: [
        h('AT-NMENOS1', (m + t) * (t - m) / 2, `De ${m} a ${t} hay ${t - m} saltos, pero ${c} números: los dos extremos cuentan.`),
        h('AT-DESDE-UNO', t * (t + 1) / 2, `Esa es la suma desde 1: también suma los menores que ${m}.`),
        h('RMP193', (m + t) * c, 'Esas parejas están bien, pero eso es el doble de la suma.'),
      ],
      solucion: [[`Son ${t} − ${m} + 1 = ${c} números: (${m} + ${t}) × ${c} ÷ 2 = `, S_(S), '.']],
      _datos: { m, t },
    };
  }
  function reparto(rng) {
    const k = rng.entero(6, 16), a = rng.elegir([10, 15, 20, 25, 40, 50]), d = rng.elegir([2, 5, 10]), u = a + (k - 1) * d, T = sumaPA(a, d, k);
    return {
      enunciado: [`Se reparten S/ ${f0(T)} entre varios hermanos: el primero recibe S/ ${a} y cada uno S/ ${d} más que el anterior, hasta agotar todo.`],
      pregunta: ['¿Cuántos hermanos reciben?'],
      datos: [D.suma, D.pa], correcta: k,
      errores: [
        h('AT-NMENOS1', k - 1, `Con ${k - 1} hermanos se reparten solo S/ ${f0(sumaPA(a, d, k - 1))}.`),
        h('AT-NMENOS1', k + 1, `Con ${k + 1} hermanos harían falta S/ ${f0(sumaPA(a, d, k + 1))}.`),
        h('AT-REPARTO-IGUAL', T % a === 0 ? T / a : null, `Dividir entre ${a} reparte como si todos recibieran S/ ${a}.`),
        h('RMP193', 2 * k, 'Cada pareja del primero con el último suma lo mismo, pero hay que dividir el bloque entre 2, no duplicar.'),
      ],
      solucion: [[`Con ${k} hermanos el último recibe ${a} + ${k - 1} × ${d} = ${u}, y (${a} + ${u}) × ${k} ÷ 2 = ${f0(T)}: son `, L_(k), '.']],
      _datos: { T, a, d },
    };
  }

  // ======================= Idea 3: sumas notables =======================
  function impares(rng) {
    const n = rng.entero(12, 60), U = 2 * n - 1;
    return {
      enunciado: ['Doña Juana arma cuadrados de caramelos agregando bordes en forma de L: 1, 3, 5, 7… caramelos.'],
      pregunta: ['¿Cuánto es 1 + 3 + 5 + … + ', T_(U), '?'],
      datos: [D.impares, D.cuantos], correcta: n * n,
      errores: [
        h('AT-ULTIMO-CUADRADO', U * U, `Se eleva cuántos impares hay, ${n}, no el último.`),
        h('AT-TODOS-NUMEROS', U * (U + 1) / 2, 'Esa es la suma de todos los números, también los pares.'),
        h('AT-NMENOS1', (n - 1) ** 2, `De 1 a ${U} hay ${n} impares, no ${n - 1}.`),
      ],
      solucion: [[`De 1 a ${U} hay ${n} impares: ${n}² = `, S_(n * n), '.']],
      _datos: { U },
    };
  }
  function cuadrados(rng) {
    const n = rng.entero(6, 25);
    if (n === 10 || n === 5) return null;
    const S = n * (n + 1) * (2 * n + 1) / 6, Sn = n * (n + 1) / 2;
    return {
      enunciado: [`Doña Juana apila cubitos de chocolate en una pirámide de ${n} pisos: 1 × 1 arriba, 2 × 2 debajo, y así hasta ${n} × ${n}.`],
      pregunta: ['¿Cuántos cubitos tiene la pirámide?'],
      datos: [D.cuad], correcta: S,
      errores: [
        h('AT-CUADRADO-SUMA', Sn * Sn, `Ese es el cuadrado de 1 + … + ${n}; se eleva cada piso y luego se suma.`),
        h('AT-SIN-CUADRADO', Sn, 'Esa suma no eleva cada número al cuadrado.'),
        h('AT-CUBO', n ** 3, `${n} × ${n} × ${n} llenaría el cubo entero.`),
        h('RM2', n % 2 === 0 ? 2 * (n / 2) * (n / 2 + 1) * (n + 1) / 6 : null, 'El doble de pisos no da el doble de cubitos: los pisos de abajo son mucho más grandes.'),
      ],
      solucion: [[`${n} × ${n + 1} × ${2 * n + 1} ÷ 6 = `, S_(S), ' cubitos.']],
      _datos: { n },
    };
  }
  function sigma(rng) {
    const a = rng.entero(1, 3), b = rng.entero(2, 6), n = rng.entero(5, 15);
    const S2 = n * (n + 1) * (2 * n + 1) / 6, S1 = n * (n + 1) / 2, S = a * S2 + b * S1;
    const ak = a === 1 ? 'k²' : `${a}k²`;
    return {
      enunciado: [`Se suma ${ak} + ${b}k para k = 1, 2, 3, …, ${n}.`],
      pregunta: ['¿Cuánto vale la suma?'],
      datos: [D.separa, D.nums, D.cuad], correcta: S,
      errores: [
        h('AT-CUADRADO-SUMA', a * S1 * S1 + b * S1, `Separar está bien, pero la suma de k² no es ${S1}²: es ${S2}.`),
        h('AT-CONSTANTE-UNA-VEZ', a * S2 + b * n, `La suma de ${b}k no es ${b} × ${n}: es ${b} × ${S1}.`),
        h('AT-SIN-FACTOR', a * S2 + S1, `El ${b} que multiplica a k sale fuera y se queda.`),
        h('AT-SUMA', n * (a * n * n + b * n), 'Eso es el último sumando por la cantidad: los demás valen menos.'),
      ],
      solucion: [[`${a === 1 ? '' : `${a} × `}${S2} + ${b} × ${S1} = `, S_(S), '.']],
      _datos: { a, b, n },
    };
  }

  // ======================= Idea 4: segundo orden =======================
  function siguiente(rng) {
    const p = rng.entero(1, 20), q = rng.entero(0, 8), e = rng.entero(1, 4);
    const t = [1, 2, 3, 4, 5, 6].map(k => a2o(p, q, e, k)), ult = t[4] - t[3];
    return {
      enunciado: [`Rosa pone en su alcancía ${t.slice(0, 5).join(', ')} monedas en cinco días seguidos, y las segundas diferencias son siempre iguales.`],
      pregunta: ['¿Cuántas monedas pone el sexto día?'],
      datos: [D.dif], correcta: t[5],
      errores: [
        h('AT-LINEAL', t[4] + ult, `Sumar el último aumento, ${ult}, supone que ya no crece; crece ${e} cada día.`),
        h('AT-DELTA-DOBLE', t[4] + ult + 2 * e, `El aumento crece ${e}, no ${2 * e}.`),
        h('RM2', 2 * t[4], 'Duplicar no es la regla: lo que se repite es cuánto crece cada aumento.'),
        h('AT-DELTA-TERMINO', t[4] + e, `${e} es lo que crece el aumento, no lo que se suma al término.`),
      ],
      solucion: [[`El aumento siguiente es ${ult} + ${e} = ${ult + e}: ${t[4]} + ${ult + e} = `, T_(t[5]), '.']],
      _datos: { t: t.slice(0, 5) },
    };
  }
  function lugar(rng) {
    const p = rng.entero(1, 15), q = rng.entero(1, 7), e = rng.entero(1, 3), k = rng.entero(12, 30);
    if (p === 2 && q === 3 && e === 2) return null;
    const t = [1, 2, 3, 4].map(x => a2o(p, q, e, x)), an = a2o(p, q, e, k);
    return {
      enunciado: [`Las segundas diferencias de ${t.join(', ')}, … son siempre iguales.`],
      pregunta: ['¿Cuál es el término de lugar ', L_(k), '?'],
      datos: [D.termino2], correcta: an,
      errores: [
        h('AT-PRIMER-AUMENTO', p + (k - 1) * q, 'Falta lo que crecen los aumentos: δ(n − 1)(n − 2) ÷ 2.'),
        h('AT-NMENOS1', p + k * q + e * k * (k - 1) / 2, 'Con n se usa n − 1 y n − 2, no n y n − 1.'),
        h('AT-SIN-MITAD', p + (k - 1) * q + e * (k - 1) * (k - 2), 'Falta dividir entre 2 el último tramo.'),
        h('AT-LINEAL', t[3] + (k - 4) * (t[3] - t[2]), 'Repetir el último aumento supone que ya no crece.'),
      ],
      solucion: [[`d = ${q}, δ = ${e}: ${p} + ${k - 1} × ${q} + ${e} × ${(k - 1) * (k - 2) / 2} = `, T_(an), '.']],
      _datos: { p, q, e, k },
    };
  }
  function suma2o(rng) {
    const p = rng.entero(1, 12), q = rng.entero(1, 6), e = rng.entero(1, 3), k = rng.entero(6, 14);
    const t = [1, 2, 3, 4].map(x => a2o(p, q, e, x)), S = s2o(p, q, e, k), an = a2o(p, q, e, k);
    return {
      enunciado: [`Rosa pone en su alcancía ${t.join(', ')}, … monedas en días seguidos, y las segundas diferencias son siempre iguales.`],
      pregunta: ['¿Cuántas monedas junta en total en ', L_(k), ' días?'],
      datos: [D.termino2, D.suma2], correcta: S,
      errores: [
        h('AT-FORMULA-PA', Number.isInteger((p + an) * k / 2) ? (p + an) * k / 2 : null, '(primero + último) × n ÷ 2 solo vale si los aumentos son iguales.'),
        h('AT-SUMA', k * an, `El día ${k} pone ${an}, pero los otros días menos.`),
        h('AT-DIVIDE-MAL', k * p + q * k * (k - 1) / 2 + e * k * (k - 1) * (k - 2) / 2, 'En la suma, el último tramo se divide entre 6, no entre 2.'),
        h('AT-NMENOS1', s2o(p, q, e, k - 1), `Eso junta en ${k - 1} días.`),
      ],
      solucion: [[`${k} × ${p} + ${q} × ${k * (k - 1) / 2} + ${e} × ${k * (k - 1) * (k - 2) / 6} = `, S_(S), '.']],
      _datos: { p, q, e, k },
    };
  }

  // ======================= Idea 5: progresión geométrica =======================
  function terminoPG(rng) {
    const a = rng.entero(1, 5), r = rng.elegir([2, 3]), k = rng.entero(4, 7), u = a * r ** (k - 1);
    if (a === 1 && r === 3) return null;
    return {
      enunciado: [`En una cadena de avisos empiezan ${a === 1 ? '1 persona' : `${a} personas`} y cada una avisa a ${r}.`],
      pregunta: ['¿Cuántas personas hay en el nivel ', L_(k), '?'],
      datos: [D.pg], correcta: u,
      errores: [
        h('AT-NMENOS1', u * r, `Del nivel 1 al ${k} se multiplica ${k - 1} veces, no ${k}.`),
        h('E-MUL', a * r * (k - 1), `${r}${SUP(k - 1)} no es ${r} × ${k - 1}.`),
        h('AT-ADITIVO', a + (k - 1) * (a * r - a), `Sumar ${a * r - a} cada nivel sería una progresión aritmética.`),
        h('AT-SUMA-NIVELES', a * (r ** k - 1) / (r - 1), 'Ese es el total de todos los niveles; se pide solo uno.'),
      ],
      solucion: [[`${a} × ${r}${SUP(k - 1)} = `, T_(u), '.']],
      _datos: { a, r, k },
    };
  }
  function sumaPG(rng) {
    const a = rng.entero(1, 4), r = rng.elegir([2, 3, 4]), k = rng.entero(4, 8);
    const S = a * (r ** k - 1) / (r - 1), u = a * r ** (k - 1);
    if (a === 1 && r === 3 && k === 5) return null;
    return {
      enunciado: [`Una cadena de avisos empieza con ${a === 1 ? '1 persona' : `${a} personas`}, cada una avisa a ${r} y tiene ${k} niveles.`],
      pregunta: ['¿Cuántas personas hay en toda la cadena?'],
      datos: [D.sumapg], correcta: S,
      errores: [
        h('AT-SIN-DIVIDIR', r > 2 ? a * (r ** k - 1) : null, `Falta dividir entre r − 1 = ${r - 1}.`),
        h('AT-OLVIDA-UNO', a * r ** k / (r - 1), `En la fórmula se resta 1 a ${r}${SUP(k)} antes de dividir.`),
        h('AT-ULTIMO', u, 'Ese es solo el último nivel.'),
        h('AT-NMENOS1', S - u, `Esa es la suma de ${k - 1} niveles.`),
      ],
      solucion: [[`${a} × (${r}${SUP(k)} − 1) ÷ ${r - 1} = `, S_(S), '.']],
      _datos: { a, r, k },
    };
  }
  function periodos(rng) {
    const H = rng.elegir([5, 6, 8, 10, 12]), m = rng.entero(3, 7), P0 = rng.elegir([500, 1000, 2000, 3000]);
    return {
      enunciado: [`La población de un pueblo se duplica cada ${H} años. Hoy tiene ${f0(P0)} habitantes.`],
      pregunta: [`¿Cuántos habitantes tendrá dentro de ${H * m} años?`],
      datos: [D.pg], correcta: P0 * 2 ** m,
      errores: [
        h('AT-PERIODO', P0 * 2 ** (m + 1), `En ${H * m} años caben ${m} periodos, no ${m + 1}.`),
        h('AT-PERIODO', P0 * 2 ** (m - 1), `Caben ${m} periodos, no ${m - 1}.`),
        h('E-MUL', P0 * 2 * m, `Duplicar ${m} veces es multiplicar por 2${SUP(m)}, no por 2 × ${m}.`),
        h('AT-ADITIVO', P0 * (m + 1), 'Agregar lo mismo en cada periodo sería sumar; al duplicarse, cada periodo agrega más.'),
      ],
      solucion: [[`${H * m} ÷ ${H} = ${m} periodos: ${f0(P0)} × 2${SUP(m)} = `, T_(P0 * 2 ** m), '.']],
      _datos: { H, m, P0 },
    };
  }

  // ======================= Idea 6: suma infinita =======================
  const RS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]];
  function sumaInf(rng) {
    const U = x => (typeof x === 'number' ? `${f0(x)} cm` : String(x));
    const [qn, qd] = rng.elegir(RS), j = rng.entero(1, 4), p = qd * qd * j, S = p * qd / (qd - qn);
    if (!Number.isInteger(S)) return null;
    const t2 = p * qn / qd, t3 = p * qn * qn / (qd * qd);
    return {
      enunciado: [`Rosa parte una tira de chocolate: un trozo de ${p} cm, luego uno de ${t2} cm, luego uno de ${t3} cm, y así sin fin, cada trozo ${qn}/${qd} del anterior.`],
      pregunta: ['¿A qué largo se acerca lo que come?'],
      datos: [D.inf], correcta: S,
      errores: [
        h('AT-ENTRE-R', Number.isInteger(p * qd / qn) ? p * qd / qn : null, 'Se divide entre 1 − r, no entre r.', U),
        h('AT-SIGNO', Number.isInteger(p * qd / (qd + qn)) ? p * qd / (qd + qn) : null, 'Se divide entre 1 − r, no entre 1 + r.', U),
        h('AT-PRIMERO', p + t2 + t3, 'Esos son solo los tres primeros trozos; sigue sin fin.', U),
        h('INF', 'No se acerca a ningún largo', 'Nunca termina, pero los trozos se achican tan rápido que lo comido se acerca a un largo.', String),
      ],
      solucion: [[`r = ${qn}/${qd}, entre −1 y 1: ${p} ÷ (1 − ${qn}/${qd}) = `, S_(S), ' cm.']],
      fmt: x => (typeof x === 'number' ? `${f0(x)} cm` : x),
      _datos: { p, qn, qd },
    };
  }
  function decimal(rng) {
    const dos = rng.entero(0, 2) === 0, d = dos ? rng.entero(10, 98) : rng.entero(1, 8);
    if (dos && d % 11 === 0) return null;
    const txt = `0,${d}${d}${d}…`, den = dos ? 99 : 9;
    return {
      enunciado: [`En la calculadora, una división da ${txt}, con ${d} que se repite sin fin.`],
      pregunta: ['¿Qué fracción es?'],
      datos: [D.inf, dos ? `0,${d}${d}… = 0,${d} + 0,00${d} + …` : `0,${d}${d}… = 0,${d} + 0,0${d} + …`], correcta: fr(d, den),
      errores: [
        h('AT-PRIMERO', fr(d, dos ? 100 : 10), 'Esa fracción es solo el primer término.', String),
        h('AT-PERIODO-MAL', fr(d, dos ? 9 : 99), dos ? 'Con dos cifras que se repiten, r = 1/100: se divide entre 99.' : 'Con una cifra que se repite, r = 1/10: se divide entre 9.', String),
        h('AT-ENTRE-R', fr(d, dos ? 1000 : 100), 'Se divide entre 1 − r, no se multiplica por r.', String),
        h('INF', 'No es una fracción', 'No termina, pero es una suma geométrica con r entre −1 y 1.', String),
      ],
      solucion: [[`a₁ = 0,${d}, r = 1/${dos ? 100 : 10}: ${d}/${den} = `, S_(fr(d, den)), '.']],
      _datos: { d, dos },
    };
  }
  function pelota(rng) {
    const U = x => (typeof x === 'number' ? `${f0(x)} m` : String(x));
    const H = rng.elegir([6, 8, 10, 12, 15, 18, 20, 24]), [qn, qd] = rng.elegir([[1, 2], [1, 3], [2, 3], [3, 4]]), q = qn / qd;
    const sube = H * q / (1 - q), D2 = H + 2 * sube;
    if (!Number.isInteger(D2) || !Number.isInteger(sube) || !Number.isInteger(H * q)) return null;
    return {
      enunciado: [`Una pelota se suelta desde ${H} m y cada rebote sube ${qn}/${qd} de la altura anterior.`],
      pregunta: ['¿Qué distancia recorre, subiendo y bajando, hasta detenerse?'],
      datos: [D.inf, D.rebote], correcta: D2,
      errores: [
        h('AT-SOLO-BAJA', H + sube, 'Cada rebote sube y baja: se cuenta dos veces.', U),
        h('AT-DOBLE-PRIMERA', 2 * H + 2 * sube, `La primera caída, ${H} m, va una sola vez.`, U),
        h('AT-SIN-CAIDA', 2 * sube, `Falta la primera caída de ${H} m.`, U),
        h('INF', 'No tiene fin: rebota siempre', 'Las alturas son una suma geométrica con r < 1: se acercan a un número.', String),
      ],
      solucion: [[`Subidas: ${H * q} ÷ (1 − ${qn}/${qd}) = ${sube} m. Total: ${H} + 2 × ${sube} = `, S_(`${D2} m`), '.']],
      fmt: x => (typeof x === 'number' ? `${f0(x)} m` : x),
      _datos: { H, qn, qd },
    };
  }

  const CONSTRUIR = {
    termino, cuantos, 'dos-terminos': dosTerminos, 'suma-lista': sumaLista, tramo, reparto, impares, cuadrados, sigma,
    siguiente, lugar, 'suma-2o': suma2o, 'termino-pg': terminoPG, 'suma-pg': sumaPG, periodos, 'suma-inf': sumaInf, decimal, pelota,
  };
  return { id: ID, titulo: 'La gradería y la cadena', generar, TIPOS_POR_IDEA, TIPOS_POR_UNIDAD, NIVEL };
});
