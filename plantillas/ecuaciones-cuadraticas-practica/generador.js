/*
 * Generador «Ecuaciones de primer y segundo grado»: la práctica de las seis ideas de
 * algebra.ecuaciones-lineales-y-cuadraticas (contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js). Formato
 * "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['ecuaciones-cuadraticas-practica'])
 * y en Node (require). No usa ningún motor ni el código de la teoría: las cuentas son enteros y fracciones chicas, hechas
 * aquí.
 *
 * Propuesta: docs/etapa10/propuesta-algebra.md §7. Objetos como en la teoría: la balanza, el aula, el marco y el
 * tablero (valores de problema, sin fuente).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   balanza             despejar (1) · parentesis (2) · fracciones (2) · parametro (3; UNI 2021-1)
 *   planteo             por-cada (1) · consecutivos (1) · edades (2) · utilidad (3; San Marcos 2021 y 2023-I)
 *   dividir-entre-x     kx (1; AL15) · trinomio (2) · repetido (2) · producto-numero (3; AL14)
 *   completar-cuadrado  cuad-igual (1) · completar (2) · general (2) · marco (3; San Marcos 2025-II)
 *   discriminante       cuantas (1) · k-doble (2) · signos (2) · k-mas-menos (3)
 *   suma-producto       suma (1) · producto (1) · rectangulo (3; San Marcos 2022) · cuadrados (3; San Marcos 2024-I)
 *
 * Notación: superíndices Unicode y el signo menos tipográfico «−»; conjuntos entre llaves con «;». Colores: un color fijo
 * por magnitud, el de la teoría: la incógnita y las raíces violeta (x: f), los coeficientes naranja (c: o), el
 * discriminante turquesa (d: i). Solo en la solución. Ni carmín ni verde.
 * Datos (contrato, punto 13): las propiedades de la igualdad, el producto cero, las identidades, la fórmula general, Δ y
 * la suma y el producto de las raíces; nunca el paso hecho ni la respuesta.
 * Errores: los códigos de la teoría. AL15 (documentado: 29 de 42, encargo 3, BA14), AL8 (documentado: 18 de 42, BA04), AL1
 * (documentado), AL2, AL3 y AL14 (parciales), AL16 (hipótesis) con la fuente del catálogo de ideas erróneas; los TAL-* son
 * hipótesis de diseño de la teoría. De todos los errores de un problema van 3 o 4, elegidos para que la correcta no sea la
 * central ni, si es un número, un extremo. Cada explicación empieza por lo que el alumno hizo bien y dice lo que da su error.
 * La práctica no repite ninguna Predice de la unidad (2x + 5 = 2x + 9; A = 4C; x² = 3x; x² + 6x = 16; 2x² − 4x + 3;
 * 2x² − 10x + 12).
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
  const ID = 'ecuaciones-cuadraticas-practica';
  const TEO = 'contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js';
  const CAT = 'docs/investigacion/algebra-funciones-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  const SUPS = { 2: '²', 3: '³' };
  function poli(cs, L = 'x') {
    const g = cs.length - 1, out = [];
    cs.forEach((c, i) => { if (c) { const e = g - i, m = Math.abs(c), lit = e === 0 ? '' : e === 1 ? L : L + SUPS[e], cuerpo = `${m === 1 && lit ? '' : f(m)}${lit}`; out.push(out.length ? ` ${c < 0 ? '−' : '+'} ${cuerpo}` : `${c < 0 ? '−' : ''}${cuerpo}`); } });
    return out.join('') || '0';
  }
  const par = x => (x < 0 ? `(${f(x)})` : f(x));
  const mon = (a, L = 'x') => (a === 1 ? L : a === -1 ? `−${L}` : `${f(a)}${L}`);
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = mcd(Math.abs(n), d) || 1; n /= g; d /= g; return d === 1 ? f(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; };
  // Conjunto de números (con fracciones exactas: [num, den]) ordenado de menor a mayor: «{−2; 1/2}».
  const conj = l => `{${[...new Map(l.map(q => (Array.isArray(q) ? q : [q, 1])).map(([n, d]) => [n / d, fr(n, d)])).entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]).join('; ')}}`;
  const binx = r => (r === 0 ? 'x' : r > 0 ? `(x − ${r})` : `(x + ${-r})`);
  const ec = (s, p) => `${poli([1, -s, p])} = 0`;

  const VARS = {
    x: { nombre: 'la incógnita o la raíz', color: 'f' }, c: { nombre: 'el coeficiente', color: 'o' }, d: { nombre: 'el discriminante', color: 'i' },
  };
  const Tx = t => v('x', t), Tc = t => v('c', t), Td = t => v('d', t);

  // ---- Errores ----
  const DOC = { AL1: 'documentado', AL15: 'documentado', AL8: 'documentado', AL2: 'parcial', AL3: 'parcial', AL14: 'parcial', AL16: 'hipotesis' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  // Un error cuyo texto es la alternativa (conjuntos, ecuaciones): la explicación la muestra.
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  // Un error numérico.
  const en = (id, valor, explicar, u = '') => (Number.isFinite(valor) ? Object.assign({ id, valor, texto: f(valor) + (u ? ` ${u}` : ''), explicacion: explicar(f(valor) + (u ? ` ${u}` : '')) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    igual: 'Sumar o restar lo mismo en los dos lados no cambia las soluciones',
    divide: 'Multiplicar o dividir los dos lados entre un mismo número distinto de 0 no cambia las soluciones',
    distrib: 'a(m + n) = am + an;   −(m − n) = −m + n',
    degenerada: 'Si queda 0 = b: con b ≠ 0 no hay solución; con b = 0, todo número es solución',
    productoCero: 'Un producto vale 0 si alguno de sus factores vale 0',
    trinomio: '(x + m)(x + n) = x² + (m + n)x + mn',
    cuadSuma: '(x + h)² = x² + 2hx + h²;   (x − h)² = x² − 2hx + h²',
    dosRaices: 'Si u² = d con d > 0, entonces u = √d o u = −√d',
    general: 'Fórmula general, con a ≠ 0: x = (−b ± √(b² − 4ac))/(2a)',
    delta: 'Δ = b² − 4ac: Δ > 0, dos raíces reales; Δ = 0, una doble; Δ < 0, ninguna real',
    suma: 'En ax² + bx + c = 0: x₁ + x₂ = −b/a',
    producto: 'En ax² + bx + c = 0: x₁ · x₂ = c/a',
    reconstruye: 'Con suma s y producto p, las raíces cumplen x² − sx + p = 0',
    cuadrados: 'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂',
    area: 'Área de un rectángulo: largo · ancho',
    perimetro: 'Perímetro de un rectángulo: 2(largo + ancho)',
    ganancia: 'Ganancia = ingreso − costo; el costo es el fijo más lo que cuesta cada unidad',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    balanza: ['despejar', 'parentesis', 'fracciones', 'parametro'],
    planteo: ['por-cada', 'consecutivos', 'edades', 'utilidad'],
    'dividir-entre-x': ['kx', 'trinomio', 'repetido', 'producto-numero'],
    'completar-cuadrado': ['cuad-igual', 'completar', 'general', 'marco'],
    discriminante: ['cuantas', 'k-doble', 'signos', 'k-mas-menos'],
    'suma-producto': ['suma', 'producto', 'rectangulo', 'cuadrados'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    despejar: 1, parentesis: 2, fracciones: 2, parametro: 3,
    'por-cada': 1, consecutivos: 1, edades: 2, utilidad: 3,
    kx: 1, trinomio: 2, repetido: 2, 'producto-numero': 3,
    'cuad-igual': 1, completar: 2, general: 2, marco: 3,
    cuantas: 1, 'k-doble': 2, signos: 2, 'k-mas-menos': 3,
    suma: 1, producto: 1, rectangulo: 3, cuadrados: 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'despejar', 'papel-2': 'kx', 'papel-3': 'cuad-igual', 'papel-4': 'cuantas', 'papel-5': 'producto',
    'papel-6': 'utilidad', 'papel-7': 'marco', 'papel-8': 'rectangulo' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 500; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 4 (o 3) con los que la correcta no queda en el centro ni, si es un número, en un extremo
  // (probarFugas, nucleo/probar-generador.js).
  const trozos = t => String(t).replace(/[(){}]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function subconjuntos(l, k) {
    if (k === 0) return [[]];
    const r = [];
    for (let i = 0; i <= l.length - k; i++) for (const resto of subconjuntos(l.slice(i + 1), k - 1)) r.push([l[i], ...resto]);
    return r;
  }
  function elegirErrores(rng, correcta, errores, numero) {
    const vistos = new Set([correcta.texto]), pool = [];
    for (const x of rng.barajar(errores)) if (!vistos.has(x.texto)) { vistos.add(x.texto); pool.push(x); }
    const bueno = sub => {
      const al = [correcta, ...sub], sc = al.map(a => al.reduce((t, b) => t + distancia(a.texto, b.texto), 0));
      const min = Math.min(...sc);
      if (sc[0] === min && sc.filter(x => x === min).length === 1) return false;
      if (numero) { const vs = al.map(a => a.valor); if (correcta.valor === Math.max(...vs) || correcta.valor === Math.min(...vs)) return false; }
      return true;
    };
    for (const k of [4, 3]) for (const sub of subconjuntos(pool, Math.min(k, pool.length))) if (sub.length >= 3 && bueno(sub)) return sub;
    return null;
  }
  const menos = t => (typeof t === 'string' ? t.replace(/(^|[\s(=:,/{;])-(?=\d)/g, '$1−') : t);
  const menosEn = linea => linea.map(x => (typeof x === 'string' ? menos(x) : x && typeof x === 'object' && typeof x.t === 'string' ? Object.assign({}, x, { t: menos(x.t) }) : x));
  function cerrar(rng, semilla, tipo, o) {
    let alternativas, respuesta;
    if (typeof o.correcta === 'string') {
      const errores = elegirErrores(rng, { texto: o.correcta }, o.errores.filter(Boolean), false);
      if (!errores) return null;
      alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores, rng });
      respuesta = { valor: o.correcta, texto: o.correcta, unidad: o.unidad || '' };
    } else {
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor !== o.correcta);
      const errores = elegirErrores(rng, { texto: f(o.correcta), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => f(x) + (o.unidad ? ` ${o.unidad}` : '') });
      respuesta = { valor: o.correcta, unidad: o.unidad || '' };
    }
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: menosEn(o.enunciado), pregunta: menosEn(o.pregunta), datos: o.datos,
      alternativas, solucion: o.solucion.map(menosEn), respuesta,
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }
  const noCero = (rng, a, b) => { let x = 0; while (x === 0) x = rng.entero(a, b); return x; };

  // ======================= Idea 1: ecuación de primer grado =======================
  function despejar(rng) {
    const a = rng.entero(3, 8), cc = rng.entero(1, a - 1), x0 = noCero(rng, -6, 12), b1 = rng.entero(1, 15), dif = a - cc, b2 = dif * x0 + b1;
    if (a === 2 && b1 === 5) return null;
    return {
      enunciado: [`La ecuación es ${poli([a, b1])} = ${poli([cc, b2])}.`], pregunta: ['¿Cuánto vale x?'],
      datos: [D.igual, D.divide], correcta: x0,
      errores: [
        en('AL16', (b2 + b1) / dif, t => `Bien quitar ${mon(cc)} de los dos lados. Pero ${b1} se resta en los dos lados; sumarlo da x = ${t}.`),
        en('TAL-SUMA-X', (b2 - b1) / (a + cc), t => `Bien restar ${b1}. Pero ${mon(cc)} se resta en los dos lados: juntar ${mon(a + cc)} da x = ${t}.`),
        en('TAL-DIVIDE', b2 - b1, t => `Bien llegar a ${mon(dif)} = ${t}. Pero falta dividir entre ${dif}.`),
        en('TAL-SIGNO', -x0, t => `Bien juntar las x. Pero al despejar se cambió el signo: x = ${t} no cumple la ecuación.`),
      ],
      solucion: [[`Se quita ${mon(cc)} y ${b1} de los dos lados: ${mon(dif)} = ${f(b2 - b1)}.`], ['Se divide entre ', `${dif}: `, Tx(`x = ${f(x0)}`), '.']],
      _datos: { a, b1, cc, b2, x0 },
    };
  }
  function parentesis(rng) {
    const a = rng.entero(2, 5), p = rng.entero(1, 6), cc = rng.entero(1, 4), s0 = rng.entero(1, 5), x0 = rng.entero(2, 9);
    if (a === cc) return null;
    const d = a * (x0 + p) - cc * (x0 - s0);
    if (d <= 0) return null;
    const der = `${cc === 1 ? '' : cc}(x − ${s0}) + ${d}`;
    return {
      enunciado: [`La ecuación es ${a}(x + ${p}) = ${der}.`], pregunta: ['¿Cuánto vale x?'],
      datos: [D.distrib, D.igual, D.divide], correcta: x0,
      errores: [
        en('TAL-DISTRIBUYE-UNO', (d - cc * s0 - p) / (a - cc), t => `Bien quitar el paréntesis de la derecha. Pero ${a} multiplica a los dos términos de x + ${p}; si no, sale x = ${t}.`),
        en('TAL-DISTRIBUYE-UNO', (d + cc * s0 - a * p) / (a - cc), t => `Bien multiplicar ${a}(x + ${p}). Pero el ${s0} lleva su signo menos al multiplicar; con +, sale x = ${t}.`),
        en('TAL-DIVIDE', (a - cc) * x0, t => `Bien juntar las x: ${mon(a - cc)} = ${t}. Pero falta dividir entre ${a - cc}.`),
        en('TAL-SIGNO', -x0, t => `Bien quitar los paréntesis. Pero al pasar términos se cambió un signo de más: x = ${t} no cumple.`),
      ],
      solucion: [[`Sin paréntesis: ${mon(a)} + ${a * p} = ${mon(cc)} − ${cc * s0} + ${d}.`], ['Se juntan las x y se despeja: ', Tx(`x = ${f(x0)}`), '.']],
      _datos: { a, p, cc, s0, d, x0 },
    };
  }
  function fracciones(rng) {
    const [m, n] = rng.elegir([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 6], [4, 5], [3, 5], [5, 10]]), L = m * n / mcd(m, n), k = rng.entero(2, 5);   // k = 1 daría x = L, que está en los datos
    const x0 = L * k, t = x0 / m + x0 / n;
    return {
      enunciado: [`La ecuación es x/${m} + x/${n} = ${f(t)}.`], pregunta: ['¿Cuánto vale x?'],
      datos: [D.divide, `${L} es múltiplo de ${m} y de ${n}`], correcta: x0,
      errores: [
        en('TAL-MULTIPLICA-UNO', t / (L / m + L / n), tt => `Bien multiplicar las fracciones por ${L}. Pero el ${f(t)} de la derecha también se multiplica; si no, sale x = ${tt}.`),
        en('TAL-SUMA-DEN', t * (m + n), tt => `Bien querer juntar las fracciones. Pero x/${m} + x/${n} no es x/${m + n}; así sale x = ${tt}.`),
        en('TAL-MULTIPLICA-UNO', t * m, tt => `Bien despejar x/${m}. Pero x/${n} también está a la izquierda; sin ella, sale x = ${tt}.`),
        en('TAL-DIVIDE', L * t, tt => `Bien multiplicar por ${L}: queda ${mon(L / m + L / n)} = ${tt}. Pero falta dividir entre ${L / m + L / n}.`),
      ],
      solucion: [[`Se multiplica por ${L}: ${mon(L / m)} + ${mon(L / n)} = ${f(L * t)}.`], [`${mon(L / m + L / n)} = ${f(L * t)}, así que `, Tx(`x = ${f(x0)}`), '.']],
      _datos: { m, n, t, x0 },
    };
  }
  function parametro(rng) {
    const m = rng.entero(2, 9), n = rng.entero(1, 9);
    return {
      enunciado: [`La ecuación en x es (k − ${m})x = k + ${n}.`], pregunta: ['¿Para qué valor de k no tiene ninguna solución?'],
      datos: [D.divide, D.degenerada], correcta: `k = ${m}`,
      errores: [
        et('TAL-PARAM-DERECHA', `k = −${n}`, t => `Bien buscar un valor que anule algo. Pero con ${t} queda ${f(-n - m)}x = 0, que tiene la solución x = 0.`),
        et('TAL-PARAM-DERECHA', `k = −${m}`, t => `Bien mirar k − ${m}. Pero con ${t} vale ${f(-2 * m)}, no 0: hay una solución.`),
        et('TAL-DEGENERADA', 'Para ningún k', t => `Bien que casi siempre se divide entre k − ${m}. Pero «${t}» olvida k = ${m}, que deja 0 = ${m + n}.`),
        et('TAL-PARAM-DERECHA', `k = ${n}`, t => `Bien probar valores de k. Pero con ${t}, k − ${m} = ${f(n - m)} no es 0: hay una solución.`),
      ],
      solucion: [[`Con k = ${m} el número que multiplica a x vale 0.`], [`Queda 0 · x = ${m + n}, falso: `, Tc(`k = ${m}`), '.']],
      _datos: { m, n },
    };
  }

  // ======================= Idea 2: plantear una ecuación =======================
  function porCada(rng) {
    const k = rng.entero(3, 9), [lugar, cosa, otra, otras, L1, L2] = rng.elegir([['En una granja', 'gallinas', 'conejo', 'conejos', 'G', 'N'],
      ['En el comedor', 'sillas', 'mesa', 'mesas', 'S', 'M'], ['En el vivero', 'plantones', 'jardinero', 'jardineros', 'P', 'J'], ['En la biblioteca', 'libros', 'estante', 'estantes', 'L', 'E']]);
    if (k === 4) return null;
    return {
      enunciado: [`${lugar} hay ${k} ${cosa} por cada ${otra}. ${L1} es el número de ${cosa} y ${L2} el de ${otras}.`], pregunta: ['¿Qué ecuación es correcta?'],
      datos: [`${L1}: número de ${cosa}`, `${L2}: número de ${otras}`], correcta: `${L1} = ${k}${L2}`,
      errores: [
        et('AL1', `${k}${L1} = ${L2}`, t => `Bien que el ${k} va pegado a una letra. Pero ${t} sigue el orden de las palabras: con 2 ${otras} daría ${L1} = 2/${k}.`),
        et('AL3', `${L1} + ${k} = ${L2}`, t => `Bien relacionar las dos cantidades. Pero «por cada» multiplica: ${t} diría que hay ${k} ${otras} más que ${cosa}.`),
        et('AL2', `${k}${L1} = ${k}${L2}`, t => `Bien usar el ${k}. Pero ${t} dice que hay tantos ${cosa} como ${otras}.`),
        et('AL3', `${L2} = ${L1} + ${k}`, t => `Bien que una cantidad depende de la otra. Pero ${t} suma en vez de multiplicar.`),
      ],
      solucion: [[`Con 2 ${otras} hay ${2 * k} ${cosa}: ${2 * k} = ${k} · 2.`], ['Los ', cosa, ' son ', `${k} veces los ${otras}: `, Tx(`${L1} = ${k}${L2}`), '.']],
      _datos: { k },
    };
  }
  function consecutivos(rng) {
    const a0 = rng.entero(8, 60), N = 3 * a0 + 3;
    return {
      enunciado: [`Tres números enteros consecutivos suman ${N}.`], pregunta: ['¿Cuál es el menor?'],
      datos: ['Tres enteros consecutivos: x, x + 1 y x + 2', D.igual, D.divide], correcta: a0,
      errores: [
        en('TAL-INCOGNITA', a0 + 1, t => `Bien dividir ${N} entre 3. Pero ${t} es el del medio; el menor es uno menos.`),
        en('TAL-INCOGNITA', a0 + 2, t => `Bien plantear los tres seguidos. Pero ${t} es el mayor; piden el menor.`),
        en('TAL-PLANTEO', a0 - 1, t => `Bien empezar por ${N} ÷ 3 = ${a0 + 1}. Pero restar 2 da ${t}: los otros son x + 1 y x + 2.`),
        en('TAL-PLANTEO', N / 3 + 2, t => `Bien dividir entre 3. Pero el menor es ${N / 3} − 1, no ${N / 3} + 2 = ${t}.`),
      ],
      solucion: [['Con x el menor: x + (x + 1) + (x + 2) = 3x + 3.'], [`3x + 3 = ${N}, así que `, Tx(`x = ${a0}`), '.']],
      _datos: { N, a0 },
    };
  }
  function edades(rng) {
    let kk, m, xx, n, k = 0;
    do { kk = rng.entero(3, 5); m = rng.entero(2, kk - 1); xx = rng.entero(4, 12); n = xx * (kk - m) / (m - 1); k++; }
    while ((!Number.isInteger(n) || kk * xx < 24 || kk * xx > 45) && k < 300);
    if (!Number.isInteger(n) || kk * xx < 24 || kk * xx > 45 || n === xx) return null;
    return {
      enunciado: [`Una madre tiene ${kk} veces la edad de su hijo. Dentro de ${n} años tendrá ${m} veces la edad que él tenga entonces.`], pregunta: ['¿Cuántos años tiene hoy el hijo?'],
      datos: [`Dentro de ${n} años, cada edad aumenta en ${n}`, D.distrib, D.igual], correcta: `${xx} años`,
      errores: [
        et('TAL-TIEMPO', `${xx + n} años`, t => `Bien resolver la ecuación. Pero ${t} es la edad del hijo dentro de ${n} años; piden la de hoy.`),
        et('TAL-PIDE', `${kk * xx} años`, t => `Bien hallar las edades. Pero ${t} es lo que tiene la madre hoy.`),
        Number.isInteger(m * n / (kk - m)) ? et('TAL-PARENTESIS', `${m * n / (kk - m)} años`, t => `Bien sumar ${n} al hijo. Pero a la madre también; sin eso sale ${t}.`) : null,
        et('TAL-TIEMPO', `${kk * xx + n} años`, t => `Bien plantear las dos edades. Pero ${t} es la de la madre dentro de ${n} años.`),
        et('TAL-PIDE', `${n} años`, t => `Bien plantear la ecuación. Pero ${t} es el tiempo que pasa, no la edad del hijo.`),
      ],
      solucion: [[`Con x la edad del hijo hoy: ${kk}x + ${n} = ${m}(x + ${n}).`], ['Se despeja: ', Tx(`x = ${xx}`), ` años; ${kk * xx + n} = ${m} · ${xx + n}.`]],
      _datos: { kk, m, xx, n },
    };
  }
  function utilidad(rng) {
    const [cosa, precios] = rng.elegir([['chompas', [[45, 25], [60, 35], [50, 30]]], ['polos', [[20, 12], [25, 15], [30, 18]]], ['mochilas', [[70, 45], [80, 50]]]]);
    const [pv, cu] = rng.elegir(precios), mg = pv - cu, n0 = rng.entero(3, 9) * 10, F = rng.entero(2, 8) * 100, G = mg * n0 - F;
    if (G <= 0) return null;
    return {
      enunciado: [`Un taller vende ${cosa} a S/ ${pv} cada una. Hacer cada una le cuesta S/ ${cu}, y paga S/ ${F} fijos al mes.`], pregunta: [`¿Cuántas debe vender en un mes para ganar S/ ${G}?`],
      datos: [D.ganancia, D.igual, D.divide], correcta: n0,
      errores: [
        en('TAL-COSTO-FIJO', G / mg, t => `Bien ganar S/ ${mg} por cada una. Pero los S/ ${F} fijos también se pagan; sin ellos sale ${t}.`),
        en('TAL-PIDE', (G + F) / pv, t => `Bien sumar el costo fijo. Pero cada una deja S/ ${mg}, no S/ ${pv}; así sale ${t}.`),
        en('TAL-COSTO-FIJO', (G - F) / mg, t => `Bien ganar S/ ${mg} por cada una. Pero el costo fijo se suma a la ganancia; restarlo da ${t}.`),
        en('TAL-PIDE', (G + F) / cu, t => `Bien sumar el costo fijo. Pero se divide entre lo que deja cada una, S/ ${mg}, no entre su costo; así sale ${t}.`),
        en('TAL-DIVIDE', G + F, t => `Bien sumar la ganancia y el costo fijo: ${t}. Pero eso es lo que deben dejar todas juntas; falta dividir entre ${mg}.`),
      ].map(e => (e && Number.isInteger(e.valor) ? e : null)),
      solucion: [[`Cada una deja S/ ${mg}: ${mg}n − ${F} = ${G}.`], [`${mg}n = ${G + F}, así que n = `, Tx(f(n0)), '.']],
      _datos: { pv, cu, F, G, n0 },
    };
  }

  // ======================= Idea 3: producto igual a cero =======================
  function kx(rng) {
    const k = rng.elegir([-6, -5, -4, -3, -2, 2, 4, 5, 6, 7, 8]);
    return {
      enunciado: [`La ecuación es x² = ${f(k)}x.`], pregunta: ['¿Qué conjunto tiene todas sus soluciones reales?'],
      datos: [D.igual, D.productoCero], correcta: conj([0, k]),
      errores: [
        et('AL15', conj([k]), t => `Bien que ${f(k)} cumple. Pero dividir entre x pierde x = 0, que también cumple: ${t} está incompleto.`),
        et('TAL-RAMA', conj([0]), t => `Bien que 0 cumple. Pero x = ${f(k)} también: ${t} está incompleto.`),
        et('TAL-OPUESTO', conj([-k, k]), t => `Bien que ${f(k)} cumple. Pero con x = ${f(-k)} los lados dan ${k * k} y ${f(-k * k)}: ${t} no.`),
        et('TAL-OPUESTO', conj([0, -k]), t => `Bien el 0. Pero con x = ${f(-k)} los lados dan ${k * k} y ${f(-k * k)}: ${t} no.`),
      ],
      solucion: [[`x² ${k > 0 ? '−' : '+'} ${Math.abs(k)}x = 0 da x(x ${k > 0 ? '−' : '+'} ${Math.abs(k)}) = 0.`], ['Cada factor vale 0: ', Tx(conj([0, k])), '.']],
      _datos: { sol: [0, k] },
    };
  }
  function trinomio(rng) {
    const r1 = noCero(rng, -7, 7), r2 = noCero(rng, -7, 7);
    if (r1 === r2 || r1 === -r2) return null;
    const cs = [1, -(r1 + r2), r1 * r2];
    return {
      enunciado: [`La ecuación es ${poli(cs)} = 0.`], pregunta: ['¿Qué conjunto tiene todas sus soluciones?'],
      datos: [D.trinomio, D.productoCero], correcta: conj([r1, r2]),
      errores: [
        et('TAL-FACTOR-SIGNO', conj([-r1, -r2]), t => `Bien factorizar: ${binx(r1)}${binx(r2)}. Pero cada factor vale 0 con el signo contrario al escrito: ${t} no.`),
        et('TAL-RAMA', conj([Math.max(r1, r2)]), t => `Bien que ${f(Math.max(r1, r2))} cumple. Pero el otro factor también vale 0: ${t} está incompleto.`),
        et('TAL-PIDE', conj([cs[1], cs[2]]), t => `Bien mirar los números de la ecuación. Pero ${t} son su suma y su producto con signo, no las raíces.`),
        et('TAL-FACTOR-SIGNO', conj([-r1, r2]), t => `Bien uno de los factores. Pero ${binx(r1)} vale 0 con x = ${f(r1)}: ${t} no.`),
      ],
      solucion: [[`${f(r1)} y ${f(r2)} suman ${f(r1 + r2)} y multiplican ${f(r1 * r2)}: ${binx(r1)}${binx(r2)} = 0.`], ['Cada factor vale 0: ', Tx(conj([r1, r2])), '.']],
      _datos: { sol: [r1, r2], cs },
    };
  }
  function repetido(rng) {
    const p = rng.entero(1, 6), q = rng.entero(1, 4);
    return {
      enunciado: [`La ecuación es (x − ${p})² = ${q === 1 ? '' : q}(x − ${p}).`], pregunta: ['¿Qué conjunto tiene todas sus soluciones reales?'],
      datos: [D.igual, D.productoCero], correcta: conj([p, p + q]),
      errores: [
        et('AL15', conj([p + q]), t => `Bien que ${p + q} cumple. Pero dividir entre x − ${p} pierde x = ${p}, donde los dos lados valen 0: ${t} está incompleto.`),
        et('TAL-RAMA', conj([p]), t => `Bien que ${p} cumple. Pero x = ${p + q} también: ${t} está incompleto.`),
        et('TAL-RAMA', conj([0, p + q]), t => `Bien que ${p + q} cumple. Pero x = 0 no: da ${p * p} y ${f(-q * p)}; ${t} no.`),
        et('TAL-SIGNO', conj([p, p - q]), t => `Bien el factor x − ${p}. Pero el otro es x − ${p} − ${q} = 0, no x − ${p} + ${q}: ${t} no.`),
      ],
      solucion: [[`Todo a un lado: (x − ${p})(x − ${p} − ${q}) = 0.`], ['Cada factor vale 0: ', Tx(conj([p, p + q])), '.']],
      _datos: { sol: [p, p + q], p, q },
    };
  }
  function productoNumero(rng) {
    const p = rng.entero(-2, 5), q = p + rng.entero(1, 4), d = rng.entero(1, 3), c = d * (q - p + d), r1 = p - d, r2 = q + d;
    return {
      enunciado: [`La ecuación es ${q === 0 ? `x${binx(p)}` : `${binx(p)}${binx(q)}`} = ${c}.`], pregunta: ['¿Qué conjunto tiene todas sus soluciones?'],
      datos: [D.igual, D.trinomio, D.productoCero], correcta: conj([r1, r2]),
      errores: [
        et('AL14', conj([p + c, q + c]), t => `Bien querer separar los factores. Pero eso solo vale si el producto es 0; igualar cada factor a ${c} da ${t}.`),
        et('TAL-RAMA', conj([p, q]), t => `Bien que ${t} anulan los factores. Pero ahí el producto vale 0, no ${c}.`),
        et('TAL-FACTOR-SIGNO', conj([-r1, -r2]), t => `Bien pasar el ${c} y factorizar. Pero cada factor vale 0 con el signo contrario al escrito: ${t} no.`),
        et('AL14', conj([p - c, q - c]), t => `Bien querer separar los factores. Pero el producto vale ${c}, no 0; restar ${c} a cada uno da ${t}.`),
      ],
      solucion: [[`Se multiplica y se pasa ${c}: ${poli([1, -(p + q), p * q - c])} = 0.`], ['Se factoriza: ', Tx(conj([r1, r2])), '.']],
      _datos: { sol: [r1, r2], p, q, c },
    };
  }

  // ======================= Idea 4: completar el cuadrado =======================
  const raizTxt = n => { let k = 1, m = n; for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; } return m === 1 ? f(k) : `${k === 1 ? '' : k}√${m}`; };
  function cuadIgual(rng) {
    const h = noCero(rng, -6, 6), m = rng.entero(2, 10), d = m * m, hT = h > 0 ? `x + ${h}` : `x − ${-h}`;
    return {
      enunciado: [`La ecuación es (${hT})² = ${d}.`], pregunta: ['¿Qué conjunto tiene todas sus soluciones?'],
      datos: [D.dosRaices, D.igual], correcta: conj([m - h, -m - h]),
      errores: [
        et('TAL-UNA-RAIZ', conj([m - h]), t => `Bien sacar la raíz: ${hT} = ${m}. Pero ${hT} = −${m} también cumple: ${t} está incompleto.`),
        et('TAL-SIGNO-H', conj([m + h, -m + h]), t => `Bien usar ${m} y −${m}. Pero de ${hT} = ${m} se despeja x ${h > 0 ? 'restando' : 'sumando'} ${Math.abs(h)}: ${t} no.`),
        et('TAL-SIN-RAIZ', conj([d - h]), t => `Bien despejar x. Pero el cuadrado vale ${d}, no ${hT}: ${t} olvida sacar la raíz.`),
        et('TAL-SIN-RAIZ', conj([d - h, -d - h]), t => `Bien los dos signos. Pero ${hT} vale ±${m}, no ±${d}: ${t} olvida sacar la raíz.`),
      ],
      solucion: [[`${hT} vale ${m} o −${m}.`], ['Se despeja: ', Tx(conj([m - h, -m - h])), '.']],
      _datos: { sol: [m - h, -m - h] },
    };
  }
  function completar(rng) {
    const r1 = rng.entero(-10, 6), r2 = r1 + 2 * rng.entero(1, 6), b = -(r1 + r2), c = -r1 * r2, h = b / 2, d = h * h + c;
    if (!b || !c || (r1 === -4 && r2 === -2) || (b === 6 && c === 16)) return null;
    const hT = h > 0 ? `x + ${h}` : `x − ${-h}`;
    const errs = [
      et('TAL-UNA-RAIZ', conj([Math.max(r1, r2)]), t => `Bien completar: (${hT})² = ${f(d)}. Pero ${hT} vale ±${raizTxt(d)}: ${t} está incompleto.`),
      et('TAL-SIGNO-H', conj([-r1, -r2]), t => `Bien completar. Pero de ${hT} = ±${raizTxt(d)} se despeja x ${h > 0 ? 'restando' : 'sumando'} ${Math.abs(h)}: ${t} no.`),
      et('TAL-SIN-RAIZ', conj([d - h]), t => `Bien completar: (${hT})² = ${f(d)}. Pero falta sacar la raíz; ${t} no.`),
    ];
    if (c > 0 && Number.isInteger(Math.sqrt(c))) { const q = Math.sqrt(c); errs.push(et('TAL-COMPENSA', conj([q - h, -q - h]), t => `Bien sumar ${f(h * h)} a la izquierda. Pero también a la derecha; si no, sale ${t}.`)); }
    const dn = h + c;
    if (dn > 0 && Number.isInteger(Math.sqrt(dn))) { const q = Math.sqrt(dn); errs.push(et('TAL-NO-ELEVA', conj([q - h, -q - h]), t => `Bien sumar algo a los dos lados. Pero se suma ${f(h * h)}, no ${f(h)}; así sale ${t}.`)); }
    return {
      enunciado: [`La ecuación es x² ${b > 0 ? '+' : '−'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x = ${f(c)}.`], pregunta: ['Completando el cuadrado, ¿qué conjunto tiene todas sus soluciones?'],
      datos: [D.cuadSuma, D.igual, D.dosRaices], correcta: conj([r1, r2]), errores: errs,
      solucion: [[`Se suma ${f(h * h)} a los dos lados: (${hT})² = ${f(d)}.`], [`${hT} = ±${raizTxt(d)}: `, Tx(conj([r1, r2])), '.']],
      _datos: { sol: [r1, r2], b, c },
    };
  }
  function general(rng) {
    const a = rng.elegir([2, 3, 4, 5]), r1 = noCero(rng, -5, 5), n = noCero(rng, -9, 9);
    if (n % a === 0) return null;
    const cs = [a, -(a * r1 + n), r1 * n];
    if (cs[1] === 0) return null;
    const D0 = cs[1] * cs[1] - 4 * a * cs[2];
    return {
      enunciado: [`La ecuación es ${poli(cs)} = 0.`], pregunta: ['Con la fórmula general, ¿qué conjunto tiene sus soluciones?'],
      datos: [D.general], correcta: conj([r1, [n, a]]),
      errores: [
        et('TAL-2A', conj([a * r1, n]), t => `Bien calcular −b ± √(b² − 4ac). Pero se divide entre 2a = ${2 * a}, no entre 2: ${t} no.`),
        et('TAL-SIGNO-B', conj([-r1, [-n, a]]), t => `Bien la raíz, √${D0} = ${f(Math.sqrt(D0))}. Pero adelante va −b, no b: ${t} no.`),
        et('TAL-UNA-RAIZ', conj([Math.max(r1, n / a) === r1 ? r1 : [n, a]]), t => `Bien usar la fórmula. Pero el ± da dos raíces: ${t} está incompleto.`),
        et('TAL-2A', conj([2 * r1, [2 * n, a]]), t => `Bien −b ± √(b² − 4ac). Pero se divide entre 2a = ${2 * a}, no entre a: ${t} no.`),
      ],
      solucion: [[`a = ${a}, b = ${f(cs[1])}, c = ${f(cs[2])}: b² − 4ac = ${f(D0)}.`], [`x = (${f(-cs[1])} ± ${f(Math.sqrt(D0))})/${2 * a}: `, Tx(conj([r1, [n, a]])), '.']],
      _datos: { sol: [r1, n / a], cs },
    };
  }
  function marco(rng) {
    const [L, W] = rng.elegir([[20, 30], [30, 40], [20, 40], [40, 50], [30, 50], [24, 36], [10, 20]]), x0 = rng.elegir([2, 3, 4, 5, 6]);
    const T = (L + 2 * x0) * (W + 2 * x0), otra = -(L + W) / 2 - x0;
    return {
      enunciado: [`Un cuadro de ${L} cm por ${W} cm lleva un marco del mismo ancho x en todo su borde, y todo junto ocupa ${T} cm².`], pregunta: ['¿Cuánto mide x?'],
      datos: [D.area, 'El marco suma x a cada lado: dos veces x en cada medida', D.general], correcta: x0, unidad: 'cm',
      errores: [
        en('TAL-DOMINIO', otra, t => `Bien resolver la ecuación: tiene la raíz ${t}. Pero un ancho no es negativo.`, 'cm'),
        en('TAL-MARCO-DOBLE', 2 * x0, t => `Bien plantear el área. Pero ${t} es lo que crece cada medida; x es la mitad.`, 'cm'),
        en('TAL-PIDE', W + 2 * x0, t => `Bien hallar el marco. Pero ${t} es el largo con el marco puesto; piden x.`, 'cm'),
        en('TAL-PIDE', L + 2 * x0, t => `Bien hallar el marco. Pero ${t} es el ancho con el marco puesto; piden x.`, 'cm'),
      ],
      solucion: [[`(${L} + 2x)(${W} + 2x) = ${T}: 4x² + ${2 * (L + W)}x − ${T - L * W} = 0.`], [`x = ${x0} o x = ${f(otra)}; un ancho es positivo: `, Tx(`${x0} cm`), '.']],
      _datos: { L, W, T, x0 },
    };
  }

  // ======================= Idea 5: el discriminante =======================
  const OP5 = { dos: 'Dos raíces reales', una: 'Una raíz doble', ninguna: 'Ninguna raíz real', infinitas: 'Infinitas raíces' };
  function cuantas(rng) {
    const t = rng.entero(0, 2), a = rng.entero(1, 4);
    let b, c;
    if (t === 0) { const r1 = rng.entero(-5, 3), r2 = r1 + rng.entero(1, 6); b = -a * (r1 + r2); c = a * r1 * r2; }
    else if (t === 1) { const r0 = rng.elegir([-4, -3, -2, -1, 1, 2, 3, 4]); b = -2 * a * r0; c = a * r0 * r0; }
    else { b = rng.entero(-6, 6); c = Math.floor(b * b / (4 * a)) + rng.entero(1, 4); }
    if (a === 2 && b === -4 && c === 3) return null;
    const d = b * b - 4 * a * c, bien = d > 0 ? 'dos' : d === 0 ? 'una' : 'ninguna';
    const cuenta = `Δ = ${par(b)}² − 4 · ${a} · ${par(c)} = ${f(d)}`;
    return {
      enunciado: [`La ecuación es ${poli([a, b, c])} = 0.`], pregunta: ['¿Cuántas raíces reales tiene?'],
      datos: [D.delta], correcta: OP5[bien],
      errores: [
        ...['dos', 'una', 'ninguna'].filter(k => k !== bien).map(k => et(c === 0 && k === 'una' ? 'AL15' : 'TAL-DELTA-SIGNO', OP5[k], tt => (c === 0 && k === 'una'
          ? `Bien que al dividir entre x queda «${tt}» de una. Pero dividir pierde x = 0, que también cumple: ${cuenta}.`
          : `Bien pensar en Δ. Pero «${tt}» pide otro signo: ${cuenta}.`))),
        et('TAL-DEGENERADA', OP5.infinitas, tt => `Bien que no es una sola. Pero «${tt}» no pasa en una cuadrática: ${cuenta}.`),
      ],
      solucion: [[`${cuenta}.`], [Tx(OP5[bien]), '.']],
      _datos: { a, b, c, d },
    };
  }
  function kDoble(rng) {
    const h = noCero(rng, -8, 8), b = 2 * h, k = h * h;
    return {
      enunciado: [`La ecuación es x² ${b > 0 ? '+' : '−'} ${Math.abs(b)}x + k = 0.`], pregunta: ['¿Para qué valor de k tiene una raíz doble?'],
      datos: [D.delta], correcta: k,
      errores: [
        en('TAL-DELTA-4A', b * b, t => `Bien igualar Δ a 0. Pero Δ = ${b * b} − 4k: falta dividir entre 4, no es ${t}.`),
        en('TAL-DELTA-SIGNO', -k, t => `Bien igualar Δ a 0. Pero ${b * b} − 4k = 0 da 4k = ${b * b}: k no es ${t}.`),
        en('TAL-NO-ELEVA', Math.abs(h), t => `Bien tomar la mitad de ${Math.abs(b)}. Pero la raíz doble pide su cuadrado, no ${t}.`),
        en('TAL-NO-ELEVA', Math.abs(b), t => `Bien mirar el número de x. Pero k es (${Math.abs(b)}/2)², no ${t}.`),
      ],
      solucion: [['Raíz doble: Δ = 0.'], [`${b * b} − 4k = 0, así que k = `, Tc(f(k)), '.']],
      _datos: { b, k },
    };
  }
  function signos(rng) {
    const a = rng.entero(2, 9), c = -rng.entero(1, 9);
    return {
      enunciado: [`La ecuación es ${a}x² + kx ${f(c).replace('−', '− ')} = 0, con k cualquier número real.`], pregunta: ['¿Cuántas raíces reales tiene?'],
      datos: [D.delta, 'k² es positivo o 0 para cualquier número real k'], correcta: 'Dos, para cualquier k',
      errores: [
        et('TAL-DEPENDE', 'Depende del valor de k', t => `Bien mirar Δ = k² + ${-4 * a * c}. Pero eso nunca es 0 ni negativo: «${t}» no.`),
        et('TAL-C-NEGATIVO', 'Ninguna, porque c es negativo', t => `Bien fijarse en el signo de c. Pero con c negativo, −4ac es positivo: «${t}» no.`),
        et('TAL-DELTA-CERO', 'Una doble, si k = 0', t => `Bien probar k = 0. Pero ahí Δ = ${-4 * a * c}, no 0: «${t}» no.`),
        et('TAL-DEPENDE', 'Dos, solo si k es positivo', t => `Bien que hay dos. Pero k² + ${-4 * a * c} es positivo también con k negativo: «${t}» no.`),
      ],
      solucion: [[`Δ = k² − 4 · ${a} · (${f(c)}) = k² + ${-4 * a * c}.`], ['Siempre es positivo: ', Tx('dos raíces reales'), '.']],
      _datos: { a, c },
    };
  }
  function kMasMenos(rng) {
    const a = rng.elegir([1, 1, 4, 9]), q = rng.entero(1, 6), c = q * q, k = 2 * Math.sqrt(a) * q;
    return {
      enunciado: [`La ecuación es ${a === 1 ? '' : a}x² + kx + ${c} = 0.`], pregunta: ['¿Para qué valores de k tiene una raíz doble?'],
      datos: [D.delta, D.dosRaices], correcta: `k = −${k} o k = ${k}`,
      errores: [
        et('TAL-UNA-RAIZ', `Solo k = ${k}`, t => `Bien llegar a k² = ${k * k}. Pero (−${k})² también da ${k * k}: «${t}» está incompleto.`),
        et('TAL-PIDE', `k = ${k * k}`, t => `Bien igualar Δ a 0. Pero ${k * k} es k², no k: «${t}» no.`),
        et('TAL-DELTA-4A', `k = −${k / 2} o k = ${k / 2}`, t => `Bien los dos signos. Pero Δ = k² − 4 · ${a} · ${c}: sin el 4 sale «${t}».`),
        et('TAL-UNA-RAIZ', `Solo k = −${k}`, t => `Bien llegar a k² = ${k * k}. Pero ${k} también sirve: «${t}» está incompleto.`),
      ],
      solucion: [[`Δ = k² − 4 · ${a} · ${c} = 0 da k² = ${k * k}.`], [Tc(`k = −${k} o k = ${k}`), '.']],
      _datos: { a, c, k },
    };
  }

  // ======================= Idea 6: suma y producto de raíces =======================
  function cuadratica(rng) {
    const a = rng.elegir([2, 3, 4, 5]), r1 = noCero(rng, -6, 7), r2 = noCero(rng, -6, 7);
    const cs = [a, -a * (r1 + r2), a * r1 * r2];
    if (!cs[1] || r1 + r2 === r1 * r2 || (a === 2 && cs[1] === -10 && cs[2] === 12)) return null;
    return { a, r1, r2, cs, S: r1 + r2, Pr: r1 * r2 };
  }
  function suma(rng) {
    const q = cuadratica(rng); if (!q) return null;
    return {
      enunciado: [`La ecuación es ${poli(q.cs)} = 0.`], pregunta: ['¿Cuánto suman sus dos raíces?'],
      datos: [D.suma, D.producto], correcta: q.S,
      errores: [
        en('TAL-NORMALIZA', q.a * q.S, t => `Bien cambiar el signo de b. Pero falta dividir entre a = ${q.a}: ${t} no.`),
        en('TAL-SIGNO-SUMA', -q.S, t => `Bien dividir entre a = ${q.a}. Pero la suma es −b/a: ${t} olvida cambiar el signo.`),
        en('TAL-PRODUCTO', q.Pr, t => `Bien dividir entre a. Pero ${t} sale de c: es el producto.`),
        en('TAL-NORMALIZA', q.cs[1], t => `Bien mirar b. Pero la suma es −b/a, no ${t}.`),
      ],
      solucion: [[`La suma es −b/a, con b = ${f(q.cs[1])} y a = ${q.a}.`], [`${q.cs[1] < 0 ? `−(${f(q.cs[1])})` : `−${f(q.cs[1])}`}/${q.a} = `, Tx(f(q.S)), '.']],
      _datos: { cs: q.cs, S: q.S, Pr: q.Pr },
    };
  }
  function producto(rng) {
    const q = cuadratica(rng); if (!q) return null;
    return {
      enunciado: [`La ecuación es ${poli(q.cs)} = 0.`], pregunta: ['¿Cuánto vale el producto de sus dos raíces?'],
      datos: [D.suma, D.producto], correcta: q.Pr,
      errores: [
        en('TAL-NORMALIZA', q.a * q.Pr, t => `Bien tomar c. Pero falta dividir entre a = ${q.a}: ${t} no.`),
        en('TAL-SIGNO-PRODUCTO', -q.Pr, t => `Bien dividir entre a = ${q.a}. Pero el producto es c/a, sin cambiar el signo: ${t} no.`),
        en('TAL-PRODUCTO', q.S, t => `Bien dividir entre a. Pero ${t} sale de b: es la suma.`),
        en('TAL-PRODUCTO', -q.S, t => `Bien dividir entre a. Pero ${t} es b/a; el producto sale de c.`),
      ],
      solucion: [[`El producto es c/a, con c = ${f(q.cs[2])} y a = ${q.a}.`], [`${f(q.cs[2])}/${q.a} = `, Tx(f(q.Pr)), '.']],
      _datos: { cs: q.cs, S: q.S, Pr: q.Pr },
    };
  }
  // Nivel examen (San Marcos 2022, con otros números): la suma de las medidas es la mitad del perímetro. La teoría pide la
  // ecuación; aquí se pide el largo, que sale de ella.
  function rectangulo(rng) {
    const w = rng.entero(3, 14), l = w + rng.entero(1, 10), Pm = 2 * (l + w), A = l * w;
    return {
      enunciado: [`Un terreno rectangular tiene ${Pm} m de perímetro y ${A} m² de área.`], pregunta: ['¿Cuánto mide su largo, el lado mayor?'],
      datos: [D.reconstruye, D.perimetro, D.area, D.trinomio], correcta: l, unidad: 'm',
      errores: [
        en('TAL-PIDE', w, t => `Bien armar la ecuación con suma ${l + w} y producto ${A}. Pero ${t} es la raíz menor, el ancho.`, 'm'),
        en('TAL-PIDE', l + w, t => `Bien que el largo y el ancho suman ${t}. Pero eso es la suma, no el largo.`, 'm'),
        en('TAL-PERIMETRO', Pm - l, t => `Bien hallar un lado. Pero el perímetro cuenta cada lado dos veces: ${Pm} − ${l} = ${t} no es una medida del terreno.`, 'm'),
      ],
      solucion: [[`Largo + ancho = ${Pm}/2 = ${l + w}; largo · ancho = ${A}: ${ec(l + w, A)}.`], [`Las raíces son ${w} y ${l}: el largo mide `, Tx(`${l} m`), '.']],
      _datos: { l, w, Pm, A },
    };
  }
  function cuadrados(rng) {
    const s = noCero(rng, -7, 7), p = noCero(rng, -6, 6), S2 = s * s - 2 * p, P2 = p * p;
    if (!S2 || s * s - 4 * p <= 0 || (s === 3 && p === -2) || (s === 5 && p === 2)) return null;   // dos raíces reales distintas
    return {
      enunciado: [`x₁ y x₂ son las raíces de ${poli([1, -s, p])} = 0.`], pregunta: ['¿Qué ecuación tiene por raíces x₁² y x₂²?'],
      datos: [D.suma, D.producto, D.cuadrados, D.reconstruye], correcta: ec(S2, P2),
      errores: [
        et('AL8', ec(s * s, P2), t => `Bien el producto, ${P2}. Pero (x₁ + x₂)² no es x₁² + x₂²: falta restar 2x₁x₂; ${t} no.`),
        et('TAL-PRODUCTO', ec(S2, p), t => `Bien la suma de cuadrados, ${f(S2)}. Pero el producto es (x₁x₂)² = ${P2}: ${t} no.`),
        et('AL8', ec(s * s + 2 * p, P2), t => `Bien partir de (x₁ + x₂)² = ${s * s}. Pero 2x₁x₂ se resta: ${t} no.`),
        et('TAL-SIGNO-SUMA', ec(-S2, P2), t => `Bien la suma y el producto. Pero la suma va con signo menos: ${t} no.`),
      ],
      solucion: [[`Suma: ${par(s)}² − 2 · ${par(p)} = ${f(S2)}. Producto: ${par(p)}² = ${P2}.`], [Tx(ec(S2, P2)), '.']],
      _datos: { s, p, S2, P2 },
    };
  }

  const CONSTRUIR = {
    despejar, parentesis, fracciones, parametro,
    'por-cada': porCada, consecutivos, edades, utilidad,
    kx, trinomio, repetido, 'producto-numero': productoNumero,
    'cuad-igual': cuadIgual, completar, general, marco,
    cuantas, 'k-doble': kDoble, signos, 'k-mas-menos': kMasMenos,
    suma, producto, rectangulo, cuadrados,
  };

  return { id: ID, titulo: 'Ecuaciones de primer y segundo grado', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
